import { describe, expect, it } from "vitest";

import type { TournamentRow } from "./types";
import { isBattleRoyaleRow as compilerIsBattleRoyaleRow } from "./bountySplit";
import { normalizeGameTypeConsistency } from "./gameType";
import {
  type BattleRoyaleLeaderboardControls,
  DEFAULT_BATTLE_ROYALE_LEADERBOARD_CONTROLS,
  battleRoyaleLeaderboardPreview,
  battleRoyaleLeaderboardPromoPerTournament,
  OBSERVED_USERNAMES_MAX_COUNT,
  OBSERVED_USERNAME_MAX_LEN,
  buildBattleRoyaleLeaderboardPromoConfig,
  isBattleRoyaleRow,
  joinObservedResultHubUsernames,
  reconcileUsernamesDraft,
  normalizeBattleRoyaleLeaderboardControls,
  normalizeObservedResultHubUsername,
  parseObservedResultHubUsernames,
  scheduleHasBattleRoyaleRows,
} from "./battleRoyaleLeaderboardUi";

describe("battleRoyaleLeaderboardUi", () => {
  it("normalizes persisted observed controls into the visible UI contract", () => {
    const normalized = normalizeBattleRoyaleLeaderboardControls({
      mode: "observed",
      observedTotalPrizes: -5,
      observedTotalTournaments: 1234.9,
      observedPointsByStake: {
        "0.25": -10,
        "1": 80,
        "3": "oops",
        "10": 120,
        "25": null,
      },
    });

    expect(normalized).toEqual({
      ...DEFAULT_BATTLE_ROYALE_LEADERBOARD_CONTROLS,
      mode: "observed",
      observedTotalPrizes: 0,
      observedTotalTournaments: 1234,
      observedPointsByStake: {
        "0.25": 0,
        "1": 80,
        "3": 0,
        "10": 120,
        "25": 0,
      },
    });
  });

  it("normalizes observed ResultHub username: trims, drops control chars, caps length, rejects non-strings", () => {
    expect(normalizeObservedResultHubUsername("  romeopro  ")).toBe("romeopro");
    expect(normalizeObservedResultHubUsername("ник\nтест")).toBe("никтест");
    expect(normalizeObservedResultHubUsername("a".repeat(200))).toHaveLength(
      OBSERVED_USERNAME_MAX_LEN,
    );
    expect(normalizeObservedResultHubUsername(undefined)).toBe("");
    expect(normalizeObservedResultHubUsername(42)).toBe("");
    expect(normalizeObservedResultHubUsername(null)).toBe("");
  });

  it("defaults observedResultHubUsernames to an empty array when persisted state omits it", () => {
    const normalized = normalizeBattleRoyaleLeaderboardControls({ mode: "observed" });
    expect(normalized?.observedResultHubUsernames).toEqual([]);
  });

  it("preserves a persisted observedResultHubUsernames array under normalization", () => {
    const normalized = normalizeBattleRoyaleLeaderboardControls({
      mode: "observed",
      observedResultHubUsernames: [" current ", "previous"],
    });
    expect(normalized?.observedResultHubUsernames).toEqual([
      "current",
      "previous",
    ]);
  });

  it("migrates the legacy singular observedResultHubUsername field to the array shape", () => {
    const normalized = normalizeBattleRoyaleLeaderboardControls({
      mode: "observed",
      observedResultHubUsername: "  romeopro\n",
    });
    expect(normalized?.observedResultHubUsernames).toEqual(["romeopro"]);
  });

  it("parses comma- and newline-separated free-form input into a deduped, capped array", () => {
    expect(parseObservedResultHubUsernames("  nick1, nick2 ,nick1\nnick3 ")).toEqual([
      "nick1",
      "nick2",
      "nick3",
    ]);
    const many = Array.from({ length: 50 }, (_, i) => `nick${i}`).join(",");
    expect(parseObservedResultHubUsernames(many)).toHaveLength(
      OBSERVED_USERNAMES_MAX_COUNT,
    );
    expect(parseObservedResultHubUsernames(undefined)).toEqual([]);
    expect(parseObservedResultHubUsernames(42)).toEqual([]);
  });

  it("round-trips an array through join/parse", () => {
    const names = ["currentNick", "old_nick", "ник_кириллица"];
    expect(parseObservedResultHubUsernames(joinObservedResultHubUsernames(names)))
      .toEqual(names);
  });

  it("reads a battle royale row the way the compiler does: an explicit game type wins over a drifted payout", () => {
    expect(
      isBattleRoyaleRow({ payoutStructure: "mtt-standard", gameType: "freezeout" }),
    ).toBe(false);
    expect(
      isBattleRoyaleRow({ payoutStructure: "battle-royale", gameType: "freezeout" }),
    ).toBe(false);
    expect(
      isBattleRoyaleRow({ payoutStructure: "mtt-standard", gameType: "mystery-royale" }),
    ).toBe(true);
    expect(isBattleRoyaleRow({ payoutStructure: "battle-royale" })).toBe(true);
    expect(isBattleRoyaleRow({ payoutStructure: "mtt-standard" })).toBe(false);
  });

  it("agrees with the compiled row for every game type and payout pairing", () => {
    const gameTypes = [
      undefined,
      "freezeout",
      "pko",
      "ocean-ko",
      "mystery",
      "mystery-royale",
    ] as const;
    const payouts = [
      "mtt-standard",
      "mtt-gg-bounty",
      "mtt-gg-mystery",
      "battle-royale",
    ] as const;
    for (const gameType of gameTypes) {
      for (const payoutStructure of payouts) {
        const row: TournamentRow = {
          id: "r",
          players: 18,
          buyIn: 9.2,
          rake: 0.087,
          roi: 0,
          count: 1,
          payoutStructure,
          gameType,
          bountyFraction: gameType && gameType !== "freezeout" ? 0.4 : undefined,
        };
        expect(
          isBattleRoyaleRow(row),
          `${gameType ?? "no game type"} + ${payoutStructure}`,
        ).toBe(compilerIsBattleRoyaleRow(normalizeGameTypeConsistency(row)));
      }
    }
  });

  it("emits observed promo config when BR rows and observed data are present", () => {
    const controls = {
      ...DEFAULT_BATTLE_ROYALE_LEADERBOARD_CONTROLS,
      mode: "observed" as const,
      observedTotalPrizes: 450,
      observedTotalTournaments: 3000,
      observedPointsByStake: {
        "0.25": 0,
        "1": 0,
        "3": 120_000,
        "10": 0,
        "25": 0,
      },
    };
    const freezeSchedule = [
      { id: "fr", payoutStructure: "mtt-standard", gameType: "freezeout" },
    ] as const;
    const brSchedule = [
      {
        id: "br",
        payoutStructure: "battle-royale",
        gameType: "mystery-royale",
      },
    ] as const;

    expect(scheduleHasBattleRoyaleRows(freezeSchedule)).toBe(false);
    expect(scheduleHasBattleRoyaleRows(brSchedule)).toBe(true);
    expect(
      buildBattleRoyaleLeaderboardPromoConfig(controls, freezeSchedule),
    ).toBeUndefined();
    expect(
      buildBattleRoyaleLeaderboardPromoConfig(
        DEFAULT_BATTLE_ROYALE_LEADERBOARD_CONTROLS,
        brSchedule,
      ),
    ).toBeUndefined();

    expect(
      buildBattleRoyaleLeaderboardPromoConfig(controls, brSchedule),
    ).toEqual({
      mode: "observed",
      totalPrizes: 450,
      totalTournaments: 3000,
      pointsByStake: controls.observedPointsByStake,
    });
  });

  it("emits manual promo config for target-limit planning without observed distance", () => {
    const controls = {
      ...DEFAULT_BATTLE_ROYALE_LEADERBOARD_CONTROLS,
      mode: "manual" as const,
      manualStake: "1" as const,
      manualTournamentsPerDay: 160,
      manualPointsPerTournament: 40,
    };
    const brSchedule = [
      {
        id: "br",
        payoutStructure: "battle-royale",
        gameType: "mystery-royale",
      },
    ] as const;

    expect(
      buildBattleRoyaleLeaderboardPromoConfig(controls, brSchedule),
    ).toEqual({
      mode: "manual",
      payoutPerTournament: 0.0375,
      stake: "1",
      tournamentsPerDay: 160,
      pointsPerTournament: 40,
      targetPoints: 6400,
      snapshotCount: 1,
      paidDays: 1,
      averageDailyPrize: 6,
    });
    expect(
      buildBattleRoyaleLeaderboardPromoConfig({ ...controls, manualStake: "10" }, brSchedule),
    ).toBeUndefined();
  });

  it("applies no promo that the Manual panel cannot show", () => {
    const brSchedule = [
      { id: "br", payoutStructure: "battle-royale", gameType: "mystery-royale" },
    ] as const;
    const legacy = {
      ...DEFAULT_BATTLE_ROYALE_LEADERBOARD_CONTROLS,
      mode: "manual",
      manualStake: "10",
      manualPayoutPerTournament: 0.2,
    } as unknown as BattleRoyaleLeaderboardControls;

    expect(normalizeBattleRoyaleLeaderboardControls(legacy)).not.toHaveProperty(
      "manualPayoutPerTournament",
    );
    // $10 has no built-in leaderboard days, so the panel shows $0.00 for it.
    expect(buildBattleRoyaleLeaderboardPromoConfig(legacy, brSchedule)).toBeUndefined();
    expect(
      buildBattleRoyaleLeaderboardPromoConfig(
        { ...legacy, manualStake: "1", manualTournamentsPerDay: 0 },
        brSchedule,
      ),
    ).toBeUndefined();
    expect(
      battleRoyaleLeaderboardPromoPerTournament(legacy, brSchedule),
    ).toBe(0);
  });

  it("emits lookup promo config from imported leaderboard snapshots", () => {
    const controls = {
      ...DEFAULT_BATTLE_ROYALE_LEADERBOARD_CONTROLS,
      mode: "lookup" as const,
      lookupTournamentsPerDay: 160,
      lookupPointsPerTournament: 40,
      lookupSnapshots: [
        {
          id: "day-1",
          entries: [
            { rank: 1, points: 9200, prize: 30 },
            { rank: 2, points: 7100, prize: 12.5 },
            { rank: 3, points: 6400, prize: 8 },
          ],
        },
      ],
    };
    const brSchedule = [
      {
        id: "br",
        payoutStructure: "battle-royale",
        gameType: "mystery-royale",
      },
    ] as const;

    expect(buildBattleRoyaleLeaderboardPromoConfig(controls, brSchedule)).toEqual({
      mode: "lookup",
      payoutPerTournament: 0.05,
      tournamentsPerDay: 160,
      pointsPerTournament: 40,
      targetPoints: 6400,
      snapshotCount: 1,
      paidDays: 1,
      averageDailyPrize: 8,
    });
  });

  it("keeps shared/basic observed BR values live instead of treating them as a visual hint", () => {
    const controls = {
      ...DEFAULT_BATTLE_ROYALE_LEADERBOARD_CONTROLS,
      mode: "observed" as const,
      observedTotalPrizes: 4016,
      observedTotalTournaments: 76238,
      observedPointsByStake: {
        "0.25": 219_114,
        "1": 2_202_653,
        "3": 584_513,
        "10": 0,
        "25": 0,
      },
    };
    const brSchedule = [
      {
        id: "br",
        payoutStructure: "battle-royale",
        gameType: "mystery-royale",
      },
    ] as const;

    expect(buildBattleRoyaleLeaderboardPromoConfig(controls, brSchedule)).toEqual({
      mode: "observed",
      totalPrizes: 4016,
      totalTournaments: 76238,
      pointsByStake: controls.observedPointsByStake,
    });
  });

  it("exposes promo EV per BR tournament for preview and smoke checks", () => {
    const controls = {
      ...DEFAULT_BATTLE_ROYALE_LEADERBOARD_CONTROLS,
      mode: "observed" as const,
      observedTotalPrizes: 350,
      observedTotalTournaments: 7000,
      observedPointsByStake: {
        "0.25": 0,
        "1": 10_000,
        "3": 0,
        "10": 0,
        "25": 0,
      },
    };
    const brSchedule = [
      {
        id: "br",
        payoutStructure: "battle-royale",
        gameType: "mystery-royale",
      },
    ] as const;
    const freezeSchedule = [
      { id: "fr", payoutStructure: "mtt-standard", gameType: "freezeout" },
    ] as const;

    expect(
      battleRoyaleLeaderboardPromoPerTournament(controls, brSchedule),
    ).toBeCloseTo(0.05, 12);
    expect(
      battleRoyaleLeaderboardPromoPerTournament(controls, freezeSchedule),
    ).toBe(0);
  });

  describe("battleRoyaleLeaderboardPreview", () => {
    const brRow = (count: number, ticket = 10) => ({
      payoutStructure: "battle-royale" as const,
      gameType: "mystery-royale" as const,
      buyIn: ticket * 0.92,
      rake: 0.08 / 0.92,
      count,
    });

    it("counts BR rows only and prices them at the full ticket", () => {
      const preview = battleRoyaleLeaderboardPreview(
        [
          brRow(100),
          { payoutStructure: "mtt-standard", gameType: "freezeout", buyIn: 50, rake: 0.1, count: 7 },
          brRow(40, 3),
        ],
        2,
      );
      expect(preview.tournaments).toBe(280);
      expect(preview.ticketCost).toBeCloseTo(200 * 10 + 80 * 3, 9);
      expect(preview.netBuyIn).toBeCloseTo(0.92 * (200 * 10 + 80 * 3), 9);
    });

    it("is empty without BR rows", () => {
      expect(battleRoyaleLeaderboardPreview([], 3)).toEqual({
        tournaments: 0,
        netBuyIn: 0,
        ticketCost: 0,
      });
    });
  });
});

describe("nick field draft", () => {
  /** Types the text key by key, storing the parsed list after each one as the control does. */
  const type = (text: string): string => {
    let draft = "";
    let stored = "";
    for (const ch of text) {
      draft += ch;
      const next = joinObservedResultHubUsernames(parseObservedResultHubUsernames(draft));
      if (next !== stored) {
        stored = next;
        draft = reconcileUsernamesDraft(draft, stored);
      }
    }
    return draft;
  };

  it("lets a nick be typed that starts like an earlier one", () => {
    expect(type("bob, bobby")).toBe("bob, bobby");
    expect(type("a,ab , abc")).toBe("a,ab , abc");
  });

  it("follows a list that changed elsewhere", () => {
    expect(reconcileUsernamesDraft("bob, bobby", "alice")).toBe("alice");
    expect(reconcileUsernamesDraft("bob, bobby", "")).toBe("");
  });
});
