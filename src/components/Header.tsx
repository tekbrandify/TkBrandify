import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Clock, MapPin, Menu, X } from 'lucide-react';
import { formatLagosTime, getLagosTimeParts } from '../utils/copySplitter';
import { useBodyScrollLock } from '../utils/scrollLock';
import TekBrandifyLogo from './TekBrandifyLogo';
import { useGetInTouchModal } from './GetInTouchModal';
import { useLenis } from './LenisProvider';

const NAV_LINKS = [
  { id: 'portfolio', label: 'Work' },
  { id: 'services', label: 'Services' },
  { id: 'scope-explorer', label: 'Scope & Pricing' },
  { id: 'awards', label: 'Awards' },
  { id: 'faq', label: 'FAQ' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clockPopoverOpen, setClockPopoverOpen] = useState(false);

  const clockOffsetRef = useRef<number>(0);
  const pendingScrollIdRef = useRef<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const progressRef = useRef<HTMLDivElement>(null);
  const { openModal } = useGetInTouchModal();
  const lenis = useLenis();

  // Sync authoritative Lagos WAT World Clock from /api/health
  useEffect(() => {
    let active = true;

    const syncAuthoritativeClock = async () => {
      try {
        const t0 = Date.now();
        const res = await fetch('/api/health', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          const t1 = Date.now();
          const rttHalf = Math.round((t1 - t0) / 2);
          if (typeof data?.serverTimeUtcMs === 'number' && active) {
            clockOffsetRef.current = data.serverTimeUtcMs + rttHalf - t1;
            setNowMs(Date.now() + clockOffsetRef.current);
          }
        }
      } catch {
        // Fallback to local system UTC if offline
      }
    };

    syncAuthoritativeClock();
    const interval = window.setInterval(() => {
      setNowMs(Date.now() + clockOffsetRef.current);
    }, 1000);
    const resyncInterval = window.setInterval(syncAuthoritativeClock, 60000);

    return () => {
      active = false;
      window.clearInterval(interval);
      window.clearInterval(resyncInterval);
    };
  }, []);

  // Scroll progress bar (compositor scaleX) + header surface state
  useEffect(() => {
    let rafId = 0;
    const updateScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled(y > 60);
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, y / maxScroll));
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Active section spy via IntersectionObserver
  useEffect(() => {
    const ids = ['hero', ...NAV_LINKS.map((l) => l.id), 'footer'];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: [0.05, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const clockWrapRef = useRef<HTMLDivElement>(null);

  // Close Lagos clock popover on outside click or Escape
  useEffect(() => {
    if (!clockPopoverOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (clockWrapRef.current && !clockWrapRef.current.contains(e.target as Node)) {
        setClockPopoverOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setClockPopoverOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [clockPopoverOpen]);

  // Lock body scroll when mobile menu is open
  useBodyScrollLock(mobileMenuOpen);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      lenis?.start();
    };
  }, [mobileMenuOpen, lenis]);

  const performSectionScroll = useCallback(
    (id: string) => {
      const isHero = id === 'hero';
      const target = document.getElementById(id);
      if (!isHero && !target) return;

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      lenis?.start();

      if (lenis && !prefersReduced) {
        lenis.scrollTo(isHero ? 0 : target!, {
          offset: isHero ? 0 : -20,
          force: true,
        });
        return;
      }

      if (isHero) {
        window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
        return;
      }

      const top = Math.max(0, target!.getBoundingClientRect().top + window.scrollY - 20);
      window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
    },
    [lenis]
  );

  // Execute deferred navigation scroll AFTER mobile menu closes, body scroll lock releases, and Lenis restarts
  useEffect(() => {
    if (mobileMenuOpen || !pendingScrollIdRef.current) return;
    const targetId = pendingScrollIdRef.current;
    pendingScrollIdRef.current = null;

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        performSectionScroll(targetId);
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [mobileMenuOpen, performSectionScroll]);

  const navigateToSection = (id: string) => {
    setClockPopoverOpen(false);
    if (mobileMenuOpen) {
      pendingScrollIdRef.current = id;
      setMobileMenuOpen(false);
      return;
    }
    performSectionScroll(id);
  };

  const lagosParts = getLagosTimeParts(new Date(nowMs));
  const fullLagosClock = formatLagosTime(new Date(nowMs));
  const compactLagosClock = `${lagosParts.hours12}:${lagosParts.minutes} ${lagosParts.ampm} WAT`;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#F16B0D] focus:text-white focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>

      <header
        id="header"
        className={`fixed top-0 left-0 right-0 z-[99] opacity-0 transition-[background-color,backdrop-filter,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? 'bg-[#070707]/88 backdrop-blur-xl border-b border-white/10 py-3 px-[4vw]'
            : 'bg-transparent py-4 lg:py-5 px-[4vw]'
        } max-[1025px]:px-[5vw] max-md:py-3`}
      >
        {/* Compositor-only top scroll progress bar */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-[2px] bg-white/10 overflow-hidden"
        >
          <div
            ref={progressRef}
            className="h-full w-full origin-left bg-linear-to-r from-[#F16B0D] to-[#E61416] will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        {/* Balanced 3-column grid on lg+ guarantees dead-center nav links and symmetrical edges */}
        <div className="w-full flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center gap-4">
          {/* Zone 1 (Left): Brand Wordmark */}
          <div className="flex items-center justify-self-start min-w-0">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                navigateToSection('hero');
              }}
              aria-label="TekBrandify Home"
              className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#F16B0D] rounded-sm"
            >
              <TekBrandifyLogo
                id="header-logo"
                className="w-[168px] xl:w-[180px] max-[1025px]:w-[146px] max-md:w-[132px] h-auto"
              />
            </a>
          </div>

          {/* Zone 2 (Dead Center): Primary Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className={`hidden lg:flex items-center justify-self-center gap-5 xl:gap-7 text-sm font-medium rounded-full px-5 xl:px-6 py-2 transition-[background-color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              scrolled
                ? 'bg-transparent border border-transparent'
                : 'bg-black/25 backdrop-blur-md border border-white/15'
            }`}
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToSection(link.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-[#F16B0D] rounded-sm ${
                    isActive ? 'text-white' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#F16B0D] transition-transform duration-300 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3 (Right): Compact Lagos Clock (xl+) + Primary CTA (sm+) + Mobile Menu (< lg) */}
          <div
            ref={clockWrapRef}
            className="flex items-center justify-end justify-self-end gap-2.5 xl:gap-3 shrink-0 relative"
          >
            <button
              type="button"
              onClick={() => setClockPopoverOpen((prev) => !prev)}
              aria-expanded={clockPopoverOpen}
              aria-label="Live Lagos WAT Time and Studio Details"
              className="hidden xl:inline-flex items-center gap-2 h-10 px-3.5 rounded-full bg-black/25 hover:bg-black/40 backdrop-blur-md border border-white/15 text-xs font-medium text-white/90 tabular-nums whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Clock
                size={13}
                className={`shrink-0 transition-colors ${scrolled ? 'text-[#F16B0D]' : 'text-white/95'}`}
              />
              <span>{compactLagosClock}</span>
            </button>

            {clockPopoverOpen && (
              <div
                role="dialog"
                aria-label="Lagos Studio World Clock"
                className="absolute right-0 top-[calc(100%+12px)] w-80 rounded-2xl bg-[#111111]/95 backdrop-blur-xl border border-white/15 p-4 text-left shadow-2xl z-50"
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                  <div className="flex items-center gap-2 text-xs font-medium text-white">
                    <MapPin size={14} className="text-[#F16B0D]" />
                    <span>Lagos, Nigeria — Studio HQ</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setClockPopoverOpen(false)}
                    aria-label="Close Lagos clock details"
                    className="text-white/50 hover:text-white cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </div>
                <p className="mt-3 text-xs font-mono text-white/90 leading-relaxed tabular-nums">
                  {fullLagosClock}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-white/65 border-t border-white/10 pt-3">
                  <span>Coordinates: 6°27&apos;N / 3°21&apos;E</span>
                  <span>Elevation: 7 m</span>
                  <span>Currency: Naira (NGN)</span>
                  <span>Direct: +234 806 782 0332</span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => openModal()}
              className="hidden sm:inline-flex items-center justify-center gap-2.5 h-10 px-5 rounded-full bg-white hover:bg-[#111111] text-[#111111] hover:text-white border border-white/25 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#F16B0D] focus-visible:outline-offset-2 group"
            >
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[#111111] group-hover:bg-[#F16B0D] transition-colors duration-300 shrink-0"
              />
              <span>Get in Touch</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center size-11 rounded-full bg-black/25 backdrop-blur-md border border-white/20 text-white cursor-pointer hover:bg-black/45 transition-colors shrink-0"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Height Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          data-lenis-prevent=""
          data-lenis-prevent-touch=""
          data-lenis-prevent-wheel=""
          className="fixed inset-0 z-[110] bg-[#070707]/96 backdrop-blur-2xl flex flex-col justify-between overflow-y-auto overscroll-contain touch-pan-y px-[5vw] pt-3 pb-[max(2.5rem,env(safe-area-inset-bottom))] lg:hidden"
        >
          {/* Mirror Top Bar Alignment so Opening/Closing Never Jumps */}
          <div className="flex items-center justify-between gap-4 pb-8">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                navigateToSection('hero');
              }}
              aria-label="TekBrandify Home"
              className="inline-flex items-center shrink-0"
            >
              <TekBrandifyLogo className="w-[146px] max-md:w-[132px] h-auto" />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="size-11 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white cursor-pointer hover:bg-white/20 transition-colors shrink-0"
            >
              <X size={20} />
            </button>
          </div>

          <nav aria-label="Mobile Navigation" className="flex flex-col gap-3">
            {NAV_LINKS.map((link, idx) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigateToSection(link.id);
                }}
                className={`py-2 text-3xl font-medium transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  activeSection === link.id ? 'text-[#F16B0D]' : 'text-white'
                }`}
                style={{ transitionDelay: `${Math.min(idx * 60, 360)}ms` }}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="space-y-4 border-t border-white/15 pt-6 mt-8">
            <p className="text-xs font-mono text-white/70 tabular-nums">{fullLagosClock}</p>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openModal();
              }}
              className="w-full min-h-[48px] py-3.5 px-6 rounded-full bg-linear-to-r from-[#F16B0D] to-[#E61416] text-white text-sm font-medium cursor-pointer"
            >
              Start a 48h Rapid Sprint
            </button>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/70">
              <a href="mailto:support@tekbrandify.com.ng" className="py-1.5 underline">
                support@tekbrandify.com.ng
              </a>
              <a
                href="https://wa.me/2348067820332"
                target="_blank"
                rel="noopener noreferrer"
                className="py-1.5"
              >
                +234 806 782 0332
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
