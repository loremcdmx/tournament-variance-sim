import { describe, expect, it } from "vitest";
import type { ControlsState } from "@/components/ControlsPanel";
import type { TournamentRow } from "@/lib/sim/types";
import { brItmOnEnter } from "./brItmDefault";
import { isOpenedLinkUntouched, openedLinkKey } from "./openedLink";
import { patchRow } from "./scheduleOps";

const row: TournamentRow = {
  id: "a",
  label: "Shared",
  players: 1000,
  buyIn: 0.25,
  rake: 0.12,
  roi: 0.0225,
  payoutStructure: "mtt-standard",
  gameType: "freezeout",
  count: 7,
};
const controls = {
  scheduleRepeats: 3,
  samples: 1000,
  bankroll: 500,
  seed: 777,
  itmGlobalEnabled: false,
  itmGlobalPct: 18.7,
  rakebackPct: 20,
} as ControlsState;
const key = openedLinkKey([row], controls);

describe("opened share link", () => {
  it("is untouched as opened, after a new seed and after a no-op commit", () => {
    expect(isOpenedLinkUntouched(key, [row], controls, null)).toBe(true);
    expect(isOpenedLinkUntouched(key, [row], { ...controls, seed: 1 }, null)).toBe(true);
    expect(isOpenedLinkUntouched(key, patchRow([row], "a", { count: 7 }), controls, null)).toBe(true);
    const throughCents = (row.buyIn * 1.1) / 1.1;
    expect(isOpenedLinkUntouched(key, [{ ...row, buyIn: throughCents }], controls, null)).toBe(true);
  });

  it("is edited by any change to a row, the row list or a setting", () => {
    expect(isOpenedLinkUntouched(key, [{ ...row, label: "Mine" }], controls, null)).toBe(false);
    expect(isOpenedLinkUntouched(key, [{ ...row, rake: 0.1201 }], controls, null)).toBe(false);
    expect(isOpenedLinkUntouched(key, [row, { ...row, id: "b" }], controls, null)).toBe(false);
    expect(isOpenedLinkUntouched(key, [row], { ...controls, bankroll: 501 }, null)).toBe(false);
    expect(
      isOpenedLinkUntouched(key, [{ ...row, itmTopHeavyBias: 0.1 }], controls, null),
    ).toBe(false);
  });

  it("does not take the app's own Battle Royale ITM target for an edit", () => {
    const before = { itmGlobalEnabled: false, itmGlobalPct: 18.7 };
    const written = { ...controls, ...brItmOnEnter(controls, 18.7) };
    expect(written.itmGlobalPct).toBe(20);
    expect(isOpenedLinkUntouched(key, [row], written, before)).toBe(true);
    expect(isOpenedLinkUntouched(key, [row], written, null)).toBe(false);
    expect(isOpenedLinkUntouched(key, [row], { ...written, itmGlobalPct: 22 }, before)).toBe(false);
  });
});
