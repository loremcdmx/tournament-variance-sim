"use client";

import { useState } from "react";
import type {
  CalibrationWarning,
  SimulationResult,
  TournamentRow,
} from "@/lib/sim/types";
import { useT, useLocale } from "@/lib/i18n/LocaleProvider";
import type { DictKey } from "@/lib/i18n/dict";
import { fmt, formatMinimumBankroll, formatPerUnitAmount, intFmt, pct } from "@/lib/results/formatters";
import { numberLocaleTag } from "@/lib/i18n/numberLocale";
import { withPlural } from "@/lib/i18n/plural";
import { pdDiagnosticPasses, relativeDifferencePct, summarizePdStats } from "@/lib/results/primedopeDiagnostics";
import {
  formatSigmaError,
  hasHeavyTail,
  sigmaRelativeError,
} from "@/lib/results/sigmaReliability";
import { getPayoutTable } from "@/lib/sim/payouts";
import type { ControlsState } from "../ControlsPanel";
import { useMoneyFmt } from "./UnitContext";
import { Card } from "../ui/Section";
import { InfoTooltip } from "../ui/Tooltip";

const CALIBRATION_NOTICE_KEY = {
  "primedope-target-clamped": "pd.calibrationClamped",
  "primedope-free-itm-unreachable": "pd.freeItmUnreachable",
  "target-unreachable": "calibration.targetUnreachable",
} as const satisfies Record<CalibrationWarning["kind"], string>;

const RANGE_CALIBRATION_NOTICE_KEY = {
  "primedope-target-clamped": "pd.calibrationClamped.range",
  "primedope-free-itm-unreachable": "pd.freeItmUnreachable.range",
  "target-unreachable": "calibration.targetUnreachable.range",
} as const satisfies Record<CalibrationWarning["kind"], string>;

export function CalibrationNotices({ result, schedule }: {
  result: SimulationResult;
  schedule?: TournamentRow[];
}) {
  const t = useT();
  const { locale } = useLocale();
  const warnings = [result, result.comparison].flatMap((run) => run?.calibrationWarnings ?? []);
  if (warnings.length === 0) return null;
  return (
    <ul role="status" className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-[color:var(--c-warn-fg-soft)]">
      {warnings.map((warning, index) => (
        <li key={`${warning.rowId}-${index}`}>
          {fmt(t(warning.fieldSize == null
            ? CALIBRATION_NOTICE_KEY[warning.kind]
            : RANGE_CALIBRATION_NOTICE_KEY[warning.kind]), {
            row: schedule?.find((row) => row.id === warning.rowId)?.label || warning.rowId,
            field: warning.fieldSize == null ? "" : intFmt(warning.fieldSize, numberLocaleTag(locale)),
            target: formatPerUnitAmount(warning.targetWinnings, "money", 1, numberLocaleTag(locale)),
            actual: formatPerUnitAmount(warning.actualWinnings, "money", 1, numberLocaleTag(locale)),
          })}
        </li>
      ))}
    </ul>
  );
}

// PrimeDope prints mean ± k·SD, not quantiles of the runs; the labels say so.
const INTERVAL_LINES = [
  { coverage: "70%", k: 1.036, key: "ci70" },
  { coverage: "95%", k: 1.96, key: "ci95" },
  { coverage: "99.7%", k: 3, key: "ci997" },
] as const;

export function PrimedopeReportCard({ result, tiltActive = false }: { result: SimulationResult; tiltActive?: boolean }) {
  const t = useT();
  const { locale } = useLocale();
  const minimumBankroll = (value: number) => formatMinimumBankroll(value, "money", 1, numberLocaleTag(locale));
  const modelLabel = (r: SimulationResult) => t(r.calibrationMode === "primedope-binary-itm" ? "pd.model.primedope" : "pd.model.alpha");
  // PrimeDope-style numeric dump — mirrors the layout of their site so users
  // can put the two side by side and watch deltas as they tweak settings.
  // When the run has a comparison twin (binary-ITM), shows both columns.
  const cols: { label: string; res: SimulationResult; tone: string }[] = [
    { label: modelLabel(result), res: result, tone: "#34d399" },
  ];
  if (result.comparison) {
    cols.push({
      label: modelLabel(result.comparison),
      res: result.comparison,
      tone: "#60a5fa",
    });
  }

  const numberLocale = numberLocaleTag(locale);
  const fmt$ = (v: number) =>
    `${v < 0 ? "-" : ""}$${Math.abs(Math.round(v)).toLocaleString(numberLocale)}`;
  const fmtPct = (v: number) => `${(v * 100).toFixed(2)}%`;

  const buildRows = (r: SimulationResult) => {
    const N = r.tournamentsPerSample;
    const cost = r.totalBuyIn;
    const meanSim = r.stats.mean;
    const sdSim = r.stats.stdDev;
    const evMath = r.expectedProfit;
    const ci = (k: number) => ({
      lo: meanSim - k * sdSim,
      hi: meanSim + k * sdSim,
    });
    const [ci70, ci95, ci997] = INTERVAL_LINES.map(({ k }) => ci(k));
    const probLoss = 1 - r.stats.probProfit;
    const heavyTail = hasHeavyTail(r.stats);
    const sigmaError = sigmaRelativeError(r.stats);
    return {
      heavyTail,
      sdError: heavyTail && sigmaError != null ? formatSigmaError(sigmaError, numberLocaleTag(locale)) : "",
      N,
      cost,
      evMath,
      meanSim,
      sdSim,
      roiMath: cost > 0 ? evMath / cost : 0,
      roiSim: cost > 0 ? meanSim / cost : 0,
      ci70,
      ci95,
      ci997,
      ror50: r.stats.minBankrollRoR50pct,
      ror15: r.stats.minBankrollRoR15pct,
      ror5: r.stats.minBankrollRoR5pct,
      ror1: r.stats.minBankrollRoR1pct,
      ror5Gauss: r.stats.minBankrollRoR5pctGaussian,
      ror1Gauss: r.stats.minBankrollRoR1pctGaussian,
      probLoss,
      neverBelow: r.stats.neverBelowZeroFrac,
    };
  };

  const rows = cols.map((c) => ({ ...c, data: buildRows(c.res) }));

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="flex flex-col gap-1">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--color-fg-dim)]">
        {title}
      </div>
      <div className="grid grid-cols-1 gap-1 font-mono text-[11px]">{children}</div>
    </div>
  );
  const Line = ({ k, v, note }: { k: string; v: string; note?: string }) => (
    <div className="flex justify-between gap-3">
      <span className="text-[color:var(--color-fg-dim)]">
        {k}
        {note && <span className="ml-1 text-[color:var(--c-warn-label)]">· {note}</span>}
      </span>
      <span className="tabular-nums text-[color:var(--color-fg)]">{v}</span>
    </div>
  );

  return (
    <Card className="p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <div className="text-xs font-semibold uppercase tracking-wider text-[color:var(--color-fg-dim)]">
          {t("section.primedopeReport")}
        </div>
        <div className="text-[10px] text-[color:var(--color-fg-dim)]">
          {t("pd.report.subtitle")}
        </div>
      </div>
      <div className={`grid gap-5 ${rows.length === 2 ? "lg:grid-cols-2" : "grid-cols-1"}`}>
        {rows.map((col) => (
          <div key={col.label} className="flex flex-col gap-3 rounded-lg border border-[color:var(--color-border)]/50 bg-[color:var(--color-bg-elev-2)]/30 p-3">
            <div className="flex items-center gap-2">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ background: col.tone }}
              />
              <span className="text-xs font-semibold uppercase tracking-wider text-[color:var(--color-fg)]">
                {col.label}
              </span>
            </div>
            <Section title={t("pd.report.returns")}>
              <Line k={t("pd.report.tournaments")} v={col.data.N.toLocaleString(numberLocale)} />
              <Line k={t("pd.report.samples")} v={col.res.samples.toLocaleString(numberLocale)} />
              <Line k={t("pd.report.buyIns")} v={fmt$(col.data.cost)} />
              <Line k={t(tiltActive ? "pd.report.expectedProfit.beforeTilt" : "pd.report.expectedProfit")} v={fmt$(col.data.evMath)} />
              <Line k={t("pd.report.mean")} v={fmt$(col.data.meanSim)} />
              <Line k={t("pd.report.expectedRoi")} v={fmtPct(col.data.roiMath)} />
              <Line k={t("pd.report.realizedRoi")} v={fmtPct(col.data.roiSim)} />
              <Line
                k={t("pd.report.stdDev")}
                v={`${fmt$(col.data.sdSim)}${col.data.sdError ? ` ${col.data.sdError}` : ""}`}
              />
            </Section>
            <Section title={t("pd.report.intervals")}>
              {INTERVAL_LINES.map(({ coverage, k, key }) => (
                <Line
                  key={coverage}
                  k={fmt(t("pd.report.intervalLine"), {
                    coverage,
                    k: k.toLocaleString(numberLocale, { maximumFractionDigits: 2 }),
                  })}
                  v={`${fmt$(col.data[key].lo)} – ${fmt$(col.data[key].hi)}`}
                />
              ))}
            </Section>
            <Section title={t("pd.report.bankroll")}>
              <Line k={t("pd.report.ror50")} v={minimumBankroll(col.data.ror50)} />
              <Line k={t("pd.report.ror15")} v={minimumBankroll(col.data.ror15)} />
              <Line k={t("pd.report.ror5")} v={minimumBankroll(col.data.ror5)} />
              <Line k={t("pd.report.ror1")} v={minimumBankroll(col.data.ror1)} />
              <Line
                k={t("pd.report.ror5Gaussian")}
                v={minimumBankroll(col.data.ror5Gauss)}
                note={col.data.heavyTail ? t("pd.report.heavyTail") : undefined}
              />
              <Line
                k={t("pd.report.ror1Gaussian")}
                v={minimumBankroll(col.data.ror1Gauss)}
                note={col.data.heavyTail ? t("pd.report.heavyTail") : undefined}
              />
              <Line
                k={t("pd.report.neverBelow")}
                v={`${Math.round(col.data.neverBelow * col.res.samples)} / ${col.res.samples.toLocaleString(numberLocale)}`}
              />
              <Line
                k={withPlural(t("pd.report.probLoss"), locale, col.data.N, "tournament").replace(
                  "{n}",
                  col.data.N.toLocaleString(numberLocale),
                )}
                v={fmtPct(col.data.probLoss)}
              />
            </Section>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function buildPrimedopeCheatSheet(
  schedule: TournamentRow[],
  scheduleRepeats: number,
  locale: "en" | "ru",
  usePdPayouts: boolean,
): string {
  const r = schedule[0];
  const totalTourneys = Math.round(
    schedule.reduce((acc, row) => acc + row.count, 0) * scheduleRepeats,
  );
  // The places the PrimeDope pass actually paid: PD's own 15% curve while
  // "PD payouts" is on, the row's table otherwise, on the field it compiles.
  const field = Math.max(1, Math.floor(r.players * Math.max(1, r.lateRegMultiplier ?? 1)));
  const paid = getPayoutTable(
    usePdPayouts ? "mtt-primedope" : r.payoutStructure,
    field,
    r.customPayouts,
  ).filter((share) => share > 0).length;
  const paidPct = ((100 * paid) / field).toFixed(1);
  const lines =
    locale === "ru"
      ? [
          `# Введи в PrimeDope вручную:`,
          `Number of tournaments: ${totalTourneys}`,
          `Buy-in: $${r.buyIn}`,
          `Rake: ${(r.rake * 100).toFixed(1)}%`,
          `Field size: ${field}`,
          `ROI: ${(r.roi * 100).toFixed(1)}%`,
          `Places paid: ${paid} (~${paidPct}% поля)`,
          ``,
          schedule.length > 1
            ? `⚠ В расписании ${schedule.length} строк — PrimeDope умеет только одну. Бай-ин, рейк, поле и ROI взяты из первой строки (${r.label ?? r.id}); число турниров — сумма по всем ${schedule.length} строкам (${totalTourneys}).`
            : ``,
        ]
      : [
          `# Paste into PrimeDope manually:`,
          `Number of tournaments: ${totalTourneys}`,
          `Buy-in: $${r.buyIn}`,
          `Rake: ${(r.rake * 100).toFixed(1)}%`,
          `Field size: ${field}`,
          `ROI: ${(r.roi * 100).toFixed(1)}%`,
          `Places paid: ${paid} (~${paidPct}% of field)`,
          ``,
          schedule.length > 1
            ? `⚠ Your schedule has ${schedule.length} rows — PrimeDope only handles one. Buy-in, rake, field size and ROI are the first row's (${r.label ?? r.id}); the tournament count is the total across all ${schedule.length} rows (${totalTourneys}).`
            : ``,
        ];
  return lines.filter(Boolean).join("\n");
}

export function PdCompareToggles({
  usePdPayouts,
  onUsePdPayoutsChange,
  usePdFinishModel,
  onUsePdFinishModelChange,
  usePdRakeMath,
  onUsePdRakeMathChange,
  pdOverrideStatus,
  pdOverrideProgress,
}: {
  usePdPayouts: boolean;
  onUsePdPayoutsChange?: (v: boolean) => void;
  usePdFinishModel: boolean;
  onUsePdFinishModelChange?: (v: boolean) => void;
  usePdRakeMath: boolean;
  onUsePdRakeMathChange?: (v: boolean) => void;
  pdOverrideStatus?: "idle" | "running" | "done" | "error";
  pdOverrideProgress?: number;
}) {
  const t = useT();
  const row = (
    checked: boolean,
    onChange: ((v: boolean) => void) | undefined,
    labelKey: DictKey,
    hintKey: DictKey,
  ) =>
    onChange ? (
      <div className="flex items-center gap-1">
        <label className="flex cursor-pointer items-center gap-1 text-[10px] text-[color:var(--color-fg-muted)]">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            className="h-3 w-3 accent-[color:var(--color-accent)]"
          />
          <span>{t(labelKey)}</span>
        </label>
        <InfoTooltip content={t(hintKey)} />
      </div>
    ) : null;
  return (
    <div className="flex items-center gap-2">
      {row(
        usePdPayouts,
        onUsePdPayoutsChange,
        "chart.trajectory.pdPayouts",
        "chart.trajectory.pdPayouts.hint",
      )}
      {row(
        usePdFinishModel,
        onUsePdFinishModelChange,
        "chart.trajectory.pdFinishModel",
        "chart.trajectory.pdFinishModel.hint",
      )}
      {row(
        usePdRakeMath,
        onUsePdRakeMathChange,
        "chart.trajectory.pdRakeMath",
        "chart.trajectory.pdRakeMath.hint",
      )}
      {pdOverrideStatus === "running" && (
        <div className="h-1 w-16 overflow-hidden rounded-sm bg-[color:var(--color-bg-elev-2)]">
          <div
            className="h-full bg-[color:var(--color-accent)] transition-[width] duration-100"
            style={{
              width: `${Math.max(2, Math.min(100, (pdOverrideProgress ?? 0) * 100))}%`,
            }}
          />
        </div>
      )}
    </div>
  );
}

export function PrimedopeReproduceButton({
  schedule,
  scheduleRepeats,
  usePdPayouts,
}: {
  schedule: TournamentRow[];
  scheduleRepeats: number;
  usePdPayouts: boolean;
}) {
  const t = useT();
  const { locale } = useLocale();
  const [copied, setCopied] = useState(false);
  const handleClick = async () => {
    const cheat = buildPrimedopeCheatSheet(schedule, scheduleRepeats, locale, usePdPayouts);
    try {
      await navigator.clipboard.writeText(cheat);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore — still open the tab
    }
    window.open(
      "https://www.primedope.com/tournament-variance-calculator/",
      "_blank",
      "noopener,noreferrer",
    );
  };
  return (
    <button
      type="button"
      onClick={handleClick}
      title={t("pd.reproduce.hint")}
      className="inline-flex items-center gap-1 rounded border border-[color:var(--color-border)] bg-[color:var(--color-bg)] px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wider text-[color:var(--color-fg-dim)] hover:border-[color:var(--color-border-strong)] hover:text-[color:var(--color-fg)]"
    >
      <svg width="8" height="8" viewBox="0 0 24 24" fill="none">
        <path
          d="M14 3h7v7M10 14L21 3M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {copied ? t("pd.reproduce.copied") : t("pd.reproduce.label")}
    </button>
  );
}

export function CopyPdDiagButton({
  settings,
  schedule,
  scheduleRepeats,
  bankroll,
  result,
  pdChart,
  pdOverrideStatus,
  usePdPayouts,
  usePdFinishModel,
  usePdRakeMath,
}: {
  settings?: ControlsState;
  schedule: TournamentRow[];
  scheduleRepeats: number;
  bankroll: number;
  result: SimulationResult;
  pdChart: SimulationResult | null | undefined;
  pdOverrideStatus: "idle" | "running" | "done" | "error";
  usePdPayouts: boolean;
  usePdFinishModel: boolean;
  usePdRakeMath: boolean;
}) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const handleClick = async () => {
    const statSummary = summarizePdStats;
    const passes = pdDiagnosticPasses(result, pdChart);
    const dump = {
      timestamp: new Date().toISOString(),
      scheduleRepeats,
      bankroll,
      schedule: schedule.map((r) => ({
        players: r.players,
        buyIn: r.buyIn,
        rake: r.rake,
        roi: r.roi,
        payoutStructure: r.payoutStructure,
        count: r.count,
        bountyFraction: r.bountyFraction,
      })),
      pdFlagsFromProps: {
        usePdPayouts,
        usePdFinishModel,
        usePdRakeMath,
      },
      settingsPdFlags: settings
        ? {
            usePrimedopePayouts: settings.usePrimedopePayouts,
            usePrimedopeFinishModel: settings.usePrimedopeFinishModel,
            usePrimedopeRakeMath: settings.usePrimedopeRakeMath,
            compareEnabled: settings.compareEnabled,
            compareMode: settings.compareMode,
            modelPresetId: settings.modelPresetId,
            samples: settings.samples,
            seed: settings.seed,
          }
        : null,
      pdOverrideStatus,
      primary: statSummary(result),
      pdPane: statSummary(passes.pd),
      ourPane: statSummary(passes.ours),
      comparisonPresent: !!result.comparison,
      pdOverrideVsComparison:
        pdChart && result.comparison
          ? pdChart === result.comparison
            ? "same-as-result.comparison"
            : "pdOverrideResult-different-from-result.comparison"
          : null,
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(dump, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* noop */
    }
  };
  return (
    <button
      type="button"
      onClick={handleClick}
      title={t("pd.copyLogs.title")}
      className="inline-flex items-center gap-1.5 rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-bg)] px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-[color:var(--color-fg-muted)] hover:border-[color:var(--color-border-strong)] hover:text-[color:var(--color-fg)]"
    >
      {t(copied ? "pd.copyLogs.done" : "pd.copyLogs")}
    </button>
  );
}

export function PrimedopeDiff({
  primary,
  other,
  theirsLabel,
  title,
  subtitle,
  hasBounty,
  bankroll = 0,
  tiltActive = false,
}: {
  primary: SimulationResult;
  other: SimulationResult;
  theirsLabel?: string;
  title?: string;
  subtitle?: string;
  hasBounty?: boolean;
  bankroll?: number;
  tiltActive?: boolean;
}) {
  const t = useT();
  const { locale } = useLocale();
  const { money } = useMoneyFmt();
  const ours = primary.stats;
  const theirs = other.stats;
  const primaryLabel = t(primary.calibrationMode === "primedope-binary-itm" ? "pd.model.primedope" : "pd.model.alpha");
  const secondaryLabel = theirsLabel ?? t(other.calibrationMode === "primedope-binary-itm" ? "pd.model.primedope" : "pd.model.alpha");
  const tournaments = (value: number) => {
    const rounded = Math.round(value);
    return withPlural(t("pd.delta.tournaments"), locale, rounded, "tournament").replace(
      "{value}",
      String(rounded),
    );
  };
  const pctPp = (a: number, b: number) =>
    t("pd.delta.pp").replace("{value}", ((a - b) * 100).toFixed(2));
  const ratioPct = (a: number, b: number) => {
    const value = relativeDifferencePct(a, b);
    return value == null ? "—" : `${value.toFixed(1)} %`;
  };
  const diffMoney = (a: number, b: number) =>
    `${a - b >= 0 ? "+" : "−"}${money(Math.abs(a - b))}`;
  const rows: {
    label: string;
    ours: string;
    theirs: string;
    delta: string;
    highlight?: boolean;
  }[] = [
    {
      label: t(tiltActive ? "pd.row.evBeforeTilt" : "pd.row.ev"),
      ours: money(primary.expectedProfit),
      theirs: money(other.expectedProfit),
      delta: diffMoney(primary.expectedProfit, other.expectedProfit),
      highlight: !tiltActive,
    },
    ...(tiltActive
      ? [{
          label: t("pd.row.mean"),
          ours: money(ours.mean),
          theirs: money(theirs.mean),
          delta: diffMoney(ours.mean, theirs.mean),
          highlight: true,
        }]
      : []),
    {
      label: hasBounty ? t("pd.row.itm.cash") : t("pd.row.itm"),
      ours: pct(ours.itmRate),
      theirs: pct(theirs.itmRate),
      delta: pctPp(ours.itmRate, theirs.itmRate),
    },
    {
      label: t("pd.row.pprofit"),
      ours: pct(ours.probProfit),
      theirs: pct(theirs.probProfit),
      delta: pctPp(ours.probProfit, theirs.probProfit),
    },
    {
      label: t("pd.row.dd"),
      ours: money(ours.maxDrawdownMean),
      theirs: money(theirs.maxDrawdownMean),
      delta: ratioPct(ours.maxDrawdownMean, theirs.maxDrawdownMean),
    },
    {
      label: t("pd.row.ddWorst"),
      ours: money(ours.maxDrawdownWorst),
      theirs: money(theirs.maxDrawdownWorst),
      delta: diffMoney(ours.maxDrawdownWorst, theirs.maxDrawdownWorst),
    },
    {
      label: t("pd.row.longestBE"),
      ours: tournaments(ours.longestBreakevenMean),
      theirs: tournaments(theirs.longestBreakevenMean),
      delta: tournaments(ours.longestBreakevenMean - theirs.longestBreakevenMean),
    },
    {
      label: t("pd.row.var95"),
      ours: money(ours.p05),
      theirs: money(theirs.p05),
      delta: diffMoney(ours.p05, theirs.p05),
    },
    {
      label: t("pd.row.cvar"),
      ours: money(ours.cvar95),
      theirs: money(theirs.cvar95),
      delta: ratioPct(ours.cvar95, theirs.cvar95),
    },
    {
      label: t("pd.row.cvar99"),
      ours: money(ours.cvar99),
      theirs: money(theirs.cvar99),
      delta: ratioPct(ours.cvar99, theirs.cvar99),
    },
    {
      label: t("pd.row.worstRun"),
      ours: money(ours.min),
      theirs: money(theirs.min),
      delta: diffMoney(ours.min, theirs.min),
    },
    {
      label: t("pd.row.bestRun"),
      ours: money(ours.max),
      theirs: money(theirs.max),
      delta: diffMoney(ours.max, theirs.max),
    },
    {
      label: t("pd.row.ror"),
      ours: bankroll > 0 ? pct(ours.riskOfRuin) : "—",
      theirs: bankroll > 0 ? pct(theirs.riskOfRuin) : "—",
      delta: bankroll > 0 ? pctPp(ours.riskOfRuin, theirs.riskOfRuin) : t("stat.bankrollOff"),
    },
  ];
  return (
    <Card className="p-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div className="text-sm font-semibold text-[color:var(--color-fg)]">
            {title ?? t("pd.title")}
          </div>
          <div className="text-xs text-[color:var(--color-fg-dim)]">
            {subtitle ?? t("pd.subtitle")}
          </div>
        </div>
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider">
          <span className="flex items-center gap-1 text-[color:var(--color-fg-muted)]">
            <span className="inline-block h-1.5 w-3 rounded-sm bg-[#34d399]" />{" "}
            {primaryLabel}
          </span>
          <span className="flex items-center gap-1 text-[color:var(--color-fg-muted)]">
            <span className="inline-block h-1.5 w-3 rounded-sm bg-[#60a5fa]" />{" "}
            {secondaryLabel}
          </span>
        </div>
      </div>
      <div className="mb-3 rounded border border-[color:var(--color-accent)]/30 bg-[color:var(--color-accent)]/6 px-3 py-2 text-[11px] leading-relaxed">
        <div className="font-semibold text-[color:var(--color-accent)]">
          {t("pd.evDelta.title")}
        </div>
        <div className="mt-0.5 text-[color:var(--color-fg-muted)]">
          {t("pd.evDelta.body")}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-[color:var(--color-border)] text-[10px] uppercase tracking-wider text-[color:var(--color-fg-dim)]">
              <th className="py-2 text-left font-medium">{t("pd.metric")}</th>
              <th className="py-2 text-right font-medium">{primaryLabel}</th>
              <th className="py-2 text-right font-medium">{secondaryLabel}</th>
              <th className="py-2 text-right font-medium">{t("pd.delta")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.label}
                className={
                  r.highlight
                    ? "border-b border-[color:var(--color-border)] bg-[color:var(--color-accent)]/8"
                    : "border-b border-[color:var(--color-border)]/60 last:border-b-0"
                }
              >
                <td
                  className={
                    r.highlight
                      ? "py-2.5 font-semibold text-[color:var(--color-fg)]"
                      : "py-2 text-[color:var(--color-fg-muted)]"
                  }
                >
                  {r.label}
                </td>
                <td className="py-2 text-right font-semibold tabular-nums text-[color:var(--color-fg)]">
                  {r.ours}
                </td>
                <td className="py-2 text-right tabular-nums text-[color:var(--c-pd-theirs-fg)]">
                  {r.theirs}
                </td>
                <td
                  className={
                    r.highlight
                      ? "py-2 text-right font-semibold tabular-nums text-[color:var(--color-accent)]"
                      : "py-2 text-right tabular-nums text-[color:var(--color-fg-muted)]"
                  }
                >
                  {r.delta}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {hasBounty && (
        <div className="mt-3 rounded border border-[color:var(--color-border)]/60 bg-[color:var(--color-bg-elev)]/40 px-3 py-2 text-[11px] leading-relaxed text-[color:var(--color-fg-muted)]">
          {t("pd.row.itm.cashNote")}
        </div>
      )}
    </Card>
  );
}
