/**
 * Post-run rakeback view shift for CashResult.
 *
 * Cash rakeback is a fixed amount per hand of each row, so toggling "Include
 * rakeback" OFF in CashResultsView shifts EV, trajectories, envelopes, final
 * bankroll distribution, odds over distance, convergence, the stake-mix EVs and
 * the closed-form (infinite-horizon) bankroll figures in ~1 ms without
 * re-running Monte Carlo. What depends on the order of wins and losses inside a
 * path stays as simulated, since RB moves troughs and peaks nonlinearly:
 * drawdowns, upswings, streaks and the empirical bankrolls. The shares of paths
 * that ever or never dipped are dropped: they are nested with the shifted
 * chances to finish up or below the line and could contradict them. Mirrors MTT's `shiftResultByRakeback` in `trajectoryTransforms.ts`.
 */
import {
  cashAsymptoticRisk,
  cumulativeRakebackBb,
  upsampleCashEnvelopes,
} from "@/lib/sim/cashEngine";
import { cashEffectiveSummary } from "@/lib/sim/cashPlanning";
import { selectQuantilesFromCopy } from "@/lib/sim/orderStatistics";
import type { CashEnvelopes, CashResult, CashSwingEntry } from "@/lib/sim/cashTypes";

function minus(arr: Float64Array, rb: Float64Array): Float64Array {
  return arr.map((v, i) => v - rb[i]);
}

function shiftEnvelopes(env: CashEnvelopes, rb: Float64Array): CashEnvelopes {
  return {
    x: env.x,
    mean: minus(env.mean, rb),
    p05: minus(env.p05, rb),
    p95: minus(env.p95, rb),
    p15: minus(env.p15, rb),
    p85: minus(env.p85, rb),
    p025: minus(env.p025, rb),
    p975: minus(env.p975, rb),
    min: minus(env.min, rb),
    max: minus(env.max, rb),
  };
}

export function shiftCashResultByRakeback(
  result: CashResult,
  includeRakeback: boolean,
): CashResult {
  const rbTotal = result.stats.meanRbEarnedBb;
  if (includeRakeback || rbTotal <= 0) return result;
  const hands = Math.max(1, result.echoInput.hands);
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

  const { samplePaths: raw } = result;
  const rbHi = cumulativeRakebackBb(result.echoInput, raw.x);
  const samplePaths = {
    ...raw,
    paths: raw.paths.map((p) => minus(p, rbHi)),
    best: minus(raw.best, rbHi),
    worst: minus(raw.worst, rbHi),
    realBestPath: minus(raw.realBestPath, rbHi),
    realWorstPath: minus(raw.realWorstPath, rbHi),
    hiResMin: minus(raw.hiResMin, rbHi),
    hiResMax: minus(raw.hiResMax, rbHi),
  };

  const envelopes = shiftEnvelopes(
    result.envelopes,
    cumulativeRakebackBb(result.echoInput, result.envelopes.x),
  );
  const hiResEnvelopes = upsampleCashEnvelopes(
    envelopes,
    raw.x,
    samplePaths.hiResMin,
    samplePaths.hiResMax,
  );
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
      neverBelowZeroFrac: null,
      probUpNeverBelowThreshold: null,
      probBelowThresholdEver: null,
      var95Bb: -picked[2],
      cvar95Bb: result.stats.cvar95Bb - deltaTotal,
      sharpe:
        result.stats.sdFinalBb > 0 ? meanFinalBb / result.stats.sdFinalBb : 0,
      sortino: downSigma > 0 ? meanFinalBb / downSigma : 0,
      hourlyEvUsd,
    },
  };
}
