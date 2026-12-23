"use client";

import { RangeInput } from "@/components/ui/RangeInput";
import { RecomputingStatus } from "@/components/results/RecomputingStatus";
import {
  memo,
  useContext,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type ReactEventHandler,
} from "react";
import type {
  FinishModelId,
  SimulationInput,
  SimulationResult,
  TournamentRow,
} from "@/lib/sim/types";
import { rowHasActiveBounty } from "@/lib/sim/gameType";
import { finishModelSupportsTargetRoi } from "@/lib/sim/finishModel";
import { noiseChannelsActive, tiltChannelsActive } from "@/lib/sim/convergencePolicy";
import { type RunMode } from "@/lib/trajectorySelection";
import { useLocale, useT } from "@/lib/i18n/LocaleProvider";
import { numberLocaleTag } from "@/lib/i18n/numberLocale";
import { withPlural } from "@/lib/i18n/plural";
import { useAdvancedMode } from "@/lib/ui/AdvancedModeProvider";
import { pdComparePaneKeys, pdDiffCopyKeys, pdOverlayLabelKeys } from "@/lib/ui/pdComparePanes";
import { useLocalStorageState } from "@/lib/ui/useLocalStorageState";
import type { DictKey } from "@/lib/i18n/dict";
import type { PersistedState } from "@/lib/persistence";
import { STANDARD_PRESETS } from "@/lib/sim/modelPresets";
import {
  DEFAULT_EXTREME_STYLES,
  DEFAULT_LINE_STYLE_PRESET,
  LINE_STYLE_PRESETS,
  LINE_STYLE_PRESET_META,
  LINE_STYLE_PRESET_ORDER,
  PRIMEDOPE_PANE_PRESET,
  applyLineStyleOverrides,
  isLineEnabled,
  loadExtremeStyles,
  loadLineStylePreset,
  loadLineStyleOverrides,
  saveExtremeStyles,
  saveLineStylePreset,
  saveLineStyleOverrides,
  type ExtremeKey,
  type ExtremeStyles,
  type LineStylePreset,
  type LineStylePresetId,
  type LineStyleOverrides,
  type OverridableLineKey,
} from "@/lib/lineStyles";
import {
  DEFAULT_REF_LINES,
  loadRefLines,
  roiLabel,
  saveRefLines,
  type RefLineConfig,
} from "@/lib/results/refLines";
import {
  computeSatelliteStats,
  hasSatelliteRow,
  isSatelliteOnlySchedule,
  satelliteRakebackPerSession,
} from "@/lib/results/satellite";
import {
  computeHeadlineStats,
  leaderboardPromoHeadlineShift,
} from "@/lib/results/headlineStats";
import {
  buildRunShareState,
  type RunStatsSummary,
} from "@/lib/results/runExport";
import {
  computeExpectedLeaderboardCurve,
  computeExpectedRakebackCurve,
  shiftResultByRakeback,
  hideJackpotsByDefault,
  jackpotHiddenShareAcross,
  stripJackpots,
  supportsJackpotFilter,
} from "@/lib/results/trajectoryTransforms";
import {
  GLOBAL_UNIT_KEY,
  fmt,
  formatMinimumBankroll,
  formatPerUnitAmount,
  intFmt,
  loadUnitMode,
  makeAbiMoney,
  makeUsdMoney,
  mergedHistogramDomain,
  pct,
  pctDelta,
  saveUnitMode,
  countOrDash,
  type UnitMode,
} from "@/lib/results/formatters";
import {
  AbiContext,
  MoneyFmtContext,
  UnitScope,
  useMoneyFmt,
  type UnitCtxValue,
} from "./results/UnitContext";
import type { ControlsState } from "./ControlsPanel";
import { DistributionChart } from "./charts/DistributionChart";
import { OVERLAY_SERIES } from "./charts/overlaySeries";
import { RefLineRoiInput } from "./results/RefLineRoiInput";
import { VolumePlanningPanel } from "./VolumePlanningPanel";
import {
  BigStat,
  MiniStat,
  StatGroup,
  tailSampleBacking,
} from "./results/StatCards";
import {
  AdvancedStatsCard,
  PrimeDopeWeaknessCard,
  SettingsDumpCard,
} from "./results/ResultsPanels";
import { RunExportActions } from "./results/RunExportActions";
import {
  TrajectoryPlot,
  buildTrajectoryAssets,
  computeYRange,
} from "./results/TrajectoryPlot";
import { Card } from "./ui/Section";
import { InfoTooltip } from "./ui/Tooltip";
import {
  CalibrationNotices,
  CopyPdDiagButton,
  PdCompareToggles,
  PrimedopeDiff,
  PrimedopeReportCard,
  PrimedopeReproduceButton,
} from "./results/PrimedopeDiagnostics";

// Typed map FinishModelId → DictKey. Adding a new FinishModelId without
// a dict entry is a compile error instead of a runtime "Cannot read
// properties of undefined (reading 'ru')" crash in LocaleProvider.
const FINISH_MODEL_LABEL_KEY: Record<FinishModelId, DictKey> = {
  "power-law": "model.power-law",
  "linear-skill": "model.linear-skill",
  "stretched-exp": "model.stretched-exp",
  "plackett-luce": "model.plackett-luce",
  uniform: "model.uniform",
  empirical: "model.empirical",
  "freeze-realdata-step": "model.freeze-realdata-step",
  "freeze-realdata-linear": "model.freeze-realdata-linear",
  "freeze-realdata-tilt": "model.freeze-realdata-tilt",
  "pko-realdata-step": "model.pko-realdata-step",
  "pko-realdata-linear": "model.pko-realdata-linear",
  "pko-realdata-tilt": "model.pko-realdata-tilt",
  "mystery-realdata-step": "model.mystery-realdata-step",
  "mystery-realdata-linear": "model.mystery-realdata-linear",
  "mystery-realdata-tilt": "model.mystery-realdata-tilt",
  "powerlaw-realdata-influenced": "model.powerlaw-realdata-influenced",
};

interface Props {
  result: SimulationResult;
  bankroll?: number;
  schedule?: TournamentRow[];
  scheduleRepeats?: number;
  compareMode?: "random" | "primedope";
  modelPresetId?: string;
  finishModelId?: FinishModelId;
  finishModel?: SimulationInput["finishModel"];
  settings?: ControlsState;
  shareState?: PersistedState;
  elapsedMs?: number | null;
  availableRuns?: number;
  activeRunIdx?: number;
  /** Seed of the cached run currently on screen. */
  activeSeed?: number | null;
  onSelectRun?: (idx: number) => void;
  backgroundStatus?: "idle" | "computing" | "full";
  onUsePdPayoutsChange?: (v: boolean) => void;
  onUsePdFinishModelChange?: (v: boolean) => void;
  onUsePdRakeMathChange?: (v: boolean) => void;
  pdPendingFlags?: Partial<Pick<SimulationInput, "usePrimedopePayouts" | "usePrimedopeFinishModel" | "usePrimedopeRakeMath">> | null;
  pdOverrideStatus?: "idle" | "running" | "done" | "error";
  pdOverrideProgress?: number;
}

// Pure formatters live in `src/lib/results/formatters.ts`.
// React-coupled unit machinery (MoneyFmtContext, useMoneyFmt,
// AbiContext, UnitScope) lives in `./results/UnitContext.tsx`.

function ResultsViewImpl({
  result,
  bankroll = 0,
  schedule,
  scheduleRepeats,
  compareMode,
  modelPresetId,
  finishModelId,
  finishModel,
  settings,
  shareState,
  elapsedMs,
  availableRuns = 0,
  activeRunIdx = 0,
  activeSeed,
  onSelectRun,
  backgroundStatus = "idle",
  onUsePdPayoutsChange,
  onUsePdFinishModelChange,
  onUsePdRakeMathChange,
  pdPendingFlags,
  pdOverrideStatus = "idle",
  pdOverrideProgress = 0,
}: Props) {
  const t = useT();
  const { locale } = useLocale();
  const numberLocale = numberLocaleTag(locale);
  const { advanced } = useAdvancedMode();

  const isPrimeDopeCompare = compareMode === "primedope";
  const pdChart = isPrimeDopeCompare
    ? (result.comparison ?? null)
    : null;
  const hasPrimeDopeCompare = isPrimeDopeCompare && pdChart != null;
  // When comparing against PrimeDope on a PKO schedule, the right pane
  // actually shows "same schedule, bounties stripped" because PrimeDope
  // has no PKO support — useSimulation swaps the pass. Detect from the
  // schedule so we can relabel the pane and explain the substitution.
  const hasPko = (schedule ?? []).some(rowHasActiveBounty);
  const pdPkoFallback = isPrimeDopeCompare && hasPko;
  // Under the "Like PrimeDope" preset the first pass is the binary-ITM one and
  // the comparison is our own model, so the PD labels move to the other side.
  const pdPresetFlip = modelPresetId === "primedope" && isPrimeDopeCompare;
  const pdLabelKeys = pdOverlayLabelKeys({ pdPresetFlip, pdPkoFallback });
  const pdDiffKeys = pdDiffCopyKeys({ pdPresetFlip, pdPkoFallback });
  const ourModelLabel = finishModelId
    ? t(FINISH_MODEL_LABEL_KEY[finishModelId])
    : t("twin.runB");
  const overlayLabel = pdLabelKeys.secondIsOurs
    ? ourModelLabel
    : pdLabelKeys.overlayKey
      ? t(pdLabelKeys.overlayKey)
      : "PrimeDope";
  const primaryLegendLabel = pdLabelKeys.primaryLegendKey
    ? t(pdLabelKeys.primaryLegendKey)
    : undefined;

  // Default ON in compare mode: the whole point of the side-by-side view is
  // to see how the two models differ, and the tail-level differences live in
  // the histograms (max-DD, final profit), not the trajectory fan.
  const [overlayPd, setOverlayPd] = useState(true);

  // Shared RB view switch — drives trajectory + profit-histogram + scalar-
  // shiftable stats (BigStat expectedProfit / probProfit, and their PD twins).
  // Engine bakes RB into everything, so default matches engine output when
  // RB > 0; toggling OFF reveals the game-only view. Drawdown / streak stats
  // stay as engine output since RB reshapes those nonlinearly.
  const rbFrac = Math.max(0, (settings?.rakebackPct ?? 0) / 100);
  const itmGlobalEnabled = settings?.itmGlobalEnabled ?? false;
  const itmGlobalPct = settings?.itmGlobalPct ?? 0;
  const planningItmTarget = useMemo(
    () => ({ enabled: itmGlobalEnabled, pct: itmGlobalPct }),
    [itmGlobalEnabled, itmGlobalPct],
  );
  // Rakeback %, schedule, and repeats all feed a chain of heavy post-hoc
  // memos below (share-curve rebuild + shifted trajectory/distribution
  // clones on the stored chart assets).
  // Typing in the rakeback field or clicking through the buy-in / format
  // dropdown would otherwise block the keystroke on that whole chain.
  // Defer the values so the input frame commits first; React then re-runs
  // the heavy memos behind the input. `rbRecomputing` drives a small
  // "пересчёт…" badge so the gap between click and visible update isn't
  // read as "frozen".
  const deferredRbFrac = useDeferredValue(rbFrac);
  const deferredSchedule = useDeferredValue(schedule);
  const deferredScheduleRepeats = useDeferredValue(scheduleRepeats);
  const rbRecomputing =
    rbFrac !== deferredRbFrac ||
    schedule !== deferredSchedule ||
    scheduleRepeats !== deferredScheduleRepeats;
  const rakebackCurve = useMemo(
    () =>
      deferredSchedule && deferredScheduleRepeats != null
        ? computeExpectedRakebackCurve(
            deferredSchedule,
            deferredScheduleRepeats,
            deferredRbFrac,
            result.samplePaths.x,
          )
        : null,
    [deferredSchedule, deferredScheduleRepeats, deferredRbFrac, result.samplePaths.x],
  );
  const pdRakebackCurve = useMemo(
    () =>
      pdChart && deferredSchedule && deferredScheduleRepeats != null
        ? computeExpectedRakebackCurve(
            deferredSchedule,
            deferredScheduleRepeats,
            deferredRbFrac,
            pdChart.samplePaths.x,
          )
        : null,
    [pdChart, deferredSchedule, deferredScheduleRepeats, deferredRbFrac],
  );
  // Four independent region toggles — each controls whether its region
  // shows RB baked in (engine default) or subtracts it for the game-only view.
  // All default to rbFrac > 0 so initial view matches engine output.
  const [rbTraj, setRbTraj] = useState<boolean>(rbFrac > 0);
  const [rbStats, setRbStats] = useState<boolean>(rbFrac > 0);
  const [rbDist, setRbDist] = useState<boolean>(rbFrac > 0);
  // BR-leaderboard cashflow shift: LB EV is computed and shown in the BR
  // widget but the engine's trajectory / mean / VaR don't see it. Add it
  // via a deterministic monotone curve (linear over tournaments) so paths
  // visually include the side-channel. Default-on when promo exists; user
  // can flip off to see the pure-game view.
  // NB: drawdown / longest-cashless / RoR are intentionally NOT shifted.
  // A cumulative add-on can change drawdowns and RoR. Recomputing those
  // metrics needs full-sample paths, so retain the labeled engine values.
  const lbExpectedPayout =
    result.battleRoyaleLeaderboardPromo?.expectedPayout ?? 0;
  const lbCurve = useMemo(
    () =>
      computeExpectedLeaderboardCurve(
        lbExpectedPayout,
        result.tournamentsPerSample,
        Array.from(result.samplePaths.x),
      ),
    [lbExpectedPayout, result.tournamentsPerSample, result.samplePaths.x],
  );
  const pdLbCurve = useMemo(
    () =>
      pdChart
        ? computeExpectedLeaderboardCurve(
            pdChart.battleRoyaleLeaderboardPromo?.expectedPayout ?? 0,
            pdChart.tournamentsPerSample,
            Array.from(pdChart.samplePaths.x),
          )
        : null,
    [pdChart],
  );
  const [lbIncluded, setLbIncluded] = useState<boolean>(lbExpectedPayout > 0);
  // Reset the LB toggle when a fresh run flips whether promo is configured.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- A changed run default resets the user toggle once; ordinary user toggles remain independent.
    setLbIncluded(lbExpectedPayout > 0);
  }, [lbExpectedPayout]);
  // Mystery / mystery-royale runs whose envelope draw reaches ≥ 100× the mean
  // blow up the distribution x-axis and the trajectory y-axis. The toggle
  // strips them from both charts using the deterministic `jackpotMask` stored
  // on the result. Only surfaced when the schedule contains a mystery row so
  // non-mystery runs don't see a dead checkbox. How many runs that removes
  // grows with the distance (a few percent at 2k tournaments, most of the
  // sample at 100k), so the filter starts on only while it hides a small
  // share; the share itself is shown next to the checkbox.
  const canHideJackpots = useMemo(() => supportsJackpotFilter(schedule), [schedule]);
  const jackpotShare = useMemo(
    () => jackpotHiddenShareAcross([result, pdChart]),
    [result, pdChart],
  );
  // null = the user has not chosen yet and the share-based default applies.
  const [hideJackpotsChoice, setHideJackpots] = useState<boolean | null>(null);
  const hideJackpots = hideJackpotsChoice ?? hideJackpotsByDefault(jackpotShare);
  const deferredHideJackpots = useDeferredValue(hideJackpots);
  const jackpotShareLabel = `${(jackpotShare * 100).toLocaleString(numberLocale, {
    maximumFractionDigits: jackpotShare < 0.1 ? 1 : 0,
  })}%`;
  // rbFrac change resets each region toggle back to default. Users can flip
  // individual regions after; a new rbFrac (e.g. rakeback % edit in controls)
  // wipes those overrides. Three sets in one pass — React batches them.
  useEffect(() => {
    const on = rbFrac > 0;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- A new rakeback fraction resets all three user overrides together, preserving the existing run-change behavior.
    setRbTraj(on);
    setRbStats(on);
    setRbDist(on);
  }, [rbFrac]);
  // LB-cashflow-adjusted bases. Trajectory / dist / scalar-mean / probProfit
  // pipelines source from these so the deterministic LB EV folds into the
  // user-visible curve and into VaR / probProfit. drawdown / streak / RoR
  // KPIs read from raw `result.stats` directly — see comment on `lbCurve`
  // for why those stats are intentionally left at the engine output.
  const lbAdjustedResult = useMemo(
    () =>
      lbIncluded && lbCurve
        ? shiftResultByRakeback(result, lbCurve, 1)
        : result,
    [result, lbIncluded, lbCurve],
  );
  const lbAdjustedPdChart = useMemo(
    () =>
      pdChart && lbIncluded && pdLbCurve
        ? shiftResultByRakeback(pdChart, pdLbCurve, 1)
        : pdChart,
    [pdChart, lbIncluded, pdLbCurve],
  );
  // Build chart-facing variants separately from stats-facing variants so chart
  // filters like "hide jackpots" never leak into the scalar stats panels.
  const resultForCharts = useMemo(
    () =>
      canHideJackpots && deferredHideJackpots
        ? stripJackpots(lbAdjustedResult)
        : lbAdjustedResult,
    [lbAdjustedResult, deferredHideJackpots, canHideJackpots],
  );
  const pdChartForCharts = useMemo(
    () =>
      canHideJackpots && deferredHideJackpots && lbAdjustedPdChart
        ? stripJackpots(lbAdjustedPdChart)
        : lbAdjustedPdChart,
    [lbAdjustedPdChart, deferredHideJackpots, canHideJackpots],
  );
  const resultChartsNoRb = useMemo(
    () =>
      rakebackCurve
        ? shiftResultByRakeback(resultForCharts, rakebackCurve, -1)
        : resultForCharts,
    [resultForCharts, rakebackCurve],
  );
  const pdChartChartsNoRb = useMemo(
    () =>
      pdChartForCharts && pdRakebackCurve
        ? shiftResultByRakeback(pdChartForCharts, pdRakebackCurve, -1)
        : pdChartForCharts,
    [pdChartForCharts, pdRakebackCurve],
  );
  const resultStatsNoRb = useMemo(
    () =>
      rakebackCurve
        ? shiftResultByRakeback(lbAdjustedResult, rakebackCurve, -1)
        : lbAdjustedResult,
    [lbAdjustedResult, rakebackCurve],
  );
  const pdChartStatsNoRb = useMemo(
    () =>
      lbAdjustedPdChart && pdRakebackCurve
        ? shiftResultByRakeback(lbAdjustedPdChart, pdRakebackCurve, -1)
        : lbAdjustedPdChart,
    [lbAdjustedPdChart, pdRakebackCurve],
  );
  const pickChartResult = (on: boolean) =>
    on ? resultForCharts : resultChartsNoRb;
  const pickChartPd = (on: boolean) =>
    on ? pdChartForCharts : pdChartChartsNoRb;
  // The seats card prints a stat, so it follows the stats toggle. Alone on the
  // page it leaves the chart toggle nothing to move.
  const satelliteNetShift = rbStats
    ? 0
    : -satelliteRakebackPerSession(schedule ?? [], scheduleRepeats ?? 1, rbFrac);
  const hasTrajectoryChart = !isSatelliteOnlySchedule(schedule);
  const displayResultTraj = pickChartResult(rbTraj);
  const displayPdChartTraj = pickChartPd(rbTraj);
  const displayResultStats = rbStats ? lbAdjustedResult : resultStatsNoRb;
  const displayPdChartStats = rbStats ? lbAdjustedPdChart : pdChartStatsNoRb;
  const displayResultDist = pickChartResult(rbDist);
  const displayPdChartDist = pickChartPd(rbDist);
  // Keep drawdown / streak / recovery views on the engine's full-sample
  // output. Recomputing them from stored hi-res paths would silently switch
  // the UI from "all samples" to "~1000 saved samples" and overstate
  // precision.
  const displayResultStreaks = result;
  const displayPdChartStreaks = pdChart;

  // Freeze the profit-dist x domain across both RB states so toggling
  // rbDist translates the bars inside a stable axis instead of auto-rescaling.
  const distProfitXDomain = useMemo<[number, number] | undefined>(() => {
    if (!rakebackCurve) return undefined;
    return mergedHistogramDomain(
      resultForCharts.histogram,
      resultChartsNoRb.histogram,
      pdChartForCharts?.histogram,
      pdChartChartsNoRb?.histogram,
    );
  }, [
    rakebackCurve,
    resultForCharts,
    resultChartsNoRb,
    pdChartForCharts,
    pdChartChartsNoRb,
  ]);
  const streakDrawdownXDomain = useMemo<[number, number] | undefined>(
    () =>
      mergedHistogramDomain(
        displayResultStreaks.drawdownHistogram,
        displayPdChartStreaks?.drawdownHistogram,
      ),
    [displayResultStreaks, displayPdChartStreaks],
  );
  const streakBreakevenXDomain = useMemo<[number, number] | undefined>(() => {
    return mergedHistogramDomain(
      displayResultStreaks.longestBreakevenHistogram,
      displayPdChartStreaks?.longestBreakevenHistogram,
    );
  }, [displayResultStreaks, displayPdChartStreaks]);
  const streakRecoveryXDomain = useMemo<[number, number] | undefined>(() => {
    return mergedHistogramDomain(
      displayResultStreaks.recoveryHistogram,
      displayPdChartStreaks?.recoveryHistogram,
    );
  }, [displayResultStreaks, displayPdChartStreaks]);

  const shiftedStats = displayResultStats.stats;
  const shiftedPdStats = displayPdChartStats?.stats;
  const lbFoldedIntoResult = lbIncluded && lbCurve != null;
  const observedPromoShift = leaderboardPromoHeadlineShift(
    lbExpectedPayout,
    lbFoldedIntoResult,
  );
  const headline = useMemo(
    () => computeHeadlineStats(displayResultStats, observedPromoShift),
    [displayResultStats, observedPromoShift],
  );
  const totalExpectedProfit = headline.expectedProfit;
  const totalMean = headline.mean;
  const totalMedian = headline.median;
  const totalMin = headline.min;
  const totalMax = headline.max;
  const s = result.stats;
  // With no bankroll the engine pins riskOfRuin to 0; printing "0.0%" would
  // read as "no risk" rather than "not modelled".
  const bankrollOff = bankroll <= 0;
  const ruinScaleOff =
    bankrollOff || (s.riskOfRuin === 0 && s.minBankrollRoR1pct === 0);
  const pdStats = pdChart?.stats;
  const pdObservedPromoShift = leaderboardPromoHeadlineShift(
    pdChart?.battleRoyaleLeaderboardPromo?.expectedPayout ?? 0,
    lbIncluded && pdLbCurve != null,
  );
  const pdExpectedProfit =
    displayPdChartStats != null
      ? computeHeadlineStats(displayPdChartStats, pdObservedPromoShift)
          .expectedProfit
      : undefined;
  const pdBadgeLabel = pdLabelKeys.badgeKey ? t(pdLabelKeys.badgeKey) : undefined;
  const roi = totalMean / displayResultStats.totalBuyIn;
  // A fixed-shape skill model or a pinned α never reads the ROI typed into the
  // rows, so say which ROI the expected profit really stands for.
  const fixedShapeRoiNote =
    ((finishModelId != null && !finishModelSupportsTargetRoi(finishModelId)) ||
      settings?.alphaOverride != null) &&
    displayResultStats.totalBuyIn > 0
      ? t("stat.expectedProfit.fixedShape").replace(
          "{roi}",
          `${((totalExpectedProfit / displayResultStats.totalBuyIn) * 100).toFixed(1)}%`,
        )
      : "";
  const tiltActive = settings != null && tiltChannelsActive(settings);
  // Browsing the cached seed batch swaps the displayed run without touching
  // the controls, so the exported seed is the active run's, not settings'.
  const runExportSeed = (activeSeed ?? settings?.seed ?? 0) >>> 0;
  const runExport = useMemo(
    () =>
      schedule && settings
        ? {
            shareState: shareState ?? buildRunShareState(schedule, settings, runExportSeed),
            stats: {
              samples: result.samples,
              seed: runExportSeed,
              mean: headline.mean,
              median: headline.median,
              p05: headline.p05,
              p95: headline.p95,
              stdDev: shiftedStats.stdDev,
              probProfit: shiftedStats.probProfit,
              riskOfRuin: bankrollOff ? null : s.riskOfRuin,
            } satisfies RunStatsSummary,
          }
        : null,
    [
      shareState,
      schedule,
      settings,
      runExportSeed,
      result.samples,
      headline,
      shiftedStats,
      bankrollOff,
      s.riskOfRuin,
    ],
  );
  const expectedProfitRangeRatio =
    Math.abs(totalMax - totalMin) > 1e-9
      ? (totalExpectedProfit - totalMin) /
        (totalMax - totalMin)
      : 0.5;
  const modelPreset = modelPresetId
    ? STANDARD_PRESETS.find((p) => p.id === modelPresetId)
    : undefined;
  const modelLabel = modelPreset
    ? t(modelPreset.labelKey)
    : finishModelId
    ? t(FINISH_MODEL_LABEL_KEY[finishModelId])
    : t("twin.runA");

  const abi = useMemo(() => {
    const xs = result.samplePaths.x;
    const lastX = xs[xs.length - 1] || 1;
    return result.totalBuyIn / lastX;
  }, [result]);
  const [unit, setUnit] = useLocalStorageState<UnitMode>(
    GLOBAL_UNIT_KEY,
    () => loadUnitMode(GLOBAL_UNIT_KEY),
    (v) => saveUnitMode(GLOBAL_UNIT_KEY, v),
    "abi",
  );
  const moneyFmt = useMemo<UnitCtxValue>(() => {
    const fmt = unit === "abi" ? makeAbiMoney(abi) : makeUsdMoney(numberLocale);
    return { ...fmt, unit, setUnit };
    // setUnit identity rotates on every render of useLocalStorageState — see
    // UnitScope's comment for why depending on it would re-create the memo each
    // render and rerender the entire MoneyFmtContext subtree.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit, abi, numberLocale]);
  // Shadow the module-level formatter inside ResultsView so existing
  // money(...) call sites pick up the unit-aware pair.
  const { money } = moneyFmt;
  const minimumBankroll = (value: number) => formatMinimumBankroll(value, unit, abi, numberLocale);
  const tourneys = (v: number) => countOrDash(v, t("unit.tourneyCount"), locale, "tournament", numberLocale);
  // The worst run's own longest flat stretch — `longestBreakevenMean` is the
  // average over all runs and already has its own card.
  const worstRunLongestBreakeven = result.downswings[0]?.longestBreakeven;
  const worstRunFlatline =
    worstRunLongestBreakeven != null
      ? tourneys(worstRunLongestBreakeven)
      : undefined;

  const [lineStylePresetId, setLineStylePresetId] =
    useLocalStorageState<LineStylePresetId>(
      "tvs.lineStylePreset.v1",
      loadLineStylePreset,
      saveLineStylePreset,
      DEFAULT_LINE_STYLE_PRESET,
    );
  const [lineOverrides, setLineOverrides] =
    useLocalStorageState<LineStyleOverrides>(
      "tvs.lineStyleOverrides.v1",
      loadLineStyleOverrides,
      saveLineStyleOverrides,
      {},
    );
  const linePreset = useMemo(
    () => applyLineStyleOverrides(LINE_STYLE_PRESETS[lineStylePresetId], lineOverrides),
    [lineStylePresetId, lineOverrides],
  );
  const maxRunsAvailable = displayResultTraj.samplePaths.paths.length;
  const runsCap = Math.min(1000, maxRunsAvailable);
  const maxRuns = runsCap;
  // Desired slider value is preserved even when a new sim lowers maxRuns
  // temporarily — we re-clamp on each render instead of mutating state in
  // an effect (which would trip react-hooks/set-state-in-effect).
  const [desiredVisibleRuns, setDesiredVisibleRuns] = useState(Math.min(100, maxRuns));
  const visibleRuns = Math.min(desiredVisibleRuns, maxRuns);
  const setVisibleRuns = setDesiredVisibleRuns;
  const [runMode, setRunMode] = useState<RunMode>("random");
  const deferredRunMode = useDeferredValue(runMode);
  const [trimTopPct, setTrimTopPct] = useState<number>(0);
  const [trimBotPct, setTrimBotPct] = useState<number>(0);
  const effectiveTrimTopPct = advanced ? trimTopPct : 0;
  const effectiveTrimBotPct = advanced ? trimBotPct : 0;
  const deferredTrimTopPct = useDeferredValue(effectiveTrimTopPct);
  const deferredTrimBotPct = useDeferredValue(effectiveTrimBotPct);
  // Heavy trajectory rebuild (uPlot series allocation + path binding) lags
  // on every drag tick when maxRuns is in the hundreds. useDeferredValue keeps
  // the slider input responsive by letting the chart catch up asynchronously.
  const deferredVisibleRuns = useDeferredValue(visibleRuns);

  const [refLines, setRefLines] = useLocalStorageState<RefLineConfig[]>(
    "tvs.refLines.v1",
    loadRefLines,
    saveRefLines,
    DEFAULT_REF_LINES,
  );

  // Stabilize the TrajectoryCard toolbar so unrelated re-renders (schedule
  // keystrokes, language switches) don't recreate this JSX subtree — combined
  // with memo(TrajectoryCard) this skips reconciliation for the whole card.
  const trajectoryToolbar = useMemo(
    () => (
      <div className="flex flex-col gap-2.5 xl:flex-row xl:items-start xl:justify-between">
        {advanced && (
          <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-md border border-[color:var(--color-border)]/80 bg-[color:var(--color-bg-elev)]/55 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.02)]">
            <div className="rounded-sm border border-[color:var(--color-border)]/70 bg-[color:var(--color-bg)]/70 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[color:var(--color-fg-dim)]">
              {t("lineStyle.label")}
            </div>
            <LineStylePresetPicker
              value={lineStylePresetId}
              onChange={setLineStylePresetId}
            />
            <LineStyleCustomizer
              preset={LINE_STYLE_PRESETS[lineStylePresetId]}
              overrides={lineOverrides}
              onChange={setLineOverrides}
              t={t}
            />
            <RefLineCustomizer value={refLines} onChange={setRefLines} t={t} />
          </div>
        )}
        <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-md border border-[color:var(--color-border)]/80 bg-[color:var(--color-bg-elev)]/55 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.02)]">
          {advanced && (
            <>
              <TrimPctSlider
                label={t("runs.trim.worst")}
                value={trimBotPct}
                onChange={setTrimBotPct}
              />
              <TrimPctSlider
                label={t("runs.trim.best")}
                value={trimTopPct}
                onChange={setTrimTopPct}
              />
            </>
          )}
          <div className="rounded-sm border border-[color:var(--color-border)]/70 bg-[color:var(--color-bg)]/70 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[color:var(--color-fg-dim)]">
            {t("runs.label")}
          </div>
          <RangeInput
            min={0}
            max={maxRuns}
            step={1}
            value={visibleRuns}
            onChange={(e) => setVisibleRuns(Number(e.target.value))}
            className="h-1.5 w-28 cursor-pointer accent-[color:var(--color-accent)]"
            aria-label={t("runs.label")}
          />
          {advanced ? (
            <>
              <input
                type="number"
                min={0}
                max={maxRuns}
                step={1}
                value={visibleRuns}
                onChange={(e) => {
                  const raw = Number(e.target.value);
                  if (!Number.isFinite(raw)) return;
                  setVisibleRuns(Math.max(0, Math.min(maxRuns, Math.round(raw))));
                }}
                className="number-control w-14 rounded-sm border border-[color:var(--color-border)] bg-[color:var(--color-bg)]/75 px-1 py-1 text-center font-mono text-[11px] tabular-nums text-[color:var(--color-fg)] focus:border-[color:var(--color-accent)] focus:outline-none"
                aria-label={t("runs.label")}
                title={t("runs.capturedMax").replace("{n}", String(maxRuns))}
              />
              <span className="font-mono text-[10px] tabular-nums text-[color:var(--color-fg-dim)]">
                /{maxRuns}
              </span>
            </>
          ) : (
            <span className="min-w-[4.5rem] rounded-sm border border-[color:var(--color-border)]/60 bg-[color:var(--color-bg)]/55 px-2 py-1 text-right font-mono text-[11px] tabular-nums text-[color:var(--color-fg-muted)]">
              {visibleRuns}/{maxRuns}
            </span>
          )}
          <RunModeSlider value={runMode} onChange={setRunMode} t={t} />
          <InlineUnitToggle />
        </div>
      </div>
    ),
    [
      t,
      lineStylePresetId,
      setLineStylePresetId,
      lineOverrides,
      setLineOverrides,
      refLines,
      setRefLines,
      advanced,
      trimBotPct,
      setTrimBotPct,
      trimTopPct,
      setTrimTopPct,
      maxRuns,
      visibleRuns,
      setVisibleRuns,
      runMode,
      setRunMode,
    ],
  );

  return (
    <AbiContext.Provider value={abi}>
    <MoneyFmtContext.Provider value={moneyFmt}>
    <div className="flex flex-col gap-5">
      <CalibrationNotices result={result} schedule={schedule} />
      {schedule?.some((row) => row.gameType === "ocean-ko") && (
        <details className="rounded-lg border border-border bg-bg-elev px-4 py-3 text-xs leading-relaxed text-fg-muted">
          <summary className="cursor-pointer rounded-sm font-medium text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">{t("oceanKo.modelShort")}</summary>
          <p className="mt-3 max-w-3xl">{t("results.oceanKo.model")}</p>
        </details>
      )}
      {advanced && availableRuns > 0 && onSelectRun ? (
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[color:var(--color-fg-dim)]">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
            {t("seedBatch.label")}
          </span>
          <button
            type="button"
            onClick={() => onSelectRun(Math.max(0, activeRunIdx - 1))}
            disabled={activeRunIdx <= 0 || pdOverrideStatus === "running"}
            title={pdOverrideStatus === "running" ? t("seedBatch.pdBusy") : undefined}
            className="border border-[color:var(--color-border)] bg-[color:var(--color-bg-elev)] px-2 py-0.5 font-mono text-[11px] text-[color:var(--color-fg)] hover:border-[color:var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-40"
            aria-label={t("seedBatch.prev")}
          >
            ‹
          </button>
          <span className="font-mono tabular-nums text-[color:var(--color-fg)]">
            {activeRunIdx + 1}/{availableRuns}
          </span>
          <button
            type="button"
            onClick={() =>
              onSelectRun(Math.min(availableRuns - 1, activeRunIdx + 1))
            }
            disabled={activeRunIdx >= availableRuns - 1 || pdOverrideStatus === "running"}
            title={pdOverrideStatus === "running" ? t("seedBatch.pdBusy") : undefined}
            className="border border-[color:var(--color-border)] bg-[color:var(--color-bg-elev)] px-2 py-0.5 font-mono text-[11px] text-[color:var(--color-fg)] hover:border-[color:var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-40"
            aria-label={t("seedBatch.next")}
          >
            ›
          </button>
          {backgroundStatus === "computing" ? (
            <span className="italic">{t("seedBatch.computing")}</span>
          ) : backgroundStatus === "full" ? (
            <span>{t("seedBatch.full")}</span>
          ) : null}
        </div>
      ) : null}
      {rakebackCurve && (
        <div className="flex items-center justify-end gap-2 -mb-1">
          <label
            className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[color:var(--color-fg-muted)]"
          >
            <input
              type="checkbox"
              checked={rbStats}
              onChange={(e) => setRbStats(e.target.checked)}
              className="h-3.5 w-3.5 accent-lime-400"
            />
            <span className="uppercase tracking-wider text-[color:var(--c-lime-label)]">
              {t("chart.stats.withRakeback")}
            </span>
          </label>
          <InfoTooltip content={t("chart.rakeback.profitOnly.title")} />
        </div>
      )}

      <div className="-mb-1 flex flex-wrap items-center justify-end gap-2">
        {runExport && (
          <div className="mr-auto">
            <RunExportActions
              shareState={runExport.shareState}
              stats={runExport.stats}
            />
          </div>
        )}
        <InlineUnitToggle />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <BigStat
          suit="club"
          label={t(tiltActive ? "stat.expectedProfit.beforeTilt" : "stat.expectedProfit")}
          value={money(totalExpectedProfit)}
          rangeSubline={{
            label: t("stat.range.spread"),
            fromLabel: t("stat.range.from"),
            toLabel: t("stat.range.to"),
            pointLabel: t("stat.range.pointEv"),
            pointHint: t("stat.range.pointHint"),
            minValue: money(totalMin),
            maxValue: money(totalMax),
            anchorRatio: expectedProfitRangeRatio,
          }}
          sub={t("stat.expectedProfit.sub")
            .replace("{min}", money(totalMin))
            .replace("{max}", money(totalMax))}
          tip={[
            t("stat.expectedProfit.tip")
              .replace("{mean}", money(totalMean))
              .replace("{roi}", `${(roi * 100).toFixed(1)}%`)
              .replace("{median}", money(totalMedian)),
            fixedShapeRoiNote,
            tiltActive ? t("stat.expectedProfit.tiltNote") : "",
          ]
            .filter(Boolean)
            .join(" ")}
          tone={totalExpectedProfit >= 0 ? "pos" : "neg"}
          pdValue={pdExpectedProfit != null ? money(pdExpectedProfit) : undefined}
          pdDelta={
            pdExpectedProfit != null
              ? pctDelta(totalExpectedProfit, pdExpectedProfit)
              : null
          }
          pdLabel={pdBadgeLabel}
        />
        <BigStat
          suit="spade"
          label={t("stat.probProfit")}
          value={pct(shiftedStats.probProfit)}
          outcomeSubline={{
            label: t("stat.probProfit.outcome"),
            leftLabel: t("stat.probProfit.outcome.down"),
            rightLabel: t("stat.probProfit.outcome.up"),
            leftValue: pct(1 - shiftedStats.probProfit),
            rightValue: pct(shiftedStats.probProfit),
            ratio: shiftedStats.probProfit,
          }}
          sub={
            !bankrollOff && shiftedStats.probUpNeverBusted != null
              ? t("stat.probProfit.neverBusted").replace(
                  "{p}",
                  pct(shiftedStats.probUpNeverBusted),
                )
              : !bankrollOff
                ? t("stat.probProfit.shiftedSurvival")
                : withPlural(
                    t("stat.probProfit.sub"),
                    locale,
                    shiftedStats.tournamentsFor95ROI,
                    "tournament",
                  ).replace(
                    "{n}",
                    intFmt(shiftedStats.tournamentsFor95ROI, numberLocale),
                  )
          }
          tip={t("stat.probProfit.tip")}
          pdValue={shiftedPdStats ? pct(shiftedPdStats.probProfit) : undefined}
          pdDelta={
            shiftedPdStats
              ? pctDelta(shiftedStats.probProfit, shiftedPdStats.probProfit)
              : null
          }
          pdLabel={pdBadgeLabel}
        />
        <BigStat
          suit="heart"
          label={t("stat.riskOfRuin")}
          value={bankrollOff ? "—" : pct(s.riskOfRuin)}
          riskSubline={
            ruinScaleOff
              ? undefined
              : {
                  label: t("stat.riskOfRuin.scale"),
                  pointLabel: t("stat.riskOfRuin.scale.point"),
                  pointHint: t("stat.riskOfRuin.scale.hint"),
                  pointValue: pct(s.riskOfRuin),
                  leftScaleLabel: t("stat.riskOfRuin.scale.safe"),
                  rightScaleLabel: t("stat.riskOfRuin.scale.danger"),
                  fromLabel: t("stat.riskOfRuin.range.from"),
                  toLabel: t("stat.riskOfRuin.range.to"),
                  minValue: minimumBankroll(s.minBankrollRoR5pct),
                  maxValue: minimumBankroll(s.minBankrollRoR1pct),
                  riskRatio: s.riskOfRuin,
                }
          }
          sub={
            bankrollOff
              ? t("stat.bankrollOff")
              : `${t("stat.riskOfRuin.sub")} · ${withPlural(
                  t("stat.riskOfRuin.horizon"),
                  locale,
                  result.tournamentsPerSample,
                  "tournament",
                ).replace("{n}", result.tournamentsPerSample.toLocaleString(numberLocale))}`
          }
          tip={
            ruinScaleOff
              ? undefined
              : t("stat.riskOfRuin.tip")
                  .replace("{br1}", minimumBankroll(s.minBankrollRoR1pct))
                  .replace("{br5}", minimumBankroll(s.minBankrollRoR5pct))
          }
          tone={!bankrollOff && s.riskOfRuin > 0.05 ? "neg" : undefined}
          pdValue={
            pdStats && !bankrollOff ? pct(pdStats.riskOfRuin) : undefined
          }
          pdDelta={
            pdStats && !bankrollOff
              ? pctDelta(s.riskOfRuin, pdStats.riskOfRuin)
              : null
          }
          emphasizeTail
          pdLabel={pdBadgeLabel}
        />
      </div>

      {(rakebackCurve || canHideJackpots || rbRecomputing || lbCurve) && (
        <div className="flex items-center justify-between gap-4 -mb-1">
          <RecomputingStatus active={rbRecomputing} label={t("chart.recomputing")} />
          <div className="flex items-center gap-4">
          {canHideJackpots && (
            <label
              className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[color:var(--color-fg-muted)]"
              title={t("chart.hideJackpots.title").replace("{pct}", jackpotShareLabel)}
            >
              <input
                type="checkbox"
                checked={hideJackpots}
                onChange={(e) => setHideJackpots(e.target.checked)}
                className="h-3.5 w-3.5 accent-amber-400"
              />
              <span className="uppercase tracking-wider text-[color:var(--c-warn-label)]">
                {t("chart.hideJackpots")}
              </span>
              <span className="font-mono tabular-nums text-[color:var(--color-fg-dim)]">
                {t("chart.hideJackpots.share").replace("{pct}", jackpotShareLabel)}
              </span>
            </label>
          )}
          {rakebackCurve && hasTrajectoryChart && (
            <label
              className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[color:var(--color-fg-muted)]"
              title={t("chart.trajectory.withRakeback.title")}
            >
              <input
                type="checkbox"
                checked={rbTraj}
                onChange={(e) => setRbTraj(e.target.checked)}
                className="h-3.5 w-3.5 accent-lime-400"
              />
              <span className="uppercase tracking-wider text-[color:var(--c-lime-label)]">
                {t("chart.trajectory.withRakeback")}
              </span>
            </label>
          )}
          {lbCurve && (
            <label
              className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[color:var(--color-fg-muted)]"
              title={t("chart.lbCashflow.title")}
            >
              <input
                type="checkbox"
                checked={lbIncluded}
                onChange={(e) => setLbIncluded(e.target.checked)}
                className="h-3.5 w-3.5 accent-cyan-400"
              />
              <span className="uppercase tracking-wider text-[color:var(--c-cyan-label)]">
                {t("chart.lbCashflow")}
              </span>
            </label>
          )}
          </div>
        </div>
      )}
      <UnitScope id="trajectory">
        <TrajectoryCard
          settings={settings}
          result={result}
          displayResult={displayResultTraj}
          bankroll={bankroll}
          overlayPd={overlayPd}
          setOverlayPd={setOverlayPd}
          pdChart={pdChart ?? null}
          displayPdChart={displayPdChartTraj ?? null}
          pdPkoFallback={pdPkoFallback}
          compareMode={compareMode}
          schedule={schedule}
          scheduleRepeats={scheduleRepeats}
          satelliteNetShift={satelliteNetShift}
          modelLabel={modelLabel}
          linePreset={linePreset}
          lineOverrides={lineOverrides}
          visibleRuns={deferredVisibleRuns}
          runMode={deferredRunMode}
          trimTopPct={deferredTrimTopPct}
          trimBotPct={deferredTrimBotPct}
          refLines={refLines}
          toolbar={trajectoryToolbar}
          pdPresetFlip={pdPresetFlip}
          honestLabel={ourModelLabel}
          modelPresetId={modelPresetId}
          usePdPayouts={settings?.usePrimedopePayouts ?? true}
          onUsePdPayoutsChange={onUsePdPayoutsChange}
          usePdFinishModel={settings?.usePrimedopeFinishModel ?? true}
          onUsePdFinishModelChange={onUsePdFinishModelChange}
          usePdRakeMath={settings?.usePrimedopeRakeMath ?? true}
          onUsePdRakeMathChange={onUsePdRakeMathChange}
          pdPendingFlags={pdPendingFlags}
          pdOverrideStatus={pdOverrideStatus}
          pdOverrideProgress={pdOverrideProgress}
        />
      </UnitScope>

      {hasSatelliteRow(schedule) &&
        !isSatelliteOnlySchedule(schedule) &&
        scheduleRepeats != null && (
          <SatelliteCard
            result={result}
            schedule={schedule!}
            scheduleRepeats={scheduleRepeats}
            bankroll={bankroll}
            allSatellite={false}
            netShift={satelliteNetShift}
          />
        )}


      {advanced && hasPrimeDopeCompare && (
        <CollapsibleSection
          id="pdReport"
          title={t("section.primedopeReport")}
          showUnitToggle={false}
        >
          <PrimedopeReportCard result={result} tiltActive={tiltActive} />
        </CollapsibleSection>
      )}

      {advanced && (
        <CollapsibleSection
          id="settingsDump"
          title={t("section.settingsDump")}
          showUnitToggle={false}
        >
          <div className="flex flex-col gap-2">
            <AdvancedStatsCard result={result} bankroll={bankroll} />
            <SettingsDumpCard settings={settings} schedule={schedule} result={result} elapsedMs={elapsedMs} />
          </div>
        </CollapsibleSection>
      )}

      {advanced && hasPrimeDopeCompare && result.comparison && (
        <CollapsibleSection
          id="pdDiff"
          title={t(pdDiffKeys.sectionKey)}
        >
          <PrimedopeDiff
            primary={result}
            other={result.comparison}
            bankroll={bankroll}
            theirsLabel={pdDiffKeys.theirsLabelKey ? t(pdDiffKeys.theirsLabelKey) : undefined}
            title={t(pdDiffKeys.titleKey)}
            subtitle={t(pdDiffKeys.subtitleKey)}
            hasBounty={hasPko}
            tiltActive={tiltActive}
          />
        </CollapsibleSection>
      )}

      {result.battleRoyaleLeaderboardPromo && (
        <BattleRoyaleLeaderboardPromoSection
          promo={result.battleRoyaleLeaderboardPromo}
        />
      )}

      <StatGroup title={t("statGroup.drawdowns")}>
        <MiniStat
          suit="heart"
          label={t("stat.ddWorst")}
          value={money(s.maxDrawdownWorst)}
          detail={
            unit === "abi"
              ? worstRunFlatline
              : [`${(s.maxDrawdownWorst / abi).toFixed(1)} ABI`, worstRunFlatline]
                  .filter(Boolean)
                  .join(" · ")
          }
          tone="neg"
          tip={t("stat.ddWorst.tip")}
          pdValue={
            pdStats
              ? money(pdStats.maxDrawdownWorst)
              : undefined
          }
          pdDelta={
            pdStats ? pctDelta(s.maxDrawdownWorst, pdStats.maxDrawdownWorst) : null
          }
          emphasizeTail
          pdLabel={pdBadgeLabel}
          // "Worst" is the single most extreme sample. Backing = 1, by
          // definition fragile — read as scenario, not promise.
          sampleSupport={{ backing: 1, total: result.samples }}
        />
        <MiniStat
          suit="heart"
          label={t("stat.ddMedian")}
          value={money(s.maxDrawdownMedian)}
          tip={t("stat.ddMedian.tip")}
          pdValue={pdStats ? money(pdStats.maxDrawdownMedian) : undefined}
          pdDelta={
            pdStats
              ? pctDelta(s.maxDrawdownMedian, pdStats.maxDrawdownMedian)
              : null
          }
          pdLabel={pdBadgeLabel}
        />
        <MiniStat
          suit="heart"
          label={t("stat.ddP95")}
          value={money(s.maxDrawdownP95)}
          tone="neg"
          tip={t("stat.ddP95.tip")}
          pdValue={pdStats ? money(pdStats.maxDrawdownP95) : undefined}
          pdDelta={
            pdStats ? pctDelta(s.maxDrawdownP95, pdStats.maxDrawdownP95) : null
          }
          emphasizeTail
          pdLabel={pdBadgeLabel}
          sampleSupport={{
            backing: tailSampleBacking(0.95, result.samples),
            total: result.samples,
          }}
        />
        <MiniStat
          suit="heart"
          label={t("stat.ddP99")}
          value={money(s.maxDrawdownP99)}
          tone="neg"
          tip={t("stat.ddP99.tip")}
          pdValue={pdStats ? money(pdStats.maxDrawdownP99) : undefined}
          pdDelta={
            pdStats ? pctDelta(s.maxDrawdownP99, pdStats.maxDrawdownP99) : null
          }
          emphasizeTail
          pdLabel={pdBadgeLabel}
          sampleSupport={{
            backing: tailSampleBacking(0.99, result.samples),
            total: result.samples,
          }}
        />
      </StatGroup>

      <StatGroup title={t("statGroup.streaks")}>
        <MiniStat
          suit="diamond"
          label={t("stat.longestBE")}
          value={tourneys(s.longestBreakevenMean)}
          tip={t("stat.longestBE.tip")}
          pdValue={
            pdStats
              ? tourneys(pdStats.longestBreakevenMean)
              : undefined
          }
          pdDelta={
            pdStats
              ? pctDelta(s.longestBreakevenMean, pdStats.longestBreakevenMean)
              : null
          }
          pdLabel={pdBadgeLabel}
        />
        <MiniStat
          suit="diamond"
          label={t("stat.avgBEStreak")}
          value={tourneys(s.breakevenStreakMean)}
          tip={t("stat.avgBEStreak.tip")}
        />
        <MiniStat
          suit="diamond"
          label={t("stat.cashlessMean")}
          value={tourneys(s.longestCashlessMean)}
          tip={t("stat.cashlessMean.tip")}
          pdValue={
            pdStats
              ? tourneys(pdStats.longestCashlessMean)
              : undefined
          }
          pdDelta={
            pdStats
              ? pctDelta(s.longestCashlessMean, pdStats.longestCashlessMean)
              : null
          }
          pdLabel={pdBadgeLabel}
        />
        <MiniStat
          suit="heart"
          label={t("stat.cashlessWorst")}
          value={tourneys(s.longestCashlessWorst)}
          tone="neg"
          tip={t("stat.cashlessWorst.tip")}
          pdValue={
            pdStats ? tourneys(pdStats.longestCashlessWorst) : undefined
          }
          pdDelta={
            pdStats
              ? pctDelta(s.longestCashlessWorst, pdStats.longestCashlessWorst)
              : null
          }
          emphasizeTail
          pdLabel={pdBadgeLabel}
        />
        <MiniStat
          suit="diamond"
          label={t("stat.recoveryMedian")}
          value={tourneys(s.recoveryMedian)}
          tip={t("stat.recoveryMedian.tip")}
          pdValue={
            pdStats
              ? tourneys(pdStats.recoveryMedian)
              : undefined
          }
          pdDelta={
            pdStats ? pctDelta(s.recoveryMedian, pdStats.recoveryMedian) : null
          }
          pdLabel={pdBadgeLabel}
        />
        <MiniStat
          suit="heart"
          label={t("stat.recoveryP90")}
          value={tourneys(s.recoveryP90)}
          tone="neg"
          tip={t("stat.recoveryP90.tip")}
          pdValue={
            pdStats
              ? tourneys(pdStats.recoveryP90)
              : undefined
          }
          pdDelta={pdStats ? pctDelta(s.recoveryP90, pdStats.recoveryP90) : null}
          emphasizeTail
          pdLabel={pdBadgeLabel}
        />
        <MiniStat
          suit="heart"
          label={t("stat.recoveryUnrecovered")}
          value={pct(s.recoveryUnrecoveredShare)}
          tone={s.recoveryUnrecoveredShare > 0.05 ? "neg" : undefined}
          tip={t("stat.recoveryUnrecovered.tip")}
          pdValue={pdStats ? pct(pdStats.recoveryUnrecoveredShare) : undefined}
          pdDelta={
            pdStats
              ? pctDelta(
                  s.recoveryUnrecoveredShare,
                  pdStats.recoveryUnrecoveredShare,
                )
              : null
          }
          emphasizeTail
          pdLabel={pdBadgeLabel}
        />
      </StatGroup>

      {rakebackCurve && (
        <div className="flex items-center justify-end gap-2 -mb-1">
          <label
            className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[color:var(--color-fg-muted)]"
          >
            <input
              type="checkbox"
              checked={rbDist}
              onChange={(e) => setRbDist(e.target.checked)}
              className="h-3.5 w-3.5 accent-lime-400"
            />
            <span className="uppercase tracking-wider text-[color:var(--c-lime-label)]">
              {t("chart.dist.withRakeback")}
            </span>
          </label>
          <InfoTooltip content={t("chart.rakeback.profitOnly.title")} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <UnitScope id="dist.profit">
          <MoneyDistributionCard
            title={t("chart.dist")}
            binEdges={displayResultDist.histogram.binEdges}
            counts={displayResultDist.histogram.counts}
            color="#34d399"
            yAsPct
            xDomain={distProfitXDomain}
            primaryLabel={primaryLegendLabel}
            overlay={
              overlayPd && displayPdChartDist
                ? {
                    binEdges: displayPdChartDist.histogram.binEdges,
                    counts: displayPdChartDist.histogram.counts,
                    label: overlayLabel,
                  }
                : null
            }
          />
        </UnitScope>
        <UnitScope id="dist.drawdown">
          <div className="flex flex-col gap-1.5">
            <MoneyDistributionCard
              title={t("chart.ddDist")}
              subtitle={t("chart.ddDist.sub")}
              binEdges={displayResultStreaks.drawdownHistogram.binEdges}
              counts={displayResultStreaks.drawdownHistogram.counts}
              color="#f87171"
              yAsPct
              xDomain={streakDrawdownXDomain}
              primaryLabel={primaryLegendLabel}
              overlay={
                overlayPd && displayPdChartStreaks
                  ? {
                      binEdges: displayPdChartStreaks.drawdownHistogram.binEdges,
                      counts: displayPdChartStreaks.drawdownHistogram.counts,
                      label: overlayLabel,
                    }
                  : null
              }
            />
          </div>
        </UnitScope>
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <div className="order-2 min-w-0">
          <VolumePlanningPanel
            schedule={schedule}
            finishModel={finishModel}
            noiseActive={noiseChannelsActive(settings ?? {})}
            itmTarget={planningItmTarget}
            defaultMode="exact"
          />
        </div>
        {result.downswings.length > 0 && (
          <UnitScope id="downswings">
            <div className="flex flex-col gap-1.5">
            <DownswingsCard
              downswings={displayResultStreaks.downswings}
              upswings={displayResultStreaks.upswings}
              tourneys={tourneys}
              streaks={
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:grid-rows-[auto_1fr_auto_auto]">
                  <div className="flex min-w-0 flex-col gap-1.5 sm:grid sm:grid-cols-1 sm:grid-rows-subgrid sm:row-span-4">
                    <ChartHeader
                      title={t("chart.longestBE")}
                      showUnitToggle={false}
                      tip={t("chart.longestBE.tip")}
                    />
                    <DistributionChart
                      binEdges={displayResultStreaks.longestBreakevenHistogram.binEdges}
                      counts={displayResultStreaks.longestBreakevenHistogram.counts}
                      color="#fbbf24"
                      unitLabel="tourneys"
                      yAsPct
                      xDomain={streakBreakevenXDomain}
                      primaryLabel={primaryLegendLabel}
                      overlay={
                        overlayPd && displayPdChartStreaks
                          ? {
                              binEdges:
                                displayPdChartStreaks.longestBreakevenHistogram.binEdges,
                              counts:
                                displayPdChartStreaks.longestBreakevenHistogram.counts,
                              ...OVERLAY_SERIES.pink,
                              label: overlayLabel,
                            }
                          : undefined
                      }
                    />
                    <div className="text-[10px] leading-snug text-[color:var(--color-fg-dim)]">
                      {t("chart.longestBE.sub")}
                    </div>
                    <div />
                  </div>
                  <div className="flex min-w-0 flex-col gap-1.5 sm:grid sm:grid-cols-1 sm:grid-rows-subgrid sm:row-span-4">
                    <ChartHeader
                      title={t("chart.longestCashless")}
                      showUnitToggle={false}
                      tip={t("chart.longestCashless.tip")}
                    />
                    <DistributionChart
                      binEdges={displayResultStreaks.longestCashlessHistogram.binEdges}
                      counts={displayResultStreaks.longestCashlessHistogram.counts}
                      color="#f87171"
                      unitLabel="tourneys"
                      yAsPct
                      primaryLabel={primaryLegendLabel}
                      overlay={
                        overlayPd && pdChart
                          ? {
                              binEdges:
                                pdChart.longestCashlessHistogram.binEdges,
                              counts:
                                pdChart.longestCashlessHistogram.counts,
                              ...OVERLAY_SERIES.sky,
                              label: overlayLabel,
                            }
                          : undefined
                      }
                    />
                    <div className="text-[10px] leading-snug text-[color:var(--color-fg-dim)]">
                      {t("chart.longestCashless.sub")}
                      {rakebackCurve && (
                        <>
                          {" · "}
                          <span className="text-[color:var(--color-fg-muted)]">
                            {t("chart.longestCashless.rbNote")}
                          </span>
                        </>
                      )}
                    </div>
                    <div />
                  </div>
                  <div className="flex min-w-0 flex-col gap-1.5 sm:grid sm:grid-cols-1 sm:grid-rows-subgrid sm:row-span-4">
                    <ChartHeader
                      title={t("chart.recovery")}
                      showUnitToggle={false}
                      tip={t("chart.recovery.tip")}
                    />
                    <DistributionChart
                      binEdges={displayResultStreaks.recoveryHistogram.binEdges}
                      counts={displayResultStreaks.recoveryHistogram.counts}
                      color="#34d399"
                      unitLabel="tourneys"
                      yAsPct
                      xDomain={streakRecoveryXDomain}
                      primaryLabel={primaryLegendLabel}
                      overlay={
                        overlayPd && displayPdChartStreaks
                          ? {
                              binEdges: displayPdChartStreaks.recoveryHistogram.binEdges,
                              counts: displayPdChartStreaks.recoveryHistogram.counts,
                              ...OVERLAY_SERIES.fuchsia,
                              label: overlayLabel,
                            }
                          : undefined
                      }
                    />
                    <div className="text-[10px] leading-snug text-[color:var(--color-fg-dim)]">
                      {t("chart.recovery.sub")}
                      {" · "}
                      {fmt(t("chart.recovery.unrecovered"), {
                        pct: pct(displayResultStreaks.stats.recoveryUnrecoveredShare),
                      })}
                    </div>
                    <div />
                  </div>
                </div>
              }
            />
            </div>
          </UnitScope>
        )}
      </div>


      {hasPrimeDopeCompare && (
        <CollapsibleSection
          id="pdWeakness"
          title={t("section.pdWeakness")}
          showUnitToggle={false}
        >
          <PrimeDopeWeaknessCard />
        </CollapsibleSection>
      )}

    </div>
    </MoneyFmtContext.Provider>
    </AbiContext.Provider>
  );
}

export const ResultsView = memo(ResultsViewImpl);

// ---------------------------------------------------------------------
// Satellite mode
// ---------------------------------------------------------------------
// Ticket-cliff satellites pay the same ticket to every cashing place and
// nothing to everyone else. Per-sample trajectories become step functions
// (long flat losses punctuated by vertical cash spikes), which reads as
// "broken" in the bankroll trajectory chart even though the math is right.
// When the run's schedule is entirely made of satellite rows we swap the
// TrajectoryCard for this alternate widget: KPI strip (expected seats,
// cash rate, shots per seat, net $) + a seats-per-session histogram.

function SatelliteCard({
  result,
  schedule,
  scheduleRepeats,
  bankroll,
  allSatellite,
  netShift,
}: {
  result: SimulationResult;
  schedule: TournamentRow[];
  scheduleRepeats: number;
  bankroll: number;
  allSatellite: boolean;
  /** Minus the rakeback when the stats leave it out. */
  netShift: number;
}) {
  const t = useT();
  const { locale } = useLocale();
  const numberLocale = numberLocaleTag(locale);
  const { money } = useMoneyFmt();
  const stats = useMemo(
    () => computeSatelliteStats(result, schedule, scheduleRepeats),
    [result, schedule, scheduleRepeats],
  );
  if (!stats) return null;
  const netPerSession = stats.netPerSession + netShift;
  return (
    <Card className="p-5">
      <ChartHeader
        title={t("chart.satellite")}
        subtitle={
          bankroll > 0
            ? `${t("chart.satellite.sub")} · bankroll ${money(bankroll)}`
            : t("chart.satellite.sub")
        }
        showUnitToggle={false}
      />
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <MiniStat
          label={t("sat.kpi.expectedSeats")}
          value={stats.expectedSeats.toFixed(1)}
          suit="spade"
        />
        <MiniStat
          label={t("sat.kpi.cashRate")}
          value={`${(stats.cashRate * 100).toFixed(2)}%`}
          suit="heart"
        />
        <MiniStat
          label={t("sat.kpi.shotsPerSeat")}
          value={
            Number.isFinite(stats.shotsPerSeat)
              ? stats.shotsPerSeat.toFixed(1)
              : "∞"
          }
          suit="club"
        />
        <MiniStat
          label={t("sat.kpi.netPerSession")}
          value={money(netPerSession)}
          tone={netPerSession >= 0 ? "pos" : "neg"}
          suit="diamond"
        />
      </div>
      <div className="mb-2 flex items-end justify-between gap-3 text-[10px] uppercase tracking-wider text-[color:var(--color-fg-dim)]">
        <span>{t("chart.satellite.hist")}</span>
        <span className="normal-case tracking-normal">
          {stats.tourneysPerSession.toLocaleString(numberLocale)}{" "}
          {t("sat.perSession")}
        </span>
      </div>
      <DistributionChart
        binEdges={stats.histogram.binEdges}
        counts={stats.histogram.counts}
        color="#4ade80"
        height={260}
        unitLabel="seats"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px]">
        <div className="text-[color:var(--color-fg-dim)]">
          {allSatellite
            ? t("chart.satellite.note")
            : t("chart.satellite.mixedNote")}
        </div>
        <div className="font-mono text-[color:var(--color-fg-muted)]">
          P5–P95: {stats.seatsP05.toFixed(0)}–{stats.seatsP95.toFixed(0)}{" "}
          <span className="text-[color:var(--color-fg-dim)]">·</span>{" "}
          {t("sat.kpi.seats")}: {stats.seats}
          {stats.rowCount > 1 ? ` ×${stats.rowCount}` : ""}{" "}
          <span className="text-[color:var(--color-fg-dim)]">·</span>{" "}
          {t("sat.kpi.seatPrice")}: {money(stats.seatPrice)}
        </div>
      </div>
    </Card>
  );
}

export function BattleRoyaleLeaderboardPromoSection({
  promo,
}: {
  promo: NonNullable<SimulationResult["battleRoyaleLeaderboardPromo"]>;
}) {
  const t = useT();
  const { locale } = useLocale();
  const numberLocale = numberLocaleTag(locale);
  const { money, unit } = useMoneyFmt();
  const abi = useContext(AbiContext);
  const perUnit = (value: number) => formatPerUnitAmount(value, unit, abi, numberLocale);
  const price = (value: number) => value.toLocaleString(numberLocale, {
    style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
  const isObserved = promo.mode === "observed";
  const isLookup = promo.mode === "lookup";
  const confidenceTone = isObserved
    ? promo.confidence.level === "aligned"
      ? "border-[color:var(--color-accent)]/45 bg-[color:var(--color-accent)]/8 text-[color:var(--color-accent)]"
      : promo.confidence.level === "approximate"
        ? "border-[color:var(--c-diamond)]/45 bg-[color:var(--c-diamond)]/8 text-[color:var(--c-diamond)]"
        : promo.confidence.level === "mismatch"
          ? "border-[color:var(--color-danger)]/45 bg-[color:var(--color-danger)]/8 text-[color:var(--color-danger)]"
          : "border-[color:var(--color-border)] bg-[color:var(--color-bg)]/35 text-[color:var(--color-fg-dim)]"
    : "";

  const { tournamentsPerDay, activeDays } = promo.current;
  const subtitle =
    tournamentsPerDay != null && activeDays != null
      ? t("chart.brLeaderboardObserved.sub")
          .replace("{tourneysPerDay}", tournamentsPerDay.toFixed(1))
          .replace(
            "{days}",
            activeDays.toLocaleString(numberLocale, { maximumFractionDigits: 2 }),
          )
      : undefined;

  return (
    <CollapsibleSection
      id="battleRoyaleLeaderboardPromo"
      title={t("chart.brLeaderboardObserved.title")}
      showUnitToggle={false}
      defaultOpen
    >
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card className="p-5">
          <ChartHeader
            title={t("chart.brLeaderboardObserved.title")}
            subtitle={subtitle}
            showUnitToggle={false}
            tip={t(
              isObserved
                ? "chart.brLeaderboardObserved.tip"
                : isLookup
                  ? "chart.brLeaderboardLookup.tip"
                  : "chart.brLeaderboardManual.tip",
            )}
          />
          <div className="mb-4 text-[11px] leading-snug text-[color:var(--color-fg-dim)]">
            {t(
              isObserved
                ? "chart.brLeaderboardObserved.note"
                : isLookup
                  ? "chart.brLeaderboardLookup.note"
                  : "chart.brLeaderboardManual.note",
            )}
          </div>
          <StatGroup title={t("chart.brLeaderboardObserved.groupCurrent")}>
            <MiniStat
              suit="diamond"
              label={t("chart.brLeaderboardObserved.expectedPayout")}
              value={money(promo.expectedPayout)}
              tone={promo.expectedPayout >= 0 ? "pos" : "neg"}
            />
            <MiniStat
              suit="club"
              label={t("chart.brLeaderboardObserved.perTournament")}
              value={perUnit(promo.payoutPerTournament)}
              tone={promo.payoutPerTournament >= 0 ? "pos" : "neg"}
            />
            {promo.payoutPerDay != null && (
              <MiniStat
                suit="club"
                label={t("chart.brLeaderboardObserved.perDay")}
                value={perUnit(promo.payoutPerDay)}
                tone={promo.payoutPerDay >= 0 ? "pos" : "neg"}
              />
            )}
            <MiniStat
              suit="spade"
              label={t("chart.brLeaderboardObserved.currentPct")}
              value={pct(promo.pctOfCurrentBuyIns)}
            />
            <MiniStat
              suit="spade"
              label={t("chart.brLeaderboardObserved.currentAbi")}
              value={
                promo.current.abi == null ? "—" : price(promo.current.abi)
              }
            />
            <MiniStat
              suit="spade"
              label={t("chart.brLeaderboardObserved.currentVolume")}
              value={promo.current.tournaments.toLocaleString(numberLocale)}
              detail={
                tournamentsPerDay != null
                  ? t("chart.brLeaderboardObserved.currentVolumeDetail").replace(
                      "{perDay}",
                      tournamentsPerDay.toFixed(1),
                    )
                  : undefined
              }
            />
          </StatGroup>
          <div className="mt-4" />
          {promo.mode === "observed" ? (
            <>
              <StatGroup title={t("chart.brLeaderboardObserved.groupObserved")}>
                <MiniStat
                  suit="diamond"
                  label={t("chart.brLeaderboardObserved.observedPrizes")}
                  value={money(promo.observed.totalPrizes)}
                  tone={promo.observed.totalPrizes >= 0 ? "pos" : "neg"}
                />
                <MiniStat
                  suit="club"
                  label={t("chart.brLeaderboardObserved.observedTournaments")}
                  value={promo.observed.totalTournaments.toLocaleString(numberLocale)}
                />
                <MiniStat
                  suit="spade"
                  label={t("chart.brLeaderboardObserved.observedAbi")}
                  value={
                    promo.observed.reconstructedAbi == null
                      ? "—"
                      : price(promo.observed.reconstructedAbi)
                  }
                />
                <MiniStat
                  suit="spade"
                  label={t("chart.brLeaderboardObserved.observedPct")}
                  value={
                    promo.observed.pctOfObservedBuyIns == null
                      ? "—"
                      : pct(promo.observed.pctOfObservedBuyIns)
                  }
                />
                <MiniStat
                  suit="spade"
                  label={t("chart.brLeaderboardObserved.observedPoints")}
                  value={promo.observed.totalPoints.toLocaleString(numberLocale)}
                />
              </StatGroup>
              <div
                className={`mt-4 rounded-md border px-3 py-2 text-[11px] leading-snug ${confidenceTone}`}
              >
                <div className="font-semibold">
                  {t(
                    `chart.brLeaderboardObserved.confidence.${promo.confidence.level}` as DictKey,
                  )}
                </div>
                <div className="mt-1">
                  {promo.confidence.abiDriftPct == null
                    ? t("chart.brLeaderboardObserved.confidence.noAbiDrift")
                    : t("chart.brLeaderboardObserved.confidence.abiDrift").replace(
                        "{value}",
                        pct(promo.confidence.abiDriftPct),
                      )}
                  {/* When ABI drift is large, the % alone isn't actionable —
                      show both anchors inline so the user sees WHICH end is
                      off, and offer the concrete next step (match schedule
                      to observed mix, or switch to Manual / Lookup). */}
                  {promo.current.abi != null &&
                    promo.observed.reconstructedAbi != null && (
                      <span className="ml-1 font-mono opacity-80">
                        ({t("chart.brLeaderboardObserved.currentAbi")}{" "}
                        {price(promo.current.abi)} →{" "}
                        {t("chart.brLeaderboardObserved.observedAbi")}{" "}
                        {price(promo.observed.reconstructedAbi)})
                      </span>
                    )}
                </div>
                {promo.confidence.level === "mismatch" && (
                  <div className="mt-2 text-[10.5px] opacity-90">
                    {t("chart.brLeaderboardObserved.confidence.mismatchHint")}
                  </div>
                )}
              </div>
            </>
          ) : promo.mode === "manual" ? (
            <StatGroup title={t("chart.brLeaderboardManual.groupAnchor")}>
              <MiniStat
                suit="club"
                label={t("chart.brLeaderboardManual.perTournament")}
                value={perUnit(promo.manual.payoutPerTournament)}
                tone={promo.manual.payoutPerTournament >= 0 ? "pos" : "neg"}
              />
              {promo.manual.averageDailyPrize != null && (
                <MiniStat
                  suit="diamond"
                  label={t("chart.brLeaderboardManual.avgPrize")}
                  value={perUnit(promo.manual.averageDailyPrize)}
                />
              )}
              {promo.manual.targetPoints != null && (
                <MiniStat
                  suit="spade"
                  label={t("chart.brLeaderboardManual.targetPoints")}
                  value={Math.round(promo.manual.targetPoints).toLocaleString(
                    numberLocale,
                  )}
                  detail={
                    promo.manual.tournamentsPerDay != null &&
                    promo.manual.pointsPerTournament != null
                      ? t("chart.brLeaderboardLookup.targetDetail")
                          .replace(
                            "{tournaments}",
                            promo.manual.tournamentsPerDay.toLocaleString(numberLocale),
                          )
                          .replace(
                            "{points}",
                            promo.manual.pointsPerTournament.toLocaleString(numberLocale),
                          )
                      : undefined
                  }
                />
              )}
              {promo.manual.snapshotCount != null && (
                <MiniStat
                  suit="spade"
                  label={t("chart.brLeaderboardManual.days")}
                  value={promo.manual.snapshotCount.toLocaleString(numberLocale)}
                  detail={t("chart.brLeaderboardLookup.daysDetail").replace(
                    "{paid}",
                    (promo.manual.paidDays ?? 0).toLocaleString(numberLocale),
                  )}
                />
              )}
              <MiniStat
                suit="diamond"
                label={t("chart.brLeaderboardManual.formula")}
                value={t("chart.brLeaderboardManual.formulaValue")
                  .replace("{perTournament}", perUnit(promo.manual.payoutPerTournament))
                  .replace(
                    "{tournaments}",
                    promo.current.tournaments.toLocaleString(numberLocale),
                )}
              />
            </StatGroup>
          ) : (
            <StatGroup title={t("chart.brLeaderboardLookup.groupAnchor")}>
              <MiniStat
                suit="club"
                label={t("chart.brLeaderboardLookup.perTournament")}
                value={perUnit(promo.lookup.payoutPerTournament)}
                tone={promo.lookup.payoutPerTournament >= 0 ? "pos" : "neg"}
              />
              <MiniStat
                suit="diamond"
                label={t("chart.brLeaderboardLookup.avgPrize")}
                value={perUnit(promo.lookup.averageDailyPrize)}
              />
              <MiniStat
                suit="spade"
                label={t("chart.brLeaderboardLookup.targetPoints")}
                value={Math.round(promo.lookup.targetPoints).toLocaleString(numberLocale)}
                detail={t("chart.brLeaderboardLookup.targetDetail")
                  .replace(
                    "{tournaments}",
                    promo.lookup.tournamentsPerDay.toLocaleString(numberLocale),
                  )
                  .replace(
                    "{points}",
                    promo.lookup.pointsPerTournament.toLocaleString(numberLocale),
                  )}
              />
              <MiniStat
                suit="spade"
                label={t("chart.brLeaderboardLookup.days")}
                value={promo.lookup.snapshotCount.toLocaleString(numberLocale)}
                detail={t("chart.brLeaderboardLookup.daysDetail").replace(
                  "{paid}",
                  promo.lookup.paidDays.toLocaleString(numberLocale),
                )}
              />
            </StatGroup>
          )}
        </Card>

        <Card className="p-5">
          <ChartHeader
            title={t("chart.brLeaderboardObserved.rows")}
            subtitle={t("chart.brLeaderboardObserved.rowsSub")}
            showUnitToggle={false}
          />
          <div className="space-y-2">
            {promo.rows.map((row) => (
              <div
                key={row.rowId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-bg)]/35 px-3 py-2 text-[11px]"
              >
                <div className="font-medium text-[color:var(--color-fg)]">
                  {row.label}
                </div>
                <div className="text-[color:var(--color-fg-dim)]">
                  {withPlural(
                    t("chart.brLeaderboardObserved.rowLine"),
                    locale,
                    row.tournaments,
                    "tournament",
                  )
                    .replace("{count}", row.tournaments.toLocaleString(numberLocale))
                    .replace("{buyIn}", money(row.buyIn))
                    .replace("{payout}", money(row.payout))}
                </div>
              </div>
            ))}
          </div>
          {promo.mode === "observed" ? (
            <div className="mt-4 rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-bg)]/35 p-3">
              <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[color:var(--color-fg-dim)]">
                {t("chart.brLeaderboardObserved.observedMix")}
              </div>
              <div className="mt-2 space-y-2">
                {promo.observed.pointsByStake
                  .filter((row) => row.points > 0)
                  .map((row) => (
                    <div
                      key={row.stake}
                      className="flex flex-wrap items-center justify-between gap-2 text-[11px]"
                    >
                      <div className="font-medium text-[color:var(--color-fg)]">
                        ${row.stake}
                      </div>
                      <div className="text-[color:var(--color-fg-dim)]">
                        {withPlural(
                          t("chart.brLeaderboardObserved.observedMixLine"),
                          locale,
                          Math.round(row.tournaments),
                          "tournament",
                        )
                          .replace("{points}", row.points.toLocaleString(numberLocale))
                          .replace("{share}", pct(row.share))
                          .replace("{tournaments}", row.tournaments.toFixed(0))
                          .replace("{buyIn}", money(row.buyIn))}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ) : promo.mode === "manual" ? (
            <div className="mt-4 rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-bg)]/35 p-3 text-[11px] leading-snug text-[color:var(--color-fg-dim)]">
              {withPlural(
                t("chart.brLeaderboardManual.anchorNote"),
                locale,
                Math.round(promo.current.tournaments),
                "tournament",
              )
                .replace("{perTournament}", perUnit(promo.manual.payoutPerTournament))
                .replace(
                  "{tournaments}",
                  Math.round(promo.current.tournaments).toLocaleString(numberLocale),
                )
                .replace("{payout}", money(promo.expectedPayout))}
            </div>
          ) : (
            <div className="mt-4 rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-bg)]/35 p-3 text-[11px] leading-snug text-[color:var(--color-fg-dim)]">
              {t("chart.brLeaderboardLookup.anchorNote")
                .replace("{perTournament}", perUnit(promo.lookup.payoutPerTournament))
                .replace(
                  "{days}",
                  promo.lookup.snapshotCount.toLocaleString(numberLocale),
                )
                .replace("{dailyPrize}", perUnit(promo.lookup.averageDailyPrize))
                .replace("{payout}", money(promo.expectedPayout))}
            </div>
          )}
        </Card>
      </div>
    </CollapsibleSection>
  );
}

/**
 * Trajectory Card. Lives inside its own UnitScope so flipping the unit
 * toggle in the card header only affects this widget's formatters (the
 * trajectory hover tooltip and bankroll/subtitle text).
 */
export const TrajectoryCard = memo(function TrajectoryCard({
  settings,
  result,
  displayResult,
  bankroll,
  overlayPd,
  setOverlayPd,
  pdChart,
  displayPdChart,
  pdPkoFallback,
  compareMode,
  schedule,
  scheduleRepeats,
  satelliteNetShift = 0,
  modelLabel,
  linePreset,
  lineOverrides,
  visibleRuns,
  runMode,
  trimTopPct,
  trimBotPct,
  refLines,
  pdPresetFlip,
  honestLabel,
  modelPresetId,
  usePdPayouts,
  onUsePdPayoutsChange,
  usePdFinishModel,
  onUsePdFinishModelChange,
  usePdRakeMath,
  onUsePdRakeMathChange,
  pdPendingFlags,
  pdOverrideStatus,
  pdOverrideProgress,
  toolbar,
}: {
  settings?: ControlsState;
  result: SimulationResult;
  displayResult: SimulationResult;
  bankroll: number;
  overlayPd: boolean;
  setOverlayPd: (v: boolean) => void;
  pdChart: SimulationResult | null;
  displayPdChart: SimulationResult | null;
  pdPkoFallback: boolean;
  compareMode: "random" | "primedope" | undefined;
  schedule: TournamentRow[] | undefined;
  scheduleRepeats: number | undefined;
  /** Added to the seats card's net per session: minus the rakeback when it is off. */
  satelliteNetShift?: number;
  modelLabel: string;
  linePreset: LineStylePreset;
  lineOverrides: LineStyleOverrides;
  visibleRuns: number;
  runMode: RunMode;
  trimTopPct: number;
  trimBotPct: number;
  refLines: RefLineConfig[];
  pdPresetFlip: boolean;
  honestLabel: string;
  modelPresetId?: string;
  usePdPayouts: boolean;
  onUsePdPayoutsChange?: (v: boolean) => void;
  usePdFinishModel: boolean;
  onUsePdFinishModelChange?: (v: boolean) => void;
  usePdRakeMath: boolean;
  onUsePdRakeMathChange?: (v: boolean) => void;
  pdPendingFlags?: Props["pdPendingFlags"];
  pdOverrideStatus?: "idle" | "running" | "done" | "error";
  pdOverrideProgress?: number;
  toolbar?: React.ReactNode;
}) {
  const t = useT();
  const { compactMoney } = useMoneyFmt();
  const { advanced } = useAdvancedMode();
  const hasPrimeDopePane = compareMode === "primedope" && pdChart != null;
  const pdLabelKeys = pdOverlayLabelKeys({ pdPresetFlip, pdPkoFallback });
  const overlayLabel = pdLabelKeys.secondIsOurs
    ? honestLabel
    : pdLabelKeys.overlayKey
      ? t(pdLabelKeys.overlayKey)
      : "PrimeDope";
  const overlayLegendKey: DictKey = pdPkoFallback
    ? "chart.legend.noKoOverlay"
    : hasPrimeDopePane
      ? "chart.legend.pdOverlay"
      : "chart.legend.genericOverlay";
  const overlayLegend =
    overlayPd && !pdPresetFlip ? (
      <OverlayLegendChip label={t(overlayLegendKey)} />
    ) : null;
  const hasBounty = (schedule ?? []).some(rowHasActiveBounty);
  const [extremeStyles, setExtremeStyles] = useLocalStorageState<ExtremeStyles>(
    "tvs.extremeStyles.v1",
    loadExtremeStyles,
    saveExtremeStyles,
    DEFAULT_EXTREME_STYLES,
  );
  const setExtremeKey = (k: ExtremeKey, patch: Partial<ExtremeStyles[ExtremeKey]>) =>
    setExtremeStyles({ ...extremeStyles, [k]: { ...extremeStyles[k], ...patch } });
  const maxPathCount = Math.min(1000, displayResult.samplePaths.paths.length);
  const secondaryMaxPathCount = displayPdChart
    ? Math.min(1000, displayPdChart.samplePaths.paths.length)
    : 0;
  // Y-axis fits exactly the visible series (#96). Toggling an extreme line
  // expands the axis to fit it; toggling off snaps back to the main mass.
  // Without this uPlot would auto-scale over all series we feed it — including
  // the 1000 sample paths, whose jackpot outliers on Mystery/BR stretch the
  // axis even when extremes are hidden.
  const effectiveYRange = useMemo(
    () =>
      computeYRange(
        displayPdChart ? [displayResult, displayPdChart] : [displayResult],
        extremeStyles,
        visibleRuns,
        runMode,
        trimTopPct,
        trimBotPct,
      ),
    [displayResult, displayPdChart, extremeStyles, visibleRuns, runMode, trimTopPct, trimBotPct],
  );
  // The plot is built on the range of every drawn run, untrimmed, which does
  // not move with the slider or the trims; the range of what is shown reaches
  // the live plot as `yRange`. Building on `effectiveYRange` rebuilt uPlot on
  // every slider tick and dropped the zoom.
  const builtYRange = useMemo(
    () =>
      computeYRange(
        displayPdChart ? [displayResult, displayPdChart] : [displayResult],
        extremeStyles,
        Math.max(maxPathCount, secondaryMaxPathCount),
        runMode,
      ),
    [displayResult, displayPdChart, extremeStyles, maxPathCount, secondaryMaxPathCount, runMode],
  );
  const oursCapKey: DictKey =
    modelPresetId === "naive"
      ? "chart.trajectory.ours.cap.naive"
      : modelPresetId === "realistic-solo"
        ? "chart.trajectory.ours.cap.realisticSolo"
        : modelPresetId === "steady-reg"
          ? "chart.trajectory.ours.cap.steadyReg"
          : modelPresetId && modelPresetId !== "primedope"
            ? "chart.trajectory.ours.cap.custom"
            : "chart.trajectory.ours.cap";
  // Build chart assets with the full cap, NOT the current slider value —
  // the slider is applied imperatively in TrajectoryPlot. Keeping it out
  // of the memo deps is the whole point of this refactor: dragging the
  // slider must not tear down and rebuild uPlot.
  // Stable axis formatter ref — avoids rebuilding the entire chart when
  // unit mode toggles (compactMoney identity changes). The formatter is
  // only called by uPlot during paint, so a ref indirection is safe.
  const axisFmtRef = useRef(compactMoney);
  useLayoutEffect(() => {
    axisFmtRef.current = compactMoney;
  }, [compactMoney]);
  // uPlot reads this during paint, not React render — the ref indirection is
  // intentional so a unit-mode toggle doesn't rebuild the whole chart.
  const stableAxisFmt = useMemo(() => (v: number) => axisFmtRef.current(v), []);
  const evBeforeTilt = settings != null && tiltChannelsActive(settings);
  const primary = useMemo(
    () =>
      buildTrajectoryAssets(
        displayResult,
        "felt",
        builtYRange,
        overlayPd ? displayPdChart : null,
        // eslint-disable-next-line react-hooks/refs
        stableAxisFmt,
        linePreset,
        maxPathCount,
        refLines,
        lineOverrides,
        runMode,
        extremeStyles,
        overlayLabel,
        evBeforeTilt,
      ),
    [displayResult, builtYRange, overlayPd, displayPdChart, stableAxisFmt, linePreset, maxPathCount, refLines, lineOverrides, runMode, extremeStyles, overlayLabel, evBeforeTilt],
  );
  const pdPanePreset = PRIMEDOPE_PANE_PRESET;
  const secondary = useMemo(
    () =>
      displayPdChart
        ? buildTrajectoryAssets(
            displayPdChart,
            "magenta",
            builtYRange,
            undefined,
            // eslint-disable-next-line react-hooks/refs
            stableAxisFmt,
            pdPanePreset,
            secondaryMaxPathCount,
            refLines,
            lineOverrides,
            runMode,
            extremeStyles,
            undefined,
            evBeforeTilt,
          )
        : null,
    [displayPdChart, builtYRange, stableAxisFmt, pdPanePreset, secondaryMaxPathCount, refLines, lineOverrides, runMode, extremeStyles, evBeforeTilt],
  );
  const extremeRows: Array<{ key: ExtremeKey; labelKey: DictKey }> = [
    { key: "realBest", labelKey: "chart.traj.extreme.realBest" },
    { key: "realWorst", labelKey: "chart.traj.extreme.realWorst" },
    { key: "aggBest", labelKey: "chart.traj.extreme.aggBest" },
    { key: "aggWorst", labelKey: "chart.traj.extreme.aggWorst" },
  ];
  const extremesToggles = (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[color:var(--color-fg-muted)]">
      {extremeRows.map(({ key, labelKey }) => {
        const s = extremeStyles[key];
        const hex = /^#([0-9a-f]{3}){1,2}$/i.test(s.color) ? s.color : "#22c55e";
        return (
          <label
            key={key}
            className="flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.02)] transition-colors"
            style={{
              borderColor: s.enabled
                ? `${hex}66`
                : "color-mix(in srgb, var(--color-border) 88%, transparent)",
              backgroundColor: s.enabled
                ? "color-mix(in srgb, var(--color-bg-elev) 82%, transparent)"
                : "color-mix(in srgb, var(--color-bg) 62%, transparent)",
              color: s.enabled
                ? "var(--color-fg)"
                : "var(--color-fg-muted)",
            }}
          >
            <input
              type="checkbox"
              checked={s.enabled}
              onChange={(e) => setExtremeKey(key, { enabled: e.target.checked })}
              className="h-3.5 w-3.5 rounded-sm accent-[color:var(--color-accent)]"
            />
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-sm border border-white/10"
              style={{ backgroundColor: hex }}
              aria-hidden
            />
            <span className="whitespace-nowrap">{t(labelKey)}</span>
            <DebouncedColorInput
              value={hex}
              disabled={!s.enabled}
              onChange={(v) => setExtremeKey(key, { color: v })}
              aria-label={t(labelKey)}
            />
          </label>
        );
      })}
    </div>
  );

  // All-satellite schedules swap the $ trajectory for a seats-per-session
  // histogram + KPI strip (trajectories are step functions for flat payouts
  // and read as "broken"). Hooks above still run; this branch only changes
  // the rendered tree.
  if (isSatelliteOnlySchedule(schedule) && scheduleRepeats != null) {
    return (
      <SatelliteCard
        result={result}
        schedule={schedule}
        scheduleRepeats={scheduleRepeats}
        bankroll={bankroll}
        allSatellite
        netShift={satelliteNetShift}
      />
    );
  }

  if (secondary) {
    // Overlay-checkbox block — same JSX shape as the always-rendered one below
    // the grid, used here to inject between the two stacked panes when the
    // grid collapses to 1 column. Splitting into two render sites instead of
    // moving on resize keeps the layout shift instant + flicker-free.
    const overlayCheckbox = (
      <label
        className={`flex flex-wrap items-center gap-2 text-[11px] text-[color:var(--color-fg-muted)] ${
          pdPresetFlip ? "cursor-not-allowed opacity-50" : "cursor-pointer"
        }`}
      >
        <input
          type="checkbox"
          checked={overlayPd && !pdPresetFlip}
          disabled={pdPresetFlip}
          onChange={(e) => setOverlayPd(e.target.checked)}
          className="h-3.5 w-3.5 accent-[color:var(--color-accent)]"
        />
        <span className="font-semibold text-[color:var(--color-fg)]">
          {pdPkoFallback
            ? t("chart.trajectory.overlayNoKo")
            : t("chart.trajectory.overlay")}
        </span>
        <span className="text-[color:var(--color-fg-dim)]">
          —{" "}
          {pdPkoFallback
            ? t("chart.trajectory.overlayNoKoHint")
            : t("chart.trajectory.overlayHint")}
        </span>
      </label>
    );
    const paneKeys = pdComparePaneKeys({
      pdPresetFlip,
      pdPkoFallback,
      hasPrimeDopePane,
      oursCapKey,
    });
    const pdReproduce =
      hasPrimeDopePane && !pdPkoFallback && schedule && scheduleRepeats != null && scheduleRepeats > 0 ? (
        <div className="mt-1 flex justify-start">
          <PrimedopeReproduceButton
            schedule={schedule}
            scheduleRepeats={scheduleRepeats}
            usePdPayouts={usePdPayouts}
          />
        </div>
      ) : null;
    const pdPaneActions =
      hasPrimeDopePane && !pdPkoFallback && schedule && scheduleRepeats ? (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <PdCompareToggles
            usePdPayouts={pdPendingFlags?.usePrimedopePayouts ?? usePdPayouts}
            onUsePdPayoutsChange={onUsePdPayoutsChange}
            usePdFinishModel={pdPendingFlags?.usePrimedopeFinishModel ?? usePdFinishModel}
            onUsePdFinishModelChange={onUsePdFinishModelChange}
            usePdRakeMath={pdPendingFlags?.usePrimedopeRakeMath ?? usePdRakeMath}
            onUsePdRakeMathChange={onUsePdRakeMathChange}
            pdOverrideStatus={pdOverrideStatus}
            pdOverrideProgress={pdOverrideProgress}
          />
          {advanced && (
            <CopyPdDiagButton
              settings={settings}
              schedule={schedule}
              scheduleRepeats={scheduleRepeats}
              bankroll={bankroll}
              result={result}
              pdChart={pdChart}
              pdOverrideStatus={pdOverrideStatus ?? "idle"}
              usePdPayouts={usePdPayouts}
              usePdFinishModel={usePdFinishModel}
              usePdRakeMath={usePdRakeMath}
            />
          )}
        </div>
      ) : null;
    return (
      <Card className="p-5">
        <ChartHeader
          title={t("chart.trajectory")}
          subtitle=""
          showUnitToggle={false}
        />
        {toolbar}
        {extremesToggles}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ChartPane
            label={modelLabel}
            sublabel={null}
            hueDot="#34d399"
            itmRate={result.stats.itmRate}
            itmCashOnly={hasBounty && paneKeys.bountyStrippedPane !== "primary"}
            caption={t(paneKeys.primaryCapKey)}
            action={
              paneKeys.pdPane === "primary" ? pdPaneActions : overlayLegend
            }
          >
            <TrajectoryPlot assets={primary} height={540} yRange={effectiveYRange} visibleRuns={visibleRuns} trimTopPct={trimTopPct} trimBotPct={trimBotPct} compactMoney={compactMoney} />
            {paneKeys.pdPane === "primary" && pdReproduce}
          </ChartPane>
          {/* When the grid collapses to one column (below `lg`), inject the
              overlay-checkbox here so it sits between the two panes — the
              relationship "this toggle controls how A is overlaid by B" is
              easier to read than an orphan toggle below the second pane. */}
          <div className="lg:hidden -my-1 flex flex-wrap items-center gap-3 rounded-md border border-dashed border-[color:var(--color-border)] bg-[color:var(--color-bg)]/40 px-3 py-2">
            {overlayCheckbox}
          </div>
          <ChartPane
            label={
              pdPresetFlip
                ? honestLabel
                : pdPkoFallback
                ? t("chart.trajectory.noKoLabel")
                : "PrimeDope"
            }
            hueDot="#60a5fa"
            itmRate={pdChart?.stats.itmRate}
            itmCashOnly={hasBounty && paneKeys.bountyStrippedPane !== "comparison"}
            caption={t(paneKeys.comparisonCapKey)}
            action={paneKeys.pdPane === "comparison" ? pdPaneActions : null}
          >
            <TrajectoryPlot assets={secondary} height={540} yRange={effectiveYRange} visibleRuns={visibleRuns} trimTopPct={trimTopPct} trimBotPct={trimBotPct} compactMoney={compactMoney} />
            {paneKeys.pdPane === "comparison" && pdReproduce}
          </ChartPane>
        </div>
        {/* On wide screens (lg+) the overlay-checkbox sits below the side-by-
            side panes; on narrower viewports the inline copy above (between the
            two stacked panes) takes over instead. Same state, different placement. */}
        <div className="mt-3 hidden flex-wrap items-center gap-3 lg:flex">
          {overlayCheckbox}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-5">
      <ChartHeader
        title={t("chart.trajectory")}
        subtitle=""
        showUnitToggle={false}
      />
      {toolbar}
      {extremesToggles}
      {hasPrimeDopePane && !pdPkoFallback && schedule && scheduleRepeats ? (
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <PdCompareToggles
            usePdPayouts={pdPendingFlags?.usePrimedopePayouts ?? usePdPayouts}
            onUsePdPayoutsChange={onUsePdPayoutsChange}
            usePdFinishModel={pdPendingFlags?.usePrimedopeFinishModel ?? usePdFinishModel}
            onUsePdFinishModelChange={onUsePdFinishModelChange}
            usePdRakeMath={pdPendingFlags?.usePrimedopeRakeMath ?? usePdRakeMath}
            onUsePdRakeMathChange={onUsePdRakeMathChange}
            pdOverrideStatus={pdOverrideStatus}
            pdOverrideProgress={pdOverrideProgress}
          />
        </div>
      ) : null}
      <TrajectoryPlot assets={primary} height={440} yRange={effectiveYRange} visibleRuns={visibleRuns} trimTopPct={trimTopPct} trimBotPct={trimBotPct} compactMoney={compactMoney} />
    </Card>
  );
});

/**
 * Money-denominated histogram card. Reads the current unit from its
 * enclosing UnitScope so the header toggle and the scaleBy arg stay
 * in lockstep for this single widget.
 */
function MoneyDistributionCard({
  title,
  subtitle,
  binEdges,
  counts,
  color,
  overlay,
  primaryLabel,
  yAsPct,
  xDomain,
}: {
  title: string;
  subtitle?: string;
  binEdges: number[];
  counts: number[];
  color: string;
  overlay: {
    binEdges: number[];
    counts: number[];
    label: string;
  } | null;
  primaryLabel?: string;
  yAsPct?: boolean;
  xDomain?: [number, number];
}) {
  const abi = useContext(AbiContext);
  const { unit } = useMoneyFmt();
  return (
    <Card className="p-5">
      <ChartHeader title={title} subtitle={subtitle} />
      <DistributionChart
        binEdges={binEdges}
        counts={counts}
        color={color}
        scaleBy={unit === "abi" ? abi : undefined}
        unitLabel={unit === "abi" ? "ABI" : "$"}
        overlay={overlay}
        primaryLabel={primaryLabel}
        yAsPct={yAsPct}
        xDomain={xDomain}
      />
    </Card>
  );
}

function DownswingsCard({
  downswings,
  upswings,
  tourneys,
  streaks,
}: {
  downswings: SimulationResult["downswings"];
  upswings: SimulationResult["upswings"];
  tourneys: (v: number) => string;
  streaks?: React.ReactNode;
}) {
  const t = useT();
  const { money } = useMoneyFmt();
  const renderRow = (
    rank: number,
    magnitude: number,
    magnitudeColor: string,
    finalProfit: number,
    longestBreakeven: number,
  ) => (
    <tr
      key={rank}
      className="border-b border-[color:var(--color-border)]/60 last:border-b-0"
    >
      <td className="py-2 pr-3 text-[color:var(--color-fg-muted)]">#{rank}</td>
      <td
        className="py-2 px-3 text-right tabular-nums whitespace-nowrap"
        style={{ color: magnitudeColor }}
      >
        {money(magnitude)}
      </td>
      <td
        className={`py-2 px-3 text-right tabular-nums whitespace-nowrap ${finalProfit >= 0 ? "text-[color:var(--color-success)]" : "text-[color:var(--color-fg)]"}`}
      >
        {money(finalProfit)}
      </td>
      <td className="py-2 pl-3 text-right tabular-nums whitespace-nowrap text-[color:var(--color-fg-muted)]">
        {tourneys(longestBreakeven)}
      </td>
    </tr>
  );
  return (
    <Card className="p-5">
      <ChartHeader title={t("dd.title")} subtitle={t("dd.sub")} />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="overflow-x-auto">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[color:var(--color-danger)]">
            {t("dd.worstDown")}
          </div>
          <table className="w-full min-w-[320px] text-sm">
            <thead>
              <tr className="border-b-2 border-[color:var(--color-border)] text-[11px] uppercase tracking-wider text-[color:var(--color-fg-muted)]">
                <th className="py-2 pr-3 text-left font-semibold">{t("dd.rank")}</th>
                <th className="py-2 px-3 text-right font-semibold">{t("dd.depth")}</th>
                <th className="py-2 px-3 text-right font-semibold">{t("dd.final")}</th>
                <th className="py-2 pl-3 text-right font-semibold">
                  {t("dd.breakeven")}
                </th>
              </tr>
            </thead>
            <tbody>
              {downswings.map((d) =>
                renderRow(
                  d.rank,
                  -d.depth,
                  "var(--color-danger)",
                  d.finalProfit,
                  d.longestBreakeven,
                ),
              )}
            </tbody>
          </table>
        </div>
        <div className="overflow-x-auto">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[color:var(--color-success)]">
            {t("dd.bestUp")}
          </div>
          <table className="w-full min-w-[320px] text-sm">
            <thead>
              <tr className="border-b-2 border-[color:var(--color-border)] text-[11px] uppercase tracking-wider text-[color:var(--color-fg-muted)]">
                <th className="py-2 pr-3 text-left font-semibold">{t("dd.rank")}</th>
                <th className="py-2 px-3 text-right font-semibold">{t("dd.height")}</th>
                <th className="py-2 px-3 text-right font-semibold">{t("dd.final")}</th>
                <th className="py-2 pl-3 text-right font-semibold">
                  {t("dd.breakeven")}
                </th>
              </tr>
            </thead>
            <tbody>
              {upswings.map((u) =>
                renderRow(
                  u.rank,
                  u.height,
                  "var(--color-success)",
                  u.finalProfit,
                  u.longestBreakeven,
                ),
              )}
            </tbody>
          </table>
        </div>
      </div>
      {streaks && <div className="mt-6">{streaks}</div>}
    </Card>
  );
}

function TrimPctSlider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div
      className="flex items-center gap-1.5 rounded-md border border-[color:var(--color-border)]/70 bg-[color:var(--color-bg)]/55 px-2 py-1"
      title={label}
    >
      <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[color:var(--color-fg-dim)]">
        {label}
      </span>
      <RangeInput
        min={0}
        max={40}
        step={0.5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-16 cursor-pointer accent-[color:var(--color-accent)]"
        aria-label={label}
      />
      <span className="min-w-[2.5rem] whitespace-nowrap text-right font-mono text-[10px] tabular-nums text-[color:var(--color-fg-muted)]">
        {value.toFixed(1)}%
      </span>
    </div>
  );
}

export function RunModeSlider({
  value,
  onChange,
  t,
}: {
  value: RunMode;
  onChange: (v: RunMode) => void;
  t: ReturnType<typeof useT>;
}) {
  const modes: RunMode[] = ["worst", "random", "best"];
  return (
    <div
      className="inline-flex max-w-full overflow-hidden rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-bg)]/70 shadow-sm"
      role="group"
      aria-label={t("runs.mode.title")}
      title={t("runs.mode.title")}
    >
      {modes.map((m, i) => {
        const active = m === value;
        return (
          <button
            key={m}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(m)}
            className={
              "px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors " +
              (active
                ? "bg-[color:var(--color-accent)] text-[color:var(--color-bg)]"
                : "bg-transparent text-[color:var(--color-fg-muted)] hover:bg-[color:var(--color-bg-elev-2)] hover:text-[color:var(--color-fg)]") +
              (i > 0 ? " border-l border-[color:var(--color-border)]" : "")
            }
          >
            {t(`runs.mode.${m}` as DictKey)}
          </button>
        );
      })}
    </div>
  );
}

function LineStylePresetPicker({
  value,
  onChange,
}: {
  value: LineStylePresetId;
  onChange: (v: LineStylePresetId) => void;
}) {
  const t = useT();
  const active = LINE_STYLE_PRESETS[value];
  const activeMeta = LINE_STYLE_PRESET_META[value];
  return (
    <div className="flex min-w-0 items-center gap-2">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as LineStylePresetId)}
        className="min-w-[8.5rem] rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-bg)]/85 px-3 py-1 text-[11px] font-semibold text-[color:var(--color-fg)] shadow-sm outline-none hover:border-[color:var(--color-accent)] focus:border-[color:var(--color-accent)]"
        title={t(activeMeta.descriptionKey)}
      >
        {LINE_STYLE_PRESET_ORDER.map((id) => (
          <option key={id} value={id}>
            {t(LINE_STYLE_PRESET_META[id].labelKey)}
          </option>
        ))}
      </select>
      {/* Mini preview: mean stroke + dashed EV stroke so you can see the
          style without running a sim. */}
      <span className="inline-flex shrink-0 items-center rounded-md border border-[color:var(--color-border)]/70 bg-[color:var(--color-bg)]/70 px-2 py-1 shadow-sm">
        <svg
          width="42"
          height="14"
          viewBox="0 0 42 14"
          aria-hidden
          className="shrink-0"
        >
          <line
            x1="1"
            y1="9"
            x2="41"
            y2="5"
            stroke={active.mean.stroke}
            strokeWidth={active.mean.width}
            strokeLinecap="round"
          />
          <line
            x1="1"
            y1="11"
            x2="41"
            y2="8"
            stroke={active.ev.stroke}
            strokeWidth={active.ev.width}
            strokeDasharray={active.ev.dash?.join(" ") ?? "0"}
            strokeLinecap="round"
          />
        </svg>
      </span>
    </div>
  );
}

function LineStyleCustomizer({
  preset,
  overrides,
  onChange,
  t,
}: {
  preset: LineStylePreset;
  overrides: LineStyleOverrides;
  onChange: (ov: LineStyleOverrides) => void;
  t: (key: DictKey) => string;
}) {
  // Real/agg best/worst live inline next to the toolbar, so the Customize
  // dropdown only covers the three residual lines: EV reference and the
  // p5/p95 percentile envelopes.
  const CUSTOMIZER_KEYS: OverridableLineKey[] = ["ev", "p05", "p95"];
  const labelKey = (k: OverridableLineKey): DictKey =>
    ({
      mean: "lineStyle.line.mean",
      ev: "lineStyle.line.ev",
      best: "lineStyle.line.best",
      worst: "lineStyle.line.worst",
      p05: "lineStyle.line.p05",
      p95: "lineStyle.line.p95",
    })[k] as DictKey;

  const setKey = (
    k: OverridableLineKey,
    patch: { stroke?: string; width?: number; enabled?: boolean },
  ) => {
    const current = overrides[k] ?? {};
    const next: LineStyleOverrides = {
      ...overrides,
      [k]: { ...current, ...patch },
    };
    onChange(next);
  };

  const resetKey = (k: OverridableLineKey) => {
    const next = { ...overrides };
    delete next[k];
    onChange(next);
  };

  const hasAny = CUSTOMIZER_KEYS.some((k) => overrides[k]);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  useCloseDetailsOnOutsideClick(detailsRef);

  return (
    <details ref={detailsRef} className="group relative">
      <summary className="cursor-pointer select-none rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-bg)]/85 px-3 py-1 text-[11px] font-semibold text-[color:var(--color-fg)] shadow-sm hover:border-[color:var(--color-accent)]">
        {t("lineStyle.customize")}
      </summary>
      <div
        className="absolute left-0 top-full z-10 mt-1 hidden rounded border border-[color:var(--color-border)] bg-[color:var(--color-bg)] p-3 shadow-lg group-open:block"
        style={{ width: "min(22rem, calc(100vw - 4rem))" }}
      >
        <div className="flex flex-col gap-2">
          {CUSTOMIZER_KEYS.map((k) => {
            const base = preset[k];
            const ov = overrides[k] ?? {};
            const stroke = ov.stroke ?? base.stroke;
            const width = ov.width ?? base.width;
            const enabled = isLineEnabled(k, overrides);
            // color input needs a hex value — fall back to preset color if it's a named/rgba.
            const hex = /^#([0-9a-f]{3}){1,2}$/i.test(stroke) ? stroke : "#34d399";
            return (
              <div key={k} className="flex items-center gap-2 text-[11px]">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => setKey(k, { enabled: e.target.checked })}
                  className="h-3 w-3 cursor-pointer accent-[color:var(--color-accent)]"
                  aria-label={t(labelKey(k))}
                />
                <span
                  className="min-w-0 flex-1 truncate text-[color:var(--color-fg-dim)] sm:min-w-[8rem]"
                  title={t(labelKey(k))}
                >
                  {t(labelKey(k))}
                </span>
                <DebouncedColorInput
                  value={hex}
                  disabled={!enabled}
                  onChange={(v) => setKey(k, { stroke: v })}
                  aria-label={t(labelKey(k))}
                />
                <RangeInput
                  min={0.5}
                  max={4}
                  step={0.25}
                  value={width}
                  disabled={!enabled}
                  onChange={(e) => setKey(k, { width: Number(e.target.value) })}
                  className="min-w-0 flex-1 disabled:opacity-40"
                  aria-label={t("lineStyle.width")}
                />
                <span className="w-6 text-right tabular-nums text-[color:var(--color-fg-dim)]">
                  {width.toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={() => resetKey(k)}
                  disabled={!overrides[k]}
                  className="rounded px-1 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--color-fg-dim)] hover:text-[color:var(--color-fg)] disabled:opacity-30"
                  title={t("lineStyle.reset")}
                >
                  ×
                </button>
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => onChange({})}
            disabled={!hasAny}
            className="mt-1 self-end rounded border border-[color:var(--color-border)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--color-fg-dim)] hover:border-[color:var(--color-accent)] hover:text-[color:var(--color-fg)] disabled:opacity-30"
          >
            {t("lineStyle.resetAll")}
          </button>
        </div>
      </div>
    </details>
  );
}

function CollapsibleSection({
  id,
  title,
  children,
  showUnitToggle = true,
  defaultOpen = false,
}: {
  id: string;
  title: string;
  children: ReactNode;
  showUnitToggle?: boolean;
  defaultOpen?: boolean;
}) {
  const storageKey = `tvs.collapse.${id}.v1`;
  const ref = useRef<HTMLDetailsElement>(null);
  // Controlled `open` on <details> is historically flaky because the browser
  // toggles the attribute synchronously on click, competing with React's
  // render. Use a ref: hydrate open state post-mount from localStorage, then
  // let the browser own the attribute and just persist changes in onToggle.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof localStorage === "undefined") return;
    try {
      const v = localStorage.getItem(storageKey);
      el.open = v == null ? defaultOpen : v === "1";
    } catch {}
  }, [storageKey, defaultOpen]);
  const onToggle: ReactEventHandler<HTMLDetailsElement> = (e) => {
    try {
      localStorage.setItem(
        storageKey,
        e.currentTarget.open ? "1" : "0",
      );
    } catch {}
  };
  return (
    <UnitScope id={`collapse.${id}`}>
      <details
        ref={ref}
        onToggle={onToggle}
        className="group rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-bg-elev)]"
      >
        <summary className="flex cursor-pointer select-none items-center gap-3 px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[color:var(--color-fg-dim)] hover:text-[color:var(--color-fg)]">
          <span>{title}</span>
          <span className="ml-auto">
            {showUnitToggle && <InlineUnitToggle />}
          </span>
          <span className="text-[10px] transition-transform group-open:rotate-90">
            ▶
          </span>
        </summary>
        <div className="border-t border-[color:var(--color-border)] p-0">
          {children}
        </div>
      </details>
    </UnitScope>
  );
}

/**
 * Close a <details> popover when the user clicks outside it. Native <details>
 * only toggles on summary click; without this, the customizer stays pinned
 * open until the user explicitly clicks the summary again.
 */
function useCloseDetailsOnOutsideClick(
  ref: React.RefObject<HTMLDetailsElement | null>,
) {
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const el = ref.current;
      if (!el || !el.open) return;
      const target = e.target as Node | null;
      if (target && !el.contains(target)) el.open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      const el = ref.current;
      if (!el || !el.open) return;
      if (e.key === "Escape") el.open = false;
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref]);
}

function RefLineCustomizer({
  value,
  onChange,
  t,
}: {
  value: RefLineConfig[];
  onChange: (v: RefLineConfig[]) => void;
  t: (key: DictKey) => string;
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  useCloseDetailsOnOutsideClick(detailsRef);
  const setAt = (i: number, patch: Partial<RefLineConfig>) => {
    const next = value.map((r, idx) => (idx === i ? { ...r, ...patch } : r));
    onChange(next);
  };
  const removeAt = (i: number) => {
    onChange(value.filter((_, idx) => idx !== i));
  };
  const addLine = () => {
    const next: RefLineConfig[] = [
      ...value,
      { roi: 0, label: roiLabel(0), color: "#94a3b8", enabled: true },
    ];
    onChange(next);
  };
  const reset = () => onChange(DEFAULT_REF_LINES);

  return (
    <details ref={detailsRef} className="group relative">
      <summary className="cursor-pointer select-none rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-bg)]/85 px-3 py-1 text-[11px] font-semibold text-[color:var(--color-fg)] shadow-sm hover:border-[color:var(--color-accent)]">
        {t("refLines.label")}
      </summary>
      <div
        className="absolute left-0 top-full z-10 mt-1 hidden w-[15rem] rounded border border-[color:var(--color-border)] bg-[color:var(--color-bg)] p-3 shadow-lg group-open:block sm:w-80"
      >
        <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[color:var(--color-fg-dim)]">
          <span>{t("refLines.title")}</span>
          <button
            type="button"
            onClick={reset}
            className="rounded border border-[color:var(--color-border)] px-1.5 py-0.5 text-[color:var(--color-fg-dim)] hover:border-[color:var(--color-accent)] hover:text-[color:var(--color-fg)]"
          >
            {t("lineStyle.resetAll")}
          </button>
        </div>
        <div className="flex flex-col gap-1.5">
          {value.map((ref, i) => {
            const hex = /^#([0-9a-f]{3}){1,2}$/i.test(ref.color) ? ref.color : "#94a3b8";
            return (
              <div key={`${ref.roi}-${ref.color}-${i}`} className="flex items-center gap-2 text-[11px]">
                <input
                  type="checkbox"
                  checked={ref.enabled}
                  onChange={(e) => setAt(i, { enabled: e.target.checked })}
                  className="h-3 w-3 cursor-pointer accent-[color:var(--color-accent)]"
                  aria-label={t("refLines.enabled")}
                />
                <DebouncedColorInput
                  value={hex}
                  onChange={(v) => setAt(i, { color: v })}
                  aria-label={t("refLines.color")}
                />
                <span className="text-[color:var(--color-fg-dim)]">ROI</span>
                <RefLineRoiInput
                  roi={ref.roi}
                  onChange={(patch) => setAt(i, patch)}
                  ariaLabel={t("refLines.roi")}
                />
                <span className="text-[color:var(--color-fg-dim)]">%</span>
                <button
                  type="button"
                  onClick={() => removeAt(i)}
                  className="ml-auto rounded px-1 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--color-fg-dim)] hover:text-[color:var(--color-danger)]"
                  title={t("refLines.remove")}
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
        <button
          type="button"
          onClick={addLine}
          className="mt-2 w-full rounded border border-dashed border-[color:var(--color-border)] py-1 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--color-fg-dim)] hover:border-[color:var(--color-accent)] hover:text-[color:var(--color-fg)]"
        >
          + {t("refLines.add")}
        </button>
      </div>
    </details>
  );
}

/**
 * Context-bound unit toggle. Reads the current money/abi mode from
 * MoneyFmtContext so any widget can drop it in without prop-drilling.
 * Swallows click events so placing it inside a <summary> won't also
 * toggle the enclosing <details>.
 */
function InlineUnitToggle() {
  const { unit, setUnit } = useMoneyFmt();
  const t = useT();
  const stop = (e: React.MouseEvent) => e.stopPropagation();
  return (
    <span onClick={stop} onMouseDown={stop}>
      <UnitToggle value={unit} onChange={setUnit} t={t} />
    </span>
  );
}

export function UnitToggle({
  value,
  onChange,
  t,
}: {
  value: UnitMode;
  onChange: (v: UnitMode) => void;
  t: (key: DictKey) => string;
}) {
  const btn = (mode: "money" | "abi", label: string) => (
    <button
      type="button"
      aria-pressed={value === mode}
      onClick={() => onChange(mode)}
      className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider transition ${
        value === mode
          ? "bg-[color:var(--color-accent)] text-[color:var(--color-bg)]"
          : "text-[color:var(--color-fg-dim)] hover:text-[color:var(--color-fg)]"
      }`}
    >
      {label}
    </button>
  );
  return (
    <div className="inline-flex shrink-0 items-stretch overflow-hidden rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-bg)]/70 shadow-sm">
      {btn("money", t("unit.money"))}
      {btn("abi", t("unit.abi"))}
    </div>
  );
}

function OverlayLegendChip({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded border border-[color:var(--color-border)] bg-[color:var(--color-bg)]/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--color-fg-muted)]">
      <span
        className="inline-block h-[1px] w-6 border-t-2 border-dashed"
        style={{ borderColor: "#60a5fa" }}
      />
      <span>{label}</span>
    </div>
  );
}

function ChartPane({
  label,
  sublabel,
  hueDot,
  caption,
  children,
  action,
  itmRate,
  itmCashOnly,
}: {
  label: string;
  sublabel?: string | null;
  hueDot: string;
  caption: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  itmRate?: number;
  itmCashOnly?: boolean;
}) {
  const t = useT();
  const itmLabel = itmCashOnly ? t("chart.itmBadge.cash") : "ITM";
  const itmTitle = itmCashOnly
    ? t("chart.itmBadge.cash.tip")
    : t("chart.itmBadge.tip").replace("{value}", itmRate != null ? (itmRate * 100).toFixed(2) : "—");
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-[color:var(--color-border)]/60 bg-[color:var(--color-bg-elev-2)]/30 p-3">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {/* Pane identity: colored dot tinted with the pane's hue, the model
            label, and (if known) an ITM-rate pill in the same hue. The pill
            replaces the older inline "ITM 15.0% [bar]" combo — the model the
            number belongs to is now read from the pill color, not from a
            separate legend strip. */}
        <span
          className="inline-block h-2.5 w-2.5 rounded-full"
          style={{
            background: hueDot,
            boxShadow: `0 0 8px ${hueDot}`,
          }}
        />
        <span className="text-xs font-semibold uppercase tracking-wider text-[color:var(--color-fg)]">
          {label}
        </span>
        {sublabel && (
          <span className="text-[10px] font-mono text-[color:var(--color-fg-dim)]">
            {sublabel}
          </span>
        )}
        {itmRate != null && (
          <span
            className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold tabular-nums"
            style={{
              borderColor: `color-mix(in srgb, ${hueDot} 45%, transparent)`,
              background: `color-mix(in srgb, ${hueDot} 12%, transparent)`,
              color: hueDot,
            }}
            title={itmTitle}
          >
            {itmLabel} {(itmRate * 100).toFixed(1)}%
          </span>
        )}
        {action && <div className="ml-auto">{action}</div>}
      </div>
      {children}
      <div className="text-[11px] leading-snug text-[color:var(--color-fg-dim)]">
        {caption}
      </div>
    </div>
  );
}

function ChartHeader({
  title,
  subtitle,
  showUnitToggle = true,
  tip,
}: {
  title: string;
  subtitle?: string;
  /** Hide the money/ABI toggle on charts whose axes aren't in money. */
  showUnitToggle?: boolean;
  /** Optional help tooltip surfaced as a "?" button next to the title. */
  tip?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex w-full items-start justify-between gap-3">
      <div>
        <div className="flex items-center gap-1.5">
          <div className="font-display text-[16px] font-bold leading-[1.15] tracking-[-0.005em] text-[color:var(--color-fg)] sm:text-[18px]">
            {title}
          </div>
          {tip && <InfoTooltip content={tip} />}
        </div>
        {subtitle && <div className="mt-0.5 text-xs text-[color:var(--color-fg-dim)]">{subtitle}</div>}
      </div>
      {showUnitToggle && <InlineUnitToggle />}
    </div>
  );
}

export function DebouncedColorInput({
  value,
  disabled,
  onChange,
  ...rest
}: {
  value: string;
  disabled?: boolean;
  onChange: (v: string) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "type">) {
  // Uncontrolled: native <input type="color"> tracks its own in-flight value
  // during drag. We debounce the upstream onChange so each drag tick does not
  // trigger a full ResultsView re-render. `key={value}` forces a reset if the
  // prop changes externally (rare), sidestepping the controlled-vs-uncontrolled
  // mirror pattern that tripped the hooks lint rules.
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestRef = useRef(value);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  // A reset, or a list that shifted rows under this instance, hands it a new
  // colour; onBlur must compare against that, not against the last pick. A pick
  // still waiting on its debounce is the newest thing the user did, so it stays.
  useEffect(() => {
    if (timerRef.current == null) latestRef.current = value;
  }, [value]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <input
      key={value}
      type="color"
      defaultValue={value}
      disabled={disabled}
      onChange={(e) => {
        const v = e.target.value;
        latestRef.current = v;
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          timerRef.current = null;
          onChangeRef.current(latestRef.current);
        }, 120);
      }}
      onBlur={() => {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        if (latestRef.current !== value) onChangeRef.current(latestRef.current);
      }}
      className="h-5 w-5 cursor-pointer rounded-[5px] border border-[color:var(--color-border)] bg-transparent p-0 shadow-sm disabled:opacity-40"
      {...rest}
    />
  );
}
