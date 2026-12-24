import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface EjectaRock {
  spriteIndex: number;
  startXFrac: number;
  startYFrac: number;
  angle: number;
  speed: number; // fraction of minDim per second
  gravity: number;
  baseSize: number;
  zGrowth: number; // subtle 3D perspective expansion as foreground rocks fly outward
  rot0: number;
  vrot: number;
  delay: number;
  tier: 'fg' | 'mid' | 'far';
}

interface DustPlume {
  angle: number;
  speed: number;
  baseR: number;
  growR: number;
  alpha: number;
  delay: number;
}

interface DustSpark {
  angle: number;
  speed: number;
  gravity: number;
  r: number;
  alpha: number;
  delay: number;
}

interface BgStar {
  xFrac: number;
  yFrac: number;
  r: number;
  alpha: number;
  phase: number;
}

const LOOP_SEC = 6.8;
const IMPACT_SEC = 2.05;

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

/**
 * Slices 8 unique jagged rock-chunk sprites directly out of the photorealistic
 * cratered asteroid texture so every flying rock looks genuinely photographic.
 */
function buildDebrisSprites(sourceImg: HTMLImageElement): HTMLCanvasElement[] {
  const sprites: HTMLCanvasElement[] = [];
  const sw = sourceImg.naturalWidth;
  const sh = sourceImg.naturalHeight;
  if (!sw || !sh) return sprites;

  // Sample 8 interior textured regions of the cratered boulder
  const sampleCenters = [
    [0.36, 0.34],
    [0.58, 0.30],
    [0.44, 0.52],
    [0.62, 0.50],
    [0.34, 0.62],
    [0.54, 0.66],
    [0.48, 0.38],
    [0.40, 0.48],
  ];

  for (let i = 0; i < sampleCenters.length; i++) {
    const size = 112;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    if (!g) continue;

    const rand = mulberry32(4109 + i * 7919);
    const verts = 7 + (i % 3);
    const cx = size * 0.5;
    const cy = size * 0.5;
    const maxR = size * 0.44;

    g.save();
    g.beginPath();
    for (let k = 0; k < verts; k++) {
      const a = (k / verts) * Math.PI * 2 + (rand() - 0.5) * 0.25;
      const r = maxR * (0.58 + rand() * 0.42);
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (k === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.clip();

    // Draw zoomed cratered lunar rock texture inside the jagged silhouette
    const [fx, fy] = sampleCenters[i];
    const patchW = sw * (0.34 + (i % 3) * 0.06);
    const patchH = sh * (0.34 + (i % 3) * 0.06);
    const sx = Math.max(0, Math.min(sw - patchW, fx * sw - patchW * 0.5));
    const sy = Math.max(0, Math.min(sh - patchH, fy * sh - patchH * 0.5));
    g.drawImage(sourceImg, sx, sy, patchW, patchH, 0, 0, size, size);

    // Directional chiaroscuro shading so each fragment reads as a solid 3D rock chunk
    const shade = g.createLinearGradient(0, 0, size, size);
    shade.addColorStop(0, 'rgba(255, 255, 255, 0.26)');
    shade.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
    shade.addColorStop(1, 'rgba(0, 0, 0, 0.72)');
    g.fillStyle = shade;
    g.fillRect(0, 0, size, size);
    g.restore();

    // Subtle crisp silver rim highlight on the upper-left edge
    g.save();
    g.beginPath();
    const rand2 = mulberry32(4109 + i * 7919);
    for (let k = 0; k < verts; k++) {
      const a = (k / verts) * Math.PI * 2 + (rand2() - 0.5) * 0.25;
      const r = maxR * (0.58 + rand2() * 0.42);
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (k === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    const rim = g.createLinearGradient(0, 0, size, size);
    rim.addColorStop(0, 'rgba(245, 245, 250, 0.55)');
    rim.addColorStop(0.55, 'rgba(180, 180, 190, 0.14)');
    rim.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.strokeStyle = rim;
    g.lineWidth = 1.5;
    g.stroke();
    g.restore();

    sprites.push(c);
  }

  return sprites;
}

export default function WeblexContactSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const resetLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reducedMQ.matches;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reduced = e.matches;
    };
    reducedMQ.addEventListener('change', onMotionChange);

    // Load monochrome moon horizon + isolated cratered asteroid boulder
    const moonImg = new Image();
    moonImg.src = './assets/lunar-horizon.jpg';

    const rockImg = new Image();
    rockImg.src = './assets/asteroid-boulder.png';

    let debrisSprites: HTMLCanvasElement[] = [];
    rockImg.onload = () => {
      debrisSprites = buildDebrisSprites(rockImg);
    };
    if (rockImg.complete && rockImg.naturalWidth > 0) {
      debrisSprites = buildDebrisSprites(rockImg);
    }

    // Deterministic cinematic ejecta layout
    const rand = mulberry32(20261205);

    const stars: BgStar[] = Array.from({ length: 85 }, () => ({
      xFrac: rand(),
      yFrac: rand() * 0.62,
      r: 0.5 + rand() * 1.25,
      alpha: 0.2 + rand() * 0.55,
      phase: rand() * Math.PI * 2,
    }));

    const ejectaRocks: EjectaRock[] = [];
    // 1. 7 dramatic foreground boulders hurled outward along framing arcs
    const fgAngles = [-2.68, -2.28, -1.92, -1.16, -0.78, -0.42, 0.26];
    for (let i = 0; i < fgAngles.length; i++) {
      ejectaRocks.push({
        spriteIndex: i % 8,
        startXFrac: (rand() - 0.5) * 0.08,
        startYFrac: (rand() - 0.5) * 0.02,
        angle: fgAngles[i] + (rand() - 0.5) * 0.14,
        speed: 0.34 + rand() * 0.24,
        gravity: 0.055 + rand() * 0.04,
        baseSize: 0.048 + rand() * 0.048,
        zGrowth: 0.28 + rand() * 0.32,
        rot0: rand() * Math.PI * 2,
        vrot: (i % 2 === 0 ? 1 : -1) * (0.45 + rand() * 0.9),
        delay: rand() * 0.08,
        tier: 'fg',
      });
    }

    // 2. 22 midground cratered rock chunks blasting in wide ballistic arcs
    for (let i = 0; i < 22; i++) {
      const fan = -Math.PI + 0.18 + (i / 21) * (Math.PI - 0.36);
      ejectaRocks.push({
        spriteIndex: i % 8,
        startXFrac: (rand() - 0.5) * 0.1,
        startYFrac: (rand() - 0.5) * 0.03,
        angle: fan + (rand() - 0.5) * 0.16,
        speed: 0.24 + rand() * 0.38,
        gravity: 0.09 + rand() * 0.08,
        baseSize: 0.018 + rand() * 0.03,
        zGrowth: 0.1 + rand() * 0.16,
        rot0: rand() * Math.PI * 2,
        vrot: (rand() < 0.5 ? -1 : 1) * (0.8 + rand() * 1.9),
        delay: rand() * 0.14,
        tier: 'mid',
      });
    }

    // 3. 18 smaller high-velocity outer-ring rock chips
    for (let i = 0; i < 18; i++) {
      const fan = -Math.PI + 0.08 + rand() * (Math.PI - 0.16);
      ejectaRocks.push({
        spriteIndex: (i + 3) % 8,
        startXFrac: (rand() - 0.5) * 0.12,
        startYFrac: (rand() - 0.5) * 0.03,
        angle: fan,
        speed: 0.42 + rand() * 0.48,
        gravity: 0.06 + rand() * 0.06,
        baseSize: 0.008 + rand() * 0.014,
        zGrowth: 0.05,
        rot0: rand() * Math.PI * 2,
        vrot: (rand() < 0.5 ? -1 : 1) * (1.5 + rand() * 2.5),
        delay: rand() * 0.1,
        tier: 'far',
      });
    }

    // 18 billowing monochrome ejecta dust plumes erupting along the lunar impact cone
    const plumes: DustPlume[] = Array.from({ length: 18 }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const spread = 0.22 + (Math.floor(i / 2) / 9) * 1.15;
      return {
        angle: -Math.PI / 2 + side * spread,
        speed: 0.09 + rand() * 0.18,
        baseR: 0.04 + rand() * 0.06,
        growR: 0.14 + rand() * 0.18,
        alpha: 0.1 + rand() * 0.12,
        delay: rand() * 0.12,
      };
    });

    // 130 bright fine lunar dust & ejecta specks
    const sparks: DustSpark[] = Array.from({ length: 130 }, () => ({
      angle: -Math.PI + 0.06 + rand() * (Math.PI - 0.12),
      speed: 0.16 + rand() * 0.72,
      gravity: 0.05 + rand() * 0.1,
      r: 0.65 + rand() * 1.8,
      alpha: 0.35 + rand() * 0.6,
      delay: rand() * 0.14,
    }));

    let width = section.clientWidth || window.innerWidth;
    let height = section.clientHeight || 820;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = section.clientWidth || window.innerWidth;
      height = section.clientHeight || 820;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let pointerX = 0;
    let pointerY = 0;
    let targetPX = 0;
    let targetPY = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = section.getBoundingClientRect();
      targetPX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      targetPY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    };
    const onPointerLeave = () => {
      targetPX = 0;
      targetPY = 0;
    };
    section.addEventListener('pointermove', onPointerMove, { passive: true });
    section.addEventListener('pointerleave', onPointerLeave);

    let inView = true;
    let observer: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
        },
        { rootMargin: '150px' },
      );
      observer.observe(section);
    }

    let loopStartMs = performance.now();
    resetLoopRef.current = () => {
      loopStartMs = performance.now();
    };

    const drawCoverImage = (
      img: HTMLImageElement,
      offsetX: number,
      offsetY: number,
      zoom = 1,
    ) => {
      if (!img.complete || !img.naturalWidth) return;
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = width / height;
      let dw = width * zoom;
      let dh = height * zoom;
      if (boxRatio > imgRatio) {
        dh = dw / imgRatio;
      } else {
        dw = dh * imgRatio;
      }
      const dx = (width - dw) * 0.5 + offsetX;
      const dy = (height - dh) * 0.5 + offsetY;
      ctx.drawImage(img, dx, dy, dw, dh);
    };

    const render = (nowMs: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#040405';
      ctx.fillRect(0, 0, width, height);

      pointerX += (targetPX - pointerX) * 0.05;
      pointerY += (targetPY - pointerY) * 0.05;

      // In reduced-motion mode freeze cleanly right after impact with spreading rocks visible
      const loopT = reduced
        ? IMPACT_SEC + 1.05
        : ((nowMs - loopStartMs) / 1000) % LOOP_SEC;

      const minDim = Math.min(width, height);
      const postImpact = loopT - IMPACT_SEC;

      // Physical damped impact camera shake right when the giant boulder slams the moon
      let shakeX = 0;
      let shakeY = 0;
      if (!reduced && postImpact >= 0 && postImpact < 1.1) {
        const decay = Math.exp(-5.4 * postImpact);
        shakeX = Math.sin(46 * postImpact) * 8 * decay;
        shakeY = Math.cos(39 * postImpact) * 10 * decay;
      }

      // Smooth crossfade out near end of cycle so the next falling rock loops cleanly
      const endFade =
        loopT > LOOP_SEC - 1.05
          ? Math.max(0, (LOOP_SEC - loopT) / 1.05)
          : 1;

      const impactX = width * 0.5 + shakeX;
      const impactY = height * 0.56 + shakeY;

      // 1. Subtle twinkling deep-space stars
      const tSec = nowMs / 1000;
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        const tw = reduced ? 1 : 0.65 + 0.35 * Math.sin(tSec * 1.4 + st.phase);
        ctx.fillStyle = `rgba(255,255,255,${(st.alpha * tw).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(
          st.xFrac * width - pointerX * 5 + shakeX * 0.25,
          st.yFrac * height - pointerY * 4 + shakeY * 0.25,
          st.r,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }

      // 2. Curved silver-gray cratered lunar horizon (with impact camera shake)
      drawCoverImage(
        moonImg,
        -pointerX * 8 + shakeX,
        height * 0.06 - pointerY * 5 + shakeY,
        1.05,
      );

      // 3. Expanding impact shockwave flash + rim glow on moon surface
      if (postImpact >= 0 && postImpact < 1.8) {
        const flashDecay = Math.exp(-3.6 * postImpact);
        const flashR = minDim * (0.2 + postImpact * 0.45);
        const flashGrad = ctx.createRadialGradient(
          impactX,
          impactY,
          0,
          impactX,
          impactY,
          flashR,
        );
        flashGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.82 * flashDecay).toFixed(3)})`);
        flashGrad.addColorStop(0.32, `rgba(220, 224, 232, ${(0.36 * flashDecay).toFixed(3)})`);
        flashGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = flashGrad;
        ctx.beginPath();
        ctx.arc(impactX, impactY, flashR, 0, Math.PI * 2);
        ctx.fill();

        // Elliptical shockwave ring sweeping horizontally across the lunar horizon
        const ringU = Math.min(1, postImpact / 1.35);
        const ringAlpha = (1 - ringU) * (1 - ringU) * 0.55;
        if (ringAlpha > 0.01) {
          ctx.strokeStyle = `rgba(245, 248, 255, ${ringAlpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(1, 3.2 * (1 - ringU));
          ctx.beginPath();
          ctx.ellipse(
            impactX,
            impactY + minDim * 0.02,
            minDim * (0.08 + ringU * 0.72),
            minDim * (0.025 + ringU * 0.16),
            0,
            0,
            Math.PI * 2,
          );
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. Billowing monochrome impact dust clouds behind/around the crater
      if (postImpact >= 0) {
        for (let i = 0; i < plumes.length; i++) {
          const p = plumes[i];
          const dt = postImpact - p.delay;
          if (dt <= 0) continue;
          const life = Math.min(1, dt / 3.8);
          // Decelerating drag curve so dust expands forcefully then lingers
          const travel = (1 - Math.exp(-1.55 * dt)) * p.speed * minDim * 2.2;
          const px = impactX + Math.cos(p.angle) * travel + pointerX * 6;
          const py = impactY + Math.sin(p.angle) * travel * 0.78 + pointerY * 4;
          const rad = minDim * (p.baseR + p.growR * Math.pow(life, 0.65));
          const alpha = p.alpha * Math.sin(Math.min(1, dt / 0.25) * (Math.PI / 2)) * (1 - life * 0.72) * endFade;
          if (alpha <= 0.004) continue;

          const grad = ctx.createRadialGradient(px, py, 0, px, py, rad);
          grad.addColorStop(0, `rgba(218, 222, 230, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(148, 152, 162, ${(alpha * 0.48).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(20, 20, 24, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Far & Midground ejecta rocks (drawn behind the giant asteroid + moon rim)
      const drawEjectaTier = (tier: 'far' | 'mid' | 'fg') => {
        if (postImpact < 0 || debrisSprites.length === 0) return;
        for (let i = 0; i < ejectaRocks.length; i++) {
          const rk = ejectaRocks[i];
          if (rk.tier !== tier) continue;
          const dt = postImpact - rk.delay;
          if (dt <= 0) continue;

          // Ballistic lunar ejecta arc with soft vacuum drag so rocks keep spreading across the viewport
          const dragT = (1 - Math.exp(-0.42 * dt)) / 0.42;
          const vx = Math.cos(rk.angle) * rk.speed * minDim;
          const vy = Math.sin(rk.angle) * rk.speed * minDim;
          const gAcc = rk.gravity * minDim;

          const parallaxMul = tier === 'fg' ? 24 : tier === 'mid' ? 12 : 6;
          const x =
            impactX +
            rk.startXFrac * width +
            vx * dragT +
            pointerX * parallaxMul;
          const y =
            impactY +
            rk.startYFrac * height +
            vy * dragT +
            0.5 * gAcc * dragT * dragT +
            pointerY * (parallaxMul * 0.7);

          const scaleGrow = 1 + rk.zGrowth * Math.min(2.6, dt);
          const sz = rk.baseSize * minDim * scaleGrow;
          const rot = rk.rot0 + rk.vrot * dt;

          const popIn = Math.min(1, dt / 0.12);
          const alpha = popIn * endFade;
          if (alpha <= 0.01) continue;

          const sprite = debrisSprites[rk.spriteIndex % debrisSprites.length];
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(x, y);
          ctx.rotate(rot);
          ctx.drawImage(sprite, -sz * 0.5, -sz * 0.5, sz, sz);
          ctx.restore();
        }
      };

      drawEjectaTier('far');
      drawEjectaTier('mid');

      // 6. THE BIG FALLING ROCK descending from deep space and crashing onto the moon
      if (rockImg.complete && rockImg.naturalWidth > 0) {
        const rockSizeBase = minDim * (width < 640 ? 0.58 : 0.48);
        let rx = impactX;
        let ry = impactY;
        let rScale = 1;
        let rRot = 0;
        let rAlpha = endFade;

        if (loopT < IMPACT_SEC) {
          // Coming down from high above with gravitational acceleration
          const u = loopT / IMPACT_SEC;
          const accel = u * u * (0.35 + 0.65 * u); // slow distant entry -> fast heavy plunge!
          const startX = width * 0.56;
          const startY = -rockSizeBase * 0.58;
          const landX = width * 0.5;
          const landY = height * 0.47;

          rx = startX + (landX - startX) * accel - pointerX * 10;
          ry = startY + (landY - startY) * accel - pointerY * 6;
          rScale = 0.34 + 0.66 * Math.pow(u, 0.75);
          rRot = -0.35 + u * 0.42;
          rAlpha = Math.min(1, u / 0.14);

          // Subtle luminous entry dust wake streaming behind the falling boulder
          if (u > 0.25) {
            const wakeAlpha = Math.min(0.32, (u - 0.25) * 0.45);
            const wakeGrad = ctx.createLinearGradient(
              rx,
              ry,
              rx + (startX - landX) * 0.55,
              ry - rockSizeBase * 0.95,
            );
            wakeGrad.addColorStop(0, `rgba(225, 228, 238, ${wakeAlpha.toFixed(3)})`);
            wakeGrad.addColorStop(1, 'rgba(225, 228, 238, 0)');
            ctx.save();
            ctx.fillStyle = wakeGrad;
            ctx.beginPath();
            ctx.ellipse(
              rx + (startX - landX) * 0.14,
              ry - rockSizeBase * 0.34 * rScale,
              rockSizeBase * 0.26 * rScale,
              rockSizeBase * 0.52 * rScale,
              -0.12,
              0,
              Math.PI * 2,
            );
            ctx.fill();
            ctx.restore();
          }
        } else {
          // Post-impact: sinks slightly into the lunar crater with heavy cushioned inertia
          const settle = 1 - Math.exp(-3.8 * postImpact);
          rx = impactX - pointerX * 10;
          ry = height * (0.47 + 0.045 * settle) + shakeY - pointerY * 6;
          rScale = 1 + 0.03 * Math.sin(Math.min(1, postImpact * 6) * Math.PI);
          rRot = 0.07 + 0.05 * settle;
          rAlpha = endFade;
        }

        const rw = rockSizeBase * rScale;
        const rh = (rockImg.naturalHeight / rockImg.naturalWidth) * rw;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, rAlpha));
        ctx.translate(rx, ry);
        ctx.rotate(rRot);
        ctx.drawImage(rockImg, -rw * 0.5, -rh * 0.5, rw, rh);
        ctx.restore();
      }

      // 7. Foreground boulders + bright flying lunar dust sparks exploding over the crater
      if (postImpact >= 0) {
        for (let i = 0; i < sparks.length; i++) {
          const sp = sparks[i];
          const dt = postImpact - sp.delay;
          if (dt <= 0) continue;
          const dragT = (1 - Math.exp(-0.55 * dt)) / 0.55;
          const sx =
            impactX + Math.cos(sp.angle) * sp.speed * minDim * dragT + pointerX * 14;
          const sy =
            impactY +
            Math.sin(sp.angle) * sp.speed * minDim * dragT +
            0.5 * sp.gravity * minDim * dragT * dragT +
            pointerY * 10;
          const fade = Math.max(0, 1 - dt / 4.2) * endFade;
          if (fade <= 0.01) continue;
          ctx.fillStyle = `rgba(245, 246, 250, ${(sp.alpha * fade).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, sp.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      drawEjectaTier('fg');
    };

    let rafId = 0;
    const loop = (now: number) => {
      if (inView) {
        render(now);
      }
      rafId = window.requestAnimationFrame(loop);
    };
    render(performance.now());
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      section.removeEventListener('pointermove', onPointerMove);
      section.removeEventListener('pointerleave', onPointerLeave);
      reducedMQ.removeEventListener('change', onMotionChange);
      observer?.disconnect();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      onClick={(e) => {
        // Clicking empty space replays the falling asteroid impact on demand
        if ((e.target as HTMLElement).closest('a, button')) return;
        resetLoopRef.current?.();
      }}
      className="relative w-full min-h-[88vh] sm:min-h-screen overflow-hidden bg-[#040405] text-white flex flex-col justify-between"
    >
      {/* Live 60fps falling giant rock + lunar impact + spreading photorealistic rock field */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      />

      {/* Seamless top blend from Services (#130F2E) into deep pitch-black space */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-32 sm:h-40 bg-gradient-to-b from-[#130F2E] via-[#090813]/75 to-transparent"
      />

      {/* Focused radial scrim behind lower-center headline & CTAs for crisp legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_56%_40%_at_50%_64%,rgba(4,4,5,0.74)_0%,rgba(4,4,5,0.34)_52%,rgba(4,4,5,0)_100%)]"
      />

      {/* Bottom fade for footer legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-[#040405] via-[#040405]/70 to-transparent"
      />

      {/* Upper space so the falling rock & lunar impact play prominently above the headline */}
      <div className="h-32 sm:h-44 shrink-0" aria-hidden="true" />

      {/* Centered Weblex-style Contact Finale */}
      <div className="relative z-10 max-w-[1120px] mx-auto w-full px-5 sm:px-10 py-10 sm:py-14 flex flex-col items-center text-center">
        {/* Crisp dark frosted status pill with glowing acid-lime dot */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-xl bg-[#141416]/85 border border-white/15 text-xs sm:text-[13px] font-medium text-white/90 shadow-lg mb-6">
          <span
            className="w-1.5 h-1.5 rounded-full bg-[#C8F61A] shadow-[0_0_8px_#C8F61A]"
            aria-hidden="true"
          />
          <span>Naveena Kanakannanavar · Bengaluru</span>
        </div>

        <h2
          id="contact-heading"
          className="text-white text-4xl sm:text-6xl lg:text-[4.25rem] font-semibold leading-[1.05] tracking-[-0.03em] max-w-2xl drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]"
        >
          Let's talk.
        </h2>

        <p className="mt-4 sm:mt-5 text-white/80 text-sm sm:text-base leading-relaxed max-w-md drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]">
          Open to hackathons, collaborations and website projects.
        </p>

        {/* Signature Acid-Lime + Pure White Pill Button Pair */}
        <div className="mt-8 sm:mt-9 flex flex-wrap items-center justify-center gap-3.5 w-full sm:w-auto">
          {/* Replace "#" below with your real LinkedIn profile URL (e.g., https://www.linkedin.com/in/your-handle/) */}
          <a
            href="#"
            onClick={(e) => {
              if (e.currentTarget.getAttribute('href') === '#') {
                e.preventDefault();
              }
            }}
            className="inline-flex items-center justify-center gap-2 min-w-[164px] bg-[#C8F61A] hover:bg-[#D6FF3B] text-[#08080A] text-sm sm:text-base font-medium px-7 py-3.5 rounded-full transition-colors shadow-[0_0_32px_rgba(200,246,26,0.24)]"
          >
            <ArrowUpRight size={17} strokeWidth={2} aria-hidden="true" />
            <span>LinkedIn</span>
          </a>

          {/* Replace "#" below with your real GitHub profile URL (e.g., https://github.com/your-username) */}
          <a
            href="#"
            onClick={(e) => {
              if (e.currentTarget.getAttribute('href') === '#') {
                e.preventDefault();
              }
            }}
            className="inline-flex items-center justify-center gap-2 min-w-[164px] bg-white hover:bg-white/90 text-[#08080A] text-sm sm:text-base font-medium px-7 py-3.5 rounded-full transition-colors"
          >
            <span>GitHub</span>
          </a>
        </div>
      </div>

      {/* Minimal Monochrome Footer */}
      <footer className="relative z-10 border-t border-white/10">
        <div className="max-w-[1120px] mx-auto px-5 sm:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <a
            href="#home"
            className="text-base font-semibold tracking-tight text-white hover:opacity-85 transition-opacity"
          >
            Naveena K<span className="text-[#C8F61A]">.</span>
          </a>
          <p className="text-sm text-white/55">
            &copy; 2026 Naveena Kanakannanavar
          </p>
        </div>
      </footer>
    </section>
  );
}
