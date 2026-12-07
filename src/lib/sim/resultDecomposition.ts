/**
 * Per-row variance decomposition. Splits the schedule's mean and variance
 * back onto the rows that produced it, plus the per-row Kelly readouts the
 * decomposition chart shows next to each bar.
 */
import type { CompiledSchedule } from "./engineTypes";
import type { RowDecomposition } from "./types";

export function buildRowDecomposition(
  rowProfits: Float64Array,
  rowBountyProfits: Float64Array,
  S: number,
  numRows: number,
  compiled: CompiledSchedule,
): RowDecomposition[] {
  // Two-pass centered variance over rowProfits (row-major by sample): avoids
  // catastrophic cancellation of ΣX² − S·m² on high-mean / low-variance or
  // constant rows, and pins constant rows to exact mean and zero variance.
  const decomposition: RowDecomposition[] = new Array(numRows);
  const rowMeans = new Float64Array(numRows);
  const rowMins = new Float64Array(numRows).fill(Number.POSITIVE_INFINITY);
  const rowMaxs = new Float64Array(numRows).fill(Number.NEGATIVE_INFINITY);
  const rowVariances = new Float64Array(numRows);
  const rowBountySums = new Float64Array(numRows);
  for (let s = 0; s < S; s++) {
    const base = s * numRows;
    for (let r = 0; r < numRows; r++) {
      const v = rowProfits[base + r];
      rowMeans[r] += v;
      if (v < rowMins[r]) rowMins[r] = v;
      if (v > rowMaxs[r]) rowMaxs[r] = v;
      rowBountySums[r] += rowBountyProfits[base + r];
    }
  }
  const isConstant = new Uint8Array(numRows);
  for (let r = 0; r < numRows; r++) {
    const constant = S > 0 && Number.isFinite(rowMeans[r]) && rowMins[r] === rowMaxs[r];
    isConstant[r] = constant ? 1 : 0;
    rowMeans[r] = constant ? rowMins[r] : rowMeans[r] / S;
  }
  if (S > 1) {
    for (let s = 0; s < S; s++) {
      const base = s * numRows;
      for (let r = 0; r < numRows; r++) {
        const d = rowProfits[base + r] - rowMeans[r];
        rowVariances[r] += d * d;
      }
    }
    const inv = 1 / (S - 1);
    for (let r = 0; r < numRows; r++) {
      rowVariances[r] = isConstant[r] ? 0 : rowVariances[r] * inv;
    }
  }
  const totalRowVarSum = rowVariances.reduce((a, b) => a + b, 0) || 1;
  for (let r = 0; r < numRows; r++) {
    // Per-row Kelly: f* = mean / variance on the row's slot distribution.
    // Only meaningful when the row has positive EV and non-zero variance;
    // otherwise Kelly is undefined (we emit 0 / Infinity respectively).
    const rv = rowVariances[r];
    const rm = rowMeans[r];
    // Same convention as the schedule-level Kelly: B* = σ²/μ,
    // f* = rowBuyIns / B* (dimensionless).
    const rowKellyBankroll =
      rm > 0 && rv > 1e-9 ? rv / rm : Number.POSITIVE_INFINITY;
    const rowKellyFraction =
      rm > 0 && rv > 1e-9 ? compiled.rowBuyIns[r] / rowKellyBankroll : 0;
    decomposition[r] = {
      rowId: compiled.rowIds[r],
      label: compiled.rowLabels[r],
      mean: rm,
      stdDev: Math.sqrt(rv),
      varianceShare: rv / totalRowVarSum,
      bountyMean: rowBountySums[r] / S,
      tournamentsPerSample: compiled.rowCounts[r],
      totalBuyIn: compiled.rowBuyIns[r],
      kellyFraction: rowKellyFraction,
      kellyBankroll: rowKellyBankroll,
    };
  }
  return decomposition;
}
