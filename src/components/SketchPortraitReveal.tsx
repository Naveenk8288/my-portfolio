import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

interface Stroke {
  points: Array<[number, number]>;
  weight: number;
  alpha: number;
  isHatch: boolean;
  cumStart: number;
  cumEnd: number;
  totalLen: number;
}

interface SketchPortraitRevealProps {
  src: string;
  alt: string;
  className?: string;
  /** Delay (ms) before the slow-motion sketching starts after mount */
  startDelayMs?: number;
  /** Compact variant for mobile stacked layout */
  compact?: boolean;
  /** Optional explicit height class for the portrait arch frame */
  frameClassName?: string;
  /** Optional signature / name rendered immediately beneath the portrait photo */
  belowPhotoSlot?: ReactNode;
  /** Optional callback fired when user clicks "Replay sketch" */
  onReplay?: () => void;
}

const CANVAS_W = 320;
const CANVAS_H = 416;
const ANALYSIS_W = 240;
const ANALYSIS_H = 312;

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}

function easeInOutQuad(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

/**
 * Extracts real portrait contour polylines + artistic cross-hatching strokes
 * directly from the loaded photo pixels via Sobel NMS + tangent-following tracing.
 */
function extractPortraitStrokes(img: HTMLImageElement): {
  strokes: Stroke[];
  totalDrawWeight: number;
  toneCanvas: HTMLCanvasElement;
} {
  const off = document.createElement('canvas');
  off.width = ANALYSIS_W;
  off.height = ANALYSIS_H;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { strokes: [], totalDrawWeight: 1, toneCanvas: off };
  }

  // Cover-fit portrait anchored slightly high so head, neck & collar frame cleanly
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const targetRatio = ANALYSIS_W / ANALYSIS_H;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (imgRatio > targetRatio) {
    sw = img.naturalHeight * targetRatio;
    sx = (img.naturalWidth - sw) * 0.5;
  } else {
    sh = img.naturalWidth / targetRatio;
    sy = (img.naturalHeight - sh) * 0.08;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, ANALYSIS_W, ANALYSIS_H);

  const { data } = ctx.getImageData(0, 0, ANALYSIS_W, ANALYSIS_H);
  const W = ANALYSIS_W;
  const H = ANALYSIS_H;
  const N = W * H;

  const lum = new Float32Array(N);
  const warmth = new Float32Array(N);
  const isSubject = new Uint8Array(N);

  for (let i = 0; i < N; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    lum[i] = l;
    warmth[i] = r - b;

    const x = i % W;
    const y = (i / W) | 0;
    // Detect cool slate studio backdrop while preserving neutral dark hair & warm skin/collar
    const coolBackdrop = b - r > 5 && l > 17 && l < 64 && y < H * 0.86;
    const nearEdge = x < 3 || x >= W - 3 || y < 3 || y >= H - 3;
    isSubject[i] = coolBackdrop || nearEdge ? 0 : 1;
  }

  // Slight dilation of subject mask so hair-to-backdrop silhouette edges stay inside mask
  const subjectDilated = new Uint8Array(N);
  for (let y = 2; y < H - 2; y++) {
    for (let x = 2; x < W - 2; x++) {
      let hit = 0;
      for (let dy = -2; dy <= 2 && !hit; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (isSubject[(y + dy) * W + (x + dx)]) {
            hit = 1;
            break;
          }
        }
      }
      subjectDilated[y * W + x] = hit;
    }
  }

  // 3x3 Gaussian blur on luminance & warmth to prevent JPEG noise speckles
  const blurL = new Float32Array(N);
  const blurW = new Float32Array(N);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const idx = y * W + x;
      blurL[idx] =
        (lum[idx - W - 1] +
          2 * lum[idx - W] +
          lum[idx - W + 1] +
          2 * lum[idx - 1] +
          4 * lum[idx] +
          2 * lum[idx + 1] +
          lum[idx + W - 1] +
          2 * lum[idx + W] +
          lum[idx + W + 1]) /
        16;
      blurW[idx] =
        (warmth[idx - W - 1] +
          2 * warmth[idx - W] +
          warmth[idx - W + 1] +
          2 * warmth[idx - 1] +
          4 * warmth[idx] +
          2 * warmth[idx + 1] +
          warmth[idx + W - 1] +
          2 * warmth[idx + W] +
          warmth[idx + W + 1]) /
        16;
    }
  }

  // Prepare soft sepia graphite tonal shading canvas
  const toneCanvas = document.createElement('canvas');
  toneCanvas.width = W;
  toneCanvas.height = H;
  const tCtx = toneCanvas.getContext('2d');
  if (tCtx) {
    const tImg = tCtx.createImageData(W, H);
    for (let i = 0; i < N; i++) {
      if (!subjectDilated[i]) {
        tImg.data[i * 4 + 3] = 0;
        continue;
      }
      const shade = clamp((195 - blurL[i]) / 195, 0, 1);
      // Sepia ink tone (#2c1c12) with alpha proportional to darkness
      tImg.data[i * 4] = 44;
      tImg.data[i * 4 + 1] = 28;
      tImg.data[i * 4 + 2] = 18;
      tImg.data[i * 4 + 3] = Math.round(Math.pow(shade, 1.35) * 140);
    }
    tCtx.putImageData(tImg, 0, 0);
  }

  // Sobel edge magnitude + angle (combining luminance & warm-cool chroma for crisp hair + face)
  const mag = new Float32Array(N);
  const ang = new Float32Array(N);
  for (let y = 2; y < H - 2; y++) {
    for (let x = 2; x < W - 2; x++) {
      const i = y * W + x;
      if (!subjectDilated[i]) continue;

      const gxL =
        -blurL[i - W - 1] +
        blurL[i - W + 1] -
        2 * blurL[i - 1] +
        2 * blurL[i + 1] -
        blurL[i + W - 1] +
        blurL[i + W + 1];
      const gyL =
        -blurL[i - W - 1] -
        2 * blurL[i - W] -
        blurL[i - W + 1] +
        blurL[i + W - 1] +
        2 * blurL[i + W] +
        blurL[i + W + 1];

      const gxW =
        -blurW[i - W - 1] +
        blurW[i - W + 1] -
        2 * blurW[i - 1] +
        2 * blurW[i + 1] -
        blurW[i + W - 1] +
        blurW[i + W + 1];
      const gyW =
        -blurW[i - W - 1] -
        2 * blurW[i - W] -
        blurW[i - W + 1] +
        blurW[i + W - 1] +
        2 * blurW[i + W] +
        blurW[i + W + 1];

      const mL = Math.hypot(gxL, gyL) * 0.25;
      const mW = Math.hypot(gxW, gyW) * 0.42;

      // Boost sensitivity inside face region (eyes, nose, lips) so facial features sketch sharply
      const nx = (x - W * 0.5) / (W * 0.34);
      const ny = (y - H * 0.42) / (H * 0.26);
      const inFace = nx * nx + ny * ny < 1.1;
      const boost = inFace ? 1.25 : 1.0;

      if (mL >= mW) {
        mag[i] = mL * boost;
        ang[i] = Math.atan2(gyL, gxL);
      } else {
        mag[i] = mW * boost;
        ang[i] = Math.atan2(gyW, gxW);
      }
    }
  }

  // Non-Maximum Suppression to thin edges into crisp 1px sketch lines
  const nms = new Float32Array(N);
  for (let y = 2; y < H - 2; y++) {
    for (let x = 2; x < W - 2; x++) {
      const i = y * W + x;
      const m = mag[i];
      if (m < 11) continue;
      let a = ((ang[i] * 180) / Math.PI + 180) % 180;
      let n1 = 0;
      let n2 = 0;
      if (a < 22.5 || a >= 157.5) {
        n1 = mag[i - 1];
        n2 = mag[i + 1];
      } else if (a < 67.5) {
        n1 = mag[i - W + 1];
        n2 = mag[i + W - 1];
      } else if (a < 112.5) {
        n1 = mag[i - W];
        n2 = mag[i + W];
      } else {
        n1 = mag[i - W - 1];
        n2 = mag[i + W + 1];
      }
      if (m >= n1 && m >= n2) {
        nms[i] = m;
      }
    }
  }

  // Collect strong seed edge pixels sorted by strength descending
  const visited = new Uint8Array(N);
  const scaleX = CANVAS_W / W;
  const scaleY = CANVAS_H / H;
  const rawContours: Array<{
    points: Array<[number, number]>;
    avgMag: number;
    avgX: number;
    avgY: number;
    tier: number;
  }> = [];

  const dirs = [
    [-1, -1],
    [0, -1],
    [1, -1],
    [-1, 0],
    [1, 0],
    [-1, 1],
    [0, 1],
    [1, 1],
  ];

  const seeds: number[] = [];
  for (let y = 3; y < H - 3; y++) {
    for (let x = 3; x < W - 3; x++) {
      const i = y * W + x;
      if (nms[i] >= 20) seeds.push(i);
    }
  }
  seeds.sort((a, b) => nms[b] - nms[a]);

  const traceFrom = (
    startX: number,
    startY: number,
    initDx: number,
    initDy: number,
  ): Array<[number, number, number]> => {
    const chain: Array<[number, number, number]> = [];
    let cx = startX;
    let cy = startY;
    let pdx = initDx;
    let pdy = initDy;

    for (let step = 0; step < 160; step++) {
      let bestScore = -1;
      let bestX = -1;
      let bestY = -1;

      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 2 || nx >= W - 2 || ny < 2 || ny >= H - 2) continue;
        const ni = ny * W + nx;
        if (visited[ni] || nms[ni] < 11.5) continue;
        const dot = pdx === 0 && pdy === 0 ? 1 : (dx * pdx + dy * pdy) / Math.hypot(dx, dy);
        if (dot < -0.15) continue;
        const score = nms[ni] * (0.65 + 0.55 * dot);
        if (score > bestScore) {
          bestScore = score;
          bestX = nx;
          bestY = ny;
        }
      }

      if (bestX < 0) break;
      const ni = bestY * W + bestX;
      visited[ni] = 1;
      pdx = bestX - cx;
      pdy = bestY - cy;
      cx = bestX;
      cy = bestY;
      chain.push([cx, cy, nms[ni]]);
    }
    return chain;
  };

  for (const seed of seeds) {
    if (visited[seed]) continue;
    const sx0 = seed % W;
    const sy0 = (seed / W) | 0;
    visited[seed] = 1;

    const fwd = traceFrom(sx0, sy0, 0, 0);
    const rev = traceFrom(
      sx0,
      sy0,
      fwd.length > 0 ? -(fwd[0][0] - sx0) : 0,
      fwd.length > 0 ? -(fwd[0][1] - sy0) : 0,
    );

    const combined: Array<[number, number, number]> = [
      ...rev.reverse(),
      [sx0, sy0, nms[seed]],
      ...fwd,
    ];
    // Keep crisp short strokes for eyes/lips, require slightly longer strokes elsewhere to remove skin speckles
    const inEyeMouthBand = sy0 > H * 0.3 && sy0 < H * 0.58 && sx0 > W * 0.28 && sx0 < W * 0.72;
    const minChain = inEyeMouthBand ? 5 : 8;
    if (combined.length < minChain) continue;

    // Subsample & gently smooth polyline into natural hand-drawn stroke
    const pts: Array<[number, number]> = [];
    let magSum = 0;
    let sumX = 0;
    let sumY = 0;
    for (let k = 0; k < combined.length; k++) {
      if (k === 0 || k === combined.length - 1 || k % 2 === 0) {
        const prev = combined[Math.max(0, k - 1)];
        const curr = combined[k];
        const next = combined[Math.min(combined.length - 1, k + 1)];
        const px = ((prev[0] + curr[0] * 2 + next[0]) / 4) * scaleX;
        const py = ((prev[1] + curr[1] * 2 + next[1]) / 4) * scaleY;
        pts.push([px, py]);
      }
      magSum += combined[k][2];
      sumX += combined[k][0];
      sumY += combined[k][1];
    }

    const avgMag = magSum / combined.length;
    const avgX = sumX / combined.length;
    const avgY = sumY / combined.length;

    // Classify artist drawing order:
    // Tier 0: Major outer silhouette / hair / collar contours (drawn first)
    // Tier 1: Facial features — eyes, eyebrows, nose, lips (drawn second, center stage)
    // Tier 2: Fine interior details
    const fnx = (avgX - W * 0.5) / (W * 0.28);
    const fny = (avgY - H * 0.43) / (H * 0.22);
    const isFaceFeature = fnx * fnx + fny * fny < 1.05;
    let tier = 2;
    if (!isFaceFeature && combined.length >= 14) {
      tier = 0;
    } else if (isFaceFeature) {
      tier = 1;
    }

    rawContours.push({ points: pts, avgMag, avgX, avgY, tier });
  }

  // Sort contours cleanly: Tier 0 (top-down silhouette), Tier 1 (eyes->nose->lips), Tier 2 (details)
  rawContours.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    if (a.tier === 1) return a.avgY - b.avgY;
    return b.points.length - a.points.length;
  });

  // Cap contours for buttery 60fps while preserving every crisp line
  const keptContours = rawContours.slice(0, 340);

  // Add subtle diagonal graphite cross-hatching in shadowed subject zones (hair, collar, shadows)
  const hatchStrokes: Stroke[] = [];
  const addHatchPass = (
    angleDeg: number,
    spacing: number,
    lumThreshold: number,
    alphaBase: number,
    weight: number,
  ) => {
    const rad = (angleDeg * Math.PI) / 180;
    const ux = Math.cos(rad);
    const uy = Math.sin(rad);
    const nx = -uy;
    const ny = ux;
    const diag = Math.hypot(W, H);

    for (let offset = -diag * 0.65; offset <= diag * 0.65; offset += spacing) {
      let seg: Array<[number, number]> = [];
      const cx0 = W * 0.5 + nx * offset;
      const cy0 = H * 0.5 + ny * offset;

      for (let t = -diag * 0.65; t <= diag * 0.65; t += 2.2) {
        const px = Math.round(cx0 + ux * t);
        const py = Math.round(cy0 + uy * t);
        if (px < 4 || px >= W - 4 || py < 4 || py >= H - 4) {
          if (seg.length >= 3) {
            hatchStrokes.push({
              points: seg,
              weight,
              alpha: alphaBase,
              isHatch: true,
              cumStart: 0,
              cumEnd: 0,
              totalLen: 0,
            });
          }
          seg = [];
          continue;
        }
        const i = py * W + px;
        if (isSubject[i] && blurL[i] < lumThreshold) {
          // Subtle hand-drawn wave along hatch stroke
          const jitter = Math.sin(t * 0.14 + offset * 0.3) * 0.65;
          seg.push([(px + nx * jitter) * scaleX, (py + ny * jitter) * scaleY]);
          if (seg.length >= 16) {
            hatchStrokes.push({
              points: seg,
              weight,
              alpha: alphaBase,
              isHatch: true,
              cumStart: 0,
              cumEnd: 0,
              totalLen: 0,
            });
            seg = [];
          }
        } else if (seg.length >= 3) {
          hatchStrokes.push({
            points: seg,
            weight,
            alpha: alphaBase,
            isHatch: true,
            cumStart: 0,
            cumEnd: 0,
            totalLen: 0,
          });
          seg = [];
        } else {
          seg = [];
        }
      }
      if (seg.length >= 3) {
        hatchStrokes.push({
          points: seg,
          weight,
          alpha: alphaBase,
          isHatch: true,
          cumStart: 0,
          cumEnd: 0,
          totalLen: 0,
        });
      }
    }
  };

  // Primary diagonal graphite shading (hair & shirt shadows)
  addHatchPass(-36, 5.2, 74, 0.36, 0.9);
  // Secondary deep-shadow cross-hatch (rich black hair & deep collar folds)
  addHatchPass(32, 6.4, 34, 0.32, 0.85);

  const strokes: Stroke[] = [
    ...keptContours.map((c) => ({
      points: c.points,
      weight: clamp(0.95 + (c.avgMag / 68) * 1.1, 0.95, 2.05),
      alpha: clamp(0.56 + (c.avgMag / 70) * 0.42, 0.56, 0.96),
      isHatch: false,
      cumStart: 0,
      cumEnd: 0,
      totalLen: 0,
    })),
    ...hatchStrokes.slice(0, 280),
  ];

  let cursor = 0;
  for (const s of strokes) {
    let len = 0;
    for (let k = 1; k < s.points.length; k++) {
      len += Math.hypot(
        s.points[k][0] - s.points[k - 1][0],
        s.points[k][1] - s.points[k - 1][1],
      );
    }
    s.totalLen = Math.max(1, len);
    // Give hatch strokes slightly faster velocity than hero contour lines
    const drawCost = s.isHatch ? s.totalLen * 0.55 : s.totalLen;
    s.cumStart = cursor;
    cursor += drawCost;
    s.cumEnd = cursor;
  }

  return {
    strokes,
    totalDrawWeight: Math.max(1, cursor),
    toneCanvas,
  };
}

/** Draws a tiny realistic vintage sketchbook pencil nib hovering at the active drawing point */
function drawPencilNib(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  alpha: number,
) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(-0.68); // Natural right-handed artist tilt

  // Soft graphite shadow on paper
  ctx.fillStyle = 'rgba(42, 24, 12, 0.22)';
  ctx.beginPath();
  ctx.ellipse(16, 11, 20, 4, 0.14, 0, Math.PI * 2);
  ctx.fill();

  // Sharp graphite tip touching (0, 0)
  ctx.fillStyle = '#241812';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(8, -2.5);
  ctx.lineTo(8, 2.5);
  ctx.closePath();
  ctx.fill();

  // Shaved cedar wood cone
  ctx.fillStyle = '#d9b587';
  ctx.beginPath();
  ctx.moveTo(7.5, -2.4);
  ctx.lineTo(22, -5.2);
  ctx.lineTo(22, 5.2);
  ctx.lineTo(7.5, 2.4);
  ctx.closePath();
  ctx.fill();

  // Classic amber-terracotta hexagonal pencil shaft
  const shaftGrad = ctx.createLinearGradient(0, -5.5, 0, 5.5);
  shaftGrad.addColorStop(0, '#c97b3b');
  shaftGrad.addColorStop(0.5, '#9d4f22');
  shaftGrad.addColorStop(1, '#5e2b11');
  ctx.fillStyle = shaftGrad;
  ctx.fillRect(21.5, -5.2, 68, 10.4);

  // Brass ferrule highlight
  ctx.fillStyle = '#d8b46c';
  ctx.fillRect(88, -5.2, 8, 10.4);

  // Subtle ink glint at the contact point
  ctx.fillStyle = 'rgba(255, 224, 178, 0.65)';
  ctx.beginPath();
  ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export default function SketchPortraitReveal({
  src,
  alt,
  className = '',
  startDelayMs = 450,
  compact = false,
  frameClassName = 'h-full',
  belowPhotoSlot,
  onReplay,
}: SketchPortraitRevealProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dataRef = useRef<{
    strokes: Stroke[];
    totalDrawWeight: number;
    toneCanvas: HTMLCanvasElement;
  } | null>(null);

  const [photoProgress, setPhotoProgress] = useState(0); // 0 = drawing only, 1 = full crisp photo
  const [phaseLabel, setPhaseLabel] = useState<'sketching' | 'revealing' | 'done'>('sketching');
  const [replayNonce, setReplayNonce] = useState(0);

  const handleReplay = useCallback(() => {
    setPhotoProgress(0);
    setPhaseLabel('sketching');
    setReplayNonce((n) => n + 1);
    onReplay?.();
  }, [onReplay]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setPhotoProgress(1);
      setPhaseLabel('done');
      return;
    }

    let cancelled = false;
    let rafId = 0;

    const startAnimation = () => {
      const canvas = canvasRef.current;
      const extracted = dataRef.current;
      if (!canvas || !extracted || cancelled) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = CANVAS_W * dpr;
      canvas.height = CANVAS_H * dpr;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Pre-build subtle warm sketchbook paper grain once
      const paperCanvas = document.createElement('canvas');
      paperCanvas.width = CANVAS_W;
      paperCanvas.height = CANVAS_H;
      const pCtx = paperCanvas.getContext('2d');
      if (pCtx) {
        const bgGrad = pCtx.createRadialGradient(
          CANVAS_W * 0.48,
          CANVAS_H * 0.36,
          24,
          CANVAS_W * 0.5,
          CANVAS_H * 0.5,
          CANVAS_H * 0.68,
        );
        bgGrad.addColorStop(0, '#f7ecd8');
        bgGrad.addColorStop(0.68, '#ebd8b9');
        bgGrad.addColorStop(1, '#d7be98');
        pCtx.fillStyle = bgGrad;
        pCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Delicate sketchbook paper fibers
        pCtx.strokeStyle = 'rgba(110, 74, 42, 0.045)';
        pCtx.lineWidth = 1;
        for (let y = 10; y < CANVAS_H; y += 7) {
          pCtx.beginPath();
          pCtx.moveTo(0, y);
          pCtx.lineTo(CANVAS_W, y + ((y % 14) - 7) * 0.15);
          pCtx.stroke();
        }
        // Subtle hand-drawn registration border inside sketchbook paper
        pCtx.strokeStyle = 'rgba(92, 58, 32, 0.16)';
        pCtx.lineWidth = 1;
        pCtx.strokeRect(11, 11, CANVAS_W - 22, CANVAS_H - 22);
      }

      const DRAW_DURATION_MS = 4800; // Slow-motion portrait sketching
      const REVEAL_START_MS = 4550; // Overlap gently as photo emerges
      const REVEAL_DURATION_MS = 2500; // Slow-motion photo appearance
      const TOTAL_MS = REVEAL_START_MS + REVEAL_DURATION_MS;

      const t0 = performance.now() + (replayNonce === 0 ? startDelayMs : 120);
      let lastReportedP = -1;

      const renderFrame = (now: number) => {
        if (cancelled) return;
        const elapsed = now - t0;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.drawImage(paperCanvas, 0, 0);

        if (elapsed < 0) {
          rafId = window.requestAnimationFrame(renderFrame);
          return;
        }

        const drawRaw = clamp(elapsed / DRAW_DURATION_MS, 0, 1);
        const drawEase = easeInOutQuad(drawRaw);
        const budget = drawEase * extracted.totalDrawWeight;

        // Soft charcoal/sepia tonal wash fades in gently during second half of sketching
        if (drawRaw > 0.42) {
          const washAlpha = easeOutCubic((drawRaw - 0.42) / 0.58) * 0.52;
          ctx.save();
          ctx.globalAlpha = washAlpha;
          ctx.drawImage(extracted.toneCanvas, 0, 0, CANVAS_W, CANVAS_H);
          ctx.restore();
        }

        // Draw portrait strokes progressively up to current slow-motion budget
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        let tipX = CANVAS_W * 0.5;
        let tipY = CANVAS_H * 0.35;
        let hasTip = false;

        for (let i = 0; i < extracted.strokes.length; i++) {
          const s = extracted.strokes[i];
          if (s.cumStart >= budget) break;

          const frac =
            budget >= s.cumEnd
              ? 1
              : clamp((budget - s.cumStart) / Math.max(0.001, s.cumEnd - s.cumStart), 0, 1);

          ctx.beginPath();
          ctx.strokeStyle = s.isHatch
            ? `rgba(54, 34, 21, ${s.alpha})`
            : `rgba(34, 20, 12, ${s.alpha})`;
          ctx.lineWidth = s.weight;

          const pts = s.points;
          if (frac >= 0.999) {
            ctx.moveTo(pts[0][0], pts[0][1]);
            for (let k = 1; k < pts.length; k++) {
              ctx.lineTo(pts[k][0], pts[k][1]);
            }
            ctx.stroke();
          } else {
            const targetDist = frac * s.totalLen;
            let acc = 0;
            ctx.moveTo(pts[0][0], pts[0][1]);
            tipX = pts[0][0];
            tipY = pts[0][1];
            for (let k = 1; k < pts.length; k++) {
              const segLen = Math.hypot(
                pts[k][0] - pts[k - 1][0],
                pts[k][1] - pts[k - 1][1],
              );
              if (acc + segLen <= targetDist) {
                ctx.lineTo(pts[k][0], pts[k][1]);
                tipX = pts[k][0];
                tipY = pts[k][1];
                acc += segLen;
              } else {
                const r = segLen > 0 ? (targetDist - acc) / segLen : 0;
                tipX = pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * r;
                tipY = pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * r;
                ctx.lineTo(tipX, tipY);
                break;
              }
            }
            ctx.stroke();
            hasTip = true;
          }
        }

        // Animated vintage wooden pencil glides along the active stroke tip
        if (hasTip && drawRaw < 0.995) {
          const nibFade =
            drawRaw < 0.06
              ? drawRaw / 0.06
              : drawRaw > 0.92
                ? (1 - drawRaw) / 0.08
                : 1;
          drawPencilNib(ctx, tipX, tipY, clamp(nibFade, 0, 1));
        }

        // Slow-motion photo reveal progress
        const revRaw = clamp((elapsed - REVEAL_START_MS) / REVEAL_DURATION_MS, 0, 1);
        const revEase = easeInOutQuad(revRaw);
        const quantized = Math.round(revEase * 100) / 100;
        if (revRaw >= 1) {
          if (lastReportedP !== 2) {
            lastReportedP = 2;
            setPhotoProgress(1);
            setPhaseLabel('done');
          }
        } else if (quantized !== lastReportedP) {
          lastReportedP = quantized;
          setPhotoProgress(revEase);
          setPhaseLabel(revRaw > 0.01 ? 'revealing' : 'sketching');
        }

        if (elapsed < TOTAL_MS) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      };

      rafId = window.requestAnimationFrame(renderFrame);
    };

    if (dataRef.current) {
      startAnimation();
    } else {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (cancelled) return;
        try {
          dataRef.current = extractPortraitStrokes(img);
          startAnimation();
        } catch {
          // Graceful fallback if image pixels cannot be read
          setPhotoProgress(1);
          setPhaseLabel('done');
        }
      };
      img.onerror = () => {
        if (!cancelled) {
          setPhotoProgress(1);
          setPhaseLabel('done');
        }
      };
      img.src = src;
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [src, startDelayMs, replayNonce]);

  // Smooth sepia-sketch -> true full-color photographic appearance
  const sepiaAmt = Math.max(0, (1 - photoProgress) * 0.78);
  const satAmt = 0.35 + photoProgress * 0.65;
  const sketchBlendOpacity = Math.max(0, 1 - Math.pow(photoProgress, 1.35));

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <div
        className={`relative w-full ${frameClassName} rounded-t-[160px] rounded-b-[28px] overflow-hidden border border-[#f6ece0]/30 bg-[#ebd8b9]`}
        style={{
          WebkitMaskImage: compact
            ? 'linear-gradient(#000 84%, transparent 100%)'
            : 'linear-gradient(#000 74%, transparent 98%)',
          maskImage: compact
            ? 'linear-gradient(#000 84%, transparent 100%)'
            : 'linear-gradient(#000 74%, transparent 98%)',
        }}
      >
        {/* Base Layer: Live Slow-Motion Hand-Drawn Portrait Sketch Canvas */}
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            opacity: Math.max(0.08, 1 - photoProgress * 0.92),
          }}
        />

        {/* Emerging Layer: Real Studio Photograph appearing smoothly in slow motion */}
        <img
          src={src}
          alt={alt}
          className="relative w-full h-full object-cover object-top"
          style={{
            opacity: photoProgress,
            filter: `sepia(${sepiaAmt.toFixed(3)}) saturate(${satAmt.toFixed(3)}) contrast(${(1.06 - photoProgress * 0.06).toFixed(3)})`,
            transform: `scale(${(1.03 - photoProgress * 0.03).toFixed(4)})`,
            transformOrigin: 'center 35%',
          }}
        />

        {/* Delicate sepia ink contour glaze blending the drawing into the arriving photo */}
        {photoProgress > 0.02 && photoProgress < 0.98 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(255, 232, 194, 0.24), transparent 68%)',
              opacity: Math.sin(photoProgress * Math.PI) * sketchBlendOpacity,
            }}
          />
        )}
      </div>

      {/* Optional Apple Chancery animated name directly beneath the portrait photo */}
      {belowPhotoSlot}

      {/* Subtle status / replay caption below portrait & name */}
      {!compact && (
        <div className="mt-2 flex items-center gap-2 text-[11px] font-semibold tracking-[0.06em] uppercase text-[#f6ece0]/80">
          {phaseLabel === 'sketching' && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FFB833] animate-pulse" />
              <span>Sketching portrait…</span>
            </span>
          )}
          {phaseLabel === 'revealing' && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f6ece0] animate-pulse" />
              <span>Appearing photo…</span>
            </span>
          )}
          {phaseLabel === 'done' && (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#f6ece0]/25 bg-[#2a140a]/45 text-[#f6ece0]/85 hover:text-white hover:border-[#f6ece0]/70 transition-colors cursor-pointer"
            >
              <RotateCcw size={11} aria-hidden="true" />
              <span>Replay sketch</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
