import { useEffect, useRef, useState } from 'react';
import { PROJECTS } from '../data/projects';

const ABOUT_BG_VIDEO =
  'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/sanctum-gate-scroll.mp4';

type AboutTopicId = 'education' | 'experience' | 'focus';

interface ShelfBook {
  id: string;
  spine: string;
  code: string;
  bg: string;
  text: string;
  accent: string;
  heightPct: number;
  topic: AboutTopicId;
}

const ABOUT_TOPICS: Record<
  AboutTopicId,
  { label: string; value: string }
> = {
  education: {
    label: 'Education',
    value:
      'B.E. in Artificial Intelligence and Machine Learning, Global Academy of Technology, Bengaluru (currently 2nd year).',
  },
  experience: {
    label: 'Experience',
    value: 'Attended the CBC 2.0 hackathon at college level.',
  },
  focus: {
    label: 'Focus',
    value: 'Web development and web design.',
  },
};

// Warm ivory, parchment, champagne & caramel volumes echoing the observatory top shelf
// (themed strictly to Naveena's real background—no unrelated text)
const TOP_SHELF_BOOKS: ShelfBook[] = [
  {
    id: 'edu',
    spine: 'Education',
    code: '·',
    bg: 'linear-gradient(90deg, #F1DB9A 0%, #E7CA7E 62%, #D4B262 100%)',
    text: '#5B431B',
    accent: '#9C732F',
    heightPct: 96,
    topic: 'education',
  },
  {
    id: 'aiml',
    spine: 'AIML',
    code: '·',
    bg: 'linear-gradient(90deg, #FBF8F1 0%, #F2EDE2 72%, #E1D9C9 100%)',
    text: '#5A4E41',
    accent: '#9A8B78',
    heightPct: 95,
    topic: 'education',
  },
  {
    id: 'gat',
    spine: 'GAT Blr',
    code: '·',
    bg: 'linear-gradient(90deg, #F6F1E6 0%, #EAE3D5 70%, #D9D0BE 100%)',
    text: '#54483D',
    accent: '#8E7F6F',
    heightPct: 94,
    topic: 'education',
  },
  {
    id: 'year',
    spine: '2nd Year',
    code: '·',
    bg: 'linear-gradient(90deg, #EFE7DA 0%, #E2D6C3 70%, #CFC0A8 100%)',
    text: '#4E4135',
    accent: '#8D7963',
    heightPct: 96,
    topic: 'education',
  },
  {
    id: 'cbc',
    spine: 'CBC 2.0',
    code: '·',
    bg: 'linear-gradient(90deg, #D99F52 0%, #C68B3F 68%, #AB712B 100%)',
    text: '#3F270B',
    accent: '#633F14',
    heightPct: 96,
    topic: 'experience',
  },
  {
    id: 'hack',
    spine: 'Hackathon',
    code: '·',
    bg: 'linear-gradient(90deg, #F4EFE6 0%, #E6DFD2 70%, #D4CBB9 100%)',
    text: '#52473E',
    accent: '#8B7D6E',
    heightPct: 97,
    topic: 'experience',
  },
  {
    id: 'webdev',
    spine: 'Web Dev',
    code: '·',
    bg: 'linear-gradient(90deg, #E2DDD5 0%, #D2CBC1 70%, #BEB5A8 100%)',
    text: '#443D36',
    accent: '#7D7369',
    heightPct: 95,
    topic: 'focus',
  },
  {
    id: 'design',
    spine: 'Web Design',
    code: '·',
    bg: 'linear-gradient(90deg, #EAE2D6 0%, #DDD2C3 70%, #C9BCAA 100%)',
    text: '#4B4036',
    accent: '#857463',
    heightPct: 97,
    topic: 'focus',
  },
  {
    id: 'craft',
    spine: 'Layouts',
    code: '·',
    bg: 'linear-gradient(90deg, #CB8F47 0%, #B87B35 68%, #9A6122 100%)',
    text: '#3B2308',
    accent: '#5E390F',
    heightPct: 96,
    topic: 'focus',
  },
  {
    id: 'color',
    spine: 'Colors',
    code: '·',
    bg: 'linear-gradient(90deg, #EDE6DC 0%, #DED4C7 70%, #C9BDB0 100%)',
    text: '#4A4038',
    accent: '#827469',
    heightPct: 98,
    topic: 'focus',
  },
  {
    id: 'type',
    spine: 'Typography',
    code: '·',
    bg: 'linear-gradient(90deg, #E8DAC8 0%, #D9C7B1 70%, #C4AF95 100%)',
    text: '#493B2F',
    accent: '#826C56',
    heightPct: 96,
    topic: 'focus',
  },
];

// Deep espresso, walnut, and midnight-leather tones for the bottom shelf volumes (linking to Naveena's projects)
const DARK_BOOK_STYLES = [
  'linear-gradient(90deg, #272026 0%, #1C171C 72%, #120E12 100%)',
  'linear-gradient(90deg, #3D251C 0%, #2D1A13 72%, #1E110C 100%)',
  'linear-gradient(90deg, #2B1C1B 0%, #1E1313 72%, #130B0B 100%)',
  'linear-gradient(90deg, #222330 0%, #181924 72%, #0F1018 100%)',
  'linear-gradient(90deg, #35231D 0%, #261813 72%, #190F0B 100%)',
  'linear-gradient(90deg, #241F27 0%, #19151B 72%, #100D12 100%)',
  'linear-gradient(90deg, #3C241C 0%, #2C1913 72%, #1D100B 100%)',
  'linear-gradient(90deg, #211F28 0%, #17151D 72%, #0E0C12 100%)',
  'linear-gradient(90deg, #33201B 0%, #241612 72%, #180E0B 100%)',
  'linear-gradient(90deg, #26232D 0%, #1B1921 72%, #110F16 100%)',
  'linear-gradient(90deg, #2E1E1B 0%, #211412 72%, #160D0B 100%)',
];

const DARK_BOOK_HEIGHTS = [94, 98, 96, 92, 97, 94, 96, 93, 97, 95, 93];

export default function ObservatoryAboutSection() {
  const [activeTopic, setActiveTopic] = useState<AboutTopicId>('education');
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);

  // Respect prefers-reduced-motion for the Page 2 background video
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPlayback = () => {
      const video = bgVideoRef.current;
      if (!video) return;
      if (media.matches) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    };
    syncPlayback();
    media.addEventListener('change', syncPlayback);
    return () => media.removeEventListener('change', syncPlayback);
  }, []);

  // Fill the 11 dark bottom-shelf spines with Naveena's 7 live projects + 4 quiet companion volumes
  const shortSpineLabel = (name: string) => {
    if (name === 'Weather Monitoring System') return 'Weather Sys';
    if (name === 'JCB Tracking Point') return 'JCB Track';
    if (name === 'Garden City Game') return 'Garden City';
    return name;
  };

  const bottomShelfItems = [
    ...PROJECTS.map((p, idx) => ({
      id: `proj-${p.name}`,
      label: shortSpineLabel(p.name),
      fullName: p.name,
      href: p.liveUrl || undefined,
      bg: DARK_BOOK_STYLES[idx % DARK_BOOK_STYLES.length],
      heightPct: DARK_BOOK_HEIGHTS[idx % DARK_BOOK_HEIGHTS.length],
    })),
    {
      id: 'extra-1',
      label: 'Design',
      fullName: 'Design',
      href: '#services',
      bg: DARK_BOOK_STYLES[7],
      heightPct: DARK_BOOK_HEIGHTS[7],
    },
    {
      id: 'extra-2',
      label: 'Code',
      fullName: 'Code',
      href: '#services',
      bg: DARK_BOOK_STYLES[8],
      heightPct: DARK_BOOK_HEIGHTS[8],
    },
    {
      id: 'extra-3',
      label: 'Craft',
      fullName: 'Craft',
      href: '#work',
      bg: DARK_BOOK_STYLES[9],
      heightPct: DARK_BOOK_HEIGHTS[9],
    },
    {
      id: 'extra-4',
      label: 'Notes',
      fullName: 'Notes',
      href: '#contact',
      bg: DARK_BOOK_STYLES[10],
      heightPct: DARK_BOOK_HEIGHTS[10],
    },
  ];

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative overflow-hidden py-20 sm:py-28 bg-[#090B14]"
    >
      {/* Full-bleed looping background video for Page 2 — centered & scaled cleanly onto the Sanctum Gate archway so no baked website text from the top/bottom edges of the clip appears */}
      <video
        ref={bgVideoRef}
        src={ABOUT_BG_VIDEO}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center scale-[1.45]"
      />

      {/* Smooth top & bottom edge fades masking out clip borders while keeping the glowing Sanctum Gate vivid in the center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #130F2E 0%, rgba(19,15,46,0.92) 12%, rgba(9,11,20,0.22) 34%, rgba(9,11,20,0.18) 64%, rgba(11,9,8,0.92) 88%, #0b0908 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(9,11,20,0.05)_0%,rgba(9,11,20,0.45)_100%)]"
      />

      <div className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-10">
        {/* Naveena's exact About heading & bio preserved verbatim */}
        <div className="max-w-2xl mb-12 sm:mb-16">
          <h2
            id="about-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-semibold leading-[1.08] tracking-tight text-[#F2EFFF] drop-shadow-[0_2px_16px_rgba(0,0,0,0.75)]"
          >
            I build websites and care how they feel.
          </h2>
          <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#E4DFFF]/90 max-w-[52ch] drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
            I'm studying AIML in my second year of engineering. Outside class I
            build websites and design how they look, from a blood donation site
            to a game.
          </p>
        </div>

        {/* ==================== OBSERVATORY STUDY SCENE (Porthole + Brass Lamp + Bookshelf) ==================== */}
        <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-10 lg:gap-12 items-center">
          {/* LEFT: Circular Brass-Rimmed Night-Sky Moon Porthole Window */}
          <div className="flex justify-center">
            <div className="observatory-porthole relative w-52 h-52 sm:w-64 sm:h-64 rounded-full p-[10px] sm:p-[12px] shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
              {/* Decorative brass rivets around circular frame */}
              <svg
                viewBox="0 0 260 260"
                className="pointer-events-none absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                {Array.from({ length: 16 }, (_, i) => {
                  const a = (i / 16) * Math.PI * 2;
                  const cx = 130 + Math.cos(a) * 124;
                  const cy = 130 + Math.sin(a) * 124;
                  return (
                    <circle
                      key={i}
                      cx={cx}
                      cy={cy}
                      r="2.1"
                      fill="#C99654"
                      opacity="0.7"
                    />
                  );
                })}
              </svg>

              {/* Recessed starry night sky, glowing crescent moon & distant dark hill */}
              <div className="relative w-full h-full rounded-full overflow-hidden border border-[#C99654]/45 shadow-[inset_0_10px_28px_rgba(0,0,0,0.85)] bg-gradient-to-b from-[#070E22] via-[#0F1E42] to-[#172C5C]">
                <svg
                  viewBox="0 0 240 240"
                  className="w-full h-full block"
                  role="img"
                  aria-label="Circular night sky porthole window with crescent moon and stars"
                >
                  <defs>
                    <radialGradient id="moonGlow" cx="34%" cy="32%" r="28%">
                      <stop offset="0%" stopColor="#FFF5D6" stopOpacity="0.42" />
                      <stop offset="45%" stopColor="#DCE8FF" stopOpacity="0.12" />
                      <stop offset="100%" stopColor="#0E1B3B" stopOpacity="0" />
                    </radialGradient>
                    <mask id="crescentMask">
                      <rect width="240" height="240" fill="black" />
                      <circle cx="80" cy="76" r="14" fill="white" />
                      <circle cx="74" cy="71" r="12.5" fill="black" />
                    </mask>
                  </defs>

                  {/* Soft glow around crescent moon */}
                  <rect width="240" height="240" fill="url(#moonGlow)" />

                  {/* Twinkling night stars */}
                  {[
                    [44, 118, 1.1, 0.7],
                    [116, 48, 1.3, 0.85],
                    [164, 62, 1.0, 0.6],
                    [186, 102, 1.2, 0.75],
                    [140, 96, 0.9, 0.5],
                    [62, 152, 1.0, 0.55],
                    [152, 144, 1.1, 0.65],
                    [198, 146, 0.9, 0.5],
                    [96, 128, 0.85, 0.45],
                    [126, 166, 1.0, 0.5],
                    [172, 128, 0.85, 0.45],
                    [52, 62, 0.9, 0.55],
                  ].map(([cx, cy, r, op], idx) => (
                    <circle
                      key={idx}
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill="#F7F4E8"
                      opacity={op}
                      className="observatory-star"
                      style={{ animationDelay: `${idx * 0.45}s` }}
                    />
                  ))}

                  {/* Luminous crescent moon */}
                  <rect
                    width="240"
                    height="240"
                    fill="#FFF7DF"
                    mask="url(#crescentMask)"
                  />

                  {/* Rolling dark horizon silhouette */}
                  <path
                    d="M -10 198 Q 65 178 135 196 T 250 188 L 250 250 L -10 250 Z"
                    fill="#070B17"
                  />
                  <path
                    d="M -10 212 Q 90 198 165 212 T 250 206 L 250 250 L -10 250 Z"
                    fill="#04070F"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* RIGHT: Glowing Brass Architect Lamp + Two-Tier Brass-Trimmed Bookshelf */}
          <div className="relative pl-0 sm:pl-14">
            {/* Slender Brushed-Brass Architect Lamp leaning over the top-left of the bookshelf */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute left-0 -top-4 bottom-0 w-24 z-20"
            >
              <svg
                viewBox="0 0 110 380"
                className="w-full h-full overflow-visible"
                fill="none"
              >
                <defs>
                  <linearGradient id="brassStem" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#F5D79E" />
                    <stop offset="50%" stopColor="#BA8844" />
                    <stop offset="100%" stopColor="#6D4B22" />
                  </linearGradient>
                  <radialGradient id="lampCone" cx="76%" cy="13%" r="65%">
                    <stop offset="0%" stopColor="#FFF6DC" stopOpacity="0.6" />
                    <stop offset="32%" stopColor="#F3C77C" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#F3C77C" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Warm light spill onto top shelf */}
                <ellipse cx="96" cy="68" rx="92" ry="74" fill="url(#lampCone)" />

                {/* Articulated brass lamp arm */}
                <path
                  d="M 52 365 L 40 210 L 14 96 L 74 42"
                  stroke="url(#brassStem)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Joint pins */}
                <circle cx="40" cy="210" r="3.5" fill="#D4A45A" />
                <circle cx="14" cy="96" r="3.5" fill="#D4A45A" />

                {/* Angled lamp shade with glowing warm interior */}
                <g transform="translate(80, 38) rotate(32)">
                  <path
                    d="M -16 -26 C -6 -32, 16 -24, 22 0 C 16 24, -6 32, -16 26 Z"
                    fill="#261C15"
                    stroke="#D8A75E"
                    strokeWidth="2"
                  />
                  <ellipse
                    cx="4"
                    cy="0"
                    rx="14"
                    ry="24"
                    fill="#FFF8E6"
                  />
                  <ellipse
                    cx="2"
                    cy="0"
                    rx="7"
                    ry="10"
                    fill="#FFFFFF"
                    opacity="0.95"
                  />
                </g>
              </svg>
            </div>

            {/* Two-Tier Dark Brass-Trimmed Bookshelf Cabinet */}
            <div className="relative rounded-md bg-[#090B12] border-t-2 border-b-2 border-[#B98B4D]/80 shadow-[0_28px_70px_rgba(0,0,0,0.75)] overflow-hidden">
              {/* Subtle warm top-left lamp wash across the inside of the shelf */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -left-10 w-80 h-64 rounded-full bg-[radial-gradient(circle,rgba(255,230,170,0.22)_0%,rgba(230,175,92,0.08)_45%,transparent_72%)] z-10"
              />

              <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_168px]">
                {/* ========== MAIN WIDE BOOK BAYS (Top & Bottom Shelves) ========== */}
                <div className="sm:border-r-2 sm:border-[#B98B4D]/70 flex flex-col">
                  {/* TOP SHELF: Warm cream, ivory, sandstone & caramel interactive books */}
                  <div className="relative h-[168px] sm:h-[188px] px-3 sm:px-5 pt-5 pb-0 flex items-end gap-[3px] border-b-2 border-[#B98B4D]/75 bg-gradient-to-b from-[#06070C] via-[#0B0D16] to-[#12131C]">
                    {TOP_SHELF_BOOKS.map((book) => {
                      const isSelected = activeTopic === book.topic;
                      return (
                        <button
                          key={book.id}
                          type="button"
                          onClick={() => setActiveTopic(book.topic)}
                          onMouseEnter={() => setActiveTopic(book.topic)}
                          aria-pressed={isSelected}
                          aria-label={`${book.spine} — show ${ABOUT_TOPICS[book.topic].label}`}
                          style={{
                            height: `${book.heightPct}%`,
                            background: book.bg,
                            color: book.text,
                          }}
                          className={`shelf-book group relative flex-1 min-w-0 rounded-t-[2px] border-x border-black/15 flex flex-col items-center justify-between py-2.5 px-0.5 cursor-pointer shadow-[inset_0_2px_4px_rgba(255,255,255,0.45),2px_0_6px_rgba(0,0,0,0.4)] ${
                            isSelected ? 'is-raised' : ''
                          }`}
                        >
                          {/* Tiny decorative top dot & spine lettering */}
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0 opacity-75"
                            style={{ backgroundColor: book.accent }}
                            aria-hidden="true"
                          />
                          <span className="shelf-spine-text text-[8px] sm:text-[9px] font-semibold tracking-[0.18em] leading-none opacity-85 select-none">
                            {book.spine}
                          </span>
                          <span
                            className="w-3/5 h-[1px] opacity-35 shrink-0"
                            style={{ backgroundColor: book.accent }}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* BOTTOM SHELF: Deep espresso, walnut & obsidian leather-bound books */}
                  <div className="relative h-[156px] sm:h-[172px] px-3 sm:px-5 pt-4 pb-0 flex items-end gap-[3px] bg-gradient-to-b from-[#05060A] via-[#090A12] to-[#101018]">
                    {bottomShelfItems.map((item) => {
                      const isExternal = Boolean(
                        item.href && item.href.startsWith('http'),
                      );
                      return (
                        <a
                          key={item.id}
                          href={item.href || '#work'}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                          title={
                            isExternal
                              ? `Open ${item.fullName}`
                              : item.fullName
                          }
                          style={{
                            height: `${item.heightPct}%`,
                            background: item.bg,
                          }}
                          className="shelf-book relative flex-1 min-w-0 rounded-t-[2px] border-x border-white/[0.05] flex flex-col items-center justify-between py-3 px-0.5 shadow-[inset_0_1px_0_rgba(212,164,90,0.22),2px_0_8px_rgba(0,0,0,0.65)]"
                        >
                          {/* Subtle antique gold-foil top band */}
                          <span
                            className="w-4/5 h-[1.5px] bg-[#C99A58]/45 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="shelf-spine-text text-[7.5px] sm:text-[8.5px] font-medium tracking-[0.15em] text-[#D8B98A]/75 leading-none select-none">
                            {item.label}
                          </span>
                          {/* Gold-foil lower trim bands */}
                          <span
                            className="flex flex-col gap-[3px] w-4/5 items-center shrink-0"
                            aria-hidden="true"
                          >
                            <span className="w-full h-[1px] bg-[#C99A58]/40" />
                            <span className="w-full h-[1px] bg-[#C99A58]/30" />
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </div>

                {/* ========== RIGHT CURATED CUBBIES (Framed Star Print + Miniature Brass Globe) ========== */}
                <div className="hidden sm:flex flex-col bg-[#070910]">
                  {/* Upper-Right Cubby: White-matted framed minimalist constellation art */}
                  <div className="h-[188px] border-b-2 border-[#B98B4D]/75 flex items-end justify-center pb-0 pt-5 px-5 bg-gradient-to-b from-[#05060B] to-[#0C0E18]">
                    <div className="w-[104px] h-[142px] bg-[#F3EFE8] p-[8px] shadow-[0_8px_22px_rgba(0,0,0,0.75)] flex flex-col">
                      <div className="flex-1 bg-[#121224] flex items-center justify-center">
                        <svg
                          viewBox="0 0 80 100"
                          className="w-full h-full p-2.5"
                          aria-hidden="true"
                        >
                          <path
                            d="M 24 22 L 42 42 L 58 26 M 42 42 L 38 58 L 28 78 M 38 58 L 54 80"
                            stroke="#DCD8F0"
                            strokeWidth="1"
                            strokeOpacity="0.65"
                            fill="none"
                          />
                          {[
                            [24, 22, 1.8],
                            [58, 26, 1.8],
                            [42, 42, 2.2],
                            [38, 58, 1.6],
                            [28, 78, 1.8],
                            [54, 80, 1.8],
                          ].map(([x, y, r], i) => (
                            <circle key={i} cx={x} cy={y} r={r} fill="#FFFFFF" />
                          ))}
                        </svg>
                      </div>
                      <div className="h-3 flex items-center justify-center">
                        <span className="w-6 h-[1.5px] bg-[#121224]/30 rounded-full" />
                      </div>
                    </div>
                  </div>

                  {/* Lower-Right Cubby: Antique Brass Miniature Tabletop Globe on Stacked Hardcovers */}
                  <div className="h-[172px] flex flex-col items-center justify-end pb-0 px-4 bg-gradient-to-b from-[#05060B] to-[#0B0D16]">
                    {/* Miniature Brass Globe */}
                    <svg
                      viewBox="0 0 110 112"
                      className="w-[88px] h-[90px] -mb-0.5"
                      aria-hidden="true"
                    >
                      <defs>
                        <radialGradient id="brassSphere" cx="38%" cy="32%" r="64%">
                          <stop offset="0%" stopColor="#F8DCA2" />
                          <stop offset="45%" stopColor="#B8833D" />
                          <stop offset="85%" stopColor="#583B19" />
                          <stop offset="100%" stopColor="#26170A" />
                        </radialGradient>
                      </defs>
                      {/* Brass meridian C-arm */}
                      <path
                        d="M 55 18 A 34 34 0 1 0 55 86"
                        stroke="#C99650"
                        strokeWidth="2.6"
                        fill="none"
                      />
                      {/* Sphere */}
                      <circle cx="55" cy="52" r="26" fill="url(#brassSphere)" />
                      {/* Stand stem & base */}
                      <line
                        x1="55"
                        y1="86"
                        x2="55"
                        y2="102"
                        stroke="#B88642"
                        strokeWidth="3"
                      />
                      <ellipse cx="55" cy="104" rx="22" ry="4" fill="#9A6D32" />
                    </svg>

                    {/* Two stacked dark hardcover books under the brass globe */}
                    <div className="w-[122px] h-[14px] rounded-[2px] bg-gradient-to-r from-[#232536] via-[#1B1D2C] to-[#121420] border-t border-white/10" />
                    <div className="w-[132px] h-[16px] rounded-[2px] bg-gradient-to-r from-[#1A1C2A] via-[#151722] to-[#0E1018] border-t border-[#C99650]/25" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ==================== NAVEENA'S EXACT ABOUT DETAILS (Synced with Top-Shelf Books) ==================== */}
        <dl className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {(['education', 'experience', 'focus'] as AboutTopicId[]).map(
            (topicId) => {
              const info = ABOUT_TOPICS[topicId];
              const isSelected = activeTopic === topicId;
              return (
                <div
                  key={topicId}
                  onMouseEnter={() => setActiveTopic(topicId)}
                  onClick={() => setActiveTopic(topicId)}
                  className={`rounded-2xl p-6 transition-colors border cursor-pointer backdrop-blur-md ${
                    isSelected
                      ? 'bg-[#171625]/82 border-[#D4A45A]/75 shadow-[0_12px_36px_rgba(0,0,0,0.5)]'
                      : 'bg-[#121122]/68 border-[#2E2860]/85 hover:border-[#B98B4D]/55'
                  }`}
                >
                  <dt className="inline-flex items-center gap-2 text-sm font-semibold text-[#F1D294] mb-2">
                    <span
                      className={`w-2 h-2 rounded-full transition-colors ${
                        isSelected ? 'bg-[#FFC24B]' : 'bg-[#A592FF]'
                      }`}
                      aria-hidden="true"
                    />
                    {info.label}
                  </dt>
                  <dd className="text-sm sm:text-base leading-relaxed text-[#F2EFFF]">
                    {info.value}
                  </dd>
                </div>
              );
            },
          )}
        </dl>
      </div>
    </section>
  );
}
