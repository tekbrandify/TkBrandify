import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { TESTIMONIALS_LIST } from '../data/tekbrandifyData';
import CopyWrapper from './CopyWrapper';
import { useGetInTouchModal } from './GetInTouchModal';

const AUTO_ADVANCE_MS = 6500;

export default function TestimonialsSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const pointerStartXRef = useRef<number | null>(null);
  const { openCaseStudyById } = useGetInTouchModal();
  const total = TESTIMONIALS_LIST.length;

  const handleNext = useCallback(() => {
    setActiveIdx((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    setActiveIdx((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(handleNext, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [paused, handleNext]);

  const activeItem = TESTIMONIALS_LIST[activeIdx];

  return (
    <section
      className="w-full overflow-x-clip bg-[#070707] py-[8vw] px-[4vw] max-[1025px]:px-[5vw] max-md:py-16 border-t border-white/10"
      id="testimonials"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="max-w-[1200px] mx-auto flex flex-col gap-12 max-md:gap-8">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xs uppercase tracking-widest text-[#F16B0D] mb-2 font-medium">
            Partner Voices · 98% Retention
          </p>
          <CopyWrapper stagger={0.015}>
            <h2 className="text-[4.4vw] leading-[1.12]! text-center max-[1025px]:text-[6.5vw] max-md:text-[9vw]">
              Don&apos;t Take It from Us, Take It from Our Clients
            </h2>
          </CopyWrapper>
        </div>

        <div className="relative pt-10">
          {/* Interactive Avatar Carousel */}
          <div className="flex w-full justify-center items-center absolute top-0 left-1/2 -translate-x-1/2 z-20">
            {TESTIMONIALS_LIST.map((item, idx) => {
              const half = Math.floor(total / 2);
              const mod = (idx - activeIdx + total) % total;
              const offset = mod <= half ? mod : mod - total;
              const isCurrent = offset === 0;

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Show testimonial from ${item.name}`}
                  aria-current={isCurrent ? 'true' : undefined}
                  style={{
                    order: offset,
                    zIndex: isCurrent ? 10 : total - Math.abs(offset),
                    transform: isCurrent ? 'scale(1.35)' : 'scale(0.92)',
                    transition: 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className={`size-16 rounded-full overflow-hidden cursor-pointer max-md:size-12 focus-visible:outline-2 focus-visible:outline-[#F16B0D] ${
                    isCurrent
                      ? 'bg-linear-to-r from-[#F16B0D] to-[#E61416] p-[3px] mx-5 max-md:mx-3 shadow-xl'
                      : `opacity-55 hover:opacity-100 ${offset < 0 ? '-mr-2' : '-ml-2'}`
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    width={120}
                    height={120}
                    className="w-full h-full object-cover object-top rounded-full"
                  />
                </button>
              );
            })}
          </div>

          {/* Interactive Quote Stage (Swipeable + Linked Case Study) */}
          <div
            onPointerDown={(e) => {
              pointerStartXRef.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (pointerStartXRef.current !== null) {
                const deltaX = e.clientX - pointerStartXRef.current;
                if (deltaX > 80) handlePrev();
                else if (deltaX < -80) handleNext();
                pointerStartXRef.current = null;
              }
            }}
            className="relative max-w-4xl mx-auto rounded-3xl border border-white/12 bg-[#111111] px-10 pt-16 pb-10 max-md:px-6 max-md:pt-14 max-md:pb-8 text-center select-none"
          >
            <div className="space-y-1.5">
              <p className="text-2xl max-md:text-xl font-medium text-[#F16B0D]">{activeItem.name}</p>
              <p className="text-sm text-white/75">
                {activeItem.role} ·{' '}
                <span className="text-white font-medium">{activeItem.metric}</span>
              </p>
            </div>

            <blockquote className="mt-6 text-lg max-md:text-base leading-relaxed text-white/85 max-w-2xl mx-auto">
              “{activeItem.quote}”
            </blockquote>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => openCaseStudyById(activeItem.projectId)}
                className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-1.5 px-5 py-2.5 sm:px-4 sm:py-2 rounded-full bg-white/8 hover:bg-[#F16B0D] border border-white/15 hover:border-[#F16B0D] text-xs font-medium text-white transition-colors cursor-pointer"
              >
                <span>Inspect Linked Case Study</span>
                <ArrowUpRight size={14} />
              </button>
            </div>
          </div>

          {/* Controls + Auto-Play Toggle */}
          <div className="flex items-center justify-center gap-3 mt-7">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous testimonial"
              className="size-11 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:bg-[#F16B0D] hover:border-[#F16B0D] transition-colors cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M19 12H5M5 12L12 19M5 12L12 5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume auto-advance' : 'Pause auto-advance'}
              className="px-3.5 h-11 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 flex items-center gap-2 text-xs text-white/75 hover:text-white cursor-pointer transition-colors tabular-nums"
            >
              {paused ? <Play size={13} /> : <Pause size={13} />}
              <span>
                {activeIdx + 1} / {total}
              </span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next testimonial"
              className="size-11 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:bg-[#F16B0D] hover:border-[#F16B0D] transition-colors cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12H19M19 12L12 5M19 12L12 19"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
