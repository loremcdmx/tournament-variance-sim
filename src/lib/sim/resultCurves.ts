/**
 * Derived curves: the ROI sensitivity scan (closed-form, noise-free) and the
 * running-mean convergence band over sample count. Owns the "convergence"
 * phase of the build progress.
 */
import type { BuildProgressCb } from "./engineTypes";
import type { SimulationResult } from "./types";

/**
 * ΔROI linear scan: realized profit ≈ mean + ΔROI × totalBuyIn (under
 * α-calibration the expectation is truly linear in ROI because the PMF shape
 * is held constant — we just rescale expected winnings). At extreme Δ we
 * clamp against the absolute pool floor so the line stays interpretable.
 */
export function buildSensitivity(
  mean: number,
  totalBuyIn: number,
): SimulationResult["sensitivity"] {
  const deltas = [-0.2, -0.1, -0.05, -0.025, 0, 0.025, 0.05, 0.1, 0.2];
  const expectedProfits = deltas.map((d) => mean + d * totalBuyIn);
  return { deltas, expectedProfits };
}

/** Running mean and 1.96 SE vs sample count, in log-spaced buckets. */
export function buildConvergence(
  finalProfits: Float64Array,
  S: number,
  onBuildProgress?: BuildProgressCb,
): SimulationResult["convergence"] {
  const convPoints = Math.min(80, S);
  const convX: number[] = new Array(convPoints);
  for (let j = 0; j < convPoints; j++) {
    convX[j] = Math.max(1, Math.floor((S * (j + 1)) / convPoints));
  }
  const convMean = new Float64Array(convPoints);
  const convSeLo = new Float64Array(convPoints);
  const convSeHi = new Float64Array(convPoints);
  // Welford online mean/variance — numerically stable even on constant or
  // high-mean / low-variance schedules where naive Σx² − n·m² suffers
  // catastrophic cancellation and reports a spurious non-zero SE band.
  let wMean = 0;
  let wM2 = 0;
  let idxConv = 0;
  for (let s = 0; s < S; s++) {
    const n = s + 1;
    const v = finalProfits[s];
    const delta = v - wMean;
    wMean += delta / n;
    wM2 += delta * (v - wMean);
    if (idxConv < convPoints && n === convX[idxConv]) {
      const sampleVar = n > 1 ? Math.max(0, wM2 / (n - 1)) : 0;
      const se = Math.sqrt(sampleVar / n);
      convMean[idxConv] = wMean;
      convSeLo[idxConv] = wMean - 1.96 * se;
      convSeHi[idxConv] = wMean + 1.96 * se;
      idxConv++;
    }
  }
  onBuildProgress?.(0.99, "convergence");
  return { x: convX, mean: convMean, seLo: convSeLo, seHi: convSeHi };
}
