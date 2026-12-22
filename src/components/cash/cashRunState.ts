import type { DictKey } from "@/lib/i18n/dict";
import { fmt } from "@/lib/results/formatters";
import { computeNextRate, type RateUpdateOutcome } from "@/lib/ui/rateUpdate";

/** `detail` is null for a failure the browser reported without any message (a worker that never loaded). */
export interface CashRunError {
  detail: string | null;
}

export interface CashRunState {
  running: boolean;
  progress: number;
  error: CashRunError | null;
}

export type CashRunAction =
  | { type: "start" }
  | { type: "progress"; value: number }
  | { type: "done" }
  | { type: "fail"; detail: string | null }
  | { type: "cancel" };

export const IDLE_CASH_RUN: CashRunState = {
  running: false,
  progress: 0,
  error: null,
};

export function cashRunReducer(
  state: CashRunState,
  action: CashRunAction,
): CashRunState {
  switch (action.type) {
    case "start":
      return { running: true, progress: 0, error: null };
    case "progress":
      return { ...state, progress: action.value };
    case "done":
      return { running: false, progress: 1, error: null };
    case "fail":
      return { ...state, running: false, error: { detail: action.detail } };
    case "cancel":
      return IDLE_CASH_RUN;
  }
}

export function cashRunErrorText(
  error: CashRunError,
  t: (key: DictKey) => string,
): string {
  return fmt(t("cash.error.run"), {
    detail: error.detail ?? t("cash.error.workerStart"),
  });
}

export function workerFailureDetail(e: { message?: unknown }): string | null {
  return typeof e.message === "string" && e.message.trim() ? e.message : null;
}

// A default cash run takes a few hundred ms, so the MTT floor would never teach.
const MIN_RATE_RUN_MS = 40;
// Under this many simulated hands the time is worker start-up, not hands.
const MIN_RATE_HANDS = 20_000_000;

/** What a finished run teaches the ETA cache, in ms per simulated hand. */
export function learnCashRate(run: {
  elapsedMs: number;
  totalHands: number;
  prevRate: number | null;
  pendingHigh: number | null;
}): RateUpdateOutcome {
  if (run.totalHands < MIN_RATE_HANDS) {
    return { nextRate: null, reason: "too-short" };
  }
  return computeNextRate({
    elapsedMs: run.elapsedMs,
    work: run.totalHands,
    prevRate: run.prevRate,
    pendingHigh: run.pendingHigh,
    minObservationMs: MIN_RATE_RUN_MS,
  });
}
