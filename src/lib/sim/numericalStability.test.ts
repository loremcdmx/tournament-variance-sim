import { describe, expect, it } from "vitest";
import { compileSchedule, makeCheckpointGrid, simulateShard } from "./engine";
import { buildConvergence } from "./resultCurves";
import { buildRowDecomposition } from "./resultDecomposition";
import {
  buildFormatRuntimeRow,
  formatRuntimeRoiReached,
  formatRuntimeSigma,
  type RuntimeSigmaFormat,
} from "./formatRuntimeSigma";
import { validateSchedule } from "./validation";
import { getPayoutTable } from "./payouts";
import {
  createPathChordScratch,
  scanPathChords,
} from "./pathChords";
import { mulberry32 } from "./rng";
import type { CompiledSchedule } from "./engineTypes";
import type { SimulationInput, TournamentRow } from "./types";

describe("numerical stability of variance and convergence estimators", () => {
  it("buildConvergence reports exact zero SE on constant large-magnitude runs", () => {
    const S = 10_000;
    const profits = new Float64Array(S).fill(1e7 + 0.1);
    const conv = buildConvergence(profits, S);
    for (let i = 0; i < conv.x.length; i++) {
      expect(conv.mean[i]).toBeCloseTo(1e7 + 0.1, 6);
      expect(conv.seHi[i] - conv.mean[i]).toBe(0);
      expect(conv.mean[i] - conv.seLo[i]).toBe(0);
    }
  });

  it("buildRowDecomposition reports exact zero stdDev and infinite Kelly on constant large rows", () => {
    const S = 5_000;
    const row: TournamentRow = {
      id: "c1",
      label: "Const",
      players: 1,
      buyIn: 1000,
      rake: 0.1,
      roi: 0,
      payoutStructure: "winner-takes-all",
      count: 10,
    };
    const input: SimulationInput = {
      schedule: [row],
      scheduleRepeats: 1,
      samples: S,
      bankroll: 0,
      seed: 1,
      finishModel: { id: "power-law" },
    };
    const compiled = compileSchedule(input);
    for (const constant of [1e7 + 0.1, 1e7 + 0.3, -232.2]) {
      const rowProfits = new Float64Array(S).fill(constant);
      const rowBounty = new Float64Array(S);
      const [d] = buildRowDecomposition(rowProfits, rowBounty, S, 1, compiled);
      expect(d.mean).toBe(constant);
      expect(d.stdDev).toBe(0);
      expect(d.kellyBankroll).toBe(Number.POSITIVE_INFINITY);
      expect(d.kellyFraction).toBe(0);
    }
  });

  it("hotLoop recovery tolerates IEEE-754 float drift on fractional buy-in break-even touches", () => {
    // $3.30 satellite (10 seats / 100 players -> $33 prize): 9 busts followed
    // by 1 cash accumulates -3.3 nine times (= -29.700000000000003) + 29.7
    // = -3.55e-15 in IEEE-754 instead of exact 0. Every sample that returns to
    // break-even (within 1e-9 * singleCost) must count as recovered.
    const row: TournamentRow = {
      id: "sat330",
      players: 100,
      buyIn: 3.3,
      rake: 0,
      roi: 0,
      payoutStructure: "satellite-ticket",
      gameType: "freezeout",
      count: 10,
    };
    const input: SimulationInput = {
      schedule: [row],
      scheduleRepeats: 1,
      samples: 200,
      bankroll: 0,
      seed: 7,
      finishModel: { id: "power-law" },
    };
    const compiled = compileSchedule(input);
    const grid = makeCheckpointGrid(10);
    const shard = simulateShard(input, compiled, 0, 200, grid);
    // Any sample whose peak stayed at 0 (every point <= 1e-9) and whose final
    // profit returned to break-even with float drift (-1e-9 <= fp < 0) must be
    // recorded as recovered (recoveryLengths >= 0).
    let checked = 0;
    for (let s = 0; s < shard.hiResPaths.length; s++) {
      const fp = shard.finalProfits[s];
      if (shard.maxDrawdowns[s] > 0 && fp >= -1e-9 && fp < 0) {
        const path = shard.hiResPaths[s];
        let peak = 0;
        for (let j = 0; j < path.length; j++) if (path[j] > peak) peak = path[j];
        if (peak <= 1e-9) {
          expect(shard.recoveryLengths[s]).toBeGreaterThanOrEqual(0);
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(0);
  });
});

describe("compile and chord-scan fast paths preserve exact invariants", () => {
  it("buildRealisticCurve sums to 1 within 1e-12 across small and 50k fields", () => {
    for (const struct of [
      "mtt-standard",
      "mtt-top-heavy",
      "mtt-flat",
      "mtt-gg-freeze",
      "mtt-gg-bounty",
      "mtt-gg-mystery",
    ] as const) {
      for (const n of [50, 500, 5000, 50_000]) {
        const table = getPayoutTable(struct, n);
        const sum = table.reduce((a, b) => a + b, 0);
        expect(Math.abs(sum - 1), `${struct} N=${n}`).toBeLessThan(1e-12);
      }
    }
  });

  it("formatRuntimeRoiReached matches validateSchedule across reachable and unreachable ROIs", () => {
    const formats: RuntimeSigmaFormat[] = ["freeze", "pko", "mystery", "mystery-royale"];
    for (const format of formats) {
      for (const roi of [-0.6, -0.2, 0, 0.15, 0.5, 2.5]) {
        const point = { afs: format === "mystery-royale" ? 18 : 500, roi, rake: 0.1 };
        const row = buildFormatRuntimeRow(format, point);
        const expected = validateSchedule([row], { id: "power-law" }).ok;
        expect(formatRuntimeRoiReached(format, point), `${format} roi=${roi}`).toBe(expected);
        expect(formatRuntimeSigma(format, point)).not.toBeNull();
      }
    }
  });

  it("scanPathChords with needFirstReturns=false produces identical chords and histogram", () => {
    const rng = mulberry32(20261207);
    const K1 = 241;
    const path = new Float64Array(K1);
    for (let i = 1; i < K1; i++) path[i] = path[i - 1] + (rng() < 0.85 ? -11 : 65);
    const sFull = createPathChordScratch(K1);
    const sSkip = createPathChordScratch(K1);
    const cFull = new Int32Array(K1);
    const cSkip = new Int32Array(K1);
    scanPathChords(path, 0, K1, cFull, sFull, true);
    scanPathChords(path, 0, K1, cSkip, sSkip, false);
    expect(sSkip.longestChord).toBe(sFull.longestChord);
    expect(Array.from(cSkip)).toEqual(Array.from(cFull));
  });

  it("getPayoutTable returns isolated copies so caller mutation cannot poison the cache", () => {
    const first = getPayoutTable("mtt-standard", 500);
    const expected0 = first[0];
    first[0] = 999;
    const second = getPayoutTable("mtt-standard", 500);
    expect(second[0]).toBe(expected0);
  });

  it("buildRowDecomposition propagates NaN instead of masking it via min === max", () => {
    const compiled = {
      rowIds: ["r1"],
      rowLabels: ["Row 1"],
      rowCounts: [1],
      rowBuyIns: [10],
    } as unknown as CompiledSchedule;
    const rows = buildRowDecomposition(
      Float64Array.from([10, Number.NaN]),
      new Float64Array(2),
      2,
      1,
      compiled,
    );
    expect(rows[0].mean).toBeNaN();
    expect(rows[0].stdDev).toBeNaN();
  });
});
