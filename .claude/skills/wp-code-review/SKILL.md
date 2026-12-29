---
name: wp-code-review
description: Review a finished plan's change on three axes — Spec, Standards, Correctness — in isolated read-only reviewers, before the wrap-up.
disable-model-invocation: true
argument-hint: "[@<plan path>]"
---

# Code Review

Three **unanchored** reviewers judge one finished change, one axis each, each in a fresh context
with read-only tools (`.claude/agents/wp-code-reviewer.md`):

- **Spec** — does the code do what the plan asked, no less and no more?
- **Standards** — does it follow this project's documented rules?
- **Correctness** — does it work, and does it stay safe?

The axes stay separate from brief to report: code can follow every rule and build the wrong thing,
or build the right thing against the rules, and one axis must never mask another.

Optional: the user types it when they want a review, after the plan's work is done (its last
`## Tasks` row is `☑`, or, with no `## Tasks` table, its code is built and tested), before
`/wp-module-save-implementation`.
The Decision check and Flow check of `.claude/rules/workspace-build-loop.md` already ran on every
chunk; this review leaves them there.

## Step 1 · Locate the plan

Take the first source that yields a plan:

1. A plan path in the arguments (`/wp-code-review @project-memory/modules/<name>/plans/<file>.md`)
   → that plan, no confirmation needed.
2. The plan whose `## Tasks` rows this session ticked.
3. A scan of every module: `grep -H "^> \*\*Status:\*\*" project-memory/modules/*/plans/[!_]*.md`,
   keeping each plan at `Building` whose `Detail` reads `M/M` or is absent (no `## Tasks` table).
4. Nothing found → ask for the plan path in one line, and wait.

A plan from source 2 or 3 is a guess: confirm it in the same `AskUserQuestion` call as Step 2's
fixed point — the plan question first, the candidates as its options, the inferred one recommended
(**Question pattern** in `.claude/skills/_shared-conventions.md`). A different pick re-infers the
fixed point and asks it again.

The chosen plan still has `☐` rows → name them and stop: the review judges a finished change.

## Step 2 · Pin the change and write the diff file

A `.git` folder → git. `tf workfold .` names a mapping → TFVC; run `tf` as `wp-tfvc` says (from
PowerShell, `/noprompt` on every command).

Ask for the fixed point through the **Question pattern**, the inferred option first:

| VCS | Recommended | Alternatives |
|---|---|---|
| git | the commit that added the plan: `git log --diff-filter=A --format=%h -- <plan path>` (empty → drop this option) | the merge-base with `main`; a ref the user names |
| TFVC | pending changes, when `tf status . /recursive /format:brief` lists any | a shelveset; a changeset range read from `tf history . /recursive /stopafter:20 /format:brief /noprompt` |

Build the diff:

| Fixed point | Commands |
|---|---|
| git ref | `git rev-parse <ref>` resolves · `git diff --merge-base <ref>` · new files: `git ls-files --others --exclude-standard` · commits: `git log <ref>..HEAD --oneline` |
| TFVC pending | `tf diff . /recursive /format:unified /noprompt` · new files: the `detected change(s)` list of `tf status` |
| TFVC shelveset | `tf diff /shelveset:<name>[;<owner>] <server path> /recursive /format:unified /noprompt` — `<server path>` from `tf workfold .` |
| TFVC range | `tf diff . /version:C<from>~C<to> /recursive /format:unified /noprompt` · changesets: `tf history . /version:C<from>~C<to> /recursive /format:brief /noprompt` |

Write the diff to one file outside the repo (the session's scratch or temp folder), so every
reviewer reads the same bytes and nothing lands in a commit. New files the diff misses (git
untracked, TFVC detected) go in each brief as files to read whole.

**Done when** the fixed point resolves, the diff file is non-empty, and the changed-file list is in
hand. A bad ref or an empty diff stops the skill here, before any reviewer starts.

## Step 3 · Spawn three reviewers in parallel

Three Agent calls in ONE message, `subagent_type: wp-code-reviewer`. A brief carries paths and the
axis question only: the diff file, the changed-file list, the commit or changeset list, the new
files to read whole, and that axis's sources below. The build history, the session's conclusions
and the fixes already made stay out of every brief: they anchor the reviewer.

**Spec** — source: the plan file. Brief:

> Judge the diff against the plan. Report (a) requirements in Goal, Definition of Done or a
> `## Tasks` `Done when` cell that are missing or partial; (b) behaviour the plan never asked for
> — scope creep, judged against Boundary, Touch points and the Class & file map; (c) requirements
> implemented wrong, including code that departs from a `☑ Resolved` row of
> `## Decisions & open items` or from the Technical Design. Quote the plan line in each finding.
> Return the verdict table too: every Definition of Done line and every `Done when` cell, marked
> `code present`, `code missing` or `needs your test` — a line only running the app can prove is
> `needs your test`.

**Standards** — sources, every one that applies to a file in the diff:

- always: `project-memory/stack-architecture.md` §0 and §2–§5, `.claude/rules/workspace-code-style.md`,
  `.claude/rules/workspace-reduce-coding-mistake.md`, the module's `MODULE.md` (Local conventions,
  Known gotchas), and this skill's `references/smell-baseline.md` (pass it as
  `.claude/skills/wp-code-review/references/smell-baseline.md`)
- SQL, in a `.sql` file or a Repository: the **Review checklist** of
  `.claude/skills/wp-database-design/SKILL.md` and of
  `.claude/skills/wp-database-design/references/query-design.md`; for a `.sql` file also
  `.claude/rules/workspace-sql-house-style.md`
- Repository or UnitOfWork code: `.claude/skills/wp-repository-unitofwork-pattern/SKILL.md`
- `.js` or `.cshtml`: `.claude/skills/wp-aspnet-mvc-frontend-standards/SKILL.md`
- `.cshtml` or a stylesheet: the **Review checklist** of
  `.claude/skills/wp-aspnet-mvc-frontend-standards/references/ui-ux-standards.md`, and
  `project-memory/DESIGN.md` when it exists
- a design-pattern class (Strategy, Factory, Template Method, Adapter, …): the **Review checklist**
  of `.claude/skills/wp-csharp-gof-design-patterns/SKILL.md`

Brief:

> Report each place the diff breaches a listed source, citing the file and the rule; then the
> smell-baseline judgment calls, per that file. A documented source overrides the baseline. Skip
> what the compiler enforces. Under brownfield mode (stack-architecture §0), new code is judged by
> the hard rules and changed old code by its local style, security-critical rules excepted.

**Correctness** — sources: the diff, the changed files, and `project-memory/stack-architecture.md`
§2.1, §2.4 and §4.1 (layers, the Api contract, transaction control). Brief:

> Report logic errors (a wrong condition, an off-by-one, a null path, a wrong branch); security
> holes beyond SQL parameterization (unencoded output in Razor or JavaScript, an action missing its
> authorization, unvalidated input reaching a query, a file path or a redirect); data loss or
> corruption (a multi-table write outside a UnitOfWork transaction, a partial update); shared
> mutable state (a static field, state held in a Worker); a broken API contract (a property renamed
> or removed on a Result an Api endpoint returns — stack-architecture §2.4); a critical path that
> swallows or loses an exception. Parameterization, N+1 and naming belong to the Standards axis.

**Done when** all three reports are back. Custom agents run in the background: wait for all three
notifications before Step 4.

## Step 4 · Write the review into the plan

Append `## Review` to the SAME plan file. The plan already has one:

- a row is still `☐ Open` → resume it at the round its header names, in place of a new review;
- every row is settled → this run is a new review at round 1: it replaces the section but carries
  over each `Won't fix` row, matched as in Step 6, so Step 5 asks only about the others.

```markdown
## Review

> Reviewed: YYYY-MM-DD · fixed point `<ref | pending | shelveset name | C<from>~C<to>>` · <N> files · round <N>/3

### Spec

| # | Sev | Where | Finding — why | Fix | Seen | Status |
|---|---|---|---|---|---|---|
| S1 | 🔴 | `Path/File.cs:42` | ... | ... | R1 | ☐ Open |

| Definition of Done / Done when | Verdict |
|---|---|
| <the line, as the plan writes it> | code present · code missing · needs your test |

### Standards

(same table, rows R1, R2, …)

### Correctness

(same table, rows C1, C2, …)
```

Copy each reviewer's rows as returned, adding only `#`, `Seen` and `Status`: no merging and no
re-ranking across axes. `Seen` lists the rounds that reported the row (`R1, R3`; a row carried over
from an earlier review starts with `earlier`). The Spec verdict table is copied whole; its
`needs your test` lines are the user's retest list. An axis with no findings keeps its heading and the reviewer's one line.

| Status | Set when |
|---|---|
| `☐ Open` | this step writes it; `☐ Open · round N failed` after a failed fix round (Step 6) |
| `☑ Fixed` | the row passes the three gates of Step 6 — set by Claude for 🟡 / 💭, on the user's confirmation for 🔴; `☑ Fixed · not re-reviewed` after the final decision |
| `Won't fix — <why>` | the user left the row unpicked (Step 5, or the final decision of Step 6), or its last fix failed a gate |

Then the status header: `Building`, its `Detail`, today's `Updated` (`.claude/skills/_status-header.md`),
and the `> **Resume:**` line — rewritten at every stop of Steps 5–7.

## Step 5 · Pick what gets fixed

Ask through `AskUserQuestion`, `multiSelect: true`: which `☐ Open` rows to fix, every 🔴
recommended. Each unpicked row becomes `Won't fix — <reason>`, the reason inferred (a nit, outside
the plan's scope, a judgment call) and named in the reply so the user can correct it. No row left
`☐ Open` → Step 7.

## Step 6 · Fix and re-review — three rounds, then the final decision

Step 3's review is round 1. Each pass below is the next round, and **round 3 is the last review**.

Before a row's first fix, copy each file it will touch to `<scratch>/pre-fix/<path>` in the
session's scratch or temp folder, unless a copy is there already: the revert point when a fix makes
things worse.

One round, over the picked rows still open:

1. **Fix** in this session through the workflow's act loop (`.claude/rules/workspace-workflow.md`
   Step 2): code → build → Decision check → Flow check (`.claude/rules/workspace-build-loop.md`).
   Note the files each row's fix touched.
2. **Re-review blind** — rewrite the diff file for the same fixed point (Step 2), then re-run only
   the axes whose rows were fixed, with the Step 3 briefs unchanged. The previous findings stay
   out of every brief, so the reviewer judges the code afresh.
3. **Match** every reported finding against the whole table, `Won't fix` rows included. The same
   file and the same defect is the same row, whatever the wording or line number; add this round to
   its `Seen`:
   - a `Won't fix` row → 🔁 it keeps its status and reason, and stays unasked until the final
     decision;
   - a row fixed in this or an earlier round → 🔁 the fix **failed**: `☐ Open · round N failed`;
   - no row → 🆕 a new row, `☐ Open`. A new 🔴 inside a hunk this round touched also **fails** the
     row whose fix touched it: the fix made it worse.

   A match Claude cannot call goes to the user as a question.
4. **Gates** — a row is fixed when all three hold:
   1. build green, Decision check and Flow check clear;
   2. the re-review did not fail it;
   3. a behaviour finding (a Spec `needs your test` line, a Correctness logic error) passes the
      user's retest — a plain You now line, and the round waits for the report.
5. **Close** — 🟡 and 💭 rows that pass → `☑ Fixed`. 🔴 rows that pass → listed with their
   evidence (build, re-review, retest) in one `AskUserQuestion`, `multiSelect: true`; each row the
   user confirms → `☑ Fixed`; a row the user rejects → `☐ Open · round N failed`.
6. **Go on** — no `☐ Open` row left → Step 7. After round 2 → the 🆕 rows go through Step 5, then
   round 3 takes the picked and the failed rows. After round 3 → the final decision.

**Final decision** — the last time any row is asked, through `AskUserQuestion`, `multiSelect: true`:
fix it, or leave it for good. It lists every `☐ Open` row, plus every `Won't fix` row round 3
reported again. Each option opens with its mark, and its description says what the user needs to
decide:

| Mark | Row | Description carries |
|---|---|---|
| `🆕 New in round 3` | first reported in round 3 | the finding and its fix |
| `🔁 Asked in round N` | in the table before round 3; `N` = the first round in `Seen` (`earlier` → `🔁 Asked in an earlier review`) | the earlier `Won't fix` reason, or what was tried and what the reviewer still says |

- Unpicked → `Won't fix — <why>`; a row that already had a reason keeps it.
- Picked → one last fix, closed by gates 1 and 3 alone → `☑ Fixed · not re-reviewed`. A fix that
  fails a gate → the user picks through `AskUserQuestion`: revert it, or keep the current code;
  either way `Won't fix — <why>`.

A revert copies the row's files back from `pre-fix/`; a file another row's fix also touched → ask
before overwriting it.

**Done when** every row is `☑ Fixed` or `Won't fix — <why>`.

## Step 7 · Hand off

**Handoff** in `.claude/skills/_shared-conventions.md`:

- **Done** — the plan path, with the count per status (`☑ 4 · Won't fix 2`) and the rounds run (`round 3/3`).
- **Attention** — each 🔴 that ended `Won't fix` or `☑ Fixed · not re-reviewed`, one leaf, by its `#`.
- **You now** — `nothing` once every row is settled; a stop inside Step 6 names the retest or the
  question it waits on.
- **Next** — type `/wp-module-save-implementation`: its impl record carries every `Won't fix` row
  into **Ruled out**.
