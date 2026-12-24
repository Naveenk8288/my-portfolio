import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { PROJECTS, toProjectSlug } from '../data/projects';
import RetroComputer3D from './RetroComputer3D';

/* ============================================================================
   1. Exact PHOSPHOR Media URLs (§1)
   ============================================================================ */
const PHOSPHOR_MEDIA = {
  heroLoop:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261204_052837_d9e45929-36e7-4080-b7ae-1d6e0b3612fc.mp4',
  heroPoster:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_052643_7d69d62b-d00e-4d3d-b505-11c8a6880ff8.png&w=1920&q=85',
  diveVideo:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261204_052900_326755b7-0208-470f-a280-cf6feb400b92.mp4',
  returnVideo:
    'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/84e0f229-61cf-4457-a722-5f6e53f55f9d.mp4',
  crtStill:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_052834_0c2266d6-ecd0-4214-9c0f-962ee0a75f91.png&w=1920&q=85',
  posterSheet:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_052646_70e44779-a76d-4d71-8b3b-22a0ff0cc17d.png&w=2048&q=85',
} as const;

/* Non-robot 2x2 Poster Sheet fallback crops for projects without custom artwork */
const POSTER_FALLBACK_CROPS = [
  '96.69% 3.51%',
  '3.40% 94.03%',
  '96.69% 94.03%',
] as const;

/* Inline SVG Grain Data URI (§1) */
const GRAIN_SVG_URI =
  'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%27.9%27 numOctaves=%272%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/%3E%3C/svg%3E")';

/* ============================================================================
   2. Inline SVG Square-Cap Icons (§2 & §8)
   ============================================================================ */
function ArrowRightIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`inline-block w-[1.05em] h-[1.05em] align-[-0.17em] ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d="M2 8h11M9 4l4 4-4 4" />
    </svg>
  );
}

function ArrowDownIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`inline-block w-[1.05em] h-[1.05em] align-[-0.17em] ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d="M8 2v11M4 9l4 4 4-4" />
    </svg>
  );
}

/* 8x8 pixel-art screen face icon (§8) */
function PixelFaceIcon() {
  return (
    <svg
      viewBox="0 0 8 8"
      className="inline-block w-[0.78em] h-[0.78em] mx-[0.08em] align-[-0.1em]"
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M0 0h8v1H0zM0 7h8v1H0zM0 1h1v6H0zM7 1h1v6H7zM2 2h1v1H2zM5 2h1v1H5zM2 5h4v1H2z" />
    </svg>
  );
}

/* ============================================================================
   3. Binary "01" Scramble Decoder Component (§4)
   ============================================================================ */
interface ScrambleTextProps {
  text: string;
  staggerMs?: number;
  hoverScramble?: boolean;
  className?: string;
}

function ScrambleText({
  text,
  staggerMs = 26,
  hoverScramble = false,
  className = '',
}: ScrambleTextProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const [rendered, setRendered] = useState(text);
  const rafRef = useRef(0);
  const hasDecodedRef = useRef(false);

  const runDecode = useCallback(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setRendered(text);
      return;
    }

    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    const chars = Array.from(text);
    const t0 = performance.now();
    const revealHold = 180;
    const totalMs = chars.length * staggerMs + revealHold + 80;

    const tick = (now: number) => {
      const elapsed = now - t0;
      let out = '';
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        if (ch === ' ' || ch === '\n') {
          out += ch;
          continue;
        }
        const startAt = i * staggerMs;
        if (elapsed < startAt) {
          out += ' ';
        } else if (elapsed < startAt + revealHold) {
          // Flicker through 0 and 1 before settling
          const bit = ((Math.floor(elapsed / 42) + i * 7) % 2) === 0 ? '0' : '1';
          out += bit;
        } else {
          out += ch;
        }
      }
      setRendered(out);

      if (elapsed < totalMs) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        setRendered(text);
        rafRef.current = 0;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [text, staggerMs]);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasDecodedRef.current) {
          hasDecodedRef.current = true;
          runDecode();
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [runDecode]);

  return (
    <span
      ref={spanRef}
      onMouseEnter={hoverScramble ? runDecode : undefined}
      className={className}
    >
      {rendered}
    </span>
  );
}

/* ============================================================================
   4. Four Sticky Split Panels Grouping All 7 of Naveena's Real Projects
   ============================================================================ */
interface WorkPanelDef {
  num: string;
  slashes: number;
  giantWord: string;
  copy: string;
  projectIndices: number[];
}

const WORK_PANELS: WorkPanelDef[] = [
  {
    num: '01',
    slashes: 1,
    giantWord: 'LIFELINK',
    copy: 'A BLOOD DONATION WEBSITE AND AN INTERACTIVE DATA STRUCTURES MINI PROJECT BUILT FROM SCRATCH.',
    projectIndices: [0, 1], // LifeLink + DS Demo
  },
  {
    num: '02',
    slashes: 2,
    giantWord: 'SYSTEMS',
    copy: 'WEATHER MONITORING AND JCB TRACKING POINT — FOCUSED INTERFACES FOR REAL-TIME MONITORING AND TRACKING.',
    projectIndices: [2, 3], // Weather Monitoring System + JCB Tracking Point
  },
  {
    num: '03',
    slashes: 3,
    giantWord: 'SENTRINE',
    copy: 'A PLACE TO COLLECT CUSTOMER FEEDBACK ALONGSIDE CODESPRINT — CLEAN, RESPONSIVE WEB BUILDS.',
    projectIndices: [4, 6], // Sentrine + CodeSprint
  },
  {
    num: '04',
    slashes: 4,
    giantWord: 'GAME',
    copy: 'GARDEN CITY GAME — AN INTERACTIVE BROWSER GAME PROJECT CRAFTED WITH PLAYFUL MOTION AND CLARITY.',
    projectIndices: [5], // Garden City Game (syncs with 3D Coin Drop & CRT Flames!)
  },
];

const BOOT_LINES = [
  '> loading seven websites...',
  '> lifelink / sentrine / codesprint...',
  '> ready.',
];

function clamp(v: number, lo: number, hi: number) {
  return v < lo ? lo : v > hi ? hi : v;
}

export default function PhosphorWorkSection() {
  const workshopRef = useRef<HTMLDivElement | null>(null);
  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const howWrapRef = useRef<HTMLDivElement | null>(null);
  const marqueeWrapRef = useRef<HTMLDivElement | null>(null);
  const marqueeCopyARef = useRef<HTMLDivElement | null>(null);
  const marqueeCopyBRef = useRef<HTMLDivElement | null>(null);

  const loopVideoRef = useRef<HTMLVideoElement | null>(null);
  const diveVideoRef = useRef<HTMLVideoElement | null>(null);
  const returnVideoRef = useRef<HTMLVideoElement | null>(null);

  // Live 3D computer scroll progress ref (read at 60fps inside RetroComputer3D without React re-renders)
  const pcProgressRef = useRef(0);

  // Workshop CRT boot text placement + typing state
  const [crtBoxStyle, setCrtBoxStyle] = useState({
    left: '42%',
    top: '36%',
    fontSize: '14px',
  });
  const [typedLines, setTypedLines] = useState<string[]>(['', '', '']);
  const [diveMode, setDiveMode] = useState<'idle' | 'diving' | 'returning'>('idle');
  const [mobilePanelIdx, setMobilePanelIdx] = useState(0);

  // 3D Poster Carousel state (all 7 real projects, starts centered on index 1 — DS Demo / or 0 — LifeLink)
  const [carouselPos, setCarouselPos] = useState(0);
  const carouselTargetRef = useRef(0);
  const carouselCurrentRef = useRef(0);
  const carouselDraggingRef = useRef<{ startX: number; startPos: number; moved: boolean } | null>(null);
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [viewportW, setViewportW] = useState(1440);

  // Custom orange cursor bubble (desktop hover only, native cursor never hidden)
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const mousePosRef = useRef({ x: -200, y: -200 });
  const bubblePosRef = useRef({ x: -200, y: -200 });

  // Measure workshop container so CRT boot text stays pinned to exact video pixels (790, 368)
  useEffect(() => {
    const updateCrtCoords = () => {
      setViewportW(window.innerWidth);
      const box = workshopRef.current;
      if (!box) return;
      const vw = box.clientWidth;
      const vh = box.clientHeight;
      const s = Math.max(vw / 1920, vh / 1080);
      const ox = (vw - 1920 * s) * 0.5;
      const oy = (vh - 1080 * s) * 0.5;
      setCrtBoxStyle({
        left: `${(ox + (790 + 28) * s).toFixed(1)}px`,
        top: `${(oy + (368 + 38) * s).toFixed(1)}px`,
        fontSize: `${Math.max(8, 17 * s).toFixed(1)}px`,
      });
    };
    updateCrtCoords();
    window.addEventListener('resize', updateCrtCoords, { passive: true });
    return () => window.removeEventListener('resize', updateCrtCoords);
  }, []);

  // Type CRT boot lines when workshop enters view (34ms/char, 260ms line pause per §7)
  useEffect(() => {
    const box = workshopRef.current;
    if (!box) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setTypedLines(BOOT_LINES);
      return;
    }

    let timer = 0;
    let started = false;
    let cancelled = false;

    const runTyping = () => {
      let lineIdx = 0;
      let charIdx = 0;
      const buf = ['', '', ''];

      const step = () => {
        if (cancelled) return;
        const line = BOOT_LINES[lineIdx];
        if (charIdx < line.length) {
          buf[lineIdx] = line.slice(0, charIdx + 1);
          setTypedLines([...buf]);
          charIdx += 1;
          timer = window.setTimeout(step, 34);
        } else if (lineIdx < BOOT_LINES.length - 1) {
          lineIdx += 1;
          charIdx = 0;
          timer = window.setTimeout(step, 260);
        }
      };
      step();
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !started) {
          started = true;
          runTyping();
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(box);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      io.disconnect();
    };
  }, []);

  // Scroll listener driving 3D computer progress P (0..4.6) & marquee scroll-direction flip
  const marqueeDirRef = useRef<1 | -1>(1);
  useEffect(() => {
    let lastY = window.scrollY;
    let rafId = 0;

    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 1.5) {
        marqueeDirRef.current = y > lastY ? 1 : -1;
        lastY = y;
      }

      if (howWrapRef.current) {
        const rect = howWrapRef.current.getBoundingClientRect();
        const vh = Math.max(1, window.innerHeight);
        // P = -(howWrapper.top) / vh, mapped across [0..4.6]
        const rawP = -rect.top / vh;
        pcProgressRef.current = clamp(rawP, 0, 4.6);
      }
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          onScroll();
        });
      }
    };

    onScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  // Direction-flipping marquee loop (runs only while in view, flips direction with scroll!)
  useEffect(() => {
    const wrap = marqueeWrapRef.current;
    const copyA = marqueeCopyARef.current;
    const copyB = marqueeCopyBRef.current;
    if (!wrap || !copyA || !copyB) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let visible = false;
    let rafId = 0;
    let pct = 0;
    let last = performance.now();

    const tick = (now: number) => {
      if (!visible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const speed = window.innerWidth <= 540 ? 14 : 6.2; // % per second
      pct = (pct + marqueeDirRef.current * speed * dt + 100) % 100;
      copyA.style.transform = `translate3d(${(-pct).toFixed(3)}%, 0, 0)`;
      copyB.style.transform = `translate3d(${(-pct).toFixed(3)}%, 0, 0)`;
      rafId = window.requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible && !rafId) {
          last = performance.now();
          rafId = window.requestAnimationFrame(tick);
        } else if (!visible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '15% 0px 15% 0px' },
    );
    io.observe(wrap);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, []);

  // Smooth spring animation for 3D Poster Carousel
  useEffect(() => {
    let rafId = 0;
    const step = () => {
      const target = carouselTargetRef.current;
      const curr = carouselCurrentRef.current;
      const diff = target - curr;
      if (Math.abs(diff) > 0.001) {
        const next = curr + diff * 0.14;
        carouselCurrentRef.current = next;
        setCarouselPos(next);
        rafId = window.requestAnimationFrame(step);
      } else {
        carouselCurrentRef.current = target;
        setCarouselPos(target);
        rafId = 0;
      }
    };

    if (Math.abs(carouselTargetRef.current - carouselCurrentRef.current) > 0.001) {
      rafId = window.requestAnimationFrame(step);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [activeCardIdx]);

  // Custom orange cursor bubble lerp loop (desktop only, native cursor stays visible)
  useEffect(() => {
    if (!bubbleText) return;
    if (window.innerWidth <= 991) return;
    if (!window.matchMedia('(hover: hover)').matches) return;

    let rafId = 0;
    const tick = () => {
      const b = bubbleRef.current;
      if (b) {
        bubblePosRef.current.x +=
          (mousePosRef.current.x - bubblePosRef.current.x) * 0.18;
        bubblePosRef.current.y +=
          (mousePosRef.current.y - bubblePosRef.current.y) * 0.18;
        b.style.transform = `translate3d(${(bubblePosRef.current.x + 18).toFixed(1)}px, ${(bubblePosRef.current.y + 18).toFixed(1)}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [bubbleText]);

  const selectCarouselCard = (idx: number) => {
    const clamped = clamp(idx, 0, PROJECTS.length - 1);
    carouselTargetRef.current = clamped;
    setActiveCardIdx(clamped);
  };

  // Interactive CRT Dive video transition into the 3D Phosphor stage
  const triggerCrtDive = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || diveMode !== 'idle') {
      stageWrapRef.current?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const v = diveVideoRef.current;
    if (!v) {
      stageWrapRef.current?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    setDiveMode('diving');
    v.currentTime = 0;
    v.playbackRate = 1.45;
    v.play().catch(() => {
      setDiveMode('idle');
      stageWrapRef.current?.scrollIntoView({ behavior: 'smooth' });
    });
    v.onended = () => {
      setDiveMode('idle');
      stageWrapRef.current?.scrollIntoView({ behavior: 'smooth' });
    };
  };

  const triggerCrtReturn = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    workshopRef.current?.scrollIntoView({ behavior: 'smooth' });
    if (reduced || diveMode !== 'idle') return;
    const rv = returnVideoRef.current;
    if (!rv) return;
    setDiveMode('returning');
    rv.currentTime = 1.0;
    rv.playbackRate = 1.5;
    rv.play().catch(() => setDiveMode('idle'));
    rv.onended = () => {
      setDiveMode('idle');
    };
  };

  // Carousel pointer drag handlers
  const handleCarouselPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    // Allow direct link/button clicks without hijacking
    if ((e.target as HTMLElement).closest('a, button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    carouselDraggingRef.current = {
      startX: e.clientX,
      startPos: carouselCurrentRef.current,
      moved: false,
    };
  };

  const handleCarouselPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    mousePosRef.current = { x: e.clientX, y: e.clientY };
    const drag = carouselDraggingRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 6) drag.moved = true;
    const cardSpan = Math.max(260, viewportW * (viewportW <= 990 ? 0.68 : 0.44));
    const nextPos = clamp(drag.startPos - dx / cardSpan, -0.35, PROJECTS.length - 0.65);
    carouselCurrentRef.current = nextPos;
    carouselTargetRef.current = nextPos;
    setCarouselPos(nextPos);
  };

  const handleCarouselPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = carouselDraggingRef.current;
    carouselDraggingRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (drag) {
      const snapped = clamp(Math.round(carouselCurrentRef.current), 0, PROJECTS.length - 1);
      selectCarouselCard(snapped);
    }
  };

  const isMobile = viewportW <= 990;
  const cardWidthPx = isMobile
    ? Math.round(viewportW * (viewportW <= 560 ? 0.74 : 0.64))
    : Math.round(Math.min(640, viewportW * 0.427));
  const cardGapPx = isMobile ? 16 : Math.round(viewportW * 0.028);
  const cardStridePx = cardWidthPx + cardGapPx;

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      onPointerMove={(e) => {
        mousePosRef.current = { x: e.clientX, y: e.clientY };
      }}
      className="phosphor-section relative w-full bg-[#101010] text-[#f2ede6]"
    >
      {/* Hidden slug anchors so Work dropdown links resolve cleanly */}
      <div className="sr-only">
        {PROJECTS.map((p) => (
          <span key={p.name} id={`project-${toProjectSlug(p.name)}`} />
        ))}
      </div>

      {/* Floating Orange Cursor Bubble (desktop hover only; native cursor stays visible) */}
      {bubbleText && !isMobile && (
        <div
          ref={bubbleRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-50 flex items-center gap-2 rounded-full border border-[#ff8a3d]/75 bg-[#101010]/85 px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.08em] text-[#f2ede6] backdrop-blur-[6px]"
          style={{
            transform: `translate3d(${mousePosRef.current.x + 18}px, ${mousePosRef.current.y + 18}px, 0)`,
          }}
        >
          <span
            className="h-1.5 w-1.5 rounded-full bg-[#ff8a3d]"
            style={{ boxShadow: '0 0 8px #ff8a3d' }}
          />
          <span>{bubbleText}</span>
        </div>
      )}

      {/* ========================================================================
          BEAT 1: RETRO CRT WORKSHOP HEADER & INTERACTIVE CRT-DIVE TRANSITION
         ======================================================================== */}
      <div
        ref={workshopRef}
        onPointerEnter={() => setBubbleText('CLICK TO DIVE CRT')}
        onPointerLeave={() => setBubbleText(null)}
        className="relative w-full min-h-[84vh] lg:min-h-[92vh] overflow-hidden bg-[#0b0908] flex flex-col justify-between"
      >
        {/* Background Workshop Loop Video */}
        <video
          ref={loopVideoRef}
          src={PHOSPHOR_MEDIA.heroLoop}
          poster={PHOSPHOR_MEDIA.heroPoster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Dive & Return Transition Videos (shown during interactive CRT dive) */}
        <video
          ref={diveVideoRef}
          src={PHOSPHOR_MEDIA.diveVideo}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className={`absolute inset-0 z-20 w-full h-full object-cover transition-opacity duration-500 ${
            diveMode === 'diving' ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />
        <video
          ref={returnVideoRef}
          src={PHOSPHOR_MEDIA.returnVideo}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className={`absolute inset-0 z-20 w-full h-full object-cover transition-opacity duration-500 ${
            diveMode === 'returning' ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />

        {/* Exact PHOSPHOR 3-Gradient Dark Vignette Stack (§7) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              'linear-gradient(90deg, rgba(10,8,7,0.74) 0%, rgba(10,8,7,0.28) 44%, rgba(10,8,7,0) 64%), linear-gradient(0deg, rgba(10,8,7,0.88) 0%, rgba(10,8,7,0) 32%), linear-gradient(180deg, rgba(10,8,7,0.75) 0%, rgba(10,8,7,0) 20%)',
          }}
        />

        {/* Animated Film Grain Layer (§7) */}
        <div
          aria-hidden="true"
          className="phosphor-grain pointer-events-none absolute inset-[-50%] z-10 opacity-[0.065]"
          style={{ backgroundImage: GRAIN_SVG_URI }}
        />

        {/* Live Glowing CRT Boot Text Pinned onto the Workshop Monitor Screen */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute z-10 whitespace-pre leading-[1.6] tracking-[0.01em] text-[#ffc48a] transition-opacity duration-300 ${
            diveMode !== 'idle' ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            left: crtBoxStyle.left,
            top: crtBoxStyle.top,
            fontSize: crtBoxStyle.fontSize,
            textShadow:
              '0 0 6px rgba(255,120,40,0.85), 0 0 18px rgba(255,90,20,0.45)',
          }}
        >
          {typedLines.map((line, idx) => (
            <div key={idx}>
              {line.startsWith('>') ? (
                <>
                  <span className="text-[#ff7a2a]">&gt;</span>
                  {line.slice(1)}
                </>
              ) : (
                line
              )}
              {idx === 2 && line.length > 0 && (
                <span className="phosphor-cursor-blink">_</span>
              )}
            </div>
          ))}
        </div>

        {/* Invisible CRT Click Area to Dive In */}
        <button
          type="button"
          onClick={triggerCrtDive}
          aria-label="Play CRT dive animation into Naveena's projects"
          className="absolute inset-0 z-10 bg-transparent border-0 cursor-pointer"
        />

        {/* Giant Squared Monospace Headline (Sometype Mono 700 Uppercase — clear of CRT screen) */}
        <div className="relative z-30 pointer-events-none px-[clamp(18px,2.2vw,34px)] pt-[calc(52px+1.6vw)]">
          <div className="text-[11px] tracking-[0.12em] uppercase text-[#ff8a3d] mb-2">
            / WORK ARCHIVE · 07 LIVE SITES
          </div>
          <h2
            id="work-heading"
            className="phosphor-upper font-bold text-[#f2ede6] text-[10vw] sm:text-[6.6vw] leading-[0.92] tracking-[-0.055em]"
          >
            <span className="block">
              <ScrambleText text="SEVEN THINGS" staggerMs={45} />
            </span>
            <span className="block">
              <ScrambleText text="I'VE BUILT" staggerMs={45} />
            </span>
          </h2>
        </div>

        {/* Bottom Workshop Chrome: Dive Button, Skip Link, Hairline & Corner Copy */}
        <div className="relative z-30 px-[clamp(18px,2.2vw,34px)] pb-9 pt-12 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={triggerCrtDive}
                className="inline-flex items-center gap-2 rounded-lg border border-[#ff8a3d]/70 bg-[#101010]/85 px-4 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#ff8a3d] hover:bg-[#ff8a3d] hover:text-[#101010] transition-colors cursor-pointer"
              >
                <ScrambleText text="ENTER CRT" hoverScramble />
                <ArrowRightIcon />
              </button>

              <button
                type="button"
                onClick={() =>
                  howWrapRef.current?.scrollIntoView({ behavior: 'smooth' })
                }
                className="relative pb-2 text-[11.5px] uppercase tracking-[0.06em] text-[#f2ede6] hover:text-[#ff8a3d] transition-colors cursor-pointer bg-transparent border-0"
              >
                <ScrambleText text="SKIP TO PROJECTS" hoverScramble />{' '}
                <ArrowDownIcon />
                <span
                  aria-hidden="true"
                  className="absolute left-0 bottom-0 h-px w-[calc(100%+36px)] bg-[#f2ede6]/50"
                />
              </button>
            </div>

            <p className="phosphor-upper max-w-[38ch] text-[11px] sm:text-[12px] leading-[1.5] tracking-[0.04em] text-[#f2ede6]/85 md:text-right">
              <ScrambleText
                text="SEVEN WEBSITES DESIGNED AND BUILT FROM SCRATCH — FROM A BLOOD DONATION SITE TO A GAME."
                staggerMs={12}
              />
            </p>
          </div>

          <div className="h-px w-full bg-[#f2ede6]/20" />
        </div>
      </div>

      {/* ========================================================================
          BEAT 2: BURNT-ORANGE CRT PHOSPHOR STAGE + REAL 3D RETRO COMPUTER + PANELS
         ======================================================================== */}
      <div
        ref={stageWrapRef}
        id="work-crt-stage"
        className="relative w-full bg-[#200a02]"
      >
        {/* Glowing Orange CRT Phosphor Intro Banner */}
        <div
          className="relative w-full min-h-[62vh] flex flex-col items-center justify-center px-[clamp(18px,3vw,42px)] py-20 overflow-hidden"
          style={{
            backgroundImage: `url("${PHOSPHOR_MEDIA.crtStill}")`,
            backgroundPosition: 'center',
            backgroundSize: 'cover',
          }}
        >
          <div aria-hidden="true" className="phosphor-scanlines pointer-events-none absolute inset-0" />
          <div aria-hidden="true" className="phosphor-flicker pointer-events-none absolute inset-0" />

          <button
            type="button"
            onClick={triggerCrtReturn}
            className="relative z-10 mb-8 inline-flex items-center gap-2 rounded-full border border-[#ffe6cf]/30 bg-[#200a02]/65 px-4 py-1.5 text-[11px] uppercase tracking-[0.08em] text-[#ffb36b] hover:border-[#ffb36b] transition-colors cursor-pointer"
          >
            <span>← EXIT TO WORKBENCH</span>
          </button>

          <p
            className="phosphor-upper relative z-10 max-w-[88vw] text-center font-medium text-[clamp(24px,3.75vw,58px)] leading-[1.02] tracking-[-0.045em] text-[#ffe6cf]"
            style={{
              textShadow:
                '0 0 0.18em rgba(255,110,30,0.7), 0 0 0.6em rgba(255,90,20,0.35)',
            }}
          >
            <span className="text-[#ffb36b]">NAVEENA</span>{' '}
            <ArrowRightIcon />{' '}
            <ScrambleText text="BUILDS WEBSITES" staggerMs={22} />{' '}
            <PixelFaceIcon />{' '}
            <ArrowRightIcon />{' '}
            <ScrambleText
              text="FROM SCRATCH WITH CARE FOR HOW THEY FEEL."
              staggerMs={16}
            />
          </p>
        </div>

        {/* Sticky Split 3D Computer Stage + 4 Project Panels */}
        <div ref={howWrapRef} className="relative w-full">
          {!isMobile ? (
            /* ---------------- DESKTOP STICKY 50/50 SPLIT ---------------- */
            <div className="relative flex w-full">
              {/* Left 50%: Sticky CRT Phosphor Wall + Live Three.js 3D Retro Computer */}
              <div
                className="sticky top-0 w-1/2 h-screen overflow-hidden bg-[#200a02] shrink-0"
                style={{
                  backgroundImage: `url("${PHOSPHOR_MEDIA.crtStill}")`,
                  backgroundPosition: 'center',
                  backgroundSize: 'cover',
                }}
              >
                <div
                  aria-hidden="true"
                  className="phosphor-scanlines pointer-events-none absolute inset-0"
                />
                <div
                  aria-hidden="true"
                  className="phosphor-flicker pointer-events-none absolute inset-0"
                />
                {/* Faint orange halo behind the 3D PC */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 52%, rgba(255,138,61,0.22), transparent 62%)',
                  }}
                />
                <div className="relative z-10 w-full h-full">
                  <RetroComputer3D progressRef={pcProgressRef} />
                </div>
              </div>

              {/* Right 50%: 4 Sticky Black Panels Covering All 7 Clickable Live Projects */}
              <div className="w-1/2 relative">
                {WORK_PANELS.map((panel, pIdx) => (
                  <div
                    key={panel.num}
                    id={`work-panel-${panel.num}`}
                    className="sticky top-0 h-screen overflow-hidden w-full bg-[#101010] border-l border-t border-[#f2ede6]/10 px-[clamp(24px,3.2vw,48px)] pt-[84px] pb-8 flex flex-col justify-start"
                  >
                    <div>
                      {/* Top Header + Skewed Slash Indicator (§8) */}
                      <div className="text-[clamp(12px,1.15vw,16px)] tracking-[0.04em] uppercase text-[#f2ede6]/90">
                        / SELECTED WORK
                      </div>

                      <div className="mt-3 flex items-center">
                        <div className="h-px flex-1 bg-[#f2ede6]/20" />
                        <div className="flex items-center gap-[5px] pl-3.5 bg-[#101010]">
                          {[1, 2, 3, 4].map((slot) => (
                            <span
                              key={slot}
                              className={`phosphor-slash inline-block w-[18px] h-[19px] border-2 border-[#f2ede6] ${
                                slot <= panel.slashes
                                  ? 'bg-[#f2ede6]'
                                  : 'bg-transparent'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="mt-3 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            const nextId =
                              pIdx < WORK_PANELS.length - 1
                                ? `work-panel-${WORK_PANELS[pIdx + 1].num}`
                                : 'work-carousel-section';
                            document
                              .getElementById(nextId)
                              ?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="text-[11px] uppercase tracking-[0.06em] text-[#f2ede6]/75 hover:text-[#ff8a3d] transition-colors cursor-pointer bg-transparent border-0"
                        >
                          SCROLL DOWN <ArrowDownIcon />
                        </button>
                      </div>

                      <div className="mt-2.5 ml-[4.2vw] h-px bg-[#f2ede6]/20" />

                      {/* Two-Column Panel Number + Giant Binary-Scrambled Word & Copy */}
                      <div className="mt-4 grid grid-cols-[4.2vw_1fr] items-start">
                        <span className="text-[clamp(20px,2.2vw,32px)] font-medium text-[#ff8a3d]">
                          {panel.num}
                        </span>

                        <div className="min-w-0">
                          <h3 className="phosphor-upper font-bold text-[clamp(44px,6.5vw,94px)] leading-[0.88] tracking-[-0.065em] text-[#f2ede6] whitespace-nowrap">
                            <ScrambleText text={panel.giantWord} staggerMs={55} />
                          </h3>

                          <p className="phosphor-upper mt-4 text-[clamp(13px,1.15vw,16px)] leading-[1.45] tracking-[0.02em] text-[#f2ede6]/75 max-w-[34ch]">
                            {panel.copy}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Direct Clickable Live Project Launch Rows for This Panel */}
                    <div className="mt-7 ml-[4.2vw] flex flex-col gap-3">
                      {panel.projectIndices.map((projIdx) => {
                        const proj = PROJECTS[projIdx];
                        return (
                          <a
                            key={proj.name}
                            href={proj.liveUrl || '#work'}
                            target={proj.liveUrl ? '_blank' : undefined}
                            rel={proj.liveUrl ? 'noopener noreferrer' : undefined}
                            className="group flex items-center justify-between gap-4 rounded-lg border border-[#f2ede6]/20 bg-[#181513] px-4 py-3.5 hover:border-[#ff8a3d] hover:bg-[#22160f] transition-colors"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              {proj.screenshot && (
                                <img
                                  src={proj.screenshot}
                                  alt={`${proj.name} preview`}
                                  className="w-[74px] h-[46px] rounded object-cover object-center border border-[#ff8a3d]/35 shrink-0"
                                />
                              )}
                              <div className="min-w-0">
                                <div className="flex items-center gap-2.5">
                                  <span className="text-[15px] font-bold uppercase tracking-[-0.02em] text-[#f2ede6] group-hover:text-[#ff8a3d] transition-colors truncate">
                                    <ScrambleText text={proj.name} hoverScramble />
                                  </span>
                                  <span className="rounded border border-[#f2ede6]/25 px-2 py-0.5 text-[10px] uppercase tracking-[0.06em] text-[#f2ede6]/75 shrink-0">
                                    {proj.tag}
                                  </span>
                                </div>
                                <p className="mt-1 text-[12px] text-[#f2ede6]/70">
                                  {proj.description}
                                </p>
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#ff8a3d] shrink-0">
                              <span>OPEN LIVE</span>
                              <ArrowRightIcon />
                            </span>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* ---------------- MOBILE FIXED SPLIT (3D PC TOP + HORIZONTAL TRACK BOTTOM) ---------------- */
            <div className="relative w-full bg-[#101010]">
              {/* Top 3D Retro Computer Canvas */}
              <div
                className="relative w-full h-[46vh] min-h-[300px] overflow-hidden bg-[#200a02]"
                style={{
                  backgroundImage: `url("${PHOSPHOR_MEDIA.crtStill}")`,
                  backgroundPosition: 'center',
                  backgroundSize: 'cover',
                }}
              >
                <div
                  aria-hidden="true"
                  className="phosphor-scanlines pointer-events-none absolute inset-0"
                />
                <RetroComputer3D progressRef={pcProgressRef} />
              </div>

              {/* Bottom Black Panel Track with 01-04 Step Selector */}
              <div className="border-t border-[#f2ede6]/20 bg-[#101010] px-4 py-6">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-[11px] uppercase tracking-[0.06em] text-[#f2ede6]/80">
                    / SELECTED WORK
                  </span>
                  <div className="flex items-center gap-1.5">
                    {WORK_PANELS.map((p, idx) => (
                      <button
                        key={p.num}
                        type="button"
                        onClick={() => {
                          setMobilePanelIdx(idx);
                          pcProgressRef.current = idx * 1.05;
                        }}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold border transition-colors ${
                          mobilePanelIdx === idx
                            ? 'bg-[#ff8a3d] text-[#101010] border-[#ff8a3d]'
                            : 'bg-transparent text-[#f2ede6]/75 border-[#f2ede6]/25'
                        }`}
                      >
                        {p.num}
                      </button>
                    ))}
                  </div>
                </div>

                {(() => {
                  const panel = WORK_PANELS[mobilePanelIdx];
                  return (
                    <div>
                      <div className="flex items-baseline gap-3">
                        <span className="text-[20px] font-medium text-[#ff8a3d]">
                          {panel.num}
                        </span>
                        <h3 className="phosphor-upper font-bold text-[clamp(36px,13vw,64px)] leading-[0.9] tracking-[-0.06em] text-[#f2ede6]">
                          {panel.giantWord}
                        </h3>
                      </div>

                      <p className="phosphor-upper mt-3 text-[12.5px] leading-[1.45] text-[#f2ede6]/75">
                        {panel.copy}
                      </p>

                      <div className="mt-4 flex flex-col gap-2.5">
                        {panel.projectIndices.map((projIdx) => {
                          const proj = PROJECTS[projIdx];
                          return (
                            <a
                              key={proj.name}
                              href={proj.liveUrl || '#work'}
                              target={proj.liveUrl ? '_blank' : undefined}
                              rel={proj.liveUrl ? 'noopener noreferrer' : undefined}
                              className="flex items-center justify-between gap-3 rounded-lg border border-[#f2ede6]/20 bg-[#181513] px-3.5 py-3"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                {proj.screenshot && (
                                  <img
                                    src={proj.screenshot}
                                    alt={`${proj.name} preview`}
                                    className="w-[62px] h-[40px] rounded object-cover object-center border border-[#ff8a3d]/35 shrink-0"
                                  />
                                )}
                                <div className="min-w-0">
                                  <div className="text-[13.5px] font-bold uppercase text-[#f2ede6] truncate">
                                    {proj.name}
                                  </div>
                                  <div className="mt-0.5 text-[11.5px] text-[#f2ede6]/70">
                                    {proj.description} · {proj.tag}
                                  </div>
                                </div>
                              </div>
                              <span className="text-[11px] font-bold text-[#ff8a3d] shrink-0">
                                LIVE <ArrowRightIcon />
                              </span>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================
          BEAT 3: DIRECTION-FLIPPING MARQUEE & 3D PERSPECTIVE 7-PROJECT CAROUSEL
         ======================================================================== */}
      <div
        id="work-carousel-section"
        className="relative w-full bg-[#101010] pt-[clamp(72px,9vw,130px)] pb-[clamp(80px,9vw,130px)] overflow-hidden"
      >
        {/* Centered Giant Display Heading */}
        <h3 className="phosphor-upper text-center font-bold text-[10vw] sm:text-[6.8vw] leading-[0.9] tracking-[-0.05em] text-[#f2ede6] px-4">
          <ScrambleText text="ALL SEVEN WEBSITES" staggerMs={40} />
        </h3>

        {/* Direction-Flipping Marquee (§9 — Naveena's 7 Real Project Names) */}
        <div
          ref={marqueeWrapRef}
          className="mt-[clamp(26px,3vw,42px)] mx-[clamp(18px,2.2vw,34px)] h-[46px] border-y border-[#f2ede6]/20 overflow-hidden flex items-center"
        >
          <div className="flex shrink-0 items-center">
            <div ref={marqueeCopyARef} className="flex shrink-0 items-center will-change-transform">
              {PROJECTS.map((proj) => (
                <span
                  key={proj.name}
                  className="phosphor-upper inline-flex items-center text-[clamp(12px,1.18vw,17px)] tracking-[0.16em] text-[#f2ede6] whitespace-nowrap"
                >
                  <span className="px-[2.2vw]">{proj.name}</span>
                  <span className="opacity-55">/</span>
                </span>
              ))}
            </div>
            <div
              ref={marqueeCopyBRef}
              aria-hidden="true"
              className="flex shrink-0 items-center will-change-transform"
            >
              {PROJECTS.map((proj) => (
                <span
                  key={`b-${proj.name}`}
                  className="phosphor-upper inline-flex items-center text-[clamp(12px,1.18vw,17px)] tracking-[0.16em] text-[#f2ede6] whitespace-nowrap"
                >
                  <span className="px-[2.2vw]">{proj.name}</span>
                  <span className="opacity-55">/</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 3D Perspective Draggable Poster Carousel (scale [0.5,1,0.5], rotateY [-45,0,45]) */}
        <div
          onPointerEnter={() => setBubbleText('DRAG')}
          onPointerLeave={() => setBubbleText(null)}
          onPointerDown={handleCarouselPointerDown}
          onPointerMove={handleCarouselPointerMove}
          onPointerUp={handleCarouselPointerUp}
          onPointerCancel={handleCarouselPointerUp}
          className="relative mt-[clamp(30px,3.5vw,48px)] w-full select-none cursor-grab active:cursor-grabbing"
          style={{
            height: `${Math.round(cardWidthPx * (590 / 960)) + 78}px`,
            touchAction: 'pan-y',
          }}
        >
          {PROJECTS.map((proj, idx) => {
            const offsetCards = idx - carouselPos;
            const offsetPx = offsetCards * cardStridePx;
            const norm = clamp(offsetPx / Math.max(360, viewportW), -1, 1);
            const scale = 1 - 0.5 * Math.abs(norm);
            const rotY = norm * 45;
            const isSelected = idx === activeCardIdx;

            return (
              <div
                key={proj.name}
                onClick={() => {
                  if (!isSelected) {
                    selectCarouselCard(idx);
                  }
                }}
                className="absolute top-0 left-1/2 will-change-transform"
                style={{
                  width: `${cardWidthPx}px`,
                  marginLeft: `${-cardWidthPx * 0.5}px`,
                  transform: `translate3d(${offsetPx.toFixed(1)}px, 0, 0) perspective(${viewportW}px) scale(${scale.toFixed(4)}) rotateY(${rotY.toFixed(2)}deg)`,
                  zIndex: Math.round(20 - Math.abs(offsetCards) * 4),
                  opacity: Math.abs(offsetCards) > 2.3 ? 0 : 1,
                  pointerEvents: Math.abs(offsetCards) > 2.1 ? 'none' : 'auto',
                }}
              >
                {/* 960/590 Project Poster Card — custom artwork for LifeLink, DS Demo & Sentrine */}
                <div
                  className="relative w-full aspect-[960/590] rounded-[12px] border border-[#ff8a3d]/45 bg-[#1a1512] overflow-hidden"
                  style={
                    proj.screenshot
                      ? {
                          backgroundImage: `url("${proj.screenshot}")`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center top',
                          boxShadow: '0 30px 60px -30px rgba(0,0,0,0.85)',
                        }
                      : {
                          backgroundImage: `url("${PHOSPHOR_MEDIA.posterSheet}")`,
                          backgroundSize: '213.333% auto',
                          backgroundPosition:
                            POSTER_FALLBACK_CROPS[idx % POSTER_FALLBACK_CROPS.length],
                          boxShadow: '0 30px 60px -30px rgba(0,0,0,0.85)',
                        }
                  }
                >
                  {/* Rich bottom-up dark scrim keeping custom project visuals vivid while text stays crisp */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background: proj.screenshot
                        ? 'linear-gradient(180deg, rgba(16,12,10,0.16) 0%, rgba(16,10,6,0.22) 44%, rgba(16,11,8,0.86) 72%, rgba(16,11,8,0.96) 90%, #100b08 100%)'
                        : 'linear-gradient(180deg, rgba(16,12,10,0.34) 0%, rgba(16,10,6,0.58) 42%, rgba(16,11,8,0.96) 68%, #100b08 82%, #100b08 100%)',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="phosphor-scanlines pointer-events-none absolute inset-0 opacity-60"
                  />

                  <div className="relative z-10 h-full w-full p-5 sm:p-8 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.1em]">
                      <span className="text-[#ff8a3d] font-bold">
                        0{idx + 1} / 0{PROJECTS.length}
                      </span>
                      <span className="rounded border border-[#ff8a3d]/45 bg-[#101010]/70 px-2.5 py-0.5 text-[#f2ede6]">
                        {proj.tag}
                      </span>
                    </div>

                    <div>
                      <h4 className="phosphor-upper font-bold text-[clamp(22px,2.8vw,40px)] leading-[0.98] tracking-[-0.04em] text-[#f2ede6]">
                        {proj.name}
                      </h4>
                      <p className="mt-2.5 text-[12px] sm:text-[14px] leading-[1.45] text-[#f2ede6]/80 max-w-[38ch]">
                        {proj.description}.
                      </p>

                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex items-center gap-2 rounded-md border border-[#ff8a3d] bg-[#ff8a3d] px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#101010] hover:bg-[#f2ede6] hover:border-[#f2ede6] transition-colors"
                        >
                          <span>OPEN LIVE WEBSITE</span>
                          <ArrowRightIcon />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* PHOSPHOR Meta Row Below Card (visible on selected center card) */}
                <div
                  className="mt-[14px] flex items-center justify-between text-[11px] uppercase tracking-[0.06em] text-[#f2ede6]/75 transition-opacity duration-400"
                  style={{ opacity: isSelected ? 1 : 0 }}
                >
                  <span className="truncate pr-2">{proj.name}</span>
                  <span className="shrink-0 text-[#ff8a3d]">{proj.tag}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Clean Previous / Dot / Next Controls for Keyboard & Click Accessibility */}
        <div className="mt-4 flex items-center justify-center gap-3 px-4">
          <button
            type="button"
            onClick={() => selectCarouselCard(activeCardIdx - 1)}
            disabled={activeCardIdx === 0}
            aria-label="Previous project poster"
            className="rounded border border-[#f2ede6]/25 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.08em] text-[#f2ede6] hover:border-[#ff8a3d] hover:text-[#ff8a3d] disabled:opacity-35 transition-colors cursor-pointer"
          >
            ← PREV
          </button>

          <div className="flex items-center gap-1.5">
            {PROJECTS.map((proj, idx) => (
              <button
                key={proj.name}
                type="button"
                onClick={() => selectCarouselCard(idx)}
                aria-label={`Focus ${proj.name}`}
                className={`h-2 rounded-full transition-all cursor-pointer border-0 ${
                  idx === activeCardIdx
                    ? 'w-7 bg-[#ff8a3d]'
                    : 'w-2 bg-[#f2ede6]/30 hover:bg-[#f2ede6]/60'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => selectCarouselCard(activeCardIdx + 1)}
            disabled={activeCardIdx === PROJECTS.length - 1}
            aria-label="Next project poster"
            className="rounded border border-[#f2ede6]/25 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.08em] text-[#f2ede6] hover:border-[#ff8a3d] hover:text-[#ff8a3d] disabled:opacity-35 transition-colors cursor-pointer"
          >
            NEXT →
          </button>
        </div>
      </div>
    </section>
  );
}
