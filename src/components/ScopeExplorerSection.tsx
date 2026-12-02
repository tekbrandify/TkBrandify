import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CaretDown,
  Check,
  Clock,
  SlidersHorizontal,
  WhatsappLogo,
} from '@phosphor-icons/react';
import {
  EXECUTION_TIERS,
  ExecutionTierId,
  OUTCOME_BENEFITS,
  SCOPE_PILLARS,
  buildScopeBriefMessage,
  calculateScopeEstimate,
  formatNaira,
} from '../utils/scopeCalculator';
import { buildWhatsAppUrl } from '../utils/copySplitter';
import { useGetInTouchModal } from './GetInTouchModal';

interface ScopeExplorerSectionProps {
  selectedPillarIds: string[];
  onTogglePillar: (pillarId: string) => void;
  onSetPillarIds: (pillarIds: string[]) => void;
  inspectedPillarId: string;
  onInspectPillar: (pillarId: string) => void;
}

export default function ScopeExplorerSection({
  selectedPillarIds,
  onTogglePillar,
  onSetPillarIds,
  inspectedPillarId,
  onInspectPillar,
}: ScopeExplorerSectionProps) {
  const [tierId, setTierId] = useState<ExecutionTierId>('sprint');
  const { openModal } = useGetInTouchModal();

  const estimate = useMemo(
    () => calculateScopeEstimate(selectedPillarIds, tierId),
    [selectedPillarIds, tierId]
  );

  const briefSummary = useMemo(() => buildScopeBriefMessage(estimate), [estimate]);

  const whatsappHref = useMemo(
    () =>
      buildWhatsAppUrl({
        services: estimate.selectedPillars.map((p) => p.title),
        message: briefSummary,
      }),
    [estimate.selectedPillars, briefSummary]
  );

  const handleLockScope = () => {
    openModal({
      services:
        estimate.selectedPillars.length > 0
          ? estimate.selectedPillars.map((p) => p.title)
          : ['Brand Identity'],
      presetBrief: briefSummary,
    });
  };

  const applyPreset = (ids: string[], nextTier?: ExecutionTierId) => {
    onSetPillarIds(ids);
    if (ids[0]) {
      onInspectPillar(ids[0]);
    }
    if (nextTier) {
      setTierId(nextTier);
    }
  };

  const activePreset = useMemo(() => {
    if (selectedPillarIds.length === 1 && tierId === 'sprint') return 'starter';
    if (
      selectedPillarIds.length === 2 &&
      selectedPillarIds.includes('brand-identity') &&
      selectedPillarIds.includes('web-development')
    ) {
      return 'duo';
    }
    if (selectedPillarIds.length === SCOPE_PILLARS.length) return 'full';
    return 'custom';
  }, [selectedPillarIds, tierId]);

  return (
    <section
      id="scope-explorer"
      aria-labelledby="outcomes-explorer-heading"
      className="relative w-full bg-[#000000] text-white border-t border-white/10"
    >
      {/* Part 1: Outcome Driven Benefits Band */}
      <div className="w-full py-20 lg:py-24 px-5 sm:px-8 lg:px-[4vw] border-b border-white/10">
        <div className="mx-auto w-full max-w-[1380px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-12 lg:pb-14">
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-[#F16B0D] mb-4">
                Outcome Driven Benefits
              </p>
              <h2
                id="outcomes-explorer-heading"
                className="text-4xl sm:text-5xl font-semibold tracking-tight leading-none text-balance bg-gradient-to-r from-white to-[#9B9B9B] bg-clip-text text-transparent max-w-[680px]"
              >
                Built for Revenue Impact,{' '}
                <br />
                Engineered for Speed
              </h2>
            </div>

            <div className="lg:col-span-5">
              <p className="text-base text-white/75 leading-relaxed text-pretty max-w-[680px]">
                Every pillar is structured around clear commercial deliverables rather than vague
                billable hours. Launch a focused 48 hour sprint or combine multiple pillars into one
                cohesive growth system.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-white/12">
            {OUTCOME_BENEFITS.map((benefit, idx) => (
              <article
                key={benefit.id}
                className={`py-8 lg:py-10 ${
                  idx > 0 ? 'lg:pl-8' : ''
                } ${
                  idx < OUTCOME_BENEFITS.length - 1
                    ? 'border-b lg:border-b-0 lg:border-r border-white/12 lg:pr-8'
                    : ''
                } ${idx % 2 === 0 ? 'sm:pr-6 lg:pr-8' : 'sm:pl-6 lg:pl-8'}`}
              >
                <div className="text-3xl lg:text-4xl font-semibold tracking-tight text-white tabular-nums">
                  {benefit.metric}
                </div>
                <p className="mt-1 text-xs font-medium text-[#F16B0D]">
                  {benefit.metricContext}
                </p>
                <h3 className="mt-5 text-lg font-medium text-white leading-snug text-balance">
                  {benefit.title}
                </h3>
                <p className="mt-3 text-sm text-white/65 leading-relaxed text-pretty">
                  {benefit.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Part 2: Interactive Five Pillar Scope Explorer */}
      <div className="w-full py-20 lg:py-24 px-5 sm:px-8 lg:px-[4vw] bg-[#070707]">
        <div className="mx-auto w-full max-w-[1380px]">
          {/* Explorer Header + Controls Row */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-white/10">
            <div className="max-w-[680px]">
              <p className="text-sm font-medium text-[#F16B0D] mb-3 inline-flex items-center gap-2">
                <SlidersHorizontal size={16} weight="bold" aria-hidden="true" />
                <span>Interactive Five Pillar Scope Explorer</span>
              </p>
              <h3 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-tight text-balance">
                Configure Your Exact Scope and Naira Investment
              </h3>
              <p className="mt-3 text-base text-white/70 leading-relaxed text-pretty">
                Select one or more pillars below and switch execution depth to see live deliverables,
                delivery timelines, and transparent Naira pricing starting from ₦288,000.
              </p>
            </div>

            {/* Execution Depth Segmented Control (strictly single-row on mobile and desktop) */}
            <div className="flex flex-col gap-2.5 w-full sm:w-auto shrink-0">
              <span className="text-xs font-medium text-white/55">Execution Depth</span>
              <div
                role="tablist"
                aria-label="Execution depth tier"
                className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1.5 rounded-xl bg-[#181818] border border-white/12 w-full sm:w-auto"
              >
                {EXECUTION_TIERS.map((tier) => {
                  const isActive = tier.id === tierId;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setTierId(tier.id)}
                      className={`min-h-[44px] sm:min-h-0 px-2 sm:px-3.5 py-2.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold text-center transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16B0D] active:scale-[0.98] ${
                        isActive
                          ? 'bg-[#F16B0D] text-white'
                          : 'text-white/70 hover:text-white hover:bg-[#272727]'
                      }`}
                    >
                      <span className="sm:hidden">{tier.shortLabel}</span>
                      <span className="hidden sm:inline">{tier.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quick Preset Bar */}
          <div className="py-5 flex flex-wrap items-center justify-between gap-4 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-medium text-white/50 mr-1">Quick Presets</span>
              <button
                type="button"
                onClick={() => applyPreset(['brand-identity'], 'sprint')}
                className={`min-h-[40px] sm:min-h-0 px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-semibold border transition-colors duration-300 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16B0D] ${
                  activePreset === 'starter'
                    ? 'bg-white text-[#070707] border-white'
                    : 'bg-[#141414] text-white/75 border-white/15 hover:border-white/35'
                }`}
              >
                Brand Sprint · ₦288,000
              </button>
              <button
                type="button"
                onClick={() => applyPreset(['brand-identity', 'web-development'], 'sprint')}
                className={`min-h-[40px] sm:min-h-0 px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-semibold border transition-colors duration-300 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16B0D] ${
                  activePreset === 'duo'
                    ? 'bg-white text-[#070707] border-white'
                    : 'bg-[#141414] text-white/75 border-white/15 hover:border-white/35'
                }`}
              >
                Launch Duo (10% Off)
              </button>
              <button
                type="button"
                onClick={() =>
                  applyPreset(
                    SCOPE_PILLARS.map((p) => p.id),
                    tierId
                  )
                }
                className={`min-h-[40px] sm:min-h-0 px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-semibold border transition-colors duration-300 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16B0D] ${
                  activePreset === 'full'
                    ? 'bg-white text-[#070707] border-white'
                    : 'bg-[#141414] text-white/75 border-white/15 hover:border-white/35'
                }`}
              >
                All 5 Pillars (15% Off)
              </button>
            </div>

            <p className="text-xs text-white/55 tabular-nums">
              {estimate.tier.summary}
            </p>
          </div>

          {/* Compact Live Estimate Bar for Mobile Users */}
          {estimate.selectedPillars.length > 0 && (
            <div className="mt-5 lg:hidden rounded-xl bg-[#181818] border border-white/15 px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0 tabular-nums">
                <div className="text-xs text-white/60">
                  {estimate.selectedPillars.length} pillar
                  {estimate.selectedPillars.length > 1 ? 's' : ''} · {estimate.tier.shortLabel}
                </div>
                <div className="text-lg font-semibold text-white">
                  {formatNaira(estimate.totalNgn)}
                </div>
              </div>
              <a
                href="#scope-summary"
                className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#F16B0D] text-white text-xs font-semibold inline-flex items-center justify-center whitespace-nowrap shrink-0"
              >
                View Summary
              </a>
            </div>
          )}

          {/* 12-Column Interactive Split: 5 Pillars (Left 7) + Sticky Summary Panel (Right 5) */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left 7 Columns: Five Pillar Selector & Expandable Scope Inspector */}
            <div className="lg:col-span-7 flex flex-col gap-3.5">
              {SCOPE_PILLARS.map((pillar) => {
                const isSelected = selectedPillarIds.includes(pillar.id);
                const isInspected = inspectedPillarId === pillar.id;
                const pillarPrice = pillar.prices[tierId];
                const pillarDays = pillar.days[tierId];
                const tierDeliverables = pillar.deliverables[tierId];

                return (
                  <div
                    key={pillar.id}
                    className={`rounded-2xl border transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isSelected
                        ? 'bg-[#181818] border-[#F16B0D]/70'
                        : 'bg-[#121212] border-white/12 hover:border-white/25'
                    }`}
                  >
                    <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      {/* Primary Select Toggle Button */}
                      <button
                        type="button"
                        onClick={() => {
                          onTogglePillar(pillar.id);
                          onInspectPillar(pillar.id);
                        }}
                        aria-pressed={isSelected}
                        aria-label={`${isSelected ? 'Remove' : 'Add'} ${pillar.title} (${formatNaira(pillarPrice)})`}
                        className="flex items-start gap-3.5 sm:gap-4 text-left flex-1 min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16B0D] rounded-lg"
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 size-6 rounded-md border flex items-center justify-center shrink-0 transition-colors duration-300 ${
                            isSelected
                              ? 'bg-[#F16B0D] border-[#F16B0D] text-white'
                              : 'bg-[#1F1F1F] border-white/25 text-transparent'
                          }`}
                        >
                          <Check size={14} weight="bold" />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-3">
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                              <span className="text-xs font-semibold text-[#F16B0D] tabular-nums">
                                {pillar.index}.
                              </span>
                              <h4 className="text-base sm:text-lg font-semibold text-white leading-snug">
                                {pillar.title}
                              </h4>
                            </div>
                            {/* Mobile inline price on top line for clean full-width readability below */}
                            <span className="sm:hidden text-base font-semibold text-white tabular-nums shrink-0">
                              {formatNaira(pillarPrice)}
                            </span>
                          </div>
                          <p className="mt-1.5 text-sm text-white/65 leading-relaxed">
                            {pillar.tagline}
                          </p>
                          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-white/55 tabular-nums">
                            <span className="text-white/85 font-medium">{pillar.outcomeMetric}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {tierId === 'sprint' ? '48 hours' : `${pillarDays} business days`}
                            </span>
                          </div>
                        </div>
                      </button>

                      {/* Right Price (Desktop) & Deliverables Disclosure Trigger */}
                      <div className="flex sm:flex-col items-center sm:items-end justify-between shrink-0 gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/8">
                        <div className="hidden sm:block text-right tabular-nums">
                          <div className="text-lg sm:text-xl font-semibold text-white">
                            {formatNaira(pillarPrice)}
                          </div>
                          <div className="text-xs text-white/50">
                            {tierId === 'sprint' ? 'Starting sprint' : estimate.tier.shortLabel}
                          </div>
                        </div>

                        <span className="sm:hidden text-xs text-white/50">
                          {tierId === 'sprint' ? 'Starting sprint' : estimate.tier.shortLabel}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            onInspectPillar(isInspected ? '' : pillar.id)
                          }
                          aria-expanded={isInspected}
                          aria-label={`Toggle deliverables for ${pillar.title}`}
                          className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 text-xs font-medium text-white/75 hover:text-white transition-colors cursor-pointer whitespace-nowrap px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-md bg-[#1F1F1F] sm:bg-transparent hover:bg-[#272727] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16B0D]"
                        >
                          <span>{isInspected ? 'Hide scope' : 'View scope'}</span>
                          <CaretDown
                            size={14}
                            weight="bold"
                            aria-hidden="true"
                            className={`transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              isInspected ? 'rotate-180 text-[#F16B0D]' : ''
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Expandable Deliverables Breakdown */}
                    {isInspected && (
                      <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-4 border-t border-white/10">
                        <p className="text-xs font-medium text-white/55 mb-3">
                          Included in {pillar.title} ({estimate.tier.label})
                        </p>
                        <ul className="space-y-2">
                          {tierDeliverables.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 text-sm text-white/85 leading-snug"
                            >
                              <Check
                                size={15}
                                weight="bold"
                                aria-hidden="true"
                                className="mt-0.5 text-[#F16B0D] shrink-0"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right 5 Columns: Sticky Live Scope & Naira Investment Summary */}
            <aside
              id="scope-summary"
              aria-label="Configured scope summary"
              className="lg:col-span-5 lg:sticky lg:top-8 scroll-mt-24 rounded-2xl bg-[#181818] border border-white/15 p-6 lg:p-8"
            >
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/10">
                <div>
                  <h4 className="text-lg font-semibold text-white">Your Configured Scope</h4>
                  <p className="text-xs text-white/55 mt-0.5 tabular-nums">
                    {estimate.selectedPillars.length} of {SCOPE_PILLARS.length} pillars selected ·{' '}
                    {estimate.tier.label}
                  </p>
                </div>
                {estimate.selectedPillars.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onSetPillarIds([])}
                    className="min-h-[36px] text-xs font-medium text-white/55 hover:text-white transition-colors cursor-pointer whitespace-nowrap px-2.5 py-1.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16B0D]"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {estimate.selectedPillars.length === 0 ? (
                /* Composed Empty State */
                <div className="py-10 text-left space-y-5">
                  <p className="text-xl font-semibold text-white">
                    Start building your scope from ₦288,000
                  </p>
                  <p className="text-sm text-white/65 leading-relaxed">
                    Select any pillar to configure a 48 hour Rapid Sprint starting from ₦288,000,
                    or combine two or more pillars to unlock automatic 10% to 15% bundle savings.
                  </p>
                  <button
                    type="button"
                    onClick={() => applyPreset(['brand-identity'], 'sprint')}
                    className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-lg bg-[#F16B0D] hover:bg-[#d95d09] text-white text-sm font-semibold transition-colors duration-300 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16B0D]"
                  >
                    Restore Brand Identity Sprint (₦288,000)
                  </button>
                </div>
              ) : (
                <div className="pt-6 space-y-6">
                  {/* Live Investment Total */}
                  <div>
                    <div className="text-xs font-medium text-white/55">
                      Estimated Starting Investment (NGN)
                    </div>
                    <div
                      data-testid="scope-total-price"
                      className="mt-1.5 text-4xl sm:text-5xl font-semibold tracking-tight text-white tabular-nums"
                    >
                      {formatNaira(estimate.totalNgn)}
                    </div>

                    {estimate.discountPercent > 0 ? (
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs tabular-nums">
                        <span className="text-white/50 line-through">
                          {formatNaira(estimate.subtotalNgn)}
                        </span>
                        <span className="font-semibold text-[#F16B0D]">
                          Save {formatNaira(estimate.discountNgn)} ({estimate.discountPercent}%
                          multi pillar discount)
                        </span>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-white/55">
                        Add a second pillar to unlock 10% bundle savings (15% for 4 to 5 pillars).
                      </p>
                    )}
                  </div>

                  {/* Timeline & Deliverable Count Row */}
                  <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/10 tabular-nums">
                    <div>
                      <div className="text-xs text-white/50 flex items-center gap-1.5">
                        <Clock size={14} weight="bold" aria-hidden="true" />
                        <span>Delivery Window</span>
                      </div>
                      <div
                        data-testid="scope-timeline"
                        className="mt-1 text-sm font-semibold text-white"
                      >
                        {estimate.timelineLabel}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-white/50">Core Deliverables</div>
                      <div className="mt-1 text-sm font-semibold text-white">
                        {estimate.deliverablesCount} Shipped Milestones
                      </div>
                    </div>
                  </div>

                  {/* Selected Pillars Breakdown */}
                  <div className="space-y-3">
                    <div className="text-xs font-medium text-white/55">Selected Pillars</div>
                    <ul className="space-y-2.5">
                      {estimate.selectedPillars.map((pillar) => (
                        <li
                          key={pillar.id}
                          className="flex items-center justify-between gap-3 text-sm tabular-nums"
                        >
                          <span className="text-white/90 truncate">
                            {pillar.index}. {pillar.title}
                          </span>
                          <span className="text-white/65 shrink-0">
                            {formatNaira(pillar.prices[tierId])}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Primary & Secondary CTAs */}
                  <div className="pt-2 space-y-3">
                    <button
                      type="button"
                      onClick={handleLockScope}
                      className="w-full px-5 py-3.5 rounded-lg bg-[#F16B0D] hover:bg-[#d95d09] text-white text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span>Lock This Scope ({formatNaira(estimate.totalNgn)})</span>
                      <ArrowUpRight size={18} weight="bold" aria-hidden="true" />
                    </button>

                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full px-5 py-3 rounded-lg bg-[#272727] hover:bg-[#313131] border border-white/15 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16B0D]"
                    >
                      <WhatsappLogo size={18} weight="bold" aria-hidden="true" />
                      <span>Send Scope to Michael on WhatsApp</span>
                    </a>
                  </div>

                  {/* Calm Risk Reversal Line */}
                  <p className="text-xs text-white/50 leading-relaxed pt-1">
                    No surprise retainers · Milestone sign off before kickoff · Direct Lagos WAT
                    communication via support@tekbrandify.com.ng
                  </p>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
