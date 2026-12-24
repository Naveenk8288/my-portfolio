import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const PC_GLB_URL =
  'https://cdn.jsdelivr.net/gh/MahumSamar/crt-dive-studio-model@v1/pc.glb';

// Cache loaded pc.glb across desktop/mobile remounts so it renders instantaneously
let cachedGlbPromise: Promise<{ scene: THREE.Group; topY: number }> | null = null;

function loadCachedPcGlb(): Promise<{ scene: THREE.Group; topY: number }> {
  if (!cachedGlbPromise) {
    cachedGlbPromise = new Promise((resolve, reject) => {
      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      loader.load(
        PC_GLB_URL,
        (gltf) => {
          const model = gltf.scene;
          model.updateMatrixWorld(true);
          // Measure true top of monitor casing in raw local model space (identity transform)
          const ray = new THREE.Raycaster(
            new THREE.Vector3(-0.02, 1.5, -0.12),
            new THREE.Vector3(0, -1, 0),
          );
          const hits = ray.intersectObject(model, true);
          const box = new THREE.Box3().setFromObject(model);
          const topY = hits.length > 0 ? hits[0].point.y : box.max.y;
          resolve({ scene: model, topY });
        },
        undefined,
        reject,
      );
    });
  }
  return cachedGlbPromise;
}

interface RetroComputer3DProps {
  /** Ref holding live scroll progress P in [0..4.6] so the 3D scene reads it at 60fps without React re-renders */
  progressRef: React.MutableRefObject<number>;
  className?: string;
}

function clamp(v: number, lo: number, hi: number) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(t: number) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

interface PoseKey {
  p: number;
  rotY: number;
  rotX: number;
  y: number;
  scale: number;
}

const POSE_KEYS: PoseKey[] = [
  { p: 0.0, rotY: -0.78, rotX: 0.16, y: 0.0, scale: 0.94 },
  { p: 1.0, rotY: -0.55, rotX: 0.2, y: 0.0, scale: 1.0 },
  { p: 2.0, rotY: 0.38, rotX: 0.12, y: 0.0, scale: 1.0 },
  { p: 3.0, rotY: -0.22, rotX: 0.42, y: -0.02, scale: 1.0 },
  { p: 4.6, rotY: -1.05, rotX: 0.18, y: 0.2, scale: 0.96 },
];

function samplePose(p: number): PoseKey {
  if (p <= POSE_KEYS[0].p) return POSE_KEYS[0];
  const last = POSE_KEYS[POSE_KEYS.length - 1];
  if (p >= last.p) return last;

  for (let i = 0; i < POSE_KEYS.length - 1; i++) {
    const a = POSE_KEYS[i];
    const b = POSE_KEYS[i + 1];
    if (p >= a.p && p <= b.p) {
      const f = smoothstep((p - a.p) / (b.p - a.p));
      return {
        p,
        rotY: a.rotY + (b.rotY - a.rotY) * f,
        rotX: a.rotX + (b.rotX - a.rotX) * f,
        y: a.y + (b.y - a.y) * f,
        scale: a.scale + (b.scale - a.scale) * f,
      };
    }
  }
  return last;
}

/* 14x13 pixel-art coin grid ("N" monogram inside rim) */
const PIXEL_COIN = [
  '....RRRRRR....',
  '..RRFFFFHHRR..',
  '.RFFFHHHHFFFR.',
  '.RFFHFFFFHFFR.',
  'RFFHFFRRFFHFFR',
  'RFFHFRRFFRHFFR',
  'RFFHFRFRFRHFFR',
  'RFFHFRFFRRHFFR',
  'RFFHFFRRFFHFFR',
  '.RFFHFFFFHFFR.',
  '.RFFFHHHHFFFR.',
  '..RRFFFFHHRR..',
  '....RRRRRR....',
];

function createFloppyLabelTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Charcoal disk body
    ctx.fillStyle = '#1c1a19';
    ctx.fillRect(0, 0, 256, 256);

    // Grey metal shutter at top (leads into slot when rotated 180deg)
    ctx.fillStyle = '#8b857e';
    ctx.fillRect(68, 8, 120, 74);
    ctx.fillStyle = '#2d2927';
    ctx.fillRect(142, 18, 28, 52);

    // Warm phosphor orange sticker label
    ctx.fillStyle = '#ff8a3d';
    ctx.fillRect(36, 102, 184, 134);
    // Cream top band on label
    ctx.fillStyle = '#f2ede6';
    ctx.fillRect(36, 102, 184, 34);

    ctx.fillStyle = '#101010';
    ctx.font = '700 20px "Sometype Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NAVEENA K.', 128, 126);

    ctx.fillStyle = '#1c0c04';
    ctx.font = '700 24px "Sometype Mono", monospace';
    ctx.fillText('WORK_01', 128, 174);
    ctx.font = '600 17px "Sometype Mono", monospace';
    ctx.fillText('7 LIVE SITES', 128, 208);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export default function RetroComputer3D({
  progressRef,
  className = '',
}: RetroComputer3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // PMREM RoomEnvironment (blur 0.04, intensity 0.55)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.55;

    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 30);

    // Exact PHOSPHOR 4-point warm studio lighting
    const keyLight = new THREE.DirectionalLight(0xffe1c4, 2.4);
    keyLight.position.set(-1.6, 2.4, 2.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff8a3d, 2.2);
    rimLight.position.set(2.2, 1.2, -1.8);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xff9d5c, 0.6);
    fillLight.position.set(1.5, -0.4, 2.0);
    scene.add(fillLight);

    const ambLight = new THREE.AmbientLight(0x6b3a20, 0.6);
    scene.add(ambLight);

    // Model hierarchy: pc (YXZ) > raw offset -(-0.004, 0.2985, 0.045)
    const pc = new THREE.Group();
    pc.rotation.order = 'YXZ';
    scene.add(pc);

    const raw = new THREE.Group();
    raw.position.set(0.004, -0.2985, -0.045);
    pc.add(raw);

    // Live 640x400 curved CRT glass screen
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 640;
    screenCanvas.height = 400;
    const sCtx = screenCanvas.getContext('2d');
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = 4;

    const screenW = 0.415;
    const screenH = 0.244;
    const v0 = -0.01;
    const screenGeo = new THREE.PlaneGeometry(screenW, screenH, 24, 16);
    const posAttr = screenGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const u = posAttr.getX(i);
      const v = posAttr.getY(i);
      const z =
        0.0958 -
        0.66 * u * u -
        0.87 * Math.pow(v + v0 + 0.028, 2) +
        0.0035;
      posAttr.setZ(i, z);
    }
    screenGeo.computeVertexNormals();

    const screenMat = new THREE.MeshBasicMaterial({
      map: screenTex,
      transparent: true,
      toneMapped: false,
    });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    // Flush inside the CRT glass bezel (dome vertex z already adds +0.096)
    screenMesh.position.set(0.015, 0.398, 0.004);
    screenMesh.rotation.x = -0.199;
    raw.add(screenMesh);

    const screenLight = new THREE.PointLight(0xff6a1a, 0.45, 1.4, 1.6);
    screenLight.position.set(0.015, 0.35, 0.32);
    raw.add(screenLight);

    // Code-built 3D Floppy Disk (charcoal body + labeled top face)
    const floppyTex = createFloppyLabelTexture();
    const darkPlastic = new THREE.MeshStandardMaterial({
      color: 0x1c1a19,
      roughness: 0.55,
      metalness: 0.1,
    });
    const topLabelMat = new THREE.MeshStandardMaterial({
      map: floppyTex,
      roughness: 0.48,
      metalness: 0.08,
    });
    const floppyGeo = new THREE.BoxGeometry(0.112, 0.0045, 0.116);
    const floppy = new THREE.Mesh(floppyGeo, [
      darkPlastic,
      darkPlastic,
      topLabelMat,
      darkPlastic,
      darkPlastic,
      darkPlastic,
    ]);
    floppy.rotation.y = Math.PI;
    raw.add(floppy);

    // Top Coin Slot Bezel & Gold Coin (placed flush on measured raw monitor top)
    let monitorTopY = 0.594;
    const coinSlotGroup = new THREE.Group();
    const bezelMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.004, 0.03),
      new THREE.MeshStandardMaterial({
        color: 0x8d877f,
        roughness: 0.45,
        metalness: 0.35,
      }),
    );
    const holeMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.092, 0.005, 0.011),
      new THREE.MeshBasicMaterial({ color: 0x050302 }),
    );
    coinSlotGroup.add(bezelMesh, holeMesh);
    coinSlotGroup.visible = false;
    raw.add(coinSlotGroup);

    const coinGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.008, 28);
    coinGeo.rotateX(Math.PI * 0.5);
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffc65c,
      metalness: 1.0,
      roughness: 0.28,
      emissive: 0x3a1200,
    });
    const coin = new THREE.Mesh(coinGeo, coinMat);
    coin.visible = false;
    raw.add(coin);

    // Load pc.glb (cached across remounts) and place coin slot flush on top
    let destroyed = false;
    loadCachedPcGlb()
      .then(({ scene: cachedScene, topY }) => {
        if (destroyed) return;
        const cloned = cachedScene.clone(true);
        raw.add(cloned);
        monitorTopY = topY + 0.001;
        coinSlotGroup.position.set(-0.02, monitorTopY, -0.12);
        coinSlotGroup.visible = true;
      })
      .catch(() => {
        // Silent fallback if CDN unavailable
      });

    // CRT Live Canvas Drawer (24 fps)
    let currentMode: 'load' | 'logo' | 'coin' = 'load';
    let glitchStrength = 0;

    const drawCrtScreen = (tSec: number, mode: 'load' | 'logo' | 'coin') => {
      if (!sCtx) return;
      const W = 640;
      const H = 400;

      sCtx.save();
      sCtx.clearRect(0, 0, W, H);

      // Rounded clip (inset 6px, radius 46px)
      const r = 46;
      const pad = 6;
      sCtx.beginPath();
      sCtx.moveTo(pad + r, pad);
      sCtx.lineTo(W - pad - r, pad);
      sCtx.quadraticCurveTo(W - pad, pad, W - pad, pad + r);
      sCtx.lineTo(W - pad, H - pad - r);
      sCtx.quadraticCurveTo(W - pad, H - pad, W - pad - r, H - pad);
      sCtx.lineTo(pad + r, H - pad);
      sCtx.quadraticCurveTo(pad, H - pad, pad, H - pad - r);
      sCtx.lineTo(pad, pad + r);
      sCtx.quadraticCurveTo(pad, pad, pad + r, pad);
      sCtx.closePath();
      sCtx.clip();

      // Burnt-orange phosphor radial base
      const bg = sCtx.createRadialGradient(W * 0.5, H * 0.48, 30, W * 0.5, H * 0.5, 390);
      bg.addColorStop(0, '#4a1a06');
      bg.addColorStop(1, '#120400');
      sCtx.fillStyle = bg;
      sCtx.fillRect(0, 0, W, H);

      sCtx.shadowColor = '#ff5a10';
      sCtx.shadowBlur = 14;
      sCtx.fillStyle = '#ffb36b';

      if (mode === 'load') {
        sCtx.textAlign = 'left';
        sCtx.font = '700 42px "Sometype Mono", monospace';
        sCtx.fillText('> LOAD SITE', 96, 142);
        sCtx.fillText('> LIFELINK', 96, 200);

        if (Math.floor(tSec * 2) % 2 === 0 || reducedMotion) {
          sCtx.fillRect(98, 224, 24, 8);
        }

        sCtx.globalAlpha = 0.72;
        sCtx.font = '500 20px "Sometype Mono", monospace';
        sCtx.fillText('DSK WORK_01   7 LIVE SITES', 98, 318);
        sCtx.globalAlpha = 1;
      } else if (mode === 'logo') {
        sCtx.textAlign = 'center';
        sCtx.font = '700 72px "Sometype Mono", monospace';
        sCtx.fillText('NAVEENA K.', W * 0.5, 198);

        sCtx.globalAlpha = 0.78;
        sCtx.font = '500 21px "Sometype Mono", monospace';
        sCtx.fillText('WEB DEV & DESIGN   07 SITES', W * 0.5, 248);
        sCtx.globalAlpha = 1;

        // Four slanted phosphor bars (shear -0.5)
        sCtx.save();
        sCtx.translate(W * 0.5 - 66, 286);
        sCtx.transform(1, 0, -0.5, 1, 0, 0);
        for (let i = 0; i < 4; i++) {
          sCtx.fillRect(i * 34, 0, 22, 26);
        }
        sCtx.restore();
      } else {
        // Mode: coin + pixel flames (Garden City Game!)
        const cols = 22;
        const cell = 13;
        const flameW = cols * cell;
        const startX = (W - flameW) * 0.5;
        const baseY = 304;
        sCtx.shadowBlur = 6;
        for (let i = 0; i < cols; i++) {
          const d = (i - (cols - 1) * 0.5) / (cols * 0.5);
          const rawH =
            (1 - d * d) *
            (9 +
              3 * Math.sin(9 * tSec + 1.7 * i) +
              2 * Math.sin(13.3 * tSec + 0.6 * i));
          const rows = Math.max(0, Math.round(rawH));
          for (let row = 0; row < rows; row++) {
            const frac = row / Math.max(1, rows);
            sCtx.fillStyle =
              frac < 0.34 ? '#ffd27a' : frac < 0.7 ? '#ff8a3d' : '#d8380c';
            sCtx.fillRect(startX + i * cell, baseY - (row + 1) * cell, cell - 1, cell - 1);
          }
        }

        // Bobbing 14x13 pixel-art coin
        const coinCell = 12;
        const bob = reducedMotion ? 0 : Math.sin(tSec * 4.2) * 2.5;
        const cX = (W - 14 * coinCell) * 0.5;
        const cY = 104 + bob;
        sCtx.shadowBlur = 12;
        for (let ry = 0; ry < PIXEL_COIN.length; ry++) {
          const rowStr = PIXEL_COIN[ry];
          for (let rx = 0; rx < rowStr.length; rx++) {
            const ch = rowStr[rx];
            if (ch === '.') continue;
            sCtx.fillStyle =
              ch === 'R' ? '#c2500e' : ch === 'H' ? '#fff0c9' : '#ffb347';
            sCtx.fillRect(cX + rx * coinCell, cY + ry * coinCell, coinCell, coinCell);
          }
        }

        sCtx.shadowBlur = 14;
        sCtx.fillStyle = '#ffb36b';
        sCtx.textAlign = 'center';
        sCtx.font = '700 25px "Sometype Mono", monospace';
        sCtx.fillText('GARDEN CITY   PLAY LIVE', W * 0.5, 354);
      }

      // Scrolling dark CRT scanlines (1.6px every 4px at 30px/s)
      sCtx.shadowBlur = 0;
      const scanOffset = reducedMotion ? 0 : (tSec * 30) % 4;
      sCtx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      for (let y = scanOffset; y < H; y += 4) {
        sCtx.fillRect(0, y, W, 1.6);
      }

      // Glitch burst bars on mode transition
      if (glitchStrength > 0.02) {
        for (let g = 0; g < 10; g++) {
          const gy = ((g * 43 + tSec * 700) % H);
          const gh = 4 + ((g * 7) % 14);
          sCtx.fillStyle = `rgba(255, 138, 61, ${(glitchStrength * 0.55).toFixed(2)})`;
          sCtx.fillRect(0, gy, W, gh);
        }
      }

      // CRT corner radial vignette
      const vig = sCtx.createRadialGradient(W * 0.5, H * 0.5, 160, W * 0.5, H * 0.5, 370);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.6)');
      sCtx.fillStyle = vig;
      sCtx.fillRect(0, 0, W, H);

      sCtx.restore();
      screenTex.needsUpdate = true;
    };

    // Sizing & camera update
    const resize = () => {
      if (destroyed) return;
      const rect = host.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      renderer.setSize(w, h, false);
      const aspect = w / h;
      camera.aspect = aspect;
      const mobile = window.innerWidth <= 990;
      const dist = mobile
        ? aspect >= 1
          ? 2.75
          : 3.0
        : aspect < 0.75
          ? 3.45
          : 3.05;
      camera.position.set(0, 0.34 * dist, dist);
      camera.lookAt(0, mobile ? -0.02 : -0.03, 0);
      camera.updateProjectionMatrix();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // Smoothed state variables
    let curRotY = POSE_KEYS[0].rotY;
    let curRotX = POSE_KEYS[0].rotX;
    let curY = POSE_KEYS[0].y;
    let curScale = POSE_KEYS[0].scale;
    let curFloppy = 0;
    let curCoin = 0;

    let visible = false;
    let rafId = 0;
    let lastNow = performance.now();
    let lastScreenDraw = 0;

    const animate = (now: number) => {
      if (destroyed || !visible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(50, Math.max(1, now - lastNow));
      lastNow = now;
      const tSec = now * 0.001;

      const P = clamp(progressRef.current, 0, 4.6);
      const targetPose = samplePose(P);

      // Floppy progress: 0 until P=0.55, 0.5 by P=1.0, 1.0 by P=1.6
      const targetFloppy =
        P < 0.55
          ? 0
          : P < 1.0
            ? ((P - 0.55) / 0.45) * 0.5
            : clamp(0.5 + ((P - 1.0) / 0.6) * 0.5, 0.5, 1);

      // Coin progress: 0 until P=2.35, 1.0 by P=3.0
      const targetCoin = P < 2.35 ? 0 : clamp((P - 2.35) / 0.65, 0, 1);

      const k = reducedMotion ? 1 : 1 - Math.pow(1 - 0.085, dt / 16.7);
      const kFast = reducedMotion ? 1 : Math.min(1, k * 1.3);

      curRotY += (targetPose.rotY - curRotY) * k;
      curRotX += (targetPose.rotX - curRotX) * k;
      curY += (targetPose.y - curY) * k;
      curScale += (targetPose.scale - curScale) * k;
      curFloppy += (targetFloppy - curFloppy) * kFast;
      curCoin += (targetCoin - curCoin) * kFast;

      const floatY = reducedMotion ? 0 : 0.012 * Math.sin(1.4 * tSec);
      const floatZ = reducedMotion ? 0 : 0.012 * Math.sin(0.9 * tSec);

      pc.rotation.set(curRotX, curRotY, floatZ);
      pc.position.set(0, curY + floatY, 0);
      pc.scale.setScalar(curScale);

      // Floppy path in raw coordinates (hidden once fully inserted)
      const h = 1 - clamp(2 * curFloppy, 0, 1);
      const ins = clamp(2 * (curFloppy - 0.5), 0, 1);
      floppy.visible = curFloppy < 0.985;
      if (floppy.visible) {
        const bob = reducedMotion ? 0 : 0.008 * Math.sin(2 * tSec) * h;
        floppy.position.set(
          0.205,
          0.054 + 0.13 * h + bob,
          0.43 + 0.058 + 0.16 * h - 0.136 * ins,
        );
        floppy.rotation.set(0.55 * h, Math.PI - 0.35 * h, 0.12 * h);
      }

      // Coin drop into top slot
      coin.visible = curCoin > 0.01 && curCoin < 0.98;
      if (coin.visible) {
        const dropH = 0.3 * (1 - curCoin * curCoin);
        coin.position.set(-0.02, monitorTopY + 0.02 + dropH, -0.12);
        coin.rotation.set(0, (1 - curCoin) * 6.0, 0);
      }

      // Screen mode switch + glitch burst
      const nextMode: 'load' | 'logo' | 'coin' =
        P >= 2.6 ? 'coin' : P >= 1.55 ? 'logo' : 'load';
      if (nextMode !== currentMode) {
        currentMode = nextMode;
        glitchStrength = reducedMotion ? 0 : 1.0;
      }

      if (glitchStrength > 0.01) {
        glitchStrength *= 0.9;
      } else {
        glitchStrength = 0;
      }

      screenLight.intensity =
        0.45 + (reducedMotion ? 0 : 0.1 * Math.sin(7 * tSec)) + glitchStrength * 0.6;

      // Redraw CRT canvas ~24fps
      if (now - lastScreenDraw >= 42 || glitchStrength > 0.02) {
        lastScreenDraw = now;
        drawCrtScreen(tSec, currentMode);
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    // Draw initial screen frame once
    drawCrtScreen(0, 'load');

    const io = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible && !rafId) {
          lastNow = performance.now();
          rafId = window.requestAnimationFrame(animate);
        } else if (!visible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '25% 0px 25% 0px' },
    );
    io.observe(host);

    return () => {
      destroyed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      screenGeo.dispose();
      screenMat.dispose();
      screenTex.dispose();
      floppyGeo.dispose();
      floppyTex.dispose();
      darkPlastic.dispose();
      topLabelMat.dispose();
      coinGeo.dispose();
      coinMat.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [progressRef]);

  return <div ref={hostRef} className={`w-full h-full ${className}`} />;
}
