import React, { useId, useState } from 'react';
import { FAQ_LIST, FaqCategory } from '../data/tekbrandifyData';
import CopyWrapper from './CopyWrapper';

const CATEGORIES: FaqCategory[] = ['All', '48h Sprint', 'ROAS & Strategy', 'AI & Engineering'];

export default function FAQSection() {
  const [selectedCategory, setSelectedCategory] = useState<FaqCategory>('All');
  const [openQuestions, setOpenQuestions] = useState<string[]>([FAQ_LIST[0].question]);
  const baseId = useId();

  const filteredFaqs =
    selectedCategory === 'All'
      ? FAQ_LIST
      : FAQ_LIST.filter((item) => item.category === selectedCategory);

  const toggleQuestion = (question: string) => {
    setOpenQuestions((prev) =>
      prev.includes(question) ? prev.filter((q) => q !== question) : [...prev, question]
    );
  };

  const allFilteredOpen =
    filteredFaqs.length > 0 && filteredFaqs.every((item) => openQuestions.includes(item.question));

  const toggleAll = () => {
    if (allFilteredOpen) {
      setOpenQuestions([]);
    } else {
      setOpenQuestions(filteredFaqs.map((item) => item.question));
    }
  };

  return (
    <section
      className="w-full overflow-x-clip py-[8vw] px-[4vw] relative bg-[#070707] text-white max-[1025px]:px-[5vw] max-md:py-16 border-t border-white/10"
      id="faq"
    >
      <div className="max-w-[1040px] mx-auto">
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-widest text-[#F16B0D] mb-2 font-medium">
            Clarity Before Kickoff
          </p>
          <CopyWrapper stagger={0.015}>
            <h2 className="text-[4.6vw] leading-[1.1] text-center max-[1025px]:text-[6.5vw] max-md:text-[9vw]">
              Frequently Asked Questions
            </h2>
          </CopyWrapper>
        </div>

        {/* Interactive Category Filter + Expand All Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div
            role="group"
            aria-label="Filter FAQs by topic"
            className="flex flex-wrap items-center gap-2"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  aria-pressed={active}
                  className={`min-h-[40px] sm:min-h-0 px-4 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#F16B0D] border-[#F16B0D] text-white'
                      : 'bg-[#121212] border-white/15 text-white/75 hover:border-white/40 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={toggleAll}
            className="min-h-[40px] sm:min-h-0 px-1 text-xs text-white/65 hover:text-white underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            {allFilteredOpen ? 'Collapse All' : 'Expand All'}
          </button>
        </div>

        {/* Accessible Accordion List (native <button> trigger + sibling role="region") */}
        <div className="border-t border-white/12">
          {filteredFaqs.map((item, idx) => {
            const isOpen = openQuestions.includes(item.question);
            const triggerId = `${baseId}-btn-${idx}`;
            const panelId = `${baseId}-panel-${idx}`;

            return (
              <div key={item.question} className="border-b border-white/12">
                <h3>
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleQuestion(item.question)}
                    className="w-full py-6 max-md:py-5 flex items-center justify-between gap-6 text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F16B0D] rounded-lg"
                  >
                    <div className="space-y-1">
                      <span className="block text-xs text-[#F16B0D]/90 font-medium">
                        {item.category}
                      </span>
                      <span className="block text-xl max-md:text-base font-normal text-white group-hover:text-white/95">
                        {item.question}
                      </span>
                    </div>

                    <div className="relative shrink-0 size-11 max-md:size-9 rounded-full overflow-hidden flex items-center justify-center border border-white/20">
                      <span className="absolute h-[2px] z-2 w-3.5 rounded-full bg-white" />
                      <span
                        className={`absolute h-[2px] z-2 w-3.5 rounded-full bg-white transition-transform duration-300 ease-out ${
                          isOpen ? 'rotate-0' : 'rotate-90'
                        }`}
                      />
                      <div
                        className={`absolute inset-0 w-full h-full bg-linear-to-r from-[#F16B0D] to-[#E61416] transition-transform duration-300 ease-out origin-center rounded-full ${
                          isOpen ? 'scale-100' : 'scale-0 group-hover:scale-100'
                        }`}
                      />
                    </div>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  hidden={!isOpen}
                  className="pb-6 pr-12 max-md:pr-0"
                >
                  <p className="text-base max-md:text-sm leading-relaxed text-white/75 max-w-3xl">
                    {item.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
