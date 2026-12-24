import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS, toProjectSlug } from '../data/projects';

/* ============================================================================
   1. Exact Higgsfield / CloudFront Casebook Assets & Sprite Crops
   ============================================================================ */
const ASSETS = {
  room: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034003_29e8ed68-a208-4a3c-8915-9aaf912a08c1.png&w=1344&q=85',
  roomloop:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261214_034208_f6f4ee52-2ecb-451d-a587-61097b6994c8.mp4',
  base07:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034007_b4b15e7e-e1ed-48a2-85a0-dc5e5155e508.png&w=1024&q=85',
  base08:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034013_beb9b956-06b3-4e2a-8ede-ee2f07f7683f.png&w=1024&q=85',
  base09:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034016_39e9e409-1173-4e6e-bfa3-85a47ad936d7.png&w=1024&q=85',
  ink07:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034156_cea30f73-b579-446b-a409-0f2b56f21287.png&w=1024&q=85',
  ink08:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034158_7717ba5f-0d0a-459b-8f22-b887d68c4832.png&w=1024&q=85',
  ink09:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034200_3920ab23-51b1-4bff-852b-fddc1e3f78e4.png&w=1024&q=85',
  sheetA:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034009_57542f19-154a-4c62-84f3-b8fc1f4aa3da.png&w=1024&q=85',
  sheetB:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034011_8cbe4471-2567-4bf0-9f69-75d50e509a94.png&w=1024&q=85',
  sheet08:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034015_cacc2e5b-668d-4355-ad8b-deeda9d453c8.png&w=1024&q=85',
  sheet09:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034054_9e20b0d9-1ac3-4993-94e5-2eb067d44fb9.png&w=1024&q=85',
} as const;

interface SpriteRect {
  sheet: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const SPRITES: Record<string, SpriteRect> = {
  magnifier: { sheet: ASSETS.sheetA, x: 116, y: 22, w: 275, h: 484 },
  photo07a: { sheet: ASSETS.sheetA, x: 66, y: 555, w: 382, h: 419 },
  photo07b: { sheet: ASSETS.sheetA, x: 577, y: 556, w: 377, h: 423 },
  note: { sheet: ASSETS.sheetB, x: 24, y: 66, w: 466, h: 392 },
  binder: { sheet: ASSETS.sheetB, x: 550, y: 175, w: 448, h: 228 },
  banner: { sheet: ASSETS.sheetB, x: 13, y: 675, w: 487, h: 174 },
  pin: { sheet: ASSETS.sheetB, x: 639, y: 654, w: 130, h: 202 },
  watch: { sheet: ASSETS.sheet08, x: 28, y: 22, w: 462, h: 462 },
  photo08a: { sheet: ASSETS.sheet08, x: 60, y: 532, w: 388, h: 459 },
  photo08b: { sheet: ASSETS.sheet08, x: 567, y: 534, w: 388, h: 457 },
  key: { sheet: ASSETS.sheet09, x: 12, y: 32, w: 465, h: 438 },
  photo09a: { sheet: ASSETS.sheet09, x: 58, y: 512, w: 393, h: 467 },
  photo09b: { sheet: ASSETS.sheet09, x: 572, y: 515, w: 386, h: 467 },
};

function spriteStyle(sp: SpriteRect): CSSProperties {
  return {
    backgroundImage: `url("${sp.sheet}")`,
    backgroundSize: `${(1024 / sp.w) * 100}% ${(1024 / sp.h) * 100}%`,
    backgroundPosition: `${(sp.x / (1024 - sp.w)) * 100}% ${(sp.y / (1024 - sp.h)) * 100}%`,
    backgroundRepeat: 'no-repeat',
    aspectRatio: `${sp.w} / ${sp.h}`,
    width: '100%',
  };
}

/* ============================================================================
   2. Exact 3D Projection & Unprojection Math (Section 6)
   ============================================================================ */
const BOOK_W = 900;
const BOOK_H = 605;
const STAGE_LEFT = 400;
const STAGE_TOP = 60;
const POSE = {
  cx: 528.741,
  cy: 295.829,
  s: 0.984,
  rx: (19.846 * Math.PI) / 180,
  ry: (22.04 * Math.PI) / 180,
  rz: (-11.131 * Math.PI) / 180,
  P: 1428.395,
};

function projectBook(
  u: number,
  v: number,
  z: number,
  tiltXRad = 0,
  tiltYRad = 0,
): { x: number; y: number } {
  const x = (u - BOOK_W * 0.5) * POSE.s;
  const y = (v - BOOK_H * 0.5) * POSE.s;
  const zz = z * POSE.s;

  const ay = POSE.ry + tiltYRad;
  const cosA = Math.cos(ay);
  const sinA = Math.sin(ay);
  const x1 = x * cosA + zz * sinA;
  const z1 = -x * sinA + zz * cosA;

  const ax = POSE.rx + tiltXRad;
  const cosB = Math.cos(ax);
  const sinB = Math.sin(ax);
  const y1 = y * cosB - z1 * sinB;
  const z2 = y * sinB + z1 * cosB;

  const cosC = Math.cos(POSE.rz);
  const sinC = Math.sin(POSE.rz);
  const X = x1 * cosC - y1 * sinC;
  const Y = x1 * sinC + y1 * cosC;

  const k = POSE.P / (POSE.P - z2);
  return { x: POSE.cx + X * k, y: POSE.cy + Y * k };
}

function unprojectBook(
  targetX: number,
  targetY: number,
  z: number,
  tiltXRad = 0,
  tiltYRad = 0,
): { u: number; v: number } {
  let u = BOOK_W * 0.5;
  let v = BOOK_H * 0.5;
  for (let i = 0; i < 12; i++) {
    const p = projectBook(u, v, z, tiltXRad, tiltYRad);
    const ex = targetX - p.x;
    const ey = targetY - p.y;
    if (Math.hypot(ex, ey) < 0.02) break;

    const pu = projectBook(u + 1, v, z, tiltXRad, tiltYRad);
    const pv = projectBook(u, v + 1, z, tiltXRad, tiltYRad);
    const j11 = pu.x - p.x;
    const j21 = pu.y - p.y;
    const j12 = pv.x - p.x;
    const j22 = pv.y - p.y;
    const det = j11 * j22 - j12 * j21;
    if (Math.abs(det) < 1e-6) break;

    u += (ex * j22 - ey * j12) / det;
    v += (-ex * j21 + ey * j11) / det;
  }
  return { u, v };
}

/** Adjust centre (x, y) at height z so it visually aligns over the exact flat page spot (x, y, 0). */
function depthPlace(x: number, y: number, z: number): { x: number; y: number } {
  const flat = projectBook(x, y, 0);
  const corr = unprojectBook(flat.x, flat.y, z);
  return { x: corr.u, y: corr.v };
}

// Magnifier lens exact metrics (Section 7)
const MAG_W = 182;
const MAG_SCALE = MAG_W / SPRITES.magnifier.w;
const MAG_H = SPRITES.magnifier.h * MAG_SCALE;
const RING_X = 137 * MAG_SCALE;
const RING_Y = 138 * MAG_SCALE;
const LENS_R = 101 * MAG_SCALE;
const LENS_ZOOM = 1.65;
const LENS_Z = 44;
const LENS_REST = unprojectBook(835 - STAGE_LEFT, 335 - STAGE_TOP, LENS_Z);
const LENS_REST_ROT = -23;

/* ============================================================================
   3. Three Visual Spread Themes Cycled Across Naveena's 7 Real Projects
   ============================================================================ */
interface SpreadVisualPreset {
  base: string;
  ink: string;
  photoA: { sprite: SpriteRect; x: number; y: number; w: number; rot: number };
  photoB: { sprite: SpriteRect; x: number; y: number; w: number; rot: number };
  card: { x: number; y: number; w: number; rot: number };
  cutout: { sprite: SpriteRect; x: number; y: number; w: number; rot: number; label: string } | null;
  stringPoints: Array<[number, number]>;
  closedString: boolean;
}

const SPREAD_VISUALS: SpreadVisualPreset[] = [
  {
    base: ASSETS.base07,
    ink: ASSETS.ink07,
    photoA: { sprite: SPRITES.photo07a, x: 572, y: 352, w: 182, rot: -3 },
    photoB: { sprite: SPRITES.photo07b, x: 697, y: 434, w: 178, rot: 8 },
    card: { x: 722, y: 168, w: 332, rot: -5 },
    cutout: null,
    stringPoints: [
      [163, 231],
      [96, 394],
      [261, 363],
    ],
    closedString: true,
  },
  {
    base: ASSETS.base08,
    ink: ASSETS.ink08,
    photoA: { sprite: SPRITES.photo08a, x: 690, y: 388, w: 168, rot: -4 },
    photoB: { sprite: SPRITES.photo08b, x: 800, y: 472, w: 160, rot: 6 },
    card: { x: 722, y: 168, w: 332, rot: -4 },
    cutout: { sprite: SPRITES.watch, x: 566, y: 520, w: 128, rot: -10, label: 'Brass pocket watch' },
    stringPoints: [
      [379, 283],
      [341, 440],
      [501, 408],
    ],
    closedString: false,
  },
  {
    base: ASSETS.base09,
    ink: ASSETS.ink09,
    photoA: { sprite: SPRITES.photo09a, x: 690, y: 388, w: 168, rot: -3 },
    photoB: { sprite: SPRITES.photo09b, x: 800, y: 472, w: 160, rot: 7 },
    card: { x: 722, y: 168, w: 332, rot: -5 },
    cutout: { sprite: SPRITES.key, x: 566, y: 522, w: 128, rot: 8, label: 'Brass key' },
    stringPoints: [
      [251, 322],
      [386, 290],
      [51, 540],
    ],
    closedString: false,
  },
];

function buildStringSvg(points: Array<[number, number]>, closed: boolean) {
  let d = `M${points[0][0]} ${points[0][1]}`;
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    d += ` L${points[i][0]} ${points[i][1]}`;
    len += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  }
  if (closed && points.length > 2) {
    d += ' Z';
    len += Math.hypot(
      points[0][0] - points[points.length - 1][0],
      points[0][1] - points[points.length - 1][1],
    );
  }
  return { d, len: Math.ceil(len) };
}

interface CasebookWorkSectionProps {
  portraitSrc: string;
}

export default function CasebookWorkSection({
  portraitSrc,
}: CasebookWorkSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lensInkIndex, setLensInkIndex] = useState(0);
  const [turnState, setTurnState] = useState<{
    dir: 1 | -1;
    from: number;
    to: number;
  } | null>(null);
  const [entryKey, setEntryKey] = useState(0);
  const [bannerFading, setBannerFading] = useState(false);
  const [bannerText, setBannerText] = useState('— Project 01 —');
  const [isStacked, setIsStacked] = useState(false);
  const [frameScale, setFrameScale] = useState(1);
  const [mobileStageScale, setMobileStageScale] = useState(0.35);

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mobileStageWrapRef = useRef<HTMLDivElement | null>(null);
  const bookRef = useRef<HTMLDivElement | null>(null);
  const magHolderRef = useRef<HTMLDivElement | null>(null);
  const magLensRef = useRef<HTMLDivElement | null>(null);
  const magInkRef = useRef<HTMLDivElement | null>(null);
  const videoARef = useRef<HTMLVideoElement | null>(null);
  const videoBRef = useRef<HTMLVideoElement | null>(null);

  const turningRef = useRef(false);
  const reducedRef = useRef(false);
  const swipeStartRef = useRef<{ x: number; y: number; onPages: boolean } | null>(null);

  // Preload all spread bases & cyan ink maps so page turns never flash
  useEffect(() => {
    const urls = [
      ASSETS.base07,
      ASSETS.base08,
      ASSETS.base09,
      ASSETS.ink07,
      ASSETS.ink08,
      ASSETS.ink09,
      ASSETS.sheetA,
      ASSETS.sheetB,
      ASSETS.sheet08,
      ASSETS.sheet09,
    ];
    urls.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Responsive desktop design-frame scaling vs stacked tablet/phone layout
  useEffect(() => {
    const updateLayout = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const stacked = vw <= 820 || vw / Math.max(1, vh) <= 11 / 10;
      setIsStacked(stacked);
      setFrameScale(Math.min(vw / 1440, vh / 900, 1));
      if (mobileStageWrapRef.current) {
        setMobileStageScale(mobileStageWrapRef.current.clientWidth / 1020);
      } else {
        setMobileStageScale(Math.min(1, (vw - 36) / 1020));
      }
    };
    updateLayout();
    window.addEventListener('resize', updateLayout, { passive: true });
    return () => window.removeEventListener('resize', updateLayout);
  }, []);

  // Dual-video seamless terracotta study room loop (crossfade at 4.84s over 0.2s)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedRef.current = mq.matches;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedRef.current = e.matches;
    };
    mq.addEventListener('change', onMotionChange);

    const vA = videoARef.current;
    const vB = videoBRef.current;
    if (!vA || !vB || reducedRef.current) {
      return () => mq.removeEventListener('change', onMotionChange);
    }

    let active: HTMLVideoElement = vA;
    let standby: HTMLVideoElement = vB;
    let crossfading = false;
    let firstShown = false;

    vA.style.opacity = '0';
    vB.style.opacity = '0';
    vA.style.zIndex = '2';
    vB.style.zIndex = '1';

    const onReady = () => {
      if (firstShown) return;
      firstShown = true;
      vA.style.transition = 'opacity 0.6s ease';
      vA.style.opacity = '1';
      window.setTimeout(() => {
        vA.style.transition = '';
      }, 650);
    };
    vA.addEventListener('loadeddata', onReady, { once: true });
    vA.play().catch(() => {});

    let rafId = 0;
    const tick = () => {
      if (!reducedRef.current) {
        if (!crossfading && active.currentTime >= 4.84) {
          crossfading = true;
          standby.currentTime = 0;
          standby.style.zIndex = '3';
          active.style.zIndex = '2';
          standby.style.opacity = '0';
          standby.play().catch(() => {});
        }
        if (crossfading) {
          const op = Math.min(1, standby.currentTime / 0.2);
          standby.style.opacity = op.toFixed(3);
          if (op >= 1) {
            active.pause();
            active.currentTime = 0;
            active.style.opacity = '0';
            active.style.zIndex = '1';
            standby.style.zIndex = '2';
            const prev = active;
            active = standby;
            standby = prev;
            crossfading = false;
          }
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      vA.removeEventListener('loadeddata', onReady);
      mq.removeEventListener('change', onMotionChange);
    };
  }, []);

  // Real-time 3D pointer book tilt spring + cursor-following 1.65x brass magnifier lens spring
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const book = bookRef.current;
    const magHolder = magHolderRef.current;
    const magLens = magLensRef.current;
    const magInk = magInkRef.current;
    if (!section || !stage || !book || !magHolder || !magLens || !magInk) return;

    let tiltX = 0;
    let tiltY = 0;
    let vxTilt = 0;
    let vyTilt = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;

    let lensU = LENS_REST.u;
    let lensV = LENS_REST.v;
    let lensRot = LENS_REST_ROT;
    let vU = 0;
    let vV = 0;
    let vRot = 0;
    let targetU = LENS_REST.u;
    let targetV = LENS_REST.v;
    let targetRot = LENS_REST_ROT;

    let pointerInsideBook = false;
    let pointerClientX = 0;
    let pointerClientY = 0;
    let leaveTimer: number | null = null;

    const aimLensAtClient = (clientX: number, clientY: number) => {
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      const sx = ((clientX - rect.left) / rect.width) * 1020;
      const sy = ((clientY - rect.top) / rect.height) * 700;
      const p = unprojectBook(
        sx,
        sy,
        LENS_Z,
        (tiltX * Math.PI) / 180,
        (tiltY * Math.PI) / 180,
      );
      const inBook =
        p.u >= 8 && p.u <= BOOK_W - 8 && p.v >= 8 && p.v <= BOOK_H - 8;
      if (inBook) {
        if (leaveTimer) {
          window.clearTimeout(leaveTimer);
          leaveTimer = null;
        }
        pointerInsideBook = true;
        targetU = p.u;
        targetV = p.v;
        targetRot = -23 + ((p.u - 450) / 450) * 10;
        return true;
      }
      if (pointerInsideBook) {
        pointerInsideBook = false;
        if (leaveTimer) window.clearTimeout(leaveTimer);
        leaveTimer = window.setTimeout(() => {
          targetU = LENS_REST.u;
          targetV = LENS_REST.v;
          targetRot = LENS_REST_ROT;
        }, 700);
      }
      return false;
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerClientX = e.clientX;
      pointerClientY = e.clientY;
      if (!isStacked && !reducedRef.current && e.pointerType === 'mouse') {
        const vw = Math.max(1, window.innerWidth);
        const vh = Math.max(1, window.innerHeight);
        targetTiltX = -(e.clientY / vh - 0.5) * 9;
        targetTiltY = (e.clientX / vw - 0.5) * 11;
      }
      if (!reducedRef.current) {
        aimLensAtClient(e.clientX, e.clientY);
      }
    };

    const onPointerLeave = () => {
      targetTiltX = 0;
      targetTiltY = 0;
      pointerInsideBook = false;
      if (leaveTimer) window.clearTimeout(leaveTimer);
      leaveTimer = window.setTimeout(() => {
        targetU = LENS_REST.u;
        targetV = LENS_REST.v;
        targetRot = LENS_REST_ROT;
      }, 700);
    };

    section.addEventListener('pointermove', onPointerMove, { passive: true });
    section.addEventListener('pointerleave', onPointerLeave);

    let last = performance.now();
    let rafId = 0;
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (reducedRef.current) {
        tiltX = 0;
        tiltY = 0;
        lensU = LENS_REST.u;
        lensV = LENS_REST.v;
        lensRot = LENS_REST_ROT;
      } else {
        if (isStacked) {
          targetTiltX = 0;
          targetTiltY = 0;
        }
        // Book tilt spring (stiffness 40, damping 11)
        const fx = (targetTiltX - tiltX) * 40 - vxTilt * 11;
        const fy = (targetTiltY - tiltY) * 40 - vyTilt * 11;
        vxTilt += fx * dt;
        vyTilt += fy * dt;
        tiltX += vxTilt * dt;
        tiltY += vyTilt * dt;

        if (pointerInsideBook) {
          aimLensAtClient(pointerClientX, pointerClientY);
        }

        // Magnifier lens springs (u,v: 120/20; rotation: 80/16)
        const fu = (targetU - lensU) * 120 - vU * 20;
        const fv = (targetV - lensV) * 120 - vV * 20;
        const fr = (targetRot - lensRot) * 80 - vRot * 16;
        vU += fu * dt;
        vV += fv * dt;
        vRot += fr * dt;
        lensU += vU * dt;
        lensV += vV * dt;
        lensRot += vRot * dt;
      }

      book.style.transform = `rotateZ(-11.131deg) rotateX(${(19.846 + tiltX).toFixed(3)}deg) rotateY(${(22.04 + tiltY).toFixed(3)}deg) scale(0.984)`;

      magHolder.style.left = `${(lensU - RING_X).toFixed(2)}px`;
      magHolder.style.top = `${(lensV - RING_Y).toFixed(2)}px`;
      magHolder.style.transform = `translateZ(${LENS_Z}px) rotate(${lensRot.toFixed(2)}deg)`;

      magLens.style.transform = `rotate(${(-lensRot).toFixed(2)}deg)`;
      magInk.style.transform = `translate3d(${(LENS_R - lensU * LENS_ZOOM).toFixed(2)}px, ${(LENS_R - lensV * LENS_ZOOM).toFixed(2)}px, 0)`;

      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (leaveTimer) window.clearTimeout(leaveTimer);
      section.removeEventListener('pointermove', onPointerMove);
      section.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [isStacked]);

  // Real 3D Page Turn controller across all 7 of Naveena's projects
  const goToProject = useCallback(
    (nextIdx: number) => {
      if (
        turningRef.current ||
        nextIdx < 0 ||
        nextIdx >= PROJECTS.length ||
        nextIdx === activeIndex
      ) {
        return;
      }

      const nextLabel = `— Project ${String(nextIdx + 1).padStart(2, '0')} —`;

      if (reducedRef.current) {
        setActiveIndex(nextIdx);
        setLensInkIndex(nextIdx);
        setBannerText(nextLabel);
        setEntryKey((k) => k + 1);
        return;
      }

      turningRef.current = true;
      const dir: 1 | -1 = nextIdx > activeIndex ? 1 : -1;
      const fromIdx = activeIndex;

      // Banner smooth fade & swap
      setBannerFading(true);
      window.setTimeout(() => {
        setBannerText(nextLabel);
        setBannerFading(false);
      }, 360);

      // Start 3D turning leaf
      setTurnState({ dir, from: fromIdx, to: nextIdx });

      // Swap hidden cyan lens ink halfway through the 950ms leaf turn
      window.setTimeout(() => {
        setLensInkIndex(nextIdx);
      }, 470);

      // Complete page turn & drop in the new project's floating evidence
      window.setTimeout(() => {
        setActiveIndex(nextIdx);
        setTurnState(null);
        setEntryKey((k) => k + 1);
        window.setTimeout(() => {
          turningRef.current = false;
        }, 260);
      }, 960);
    },
    [activeIndex],
  );

  // Keyboard navigation (ArrowLeft / ArrowRight when #work is in view)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const sec = sectionRef.current;
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.6 && rect.bottom > window.innerHeight * 0.4;
      if (!inView) return;
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToProject(activeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToProject(activeIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, goToProject]);

  // Persistent item corrected 3D positions
  const persistentPos = useMemo(
    () => ({
      note: depthPlace(128, 104, 16),
      leftBinder: depthPlace(8, 423, 22),
      banner: depthPlace(238, 512, 7),
      lbTab: depthPlace(-36, 318, 10),
      rbTab: depthPlace(930, 318, 10),
    }),
    [],
  );

  const currentProject = PROJECTS[activeIndex];
  const currentVisual = SPREAD_VISUALS[activeIndex % SPREAD_VISUALS.length];
  const lensVisual = SPREAD_VISUALS[lensInkIndex % SPREAD_VISUALS.length];

  // Spread pages during/outside page turn
  const leftBaseUrl = turnState
    ? turnState.dir === 1
      ? SPREAD_VISUALS[turnState.from % SPREAD_VISUALS.length].base
      : SPREAD_VISUALS[turnState.to % SPREAD_VISUALS.length].base
    : currentVisual.base;

  const rightBaseUrl = turnState
    ? turnState.dir === 1
      ? SPREAD_VISUALS[turnState.to % SPREAD_VISUALS.length].base
      : SPREAD_VISUALS[turnState.from % SPREAD_VISUALS.length].base
    : currentVisual.base;

  const leafFrontUrl = turnState
    ? turnState.dir === 1
      ? SPREAD_VISUALS[turnState.from % SPREAD_VISUALS.length].base
      : SPREAD_VISUALS[turnState.to % SPREAD_VISUALS.length].base
    : currentVisual.base;

  const leafBackUrl = turnState
    ? turnState.dir === 1
      ? SPREAD_VISUALS[turnState.to % SPREAD_VISUALS.length].base
      : SPREAD_VISUALS[turnState.from % SPREAD_VISUALS.length].base
    : currentVisual.base;

  // Per-project depth-corrected positions
  const evidencePos = useMemo(() => {
    const v = currentVisual;
    const cardPos = depthPlace(v.card.x, v.card.y, 13);
    const clipX = v.card.x + v.card.w * 0.45;
    const clipY = v.card.y - 48;
    const clipPos = depthPlace(clipX, clipY, 24);
    const photoAPos = depthPlace(v.photoA.x, v.photoA.y, 11);
    const photoBPos = depthPlace(v.photoB.x, v.photoB.y, 14);
    const cutoutPos = v.cutout ? depthPlace(v.cutout.x, v.cutout.y, 26) : null;
    const pins = v.stringPoints.map(([px, py]) => depthPlace(px, py + 9, 5));
    const redString = buildStringSvg(v.stringPoints, v.closedString);
    return { cardPos, clipPos, photoAPos, photoBPos, cutoutPos, pins, redString };
  }, [currentVisual]);

  // Shared 3D Book Stage element (rendered inside 1440×900 frame on desktop, scaled box on mobile)
  const bookStageMarkup = (
    <div
      ref={stageRef}
      style={{
        width: '1020px',
        height: '700px',
        perspective: '1428.4px',
        perspectiveOrigin: '528.7px 295.8px',
        touchAction: isStacked ? 'none' : 'auto',
      }}
      className="relative select-none"
    >
      <div
        ref={bookRef}
        style={{
          position: 'absolute',
          left: '78.7px',
          top: '-6.7px',
          width: `${BOOK_W}px`,
          height: `${BOOK_H}px`,
          transformOrigin: 'center center',
          transform:
            'rotateZ(-11.131deg) rotateX(19.846deg) rotateY(22.04deg) scale(0.984)',
        }}
        className="cb-book"
      >
        {/* Book drop shadow */}
        <div
          aria-hidden="true"
          className="cb-flat pointer-events-none absolute rounded-[18px]"
          style={{
            inset: '18px -6px -22px 26px',
            transform: 'translateZ(-40px)',
            background: 'rgba(40, 14, 4, 0.55)',
            filter: 'blur(26px)',
          }}
        />

        {/* Three page-block thickness edge slabs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-[10px]"
          style={{
            inset: '6px -3px -7px 3px',
            transform: 'translateZ(-9px)',
            background: '#3b2a1f',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-[10px]"
          style={{
            inset: '4px -2px -5px 2px',
            transform: 'translateZ(-6px)',
            background: '#d9c8b0',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-[10px]"
          style={{
            inset: '2px -1px -3px 1px',
            transform: 'translateZ(-3px)',
            background: '#e6d7c1',
          }}
        />

        {/* Open Spread Left & Right Half Pages */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 rounded-l-[10px]"
          style={{
            width: '450px',
            height: '605px',
            backgroundImage: `url("${leftBaseUrl}")`,
            backgroundSize: '900px 605px',
            backgroundPosition: '0 0',
            backfaceVisibility: 'hidden',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute top-0 left-[450px] rounded-r-[10px]"
          style={{
            width: '450px',
            height: '605px',
            backgroundImage: `url("${rightBaseUrl}")`,
            backgroundSize: '900px 605px',
            backgroundPosition: '-450px 0',
            backfaceVisibility: 'hidden',
          }}
        />

        {/* Real 3D Turning Page Leaf */}
        {turnState && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 left-[450px] ${
              turnState.dir === 1 ? 'cb-leaf-fwd' : 'cb-leaf-back'
            }`}
            style={{
              width: '450px',
              height: '605px',
              transformOrigin: 'left center',
            }}
          >
            <div
              className="absolute inset-0 rounded-r-[10px]"
              style={{
                backgroundImage: `url("${leafFrontUrl}")`,
                backgroundSize: '900px 605px',
                backgroundPosition: '-450px 0',
                backfaceVisibility: 'hidden',
              }}
            />
            <div
              className="absolute inset-0 rounded-l-[10px]"
              style={{
                backgroundImage: `url("${leafBackUrl}")`,
                backgroundSize: '900px 605px',
                backgroundPosition: '0 0',
                transform: 'rotateY(180deg)',
                backfaceVisibility: 'hidden',
              }}
            />
          </div>
        )}

        {/* ==================== PER-PROJECT EVIDENCE LAYER ==================== */}
        {!turnState && (
          <div key={entryKey} className="absolute inset-0">
            {/* Red string joining the map pins */}
            <svg
              viewBox="0 0 900 605"
              className="pointer-events-none absolute inset-0 w-full h-full"
              style={{
                transform: 'translateZ(3px)',
                filter: 'drop-shadow(0 2px 1.5px rgba(40, 10, 4, 0.35))',
              }}
              aria-hidden="true"
            >
              <path
                d={evidencePos.redString.d}
                fill="none"
                stroke="#b02a20"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="cb-anim-string"
                style={
                  {
                    '--str-len': evidencePos.redString.len,
                    animationDelay: `${360 + evidencePos.pins.length * 90}ms`,
                  } as CSSProperties
                }
              />
            </svg>

            {/* Red Map Pins */}
            {evidencePos.pins.map((pinPos, idx) => {
              const pinW = 22;
              const pinH = (pinW * SPRITES.pin.h) / SPRITES.pin.w;
              return (
                <div
                  key={idx}
                  aria-hidden="true"
                  className="pointer-events-none absolute"
                  style={{
                    left: `${pinPos.x - pinW * 0.5}px`,
                    top: `${pinPos.y - pinH * 0.5}px`,
                    width: `${pinW}px`,
                    transform: 'translateZ(5px)',
                  }}
                >
                  <div
                    className="cb-anim-pin cb-sprite-sh"
                    style={{
                      ...spriteStyle(SPRITES.pin),
                      animationDelay: `${260 + idx * 100}ms`,
                    }}
                  />
                </div>
              );
            })}

            {/* Two Floating Evidence Polaroid Photos */}
            {[
              { item: currentVisual.photoA, pos: evidencePos.photoAPos, z: 11, delay: 90 },
              { item: currentVisual.photoB, pos: evidencePos.photoBPos, z: 14, delay: 180 },
            ].map(({ item, pos, z, delay }, idx) => {
              const h = (item.w * item.sprite.h) / item.sprite.w;
              return (
                <div
                  key={idx}
                  role="img"
                  aria-label={`${currentProject.name} studio sketch snapshot ${idx + 1}`}
                  className="absolute"
                  style={{
                    left: `${pos.x - item.w * 0.5}px`,
                    top: `${pos.y - h * 0.5}px`,
                    width: `${item.w}px`,
                    transform: `translateZ(${z}px) rotate(${item.rot}deg)`,
                  }}
                >
                  <div
                    className="cb-anim-drop"
                    style={{ animationDelay: `${delay}ms` }}
                  >
                    <div
                      className="cb-item-photo cb-sprite-sh"
                      style={spriteStyle(item.sprite)}
                    />
                  </div>
                </div>
              );
            })}

            {/* Standing 3D Cut-Out Artifact (Brass Pocket Watch / Key) */}
            {currentVisual.cutout && evidencePos.cutoutPos && (
              <div
                role="img"
                aria-label={currentVisual.cutout.label}
                className="absolute"
                style={{
                  left: `${evidencePos.cutoutPos.x - currentVisual.cutout.w * 0.5}px`,
                  top: `${
                    evidencePos.cutoutPos.y -
                    ((currentVisual.cutout.w * currentVisual.cutout.sprite.h) /
                      currentVisual.cutout.sprite.w) *
                      0.5
                  }px`,
                  width: `${currentVisual.cutout.w}px`,
                  transform: `translateZ(26px) rotate(${currentVisual.cutout.rot}deg)`,
                }}
              >
                <div className="cb-anim-cutout" style={{ animationDelay: '180ms' }}>
                  <div
                    className="cb-item-cutout cb-sprite-sh"
                    style={spriteStyle(currentVisual.cutout.sprite)}
                  />
                </div>
              </div>
            )}

            {/* Clipped Project Dossier Card (Naveena's Real Project Name, Description & Live Link!) */}
            <div
              className="absolute"
              style={{
                left: `${evidencePos.cardPos.x - currentVisual.card.w * 0.5}px`,
                top: `${evidencePos.cardPos.y - 114}px`,
                width: `${currentVisual.card.w}px`,
                transform: `translateZ(13px) rotate(${currentVisual.card.rot}deg)`,
              }}
            >
              <div className="cb-anim-drop" style={{ animationDelay: '40ms' }}>
                <div
                  className="cb-item-dossier cb-sprite-sh relative rounded-[4px] border border-[#b79d79] p-5 text-[#3a2618]"
                  style={{
                    background:
                      'linear-gradient(155deg, #f8f0e0 0%, #efe2ca 62%, #e4d2b4 100%)',
                    boxShadow:
                      'inset 0 0 0 1px rgba(255,255,255,0.6), inset 0 0 22px rgba(122,79,40,0.12)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#3a2618]/20">
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#8a5228]">
                      Project {String(activeIndex + 1).padStart(2, '0')} / 07
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full border border-[#3a2618]/30 bg-[#3a2618]/[0.06] text-[11px] font-semibold text-[#3a2618]">
                      {currentProject.tag}
                    </span>
                  </div>

                  <h3 className="casebook-serif mt-3 text-[26px] leading-[1.1] font-black text-[#2a190e]">
                    {currentProject.name}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.4] text-[#4c3423]">
                    {currentProject.description}.
                  </p>

                  {currentProject.liveUrl && (
                    <a
                      href={currentProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#3a2618] hover:bg-[#573822] text-[#f6ece0] text-[12px] font-semibold tracking-wide transition-colors"
                    >
                      <span>Open live website</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Black Binder Clip clamped to the top-right of the Project Dossier Card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute"
              style={{
                left: `${evidencePos.clipPos.x - 64}px`,
                top: `${evidencePos.clipPos.y - ((128 * SPRITES.binder.h) / SPRITES.binder.w) * 0.5}px`,
                width: '128px',
                transform: 'translateZ(24px) rotate(84deg)',
              }}
            >
              <div className="cb-anim-drop" style={{ animationDelay: '130ms' }}>
                <div className="cb-sprite-sh" style={spriteStyle(SPRITES.binder)} />
              </div>
            </div>
          </div>
        )}

        {/* ==================== PERSISTENT SKETCHBOOK ITEMS ==================== */}
        {/* Torn Note (top-left, hover sway) */}
        <div
          role="img"
          aria-label={`Torn note: ${currentProject.name} — ${currentProject.tag}`}
          className="absolute"
          style={{
            left: `${persistentPos.note.x - 131}px`,
            top: `${persistentPos.note.y - ((262 * SPRITES.note.h) / SPRITES.note.w) * 0.5}px`,
            width: '262px',
            transform: 'translateZ(16px) rotate(-3deg)',
          }}
        >
          <div
            className="cb-item-note cb-sprite-sh relative flex items-center justify-center"
            style={spriteStyle(SPRITES.note)}
          >
            <div className="px-7 pt-2 pb-4 text-center pointer-events-none">
              <p className="casebook-hand text-[26px] leading-[1.05] font-bold text-[#3a2618]">
                {currentProject.name}
              </p>
              <p className="casebook-hand mt-1 text-[20px] leading-none font-bold text-[#8d3d23]">
                {currentProject.tag}
              </p>
            </div>
          </div>
        </div>

        {/* Left Edge Binder Clip */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            left: `${persistentPos.leftBinder.x - 75}px`,
            top: `${persistentPos.leftBinder.y - ((150 * SPRITES.binder.h) / SPRITES.binder.w) * 0.5}px`,
            width: '150px',
            transform: 'translateZ(22px) rotate(90deg)',
          }}
        >
          <div className="cb-sprite-sh" style={spriteStyle(SPRITES.binder)} />
        </div>

        {/* Parchment Ribbon Banner with Caveat 700 Handwritten Project Number */}
        <div
          className="pointer-events-none absolute"
          style={{
            left: `${persistentPos.banner.x - 196}px`,
            top: `${persistentPos.banner.y - ((392 * SPRITES.banner.h) / SPRITES.banner.w) * 0.5}px`,
            width: '392px',
            transform: 'translateZ(7px) rotate(4deg)',
          }}
        >
          <div className="cb-sprite-sh relative" style={spriteStyle(SPRITES.banner)}>
            <div
              className="casebook-hand absolute flex items-center justify-center whitespace-nowrap text-[48px] font-bold text-[#3a2618] tracking-[0.01em] transition-all duration-300"
              style={{
                inset: '0 0 14% 0',
                opacity: bannerFading ? 0 : 1,
                filter: bannerFading ? 'blur(6px)' : 'blur(0px)',
              }}
            >
              {bannerText}
            </div>
          </div>
        </div>

        {/* LB Diamond Tab (Previous Project) */}
        <button
          type="button"
          onClick={() => goToProject(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous project"
          className="cb-tab-btn absolute flex flex-col items-center justify-center bg-transparent border-0 p-0 cursor-pointer disabled:opacity-55 disabled:cursor-default"
          style={{
            left: `${persistentPos.lbTab.x - 32}px`,
            top: `${persistentPos.lbTab.y - 55}px`,
            width: '64px',
            height: '110px',
            transform: `translateZ(10px) ${isStacked ? 'scale(1.65)' : ''}`,
          }}
        >
          <svg
            viewBox="0 0 44 68"
            className="cb-tab-diamond w-[44px] h-[68px]"
            style={{ filter: 'drop-shadow(0 4px 6px rgba(30,10,2,0.45))' }}
            aria-hidden="true"
          >
            <path
              d="M22 2 42 34 22 66 2 34Z"
              fill="#111"
              stroke="#f2f2f2"
              strokeWidth="2.4"
            />
            <path
              d="M26 22 15 34l11 12"
              fill="none"
              stroke="#fff"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="hidden sm:inline-block mt-[6px] w-[40px] py-[2px] text-center text-[13px] font-extrabold text-white bg-[#111] border-[1.5px] border-[#ddd] rounded-[5px] leading-none">
            LB
          </span>
        </button>

        {/* RB Diamond Tab (Next Project) */}
        <button
          type="button"
          onClick={() => goToProject(activeIndex + 1)}
          disabled={activeIndex === PROJECTS.length - 1}
          aria-label="Next project"
          className="cb-tab-btn absolute flex flex-col items-center justify-center bg-transparent border-0 p-0 cursor-pointer disabled:opacity-55 disabled:cursor-default"
          style={{
            left: `${persistentPos.rbTab.x - 32}px`,
            top: `${persistentPos.rbTab.y - 55}px`,
            width: '64px',
            height: '110px',
            transform: `translateZ(10px) ${isStacked ? 'scale(1.65)' : ''}`,
          }}
        >
          <svg
            viewBox="0 0 44 68"
            className="cb-tab-diamond w-[44px] h-[68px]"
            style={{ filter: 'drop-shadow(0 4px 6px rgba(30,10,2,0.45))' }}
            aria-hidden="true"
          >
            <path
              d="M22 2 42 34 22 66 2 34Z"
              fill="#111"
              stroke="#f2f2f2"
              strokeWidth="2.4"
            />
            <path
              d="M18 22l11 12-11 12"
              fill="none"
              stroke="#fff"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="hidden sm:inline-block mt-[6px] w-[40px] py-[2px] text-center text-[13px] font-extrabold text-white bg-[#111] border-[1.5px] border-[#ddd] rounded-[5px] leading-none">
            RB
          </span>
        </button>

        {/* Cursor-Following Brass Magnifying Glass + 1.65x Hidden Cyan Ink Lens */}
        <div
          ref={magHolderRef}
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            width: `${MAG_W}px`,
            height: `${MAG_H}px`,
            left: `${LENS_REST.u - RING_X}px`,
            top: `${LENS_REST.v - RING_Y}px`,
            transformOrigin: `${RING_X}px ${RING_Y}px`,
            transform: `translateZ(${LENS_Z}px) rotate(${LENS_REST_ROT}deg)`,
          }}
        >
          {/* Circular Glass Lens revealing the hidden glowing cyan ink layer at 1.65x */}
          <div
            ref={magLensRef}
            className="cb-flat absolute rounded-full overflow-hidden"
            style={{
              left: `${RING_X - LENS_R}px`,
              top: `${RING_Y - LENS_R}px`,
              width: `${LENS_R * 2}px`,
              height: `${LENS_R * 2}px`,
              background: '#efe4d4',
              transformOrigin: 'center center',
            }}
          >
            <div
              ref={magInkRef}
              className="absolute top-0 left-0"
              style={{
                width: `${BOOK_W * LENS_ZOOM}px`,
                height: `${BOOK_H * LENS_ZOOM}px`,
                backgroundImage: `url("${lensVisual.ink}")`,
                backgroundSize: '100% 100%',
                backgroundRepeat: 'no-repeat',
              }}
            />
            {/* Glass lens specular sheen & vignette */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  'radial-gradient(60% 55% at 34% 28%, rgba(255,255,255,0.38), transparent 60%), radial-gradient(circle, transparent 62%, rgba(60,30,10,0.28))',
                boxShadow: 'inset 0 0 14px rgba(40,18,6,0.35)',
              }}
            />
          </div>

          {/* Brass Magnifier Frame & Handle Sprite */}
          <div
            className="cb-sprite-sh relative"
            style={spriteStyle(SPRITES.magnifier)}
          />
        </div>
      </div>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-labelledby="work-heading"
      onTouchStart={(e) => {
        if (e.touches.length !== 1) return;
        const t = e.touches[0];
        const onPages = Boolean(stageRef.current?.contains(e.target as Node));
        swipeStartRef.current = { x: t.clientX, y: t.clientY, onPages };
      }}
      onTouchEnd={(e) => {
        const start = swipeStartRef.current;
        swipeStartRef.current = null;
        if (!start || start.onPages || e.changedTouches.length === 0) return;
        const end = e.changedTouches[0];
        const dx = end.clientX - start.x;
        const dy = end.clientY - start.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          goToProject(activeIndex + (dx < 0 ? 1 : -1));
        }
      }}
      className="casebook-section relative w-full overflow-hidden bg-[#7a4526] text-[#f6ece0]"
      style={{
        minHeight: isStacked ? '100svh' : '100vh',
      }}
    >
      {/* Hidden anchor targets for each project slug */}
      <div className="sr-only">
        {PROJECTS.map((p) => (
          <span key={p.name} id={`project-${toProjectSlug(p.name)}`} />
        ))}
      </div>

      {/* ==================== WARM TERRACOTTA STUDY ROOM VIDEO BACKDROP ==================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden bg-[#8a4f2c]"
        style={{
          backgroundImage: `url("${ASSETS.room}")`,
          backgroundPosition: 'center',
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <video
          ref={videoARef}
          src={ASSETS.roomloop}
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-cover opacity-0"
        />
        <video
          ref={videoBRef}
          src={ASSETS.roomloop}
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-cover opacity-0"
        />
        {/* Warm vignette overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(40,16,6,0.38))',
          }}
        />
        {/* Seamless edge transitions into About above and Services below */}
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#130F2E] via-[#130F2E]/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#130F2E] via-[#130F2E]/40 to-transparent" />
      </div>

      {/* ==================== DESKTOP 1440x900 DESIGN FRAME ==================== */}
      {!isStacked ? (
        <div className="relative z-10 w-full min-h-screen flex items-center justify-center py-8">
          <div
            className="relative shrink-0"
            style={{
              width: `${1440 * frameScale}px`,
              height: `${900 * frameScale}px`,
            }}
          >
            <div
              className="absolute top-0 left-0"
              style={{
                width: '1440px',
                height: '900px',
                transformOrigin: 'top left',
                transform: `scale(${frameScale})`,
              }}
            >
              {/* Title (Top-Left, Source Serif 4 Black) */}
              <h2
                id="work-heading"
                className="casebook-serif absolute left-[86px] top-[26px] text-[68px] font-black leading-[0.95] tracking-[0.015em] text-[#f7efe4]"
                style={{ textShadow: '0 2px 14px rgba(60,20,4,0.35)' }}
              >
                Seven things
                <span className="block text-[44px] mt-1">I've built</span>
              </h2>

              {/* Left Portrait (Naveena's studio headshot masked gracefully into the warm terracotta room) */}
              <div
                className="absolute left-[66px] top-[196px] w-[320px] h-[440px]"
                style={{
                  filter: 'drop-shadow(0 18px 30px rgba(50,18,4,0.32))',
                }}
              >
                <div
                  className="w-full h-full rounded-t-[160px] rounded-b-[28px] overflow-hidden border border-[#f6ece0]/25"
                  style={{
                    WebkitMaskImage:
                      'linear-gradient(#000 72%, transparent 98%)',
                    maskImage: 'linear-gradient(#000 72%, transparent 98%)',
                  }}
                >
                  <img
                    src={portraitSrc}
                    alt="Portrait of Naveena Kanakannanavar"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              {/* 3D Interactive Sketchbook Stage */}
              <div
                className="absolute"
                style={{ left: `${STAGE_LEFT}px`, top: `${STAGE_TOP}px` }}
              >
                {bookStageMarkup}
              </div>

              {/* Bottom-Right Live Project Copy + 7 Quick-Switch Chips */}
              <div
                key={`copy-${activeIndex}`}
                aria-live="polite"
                className="absolute left-[790px] top-[698px] w-[596px] text-[16.2px] leading-[23px] text-[#f8ede2]"
                style={{ textShadow: '0 1px 8px rgba(60,20,4,0.4)' }}
              >
                <p className="cb-copy-rise">
                  <strong className="font-bold text-white">
                    {currentProject.name}
                  </strong>{' '}
                  — {currentProject.description}. ({currentProject.tag})
                </p>
                <p
                  className="cb-copy-rise mt-[10px] text-[#f8ede2]/90"
                  style={{ animationDelay: '100ms' }}
                >
                  Move the magnifying glass across both pages to reveal the
                  hidden cyan notes, or flip through all seven websites.
                </p>

                {/* Quick selector strip for all 7 projects */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {PROJECTS.map((proj, idx) => (
                    <button
                      key={proj.name}
                      type="button"
                      onClick={() => goToProject(idx)}
                      className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold border transition-colors cursor-pointer ${
                        idx === activeIndex
                          ? 'bg-[#f6ece0] text-[#3a2618] border-[#f6ece0]'
                          : 'bg-[#2a140a]/45 text-[#f6ece0]/85 border-[#f6ece0]/25 hover:border-[#f6ece0]'
                      }`}
                    >
                      {proj.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bottom-Left Gamepad-Style Controls */}
              <nav
                aria-label="Project book controls"
                className="absolute left-[86px] top-[794px] flex items-center"
              >
                <button
                  type="button"
                  onClick={() =>
                    goToProject(
                      activeIndex < PROJECTS.length - 1 ? activeIndex + 1 : 0,
                    )
                  }
                  className="cb-ctrl-btn flex items-center gap-[18px] bg-transparent border-0 p-[4px_0] cursor-pointer text-left text-[#f6ece0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f3d9b8] focus-visible:outline-offset-[6px] focus-visible:rounded-[6px]"
                >
                  <svg
                    viewBox="0 0 42 42"
                    className="cb-ctrl-icon w-[42px] h-[42px] shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      d="M15 3h12v12h12v12H27v12H15V27H3V15h12z"
                      fill="#d6cfc8"
                      stroke="#8b8580"
                      strokeWidth="1.5"
                    />
                    <path d="M21 6.5 18 11h6z" fill="#77706a" />
                    <path d="M21 35.5 18 31h6z" fill="#77706a" />
                    <path d="M6.5 21 11 18v6z" fill="#77706a" />
                    <path d="M35.5 21 31 18v6z" fill="#77706a" />
                  </svg>
                  <span className="flex flex-col">
                    <span className="text-[13px] font-semibold leading-[1.05] tracking-[0.02em] text-[#f6ece0]/90">
                      NEXT / PREVIOUS
                    </span>
                    <span className="text-[25px] font-extrabold leading-none tracking-[-0.01em] text-[#f7efe4]">
                      PROJECT
                    </span>
                  </span>
                </button>

                <span
                  aria-hidden="true"
                  className="w-[1px] h-[42px] bg-[#f6ece0]/30 mx-[38px]"
                />

                {currentProject.liveUrl && (
                  <a
                    href={currentProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cb-ctrl-btn flex items-center gap-[18px] bg-transparent border-0 p-[4px_0] cursor-pointer text-left text-[#f6ece0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f3d9b8] focus-visible:outline-offset-[6px] focus-visible:rounded-[6px]"
                  >
                    <svg
                      viewBox="0 0 42 42"
                      className="cb-ctrl-icon w-[42px] h-[42px] shrink-0"
                      aria-hidden="true"
                    >
                      <circle
                        cx="21"
                        cy="21"
                        r="18.5"
                        fill="rgba(20,10,6,0.28)"
                        stroke="#c9302c"
                        strokeWidth="3"
                      />
                      <text
                        x="21"
                        y="28"
                        textAnchor="middle"
                        fill="#c9302c"
                        fontSize="21"
                        fontWeight="900"
                        className="casebook-serif"
                      >
                        B
                      </text>
                    </svg>
                    <span className="flex flex-col">
                      <span className="text-[13px] font-semibold leading-[1.05] tracking-[0.02em] text-[#f6ece0]/90">
                        OPEN
                      </span>
                      <span className="text-[25px] font-extrabold leading-none tracking-[-0.01em] text-[#f7efe4]">
                        LIVE SITE
                      </span>
                    </span>
                  </a>
                )}
              </nav>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== STACKED TABLET & MOBILE LAYOUT (<= 820px) ==================== */
        <div className="relative z-10 flex flex-col justify-center min-h-[100svh] px-[clamp(16px,5vw,40px)] py-[clamp(28px,5vh,48px)]">
          <h2
            id="work-heading"
            className="casebook-serif text-[clamp(36px,10vw,64px)] font-black leading-[1] tracking-[0.015em] text-[#f7efe4]"
            style={{ textShadow: '0 2px 14px rgba(60,20,4,0.35)' }}
          >
            Seven things I've built
          </h2>

          {/* Scaled 3D Book Stage */}
          <div
            ref={mobileStageWrapRef}
            className="relative w-full mt-4 overflow-visible"
            style={{ height: `${700 * mobileStageScale}px` }}
          >
            <div
              className="absolute top-0 left-0"
              style={{
                width: '1020px',
                height: '700px',
                transformOrigin: 'top left',
                transform: `scale(${mobileStageScale})`,
              }}
            >
              {bookStageMarkup}
            </div>
          </div>

          {/* Portrait + Current Project Copy Row */}
          <div className="mt-4 flex items-start gap-4">
            <div className="w-[96px] sm:w-[136px] shrink-0 aspect-[3/4] rounded-t-full rounded-b-xl overflow-hidden border border-[#f6ece0]/25 shadow-lg">
              <img
                src={portraitSrc}
                alt="Portrait of Naveena Kanakannanavar"
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div aria-live="polite" className="min-w-0 text-[13.5px] sm:text-[15px] leading-[1.45] text-[#f8ede2]">
              <p className="font-bold text-white text-[16px] sm:text-[18px]">
                {currentProject.name}
              </p>
              <p className="mt-1 text-[#f8ede2]/90">
                {currentProject.description}. ({currentProject.tag})
              </p>
              {currentProject.liveUrl && (
                <a
                  href={currentProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f6ece0] text-[#3a2618] text-xs font-bold"
                >
                  <span>Open live website</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          {/* All 7 Project Quick-Switch Buttons */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {PROJECTS.map((proj, idx) => (
              <button
                key={proj.name}
                type="button"
                onClick={() => goToProject(idx)}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${
                  idx === activeIndex
                    ? 'bg-[#f6ece0] text-[#3a2618] border-[#f6ece0]'
                    : 'bg-[#2a140a]/55 text-[#f6ece0]/90 border-[#f6ece0]/25'
                }`}
              >
                {proj.name}
              </button>
            ))}
          </div>

          {/* Mobile Gamepad Controls */}
          <nav
            aria-label="Project book controls"
            className="mt-5 flex items-center flex-wrap gap-y-3"
          >
            <button
              type="button"
              onClick={() =>
                goToProject(
                  activeIndex < PROJECTS.length - 1 ? activeIndex + 1 : 0,
                )
              }
              className="cb-ctrl-btn flex items-center gap-3 bg-transparent border-0 p-0 text-left text-[#f6ece0]"
            >
              <svg
                viewBox="0 0 42 42"
                className="cb-ctrl-icon w-8 h-8 shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M15 3h12v12h12v12H27v12H15V27H3V15h12z"
                  fill="#d6cfc8"
                  stroke="#8b8580"
                  strokeWidth="1.5"
                />
                <path d="M21 6.5 18 11h6z" fill="#77706a" />
                <path d="M21 35.5 18 31h6z" fill="#77706a" />
                <path d="M6.5 21 11 18v6z" fill="#77706a" />
                <path d="M35.5 21 31 18v6z" fill="#77706a" />
              </svg>
              <span className="flex flex-col">
                <span className="text-[11px] font-semibold leading-tight text-[#f6ece0]/90">
                  NEXT
                </span>
                <span className="text-[18px] font-extrabold leading-none text-[#f7efe4]">
                  PROJECT
                </span>
              </span>
            </button>

            <span
              aria-hidden="true"
              className="w-[1px] h-8 bg-[#f6ece0]/30 mx-5"
            />

            {currentProject.liveUrl && (
              <a
                href={currentProject.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cb-ctrl-btn flex items-center gap-3 text-left text-[#f6ece0]"
              >
                <svg
                  viewBox="0 0 42 42"
                  className="cb-ctrl-icon w-8 h-8 shrink-0"
                  aria-hidden="true"
                >
                  <circle
                    cx="21"
                    cy="21"
                    r="18.5"
                    fill="rgba(20,10,6,0.28)"
                    stroke="#c9302c"
                    strokeWidth="3"
                  />
                  <text
                    x="21"
                    y="28"
                    textAnchor="middle"
                    fill="#c9302c"
                    fontSize="21"
                    fontWeight="900"
                    className="casebook-serif"
                  >
                    B
                  </text>
                </svg>
                <span className="flex flex-col">
                  <span className="text-[11px] font-semibold leading-tight text-[#f6ece0]/90">
                    OPEN
                  </span>
                  <span className="text-[18px] font-extrabold leading-none text-[#f7efe4]">
                    LIVE SITE
                  </span>
                </span>
              </a>
            )}
          </nav>
        </div>
      )}
    </section>
  );
}
