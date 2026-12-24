import { useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import {
  buildSlatBandCanvas,
  buildSlatWordmarkCanvas,
  createSlatCanvas,
  type SlatController,
  type SlatLayerSpec,
} from '../utils/slatRenderer';

/* ============================================================================
   0. Social Profile Links (App Links / Android Intents open the native
      LinkedIn, GitHub & Instagram apps on mobile when installed, or open in a
      new browser tab on desktop)
   ============================================================================ */
// Paste Naveena Kanakannanavar's exact LinkedIn profile URL (e.g. https://www.linkedin.com/in/your-handle/) below:
const LINKEDIN_URL = 'https://www.linkedin.com/';
const GITHUB_URL = 'https://github.com/naveenk8288';
// Paste Naveena Kanakannanavar's exact Instagram profile URL (e.g. https://www.instagram.com/your-handle/) below:
const INSTAGRAM_URL = 'https://www.instagram.com/';

/**
 * Opens the native app directly on Android via an Intent URL with automatic
 * web fallback (zero error popups if uninstalled), hands off cleanly via
 * Apple Universal Links on iOS, and opens in a new tab on desktop.
 */
function handleOpenSocialApp(
  e: ReactMouseEvent<HTMLAnchorElement>,
  webUrl: string,
  androidPackage: string,
) {
  if (typeof navigator === 'undefined') return;
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) {
    e.preventDefault();
    const cleanHostPath = webUrl.replace(/^https?:\/\//i, '');
    const intentUrl = `intent://${cleanHostPath}#Intent;package=${androidPackage};scheme=https;S.browser_fallback_url=${encodeURIComponent(
      webUrl,
    )};end`;
    window.location.href = intentUrl;
  }
}

/* ============================================================================
   0b. Authentic Full-Color App Icons (LinkedIn, GitHub, Instagram)
   ============================================================================ */
function LinkedInAppIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      className="shrink-0 rounded-[6px] shadow-[0_2px_8px_rgba(0,0,0,0.28)]"
      aria-hidden="true"
    >
      <rect width="28" height="28" rx="6" fill="#0A66C2" />
      <circle cx="8.6" cy="8.7" r="1.75" fill="#FFFFFF" />
      <rect x="7.1" y="11.7" width="3" height="9.4" rx="0.4" fill="#FFFFFF" />
      <path
        d="M12.2 11.7h2.85v1.3h.04c.4-.75 1.38-1.55 2.84-1.55 3.04 0 3.6 2 3.6 4.6v5.05h-3v-4.48c0-1.07-.02-2.44-1.49-2.44-1.49 0-1.72 1.16-1.72 2.36v4.56h-3V11.7z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function GitHubAppIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      className="shrink-0 rounded-[6px] shadow-[0_2px_8px_rgba(0,0,0,0.32)]"
      aria-hidden="true"
    >
      <rect
        width="28"
        height="28"
        rx="6"
        fill="#181717"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="0.9"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14 5.2c-4.92 0-8.9 3.98-8.9 8.9 0 3.93 2.55 7.26 6.08 8.44.44.08.61-.19.61-.43 0-.21-.01-.91-.01-1.66-2.23.41-2.81-.54-2.99-1.04-.1-.26-.53-1.04-.91-1.25-.31-.17-.75-.58-.01-.59.7-.01 1.2.64 1.37.91.8 1.35 2.08.97 2.59.74.08-.58.31-.97.57-1.19-1.98-.22-4.05-.99-4.05-4.39 0-.97.35-1.77.91-2.39-.09-.22-.4-1.14.09-2.36 0 0 .75-.24 2.45.91.71-.2 1.47-.3 2.23-.3.76 0 1.52.1 2.23.3 1.7-1.16 2.45-.91 2.45-.91.49 1.22.18 2.14.09 2.36.57.62.91 1.41.91 2.39 0 3.41-2.08 4.17-4.06 4.39.32.28.6.81.6 1.65 0 1.19-.01 2.15-.01 2.45 0 .23.17.51.61.43a8.91 8.91 0 0 0 6.07-8.44c0-4.92-3.98-8.9-8.9-8.9z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function InstagramAppIcon({
  size = 24,
  idSuffix,
}: {
  size?: number;
  idSuffix: string;
}) {
  const gradId = `ig-real-grad-${idSuffix}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      className="shrink-0 rounded-[6px] shadow-[0_2px_8px_rgba(0,0,0,0.28)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#FDF497" />
          <stop offset="10%" stopColor="#FDF497" />
          <stop offset="45%" stopColor="#FD5949" />
          <stop offset="68%" stopColor="#D6249F" />
          <stop offset="100%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect width="28" height="28" rx="6.5" fill={`url(#${gradId})`} />
      <rect
        x="6.2"
        y="6.2"
        width="15.6"
        height="15.6"
        rx="4.4"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.9"
      />
      <circle
        cx="14"
        cy="14"
        r="3.7"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.9"
      />
      <circle cx="18.6" cy="9.4" r="1.15" fill="#FFFFFF" />
    </svg>
  );
}

/* ============================================================================
   1. Exact Higgsfield / CloudFront Visual Assets (Savarra §5)
   ============================================================================ */
const CF =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';

function higgsImg(filename: string, w = 2048) {
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(
    CF + filename,
  )}&w=${w}&q=90`;
}

const CONTACT_APP_IMAGES = {
  linkedin: './assets/contact-linkedin.jpg',
  github: './assets/contact-github.jpg',
  instagram: './assets/contact-instagram.jpg',
} as const;

const SAVARRA_ASSETS = {
  herd: `${CF}hf_20261127_075332_3402758d-81b7-4c2f-a15e-4af2c1d39f3b.mp4`,
  grow: `${CF}hf_20261127_075342_e4d5673d-dce5-4f3a-bbf6-b954479997e2.mp4`,
  egrets: `${CF}hf_20261127_075346_035c9c3b-fa18-4c20-8e09-5b3ab8ae5c0b.mp4`,
  acacia: higgsImg('hf_20261127_075134_28bc20a4-7a98-45c6-8c50-9ab46dfa7187.png'),
  hills: higgsImg('hf_20261127_090756_1f4f07e2-2ea7-49d7-b623-a0587dd288f5.png'),
  huts: higgsImg('hf_20261127_090801_6b5e67c6-077f-4ba6-9179-86abaebda375.png'),
  cloud: higgsImg('hf_20261127_090805_2a28cc34-c9b1-448e-aba8-6abc89cc2de6.png'),
} as const;

/* ============================================================================
   2. Magnetic Button Helper (Savarra §7: 35% offset + dx*4deg rotation)
   ============================================================================ */
function useMagneticHandlers() {
  const onMouseMove = (e: ReactMouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover)').matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width * 0.5)) / Math.max(1, r.width * 0.5);
    const dy = (e.clientY - (r.top + r.height * 0.5)) / Math.max(1, r.height * 0.5);
    const tx = (e.clientX - (r.left + r.width * 0.5)) * 0.35;
    const ty = (e.clientY - (r.top + r.height * 0.5)) * 0.35;
    el.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${(dx * 4).toFixed(2)}deg)`;
    void dy;
  };

  const onMouseLeave = (e: ReactMouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    el.style.transition = 'transform 0.9s cubic-bezier(0.34, 1.56, 0.64, 1)';
    el.style.transform = 'translate3d(0px, 0px, 0) rotate(0deg)';
  };

  return { onMouseMove, onMouseLeave };
}

function clamp(v: number, lo: number, hi: number) {
  return v < lo ? lo : v > hi ? hi : v;
}

function easeOutQuart(t: number) {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 4);
}

/* ============================================================================
   3. Naveena's Real Last-Page Statement (Char-by-Char Scroll Highlight)
   ============================================================================ */
const STATEMENT_TEXT =
  "OPEN TO HACKATHONS, COLLABORATIONS AND WEBSITE PROJECTS — LET'S BUILD SOMETHING THOUGHTFUL TOGETHER.";

export default function SavarraContactSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const darkStageRef = useRef<HTMLDivElement | null>(null);
  const creamStageRef = useRef<HTMLDivElement | null>(null);

  const darkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const wordmarkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bandCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const creamCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [soundOff, setSoundOff] = useState(false);
  const [quoteReveal, setQuoteReveal] = useState(1);
  const [creamProgress, setCreamProgress] = useState(1);
  const [isMobile, setIsMobile] = useState(false);

  const magnetic = useMagneticHandlers();
  const statementChars = useMemo(() => Array.from(STATEMENT_TEXT), []);

  // Track responsive breakpoint (BP = 992px matching Savarra §1)
  useEffect(() => {
    const syncBp = () => setIsMobile(window.innerWidth < 992);
    syncBp();
    window.addEventListener('resize', syncBp, { passive: true });
    return () => window.removeEventListener('resize', syncBp);
  }, []);

  // Scroll-scrubbed statement character highlight & cream stage draw-in / card settle
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setQuoteReveal(1);
      setCreamProgress(1);
      return;
    }

    let rafId = 0;
    const updateScrollProgress = () => {
      rafId = 0;
      const vh = Math.max(1, window.innerHeight);

      if (darkStageRef.current) {
        const r = darkStageRef.current.getBoundingClientRect();
        // Progress 0 as top enters 85% vh -> 1 once top reaches 12% vh
        const p = clamp((vh * 0.88 - r.top) / (vh * 0.78), 0, 1);
        setQuoteReveal(p);
      }

      if (creamStageRef.current) {
        const r = creamStageRef.current.getBoundingClientRect();
        // Progress 0 as cream stage enters bottom -> 1 once comfortably in view
        const p = clamp((vh * 0.92 - r.top) / (vh * 0.74), 0, 1);
        setCreamProgress(p);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScrollProgress);
    };

    updateScrollProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // 1) Dark Campfire Stage WebGL Slat Canvas (Growing Acacias + Walking Giraffes + Flying Egrets)
  useEffect(() => {
    const canvas = darkCanvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const layers: SlatLayerSpec[] = [
      // Left growing acacia (play once)
      {
        id: 'left-acacia',
        type: 'video',
        src: SAVARRA_ASSETS.grow,
        loop: false,
        cut: 0.01,
        config: isMobile
          ? {
              x: -22,
              y: 50,
              width: 68,
              height: 50,
              xSquares: 95,
              ySquares: 110,
              blackPoint: 200,
              whitePoint: 25,
              bgOpacity: 0,
            }
          : {
              x: -7,
              y: 8,
              width: 34,
              height: 92,
              xSquares: 125,
              ySquares: 150,
              blackPoint: 200,
              whitePoint: 25,
              bgOpacity: 0,
            },
      },
      // Right mirrored growing acacia (play once)
      {
        id: 'right-acacia',
        type: 'video',
        src: SAVARRA_ASSETS.grow,
        loop: false,
        flipX: true,
        cut: 0.01,
        config: isMobile
          ? {
              x: 54,
              y: 62,
              width: 50,
              height: 38,
              xSquares: 85,
              ySquares: 100,
              blackPoint: 200,
              whitePoint: 25,
              bgOpacity: 0,
            }
          : {
              x: 64,
              y: 38,
              width: 24,
              height: 60,
              xSquares: 110,
              ySquares: 130,
              blackPoint: 200,
              whitePoint: 25,
              bgOpacity: 0,
            },
      },
      // Walking giraffes herd loop
      {
        id: 'herd',
        type: 'video',
        src: SAVARRA_ASSETS.herd,
        loop: true,
        cut: 0.01,
        config: isMobile
          ? {
              x: -4,
              y: 70,
              width: 92,
              height: 28,
              xSquares: 130,
              ySquares: 85,
              blackPoint: 200,
              whitePoint: 25,
              bgOpacity: 0,
            }
          : {
              x: 7,
              y: 54,
              width: 48,
              height: 38,
              xSquares: 190,
              ySquares: 120,
              blackPoint: 200,
              whitePoint: 25,
              bgOpacity: 0,
            },
      },
      // Flying egrets sweeping horizontally across the dark campfire scene
      {
        id: 'egrets-dark',
        type: 'video',
        src: SAVARRA_ASSETS.egrets,
        loop: true,
        cut: 0.01,
        config: isMobile
          ? {
              x: reduced ? 24 : -50,
              y: 54,
              width: 44,
              height: '44vw',
              xSquares: 100,
              ySquares: 100,
              blackPoint: 255,
              whitePoint: 0,
              bgOpacity: 0,
            }
          : {
              x: reduced ? 32 : -22,
              y: 34,
              width: 22,
              height: '22vw',
              xSquares: 140,
              ySquares: 140,
              blackPoint: 255,
              whitePoint: 0,
              bgOpacity: 0,
            },
      },
    ];

    const ctrl: SlatController = createSlatCanvas(canvas, layers, {
      bg: '#120c07',
      fill: '#f0e2d4',
      reducedMotion: reduced,
    });

    // Smooth 7s egret flight cycle with 2s pause between passes
    let rafId = 0;
    const t0 = performance.now();
    const egretLayer = layers[3];
    const startX = isMobile ? -50 : -22;
    const endX = 104;
    const flyMs = isMobile ? 5200 : 7000;
    const cycleMs = flyMs + 2000;

    if (!reduced) {
      const tick = (now: number) => {
        const phase = (now - t0) % cycleMs;
        const frac = clamp(phase / flyMs, 0, 1);
        egretLayer.config.x = startX + (endX - startX) * frac;
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ctrl.destroy();
    };
  }, [isMobile]);

  // 2) Giant Syncopate 700 Vertical-Slat Drip Wordmark ("LET'S TALK.")
  useEffect(() => {
    const canvas = wordmarkCanvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ctrl: SlatController | null = null;
    let rafId = 0;
    let cancelled = false;

    const initWordmark = async () => {
      try {
        await document.fonts.load('700 100px "Syncopate"');
      } catch {
        // Proceed with fallback font if network font fails
      }
      if (cancelled) return;

      const cols = isMobile ? 140 : 220;
      const texCanvas = buildSlatWordmarkCanvas("LET'S TALK.", cols);

      const layer: SlatLayerSpec = {
        id: 'wordmark',
        type: 'canvas',
        canvas: texCanvas,
        cut: 0.0,
        config: {
          x: 0,
          y: 0,
          width: '100%',
          height: '100%',
          xSquares: cols,
          ySquares: 56,
          blackPoint: reduced ? 255 : 256,
          whitePoint: reduced ? 0 : 255,
          bgOpacity: 0,
          fillOpacity: 1,
        },
      };

      ctrl = createSlatCanvas(canvas, [layer], {
        bg: '#120c07',
        fill: '#f0e2d4',
        reducedMotion: reduced,
      });

      if (!reduced) {
        // Grow-in tween (whitePoint 255 -> 0 over 1.6s) when wordmark enters view
        let started = false;
        const io = new IntersectionObserver(
          (entries) => {
            if (!started && entries[0]?.isIntersecting) {
              started = true;
              io.disconnect();
              const tStart = performance.now() + 180;
              const dur = 1500;
              const step = (now: number) => {
                if (cancelled) return;
                const t = clamp((now - tStart) / dur, 0, 1);
                const e = easeOutQuart(t);
                layer.config.blackPoint = 256 - e;
                layer.config.whitePoint = 255 * (1 - e);
                if (t < 1) {
                  rafId = window.requestAnimationFrame(step);
                }
              };
              rafId = window.requestAnimationFrame(step);
            }
          },
          { threshold: 0.15 },
        );
        io.observe(canvas);
      }
    };

    initWordmark();
    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      ctrl?.destroy();
    };
  }, [isMobile]);

  // 3) Wavy Vertical-Slat Transition Strip (Dark #120c07 -> Cream #edd9cf)
  useEffect(() => {
    const canvas = bandCanvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bandTex = buildSlatBandCanvas();

    const layer: SlatLayerSpec = {
      id: 'band',
      type: 'canvas',
      canvas: bandTex,
      cut: 0.0,
      config: {
        x: 0,
        y: 0,
        width: '100%',
        height: '100%',
        xSquares: isMobile ? 96 : 150,
        ySquares: 40,
        blackPoint: 255,
        whitePoint: 0,
        bgOpacity: 0,
      },
    };

    const ctrl = createSlatCanvas(canvas, [layer], {
      bg: '#120c07',
      fill: '#edd9cf',
      reducedMotion: reduced,
    });
    return () => ctrl.destroy();
  }, [isMobile]);

  // 4) Cream Stage WebGL Slat Canvas (Dark Umber #29190c Acacias + Flying Egrets on #edd9cf)
  const creamCtrlRef = useRef<SlatController | null>(null);
  useEffect(() => {
    const canvas = creamCanvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const layers: SlatLayerSpec[] = [
      // Top-right mirrored acacia framing the showcase cards
      {
        id: 'cream-acacia-tr',
        type: 'image',
        src: SAVARRA_ASSETS.acacia,
        flipX: true,
        cut: 0.035,
        config: isMobile
          ? {
              x: 62,
              y: 2,
              width: 38,
              height: 24,
              gamma: 0.6,
              xSquares: 110,
              ySquares: 100,
              blackPoint: 30,
              whitePoint: 235,
              bgOpacity: 0,
            }
          : {
              x: 76,
              y: 3,
              width: 24,
              height: 54,
              gamma: 0.6,
              xSquares: 165,
              ySquares: 150,
              blackPoint: 30,
              whitePoint: 235,
              bgOpacity: 0,
            },
      },
      // Bottom-left acacia framing the monumental LET'S TALK. heading
      {
        id: 'cream-acacia-bl',
        type: 'image',
        src: SAVARRA_ASSETS.acacia,
        cut: 0.035,
        config: isMobile
          ? {
              x: 0,
              y: 74,
              width: 34,
              height: 24,
              gamma: 0.6,
              xSquares: 100,
              ySquares: 100,
              blackPoint: 30,
              whitePoint: 235,
              bgOpacity: 0,
            }
          : {
              x: 0.5,
              y: 62,
              width: 13.5,
              height: 36,
              gamma: 0.6,
              xSquares: 150,
              ySquares: 140,
              blackPoint: 30,
              whitePoint: 235,
              bgOpacity: 0,
            },
      },
      // Egrets flying across the cream stage sky
      {
        id: 'cream-egrets',
        type: 'video',
        src: SAVARRA_ASSETS.egrets,
        loop: true,
        cut: 0.01,
        config: isMobile
          ? {
              x: reduced ? 48 : -44,
              y: 2,
              width: 44,
              height: '44vw',
              xSquares: 100,
              ySquares: 100,
              blackPoint: 200,
              whitePoint: 55,
              bgOpacity: 0,
            }
          : {
              x: reduced ? 16 : -22,
              y: 7,
              width: 22,
              height: '22vw',
              xSquares: 140,
              ySquares: 140,
              blackPoint: 200,
              whitePoint: 55,
              bgOpacity: 0,
            },
      },
    ];

    const ctrl = createSlatCanvas(canvas, layers, {
      bg: '#edd9cf',
      fill: '#29190c',
      reducedMotion: reduced,
    });
    creamCtrlRef.current = ctrl;

    let rafId = 0;
    const t0 = performance.now() + 1800;
    const egretLayer = layers[2];
    const startX = isMobile ? -44 : -22;
    const endX = 104;
    const flyMs = 7000;
    const cycleMs = 9000;

    if (!reduced) {
      const tick = (now: number) => {
        const phase = (now - t0 + cycleMs) % cycleMs;
        const frac = clamp(phase / flyMs, 0, 1);
        egretLayer.config.x = startX + (endX - startX) * frac;
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      creamCtrlRef.current = null;
      ctrl.destroy();
    };
  }, [isMobile]);

  // Tie cream stage slat draw-in smoothly to scroll progress (sign-safe level tween!)
  useEffect(() => {
    const ctrl = creamCtrlRef.current;
    if (!ctrl) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const p = reduced ? 1 : easeOutQuart(creamProgress);

    // Non-inverted trees: keep denom strictly positive (-2/-1 -> 30/235)
    for (let i = 0; i < 2; i++) {
      const cfg = ctrl.layers[i].config;
      cfg.blackPoint = -2 + (30 - -2) * p;
      cfg.whitePoint = -1 + (235 - -1) * p;
    }
    // Inverted egrets: keep denom strictly negative (256/255 -> 200/55)
    const eCfg = ctrl.layers[2].config;
    eCfg.blackPoint = 256 + (200 - 256) * p;
    eCfg.whitePoint = 255 + (55 - 255) * p;
  }, [creamProgress]);

  // Scroll-settled transforms for the 3 Savarra asymmetric showcase cards (seed 3 motion)
  const cardProgress = easeOutQuart(creamProgress);
  const c1P = clamp((cardProgress - 0.0) / 0.65, 0, 1);
  const c2P = clamp((cardProgress - 0.16) / 0.65, 0, 1);
  const c3P = clamp((cardProgress - 0.32) / 0.65, 0, 1);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      className="savarra-section relative w-full overflow-hidden bg-[#120c07] text-[#f0e2d4]"
    >
      {/* ========================================================================
          STAGE A: DARK CAMPFIRE UMBER PROLOGUE & GIANT VERTICAL-SLAT WORDMARK
         ======================================================================== */}
      <div
        ref={darkStageRef}
        className="relative w-full min-h-[92vh] sm:min-h-[96vh] bg-[#120c07] overflow-hidden flex flex-col justify-between"
      >
        {/* Seamless subtle top transition from Services cream into dark campfire umber */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-16 z-10 bg-gradient-to-b from-[#120c07] via-[#120c07]/60 to-transparent"
        />

        {/* Full-Bleed WebGL Vertical-Slat Canvas (Growing Acacias + Walking Giraffes + Flying Egrets) */}
        <canvas
          ref={darkCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full"
        />

        {/* Subtle legibility vignette over moving cream slats */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(85% 75% at 72% 28%, rgba(18,12,7,0.48), rgba(18,12,7,0.18) 65%, rgba(18,12,7,0.52) 100%)',
          }}
        />

        {/* Top Editorial Row: Magnetic Circular Badge (left) + Cormorant Garamond Statement (right) */}
        <div className="relative z-10 max-w-[1360px] w-full mx-auto px-6 sm:px-12 pt-20 sm:pt-24 flex flex-col lg:flex-row items-start lg:items-start justify-between gap-10">
          {/* Magnetic Circular Savarra Badge */}
          <div className="flex flex-col items-start gap-6">
            <span className="text-[11px] sm:text-[13px] tracking-[0.09em] uppercase text-[#f0e2d4]/80">
              PORTFOLIO CONTACT
            </span>

            <a
              href="#contact-stage"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('contact-stage');
              }}
              onMouseMove={magnetic.onMouseMove}
              onMouseLeave={magnetic.onMouseLeave}
              className="w-[120px] h-[120px] sm:w-[144px] sm:h-[144px] rounded-full border-[1.5px] border-[#f0e2d4]/90 bg-[#120c07]/45 flex flex-col items-center justify-center text-center text-[11px] leading-[1.45] tracking-[0.06em] uppercase text-[#f0e2d4] hover:bg-[#c9926a] hover:border-[#c9926a] hover:text-[#120c07] transition-colors cursor-pointer"
            >
              <span>CONNECT</span>
              <span>NAVEENA</span>
            </a>
          </div>

          {/* Monumental Right-Aligned Cormorant Garamond 600 Quote with Char-by-Char Scroll Highlight */}
          <p className="savarra-serif max-w-[660px] lg:text-right text-[28px] sm:text-[42px] lg:text-[46px] font-semibold uppercase leading-[1.04] tracking-[-0.005em] text-[#f0e2d4]">
            {statementChars.map((ch, idx) => {
              const threshold = idx / Math.max(1, statementChars.length);
              const lit = quoteReveal >= threshold * 0.85;
              return (
                <span
                  key={idx}
                  style={{
                    opacity: lit ? 1 : 0.18,
                    transition: 'opacity 0.25s ease-out',
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </p>
        </div>

        {/* Center/Lower Giant Syncopate 700 WebGL Vertical-Slat Drip Wordmark ("LET'S TALK.") */}
        <div className="relative z-10 w-full max-w-[1180px] mx-auto px-4 sm:px-10 mt-10 sm:mt-14">
          <div
            className="relative w-full aspect-[980/182] max-h-[210px] mx-auto"
            style={{ filter: 'drop-shadow(0 4px 16px rgba(10,6,3,0.65))' }}
          >
            <canvas
              ref={wordmarkCanvasRef}
              aria-hidden="true"
              className="w-full h-full block"
            />
          </div>
        </div>

        {/* Bottom 3-Column Krona One Info Row + Centered Dots Label */}
        <div className="relative z-10 max-w-[1360px] w-full mx-auto px-6 sm:px-12 pb-8 pt-6 flex flex-col gap-7">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-0 text-center max-w-[960px] mx-auto w-full">
            <div className="px-4 py-1">
              <div className="text-[12px] sm:text-[13px] tracking-[0.06em] uppercase text-[#f0e2d4]">
                WEB DEVELOPMENT
              </div>
              <div className="mt-1.5 text-[11px] tracking-[0.08em] uppercase text-[#f0e2d4]/80">
                SEVEN WEBSITES BUILT
              </div>
            </div>

            <div className="px-4 py-1 sm:border-l-[1.5px] sm:border-[#f0e2d4]/80">
              <div className="text-[12px] sm:text-[13px] tracking-[0.06em] uppercase text-[#f0e2d4]">
                WEB DESIGN
              </div>
              <div className="mt-1.5 text-[11px] tracking-[0.08em] uppercase text-[#f0e2d4]/80">
                BENGALURU · AIML
              </div>
            </div>

            <div className="px-4 py-1 sm:border-l-[1.5px] sm:border-[#f0e2d4]/80">
              <div className="text-[12px] sm:text-[13px] tracking-[0.06em] uppercase text-[#f0e2d4]">
                COLLABORATIONS
              </div>
              <div className="mt-1.5 text-[11px] tracking-[0.08em] uppercase text-[#f0e2d4]/80">
                CBC 2.0 HACKATHON
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <span className="savarra-dots text-[11.5px] tracking-[0.08em] uppercase text-[#f0e2d4]/85">
              CONTACT
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================
          STAGE B: WAVY VERTICAL-SLAT TRANSITION BAND (DARK #120c07 -> CREAM #edd9cf)
         ======================================================================== */}
      <div
        aria-hidden="true"
        className="relative w-full h-[14vh] sm:h-[22vh] min-h-[92px] bg-[#120c07] overflow-hidden -mb-px"
      >
        <canvas ref={bandCanvasRef} className="w-full h-full block" />
      </div>

      {/* ========================================================================
          STAGE C: WARM CREAM STAGE (#edd9cf) + WEBGL SLATS + CARDS + FOOTER
         ======================================================================== */}
      <div
        id="contact-stage"
        ref={creamStageRef}
        className="relative w-full min-h-[94vh] bg-[#edd9cf] text-[#1c120a] overflow-hidden flex flex-col justify-between"
      >
        {/* Full-Bleed WebGL Vertical-Slat Canvas (#29190c bars: Acacias + Flying Egrets) */}
        <canvas
          ref={creamCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full"
        />

        {/* Main 1440-proportioned Asymmetric Editorial Frame */}
        <div className="relative z-10 max-w-[1380px] w-full mx-auto px-6 sm:px-12 pt-16 sm:pt-24 pb-12 flex-1 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-12 lg:gap-8">
          {/* Left Monumental Heading + Exact Contact Copy + Ember/Umber LinkedIn, GitHub & Instagram Pills */}
          <div className="max-w-[600px] pt-2 lg:pt-10 lg:pl-[124px]">
            <span className="savarra-dots text-[11.5px] tracking-[0.08em] uppercase text-[#3a2618]">
              GET IN TOUCH
            </span>

            <h2
              id="contact-heading"
              className="savarra-serif mt-7 text-[64px] sm:text-[84px] lg:text-[96px] font-semibold uppercase leading-[0.78] tracking-[-0.015em] text-[#1c120a]"
            >
              <span className="block">LET&apos;S</span>
              <span className="block pl-12 sm:pl-24 mt-1">TALK.</span>
            </h2>

            <p className="savarra-body mt-7 text-base sm:text-lg leading-relaxed text-[#29190c]/85 max-w-[38ch]">
              Open to hackathons, collaborations and website projects.
            </p>

            {/* Primary Contact Buttons — Real App Icons + opens LinkedIn, GitHub & Instagram apps */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open LinkedIn app"
                onClick={(e) =>
                  handleOpenSocialApp(e, LINKEDIN_URL, 'com.linkedin.android')
                }
                onMouseMove={magnetic.onMouseMove}
                onMouseLeave={magnetic.onMouseLeave}
                className="inline-flex items-center justify-center gap-2.5 h-[48px] pl-3.5 pr-6 rounded-full bg-[#c9926a] hover:bg-[#b87f56] text-[#120c07] text-[12px] tracking-[0.06em] uppercase transition-colors shadow-[0_6px_18px_rgba(41,25,12,0.16)]"
              >
                <LinkedInAppIcon size={24} />
                <span>LINKEDIN</span>
                <span aria-hidden="true">↗</span>
              </a>

              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Naveena Kanakannanavar's GitHub profile"
                onClick={(e) =>
                  handleOpenSocialApp(e, GITHUB_URL, 'com.github.android')
                }
                onMouseMove={magnetic.onMouseMove}
                onMouseLeave={magnetic.onMouseLeave}
                className="inline-flex items-center justify-center gap-2.5 h-[48px] pl-3.5 pr-6 rounded-full bg-[#1c120a] hover:bg-[#3a2618] text-[#f0e2d4] text-[12px] tracking-[0.06em] uppercase transition-colors shadow-[0_6px_18px_rgba(28,18,10,0.22)]"
              >
                <GitHubAppIcon size={24} />
                <span>GITHUB</span>
                <span aria-hidden="true">↗</span>
              </a>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Instagram app"
                onClick={(e) =>
                  handleOpenSocialApp(e, INSTAGRAM_URL, 'com.instagram.android')
                }
                onMouseMove={magnetic.onMouseMove}
                onMouseLeave={magnetic.onMouseLeave}
                className="inline-flex items-center justify-center gap-2.5 h-[48px] pl-3.5 pr-6 rounded-full border-[1.5px] border-[#1c120a] bg-[#f6ece2]/75 hover:bg-[#1c120a] text-[#1c120a] hover:text-[#f0e2d4] text-[12px] tracking-[0.06em] uppercase transition-colors shadow-[0_6px_18px_rgba(41,25,12,0.1)]"
              >
                <InstagramAppIcon size={24} idSuffix="btn" />
                <span>INSTAGRAM</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          {/* Right Savarra 3-Card Asymmetric Cluster (Real LinkedIn, GitHub & Instagram App Photos + Official App Icon Badges) */}
          <div className="w-full lg:w-[660px] shrink-0">
            {/* Desktop Overlapping Mockup Layout / Mobile Clean Responsive Stack */}
            <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:block lg:h-[520px] gap-4">
              {/* Card 1: Top-Center-Left (LinkedIn Real App Photo + Official App Icon) */}
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Connect on LinkedIn"
                onClick={(e) =>
                  handleOpenSocialApp(e, LINKEDIN_URL, 'com.linkedin.android')
                }
                className="savarra-card group relative block w-full aspect-[408/275] lg:aspect-auto lg:absolute lg:left-[0px] lg:top-[18px] lg:w-[372px] lg:h-[252px] z-[3] overflow-hidden shadow-[0_12px_32px_rgba(60,35,15,0.24)]"
                style={{
                  backgroundImage: `url("${CONTACT_APP_IMAGES.linkedin}")`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center 35%',
                  transform: isMobile
                    ? undefined
                    : `translate3d(${((1 - c1P) * 140).toFixed(1)}px, ${((1 - c1P) * 58).toFixed(1)}px, 0) rotate(${((1 - c1P) * 6).toFixed(2)}deg)`,
                  opacity: isMobile ? 1 : 0.25 + c1P * 0.75,
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-[#120c07]/85 via-[#120c07]/22 to-transparent" />
                <div className="absolute left-4 top-4 z-10 p-1 rounded-[11px] bg-black/25 backdrop-blur-sm border border-white/20">
                  <LinkedInAppIcon size={36} />
                </div>
                <div className="absolute left-5 bottom-4 right-16 text-[#f0e2d4]">
                  <div className="text-[12px] tracking-[0.08em] uppercase">
                    LINKEDIN
                  </div>
                  <div className="savarra-body mt-0.5 text-xs text-[#f0e2d4]/80">
                    Hackathons &amp; collaborations
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="absolute right-3.5 bottom-3.5 w-[36px] h-[36px] rounded-full border-[1.5px] border-[#f0e2d4]/90 flex items-center justify-center group-hover:bg-[#f0e2d4] transition-colors"
                >
                  <span className="w-2 h-2 border-t-[1.5px] border-r-[1.5px] border-[#f0e2d4] group-hover:border-[#1c120a] rotate-45 -translate-x-[1px] transition-colors" />
                </span>
              </a>

              {/* Card 2: Top-Right (GitHub Real App Photo + Official App Icon) */}
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View Naveena Kanakannanavar's GitHub profile"
                onClick={(e) =>
                  handleOpenSocialApp(e, GITHUB_URL, 'com.github.android')
                }
                className="savarra-card group relative block w-[82%] ml-auto sm:w-full aspect-[275/182] lg:aspect-auto lg:absolute lg:left-[388px] lg:top-[64px] lg:w-[264px] lg:h-[176px] z-[2] overflow-hidden shadow-[0_12px_32px_rgba(60,35,15,0.22)]"
                style={{
                  backgroundImage: `url("${CONTACT_APP_IMAGES.github}")`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center 32%',
                  transform: isMobile
                    ? undefined
                    : `translate3d(${((1 - c2P) * 165).toFixed(1)}px, ${((1 - c2P) * 44).toFixed(1)}px, 0) rotate(${((1 - c2P) * -7).toFixed(2)}deg)`,
                  opacity: isMobile ? 1 : 0.25 + c2P * 0.75,
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-[#120c07]/85 via-[#120c07]/22 to-transparent" />
                <div className="absolute left-3.5 top-3.5 z-10 p-1 rounded-[10px] bg-black/35 backdrop-blur-sm border border-white/20">
                  <GitHubAppIcon size={32} />
                </div>
                <div className="absolute left-4 bottom-3.5 right-14 text-[#f0e2d4]">
                  <div className="text-[11.5px] tracking-[0.08em] uppercase">
                    GITHUB
                  </div>
                  <div className="savarra-body mt-0.5 text-xs text-[#f0e2d4]/80">
                    Code &amp; builds
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="absolute right-3.5 bottom-3.5 w-[36px] h-[36px] rounded-full border-[1.5px] border-[#f0e2d4]/90 flex items-center justify-center group-hover:bg-[#f0e2d4] transition-colors"
                >
                  <span className="w-2 h-2 border-t-[1.5px] border-r-[1.5px] border-[#f0e2d4] group-hover:border-[#1c120a] rotate-45 -translate-x-[1px] transition-colors" />
                </span>
              </a>

              {/* Card 3: Lower-Right (Instagram Real App Photo + Official App Icon) */}
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Instagram app"
                onClick={(e) =>
                  handleOpenSocialApp(e, INSTAGRAM_URL, 'com.instagram.android')
                }
                className="savarra-card group relative block w-full sm:col-span-2 aspect-[409/203] lg:aspect-auto lg:absolute lg:left-[286px] lg:top-[258px] lg:w-[374px] lg:h-[192px] z-[2] overflow-hidden shadow-[0_12px_32px_rgba(60,35,15,0.24)]"
                style={{
                  backgroundImage: `url("${CONTACT_APP_IMAGES.instagram}")`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center 26%',
                  transform: isMobile
                    ? undefined
                    : `translate3d(${((1 - c3P) * 185).toFixed(1)}px, ${((1 - c3P) * 72).toFixed(1)}px, 0) rotate(${((1 - c3P) * 5.5).toFixed(2)}deg)`,
                  opacity: isMobile ? 1 : 0.25 + c3P * 0.75,
                }}
              >
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(18,12,7,0.06) 0%, rgba(18,12,7,0.22) 45%, rgba(18,12,7,0.86) 76%, rgba(18,12,7,0.96) 100%)',
                  }}
                />
                <div className="absolute left-4 top-4 z-10 p-1 rounded-[11px] bg-black/25 backdrop-blur-sm border border-white/25">
                  <InstagramAppIcon size={34} idSuffix="card" />
                </div>
                <div className="absolute left-5 bottom-4 right-16 text-[#f0e2d4]">
                  <div className="text-[12px] tracking-[0.08em] uppercase drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]">
                    INSTAGRAM
                  </div>
                  <div className="savarra-body mt-0.5 text-xs text-[#f0e2d4]/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]">
                    Open Instagram app &amp; connect
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="absolute right-3.5 bottom-3.5 w-[36px] h-[36px] rounded-full border-[1.5px] border-[#f0e2d4]/90 flex items-center justify-center group-hover:bg-[#f0e2d4] transition-colors"
                >
                  <span className="w-2 h-2 border-t-[1.5px] border-r-[1.5px] border-[#f0e2d4] group-hover:border-[#1c120a] rotate-45 -translate-x-[1px] transition-colors" />
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Footer Bar + Savarra 5-Bar Equalizer Toggle */}
        <footer className="relative z-10 w-full border-t border-[#29190c]/18 bg-[#edd9cf]/80 backdrop-blur-[2px]">
          <div className="max-w-[1380px] mx-auto px-6 sm:px-12 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {/* Savarra 5-bar Sound Equalizer Visual Toggle */}
              <button
                type="button"
                onClick={() => setSoundOff((prev) => !prev)}
                aria-pressed={!soundOff}
                aria-label={soundOff ? 'Resume equalizer bars' : 'Pause equalizer bars'}
                className={`savarra-eq flex items-end gap-[3px] h-[18px] px-1 cursor-pointer bg-transparent border-0 ${
                  soundOff ? 'is-off' : ''
                }`}
              >
                {[0, -0.3, -0.6, -0.15, -0.45].map((delay, i) => (
                  <span
                    key={i}
                    className="savarra-eq-bar w-[2.5px] h-full bg-[#1c120a] block"
                    style={{ animationDelay: `${delay}s` }}
                  />
                ))}
              </button>

              <p className="savarra-body text-sm font-medium text-[#1c120a]/85">
                © 2026 Naveena Kanakannanavar
              </p>
            </div>

            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('home');
              }}
              className="text-[11px] tracking-[0.08em] uppercase text-[#3a2618] hover:text-[#1c120a] transition-colors"
            >
              BACK TO TOP ↑
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
