/**
 * Canonical types for the cash-game variance simulator.
 *
 * Intentionally decoupled from MTT `SimulationInput` / `SimulationResult`.
 * The two engines share the RNG (`sampleStream`) and chart
 * components, but speak different algebra: MTT lives in buy-in / place / payout,
 * cash lives in bb/100 / hands / bankroll random walk.
 *
 * Input primary units: `bb/100` and `hands`. The hot loop never sees $.
 * Money conversions happen at the boundary (`CashResult.$USD` fields) so the
 * display layer can swap `$ / BB / bb/100` without re-running the MC.
 */

/**
 * One stake / room row in a mix. All bb-denominated fields are native to the
 * row's own bbSize — the engine rescales to the reference bb (`CashInput.bbSize`)
 * when running the hot loop.
 */
export interface CashStakeRow {
  /** UI label only — not used by the engine. */
  label?: string;
  wrBb100: number;
  sdBb100: number;
  /** This row's big-blind in USD. */
  bbSize: number;
  /** Share of total hands, 0..1. Normalized across rows if the sum diverges. */
  handShare: number;
  rake: {
    enabled: boolean;
    contributedRakeBb100: number;
    advertisedRbPct: number;
    pvi: number;
  };
}

/** Inputs the user actually fills in. */
export interface CashInput {
  type: "cash";

  /**
   * Expected winrate in big blinds per 100 hands. Ignored when `stakes` has
   * length ≥ 1 (each row provides its own).
   */
  wrBb100: number;
  /**
   * Per-100-hand standard deviation of winrate in big blinds. Ignored in mix
   * mode.
   */
  sdBb100: number;
  /** Total hands to simulate per path. */
  hands: number;
  /** Number of MC paths. */
  nSimulations: number;

  /**
   * Reference big-blind size in USD. When `stakes` is set, this is the
   * denomination bankroll is reported in — rows with a different bbSize
   * scale their contribution by `row.bbSize / bbSize`.
   */
  bbSize: number;

  /**
   * Legacy single-stake rake block. Used when `stakes` is absent.
   * In mix mode each row carries its own rake block.
   */
  rake: {
    enabled: boolean;
    /** Rake the user contributes, bb/100. User reads this from tracker (PT4/HM2). */
    contributedRakeBb100: number;
    /** Advertised RB percent, 0..100. */
    advertisedRbPct: number;
    /** PVI coefficient ∈ (0, 1]. Default 1.0 = site pays full advertised RB. */
    pvi: number;
  };

  /** Optional time lens for `$/hour` derived output. */
  hoursBlock?: {
    handsPerHour: number;
  };

  /** User-facing risk lens in BB for odds / threshold-crossing summaries. */
  riskBlock?: {
    thresholdBb: number;
  };

  /** PRNG base seed. */
  baseSeed: number;

  /**
   * Optional true-winrate uncertainty σ (bb/100). When > 0, each simulated
   * career draws one persistent shift `Δwr ~ N(0, wrStdErr)` applied to every
   * row's winrate (scaled by `row.bbSize / bbSize`), matching MTT's `roiStdErr`.
   */
  wrStdErr?: number;

  /**
 * Optional mix of stakes / rooms. When length ≥ 1, the engine runs
   * a deterministic interleaved schedule of fixed-size blocks. Each row owns
   * `round(share_r × hands)` hands of every path, but path-dependent metrics
   * (drawdown / recovery) no longer see a fake “all NL100 first, all NL200
   * later” regime split. Rates are rescaled to the reference bb (`bbSize`).
   * When absent or empty, behavior is byte-identical to the legacy
   * single-stake path.
   */
  stakes?: CashStakeRow[];
}

/**
 * Bankroll trajectory expressed in BB (not $). The display layer multiplies
 * by `bbSize` at render time so toggling `$ / BB` doesn't re-run the MC.
 */
export interface CashSamplePaths {
  /** x-axis in hands (not 100-hand blocks). */
  x: Int32Array;
  /** Up to first ~200 paths (memory cap), each `x.length` long. */
  paths: Float64Array[];
  /** Path indices in the [0, nSimulations) space. */
  sampleIndices: number[];
  /**
   * Per-hand engine values parallel to `paths`. The stored trajectory is a
   * checkpoint grid, so recomputing these from it under-reports; the UI must
   * read them here to agree with the drawdown / breakeven histograms.
   */
  maxDrawdownBb: Float64Array;
  longestBelowPeakHands: Int32Array;
  /** Pointwise best / worst across the stored hi-res path bundle. */
  best: Float64Array;
  worst: Float64Array;
  /** Actual single best / worst individual career across ALL simulated paths. */
  realBestPath: Float64Array;
  realWorstPath: Float64Array;
  realBestSample: number;
  realWorstSample: number;
  /** Exact pointwise min / max across ALL simulated paths on the hi-res grid. */
  hiResMin: Float64Array;
  hiResMax: Float64Array;
}

export interface CashSwingEntry {
  rank: number;
  sampleIndex: number;
  /** Positive magnitude in BB (drawdown depth for downswings, run-up height for upswings). */
  magnitudeBb: number;
  finalBb: number;
  longestBreakevenHands: number;
  /** Hands to recover from deepest drawdown (-1 unrecovered, -2 no drawdown). */
  recoveryHands: number;
}

export interface CashEnvelopes {
  x: Int32Array;
  mean: Float64Array;
  p05: Float64Array;
  p95: Float64Array;
  p15: Float64Array;
  p85: Float64Array;
  p025: Float64Array;
  p975: Float64Array;
  min: Float64Array;
  max: Float64Array;
}

export interface CashMixBreakdownRow {
  label?: string;
  wrBb100: number;
  sdBb100: number;
  bbSize: number;
  hands: number;
  handShare: number;
  expectedEvBb: number;
  varianceBb2: number;
  varianceShare: number;
  rakePaidBb: number;
  rakeShare: number;
  rbEarnedBb: number;
  rbShare: number;
}

/**
 * Engine output. All bankroll-valued fields are in BB; the UI multiplies by
 * `bbSize` to render $. `rakePaidBb` and `rbEarnedBb` are totals over the
 * full `hands` horizon — helpful for sanity-check panels.
 */
export interface CashResult {
  type: "cash-result";
  echoInput: CashInput;

  /** Count of paths actually run. */
  samples: number;

  /** BB at the end of each path (length = samples). */
  finalBb: Float64Array;
  /** Histogram of final BB. */
  histogram: { binEdges: number[]; counts: number[] };

  samplePaths: CashSamplePaths;
  envelopes: CashEnvelopes;
  /** Envelopes upsampled onto `samplePaths.x` and clamped to `[hiResMin, hiResMax]`. */
  hiResEnvelopes: CashEnvelopes;
  /** Top-3 worst downswings across all simulated paths. */
  downswings: CashSwingEntry[];
  /** Top-3 largest upswings (max run-up from trough) across all simulated paths. */
  upswings: CashSwingEntry[];

  /** Max drawdown (BB, positive magnitude) per sample. */
  drawdownHistogram: { binEdges: number[]; counts: number[] };
  /** Longest breakeven stretch (hands below current peak) per sample. */
  longestBreakevenHistogram: { binEdges: number[]; counts: number[] };
  /** Time from deepest drawdown back to recovery (hands); unrecovered tracked separately. */
  recoveryHistogram: { binEdges: number[]; counts: number[] };
  /** Row-level decomposition of the active stake mix. Absent in single-stake mode. */
  mixBreakdown?: {
    rows: CashMixBreakdownRow[];
    totalVarianceBb2: number;
  };
  /** User-facing odds over distance at the same checkpoint grid as `envelopes`. */
  oddsOverDistance: {
    x: Int32Array;
    /** Positive BB threshold tracked by the risk lens. */
    thresholdBb: number;
    /** P(bankroll > 0) at each checkpoint. */
    profitShare: Float64Array;
    /** P(bankroll <= -thresholdBb) at each checkpoint. */
    belowThresholdNowShare: Float64Array;
    /** The same two shares with rakeback taken out of every path; absent when none was earned. */
    withoutRakeback?: {
      profitShare: Float64Array;
      belowThresholdNowShare: Float64Array;
    };
  };
  /** Convergence of sample-mean winrate as the MC progresses. */
  convergence: {
    x: Int32Array;
    mean: Float64Array;
    seLo: Float64Array;
    seHi: Float64Array;
  };

  stats: {
    /** Theoretical (from input). */
    expectedEvBb: number;
    expectedEvUsd: number;
    /** Realized from sample. */
    meanFinalBb: number;
    meanFinalUsd: number;
    /** Distribution landmarks for final BR. */
    finalBbMedian: number;
    finalBbP01: number;
    finalBbP05: number;
    finalBbP95: number;
    finalBbP99: number;
    finalBbMin: number;
    finalBbMax: number;
    /** Realized SD of final BR. */
    sdFinalBb: number;
    /** Higher moments & risk-adjusted ratios (matching MTT AdvancedStatsCard). */
    skewness: number;
    kurtosis: number;
    sharpe: number;
    sortino: number;
    var95Bb: number;
    cvar95Bb: number;
    /** Aggregate theoretical drift (incl. RB) and SD in reference bb/100. */
    effectiveWrBb100: number;
    effectiveSdBb100: number;
    /** Monte Carlo standard error of the simulated mean winrate (bb/100). */
    mcSeMeanBb100: number;
    /** P(final > 0). */
    probProfit: number;
    /** P(final < 0). */
    probLoss: number;
    /** Share of paths whose running minimum stayed >= 0 over the whole horizon.
     *  Null in the view without rakeback: troughs are only known with it, and the
     *  figure could contradict the shifted odds it is nested with. */
    neverBelowZeroFrac: number | null;
    /** Share of paths that finished > 0 AND never touched <= -thresholdBb.
     *  Null in the view without rakeback, for the same reason. */
    probUpNeverBelowThreshold: number | null;
    /** Share of paths whose running minimum touched `<= -thresholdBb`
     *  WITHIN the simulated horizon. This is finite-horizon RoR and
     *  underestimates the asymptotic risk on short samples. See
     *  `riskOfRuinAsymptotic` for the long-run closed-form. Null in the view
     *  without rakeback, as `neverBelowZeroFrac`. */
    probBelowThresholdEver: number | null;
    /** P(true winrate ≤ 0) under `wrStdErr`; 0 or 1 when the winrate is taken as known. */
    probTrueWrNonPositive: number;
    /**
     * Closed-form infinite-horizon Risk of Ruin for the schedule's effective
     * drift / variance per hand, averaged over the winrate uncertainty.
     */
    riskOfRuinAsymptotic: number;
    /**
     * Closed-form Brownian recommended bankrolls (BB) for 1% / 5% / 10% of the
     * same RoR. Infinity once `probTrueWrNonPositive` reaches the target.
     */
    minBankrollRoR1pctBb: number;
    minBankrollRoR5pctBb: number;
    minBankrollRoR10pctBb: number;
    /** Empirical finite-horizon minimum bankrolls (BB) strictly exceeding (1 - alpha) of worst troughs. */
    minBankrollEmpirical1pctBb: number;
    minBankrollEmpirical5pctBb: number;
    /** Full-Kelly optimal bankroll `σ² / μ` in BB at the entered winrate (Infinity when μ <= 0). */
    kellyBankrollBb: number;
    /** Distribution landmarks for max drawdown. */
    maxDrawdownMean: number;
    maxDrawdownMedian: number;
    maxDrawdownP95: number;
    maxDrawdownP99: number;
    maxDrawdownWorst: number;
    /** Typical longest below-peak stretch, in hands. */
    longestBreakevenMedian: number;
    /** Recovery stats over recovered paths only; NaN when none recovered. */
    recoveryMedian: number;
    recoveryP90: number;
    /** Fraction of samples that never recovered after their deepest drawdown. */
    recoveryUnrecoveredShare: number;

    /** Rake paid over the full horizon (per-path mean, BB). */
    meanRakePaidBb: number;
    /** RB earned over the full horizon (per-path mean, BB). Includes PVI. */
    meanRbEarnedBb: number;
    /** Hourly EV in $ if hoursBlock supplied; undefined otherwise. */
    hourlyEvUsd?: number;
  };
}
