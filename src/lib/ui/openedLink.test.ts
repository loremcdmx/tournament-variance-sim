import { afterEach, describe, expect, it, vi } from "vitest";
import type { ControlsState } from "@/components/ControlsPanel";
import { decodeCashState, encodeCashState } from "@/lib/cashPersistence";
import { DEFAULT_CASH_INPUT, normalizeCashInput } from "@/lib/sim/cashInput";
import type { CashInput } from "@/lib/sim/cashTypes";
import type { TournamentRow } from "@/lib/sim/types";
import { brItmOnEnter } from "./brItmDefault";
import { dropShareHash, isOpenedLinkUntouched, openedCashLinkKey, openedLinkKey } from "./openedLink";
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

describe("opened cash share link", () => {
  const rake = { enabled: true, contributedRakeBb100: 8, advertisedRbPct: 30, pvi: 0.35 };
  const sent: CashInput = {
    ...DEFAULT_CASH_INPUT,
    hands: 77_777,
    bbSize: 0.25,
    hoursBlock: undefined,
    stakes: [
      { label: "NL25", wrBb100: 4.3, sdBb100: 90, bbSize: 0.25, handShare: 0.7, rake },
      { wrBb100: 1.1, sdBb100: 110, bbSize: 0.5, handShare: 0.2, rake },
    ],
  };
  const opened = decodeCashState(encodeCashState(sent))!;
  const [first, second] = opened.stakes!;
  const same = (next: CashInput) => openedCashLinkKey(next) === openedCashLinkKey(opened);

  it("is untouched as opened, after a new seed, after Run and after a no-op commit", () => {
    expect(same(opened)).toBe(true);
    expect(same({ ...opened, baseSeed: 7 })).toBe(true);
    expect(same(normalizeCashInput(opened))).toBe(true);
    expect(same({ ...opened, hands: 77_777, wrStdErr: undefined })).toBe(true);
    expect(same({ ...opened, stakes: [{ ...first, wrBb100: 4.3 }, { ...second, label: "" }] })).toBe(true);
  });

  it("does not take the risk line the form shows by default for an edit", () => {
    const noRisk: CashInput = { ...opened, riskBlock: undefined };
    expect(openedCashLinkKey({ ...noRisk, riskBlock: { thresholdBb: 100 } })).toBe(openedCashLinkKey(noRisk));
    expect(openedCashLinkKey({ ...noRisk, riskBlock: { thresholdBb: 150 } })).not.toBe(openedCashLinkKey(noRisk));
  });

  it("is edited by any change to a field, a stake or a switch", () => {
    expect(same({ ...opened, hands: 77_778 })).toBe(false);
    expect(same({ ...opened, wrStdErr: 0.5 })).toBe(false);
    expect(same({ ...opened, hoursBlock: { handsPerHour: 500 } })).toBe(false);
    expect(same({ ...opened, rake: { ...opened.rake, enabled: true } })).toBe(false);
    expect(same({ ...opened, stakes: undefined })).toBe(false);
    expect(same({ ...opened, stakes: [first] })).toBe(false);
    expect(same({ ...opened, stakes: [{ ...first, handShare: 0.71 }, second] })).toBe(false);
    expect(same({ ...opened, stakes: [first, { ...second, label: "NL50" }] })).toBe(false);
  });
});

describe("dropShareHash", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("clears only the very link it is given and keeps the query string", () => {
    const replaceState = vi.fn();
    vi.stubGlobal("window", {
      location: { hash: "#c=abc", pathname: "/", search: "?admin=1" },
      history: { replaceState },
    });
    dropShareHash("");
    dropShareHash("#c=other");
    dropShareHash("#s=abc");
    expect(replaceState).not.toHaveBeenCalled();
    dropShareHash("#c=abc");
    expect(replaceState).toHaveBeenCalledExactlyOnceWith(null, "", "/?admin=1");
  });
});
