import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCOPE_PILLARS,
  calculateScopeEstimate,
  formatNaira,
  buildScopeBriefMessage,
} from './scopeCalculator';

test('each pillar has differentiated competitive Lagos sprint pricing starting from ₦360,000', () => {
  const sprintPrices = SCOPE_PILLARS.map((p) => p.prices.sprint);
  const uniquePrices = new Set(sprintPrices);

  assert.equal(Math.min(...sprintPrices), 360_000);
  assert.equal(uniquePrices.size, SCOPE_PILLARS.length);
  assert.deepEqual(sprintPrices, [360_000, 612_000, 432_000, 396_000, 540_000]);

  const brandSprint = calculateScopeEstimate(['brand-identity'], 'sprint');
  assert.equal(brandSprint.totalNgn, 360_000);
  assert.equal(brandSprint.discountPercent, 0);
  assert.equal(brandSprint.timelineLabel, '48 Hours (Rapid Sprint)');
  assert.equal(formatNaira(brandSprint.totalNgn), '₦360,000');

  const webSprint = calculateScopeEstimate(['web-development'], 'sprint');
  assert.equal(webSprint.totalNgn, 612_000);
  assert.equal(formatNaira(webSprint.totalNgn), '₦612,000');

  for (const pillar of SCOPE_PILLARS) {
    assert.ok(pillar.prices.sprint < pillar.prices.growth);
    assert.ok(pillar.prices.growth < pillar.prices.flagship);
  }
});

test('2 to 3 pillars apply 10 percent multi pillar bundle savings', () => {
  const estimate = calculateScopeEstimate(['brand-identity', 'web-development'], 'sprint');
  assert.equal(estimate.subtotalNgn, 972_000);
  assert.equal(estimate.discountPercent, 10);
  assert.equal(estimate.discountNgn, 97_200);
  assert.equal(estimate.totalNgn, 874_800);
  assert.equal(formatNaira(estimate.totalNgn), '₦874,800');

  const growthEstimate = calculateScopeEstimate(['brand-identity', 'web-development'], 'growth');
  assert.equal(growthEstimate.subtotalNgn, 1_872_000);
  assert.equal(growthEstimate.totalNgn, 1_684_800);
  assert.equal(formatNaira(growthEstimate.totalNgn), '₦1,684,800');
});

test('4 to 5 pillars apply 15 percent multi pillar bundle savings across tiers', () => {
  const allIds = SCOPE_PILLARS.map((p) => p.id);
  const sprintAll = calculateScopeEstimate(allIds, 'sprint');
  assert.equal(sprintAll.subtotalNgn, 2_340_000);
  assert.equal(sprintAll.discountPercent, 15);
  assert.equal(sprintAll.discountNgn, 351_000);
  assert.equal(sprintAll.totalNgn, 1_989_000);

  const flagshipAll = calculateScopeEstimate(allIds, 'flagship');
  assert.equal(flagshipAll.subtotalNgn, 8_388_000);
  assert.equal(flagshipAll.discountPercent, 15);
  assert.ok(flagshipAll.totalNgn > sprintAll.totalNgn);
});

test('empty selection returns zero total and safe prompt message', () => {
  const empty = calculateScopeEstimate([], 'sprint');
  assert.equal(empty.totalNgn, 0);
  assert.equal(empty.selectedPillars.length, 0);
  assert.equal(empty.deliverablesCount, 0);
  assert.ok(buildScopeBriefMessage(empty).includes('₦360,000'));
});

test('buildScopeBriefMessage embeds selected pillars, tier, and Naira investment', () => {
  const estimate = calculateScopeEstimate(['brand-identity', 'ai-integration-automation'], 'growth');
  const brief = buildScopeBriefMessage(estimate);
  assert.ok(brief.includes('Growth System'));
  assert.ok(brief.includes('Brand Identity, AI Integration & Automation'));
  assert.ok(brief.includes('10%'));
  assert.ok(brief.includes('₦'));
});
