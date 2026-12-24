import { useEffect, useRef } from 'react';

interface HeroGlobeFireballProps {
  portraitSrc: string;
  portraitAlt: string;
}

interface BlastSpark {
  angle: number;
  speed: number;
  drag: number;
  size: number;
  hue: 'white' | 'gold' | 'orange' | 'blue';
  life: number;
  trailLen: number;
}

interface TrailEmber {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  age: number;
  maxAge: number;
  gold: boolean;
}

interface EarthLUT {
  size: number;
  count: number;
  dstOffsets: Uint32Array;
  texRowStarts: Uint32Array;
  lonBase: Float32Array;
  shade: Float32Array;
  spec: Float32Array;
  rim: Float32Array;
  edgeAlpha: Uint8Array;
}

const CYCLE_SEC = 11.4;
const BLAST_SEC = 1.75; // All 4 corner fireballs dash into the rotating 3D Earth & blast at 1.75s
const REVEAL_START_SEC = 1.84; // Slow-motion photo reveal starts right out of the blast
const REVEAL_DUR_SEC = 2.65; // Dramatic 2.65s slow-motion emergence
const FADE_OUT_START_SEC = 10.55; // Smooth crossfade before the next 4-corner strike

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function easeOutQuart(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 4);
}

function easeInCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * c;
}

/**
 * Precomputes a spherical 3D projection lookup table (with Earth's real 23.5deg axial tilt,
 * directional sunlight diffuse shading, specular ocean glint, and Rayleigh blue limb glow)
 * so rotating a photorealistic 3D Planet Earth takes < 0.6ms per frame on a 2D canvas.
 */
function buildEarthLUT(sphereSize: number, texW: number, texH: number): EarthLUT {
  const half = sphereSize * 0.5;
  const radius = half - 2;

  // Earth's real 23.5deg axial tilt
  const tilt = (23.5 * Math.PI) / 180;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);

  // Key sunlight from upper-left front
  const lx = -0.54;
  const ly = -0.32;
  const lz = 0.78;
  const lLen = Math.hypot(lx, ly, lz);
  const sdx = lx / lLen;
  const sdy = ly / lLen;
  const sdz = lz / lLen;

  // Halfway vector for subtle ocean sunlight glint (view dir = (0,0,1))
  const hx = sdx;
  const hy = sdy;
  const hz = sdz + 1;
  const hLen = Math.hypot(hx, hy, hz);
  const hdx = hx / hLen;
  const hdy = hy / hLen;
  const hdz = hz / hLen;

  const dstList: number[] = [];
  const rowList: number[] = [];
  const lonList: number[] = [];
  const shadeList: number[] = [];
  const specList: number[] = [];
  const rimList: number[] = [];
  const alphaList: number[] = [];

  for (let py = 0; py < sphereSize; py++) {
    const ny = (py + 0.5 - half) / radius;
    for (let px = 0; px < sphereSize; px++) {
      const nx = (px + 0.5 - half) / radius;
      const r2 = nx * nx + ny * ny;
      if (r2 > 1.015) continue;

      const dist = Math.sqrt(r2);
      const edge = dist <= 0.985 ? 1 : Math.max(0, (1.015 - dist) / 0.03);
      const clampedR2 = Math.min(0.9999, r2);
      const nz = Math.sqrt(1 - clampedR2);

      // Rotate normal by Earth's axial tilt around Z for geographic lat/lon sampling
      const tx = nx * cosT + ny * sinT;
      const ty = -nx * sinT + ny * cosT;
      const tz = nz;

      const lat = Math.asin(Math.max(-1, Math.min(1, ty)));
      const lon = Math.atan2(tx, tz); // -PI..PI

      const vNorm = 0.5 + lat / Math.PI;
      const tyIdx = Math.max(0, Math.min(texH - 1, Math.floor(vNorm * texH)));
      const uNorm = (lon / (Math.PI * 2) + 1) % 1;

      // Diffuse sun lighting (soft space terminator with subtle ambient bounce)
      const ndotl = nx * sdx + ny * sdy + nz * sdz;
      const diffuse = 0.22 + 0.92 * Math.max(0, ndotl);

      // Specular highlight (stronger over oceans at runtime)
      const ndoth = Math.max(0, nx * hdx + ny * hdy + nz * hdz);
      const spec = Math.pow(ndoth, 22) * 0.42;

      // Atmospheric Rayleigh blue Fresnel glow around the curved limb
      const fresnel = Math.pow(1 - nz, 2.6) * (0.35 + 0.65 * Math.max(0, ndotl + 0.35));

      dstList.push((py * sphereSize + px) * 4);
      rowList.push(tyIdx * texW);
      lonList.push(uNorm * texW);
      shadeList.push(diffuse);
      specList.push(spec);
      rimList.push(fresnel);
      alphaList.push(Math.round(edge * 255));
    }
  }

  return {
    size: sphereSize,
    count: dstList.length,
    dstOffsets: Uint32Array.from(dstList),
    texRowStarts: Uint32Array.from(rowList),
    lonBase: Float32Array.from(lonList),
    shade: Float32Array.from(shadeList),
    spec: Float32Array.from(specList),
    rim: Float32Array.from(rimList),
    edgeAlpha: Uint8Array.from(alphaList),
  };
}

export default function HeroGlobeFireball({
  portraitSrc,
  portraitAlt,
}: HeroGlobeFireballProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const portraitWrapRef = useRef<HTMLDivElement | null>(null);
  const portraitGlowRef = useRef<HTMLDivElement | null>(null);
  const resetCycleRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reducedMQ.matches;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reduced = e.matches;
    };
    reducedMQ.addEventListener('change', onMotionChange);

    // Offscreen 3D Earth sphere buffer (280x280 -> fast & razor crisp)
    const SPHERE_SIZE = 280;
    const earthBuffer = document.createElement('canvas');
    earthBuffer.width = SPHERE_SIZE;
    earthBuffer.height = SPHERE_SIZE;
    const earthCtx = earthBuffer.getContext('2d');
    const earthImageData = earthCtx?.createImageData(SPHERE_SIZE, SPHERE_SIZE) ?? null;

    let texPixels: Uint8ClampedArray | null = null;
    let texW = 0;
    let earthLUT: EarthLUT | null = null;

    const earthImg = new Image();
    earthImg.src = './assets/earth-texture.jpg';
    const initEarthTexture = () => {
      if (!earthImg.naturalWidth || !earthImg.naturalHeight) return;
      texW = earthImg.naturalWidth;
      const texH = earthImg.naturalHeight;
      const tmp = document.createElement('canvas');
      tmp.width = texW;
      tmp.height = texH;
      const tctx = tmp.getContext('2d');
      if (!tctx) return;
      tctx.drawImage(earthImg, 0, 0);
      texPixels = tctx.getImageData(0, 0, texW, texH).data;
      earthLUT = buildEarthLUT(SPHERE_SIZE, texW, texH);
    };
    earthImg.onload = initEarthTexture;
    if (earthImg.complete && earthImg.naturalWidth > 0) {
      initEarthTexture();
    }

    // Pre-generate 160 deterministic blast sparks for the 4-fireball mega-blast
    const rand = mulberry32(20261224);
    const blastSparks: BlastSpark[] = Array.from({ length: 160 }, (_, i) => {
      const palettePick = i % 10;
      const hue: BlastSpark['hue'] =
        palettePick < 2
          ? 'white'
          : palettePick < 6
            ? 'gold'
            : palettePick < 9
              ? 'orange'
              : 'blue';
      return {
        angle: rand() * Math.PI * 2,
        speed: 0.24 + Math.pow(rand(), 0.72) * 0.98,
        drag: 1.0 + rand() * 1.45,
        size: 1.2 + rand() * 3.2,
        hue,
        life: 1.7 + rand() * 2.5,
        trailLen: 10 + rand() * 26,
      };
    });

    const trailEmbers: TrailEmber[] = [];

    let width = parent.clientWidth || window.innerWidth;
    let height = parent.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = parent.clientWidth || window.innerWidth;
      height = parent.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let cycleStartMs = performance.now();
    resetCycleRef.current = () => {
      cycleStartMs = performance.now();
      trailEmbers.length = 0;
    };

    let lastNowMs = performance.now();
    let prevLoopT = 0;

    // Render continuously rotating 3D Planet Earth directly onto the hero canvas behind the photo
    const drawRotating3DEarth = (
      cx: number,
      cy: number,
      R: number,
      tSec: number,
      blastBoost: number,
    ) => {
      // Starting longitude ~78degE (centered near India/Asia!) then smoothly spinning continuously
      const spinRad = reduced ? 1.35 : 1.35 + tSec * 0.42;

      ctx.save();

      // 1. NASA Rayleigh electric-blue atmospheric halo around the 3D Earth
      ctx.globalCompositeOperation = 'lighter';
      const atmoR = R * (1.36 + blastBoost * 0.22);
      const atmoGrad = ctx.createRadialGradient(cx, cy, R * 0.78, cx, cy, atmoR);
      atmoGrad.addColorStop(0, `rgba(92, 186, 255, ${(0.52 + blastBoost * 0.35).toFixed(3)})`);
      atmoGrad.addColorStop(0.45, `rgba(38, 126, 245, ${(0.22 + blastBoost * 0.16).toFixed(3)})`);
      atmoGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = atmoGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, atmoR, 0, Math.PI * 2);
      ctx.fill();

      // 2. Render 3D spherically projected Earth pixels
      if (earthLUT && texPixels && earthCtx && earthImageData) {
        const out = earthImageData.data;
        const { count, dstOffsets, texRowStarts, lonBase, shade, spec, rim, edgeAlpha } = earthLUT;
        // Shift longitude continuously across the seamless 360deg equirectangular Earth texture
        const uShift = (((-spinRad / (Math.PI * 2)) % 1) + 1) % 1;
        const pxShift = uShift * texW;
        const flashAdd = blastBoost * 75;

        for (let i = 0; i < count; i++) {
          let tx = (lonBase[i] + pxShift) | 0;
          if (tx >= texW) tx -= texW;
          const sOff = (texRowStarts[i] + tx) << 2;

          const sr = texPixels[sOff];
          const sg = texPixels[sOff + 1];
          const sb = texPixels[sOff + 2];

          // Ocean gets brighter specular glint than land
          const isOcean = sb > sg + 14 && sb > sr + 24;
          const sh = shade[i];
          const sp = isOcean ? spec[i] * 255 : spec[i] * 48;
          const rm = rim[i];

          let r = sr * sh + sp + rm * 78 + flashAdd;
          let g = sg * sh + sp + rm * 168 + flashAdd * 0.85;
          let b = sb * sh + sp + rm * 255 + flashAdd * 0.55;

          const dOff = dstOffsets[i];
          out[dOff] = r > 255 ? 255 : r;
          out[dOff + 1] = g > 255 ? 255 : g;
          out[dOff + 2] = b > 255 ? 255 : b;
          out[dOff + 3] = edgeAlpha[i];
        }

        earthCtx.putImageData(earthImageData, 0, 0);

        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(earthBuffer, cx - R, cy - R, R * 2, R * 2);
      } else {
        // Brief clean fallback sphere while earth-texture.jpg decodes on first paint
        ctx.globalCompositeOperation = 'source-over';
        const fb = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
        fb.addColorStop(0, '#3898e8');
        fb.addColorStop(0.65, '#123e7a');
        fb.addColorStop(1, '#06132b');
        ctx.fillStyle = fb;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Crisp atmospheric inner rim sheen so Earth reads unmistakably as a glossy 3D planet
      ctx.globalCompositeOperation = 'lighter';
      const rimGrad = ctx.createRadialGradient(
        cx - R * 0.18,
        cy - R * 0.15,
        R * 0.72,
        cx,
        cy,
        R,
      );
      rimGrad.addColorStop(0, 'rgba(120, 205, 255, 0)');
      rimGrad.addColorStop(0.84, 'rgba(105, 196, 255, 0.24)');
      rimGrad.addColorStop(1, 'rgba(190, 232, 255, 0.62)');
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawFireball = (
      fx: number,
      fy: number,
      vx: number,
      vy: number,
      radius: number,
      intensity: number,
      dtSec: number,
    ) => {
      const speed = Math.max(1, Math.hypot(vx, vy));
      const nx = vx / speed;
      const ny = vy / speed;

      // Spawn fiery trail embers behind each of the 4 dashing fireballs
      if (!reduced && dtSec > 0 && trailEmbers.length < 220) {
        const spawnCount = intensity > 0.65 ? 3 : 2;
        for (let i = 0; i < spawnCount; i++) {
          const jitter = (Math.random() - 0.5) * radius * 0.85;
          trailEmbers.push({
            x: fx - nx * radius * 0.45 - ny * jitter,
            y: fy - ny * radius * 0.45 + nx * jitter,
            vx: -nx * (65 + Math.random() * 125) + (Math.random() - 0.5) * 58,
            vy: -ny * (65 + Math.random() * 125) + (Math.random() - 0.5) * 58,
            r: 1.3 + Math.random() * 2.9,
            age: 0,
            maxAge: 0.32 + Math.random() * 0.42,
            gold: Math.random() < 0.55,
          });
        }
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Blazing elongated molten fire tail pointing opposite the fireball velocity
      const tailLen = radius * (4.8 + intensity * 3.2);
      const tailX = fx - nx * tailLen;
      const tailY = fy - ny * tailLen;

      const tailGrad = ctx.createLinearGradient(fx, fy, tailX, tailY);
      tailGrad.addColorStop(0, 'rgba(255, 250, 218, 0.96)');
      tailGrad.addColorStop(0.24, 'rgba(255, 168, 42, 0.86)');
      tailGrad.addColorStop(0.58, 'rgba(242, 72, 16, 0.42)');
      tailGrad.addColorStop(1, 'rgba(180, 28, 0, 0)');

      ctx.fillStyle = tailGrad;
      ctx.beginPath();
      ctx.moveTo(fx - ny * radius * 0.9, fy + nx * radius * 0.9);
      ctx.quadraticCurveTo(
        fx - nx * tailLen * 0.45 - ny * radius * 0.4,
        fy - ny * tailLen * 0.45 + nx * radius * 0.4,
        tailX,
        tailY,
      );
      ctx.quadraticCurveTo(
        fx - nx * tailLen * 0.45 + ny * radius * 0.4,
        fy - ny * tailLen * 0.45 - nx * radius * 0.4,
        fx + ny * radius * 0.9,
        fy - nx * radius * 0.9,
      );
      ctx.closePath();
      ctx.fill();

      // Molten outer plasma glow
      const outerR = radius * 3.2;
      const outerGrad = ctx.createRadialGradient(fx, fy, radius * 0.18, fx, fy, outerR);
      outerGrad.addColorStop(0, 'rgba(255, 255, 242, 1)');
      outerGrad.addColorStop(0.22, 'rgba(255, 198, 72, 0.92)');
      outerGrad.addColorStop(0.54, 'rgba(255, 88, 16, 0.46)');
      outerGrad.addColorStop(1, 'rgba(255, 42, 0, 0)');
      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.arc(fx, fy, outerR, 0, Math.PI * 2);
      ctx.fill();

      // White-hot core
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath();
      ctx.arc(fx, fy, radius * 0.7, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const render = (nowMs: number) => {
      const dtSec = Math.min(0.05, Math.max(0, (nowMs - lastNowMs) / 1000));
      lastNowMs = nowMs;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const isDesktop = width >= 640;
      const baseEarthX = isDesktop ? width * 0.53 : width * 0.5;
      const baseEarthY = isDesktop ? height * 0.35 : height * 0.34;
      const minDim = Math.min(width, height);
      // 3D Earth radius generously larger than the centered portrait so continents & oceans visibly orbit behind it
      const earthR = isDesktop
        ? Math.min(176, Math.max(130, minDim * 0.185))
        : Math.min(110, Math.max(92, minDim * 0.26));

      const loopT = reduced
        ? REVEAL_START_SEC + REVEAL_DUR_SEC + 1.0
        : ((nowMs - cycleStartMs) / 1000) % CYCLE_SEC;

      if (loopT < prevLoopT) {
        trailEmbers.length = 0;
      }
      prevLoopT = loopT;

      const postBlast = loopT - BLAST_SEC;

      // Damped impact recoil shake right when all 4 fireballs slam into Earth
      let shakeX = 0;
      let shakeY = 0;
      if (!reduced && postBlast >= 0 && postBlast < 0.85) {
        const decay = Math.exp(-7.0 * postBlast);
        shakeX = Math.sin(56 * postBlast) * 8.5 * decay;
        shakeY = Math.cos(49 * postBlast) * 7.5 * decay;
      }

      const earthX = baseEarthX + shakeX;
      const earthY = baseEarthY + shakeY;

      const blastBoost =
        postBlast >= 0 && postBlast < 1.65
          ? Math.exp(-2.5 * postBlast)
          : loopT < BLAST_SEC && loopT > BLAST_SEC - 0.38
            ? ((loopT - (BLAST_SEC - 0.38)) / 0.38) * 0.65
            : 0;

      // 1. Continuously rotating photorealistic 3D Planet Earth behind the photo
      drawRotating3DEarth(earthX, earthY, earthR, nowMs / 1000, blastBoost);

      // 2. FOUR BLAZING FIREBALLS launching from ALL 4 CORNERS and dashing into the rotating 3D Earth
      if (!reduced && loopT < BLAST_SEC) {
        const u = loopT / BLAST_SEC;
        // Curved approach (0..0.66) -> rapid converging DASH into Earth (0.66..1.0)!
        const progress =
          u < 0.66
            ? (u / 0.66) * 0.56
            : 0.56 + 0.44 * easeInCubic((u - 0.66) / 0.34);

        const dashBoost = u > 0.66 ? (u - 0.66) / 0.34 : 0;
        const fireR = (isDesktop ? 15 : 11) * (0.72 + 0.58 * progress + 0.35 * dashBoost);

        // 4 corners curving gracefully inward toward (earthX, earthY)
        const corners = [
          // Top-Left corner
          { sx: -width * 0.02, sy: -height * 0.02, cx: width * 0.28, cy: height * 0.05 },
          // Top-Right corner
          { sx: width * 1.02, sy: -height * 0.02, cx: width * 0.82, cy: height * 0.05 },
          // Bottom-Left corner
          { sx: -width * 0.02, sy: height * 1.02, cx: width * 0.22, cy: height * 0.78 },
          // Bottom-Right corner
          { sx: width * 1.02, sy: height * 1.02, cx: width * 0.84, cy: height * 0.76 },
        ];

        const inv = 1 - progress;
        for (let i = 0; i < corners.length; i++) {
          const c = corners[i];
          const fx =
            inv * inv * c.sx + 2 * inv * progress * c.cx + progress * progress * earthX;
          const fy =
            inv * inv * c.sy + 2 * inv * progress * c.cy + progress * progress * earthY;
          const vx = 2 * inv * (c.cx - c.sx) + 2 * progress * (earthX - c.cx);
          const vy = 2 * inv * (c.cy - c.sy) + 2 * progress * (earthY - c.cy);

          drawFireball(fx, fy, vx, vy, fireR, dashBoost, dtSec);
        }
      }

      // Draw fading trail embers from all 4 fireball paths
      if (trailEmbers.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = trailEmbers.length - 1; i >= 0; i--) {
          const em = trailEmbers[i];
          em.age += dtSec;
          if (em.age >= em.maxAge) {
            trailEmbers.splice(i, 1);
            continue;
          }
          em.x += em.vx * dtSec;
          em.y += em.vy * dtSec;
          em.vx *= 0.94;
          em.vy *= 0.94;
          const a = 1 - em.age / em.maxAge;
          ctx.fillStyle = em.gold
            ? `rgba(255, 214, 112, ${(a * 0.9).toFixed(3)})`
            : `rgba(255, 110, 32, ${(a * 0.85).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(em.x, em.y, em.r * (0.4 + 0.6 * a), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. 4-FIREBALL MEGA-BLAST: thermal supernova flash, triple shockwaves & 160 slow-motion embers
      if (!reduced && postBlast >= 0 && postBlast < 4.4) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Intense thermal blast core
        if (postBlast < 1.45) {
          const flashA = Math.exp(-3.2 * postBlast);
          const flashR = earthR * (1.35 + postBlast * 3.1);
          const fGrad = ctx.createRadialGradient(earthX, earthY, 0, earthX, earthY, flashR);
          fGrad.addColorStop(0, `rgba(255, 255, 246, ${(1.0 * flashA).toFixed(3)})`);
          fGrad.addColorStop(0.24, `rgba(255, 192, 78, ${(0.86 * flashA).toFixed(3)})`);
          fGrad.addColorStop(0.55, `rgba(255, 92, 22, ${(0.42 * flashA).toFixed(3)})`);
          fGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = fGrad;
          ctx.beginPath();
          ctx.arc(earthX, earthY, flashR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Triple concentric shockwave rings (white-gold, fiery orange, Earth atmosphere blue)
        const rings = [
          { delay: 0, dur: 1.2, maxR: minDim * 0.66, color: '255, 232, 160', w: 5.0 },
          { delay: 0.08, dur: 1.5, maxR: minDim * 0.76, color: '255, 128, 44', w: 3.4 },
          { delay: 0.16, dur: 1.75, maxR: minDim * 0.84, color: '104, 196, 255', w: 2.2 },
        ];
        for (const ring of rings) {
          const rt = postBlast - ring.delay;
          if (rt <= 0 || rt >= ring.dur) continue;
          const u = easeOutQuart(rt / ring.dur);
          const alpha = Math.pow(1 - rt / ring.dur, 1.75) * 0.88;
          ctx.strokeStyle = `rgba(${ring.color}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(0.9, ring.w * (1 - u * 0.75));
          ctx.beginPath();
          ctx.arc(earthX, earthY, earthR * 0.5 + ring.maxR * u, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 160 radial fire-blast sparks decelerating into slow-motion glowing embers
        for (let i = 0; i < blastSparks.length; i++) {
          const sp = blastSparks[i];
          if (postBlast > sp.life) continue;
          const dist =
            ((1 - Math.exp(-sp.drag * postBlast)) / sp.drag) *
            sp.speed *
            minDim *
            0.98;
          const sx = earthX + Math.cos(sp.angle) * dist;
          const sy = earthY + Math.sin(sp.angle) * dist;

          const velFactor = Math.exp(-sp.drag * postBlast);
          const tail = sp.trailLen * velFactor;
          const tx = sx - Math.cos(sp.angle) * tail;
          const ty = sy - Math.sin(sp.angle) * tail;

          const fade = Math.pow(1 - postBlast / sp.life, 1.3);
          const rgb =
            sp.hue === 'white'
              ? '255, 252, 238'
              : sp.hue === 'gold'
                ? '255, 206, 92'
                : sp.hue === 'orange'
                  ? '255, 108, 34'
                  : '120, 206, 255';

          ctx.strokeStyle = `rgba(${rgb}, ${(fade * 0.9).toFixed(3)})`;
          ctx.lineWidth = sp.size * (0.45 + 0.55 * fade);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }

        ctx.restore();
      }

      // 4. Stationary studio portrait emerging in SLOW MOTION right out of the 4-fireball blast (ZERO rotation!)
      const wrap = portraitWrapRef.current;
      const glow = portraitGlowRef.current;
      if (wrap) {
        if (reduced) {
          wrap.style.opacity = '1';
          wrap.style.transform = 'translate3d(0, 0, 0) scale(1)';
          wrap.style.filter = 'none';
          if (glow) glow.style.opacity = '0.35';
        } else if (loopT < REVEAL_START_SEC) {
          wrap.style.opacity = '0';
          wrap.style.transform = 'translate3d(0, 0, 0) scale(0.45)';
          wrap.style.filter = 'blur(12px) brightness(2.2)';
          if (glow) glow.style.opacity = '0';
        } else if (loopT < REVEAL_START_SEC + REVEAL_DUR_SEC) {
          const u = (loopT - REVEAL_START_SEC) / REVEAL_DUR_SEC;
          const slow = easeOutQuart(u);
          const opacity = Math.min(1, Math.pow(u, 0.72) * 1.15);
          const scale = 0.45 + 0.55 * slow;
          const blurPx = Math.max(0, (1 - slow) * 12);
          const bright = 1 + (1 - slow) * 1.2;
          wrap.style.opacity = opacity.toFixed(3);
          wrap.style.transform = `translate3d(${(shakeX * 0.35).toFixed(2)}px, ${(shakeY * 0.35).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
          wrap.style.filter = `blur(${blurPx.toFixed(2)}px) brightness(${bright.toFixed(3)})`;
          if (glow) glow.style.opacity = (0.35 + (1 - slow) * 0.65).toFixed(3);
        } else if (loopT < FADE_OUT_START_SEC) {
          wrap.style.opacity = '1';
          wrap.style.transform = 'translate3d(0, 0, 0) scale(1)';
          wrap.style.filter = 'none';
          if (glow) glow.style.opacity = '0.3';
        } else {
          const outU = Math.min(1, (loopT - FADE_OUT_START_SEC) / (CYCLE_SEC - FADE_OUT_START_SEC));
          const a = 1 - easeOutQuart(outU);
          const s = 1 - outU * 0.08;
          wrap.style.opacity = a.toFixed(3);
          wrap.style.transform = `translate3d(0, 0, 0) scale(${s.toFixed(4)})`;
          wrap.style.filter = `blur(${(outU * 5).toFixed(2)}px)`;
          if (glow) glow.style.opacity = (a * 0.3).toFixed(3);
        }
      }
    };

    let rafId = 0;
    const loop = (now: number) => {
      render(now);
      rafId = window.requestAnimationFrame(loop);
    };
    render(performance.now());
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      reducedMQ.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <>
      {/* Full-hero canvas rendering continuously rotating 3D Earth + 4-corner fireballs & blast */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      />

      {/* Stationary (non-rotating) professional studio portrait emerging in slow motion after the 4-fireball blast */}
      <div
        onClick={() => resetCycleRef.current?.()}
        title="Click to replay fireball blast"
        className="cursor-pointer absolute left-1/2 sm:left-[53%] top-[34%] sm:top-[35%] -translate-x-1/2 -translate-y-1/2 z-[15]"
      >
        <div
          ref={portraitWrapRef}
          style={{ opacity: 0, willChange: 'transform, opacity, filter' }}
          className="relative w-32 h-32 sm:w-44 sm:h-44 lg:w-48 lg:h-48 rounded-full"
        >
          {/* Luminous atmospheric halo behind portrait edge */}
          <div
            ref={portraitGlowRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(110,198,255,0.52)_0%,rgba(255,186,86,0.32)_52%,transparent_72%)]"
          />

          <div className="relative w-full h-full rounded-full overflow-hidden border-2 border-white/65 shadow-[0_12px_42px_rgba(0,0,0,0.68),inset_0_0_16px_rgba(255,255,255,0.2)] bg-[#0e121e]">
            <img
              src={portraitSrc}
              alt={portraitAlt}
              width={192}
              height={192}
              className="w-full h-full object-cover object-top select-none"
              draggable={false}
            />
          </div>
        </div>
      </div>
    </>
  );
}
