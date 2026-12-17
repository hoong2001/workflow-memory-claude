---
name: wp-system-conformance-plan
description: Turn a conformance report into ordered refactor batches, each with its before/after safety net, then hand each to module planning.
disable-model-invocation: true
---

# System Conformance Plan — from deviations to refactor batches

Input: a report written by `/wp-system-conformance-scan`
(`project-memory/overview/references/conformance-<date>-<slug>.md`). This skill fills its
`## Roadmap` section and changes no code. Each batch is built later through the main flow:
`/wp-module-plan-discuss` → `/wp-module-technical-design` → code → build → test.

**A batch the user puts on the roadmap is the explicit request** that `project-memory/stack-architecture.md`
§0 asks for before old code is changed to meet the rules. Rows left off the roadmap stay under §0's
brownfield rule.

## Step 0 · Confirm the starting point

- No report given → list the `conformance-*.md` files and ask which; none → tell the user to type
  `/wp-system-conformance-scan` first, and stop.
- The report's Sweep table holds a `not yet` row → the scan is unfinished; say so and stop.
- `## Roadmap` already filled → resume: report each batch's State and the plan it opened, and go on
  from the first batch still `todo`.

## Step 1 · Form the batches

Every `open` deviation row lands in exactly one batch or in `leave`.

- **rewrite** rows go to `leave`: per §0 they wait until work first touches their module, and then
  go into that module's `MODULE.md` (Local conventions / Known gotchas). The user may lift one onto
  the roadmap in Step 3; it becomes a batch of its own and is planned as new work.
- **mechanical** and **structural** rows form batches. A batch is one kind, one module (or one
  program while no module exists), and fits one plan. A mechanical change that fans across several
  modules is one batch, built as a wide refactor (**The wide-refactor exception** in
  `wp-module-technical-design`).
- Order the batches by risk removed per change: SQL safety and credentials (Q, K), then configuration
  (C), then another database and data access (X, D), then stack versions (V), then fixed values,
  code style and frontend (N, Y, W), then layers (L). Inside one level, the module with the most
  occurrences first.

Done when every `open` row is named by one batch or by `leave`.

## Step 2 · Give each batch its safety net

The safety net is the before/after check that shows the batch changed no behaviour. Claude builds;
the user runs the check, so each one is written as steps a person can follow:

| Batch touches | Safety net |
|---|---|
| SQL text | the same query with the same parameters returns the same rows before and after — the query and parameter sets named |
| Configuration | the program starts, reaches its database, and writes its log line — the screen or job named |
| Code moved between classes or layers | the same request returns the same response, or the same screen shows the same data — the requests or screens named |
| Frontend script or style | the same actions on the named screens give the same result and the same look |
| Stack versions | the build is green and every screen or job that uses the upgraded package is opened once — the list named |

Prefer inputs that already exist in the data. An input that must be created to test (a record, a
file) is named with how it is removed afterwards. A batch for which no check can be named is marked
`no safety net`, and goes to Step 3 as its own question.

Done when every batch has a safety net or `no safety net`.

## Step 3 · Agree the roadmap

Show the batches in order: id, rows, module, kind, occurrences, safety net. Then, through the
**Question pattern** (`.claude/skills/_shared-conventions.md`), one round of up to 4:

- which batches go on the roadmap now — the rest become `deferred`;
- each `no safety net` batch: write the check now, or defer it;
- whether any `leave` row is lifted onto the roadmap.

## Step 4 · Write the roadmap

Fill `## Roadmap` in the report, and set each deviation row's State to its batch id, `deferred` or
`leave`:

```markdown
## Roadmap
> Planned YYYY-MM-DD · each batch is built through `/wp-module-plan-discuss`; its plan carries the status.

| Batch | Rows | Module | Kind | Occurrences | Safety net | Plan | State (todo · planned · deferred) |
|---|---|---|---|---|---|---|---|
| B1 | Q1, Q2 | | mechanical | | | | todo |
```

The report carries no status header: progress lives in each batch's plan, which
`project-memory/project-memory-status.md` lists once it exists. When a batch's plan is written, its
Plan cell takes the path and its State becomes `planned`.

## Step 5 · Hand off

Handoff (**Handoff** in `.claude/skills/_shared-conventions.md`): Done = the report path, the batch
count on the roadmap, deferred and leave counts. Attention = every `no safety net` batch the user put
on the roadmap, and the rewrite rows in `leave`. You now = type `/wp-module-plan-discuss` for B1,
giving it the report path and B1's rows and safety net; B1's module has no `MODULE.md` → type
`/wp-module-code-trace-flow` on it first. Next = the batches after B1, in roadmap order.
