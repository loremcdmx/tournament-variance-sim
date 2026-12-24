import type { ControlsState } from "@/components/ControlsPanel";
import { normalizeCashInputForUi, serializeCashInput } from "@/lib/sim/cashInput";
import type { CashInput } from "@/lib/sim/cashTypes";
import { normalizeGameTypeConsistency } from "@/lib/sim/gameType";
import type { TournamentRow } from "@/lib/sim/types";
import { holdsBrItmTarget, type ItmTargetControls } from "@/lib/ui/brItmDefault";

/** A share link the page opened, and whether the visitor's edits of it are saved. */
export interface OpenedLink {
  hash: string;
  key: string;
  edited: boolean;
}

/**
 * Fingerprint of a state opened from a share link. The seed is left out: a new
 * seed redraws the sample, it does not edit the schedule. Numbers are held to 12
 * digits, so a value that went through a field and back is still the same one.
 */
export function openedLinkKey(schedule: TournamentRow[], controls: ControlsState): string {
  return JSON.stringify(
    [schedule.map(normalizeGameTypeConsistency), { ...controls, seed: 0 }],
    (_, value) => (typeof value === "number" ? Number(value.toPrecision(12)) : value),
  );
}

/**
 * Whether the visitor has only looked at the opened link so far. `brItmReplaced`
 * is the ITM target the app itself replaced on entering pure Battle Royale:
 * that write is not an edit by the visitor.
 */
export function isOpenedLinkUntouched(
  openedKey: string,
  schedule: TournamentRow[],
  controls: ControlsState,
  brItmReplaced: ItmTargetControls | null,
): boolean {
  const asOpened =
    brItmReplaced && holdsBrItmTarget(controls) ? { ...controls, ...brItmReplaced } : controls;
  return openedKey === openedLinkKey(schedule, asOpened);
}

/**
 * Fingerprint of cash inputs opened from a share link, the seed left out as
 * above. Taken over what the inputs would reload as: a field commits its value
 * on blur and Run writes the normalized inputs back, and neither is an edit.
 */
export function openedCashLinkKey(input: CashInput): string {
  return JSON.stringify({
    ...normalizeCashInputForUi(serializeCashInput(input)),
    baseSeed: 0,
  });
}

/** Takes an opened share link out of the address bar, unless another hash has replaced it there. */
export function dropShareHash(hash: string): void {
  if (!hash || window.location.hash !== hash) return;
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}
