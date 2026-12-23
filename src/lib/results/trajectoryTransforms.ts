import { selectSortedRanks } from "@/lib/sim/orderStatistics";
import { buildSchedulePassOrder } from "@/lib/sim/schedulePassOrder";
import { countProfits, histogramOf, moneyTieEps } from "@/lib/sim/simNumerics";
import type { SimulationResult, TournamentRow } from "@/lib/sim/types";

// Ocean marks inherited jackpot ancestry. On long runs almost every sample
// can contain one, so filtering that mask removes the distribution itself.
export function supportsJackpotFilter(schedule?: readonly TournamentRow[]): boolean {
  return !!schedule?.some((row) => row.gameType === "mystery" || row.gameType === "mystery-royale")
    && !schedule.some((row) => row.gameType === "ocean-ko");
}

// Above this share of hidden runs the filter stops being a tidy-up of a few
// outliers and reshapes the distribution (it also drops the high end, so the
// mean of what is left sits under EV). The checkbox then starts off.
export const JACKPOT_AUTO_HIDE_MAX_SHARE = 0.05;

// Fraction of runs `stripJackpots` removes: the flagged part of `jackpotMask`.
export function jackpotHiddenShare(
  result: Pick<SimulationResult, "jackpotMask">,
): number {
  const mask = result.jackpotMask;
  if (!mask || mask.length === 0) return 0;
  let hidden = 0;
  for (let i = 0; i < mask.length; i++) if (mask[i]) hidden++;
  return hidden / mask.length;
}

// The filter strips both panes, and in a PrimeDope comparison only one pass
// keeps its bounties (the PD pass is stripped of them, and under the "Like
// PrimeDope" preset that pass is the primary): the share to show and to decide
// the default by is the larger of the two.
export function jackpotHiddenShareAcross(
  passes: ReadonlyArray<Pick<SimulationResult, "jackpotMask"> | null | undefined>,
): number {
  let share = 0;
  for (const pass of passes) if (pass) share = Math.max(share, jackpotHiddenShare(pass));
  return share;
}

export function hideJackpotsByDefault(hiddenShare: number): boolean {
  return hiddenShare <= JACKPOT_AUTO_HIDE_MAX_SHARE;
}

// Deterministic cumulative rakeback curve aligned to `xCheckpoints` (tournament
// indices into the flat schedule). Walks schedule passes in the same weighted
// interleave order as `compileSchedule()`, so heterogeneous schedules don't
// render fake row-batch kinks when the trajectory card toggles RB on/off.
export function computeExpectedRakebackCurve(
  schedule: TournamentRow[],
  scheduleRepeats: number,
  rbFrac: number,
  xCheckpoints: number[],
): Float64Array | null {
  if (rbFrac <= 0 || schedule.length === 0) return null;
  const repeats = Number.isFinite(scheduleRepeats)
    ? Math.max(1, Math.floor(scheduleRepeats))
    : 1;
  const rowCounts: number[] = [];
  const rowRbs: number[] = [];
  let cycleCount = 0;

  for (const row of schedule) {
    const count = Number.isFinite(row.count)
      ? Math.max(1, Math.floor(row.count))
      : 1;
    const rbPer = rbFrac * row.rake * row.buyIn;

    rowCounts.push(count);
    rowRbs.push(rbPer);
    cycleCount += count;
  }

  if (cycleCount === 0) return null;

  const passOrder = buildSchedulePassOrder(rowCounts);
  const passPrefix = new Float64Array(cycleCount + 1);
  for (let i = 0; i < cycleCount; i++) {
    passPrefix[i + 1] = passPrefix[i] + rowRbs[passOrder[i]];
  }
  const cycleRb = passPrefix[cycleCount];
  const totalCount = cycleCount * repeats;

  const out = new Float64Array(xCheckpoints.length);
  for (let i = 0; i < xCheckpoints.length; i++) {
    const checkpoint = Number.isFinite(xCheckpoints[i]) ? xCheckpoints[i] : 0;
    const idx = Math.max(0, Math.min(totalCount, Math.floor(checkpoint)));
    const fullCycles = Math.floor(idx / cycleCount);
    const partialCount = idx - fullCycles * cycleCount;
    out[i] = fullCycles * cycleRb + passPrefix[partialCount];
  }
  return out;
}

/**
 * Cumulative BR leaderboard cashflow curve aligned to `xCheckpoints`. The
 * leaderboard pays out at the end of the tracking period, but the promo
 * EV is deterministic in expectation — distributing it linearly across
 * the schedule's tournaments keeps the path / drawdown metrics aware of
 * the side-channel without needing a stochastic LB-tier draw per path.
 *
 * Returns null when there's no LB promo or the EV is zero / negative —
 * caller can short-circuit the shift.
 */
export function computeExpectedLeaderboardCurve(
  expectedPayout: number,
  totalTournaments: number,
  xCheckpoints: number[],
): Float64Array | null {
  if (
    !Number.isFinite(expectedPayout) ||
    expectedPayout <= 0 ||
    totalTournaments <= 0
  ) {
    return null;
  }
  const perTournament = expectedPayout / totalTournaments;
  const out = new Float64Array(xCheckpoints.length);
  for (let i = 0; i < xCheckpoints.length; i++) {
    const checkpoint = Number.isFinite(xCheckpoints[i]) ? xCheckpoints[i] : 0;
    const idx = Math.max(0, Math.min(totalTournaments, checkpoint));
    out[i] = idx * perTournament;
  }
  return out;
}

export function shiftResultByRakeback(
  result: SimulationResult,
  curve: Float64Array,
  sign: 1 | -1,
): SimulationResult {
  if (curve.length === 0 || curve.every((value) => value === 0)) return result;
  // Only profit-path quantities that shift by the deterministic cumulative RB
  // curve are updated here. Path-dependent streak / drawdown / ruin stats stay
  // on the engine's full-sample output; recomputing them from stored hi-res
  // paths would silently downsample to ~1000 runs.
  const shiftArr = (arr: Float64Array): Float64Array => {
    const out = new Float64Array(arr.length);
    const commonLength = Math.min(arr.length, curve.length);
    for (let i = 0; i < commonLength; i++) out[i] = arr[i] + sign * curve[i];
    for (let i = commonLength; i < arr.length; i++) out[i] = arr[i];
    return out;
  };

  const totalShift = sign * curve[curve.length - 1];
  const finalProfits = result.finalProfits?.map((profit) => profit + totalShift);
  const shiftedHistEdges = result.histogram.binEdges.map((edge) => edge + totalShift);
  const totalCount =
    result.histogram.counts.reduce((sum, count) => sum + count, 0) || 1;
  let cumBelow = 0;

  for (let i = 0; i < result.histogram.counts.length; i++) {
    const lo = shiftedHistEdges[i];
    const hi = shiftedHistEdges[i + 1];
    const count = result.histogram.counts[i];
    if (hi <= 0) {
      cumBelow += count;
    } else if (lo < 0) {
      const frac = (0 - lo) / (hi - lo);
      cumBelow += count * frac;
    }
  }

  // Exact when the per-sample finals are available; the histogram-bin
  // interpolation above is only the fallback for callers that carry no
  // finalProfits. Keeping both sub-line and headline on the same exact count
  // avoids a 0.1pp mismatch between them on real runs.
  let probProfit = Math.max(0, Math.min(1, 1 - cumBelow / totalCount));
  if (finalProfits && finalProfits.length > 0) {
    const tieEps = moneyTieEps(result.totalBuyIn, result.tournamentsPerSample);
    probProfit = countProfits(finalProfits, tieEps) / finalProfits.length;
  }

  // The stored bust mask belongs to the original paths. Removing RB can
  // turn survivors into busts; adding LB can do the reverse. Full-sample
  // shifted minima are unavailable, so omit this joint path statistic.
  const probUpNeverBusted = null;

  let samplePaths: SimulationResult["samplePaths"] | undefined;
  let envelopes: SimulationResult["envelopes"] | undefined;
  return {
    ...result,
    finalProfits,
    expectedProfit: result.expectedProfit + totalShift,
    histogram: {
      ...result.histogram,
      binEdges: shiftedHistEdges,
    },
    stats: {
      ...result.stats,
      mean: result.stats.mean + totalShift,
      median: result.stats.median + totalShift,
      min: result.stats.min + totalShift,
      max: result.stats.max + totalShift,
      p01: result.stats.p01 + totalShift,
      p05: result.stats.p05 + totalShift,
      p95: result.stats.p95 + totalShift,
      p99: result.stats.p99 + totalShift,
      probProfit,
      probUpNeverBusted,
      var95: result.stats.var95 - totalShift,
      var99: result.stats.var99 - totalShift,
      cvar95: result.stats.cvar95 - totalShift,
      cvar99: result.stats.cvar99 - totalShift,
    },
    // Built on first read. The app keeps a game-only twin of every result for
    // its scalars and histogram while the chart shows the stored curves, so the
    // shifted copy of up to 1000 paths × 4001 points is usually never read.
    get samplePaths() {
      return (samplePaths ??= {
        ...result.samplePaths,
        paths: result.samplePaths.paths.map(shiftArr),
        best: shiftArr(result.samplePaths.best),
        worst: shiftArr(result.samplePaths.worst),
      });
    },
    get envelopes() {
      return (envelopes ??= {
        ...result.envelopes,
        mean: shiftArr(result.envelopes.mean),
        p05: shiftArr(result.envelopes.p05),
        p95: shiftArr(result.envelopes.p95),
        p15: shiftArr(result.envelopes.p15),
        p85: shiftArr(result.envelopes.p85),
        p025: shiftArr(result.envelopes.p025),
        p975: shiftArr(result.envelopes.p975),
        p0015: shiftArr(result.envelopes.p0015),
        p9985: shiftArr(result.envelopes.p9985),
        min: shiftArr(result.envelopes.min),
        max: shiftArr(result.envelopes.max),
      });
    },
  };
}

export function rebuildEnvelopesFromPaths(
  fallback: SimulationResult["envelopes"],
  paths: Float64Array[],
): SimulationResult["envelopes"] {
  if (paths.length === 0) return fallback;

  const len = fallback.x.length;
  const mean = new Float64Array(len);
  const p05 = new Float64Array(len);
  const p95 = new Float64Array(len);
  const p15 = new Float64Array(len);
  const p85 = new Float64Array(len);
  const p025 = new Float64Array(len);
  const p975 = new Float64Array(len);
  const p0015 = new Float64Array(len);
  const p9985 = new Float64Array(len);
  const min = new Float64Array(len);
  const max = new Float64Array(len);
  const P = paths.length;
  const lastIdx = P - 1;
  // Each percentile reads the two sorted positions around `q × lastIdx`; only
  // those positions are selected, not the whole column sorted.
  const bands: Array<{ out: Float64Array; q: number }> = [
    { out: min, q: 0 },
    { out: p0015, q: 0.0015 },
    { out: p025, q: 0.025 },
    { out: p05, q: 0.05 },
    { out: p15, q: 0.15 },
    { out: p85, q: 0.85 },
    { out: p95, q: 0.95 },
    { out: p975, q: 0.975 },
    { out: p9985, q: 0.9985 },
    { out: max, q: 1 },
  ];
  const ranks = new Int32Array(bands.length * 2);
  bands.forEach(({ q }, b) => {
    ranks[2 * b] = Math.floor(q * lastIdx);
    ranks[2 * b + 1] = Math.ceil(q * lastIdx);
  });
  ranks.sort();
  const slotOf = (rank: number) => ranks.indexOf(rank);
  const reads = bands.map(({ out, q }) => {
    const pos = q * lastIdx;
    const lo = Math.floor(pos);
    return { out, lo: slotOf(lo), hi: slotOf(Math.ceil(pos)), w: pos - lo };
  });
  const picked = new Float64Array(ranks.length);

  // Every path is its own array, so reading one point across all of them misses
  // the cache on each value. Gather a strip of points per path instead.
  const STRIP = 16;
  const strip = new Float64Array(STRIP * P);
  for (let t0 = 0; t0 < len; t0 += STRIP) {
    const cols = Math.min(STRIP, len - t0);
    for (let i = 0; i < P; i++) {
      const path = paths[i];
      const last = path.length > 0 ? path[path.length - 1] : 0;
      for (let c = 0; c < cols; c++) {
        const t = t0 + c;
        strip[c * P + i] = t < path.length ? path[t] : last;
      }
    }
    for (let c = 0; c < cols; c++) {
      const t = t0 + c;
      const offset = c * P;
      let sum = 0;
      for (let i = offset; i < offset + P; i++) sum += strip[i];
      mean[t] = sum / P;
      if (sum !== sum) {
        // Selection cannot order a NaN; the typed-array sort puts it last.
        const column = strip.subarray(offset, offset + P).sort();
        for (let r = 0; r < ranks.length; r++) picked[r] = column[ranks[r]];
      } else {
        selectSortedRanks(strip, offset, P, ranks, picked);
      }
      for (const { out, lo, hi, w } of reads) {
        out[t] = lo === hi ? picked[lo] : picked[lo] + (picked[hi] - picked[lo]) * w;
      }
    }
  }

  return {
    ...fallback,
    mean,
    p05,
    p95,
    p15,
    p85,
    p025,
    p975,
    p0015,
    p9985,
    min,
    max,
  };
}

// The kept lower tail is the engine's (every sample) while the upper side is
// rebuilt from the stored paths only, so at an early checkpoint a rebuilt band
// can land under the engine band beside it. Raise the rebuilt side to the band
// below it; the engine's exact lower tail does not move. The arrays are the
// ones `rebuildEnvelopesFromPaths` just allocated.
function liftUpperBandsToLowerTail(envelopes: SimulationResult["envelopes"]) {
  const chain = [
    envelopes.p15,
    envelopes.p85,
    envelopes.p95,
    envelopes.p975,
    envelopes.p9985,
    envelopes.max,
  ];
  for (let i = 1; i < chain.length; i++) {
    const below = chain[i - 1];
    const band = chain[i];
    for (let t = 0; t < band.length; t++) {
      if (band[t] < below[t]) band[t] = below[t];
    }
  }
}

// Strip samples flagged in `jackpotMask` from the scale-sensitive fields that
// drive path and histogram views. The upper side of the envelopes and the best
// path are rebuilt from the remaining stored paths so the chart does not keep
// the removed jackpot curve as its visible extreme marker. A jackpot only ever
// adds money, so the lower extremes the engine measured over every sample are
// not rebuilt from the ~1000 stored paths, which would draw them shallower and
// stop them deepening with the sample count.
export function stripJackpots(result: SimulationResult): SimulationResult {
  const mask = result.jackpotMask;
  if (!mask || mask.length === 0) return result;

  const keepFinal: number[] = [];
  for (let i = 0; i < mask.length; i++) if (!mask[i]) keepFinal.push(i);
  if (keepFinal.length === mask.length) return result;

  const filteredFinal = new Float64Array(keepFinal.length);
  for (let i = 0; i < keepFinal.length; i++) {
    filteredFinal[i] = result.finalProfits[keepFinal[i]];
  }

  const histogram = histogramOf(filteredFinal, 60, false, true);
  const keptPaths: Float64Array[] = [];
  const keptSampleIndices: number[] = [];

  for (let i = 0; i < result.samplePaths.sampleIndices.length; i++) {
    const globalIdx = result.samplePaths.sampleIndices[i];
    if (!mask[globalIdx]) {
      keptPaths.push(result.samplePaths.paths[i]);
      keptSampleIndices.push(globalIdx);
    }
  }

  // The engine keeps the path of the lowest final over all samples; it stays
  // the real worst run unless that very sample is a hidden one.
  let lowestIdx = 0;
  for (let i = 1; i < result.finalProfits.length; i++) {
    if (result.finalProfits[i] < result.finalProfits[lowestIdx]) lowestIdx = i;
  }
  const worstRunIsKept = !mask[lowestIdx];

  let best = result.samplePaths.best;
  let worst = result.samplePaths.worst;
  if (keptPaths.length > 0) {
    let bestValue = -Infinity;
    let worstValue = Infinity;
    let bestIdx = 0;
    let worstIdx = 0;
    for (let i = 0; i < keptPaths.length; i++) {
      const path = keptPaths[i];
      const value = path.length > 0 ? path[path.length - 1] : 0;
      if (value > bestValue) {
        bestValue = value;
        bestIdx = i;
      }
      if (value < worstValue) {
        worstValue = value;
        worstIdx = i;
      }
    }
    best = keptPaths[bestIdx];
    if (!worstRunIsKept) worst = keptPaths[worstIdx];
  }

  const rebuilt = rebuildEnvelopesFromPaths(result.envelopes, keptPaths);
  // Hidden runs shift every quantile of what is left, so past the share where
  // the filter stops being a tidy-up the all-sample percentiles no longer
  // describe the remaining runs. The min is a pointwise extreme and still holds.
  const hiddenShare = 1 - keepFinal.length / mask.length;
  const keepEngineLowerTail = hiddenShare <= JACKPOT_AUTO_HIDE_MAX_SHARE;
  const envelopes =
    keptPaths.length === 0
      ? rebuilt
      : {
          ...rebuilt,
          min: result.envelopes.min,
          ...(keepEngineLowerTail
            ? {
                p0015: result.envelopes.p0015,
                p025: result.envelopes.p025,
                p05: result.envelopes.p05,
                p15: result.envelopes.p15,
              }
            : null),
        };
  if (keptPaths.length > 0) liftUpperBandsToLowerTail(envelopes);
  return {
    ...result,
    finalProfits: filteredFinal,
    histogram,
    envelopes,
    samplePaths: {
      ...result.samplePaths,
      paths: keptPaths,
      sampleIndices: keptSampleIndices,
      best,
      worst,
    },
  };
}
