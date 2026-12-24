import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, Infinity, Menu, X } from 'lucide-react';
import { PROJECTS, toProjectSlug } from './data/projects';
import CasebookHeroSection from './components/CasebookHeroSection';
import ObservatoryAboutSection from './components/ObservatoryAboutSection';
import PhosphorWorkSection from './components/PhosphorWorkSection';
import ChaverseServicesSection from './components/ChaverseServicesSection';
import SavarraContactSection from './components/SavarraContactSection';

// Professional studio headshot drawn in slow-motion sketch & revealed in the Page 1 Casebook hero
const HERO_PORTRAIT_SRC = './assets/profile.jpg';

interface NavLinkItem {
  label: string;
  href: string;
  sectionId: string;
  active?: boolean;
  dropdown?: boolean;
}

const navLinks: NavLinkItem[] = [
  { label: 'Home', href: '#home', sectionId: 'home', active: true },
  { label: 'About', href: '#about', sectionId: 'about' },
  { label: 'Work', href: '#work', sectionId: 'work', dropdown: true },
  { label: 'Services', href: '#services', sectionId: 'services' },
  { label: 'Contact', href: '#contact', sectionId: 'contact' },
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [workDropdownOpen, setWorkDropdownOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Track which section is currently in view for the navbar pill highlight
  useEffect(() => {
    const ids = ['home', 'about', 'work', 'services', 'contact'];
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!('IntersectionObserver' in window) || sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // Close menus on Escape or outside click
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setWorkDropdownOpen(false);
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setWorkDropdownOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const scrollToHref = (href: string) => {
    setMenuOpen(false);
    setWorkDropdownOpen(false);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView();
    }
  };

  return (
    <div className="min-h-screen bg-[#130F2E] text-[#F2EFFF]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-black"
      >
        Skip to main content
      </a>

      {/* ==================== FLOATING LIQUID-GLASS NAVBAR ==================== */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-5 sm:px-8 py-4 transition-colors duration-300 ${
          activeSection === 'contact'
            ? 'bg-[#120c07]/60 backdrop-blur-md border-b border-[#f0e2d4]/10'
            : activeSection !== 'home'
              ? 'bg-[#0c0a14]/65 backdrop-blur-md border-b border-white/[0.06]'
              : ''
        }`}
      >
          {/* Logo (left) */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToHref('#home');
            }}
            className="flex items-center gap-2 text-white font-medium text-base tracking-tight"
          >
            <Infinity size={22} strokeWidth={1.5} aria-hidden="true" />
            <span>Naveena K.</span>
          </a>

          {/* Center Nav Pill (desktop) */}
          <div ref={dropdownRef} className="relative hidden md:block">
            <nav
              aria-label="Primary"
              className="liquid-glass flex items-center gap-1 rounded-xl px-2 py-2"
            >
              {navLinks.map((item) => {
                const isActive = activeSection === item.sectionId;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      if (item.dropdown) {
                        setWorkDropdownOpen((prev) => !prev);
                      } else {
                        scrollToHref(item.href);
                      }
                    }}
                    aria-expanded={item.dropdown ? workDropdownOpen : undefined}
                    className={`flex items-center gap-0.5 px-3 py-1.5 rounded-md text-sm transition-colors ${
                      isActive
                        ? 'bg-white/15 text-white'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.dropdown && (
                      <ChevronDown
                        size={13}
                        className={`mt-px transition-transform ${
                          workDropdownOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Work quick-jump glass dropdown */}
            {workDropdownOpen && (
              <div className="liquid-glass absolute left-1/2 top-[calc(100%+10px)] -translate-x-1/2 w-80 rounded-2xl p-2 bg-[#0E0B22]/90 shadow-2xl">
                <button
                  type="button"
                  onClick={() => scrollToHref('#work')}
                  className="flex items-center justify-between w-full px-3 py-2 rounded-lg text-sm font-medium text-white hover:bg-white/10 transition-colors"
                >
                  <span>Seven things I've built</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FFC24B]" />
                </button>
                <div className="my-1 border-t border-white/10" />
                {PROJECTS.map((project) =>
                  project.liveUrl ? (
                    <a
                      key={project.name}
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setWorkDropdownOpen(false)}
                      className="flex items-center justify-between w-full px-3 py-2 rounded-lg text-left text-sm text-white/75 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <span className="truncate pr-2">{project.name}</span>
                      <span className="inline-flex items-center gap-1 text-xs text-white/50 shrink-0">
                        <span>{project.tag}</span>
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </span>
                    </a>
                  ) : (
                    <button
                      key={project.name}
                      type="button"
                      onClick={() =>
                        scrollToHref(`#project-${toProjectSlug(project.name)}`)
                      }
                      className="flex items-center justify-between w-full px-3 py-2 rounded-lg text-left text-sm text-white/75 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <span className="truncate pr-2">{project.name}</span>
                      <span className="text-xs text-white/50 shrink-0">
                        {project.tag}
                      </span>
                    </button>
                  ),
                )}
              </div>
            )}
          </div>

          {/* Right CTAs (desktop) */}
          <div className="hidden md:flex items-center gap-3">
            <a
              href="#work"
              onClick={(e) => {
                e.preventDefault();
                scrollToHref('#work');
              }}
              className="liquid-glass text-white text-sm font-medium px-4 py-2.5 rounded-full hover:bg-white/5 transition-colors"
            >
              See my work
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToHref('#contact');
              }}
              className="bg-white text-black text-sm font-medium px-4 py-2.5 rounded-full hover:bg-white/90 transition-colors"
            >
              Get in touch
            </a>
          </div>

          {/* Mobile Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label="Toggle navigation menu"
            className="md:hidden liquid-glass text-white p-2 rounded-lg"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </header>

        {/* Mobile Menu */}
        {menuOpen && (
          <nav
            id="mobile-menu"
            aria-label="Mobile navigation"
            className="fixed top-[72px] left-4 right-4 z-50 md:hidden liquid-glass rounded-2xl p-4 flex flex-col gap-1 bg-[#0E0B22]/90 shadow-2xl"
          >
            {navLinks.map((item) => {
              const isActive = activeSection === item.sectionId;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => scrollToHref(item.href)}
                  className={`flex items-center justify-between w-full px-4 py-3 rounded-lg text-sm transition-colors ${
                    isActive
                      ? 'bg-white/15 text-white'
                      : 'text-white/75 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.dropdown && (
                    <ChevronDown size={14} aria-hidden="true" />
                  )}
                </button>
              );
            })}

            <div className="flex gap-2 mt-2 pt-3 border-t border-white/10">
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToHref('#work');
                }}
                className="flex-1 text-center liquid-glass text-white text-sm font-medium px-4 py-2.5 rounded-full hover:bg-white/5 transition-colors"
              >
                See my work
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToHref('#contact');
                }}
                className="flex-1 text-center bg-white text-black text-sm font-medium px-4 py-2.5 rounded-full hover:bg-white/90 transition-colors"
              >
                Get in touch
              </a>
            </div>
          </nav>
        )}

        {/* ==================== FIRST PAGE: CASEBOOK 3D HERO + SLOW-MO SKETCH PORTRAIT ==================== */}
      <CasebookHeroSection
        portraitSrc={HERO_PORTRAIT_SRC}
        onNavigateHref={scrollToHref}
      />

      <main id="main">
        {/* ==================== PROJECT NAME STRIP ==================== */}
        <section
          className="project-strip border-y border-[#2E2860] bg-[#1D1845]/75 overflow-hidden py-4"
          aria-label="Selected projects"
        >
          <div className="strip-track">
            <div className="strip-group-primary flex items-center shrink-0">
              {PROJECTS.map((project) => (
                <div key={project.name} className="flex items-center">
                  <a
                    href={
                      project.liveUrl || `#project-${toProjectSlug(project.name)}`
                    }
                    target={project.liveUrl ? '_blank' : undefined}
                    rel={project.liveUrl ? 'noopener noreferrer' : undefined}
                    onClick={
                      project.liveUrl
                        ? undefined
                        : (e) => {
                            e.preventDefault();
                            scrollToHref(
                              `#project-${toProjectSlug(project.name)}`,
                            );
                          }
                    }
                    className="text-base sm:text-lg font-medium tracking-tight text-[#F2EFFF] hover:text-[#A592FF] transition-colors whitespace-nowrap px-1"
                  >
                    {project.name}
                  </a>
                  <span
                    className="strip-dot inline-block w-2 h-2 rounded-full bg-[#FFC24B] mx-5 sm:mx-7 shrink-0"
                    aria-hidden="true"
                  />
                </div>
              ))}
            </div>

            <div
              className="strip-group-duplicate flex items-center shrink-0"
              aria-hidden="true"
            >
              {PROJECTS.map((project) => (
                <div key={`dup-${project.name}`} className="flex items-center">
                  <a
                    href={
                      project.liveUrl || `#project-${toProjectSlug(project.name)}`
                    }
                    target={project.liveUrl ? '_blank' : undefined}
                    rel={project.liveUrl ? 'noopener noreferrer' : undefined}
                    tabIndex={-1}
                    onClick={
                      project.liveUrl
                        ? undefined
                        : (e) => {
                            e.preventDefault();
                            scrollToHref(
                              `#project-${toProjectSlug(project.name)}`,
                            );
                          }
                    }
                    className="text-base sm:text-lg font-medium tracking-tight text-[#F2EFFF] hover:text-[#A592FF] transition-colors whitespace-nowrap px-1"
                  >
                    {project.name}
                  </a>
                  <span
                    className="strip-dot inline-block w-2 h-2 rounded-full bg-[#FFC24B] mx-5 sm:mx-7 shrink-0"
                    aria-hidden="true"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== SECOND PAGE: OBSERVATORY STUDY & BOOKSHELF ABOUT ==================== */}
        <ObservatoryAboutSection />

        {/* ==================== THIRD PAGE: PHOSPHOR RETRO CRT & 3D PC WORK SHOWCASE ==================== */}
        <PhosphorWorkSection />

        {/* ==================== FOURTH PAGE: CHAVERSE TEAHOUSE WALK SERVICES ==================== */}
        <ChaverseServicesSection onNavigateHref={scrollToHref} />

        {/* ==================== LAST PAGE: SAVARRA WEBGL SLAT CONTACT & FOOTER ==================== */}
        <SavarraContactSection />
      </main>
    </div>
  );
}
