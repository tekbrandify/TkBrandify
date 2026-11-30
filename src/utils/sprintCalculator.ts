export type SprintTierId = 'rapid-48h' | 'scale-2w' | 'ecosystem-4w';
export type CurrencyCode = 'USD' | 'NGN';

export interface SprintPillarSpec {
  id: string;
  title: string;
  shortLabel: string;
  baseUsd: number;
  baseHours: number;
  roasLiftFactor: number;
  sprintDeliverable: string;
  keyOutputs: string[];
}

export interface SprintTierSpec {
  id: SprintTierId;
  label: string;
  badge: string;
  durationLabel: string;
  multiplier: number;
  description: string;
  milestones: Array<{ step: string; title: string; detail: string }>;
}

export const NGN_EXCHANGE_RATE = 1580;

export const SPRINT_PILLAR_SPECS: SprintPillarSpec[] = [
  {
    id: 'brand-identity',
    title: 'Brand Identity',
    shortLabel: 'Identity',
    baseUsd: 1200,
    baseHours: 14,
    roasLiftFactor: 0.35,
    sprintDeliverable: 'Logo System, Type Scale, Color Architecture & Mini Brand Book',
    keyOutputs: ['Primary & Secondary Marks', 'Editorial Type System', 'Brand Launch Kit'],
  },
  {
    id: 'web-development',
    title: 'Web Development',
    shortLabel: 'Web Build',
    baseUsd: 1800,
    baseHours: 20,
    roasLiftFactor: 0.55,
    sprintDeliverable: 'Production React/Next.js Flagship with GSAP Motion & SEO',
    keyOutputs: ['60fps Interactive Frontend', 'Responsive Mobile Polish', 'Netlify / Edge Deployment'],
  },
  {
    id: 'ui-ux-design',
    title: 'UI/UX Design',
    shortLabel: 'UI/UX',
    baseUsd: 1400,
    baseHours: 16,
    roasLiftFactor: 0.45,
    sprintDeliverable: 'Conversion Wireframes, Interactive Prototype & Design Tokens',
    keyOutputs: ['High-Conversion Flows', 'Component Token Library', 'Interactive Figma Prototype'],
  },
  {
    id: 'brand-strategy',
    title: 'Brand Strategy & Marketing',
    shortLabel: 'Strategy',
    baseUsd: 1100,
    baseHours: 12,
    roasLiftFactor: 0.65,
    sprintDeliverable: 'Positioning Playbook, Offer Hierarchy & 4.4x ROAS Funnel Blueprint',
    keyOutputs: ['Category Narrative', 'Conversion Copywriting', 'Paid Launch Funnel Map'],
  },
  {
    id: 'ai-automation',
    title: 'AI Integration & Automation',
    shortLabel: 'AI Agents',
    baseUsd: 1600,
    baseHours: 16,
    roasLiftFactor: 0.5,
    sprintDeliverable: 'Custom AI Lead Concierge, WhatsApp Routing & CRM Pipeline',
    keyOutputs: ['Automated Lead Qualification', 'WhatsApp & Email Triggers', 'Custom LLM Workflow'],
  },
];

export const SPRINT_TIERS: SprintTierSpec[] = [
  {
    id: 'rapid-48h',
    label: '48h Rapid Sprint',
    badge: 'Flagship Velocity',
    durationLabel: '48 Hours',
    multiplier: 1,
    description:
      'Hyper-focused 48-hour launch window for high-impact landing flagships, identity refreshes, and investor-ready prototypes.',
    milestones: [
      { step: 'Hr 00–08', title: 'Audit & Creative Direction', detail: 'Positioning lock, visual moodboard, and wireframe architecture.' },
      { step: 'Hr 08–24', title: 'High-Craft Design & Copy', detail: 'Full editorial layout, responsive states, and conversion messaging.' },
      { step: 'Hr 24–40', title: 'Engineering & Kinetic Motion', detail: 'Production code, GSAP choreography, and AI/form integrations.' },
      { step: 'Hr 40–48', title: 'QA, Speed Pass & Live Ship', detail: 'Sub-second Lighthouse audit, domain hookup, and live handover.' },
    ],
  },
  {
    id: 'scale-2w',
    label: '2-Week Scale Build',
    badge: 'Most Popular',
    durationLabel: '14 Days',
    multiplier: 1.85,
    description:
      'Multi-page brand flagship, full design system, CMS or headless storefront, and automated lead generation workflows.',
    milestones: [
      { step: 'Days 1–3', title: 'Discovery & Brand DNA', detail: 'Deep competitor audit, messaging hierarchy, and design token foundation.' },
      { step: 'Days 4–7', title: 'Multi-Page UI/UX Systems', detail: 'Desktop & mobile interactive prototypes with stakeholder review.' },
      { step: 'Days 8–12', title: 'Full-Stack Build & AI Ops', detail: 'Custom React/Next.js build, CMS integration, and CRM automation.' },
      { step: 'Days 13–14', title: 'Launch & Attribution Setup', detail: 'Analytics, SEO schema, performance tuning, and team walkthrough.' },
    ],
  },
  {
    id: 'ecosystem-4w',
    label: '4-Week Full Ecosystem',
    badge: 'Enterprise Partner',
    durationLabel: '28 Days',
    multiplier: 3.1,
    description:
      'End-to-end brand transformation, custom web application or e-commerce engine, multi-agent AI ops, and growth launch campaign.',
    milestones: [
      { step: 'Week 1', title: 'Category Strategy & Identity', detail: 'Complete brand book, art direction, and technical architecture.' },
      { step: 'Week 2', title: 'Product & Flagship Design', detail: 'Full component library, product interfaces, and motion prototypes.' },
      { step: 'Week 3', title: 'Engineering & AI Workflows', detail: 'Production web platform, custom APIs, and autonomous AI agents.' },
      { step: 'Week 4', title: 'Rollout & ROAS Optimization', detail: 'Launch campaign assets, A/B telemetry, and 30-day priority support.' },
    ],
  },
];

export interface SprintEstimateResult {
  selectedPillars: SprintPillarSpec[];
  tier: SprintTierSpec;
  minInvestmentUsd: number;
  maxInvestmentUsd: number;
  minInvestmentFormatted: string;
  maxInvestmentFormatted: string;
  estimatedRoas: number;
  projectedMonthlyRevenueLiftFormatted: string;
  deliverables: string[];
  briefSummary: string;
}

export function formatCurrencyAmount(usdAmount: number, currency: CurrencyCode): string {
  if (currency === 'NGN') {
    const ngn = Math.round((usdAmount * NGN_EXCHANGE_RATE) / 50000) * 50000;
    return `₦${ngn.toLocaleString('en-US')}`;
  }
  const roundedUsd = Math.round(usdAmount / 100) * 100;
  return `$${roundedUsd.toLocaleString('en-US')}`;
}

export function calculateSprintEstimate(input: {
  selectedPillarTitles: string[];
  tierId: SprintTierId;
  currency: CurrencyCode;
  monthlyGrowthBudgetUsd: number;
}): SprintEstimateResult {
  const matched = SPRINT_PILLAR_SPECS.filter((p) =>
    input.selectedPillarTitles.includes(p.title)
  );
  const selectedPillars = matched.length > 0 ? matched : [SPRINT_PILLAR_SPECS[1]];
  const tier = SPRINT_TIERS.find((t) => t.id === input.tierId) || SPRINT_TIERS[0];

  const baseSum = selectedPillars.reduce((acc, p) => acc + p.baseUsd, 0);
  // Multi-pillar bundle synergy discount (up to 15%)
  const bundleDiscount = selectedPillars.length >= 3 ? 0.88 : selectedPillars.length === 2 ? 0.94 : 1;
  const rawMin = baseSum * tier.multiplier * bundleDiscount;
  const rawMax = rawMin * 1.25;

  const liftSum = selectedPillars.reduce((acc, p) => acc + p.roasLiftFactor, 0);
  const estimatedRoas = Number(Math.min(5.2, 2.6 + liftSum * 0.92).toFixed(1));

  const safeBudget = Math.max(1000, Math.min(100000, Number(input.monthlyGrowthBudgetUsd) || 5000));
  const projectedLiftUsd = safeBudget * estimatedRoas;

  const minInvestmentFormatted = formatCurrencyAmount(rawMin, input.currency);
  const maxInvestmentFormatted = formatCurrencyAmount(rawMax, input.currency);
  const projectedMonthlyRevenueLiftFormatted = formatCurrencyAmount(projectedLiftUsd, input.currency);

  const deliverables = selectedPillars.map((p) => `${p.title}: ${p.sprintDeliverable}`);

  const briefSummary = [
    `Scope Mode: ${tier.label} (${tier.durationLabel})`,
    `Selected Pillars: ${selectedPillars.map((p) => p.title).join(', ')}`,
    `Estimated Range: ${minInvestmentFormatted} – ${maxInvestmentFormatted} (${input.currency})`,
    `Target Impact: ~${estimatedRoas}x Blended ROAS`,
    `Key Deliverables: ${selectedPillars.map((p) => p.shortLabel).join(' + ')}`,
  ].join('\n');

  return {
    selectedPillars,
    tier,
    minInvestmentUsd: Math.round(rawMin),
    maxInvestmentUsd: Math.round(rawMax),
    minInvestmentFormatted,
    maxInvestmentFormatted,
    estimatedRoas,
    projectedMonthlyRevenueLiftFormatted,
    deliverables,
    briefSummary,
  };
}
