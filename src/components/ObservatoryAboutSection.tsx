import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  LayoutGrid,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import { PROJECTS } from '../data/projects';

type AboutTopicId = 'education' | 'experience' | 'focus';

interface ShelfVolume {
  id: string;
  num: string;
  spine: string;
  title: string;
  category: string;
  summary: string;
  detail: string;
  note: string;
  bg: string;
  coverBg: string;
  text: string;
  accent: string;
  heightPct: number;
  topic: AboutTopicId;
  plateKind:
    | 'orbit'
    | 'neural'
    | 'campus'
    | 'timeline'
    | 'hackathon'
    | 'code'
    | 'design'
    | 'pulse'
    | 'feedback'
    | 'weather'
    | 'garden';
  liveUrl?: string;
}

const ABOUT_TOPICS: Record<
  AboutTopicId,
  { label: string; value: string; volumeIdx: number }
> = {
  education: {
    label: 'Education',
    value:
      'B.E. in Artificial Intelligence and Machine Learning, Global Academy of Technology, Bengaluru (currently 2nd year).',
    volumeIdx: 0,
  },
  experience: {
    label: 'Experience',
    value: 'Attended the CBC 2.0 hackathon at college level.',
    volumeIdx: 4,
  },
  focus: {
    label: 'Focus',
    value: 'Web development and web design.',
    volumeIdx: 5,
  },
};

const projectUrl = (name: string) =>
  PROJECTS.find((p) => p.name === name)?.liveUrl;

// 11 numbered ivory, cream, champagne & honey-gold Star Atlas Shelf volumes
// — 100% Naveena Kanakannanavar's real About subject (zero unrelated astronomy text)
const SHELF_VOLUMES: ShelfVolume[] = [
  {
    id: 'education',
    num: '01',
    spine: 'EDUCATION',
    title: 'Education',
    category: 'Academic path',
    summary:
      'B.E. in Artificial Intelligence and Machine Learning, Global Academy of Technology, Bengaluru.',
    detail:
      'B.E. in Artificial Intelligence and Machine Learning, Global Academy of Technology, Bengaluru (currently 2nd year).',
    note: 'Balancing engineering coursework with building websites from scratch outside class.',
    bg: 'linear-gradient(90deg, #F3DDA0 0%, #E7CA7E 64%, #CFA953 100%)',
    coverBg: 'linear-gradient(155deg, #F4E1AC 0%, #E5C87D 65%, #D0AF5C 100%)',
    text: '#4B3612',
    accent: '#8D6622',
    heightPct: 97,
    topic: 'education',
    plateKind: 'orbit',
  },
  {
    id: 'aiml',
    num: '02',
    spine: 'AIML',
    title: 'AI & Machine Learning',
    category: 'Degree coursework',
    summary:
      "I'm studying AIML in my second year of engineering in Bengaluru.",
    detail:
      "I'm studying AIML in my second year of engineering. I'm also learning AI and machine learning through my AIML course.",
    note: 'Combining analytical coursework with hands-on web development and visual design.',
    bg: 'linear-gradient(90deg, #FCF9F2 0%, #F2EDE1 70%, #DFD6C5 100%)',
    coverBg: 'linear-gradient(155deg, #FAF6EE 0%, #EFE9DC 68%, #DFD7C8 100%)',
    text: '#473D32',
    accent: '#8C7E6C',
    heightPct: 96,
    topic: 'education',
    plateKind: 'neural',
  },
  {
    id: 'gat',
    num: '03',
    spine: 'GAT BLR',
    title: 'Global Academy of Technology',
    category: 'Bengaluru',
    summary:
      'Second-year engineering student at Global Academy of Technology, Bengaluru.',
    detail:
      'Pursuing B.E. in Artificial Intelligence and Machine Learning at Global Academy of Technology in Bengaluru.',
    note: 'Building practical websites and exploring collaborative college-level hackathons.',
    bg: 'linear-gradient(90deg, #F7F2E8 0%, #EAE2D4 70%, #D6CBB8 100%)',
    coverBg: 'linear-gradient(155deg, #F5EFE4 0%, #E8DFCF 68%, #D8CCB8 100%)',
    text: '#463C32',
    accent: '#857766',
    heightPct: 95,
    topic: 'education',
    plateKind: 'campus',
  },
  {
    id: 'year',
    num: '04',
    spine: '2ND YEAR',
    title: 'Second Year Journey',
    category: 'Milestone',
    summary:
      'Outside class I build websites and design how they look, from a blood donation site to a game.',
    detail:
      "I'm studying AIML in my second year of engineering. Outside class I build websites and design how they look, from a blood donation site to a game.",
    note: 'Seven websites built and published live on GitHub Pages so far.',
    bg: 'linear-gradient(90deg, #F1E9DC 0%, #E3D7C4 70%, #CEBEA6 100%)',
    coverBg: 'linear-gradient(155deg, #EFE6D8 0%, #E1D4C0 68%, #CEBFA7 100%)',
    text: '#46392D',
    accent: '#83705B',
    heightPct: 96,
    topic: 'education',
    plateKind: 'timeline',
  },
  {
    id: 'cbc2',
    num: '05',
    spine: 'CBC 2.0',
    title: 'CBC 2.0 Hackathon',
    category: 'Experience',
    summary: 'Attended the CBC 2.0 hackathon at college level.',
    detail:
      'Attended the CBC 2.0 hackathon at college level — collaborating under real deadlines and shipping working web ideas.',
    note: 'Open to upcoming hackathons, collaborations, and website projects.',
    bg: 'linear-gradient(90deg, #DFA354 0%, #C88B3D 66%, #A66B24 100%)',
    coverBg: 'linear-gradient(155deg, #E2AA5E 0%, #CB8F41 66%, #AB7128 100%)',
    text: '#382208',
    accent: '#5E3B11',
    heightPct: 98,
    topic: 'experience',
    plateKind: 'hackathon',
  },
  {
    id: 'webdev',
    num: '06',
    spine: 'WEB DEV',
    title: 'Web Development',
    category: 'Focus',
    summary:
      'Working websites built from scratch — from a donation site to a feedback tool.',
    detail:
      'Web development: working websites built from scratch. Built across real themes — from a blood donation site and weather monitor to a feedback tool and a game.',
    note: 'Clean structure, responsive layouts, and thoughtful motion from phone to desktop.',
    bg: 'linear-gradient(90deg, #F5EFE6 0%, #E7DFD2 70%, #D3C9B8 100%)',
    coverBg: 'linear-gradient(155deg, #F4EEE5 0%, #E6DDD0 68%, #D4C9B8 100%)',
    text: '#463C34',
    accent: '#817365',
    heightPct: 97,
    topic: 'focus',
    plateKind: 'code',
  },
  {
    id: 'design',
    num: '07',
    spine: 'DESIGN',
    title: 'Web Design',
    category: 'Focus',
    summary:
      'Layouts, colors and type that make a site easy to read and pleasant to use.',
    detail:
      'I build websites and care how they feel — crafting layouts, colors and type that make a site easy to read and pleasant to use.',
    note: 'Focused on visual clarity, atmosphere, and effortless navigation.',
    bg: 'linear-gradient(90deg, #E5E0D8 0%, #D4CDC2 70%, #BEB6A9 100%)',
    coverBg: 'linear-gradient(155deg, #E6E1D9 0%, #D5CEC3 68%, #C0B8AB 100%)',
    text: '#3E3832',
    accent: '#756C63',
    heightPct: 96,
    topic: 'focus',
    plateKind: 'design',
  },
  {
    id: 'lifelink',
    num: '08',
    spine: 'LIFELINK',
    title: 'LifeLink',
    category: 'Website',
    summary: 'A blood donation website built from scratch.',
    detail:
      'LifeLink is a blood donation website crafted to feel clear, welcoming, and practical.',
    note: 'Published live on GitHub Pages.',
    bg: 'linear-gradient(90deg, #ECE3D6 0%, #DED2C2 70%, #C8B9A6 100%)',
    coverBg: 'linear-gradient(155deg, #ECE3D6 0%, #DDD1C1 68%, #C9BAA7 100%)',
    text: '#44392F',
    accent: '#7D6D5D',
    heightPct: 97,
    topic: 'focus',
    plateKind: 'pulse',
    liveUrl: projectUrl('LifeLink'),
  },
  {
    id: 'sentrine',
    num: '09',
    spine: 'SENTRINE',
    title: 'Sentrine',
    category: 'Feedback',
    summary: 'A place to collect customer feedback.',
    detail:
      'Sentrine is a clean web space built to collect and organize customer feedback smoothly.',
    note: 'Published live on GitHub Pages.',
    bg: 'linear-gradient(90deg, #D1934A 0%, #BC7E37 66%, #9A601E 100%)',
    coverBg: 'linear-gradient(155deg, #D79C55 0%, #BF823B 66%, #9E6524 100%)',
    text: '#361F07',
    accent: '#5B360E',
    heightPct: 98,
    topic: 'focus',
    plateKind: 'feedback',
    liveUrl: projectUrl('Sentrine'),
  },
  {
    id: 'weather',
    num: '10',
    spine: 'WEATHER',
    title: 'Weather Monitoring System',
    category: 'System',
    summary: 'A system that monitors the weather.',
    detail:
      'Weather Monitoring System presents weather readings in a clear, readable interface built for quick inspection.',
    note: 'Published live on GitHub Pages.',
    bg: 'linear-gradient(90deg, #EFE8DE 0%, #E0D6C9 70%, #CBC0B1 100%)',
    coverBg: 'linear-gradient(155deg, #EFE8DF 0%, #E1D7CA 68%, #CDC1B2 100%)',
    text: '#433A32',
    accent: '#7D7064',
    heightPct: 97,
    topic: 'focus',
    plateKind: 'weather',
    liveUrl: projectUrl('Weather Monitoring System'),
  },
  {
    id: 'garden',
    num: '11',
    spine: 'GARDEN',
    title: 'Garden City Game',
    category: 'Game',
    summary: 'An interactive browser game project.',
    detail:
      'Garden City Game brings playful interaction and motion directly into the browser.',
    note: 'Published live on GitHub Pages.',
    bg: 'linear-gradient(90deg, #E9DBC9 0%, #D9C7B0 70%, #C2AD93 100%)',
    coverBg: 'linear-gradient(155deg, #EADCC9 0%, #DAC8B1 68%, #C4AF95 100%)',
    text: '#44372B',
    accent: '#7E6953',
    heightPct: 96,
    topic: 'focus',
    plateKind: 'garden',
    liveUrl: projectUrl('Garden City Game'),
  },
];

// Deep espresso, walnut, and obsidian leather volumes for the lower shelf
const DARK_BOOK_STYLES = [
  'linear-gradient(90deg, #272026 0%, #1C171C 72%, #110D11 100%)',
  'linear-gradient(90deg, #3D251C 0%, #2D1A13 72%, #1D100B 100%)',
  'linear-gradient(90deg, #2B1C1B 0%, #1E1313 72%, #120A0A 100%)',
  'linear-gradient(90deg, #222330 0%, #181924 72%, #0E0F17 100%)',
  'linear-gradient(90deg, #35231D 0%, #261813 72%, #180E0B 100%)',
  'linear-gradient(90deg, #241F27 0%, #19151B 72%, #0F0C11 100%)',
  'linear-gradient(90deg, #3C241C 0%, #2C1913 72%, #1B0F0B 100%)',
  'linear-gradient(90deg, #211F28 0%, #17151D 72%, #0D0B11 100%)',
  'linear-gradient(90deg, #33201B 0%, #241612 72%, #160D0A 100%)',
  'linear-gradient(90deg, #26232D 0%, #1B1921 72%, #100E15 100%)',
  'linear-gradient(90deg, #2E1E1B 0%, #211412 72%, #150C0A 100%)',
];

const DARK_BOOK_HEIGHTS = [94, 98, 96, 93, 97, 94, 96, 93, 97, 95, 94];

/**
 * Luminous dark-obsidian fine-art SVG plate tailored to each volume —
 * echoes the glowing celestial plates from the Star Atlas Shelf UI
 * while visualizing Naveena's real engineering, design & project themes.
 */
function VolumePlateArt({
  kind,
  className = 'w-full h-full',
}: {
  kind: ShelfVolume['plateKind'];
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 320 320"
      className={`${className} block`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`plate-glow-${kind}`} cx="50%" cy="48%" r="54%">
          <stop offset="0%" stopColor="#F5D394" stopOpacity="0.46" />
          <stop offset="34%" stopColor="#4669A8" stopOpacity="0.28" />
          <stop offset="72%" stopColor="#0E1830" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#05070D" stopOpacity="1" />
        </radialGradient>
      </defs>

      <rect width="320" height="320" fill={`url(#plate-glow-${kind})`} />

      {/* Subtle fine astronomical coordinate grid hairlines */}
      <g stroke="#E6D5B8" strokeOpacity="0.14" strokeWidth="0.7" fill="none">
        <line x1="160" y1="16" x2="160" y2="304" />
        <line x1="16" y1="160" x2="304" y2="160" />
        <circle cx="160" cy="160" r="118" strokeDasharray="2 5" />
        <circle cx="160" cy="160" r="74" strokeOpacity="0.18" />
      </g>

      {/* Subtle ambient star dust */}
      {[
        [44, 52, 1.2],
        [272, 68, 1.4],
        [86, 254, 1.1],
        [244, 240, 1.3],
        [58, 198, 0.9],
        [264, 142, 1.0],
        [124, 46, 1.0],
        [206, 274, 1.2],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="#FFF4DC" opacity="0.6" />
      ))}

      {/* Volume-specific glowing centerpiece */}
      {(kind === 'orbit' || kind === 'campus') && (
        <g fill="none">
          <ellipse
            cx="160"
            cy="160"
            rx="102"
            ry="38"
            transform="rotate(-24 160 160)"
            stroke="#F5D394"
            strokeWidth="1.4"
            strokeOpacity="0.82"
          />
          <ellipse
            cx="160"
            cy="160"
            rx="84"
            ry="30"
            transform="rotate(28 160 160)"
            stroke="#A8C7FF"
            strokeWidth="1.1"
            strokeOpacity="0.65"
          />
          <circle cx="160" cy="160" r="24" fill="#FFF2D6" fillOpacity="0.9" />
          <circle cx="160" cy="160" r="42" stroke="#FFF2D6" strokeOpacity="0.35" />
          <circle cx="242" cy="126" r="5" fill="#F5D394" />
          <circle cx="88" cy="196" r="4" fill="#A8C7FF" />
        </g>
      )}

      {(kind === 'neural' || kind === 'feedback') && (
        <g>
          <g stroke="#E8C688" strokeOpacity="0.52" strokeWidth="1.1">
            <line x1="88" y1="112" x2="160" y2="88" />
            <line x1="88" y1="112" x2="160" y2="160" />
            <line x1="88" y1="208" x2="160" y2="160" />
            <line x1="88" y1="208" x2="160" y2="232" />
            <line x1="160" y1="88" x2="234" y2="132" />
            <line x1="160" y1="160" x2="234" y2="132" />
            <line x1="160" y1="160" x2="234" y2="190" />
            <line x1="160" y1="232" x2="234" y2="190" />
          </g>
          {[
            [88, 112, 6],
            [88, 208, 6],
            [160, 88, 7],
            [160, 160, 10],
            [160, 232, 7],
            [234, 132, 6.5],
            [234, 190, 6.5],
          ].map(([x, y, r], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={r}
              fill={i === 3 ? '#FFF4D8' : '#E7C07D'}
              stroke="#090D18"
              strokeWidth="2"
            />
          ))}
        </g>
      )}

      {(kind === 'hackathon' || kind === 'timeline') && (
        <g fill="none">
          {[32, 54, 78, 104].map((r, i) => (
            <circle
              key={i}
              cx="160"
              cy="160"
              r={r}
              stroke="#F3CA7F"
              strokeWidth={i === 0 ? 2 : 1.1}
              strokeOpacity={0.85 - i * 0.16}
              strokeDasharray={i % 2 === 1 ? '10 6' : undefined}
            />
          ))}
          <path
            d="M160 88 L174 146 L232 160 L174 174 L160 232 L146 174 L88 160 L146 146 Z"
            fill="#FFF0CE"
            fillOpacity="0.88"
          />
        </g>
      )}

      {(kind === 'code' || kind === 'design') && (
        <g fill="none">
          <rect
            x="84"
            y="84"
            width="152"
            height="152"
            rx="16"
            stroke="#F1D092"
            strokeWidth="1.4"
            strokeOpacity="0.72"
          />
          <rect
            x="104"
            y="104"
            width="112"
            height="112"
            rx="8"
            transform="rotate(15 160 160)"
            stroke="#A4C2FA"
            strokeWidth="1.1"
            strokeOpacity="0.58"
          />
          <path
            d="M132 138 L108 160 L132 182 M188 138 L212 160 L188 182 M168 130 L152 190"
            stroke="#FFF4DC"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {(kind === 'pulse' || kind === 'weather' || kind === 'garden') && (
        <g fill="none">
          <circle
            cx="160"
            cy="160"
            r="88"
            stroke="#F1C980"
            strokeWidth="1.3"
            strokeOpacity="0.65"
          />
          <path
            d="M58 168 Q94 114 130 160 T202 152 T264 162"
            stroke="#FFF2D6"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M72 184 Q112 134 152 178 T248 170"
            stroke="#9BBBF7"
            strokeWidth="1.5"
            strokeOpacity="0.72"
            strokeLinecap="round"
          />
          <circle cx="160" cy="144" r="14" fill="#F6D596" fillOpacity="0.9" />
        </g>
      )}
    </svg>
  );
}

export default function ObservatoryAboutSection() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<AboutTopicId>('education');
  const [viewMode, setViewMode] = useState<'shelf' | 'grid'>('shelf');
  const [zoomed, setZoomed] = useState(false);

  // 3D Star Atlas Book Reader state machine (closed -> pulling -> open -> closing -> closed)
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [bookPhase, setBookPhase] = useState<'closed' | 'pulling' | 'open' | 'closing'>('closed');

  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => clearTimer(), []);

  const openVolume = useCallback((idx: number) => {
    const safeIdx = ((idx % SHELF_VOLUMES.length) + SHELF_VOLUMES.length) % SHELF_VOLUMES.length;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    clearTimer();
    setSelectedTopic(SHELF_VOLUMES[safeIdx].topic);
    setOpenIdx(safeIdx);

    if (reduced) {
      setBookPhase('open');
      return;
    }

    setBookPhase('pulling');
    timerRef.current = window.setTimeout(() => {
      setBookPhase('open');
    }, 430);
  }, []);

  const closeVolume = useCallback(() => {
    if (bookPhase === 'closed' || bookPhase === 'closing') return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    clearTimer();
    if (reduced) {
      setBookPhase('closed');
      setOpenIdx(null);
      return;
    }

    setBookPhase('closing');
    timerRef.current = window.setTimeout(() => {
      setBookPhase('closed');
      setOpenIdx(null);
    }, 430);
  }, [bookPhase]);

  const stepVolume = useCallback(
    (delta: number) => {
      if (openIdx === null) return;
      const next = (openIdx + delta + SHELF_VOLUMES.length) % SHELF_VOLUMES.length;
      setOpenIdx(next);
      setSelectedTopic(SHELF_VOLUMES[next].topic);
    },
    [openIdx],
  );

  // Escape puts the book back; Left/Right flips volumes while open (matches Star Atlas Shelf)
  useEffect(() => {
    if (openIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeVolume();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepVolume(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepVolume(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openIdx, closeVolume, stepVolume]);

  // Fill the 11 dark bottom-shelf spines with Naveena's 7 live projects + 4 craft volumes
  const bottomShelfItems = useMemo(() => {
    const shortSpineLabel = (name: string) => {
      if (name === 'Weather Monitoring System') return 'WEATHER';
      if (name === 'JCB Tracking Point') return 'JCB TRACK';
      if (name === 'Garden City Game') return 'GARDEN';
      return name.toUpperCase();
    };
    return [
      ...PROJECTS.map((p, idx) => ({
        id: `proj-${p.name}`,
        label: shortSpineLabel(p.name),
        fullName: p.name,
        href: p.liveUrl || '#work',
        bg: DARK_BOOK_STYLES[idx % DARK_BOOK_STYLES.length],
        heightPct: DARK_BOOK_HEIGHTS[idx % DARK_BOOK_HEIGHTS.length],
      })),
      {
        id: 'dark-edu',
        label: 'AIML',
        fullName: 'B.E. AIML — Global Academy of Technology',
        href: '#about',
        volumeIdx: 0,
        bg: DARK_BOOK_STYLES[7],
        heightPct: DARK_BOOK_HEIGHTS[7],
      },
      {
        id: 'dark-hack',
        label: 'CBC 2.0',
        fullName: 'CBC 2.0 College Hackathon',
        href: '#about',
        volumeIdx: 4,
        bg: DARK_BOOK_STYLES[8],
        heightPct: DARK_BOOK_HEIGHTS[8],
      },
      {
        id: 'dark-dev',
        label: 'WEB DEV',
        fullName: 'Web Development',
        href: '#services',
        bg: DARK_BOOK_STYLES[9],
        heightPct: DARK_BOOK_HEIGHTS[9],
      },
      {
        id: 'dark-design',
        label: 'DESIGN',
        fullName: 'Web Design',
        href: '#services',
        bg: DARK_BOOK_STYLES[10],
        heightPct: DARK_BOOK_HEIGHTS[10],
      },
    ];
  }, []);

  const activeCaptionVolume =
    hoveredIdx !== null
      ? SHELF_VOLUMES[hoveredIdx]
      : SHELF_VOLUMES[ABOUT_TOPICS[selectedTopic].volumeIdx];

  const openBook = openIdx !== null ? SHELF_VOLUMES[openIdx] : null;

  // Horizontal percentage for positioning the floating preview plate right over the hovered volume
  const hoveredLeftPct =
    hoveredIdx !== null ? ((hoveredIdx + 0.5) / SHELF_VOLUMES.length) * 100 : 50;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative overflow-hidden bg-[#050507] text-[#F5EFE6] py-16 sm:py-24"
    >
      {/* Clean obsidian studio — no busy photo/video background, only the brass lamp's gentle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(52% 44% at 32% 30%, rgba(246,204,132,0.08) 0%, rgba(16,18,28,0.04) 52%, transparent 78%)',
        }}
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-5 sm:px-10">
        {/* ==================== MINIMAL STAR ATLAS SHELF TOP BAR ==================== */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-white/[0.07]">
          {/* Quiet topic quick-filters (Education / Experience / Focus) */}
          <div className="flex items-center gap-5 text-xs sm:text-[13px] tracking-[0.04em]">
            {(['education', 'experience', 'focus'] as AboutTopicId[]).map(
              (topicId) => {
                const isSelected = selectedTopic === topicId;
                return (
                  <button
                    key={topicId}
                    type="button"
                    onClick={() => {
                      setSelectedTopic(topicId);
                      openVolume(ABOUT_TOPICS[topicId].volumeIdx);
                    }}
                    className={`bg-transparent border-0 p-0 cursor-pointer transition-colors ${
                      isSelected
                        ? 'text-[#F5EFE6] font-medium'
                        : 'text-[#F5EFE6]/55 hover:text-[#F5EFE6]'
                    }`}
                  >
                    {ABOUT_TOPICS[topicId].label}
                  </button>
                );
              },
            )}
          </div>

          {/* Right view-mode controls matching Star Atlas Shelf top-right icons */}
          <div className="flex items-center gap-2">
            {viewMode === 'shelf' && (
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-pressed={zoomed}
                title={zoomed ? 'Wide observatory framing' : 'Focus closer on shelf'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] text-[11px] text-[#F5EFE6]/75 hover:text-[#F5EFE6] transition-colors cursor-pointer"
              >
                {zoomed ? (
                  <>
                    <Minimize2 size={13} aria-hidden="true" />
                    <span className="hidden sm:inline">Wide view</span>
                  </>
                ) : (
                  <>
                    <Maximize2 size={13} aria-hidden="true" />
                    <span className="hidden sm:inline">Focus shelf</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              aria-label="Catalog grid view"
              title="Catalog grid view"
              className={`p-2 rounded-md border transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'border-[#D4A45A]/70 bg-[#D4A45A]/15 text-[#F5EFE6]'
                  : 'border-white/10 bg-white/[0.03] text-[#F5EFE6]/60 hover:text-[#F5EFE6]'
              }`}
            >
              <LayoutGrid size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('shelf')}
              aria-pressed={viewMode === 'shelf'}
              aria-label="Bookshelf view"
              title="Bookshelf view"
              className={`p-2 rounded-md border transition-colors cursor-pointer ${
                viewMode === 'shelf'
                  ? 'border-[#D4A45A]/70 bg-[#D4A45A]/15 text-[#F5EFE6]'
                  : 'border-white/10 bg-white/[0.03] text-[#F5EFE6]/60 hover:text-[#F5EFE6]'
              }`}
            >
              <BookOpen size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* ==================== VIEW 1: STAR ATLAS INTERACTIVE 3D BOOKSHELF ==================== */}
        {viewMode === 'shelf' ? (
          <div className="relative mt-10 sm:mt-14">
            <div
              className={`transition-all duration-700 ease-out ${
                openBook ? 'opacity-30 blur-[2px] scale-[0.985]' : 'opacity-100'
              }`}
            >
              <div
                className={`grid grid-cols-1 gap-10 items-center transition-all duration-700 ${
                  zoomed
                    ? 'lg:grid-cols-[0px_minmax(0,1fr)] lg:gap-0'
                    : 'lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10'
                }`}
              >
                {/* LEFT: Circular Brass-Rimmed Night-Sky Moon Porthole (wide framing, hides gracefully in Focus Zoom) */}
                <div
                  className={`flex justify-center transition-all duration-700 overflow-hidden ${
                    zoomed
                      ? 'lg:opacity-0 lg:scale-90 lg:pointer-events-none lg:h-0'
                      : 'opacity-100 scale-100'
                  }`}
                >
                  <div className="observatory-porthole relative w-48 h-48 sm:w-60 sm:h-60 rounded-full p-[10px] sm:p-[12px] shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
                    <svg
                      viewBox="0 0 260 260"
                      className="pointer-events-none absolute inset-0 w-full h-full"
                      aria-hidden="true"
                    >
                      {Array.from({ length: 16 }, (_, i) => {
                        const a = (i / 16) * Math.PI * 2;
                        return (
                          <circle
                            key={i}
                            cx={130 + Math.cos(a) * 124}
                            cy={130 + Math.sin(a) * 124}
                            r="2.1"
                            fill="#C99654"
                            opacity="0.72"
                          />
                        );
                      })}
                    </svg>

                    <div className="relative w-full h-full rounded-full overflow-hidden border border-[#C99654]/45 shadow-[inset_0_10px_28px_rgba(0,0,0,0.9)] bg-gradient-to-b from-[#060C1E] via-[#0F1E42] to-[#172C5C]">
                      <svg
                        viewBox="0 0 240 240"
                        className="w-full h-full block"
                        role="img"
                        aria-label="Circular night sky porthole window with crescent moon and stars"
                      >
                        <defs>
                          <radialGradient id="saMoonGlow" cx="34%" cy="32%" r="28%">
                            <stop offset="0%" stopColor="#FFF5D6" stopOpacity="0.45" />
                            <stop offset="45%" stopColor="#DCE8FF" stopOpacity="0.14" />
                            <stop offset="100%" stopColor="#0E1B3B" stopOpacity="0" />
                          </radialGradient>
                          <mask id="saCrescentMask">
                            <rect width="240" height="240" fill="black" />
                            <circle cx="80" cy="76" r="14" fill="white" />
                            <circle cx="74" cy="71" r="12.5" fill="black" />
                          </mask>
                        </defs>
                        <rect width="240" height="240" fill="url(#saMoonGlow)" />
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
                        ].map(([cx, cy, r, op], idx) => (
                          <circle
                            key={idx}
                            cx={cx}
                            cy={cy}
                            r={r}
                            fill="#F7F4E8"
                            opacity={op}
                            className="observatory-star"
                            style={{ animationDelay: `${idx * 0.42}s` }}
                          />
                        ))}
                        <rect
                          width="240"
                          height="240"
                          fill="#FFF7DF"
                          mask="url(#saCrescentMask)"
                        />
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

                {/* RIGHT / MAIN STAGE: Brass Architect Lamp + Two-Tier Star Atlas Bookshelf */}
                <div className="relative pl-0 sm:pl-20 pt-12 sm:pt-16">
                  {/* Glowing Brushed-Brass Architect Lamp leaning over top-left of the cabinet */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none hidden sm:block absolute -left-2 top-1 bottom-0 w-28 z-20"
                  >
                    <svg
                      viewBox="0 0 120 420"
                      className="w-full h-full overflow-visible"
                      fill="none"
                    >
                      <defs>
                        <linearGradient id="saBrassStem" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#F8DDA3" />
                          <stop offset="50%" stopColor="#BC8A46" />
                          <stop offset="100%" stopColor="#65441E" />
                        </linearGradient>
                        <radialGradient id="saLampBeam" cx="72%" cy="16%" r="72%">
                          <stop offset="0%" stopColor="#FFF8E2" stopOpacity="0.72" />
                          <stop offset="28%" stopColor="#F4C97D" stopOpacity="0.28" />
                          <stop offset="68%" stopColor="#E6B262" stopOpacity="0.06" />
                          <stop offset="100%" stopColor="#E6B262" stopOpacity="0" />
                        </radialGradient>
                      </defs>

                      {/* Warm lamp cone washing diagonally across books 01-05 */}
                      <ellipse cx="112" cy="96" rx="126" ry="96" fill="url(#saLampBeam)" />

                      {/* Articulated brass stand */}
                      <path
                        d="M 54 404 L 40 232 L 16 112 L 82 56"
                        stroke="url(#saBrassStem)"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="40" cy="232" r="3.6" fill="#DAB06A" />
                      <circle cx="16" cy="112" r="3.6" fill="#DAB06A" />

                      {/* Luminous open lamp dome */}
                      <g transform="translate(88, 52) rotate(32)">
                        <path
                          d="M -18 -30 C -6 -36, 18 -27, 25 0 C 18 27, -6 36, -18 30 Z"
                          fill="#211811"
                          stroke="#DEB064"
                          strokeWidth="2.2"
                        />
                        <ellipse cx="5" cy="0" rx="16" ry="27" fill="#FFF9E8" />
                        <ellipse cx="3" cy="0" rx="8" ry="11" fill="#FFFFFF" opacity="0.96" />
                      </g>
                    </svg>
                  </div>

                  {/* Two-Tier Obsidian & Brushed-Brass Bookshelf Cabinet */}
                  <div className="relative rounded-[4px] bg-[#07080D] border-t-[2.5px] border-b-[2.5px] border-[#C59652]/85 shadow-[0_32px_90px_rgba(0,0,0,0.9)]">
                    {/* FLOATING PREVIEW CARD ABOVE SHELF (matches Star Atlas Shelf frame 00:02!) */}
                    {hoveredIdx !== null && !openBook && (
                      <div
                        key={`preview-${SHELF_VOLUMES[hoveredIdx].id}`}
                        aria-hidden="true"
                        style={{
                          left: `clamp(96px, ${hoveredLeftPct * 0.78}%, calc(100% - 220px))`,
                        }}
                        className="sa-preview-card pointer-events-none hidden md:block absolute -top-[108px] w-[176px] h-[112px] z-[4] rounded-[3px] overflow-hidden border border-[#E6C589]/40 shadow-[0_20px_50px_rgba(0,0,0,0.85)] bg-[#070A14]"
                      >
                        <VolumePlateArt kind={SHELF_VOLUMES[hoveredIdx].plateKind} />
                        <div className="absolute inset-x-0 bottom-0 px-2.5 py-1.5 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex items-center justify-between text-[10px] tracking-[0.14em] uppercase text-[#F5E6C8]">
                          <span>{SHELF_VOLUMES[hoveredIdx].num}</span>
                          <span className="truncate ml-2">
                            {SHELF_VOLUMES[hoveredIdx].category}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Warm interior brass-lamp sheen */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-10 -left-8 w-96 h-72 rounded-full bg-[radial-gradient(circle,rgba(255,232,176,0.22)_0%,rgba(225,168,84,0.08)_44%,transparent_72%)] z-[6]"
                    />

                    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_184px]">
                      {/* ========== MAIN WIDE BOOK BAYS (Top 11 Volumes + Bottom 11 Dark Volumes) ========== */}
                      <div className="md:border-r-[2px] md:border-[#C59652]/75 flex flex-col">
                        {/* TOP SHELF: 11 Numbered Ivory/Gold Interactive Star Atlas Volumes */}
                        <div
                          onMouseLeave={() => setHoveredIdx(null)}
                          className="relative h-[204px] sm:h-[238px] px-3 sm:px-6 pt-7 pb-0 flex items-end gap-[3px] sm:gap-[4px] border-b-[2.5px] border-[#C59652]/80 bg-gradient-to-b from-[#040509] via-[#090B12] to-[#11121A]"
                        >
                          {SHELF_VOLUMES.map((vol, idx) => {
                            const isHovered = hoveredIdx === idx;
                            return (
                              <button
                                key={vol.id}
                                type="button"
                                onMouseEnter={() => {
                                  setHoveredIdx(idx);
                                  setSelectedTopic(vol.topic);
                                }}
                                onFocus={() => {
                                  setHoveredIdx(idx);
                                  setSelectedTopic(vol.topic);
                                }}
                                onBlur={() => setHoveredIdx(null)}
                                onClick={() => openVolume(idx)}
                                aria-label={`Open volume ${vol.num}: ${vol.title}`}
                                style={{
                                  height: `${vol.heightPct}%`,
                                  background: vol.bg,
                                  color: vol.text,
                                }}
                                className={`shelf-book group relative flex-1 min-w-0 rounded-t-[2px] border-x border-black/20 flex flex-col items-center justify-start pt-2.5 pb-3 px-0.5 cursor-pointer shadow-[inset_0_2px_4px_rgba(255,255,255,0.52),2px_0_7px_rgba(0,0,0,0.48)] ${
                                  isHovered ? 'is-raised' : ''
                                }`}
                              >
                                {/* Volume number (01..11) */}
                                <span className="text-[10px] sm:text-[13px] font-medium tracking-[0.04em] leading-none opacity-85 select-none">
                                  {vol.num}
                                </span>

                                {/* Tiny 4-point star marker (matches Star Atlas Shelf spines) */}
                                <span
                                  className="my-1.5 text-[7px] leading-none opacity-70 select-none"
                                  style={{ color: vol.accent }}
                                  aria-hidden="true"
                                >
                                  ✦
                                </span>

                                {/* Spaced vertical upright spine title */}
                                <span className="shelf-spine-text text-[7.5px] sm:text-[9px] font-semibold leading-none opacity-85 select-none">
                                  {vol.spine}
                                </span>

                                {/* Subtle bottom hairline */}
                                <span
                                  className="mt-auto w-1/2 h-[1px] opacity-35 shrink-0"
                                  style={{ backgroundColor: vol.accent }}
                                  aria-hidden="true"
                                />
                              </button>
                            );
                          })}
                        </div>

                        {/* BOTTOM SHELF: 11 Deep Espresso/Obsidian Volumes + Floating Foreground Editorial Overlay */}
                        <div className="relative h-[168px] sm:h-[192px] px-3 sm:px-6 pt-5 pb-0 flex items-end gap-[3px] sm:gap-[4px] bg-gradient-to-b from-[#040508] via-[#08090F] to-[#0E0F16]">
                          {bottomShelfItems.map((item) => {
                            const isExternal = item.href.startsWith('http');
                            const linkedVol =
                              'volumeIdx' in item ? item.volumeIdx : undefined;
                            return (
                              <a
                                key={item.id}
                                href={item.href}
                                target={isExternal ? '_blank' : undefined}
                                rel={isExternal ? 'noopener noreferrer' : undefined}
                                onClick={
                                  linkedVol !== undefined
                                    ? (e) => {
                                        e.preventDefault();
                                        openVolume(linkedVol);
                                      }
                                    : undefined
                                }
                                title={
                                  isExternal
                                    ? `Open ${item.fullName}`
                                    : item.fullName
                                }
                                style={{
                                  height: `${item.heightPct}%`,
                                  background: item.bg,
                                }}
                                className="shelf-book-dark relative flex-1 min-w-0 overflow-hidden rounded-t-[2px] border-x border-white/[0.05] flex flex-col items-center justify-between py-2.5 px-0.5 shadow-[inset_0_1px_0_rgba(212,164,90,0.22),2px_0_8px_rgba(0,0,0,0.72)]"
                              >
                                <span
                                  className="w-4/5 h-[1.5px] bg-[#C99A58]/40 shrink-0"
                                  aria-hidden="true"
                                />
                                <span className="shelf-spine-text text-[6.5px] sm:text-[7.5px] font-medium text-[#D8B98A]/72 leading-none select-none">
                                  {item.label}
                                </span>
                                <span
                                  className="flex flex-col gap-[3px] w-4/5 items-center shrink-0"
                                  aria-hidden="true"
                                >
                                  <span className="w-full h-[1px] bg-[#C99A58]/35" />
                                  <span className="w-full h-[1px] bg-[#C99A58]/25" />
                                </span>
                              </a>
                            );
                          })}

                          {/* Soft dark gradient over bottom-shelf edge so the floating live caption reads effortlessly (matches 00:02 & 00:06) */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050507] via-[#050507]/82 to-transparent z-[9]"
                          />

                          {/* Live Hovered Volume Caption over lower shelf (echoing Cygnus / Auriga caption bar in 00:02 & 00:06) */}
                          <div
                            key={activeCaptionVolume.id}
                            aria-live="polite"
                            className="sa-caption-in pointer-events-none absolute inset-x-4 sm:inset-x-6 bottom-3.5 z-10 flex items-end justify-between gap-4"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#F6F1E8]">
                                <span>{activeCaptionVolume.title}</span>
                                <span className="text-[11px] text-[#D4A45A]/80 font-normal">
                                  {activeCaptionVolume.num} · {activeCaptionVolume.category}
                                </span>
                              </div>
                              <p className="mt-1 text-xs sm:text-[13px] text-[#F5EFE6]/68 truncate sm:whitespace-normal max-w-[54ch]">
                                {activeCaptionVolume.summary}
                              </p>
                            </div>
                            <span className="hidden sm:inline-block shrink-0 text-[11px] tracking-[0.06em] text-[#D4A45A]/85">
                              Click volume to open →
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* ========== RIGHT CURATED CUBBIES (Framed Geometric Print + Brass Globe + Telescope Accent) ========== */}
                      <div className="hidden md:flex flex-col bg-[#06070C]">
                        {/* Upper-Right Cubby: White-matted minimalist geometric print */}
                        <div className="h-[238px] border-b-[2.5px] border-[#C59652]/80 flex items-end justify-center pb-0 pt-6 px-5 bg-gradient-to-b from-[#040509] to-[#0B0D15]">
                          <div className="w-[114px] h-[160px] bg-[#F4F0E9] p-[9px] shadow-[0_10px_28px_rgba(0,0,0,0.85)] flex flex-col">
                            <div className="flex-1 bg-[#101122] flex items-center justify-center">
                              <svg
                                viewBox="0 0 80 100"
                                className="w-full h-full p-2.5"
                                aria-hidden="true"
                              >
                                <path
                                  d="M 24 22 L 42 42 L 58 26 M 42 42 L 38 58 L 28 78 M 38 58 L 54 80"
                                  stroke="#E4DFEE"
                                  strokeWidth="1.05"
                                  strokeOpacity="0.68"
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
                            <div className="h-3.5 flex items-center justify-center">
                              <span className="w-7 h-[1.5px] bg-[#101122]/30 rounded-full" />
                            </div>
                          </div>
                        </div>

                        {/* Lower-Right Cubby: Antique Brass Globe on Stacked Hardcovers */}
                        <div className="relative h-[192px] flex flex-col items-center justify-end pb-0 px-4 bg-gradient-to-b from-[#040509] to-[#0A0C14]">
                          <svg
                            viewBox="0 0 110 112"
                            className="w-[96px] h-[98px] -mb-0.5"
                            aria-hidden="true"
                          >
                            <defs>
                              <radialGradient id="saBrassSphere" cx="38%" cy="32%" r="64%">
                                <stop offset="0%" stopColor="#F9DFA6" />
                                <stop offset="44%" stopColor="#BA853F" />
                                <stop offset="85%" stopColor="#583B19" />
                                <stop offset="100%" stopColor="#241509" />
                              </radialGradient>
                            </defs>
                            <path
                              d="M 55 18 A 34 34 0 1 0 55 86"
                              stroke="#CC9852"
                              strokeWidth="2.6"
                              fill="none"
                            />
                            <circle cx="55" cy="52" r="26" fill="url(#saBrassSphere)" />
                            <line
                              x1="55"
                              y1="86"
                              x2="55"
                              y2="102"
                              stroke="#BA8743"
                              strokeWidth="3"
                            />
                            <ellipse cx="55" cy="104" rx="22" ry="4" fill="#9A6D32" />
                          </svg>

                          <div className="w-[128px] h-[14px] rounded-[2px] bg-gradient-to-r from-[#232536] via-[#1B1D2C] to-[#11131E] border-t border-white/10" />
                          <div className="w-[138px] h-[17px] rounded-[2px] bg-gradient-to-r from-[#1A1C2A] via-[#141621] to-[#0D0F17] border-t border-[#C99650]/25" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ==================== VIEW 2: CATALOG GRID INDEX VIEW ==================== */
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SHELF_VOLUMES.map((vol, idx) => (
              <button
                key={vol.id}
                type="button"
                onClick={() => openVolume(idx)}
                className="group text-left rounded-lg border border-white/[0.08] bg-[#0B0C13] hover:border-[#C59652]/65 p-5 transition-all cursor-pointer flex items-start gap-4"
              >
                <div className="w-16 h-16 rounded-[3px] overflow-hidden shrink-0 border border-white/10">
                  <VolumePlateArt kind={vol.plateKind} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] tracking-[0.14em] uppercase text-[#D4A45A]">
                    {vol.num} · {vol.category}
                  </div>
                  <div className="mt-1 text-base font-medium text-[#F5EFE6] group-hover:text-white">
                    {vol.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#F5EFE6]/65 line-clamp-2">
                    {vol.summary}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ==================== 3D BOOK PULL-OUT & OPEN SPREAD OVERLAY (Frames 00:03 -> 00:04 -> 00:05) ==================== */}
        {openBook && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${openBook.title} open volume`}
            onClick={closeVolume}
            className="sa-book-3d-stage fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-8 bg-black/70 backdrop-blur-[3px]"
          >
            {/* Phase 1 (Pulling out from shelf, frame 00:03) & Phase 3 (Closing back to cover, frame 00:05) */}
            {(bookPhase === 'pulling' || bookPhase === 'closing') && (
              <div
                onClick={(e) => e.stopPropagation()}
                className={`relative flex items-stretch shadow-[0_34px_80px_rgba(0,0,0,0.85)] ${
                  bookPhase === 'pulling'
                    ? 'sa-cover-pulling'
                    : 'sa-cover-closing'
                }`}
              >
                {/* 3D Spine edge (visible as the book rotates in 3D!) */}
                <div
                  style={{
                    background: openBook.bg,
                    color: openBook.text,
                  }}
                  className="w-[44px] sm:w-[54px] h-[340px] sm:h-[430px] rounded-l-[3px] border-r border-black/25 flex flex-col items-center pt-5 pb-4 shadow-[inset_-6px_0_12px_rgba(0,0,0,0.2)]"
                >
                  <span className="text-xs font-medium">{openBook.num}</span>
                  <span
                    className="my-2 text-[8px]"
                    style={{ color: openBook.accent }}
                  >
                    ✦
                  </span>
                  <span className="shelf-spine-text text-[9px] font-semibold">
                    {openBook.spine}
                  </span>
                </div>

                {/* 3D Front Cover */}
                <div
                  style={{
                    background: openBook.coverBg,
                    color: openBook.text,
                  }}
                  className="w-[240px] sm:w-[310px] h-[340px] sm:h-[430px] rounded-r-[4px] p-6 sm:p-8 flex flex-col justify-between shadow-[inset_4px_0_12px_rgba(0,0,0,0.12)]"
                >
                  <div>
                    <div className="text-lg sm:text-2xl font-medium tracking-tight">
                      {openBook.title}
                    </div>
                    <div className="mt-0.5 text-[11px] uppercase tracking-[0.14em] opacity-65">
                      {openBook.num} · {openBook.category}
                    </div>
                  </div>

                  <div className="w-full aspect-square rounded-[2px] overflow-hidden shadow-[0_10px_24px_rgba(0,0,0,0.35)] border border-black/15">
                    <VolumePlateArt kind={openBook.plateKind} />
                  </div>

                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] opacity-60">
                    <span>Naveena K.</span>
                    <span>About</span>
                  </div>
                </div>
              </div>
            )}

            {/* Phase 2: Full Open Two-Page Book Spread (Frame 00:04!) */}
            {bookPhase === 'open' && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="sa-spread-open relative w-full max-w-[780px] flex flex-col items-center"
              >
                <div className="relative w-full grid grid-cols-1 sm:grid-cols-2 rounded-[4px] overflow-hidden shadow-[0_36px_100px_rgba(0,0,0,0.92)] border border-white/10">
                  {/* LEFT PAGE: Warm archival paper with miniature plate + Naveena's exact copy */}
                  <div className="sa-spread-left relative bg-[#F4EFE5] text-[#241E18] p-6 sm:p-9 flex flex-col justify-between min-h-[340px] sm:min-h-[450px] shadow-[inset_-18px_0_28px_-14px_rgba(24,16,8,0.22)]">
                    <div>
                      <div className="flex items-center justify-between text-[11px] tracking-[0.14em] uppercase text-[#7B6B58]">
                        <span>{openBook.category}</span>
                        <span>{openBook.num} / 11</span>
                      </div>

                      {/* Framed inset thumbnail plate (echoing top-left plate in frame 00:04) */}
                      <div className="mt-5 w-[124px] h-[124px] sm:w-[144px] sm:h-[144px] rounded-[2px] overflow-hidden border border-black/15 shadow-md">
                        <VolumePlateArt kind={openBook.plateKind} />
                      </div>

                      <h3 className="mt-6 text-xl sm:text-2xl font-semibold tracking-tight text-[#1A1511]">
                        {openBook.title}
                      </h3>

                      <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#3F352C]">
                        {openBook.detail}
                      </p>

                      <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-[#6E5F50]">
                        {openBook.note}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-black/10 flex items-center justify-between gap-3">
                      {openBook.liveUrl ? (
                        <a
                          href={openBook.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#191410] hover:bg-[#34291F] text-[#F5EFE5] text-xs font-medium transition-colors"
                        >
                          <span>Open live website</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-[11px] tracking-[0.1em] uppercase text-[#7B6B58]">
                          Naveena Kanakannanavar
                        </span>
                      )}

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => stepVolume(-1)}
                          aria-label="Previous volume"
                          className="p-1.5 rounded-full border border-black/15 hover:bg-black/10 text-[#241E18] transition-colors cursor-pointer"
                        >
                          <ArrowLeft size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => stepVolume(1)}
                          aria-label="Next volume"
                          className="p-1.5 rounded-full border border-black/15 hover:bg-black/10 text-[#241E18] transition-colors cursor-pointer"
                        >
                          <ArrowRight size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT PAGE: Full-bleed luminous visual plate + floating circular pill (Frame 00:04!) */}
                  <div className="sa-spread-right relative min-h-[260px] sm:min-h-[450px] bg-[#070B16] overflow-hidden shadow-[inset_18px_0_28px_-14px_rgba(0,0,0,0.65)]">
                    <VolumePlateArt kind={openBook.plateKind} />

                    {/* Center circular floating white pill echoing the "Open" lens in frame 00:04 */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      {openBook.liveUrl ? (
                        <a
                          href={openBook.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-[74px] h-[74px] rounded-full bg-white/95 hover:bg-white text-[#12100E] shadow-[0_14px_34px_rgba(0,0,0,0.55)] flex items-center justify-center text-xs font-semibold tracking-[0.03em] hover:scale-105 transition-transform"
                        >
                          Open ↗
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={closeVolume}
                          className="w-[74px] h-[74px] rounded-full bg-white/95 hover:bg-white text-[#12100E] shadow-[0_14px_34px_rgba(0,0,0,0.55)] flex items-center justify-center text-xs font-semibold tracking-[0.03em] hover:scale-105 transition-transform cursor-pointer"
                        >
                          Close
                        </button>
                      )}
                    </div>

                    {/* Top-right close button */}
                    <button
                      type="button"
                      onClick={closeVolume}
                      aria-label="Close book and return to shelf"
                      className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Subtle Star Atlas bottom reading hint (exact feel of frame 00:04) */}
                <p className="mt-4 text-xs tracking-[0.04em] text-[#F5EFE6]/65 text-center">
                  Click outside to close · Esc puts it back · ← / → switch volume
                </p>
              </div>
            )}
          </div>
        )}

        {/* ==================== NAVEENA'S EXACT ABOUT HEADING, BIO & 3 PILLARS ==================== */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.45fr)] gap-8 lg:gap-12 items-start">
          {/* Editorial Title & Exact Bio (matches bottom-left clean light/medium sans display typography of Star Atlas Shelf) */}
          <div>
            <h2
              id="about-heading"
              className="text-3xl sm:text-4xl lg:text-[46px] font-medium leading-[1.06] tracking-[-0.02em] text-[#F8F5EE]"
            >
              I build websites and care how they feel.
            </h2>
            <p className="mt-5 text-base sm:text-[17px] leading-relaxed text-[#F5EFE6]/75 max-w-[48ch]">
              I&apos;m studying AIML in my second year of engineering. Outside
              class I build websites and design how they look, from a blood
              donation site to a game.
            </p>
          </div>

          {/* Education · Experience · Focus Cards (Synced with the Star Atlas Shelf volumes) */}
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
            {(['education', 'experience', 'focus'] as AboutTopicId[]).map(
              (topicId) => {
                const info = ABOUT_TOPICS[topicId];
                const isSelected = selectedTopic === topicId;
                return (
                  <div
                    key={topicId}
                    onMouseEnter={() => setSelectedTopic(topicId)}
                    onClick={() => openVolume(info.volumeIdx)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openVolume(info.volumeIdx);
                      }
                    }}
                    className={`rounded-lg p-5 transition-all border cursor-pointer ${
                      isSelected
                        ? 'bg-[#10121C] border-[#C59652]/75 shadow-[0_14px_36px_rgba(0,0,0,0.6)]'
                        : 'bg-[#090A10] border-white/[0.08] hover:border-[#C59652]/50'
                    }`}
                  >
                    <dt className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.12em] uppercase text-[#E6C589] mb-2.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full transition-colors ${
                          isSelected ? 'bg-[#F3CA7F]' : 'bg-white/35'
                        }`}
                        aria-hidden="true"
                      />
                      {info.label}
                    </dt>
                    <dd className="text-sm leading-relaxed text-[#F5EFE6]/88">
                      {info.value}
                    </dd>
                  </div>
                );
              },
            )}
          </dl>
        </div>
      </div>
    </section>
  );
}
