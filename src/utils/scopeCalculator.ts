export type ExecutionTierId = 'sprint' | 'growth' | 'flagship';

export interface ExecutionTier {
  id: ExecutionTierId;
  label: string;
  shortLabel: string;
  summary: string;
  turnaroundNote: string;
}

export interface ScopePillarConfig {
  id: string;
  index: string;
  title: string;
  tagline: string;
  outcomeMetric: string;
  outcomeDetail: string;
  gridSpan: 'wide' | 'medium' | 'standard';
  prices: Record<ExecutionTierId, number>;
  days: Record<ExecutionTierId, number>;
  deliverables: Record<ExecutionTierId, string[]>;
  summaryDeliverables: string[];
}

export interface OutcomeBenefit {
  id: string;
  metric: string;
  metricContext: string;
  title: string;
  description: string;
}

export const EXECUTION_TIERS: ExecutionTier[] = [
  {
    id: 'sprint',
    label: '48h Rapid Sprint',
    shortLabel: '48h Sprint',
    summary: 'Focused 48 hour launch scoped by discipline, starting from ₦360,000.',
    turnaroundNote: '48 hours for 1 pillar',
  },
  {
    id: 'growth',
    label: 'Growth System',
    shortLabel: 'Growth Build',
    summary: 'Expanded multi page architecture built for scaling teams.',
    turnaroundNote: '5 to 10 business days',
  },
  {
    id: 'flagship',
    label: 'Full Flagship',
    shortLabel: 'Flagship',
    summary: 'Complete category authority system with custom automation.',
    turnaroundNote: '2 to 3 weeks',
  },
];

export const SCOPE_PILLARS: ScopePillarConfig[] = [
  {
    id: 'brand-identity',
    index: '01',
    title: 'Brand Identity',
    tagline: 'Distinctive visual identity systems built to command higher pricing from day one.',
    outcomeMetric: '+64% repeat purchase velocity',
    outcomeDetail: 'Measured across consumer and digital flagship rebrands.',
    gridSpan: 'wide',
    prices: {
      sprint: 360_000,
      growth: 684_000,
      flagship: 1_260_000,
    },
    days: {
      sprint: 2,
      growth: 5,
      flagship: 10,
    },
    summaryDeliverables: [
      'Visual Identity Systems',
      'Brand Guidelines & DNA',
      'Editorial Typography',
      'Art Direction & Packaging',
    ],
    deliverables: {
      sprint: [
        'Primary wordmark, logomark, and color hierarchy',
        'Typography system and rapid usage guide',
        'Social launch kit and pitch deck cover templates',
      ],
      growth: [
        'Complete visual identity and scalable submark system',
        'Comprehensive 30 page brand book and tone guide',
        'Packaging direction, stationery, and campaign assets',
      ],
      flagship: [
        'Full brand architecture, verbal identity, and sonic/motion rules',
        'Art direction playbooks for photo, product, and retail',
        'Design token library ready for web and product teams',
      ],
    },
  },
  {
    id: 'web-development',
    index: '02',
    title: 'Web Development',
    tagline: 'Sub second React and Next.js platforms engineered for conversion and organic authority.',
    outcomeMetric: '4.8x blended ROAS builds',
    outcomeDetail: 'Fast loading landing systems with clean technical SEO.',
    gridSpan: 'medium',
    prices: {
      sprint: 612_000,
      growth: 1_188_000,
      flagship: 2_304_000,
    },
    days: {
      sprint: 2,
      growth: 7,
      flagship: 14,
    },
    summaryDeliverables: [
      'React & Next.js Flagships',
      'GSAP & Interactive Motion',
      'Headless Storefronts',
      'High Speed Custom Builds',
    ],
    deliverables: {
      sprint: [
        'Single conversion landing flagship deployed to production',
        'Mobile responsive layout with form and WhatsApp routing',
        'Technical SEO metadata, OpenGraph cards, and analytics',
      ],
      growth: [
        'Multi page custom web application (up to 6 core views)',
        'Choreographed motion transitions and CMS integration',
        'Performance tuning for sub second mobile load speed',
      ],
      flagship: [
        'Full custom headless commerce or SaaS marketing ecosystem',
        'Custom backend APIs, payment integrations, and interactive demos',
        'Security hardening, staging pipeline, and 30 day launch support',
      ],
    },
  },
  {
    id: 'ui-ux-design',
    index: '03',
    title: 'UI/UX Design',
    tagline: 'Clear user journeys and reusable interface tokens that remove checkout friction.',
    outcomeMetric: '2.3x faster user onboarding',
    outcomeDetail: 'Streamlined flows across web and mobile products.',
    gridSpan: 'standard',
    prices: {
      sprint: 432_000,
      growth: 828_000,
      flagship: 1_512_000,
    },
    days: {
      sprint: 2,
      growth: 5,
      flagship: 12,
    },
    summaryDeliverables: [
      'Design Systems & Tokens',
      'Interactive Prototyping',
      'Conversion Architecture',
      'Product Interface Craft',
    ],
    deliverables: {
      sprint: [
        'High fidelity Figma prototype for core conversion flow',
        'Desktop and 390px mobile responsive artboards',
        'Developer ready spacing, color, and type specifications',
      ],
      growth: [
        'Complete product UI redesign across key customer journeys',
        'Reusable Figma component library with interactive states',
        'Usability audit and funnel drop off remediation plan',
      ],
      flagship: [
        'End to end multi platform design system and token governance',
        'Clickable stakeholder prototype with micro interaction specs',
        'Direct design QA alongside engineering through launch',
      ],
    },
  },
  {
    id: 'brand-strategy-marketing',
    index: '04',
    title: 'Brand Strategy & Marketing',
    tagline: 'Sharp market positioning and acquisition funnels built to compound qualified leads.',
    outcomeMetric: '4.4x blended ROAS funnels',
    outcomeDetail: 'Verified across Lagos and international partner campaigns.',
    gridSpan: 'standard',
    prices: {
      sprint: 396_000,
      growth: 756_000,
      flagship: 1_332_000,
    },
    days: {
      sprint: 2,
      growth: 5,
      flagship: 10,
    },
    summaryDeliverables: [
      'Market Positioning',
      '4.4x Blended ROAS Funnels',
      'Growth & Launch Campaigns',
      'Category Narrative Design',
    ],
    deliverables: {
      sprint: [
        'Ideal customer profile, positioning angle, and offer hierarchy',
        'Conversion copywriting blueprint for hero, benefits, and FAQ',
        '30 day launch channel checklist for paid and organic reach',
      ],
      growth: [
        'Full competitive audit, category narrative, and messaging matrix',
        'Paid acquisition funnel structure with ad creative concepts',
        'Analytics attribution setup and weekly KPI scorecard',
      ],
      flagship: [
        'Quarter long go to market playbook across search, social, and email',
        'High intent landing page variants for segmented audiences',
        'Executive review cycles and conversion optimization roadmap',
      ],
    },
  },
  {
    id: 'ai-integration-automation',
    index: '05',
    title: 'AI Integration & Automation',
    tagline: 'Autonomous lead qualification and CRM workflows that answer buyers around the clock.',
    outcomeMetric: '3.6x qualified pipeline speed',
    outcomeDetail: 'Instant response routing across web, email, and WhatsApp.',
    gridSpan: 'standard',
    prices: {
      sprint: 540_000,
      growth: 1_044_000,
      flagship: 1_980_000,
    },
    days: {
      sprint: 2,
      growth: 6,
      flagship: 12,
    },
    summaryDeliverables: [
      'Custom AI Agents & Workflows',
      'CRM & Pipeline Automation',
      'Intelligent Lead Engines',
      'LLM Product Integration',
    ],
    deliverables: {
      sprint: [
        'Automated inquiry capture, qualification, and instant routing',
        'WhatsApp and email follow up workflow wired to your inbox',
        'Structured lead summary alerts delivered in Lagos WAT time',
      ],
      growth: [
        'Custom AI concierge trained on your pricing and service catalog',
        'CRM sync with automated proposal drafting and scheduling',
        'Internal operations automation eliminating manual data entry',
      ],
      flagship: [
        'Production LLM product feature integration with safety guardrails',
        'Multi agent revenue and customer support workflow suite',
        'Team training, monitoring dashboards, and handover docs',
      ],
    },
  },
];

export const OUTCOME_BENEFITS: OutcomeBenefit[] = [
  {
    id: 'rapid-launch',
    metric: '48 Hours',
    metricContext: 'Rapid Sprint window',
    title: 'Ship live systems while competitors are still in discovery calls',
    description:
      'Replace six week agency retainers with a focused 48 hour execution window that puts your upgraded brand or landing flagship in front of paying customers immediately.',
  },
  {
    id: 'roas-architecture',
    metric: '4.4x ROAS',
    metricContext: 'Blended partner average',
    title: 'Every visual decision is engineered to convert traffic into revenue',
    description:
      'Clear offer hierarchy, fast mobile load times, and direct WhatsApp and inbox lead capture work together so every naira spent on marketing returns measurable pipeline.',
  },
  {
    id: 'shipped-products',
    metric: '85+ Shipped',
    metricContext: 'Production launches',
    title: 'Battle tested execution across fintech, commerce, and AI',
    description:
      'Every system ships with clean architecture, responsive mobile ergonomics, and automated lead routing refined across more than 85 live client launches.',
  },
  {
    id: 'direct-execution',
    metric: '98% Retention',
    metricContext: 'Across 85+ shipped products',
    title: 'Direct senior execution led by Michael Okpala in Lagos',
    description:
      'No junior handoffs or communication lag. You collaborate directly with our founder across Brand Identity, Web Engineering, UI/UX, Strategy, and AI Automation.',
  },
];

export interface ScopeEstimate {
  selectedPillars: ScopePillarConfig[];
  tier: ExecutionTier;
  subtotalNgn: number;
  discountPercent: number;
  discountNgn: number;
  totalNgn: number;
  timelineLabel: string;
  deliverablesCount: number;
}

/**
 * Formats an integer Naira amount with the ₦ symbol and comma separators (e.g. ₦360,000).
 */
export function formatNaira(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `₦${safe.toLocaleString('en-NG')}`;
}

/**
 * Calculates multi pillar scope pricing, bundle discount (10% for 2-3 pillars, 15% for 4-5 pillars),
 * and realistic delivery timeline based on selected pillars and execution depth.
 */
export function calculateScopeEstimate(
  selectedIds: string[],
  tierId: ExecutionTierId
): ScopeEstimate {
  const tier = EXECUTION_TIERS.find((t) => t.id === tierId) || EXECUTION_TIERS[0];
  const uniqueIds = Array.from(new Set(selectedIds));
  const selectedPillars = SCOPE_PILLARS.filter((p) => uniqueIds.includes(p.id));

  const subtotalNgn = selectedPillars.reduce((sum, pillar) => sum + pillar.prices[tier.id], 0);
  const count = selectedPillars.length;

  let discountPercent = 0;
  if (count >= 4) {
    discountPercent = 15;
  } else if (count >= 2) {
    discountPercent = 10;
  }

  const discountNgn = Math.round((subtotalNgn * discountPercent) / 100);
  const totalNgn = subtotalNgn - discountNgn;

  let timelineLabel = 'Select a pillar to view timeline';
  if (count === 1 && tier.id === 'sprint') {
    timelineLabel = '48 Hours (Rapid Sprint)';
  } else if (count > 1 && tier.id === 'sprint') {
    const totalDays = 2 + (count - 1) * 2;
    timelineLabel = `${totalDays} Business Days (Parallel Sprint)`;
  } else if (count > 0) {
    const baseDays = Math.max(...selectedPillars.map((p) => p.days[tier.id]));
    const parallelOverhead = (count - 1) * 2;
    const totalDays = baseDays + parallelOverhead;
    timelineLabel = `${totalDays} Business Days`;
  }

  const deliverablesCount = selectedPillars.reduce(
    (sum, pillar) => sum + pillar.deliverables[tier.id].length,
    0
  );

  return {
    selectedPillars,
    tier,
    subtotalNgn,
    discountPercent,
    discountNgn,
    totalNgn,
    timelineLabel,
    deliverablesCount,
  };
}

/**
 * Builds a clean, human readable prefilled inquiry brief from the user's selected scope.
 */
export function buildScopeBriefMessage(estimate: ScopeEstimate): string {
  if (estimate.selectedPillars.length === 0) {
    return 'I would like to discuss a custom 48h Rapid Sprint starting from ₦360,000.';
  }
  const pillarNames = estimate.selectedPillars.map((p) => p.title).join(', ');
  const savingsLine =
    estimate.discountPercent > 0
      ? ` (includes ${estimate.discountPercent}% multi pillar bundle savings of ${formatNaira(estimate.discountNgn)})`
      : '';

  return `Configured Scope: ${estimate.tier.label} covering ${pillarNames}. Estimated starting investment: ${formatNaira(estimate.totalNgn)}${savingsLine}. Target delivery: ${estimate.timelineLabel}. Please share the next available kickoff slot.`;
}
