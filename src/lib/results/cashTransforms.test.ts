import { describe, expect, it } from "vitest";
import { simulateCash } from "@/lib/sim/cashEngine";
import { DEFAULT_CASH_INPUT } from "@/lib/sim/cashInput";
import { shiftCashResultByRakeback } from "./cashTransforms";

describe("shiftCashResultByRakeback", () => {
  it("returns the exact same reference when includeRakeback is true or RB is 0", () => {
    const withRb = simulateCash({
      ...DEFAULT_CASH_INPUT,
      hands: 5_000,
      nSimulations: 100,
      rake: { enabled: true, contributedRakeBb100: 10, advertisedRbPct: 30, pvi: 1 },
    });
    expect(shiftCashResultByRakeback(withRb, true)).toBe(withRb);

    const noRb = simulateCash({
      ...DEFAULT_CASH_INPUT,
      hands: 5_000,
      nSimulations: 100,
      rake: { enabled: false, contributedRakeBb100: 10, advertisedRbPct: 30, pvi: 1 },
    });
    expect(shiftCashResultByRakeback(noRb, false)).toBe(noRb);
  });

  it("linearly removes rakeback from EV, mean, finalBb, envelopes, and hiRes paths", () => {
    const res = simulateCash({
      ...DEFAULT_CASH_INPUT,
      wrBb100: 2,
      sdBb100: 80,
      hands: 10_000,
      nSimulations: 200,
      rake: { enabled: true, contributedRakeBb100: 10, advertisedRbPct: 30, pvi: 1 },
    });
    // RB = 3 bb/100 * 100 = 300 BB
    const shifted = shiftCashResultByRakeback(res, false);
    expect(shifted.stats.expectedEvBb).toBeCloseTo(res.stats.expectedEvBb - 300, 9);
    expect(shifted.stats.meanFinalBb).toBeCloseTo(res.stats.meanFinalBb - 300, 9);
    expect(shifted.stats.effectiveWrBb100).toBeCloseTo(2, 9);
    const lastIdx = shifted.hiResEnvelopes.mean.length - 1;
    expect(shifted.hiResEnvelopes.mean[lastIdx]).toBeCloseTo(
      res.hiResEnvelopes.mean[lastIdx] - 300,
      9,
    );
    expect(shifted.samplePaths.realBestPath[lastIdx]).toBeCloseTo(
      res.samplePaths.realBestPath[lastIdx] - 300,
      9,
    );
  });

  describe("matches a run of the same seed without rakeback", () => {
    const rake = { enabled: true, contributedRakeBb100: 10, advertisedRbPct: 30, pvi: 1 };
    const single = {
      ...DEFAULT_CASH_INPUT,
      wrBb100: 4,
      sdBb100: 90,
      hands: 20_000,
      nSimulations: 400,
      baseSeed: 11,
      rake,
    };
    const mix = {
      ...single,
      stakes: [
        { label: "NL50", wrBb100: 5, sdBb100: 90, bbSize: 1, handShare: 0.5, rake },
        { label: "NL100", wrBb100: 3, sdBb100: 100, bbSize: 1, handShare: 0.5, rake },
      ],
    };
    const unevenMix = {
      ...single,
      wrBb100: 0,
      stakes: [
        {
          label: "NL50", wrBb100: 0, sdBb100: 90, bbSize: 1, handShare: 0.5,
          rake: { ...rake, contributedRakeBb100: 20, advertisedRbPct: 60 },
        },
        {
          label: "NL100", wrBb100: 0, sdBb100: 100, bbSize: 2, handShare: 0.5,
          rake: { ...rake, contributedRakeBb100: 2, advertisedRbPct: 10 },
        },
      ],
    };
    const off = <T extends { enabled: boolean }>(r: T) => ({ ...r, enabled: false });
    const mixOff = (m: typeof mix) => ({
      ...m, rake: off(rake), stakes: m.stakes.map((row) => ({ ...row, rake: off(row.rake) })),
    });

    it.each([
      ["one stake", single, { ...single, rake: off(rake) }],
      ["a stake mix", mix, mixOff(mix)],
      ["a mix with different rakeback per row", unevenMix, mixOff(unevenMix)],
      [
        "the same over a short distance",
        { ...unevenMix, hands: 1_000 },
        mixOff({ ...unevenMix, hands: 1_000 }),
      ],
    ])("%s", (_name, withRb, withoutRb) => {
      const shifted = shiftCashResultByRakeback(simulateCash(withRb), false);
      const bare = simulateCash(withoutRb);
      for (const key of [
        "expectedEvBb",
        "meanFinalBb",
        "finalBbP05",
        "probProfit",
        "sortino",
        "sharpe",
        "riskOfRuinAsymptotic",
        "minBankrollRoR1pctBb",
        "minBankrollRoR5pctBb",
        "minBankrollRoR10pctBb",
        "kellyBankrollBb",
        "effectiveWrBb100",
      ] as const) {
        expect(shifted.stats[key], key).toBeCloseTo(bare.stats[key], 6);
      }
      const last = bare.oddsOverDistance.x.length - 1;
      expect(shifted.oddsOverDistance.profitShare[last]).toBe(shifted.stats.probProfit);
      expect([...shifted.oddsOverDistance.profitShare]).toEqual([
        ...bare.oddsOverDistance.profitShare,
      ]);
      expect([...shifted.oddsOverDistance.belowThresholdNowShare]).toEqual([
        ...bare.oddsOverDistance.belowThresholdNowShare,
      ]);
      const furthest = (a: Float64Array, b: Float64Array) =>
        a.reduce((max, v, i) => Math.max(max, Math.abs(v - b[i])), 0);
      for (const key of ["mean", "p05", "p95", "min", "max"] as const) {
        expect(furthest(shifted.envelopes[key], bare.envelopes[key]), key).toBeLessThan(1e-6);
        expect(
          furthest(shifted.hiResEnvelopes[key], bare.hiResEnvelopes[key]),
          `hi-res ${key}`,
        ).toBeLessThan(1e-6);
      }
      expect(
        furthest(shifted.samplePaths.paths[0], bare.samplePaths.paths[0]),
      ).toBeLessThan(1e-6);
      bare.convergence.mean.forEach((mean, i) => {
        expect(shifted.convergence.mean[i]).toBeCloseTo(mean, 6);
        expect(shifted.convergence.seLo[i]).toBeCloseTo(bare.convergence.seLo[i], 6);
        expect(shifted.convergence.seHi[i]).toBeCloseTo(bare.convergence.seHi[i], 6);
      });
      const rowEv = (r: typeof bare) =>
        r.mixBreakdown?.rows.reduce((sum, row) => sum + row.expectedEvBb, 0) ?? r.stats.expectedEvBb;
      expect(rowEv(shifted)).toBeCloseTo(shifted.stats.expectedEvBb, 6);
      expect("withoutRakeback" in shifted.oddsOverDistance).toBe(false);
      for (const swing of [...shifted.downswings, ...shifted.upswings]) {
        expect(swing.finalBb).toBe(shifted.finalBb[swing.sampleIndex]);
      }
    });

    it("drops the shares of the whole path, which could contradict the shifted odds", () => {
      const withRb = simulateCash({
        ...single,
        wrBb100: -8,
        hands: 100_000,
        rake: { ...rake, contributedRakeBb100: 20, advertisedRbPct: 60 },
        riskBlock: { thresholdBb: 10_000 },
      });
      const shifted = shiftCashResultByRakeback(withRb, false);
      expect(withRb.stats.probUpNeverBelowThreshold).toBeGreaterThan(shifted.stats.probProfit);
      expect(shifted.stats.probUpNeverBelowThreshold).toBeNull();
      expect(shifted.stats.neverBelowZeroFrac).toBeNull();
      const belowNow = shifted.oddsOverDistance.belowThresholdNowShare;
      expect(belowNow[belowNow.length - 1]).toBeGreaterThan(withRb.stats.probBelowThresholdEver!);
      expect(shifted.stats.probBelowThresholdEver).toBeNull();
    });

    it("says ruin is certain when rakeback was the whole edge", () => {
      const shifted = shiftCashResultByRakeback(simulateCash({ ...single, wrBb100: 0 }), false);
      expect(shifted.stats.riskOfRuinAsymptotic).toBe(1);
      expect(shifted.stats.minBankrollRoR5pctBb).toBe(Infinity);
      expect(shifted.stats.kellyBankrollBb).toBe(Infinity);
    });
  });
});
