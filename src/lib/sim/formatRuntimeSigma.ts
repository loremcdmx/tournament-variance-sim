/**
 * One σ per format for the planning cards ("Convergence" chips and "How many
 * to play"). The point estimate is the same number schedule mode shows for a
 * one-row schedule of that format: the row is built the way the schedule
 * editor builds a fresh row of the format (`applyGameType`, the format's
 * default payout table, the run path's ITM defaults) and compiled by the
 * engine's own analytic twin. No closed-form surface sits between the card
 * and the engine, so a card and a schedule row cannot disagree.
 *
 * The band around the point is a separate matter: `runtimeSigmaBandResid` is
 * how far this analytic σ sat from the engine's own Monte-Carlo σ over the grid
 * in `runtimeSigmaBands.ts`. The chips, the prove-edge card and schedule mode
 * all read that one number, and the gate that hides the band outside the grid
 * is `isInsideFitBox`.
 */
import { battleRoyaleRowFromTotalTicket } from "./battleRoyaleTicket";
import { compileSchedule } from "./compile";
import {
  type ConvergenceFormat,
  type MixTuple,
  type SigmaBand,
} from "./convergenceMath";
import { compiledEntryMoments } from "./scheduleMoments";
import type { ConvergenceRowFormat } from "./convergencePolicy";
import { applyGameType, BATTLE_ROYALE_PLAYERS } from "./gameType";
import {
  applyItmTarget,
  resolveItmTarget,
  type ItmTargetConfig,
} from "./itmTarget";
import {
  runtimeSigmaBandResid,
  type RuntimeSigmaFormat,
} from "./runtimeSigmaBands";
import type { FinishModelConfig, GameType, TournamentRow } from "./types";
import { validateSchedule } from "./validation";

export { runtimeSigmaBandResid, type RuntimeSigmaFormat };

/** Battle Royale is a fixed 18-max sit-and-go; the lobby never changes. */
export const RUNTIME_SIGMA_BR_FIELD = BATTLE_ROYALE_PLAYERS;
/**
 * Total BR ticket behind the BR σ and its band: the editor's default Battle
 * Royale row (`applyGameType`). The prize envelope is fixed in dollars per
 * published tier, so other tickets have their own σ; the cards say which
 * ticket they stand for instead of passing it off as every BR row.
 */
export const RUNTIME_SIGMA_BR_TICKET = 10;

/** Fills `{ticket}` in the copy that names the reference BR ticket. */
export function fillRuntimeSigmaBrTicket(template: string): string {
  return template.replace("{ticket}", () => `$${RUNTIME_SIGMA_BR_TICKET}`);
}

/** Stake-neutral buy-in for formats whose σ in buy-ins does not depend on it. */
const NEUTRAL_BUY_IN = 10;

/** Run-path default: the global ITM target is off, rows take the paid share. */
const DEFAULT_ITM_TARGET: ItmTargetConfig = { enabled: false, pct: 0 };

const GAME_TYPE_BY_FORMAT: Record<RuntimeSigmaFormat, GameType> = {
  freeze: "freezeout",
  pko: "pko",
  mystery: "mystery",
  "mystery-royale": "mystery-royale",
};

export interface RuntimeSigmaPoint {
  /** Field size; ignored for Battle Royale (always 18). */
  afs: number;
  /** ROI as a fraction (0.10 = +10 %). */
  roi: number;
  /** Rake as a fraction of the net buy-in (0.10 = 10 %). */
  rake: number;
  finishModel?: FinishModelConfig;
  /** Global ITM target of the run path; the cards use the default (off). */
  itmTarget?: ItmTargetConfig;
}

/**
 * The single-row schedule a card stands for, with the run path's ITM
 * defaults already applied (what the engine actually receives).
 */
export function buildFormatRuntimeRow(
  format: RuntimeSigmaFormat,
  point: Pick<RuntimeSigmaPoint, "afs" | "roi" | "rake" | "finishModel" | "itmTarget">,
): TournamentRow {
  const isBr = format === "mystery-royale";
  const base: TournamentRow = {
    id: `runtime-sigma-${format}`,
    label: format,
    players: isBr
      ? RUNTIME_SIGMA_BR_FIELD
      : Math.max(2, Math.round(point.afs)),
    buyIn: isBr
      ? battleRoyaleRowFromTotalTicket(RUNTIME_SIGMA_BR_TICKET).buyIn
      : NEUTRAL_BUY_IN,
    rake: Math.max(0, point.rake),
    roi: point.roi,
    payoutStructure: "mtt-standard",
    gameType: "freezeout",
    count: 1,
  };
  const typed: TournamentRow = {
    ...base,
    ...applyGameType(base, GAME_TYPE_BY_FORMAT[format]),
    // The BR preset resets ticket, rake and ROI to its own defaults; the card
    // supplies rake and ROI, and the ticket stays on the $10 tier.
    buyIn: base.buyIn,
    rake: base.rake,
    roi: base.roi,
  };
  return applyItmTarget([typed], point.itmTarget ?? DEFAULT_ITM_TARGET, point.finishModel)[0];
}

const SIGMA_CACHE_LIMIT = 512;
interface RuntimeSigmaEntry {
  sigma: number | null;
  /** Whether Run would accept the row, i.e. the pinned ITM leaves room for the ROI. */
  reached: boolean;
}
const sigmaCache = new Map<string, RuntimeSigmaEntry>();

function cacheKey(format: RuntimeSigmaFormat, point: RuntimeSigmaPoint): string {
  const afs = format === "mystery-royale" ? RUNTIME_SIGMA_BR_FIELD : point.afs;
  // The resolved target, so an off switch and an absent target share an entry.
  const itm = String(
    point.itmTarget ? (resolveItmTarget(point.itmTarget) ?? "") : "",
  );
  const model = point.finishModel ? JSON.stringify(point.finishModel) : "";
  return `${format}|${afs}|${point.roi}|${point.rake}|${itm}|${model}`;
}

/** Number of memoized σ points; lets tests prove a call was cache-only. */
export function runtimeSigmaCacheSize(): number {
  return sigmaCache.size;
}

/** Whether `formatRuntimeSigma` would answer this point from the cache. */
export function hasFormatRuntimeSigma(
  format: RuntimeSigmaFormat,
  point: RuntimeSigmaPoint,
): boolean {
  return sigmaCache.has(cacheKey(format, point));
}

/**
 * σ of ROI per tournament for the format's default one-row schedule, in
 * buy-ins. `null` only when the engine reports no schedule at all.
 *
 * Memoized: the planning cards ask for ~19 ROI candidates per render and the
 * compile cost grows with the field, while the inputs repeat across renders.
 */
export function formatRuntimeSigma(
  format: RuntimeSigmaFormat,
  point: RuntimeSigmaPoint,
): number | null {
  return runtimeSigmaEntry(format, point).sigma;
}

/**
 * Whether the format's row can pay `point.roi` at its pinned ITM, decided by
 * `validateSchedule`, the gate Run uses. Out of reach, the compiled row
 * saturates at another ROI and its σ belongs to that ROI, not the label.
 * Fixed-shape models never calibrate to the ROI and pass, unless the bounty
 * pool cuts the KO EV that closes a bounty row's ROI.
 */
export function formatRuntimeRoiReached(
  format: RuntimeSigmaFormat,
  point: RuntimeSigmaPoint,
): boolean {
  return runtimeSigmaEntry(format, point).reached;
}

function runtimeSigmaEntry(
  format: RuntimeSigmaFormat,
  point: RuntimeSigmaPoint,
): RuntimeSigmaEntry {
  const key = cacheKey(format, point);
  const hit = sigmaCache.get(key);
  if (hit !== undefined) return hit;
  const model = point.finishModel ?? { id: "power-law" };
  const row = buildFormatRuntimeRow(format, point);
  // Compile the one-row schedule once and derive both σ and feasibility from
  // the compiled entry (avoids compiling the same row twice per ROI candidate
  // inside buildExactBreakdown + validateSchedule). When a caller pins an
  // explicit manual alpha, fall back to validateSchedule so its fixed-ITM
  // rule stays identical.
  const compiled = compileSchedule(
    {
      schedule: [row],
      scheduleRepeats: 1,
      samples: 1,
      bankroll: 1,
      seed: 1,
      finishModel: model,
    },
    "alpha",
  );
  const firstEntry = compiled.flat[0];
  let sigma: number | null = null;
  if (firstEntry && compiled.totalBuyIn > 0) {
    const m = compiledEntryMoments(firstEntry);
    const varianceSingle = Math.max(0, m.secondDollar - m.meanDollar * m.meanDollar);
    sigma = Math.sqrt(varianceSingle) / compiled.totalBuyIn;
  }
  const reached =
    model.alpha !== undefined
      ? validateSchedule([row], model).ok
      : compiled.calibrationWarnings === undefined;
  const entry: RuntimeSigmaEntry = { sigma, reached };
  if (sigmaCache.size >= SIGMA_CACHE_LIMIT) {
    const oldest = sigmaCache.keys().next().value;
    if (oldest !== undefined) sigmaCache.delete(oldest);
  }
  sigmaCache.set(key, entry);
  return entry;
}

export function formatRuntimeSigmaBand(
  format: RuntimeSigmaFormat,
  point: RuntimeSigmaPoint,
): SigmaBand | null {
  const s = formatRuntimeSigma(format, point);
  if (s === null) return null;
  const resid = runtimeSigmaBandResid(format);
  return { s, lo: s * (1 - resid), hi: s * (1 + resid) };
}

/**
 * `sigmaBands` for `computeConvergenceRows` in single-format and mix modes:
 * one runtime band per format the selection actually uses. Mix keeps its
 * quadratic blend of the three per-format σ.
 */
export function buildRuntimeSigmaBands(input: {
  format: ConvergenceFormat;
  mix: MixTuple;
  point: RuntimeSigmaPoint;
}): Partial<Record<ConvergenceRowFormat, SigmaBand>> | undefined {
  const { format, mix, point } = input;
  const bands: Partial<Record<ConvergenceRowFormat, SigmaBand>> = {};
  for (const f of runtimeSigmaFormats(format, mix)) {
    const band = formatRuntimeSigmaBand(f, point);
    if (band) bands[f] = band;
  }
  return Object.keys(bands).length > 0 ? bands : undefined;
}

/** Whether every format the selection uses can pay the chosen ROI (see
 *  `formatRuntimeRoiReached`); true for tabs with no runtime row. */
export function runtimeRoiReached(input: {
  format: ConvergenceFormat;
  mix: MixTuple;
  point: RuntimeSigmaPoint;
}): boolean {
  return runtimeSigmaFormats(input.format, input.mix).every((f) =>
    formatRuntimeRoiReached(f, input.point),
  );
}

function runtimeSigmaFormats(
  format: ConvergenceFormat,
  mix: MixTuple,
): RuntimeSigmaFormat[] {
  return format === "freeze" ||
    format === "pko" ||
    format === "mystery" ||
    format === "mystery-royale"
    ? [format]
    : format === "mix"
      ? (["freeze", "pko", "mystery"] as const).filter((_, i) => mix[i] > 0)
      : [];
}
