# WISDOM — tournament-variance-sim

Living project memory for fresh agents and reviewers.

Read this file before touching code, running audits, or trusting older reports.
If this file and the tree disagree, the tree wins — then update this file.

## What This File Is For

This project has accumulated a lot of context in agent loops, reviews, refits,
and release-prep sessions. The biggest failures were usually not algorithmic;
they were stale assumptions:

- reviewing an old diff against a new tree;
- repeating a finding that had already been fixed;
- trusting a report instead of `git status`;
- treating a local dirty worktree as if it were the committed product;
- calling a fit "good enough" without checking its runtime policy.

Use this file as a guardrail against those mistakes.

## First Principles

1. Reality beats reports.
2. Code beats docs.
3. Product behavior beats pretty math.
4. Clean HEAD and dirty worktree are different audit targets.
5. Point estimate and numeric band are different promises.

## The Project's Hard Contracts

- Determinism is sacred: `SimulationInput + seed -> byte-identical SimulationResult`.
- No random/time side channels in the engine modules: everything in `src/lib/sim/` except `useSimulation.ts`, `useResulthubLookup.ts` and `resulthubLookup.ts`, and only those two `use*.ts` files import React (`engineSourcePurity.test.ts` pins both lists; "the whole folder" and "the only React file" were never true).
- No allocations inside inner loops.
- i18n is type-enforced; every user-visible string needs both `en` and `ru`.
- Cleanup is its own commit. Do not hide feature work inside cleanup.

## Convergence / Sigma Wisdom

This area produced the most false confidence. Remember:

- Every numeric band must have an explicit box: the grid it was measured on.
- Runtime policy must know when it leaves that box.
- If the point is acceptable but the band is not, hide the band.
- "Looks close on average" is not enough if the UI exposes bad grid edges.
- Residuals on sigma are not the user-facing error directly; k-style quantities
  can magnify them.

### Current mental model

- Exact schedule mode is point-first and schedule-aware.
- All four single-format planning cards (freeze, PKO, Mystery, Battle Royale)
  take their point σ from `formatRuntimeSigma`: the format's default one-row
  schedule, built the way the editor builds it (`applyGameType` +
  `applyItmTarget`) and compiled by the engine. The ConvergenceChart chips and
  the prove-edge card call the same function, and a test ties both to
  `buildExactBreakdown` of that row. Do not add a hand-built synthetic row
  to a card: the old BR chip used a $50 buy-in (so the engine picked the $25
  envelope table, 5.8 BI vs 7.8) and the old Mystery chip added a PKO
  head-size channel the editor's row does not have, and nothing noticed for
  months.
- The band around that point is the gap between the analytic σ and the engine's
  own Monte Carlo, measured by `scripts/fit_runtime_sigma_bands.ts` and kept in
  `runtimeSigmaBands.ts` (resid per format and the box it holds on; a test pins it
  to `scripts/fit_runtime_sigma_bands.json`). The chips, the prove-edge card and
  schedule mode all read that one number. The earlier constants (freeze ±50 % /
  ±6 %, PKO ±11 %, Mystery ±3 % / ±13 %, BR ±10 %) belonged to closed-form
  surfaces that no longer feed the cards; do not bring them back. The gap itself is small (under 1 % for freeze, PKO and Mystery over the whole slider
  range; all four formats were re-measured on the current engine on 19 November 2026, every
  freeze, PKO and Mystery cell at an SE of 0.5 % or less), so the band is mostly 2 SE of
  Monte-Carlo noise: 2 % for each of the three. BR's 7 % is noise-limited (the 10 000x
  envelope leaves an SE of 0.6-1.2 % at 4 G tournaments per cell, and about 6 h of CPU would
  be needed for 0.5 %). It is the band rule applied to a 3.4-SE dip in one cell (ROI -20 %:
  -3.93 % ± 1.17 %, a Poisson shortfall of jackpot envelopes; the next 4 G tournaments of
  the same seed read +0.02 % ± 1.12 %), not a measured error. Do not top up only the cell
  that sets the band: choosing cells by their gap biases the maximum low. The band does not
  cover the gap between the model and real play, and the footnotes say so.
- Battle Royale KO EV split centres on the row's configured `bountyFraction`
  baseline: centre cash = total - clampBountyMean(defaultBountyMean, total),
  about 54 % cash at the default share. `compileEntry.ts`, `previewRowStats.ts`
  and `validation.ts` compute it identically; change all three together and
  do not resurrect a 50/50 centre in any of them. Since the fixed-ITM floor
  yields to the ROI, the centre sets only the cash/KO split, never the verdict
  (a 0.5 x total gate and the engine agreed on all 221 760 scanned BR rows),
  but a different centre still splits cash and KO differently in validation
  than in the engine.
- The closed-form surfaces (`SIGMA_ROI_*`, `evalSigma`, `SIGMA_COEF_BY_FORMAT`) live in
  `scripts/lib/sigmaSurfaces.ts` and nothing under `src/` reads them
  (`scripts/lib/sigmaSurfaces.test.ts` scans `src/` and fails on an import, a definition or
  an `evalSigma` call); their `resid` is their own error against their own grid, not a
  card's band.
- `SIGMA_ROI_MYSTERY` and `scripts/fit_beta_mystery.json` were refitted on 19 November 2026
  from a grid read off the compile (`resweep_sigma.ts FORMAT=mystery`, per-KO log-variance
  2.0). The grid before that had been sampled at 2.4, because the old Monte-Carlo recipe
  added a 0.4 PKO head-size term (`pkoHeadVar`, a row field that no longer exists), and it
  read 1.00-1.16x the compile. On its own row (`mystery-realdata-linear`, bounty share 0.5) the refitted surface
  reads 0.944x, 1.007x and 1.032x the compile at field 100 / ROI 0, 1000 / +20 % and
  5000 / +30 %. Its resid is 14 % (leave-one-cell-out p95 13.05 %), well over the 2 % of the
  runtime band, and it reads up to 35 % high at fields 50-64, ROI +80 %. It has no
  bounty-share input, so it is 1.098x at field 300 / ROI +10 % / share 0.3 and 0.924x at
  1000 / -10 % / share 0.7.
  It reaches no number a user sees: the chips, the prove-edge card and schedule mode read
  `formatRuntimeSigma`, and `computeConvergenceRows` takes `sigmaBands` as a required input
  (from `buildRuntimeSigmaBands`, `buildOceanKoSigmaBand` or the schedule's breakdown) and
  prints a dash for a tab or weighted Mix component without one; it never estimates a σ
  itself. Its readers are `scripts/probe_afs_ceiling.ts` and `scripts/surface_vs_card_gap.ts` (both
  through `SIGMA_COEF_BY_FORMAT`), plus `scripts/lib/sigmaSurfaces.test.ts`;
  `scripts/xval_mystery.ts` keeps its own copy of the old coefficients. Do not wire it to a card: it is fitted to another finish model than the card's row and
  misses its own grid by 13 % at p95. scripts/lib/sigmaSurfaces.test.ts (run by the main suite) compares every stored grid cell
  with the compile (1 %), so the grid cannot go stale silently again.
- A card's σ is only as honest as the ITM it assumes. The run path pins every
  row's ITM (`applyItmTarget`: the payout table's paid share unless the row or
  the global target says otherwise); a free-α row gives 3-5% lower σ (Mystery
  field 1000, ROI +10%: 6.03 vs 6.33 BI). The global target (run settings,
  `itmGlobalEnabled` / `itmGlobalPct`) reaches the cards through
  `VolumePlanningPanel` (a required prop at every layer, so a new call site
  cannot forget it); at 18.7 % it moves σ by -7 % / -25 % / -13 % for freeze /
  PKO / Mystery at field 1000, ROI +10 %. A BR row carries its own ITM, so the
  target does not touch it.

### Policy taxonomy to remember

Convergence warning reasons are not binary anymore. Verify current code, but the
important concept is:

- `outside-fit-box`

Older reason names such as `contains-mystery` / `contains-mystery-royale` were
real at the time, but current policy collapses unsafe bands into
`outside-fit-box`.

Do not resurrect older review text that assumed the previous multi-reason
taxonomy without re-checking `convergencePolicy.ts`.

## Stale Findings To Re-Verify Before Repeating

Several findings were true once and then got fixed. Never repeat them from
memory without reopening the file:

1. `inferRowFormat` misrouting plain Mystery into Battle Royale.
2. `normalizeBrMrConsistency` letting BR payout override explicit `gameType`.
3. Convergence copy claiming Battle Royale still had an honest numeric band.
4. `ResultsView.tsx` depending on an untracked `trajectoryHitTest.ts`.

All four existed in real history. None should be cited again without checking
the current tree.

## Audit Workflow That Actually Works Here

When asked "what is the state of the project?", do this in order:

1. `git status --short --branch`
2. `git branch -vv`
3. `git log --oneline -10`
4. Separate:
   - committed stack vs upstream;
   - current dirty worktree;
   - untracked files that tracked files already import.
5. Run the real gates:
   - `npx tsc --noEmit`
   - `npx tsc -p tsconfig.scripts.json` (the main config excludes `scripts/`; eslint
     ignores it too, so before this config a renamed field broke nine scripts unseen)
   - `npm test` or `./node_modules/.bin/vitest run`
   - `npm run build` (prefer `--webpack` when detached-worktree/Turbopack
     symlink issues muddy the signal)
   - `npx knip`

Never merge those layers into one verdict.

## Commit Hygiene Lessons

The most common local debt pattern here is not broken runtime code; it is
tracked files depending on untracked helpers/tests.

Recent recurring examples:

- tracked cash UI/engine files importing `cashInput.ts` before the file was
  added to git;
- tracked UI files importing shared row-label helpers before the helper was
  staged.

When you see this pattern, call it what it is: packaging/staging debt, not a
logic bug.

## Branch / Process Wisdom

`main` is prod and takes work through PRs; `dev` is an optional integration
branch, not a rule. It has lagged and diverged from `main`, and a clone may have no
local `dev`. The docs no longer prescribe `dev >= main` or `git merge --ff-only dev`
(the command aborts without a local `dev`); check with `git fetch` and
`git log origin/main..origin/dev` / `git log origin/dev..origin/main`. Treat branch
topology as a fact to verify, not a law to assume, and never force-push to restore
an invariant.

If `AGENTS.md`, `BACKLOG.md`, and `git branch -vv` disagree about the active
branch or promotion path:

- cite the mismatch;
- treat it as process debt;
- do not infer product breakage from it automatically.

## Docs Hygiene Wisdom

`BACKLOG.md` is operational truth only if someone keeps it current.

Common stale-doc patterns here:

- header says active branch is `dev` while work happens on `main`;
- cleanup section still says `knip clean` after new unused exports appear;
- shipping notes describe an older convergence policy than current code.

So: use docs for orientation, not proof.

## What Counts As Real Tech Debt Here

Usually real debt falls into one of four buckets:

1. **Packaging debt** — tracked imports rely on untracked files.
2. **Dead-code debt** — `knip` reports exports nobody actually uses.
3. **Process debt** — branch/docs policy no longer matches reality.
4. **Model-policy debt** — math and UI promise drift apart.

Not every dirty worktree is debt; sometimes it is just active feature work.
The question is whether the current state is misleading, fragile, or expensive
to safely continue from.

## Stale Copy Trap

`src/components/results/ResultsPanels.tsx` (`OurModelWeaknessCard` and
`PrimeDopeWeaknessCard`) has hard-coded Russian explanatory text — not i18n
keyed, not type-enforced. Nothing in the build will catch when a recent
commit closes a gap that the card still claims is open.

Whenever you touch convergence policy, schedule-mode bands, or path-metric
inclusion (BR leaderboard, rakeback, etc.), re-read both cards and update
the wording in the same change. Treat these cards the same way you'd treat
docs that drift: code wins, fix the copy.

Recent examples that drifted before being caught: the SCHEDULE block
claiming schedule-mode is point-only after `99c5f2d` already shipped a
banded mode; the PATHS block claiming BR leaderboard hadn't been folded
into trajectory after `43ff237` did exactly that.

## Shelled-ITM Calibration Order

In `calibrateShelledItm` (`finishModel.ts`) a repair of the pmf, such as spreading the
free-band mass the model could not place, runs AFTER the equilibrium first-place retry.
Before it, the retry reads a different `shells.first` and inputs that pass today change
bit-wise: the engine compile, the preview and `validateSchedule` all call it.

The first-place floor gives way to the cash target and never decides what a row can
reach. It runs only when the natural solution hits its cash target: T - tol(T) <= Wn <=
max(T, maxCashWinnings) + tol (tol = targetEvTolerance). A natural solution that misses
already pays the most (the least) its model can at this ITM and these locks, and is
returned untouched, pmf and all; the floor lifting it made Run accept ROIs the model
cannot pay and broke the verdict into several stretches along ROI. Uniform and no-data
Empirical (`ignoresTarget`) never get the floor. Where the floor runs, at and above the
no-skill cash winnings (`eqW`), where the natural P(1st) is under 1/N, the code solves
with first locked at 1/N and returns that solve unchanged only when it pays inside
[min(Wn, T), max(Wn, T, maxCashWinnings)] x (1 -/+ FIRST_PLACE_EV_SLACK) (Wn the natural
cash winnings after the unplacedFreeMass repair, T the cash target): the byte-identity
guarantee for untilted rows at or above break-even without a top-3 lock, pinned in
`finishModel.test.ts`. Otherwise it MIXES the natural pmf with a first-place-locked one. The old one-step switch moved σ by
4-56 % at ROI = -rake/(1+rake) on rows pinned above the paid share (516 of 936 scanned
configurations; 0 after). Rules that keep it working:

- The share without a top-heavy tilt is the least that lifts P(1st) to the floor,
  `(floor - P1nat) / (q - P1nat)`, with q the locked solution's P(1st) (1/N unless it
  slid) and `firstPlaceFloor` ramping from 0 at 0.9 x eqW (`FIRST_PLACE_FLOOR_BAND`) to 1/N
  at eqW, so P(1st) = max(P1nat, min(floor, q)). This needs no fade only because, at bias
  0, the locked solution equals the natural one wherever their P(1st) meet. Under a top-3
  lock that holds only because the floor's own solves pass `floorSolve`: their 2nd and 3rd
  stay free (shaped by α) inside the top-3 lock, where a typed first-place lock splits the
  rest evenly (the even split jumped 0.43/N where P1nat crossed 1/N, and up to 2.8/N where a
  slid lock crossed P1nat). Do not drop the flag, and do not pass it from compileEntry,
  validation or the preview: a typed lock keeps its even split. While the locked and natural
  solutions differ at equal P(1st), no share rule is continuous, monotone and keeps the
  whole floor: make the two solutions meet instead of fading between them.
- A 1/N solution that pays outside the window sits at an end of its α range, where the
  solution is affine in the first-place lock. One extra solve gives the line (the lock at
  the other end of its range: 0 when it overpays, min(ITM, top-3 lock, FT lock) when it
  underpays, with a target of 0 or Infinity pinning α at the same end); the lock slides to
  the window edge exactly and replaces the 1/N solution in the mixture. Under a tilt its
  share is ramp x fade times min(r, 1/r), r = (q - P1nat) / (1/N - P1nat), and 0 once q
  passes P1nat. Do not cap the mixture at the target instead: the share then falls to 0
  where the overpayment starts (the old 0.40/N cliff).
- With `itmTopHeavyBias` != 0 the two solutions differ below first place even at equal
  P(1st): locking first moves the tilt's top onto 2nd (`applyItmTopHeavyToFreeBand` ranks
  inside `freeIndices`). So the tilted share is ramp x fade: the floor's ramp (floor x N)
  times a fade over the natural P(1st) from 1/N to 1.1/N (`FIRST_PLACE_LOCK_FADE`). It is 1
  where the full lock applies, 0 at the band's onset and past the fade, and a product of
  two continuous factors in between. Returning the natural solution from P1nat = 1/N on
  stepped σ by up to 14.3 % above break-even (Mystery 18, ITM 25 %, tilt -1, at ROI +28.6
  %). Do not re-lock first place at a ramped value either: that jumped wherever the lock
  started (Mystery 30, tilt +1: σ 1319 -> 3189 at one ROI).
- A top-3 or final-table lock typed below 1/N switches the floor off (`floorFitsLocks`):
  the floor used to lift P(top 3) to 1/N and leave 2nd and 3rd with nothing, above
  break-even too.
- The mixture's cash winnings stay inside the window above: a validated non-bounty row
  whose natural solution is on target pays its target to 1e-9 (the typed ROI is the
  contract, the floor a preference), a natural solution off target keeps its whole pmf because the floor does not run on it, and a bounty row's cash side may rise to the total less the KO EV asked for, with the KO
  residual closing the total: settleBountyAgainstPool hands every solve its cap
  (`solve(target, maxCashWinnings)`), `totalWinningsEV` for the plan's solve and the
  ceiling's search and less inside the KO floor's search. compileEntry, validation and
  previewRowStats forward that cap as `maxCashWinnings` whenever `bountyFraction > 0`; all
  three must forward it unchanged (validation.cashCap.test.ts pins it). The Battle Royale
  neutral solves deliberately pass nothing. Keep FIRST_PLACE_EV_SLACK at 1e-9: at 0,
  bisection noise slides on-target 1/N solutions and changes their bytes.
- The gate and the share read the natural P(1st) BEFORE the unplacedFreeMass repair; the
  mixture runs AFTER it. That keeps both the order above and continuity at eqW.
- While the natural solution hits its cash target, the pmf is continuous in the target
  (every swept spot over 0.005/N bisected to a slope), apart from `firstPlaceFloor`'s
  1e-9 snap at break-even. It steps where the natural solution's miss crosses the
  tolerance, because the floor stops there; every such step sat on the overpaying side,
  where the row turns blocked, so no runnable pmf jumps. Do not smooth it with a fade: a
  fade changes the bytes of on-target rows within tolerance of an α end.
- Run's verdict along ROI is one runnable interval: on 20 000 random Run-path
  configurations (72 M points) and four structured grids (322 M points) it equals the
  verdict with the floor switched off at every point. A row whose verdict breaks into
  stretches means the floor is lifting a natural solution that misses again.
- Byte grids must give Battle Royale rows a bounty share: validation.ts and compileEntry.ts
  run the BR neutral solve only when bountyFraction > 0, so a BR row without one is a
  freezeout on the BR table, and a 'no BR row changed' claim on such a grid is empty.
- The floor yields to the ROI, never the other way round. Rows above break-even whose 1/N
  solution missed the target at every α used to be blocked; they now run with P(1st) at
  the most the target allows (8 906 of 346 150 scan points). Rows whose natural solution
  itself misses by more than the tolerance stay blocked. Do not turn the floor into an EV
  fixer.

## Three Validation Layers

Inputs to the simulator pass through three independent guards. Don't
confuse them:

1. **`validateSchedule`** (`src/lib/sim/validation.ts`) — engine-blocking.
   Catches inputs the α-calibration physically can't satisfy (e.g. a
   fixed-ITM row whose pinned shells leave no room to hit the ROI). Run is
   gated on `feasibility.ok`.
2. **`getConvergenceBandPolicy`** (`src/lib/sim/convergencePolicy.ts`) —
   band-only. Suppresses the convergence numeric ±band when any sample
   sits outside the per-format fit-box. The point estimate stays.
3. **`checkInputSanity`** (`src/lib/sim/inputSanity.ts`) — soft warnings.
   Catches *internally inconsistent* inputs the engine would compute
   honestly but the user almost certainly didn't mean (PKO row with
   `bountyFraction = 0`, tilt with `gain ≠ 0` and `scale = 0`, empirical
   model with too few buckets, etc.). Never blocks a run.

When adding a new input field, decide which layer it belongs in. A new
"my edge is genuinely uncertain" handle goes in sanity if it has a
coherent dead-handle case. A new ROI calibration target may need
feasibility coverage. A new convergence channel needs its own fit-box and
residual coefficient before being band-eligible.

## Field-Size Range Is One Source

- `fieldVariants.ts` (`fieldVariantSizes`) is the only place that turns
  `fieldVariability` into field sizes. The engine compiles one entry per size,
  `validateSchedule` checks every size on both the pinned-ITM and the free-ITM
  branch (a small bucket can miss the ROI target while the nominal field, or
  the mixture's mean, is fine), and `computeRowStats` averages over them
  (`previewFieldMixture.ts`). compileSchedule emits at most one calibration warning per row; for a range it is the
  warning of the size that misses the most (validateSchedule's relativeGap rule, first size
  on ties) and carries that size in `fieldSize`. Do not quote the mixture's mean: sizes
  that miss in opposite directions average onto the target. expectedProfit still reads
  the mixture. Do not go back to flattening the variants'
  warnings (the PrimeDope pane listed a ranged row 3-5 times).
- computeRowStats normalizes its own row (normalizeGameTypeConsistency), as
  compileSchedule and validateSchedule do. A raw BR row with a range was
  previewed over 10-26 entrants, and a Mystery row left on the battle-royale
  table read σ 208.6 against the engine's 122.8. Do not drop the call because
  FinishPMFPreview already normalizes: scripts, tests and new callers pass raw
  rows.
  New code must not read `row.players` as "the field" of a range row.
- Under a uniform range the engine ignores `players`.
  `normalizeGameTypeConsistency` writes the range midpoint into the effective
  row, so the preview, payout card, equilibrium ITM default and validation agree
  with the engine, and the AFS input is read-only while a range is active.
- In basic mode the Advanced expander is disabled, so a ranged row that arrives
  by a preset or an old link has a read-only AFS with no editor. The tooltip says
  the range is advanced-only and the row prints the range it plays; there is no
  public route to edit or clear it (a product decision, not made here).
- A Battle Royale row carries no range (`normalizeBrMrConsistency` clears it).
  The editor hides the control and persistence drops it on reload, so a range
  left on the row made the session simulate 140-700 entrants where a share link
  played the real 18-max.

- A Field-size range row's mixed preview takes every place range from the one
  bucket nearest the mean (`mixTiers`). A tier that bucket lacks keeps its mixed
  shares and EV but carries `placesVary`, and the tooltip says the places depend
  on the field size; before, `restItm[28]` of a 258-entry field was printed next
  to a bubble at 19.
- "Fit closest inputs" (`chooseClosestFeasibilityFix`) tries the blocked row as it
  is, without its finish locks (and on bounty rows its ITM), without ITM and locks,
  and at the 16 % grinder ITM (not on bounty rows). A variant that fails at the
  typed ROI takes the ROI its walk reaches, moved to the edge of its window nearest
  the typed ROI. On a ranged row the walk looks for the one ROI every size can
  reach (a size that falls short caps the target, one that overshoots floors it);
  bounds that cross rule out that variant, not the row. It returns `kind: "none"`
  with the row untouched only when no variant passes, and the handlers say so in
  an alert. Since the first-place floor gives way to the target, no window ends
  just under break-even, so the walk needs no probe there (none passed on 597 906
  blocked rows). page.tsx fits only the clicked row and reuses that fit inside the
  setSchedule updater; Fit all caches its fits per row object (a fit can take
  seconds on a big range).
- RowFeasibilityIssue.cause is set by the validateSchedule branch that blocks the
  row (locks that contradict each other, an ITM no shape pays the ROI at, locks
  that leave no shape paying it, a bounty pool too small, a model that cannot be
  tuned to it). pinned-shells is reported only when the worst size, the one the
  issue names, passes without its locks; do not run that recheck at row.players,
  the range midpoint. fieldSize is an attribute of a ranged issue, not a cause. Do
  not go back to one 'locked shells' sentence for every blocked row.
  CompiledEntry.bountyPoolCut is settled.poolCut; validateSchedule's free-ITM
  branch reads it to tell bounty-pool from model saturation, and it must not steer
  what a run samples.

## Calibration Targets, Tolerances And The Worker Cache

- `calibrateShelledItm` is the one place that says whether a pinned-ITM row hit
  its cash target (`feasible`); validation, the Shape panel and the one-click
  fix all read it. A model with no α to move (uniform, empirical) reports
  `feasible` from its locks only and `supportsTargetRoi: false`, because the free
  band lands wherever the shape puts it. Before, any ROI but the flat-equilibrium
  one blocked Run on those two models, since `applyItmTarget` always fills an ITM.
- "On target" is a share of the target (`withinTargetEv`, a thousandth), never an
  absolute dollar slack: `$0.001` was 9% of a `$0.01` ticket and 0.005% of a
  `$20` one, and the strict `1e-6` check at an α bound blocked a row the engine
  hit to 1.3e-4. The cash-target floor follows the ticket too
  (`cashTargetFloor`: `$0.01` from a `$10` ticket up, lower below), so a `$0.01`
  buy-in at -50% pays -50% instead of -9%. The floor and tolerance are mirrored in
  `compileEntry`, `validation` and `previewRowStats`; change all three together.
- A row with no `gameType` compiles, previews and validates as the type
  `inferGameType` gives (the engine used to read the raw field and play a legacy
  Mystery row with PKO bounty weights: σ 13% and 27% lower in two repros).
- A worker keeps the last compiled schedule (`compileCache.ts`), keyed by the
  whole input plus the calibration mode, and the build clears it. Never narrow the
  key to "the fields compile reads": a field added later would be served stale.
  `compileCache.test.ts` runs the hot loop and the build over a shared compile; a
  new write into a compiled schedule must keep that test green.
- `count` is `max(1, floor(count))` everywhere the engine reads it; the editor,
  the CSV import and persistence hold the field to a whole number of 1 or more,
  so a count below 1 only comes from programmatic input.

## Persistence And Stored Rows

- An over-cap payload (more than `MAX_SCHEDULE_ROWS` rows, only possible from an
  older or hand-edited save) is truncated on read, and the autosave or the next
  preset save writes the truncated state back. `loadLocal` and `loadUserPresets`
  first keep the untouched original under `tvs:state-overcap-backup` and
  `tvs:user-preset-overcap-backup:<id>` (dropped with the preset). Nothing reads
  them back yet and the user is not told; a share link keeps no backup, and its
  hash is cleared at the first edit. Only the first 300 rows are validated, so a bad row
  past the cap no longer rejects the whole payload.
- A share link carries only the `#s=` hash: `buildShareUrl` clears the sender's
  query string, so a link copied from an `?admin=1` session does not switch the
  recipient into advanced mode.
- `alphaOverride` is clamped on read to `MANUAL_ALPHA_MIN`..`MAX` (-0.5..0.5,
  also what the number field accepts). A link with 10 compiled to a mean of
  5172 against 63.7 at neutral alpha.
- A lock written from the Shape panel stamps the effective ITM onto an auto row
  so `applyItmTarget` keeps the buckets. The page remembers the stamped value per
  row (memory only) and `reconcileLockItmStamp` removes the stamp with the last
  lock, but only while the raw ITM is still exactly that value; an ITM typed
  before or after stays. A stamp that outlives a wholesale schedule replacement
  with the same row id and the same ITM is the one case it can misfire.
- A stored explicit Mystery / Battle Royale row with no `mysteryBountyVariance`
  loads with 2.0 / 1.8, what `applyGameType` writes for the type, while the
  engine alone reads a missing value as 0 (and `inputSanity` warns about 0). That
  is a deliberate restore default, like `bountyFraction` 0.5 for PKO, pinned by
  `persistence.test.ts`; rows made in the app always carry the field. Changing it
  changes what an old save or link simulates, so it is a decision, not a cleanup.
- A state with no rows is damage, not a state: `isPersistedState` refuses it (the
  editor never removes the last row), and the page starts from its default. A
  `#s=` share hash that does not decode is cleared from the address bar and
  announced (`readShareHash`); a hash for any other purpose (`#changelog`) is not
  a share link. The page does not listen for `hashchange`, so a link pasted into
  an open tab is not imported until a reload.
- An opened share link is not autosaved until the first real edit (`openedLink.ts`):
  the visitor's own saved schedule stays, and the `#s=` hash stays too, so a reload
  opens the link again. The first edit saves the state and then clears that link's own
  hash: a refused write keeps it, a second link pasted into the tab stays, and Back to
  the edited link clears it again.
  Clearing the hash at load instead makes a reload swap the link for the visitor's own
  state. A new seed and the app's own Battle Royale ITM target are not edits, and a
  field must not write on focus or blur without typing, or a click counts as one. The
  smoke case `share-link-keeps-own-schedule` walks the fields.
- Cash links (`#c=`) follow the same rule, the refused write, the second link and Back
  included, but the cash tab saves inside `setInput`, and its number fields and Run write
  unchanged values back on every blur and run. So the save compares contents
  (`openedCashLinkKey`, what the inputs would reload as, seed left out); "setInput was
  called" is not an edit. The smoke case `cash-link-keeps-own-settings` clicks through
  every field, takes a new seed and runs before it checks the storage.
- Opening a link switches to its tab, and that is saved as the visitor's `tvs:mode` at
  once, for both kinds: the hash goes with the first edit, so with the old tab still
  stored a reload would hide the edited state. A `#s=` link that does not decode leaves
  the tab alone; a broken `#c=` opens the cash tab, which carries its notice.
- There is no schedule CSV export here, only the import. The export button, and the
  bugs reported against it (lost bounty share and ITM, labels run as formulas), belong
  to the funfarm.pro and FF Study copies. This import refuses their 7-8 column rows
  and keeps the quotes of a quoted label.
- `saveLocal` / `saveUserPresets` return false on a refused write. Autosave
  failures raise a dismissible notice (`nextStorageNotice`), a refused preset
  save or import raises an alert; none of them used to say anything.
- A saved `compareMode: "random"` is read as `"primedope"`: the results draw only
  a PrimeDope pane, so the old twin pass cost 2x CPU for a pane nobody saw.

## Basic Mode Runs The Sanitized State

`sanitizeControlsForBasicMode` is what the run uses without the advanced switch,
so everything that judges the run reads it too: `previewModel`, validation, the
sanity warnings, the ETA and the memory hint use `effectiveResultsControls`, not
the raw controls. Before, a stored `custom` model (uniform, empirical) blocked
Run and drove "Fit closest" while the engine ran the naive model. `custom` is
advanced-only like the built-in profiles, and the simulation count is capped at
`BASIC_MODE_MAX_SAMPLES` (the default every scenario uses) because only the
advanced panel can lower it. The stored state is not rewritten, so switching
back to advanced restores it.

## Text From The User In A Template

A dict template filled with user text (row label, a worker's error message) goes
through `fmt` (`results/formatters.ts`), never `String.replace("{x}", text)`: a
string replacement reads `$$`, `$&`, `` $` `` and `$'` in the text, so a row named
"$$$ Mid" printed as "$$ Mid". Number-only placeholders are safe either way.

## Cash-Mode Release Wisdom

- `npm run smoke:cash` is now the canonical pre-release smoke for the advanced
  cash tab. It auto-detects a live local server when possible, otherwise tries
  to boot a temporary dev server, then writes screenshots and `report.json` to
  `scripts/smoke-out/cash-release/`.
- The useful cash edge-case is not just "does the page render?" but "does a
  disabled optional lens stay disabled after normalization, rerun, and
  persistence?" A real bug here let `hoursBlock` disappear from the input UI
  while silently reappearing in results as `EV / час`.
- For cash audits, test at least these four paths before making release claims:
  desktop default, desktop mixed-stakes with share renorm, desktop
  hourly-disabled, and mobile default with overflow check.
- If a cash smoke fails, inspect whether the problem is in UI state hydration,
  serialization, or engine snapshot normalization before blaming charts. This
  product already had one bug where first paint looked honest but `runSim()`
  rebuilt a default optional block underneath the user.
- Every cash result number goes through `makeCashFormat` / `useCashFormat`
  (`cash/cashFormat.ts`): grouping and decimal mark follow the UI language, the
  `BB` and `/h` suffixes and the "Run n" label come from `dict.ts`, and a negative
  that rounds to nothing prints `0`, never `-0` / `$-0`. A bare
  `toLocaleString(undefined, ...)` in the cash tab is the old browser-locale bug.
- `rake.enabled` off means rake and rakeback are not modelled (the engine zeroes
  both per row), so the Economics card and the mix bars drop the "Rake paid" and
  "RB earned" figures and say so (`cashRakeModelled`); a printed 0 read as "no
  rake". Winrate is used as entered.
- The cash tab's number fields step with ArrowUp/ArrowDown from the current value
  (`stepNumFieldValue`): the native step grid starts at `min`, so BB 1 became 1.01
  and SD 100 became 101. The spin buttons are hidden globally; a mouse wheel over a
  focused field still takes the native, min-anchored step.
- `simulateCash` normalizes its input first, and `normalizeCashInput` clamps the path count
  to the work budget (`MAX_TOTAL_SIM_HANDS`, 200 M hands): a script that asks for 20 000 paths
  of 100 000 hands runs 2 000 and of 1 M hands runs 200. Print `result.samples`, not the
  number asked for. `scripts/cash_crosscheck.ts` used to print "NaN%" (a renamed field,
  `probBelowThresholdEver`) under a "20k paths" header; it now says how many paths ran and
  prints the z-score of the simulated mean against the analytic one.
- Closed with the generator change (see "Seed Era And Reproducibility"): the cash sampler's
  mean used to sit about one standard error above the analytic mean (z +1.2 to +1.4 over
  twelve base seeds) and its deviate had variance 1.00023. Both were `mulberry32`'s output
  distribution: over its cycle E[-ln u] is 1.00022, which is the Box-Muller variance. The
  same change removed the clamp of a zero draw to 1e-300, which turned that draw into a
  37-sigma hand (+370 BB at SD 100, in about 2% of full-budget runs); the radius now takes
  `1 - u`, so a draw can never be zero under the log.
- `normalizeCashInput` caps a stake's `handShare` at `MAX_HAND_SHARE` (two shares
  of 1e308 summed to Infinity and `compileStakeSchedule` threw) and folds a seed
  outside the 32-bit window (`-2^31 <= seed < 2^32` stays as typed) onto the seed
  the hot loop actually uses, so seeds 2^32 apart no longer echo as different runs.
  Seeds inside the window still collide with their 2^32 twin (-5 and 4294967291).

## Result Toolbar Re-Run Wisdom

- A PrimeDope-only re-run survives edits, so it must not block Run: `run()` drops
  it itself and recomputes both panes from the live controls (`canStartRun`).
  Switching to another cached run while it computes would drop it with the toggle
  already on the controls and the pane on the old data, so the selector is
  disabled until it finishes (`canSwitchRun`, `seedBatch.pdBusy`).

- `interruptBackground` aborts only the sibling-seed precompute (`bgAbortRef`) and
  never a PD-only job (`pdJobIdRef`): the re-run works from the cached run's input
  snapshot, so a field edit cannot change it, and cancelling it dropped the toggle
  with no message. `runPdOnly` aborts the sibling loop itself.
- Under the "Like PrimeDope" preset the PD result is the LEFT pane. The PD toggles,
  the diagnostics button and "Open PrimeDope" follow `pdComparePaneKeys(...).pdPane`,
  never "the right pane"; captions come from the same function.
- Isolated result-toolbar re-runs must compose patches with the pending input
  before dispatching. A real bug let sequential PrimeDope checkboxes update the
  visible React state while the second worker re-run started from an older
  input snapshot and silently re-enabled the first checkbox's flag.
- PrimeDope "faithful" has two separate meanings here. The UI/preset should
  borrow PD's payout/finish/rake distribution mechanics but keep the app's
  full buy-in+rake ROI basis. Byte-for-byte live-site parity also needs
  `primedopeStyleEV: true`, and that should stay a diagnostic-script opt-in.

## Run Must Read Settled State

"I changed the distance, clicked Run, the bar ran, nothing changed" was real
and had three legs, all reproduced from the worker requests, not from the UI:

- `ScheduleEditor` commits blur drafts inside `startTransition`. A mouse click
  on Run blurs the field on mousedown and fires `onRun` on click; the click's
  closure still held the previous schedule, so the engine ran N=1000 while the
  results header (live state) already said 2 000.
- Cmd/Ctrl+Enter is a `window` keydown; a `commitMode="blur"` field that still
  has focus has not committed at all, so the shortcut ran the old value.
- `ControlsPanel` disables its `<fieldset>` while running. Chrome drops focus
  from a disabled field **without a blur event**, so the draft stayed on screen
  and stayed uncommitted; every later Run repeated the stale value until the
  user touched the field again.

The same class, other doors, all closed the same way:

- Save preset blurs the focused field, asks for the name in the click (the modal
  prompt keeps React from rendering, so a pending edit lands only afterwards) and
  takes the snapshot in an effect keyed on a transition-lane request, like Run.
  `blurFocusedField` is shared by both.
- Run, Stop and the blocked state are one unkeyed `<button>` (`RunActionButton`),
  so keyboard focus survives Enter on Run; the second click of a double-click is
  caught by the 500 ms Stop-click grace, not by remounting. Distinct `key`s
  looked harmless and dropped focus to `body` on every transition.
- `BuyInInput` decides each keystroke against the ticket it last committed (a
  ref), not against its props: the props lag while the previous keystroke's
  transition is pending, so typing "1" then "10" over a stored 10 dropped the 10.
  While focused, only its own commits move that ref; the canonical text of the
  committed ticket (spaces and `$` aside) is never re-read, in either phase.
- The bounty-share and top-heavy sliders remember which biases they sent
  (`biasDraft.ts`). A stored bias that matches one of them is that commit
  landing; any other value is an outside change (scenario reload, BR "Apply
  reported ROI") and replaces the draft. A row-id key alone only resets on a row
  switch.
- A cleared number box or a lone "-" (a number input reports "") is not a
  number: `commitDraftValue` / `parseNumericDraft` return null and the box
  reverts. `Number("")` is 0 and used to commit the clamp minimum on the
  convergence card and a 0% reference line. `NumInput` in `ControlsPanel`
  cancels a blank draft the same way; a new number box takes its commit from
  `commitDraftValue`, never from `Number(draft)`.
- Row operations in `ScheduleEditor` (edit, add, duplicate, remove, import) are
  functional updaters from `scheduleOps.ts`, never arrays built from the rendered
  `schedule`: a blur commit still waiting in a transition has not reached it, so an
  array overwrote that edit. `ScheduleEditor.rowOps.test.tsx` renders the editor
  on a stale base and fires its real handlers.

What Run sends is `buildSimulationInput(applyItmTarget(schedule, cfg), controls, advanced)`
(`src/lib/ui/simulationInput.ts`; the page's `buildInput` is a one-line wrapper). Tests that
need "the input a run would use" call it, as `scenarios.test.ts` and `simulationInput.test.ts`
do; a hand-rebuilt copy skipped the ITM stamp and the basic-mode sanitizer and so
tested a run nobody makes. The click-to-worker wiring itself is browser-only.

Stable seeds made this visible (identical result), they did not cause it —
before the seed became stable the same bug produced a *different* result for
the *wrong* N, which is worse. The fix in `page.tsx`: Run blurs the focused
form field, then requests the run as a transition-lane state change; an effect
builds `SimulationInput` from the state that request rendered against. Do not
"simplify" it back to calling `run()` from the click handler. When checking
this class of bug, patch `Worker.prototype.postMessage` and read
`input.schedule` / `scheduleRepeats` off the shard requests. The results header
now uses completed inputs too, but worker requests are the direct execution proof.

## Timeout Signature vs Determinism Failure

A red full-suite run with an inflated duration (155s or 415s against the normal
~35-40s) is a **timeout signature**, not a determinism failure. Before suspecting
the engine, check that every error line says `Error: Test timed out in Nms` and
that there are zero `AssertionError` / numeric mismatches.

This was actually investigated once: 17 failures under artificial CPU contention
were 100% timeouts, and the `bountyEvBias` scenario produced byte-identical
17-significant-digit output across three quiet runs and three runs under 36 CPU
hogs. CPU load cannot move a seeded number through our code. It did once through V8:
on 19 November 2026 a Maglev on-stack-replacement compile of formatComparison's
momentRow (Node 24, V8 13.6) gave the next comparison's rows one shared set of bound
objects, and whether that compile landed in time depended on load. vitest.config.ts now
runs V8 with `--no-concurrent-recompilation`, so the same optimised code runs every time
and such a miscompile fails on every run instead of under load only.

The real defect was config, not code: ~20 Monte Carlo tests sat at 0.5-1.4s
against Vitest's unconfigured 5s default `testTimeout`, and contention costs
7-10x. `vitest.config.ts` now pins `testTimeout`/`hookTimeout` to 30s. Do not
"fix" a slow red run by lowering that or by adding `retry` — retries would hide
genuine hangs and cost the most time under exactly the load that triggers this.

Corollary for the other direction: if an engine test ever fails with a real
numeric mismatch, do **not** widen the tolerance. That is the determinism
contract breaking. The root cause is almost always in `src/lib/sim/` or a module it
feeds; if the same test passes alone and fails only in a loaded parallel run, also
suspect the JIT (rerun with `--no-concurrent-recompilation`, then `--no-maglev-osr`), as
in formatComparisonRows.test.ts.

## Seed Era And Reproducibility

Three changes of era so far; the pinned numbers in `engineMath.test.ts` ("golden values pin
the numerical era") move with each one.

- **BuildRealisticCurve 1e-13 Newton era (2026-12-07)**: `payouts.ts` replaced the 41-step
  `1e-10` bisection in `buildRealisticCurve` with safeguarded Newton-Raphson converging to
  `1e-13` (and tightened the sum normalization guard from `1e-9` to `1e-12`). Every sampled
  finish place is unchanged; the tail payout weights moved by ~`1e-11`, shifting the seed-42
  baseline `mean` by `+2.5e-9` (`$442.9209257159 → $442.9209257184`).

The generator itself was replaced after v0.7.8. `mulberry32` keeps a 32-bit counter, so
every sample, channel and seed read a window of the same 2^32-long cycle, and the output
over that cycle is not uniform: 44% of the 32-bit values occur at all, small ones too
often (`P(u < 2^-12)` is 1.0039 of nominal by full enumeration, mean 0.49997). The finish
draw puts the winner at index 0, so every run at every seed drew first place about 0.3%
too often: +0.10 to +0.23 points of ROI at +10% on fields of 180 to 50,000, and the
convergence chart converged to that wrong value. The engine now draws from
`sampleStream(seed, sampleIdx, channel)`: xoshiro128**, four state words each hashed from
all three inputs. `mulberry32` remains in `rng.ts` for tests and scripts; do not put it back
under a finish draw or a Box-Muller. A reviewer who measures "mean above EV by a fraction of
a point, same sign at every seed" on an old build is looking at this, not at calibration.

Before that, `mixSeed` (`src/lib/sim/rng.ts`) was changed in commit `3eb91fb` (2026-09-02, first
released in v0.7.7; `CHANGELOG.md` carries the note) so the seed is
finalized before it meets the sample index. The old construction XOR-ed them
raw, which made seeds differing only in low bits the same simulation with
samples permuted: seeds 1, 2, 3, 7 had byte-identical `stats.mean/stdDev`.
The cached sibling batch was unaffected only because `deriveSiblingSeed`
strides by `0x9e3779b1` (high bits change), but a user typing seed 1 then
seed 2 saw "the same run".

Consequences to remember:

- Every simulation output changed with that commit — a new numerical era.
  Old share links and stored runs reproduce the same *distributions* (σ fits
  were re-checked: freeze N=500, 30k samples, field 1000/5000 at ROI +10%
  landed within 2% of `evalSigma`, against a 6% residual) but not the same
  individual paths, best/worst samples, or downswing catalog entries.
- Do not treat a stored-vs-fresh numeric mismatch from before/after that commit
  as a determinism failure. Determinism is still `input + seed -> bytes`
  within one era, and the pool-invariance tests compare runs against each
  other, not against pinned values.
- If a stored fit grid (`scripts/fit_*.json`) is used to judge the current
  engine, remember it was measured under the previous seed era; refit before
  calling small drifts a regression.

## Completed Result Ownership And Boundary Proofs

- `useSimulation` caches the result, effective worker input and raw share source together for each seed. Results must never read live editor controls. PrimeDope-only reruns replace the pass whose calibration is PrimeDope, including the primary pane under the PD preset; pending checkbox flags are separate from completed report inputs.
- A normalized PMF does not prove that explicit finish locks are satisfiable. Coincident paid/top3/FT boundaries need equal cumulative probabilities. Validation excludes only the nine fixed reference models; `powerlaw-realdata-influenced` still supports locks.
- Ruin includes equality with the bankroll. An empirical minimum bankroll must exceed tied losses, and its displayed USD/ABI amount must not round back below that bound. Test the formatted recommendation as well as the scalar.
- Saved trajectories now select the first 1000 global sample indices. Do not reintroduce proportional per-shard rounding; both the selected paths and aggregate results must be independent of shard boundaries/order.
- `smoke:cash` uses the actual `?admin=1` route. Browser readiness waits for product elements, not `networkidle`; dev HMR and analytics can keep the network active. `SMOKE_BROWSER_CHANNEL=chrome` uses an installed Chrome when Playwright's bundled browser is unavailable.

## Chart Transforms And Per-Day Readouts

- `stripJackpots` (the "hide jackpots" chart filter) must not rebuild the lower
  extremes from the ~1000 stored hi-res paths: that drew the aggregated worst
  line 14-30% shallower than the engine's all-sample minimum and froze it as the
  sample count grew. A jackpot only adds money, so the engine's `min` and the
  real worst run stay; the lower percentiles stay while the filter hides at most
  `JACKPOT_AUTO_HIDE_MAX_SHARE` of the runs, past which the removed runs shift
  every quantile and the paths-based rebuild is used. The upper side (max, upper
  percentiles, mean, best run) is always rebuilt from kept paths.
- `stripJackpots` mixes two sample sets: the engine's lower tail (every sample)
  and an upper side rebuilt from the kept stored paths. At an early checkpoint
  the rebuilt p85 could land under the engine's p15 (by $3-4 on a $50 Mystery
  row, 3000 tournaments), so the rebuilt bands are raised to the band below
  them; the engine's lower tail never moves. The engine's own `min` and `p0015`
  differ by about 1e-14, so an ordering check needs a tolerance.
- `recoveryMedian` / `recoveryP90` are NaN when no sample recovered (as in the
  cash engine), never 0: a 0 reads as an instant recovery. Every reader must
  tolerate NaN; the stat cards print a dash.
- A run that comes back to its old peak without passing it is recovered (`profit === runningMax`
  in the hot loop, `>=` in the cash engine). The strict `>` counted it as "Never recovered":
  on the test's heads-up winner-takes-all schedule (zero rake, 8 entries, 600 runs) 73.5 %
  of runs read as never recovered against 58.3 % by the definition. `engine.test.ts` ("recovery on a lattice")
  recomputes the share from the stored paths. Runs with no drawdown at all store -2 and are
  in neither group.
- `scheduleRepeats` is a sample-length multiplier, not a number of days (the
  tournament-target field forces it to 1). The BR promo card's per-day figures
  use the leaderboard anchor's own `tournamentsPerDay`; observed totals and a
  bare manual $/tournament have no day length, so those figures are `null` and
  hidden.

## Result Chart Plumbing

Small things that looked like glitches in the browser. Do not undo these without re-checking:

- `UplotChart` syncs its callback refs in layout effects declared before the plot's:
  uPlot fires its `setScale` hook inside the constructor, so a passive-effect sync
  sent that call to the previous render's handler (a "Reset zoom" button over an
  unzoomed chart after the distance changed).
- A uPlot is rebuilt when its `options` change identity, which drops zoom and hover.
  `DistributionChart` keys its memos on the overlay's edges, counts and label (callers
  pass a fresh overlay object every render); the cash histogram / odds / convergence
  charts memoize their options. The trajectory plot is built on the untrimmed range of
  every drawn run (`builtYRange`), and the range of the runs actually shown
  (`effectiveYRange`, which follows the slider and the trims) is pushed onto the live
  plot as `yRange` with `setScale("y")`; building on it rebuilt the chart on every
  slider tick. A unit flip reaches the axis through a ref, so `TrajectoryPlot` asks
  uPlot to recompute the tick labels (`redraw(false, true)`).
- Envelope percentiles and the mean are sorted on the K <= 240 checkpoint grid and
  interpolated onto the hi-res grid; min and max are exact there, so `buildResult`
  clamps every curve into `[hiResMin, hiResMax]` (`clampEnvelopesToExtrema`). Before,
  p0.15 dipped under the worst run at 9 of 301 plotted points (by up to $57, about one
  buy-in) of a 500-sample, 300-tournament, $50 freezeout run, seed 7. Curves already
  inside the range are bit-for-bit unchanged.
- Hover titles come from the dictionary (`trajectoryLabels.ts`): a path line carries its
  `runNumber`, the zero line a `titleKey`, an overlay extreme its `overlayLabel`; the
  `label` field stays an identifier. The 0.15% tail prints as 0.15 from both sides.
- Under the "Like PrimeDope" preset the first pass is binary-ITM and the comparison is
  our own model: `pdOverlayLabelKeys` is the one place that says what the overlay, the
  PD badges and the first-pass legend are called. The overlay series is still drawn on
  the first pane while its checkbox shows disabled and unchecked (not changed).
- A formatter takes the sign and the unit from the rounded value: no `−$0`, `−0.0 ABI`
  or `$1000k`. `money` and `intFmt` take the UI number locale (`en-US` by default,
  never the browser's); `UnitScope` and `ResultsView` build their pair with
  `makeUsdMoney`.
- The satellite seats histogram bins on whole numbers (`integerHistogram`): bars are
  centred on a seat count and the hover prints the counts a bar holds.
- No DOM in vitest: `src/lib/testing/hookHarness.ts` renders a component as a function
  with call-order hook cells (layout effects before passive ones). Mock `react` with
  `reactHookMocks`, call the component, read the returned element tree.

## Preview, Planning And Empty-State Readouts

Small numbers that read as exact. Do not undo these without re-measuring:

- The empirical finish model integrates each pasted bucket over its own cell for
  every N. The old N >= M branch point-sampled a linear interpolation, which gave
  the end buckets half a cell (first-place share 0.397 against 0.526 on a spike
  histogram) and jumped at N = M. Test: `finishModel.test.ts`, "empirical finish
  model resampling".
- The Shape panel's `shellFeasible` on a bounty row uses `validateSchedule`'s rule
  (a cash side that overshoots its own target is fine while it stays under the
  total target; the engine shrinks the KO budget). The two used to disagree and
  the panel said the ROI was unreachable on a row Run accepted.
- The zero-skill ("equilibrium") column rescales the row's bounty place shape to
  the bounty pool's per-seat share, so every row sums to -rake (+ overlay / N).
  Reading the skill-calibrated bounty weights there put it 12 % of the cost off.
- A tier's printed range ("4th-9th", "10th-27th") is the dictionary label only when
  the row pays that many places; `tierLabel` prints the real places otherwise.
- `ciToZ` is exact (Newton on erf, seeded by Winitzki): 1.959964 at 95 %, not 1.959.
- Prove-edge schedule mode holds σ at the schedule's own ROI for every candidate row
  (single-format tabs recompute σ per ROI); the card says so. On a one-row freeze
  schedule (field 1000, +10 %) the +30 % row uses σ 8.26 where the runtime σ at +30 %
  is 9.69, so that row is about 27 % short of the volume.
  Re-evaluating σ per candidate is a modelling choice (what does a mixed schedule's
  "+30 %" mean per row?) and a cost, not a one-line fix.
- A candidate row outside the validated zone while the anchor is inside prints a bare
  point under a table that otherwise shows ranges; the row carries a mark and a
  footnote (`rowIsPointOnly`). The synthetic tabs' starting ROI is cost-weighted
  (`scheduleEffectiveRoi`). The prove-edge anchor is too, except in schedule mode with a
  finish model that ignores the typed ROI, where it takes the ROI the engine compiles
  (`ExactBreakdown.expectedRoi`).
- Histograms keep `binEdges.length === counts.length + 1` even when empty (no
  streak, no recovery). A zero-length streak is not counted, in tournament and cash
  mode alike; the cash streaks card shows a sentence instead of an empty hands axis,
  and the median / p90 recovery readouts say they are over the recovered runs only.

## Space → Ocean Explorer Readouts

The 8 October 2026 audit found the page showing less uncertainty than the
anchor really has. Do not undo these without re-measuring:

- The ± next to the Space σ and ROI is a delete-one-month jackknife of the
  training months (`scripts/anchor_uncertainty.ts` writes it into
  `space-runtime-profile.json`; `--check` verifies it). It is about 2-3% of σ
  and about 2 percentage points of ROI, three to ten times the spread of the
  θ range and the bridge SE. Regenerate it with the script, never by hand.
- Display is rounded to what that error supports: σ and ROI to one decimal, the
  distance SD to tens of BI (hundreds printed Space and Ocean as the same
  "≈ 1 000"), the SD of the average ROI to 0.1 percentage point, and the θ
  block to two decimals (it shows differences of a few hundredths). The
  unrounded values behind them did not change.
- An end of the θ range may come from a scenario that fails the numerical
  gates (θ = 0.5 at the 100 BI threshold does). The note is derived from the
  precision table; do not type the θ into the text.
- Every bridge record is a pilot run. The status is shown together with the
  count of scenarios that pass the gates, whether or not the table is present.
- The 1,087 players in the profile are the whole 500–1,999 field window; the
  published 1000–1499 bin is a subset of them and its own count is not stored.
- Realised σ and ROI of Ocean over thousands of simulated careers are unstable
  (heavy tail), so the downside report's σ column is an analytic bound and the
  caption says so. Do not compare it with a sample σ.

## Ocean Downside Report Readouts

The 8 October 2026 audit found the arithmetic of the Ocean tab correct and its
presentation misleading. Do not undo these without re-measuring:

- The longest spell below EV has a P95 of about the whole distance in every format (arcsine
  law: 0.98-1.00 of the distance at 1k, 5k and 20k entries). Advice to "extend the horizon"
  is wrong for it; the card shows the median, and tables print "≈ full distance" from 97% of
  the distance. The spell below the previous peak is different: at 1k entries its P95 is
  also about the whole distance (0.99-1.00 in all four formats), but its share of the
  distance falls to about 0.86-0.95 at 5k and 0.48-0.66 at 20k (freezeout highest, PKO
  lowest), so a longer horizon does show more there.
- Ratios between formats carry Monte Carlo noise in the second digit and change with the
  distance (Ocean / PKO drawdown P95 about 1.1 / 1.2 / 1.4x at 1k / 5k / 20k; 1.14 / 1.20 /
  1.37 at the default seed, 1.12 ± 0.02 over twelve seeds at 1k). Show one digit. Only
  Ocean's below-EV median stands apart (402 at the default seed, 427 ± 18 over twelve seeds,
  against twelve-seed means of 358-362 for the other three); the order of freezeout, PKO
  and Mystery is seed noise. docs/OCEAN_DOWNSIDE_REPORT.md holds the current figures;
  re-measure there after any engine change instead of trusting this bullet.
- Risk curves use one dynamic grid per metric, shared by every format in a chart and ending
  at a round number strictly above the deepest career. A fixed 0-1000 BI grid would cut 8%
  of the freezeout careers (drawdown) and 31% (EV shortfall) at 20k.
- All formats share the seed, so their careers are positively correlated (Spearman of final
  profit 0.64-0.97 at 1k entries, 0.49-0.97 at 20k; freezeout and PKO 0.97). Monte Carlo
  intervals are per format, not for differences.
- Streak ties use a tolerance of 1e-9 of a ticket: a Battle Royale break-even entry
  can sum to -1.78e-15 and must not count as a loss.
- These figures were re-measured after the 9 October payout curves (mtt-gg-bounty,
  mtt-gg-freeze) and the xoshiro128** generator, at the default config (seed 20261008, 2,000
  careers). The figures quoted before were from 8 October and read 434 / 371 / 355 / 344 and
  1.2 / 1.4 / 1.4-1.5x. `formatComparisonExecution.test.ts` pins the medians and the 1k
  ratio the doc quotes. Re-measure the doc and these lines whenever a GG MTT payout curve or
  the generator changes.

## Heavy-Tail Readouts And Fixed Shapes

The 8 October 2026 audit found readouts that were arithmetically right and
statistically misleading. Do not undo these without re-measuring:

- `stats.mcSeStdDev` is σ/2·√((κ−1)/(S−1)) with the sample's own kurtosis. The
  normal-theory σ/√(2(S−1)) showed 0.7% for an Ocean KO run (10 000 samples ×
  1000 entries) whose σ moved by 12% between seeds (7.05-10.13 BI over 10 seeds);
  the kurtosis form reports about 10%. The plug-in κ is itself noisy on a heavy
  tail, so the UI prints it as "±X%", never as a precise figure.
- Kelly (σ²/μ) and the Gaussian 1% / 5% bankrolls are marked unstable / overstated
  when the excess kurtosis is above 6 (`sigmaReliability.ts`, i.e. σ at least
  twice as uncertain as the normal formula says). The path-based risk of ruin and
  minimum bankroll are the stable ones and stay unmarked.
- Models that ignore the row ROI (uniform, empirical, `*-realdata-*`, a pinned α) report
  `expectedProfit` from their own finish pmf. A bounty row on such a model reads cost × ROI where the bounty channel closes the gap,
  which it does only with a KO EV between what its finishing places guarantee
  (`knockoutFloor`) and what the bounty pool can pay; a row the pool cuts short (`poolCut`)
  reads less, one whose places hold the KO EV above what closes the total (`floorLift`)
  reads more, and both get target-unreachable and are blocked by validateSchedule. A test that
  expects cost × ROI for a fixed-shape model without a bounty is wrong.
- The diagnostic σ (the preview's `payoutStd` and `stats.sigmaPerTournamentAnalytic`)
  is `compiledEntryMoments`; do not write a second σ formula next to it. The old
  place-only σ was 2.5% low for PKO, 23% for Mystery and 3.8x for Battle Royale.
- The default Battle Royale bounty share is computed from GG's envelope table
  (`battleRoyaleBountyShareOfNetPool`, 21/46 = 0.4565), which leaves exactly the
  published 40/30/20 cash split. Do not put a rounded literal back.
- `mystery-realdata-*` is a splice of the PKO cash zone and the freezeout tail, not
  measured Mystery data; keep the labels saying so.

## Light-Theme Status Colours

A Tailwind palette class has one value for both themes, so `text-amber-200` on a
pale card measured 1.0-2.3:1 in the light theme (the done summary, out-of-box
and noise warnings, tail-fragility pill, convergence tabs and boxes, blocked-run
banners). The theme toggle is public, so this was a user-facing defect, not a
dark-mode-only nicety. Do not undo these without re-measuring:

- Status text takes its colour from `--c-*` tokens that exist in both blocks of
  `globals.css` (`ok`, `warn`, `bad`, `err`, `info`, the `*-label` accents, the
  `tab-*` format tabs, `pd-*`). The dark value is the exact palette shade the
  component used before (a test pins it); the light value is a 700-950 shade.
  Use them as `text-[color:var(--c-warn-fg-soft)]`, with an opacity modifier
  only where the light shade keeps 4.5:1 under it.
- `src/lib/ui/themeContrast.ts` lists every (token, surface) pair the components
  use and `themeContrast.test.ts` holds each at 4.5:1 in both themes, also on the
  bare page colour. It also fails on any `text-<palette>-N` class, `text-[#hex]`
  or a `bg/from/to-rose-9xx` panel fill in a `.tsx`. A new status colour needs a
  token in both blocks and a row in `STATUS_SITES`.
- Text on the solid accent fill (gold in dark, purple in light) comes from
  `--c-on-accent`; the Run button label from `--c-run-fg` / `--c-run-fg-hover`.
  The main Run button read 2.5:1 (top of its gradient) and 1.2:1 (bottom) in the
  light theme because it kept a dark label on the purple gradient.
  `runButtonSites(css)` parses the `.primary-run-button` rules (both gradient
  stops, the label token) and measures the label and the ETA pill at rest and on
  hover; a literal label colour there throws. The ETA pill keeps `bg-black/15`
  in both themes (a darkening wash), only its text moved to the token.
- The PrimeDope overlay legend and tooltip text on the histogram cards use
  `OVERLAY_SERIES[...].textColor` (`--c-pd-theirs-fg`, `--c-overlay-*-fg`); the
  series hex stays on the swatch and the canvas line.
- Not touched, on purpose: slider `accent-*` and `focus:border-*` colours,
  canvas series colours, the Stop button (white on a rose gradient, 3.8-4.5:1 in
  both themes). One dark value is still under 4.5:1: the PD matching-delta pill
  (4.2:1, text at 75% alpha); it is the only entry with a lowered `minRatio`.

## Battle Royale Leaderboard Readouts

Small numbers that read as exact. Do not undo these without re-measuring:

- Only `battleRoyaleLeaderboardPromo` is built from the page. The simulated
  leaderboard (`SimulationInput.battleRoyaleLeaderboard`, `battleRoyaleLeaderboard.ts`)
  is reachable from the engine API and tests, not from the UI.
- The rank draw for a settled window is an exact binomial (`sampleBinomial`, an
  inverse-CDF walk outward from the mode on one `rng()`), so the sampled payouts
  and the exact `expectedLeaderboardPayoutFromBeatProb` describe one process. The
  old Poisson (variance n p, not n p q) and rounded-normal shortcuts did not:
  at 100 participants and beat probability 0.15 the mean sampled payout of a
  $10 prize sat $0.17 off the exact expectation (about 1.8%, 14 standard errors
  over 60 000 windows). Fields of 48 or fewer opponents still draw n Bernoulli
  coins. The expected payout falls back to a log-space sum only where `q^nOpp`
  is no longer a normal double (about 1000 opponents at beat probability 0.5,
  5000 at 0.13), where it used to read exactly 0; elsewhere it is the old
  recurrence, bit for bit.
- A payout tier that starts beyond the field is dropped, not clamped onto last place.
- `isBattleRoyaleRow` in `battleRoyaleLeaderboardUi.ts` reads a row the way
  `compileSchedule` normalizes it: an explicit `gameType` wins over a drifted
  `payoutStructure`. A test walks every pairing against `normalizeGameTypeConsistency`.
- The Manual panel's "of current buy-ins" divides by the full ticket
  (`buyIn x (1 + rake)`, `battleRoyaleLeaderboardPreview.ticketCost`), as the
  result card does; the manual stake is still read from the net buy-in, as the
  engine's stake inference does.
- `manualPayoutPerTournament` no longer exists: the panel had no field for it and
  it applied a promo the panel showed as $0.00. A stake with no built-in days
  (`$3`, `$10`) gets no Manual promo; use Lookup.
- Imported leaderboard days store rank, points and prize only (no nicknames, no
  label; the "Day N" label is built when shown). Share links also drop the
  sender's `observedResultHubUsernames`. Observed prize and point totals,
  bankroll and row labels do travel in a link.
- `parseGgBrStakeResponse` returns null for a payload that left the documented
  shape (the route then answers 502 `resulthub-bad-json`, the client shows the
  "report this" copy); `[]` is what ResultHub sends for an unknown nick and stays
  "no data". It is strict about number types: a stake row whose totals are null
  or strings now reads as drift, not as zero.

## Editor Inputs, CSV Import And Control Names

Small things that read as exact or silently change what was typed. Do not undo
these without re-checking:

- The row ROI box prints and holds the stored ROI to four decimals of a percent
  (`decimals` on `NumInput`, not the step grid, which only drives the arrow
  keys). A whole-percent box showed 2.5 % as "3", turned a typed 7.5 into 8, and
  took a typed 3 for "no change" against the engine's 2.5.
- CSV import splits a line on tabs, else on `;` when it has two or more, else on
  commas. Only the ROI cell may carry a decimal comma, and only on the first two
  routes. On a comma line, `12,5` with no space between ROI and count, in a line
  that spaces its other commas, is refused as a probable decimal comma, and more
  than six cells is refused (the sixth was ignored before). A fully compact
  `Name,500,50+5,12,5` is still read as ROI 12, count 5: nothing separates the
  two readings. ROI outside -99..10000 is refused, since the editor box and a
  saved link hold only that range.
- Every row control carries an `aria-label`: the visible captions are `2xl:hidden`
  (display none, and screen readers differ on naming from a hidden label), and a
  caption that wraps its help button either names the control "Samples Help" or,
  with no `for`, names the button instead. `Field` keeps the help button beside its
  label, and a read-only value gets no label.
- A flex row cannot shrink a range input below its 129 px intrinsic width unless it
  has `min-width: 0` (`globals.css`). This was fixed from the arithmetic of the 320 px
  rows; the EV-breakdown grid (its columns add up to about 300 px at the base
  breakpoint) and the section titles at 320 px were not measured in a browser.
- A cleared number box is not a number on any card: `commitDraftValue` and its
  wrappers in `convergenceInputs.ts` cover CI, ROI, rake and the mix shares.

## Counts, Placeholders And Accessible Names

Copy that reads as precise but is not, and controls a screen reader cannot
describe. Do not undo these without re-checking:

- A count printed next to a noun takes the noun from a `{_word}` placeholder
  (`withPlural`, `WORDS` in `i18n/plural.ts`), never a fixed form: "1 ранов",
  "21 турниров" and "1 runs" shipped from `{n} ранов` / `{n} runs`. The Russian
  forms are nominative, so a template either puts the number where the nominative
  fits ("{n} {_run}", "длилась {n} {_tournament}") or words the sentence so no case
  is needed ("горизонт: {n} {_tournament}", "Сохранённых траекторий, не более: {n}").
  `plural.test.ts` lists the templates that must carry the placeholder. Counts that
  are ranges ("500–800" in the prove-edge anchor) or fixed Ocean distances were left
  alone.
- A dict string never carries a placeholder no code fills in ("every N runs",
  `%s`); `dict.test.ts` scans for printf leftovers and pins the two that shipped.
- Uniform and Empirical (and every realdata model) do not apply the row ROI. On the
  run path the row's ITM is pinned (`applyItmTarget`), so Uniform puts the same mass
  on every paid place and lands at -rake/(1+rake) at the table's own ITM, and far
  from it at any other ITM (+51 % at 25 % ITM on a 10 % rake row). The help text and
  `emp.none` say so; "PrimeDope-style" belongs to the compare path
  (`buildBinaryItmAssets`, a binary-ITM pmf with no α search), not to this model.
- The CSV import builds its messages from dict keys (`ImportMessage`,
  `importMessageFor(t)`). `parseImportCSV(raw)` with no formatter still returns the
  English text the tests read; the editor passes the live `t` and drops the shown
  errors on a language switch, so they never sit in the other language. User text
  (`$$abc`) goes through `fmt`.
- A segmented toggle (language, $/ABI, cash BB/$, format tabs) carries
  `aria-pressed`; colour alone does not say which choice is on. The scenario picker
  is a disclosure of buttons (`aria-expanded`, `aria-current` on the loaded one), not a
  listbox: its options sat in `ul > li`, which a listbox does not own. Closing it from
  the keyboard puts focus back on the trigger (`closeMenu`).
- A live region is always in the page and only its text comes and goes
  (`RecomputingStatus`, the `role="status"` in `RunProgress`): one that is mounted
  with its text is not reliably announced, and one that is only faded to opacity 0 is
  read aloud while nothing happens. The ETA ticks every 250 ms and stays out of the
  live region; it announces the stage and "Done".
- Run started from a field (Cmd/Ctrl+Enter) blurs it to commit the draft, and the
  disabled fieldset would leave focus on `<body>` for good. `blurFocusedField` returns
  the field and `restoreFocusedField` gives it back when the run ends, unless the user
  has put focus elsewhere. `scrollIntoView` goes through `preferredScrollBehavior`.
- The reset buttons on the convergence card quote where they land: the AFS grid is
  50..50,000 and the ROI bounds belong to the format on screen, so a schedule outside
  them resets to the nearest end and the title says so
  (`convergenceResetTargets`). The band policy still sees only the clamped values.
- Dark `--c-fg-dim` is #7d8c98: 5.5:1 on the page, 5.2:1 on a card, 4.95:1 on
  bg-elev and 4.6:1 on bg-elev-2/70, where the old #6b7c8a gave 4.41 / 4.16 / 3.97 /
  3.67. `themeContrast.test.ts` measures it in both themes (`DIM_TEXT_SITES`); the
  light `--c-fg-dim` (#6e687d) was never below 4.6:1 on those surfaces, so an audit
  note that it fails there was wrong. A solid bg-elev-2 fill (hover state of an
  editor input) is 4.3:1 in the dark theme and is not in the measured set.

## Audit Of 19 November 2026

Fourteen area audits with one independent verifier per finding confirmed 84 defects; most
are fixed and pinned by tests. Each note below is a fix a later change could quietly undo, or
a decision that was left open on purpose. Do not undo these without re-checking:

### Results screen

- Per-tournament / per-day money (BR promo, PD clamp notice) goes through
  formatPerUnitAmount: two decimals from one unit up, three significant digits below. Do not
  drop it to two significant digits or to money()/makeAbiMoney: $0.0375 then reads $0.038 or
  $0, and the promo Formula no longer multiplies out to the projected total (brPromo test
  pins 0.0156 x 1000 = 15.6).
- The PrimeDope cheat sheet must describe the field the PD pass compiles: floor(players x
  lateRegMultiplier) for both Field size and Places paid, and the paid count from
  mtt-primedope while PD payouts are on. Printing r.players next to a late-reg paid count
  makes the sheet irreproducible in PrimeDope.
- Toggle-hint tables in dict.ts (pdFinishModel, pdRakeMath) are pinned by a test that
  compiles the hint's example row; when the engine changes, update the copy from that test,
  not by hand. Unpaid places are ~1.0x base in our α-model, not 0.
- On a bounty schedule PD compare hides the PD toggles, but the PD pass still reads the
  persisted usePrimedopePayouts / usePrimedopeRakeMath / finish-model flags. Copy for that
  mode says "PrimeDope's calibration" without naming its parts on purpose.
- In a PD comparison only one pass keeps its bounties; jackpot share and cash-only ITM must
  come from that pass (jackpotHiddenShareAcross, bountyStrippedPane), never from the primary
  result by position.

### Page state

- The Done row under Run reads the run with the BR leaderboard promo in, like the results
  card's default: mean, median, ROI and probProfit all come from doneSummaryProfitStats
  (headlineStats.ts), which counts finalProfits + promo > 0. Do not put back
  result.stats.probProfit next to a promo-inclusive mean. Risk of ruin, drawdown and
  cashless streak stay engine values, as in ResultsView.
- Row guarantee (GTD) has no editor field. patchRow drops it when players, buyIn,
  fieldVariability, gameType or payoutStructure change, and no demo row may carry one
  (scenarios.test.ts pins it). Removing them changed the PrimeDope pane of five demos,
  because the PD pass shrinks the pool by rake and the guarantee topped it back up.
  Persistence still round-trips guarantee for old saves and links; it is not a demo
  dependency any more.
- The pure-BR 20% global ITM target is undone on leaving pure BR only while the controls
  still hold exactly enabled/20 and the page remembers it set them (brItmReplacedRef, memory
  only; brItmDefault.ts). Scenario/preset loads and any controls edit off enabled/20 forget
  it. A target set before a reload stays (same limitation as reconcileLockItmStamp).
- The bankroll box keeps a local draft (normalizeNumericDraft / liveDraftValue /
  commitDraftValue) and stores ABI multiples to the cent (bankrollUnits.ts). A controlled
  box re-synced from Math.round(v * abi) appended the next digit to a rounded count below a
  $1 ABI. Do not go back to whole dollars or to a raw controlled value.

### Schedule editor

- The BR reported-ROI preset buttons write the exact field ROI (reported - rb x
  rake/(1+rake)), rounded only to the ROI box's ROI_PCT_DECIMALS; the tooltip prints it to
  two decimals. The old whole-percent rounding dated from the whole-percent ROI box and
  missed the button by up to 0.48 pp (0.4 pp at the default 20% rakeback). Do not round it
  back.
- The row bounty-share box holds one decimal (BOUNTY_PCT_DECIMALS via `decimals`), like the
  ROI box: step 5 only drives the arrow keys. Snapping to the grid turned 33 into 35 and 2
  into 0 (which switches the bounty channel off), and showed Ocean's 54.35% as 54, which
  became 55 when retyped. The advanced-only Mystery sigma^2 box (decimals 2) and the
  sit-through aggression box (decimals 0; it edits payJumpAggression x 100) hold what was
  typed the same way, on blur, Enter and the 140 ms live commit; snapping turned 2.25 into
  2.3, 0.04 into 0, 33 into 35 and 2 into 0. A NumInputBox whose display carries more
  places than its step needs `decimals`; without it the box snaps a typed value to the
  step.
- Row preview sliders (FinishPMFPreview.tsx): only the drag path snaps
  (scheduleSliderDraft). A typed figure is held to the places its box prints
  (evPctInputPlaces; 1 decimal for top-heaviness). commitSliderDraft commits only after a
  real input event: without one the range input holds the stored bias snapped to the grid,
  and Tab or blur would snap an off-grid typed value. Do not commit by re-parsing the
  displayed figure: the box prints a rounded share derived from a stored bias, and that
  writes the rounding error back into the row. biasDraft.isRepeatSubmission compares with
  the last in-flight value, or the committed one when nothing is in flight.
- KO-share box: the realised share is not linear in the bias wherever some field's cash
  side saturates or empties (small fields, a range's small buckets, an ITM far from the
  field's own; on 43 of 160 random rows the line missed a typed share by up to 4.9 pp).
  shareToBias checks the line's guess and otherwise solves the row by Illinois false
  position (about 2 solves per commit). No keystroke and no render solves the row. realisedBountyShare caches one
  computeRowStats per bias per row; FinishPMFPreview builds it, its probes and its pool flag
  on the engine's whole row with only the bias taken out (withoutBountyBias), so late
  registration and every other field compile reads are in it (a hand-picked field list
  dropped lateRegMultiplier: Battle Royale at 18 x 1.2 offered 30-65 % where the engine plays
  45.65 %). The drag table of 41 grid biases fills in 8 ms slices on setTimeout, only once
  the pointer or focus reaches the slider on a heavy row; a bias not yet solved shows a
  straight-line estimate marked '≈', and the release is solved in the event. A typed share
  commits the bias whose realised share it is; past an end it commits that end and the
  note names the pool's cap (RowStats.bountyAtPoolCeiling within 1e-6 at bias -0.25, never
  poolCut) or the row's range; a share the row jumps over commits the nearer side (picked by
  |share - target|, not by Illinois-halved residuals). Ends and notes compare shares at the
  precision the box prints (half a printed unit), because solved ends sit an ulp inside a
  typed end figure and the box prints 3 places under 1 % and 1 above.
- Reference lines hold, show and label the ROI to hundredths of a percent, and
  loadRefLines re-derives every label with roiLabel (a label is derived, never typed).
- CSV import, comma route: in a line that spaces its other commas, an unspaced `d{1,3},ddd`
  between the players and buy-in cells is refused as a thousands separator
  (row.importErr.thousandsComma), the same trade-off as the `12,5` ROI guard. The message
  must not suggest `;`, because the players cell refuses `2,500` on that route too. A fully
  compact `HU,2,500,55,10` still reads as 2 players at $500.

### Row preview

- Empty Mystery KO window (a field that pays one place): compileEntry and previewRowStats
  both give the whole bounty pool to the winner (bountyByPlace[0] = bountyMean / pmf[0]) and
  fall back to an even lump only when pmf[0] is 0. Change both together, as with the cash
  floor and tolerance.
- Shape-panel locks stamp RowStats.lockP1 / lockTop3 / lockFt, the shells of the solver's
  pmf BEFORE applySitThroughPayJumps, never shellP1 / shellTop3 / shellFt (the played pmf).
  calibrateShelledItm pins locks before the transform, so stamping the played value made a
  click raise P(1st) by 10-20% under sit-through. Separate, unchanged property of the
  solver: locking FT alone moves P(1st) even without sit-through (500 entrants, +20%: 0.348%
  -> 0.362%).
- A Field-size range row builds each bucket's tiers with carveLastPaid: the top-3 / FT /
  top-27 cuts stop at paidCount - 1, so 'First min-cash' has the same meaning in every
  bucket. mixTiers averages by key and counts a missing key as 0, so a bucket whose top-27
  cut swallowed the last paid place halved the mixed share. Fixed fields and one-bucket
  ranges keep the old layout (a test pins it), so a range row's table differs from the fixed
  table of its middle bucket by exactly that carve.
- A Battle Royale row's last preview tier is key 'brTail' and is labelled by its places, not
  'Not ITM': the bubble and 5th-9th are split out before it, so it holds places 10-18 only.
- Preview readouts take their sign and colour from the rounded value (fmtSignedPct,
  signedMoneyClass, fmtSignedMoney; moneyFmt prints $0 under half a cent). A calibrated
  break-even EV lands about 1e-13 on either side of the ticket.
- The preview's KO-share slider divides by winnings (cash + KOs); the EV mix card divides by
  winnings + rakeback + BR promo. The two are different on purpose, and the slider's title
  and tip name the base. Do not 'unify' them without changing the copy.

### Planning cards

- Planning-card reachability uses the same check as Run: formatRuntimeRoiReached /
  runtimeRoiReached / oceanKoRoiReached call validateSchedule on the exact stamped row Run
  would receive. Do not replace this with a heuristic. An unreachable row's σ belongs to the
  ROI it saturates at, so printing a volume for it is wrong.
- Unreachable is not the same as too high. With a high global ITM target, the row's floor
  sits ABOVE a low requested ROI (it cannot lose that much). The warning copy must stay
  neutral about direction ('cannot be tuned to this ROI').
- The Ocean KO planning row goes through applyItmTarget (buildOceanKoRuntimeRow) like every
  other tab. An unpinned row is one Run never plays.
- A prove-edge volume is N = ((z + zPow) x σ / |ROI|)^2, with z = ciToZ(C) (the two-sided
  bar over zero) and zPow = Φ^-1(C) = ciToZ(2C - 1), held at 0 below C = 50 % (detectionZ
  in proveEdge.ts). A player whose true ROI is the tested one clears the bar with
  normal-theory probability C; proveEdgeDetectionPct = max(50, C) feeds the anchor. Do not
  go back to z + z (it delivered (1 + C)/2), and do not let zPow go negative. The chance is
  a normal approximation: freeze, PKO and Mystery stay within about 2 points from 90 % up;
  near 50 % a winning ROI clears less often (27 % on PKO AFS 50 000 at +100 %). On Battle
  Royale and Ocean KO the gap depends on the edge and goes either way (BR +1 %: 72 % at
  C = 75 %; from +10 % up 95-100 %). The reading guide states this without row-specific
  figures; keep it that way unless the figure holds on every row of every tab.

### Calibration and feasibility

- `applyItmTarget(schedule, cfg, model?)`: on a one-prize-level table (every paid place pays
  the same: WTA, satellite-ticket, equal-share custom, standard MTT tables at small fields
  such as mtt-standard <= 13 players) a blank ITM becomes cost x (1+ROI) / prize, because
  the cash EV there is ITM x prize and the zero-skill ITM leaves exactly one reachable ROI.
  Heads-up bounty rows use cost x (1+ROI) / (cash prize + N x buyIn x bountyFraction): the
  winner takes the whole bounty pool. This applies only when the model aims at the ROI
  (`isAlphaAdjustable`); uniform, empirical, realdata and pinned-alpha models keep the
  table's ITM so their no-skill reference holds. A missing model reads as the default model.
  Every call site that knows the run's model must pass it (page.tsx effectiveSchedule and
  the Fit closest callbacks, feasibilityFix, ScheduleEditor's displayItmPct,
  formatRuntimeSigma); otherwise the display, validation and run disagree for uniform /
  empirical rows.
- The KO EV a row plays is capped at N x buyIn x bountyFraction x (1 - P(last))
  (`bountyEvCeiling`) of the pmf it plays, after sit-through, by `settleBountyAgainstPool`
  (bountySplit.ts); compileEntry, validateSchedule and computeRowStats all call it with their
  own solve. It returns at once when the plan fits (the byte-identity guarantee; do not
  pre-clamp the plan: 1 225 grid rows fit only because their cash side overshoots), and otherwise finds the fixed point b = ceiling(solve(total - b)) by a bracketed Illinois
  search (3-23 solves), because the solve moves P(last). Where a pinned ITM or a fixed shape
  overshoots its cash target past the on-target tolerance, the search holds what the row
  plays, total - cash(solve(total - b)), to the ceiling instead of the ask b (searched on
  the ask, a 4-max pinned GG row's KO end played 14.4 % in KOs against 26.2 % one drag step
  short of it). Only an overshoot reads the residual: reading it on every solve moved 361
  on-target rows by about 1e-10. bountyResidualFits is
  rounding-only (ceiling x (1 + 1e-9)); do not put the 0.1 % on-target slack back. A fixed-shape model aims at the ROI on a bounty row exactly when the pool cut its KO EV
  (`poolCut`) or the KO floor held it above what closes the total (`floorLift`): do not drop
  `!poolCut` or `!floorLift` from validation's or the preview's 'locks only' pass, nor
  either from compileEntry's aimsAtRoi
  (37 748 grid lines then played far below the typed ROI with Run open). The PrimeDope pass
  never plays sit-through, so its ceiling is read on its own pmf. A heads-up bounty row at a typed ITM of 0.5 is blocked at every ROI but its zero-skill one
  (-rake/(1+rake) on PKO and Mystery): heads-up the KO floor meets the ceiling, so the KO EV
  is exactly the pool's share of a win. That is correct, and the blank-ITM default above,
  which stamps the ITM the ROI implies at losing ROIs too (0.385 at -30 % on a $100+$10 PKO,
  half bounty), is what keeps default heads-up rows runnable. Do not remove one without the
  other.
- An empty KO window (a Mystery table paying one place, heads-up included) pays the whole
  bounty budget to the winner: bountyByPlace[0] = bountyMean / pmf[0]. A lump on every place
  paid the loser and halved the heads-up sigma. A heads-up regression test must use a row validateSchedule accepts (ITM 0.605 for $10+$1 at
  +10%, 50% bounty), not ITM 0.5 at any ROI but the zero-skill one.
- The ITM top-heaviness bias is applied only for power-law and powerlaw-realdata-influenced
  (`finishModelSupportsItmTopHeavy`). Plackett-Luce, stretched-exp and linear skill do have
  a skill curve, but the alpha re-solve reverses, absorbs or saturates the bias at a fixed
  EV. Copy must not claim these models have 'no skill curve'.
- A pasted empirical history (`playsWholeFieldShape`) is a whole-field pmf like the realdata
  shapes; row ITM, locks and top-heaviness do not apply to it. Empirical with no data keeps
  the uniform-over-paid fallback at the row's ITM.

### Payout tables, noise and tilt

- Paid-place counts in payouts.ts go through paidShare(players, perMille) (integer
  arithmetic). Do not write Math.floor(players * 0.145) back: 0.145 and 0.143 are stored
  below their decimal value, and 200 * 0.145 = 28.999999999999996 paid one place short at
  310 round GG Freezeout fields and 120 PokerStars fields.
- BuildRealisticCurve's overfull fallback (the tail cannot hold 1 - ftSum) uses the solver's
  own c->0 limit, a flat tail with min-cash on the last place, so the table is continuous
  where the field crosses the boundary. The old linear tail moved 1st 6-23 % between
  adjacent fields and flipped Mystery three times at 553-562. The underfull side (FT alone
  overflows the pool) is reached only by Battle Royale tables above about 57 players, which
  the editor never offers, and it deliberately keeps the linear tail. Changing it rewrites
  those tables (1st 11 % -> 26 % at N=1000).
- A session is counted on the tournament's index within the sample:
  SimulationInput.tournamentsPerSession, `i % L`. Unset keeps one session per schedule pass
  (byte-identical for engine API callers). The app always sends
  ControlsState.tournamentsPerSession (default 50, presets may set it, basic mode resets it
  to 50), so the count x repeats storage and shard boundaries never move a session. Before,
  a session was one pass and the distance field always writes scheduleRepeats 1, so session
  shock and drift collapsed into a per-run offset (solo ROI spread 5.9 pp instead of 3 pp at
  10 000 tournaments). The guard is 'session-noise-whole-run' (L >= tournaments per sample).
- Slow tilt reads both swings, its anchor and both exits on x = profit -
  expectedProfitPrefix, the downside report's prefix, built whenever slow tilt or the
  downside report is on. Do not go back to raw profit: there a winner's rise from the
  all-time low only grows, and 'up' held about 80 % of a 50 000-tournament run (the mirror
  for a loser). Fast tilt reads raw profit, and its peak is the best point of the last
  tiltFastWindow tournaments, or the running max when the window is unset.
  tiltChannelsActive (convergencePolicy.ts) mirrors simulateShard's tilt gates and drives
  the 'Expected profit before tilt' label. A window never switches a channel on or off, so
  it is not part of the gate (modelPresets.test.ts runs the engine to pin that). Change
  both together.
- Both tilts take their extremes over a trailing window: SimulationInput.tiltSlowWindow
  and tiltFastWindow, in tournaments of the sample. Unset, NaN or under 1 keeps the
  all-time extremes and the anchored slow exit, byte-identical for engine API callers. The
  app always sends ControlsState's windows (DEFAULT_TILT_FAST_WINDOW 250,
  DEFAULT_TILT_SLOW_WINDOW 1000); presets set them and basic mode resets them. On all-time
  extremes the swing grows like sigma_entry x sqrt(distance), so no fixed depth stays rare
  (at 1 000 players 'Steady regular' at 2 000 ABI was tilted 0.9 / 38 / 65 % of a 10 000 /
  50 000 / 100 000-tournament run). Over the window the share is flat from about two
  windows on: steady-reg (600 ABI, 500-tournament streak) at ROI +10 % is tilted about 1 %
  of a run at 1 000 players, 6-7 % at 3 000, 20 % at 10 000. It grows with field size and
  with ROI (3 000 players: 3.5 / 6.9 / 11.8 % at -10 / +10 / +30 %); both dependences are
  real, keep them in the tagline. Do not go back to all-time extremes.
- The slow exit over a window is a timer. A state ends when the remaining swing over the
  window is at most (1 - tiltSlowRecoveryFrac) x the swing at entry; the extreme it started
  from usually leaves the 1 000-tournament window first, so the gap halves with no
  recovery (under 5 % of steady-reg states end on winning half the swing back; median
  length 428-501 tournaments). The tagline and types.ts say so; do not write 'until you
  win back half' again. Do not 'fix' it with the anchored exit either: windowed entries plus
  the anchored exit bring the distance artifact back (7.9 / 32 / 49 % tilted at 10 000 /
  50 000 / 100 000 at 1 000 players).
- The slow tilt's mean (ROI +10 %: about +0.05 pp at 1 000 players, +0.2 pp at 3 000) is
  gain x (up share - down share): an MTT path reaches a deep upswing through one score
  sooner than an equally deep drawdown builds up. At gain 0.005 the shares are the same and
  the shift is 10x smaller, so it is not the tilt feeding itself. It is not always
  positive: on 20 000-player fields drawdowns hold more of the run (-0.18 pp), so the
  tagline scopes its sentence to 'these field sizes'. A losing regular almost never enters
  'down' over the window; do not write back that a +10 % and a -10 % player spend the same
  share in each state.
- Preset values belong to their window: realistic-solo is gain -0.02, scale 120 ABI over
  250 tournaments; steady-reg 600 ABI over 1 000. The old 200 ABI and 2 000 ABI were fitted
  to all-time extremes: do not put either back with a window, and do not move a window
  apart from its depth without re-measuring both taglines.
- Window extremes in the hot loop are found in blocks of W + 1 points (a backward suffix
  pass when a block fills, against the current block's running extreme: the causal van
  Herk / Gil-Werman form), in typed arrays allocated once per shard and reset per sample.
  The code is inline because V8 does not inline a helper into simulateShard; a monotonic
  deque was bit-exact but slower. Cost per tournament: slow windowed +28-31 ns, fast
  windowed +7 ns.
- Tilt depths (tiltFastScale, tiltSlowThreshold) are in average buy-ins in ControlsState and
  the presets, and in dollars in SimulationInput: buildSimulationInput multiplies by the
  count-weighted mean ticket buyIn x (1 + rake). Persistence is at schema v4. Payloads at
  v1 / v2 are matched against V2_DOLLAR_TILT (dollar depths) and v3 payloads against
  V3_ALL_TIME_TILT (solo 200 ABI, steady 2 000 ABI on all-time extremes), with the newer
  keys left out of each match, because hidden knobs survive a load only as a preset
  signature and a plain conversion would be dropped by that rule. tiltFastWindow and
  tiltSlowWindow are profile keys. Changing a built-in tilt profile again needs a new
  signature table and a schema bump, pinned in persistence.test.ts.
- Tilt state shares are not part of SimulationResult. Mean shifts are pinned by paired runs
  in modelPresets.test.ts (the preset against itself with its gains at 0, same seed);
  shares, exit causes and state lengths by replaySlowWindow in engineNoise.test.ts, which
  replays the app's steady-reg run with its noise in the engine's draw order and must equal
  the engine's finalProfits bit for bit. When the hot loop's noise draws or their order
  change, change the replica with them. Other quoted figures came from a temporary
  instrumented hot loop that must never be committed.
- Slow-tilt tests must not all run at tiltSlowRecoveryFrac 0.5: there r equals 1 - r, so
  swapping the recovery and hold fractions passes. The anchored replica runs at 0.25 and
  the windowed exit is pinned at 0.25 and at 1 (where only `<=` ever ends a state). The
  first block of each tilt window includes point 0 (x = 0 before the first tournament);
  engineNoise.test.ts pins slowBlockMin with a heads-up path that stays above 0.
- scripts/profile_hot_loop.ts profiles what Run sends: its tilt cases build the input from
  the realistic-solo and steady-reg presets through buildSimulationInput (windows 250 /
  1000, 3 000 tournaments); the *-all-time twins unset the windows. A hand-written tilt
  input there once left tiltSlowThreshold unset, so its slow tilt never ran.
- scripts/result_digest.ts digests both tilt paths: scenario:*:noise carries the app's
  windows, scenario:*:noise-all-time leaves them unset (the engine API default). A speed
  change to the window code must keep both lines.
- RoiStdErr is capped at ROI_STD_ERR_MAX (0.5) in the field. persistence.ts repeats it as a
  literal 0.5 in its clamp, and modelPresets.test.ts ties the two through decodeState.
- PKO knockouts follow the uniform-killer progressive tree (compileEntry `pkoKoCash`, the
  PKO branch of the hot loop): the knockout made when j + 1 players remain is a
  Bernoulli(1/j), the winner's last knockout is certain, the gap to the next knockout is
  drawn as floor(j/U) + 1, and the winner keeps the expected own final head
  (`pkoWinnerHead`) as a fixed amount. Each knockout is multiplied by a mean-one log-normal
  whose log-sigma depends on the finishing place (`pkoKoLogSigma`), sized by an O(N)
  ten-moment recursion of the tree (`pkoTreeVarianceByPlace`), so every place's bounty
  variance is the tree's, the winner included. compiledEntryMoments reads the same
  `pkoHaulVariance`. Per-tournament σ equals the tree's to rounding (under 1e-9 relative,
  pinned by scheduleMoments.test.ts) from 2 players up (bounty share 0.2-0.9, ROI -50 % to
  +200 %). The old Poisson count with a flat 0.4 head noise
  read 1.39x heads-up, 1.13x 6-max, 1.05x at 18 players, and paid a heads-up winner no
  bounty in 37 % of wins. Do not switch models at a field size: the log-variance is smooth
  in N and the place and tends to about 0.43 in big fields (why 0.4 used to work there).
- Do not put a flat per-KO head noise back on PKO: on top of exact knockouts it
  double-counts the head spread the tree already has (2-7 % too much σ at small fields
  with a high ROI or bounty share 0.9). The row field `pkoHeadVar` no longer exists: types, gameType, compileEntry, the CSV
  import, the preview, formatComparison and the scripts dropped it, and
  `normalizePersistedState` removes the key from every stored row on read (old saves carry
  0.4 on every PKO row because the old load stamped it; they load as the same state under
  the same model preset, persistence.test.ts). An untyped engine input that still carries
  the key, with any value, compiles byte-identically to the clean row (engine.test.ts).
  Do not reintroduce a per-KO head-size knob on PKO. A mysteryBountyVariance on an explicit PKO row still stacks as its own
  channel.
- Where the Bernoulli count at mean cash already spreads more than the tree (2nd place in
  fields of 4 to 44, 3rd in fields of 5 to 10; up to +3.8 % in sd, at 2nd of 7), no
  per-knockout factor can narrow it: in the tree a player who knocks out more meets smaller
  heads. compileEntry instead shrinks only the hauls that hold a knockout toward their own
  mean m' = m / (1 - p0): H' = shrink x H + (1 - shrink) x m' (`pkoHaulShrink`,
  `pkoHaulShift`; the hot loop applies it when the haul is above 0). p0 = i / (N - 1) is the
  exact chance of no knockout, the same in the count and in the tree, so the shrink always
  lands exactly on the tree's variance. With a mysteryBountyVariance x the target is
  (treeVar + meanSquare) e^x - meanSquare, the same stacking as on the factor side. Shrink
  and factor are both the identity where the count meets the tree (shrink^2 0.9996 at 2nd
  of 44, factor log-variance 4.3e-4 at 2nd of 45), so nothing switches at a field size. Do
  not shrink toward the whole place mean (it pays every non-scoring runner-up a bounty: P(no
  bounty) 0 where the tree has up to 33 %), do not mix with the mean, and do not switch the
  factor off again.
- The PKO construction matches each place's first two moments, not the third (skew at 9
  players, engine vs tree: winner 0.54 vs -0.12, 3rd 0.52 vs 0.39). Do not report the skew
  gap as a variance bug.
- PKO sampler tests: 'sample sigma and mean agree with compiledEntryMoments' compares the
  sampler with the engine's own analytic, so a model change that moves both passes it (the
  old Poisson model did). Two checks are independent of it. scheduleMoments.test.ts 'samples the tree's mean,
  variance and chance of no bounty at every place, the shrunk ones included' works out the
  exact law of the sampled haul from the knockout law and pkoHaulShrink / pkoHaulShift, with
  no sampling, and holds it to the tree to 1e-9 at every place of fields 2 to 44. hotLoop.test.ts
  'plays the enumerated tree at every finishing place' is the only check of the hot loop's
  draw itself (fields 4 to 9, every killer assignment enumerated; the 3-player field stays
  out because a fair coin's kurtosis of 1 makes the kurtosis-based SE of the variance zero).
- scripts/result_digest.ts ends with a bounty:* block: PKO at 4, 6, 9, 18, 44 and 45
  players, a PKO range of 30-60 (plays 33 to 57 entrants), and ranged Mystery and Battle
  Royale rows, each in both calibration modes. The PKO rows above it play 1 200 to 3 000
  players and never reach the shrunk places, so a PKO change is byte-neutral only if the
  bounty:* lines are unchanged too. Add new digest cases at the end of the script, so an
  older digest still compares with `cmp` on its head.
- Benchmark two builds in separate processes: in one process the first-loaded copy of the
  engine ran 10-15 % faster than a byte-identical second copy, so interleaving inside one
  process shows a fake regression.
- All bounty formats share the per-sample STREAM_BOUNTY stream, so on a schedule that mixes
  PKO with Mystery or Battle Royale rows the PKO change moved the Mystery / BR draws too.
  Byte-identity with the old engine holds only for schedules with no PKO row.
- The PKO tree walk costs about 5 % per tournament on a 3 000-player row against the old
  Poisson draw; single tables got faster. The PKO runtime band was re-measured on the tree over all 55 cells: 6.72 G tournaments,
  every SE <= 0.45 %, largest gap 0.59 %, so it stays 2 %. SIGMA_ROI_PKO was refitted on a
  grid read off the current compile; its resid went from 11 % to 5 %.

- Canonical σ grids are read off the compile, not sampled: `resweep_sigma.ts` takes each
  cell from `compiledEntryMoments`, exact for a single row with independent tournaments
  (about a second per format); `fit_runtime_sigma_bands.ts` is where the hot loop is
  checked against that σ. The July 2026 PKO grid had drifted to 0.67-1.05x the engine (the
  October `mtt-gg-bounty` curve raised σ by 2-49 %, the elimination tree lowered it by up
  to 7 % at field 50) and nothing failed. scripts/lib/sigmaSurfaces.test.ts compares every stored cell of the freeze, PKO and Mystery grids,
  and the five points of the Battle Royale line, with the compile (1 %), and
  runtimeSigmaBands.test.ts ties every band cell of all four formats (175) to today's
  formatRuntimeSigma (1 %). The same drift had hit the other surfaces: the Mystery grid
  read 1.00-1.16x the compile, the freeze grid 1.04x at field 200, and the BR line, fitted
  to a hand-built $50 row, 27 % under the card. When the compile, a payout table
  or a finish model changes, re-run `FORMAT=<format> npx tsx scripts/resweep_sigma.ts` and
  `refit_2d_logpoly.ts` together; do not go back to a Monte-Carlo resweep for the grid.
- The freeze grid's seven ROI columns are copies of one another (freeze-realdata-linear
  plays one shape whatever the ROI), so leave-one-cell-out there is in effect in-sample.
  The held-out unit for freeze is the field: its leave-one-field-out max is 14.24 % at
  field 50 000, hence resid 15 %. The canonical freeze grid comes from `resweep_sigma.ts
  FORMAT=freeze`; the Monte-Carlo producer fit_beta_freeze_realdata.ts was deleted because
  a run of it would overwrite the exact grid with a noisy one. The compile-read artifacts
  carry no globalR2 or cRoiLinear.r2 (on the freeze grid that R² is 0/0).
- SIGMA_ROI_MYSTERY_ROYALE and scripts/fit_br_fixed18.ts / xval_br.ts take the BR card's own
  row (`buildFormatRuntimeRow`, the $10 ticket); a hand-built $50 row draws the $25
  envelope table and read 27 % under the card.
- Check a surface off its grid densely, every field up to a few thousand players,
  not just midpoints: the freeze line misses by up to 13.3 % at field 260 (σ stays at
  4.40-4.51 BI from 200 to 260 players and then climbs), the PKO surface by 9.7 % around
  fields 260-300.
- A planning card's σ is compiled at the point it shows (`buildRuntimeSigmaBands`,
  `buildOceanKoSigmaBand`, or the schedule's `buildExactBreakdown`). `computeConvergenceRows`
  takes it as the required `sigmaBands` input and prints a dash without one. Do not give
  that path, or `computeProveEdge`, a default or fallback σ: a forgotten argument must print
  nothing, never a plausible number (the closed-form surfaces were up to 107 % off the card,
  Mystery field 50 at ROI +80 %; `scripts/surface_vs_card_gap.ts` measures them). NaN means
  'no σ' and Infinity a zero edge; formatters check `Number.isNaN` first, and a σ-less
  prove-edge card hides its answer line, zone warning and band footnote. Mix weights that
  are not shares give a NaN Mix σ.
- Card-level σ tests must not use the default finish model: `powerlaw-realdata-influenced`
  gives exactly power-law's σ at the planning rows, so a band built without the card's
  finish model would pass. `PlanningCardsSigma.test.tsx` uses plackett-luce for that reason.
- The KO EV a row plays is held at or above `knockoutFloor` of the pmf it plays
  (bountySplit.ts): winnerTake x Σ pmf·w / w[0], where w is the place shape the engine
  spreads the KO EV over (PKO tree hauls, envelope-window knockout counts, Ocean collected
  heads) and winnerTake what winning guarantees: 2 x buyIn x share for PKO and Ocean KO
  (own head plus the runner-up's), one envelope of the row's pool for Mystery (the whole
  pool for an empty window), and for Battle Royale min(makeBrTierSampler(buyIn).meanValue,
  N x head), the envelope the hot loop draws, not the pool's own. The floor is never above
  the ceiling; heads-up they are equal. Do not replace it with the no-edge KO EV (it sits
  under the old split on about half the grid and kills the cash half of the slider) or
  with pmf[0] x winnerTake (it still pays a PKO winner less than the own head).
  `holdToFloor` runs after BOTH exits of settleBountyAgainstPool, the plan's and the
  ceiling search's: heads-up the floor is the ceiling, and a cash side the first-place
  floor lifts at the ceiling's fixed point leaves a residual under both. A row the floor
  pushes over its ROI is blocked with the cause `knockout-floor` (pinned ITM) or
  `fixed-shape-over` (a fixed shape).
- `scripts/fit_runtime_sigma_bands.ts` with `BANDS_FILTER` writes only the filtered cells
  to `scripts/fit_runtime_sigma_bands.json`, overwriting the other formats. Save the file
  first and merge in node so the `JSON.stringify(..., null, 1)` formatting stays identical.
  `BANDS_RESUME=1` with a larger `BANDS_BATCHES` adds batches to existing cells.

### Streak statistics

- "Avg flatline" (breakevenStreakMean) is the first return measured at EVERY tournament,
  from the same 240-or-fewer checkpoint starts (scanFirstReturns in pathChords.ts, fed by a
  per-shard profit trace written in the hot loop). The checkpoint grid can see a return only
  from the second checkpoint on, so it read 1.4x long at 1 000 tournaments and 4.6x at 20
  000. Runs of 240 or fewer tournaments keep the grid expression, which is exact there. The
  furthest-chord statistic (longestBreakeven, the chord histogram) deliberately stays on the
  grid; it is within a few % of the per-tournament value.
- The first-return sweep needs no heap: every open level the path is below sits above the
  path, and a new start opens at the path, so each of the two waiting stacks stays sorted. A
  version that called a helper every tournament inside simulateShard cost about 40 ns per
  tournament because V8 does not inline into that huge function. Keep per-tournament work in
  the hot loop to a single store and do the rest in a separate sweep.
- Integer-length histograms (histogramFromCounts, histogramOfLengths) start at the shortest
  length that occurs and centre their bars on whole lengths (edges at len ± 0.5, times
  scale), every bar holding the same number of lengths. Bars starting at 0 left the first
  bar a length short (empty at width 1), and break-even chords cannot be 1 grid step long
  except on an exactly flat step. Recovery lengths use the same layout, never histogramOf's
  real-width bins. The chart hover for "tourneys" prints the lengths a bar holds via
  integerBinLabel. cashEngine.ts histogramOfInt still has the old floor(v / w) layout.
- A cent quote 'strictly above x' goes through centAbove (resultStats.ts):
  (floor(x*100)+1)/100 equals x for about 6% of cent amounts (18.4*100 =
  1839.9999999999998).
- ComputeScalarStats takes the mean of a constant sample as that value (min === max).
  Summing S copies of -232.2 is off by a few ulps, which used to give a stdDev of 1e-11 that
  passed every stdDev > 0 guard: skew ±1, kurtosis -2, Sharpe -2e13, and '1 tournament to
  ±5% ROI'.

### Cash, explorer and ResultHub

- The σ gap sentence under the cards has two decimals (`SIGMA_GAP_DECIMALS`). At the cards'
  one decimal it read 0.2 BI under cards of 5.9 and 6.2 in 7 of the 12 states. Do not derive
  it from the two rounded cards either: that prints 0.3 next to a 3.8% that belongs to 0.23.
- The cash engine now stores -2 for a path with no drawdown too, as the hot loop does.
  Before, it stored 0, which put such paths into the recovery median, p90 and histogram as
  "recovered in 0 hands". A real cash recovery is always at least 1 hand, so a 0 can never
  be a recovery. When every run is free of drawdown, the recovery chart shows
  `cash.chart.recovery.noDrawdown`, not the "nobody climbed back" sentence.
- ResultHub lookup rate limit: a click with several nicks is one route call (repeated
  `username` params, at most `OBSERVED_USERNAMES_MAX_COUNT`), charged with
  `TokenBucketLimiter.take(key, now, cost)` all or nothing. Do not go back to one request
  per nick: a refused partial batch spent the tokens that had refilled, and the per-token
  Retry-After (1-2 s) never let a 10-nick click (20 s from empty) through. A single nick
  keeps the old request and the old response shape. A batch answers `{ results: [{ status,
  body }] }`, where each entry is exactly the single-nick answer.

### Second pass (late findings and review notes)

- PrimeDope pass with the PD finish model off: a row whose stamped itmRate misses
  withinTargetEv is compiled again with itmRate undefined (calibrateAlpha), and that compile
  is used ONLY if it lands closer to the ROI (a 9-max SNG at +5 % used to simulate +145 %).
  Never adopt it unconditionally: on linear-skill rows a free ITM can land much further away
  (satellite 100 at +100 %: +104.5 % stamped against +56 % free). The fallback also drops
  finishBuckets, which calibrateAlpha has no notion of; the notice, the hint and
  ARCHITECTURE say so. Rows that already hit keep their ITM and their bytes. Warning kinds
  are three exclusive branches: primedope-target-clamped (PD finish model on),
  primedope-free-itm-unreachable (finish model off, still missing after the retry),
  target-unreachable (alpha pass).
- compileSingleEntry raises calibrationWarning kind "target-unreachable" on the alpha path
  when an alpha-adjustable model, or any model whose KO EV the bounty pool cut
  (`settled.poolCut`) or the KO floor lifted (`settled.floorLift`), misses withinTargetEv. It uses the same tolerance as
  validateSchedule, and validateSchedule checks every field size on both ITM branches
  with the engine's own Battle Royale centre, so a validated row never gets it (0 over a
  75,600-row grid, 80,000 fuzz rows and 43,560 free-ITM ranged rows). The engine pays no row more bounty EV than the pool holds nor less than its finishing
  places guarantee, so a row whose cash side cannot carry the rest, or cannot come down far
  enough, misses in the engine too, gets target-unreachable and is blocked; validation, preview and engine agree on every line of a 1.59 M-line grid. Do not replace it with "always take expectedProfit from the pmf": that moves
  expectedProfit by 1e-13..1e-10 for every row and breaks byte-identity.
- tiltChannelsActive and noiseChannelsActive both live in convergencePolicy.ts, and the
  first calls the second's tilt half. They must mirror simulateShard's tiltFastOn /
  tiltSlowOn, including the 500 default for an unset tiltSlowMinDuration. Do not put a
  second copy back in modelPresets.ts.
- ROI_STD_ERR_MAX = 0.5 does not and cannot stop a run from losing more than it paid in. The
  hot loop applies the skill shift to the ticket price (bulletCost = single x (1 - delta)),
  so any negative shift costs more than the nominal buy-in. At 0.25, 3-4% of 100-tournament
  runs still do it. Lowering the bound would only refuse honest small-sample uncertainty
  (30-40 pp after a few hundred large-field MTTs).
- integerBinLabel treats a bar as [lo, hi): it serves both half-integer edges (seats,
  streaks) and the breakeven-chord histogram, whose edges are scaled by N/K and are whole
  numbers when N is a multiple of 240.
- The bankroll box commits each complete keystroke, so its Escape must restore the value
  from the start of the edit (useBankrollDraft keeps it in a ref), not just drop the draft.
- Demo rows of a game type that carries its own ITM (Battle Royale) must set itmRate
  explicitly when the scenario's global target is on. scenarios.test.ts now checks every BR
  row is at or above 3/18 after applyItmTarget.
- Tilt can move ROI either way. The slow channel adds +tiltSlowGain in its 'up' state
  (steady-reg uses 0.05), and tiltFastGain may be positive. Any copy or comment about tilt
  must not say it lowers the mean: say the figure is before tilt and the MC mean is what the
  runs averaged.
- The CSV thousands guard has a players + buy-in reading only when the suspicious value has
  exactly one comma. With more groups, use row.importErr.thousandsCommaGroups, which advises
  the joined number only.
- In the FinishPMFPreview hero strip, the ROI chip's rounded figure decides the sign and
  colour of both chips. A neutral net still prints signed money (moneyFmt keeps a minus),
  because a 0.0% ROI on a big ticket can still be dollars.
- The trajectory EV line carries simulatedMean only under a live tilt channel.
  trajectoryEvLegend uses it to name the MC mean beside the pre-tilt EV, so don't drop the
  field when you refactor the line metadata.

## Speed Work Keeps The Bytes

The run got faster in three places without moving a number; a later "simplification"
back to the obvious code costs 2-4x. Do not undo these without re-measuring:

- The per-sample chord scan is `scanPathChords` (`pathChords.ts`), O(K log K). The
  two-scan O(K²) definition stays in the same file as `scanPathChordsReference`: it is
  the NaN fallback and the oracle of `pathChords.test.ts`. Segments share endpoints, so
  "some segment from j on covers this level" is a range test on the suffix minimum and
  maximum, and it switches off only once as j grows; the first return is a next-lower or
  next-higher lookup. A change to what a chord is goes into both functions.
- Envelope percentiles are order statistics, found by selection (`selectSortedRanks`),
  never by sorting each column. The typed-array sort orders -0 before +0 and puts NaN
  last; the selection recounts the sign of a zero result and a column with a NaN takes
  the sort. The Floyd-Rivest swap of the pivot must be a real swap (writing the pivot
  value back loses a -0).
- The top-3 swing catalog is one pass with strict `>` (equal values keep the lower
  sample index first, as the stable descending sort did).
- To prove "same bytes", run `scripts/result_digest.ts` on both builds and `cmp` the
  outputs. It digests the whole `SimulationResult` (typed arrays by their bytes, numbers
  with -0 kept) over a matrix of inputs: every scenario
  through `buildSimulationInput`, each format, schedule lengths 1, 2, 5, 239, 240, 241
  and past 4,000, sample counts 1, 2, 3 and above the 200,000 envelope cap, uneven shard
  splits in reverse order. The test suite alone compares runs with each other and would
  not notice a statistic that moved for every seed.
- Wall-clock on a busy machine is noise: measure `process.cpuUsage()` and interleave the
  two builds. One trial of inlining the generator into the hot loop could not be told
  from noise and was dropped.

## Audit Of 22 December 2026

- Prizes and costs are whole cents, so runs end exactly at zero or lose exactly the
  bankroll, and the float sum lands ~1e-13 to either side depending on the stake. Every
  comparison of a profit with 0 or with the bankroll takes `moneyTieEps` (1e-7 of the
  average ticket; the residue reaches 2e-9 after 200 000 tournaments). One entry keeps
  `MONEY_TIE_TOLERANCE` (1e-9), pinned by the downside test. Test a new share or risk
  figure at $1 and at $10: it must not move.
- Cash `wrStdErr` is part of every risk figure on the results page: the paths draw it and
  `cashAsymptoticRisk` integrates over it. Once P(true winrate <= 0) reaches the target risk
  no bankroll is enough and the figure is ∞; that is the answer, not a missing value. Kelly
  stays at the entered winrate and the page says so.
- "Include rakeback" off in Cash is a second run: the displayed input, the same seed,
  `advertisedRbPct` 0. Do not bring back a shift of the finished result: drawdowns, streaks
  and shares of whole paths do not follow from it, and next to shifted finals they
  contradict the page. `MAX_TOTAL_SIM_HANDS` caps the rerun at the length of one run.
  Its worker job must not touch `status`, `result` or `resultInput`, or the page calls the
  displayed run stale.
- `shiftResultByRakeback` builds `samplePaths` and `envelopes` on first read. Spreading its
  result (`{ ...shifted }`) reads both and brings the cost back.

## Good Defaults For New Agents

- Start read-only.
- Assume old findings may be stale.
- Verify before escalating.
- Prefer small, typed helper modules over growing giant UI files.
- Keep cleanup separate from feature changes.
- When in doubt, leave a better ledger than the one you inherited.

## Minimum Handoff Standard

If you finish a meaningful audit or refactor, update this file when you learn a
new recurring lesson that future agents are likely to trip over.

Good additions are:

- a class of stale finding people keep repeating;
- a policy/runtime mismatch that created false confidence;
- a branch/process habit that keeps surprising new sessions;
- a testing/build caveat that changes how to verify the code honestly.
