import { describe, expect, it } from "vitest";
import { simulateCash } from "./cashEngine";
import { cashInputWithoutRakeback, DEFAULT_CASH_INPUT, normalizeCashInput } from "./cashInput";
import type { CashInput } from "./cashTypes";

const rake = { enabled: true, contributedRakeBb100: 10, advertisedRbPct: 30, pvi: 1 };
const single: CashInput = {
  ...DEFAULT_CASH_INPUT,
  wrBb100: -2,
  sdBb100: 90,
  hands: 100_000,
  nSimulations: 400,
  baseSeed: 11,
  rake,
};
const mix: CashInput = {
  ...single,
  stakes: [
    { label: "NL50", wrBb100: -2, sdBb100: 90, bbSize: 1, handShare: 0.5, rake: { ...rake, advertisedRbPct: 60 } },
    { label: "NL100", wrBb100: -2, sdBb100: 100, bbSize: 2, handShare: 0.5, rake: { ...rake, advertisedRbPct: 10 } },
  ],
};

describe.each([["one stake", single], ["a stake mix", mix]])("%s without rakeback", (_name, raw) => {
  const withRb = simulateCash(normalizeCashInput(raw));
  const input = cashInputWithoutRakeback(withRb.echoInput);
  const bare = simulateCash(input);

  it("deals the same hands: every final differs by the rakeback alone", () => {
    expect(normalizeCashInput(input)).toEqual(input);
    const rb = withRb.stats.meanRbEarnedBb;
    expect(rb).toBeGreaterThan(0);
    expect(bare.samples).toBe(withRb.samples);
    const furthest = withRb.finalBb.reduce(
      (max, v, i) => Math.max(max, Math.abs(v - rb - bare.finalBb[i])),
      0,
    );
    expect(furthest).toBeLessThan(1e-6);
  });

  it("keeps the paid rake and reports no rakeback", () => {
    expect(bare.stats.meanRakePaidBb).toBe(withRb.stats.meanRakePaidBb);
    expect(bare.stats.meanRbEarnedBb).toBe(0);
  });

  it("has drawdowns no smaller than the losses beside them", () => {
    // What subtracting the rakeback from the finals alone used to print.
    const { meanRbEarnedBb: rb, finalBbP05, maxDrawdownP95 } = withRb.stats;
    expect(maxDrawdownP95).toBeLessThan(-(finalBbP05 - rb));

    expect(bare.stats.maxDrawdownP95).toBeGreaterThanOrEqual(-bare.stats.finalBbP05);
    expect(bare.stats.maxDrawdownWorst).toBeGreaterThanOrEqual(-bare.stats.finalBbMin);
    for (const swing of bare.downswings) {
      expect(swing.magnitudeBb).toBeGreaterThanOrEqual(-swing.finalBb);
    }
  });

  it("nests the whole-path shares inside the chances at the end", () => {
    const { belowThresholdNowShare } = bare.oddsOverDistance;
    expect(bare.stats.probBelowThresholdEver).toBeGreaterThanOrEqual(
      belowThresholdNowShare[belowThresholdNowShare.length - 1],
    );
    expect(bare.stats.probUpNeverBelowThreshold).toBeLessThanOrEqual(bare.stats.probProfit);
  });
});

it("says ruin is certain when rakeback was the whole edge", () => {
  const { echoInput } = simulateCash({ ...single, wrBb100: 0, hands: 1_000, nSimulations: 20 });
  const { stats } = simulateCash(cashInputWithoutRakeback(echoInput));
  expect(stats.riskOfRuinAsymptotic).toBe(1);
  expect(stats.minBankrollRoR5pctBb).toBe(Infinity);
  expect(stats.kellyBankrollBb).toBe(Infinity);
});
