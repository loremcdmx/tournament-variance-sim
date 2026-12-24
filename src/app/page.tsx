"use client";

import {
  type CSSProperties,
  type SetStateAction,
  memo,
  startTransition,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import dynamic from "next/dynamic";
import { VolumePlanningPanel } from "@/components/VolumePlanningPanel";
import { ScheduleEditor } from "@/components/ScheduleEditor";
import { BattleRoyaleLeaderboardControl } from "@/components/BattleRoyaleLeaderboardControl";
import { ControlsPanel, type ControlsState } from "@/components/ControlsPanel";
import { ResultsView } from "@/components/ResultsView";
import { PayoutStructureCard } from "@/components/PayoutStructureCard";
import { Section, Card } from "@/components/ui/Section";
import { CornerToggles } from "@/components/ui/CornerToggles";
import { InfoTooltip } from "@/components/ui/Tooltip";
import { FinishPMFPreview } from "@/components/charts/FinishPMFPreview";
import { reconcileLockItmStamp } from "@/components/charts/finishPreview/shapeLocks";
import { useSimulation } from "@/lib/sim/useSimulation";
import { validateSchedule } from "@/lib/sim/validation";
import {
  closestFixForRow,
  type FeasibilityFixChoice,
} from "@/lib/sim/feasibilityFix";
import { checkInputSanity } from "@/lib/sim/inputSanity";
import { noiseChannelsActive } from "@/lib/sim/convergencePolicy";
import { applyItmTarget, isItmTargetActive } from "@/lib/sim/itmTarget";
import { inferGameType } from "@/lib/sim/gameType";
import {
  DEFAULT_BATTLE_ROYALE_LEADERBOARD_CONTROLS,
  battleRoyaleLeaderboardPreview,
  battleRoyaleLeaderboardPromoPerTournament,
  isBattleRoyaleRow,
  scheduleHasBattleRoyaleRows,
} from "@/lib/sim/battleRoyaleLeaderboardUi";
import {
  countScheduleTournaments,
  redistributeScheduleCounts,
} from "@/lib/sim/scheduleTarget";
import {
  memoryHintGb,
  projectedBuildBytes,
} from "@/lib/sim/buildMemoryEstimate";
import { useT, useLocale } from "@/lib/i18n/LocaleProvider";
import { plural, WORDS } from "@/lib/i18n/plural";
import { normalizeNumericDraft } from "@/lib/ui/numberDraft";
import { useBankrollDraft } from "@/lib/ui/useBankrollDraft";
import { blurFocusedField, restoreFocusedField } from "@/lib/ui/blurFocusedField";
import { canStartRun } from "@/lib/ui/runGate";
import { controlsForLoadedState } from "@/lib/ui/loadedControls";
import { focusRunBlocker, runBlockedScrollTarget } from "@/lib/ui/runBlockedTarget";
import { blockedCauseKeys } from "@/lib/ui/rowBlockCopy";
import { presetCardSummary } from "@/lib/ui/presetCardSummary";
import { replacingNeedsConfirm } from "@/lib/ui/replaceStateGuard";
import { sanityMessage } from "@/lib/ui/sanityMessage";
import { nextStorageNotice, type StorageNotice } from "@/lib/ui/storageNotice";
import { useLocalStorageState } from "@/lib/ui/useLocalStorageState";
import { useAdvancedMode } from "@/lib/ui/AdvancedModeProvider";
import { getTournamentRowDisplayLabel } from "@/lib/ui/tournamentRowLabel";
import { SCENARIOS } from "@/lib/scenarios";
import { ScheduleToolbarExtras } from "@/components/ScheduleToolbarExtras";
import { manualAlphaFor } from "@/lib/sim/finishModel";
import {
  DEFAULT_TILT_FAST_WINDOW,
  DEFAULT_TILT_SLOW_WINDOW,
  DEFAULT_TOURNAMENTS_PER_SESSION,
  sanitizeControlsForBasicMode,
  withSupportedAlpha,
} from "@/lib/sim/modelPresets";
import { buildSimulationInput } from "@/lib/ui/simulationInput";
import { doneSummaryProfitStats } from "@/lib/results/headlineStats";
import {
  brItmOnEnter,
  brItmOnLeave,
  holdsBrItmTarget,
  type ItmTargetControls,
} from "@/lib/ui/brItmDefault";
import { isOpenedLinkUntouched, openedLinkKey } from "@/lib/ui/openedLink";

function LoadingPanel() {
  const t = useT();
  return <p role="status" className="py-4 text-sm text-fg-muted">{t("app.analysisLoading")}</p>;
}

const CashApp = dynamic(() => import("@/components/CashApp").then(module => module.CashApp), { loading: LoadingPanel });
const OceanComparisonTab = dynamic(() => import("@/components/calibration/OceanComparisonTab").then(module => module.OceanComparisonTab), { loading: LoadingPanel });

const scenarioDerived = new Map(
  SCENARIOS.map((s) => [
    s.id,
    presetCardSummary(s.schedule, s.controls.scheduleRepeats),
  ] as const),
);
const APP_VERSION = "v0.7.8";
import type {
  SimulationInput,
  TournamentRow,
} from "@/lib/sim/types";
import {
  addUserPreset,
  buildShareUrl,
  isValidUserPreset,
  loadFromUrlHash,
  loadLocal,
  loadUserPresets,
  PERSISTED_STATE_VERSION,
  removeUserPreset,
  saveLocal,
  saveUserPresets,
  type UserPreset,
} from "@/lib/persistence";

const initialSchedule: TournamentRow[] = [
  {
    id: "r1",
    label: "",
    players: 5000,
    buyIn: 50,
    rake: 0.1,
    roi: 0.1,
    payoutStructure: "mtt-standard",
    gameType: "freezeout",
    count: 1,
  },
];

const RESET_ROW: Omit<TournamentRow, "id"> = {
  label: "",
  players: 500,
  buyIn: 10,
  rake: 0.1,
  roi: 0.2,
  payoutStructure: "mtt-standard",
  gameType: "freezeout",
  count: 1,
};

function drawFreshSeed(): number {
  return (
    (((Math.random() * 0xffffffff) >>> 0) ^
      ((Date.now() & 0xffffffff) >>> 0)) >>>
    0
  );
}

const initialControls: ControlsState = {
  scheduleRepeats: 200,
  samples: 10_000,
  bankroll: 0,
  seed: 42,
  finishModelId: "powerlaw-realdata-influenced",
  alphaOverride: null,
  usePrimedopePayouts: true,
  usePrimedopeFinishModel: true,
  usePrimedopeRakeMath: true,
  compareEnabled: false,
  compareMode: "primedope",
  roiStdErr: 0,
  roiShockPerTourney: 0,
  roiShockPerSession: 0,
  roiDriftSigma: 0,
  tournamentsPerSession: DEFAULT_TOURNAMENTS_PER_SESSION,
  tiltFastGain: 0,
  tiltFastScale: 0,
  tiltFastWindow: DEFAULT_TILT_FAST_WINDOW,
  tiltSlowGain: 0,
  tiltSlowThreshold: 0,
  tiltSlowMinDuration: 500,
  tiltSlowRecoveryFrac: 0.5,
  tiltSlowWindow: DEFAULT_TILT_SLOW_WINDOW,
  modelPresetId: "naive",
  empiricalBuckets: undefined,
  itmGlobalEnabled: false,
  itmGlobalPct: 18.7,
  rakebackPct: 20,
  battleRoyaleLeaderboard: DEFAULT_BATTLE_ROYALE_LEADERBOARD_CONTROLS,
};

const UNTOUCHED_STATES = [
  { schedule: initialSchedule, controls: initialControls },
  { schedule: [{ id: "reset", ...RESET_ROW }], controls: initialControls },
];

function isPureBattleRoyaleSchedule(schedule: TournamentRow[]): boolean {
  return (
    schedule.length > 0 &&
    schedule.every((row) => inferGameType(row) === "mystery-royale")
  );
}

function dropShareHash(hash: string): void {
  if (!hash || window.location.hash !== hash) return;
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}

export default function Home() {
  const t = useT();
  const { locale } = useLocale();
  const { advanced } = useAdvancedMode();
  const [schedule, setSchedule] = useState<TournamentRow[]>(initialSchedule);
  const [controls, setControls] = useState<ControlsState>(initialControls);
  const [hydrated, setHydrated] = useState(false);
  const [mttModel, setMttModel] = useState<"empirical" | "mechanical">("mechanical");
  const [oceanVisited, setOceanVisited] = useState(false);
  const [cashVisited, setCashVisited] = useState(false);
  const initialStateLoadedRef = useRef(false);
  /** The share link this page opened, and whether the visitor has edited it. */
  const openedLinkRef = useRef<{ hash: string; key: string; edited: boolean } | null>(null);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [shareLinkInvalid, setShareLinkInvalid] = useState(false);
  const [storageNotice, setStorageNotice] = useState<StorageNotice>("ok");
  const [userPresets, setUserPresets] = useLocalStorageState<UserPreset[]>(
    "tvs:user-presets",
    loadUserPresets,
    saveUserPresets,
    [],
  );
  const [mode, setMode] = useLocalStorageState<"mtt" | "cash">(
    "tvs:mode",
    () => {
      try {
        const v = localStorage.getItem("tvs:mode");
        return v === "cash" ? "cash" : "mtt";
      } catch {
        return "mtt";
      }
    },
    (next) => {
      try {
        localStorage.setItem("tvs:mode", next);
      } catch {
        // localStorage full / unavailable — fall through, mode resets next load.
      }
    },
    "mtt",
  );
  const pureBattleRoyaleSchedule = useMemo(
    () => isPureBattleRoyaleSchedule(schedule),
    [schedule],
  );
  const prevPureBattleRoyaleRef = useRef(pureBattleRoyaleSchedule);
  // The ITM target the app replaced on entering pure BR (memory only), so
  // leaving BR can put it back; any other writer of the target forgets it.
  const brItmReplacedRef = useRef<ItmTargetControls | null>(null);
  const activeMode: "mtt" | "cash" = mode;
  if (activeMode === "cash" && !cashVisited) setCashVisited(true);
  const [previewRowId, setPreviewRowId] = useState<string | null>(null);
  const abi = useMemo(() => {
    const totalCount = schedule.reduce((a, r) => a + Math.max(0, r.count), 0);
    if (totalCount <= 0) return 0;
    return schedule.reduce((a, r) => a + Math.max(0, r.count) * (r.buyIn + r.buyIn * r.rake), 0) / totalCount;
  }, [schedule]);

  const {
    status,
    progress,
    stage,
    result,
    resultInput,
    resultSource,
    error,
    elapsedMs,
    run,
    cancel,
    interruptBackground,
    estimateMs,
    availableRuns,
    activeRunIdx,
    activeSeed,
    selectRun,
    backgroundStatus,
    runPdOnly,
    pdStatus,
    pdProgress,
    pdPendingFlags,
  } = useSimulation();
  const resultControls = resultSource?.controls;
  const pendingInterruptRef = useRef<number | null>(null);

  useEffect(() => {
    // Strict Mode repeats mount effects. The URL import is consumed once,
    // so a second read would replace it with the older local autosave.
    if (initialStateLoadedRef.current) return;
    initialStateLoadedRef.current = true;
    if (window.location.hash.startsWith("#c=")) {
      setMode("cash");
    }
    const share = loadFromUrlHash();
    // A link that failed to decode must not sit in the address bar looking like
    // the state on screen and get re-shared. A good one stays until the first
    // edit (see the autosave), so a reload still opens it.
    if (share.kind === "invalid") dropShareHash(window.location.hash);
    const fromUrl = share.kind === "state" ? share.state : null;
    if (fromUrl) {
      openedLinkRef.current = {
        hash: window.location.hash,
        key: openedLinkKey(fromUrl.schedule, { ...initialControls, ...fromUrl.controls }),
        edited: false,
      };
    }
    const fromLocal = fromUrl ?? loadLocal();
    // Fresh random seed on every mount — users shouldn't see a pinned
    // "42" or a stale saved seed in the field. Run keeps this seed so
    // what-if edits are comparable; "new seed" redraws it on demand.
    const freshSeed = drawFreshSeed();
    startTransition(() => {
      // Existing share links describe the mechanical simulator's controls.
      if (fromUrl) setMttModel("mechanical");
      if (share.kind === "invalid") setShareLinkInvalid(true);
      if (fromLocal) {
        setSchedule(fromLocal.schedule);
        setControls({
          ...initialControls,
          ...fromLocal.controls,
          seed: fromUrl?.controls.seed ?? freshSeed,
        });
      } else {
        // No saved state — start from the neutral one-chart app state.
        setControls((c) => ({ ...c, seed: freshSeed }));
      }
      setHydrated(true);
    });
  }, [setMode]);

  useEffect(() => {
    if (!hydrated) return;
    const timeoutId = window.setTimeout(() => {
      // A link that was only looked at must not replace the visitor's own saved
      // schedule. From the first edit on it is theirs: it is saved, and the hash
      // goes, or a reload would bring the link back over the edits. A refused
      // write keeps the hash, the only copy left.
      const link = openedLinkRef.current;
      if (
        link &&
        !link.edited &&
        isOpenedLinkUntouched(link.key, schedule, controls, brItmReplacedRef.current)
      ) {
        return;
      }
      const saved = saveLocal({ v: PERSISTED_STATE_VERSION, schedule, controls });
      if (link && saved) {
        link.edited = true;
        dropShareHash(link.hash);
      }
      setStorageNotice((prev) => nextStorageNotice(prev, saved));
    }, 200);
    return () => window.clearTimeout(timeoutId);
  }, [schedule, controls, hydrated]);

  // Following a page anchor leaves the link one history entry behind. Back to it
  // after an edit must not let a reload reopen the link over the saved edits.
  useEffect(() => {
    const onHashChange = () => {
      const link = openedLinkRef.current;
      if (link?.edited) dropShareHash(link.hash);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    const wasPureBattleRoyale = prevPureBattleRoyaleRef.current;
    prevPureBattleRoyaleRef.current = pureBattleRoyaleSchedule;
    if (pureBattleRoyaleSchedule === wasPureBattleRoyale) return;
    const timeoutId = window.setTimeout(() => {
      if (pureBattleRoyaleSchedule) {
        setControls((prev) => {
          const next = brItmOnEnter(prev, initialControls.itmGlobalPct);
          if (!next) return prev;
          brItmReplacedRef.current = {
            itmGlobalEnabled: prev.itmGlobalEnabled,
            itmGlobalPct: prev.itmGlobalPct,
          };
          return { ...prev, ...next };
        });
        return;
      }
      const before = brItmReplacedRef.current;
      if (!before) return;
      brItmReplacedRef.current = null;
      setControls((prev) => {
        const next = brItmOnLeave(prev, before);
        return next ? { ...prev, ...next } : prev;
      });
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [pureBattleRoyaleSchedule]);

  const clearPendingInterrupt = useCallback(() => {
    if (pendingInterruptRef.current == null) return;
    window.clearTimeout(pendingInterruptRef.current);
    pendingInterruptRef.current = null;
  }, []);

  const queueInterruptBackground = useCallback(() => {
    clearPendingInterrupt();
    pendingInterruptRef.current = window.setTimeout(() => {
      pendingInterruptRef.current = null;
      interruptBackground();
    }, 120);
  }, [clearPendingInterrupt, interruptBackground]);

  useEffect(() => clearPendingInterrupt, [clearPendingInterrupt]);

  const buildInput = useCallback(
    (s: TournamentRow[], c: ControlsState): SimulationInput =>
      buildSimulationInput(s, c, advanced),
    [advanced],
  );

  const itmTargetCfg = useMemo(
    () => ({
      enabled: controls.itmGlobalEnabled,
      pct: controls.itmGlobalPct,
    }),
    [controls.itmGlobalEnabled, controls.itmGlobalPct],
  );
  const itmTargetLocked = isItmTargetActive(itmTargetCfg);
  const deferredControls = useDeferredValue(controls);
  const effectiveResultsControls = useMemo(
    () => (advanced ? controls : sanitizeControlsForBasicMode(controls)),
    [advanced, controls],
  );
  const deferredResultsControls = useDeferredValue(effectiveResultsControls);

  // Validation and previews read the model the run will use. In basic mode that
  // is the sanitized one: a hidden model that only the stored state still
  // carries must not block Run or draw the preview.
  const previewModel = useMemo(
    () => ({
      id: effectiveResultsControls.finishModelId,
      alpha: manualAlphaFor(
        effectiveResultsControls.finishModelId,
        effectiveResultsControls.alphaOverride,
      ),
      empiricalBuckets:
        effectiveResultsControls.finishModelId === "empirical"
          ? effectiveResultsControls.empiricalBuckets
          : undefined,
    }),
    [
      effectiveResultsControls.finishModelId,
      effectiveResultsControls.alphaOverride,
      effectiveResultsControls.empiricalBuckets,
    ],
  );
  const effectiveSchedule = useMemo(
    () => applyItmTarget(schedule, itmTargetCfg, previewModel),
    [schedule, itmTargetCfg, previewModel],
  );
  const resultInputsChanged = useMemo(() => resultInput != null &&
    JSON.stringify({ ...buildInput(effectiveSchedule, controls), seed: 0 }) !==
      JSON.stringify({ ...resultInput, seed: 0 }),
  [buildInput, effectiveSchedule, controls, resultInput]);
  // Heavy downstream widgets (FinishPMFPreview calibrates α via bisection on
  // N places; PayoutStructureCard / ConvergenceChart re-walk the schedule)
  // re-run on every keystroke and on gameType flips that rewrite 4+ row
  // fields at once. Deferring their input lets React keep the inputs /
  // selects responsive — the preview catches up in the background instead
  // of blocking the click.
  const deferredSchedule = useDeferredValue(effectiveSchedule);
  const deferredPreviewModel = useMemo(
    () => ({
      id: deferredResultsControls.finishModelId,
      alpha: manualAlphaFor(
        deferredResultsControls.finishModelId,
        deferredResultsControls.alphaOverride,
      ),
      empiricalBuckets:
        deferredResultsControls.finishModelId === "empirical"
          ? deferredResultsControls.empiricalBuckets
          : undefined,
    }),
    [
      deferredResultsControls.finishModelId,
      deferredResultsControls.alphaOverride,
      deferredResultsControls.empiricalBuckets,
    ],
  );

  // Feasibility memo drives the banner + row highlights + fixAllAuto. Heavy
  // (walks every row + calibrates α on finishBuckets rows), so feed it the
  // deferred schedule — the banner catches up a tick after typing stops.
  // The Run button gate re-validates synchronously against the *current*
  // schedule, so clicking Run during the defer window never launches an
  // invalid job.
  const feasibility = useMemo(
    () => validateSchedule(deferredSchedule, previewModel),
    [deferredSchedule, previewModel],
  );

  const sanityFindings = useMemo(
    () =>
      checkInputSanity(
        {
          tiltFastGain: deferredResultsControls.tiltFastGain,
          tiltFastScale: deferredResultsControls.tiltFastScale,
          tiltSlowGain: deferredResultsControls.tiltSlowGain,
          tiltSlowThreshold: deferredResultsControls.tiltSlowThreshold,
          tiltSlowMinDuration: deferredResultsControls.tiltSlowMinDuration,
          roiShockPerSession: deferredResultsControls.roiShockPerSession,
          roiDriftSigma: deferredResultsControls.roiDriftSigma,
          tournamentsPerSession: deferredResultsControls.tournamentsPerSession,
          scheduleRepeats: deferredResultsControls.scheduleRepeats,
          bankroll: deferredResultsControls.bankroll,
          finishModelId: deferredResultsControls.finishModelId,
          empiricalBuckets: deferredResultsControls.empiricalBuckets,
        },
        deferredSchedule,
      ),
    [
      deferredResultsControls.tiltFastGain,
      deferredResultsControls.tiltFastScale,
      deferredResultsControls.tiltSlowGain,
      deferredResultsControls.tiltSlowThreshold,
      deferredResultsControls.tiltSlowMinDuration,
      deferredResultsControls.roiShockPerSession,
      deferredResultsControls.roiDriftSigma,
      deferredResultsControls.tournamentsPerSession,
      deferredResultsControls.scheduleRepeats,
      deferredResultsControls.bankroll,
      deferredResultsControls.finishModelId,
      deferredResultsControls.empiricalBuckets,
      deferredSchedule,
    ],
  );

  // A run request is state, not a direct call. The click can land while a
  // schedule edit is still in flight: the editor commits blur drafts inside
  // startTransition, and a field that still has focus has not committed at
  // all. Reading the schedule from the click's closure then re-ran the
  // previous schedule under the same seed — an identical result under a
  // results header that already claimed the new distance. Blurring the
  // focused field flushes its draft (and dodges the disabled-fieldset focus
  // drop, which fires no blur event); requesting the run as a transition
  // keeps it behind every earlier commit; the effect builds the input from
  // the state those commits produced.
  const [runRequest, setRunRequest] = useState(0);
  const handledRunRequestRef = useRef(0);
  const fieldBeforeRunRef = useRef<HTMLElement | null>(null);
  const returnFocusToField = useCallback(() => {
    const field = fieldBeforeRunRef.current;
    fieldBeforeRunRef.current = null;
    restoreFocusedField(document, field);
  }, []);
  const onRun = useCallback(() => {
    if (!canStartRun({ activeMode, mttModel, status })) return;
    fieldBeforeRunRef.current = blurFocusedField(document);
    startTransition(() => setRunRequest((n) => n + 1));
  }, [activeMode, mttModel, status]);

  // The editors are disabled while a run goes; focus goes back to the field Run
  // was started from once they are live again.
  useEffect(() => {
    if (status !== "running") returnFocusToField();
  }, [status, returnFocusToField]);

  useEffect(() => {
    if (runRequest === 0 || handledRunRequestRef.current === runRequest) return;
    handledRunRequestRef.current = runRequest;
    if (!canStartRun({ activeMode, mttModel, status })) {
      returnFocusToField();
      return;
    }
    clearPendingInterrupt();
    const liveFeasibility = validateSchedule(effectiveSchedule, previewModel);
    if (!liveFeasibility.ok) {
      returnFocusToField();
      focusRunBlocker(document, runBlockedScrollTarget(liveFeasibility.issues));
      return;
    }
    const input = buildInput(effectiveSchedule, controls);
    run(
      input,
      {
        v: PERSISTED_STATE_VERSION,
        schedule,
        controls: withSupportedAlpha(
          advanced ? controls : sanitizeControlsForBasicMode(controls),
        ),
      },
      { precomputeSiblings: advanced },
    );
  }, [
    runRequest,
    clearPendingInterrupt,
    returnFocusToField,
    effectiveSchedule,
    previewModel,
    controls,
    run,
    buildInput,
    activeMode,
    mttModel,
    status,
    schedule,
    advanced,
  ]);

  const onNewSeed = useCallback(() => {
    setControls((c) => ({ ...c, seed: drawFreshSeed() }));
  }, []);

  const runPdOnlyWithLatestInput = useCallback(
    (
      patch: Partial<
        Pick<
          SimulationInput,
          | "usePrimedopePayouts"
          | "usePrimedopeFinishModel"
          | "usePrimedopeRakeMath"
        >
      >,
    ) => {
      runPdOnly(patch);
    },
    [runPdOnly],
  );

  const onUsePdPayoutsChange = useCallback(
    (v: boolean) => {
      clearPendingInterrupt();
      setControls((c) => ({ ...c, usePrimedopePayouts: v }));
      runPdOnlyWithLatestInput({ usePrimedopePayouts: v });
    },
    [clearPendingInterrupt, runPdOnlyWithLatestInput],
  );
  const onUsePdFinishModelChange = useCallback(
    (v: boolean) => {
      clearPendingInterrupt();
      setControls((c) => ({ ...c, usePrimedopeFinishModel: v }));
      runPdOnlyWithLatestInput({ usePrimedopeFinishModel: v });
    },
    [clearPendingInterrupt, runPdOnlyWithLatestInput],
  );
  const onUsePdRakeMathChange = useCallback(
    (v: boolean) => {
      clearPendingInterrupt();
      setControls((c) => ({ ...c, usePrimedopeRakeMath: v }));
      runPdOnlyWithLatestInput({ usePrimedopeRakeMath: v });
    },
    [clearPendingInterrupt, runPdOnlyWithLatestInput],
  );
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (activeMode === "mtt" && (e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        onRun();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onRun, activeMode]);

  const running = status === "running";

  // Click handlers read the live state through a ref so the scenario menu and
  // the preset cards keep one identity across edits.
  const liveStateRef = useRef({ schedule, controls, activeScenarioId });
  useEffect(() => {
    liveStateRef.current = { schedule, controls, activeScenarioId };
  }, [schedule, controls, activeScenarioId]);
  const confirmReplacingState = useCallback(
    () =>
      !replacingNeedsConfirm(liveStateRef.current, UNTOUCHED_STATES) ||
      window.confirm(t("demo.loadConfirm")),
    [t],
  );

  const loadScenario = useCallback((id: string) => {
    const s = SCENARIOS.find((x) => x.id === id);
    if (!s) return;
    if (!confirmReplacingState()) return;
    queueInterruptBackground();
    setMttModel("mechanical");
    setSchedule(s.schedule);
    brItmReplacedRef.current = null;
    setControls((c) => controlsForLoadedState(initialControls, s.controls, c.seed));
    setActiveScenarioId(id);
  }, [confirmReplacingState, queueInterruptBackground]);

  // Stable callbacks for ScheduleEditor / ControlsPanel / sub-controls. Without
  // these the inline arrow handlers below force a fresh reference on every
  // parent render (a single keystroke, a locale flip, a mouse hover). Memoized
  // children then re-render anyway — memo broken.
  const handleScheduleChange = useCallback(
    (s: SetStateAction<TournamentRow[]>) => {
      queueInterruptBackground();
      setSchedule(s);
      setActiveScenarioId(null);
    },
    [queueInterruptBackground],
  );
  const handleControlsChange = useCallback(
    (c: ControlsState) => {
      queueInterruptBackground();
      if (!holdsBrItmTarget(c)) brItmReplacedRef.current = null;
      setControls(c);
      setActiveScenarioId(null);
    },
    [queueInterruptBackground],
  );
  const handleTournamentTargetChange = useCallback(
    (target: number) => {
      queueInterruptBackground();
      setSchedule((prev) => redistributeScheduleCounts(prev, target));
      setControls((prev) =>
        prev.scheduleRepeats === 1 ? prev : { ...prev, scheduleRepeats: 1 },
      );
      setActiveScenarioId(null);
    },
    [queueInterruptBackground],
  );
  const tournamentsPerSchedule = useMemo(
    () => countScheduleTournaments(schedule),
    [schedule],
  );
  const tournamentsPerSample = useMemo(
    () =>
      tournamentsPerSchedule * Math.max(1, controls.scheduleRepeats),
    [tournamentsPerSchedule, controls.scheduleRepeats],
  );
  const estimatedMs = useMemo(
    () =>
      estimateMs(
        effectiveResultsControls.samples,
        controls.scheduleRepeats,
        deferredSchedule,
        // A compare run dispatches the twin schedule too — same flag the run
        // itself uses (basic mode sanitizes compareEnabled to false).
        effectiveResultsControls.compareEnabled ? 2 : 1,
      ),
    [
      estimateMs,
      effectiveResultsControls.samples,
      controls.scheduleRepeats,
      deferredSchedule,
      effectiveResultsControls.compareEnabled,
    ],
  );
  const buildMemoryHintGb = useMemo(
    () =>
      memoryHintGb(
        projectedBuildBytes({
          samples: effectiveResultsControls.samples,
          tournamentsPerSample,
          rowCount: schedule.length,
          passCount: effectiveResultsControls.compareEnabled ? 2 : 1,
        }),
      ),
    [
      effectiveResultsControls.samples,
      tournamentsPerSample,
      schedule.length,
      effectiveResultsControls.compareEnabled,
    ],
  );
  const scheduleGlobalItmPct = useMemo(
    () => (controls.itmGlobalEnabled ? controls.itmGlobalPct : null),
    [controls.itmGlobalEnabled, controls.itmGlobalPct],
  );
  const hasBattleRoyaleRows = useMemo(
    () => scheduleHasBattleRoyaleRows(effectiveSchedule),
    [effectiveSchedule],
  );
  const brLeaderboardPreview = useMemo(
    () => battleRoyaleLeaderboardPreview(effectiveSchedule, controls.scheduleRepeats),
    [effectiveSchedule, controls.scheduleRepeats],
  );
  const brLeaderboardPromoPerTournament = useMemo(
    () =>
      battleRoyaleLeaderboardPromoPerTournament(
        deferredControls.battleRoyaleLeaderboard,
        deferredSchedule,
      ),
    [deferredControls.battleRoyaleLeaderboard, deferredSchedule],
  );
  const handleScheduleReset = useCallback(() => {
    queueInterruptBackground();
    setSchedule([{ id: crypto.randomUUID(), ...RESET_ROW }]);
    setActiveScenarioId(null);
  }, [queueInterruptBackground]);
  // Demo scenarios are the onboarding path — the fastest way for a new user to
  // see a realistic schedule instead of staring at one placeholder row. Shown
  // to everyone, not just advanced/admin.
  const scheduleToolbarExtras = useMemo(
    () => (
      <ScheduleToolbarExtras
        t={t}
        activeScenarioId={activeScenarioId}
        loadScenario={loadScenario}
        onReset={handleScheduleReset}
        disabled={running}
      />
    ),
    [t, activeScenarioId, loadScenario, handleScheduleReset, running],
  );
  const doneSummary = useMemo(
    () =>
      status === "done" && result
        ? {
            ...doneSummaryProfitStats(result),
            riskOfRuin: result.stats.riskOfRuin,
            bankrollOff: (resultInput?.bankroll ?? 0) <= 0,
            worstDrawdown: result.stats.maxDrawdownP99,
            longestCashlessWorst: result.stats.longestCashlessWorst,
            elapsedMs,
            resultsAnchorId: "results-top",
          }
        : null,
    [status, result, elapsedMs, resultInput],
  );

  const previewRow = useMemo(() => {
    if (!deferredSchedule.length) return undefined;
    const found = previewRowId
      ? deferredSchedule.find((r) => r.id === previewRowId)
      : undefined;
    return found ?? deferredSchedule[0];
  }, [deferredSchedule, previewRowId]);
  const previewSourceRow = useMemo(() => {
    if (!previewRow) return undefined;
    return schedule.find((r) => r.id === previewRow.id);
  }, [previewRow, schedule]);

  const previewRowId_ = previewRow?.id;
  const lockItmStampsRef = useRef(new Map<string, number>());
  const onPreviewRowChange = useCallback(
    (updates: Partial<TournamentRow>) => {
      if (!previewRowId_) return;
      let applied = updates;
      if (previewSourceRow) {
        const decision = reconcileLockItmStamp(
          previewSourceRow,
          updates,
          lockItmStampsRef.current.get(previewRowId_),
        );
        applied = decision.updates;
        if (decision.stamp == null) lockItmStampsRef.current.delete(previewRowId_);
        else lockItmStampsRef.current.set(previewRowId_, decision.stamp);
      }
      queueInterruptBackground();
      setSchedule((prev) =>
        prev.map((r) => (r.id === previewRowId_ ? { ...r, ...applied } : r)),
      );
      setActiveScenarioId(null);
    },
    [previewRowId_, previewSourceRow, queueInterruptBackground],
  );
  // The Fit handlers go to every schedule row; reading the schedule through a
  // ref keeps their identity (and the rows' memo barrier) stable across edits.
  const scheduleRef = useRef(schedule);
  useEffect(() => {
    scheduleRef.current = schedule;
  }, [schedule]);
  // A fit runs on the main thread and can take half a second on a big ranged
  // row, so a click fits each row once: the updater reuses that fit for the
  // same row object and fits again only a row a blur commit has replaced since.
  const fitRowClosest = useCallback(
    (rowId: string) => {
      const row = scheduleRef.current.find((r) => r.id === rowId);
      const fix = row ? closestFixForRow(row, previewModel, itmTargetCfg) : null;
      if (!row || !fix) return;
      if (fix.kind === "none") {
        window.alert(t("shape.fixClosestStuck"));
        return;
      }
      queueInterruptBackground();
      setSchedule((prev) => {
        const next = prev.map((r) =>
          r.id !== rowId
            ? r
            : r === row
              ? fix.row
              : (closestFixForRow(r, previewModel, itmTargetCfg)?.row ?? r),
        );
        return next.some((r, i) => r !== prev[i]) ? next : prev;
      });
      setActiveScenarioId(null);
    },
    [itmTargetCfg, previewModel, queueInterruptBackground, t],
  );

  const fitAllClosest = useCallback(() => {
    const fits = new Map<TournamentRow, FeasibilityFixChoice | null>();
    const fitOf = (r: TournamentRow) => {
      if (!fits.has(r)) fits.set(r, closestFixForRow(r, previewModel, itmTargetCfg));
      return fits.get(r) ?? null;
    };
    const blocked = scheduleRef.current
      .map(fitOf)
      .filter((fix): fix is FeasibilityFixChoice => fix !== null);
    if (blocked.some((fix) => fix.kind === "none")) window.alert(t("shape.fixClosestStuck"));
    if (blocked.every((fix) => fix.kind === "none")) return;
    queueInterruptBackground();
    setSchedule((prev) => {
      const next = prev.map((r) => fitOf(r)?.row ?? r);
      return next.some((r, i) => r !== prev[i]) ? next : prev;
    });
    setActiveScenarioId(null);
  }, [itmTargetCfg, previewModel, queueInterruptBackground, t]);

  // Same lost-update class as Run: the click closure holds the schedule from
  // before an edit still waiting in a blur-commit transition, and the modal
  // prompt keeps React from rendering it. The prompt stays in the click; the
  // snapshot is taken by an effect from the state the request rendered against.
  const [presetSave, setPresetSave] = useState<{ id: number; name: string } | null>(null);
  const handledPresetSaveRef = useRef(0);
  const onSaveUserPreset = () => {
    blurFocusedField(document);
    const name = window.prompt(t("userPreset.promptName"));
    if (name == null) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    startTransition(() =>
      setPresetSave((prev) => ({ id: (prev?.id ?? 0) + 1, name: trimmed })),
    );
  };
  useEffect(() => {
    if (presetSave === null || handledPresetSaveRef.current === presetSave.id) return;
    handledPresetSaveRef.current = presetSave.id;
    const added = addUserPreset(presetSave.name, {
      v: PERSISTED_STATE_VERSION,
      schedule,
      controls,
    });
    const stored = loadUserPresets();
    setUserPresets(stored);
    if (!stored.some((p) => p.id === added.id)) {
      window.alert(t("userPreset.saveFailed"));
    }
  }, [presetSave, schedule, controls, setUserPresets, t]);

  const onLoadUserPreset = (p: UserPreset) => {
    if (!confirmReplacingState()) return;
    queueInterruptBackground();
    setMttModel("mechanical");
    setSchedule(p.state.schedule);
    brItmReplacedRef.current = null;
    setControls((c) => controlsForLoadedState(initialControls, p.state.controls, c.seed));
    setActiveScenarioId(p.id);
  };

  const onDeleteUserPreset = (id: string) => {
    if (!window.confirm(t("userPreset.confirmDelete"))) return;
    removeUserPreset(id);
    setUserPresets(loadUserPresets());
    if (activeScenarioId === id) setActiveScenarioId(null);
  };

  const onExportUserPresets = () => {
    const all = loadUserPresets();
    const payload = { format: "tvs.userPresets", v: 1, presets: all };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const stamp = new Date().toISOString().slice(0, 10);
    a.download = `variance-lab-presets-${stamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const [shareCopiedId, setShareCopiedId] = useState<string | null>(null);
  const onSharePreset = async (p: UserPreset) => {
    const url = buildShareUrl(p.state);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt(t("userPreset.shareFallback"), url);
    }
    setShareCopiedId(p.id);
    window.setTimeout(() => {
      setShareCopiedId((cur) => (cur === p.id ? null : cur));
    }, 1800);
  };

  const onImportUserPresets = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const incoming: UserPreset[] | null =
        parsed && parsed.format === "tvs.userPresets" && Array.isArray(parsed.presets)
          ? (parsed.presets as UserPreset[])
          : null;
      if (!incoming) {
        window.alert(t("presets.importError"));
        return;
      }
      const existing = loadUserPresets();
      const byId = new Map(existing.map((p) => [p.id, p]));
      for (const p of incoming) {
        if (!isValidUserPreset(p)) continue;
        byId.set(p.id, p);
      }
      const merged = Array.from(byId.values());
      const importedCount = incoming.filter(isValidUserPreset).length;
      if (importedCount === 0) {
        window.alert(t("presets.importError"));
        return;
      }
      if (!saveUserPresets(merged)) {
        window.alert(t("presets.importStorageFull"));
        return;
      }
      setUserPresets(loadUserPresets());
      window.alert(
        t("presets.importDone")
          .replace("{n}", String(importedCount))
          .replace("{_preset}", plural(locale, importedCount, WORDS.preset)),
      );
    } catch {
      window.alert(t("presets.importError"));
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-4 px-4 py-3 sm:px-6 sm:py-4 xl:max-w-[1800px] 2xl:max-w-[2200px] 3xl:max-w-[2500px] 4xl:max-w-[2900px] min-[2560px]:!max-w-[3400px]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-[color:var(--color-accent)] focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-[color:var(--c-on-accent)]"
      >
        {t("a11y.skipToContent")}
      </a>
      <header className="flex flex-col gap-3">
        {/* Brand strip */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[color:var(--color-border)] pb-2">
          <div className="flex items-end gap-3">
            {/* Trajectory icon */}
            <svg width="28" height="28" viewBox="0 0 28 28" className="shrink-0 translate-y-[1px]" aria-hidden>
              <polyline points="2,22 7,18 11,20 15,10 19,14 23,4 26,8" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
              <polyline points="2,24 7,22 11,23 15,16 19,19 23,12 26,15" fill="none" stroke="var(--color-fg-dim)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
              <polyline points="2,20 7,14 11,17 15,6 19,10 23,2 26,5" fill="none" stroke="var(--color-accent)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.35" />
            </svg>
            <h1 className="flex flex-col leading-none">
              <div className="flex items-baseline gap-0">
                <span className="text-[22px] font-black tracking-[-0.02em] text-[color:var(--color-fg)] sm:text-[28px]" style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}>
                  Prime
                </span>
                <span className="text-[22px] font-black tracking-[-0.02em] text-[color:var(--color-accent)] sm:text-[28px]" style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}>
                  Dope
                </span>
              </div>
              <span className="text-[11px] font-bold tracking-[0.04em] text-[color:var(--color-fg-muted)] sm:text-[13px]">
                but better
              </span>
            </h1>
            <a
              href="#changelog"
              onClick={() => {
                const el = document.getElementById("changelog");
                if (el instanceof HTMLDetailsElement) el.open = true;
              }}
              className="hidden cursor-pointer rounded-sm border border-[color:var(--color-accent)]/40 px-1.5 py-0.5 font-mono text-[9px] font-bold tabular-nums text-[color:var(--color-accent)]/70 transition-colors hover:border-[color:var(--color-accent)] hover:text-[color:var(--color-accent)] sm:inline"
            >
              {APP_VERSION}
            </a>
          </div>
          <CornerToggles />
        </div>

        {/* User-saved presets — collapsible so they don't push the schedule below the fold */}
        {advanced && activeMode === "mtt" && (
        <details className="group border-t border-[color:var(--color-border)] pt-2">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[color:var(--color-fg-dim)] hover:text-[color:var(--color-accent)]">
              <span className="eyebrow flex items-center gap-2">
                <span className="inline-block transition-transform group-open:rotate-90">▸</span>
                {t("userPreset.label")}
                {userPresets.length > 0 && (
                  <span className="font-mono text-[10px] tabular-nums text-[color:var(--color-fg-dim)]">
                    ({userPresets.length})
                  </span>
                )}
              </span>
            </summary>
            <div className="mt-2 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="eyebrow invisible">{t("userPreset.label")}</span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onExportUserPresets}
                  disabled={userPresets.length === 0}
                  className="border border-[color:var(--color-border)] bg-[color:var(--color-bg-elev)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--color-fg-muted)] transition-colors hover:border-[color:var(--color-accent)] hover:text-[color:var(--color-accent)] disabled:opacity-40"
                >
                  ↓ {t("presets.export")}
                </button>
                <label className="cursor-pointer border border-[color:var(--color-border)] bg-[color:var(--color-bg-elev)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--color-fg-muted)] transition-colors hover:border-[color:var(--color-accent)] hover:text-[color:var(--color-accent)]">
                  ↑ {t("presets.import")}
                  <input
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onImportUserPresets(f);
                      e.target.value = "";
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={onSaveUserPreset}
                  className="border border-[color:var(--color-border)] bg-[color:var(--color-bg-elev)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--color-fg-muted)] transition-colors hover:border-[color:var(--color-accent)] hover:text-[color:var(--color-accent)]"
                >
                  + {t("userPreset.saveCurrent")}
                </button>
              </div>
            </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-3">
                {SCENARIOS.map((s) => {
                  const d = scenarioDerived.get(s.id)!;
                  const active = activeScenarioId === s.id;
                  return (
                    <div
                      key={s.id}
                      className={`group relative flex flex-col items-start gap-2 border px-4 py-3 text-left transition-all ${
                        active
                          ? "border-[color:var(--color-accent)] bg-[color:var(--color-accent)]/5"
                          : "border-[color:var(--color-border)] bg-[color:var(--color-bg-elev)] hover:border-[color:var(--color-accent)]/60 hover:bg-[color:var(--color-bg-elev-2)]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => loadScenario(s.id)}
                        className="flex w-full flex-col items-start gap-2 text-left"
                      >
                        <div className="flex w-full items-center justify-between">
                          <span
                            className={`font-mono text-[10px] uppercase tracking-wider ${
                              active
                                ? "text-[color:var(--color-accent)]"
                                : "text-[color:var(--color-fg-dim)]"
                            }`}
                          >
                            {t("userPreset.builtin")}
                          </span>
                          <span className="font-mono text-[10px] tabular-nums text-[color:var(--color-fg-dim)]">
                            {d.total} × {d.range}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {s.icon && (
                            // eslint-disable-next-line @next/next/no-img-element -- 24px decorative preset icon from user-local scenarios; no LCP impact, no Image config payoff.
                            <img
                              src={s.icon}
                              alt=""
                              className="h-6 w-6 rounded-full object-cover"
                            />
                          )}
                          <span
                            className={`text-[13px] font-semibold leading-tight ${
                              active
                                ? "text-[color:var(--color-accent)]"
                                : "text-[color:var(--color-fg)] group-hover:text-[color:var(--color-accent)]"
                            }`}
                          >
                            {t(s.labelKey)}
                          </span>
                        </div>
                      </button>
                    </div>
                  );
                })}
                {userPresets.map((p) => {
                  const { total, range } = presetCardSummary(
                    p.state.schedule,
                    p.state.controls.scheduleRepeats ?? initialControls.scheduleRepeats,
                  );
                  const active = activeScenarioId === p.id;
                  return (
                    <div
                      key={p.id}
                      className={`group relative flex min-w-0 flex-col items-start gap-2 border px-4 py-3 text-left transition-all ${
                        active
                          ? "border-[color:var(--color-accent)] bg-[color:var(--color-accent)]/5"
                          : "border-[color:var(--color-border)] bg-[color:var(--color-bg-elev)] hover:border-[color:var(--color-accent)]/60 hover:bg-[color:var(--color-bg-elev-2)]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onLoadUserPreset(p)}
                        className="flex w-full min-w-0 flex-col items-start gap-2 text-left"
                      >
                        <div className="flex w-full items-center justify-between">
                          <span
                            className={`font-mono text-[10px] uppercase tracking-wider ${
                              active
                                ? "text-[color:var(--color-accent)]"
                                : "text-[color:var(--color-fg-dim)]"
                            }`}
                          >
                            {t("userPreset.mine")}
                          </span>
                          <span className="font-mono text-[10px] tabular-nums text-[color:var(--color-fg-dim)]">
                            {total} × {range}
                          </span>
                        </div>
                        <div
                          className={`w-full min-w-0 text-[13px] font-semibold leading-tight [overflow-wrap:anywhere] [@media(hover:none)]:pr-9 ${
                            active
                              ? "text-[color:var(--color-accent)]"
                              : "text-[color:var(--color-fg)] group-hover:text-[color:var(--color-accent)]"
                          }`}
                        >
                          {p.name}
                        </div>
                      </button>
                      <div className="absolute right-1.5 top-1.5 flex items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:bottom-1.5 [@media(hover:none)]:top-auto [@media(hover:none)]:opacity-100">
                        <button
                          type="button"
                          onClick={() => onSharePreset(p)}
                          aria-label={t("userPreset.share")}
                          title={
                            shareCopiedId === p.id
                              ? t("userPreset.shareCopied")
                              : t("userPreset.share")
                          }
                          className="flex h-5 w-5 items-center justify-center text-[11px] text-[color:var(--color-fg-dim)] transition-colors hover:text-[color:var(--color-accent)]"
                        >
                          {shareCopiedId === p.id ? "✓" : "↗"}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteUserPreset(p.id)}
                          aria-label={t("userPreset.delete")}
                          className="flex h-5 w-5 items-center justify-center text-[color:var(--color-fg-dim)] transition-colors hover:text-[color:var(--color-accent)]"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </details>
        )}
      </header>

      <main id="main" tabIndex={-1} className="flex flex-col gap-4 outline-none">
      {shareLinkInvalid && (
        <PageNotice
          message={t("notice.shareLinkInvalid")}
          dismissLabel={t("notice.dismiss")}
          onDismiss={() => setShareLinkInvalid(false)}
        />
      )}
      {storageNotice === "failed" && (
        <PageNotice
          message={t("notice.storageFailed")}
          dismissLabel={t("notice.dismiss")}
          onDismiss={() => setStorageNotice("dismissed")}
        />
      )}

      <div
        role="tablist"
        aria-label={t("mode.tab.label")}
        className="flex gap-1 border-b border-[color:var(--color-border)] pb-0"
      >
        {(["mtt", "cash"] as const).map((m) => {
          const active = activeMode === m;
          return (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMode(m)}
              className={`border-b-2 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors ${
                active
                  ? "border-[color:var(--color-accent)] text-[color:var(--color-accent)]"
                  : "border-transparent text-[color:var(--color-fg-dim)] hover:text-[color:var(--color-fg)]"
              }`}
            >
              {t(m === "mtt" ? "mode.tab.mtt" : "mode.tab.cash")}
            </button>
          );
        })}
      </div>

      {cashVisited && (
        <div hidden={activeMode !== "cash"}>
          <CashApp active={activeMode === "cash"} />
        </div>
      )}

        <section hidden={activeMode !== "mtt"} className="space-y-6" aria-label={t("empirical.modelChoice")}>
          <div className="grid min-w-0 grid-cols-2 gap-2" role="group" aria-label={t("empirical.modelChoice")}>
            {(["mechanical", "empirical"] as const).map((model) => (
              <button
                key={model}
                type="button"
                aria-pressed={mttModel === model}
                aria-labelledby={`mtt-${model}-title`}
                disabled={!hydrated || status === "running" || pdStatus === "running"}
                onClick={() => {
                  if (model === "empirical") {
                    interruptBackground();
                    setOceanVisited(true);
                  }
                  setMttModel(model);
                }}
                className={`min-h-14 min-w-0 rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 ${mttModel === model ? "border-accent bg-accent/10 text-accent" : "border-border bg-bg-elev text-fg hover:border-border-strong hover:bg-bg-elev-2"}`}
              >
                <span id={`mtt-${model}-title`} className="block text-sm font-semibold sm:text-base">
                  {t(model === "empirical" ? "empirical.primary" : "empirical.mechanical")}
                </span>
              </button>
            ))}
          </div>
          {(oceanVisited || mttModel === "empirical") && (
            <div hidden={mttModel !== "empirical"}>
              <OceanComparisonTab locale={locale} active={activeMode === "mtt" && mttModel === "empirical"} />
            </div>
          )}
        </section>

      {activeMode === "mtt" && mttModel === "mechanical" && (
      <>
      {/* Schedule infeasibility — sticky-top banner only when MULTIPLE rows
          are broken (single-row issues live inline inside the row card; see
          ScheduleRow). The condensed banner names each cause once with the
          count and offers a one-click bulk fix; the row banners carry the
          gap and the field size of each broken row. */}
      {feasibility.issues.length > 1 && (
        <div
          id="feasibility-banner"
          className="sticky top-2 z-30 flex flex-wrap items-center gap-3 rounded-xl border-2 border-rose-500/70 bg-gradient-to-br from-[color:var(--c-bad-panel-bg)]/85 to-[color:var(--c-bad-panel-bg-2)]/70 px-4 py-3 shadow-[0_8px_24px_-6px_rgba(244,63,94,0.4)] backdrop-blur"
          role="alert"
          aria-live="assertive"
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-500/30 text-base font-bold text-[color:var(--c-bad-panel-fg-2)]">
            !
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-display text-sm font-bold uppercase tracking-wider text-[color:var(--c-bad-panel-fg)]">
              {t("shape.blockedTitle").replace("{n}", String(feasibility.issues.length))}
            </div>
            <div className="text-[12px] leading-snug text-[color:var(--c-bad-panel-fg-2)]/85">
              {blockedCauseKeys(feasibility.issues).map((key) => t(key)).join(" · ")}
            </div>
          </div>
          <button
            type="button"
            onClick={fitAllClosest}
            className="rounded-md border border-rose-300/70 bg-rose-500/30 px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[color:var(--c-bad-panel-fg)] transition-colors hover:border-rose-200 hover:bg-rose-500/45"
          >
            {t("shape.fixAllClosest")}
          </button>
        </div>
      )}

      <section className="flex min-w-0 flex-col gap-3">
        <div className="grid min-w-0 grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(380px,520px)]">
          <div className="flex min-w-0 flex-col gap-3">
            <CompactPanelHeader
              number="01"
              title={t("section.schedule.title")}
              accent="var(--color-spade)"
              mark="♠"
            />
            <ScheduleEditor
              schedule={schedule}
              onChange={handleScheduleChange}
              disabled={running}
              globalItmPct={scheduleGlobalItmPct}
              finishModel={previewModel}
              globalRakebackPct={controls.rakebackPct}
              toolbarExtras={scheduleToolbarExtras}
              feasibilityIssues={feasibility.issues}
              onFixRowClosest={fitRowClosest}
            />
            {hasBattleRoyaleRows && (
              <BattleRoyaleLeaderboardControl
                value={controls}
                onChange={handleControlsChange}
                disabled={running}
                advanced={advanced}
                previewTournaments={brLeaderboardPreview.tournaments}
                previewBuyIn={brLeaderboardPreview.netBuyIn}
                previewTicketCost={brLeaderboardPreview.ticketCost}
              />
            )}

            <CompactPanelHeader
              number="02"
              title={t("section.controls.title")}
              accent="var(--color-diamond)"
              mark="♦"
            />
            <ControlsPanel
              value={controls}
              onChange={handleControlsChange}
              onTournamentTargetChange={handleTournamentTargetChange}
              onRun={onRun}
              onNewSeed={onNewSeed}
              onCancel={cancel}
              globalControls={
                <>
                  <GlobalItmControl
                    value={controls}
                    onChange={handleControlsChange}
                    disabled={running}
                  />
                  <GlobalRakebackControl
                    value={controls}
                    onChange={handleControlsChange}
                    disabled={running}
                    showBattleRoyalePreset={hasBattleRoyaleRows}
                  />
                  <BankrollControl
                    value={controls}
                    onChange={handleControlsChange}
                    disabled={running}
                    abi={abi}
                  />
                </>
              }
              running={running}
              progress={progress}
              stage={stage}
              estimatedMs={estimatedMs}
              memoryHintGb={buildMemoryHintGb}
              tournamentsPerSchedule={tournamentsPerSchedule}
              tournamentsPerSample={tournamentsPerSample}
              activeSeed={activeSeed}
              doneSummary={doneSummary}
              runBlockedReason={
                feasibility.ok
                  ? null
                  : t("shape.blockedTitle").replace("{n}", String(feasibility.issues.length))
              }
              runBlockedScrollTarget={
                feasibility.ok ? null : runBlockedScrollTarget(feasibility.issues)
              }
            />

            <PayoutStructureCard
              schedule={deferredSchedule}
              primeDopePreset={effectiveResultsControls.modelPresetId === "primedope"}
            />
          </div>

          <aside className="flex min-w-0 flex-col gap-3 xl:sticky xl:top-3 xl:self-start">
            {hydrated && sanityFindings.some(finding => finding.id !== "zero-bankroll") && (
              <Card className="border-amber-400/40 bg-amber-400/5 p-3">
                <div className="mb-2 flex items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-400/30 text-[11px] font-bold text-[color:var(--c-warn-fg-strong)]">
                    !
                  </span>
                  <span className="text-sm font-semibold text-fg">
                    {t("sanity.title")}
                  </span>
                </div>
                <ul className="flex flex-col gap-1.5 text-xs leading-relaxed text-fg-muted">
                  {sanityFindings.filter(finding => finding.id !== "zero-bankroll").map((f, i) => {
                    const msg = sanityMessage(t(`sanity.${f.id}`), f.rowLabel);
                    return (
                      <li
                        key={`${f.id}-${f.rowIdx ?? "g"}-${i}`}
                        className="flex gap-2"
                      >
                        <span className="mt-[3px] inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                        <span>{msg}</span>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            )}

            {previewRow && (
              <Card className="data-surface-card p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="text-sm font-bold uppercase tracking-wide text-[color:var(--color-fg)]">
                    <span className="mr-2 text-xs" style={{ color: "var(--color-diamond)" }}>🔬</span>
                    {t("preview.title")}
                  </h3>
                  {schedule.length > 1 && (
                    <select
                      value={previewRow.id}
                      onChange={(e) => setPreviewRowId(e.target.value)}
                      className="max-w-[180px] border border-[color:var(--color-border)] bg-[color:var(--color-bg-elev)] px-2 py-1 text-[11px] text-[color:var(--color-fg)] focus:border-[color:var(--color-accent)] focus:outline-none"
                      title={t("preview.rowPicker")}
                    >
                      {schedule.map((r) => (
                        <option key={r.id} value={r.id}>
                          {getTournamentRowDisplayLabel(r, t)}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <FinishPMFPreview
                  key={previewRow.id}
                  row={previewRow}
                  model={previewModel}
                  rakebackPct={deferredControls.rakebackPct}
                  leaderboardPromoPerEntry={
                    isBattleRoyaleRow(previewRow) ? brLeaderboardPromoPerTournament : 0
                  }
                  itmLocked={itmTargetLocked && previewSourceRow?.itmRate == null}
                  onRowChange={onPreviewRowChange}
                  primeDopePreset={effectiveResultsControls.modelPresetId === "primedope"}
                />
              </Card>
            )}
          </aside>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-[color:var(--c-err-fg)]">
          {error}
        </div>
      )}

      {!result && (
        <VolumePlanningPanel
          schedule={deferredSchedule}
          finishModel={deferredPreviewModel}
          noiseActive={noiseChannelsActive(deferredResultsControls)}
          itmTarget={itmTargetCfg}
        />
      )}

      {result && resultInput && resultControls && (
        <>
          <Section
            number="03"
            suit="club"
            title={t("section.results.title")}
            subtitle={t("section.results.subtitle")
              .replace("{samples}", result.samples.toLocaleString(locale === "ru" ? "ru-RU" : "en-US"))
              .replace("{tourneys}", result.tournamentsPerSample.toLocaleString(locale === "ru" ? "ru-RU" : "en-US"))}
            anchorId="results-top"
          >
            {resultInputsChanged && (
              <p role="status" className="mb-3 text-sm text-[color:var(--color-fg-muted)]">
                {t("results.inputsChanged")}
              </p>
            )}
            <ResultsView
              result={result}
              bankroll={resultInput.bankroll}
              schedule={resultInput.schedule}
              scheduleRepeats={resultInput.scheduleRepeats}
              compareMode={resultInput.compareMode}
              modelPresetId={resultInput.modelPresetId}
              finishModelId={resultInput.finishModel.id}
              finishModel={resultInput.finishModel}
              settings={resultControls}
              shareState={resultSource}
              elapsedMs={elapsedMs}
              availableRuns={availableRuns}
              activeRunIdx={activeRunIdx}
              activeSeed={activeSeed}
              onSelectRun={selectRun}
              backgroundStatus={backgroundStatus}
              onUsePdPayoutsChange={onUsePdPayoutsChange}
              onUsePdFinishModelChange={onUsePdFinishModelChange}
              onUsePdRakeMathChange={onUsePdRakeMathChange}
              pdOverrideStatus={pdStatus}
              pdOverrideProgress={pdProgress}
              pdPendingFlags={pdPendingFlags}
            />
          </Section>
        </>
      )}
      </>
      )}
      </main>

      <footer className="mt-4 flex flex-col gap-3 border-t border-[color:var(--color-border)] pt-6 text-xs text-[color:var(--color-fg-dim)]">
        <div>
          {activeMode === "cash" ? t("footer.line.cash") : t("footer.line")}{" "}
          <span className="text-[color:var(--color-fg-muted)]">
            {t("footer.state")}
          </span>
        </div>
        <details id="changelog" className="group scroll-mt-4">
          <summary className="cursor-pointer select-none text-[color:var(--color-fg-muted)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[color:var(--color-fg)]">
            {t("changelog.title")}
          </summary>
          <div className="mt-3 space-y-3 pl-2">
            <div className="text-[color:var(--color-fg-muted)]">v0.7.8</div>
            <ul className="list-disc space-y-1 pl-5">
              <li>{t("changelog.v078.summary")}</li>
            </ul>
            <div className="text-[color:var(--color-fg-muted)]">v0.7.7</div>
            <ul className="list-disc space-y-1 pl-5">
              <li>{t("changelog.v077.summary")}</li>
            </ul>
            <div className="text-[color:var(--color-fg-muted)]">{t("changelog.v076.title")}</div>
            <ul className="list-disc space-y-1 pl-5">
              <li>{t("changelog.v076.summary")}</li>
              <li>{t("changelog.v076.pdWeakness")}</li>
            </ul>
            <div className="text-[color:var(--color-fg-muted)]">{t("changelog.v075.title")}</div>
            <ul className="list-disc space-y-1 pl-5">
              <li>{t("changelog.v075.summary")}</li>
              <li>{t("changelog.v075.inputs")}</li>
            </ul>
            <div className="text-[color:var(--color-fg-muted)]">{t("changelog.v074v073.title")}</div>
            <ul className="list-disc space-y-1 pl-5">
              <li>{t("changelog.v074v073.summary")}</li>
            </ul>
            <div className="text-[color:var(--color-fg-muted)]">{t("changelog.v07x.title")}</div>
            <ul className="list-disc space-y-1 pl-5">
              <li>{t("changelog.v07x.summary")}</li>
            </ul>
            <div className="text-[color:var(--color-fg-muted)]">{t("changelog.early.title")}</div>
            <ul className="list-disc space-y-1 pl-5">
              <li>{t("changelog.early.summary")}</li>
            </ul>
          </div>
        </details>
      </footer>
    </div>
  );
}

function PageNotice({
  message,
  dismissLabel,
  onDismiss,
}: {
  message: string;
  dismissLabel: string;
  onDismiss: () => void;
}) {
  return (
    <div
      role="status"
      className="flex items-start justify-between gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs leading-snug text-[color:var(--c-warn-fg)]"
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label={dismissLabel}
        title={dismissLabel}
        className="shrink-0 px-1 text-sm leading-none text-[color:var(--c-warn-fg)] hover:opacity-70"
      >
        ×
      </button>
    </div>
  );
}

function CompactPanelHeader({
  number,
  title,
  accent,
  mark,
  actions,
}: {
  number: string;
  title: string;
  accent: string;
  mark?: string;
  actions?: React.ReactNode;
}) {
  const headerStyle = {
    "--section-accent": accent,
    background:
      "linear-gradient(135deg, color-mix(in oklab, var(--c-bg-elev-2) 86%, transparent), color-mix(in oklab, var(--c-bg) 72%, transparent))",
  } as CSSProperties;

  return (
    <div
      className="relative isolate flex min-w-0 flex-wrap items-stretch justify-between overflow-hidden rounded-xl border border-[color:var(--color-border)] shadow-[inset_0_1px_0_rgba(255,255,255,0.055),0_12px_34px_rgba(0,0,0,0.16)]"
      style={headerStyle}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--section-accent),color-mix(in_srgb,var(--section-accent)_18%,transparent),transparent)] opacity-80"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-3 left-0 w-[3px] rounded-r-full bg-[color:var(--section-accent)] opacity-90"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -left-16 -top-16 h-40 w-40 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--section-accent)_16%,transparent)_0%,transparent_68%)]"
      />

      <div className="flex min-w-0 flex-1 items-stretch">
        <div className="relative flex w-[6.5rem] shrink-0 items-center justify-center pl-3 pr-4 sm:w-[8rem] sm:pl-4 sm:pr-5">
          <span className="section-num text-[48px] tabular-nums sm:text-[58px]">
            {number}
          </span>
          <span
            aria-hidden
            className="absolute right-0 top-1/2 h-14 w-px -translate-y-1/2 bg-[linear-gradient(180deg,transparent,color-mix(in_srgb,var(--section-accent)_54%,var(--color-border-strong)),transparent)]"
          />
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-3 px-4 py-4 sm:gap-4 sm:px-5">
          <div className="relative hidden h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[color:var(--color-border-strong)]/80 bg-[color:var(--color-bg)]/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_0_0_1px_color-mix(in_srgb,var(--section-accent)_9%,transparent)] sm:flex">
            {mark && (
              <span
                aria-hidden
                className="text-[23px] font-black leading-none text-[color:var(--section-accent)] drop-shadow-[0_0_14px_color-mix(in_srgb,var(--section-accent)_28%,transparent)]"
              >
                {mark}
              </span>
            )}
            <span
              aria-hidden
              className="absolute -bottom-1 left-1/2 h-[3px] w-7 -translate-x-1/2 rounded-full bg-[color:var(--section-accent)]"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2.5">
              {mark && (
                <span
                  aria-hidden
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[color:var(--color-border-strong)]/75 bg-[color:var(--color-bg)]/55 text-[15px] font-black leading-none text-[color:var(--section-accent)] sm:hidden"
                >
                  {mark}
                </span>
              )}
              <h2 className="min-w-0 bg-transparent text-[21px] font-black uppercase leading-none tracking-[0.105em] text-[color:var(--color-fg)] [background:none] [box-shadow:none] sm:text-[28px]">
                {title}
              </h2>
            </div>
            <div className="mt-3 flex max-w-[24rem] items-center gap-3">
              <span className="h-[4px] w-[min(10rem,42%)] shrink-0 rounded-full bg-[color:var(--section-accent)] shadow-[0_0_22px_color-mix(in_srgb,var(--section-accent)_30%,transparent)]" />
              <span className="h-[2px] min-w-12 flex-1 rounded-full bg-[color:var(--section-accent)] opacity-30" />
            </div>
          </div>
        </div>
      </div>
      {actions && (
        <div className="flex min-w-0 items-center px-4 py-3">{actions}</div>
      )}
    </div>
  );
}

const GlobalItmControl = memo(function GlobalItmControl({
  value,
  onChange,
  disabled,
}: {
  value: ControlsState;
  onChange: (next: ControlsState) => void;
  disabled?: boolean;
}) {
  const t = useT();
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-bg-elev)] p-2.5">
      <label className="flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[color:var(--color-accent)]/90">
        <input
          type="checkbox"
          checked={value.itmGlobalEnabled}
          disabled={disabled}
          onChange={(e) =>
            onChange({ ...value, itmGlobalEnabled: e.target.checked })
          }
          className="h-3.5 w-3.5 cursor-pointer accent-[color:var(--color-accent)]"
        />
        {t("controls.itmTarget.label")}
        <InfoTooltip content={t("controls.itmTarget.hint")} />
      </label>
      <div className="flex items-center gap-1">
        <input
          type="number"
          min={0.5}
          max={99}
          step={0.5}
          value={value.itmGlobalPct}
          aria-label={t("controls.itmTarget.label")}
          disabled={disabled || !value.itmGlobalEnabled}
          onChange={(e) => {
            const raw = normalizeNumericDraft(e.target.value);
            if (raw !== e.target.value) e.target.value = raw;
            const v = Number(raw);
            if (!Number.isFinite(v)) return;
            onChange({ ...value, itmGlobalPct: v });
          }}
          className="number-control w-full rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-bg)] px-2 py-1 text-center text-[12px] tabular-nums text-[color:var(--color-fg)] outline-none focus:border-[color:var(--color-accent)] disabled:opacity-40"
        />
        <span className="text-[11px] text-[color:var(--color-fg-dim)]">%</span>
      </div>
    </div>
  );
});

const GlobalRakebackControl = memo(function GlobalRakebackControl({
  value,
  onChange,
  disabled,
  showBattleRoyalePreset,
}: {
  value: ControlsState;
  onChange: (next: ControlsState) => void;
  disabled?: boolean;
  showBattleRoyalePreset: boolean;
}) {
  const t = useT();
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-bg-elev)] p-2.5">
      <span
        className="text-center text-[10px] font-bold uppercase tracking-[0.16em] text-[color:var(--color-accent)]/90"
        title={t("controls.rakeback.title")}
      >
        {t("controls.rakeback.label")}
      </span>
      <div className="flex items-center gap-1">
        <input
          type="number"
          min={0}
          max={100}
          step={1}
          value={value.rakebackPct}
          aria-label={t("controls.rakeback.label")}
          disabled={disabled}
          onChange={(e) => {
            const raw = normalizeNumericDraft(e.target.value);
            if (raw !== e.target.value) e.target.value = raw;
            const v = Number(raw);
            if (!Number.isFinite(v)) return;
            onChange({
              ...value,
              rakebackPct: Math.max(0, Math.min(100, v)),
            });
          }}
          className="number-control w-full rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-bg)] px-2 py-1 text-center text-[12px] tabular-nums text-[color:var(--color-fg)] outline-none focus:border-[color:var(--color-accent)] disabled:opacity-40"
        />
        <span className="text-[11px] text-[color:var(--color-fg-dim)]">%</span>
      </div>
      {showBattleRoyalePreset && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange({ ...value, rakebackPct: 40 })}
          title={t("controls.rakeback.avgBrTitle")}
          aria-pressed={value.rakebackPct === 40}
          className={
            "inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors disabled:opacity-40 " +
            (value.rakebackPct === 40
              ? "bg-[color:var(--color-accent)]/18 text-[color:var(--color-accent)] ring-1 ring-inset ring-[color:var(--color-accent)]/70"
              : "border border-dashed border-[color:var(--color-accent)]/55 text-[color:var(--color-accent)]/80 hover:border-solid hover:border-[color:var(--color-accent)] hover:bg-[color:var(--color-accent)]/10 hover:text-[color:var(--color-accent)]")
          }
        >
          {value.rakebackPct === 40 ? (
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M5 12l5 5L20 7"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M12 19V5M6 11l6-6 6 6"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
          {t("controls.rakeback.avgBr")}
        </button>
      )}
    </div>
  );
});

const BankrollControl = memo(function BankrollControl({
  value,
  onChange,
  disabled,
  abi,
}: {
  value: ControlsState;
  onChange: (next: ControlsState) => void;
  disabled?: boolean;
  abi: number;
}) {
  const t = useT();
  const [brMode, setBrMode] = useState<"$" | "abi">("$");
  const box = useBankrollDraft(value.bankroll, brMode, abi, (bankroll) =>
    onChange({ ...value, bankroll }),
  );
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-bg-elev)] p-2.5">
      <span className="text-center text-[10px] font-bold uppercase tracking-[0.16em] text-[color:var(--color-accent)]/90">
        {t("controls.bankroll")}
      </span>
      <div className="flex items-center gap-1">
        <input
          type="number"
          min={0}
          max={box.max}
          aria-label={t("controls.bankroll")}
          step={brMode === "$" ? 100 : 10}
          value={box.text}
          disabled={disabled}
          inputMode="decimal"
          onChange={(e) => box.change(e.target.value)}
          onBlur={box.commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") box.commit();
            else if (e.key === "Escape") box.cancel();
          }}
          className="number-control w-full rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-bg)] px-2 py-1 text-center text-[12px] font-semibold tabular-nums text-[color:var(--color-fg)] outline-none focus:border-[color:var(--color-accent)] disabled:opacity-40"
        />
        <button
          type="button"
          onClick={() => {
            box.discard();
            setBrMode((m) => (m === "$" ? "abi" : "$"));
          }}
          disabled={disabled}
          className="shrink-0 rounded border border-[color:var(--color-border)] bg-[color:var(--color-bg)] px-1.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[color:var(--color-fg-muted)] transition-colors hover:border-[color:var(--color-accent)] hover:text-[color:var(--color-accent)] disabled:opacity-40"
          title={
            brMode === "$"
              ? t("controls.bankroll.toAbi")
              : t("controls.bankroll.toUsd")
          }
        >
          {brMode === "$" ? "$" : "ABI"}
        </button>
      </div>
    </div>
  );
});
