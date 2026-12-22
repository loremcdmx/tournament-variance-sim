import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { SimulationResult } from "@/lib/sim/types";

// The provider renders Russian on the server; the hooks are swapped to read
// either locale from the dictionary.
const ui = vi.hoisted(() => ({ locale: "en" as "en" | "ru" }));
vi.mock("@/lib/i18n/LocaleProvider", async () => {
  const { DICT } = await import("@/lib/i18n/dict");
  return {
    useLocale: () => ({ locale: ui.locale }),
    useT: () => (key: keyof typeof DICT) => DICT[key][ui.locale],
  };
});

import { runSimulation } from "@/lib/sim/engine";
import { CalibrationNotices, PrimedopeReportCard } from "./PrimedopeDiagnostics";

describe("a ranged row's calibration notice", () => {
  const result = {
    calibrationWarnings: [{
      rowId: "r", kind: "target-unreachable", targetWinnings: 14.3, actualWinnings: 12.978, fieldSize: 1500,
    }],
  } as SimulationResult;

  it("groups the field size the way the interface prints numbers", () => {
    ui.locale = "en";
    expect(renderToStaticMarkup(<CalibrationNotices result={result} />))
      .toContain("The biggest miss is at a field of 1,500: requested $14.30, modeled $12.98");
    ui.locale = "ru";
    expect(renderToStaticMarkup(<CalibrationNotices result={result} />))
      .toContain("Наибольший промах — при размере поля 1 500: запрошено $14,30, смоделировано $12,98");
  });
});

describe("the PrimeDope report's numbers", () => {
  const result = runSimulation({
    schedule: [{ id: "r", players: 100, buyIn: 100, rake: 0.1, roi: 0.1,
      payoutStructure: "mtt-standard", count: 1100 }],
    samples: 1200, scheduleRepeats: 1, seed: 42, bankroll: 0, finishModel: { id: "power-law" },
  });

  it.each([
    ["en", "1,100", "1,200", "$121,000"],
    ["ru", "1 100", "1 200", "$121 000"],
  ] as const)("are grouped the way the %s interface prints them", (locale, count, samples, cost) => {
    ui.locale = locale;
    const text = renderToStaticMarkup(<PrimedopeReportCard result={result} />)
      .replace(/<[^>]+>/g, "|")
      .replace(/[\u00a0\u202f]/g, " ");
    expect(text).toContain(`|${count}|`);
    expect(text).toContain(`|${samples}|`);
    expect(text).toContain(`|${cost}|`);
    expect(text).toContain(` / ${samples}|`);
  });
});
