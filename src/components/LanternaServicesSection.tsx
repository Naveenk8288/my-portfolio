import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';

/* ============================================================================
   1. Exact Higgsfield / CloudFront Studio Lantern Plates (Lanterna §3)
   ============================================================================ */
function lanternPlate(resultUrl: string) {
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(
    resultUrl,
  )}&w=2048&q=85`;
}

const PLATES = {
  h0: lanternPlate(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261215_193003_1ab1f2ec-5dc8-4414-bb21-f06010ee0857.png',
  ),
  h1: lanternPlate(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261215_193113_b63ee473-084f-494b-a168-23fa2b417fa1.png',
  ),
  p0: lanternPlate(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261215_193004_de82cb8e-770d-4abd-9564-fefa41674c33.png',
  ),
  p1: lanternPlate(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261215_193115_a4585316-9dd5-4c77-bdcc-3fffd4de9ef6.png',
  ),
  p2: lanternPlate(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261215_193117_7f598ca1-d303-4b61-a131-9ecd92eb8df2.png',
  ),
  p3: lanternPlate(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261215_193119_fffaf182-f1d3-4a84-baad-01980cd5790f.png',
  ),
} as const;

const TONES = [
  { id: 0, label: 'Warm', color: '#F2B260', plate: PLATES.p1, shiftY: 0 },
  { id: 1, label: 'Candle', color: '#FFCF7A', plate: PLATES.p2, shiftY: 1.4 },
  { id: 2, label: 'Moon white', color: '#DDE6FF', plate: PLATES.p3, shiftY: 1.4 },
] as const;

/* Exact Lanterna floor horizon gradients (§5) */
const HOME_FLOOR_BG =
  'linear-gradient(180deg, #050911 0px, #050810 471px, rgb(9,12,17) 480px, rgb(14,16,21) 497px, rgb(19,21,25) 514px, rgb(24,26,30) 527px, rgb(21,23,28) 539px, rgb(17,19,25) 556px, rgb(14,17,23) 573px, rgb(12,15,22) 590px, rgb(10,14,21) 607px, rgb(8,12,20) 632px, rgb(7,11,19) 657px, rgb(6,10,18) 719px, #050911 804px)';

const DETAIL_FLOOR_BASE =
  'linear-gradient(180deg, #050911 0px, #050911 680px, rgb(6,9,18) 697px, rgb(8,11,20) 708px, rgb(11,15,23) 730px, rgb(14,18,26) 753px, rgb(14,17,25) 787px, rgb(12,16,24) 820px, rgb(10,14,22) 843px, rgb(8,12,20) 865px, rgb(7,11,19) 899px, #050911 1000px)';

const DETAIL_FLOOR_RIGHT =
  'linear-gradient(180deg, #050911 0px, #040811 680px, rgb(4,8,17) 697px, rgb(7,10,19) 753px, rgb(7,11,19) 787px, rgb(5,9,17) 843px, rgb(3,6,15) 899px, #050911 1000px)';

/* Per-lantern horizontal masks matching Lanterna §7 */
const LANTERN_MASKS = [
  'linear-gradient(90deg, #000 33.1%, transparent 38%)',
  'linear-gradient(90deg, transparent 33.1%, #000 38%, #000 61.5%, transparent 66.3%)',
  'linear-gradient(90deg, transparent 61.5%, #000 66.3%)',
] as const;

/* ============================================================================
   2. Naveena Kanakannanavar's Real Services Content (ZERO fictional store text!)
   ============================================================================ */
interface ServiceLanternItem {
  id: number;
  category: string;
  name: string;
  shortNote: string;
  subtitle: string;
  description: string;
  highlightRow1: string;
  highlightRow2: string;
  hitZone: { left: number; top: number; width: number; height: number };
  tooltipPos: { left: number; top: number };
  labelX: number;
}

const SERVICE_ITEMS: ServiceLanternItem[] = [
  {
    id: 0,
    category: 'SERVICE 01',
    name: 'Web development',
    shortNote: 'Seven websites from scratch',
    subtitle: 'Built from scratch',
    description:
      "Working websites built from scratch. I've built seven, from a blood donation site and a weather monitoring system to a feedback tool and a game.",
    highlightRow1: 'BUILT SEVEN LIVE WEBSITES',
    highlightRow2: 'RESPONSIVE DESKTOP TO MOBILE',
    hitZone: { left: 160, top: 205, width: 290, height: 345 },
    tooltipPos: { left: 304, top: 403 },
    labelX: 304,
  },
  {
    id: 1,
    category: 'SERVICE 02',
    name: 'Web design',
    shortNote: 'Layouts, colors and type',
    subtitle: 'Clear & pleasant UI',
    description:
      'Layouts, colors and type that make a site easy to read and pleasant to use — shaped with clear hierarchy, spacing, and thoughtful visual polish.',
    highlightRow1: 'THOUGHTFUL LAYOUTS & TYPOGRAPHY',
    highlightRow2: 'CLEAN VISUAL SYSTEMS',
    hitZone: { left: 606, top: 128, width: 232, height: 422 },
    tooltipPos: { left: 721, top: 396 },
    labelX: 721,
  },
  {
    id: 2,
    category: 'COURSEWORK',
    name: 'AI & Machine Learning',
    shortNote: '2nd Year B.E. AIML',
    subtitle: 'Learning alongside web',
    description:
      "I'm also learning AI and machine learning through my AIML course — pursuing B.E. in Artificial Intelligence and Machine Learning at Global Academy of Technology, Bengaluru.",
    highlightRow1: 'GLOBAL ACADEMY OF TECHNOLOGY',
    highlightRow2: 'CBC 2.0 COLLEGE HACKATHON',
    hitZone: { left: 1000, top: 232, width: 240, height: 318 },
    tooltipPos: { left: 1120, top: 405 },
    labelX: 1120,
  },
];

function clamp(v: number, lo: number, hi: number) {
  return v < lo ? lo : v > hi ? hi : v;
}

interface LanternaServicesSectionProps {
  onNavigateHref: (href: string) => void;
}

export default function LanternaServicesSection({
  onNavigateHref,
}: LanternaServicesSectionProps) {
  // View switch: 'studio' (3 lanterns on floor) <-> 'detail' (storm lantern + brightness slider & tone swatches)
  const [view, setView] = useState<'studio' | 'detail'>('studio');
  const [selectedServiceIdx, setSelectedServiceIdx] = useState(0);
  const [viewNonce, setViewNonce] = useState(0);

  // Per-lantern lit state (persisted across view switches per Lanterna §9)
  // Start with center lantern gently lit so the studio glows invitingly while all 3 toggle freely!
  const [litState, setLitState] = useState<[boolean, boolean, boolean]>([
    false,
    true,
    false,
  ]);
  const [hoveredLantern, setHoveredLantern] = useState<number | null>(null);

  // Product / Detail view light-tone & vertical brightness slider state
  const [activeTone, setActiveTone] = useState<number>(0);
  const [sliderTarget, setSliderTarget] = useState<number>(0.72);
  const [isDragging, setIsDragging] = useState(false);

  // Responsive tier & design-frame scaling (§5 & §10)
  const [isPortrait, setIsPortrait] = useState(false);
  const [frameScale, setFrameScale] = useState(1);
  const [sideGapDesignPx, setSideGapDesignPx] = useState(0);
  const [isExact16x10, setIsExact16x10] = useState(false);
  const [viewportW, setViewportW] = useState(1440);

  // Refs for WAAPI lantern cross-fade layers (desktop + mobile)
  const desktopLitRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const mobileLitRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const animRefs = useRef<Array<Animation | null>>([null, null, null]);

  // Refs for Detail view trailing brightness + 250ms tone cross-fade
  const sliderTrackRef = useRef<HTMLDivElement | null>(null);
  const fullLayerRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const bodyLayerRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);

  const lightEngineRef = useRef({
    target: 0.72,
    shown: 0.72,
    weights: [1, 0, 0] as [number, number, number],
    fromWeights: [1, 0, 0] as [number, number, number],
    toTone: 0,
    toneStartTime: 0,
    toneTransitioning: false,
    rafId: 0,
    lastTime: 0,
  });

  // Preload all 6 Higgsfield studio lantern plates at mount
  useEffect(() => {
    Object.values(PLATES).forEach((src) => {
      const img = new Image();
      img.src = src;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    });
  }, []);

  // Recompute landscape 1440x900 frame vs portrait stacked flow (§5)
  useEffect(() => {
    const updateMetrics = () => {
      const W = window.innerWidth;
      const H = window.innerHeight;
      setViewportW(W);
      const portrait = W < 820 || W / Math.max(1, H) < 1.05;
      setIsPortrait(portrait);
      const s = Math.min(W / 1440, Math.max(540, H - 84) / 900);
      setFrameScale(s);
      setSideGapDesignPx(((W - 1440 * s) / 2) / Math.max(0.001, s));
      setIsExact16x10(Math.abs(W / Math.max(1, H) - 1.6) < 0.02);
    };
    updateMetrics();
    window.addEventListener('resize', updateMetrics, { passive: true });
    return () => window.removeEventListener('resize', updateMetrics);
  }, []);

  // Sync initial / view-restored lit opacities cleanly
  useEffect(() => {
    if (view !== 'studio') return;
    litState.forEach((isLit, i) => {
      const v = isLit ? '1' : '0';
      const dEl = desktopLitRefs.current[i];
      const mEl = mobileLitRefs.current[i];
      if (dEl) dEl.style.opacity = v;
      if (mEl) mEl.style.opacity = v;
    });
  }, [view, isPortrait, litState]);

  // Exact 470ms WAAPI cross-fade on lantern click (§7)
  const toggleLantern = useCallback((idx: number) => {
    setLitState((prev) => {
      const next = [...prev] as [boolean, boolean, boolean];
      const turningOn = !prev[idx];
      next[idx] = turningOn;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const targets = [desktopLitRefs.current[idx], mobileLitRefs.current[idx]].filter(
        (el): el is HTMLDivElement => Boolean(el),
      );

      if (animRefs.current[idx]) {
        animRefs.current[idx]?.cancel();
        animRefs.current[idx] = null;
      }

      targets.forEach((el) => {
        const currentOp = parseFloat(getComputedStyle(el).opacity || '0');
        const endOp = turningOn ? 1 : 0;
        if (reduced || typeof el.animate !== 'function') {
          el.style.opacity = String(endOp);
          return;
        }
        el.style.opacity = String(endOp);
        const anim = el.animate(
          [{ opacity: currentOp }, { opacity: endOp }],
          {
            duration: 470,
            easing: turningOn
              ? 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
              : 'cubic-bezier(0.4, 0, 0.3, 1)',
          },
        );
        animRefs.current[idx] = anim;
      });

      return next;
    });
  }, []);

  // Apply Detail view dual-layer light mapping (full: shown^2 * w_t; body: shown/(1+shown) * w_t)
  const applyDetailLightDOM = useCallback(() => {
    const st = lightEngineRef.current;
    const s = clamp(st.shown, 0, 1);
    const fullFactor = s * s;
    const bodyFactor = s / (1 + s);

    for (let t = 0; t < 3; t++) {
      const w = st.weights[t];
      const fullEl = fullLayerRefs.current[t];
      const bodyEl = bodyLayerRefs.current[t];
      if (fullEl) fullEl.style.opacity = (fullFactor * w).toFixed(4);
      if (bodyEl) bodyEl.style.opacity = (bodyFactor * w).toFixed(4);
    }
  }, []);

  // rAF loop that runs ONLY while brightness is trailing or tone weights are cross-fading (§8)
  const kickLightLoop = useCallback(() => {
    const st = lightEngineRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      st.shown = st.target;
      st.weights = [
        st.toTone === 0 ? 1 : 0,
        st.toTone === 1 ? 1 : 0,
        st.toTone === 2 ? 1 : 0,
      ];
      st.toneTransitioning = false;
      applyDetailLightDOM();
      return;
    }

    if (st.rafId) return;
    st.lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(50, Math.max(1, now - st.lastTime));
      st.lastTime = now;
      let needsMore = false;

      // Brightness trailing: shown += (target - shown) * (1 - 0.75^(dt / 16.67))
      const diff = st.target - st.shown;
      if (Math.abs(diff) > 0.002) {
        st.shown += diff * (1 - Math.pow(0.75, dt / 16.67));
        needsMore = true;
      } else {
        st.shown = st.target;
      }

      // 250ms ease-out quad tone cross-fade: e = k * (2 - k)
      if (st.toneTransitioning) {
        const k = clamp((now - st.toneStartTime) / 250, 0, 1);
        const e = k * (2 - k);
        for (let t = 0; t < 3; t++) {
          const dest = t === st.toTone ? 1 : 0;
          st.weights[t] = st.fromWeights[t] + (dest - st.fromWeights[t]) * e;
        }
        if (k >= 1) {
          st.toneTransitioning = false;
        } else {
          needsMore = true;
        }
      }

      applyDetailLightDOM();

      if (needsMore) {
        st.rafId = window.requestAnimationFrame(step);
      } else {
        st.rafId = 0;
      }
    };

    st.rafId = window.requestAnimationFrame(step);
  }, [applyDetailLightDOM]);

  // Sync light layers whenever switching into Detail view
  useEffect(() => {
    if (view === 'detail') {
      applyDetailLightDOM();
    }
    return () => {
      if (lightEngineRef.current.rafId) {
        window.cancelAnimationFrame(lightEngineRef.current.rafId);
        lightEngineRef.current.rafId = 0;
      }
    };
  }, [view, isPortrait, applyDetailLightDOM]);

  const handleSelectTone = (toneIdx: number) => {
    const st = lightEngineRef.current;
    if (toneIdx === st.toTone && !st.toneTransitioning) return;
    setActiveTone(toneIdx);
    st.fromWeights = [...st.weights] as [number, number, number];
    st.toTone = toneIdx;
    st.toneStartTime = performance.now();
    st.toneTransitioning = true;
    kickLightLoop();
  };

  const setBrightnessFromClientY = useCallback(
    (clientY: number) => {
      const track = sliderTrackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const p = clamp((rect.bottom - clientY) / Math.max(1, rect.height), 0, 1);
      setSliderTarget(p);
      lightEngineRef.current.target = p;
      kickLightLoop();
    },
    [kickLightLoop],
  );

  const handleSliderPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setBrightnessFromClientY(e.clientY);
  };

  const handleSliderPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setBrightnessFromClientY(e.clientY);
  };

  const handleSliderPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleSliderKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = clamp(sliderTarget + 0.05, 0, 1);
      setSliderTarget(next);
      lightEngineRef.current.target = next;
      kickLightLoop();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = clamp(sliderTarget - 0.05, 0, 1);
      setSliderTarget(next);
      lightEngineRef.current.target = next;
      kickLightLoop();
    }
  };

  const openDetailFor = (idx: number) => {
    setSelectedServiceIdx(idx);
    setView('detail');
    setViewNonce((n) => n + 1);
  };

  const openStudio = () => {
    setView('studio');
    setViewNonce((n) => n + 1);
  };

  const currentService = SERVICE_ITEMS[selectedServiceIdx];
  const currentToneHex = TONES[activeTone].color;
  const plateMaskClass = isExact16x10 ? '' : 'lanterna-plate-mask';

  // Mobile Home shelf strip dimensions (§10)
  const stripW = viewportW / 0.83;
  const stripK = stripW / 2048;
  const stripH = 780 * stripK;
  const stripOffsetX = -(0.501 * stripW - viewportW * 0.5);

  // Mobile shelf floor gradient translated into strip coordinates (§10)
  const mobileShelfBg = `linear-gradient(180deg, #050911 0px, #050810 ${(291 * stripK).toFixed(1)}px, rgb(9,12,17) ${(300 * stripK).toFixed(1)}px, rgb(14,16,21) ${(317 * stripK).toFixed(1)}px, rgb(19,21,25) ${(334 * stripK).toFixed(1)}px, rgb(24,26,30) ${(347 * stripK).toFixed(1)}px, rgb(21,23,28) ${(359 * stripK).toFixed(1)}px, rgb(17,19,25) ${(376 * stripK).toFixed(1)}px, rgb(14,17,23) ${(393 * stripK).toFixed(1)}px, rgb(12,15,22) ${(410 * stripK).toFixed(1)}px, rgb(10,14,21) ${(427 * stripK).toFixed(1)}px, rgb(8,12,20) ${(452 * stripK).toFixed(1)}px, rgb(7,11,19) ${(477 * stripK).toFixed(1)}px, rgb(6,10,18) ${(539 * stripK).toFixed(1)}px, #050911 ${(840 * stripK).toFixed(1)}px)`;

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="lanterna-section relative w-full overflow-hidden bg-[#050911] text-[#F1F2F6]"
      style={
        {
          '--ox': `${sideGapDesignPx.toFixed(2)}px`,
          '--tone': currentToneHex,
        } as CSSProperties
      }
    >
      {/* Top & bottom subtle gradient seam blends into Work (#130F2E) and Contact (#120c07) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-16 z-20 bg-gradient-to-b from-[#130F2E] via-[#130F2E]/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 z-20 bg-gradient-to-t from-[#120c07] via-[#120c07]/40 to-transparent"
      />

      {/* =====================================================================
          LANDSCAPE TIER (1440x900 Scaled Design Frame — Exact Lanterna §5–§8)
         ===================================================================== */}
      {!isPortrait ? (
        <div
          key={`desk-${view}-${viewNonce}`}
          className="relative w-full h-[calc(100vh-84px)] min-h-[640px] flex items-center justify-center overflow-hidden"
        >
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
                transformOrigin: '0 0',
                transform: `scale(${frameScale})`,
              }}
            >
              {view === 'studio' ? (
                /* ---------------- VIEW 1: THREE INTERACTIVE STUDIO LANTERNS ---------------- */
                <>
                  {/* Full-viewport seamless floor backdrop extending past both edges */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0"
                    style={{
                      left: 'calc(-1 * var(--ox) - 4px)',
                      right: 'calc(-1 * var(--ox) - 4px)',
                      height: '1600px',
                      background: HOME_FLOOR_BG,
                    }}
                  />

                  {/* Base Unlit Studio Plate (h0) */}
                  <div
                    aria-hidden="true"
                    className={`lanterna-r0 pointer-events-none absolute left-0 top-[-40px] w-[1440px] h-[956px] ${plateMaskClass}`}
                    style={{
                      backgroundImage: `url("${PLATES.h0}")`,
                      backgroundSize: '100% 100%',
                    }}
                  />

                  {/* Three Individually Masked Lit Lantern Plates (h1) */}
                  {LANTERN_MASKS.map((hMask, idx) => (
                    <div
                      key={idx}
                      ref={(el) => {
                        desktopLitRefs.current[idx] = el;
                      }}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-0 top-[-40px] w-[1440px] h-[956px]"
                      style={{
                        backgroundImage: `url("${PLATES.h1}")`,
                        backgroundSize: '100% 100%',
                        opacity: litState[idx] ? 1 : 0,
                        WebkitMaskImage: hMask,
                        maskImage: hMask,
                      }}
                    />
                  ))}

                  {/* Top Hairline Rule Spanning Full Width (§7) */}
                  <div
                    className="lanterna-r1 absolute top-[96px] flex items-center gap-[30px]"
                    style={{
                      left: 'calc(48px - var(--ox))',
                      right: 'calc(48px - var(--ox))',
                    }}
                  >
                    <span className="h-px flex-1 min-w-0 bg-[#F1F2F6]/20" />
                    <span className="text-[17px] font-normal tracking-[0.32em] uppercase text-[#D9DCE4] whitespace-nowrap">
                      SERVICES &amp; CAPABILITIES
                    </span>
                    <span className="h-px flex-1 min-w-0 bg-[#F1F2F6]/20" />
                  </div>

                  {/* Interactive Click Zones + Hover Tooltips + Service Labels */}
                  {SERVICE_ITEMS.map((item, idx) => (
                    <div key={item.id}>
                      {/* Transparent click zone over lantern */}
                      <button
                        type="button"
                        onClick={() => toggleLantern(idx)}
                        onPointerEnter={() => setHoveredLantern(idx)}
                        onPointerLeave={() =>
                          setHoveredLantern((curr) => (curr === idx ? null : curr))
                        }
                        aria-pressed={litState[idx]}
                        aria-label={`Toggle ${item.name} lantern ${litState[idx] ? 'off' : 'on'}`}
                        className="absolute bg-transparent border-0 p-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F2B260] focus-visible:rounded-xl"
                        style={{
                          left: `${item.hitZone.left}px`,
                          top: `${item.hitZone.top}px`,
                          width: `${item.hitZone.width}px`,
                          height: `${item.hitZone.height}px`,
                        }}
                      />

                      {/* Static frosted tooltip on hover (§7) */}
                      <div
                        aria-hidden="true"
                        className={`lanterna-tooltip absolute flex items-center justify-center w-[242px] h-[31px] rounded-[4px] text-[13.5px] font-normal tracking-[0.01em] whitespace-nowrap -translate-x-1/2 ${
                          hoveredLantern === idx ? 'is-shown' : ''
                        }`}
                        style={{
                          left: `${item.tooltipPos.left}px`,
                          top: `${item.tooltipPos.top}px`,
                        }}
                      >
                        Tap to turn the lantern on or off
                      </div>

                      {/* Exact 3-Line Lantern Label Below Each Lantern */}
                      <div
                        className="lanterna-r1 absolute top-[550px] -translate-x-1/2 text-center whitespace-nowrap"
                        style={{ left: `${item.labelX}px` }}
                      >
                        <div className="text-[15px] font-normal tracking-[0.2em] uppercase text-[#C9CCD5]">
                          {item.category}
                        </div>
                        <button
                          type="button"
                          onClick={() => openDetailFor(idx)}
                          className="mt-[9px] block mx-auto bg-transparent border-0 p-0 text-[25px] font-light text-[#EEF0F4] hover:text-[#F2B260] transition-colors cursor-pointer"
                        >
                          {item.name}
                        </button>
                        <div className="mt-[6px] text-[16.5px] font-light text-[#A9AEBD]">
                          {item.shortNote}
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Centered Bottom Hero Block (Exact Lanterna §7 Typography) */}
                  <div className="absolute left-0 right-0 top-[652px] text-center px-10">
                    <h2
                      id="services-heading"
                      className="lanterna-r2 text-[52px] font-light leading-[1.08] tracking-[-0.003em] text-[#F1F2F6]"
                    >
                      What I can make for you
                    </h2>

                    <p className="lanterna-r3 mt-[10px] text-[19px] font-light text-[#A9AEBD] whitespace-nowrap">
                      Working websites built from scratch, designed to be easy to
                      read and pleasant to use.
                    </p>

                    <div className="lanterna-r3 mt-[20px] flex items-center justify-center gap-5">
                      <button
                        type="button"
                        onClick={() => openDetailFor(0)}
                        className="inline-flex items-center justify-center gap-[10px] h-[46px] px-[32px] rounded-[3px] border-[1.5px] border-[#F1F2F6]/55 bg-transparent text-[18px] font-normal text-[#F1F2F6] hover:border-[#F2B260] hover:text-[#F2B260] transition-colors cursor-pointer"
                      >
                        <span>Inspect services</span>
                        <svg
                          viewBox="0 0 17 17"
                          className="w-[17px] h-[17px]"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          aria-hidden="true"
                        >
                          <path d="M2 8.5h12.5M9.5 3.5l5 5-5 5" />
                        </svg>
                      </button>

                      <span className="text-[14.5px] font-light text-[#A9AEBD]/90">
                        I&apos;m also learning AI and machine learning through my
                        AIML course.
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                /* ---------------- VIEW 2: DETAIL STUDIO (BRIGHTNESS SLIDER + LIGHT TONES) ---------------- */
                <>
                  {/* Dual-Layer Seamless Floor Backdrop (§5) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0"
                    style={{
                      left: 'calc(-1 * var(--ox) - 4px)',
                      right: 'calc(-1 * var(--ox) - 4px)',
                      height: '1600px',
                      background: DETAIL_FLOOR_BASE,
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0"
                    style={{
                      left: 'calc(-1 * var(--ox) - 4px)',
                      right: 'calc(-1 * var(--ox) - 4px)',
                      height: '1600px',
                      background: DETAIL_FLOOR_RIGHT,
                      WebkitMaskImage:
                        'linear-gradient(90deg, transparent 45%, #000 70%)',
                      maskImage:
                        'linear-gradient(90deg, transparent 45%, #000 70%)',
                    }}
                  />

                  {/* Photo Stage: Unlit Storm Lantern (p0) + 3 Tone Dual-Layers (Full + Body Mask) */}
                  <div className="lanterna-r0 pointer-events-none absolute inset-0">
                    <div
                      aria-hidden="true"
                      className={`absolute left-0 top-[-40px] w-[1440px] h-[956px] ${plateMaskClass}`}
                      style={{
                        backgroundImage: `url("${PLATES.p0}")`,
                        backgroundSize: '100% 100%',
                      }}
                    />

                    {TONES.map((tone, tIdx) => (
                      <div key={tone.id}>
                        {/* Full layer: floor pool & ambient halo (opacity = shown^2 * w_t) */}
                        <div
                          ref={(el) => {
                            fullLayerRefs.current[tIdx] = el;
                          }}
                          aria-hidden="true"
                          className={`absolute left-0 top-[-40px] w-[1440px] h-[956px] ${plateMaskClass}`}
                          style={{
                            backgroundImage: `url("${tone.plate}")`,
                            backgroundSize: '100% 100%',
                            opacity: 0,
                            transform: tone.shiftY
                              ? `translateY(${tone.shiftY}px)`
                              : undefined,
                          }}
                        />
                        {/* Body layer: flame & glass chimney light up early (opacity = shown/(1+shown) * w_t) */}
                        <div
                          ref={(el) => {
                            bodyLayerRefs.current[tIdx] = el;
                          }}
                          aria-hidden="true"
                          className="absolute left-0 top-[-40px] w-[1440px] h-[956px]"
                          style={{
                            backgroundImage: `url("${tone.plate}")`,
                            backgroundSize: '100% 100%',
                            opacity: 0,
                            transform: tone.shiftY
                              ? `translateY(${tone.shiftY}px)`
                              : undefined,
                            WebkitMaskImage:
                              'radial-gradient(ellipse 17% 42% at 33.7% 51%, #000 55%, transparent 100%)',
                            maskImage:
                              'radial-gradient(ellipse 17% 42% at 33.7% 51%, #000 55%, transparent 100%)',
                          }}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Left Studio Controls: Tone Swatches & Glowing Vertical Brightness Slider (§8) */}
                  <div className="lanterna-r0">
                    <button
                      type="button"
                      onClick={openStudio}
                      className="absolute left-[72px] top-[90px] inline-flex items-center gap-2 bg-transparent border-0 p-0 text-[13.5px] font-normal tracking-[0.2em] uppercase text-[#A9AEBD] hover:text-[#F1F2F6] transition-colors cursor-pointer"
                    >
                      <span aria-hidden="true">←</span>
                      <span>ALL THREE LANTERNS</span>
                    </button>

                    <div className="absolute left-[72px] top-[136px] text-[15px] font-normal tracking-[0.2em] uppercase text-[#D4D7DF]">
                      ADJUST THE LIGHT TONE
                    </div>

                    {TONES.map((tone, tIdx) => (
                      <button
                        key={tone.id}
                        type="button"
                        onClick={() => handleSelectTone(tIdx)}
                        aria-label={tone.label}
                        aria-pressed={activeTone === tIdx}
                        className={`lanterna-swatch absolute top-[170px] w-[44px] h-[44px] -translate-x-1/2 rounded-full bg-transparent border-0 p-0 cursor-pointer ${
                          activeTone === tIdx ? 'is-sel' : ''
                        }`}
                        style={{ left: `${96 + tIdx * 60}px` }}
                      >
                        <span
                          className="absolute inset-[4.5px] rounded-full"
                          style={{ backgroundColor: tone.color }}
                        />
                      </button>
                    ))}

                    <div className="absolute left-[72px] top-[268px] text-[15px] font-normal tracking-[0.2em] uppercase text-[#D4D7DF]">
                      ADJUST BRIGHTNESS
                    </div>

                    {/* Vertical Brightness Slider (44x269 hit area, centered at x=107, top=328) */}
                    <div
                      ref={sliderTrackRef}
                      role="slider"
                      tabIndex={0}
                      aria-label="Adjust lantern brightness"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(sliderTarget * 100)}
                      onPointerDown={handleSliderPointerDown}
                      onPointerMove={handleSliderPointerMove}
                      onPointerUp={handleSliderPointerUp}
                      onPointerCancel={handleSliderPointerUp}
                      onKeyDown={handleSliderKeyDown}
                      className={`lanterna-slider absolute left-[107px] top-[328px] w-[44px] h-[269px] -translate-x-1/2 cursor-pointer select-none ${
                        isDragging ? 'is-dragging' : ''
                      }`}
                      style={{ touchAction: 'none' }}
                    >
                      {/* Base Track */}
                      <div className="absolute left-1/2 top-0 bottom-0 w-[3px] -translate-x-1/2 rounded-[2px] bg-[#F1F2F6]/15" />

                      {/* Glowing Tone Fill */}
                      <div
                        className="lanterna-fill absolute left-1/2 bottom-0 w-[3px] -translate-x-1/2 rounded-[2px]"
                        style={{
                          height: `${(sliderTarget * 100).toFixed(2)}%`,
                          backgroundColor: currentToneHex,
                          boxShadow: `0 0 6px ${currentToneHex}, 0 0 14px color-mix(in srgb, ${currentToneHex} 55%, transparent)`,
                        }}
                      />

                      {/* Circular Drag Knob */}
                      <div
                        className="lanterna-knob absolute left-1/2 w-[31px] h-[31px] rounded-full -translate-x-1/2 translate-y-1/2"
                        style={{ bottom: `${(sliderTarget * 100).toFixed(2)}%` }}
                      />
                    </div>
                  </div>

                  {/* Right Details Column (left: 893px, width: 497px — Exact Lanterna §8) */}
                  <div className="absolute left-[893px] top-0 w-[497px] h-[900px]">
                    <div className="lanterna-r1 absolute top-[131px] text-[15px] font-normal tracking-[0.2em] uppercase text-[#C9CCD5]">
                      {currentService.category}
                    </div>

                    <h2
                      id="services-heading"
                      className="lanterna-r1 absolute top-[152px] text-[44px] font-light leading-[1.1] text-[#F1F2F6] whitespace-nowrap"
                    >
                      {currentService.name}
                    </h2>

                    <div className="lanterna-r1 absolute top-[218px] text-[26px] font-light text-[#D9DCE4]">
                      {currentService.subtitle}
                    </div>

                    <div className="lanterna-r1 absolute top-[282px] left-0 right-0 h-px bg-[#F1F2F6]/20" />

                    <p className="lanterna-r2 absolute top-[310px] left-0 right-0 text-[17.5px] font-light leading-[27.5px] text-[#C9CDD6]">
                      {currentService.description}
                    </p>

                    <div className="lanterna-r2 absolute top-[466px] left-0 right-0 h-px bg-[#F1F2F6]/20" />

                    {/* Action Row: Previous / Index / Next Service Stepper + Outlined Get in Touch Button */}
                    <div className="lanterna-r3 absolute top-[508px] left-0 right-0 h-[45px] flex items-center">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedServiceIdx(
                            (i) => (i - 1 + SERVICE_ITEMS.length) % SERVICE_ITEMS.length,
                          )
                        }
                        aria-label="Previous service"
                        className="w-[47px] h-[45px] rounded-[3px] border-[1.5px] border-[#F1F2F6]/60 bg-transparent flex items-center justify-center text-[#F1F2F6] hover:border-[#F2B260] transition-colors cursor-pointer"
                      >
                        <svg
                          viewBox="0 0 16 16"
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          aria-hidden="true"
                        >
                          <path d="M3 8h10" />
                        </svg>
                      </button>

                      <div className="w-[75px] text-center text-[17px] font-light text-[#D7DAE1]">
                        0{selectedServiceIdx + 1} / 03
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedServiceIdx((i) => (i + 1) % SERVICE_ITEMS.length)
                        }
                        aria-label="Next service"
                        className="w-[47px] h-[45px] rounded-[3px] border-[1.5px] border-[#F1F2F6]/60 bg-transparent flex items-center justify-center text-[#F1F2F6] hover:border-[#F2B260] transition-colors cursor-pointer"
                      >
                        <svg
                          viewBox="0 0 16 16"
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          aria-hidden="true"
                        >
                          <path d="M3 8h10M8 3v10" />
                        </svg>
                      </button>

                      <a
                        href="#contact"
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigateHref('#contact');
                        }}
                        className="ml-auto inline-flex items-center justify-center gap-2.5 w-[278px] h-[45px] rounded-[3px] border-[1.5px] border-[#F1F2F6]/60 text-[18px] font-normal text-[#F1F2F6] hover:border-[#F2B260] hover:text-[#F2B260] transition-colors"
                      >
                        <span>Get in touch</span>
                        <svg
                          viewBox="0 0 17 17"
                          className="w-[17px] h-[17px]"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          aria-hidden="true"
                        >
                          <path d="M2 8.5h12.5M9.5 3.5l5 5-5 5" />
                        </svg>
                      </a>
                    </div>

                    <div className="lanterna-r3 absolute top-[584px] left-0 right-0 h-px bg-[#F1F2F6]/20" />

                    {/* Highlight Row 1 (Lanterna Accordion Styling) */}
                    <button
                      type="button"
                      onClick={() => onNavigateHref('#work')}
                      className="lanterna-r3 absolute top-[603px] left-0 right-0 flex items-center justify-between bg-transparent border-0 p-0 text-[15.5px] font-normal tracking-[0.2em] uppercase text-[#DADCE3] hover:text-[#F2B260] transition-colors cursor-pointer"
                    >
                      <span>{currentService.highlightRow1}</span>
                      <svg
                        viewBox="0 0 16 16"
                        className="w-4 h-4 shrink-0"
                        fill="none"
                        stroke="#DADCE3"
                        strokeWidth="1.5"
                        aria-hidden="true"
                      >
                        <path d="M3.5 6l4.5 4.5L12.5 6" />
                      </svg>
                    </button>

                    <div className="lanterna-r3 absolute top-[645px] left-0 right-0 h-px bg-[#F1F2F6]/20" />

                    {/* Highlight Row 2 */}
                    <div className="lanterna-r3 absolute top-[669px] left-0 right-0 flex items-center justify-between text-[15.5px] font-normal tracking-[0.2em] uppercase text-[#DADCE3]">
                      <span>{currentService.highlightRow2}</span>
                      <svg
                        viewBox="0 0 16 16"
                        className="w-4 h-4 shrink-0"
                        fill="none"
                        stroke="#DADCE3"
                        strokeWidth="1.5"
                        aria-hidden="true"
                      >
                        <path d="M3.5 6l4.5 4.5L12.5 6" />
                      </svg>
                    </div>

                    <div className="lanterna-r3 absolute top-[711px] left-0 right-0 h-px bg-[#F1F2F6]/20" />

                    <p className="lanterna-r3 absolute top-[734px] left-0 right-0 text-[14.5px] font-light text-[#A9AEBD]">
                      I&apos;m also learning AI and machine learning through my
                      AIML course.
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* =====================================================================
           PORTRAIT / MOBILE FLOW LAYOUT (Exact Lanterna §10 — Zero Overflow)
           ===================================================================== */
        <div
          key={`mob-${view}-${viewNonce}`}
          className="relative z-10 w-full py-16 flex flex-col justify-center"
        >
          {view === 'studio' ? (
            <>
              {/* Rule Row */}
              <div className="lanterna-r1 mx-5 mb-2 flex items-center gap-4">
                <span className="h-px flex-1 bg-[#F1F2F6]/20" />
                <span className="text-[12px] font-normal tracking-[0.3em] uppercase text-[#D9DCE4] whitespace-nowrap">
                  SERVICES
                </span>
                <span className="h-px flex-1 bg-[#F1F2F6]/20" />
              </div>

              {/* Continuous 3-Lantern Strip Shelf (§10) */}
              <div style={{ background: mobileShelfBg }}>
                <div
                  className="relative w-full overflow-hidden"
                  style={{
                    height: `${stripH}px`,
                    WebkitMaskImage:
                      'linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent)',
                    maskImage:
                      'linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent)',
                  }}
                >
                  <div
                    className="relative"
                    style={{
                      width: `${stripW}px`,
                      height: `${stripH}px`,
                      transform: `translateX(${stripOffsetX}px)`,
                    }}
                  >
                    {/* Base unlit strip plate */}
                    <div
                      aria-hidden="true"
                      className="lanterna-r0 pointer-events-none absolute left-0 right-0"
                      style={{
                        top: `${-180 * stripK}px`,
                        height: `${1360 * stripK}px`,
                        backgroundImage: `url("${PLATES.h0}")`,
                        backgroundSize: '100% 100%',
                      }}
                    />

                    {/* Three lit strip layers */}
                    {LANTERN_MASKS.map((hMask, idx) => (
                      <div
                        key={idx}
                        ref={(el) => {
                          mobileLitRefs.current[idx] = el;
                        }}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 right-0"
                        style={{
                          top: `${-180 * stripK}px`,
                          height: `${1360 * stripK}px`,
                          backgroundImage: `url("${PLATES.h1}")`,
                          backgroundSize: '100% 100%',
                          opacity: litState[idx] ? 1 : 0,
                          WebkitMaskImage: hMask,
                          maskImage: hMask,
                        }}
                      />
                    ))}

                    {/* Mobile click hitboxes (§10) */}
                    {[
                      { left: '11.5%', width: '19.5%', top: 180 * stripK, height: 470 * stripK },
                      { left: '42.5%', width: '15%', top: 60 * stripK, height: 590 * stripK },
                      { left: '70%', width: '15.5%', top: 210 * stripK, height: 430 * stripK },
                    ].map((box, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => toggleLantern(idx)}
                        aria-pressed={litState[idx]}
                        aria-label={`Toggle ${SERVICE_ITEMS[idx].name} lantern`}
                        className="absolute bg-transparent border-0 p-0 cursor-pointer"
                        style={{
                          left: box.left,
                          width: box.width,
                          top: `${box.top}px`,
                          height: `${box.height}px`,
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* 3-Column Labels Below Strip */}
                <div className="lanterna-r1 grid grid-cols-3 gap-1 px-2 pt-2 pb-3 text-center">
                  {SERVICE_ITEMS.map((item, idx) => (
                    <div key={item.id} className="min-w-0">
                      <div className="text-[clamp(8px,2.3vw,12px)] font-normal tracking-[0.16em] uppercase text-[#C9CCD5] truncate">
                        {item.category}
                      </div>
                      <button
                        type="button"
                        onClick={() => openDetailFor(idx)}
                        className="mt-1 w-full bg-transparent border-0 p-0 text-[clamp(11px,3.1vw,18px)] font-light text-[#EEF0F4] hover:text-[#F2B260] truncate cursor-pointer"
                      >
                        {item.name}
                      </button>
                      <div className="mt-0.5 text-[clamp(9.5px,2.6vw,13px)] font-light text-[#A9AEBD] truncate">
                        {item.shortNote}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mobile Hero Block */}
              <div className="px-5 pt-6 pb-4 text-center">
                <h2
                  id="services-heading"
                  className="lanterna-r2 text-[clamp(30px,8.6vw,44px)] font-light leading-[1.12] text-[#F1F2F6]"
                >
                  What I can make for you
                </h2>
                <p className="lanterna-r3 mt-3 text-[15.5px] font-light leading-relaxed text-[#A9AEBD]">
                  Working websites built from scratch, plus layouts, colors and
                  type that make a site easy to read and pleasant to use.
                </p>

                <button
                  type="button"
                  onClick={() => openDetailFor(0)}
                  className="lanterna-r3 mt-5 inline-flex items-center justify-center gap-2.5 h-[44px] px-[26px] rounded-[3px] border-[1.5px] border-[#F1F2F6]/55 bg-transparent text-[16px] font-normal text-[#F1F2F6]"
                >
                  <span>Inspect services</span>
                  <svg
                    viewBox="0 0 17 17"
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M2 8.5h12.5M9.5 3.5l5 5-5 5" />
                  </svg>
                </button>

                <p className="lanterna-r3 mt-4 text-[13.5px] font-light text-[#A9AEBD]/90">
                  I&apos;m also learning AI and machine learning through my AIML
                  course.
                </p>
              </div>
            </>
          ) : (
            /* ---------------- MOBILE DETAIL STUDIO VIEW (§10) ---------------- */
            <>
              <div className="px-5 pb-2">
                <button
                  type="button"
                  onClick={openStudio}
                  className="inline-flex items-center gap-2 bg-transparent border-0 p-0 text-[12px] font-normal tracking-[0.2em] uppercase text-[#A9AEBD]"
                >
                  <span aria-hidden="true">←</span>
                  <span>ALL THREE LANTERNS</span>
                </button>
              </div>

              {/* Photo Block with Overlaid Controls */}
              <div className="relative w-full aspect-[940/1160] max-h-[66vh] overflow-hidden">
                <div
                  className="lanterna-r0 pointer-events-none absolute inset-0"
                  style={{
                    WebkitMaskImage:
                      'linear-gradient(#000 82%, transparent 100%)',
                    maskImage: 'linear-gradient(#000 82%, transparent 100%)',
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      backgroundImage: `url("${PLATES.p0}")`,
                      backgroundSize: '217.9% auto',
                      backgroundPosition: '5.4% 60%',
                      backgroundRepeat: 'no-repeat',
                    }}
                  />
                  {TONES.map((tone, tIdx) => (
                    <div key={tone.id}>
                      <div
                        ref={(el) => {
                          fullLayerRefs.current[tIdx] = el;
                        }}
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          backgroundImage: `url("${tone.plate}")`,
                          backgroundSize: '217.9% auto',
                          backgroundPosition: '5.4% 60%',
                          backgroundRepeat: 'no-repeat',
                          opacity: 0,
                        }}
                      />
                      <div
                        ref={(el) => {
                          bodyLayerRefs.current[tIdx] = el;
                        }}
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          backgroundImage: `url("${tone.plate}")`,
                          backgroundSize: '217.9% auto',
                          backgroundPosition: '5.4% 60%',
                          backgroundRepeat: 'no-repeat',
                          opacity: 0,
                          WebkitMaskImage:
                            'radial-gradient(ellipse 25% 44% at 67% 49%, #000 55%, transparent 100%)',
                          maskImage:
                            'radial-gradient(ellipse 25% 44% at 67% 49%, #000 55%, transparent 100%)',
                        }}
                      />
                    </div>
                  ))}
                </div>

                {/* Mobile Overlaid Controls (top-left) */}
                <div className="lanterna-r0 absolute left-5 top-4 z-10 flex flex-col items-start">
                  <span className="text-[11px] font-normal tracking-[0.2em] uppercase text-[#D4D7DF]">
                    LIGHT TONE
                  </span>
                  <div className="mt-2 flex items-center gap-2.5">
                    {TONES.map((tone, tIdx) => (
                      <button
                        key={tone.id}
                        type="button"
                        onClick={() => handleSelectTone(tIdx)}
                        aria-label={tone.label}
                        className={`lanterna-swatch relative w-[34px] h-[34px] rounded-full bg-transparent border-0 p-0 ${
                          activeTone === tIdx ? 'is-sel' : ''
                        }`}
                      >
                        <span
                          className="absolute inset-[4px] rounded-full"
                          style={{ backgroundColor: tone.color }}
                        />
                      </button>
                    ))}
                  </div>

                  <span className="mt-5 text-[11px] font-normal tracking-[0.2em] uppercase text-[#D4D7DF]">
                    BRIGHTNESS
                  </span>
                  <div
                    ref={sliderTrackRef}
                    role="slider"
                    tabIndex={0}
                    aria-label="Adjust lantern brightness"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(sliderTarget * 100)}
                    onPointerDown={handleSliderPointerDown}
                    onPointerMove={handleSliderPointerMove}
                    onPointerUp={handleSliderPointerUp}
                    onPointerCancel={handleSliderPointerUp}
                    onKeyDown={handleSliderKeyDown}
                    className={`lanterna-slider relative mt-3 w-[36px] h-[min(36vh,230px)] select-none ${
                      isDragging ? 'is-dragging' : ''
                    }`}
                    style={{ touchAction: 'none' }}
                  >
                    <div className="absolute left-1/2 top-0 bottom-0 w-[3px] -translate-x-1/2 rounded-[2px] bg-[#F1F2F6]/15" />
                    <div
                      className="lanterna-fill absolute left-1/2 bottom-0 w-[3px] -translate-x-1/2 rounded-[2px]"
                      style={{
                        height: `${(sliderTarget * 100).toFixed(2)}%`,
                        backgroundColor: currentToneHex,
                        boxShadow: `0 0 6px ${currentToneHex}, 0 0 14px color-mix(in srgb, ${currentToneHex} 55%, transparent)`,
                      }}
                    />
                    <div
                      className="lanterna-knob absolute left-1/2 w-[26px] h-[26px] rounded-full -translate-x-1/2 translate-y-1/2"
                      style={{ bottom: `${(sliderTarget * 100).toFixed(2)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Mobile Service Details */}
              <div className="px-5 pt-4 pb-6">
                <div className="text-[12px] font-normal tracking-[0.2em] uppercase text-[#C9CCD5]">
                  {currentService.category}
                </div>
                <h2
                  id="services-heading"
                  className="mt-1.5 text-[clamp(28px,7.6vw,40px)] font-light leading-[1.1] text-[#F1F2F6]"
                >
                  {currentService.name}
                </h2>
                <div className="mt-1 text-[20px] font-light text-[#D9DCE4]">
                  {currentService.subtitle}
                </div>

                <div className="my-4 h-px bg-[#F1F2F6]/20" />

                <p className="text-[15.5px] font-light leading-[1.6] text-[#C9CDD6]">
                  {currentService.description}
                </p>

                <div className="my-5 h-px bg-[#F1F2F6]/20" />

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedServiceIdx(
                        (i) => (i - 1 + SERVICE_ITEMS.length) % SERVICE_ITEMS.length,
                      )
                    }
                    aria-label="Previous service"
                    className="w-11 h-11 rounded-[3px] border-[1.5px] border-[#F1F2F6]/60 flex items-center justify-center"
                  >
                    −
                  </button>
                  <span className="px-2 text-sm font-light text-[#D7DAE1]">
                    0{selectedServiceIdx + 1}/03
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedServiceIdx((i) => (i + 1) % SERVICE_ITEMS.length)
                    }
                    aria-label="Next service"
                    className="w-11 h-11 rounded-[3px] border-[1.5px] border-[#F1F2F6]/60 flex items-center justify-center"
                  >
                    +
                  </button>
                  <a
                    href="#contact"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHref('#contact');
                    }}
                    className="flex-1 h-11 rounded-[3px] border-[1.5px] border-[#F1F2F6]/60 inline-flex items-center justify-center gap-2 text-[15px] font-normal text-[#F1F2F6]"
                  >
                    <span>Get in touch</span>
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
