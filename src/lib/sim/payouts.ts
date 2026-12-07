import { primedopeCurveForPaid } from "./pdCurves";
import type { PayoutStructureId } from "./types";

// Bounded cache for deterministic built-in payout tables (same structure +
// player count). Planning cards (`computeProveEdge`, `ConvergenceChart`) and
// validation re-request the identical table dozens of times at one AFS.
const PAYOUT_CACHE_LIMIT = 256;
const payoutTableCache = new Map<string, number[]>();

/**
 * Returns an array of prize fractions (of the prize pool) for places
 * 1..paid. Fractions sum to 1.
 */
export function getPayoutTable(
  structure: PayoutStructureId,
  players: number,
  custom?: number[],
): number[] {
  const cacheable =
    structure !== "custom" &&
    !(structure === "mtt-primedope" && custom && custom.length > 0);
  if (cacheable) {
    const key = `${structure}|${players}`;
    const hit = payoutTableCache.get(key);
    if (hit !== undefined) return hit.slice();
    const computed = computePayoutTable(structure, players, custom);
    if (payoutTableCache.size >= PAYOUT_CACHE_LIMIT) {
      const oldest = payoutTableCache.keys().next().value;
      if (oldest !== undefined) payoutTableCache.delete(oldest);
    }
    payoutTableCache.set(key, computed);
    return computed.slice();
  }
  return computePayoutTable(structure, players, custom);
}

function computePayoutTable(
  structure: PayoutStructureId,
  players: number,
  custom?: number[],
): number[] {
  switch (structure) {
    case "winner-takes-all":
      return [1];

    case "sng-65-35":
      return normalize([0.65, 0.35].slice(0, Math.max(1, Math.floor(players))));

    case "sng-50-30-20":
      return normalize([0.5, 0.3, 0.2].slice(0, Math.max(1, Math.floor(players))));

    case "mtt-flat": {
      const paid = Math.max(1, paidShare(players, 200));
      return buildRealisticCurve(paid, players, {
        firstShare: firstShareForField(0.095, 0.065, players),
        ftRatio: 1.25,
        minCashBuyIns: 2.0,
      });
    }

    case "mtt-top-heavy": {
      const paid = Math.max(1, paidShare(players, 120));
      return buildRealisticCurve(paid, players, {
        firstShare: firstShareForField(0.25, 0.17, players),
        ftRatio: 1.55,
        minCashBuyIns: 1.5,
      });
    }

    case "battle-royale": {
      // GG Mystery Battle Royale is 18-max — fixed 3 paid, cash split
      // 100:75:50 per GG's published tables (e.g. $25 BIN pays $100/$75/$50
      // out of the non-bounty pool). Normalised that's 4:3:2 = 44.4/33.3/22.2.
      const paid = Math.max(1, Math.round((players * 3) / 18));
      if (paid <= 3) {
        return normalize([4, 3, 2].slice(0, paid));
      }
      return buildRealisticCurve(paid, players, {
        firstShare: firstShareForField(0.44, 0.3, players),
        ftRatio: 1.4,
        minCashBuyIns: 1.2,
      });
    }

    case "mtt-primedope":
      return primedopeTable(players, custom);

    case "mtt-pokerstars":
      return pokerStarsTable(players);

    case "mtt-gg":
      return ggTable(players);

    case "mtt-gg-freeze":
      return ggFreezeTable(players);

    case "mtt-sunday-million":
      return sundayMillionTable(players);

    case "mtt-gg-bounty":
      return ggBountyTable(players);

    case "mtt-gg-mystery":
      return ggMysteryTable(players);

    case "satellite-ticket": {
      // Ticket satellite — every "paid" place wins the same ticket, no
      // graduated prize. Ordering above the seat line is irrelevant to EV,
      // which flattens upside variance hard (you can't "bink first" —
      // first and min-cash are identical outcomes). We default to the
      // top 10% of the field as seats; use the custom-payouts field to
      // override with an exact seat count.
      const seats = Math.max(1, paidShare(players, 100));
      return new Array(seats).fill(1 / seats);
    }

    case "custom":
      if (custom && custom.length > 0) {
        // A payout table cannot pay more places than exist in the field.
        // Legacy share/localStorage payloads can still carry longer arrays;
        // trim the impossible tail so the runtime doesn't silently drop part
        // of the prize pool by normalizing over unreachable extra places.
        const paid = Math.max(1, Math.min(Math.floor(players), custom.length));
        return normalize(custom.slice(0, paid));
      }
      return normalizedGeometric(Math.max(1, paidShare(players, 150)), 1.35);

    case "mtt-standard":
    default: {
      const paid = Math.max(1, paidShare(players, 150));
      return buildRealisticCurve(paid, players, {
        firstShare: firstShareForField(0.19, 0.12, players),
        ftRatio: 1.40,
        minCashBuyIns: 1.75,
      });
    }
  }
}

/**
 * Log-linear interpolation of a field-size-dependent target between a
 * "small field" anchor (players=500) and a "large field" anchor
 * (players=15000). Real tables compress 1st-share as the field grows
 * because tier rounding eats the top; rather than bake a single fixed
 * target into each preset, we anchor at both ends and interpolate.
 */
function firstShareForField(
  small: number,
  large: number,
  players: number,
): number {
  const lo = Math.log10(500);
  const hi = Math.log10(15000);
  const t = Math.max(
    0,
    Math.min(1, (Math.log10(Math.max(players, 2)) - lo) / (hi - lo)),
  );
  return small * (1 - t) + large * t;
}

/**
 * PrimeDope's native MTT payout-table family — their scraped anchor curves
 * (see `pdCurves.ts`), picked by paid-place count.
 *
 * When `custom` is provided and non-empty, we honour its length as the
 * authoritative paid count and delegate to `primedopeCurveForPaid`.
 * Otherwise we fall back to PD's default rule (paid = floor(0.15 × players)).
 *
 * PD's own curve list caps at paid=700; beyond that their data pads with
 * zeros, which produces broken (no-min-cash) tables for 5k+ fields. We
 * detect the fallthrough and substitute a PD-shape realistic curve so the
 * structure stays usable on huge schedules.
 */
function primedopeTable(players: number, custom?: number[]): number[] {
  const paid =
    custom && custom.length > 0
      ? Math.min(Math.max(1, Math.floor(players)), custom.length)
      : Math.max(1, paidShare(players, 150));
  if (paid > 700) {
    return buildRealisticCurve(paid, players, {
      firstShare: firstShareForField(0.22, 0.13, players),
      ftRatio: 1.42,
      minCashBuyIns: 1.75,
    });
  }
  return primedopeCurveForPaid(paid);
}

/**
 * PokerStars MTT payout approximation, anchored to SCOOP 119-L Main
 * (16,883 entries, $109, 1st=10.75%, ftRatio=1.40, min=1.75×bi).
 */
function pokerStarsTable(players: number): number[] {
  const paid = Math.max(1, paidShare(players, 143));
  return buildRealisticCurve(paid, players, {
    firstShare: firstShareForField(0.16, 0.1075, players),
    ftRatio: 1.40,
    minCashBuyIns: 1.75,
  });
}

/**
 * CoinPoker MTT payout approximation, anchored to Mini CoinMasters
 * (911 entries, ₹25, 1st=16.71%, ftRatio=1.41, min=1.84×bi).
 */
function ggTable(players: number): number[] {
  const paid = Math.max(1, paidShare(players, 158));
  return buildRealisticCurve(paid, players, {
    firstShare: firstShareForField(0.178, 0.115, players),
    ftRatio: 1.41,
    minCashBuyIns: 1.84,
  });
}

/**
 * GGPoker freezeout curve fitted to aggregated real results: per-place
 * average prizes of single entries in fields of 250–9,999 runners,
 * Jan–Oct 2026, set the parameters; the 2025 results of the same filter
 * checked them. The fit target is the σ of an entry with a uniform finish,
 * the part of the variance the payout table alone decides. On 2025 the
 * table matches it within 2 % in every field band with tight error bars
 * (250–2,499); `mtt-gg` misses it by 5–11 % from 500 runners up.
 *
 *   1. 1st is 16.9 % of the pool at 250 runners and 8.3 % at 10,000,
 *      log-linear in between. Real GG freezeouts pay the winner much less
 *      than the CoinPoker sample behind `mtt-gg` (16.7 % at 911 runners);
 *      at 1,000–2,500 runners it is 12–13 %.
 *   2. The top step is flatter than the rest of the final table:
 *      2nd = 1st / 1.22, then 1.31 per place.
 *   3. 14.5 % of the field is paid; min-cash is 2.24 buy-ins.
 */
function ggFreezeTable(players: number): number[] {
  const paid = Math.max(1, paidShare(players, 145));
  const t = Math.max(
    0,
    Math.min(
      1,
      (Math.log10(Math.max(players, 2)) - Math.log10(250)) /
        (Math.log10(10_000) - Math.log10(250)),
    ),
  );
  return buildRealisticCurve(paid, players, {
    firstShare: 0.169 * (1 - t) + 0.0827 * t,
    topRatio: 1.22,
    ftRatio: 1.31,
    minCashBuyIns: 2.24,
  });
}

/**
 * PokerStars Sunday Million reference curve. Real 2024–2025 tables pay
 * ~13.8 % of the field with a top-heavy distribution. Anchored between
 * SCOOP Main-ish behaviour at 16k and richer ~16 % 1st at 500 runners.
 */
function sundayMillionTable(players: number): number[] {
  const paid = Math.min(Math.max(1, Math.floor(players)), Math.max(9, paidShare(players, 138)));
  return buildRealisticCurve(paid, players, {
    firstShare: firstShareForField(0.165, 0.115, players),
    ftRatio: 1.42,
    minCashBuyIns: 1.85,
  });
}

/**
 * GGPoker Bounty Builder / PKO reference curve for the regular column.
 * The engine applies this table to the regular pool only: compile takes
 * `bountyFraction` of the buy-in off the pool before paying places, so
 * every share here is a share of that half, not of the whole pool.
 *
 *   1. 1st ≈ 13.8 % of the regular column at 541 runners. The Mini
 *      CoinHunter sample in `data/payout-samples/` lists
 *      `prizePool` = 5474 = 541 × ₹11 × 0.92, the whole net pool, while
 *      its places sum to about half of it; 377.61 is 6.9 % of the whole
 *      pool and 13.8 % of the regular column. The table used to take
 *      6.9 % as its 1st share, which halved the bounty pool twice and
 *      left PKO σ about a fifth too low on mid-size fields.
 *   2. The share falls with the field on the same log scale as the GG
 *      freezeout table (`ggTable`, 0.178 → 0.115), scaled by
 *      13.8 / 17.65 so the curve passes through the sample: 0.139 at
 *      ≤ 500 runners, 0.090 at ≥ 15,000.
 *   3. The top is flat (1st ≈ 2nd: 377.61 vs 377.54) because the real
 *      EV boost for winning the whole thing is the winner's own head,
 *      not the regular column. Below 2nd the sample steps down by
 *      1.32–1.36 per place, hence `ftRatio` 1.35.
 *
 * Below ~50 runners the big-field shape is wrong: the formula's
 * `Math.max(9, …)` floor would force 9 paid even at N=10 (paying 90 %
 * of the field), and the flat-top winner share assumes deep-FT
 * bounty muting that doesn't apply at single-table sizes. A
 * single-table PKO regular column behaves like an SNG: top 1–3 paid,
 * winner takes a much bigger fraction of regular. So at small N we
 * delegate to a hard-coded SNG-style payout that matches what real
 * single-table / sub-50 bounty turbos look like on CoinPoker / GG.
 */
function ggBountyTable(players: number): number[] {
  if (players < 50) return smallFieldBountyTable(players);
  const paid = Math.max(9, paidShare(players, 115));
  return buildRealisticCurve(paid, players, {
    firstShare: firstShareForField(0.139, 0.09, players),
    ftRatio: 1.35,
    minCashBuyIns: 1.71,
    flatTop2: true,
  });
}

/**
 * SNG-style PKO/Mystery regular-column shape for sub-50-runner fields.
 * Hard-coded for the small bands where the realistic-curve solver
 * can't honor both 1st-share and min-cash constraints simultaneously.
 *
 * Bounty mechanics (split, KO bounties, mystery envelopes) are
 * orthogonal — they're applied by the engine on top of whatever
 * regular-column distribution this returns. Here we only pin the
 * regular-column shape that a real CoinPoker / GG single-table bounty
 * turbo actually pays. PKO and Mystery use the same buckets at this
 * scale; the format difference lives in the envelope channel, not the
 * cash column.
 *
 *   N ≤ 2     → winner-take-all          [1.00]
 *   N ≤ 6     → 6-max single-table top 2 [0.65 / 0.35]
 *   N ≤ 18    → sit-and-go top 3         [0.50 / 0.30 / 0.20]
 *   19..49    → 3–4 paid, looser cascade
 */
function smallFieldBountyTable(players: number): number[] {
  if (players <= 2) return [1];
  if (players <= 6) return [0.65, 0.35];
  if (players <= 18) return [0.50, 0.30, 0.20];
  // 19..49: small MTT regular column, 3–4 paid, mid-steep cascade.
  // No flatTop2 — winner-edge isn't muted by deep-FT bounty cascade
  // at this scale.
  const paid = Math.max(3, Math.min(4, paidShare(players, 100)));
  return buildRealisticCurve(paid, players, {
    firstShare: 0.42,
    ftRatio: 1.45,
    minCashBuyIns: 1.4,
  });
}

/**
 * GGPoker Mystery Bounty reference curve. Mystery format splits 50 % of
 * the buy-in into a bounty pool, same as PKO — but unlike PKO's
 * progressive heads, Mystery uses **fixed-amount envelopes** that only
 * drop during the ITM phase. Two shape consequences vs. `ggBountyTable`:
 *
 *   1. The regular column is still half-sized, so 1st share sits lower
 *      than a pure freezeout (7–11 % vs 14–17 %). But it's distinctly
 *      higher than PKO's ~7 % because the winner doesn't cap out at
 *      "one more head": envelopes don't replace the cash winner's
 *      jackpot, they stack on top of it.
 *   2. NO `flatTop2`. In PKO the 1st→2nd gap is mostly the final
 *      bounty, so regular-column 1st ≈ 2nd. In Mystery the envelopes
 *      are drawn fresh at every ITM KO; the winner's regular-side
 *      pay-jump is proportional and distinct.
 *
 * paid-share slightly shallower than mtt-standard (13 % vs 15 %) — GG
 * Mystery tends to pay tighter than vanilla MTTs to reserve budget for
 * the jackpot envelopes. Anchors aren't from a single sample; they're
 * sanity-checked against observed $100 / $215 Daily Mystery Bounty
 * tables and will be retuned when real samples land (#data-plan).
 */
function ggMysteryTable(players: number): number[] {
  // Same small-field reasoning as ggBountyTable — see its comment.
  if (players < 50) return smallFieldBountyTable(players);
  const paid = Math.max(9, paidShare(players, 130));
  return buildRealisticCurve(paid, players, {
    firstShare: firstShareForField(0.125, 0.09, players),
    ftRatio: 1.38,
    minCashBuyIns: 1.75,
  });
}

function normalizedGeometric(paid: number, ratio: number): number[] {
  const raw = new Array<number>(paid);
  for (let i = 0; i < paid; i++) raw[i] = Math.pow(ratio, -i);
  return normalize(raw);
}

interface RealisticCurveParams {
  /** Post-normalization 1st place share target (exact). */
  firstShare: number;
  /** FT geometric ratio: place N ≈ place (N+1) × ftRatio. Typically 1.40. */
  ftRatio: number;
  /** Post-normalization min-cash target in buy-in units. */
  minCashBuyIns: number;
  /** If true, 1st = 2nd (PKO bounty regular side). */
  flatTop2?: boolean;
  /**
   * 1st / 2nd ratio when the top step differs from the rest of the FT
   * (`ftRatio` then applies from 2nd down). Ignored when `flatTop2`.
   */
  topRatio?: number;
}

/**
 * Realistic MTT curve generator — exact-constraint solver.
 *
 * Constraints hit exactly while the tail can hold `1 − ftSum` (otherwise the
 * tail takes the limit of its family and the table is renormalized, so 1st
 * and min-cash move off their targets):
 *   - table[0] = firstShare               (post-normalization)
 *   - table[i]/table[i+1] = ftRatio       for i in 1..ftLen-1 (or i in 2..
 *     when `flatTop2` pins table[0] = table[1])
 *   - table[paid-1] = minCashBuyIns / players
 *   - sum(table) = 1
 *
 * Construction: build the FT directly in normalized space. The tail is
 * parameterised as a shifted-power curve:
 *
 *     tail[j] = tailEnd + (tailStart − tailEnd) · (1 − t)^c
 *
 * with t = j / (tailLen − 1). Monotone non-increasing in j for c ≥ 0, and
 * `sum(tail)` is monotone decreasing in c. We bisect on c to land on
 * `tailTarget = 1 − ftSum`. This replaces the earlier two-pass fixed-
 * point on `minRaw`, which couldn't simultaneously pin both 1st share
 * and min-cash and drifted 1–4 pp on huge fields.
 */
function buildRealisticCurve(
  paid: number,
  players: number,
  params: RealisticCurveParams,
): number[] {
  if (paid <= 0) return [1];
  if (paid === 1) return [1];

  const { firstShare, ftRatio, minCashBuyIns, flatTop2 = false, topRatio } = params;
  const ftLen = Math.min(9, paid);

  const ft = new Array<number>(ftLen);
  ft[0] = firstShare;
  if ((flatTop2 || topRatio !== undefined) && ftLen >= 2) {
    ft[1] = flatTop2 ? firstShare : firstShare / topRatio!;
    for (let i = 2; i < ftLen; i++) ft[i] = ft[i - 1] / ftRatio;
  } else {
    for (let i = 1; i < ftLen; i++) ft[i] = ft[i - 1] / ftRatio;
  }

  if (paid === ftLen) {
    return normalize(ft);
  }

  const ftSum = ft.reduce((a, b) => a + b, 0);
  const tailLen = paid - ftLen;
  const ftLast = ft[ftLen - 1];
  const targetTailSum = 1 - ftSum;

  const tailStart = ftLast * 0.98;
  const tailEndTarget = minCashBuyIns / Math.max(1, players);
  const tailEnd = Math.min(tailEndTarget, tailStart * 0.99);
  const delta = tailStart - tailEnd;

  const maxTailSum = (tailLen - 1) * tailStart + tailEnd;
  const minTailSum = tailStart + (tailLen - 1) * tailEnd;

  // A tail too short to hold its mass takes the solver's own limit there
  // (c -> 0, a flat tail), so the table does not jump where the field crosses
  // the boundary. The linear tail it had moved 1st from 19.0 % to 20.8 %
  // between 260 and 259 runners (mtt-standard) and flipped Mystery three
  // times at 553-562.
  if (targetTailSum >= maxTailSum) {
    const raw = ft.slice();
    for (let j = 0; j < tailLen; j++) {
      raw.push(j < tailLen - 1 ? tailStart : tailEnd);
    }
    return normalize(raw);
  }
  // Only reached when the final table alone overflows the pool (Battle Royale
  // shape on fields the editor never offers), far from any boundary.
  if (targetTailSum <= minTailSum) {
    const raw = ft.slice();
    for (let j = 0; j < tailLen; j++) {
      const t = tailLen === 1 ? 1 : j / (tailLen - 1);
      raw.push(tailEnd + delta * (1 - t));
    }
    return normalize(raw);
  }

  // Precompute log(1 − t_j) once for the interior tail points j = 1..tailLen−2:
  // at j = 0, (1−t)^c = 1; at j = tailLen−1, (1−t)^c = 0 for every c > 0.
  // Evaluating exp(c · log(1−t)) avoids repeated Math.pow calls, and the
  // analytic derivative d(sum)/dc lets safeguarded Newton converge to 1e-13 in
  // ~6 iterations instead of ~41 bisections.
  const baseTail = tailLen * tailEnd;
  const targetScaled = (targetTailSum - baseTail) / delta - 1;
  const interiorLen = Math.max(0, tailLen - 2);
  const log1mt = new Float64Array(interiorLen);
  const denom = tailLen - 1;
  for (let j = 1; j <= interiorLen; j++) {
    log1mt[j - 1] = Math.log(1 - j / denom);
  }

  const evalTail = (c: number): { val: number; deriv: number } => {
    let val = 0;
    let deriv = 0;
    for (let k = 0; k < interiorLen; k++) {
      const lk = log1mt[k];
      const e = Math.exp(c * lk);
      val += e;
      deriv += lk * e;
    }
    return { val, deriv };
  };

  let lo = 0.001;
  if (evalTail(lo).val < targetScaled) lo = 0;
  let hi = 200;
  while (evalTail(hi).val > targetScaled && hi < 1e9) {
    lo = hi;
    hi *= 2;
  }

  let c = 0.5 * (lo + hi);
  for (let iter = 0; iter < 60; iter++) {
    if (hi - lo <= 1e-13 * Math.max(1, c)) {
      c = 0.5 * (lo + hi);
      break;
    }
    const { val, deriv } = evalTail(c);
    const f = val - targetScaled;
    if (Math.abs(f) <= 1e-13 * Math.max(1, targetScaled)) break;
    if (f > 0) lo = c;
    else hi = c;
    let next = deriv < 0 ? c - f / deriv : 0.5 * (lo + hi);
    if (!(next > lo && next < hi)) next = 0.5 * (lo + hi);
    c = next;
  }

  const result = new Array<number>(paid);
  for (let i = 0; i < ftLen; i++) result[i] = ft[i];
  result[ftLen] = tailStart;
  for (let k = 0; k < interiorLen; k++) {
    result[ftLen + 1 + k] = tailEnd + delta * Math.exp(c * log1mt[k]);
  }
  if (tailLen > 1) result[ftLen + tailLen - 1] = tailEnd;
  let total = 0;
  for (let i = 0; i < paid; i++) total += result[i];
  return Math.abs(total - 1) > 1e-12 ? normalize(result) : result;
}

// 0.145 and 0.143 are stored just below their decimal value, so a float
// product such as 200 * 0.145 = 28.999999999999996 floors one place short.
function paidShare(players: number, perMille: number): number {
  return Math.floor((players * perMille) / 1000);
}

function normalize(arr: number[]): number[] {
  let s = 0;
  for (const v of arr) s += v;
  if (s <= 0) return arr;
  return arr.map((v) => v / s);
}

/**
 * Parse a custom payout table from a user-entered string.
 * Accepts:
 *   "50 30 20"
 *   "50, 30, 20"
 *   "50% 30% 20%"
 *   lines, columns, any mix of whitespace / commas / percent signs
 */
export function parsePayoutString(input: string): number[] | null {
  const nums = input
    .split(/[\s,;]+/)
    .map((x) => x.replace(/%/g, ""))
    .filter(Boolean)
    .map(Number)
    .filter((x) => Number.isFinite(x) && x >= 0);
  if (nums.length === 0) return null;
  return normalize(nums);
}
