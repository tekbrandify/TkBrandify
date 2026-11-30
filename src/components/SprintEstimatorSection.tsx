import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Clock, SlidersHorizontal, Sparkles } from 'lucide-react';
import {
  calculateSprintEstimate,
  CurrencyCode,
  formatCurrencyAmount,
  SPRINT_PILLAR_SPECS,
  SPRINT_TIERS,
  SprintTierId,
} from '../utils/sprintCalculator';
import CopyWrapper from './CopyWrapper';
import { useGetInTouchModal } from './GetInTouchModal';

export default function SprintEstimatorSection() {
  const { openModal } = useGetInTouchModal();
  const [selectedPillars, setSelectedPillars] = useState<string[]>([
    'Brand Identity',
    'Web Development',
  ]);
  const [tierId, setTierId] = useState<SprintTierId>('rapid-48h');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [monthlyBudgetUsd, setMonthlyBudgetUsd] = useState<number>(8000);
  const [activeMilestoneIdx, setActiveMilestoneIdx] = useState<number>(0);

  const togglePillar = (title: string) => {
    setSelectedPillars((prev) => {
      if (prev.includes(title)) {
        if (prev.length === 1) return prev; // Keep at least 1 pillar active
        return prev.filter((item) => item !== title);
      }
      return [...prev, title];
    });
  };

  const estimate = useMemo(
    () =>
      calculateSprintEstimate({
        selectedPillarTitles: selectedPillars,
        tierId,
        currency,
        monthlyGrowthBudgetUsd: monthlyBudgetUsd,
      }),
    [selectedPillars, tierId, currency, monthlyBudgetUsd]
  );

  const handleLockScope = () => {
    openModal({
      services: estimate.selectedPillars.map((p) => p.title),
      prefillMessage: estimate.briefSummary,
    });
  };

  return (
    <section
      id="sprint-lab"
      className="relative w-screen bg-[#070707] text-white py-[8vw] px-[4vw] max-[1025px]:px-[5vw] max-md:py-16 border-t border-white/10"
    >
      <div className="max-w-[1440px] mx-auto">
        {/* Header Row */}
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10 max-md:mb-8">
          <div className="max-w-2xl">
            <p className="text-xs tracking-widest uppercase text-[#F16B0D] mb-3 font-medium">
              Interactive Scope Configurator
            </p>
            <CopyWrapper stagger={0.015}>
              <h2 className="text-[4.2vw] leading-[1.1] max-[1025px]:text-[6vw] max-md:text-[9vw]">
                Build Your 48h Sprint Blueprint
              </h2>
            </CopyWrapper>
            <p className="mt-4 text-base text-white/75 leading-relaxed max-w-xl">
              Select your target pillars, delivery pace, and currency to inspect live deliverables,
              execution milestones, and projected commercial lift before locking your sprint slot.
            </p>
          </div>

          {/* Currency Switcher */}
          <div
            className="inline-flex items-center p-1 rounded-full bg-[#141414] border border-white/15 shrink-0"
            role="group"
            aria-label="Select currency"
          >
            {(['USD', 'NGN'] as CurrencyCode[]).map((code) => {
              const active = currency === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  aria-pressed={active}
                  className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#F16B0D] text-white'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {code === 'USD' ? 'USD ($)' : 'Naira (₦)'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Split Studio Canvas */}
        <div className="grid grid-cols-12 gap-6 items-start max-[1025px]:grid-cols-1">
          {/* Left Controls Column (7 cols) */}
          <div className="col-span-7 max-[1025px]:col-span-1 space-y-6">
            {/* Step 1: Pillars */}
            <div className="rounded-2xl bg-[#111111] border border-white/12 p-6 max-md:p-5">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h3 className="text-base font-medium text-white">
                  01. Select Service Pillars
                </h3>
                <span className="text-xs text-white/55 tabular-nums">
                  {selectedPillars.length} of {SPRINT_PILLAR_SPECS.length} selected
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
                {SPRINT_PILLAR_SPECS.map((pillar) => {
                  const active = selectedPillars.includes(pillar.title);
                  return (
                    <button
                      key={pillar.id}
                      type="button"
                      onClick={() => togglePillar(pillar.title)}
                      aria-pressed={active}
                      className={`text-left rounded-xl p-4 border transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F16B0D] ${
                        active
                          ? 'bg-[#1D120C] border-[#F16B0D] text-white'
                          : 'bg-[#161616] border-white/10 text-white/80 hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-medium leading-snug">{pillar.title}</span>
                        <span
                          className={`size-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            active ? 'bg-[#F16B0D] text-white' : 'border border-white/25 text-transparent'
                          }`}
                          aria-hidden="true"
                        >
                          <Check size={12} strokeWidth={2.5} />
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-white/60 leading-relaxed">
                        {pillar.sprintDeliverable}
                      </p>
                      <p className="mt-3 text-xs text-[#F16B0D] tabular-nums font-medium">
                        From {formatCurrencyAmount(pillar.baseUsd, currency)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Delivery Velocity */}
            <div className="rounded-2xl bg-[#111111] border border-white/12 p-6 max-md:p-5">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h3 className="text-base font-medium text-white">
                  02. Choose Execution Velocity
                </h3>
                <span className="text-xs text-white/55">Lagos WAT • Global Sync</span>
              </div>

              <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
                {SPRINT_TIERS.map((tier) => {
                  const active = tierId === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => {
                        setTierId(tier.id);
                        setActiveMilestoneIdx(0);
                      }}
                      aria-pressed={active}
                      className={`text-left rounded-xl p-4 border transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F16B0D] ${
                        active
                          ? 'bg-[#1D120C] border-[#F16B0D] text-white'
                          : 'bg-[#161616] border-white/10 text-white/80 hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs text-[#F16B0D] font-medium">
                          {tier.durationLabel}
                        </span>
                        <Clock size={14} className={active ? 'text-[#F16B0D]' : 'text-white/40'} />
                      </div>
                      <div className="text-sm font-medium text-white">{tier.label}</div>
                      <p className="mt-1.5 text-xs text-white/60 leading-relaxed">
                        {tier.badge}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Commercial ROAS Simulator */}
            <div className="rounded-2xl bg-[#111111] border border-white/12 p-6 max-md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal size={16} className="text-[#F16B0D]" />
                  <h3 className="text-base font-medium text-white">
                    03. Monthly Acquisition / Growth Spend
                  </h3>
                </div>
                <span className="text-sm font-medium text-[#F16B0D] tabular-nums">
                  {formatCurrencyAmount(monthlyBudgetUsd, currency)} / mo
                </span>
              </div>

              <input
                type="range"
                min={2000}
                max={40000}
                step={1000}
                value={monthlyBudgetUsd}
                onChange={(e) => setMonthlyBudgetUsd(Number(e.target.value))}
                aria-label="Monthly Growth Spend"
                className="w-full accent-[#F16B0D] cursor-pointer h-2 bg-white/15 rounded-lg"
              />
              <div className="flex justify-between text-xs text-white/45 mt-2 tabular-nums">
                <span>{formatCurrencyAmount(2000, currency)}</span>
                <span>{formatCurrencyAmount(20000, currency)}</span>
                <span>{formatCurrencyAmount(40000, currency)}</span>
              </div>
            </div>
          </div>

          {/* Right Live Blueprint Output Panel (5 cols) */}
          <div className="col-span-5 max-[1025px]:col-span-1 rounded-2xl bg-[#141414] border border-white/15 p-6 max-md:p-5 space-y-6 lg:sticky lg:top-24">
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
              <div>
                <p className="text-xs text-white/55 uppercase tracking-wider">
                  Estimated Investment Range
                </p>
                <p
                  data-testid="sprint-estimate-range"
                  className="mt-1.5 text-3xl max-md:text-2xl font-medium text-white tabular-nums"
                >
                  {estimate.minInvestmentFormatted} – {estimate.maxInvestmentFormatted}
                </p>
                <p className="mt-1 text-xs text-white/60">
                  {estimate.tier.label} · {estimate.tier.durationLabel} · Multi-pillar bundle discount applied
                </p>
              </div>
            </div>

            {/* Live ROAS & Pipeline Projection */}
            <div className="grid grid-cols-2 gap-3 tabular-nums">
              <div className="rounded-xl bg-[#0D0D0D] border border-white/10 p-4">
                <p className="text-xs text-white/55">Projected Blended ROAS</p>
                <p
                  data-testid="sprint-estimated-roas"
                  className="mt-1 text-2xl font-medium text-[#F16B0D]"
                >
                  {estimate.estimatedRoas}x
                </p>
                <p className="text-xs text-white/45 mt-0.5">Benchmark: 4.4x avg</p>
              </div>
              <div className="rounded-xl bg-[#0D0D0D] border border-white/10 p-4">
                <p className="text-xs text-white/55">Est. Monthly Pipeline</p>
                <p className="mt-1 text-2xl font-medium text-white">
                  {estimate.projectedMonthlyRevenueLiftFormatted}
                </p>
                <p className="text-xs text-white/45 mt-0.5">At selected growth spend</p>
              </div>
            </div>

            {/* Interactive Milestone Timeline Stepper */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs uppercase tracking-wider text-white/55">
                  Interactive Execution Roadmap
                </p>
                <span className="text-xs text-white/45">Click phase to inspect</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 mb-3">
                {estimate.tier.milestones.map((m, idx) => {
                  const active = activeMilestoneIdx === idx;
                  return (
                    <button
                      key={m.step}
                      type="button"
                      onClick={() => setActiveMilestoneIdx(idx)}
                      className={`px-2 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
                        active
                          ? 'bg-[#F16B0D] text-white'
                          : 'bg-[#0D0D0D] text-white/65 hover:text-white border border-white/10'
                      }`}
                    >
                      {m.step}
                    </button>
                  );
                })}
              </div>
              {estimate.tier.milestones[activeMilestoneIdx] && (
                <div className="rounded-xl bg-[#0D0D0D] border border-white/10 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-white">
                      {estimate.tier.milestones[activeMilestoneIdx].title}
                    </p>
                    <span className="text-xs text-[#F16B0D] font-mono">
                      {estimate.tier.milestones[activeMilestoneIdx].step}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-white/70 leading-relaxed">
                    {estimate.tier.milestones[activeMilestoneIdx].detail}
                  </p>
                </div>
              )}
            </div>

            {/* Included Deliverables */}
            <div>
              <p className="text-xs uppercase tracking-wider text-white/55 mb-2.5">
                Included Deliverables ({estimate.deliverables.length})
              </p>
              <ul className="space-y-2">
                {estimate.selectedPillars.map((p) => (
                  <li key={p.id} className="text-xs text-white/80 flex items-start gap-2">
                    <Sparkles size={13} className="text-[#F16B0D] shrink-0 mt-0.5" />
                    <span>
                      <strong className="font-medium text-white">{p.title}:</strong>{' '}
                      {p.sprintDeliverable}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Primary Action */}
            <div className="pt-2 space-y-2.5">
              <button
                type="button"
                onClick={handleLockScope}
                className="w-full py-3.5 px-6 rounded-full bg-linear-to-r from-[#F16B0D] to-[#E61416] text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer hover:opacity-95 active:scale-[0.98] transition-all"
              >
                <span>Lock This Scope &amp; Book Sprint</span>
                <ArrowRight size={16} />
              </button>
              <p className="text-center text-xs text-white/50">
                Pre-fills your brief directly for Michael Okpala · Zero obligation
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
