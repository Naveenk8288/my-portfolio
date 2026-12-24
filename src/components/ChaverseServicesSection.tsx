import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';

const CHAVERSE_WALK_VIDEO =
  'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/chaverse-teahouse-walk-v2.mp4';

interface ChaverseServiceSlide {
  id: string;
  num: string;
  eyebrow: string;
  title: string;
  tagline: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  theme: 'washi' | 'crimson' | 'twilight';
  vesselBg: string;
  vesselRim: string;
  vesselLiquid: string;
  vesselGlow: string;
  thumbGrad: string;
}

const SERVICE_SLIDES: ChaverseServiceSlide[] = [
  {
    id: 'web-development',
    num: '01',
    eyebrow: 'NO. 01  —  BUILT FROM SCRATCH',
    title: 'WEB DEVELOPMENT',
    tagline: 'Working websites built from scratch',
    description:
      "Working websites built from scratch. I've built seven so far — from a blood donation site and weather monitor to a feedback tool and a game.",
    ctaLabel: 'SEE MY WORK',
    ctaHref: '#work',
    theme: 'washi',
    vesselBg: 'linear-gradient(135deg, #E8DFCE 0%, #B8A992 48%, #5D4E3D 100%)',
    vesselRim: '#D8C9B0',
    vesselLiquid: 'radial-gradient(ellipse at 45% 42%, #8EB83E 0%, #4E7A20 62%, #284210 100%)',
    vesselGlow: 'rgba(128, 174, 58, 0.25)',
    thumbGrad: 'radial-gradient(circle at 42% 38%, #8EB83E, #3E6418 70%, #1F320C)',
  },
  {
    id: 'web-design',
    num: '02',
    eyebrow: 'NO. 02  —  LAYOUTS, COLORS & TYPE',
    title: 'WEB DESIGN',
    tagline: 'Easy to read and pleasant to use',
    description:
      'Layouts, colors and type that make a site easy to read and pleasant to use — shaped with balanced spacing, clear hierarchy, and calm motion.',
    ctaLabel: 'EXPLORE WORK',
    ctaHref: '#work',
    theme: 'crimson',
    vesselBg: 'linear-gradient(135deg, #3A251B 0%, #1D120D 52%, #0D0705 100%)',
    vesselRim: '#B97A45',
    vesselLiquid: 'radial-gradient(ellipse at 45% 42%, #E2943E 0%, #9E4B18 62%, #471C08 100%)',
    vesselGlow: 'rgba(244, 152, 62, 0.35)',
    thumbGrad: 'radial-gradient(circle at 42% 38%, #E69A42, #9B4817 70%, #3E1807)',
  },
  {
    id: 'aiml-learning',
    num: '03',
    eyebrow: 'NO. 03  —  AIML ENGINEERING COURSE',
    title: 'AI & LEARNING',
    tagline: 'Second-year AIML engineering',
    description:
      "I'm also learning AI and machine learning through my AIML course at Global Academy of Technology, Bengaluru, pairing engineering study with web craft.",
    ctaLabel: 'GET IN TOUCH',
    ctaHref: '#contact',
    theme: 'twilight',
    vesselBg: 'linear-gradient(135deg, #DCE7DC 0%, #9BB8A3 48%, #4F6B59 100%)',
    vesselRim: '#CFE0D2',
    vesselLiquid: 'radial-gradient(ellipse at 45% 42%, #C9D87C 0%, #6D8B4A 64%, #314628 100%)',
    vesselGlow: 'rgba(165, 206, 174, 0.28)',
    thumbGrad: 'radial-gradient(circle at 42% 38%, #A9C9B0, #557862 70%, #24382D)',
  },
];

/**
 * Tactile artisanal ceramic bowl / vessel inspired by the Chaverse counter centerpiece
 * — clean pure CSS + SVG lighting, zero tea text.
 */
function CraftVessel({
  slide,
  size = 'lg',
}: {
  slide: ChaverseServiceSlide;
  size?: 'lg' | 'sm';
}) {
  const isLg = size === 'lg';
  return (
    <div
      className={`relative mx-auto select-none ${
        isLg ? 'w-[228px] h-[186px] sm:w-[276px] sm:h-[220px]' : 'w-[164px] h-[132px]'
      }`}
    >
      {/* Ground ambient glow & counter contact shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 w-[78%] h-[26px] rounded-full blur-md"
        style={{ background: 'rgba(10, 5, 2, 0.72)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-5 rounded-full blur-2xl opacity-70"
        style={{ background: `radial-gradient(circle, ${slide.vesselGlow}, transparent 70%)` }}
      />

      <svg
        viewBox="0 0 280 225"
        className="relative w-full h-full overflow-visible drop-shadow-[0_18px_28px_rgba(12,6,2,0.45)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`body-${slide.id}-${size}`} x1="12%" y1="10%" x2="88%" y2="95%">
            {slide.theme === 'washi' && (
              <>
                <stop offset="0%" stopColor="#F2EBDC" />
                <stop offset="38%" stopColor="#C9BC9E" />
                <stop offset="72%" stopColor="#7C6D56" />
                <stop offset="100%" stopColor="#3B3126" />
              </>
            )}
            {slide.theme === 'crimson' && (
              <>
                <stop offset="0%" stopColor="#5D3B29" />
                <stop offset="40%" stopColor="#2E1B12" />
                <stop offset="78%" stopColor="#170D09" />
                <stop offset="100%" stopColor="#090503" />
              </>
            )}
            {slide.theme === 'twilight' && (
              <>
                <stop offset="0%" stopColor="#DDE9DE" />
                <stop offset="42%" stopColor="#9DB7A4" />
                <stop offset="76%" stopColor="#5D7968" />
                <stop offset="100%" stopColor="#2F4238" />
              </>
            )}
          </linearGradient>

          <radialGradient id={`liq-${slide.id}-${size}`} cx="44%" cy="44%" r="54%">
            {slide.theme === 'washi' && (
              <>
                <stop offset="0%" stopColor="#A6CE48" />
                <stop offset="56%" stopColor="#5E8C26" />
                <stop offset="100%" stopColor="#2D4A12" />
              </>
            )}
            {slide.theme === 'crimson' && (
              <>
                <stop offset="0%" stopColor="#F3B056" />
                <stop offset="54%" stopColor="#B5581C" />
                <stop offset="100%" stopColor="#4A1D08" />
              </>
            )}
            {slide.theme === 'twilight' && (
              <>
                <stop offset="0%" stopColor="#D7E58E" />
                <stop offset="55%" stopColor="#7B9B54" />
                <stop offset="100%" stopColor="#354D2B" />
              </>
            )}
          </radialGradient>
        </defs>

        {/* Ceramic foot ring */}
        <ellipse cx="140" cy="198" rx="56" ry="12" fill="#2A1E16" opacity="0.92" />

        {/* Outer sculpted ceramic vessel body */}
        <path
          d="M 32 62 C 32 138, 66 196, 140 198 C 214 196, 248 138, 248 62 Z"
          fill={`url(#body-${slide.id}-${size})`}
          stroke={slide.vesselRim}
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />

        {/* Delicate glazed brush texture bands */}
        <path
          d="M 46 104 Q 140 124 234 104"
          fill="none"
          stroke="#FFF6E6"
          strokeOpacity="0.16"
          strokeWidth="2.5"
        />
        <path
          d="M 60 138 Q 140 156 220 138"
          fill="none"
          stroke="#120905"
          strokeOpacity="0.22"
          strokeWidth="3"
        />

        {/* Rim thickness */}
        <ellipse
          cx="140"
          cy="62"
          rx="108"
          ry="34"
          fill={slide.vesselRim}
          stroke="#FFF6E8"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />

        {/* Inner glazed bowl recess */}
        <ellipse cx="140" cy="64" rx="99" ry="29" fill="#211811" />

        {/* Luminous surface shimmer inside vessel */}
        <ellipse cx="140" cy="68" rx="92" ry="24" fill={`url(#liq-${slide.id}-${size})`} />

        {/* Soft foam / crest light highlight */}
        <ellipse
          cx="124"
          cy="64"
          rx="42"
          ry="9"
          fill="#FFFDF6"
          opacity="0.24"
        />

        {/* Delicate rising wisp lines */}
        <path
          d="M 118 46 Q 112 28 122 14"
          fill="none"
          stroke="#FFF7E8"
          strokeOpacity="0.35"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="chaverse-steam"
        />
        <path
          d="M 156 42 Q 164 24 152 8"
          fill="none"
          stroke="#FFF7E8"
          strokeOpacity="0.28"
          strokeWidth="1.2"
          strokeLinecap="round"
          className="chaverse-steam"
          style={{ animationDelay: '1.1s' }}
        />
      </svg>
    </div>
  );
}

interface ChaverseServicesSectionProps {
  onNavigateHref: (href: string) => void;
}

export default function ChaverseServicesSection({
  onNavigateHref,
}: ChaverseServicesSectionProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [wipeNonce, setWipeNonce] = useState(0);
  const [showWalkVideo, setShowWalkVideo] = useState(true);
  const walkVideoRef = useRef<HTMLVideoElement | null>(null);
  const dragStartXRef = useRef<number | null>(null);

  const selectSlide = useCallback(
    (nextIdx: number) => {
      const safe =
        ((nextIdx % SERVICE_SLIDES.length) + SERVICE_SLIDES.length) %
        SERVICE_SLIDES.length;
      if (safe === activeIdx) return;
      setActiveIdx(safe);
      setWipeNonce((n) => n + 1);
    },
    [activeIdx],
  );

  // Constrain the Chaverse Teahouse Walk ambient video strictly to 0.00s - 1.72s
  // (the pure lantern-lit teahouse alley & warm counter walk, before any tea text appears!)
  useEffect(() => {
    const video = walkVideoRef.current;
    if (!video) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !showWalkVideo) {
      video.pause();
      return;
    }

    let rafId = 0;
    const clampLoop = () => {
      if (video.currentTime >= 1.68) {
        video.currentTime = 0.02;
      }
      rafId = window.requestAnimationFrame(clampLoop);
    };

    video.currentTime = 0;
    video.play().catch(() => {});
    rafId = window.requestAnimationFrame(clampLoop);

    return () => {
      window.cancelAnimationFrame(rafId);
      video.pause();
    };
  }, [showWalkVideo]);

  const handleStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    dragStartXRef.current = e.clientX;
  };

  const handleStagePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    if (Math.abs(dx) > 48) {
      selectSlide(activeIdx + (dx < 0 ? 1 : -1));
    }
  };

  const slide = SERVICE_SLIDES[activeIdx];
  const isLightTheme = slide.theme === 'washi';

  const stageBgStyle =
    slide.theme === 'washi'
      ? {
          background:
            'radial-gradient(75% 70% at 50% 42%, #FAF4E8 0%, #EFE5D3 58%, #E4D6BE 100%)',
        }
      : slide.theme === 'crimson'
        ? {
            background:
              'radial-gradient(68% 64% at 50% 46%, #8F2510 0%, #511209 55%, #230804 100%)',
          }
        : {
            background:
              'linear-gradient(180deg, #0D1633 0%, #1C2D56 44%, #4B5B82 72%, #B9876B 94%, #352014 100%)',
          };

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="chaverse-section relative w-full overflow-hidden bg-[#F4ECE0] text-[#1D1712]"
    >
      {/* ========================================================================
          STAGE 1: CHAVERSE TEAHOUSE WALK & INTERACTIVE COUNTER SHOWCASE (00:00 -> 00:05)
         ======================================================================== */}
      <div
        onPointerDown={handleStagePointerDown}
        onPointerUp={handleStagePointerUp}
        onPointerLeave={() => {
          dragStartXRef.current = null;
        }}
        style={stageBgStyle}
        className={`relative w-full min-h-[88vh] sm:min-h-[92vh] flex flex-col justify-between overflow-hidden select-none transition-colors duration-700 cursor-grab active:cursor-grabbing ${
          isLightTheme ? 'text-[#1E1711]' : 'text-[#FAF3E8]'
        }`}
      >
        {/* Subtle Real Teahouse Lantern Walk Video Layer (strictly 0.00s-1.68s lantern alley walk, zero tea text) */}
        <video
          ref={walkVideoRef}
          src={CHAVERSE_WALK_VIDEO}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700"
          style={{
            opacity: showWalkVideo
              ? slide.theme === 'crimson'
                ? 0.34
                : slide.theme === 'twilight'
                  ? 0.22
                  : 0.1
              : 0,
            mixBlendMode: isLightTheme ? 'multiply' : 'screen',
          }}
        />

        {/* Atmospheric Theme Scenery Layers */}
        {slide.theme === 'crimson' && (
          <>
            {/* Glowing harvest moon rising behind the counter centerpiece (echoes frame 00:02) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 w-[310px] h-[310px] sm:w-[400px] sm:h-[400px] rounded-full"
              style={{
                background:
                  'radial-gradient(circle, #FFF3CC 0%, #F7B752 48%, rgba(226,112,32,0.18) 78%, transparent 100%)',
                boxShadow: '0 0 90px rgba(248, 174, 72, 0.45)',
              }}
            />
            {/* Hanging warm paper lanterns top-left & top-right (echoes frames 00:01 & 00:02) */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute left-12 top-14 w-16 h-24 rounded-full blur-[1px]"
              style={{
                background:
                  'radial-gradient(circle at 50% 48%, #FFF7DC 0%, #F5B35C 58%, rgba(168,66,22,0.12) 100%)',
                boxShadow: '0 0 46px rgba(255, 196, 102, 0.55)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute right-12 top-14 w-16 h-24 rounded-full blur-[1px]"
              style={{
                background:
                  'radial-gradient(circle at 50% 48%, #FFF7DC 0%, #F5B35C 58%, rgba(168,66,22,0.12) 100%)',
                boxShadow: '0 0 46px rgba(255, 196, 102, 0.55)',
              }}
            />
          </>
        )}

        {slide.theme === 'washi' && (
          /* Delicate ink blossom branch accent on left edge (echoes frame 00:03) */
          <svg
            viewBox="0 0 220 260"
            className="pointer-events-none hidden sm:block absolute left-4 bottom-24 w-44 h-52 opacity-45"
            aria-hidden="true"
          >
            <path
              d="M -10 230 Q 48 188 94 148 T 168 96 M 78 162 Q 112 152 146 164 M 112 134 Q 124 98 152 78"
              fill="none"
              stroke="#5A4634"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {[
              [94, 148],
              [142, 114],
              [168, 96],
              [146, 164],
              [152, 78],
              [122, 106],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="5.5" fill="#D98A7A" opacity="0.72" />
            ))}
          </svg>
        )}

        {slide.theme === 'twilight' && (
          /* Distant twilight mountain silhouette on horizon (echoes frame 00:05) */
          <svg
            viewBox="0 0 1440 280"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-[78px] w-full h-[200px] opacity-65"
            aria-hidden="true"
          >
            <path
              d="M 0 280 L 0 228 Q 220 198 440 218 T 890 192 L 1160 112 L 1280 146 L 1440 184 L 1440 280 Z"
              fill="#152142"
            />
            <path
              d="M 1118 124 L 1160 112 L 1202 126 L 1184 134 L 1160 124 L 1136 134 Z"
              fill="#ECEAF4"
              opacity="0.7"
            />
          </svg>
        )}

        {/* Gently Drifting Blossom / Ember Petals */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { left: '16%', top: '26%', delay: '0s', dur: '9s' },
            { left: '28%', top: '54%', delay: '1.8s', dur: '11s' },
            { left: '72%', top: '30%', delay: '0.9s', dur: '10s' },
            { left: '84%', top: '52%', delay: '2.6s', dur: '12s' },
            { left: '58%', top: '22%', delay: '3.4s', dur: '9.5s' },
          ].map((p, idx) => (
            <span
              key={idx}
              className="chaverse-petal absolute block w-3 h-2 rounded-full"
              style={{
                left: p.left,
                top: p.top,
                background:
                  slide.theme === 'washi'
                    ? 'rgba(214, 134, 118, 0.55)'
                    : 'rgba(255, 226, 212, 0.72)',
                animationDelay: p.delay,
                animationDuration: p.dur,
              }}
            />
          ))}
        </div>

        {/* Twin Fine Gold Architectural Vertical Framing Lines (exact Chaverse frames 00:03-00:05) */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute inset-y-4 left-5 w-[6px] border-x z-20"
          style={{
            borderColor: isLightTheme
              ? 'rgba(164, 132, 82, 0.45)'
              : 'rgba(222, 188, 126, 0.35)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute inset-y-4 right-5 w-[6px] border-x z-20"
          style={{
            borderColor: isLightTheme
              ? 'rgba(164, 132, 82, 0.45)'
              : 'rgba(222, 188, 126, 0.35)',
          }}
        />

        {/* Sumi-e Ink Brush Vertical Wipe Transition on Slide Change (echoes frame 00:04!) */}
        {wipeNonce > 0 && (
          <div
            key={`wipe-${wipeNonce}`}
            aria-hidden="true"
            className="chaverse-ink-wipe pointer-events-none absolute inset-0 z-30"
          />
        )}

        {/* ==================== TOP MINIMAL CHAVERSE BAR ==================== */}
        <div className="relative z-20 max-w-[1260px] w-full mx-auto px-8 sm:px-14 pt-12 sm:pt-16 flex flex-wrap items-center justify-between gap-4">
          <span
            className={`chaverse-serif text-sm sm:text-base tracking-[0.28em] uppercase ${
              isLightTheme ? 'text-[#2B2016]' : 'text-[#FAF2E6]'
            }`}
          >
            SERVICES
          </span>

          <div className="flex items-center gap-5 sm:gap-7 text-[11px] tracking-[0.18em] uppercase">
            {SERVICE_SLIDES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectSlide(idx)}
                className={`bg-transparent border-0 pb-1 cursor-pointer transition-all ${
                  activeIdx === idx
                    ? isLightTheme
                      ? 'text-[#1D150E] border-b border-[#B58640] font-semibold'
                      : 'text-[#FFF7EA] border-b border-[#E5B86E] font-semibold'
                    : isLightTheme
                      ? 'text-[#4B3D30]/65 hover:text-[#1D150E]'
                      : 'text-[#FAF2E6]/60 hover:text-[#FFF7EA]'
                }`}
              >
                {item.num} · {item.id === 'web-development' ? 'DEV' : item.id === 'web-design' ? 'DESIGN' : 'AIML'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowWalkVideo((v) => !v)}
            aria-pressed={showWalkVideo}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[10.5px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
              isLightTheme
                ? 'border-[#8C6D3F]/45 text-[#3B2B1C] hover:bg-[#3B2B1C]/10'
                : 'border-[#E6C589]/40 text-[#FAF2E6]/85 hover:bg-white/10'
            }`}
          >
            {showWalkVideo ? <Pause size={11} aria-hidden="true" /> : <Play size={11} aria-hidden="true" />}
            <span>{showWalkVideo ? 'WALK MOTION ON' : 'PLAY WALK'}</span>
          </button>
        </div>

        {/* ==================== CENTERPIECE TITLE, VESSEL & EDITORIAL COPY ==================== */}
        <div
          key={`slide-${slide.id}`}
          className="chaverse-fade-in relative z-20 max-w-[1220px] w-full mx-auto px-8 sm:px-14 pt-8 pb-6 flex-1 flex flex-col justify-center"
        >
          {/* Centered Serif Eyebrow & Monumental Display Word */}
          <div className="text-center">
            <div
              className={`text-[11px] sm:text-xs tracking-[0.26em] uppercase ${
                isLightTheme ? 'text-[#7A5E35]' : 'text-[#F8DDA8]'
              }`}
              style={
                !isLightTheme
                  ? { textShadow: '0 2px 12px rgba(28, 8, 2, 0.72)' }
                  : undefined
              }
            >
              {slide.eyebrow}
            </div>
            <h3
              className={`chaverse-serif mt-3 text-[34px] sm:text-[54px] lg:text-[66px] font-medium tracking-[0.12em] uppercase leading-none ${
                isLightTheme ? 'text-[#211810]' : 'text-[#FFF7EB]'
              }`}
              style={
                !isLightTheme
                  ? { textShadow: '0 3px 18px rgba(30, 8, 2, 0.58)' }
                  : undefined
              }
            >
              {slide.title}
            </h3>
          </div>

          {/* 3-Column Stage Composition: Left Spec Stamp · Center Vessel · Right Description + CTA (matches 00:03-00:05) */}
          <div className="mt-6 sm:mt-10 grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-8 items-center">
            {/* Left quiet craft badge (echoes left botanical specimen in 00:03 & 00:05) */}
            <div className="hidden lg:flex flex-col items-start gap-2.5 max-w-[230px]">
              <span
                className={`text-[10.5px] tracking-[0.22em] uppercase ${
                  isLightTheme ? 'text-[#7A5E35]' : 'text-[#E5BD7C]'
                }`}
              >
                DISCIPLINE {slide.num}
              </span>
              <p
                className={`text-sm leading-relaxed ${
                  isLightTheme ? 'text-[#4B3C2F]' : 'text-[#F5EAE0]/80'
                }`}
              >
                {slide.tagline}
              </p>
              <span
                className={`mt-1 block w-12 h-px ${
                  isLightTheme ? 'bg-[#9E7840]/50' : 'bg-[#E5BD7C]/45'
                }`}
              />
            </div>

            {/* Centerpiece Tactile Ceramic Vessel resting right above the walnut counter */}
            <div className="flex justify-center">
              <CraftVessel slide={slide} size="lg" />
            </div>

            {/* Right editorial paragraph & pill CTA (echoes frame 00:04!) */}
            <div className="max-w-[340px] mx-auto lg:mx-0 lg:ml-auto text-center lg:text-left">
              <p
                className={`text-sm sm:text-[15.5px] leading-[1.7] ${
                  isLightTheme ? 'text-[#3B2E23]' : 'text-[#F7EFE4]/88'
                }`}
              >
                {slide.description}
              </p>
              <a
                href={slide.ctaHref}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHref(slide.ctaHref);
                }}
                className={`mt-5 inline-flex items-center gap-2.5 px-5 py-2.5 rounded-sm border text-[11px] font-medium tracking-[0.18em] uppercase transition-colors ${
                  isLightTheme
                    ? 'border-[#3A2B1D]/55 text-[#221911] hover:bg-[#221911] hover:text-[#F6EFE4]'
                    : 'border-[#F2DEC0]/55 text-[#FFF7EC] hover:bg-[#FFF7EC] hover:text-[#1F140D]'
                }`}
              >
                <span>{slide.ctaLabel}</span>
                <span aria-hidden="true">▸</span>
              </a>
            </div>
          </div>
        </div>

        {/* ==================== DARK WALNUT COUNTER BAR (Exact Chaverse 00:03-00:05 Bottom Bar) ==================== */}
        <div
          className="relative z-20 w-full border-t border-[#C4965A]/35 px-6 sm:px-14 py-5"
          style={{
            background:
              'linear-gradient(180deg, #4B2E1B 0%, #311C10 38%, #1D0F07 100%)',
            boxShadow: 'inset 0 2px 8px rgba(255, 212, 152, 0.14)',
          }}
        >
          <div className="max-w-[1220px] mx-auto flex items-center justify-between gap-4 text-[#F3E6D4]">
            {/* Left Index Counter (01 — 03) */}
            <div className="flex items-center gap-2.5 text-xs tracking-[0.16em] text-[#F3E6D4]/85">
              <span className="font-semibold text-[#F7DCAC]">{slide.num}</span>
              <span className="inline-block w-8 h-px bg-[#D9B174]/55" />
              <span className="opacity-70">0{SERVICE_SLIDES.length}</span>
            </div>

            {/* Center Circular Medallion Carousel Controls */}
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => selectSlide(activeIdx - 1)}
                aria-label="Previous service"
                className="w-8 h-8 rounded-full border border-[#E5C48D]/45 hover:border-[#F7DCAC] hover:bg-white/10 flex items-center justify-center text-[#F3E6D4] transition-colors cursor-pointer"
              >
                <ChevronLeft size={15} aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2.5 sm:gap-3">
                {SERVICE_SLIDES.map((item, idx) => {
                  const isSel = idx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectSlide(idx)}
                      aria-label={`Select ${item.title}`}
                      aria-pressed={isSel}
                      style={{ background: item.thumbGrad }}
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 transition-all cursor-pointer shadow-[0_4px_12px_rgba(0,0,0,0.55)] ${
                        isSel
                          ? 'border-[#F8D99B] scale-110 ring-2 ring-[#F8D99B]/35'
                          : 'border-white/25 opacity-75 hover:opacity-100 hover:scale-105'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => selectSlide(activeIdx + 1)}
                aria-label="Next service"
                className="w-8 h-8 rounded-full border border-[#E5C48D]/45 hover:border-[#F7DCAC] hover:bg-white/10 flex items-center justify-center text-[#F3E6D4] transition-colors cursor-pointer"
              >
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>

            {/* Right Drag Hint */}
            <div className="hidden sm:flex items-center gap-2.5 text-[10.5px] tracking-[0.2em] uppercase text-[#F3E6D4]/72">
              <span className="inline-block w-6 h-px bg-[#D9B174]/50" />
              <span>DRAG TO EXPLORE</span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================
          STAGE 2: SERENE WARM CREAM EDITORIAL SERVICES MENU (Exact Feel of Frame 00:06)
         ======================================================================== */}
      <div className="relative bg-[#F5EDE1] text-[#1E1711] py-20 sm:py-28 px-6 sm:px-14">
        <div className="max-w-[1160px] mx-auto">
          {/* Asymmetric Editorial Header Row matching "SIX TEAS. SIX RITUALS." */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.9fr] gap-8 items-end pb-14 sm:pb-16 border-b border-[#2B1F16]/12">
            <div>
              <div className="text-[11px] tracking-[0.24em] uppercase text-[#9A743B]">
                WHAT I MAKE · TWO DISCIPLINES
              </div>
              <h2
                id="services-heading"
                className="chaverse-serif mt-4 text-[38px] sm:text-[54px] lg:text-[62px] font-medium uppercase leading-[0.98] tracking-[0.04em]"
              >
                <span className="block text-[#1E1711]">WHAT I CAN</span>
                <span className="block text-[#B68842]">MAKE FOR YOU.</span>
              </h2>
            </div>

            <p className="text-sm sm:text-base leading-[1.75] text-[#4C3E32] max-w-[44ch] lg:ml-auto">
              Two distinct strengths built from scratch through seven live websites
              — clean working code paired with clear layouts, colors, and typography.
            </p>
          </div>

          {/* Two Differently-Shaped Tactile Service Showcases (Web Development & Web Design) */}
          <div className="mt-14 sm:mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
            {/* Block 1: Web Development */}
            <div
              onClick={() => selectSlide(0)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectSlide(0);
                }
              }}
              className="service-block-dev group bg-[#EDE3D3]/75 hover:bg-[#EAE0CE] border border-[#B9965E]/35 p-8 sm:p-10 text-center transition-all cursor-pointer shadow-[0_14px_38px_rgba(44,28,12,0.06)] hover:shadow-[0_20px_48px_rgba(44,28,12,0.12)]"
            >
              <div className="transition-transform duration-500 group-hover:-translate-y-1.5">
                <CraftVessel slide={SERVICE_SLIDES[0]} size="sm" />
              </div>
              <h3 className="chaverse-serif mt-7 text-2xl sm:text-[28px] font-semibold tracking-[0.08em] uppercase text-[#1E1711]">
                Web development
              </h3>
              <p className="mt-3 text-sm sm:text-[15.5px] leading-[1.7] text-[#524336] max-w-[38ch] mx-auto">
                Working websites built from scratch. I&apos;ve built seven, from a
                blood donation site to a feedback tool.
              </p>
            </div>

            {/* Block 2: Web Design */}
            <div
              onClick={() => selectSlide(1)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectSlide(1);
                }
              }}
              className="service-block-design group bg-[#EDE3D3]/75 hover:bg-[#EAE0CE] border border-[#B9965E]/35 p-8 sm:p-10 text-center transition-all cursor-pointer shadow-[0_14px_38px_rgba(44,28,12,0.06)] hover:shadow-[0_20px_48px_rgba(44,28,12,0.12)]"
            >
              <div className="transition-transform duration-500 group-hover:-translate-y-1.5">
                <CraftVessel slide={SERVICE_SLIDES[1]} size="sm" />
              </div>
              <h3 className="chaverse-serif mt-7 text-2xl sm:text-[28px] font-semibold tracking-[0.08em] uppercase text-[#1E1711]">
                Web design
              </h3>
              <p className="mt-3 text-sm sm:text-[15.5px] leading-[1.7] text-[#524336] max-w-[38ch] mx-auto">
                Layouts, colors and type that make a site easy to read and pleasant
                to use.
              </p>
            </div>
          </div>

          {/* Exact Required Note Below Services */}
          <p className="mt-12 text-center text-sm sm:text-base text-[#5E4D3E]">
            I&apos;m also learning AI and machine learning through my AIML course.
          </p>
        </div>
      </div>
    </section>
  );
}
