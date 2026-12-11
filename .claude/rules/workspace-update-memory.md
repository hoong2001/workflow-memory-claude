---
paths:
  - "project-memory/modules/**"
---

# Update Memory (task wrap-up rule · Step 3)

Judge each item; touch files only as needed. Branch D one-off tasks stop at `/wp-task-record`; nothing below applies except the item 7 friction reminder, which that skill carries.

## 0. Review the change → the plan's `## Review` — REMIND in one line, when the plan's work is done (its last `## Tasks` row is `☑`, or, with no `## Tasks` table, its code is built and tested) and it has no `## Review` yet: "Ready for review → type `/wp-code-review`, or `/wp-code-review skip <reason>` when it needs none"; the user runs it, and item 1 follows once its findings are settled

## 1. Record this task (core) → `project-memory/modules/<name>/impl/<name>-<date>-<slug>.md` — REMIND in one line: "Ready to record → type `/wp-module-save-implementation`"; the user runs it
The record's sections are the template in `.claude/skills/wp-module-save-implementation/SKILL.md` Step 1; the skill also lightweight-syncs `<name>-flow.md` (item 4).

## 2. Hit a gotcha → backfill the "Known gotchas" list in `project-memory/modules/<name>/MODULE.md`
So the same trap isn't hit again.

## 3. Plan saved? → `project-memory/modules/<name>/plans/<name>-<date>-<slug>.md` (`/wp-module-plan-discuss`)
Use the same name as its impl file so they pair up.

Before you walk away, its status header and `> **Resume:**` line match reality — values and rules: `.claude/skills/_status-header.md`.

## 4. Update the index
- New module → add a row to the module map in root `CLAUDE.md` (**path + one-line description**).
- Code changed → `<name>-flow.md` is already lightweight-synced by `/wp-module-save-implementation` (item 1). Only rerun the full `/wp-module-code-trace-flow` if the change was a large structural rewrite the lightweight sync flagged as needing a full re-trace; the build-loop flow check may already have run it.
- Generic behavioral rule changed → update `.claude/rules/`.

## 5. Architecture changed → update `project-memory/stack-architecture.md`

## 5b. Changed the system's WHAT? → JUDGE, then REMIND
The overview (`project-memory/overview/system-overview-spec.md`) is a curated system-level WHAT, not
a module inventory. A new user-facing capability, a new subsystem, changed scope, or a module that
now creates, reads, updates or deletes a data entity it did not before (a cell of the §5 CRUD
matrix, when the overview has one) → REMIND the
user in one line with your reasoning and a proposed one-line entry; the user decides, and on their
yes you add it. A localized fix or tweak → nothing.

## 6. Wrap-up check: is root `CLAUDE.md` still lean? If too long, move details to the module layer or `.claude/`, leaving only path links.

## 7. Did the session hit friction? → REMIND the user to type `/wp-retro`
A smooth session has nothing to teach, so remind only when at least one of these was observed in
this session — and name the one that fired:
- a build needed 3+ rounds, or stopped on the 5-round / same-error limit
- the user corrected a convention a rule, skill, or hook should already have enforced
- a hook fired, or fired on good work and had to be routed around
- one fact took 10+ search calls to find, or could not be found at all
- a decision-check conflict, or a new `Known gotchas` line in item 2

Remind once per session, after the item 1 reminder, as one line: `friction: <signal> → type
/wp-retro to run a retro`. None observed → say nothing.

## 8. Reached a commit point? → REMIND the user in one line
The task's build is green and tested, or its plan went `Done`, and `git status` shows changes →
`git: <N> files changed → ask me to commit (wp-git)`. Nothing changed, or no git repo → say nothing.
`wp-git` owns what happens next.

End with the handoff (**Handoff** in `.claude/skills/_shared-conventions.md`): an item 5b judgment waiting on the user is You now, with "on your yes, add the proposed line to the overview" as Next; an item 7 reminder is an ⚠️ Attention leaf (or Next, when nothing else is); an item 8 reminder is a 👉 You now leaf.
