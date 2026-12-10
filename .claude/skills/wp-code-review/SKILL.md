---
name: wp-code-review
description: Review a finished plan's change on three axes — Spec, Standards, Correctness — in isolated read-only reviewers, before the wrap-up.
disable-model-invocation: true
---

# Code Review

Three **unanchored** reviewers judge one finished change, one axis each, each in a fresh context
with read-only tools (`.claude/agents/wp-code-reviewer.md`):

- **Spec** — does the code do what the plan asked, no less and no more?
- **Standards** — does it follow this project's documented rules?
- **Correctness** — does it work, and does it stay safe?

The axes stay separate from brief to report: code can follow every rule and build the wrong thing,
or build the right thing against the rules, and one axis must never mask another.

Runs once per plan: after its last `## Tasks` row is `☑`, before `/wp-module-save-implementation`.
The Decision check and Flow check of `.claude/rules/workspace-build-loop.md` already ran on every
chunk; this review leaves them there.

## Step 1 · Locate the plan

The user names it; otherwise grep the module's status headers
(`grep -H "^> \*\*Status:\*\*" project-memory/modules/<name>/plans/[!_]*.md`) and take the plan at
`Building` whose `Detail` reads `M/M`. Several → ask which (**Question pattern** in
`.claude/skills/_shared-conventions.md`). Rows still `☐` → name them and stop: the review judges a
finished change. A plan with no `## Tasks` table qualifies at `Building`.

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

Append `## Review` to the SAME plan file. A re-run replaces the section; a finding marked
`Won't fix` that comes back keeps its status and reason.

```markdown
## Review

> Reviewed: YYYY-MM-DD · fixed point `<ref | pending | shelveset name | C<from>~C<to>>` · <N> files

### Spec

| # | Sev | Where | Finding — why | Fix | Status |
|---|---|---|---|---|---|
| S1 | 🔴 | `Path/File.cs:42` | ... | ... | ☐ Open |

| Definition of Done / Done when | Verdict |
|---|---|
| <the line, as the plan writes it> | code present · code missing · needs your test |

### Standards

(same table, rows R1, R2, …)

### Correctness

(same table, rows C1, C2, …)
```

Copy each reviewer's rows as returned, adding only `#` and `Status`: no merging and no re-ranking
across axes. The Spec verdict table is copied whole; its `needs your test` lines are the user's
retest list. `Status` is `☐ Open`, `☑ Fixed`, or `Won't fix — <why>`. An axis with no findings
keeps its heading and the reviewer's one line.

Then the status header: `Building`, its `Detail`, today's `Updated` (`.claude/skills/_status-header.md`),
and the `> **Resume:**` line from the handoff below.

## Step 5 · Hand off

**Handoff** in `.claude/skills/_shared-conventions.md`:

- **Done** — the plan path, with the count per axis: `Spec 1🔴 2🟡 · Standards 0🔴 3🟡 · Correctness 1🔴 0🟡`.
- **Attention** — each 🔴, one leaf, by its `#`.
- **You now** — which findings to fix: `AskUserQuestion`, `multiSelect: true`, every 🔴 recommended.
- **Next** — the picked fixes through the Step 2 act loop (build, Decision check, Flow check, then
  the user retests the rows they touch), each landed fix turned `☑ Fixed`; then type
  `/wp-module-save-implementation`.
