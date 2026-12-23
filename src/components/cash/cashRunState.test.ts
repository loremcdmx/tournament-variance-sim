import { describe, expect, it } from "vitest";
import { DICT, type DictKey, type Locale } from "@/lib/i18n/dict";
import { simulateCash } from "@/lib/sim/cashEngine";
import { DEFAULT_CASH_INPUT } from "@/lib/sim/cashInput";
import {
  IDLE_CASH_RUN,
  cashRunErrorText,
  cashRunReducer,
  learnCashRate,
  rakebackRerunBase,
  workerFailureDetail,
  type CashRunState,
} from "./cashRunState";

const failed: CashRunState = {
  running: false,
  progress: 0.4,
  error: { detail: "boom" },
};
const dictT = (locale: Locale) => (key: DictKey) => DICT[key][locale];

describe("cash run banner lifecycle", () => {
  it("clears the previous failure the moment a new run starts", () => {
    const next = cashRunReducer(failed, { type: "start" });
    expect(next).toEqual({ running: true, progress: 0, error: null });
  });

  it("clears the failure when the user cancels the next run", () => {
    const running = cashRunReducer(failed, { type: "start" });
    const failedAgain = cashRunReducer(running, { type: "fail", detail: "x" });
    expect(failedAgain.error).not.toBeNull();
    const retried = cashRunReducer(failedAgain, { type: "start" });
    expect(cashRunReducer(retried, { type: "cancel" })).toEqual(IDLE_CASH_RUN);
  });

  it("keeps a failure on screen after the worker dies, with the run stopped", () => {
    const running = cashRunReducer(IDLE_CASH_RUN, { type: "start" });
    const next = cashRunReducer(
      cashRunReducer(running, { type: "progress", value: 0.5 }),
      { type: "fail", detail: "boom" },
    );
    expect(next).toEqual({ running: false, progress: 0.5, error: { detail: "boom" } });
  });

  it("finishes with full progress and no error", () => {
    expect(cashRunReducer(failed, { type: "done" })).toEqual({
      running: false,
      progress: 1,
      error: null,
    });
  });
});

describe("cash run error text", () => {
  it("is built at render time, so it follows a language switch", () => {
    const error = { detail: "boom" };
    expect(cashRunErrorText(error, dictT("en"))).toContain("Cash simulation failed: boom.");
    expect(cashRunErrorText(error, dictT("ru"))).toContain("Симуляция кэша не удалась: boom.");
  });

  it("prints a worker message that contains replacement patterns as typed", () => {
    for (const detail of ["cost $& more", "a $$ b", "x $' y", "p $` q", "$1 $<n>"]) {
      expect(cashRunErrorText({ detail }, dictT("en"))).toBe(
        `Cash simulation failed: ${detail}. Fix the inputs or run again — the worker pool has been reset.`,
      );
    }
  });

  it("says what happened to a worker that never started instead of printing 'error'", () => {
    const en = cashRunErrorText({ detail: null }, dictT("en"));
    expect(en).toContain(DICT["cash.error.workerStart"].en);
    expect(en).not.toMatch(/failed: error\./);
    expect(cashRunErrorText({ detail: null }, dictT("ru"))).toContain(
      DICT["cash.error.workerStart"].ru,
    );
  });
});

describe("worker failure detail", () => {
  it("keeps a real message and drops an empty one", () => {
    expect(workerFailureDetail({ message: "Unexpected token" })).toBe("Unexpected token");
    expect(workerFailureDetail({ message: "" })).toBeNull();
    expect(workerFailureDetail({ message: "  " })).toBeNull();
    expect(workerFailureDetail({})).toBeNull();
    expect(workerFailureDetail({ message: 5 })).toBeNull();
  });
});

describe("cash run-time estimate", () => {
  const DEFAULT_RUN = 100_000 * 2_000;

  it("ignores a tiny run, whose time is worker start-up", () => {
    const tiny = learnCashRate({ elapsedMs: 80, totalHands: 1_000 * 100, prevRate: null, pendingHigh: null });
    expect(tiny.nextRate).toBeNull();
    expect(tiny.pendingHigh).toBeUndefined();
  });

  it("drops a rate stuck far too high after one normal run", () => {
    // 0.000794 ms per hand forecasts 2 min 39 s for a run that takes 300 ms.
    const run = learnCashRate({ elapsedMs: 300, totalHands: DEFAULT_RUN, prevRate: 0.000794, pendingHigh: null });
    expect(run.nextRate! * DEFAULT_RUN).toBeCloseTo(300, 6);
  });

  it("learns from a default run even though it is over in 100 ms", () => {
    const run = learnCashRate({ elapsedMs: 100, totalHands: DEFAULT_RUN, prevRate: null, pendingHigh: null });
    expect(run.nextRate! * DEFAULT_RUN).toBeCloseTo(100, 6);
  });

  it("takes a slowdown only when a second run confirms it", () => {
    const prevRate = 300 / DEFAULT_RUN;
    const first = learnCashRate({ elapsedMs: 3_000, totalHands: DEFAULT_RUN, prevRate, pendingHigh: null });
    expect(first.nextRate).toBeNull();
    const second = learnCashRate({
      elapsedMs: 3_000, totalHands: DEFAULT_RUN, prevRate, pendingHigh: first.pendingHigh!,
    });
    expect(second.nextRate! * DEFAULT_RUN).toBeCloseTo(3_000, 6);
  });
});

describe("rerun without rakeback", () => {
  const rake = { enabled: true, contributedRakeBb100: 8, advertisedRbPct: 30, pvi: 1 };
  const run = (advertisedRbPct: number) =>
    simulateCash({
      ...DEFAULT_CASH_INPUT,
      hands: 1_000,
      nSimulations: 20,
      rake: { ...rake, advertisedRbPct },
    });
  const shown = run(30);
  const idle = { includeRakeback: false, mainRunning: false, shown, rerun: null };

  it("is due once the box is off and the displayed run earned rakeback", () => {
    expect(rakebackRerunBase(idle)).toBe(shown);
    expect(rakebackRerunBase({ ...idle, includeRakeback: true })).toBeNull();
    expect(rakebackRerunBase({ ...idle, shown: null })).toBeNull();
    expect(rakebackRerunBase({ ...idle, shown: run(0) })).toBeNull();
  });

  it("never takes the pool from a main run", () => {
    expect(rakebackRerunBase({ ...idle, mainRunning: true })).toBeNull();
  });

  it("is not repeated for the same run, but is for the next one", () => {
    expect(rakebackRerunBase({ ...idle, rerun: { base: shown, result: null } })).toBeNull();
    expect(rakebackRerunBase({ ...idle, rerun: { base: shown, result: run(0) } })).toBeNull();
    const next = run(30);
    expect(rakebackRerunBase({ ...idle, shown: next, rerun: { base: shown, result: run(0) } })).toBe(next);
  });
});
