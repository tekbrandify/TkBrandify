import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSprintEstimate,
  formatCurrencyAmount,
  SPRINT_PILLAR_SPECS,
} from './sprintCalculator';

test('formatCurrencyAmount formats USD and NGN cleanly with rounded tiers', () => {
  assert.equal(formatCurrencyAmount(1800, 'USD'), '$1,800');
  assert.equal(formatCurrencyAmount(1000, 'NGN'), '₦1,600,000');
});

test('calculateSprintEstimate applies bundle synergy and tier multiplier accurately', () => {
  const rapidSingle = calculateSprintEstimate({
    selectedPillarTitles: ['Web Development'],
    tierId: 'rapid-48h',
    currency: 'USD',
    monthlyGrowthBudgetUsd: 5000,
  });
  assert.equal(rapidSingle.minInvestmentUsd, 1800);
  assert.equal(rapidSingle.tier.durationLabel, '48 Hours');
  assert.ok(rapidSingle.estimatedRoas >= 3.0 && rapidSingle.estimatedRoas <= 5.2);
  assert.ok(rapidSingle.briefSummary.includes('48h Rapid Sprint'));

  const scaleMulti = calculateSprintEstimate({
    selectedPillarTitles: ['Brand Identity', 'Web Development', 'AI Integration & Automation'],
    tierId: 'scale-2w',
    currency: 'NGN',
    monthlyGrowthBudgetUsd: 10000,
  });
  assert.ok(scaleMulti.minInvestmentUsd > rapidSingle.minInvestmentUsd);
  assert.ok(scaleMulti.minInvestmentFormatted.startsWith('₦'));
  assert.equal(scaleMulti.deliverables.length, 3);
  assert.ok(scaleMulti.estimatedRoas > rapidSingle.estimatedRoas);
});

test('calculateSprintEstimate falls back gracefully when no pillars are selected', () => {
  const res = calculateSprintEstimate({
    selectedPillarTitles: [],
    tierId: 'rapid-48h',
    currency: 'USD',
    monthlyGrowthBudgetUsd: 4000,
  });
  assert.equal(res.selectedPillars.length, 1);
  assert.equal(res.selectedPillars[0].id, SPRINT_PILLAR_SPECS[1].id);
});
