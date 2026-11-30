import React from 'react';
import { Rocket, Sparkles, Zap } from 'lucide-react';
import { WHY_WORK_CARDS } from '../data/tekbrandifyData';
import CopyWrapper from './CopyWrapper';

const ACCENT_COLOR = '#F16B0D';

const ICON_MAP = {
  rocket: Rocket,
  sparkles: Sparkles,
  zap: Zap,
};

export default function WhyWorkWithMeSection() {
  return (
    <section
      className="relative w-full overflow-x-clip bg-[#070707] text-white pt-[25vw] pb-[10vw] px-[4vw] max-[1025px]:pt-[65vw] max-[1025px]:px-[5vw] max-md:pb-16"
      id="work-with-me"
    >
      <div className="w-full">
        <div className="text-center mb-[5vw] max-md:mb-10">
          <CopyWrapper stagger={0.015}>
            <h2 className="text-[5.5vw] leading-[1.1] max-[1025px]:text-[7vw] max-md:text-[10vw]">
              Why Work With Me?
            </h2>
          </CopyWrapper>
          <CopyWrapper splitBy="lines">
            <p className="text-[1.25vw] text-white/65 mt-4 max-[1025px]:text-[2.4vw] max-md:text-sm">
              48h Rapid Sprint • 85+ Shipped • 4.4x Blended ROAS • 98% Retention
            </p>
          </CopyWrapper>
        </div>

        <div className="grid grid-cols-3 gap-[2.5vw] max-[1025px]:grid-cols-1 max-[1025px]:gap-6">
          {WHY_WORK_CARDS.map((card) => {
            const IconComponent = ICON_MAP[card.iconName];
            return (
              <div
                key={card.title}
                className="rounded-2xl bg-[#111111] border border-white/10 p-[2.8vw] max-[1025px]:p-8 max-md:p-6 flex flex-col justify-between hover:border-[#F16B0D]/40 transition-colors duration-300"
              >
                <div>
                  <div className="size-14 rounded-2xl bg-[#F16B0D]/12 border border-[#F16B0D]/25 flex items-center justify-center mb-8 max-md:mb-6">
                    <IconComponent size={26} color={ACCENT_COLOR} strokeWidth={1.7} />
                  </div>
                  <h3 className="text-[2vw] leading-[1.2] font-normal text-white mb-4 max-[1025px]:text-[3.5vw] max-md:text-2xl">
                    {card.title}
                  </h3>
                  <p className="text-[1.15vw] leading-[1.6] text-white/70 max-[1025px]:text-[2.2vw] max-md:text-sm">
                    {card.description}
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
