import { describe, expect, it } from "vitest";
import { shiftResultByRakeback } from "../results/trajectoryTransforms";
import { runSimulation } from "./engine";
import type { SimulationResult, TournamentRow } from "./types";

/**
 * Prizes and costs are whole cents, so a run can end exactly at zero or lose
 * exactly the bankroll. Summed as floats it lands ~1e-13 to either side, and
 * which side depends on the stake: the same schedule must read the same at
 * $1 and at $10.
 */
const run = (row: Partial<TournamentRow>, bankroll = 0): SimulationResult =>
  runSimulation({
    schedule: [
      {
        id: "a",
        players: 100,
        buyIn: 10,
        rake: 0.1,
        roi: 0,
        payoutStructure: "satellite-ticket",
        count: 100,
        ...row,
      },
    ],
    scheduleRepeats: 1,
    samples: 2_000,
    bankroll,
    seed: 3,
    finishModel: { id: "power-law" },
  });

const shares = ({ stats }: SimulationResult) => ({
  probProfit: stats.probProfit,
  neverBelowZero: stats.neverBelowZeroFrac,
  upNeverBusted: stats.probUpNeverBusted,
  riskOfRuin: stats.riskOfRuin,
});

const centTruth = (r: SimulationResult) =>
  Array.from(r.finalProfits).filter((v) => Math.round(v * 1e6) > 0).length / r.finalProfits.length;

describe("exact money ties", () => {
  it.each([1, 5, 10, 22, 50])("counts a break-even satellite run as no profit at $%d+10%%", (buyIn) => {
    const r = run({ buyIn }, 20 * buyIn * 1.1);
    expect(r.stats.probProfit).toBe(centTruth(r));
    expect(shares(r)).toEqual(shares(run({ buyIn: 10 }, 220)));
  });

  it.each([1.1, 3.3])("does the same for heads-up winner-take-all without rake at $%d", (buyIn) => {
    const at = (b: number) =>
      run({ players: 2, payoutStructure: "winner-takes-all", rake: 0, buyIn: b, count: 20 }, 10 * b);
    const r = at(buyIn);
    expect(r.stats.probProfit).toBe(centTruth(r));
    expect(shares(r)).toEqual(shares(at(1)));
  });

  it("counts losing exactly the bankroll as ruin and quotes a minimum above it", () => {
    const at = (buyIn: number) =>
      run({ payoutStructure: "mtt-standard", buyIn, roi: 0.1, count: 10 }, 11 * buyIn);
    const small = at(1).stats;
    expect(small.riskOfRuin).toBeGreaterThan(0.1);
    expect(small.riskOfRuin).toBe(at(10).stats.riskOfRuin);
    expect(small.minBankrollRoR1pct).toBe(11.01);
    expect(at(10).stats.minBankrollRoR1pct).toBe(110.01);
  });

  it("keeps ties after the rakeback is taken off the chart", () => {
    const r = run({ buyIn: 22 });
    const total = 0.3;
    const withRakeback = {
      ...r,
      finalProfits: r.finalProfits.map((v) => v + total),
    } as SimulationResult;
    const curve = new Float64Array(r.samplePaths.x.length).fill(total);
    const shifted = shiftResultByRakeback(withRakeback, curve, -1);
    expect(shifted.stats.probProfit).toBe(centTruth(r));
  });
});
