import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, SlidersHorizontal } from '@phosphor-icons/react';
import { SCOPE_PILLARS, formatNaira } from '../utils/scopeCalculator';
import { usePrefersReducedMotion } from '../utils/usePrefersReducedMotion';
import { useGetInTouchModal } from './GetInTouchModal';
import { useLenis } from './LenisProvider';

interface ServicesSectionProps {
  onSelectPillarForScope?: (pillarId: string) => void;
}

export default function ServicesSection({ onSelectPillarForScope }: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const reducedMotion = usePrefersReducedMotion();
  const { openModal } = useGetInTouchModal();
  const lenis = useLenis();

  useEffect(() => {
    if (reducedMotion) return;
    const cards = cardRefs.current.filter((el): el is HTMLElement => Boolean(el));
    if (cards.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-visible', 'true');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [reducedMotion]);

  const handleConfigureClick = (pillarId: string) => {
    if (onSelectPillarForScope) {
      onSelectPillarForScope(pillarId);
    }
    const target = document.getElementById('scope-explorer');
    if (!target) return;
    if (lenis && !reducedMotion) {
      lenis.start();
      lenis.scrollTo(target, { offset: -20, force: true });
    } else {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="services-heading"
      className="relative w-full bg-[#070707] text-white py-20 lg:py-24 px-5 sm:px-8 lg:px-[4vw] border-t border-white/10"
    >
      <div className="mx-auto w-full max-w-[1380px]">
        {/* Editorial 2-column section header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-12 lg:pb-16 border-b border-white/10">
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-[#F16B0D] mb-4">
              Five Core Capabilities
            </p>
            <h2
              id="services-heading"
              className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-none text-balance bg-gradient-to-r from-white to-[#9B9B9B] bg-clip-text text-transparent max-w-[680px]"
            >
              Systems That Speak{' '}
              <br />
              to Your Market
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-5">
            <p className="text-base text-white/75 leading-relaxed text-pretty max-w-[680px]">
              Led by Michael Okpala in Lagos, TekBrandify® solves commercial bottlenecks with
              precision brand engineering. From distinctive visual identities and fast custom web
              flagships to autonomous AI lead pipelines, every pillar compounds measurable demand.
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/60 tabular-nums">
              <span>5 Integrated Pillars</span>
              <span aria-hidden="true">·</span>
              <span>48h Rapid Sprint</span>
              <span aria-hidden="true">·</span>
              <span className="text-white font-medium">Lagos to Global</span>
            </div>
          </div>
        </div>

        {/* Asymmetric 12-column Architectural Bento Grid */}
        <div className="mt-10 lg:mt-12 grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6">
          {SCOPE_PILLARS.map((pillar, idx) => {
            const colSpanClass =
              pillar.gridSpan === 'wide'
                ? 'md:col-span-12 lg:col-span-7'
                : pillar.gridSpan === 'medium'
                  ? 'md:col-span-12 lg:col-span-5'
                  : 'md:col-span-6 lg:col-span-4';

            const isLeadPillar = idx < 2;

            return (
              <article
                key={pillar.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                data-visible={reducedMotion ? 'true' : undefined}
                className={`${colSpanClass} group relative flex flex-col justify-between rounded-2xl bg-[#141414] hover:bg-[#1C1C1C] border border-white/12 hover:border-white/25 p-6 lg:p-8 transition-[background-color,border-color,transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  reducedMotion
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-8 data-[visible=true]:opacity-100 data-[visible=true]:translate-y-0'
                }`}
                style={{
                  transitionDelay: reducedMotion ? '0ms' : `${idx * 65}ms`,
                }}
              >
                {/* Top metadata bar: clean unboxed editorial index */}
                <div>
                  <div className="flex items-center justify-between gap-3 pb-5 border-b border-white/10">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm tabular-nums min-w-0">
                      <span className="font-semibold text-[#F16B0D]">{pillar.index}.</span>
                      <span className="text-white/55">48h Sprint</span>
                      <span aria-hidden="true" className="text-white/30">·</span>
                      <span className="font-medium text-white/85">
                        From {formatNaira(pillar.prices.sprint)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        openModal({
                          services: [pillar.title],
                          presetBrief: `Interested in a 48h Rapid Sprint for ${pillar.title}.`,
                        })
                      }
                      aria-label={`Book 48h Rapid Sprint for ${pillar.title}`}
                      className="size-11 rounded-full border border-white/20 bg-[#1F1F1F] text-white flex items-center justify-center shrink-0 transition-[background-color,color,transform,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-[#F16B0D] group-hover:border-[#F16B0D] group-hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16B0D] cursor-pointer"
                    >
                      <ArrowUpRight
                        size={18}
                        weight="bold"
                        className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </button>
                  </div>

                  {/* Pillar Headline & Tagline */}
                  <div className="mt-6">
                    <h3
                      className={`${
                        isLeadPillar ? 'text-2xl lg:text-3xl' : 'text-xl lg:text-2xl'
                      } font-semibold tracking-tight text-white leading-tight text-balance`}
                    >
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base text-white/70 leading-relaxed text-pretty max-w-[540px]">
                      {pillar.tagline}
                    </p>
                  </div>

                  {/* Outcome highlight block (consistent vertical stack for crisp alignment across grid) */}
                  <div className="mt-5 pt-4 border-t border-white/8 flex flex-col gap-1 text-sm">
                    <span className="font-semibold text-white tabular-nums">
                      {pillar.outcomeMetric}
                    </span>
                    <span className="text-xs text-white/55 leading-relaxed">
                      {pillar.outcomeDetail}
                    </span>
                  </div>

                  {/* Deliverables list */}
                  <ul
                    className={`mt-5 grid gap-2.5 ${
                      isLeadPillar ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                    }`}
                  >
                    {pillar.summaryDeliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-white/85 leading-snug"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1.5 rounded-full bg-[#F16B0D] shrink-0"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Bottom functional actions */}
                <div className="mt-8 pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleConfigureClick(pillar.id)}
                    className="min-h-[44px] sm:min-h-0 inline-flex items-center justify-center sm:justify-start gap-2 text-sm font-medium text-white/85 hover:text-[#F16B0D] transition-colors duration-300 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16B0D] rounded-md px-1 py-2 sm:py-1"
                  >
                    <SlidersHorizontal size={16} weight="bold" aria-hidden="true" />
                    <span>Explore in Scope Builder</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      openModal({
                        services: [pillar.title],
                        presetBrief: `Interested in a 48h Rapid Sprint for ${pillar.title}.`,
                      })
                    }
                    className="min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 rounded-lg bg-[#272727] hover:bg-white text-white hover:text-[#070707] text-sm font-semibold transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16B0D]"
                  >
                    Book {pillar.index} Sprint
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
