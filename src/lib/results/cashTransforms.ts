/**
 * Post-run rakeback view shift for CashResult.
 *
 * Since cash rakeback accrues linearly (`rbPerHand = meanRbEarnedBb / hands`),
 * toggling "Include rakeback" OFF in CashResultsView shifts EV, trajectories,
 * envelopes, final bankroll distribution, odds over distance, convergence, the
 * stake-mix EVs and the closed-form (infinite-horizon) bankroll figures in
 * ~1 ms without re-running Monte Carlo. What depends on the order of wins and
 * losses inside a path stays as simulated, since RB moves troughs and peaks
 * nonlinearly: drawdowns, streaks, "ever below" shares and the empirical
 * bankrolls. Mirrors MTT's `shiftResultByRakeback` in `trajectoryTransforms.ts`.
 */
import { cashAsymptoticRisk } from "@/lib/sim/cashEngine";
import { cashEffectiveSummary } from "@/lib/sim/cashPlanning";
import { selectQuantilesFromCopy } from "@/lib/sim/orderStatistics";
import type { CashEnvelopes, CashResult, CashSwingEntry } from "@/lib/sim/cashTypes";

function shiftArrayLinear(
  arr: Float64Array,
  x: Int32Array,
  deltaPerHand: number,
): Float64Array {
  const out = new Float64Array(arr.length);
  for (let i = 0; i < arr.length; i++) {
    out[i] = arr[i] + x[i] * deltaPerHand;
  }
  return out;
}

function shiftEnvelopes(
  env: CashEnvelopes,
  deltaPerHand: number,
): CashEnvelopes {
  return {
    x: env.x,
    mean: shiftArrayLinear(env.mean, env.x, deltaPerHand),
    p05: shiftArrayLinear(env.p05, env.x, deltaPerHand),
    p95: shiftArrayLinear(env.p95, env.x, deltaPerHand),
    p15: shiftArrayLinear(env.p15, env.x, deltaPerHand),
    p85: shiftArrayLinear(env.p85, env.x, deltaPerHand),
    p025: shiftArrayLinear(env.p025, env.x, deltaPerHand),
    p975: shiftArrayLinear(env.p975, env.x, deltaPerHand),
    min: shiftArrayLinear(env.min, env.x, deltaPerHand),
    max: shiftArrayLinear(env.max, env.x, deltaPerHand),
  };
}

export function shiftCashResultByRakeback(
  result: CashResult,
  includeRakeback: boolean,
): CashResult {
  const rbTotal = result.stats.meanRbEarnedBb;
  if (includeRakeback || rbTotal <= 0) return result;
  const hands = Math.max(1, result.echoInput.hands);
  const deltaPerHand = -rbTotal / hands;
  const deltaTotal = -rbTotal;
  const S = result.samples;

  const finalBb = new Float64Array(S);
  let profitCount = 0;
  let lossCount = 0;
  let downVarAcc = 0;
  for (let i = 0; i < S; i++) {
    const v = result.finalBb[i] + deltaTotal;
    finalBb[i] = v;
    if (v > 0) profitCount++;
    if (v < 0) {
      lossCount++;
      downVarAcc += v * v;
    }
  }
  const downSigma = Math.sqrt(downVarAcc / S);

  const qRank = (p: number) =>
    Math.min(S - 1, Math.max(0, Math.floor(p * (S - 1))));
  const picked = selectQuantilesFromCopy(
    finalBb,
    Int32Array.from([
      0,
      qRank(0.01),
      qRank(0.05),
      qRank(0.5),
      qRank(0.95),
      qRank(0.99),
      S - 1,
    ]),
  );

  const expectedEvBb = result.stats.expectedEvBb + deltaTotal;
  const bb = result.echoInput.bbSize;
  const expectedEvUsd = expectedEvBb * bb;
  const meanFinalBb = result.stats.meanFinalBb + deltaTotal;
  const meanFinalUsd = meanFinalBb * bb;
  const hourlyEvUsd = result.echoInput.hoursBlock
    ? (expectedEvUsd / hands) * result.echoInput.hoursBlock.handsPerHour
    : undefined;

  // Shift histogram bin edges directly (all points shifted by constant deltaTotal).
  const histogram = {
    binEdges: result.histogram.binEdges.map((edge) => edge + deltaTotal),
    counts: result.histogram.counts,
  };

  const xHi = result.samplePaths.x;
  const samplePaths = {
    ...result.samplePaths,
    paths: result.samplePaths.paths.map((p) =>
      shiftArrayLinear(p, xHi, deltaPerHand),
    ),
    best: shiftArrayLinear(result.samplePaths.best, xHi, deltaPerHand),
    worst: shiftArrayLinear(result.samplePaths.worst, xHi, deltaPerHand),
    realBestPath: shiftArrayLinear(
      result.samplePaths.realBestPath,
      xHi,
      deltaPerHand,
    ),
    realWorstPath: shiftArrayLinear(
      result.samplePaths.realWorstPath,
      xHi,
      deltaPerHand,
    ),
    hiResMin: shiftArrayLinear(result.samplePaths.hiResMin, xHi, deltaPerHand),
    hiResMax: shiftArrayLinear(result.samplePaths.hiResMax, xHi, deltaPerHand),
  };

  const envelopes = shiftEnvelopes(result.envelopes, deltaPerHand);
  const hiResEnvelopes = shiftEnvelopes(result.hiResEnvelopes, deltaPerHand);
  const effectiveWrBb100 = (expectedEvBb / hands) * 100;

  // Recompiled without rakeback rather than subtracted: a winrate made of
  // rakeback alone must come out as exactly 0, not as a rounding residue.
  const input = result.echoInput;
  const bare = cashEffectiveSummary({
    ...input,
    rake: { ...input.rake, enabled: false },
    stakes: input.stakes?.map((row) => ({
      ...row,
      rake: { ...row.rake, enabled: false },
    })),
  });
  const { withoutRakeback, ...odds } = result.oddsOverDistance;
  const rbBb100 = (rbTotal / hands) * 100;
  const minusRb = (v: number) => v - rbBb100;
  const shiftFinal = (swing: CashSwingEntry): CashSwingEntry => ({
    ...swing,
    finalBb: swing.finalBb + deltaTotal,
  });

  return {
    ...result,
    finalBb,
    histogram,
    samplePaths,
    envelopes,
    hiResEnvelopes,
    downswings: result.downswings.map(shiftFinal),
    upswings: result.upswings.map(shiftFinal),
    ...(result.mixBreakdown
      ? {
          mixBreakdown: {
            ...result.mixBreakdown,
            rows: result.mixBreakdown.rows.map((row) => ({
              ...row,
              expectedEvBb: row.expectedEvBb - row.rbEarnedBb,
            })),
          },
        }
      : {}),
    oddsOverDistance: { ...odds, ...withoutRakeback },
    convergence: {
      x: result.convergence.x,
      mean: result.convergence.mean.map(minusRb),
      seLo: result.convergence.seLo.map(minusRb),
      seHi: result.convergence.seHi.map(minusRb),
    },
    stats: {
      ...result.stats,
      ...cashAsymptoticRisk(
        bare.wrPerHand,
        bare.varPerHand,
        result.oddsOverDistance.thresholdBb,
        bare.wrSePerHand,
      ),
      expectedEvBb,
      expectedEvUsd,
      meanFinalBb,
      meanFinalUsd,
      finalBbMin: picked[0],
      finalBbP01: picked[1],
      finalBbP05: picked[2],
      finalBbMedian: picked[3],
      finalBbP95: picked[4],
      finalBbP99: picked[5],
      finalBbMax: picked[6],
      effectiveWrBb100,
      probProfit: profitCount / S,
      probLoss: lossCount / S,
      var95Bb: -picked[2],
      cvar95Bb: result.stats.cvar95Bb - deltaTotal,
      sharpe:
        result.stats.sdFinalBb > 0 ? meanFinalBb / result.stats.sdFinalBb : 0,
      sortino: downSigma > 0 ? meanFinalBb / downSigma : 0,
      hourlyEvUsd,
    },
  };
}
