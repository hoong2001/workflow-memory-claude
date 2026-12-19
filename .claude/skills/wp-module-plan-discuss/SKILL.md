---
name: wp-module-plan-discuss
description: Talk one change — a feature, a fix or a new module — into a work-ready plan in its module's plans/ — the only on-ramp for module work docs; the user states the goal first. Use when such a change, clear or fuzzy, needs a plan before coding. A whole-system spec → /wp-system-spec-discuss; a plan that exists and needs the technical cut or tasks → /wp-module-technical-design.
argument-hint: "[a feature, a fix or a new module]"
---

<what-to-do>

Converge one stated change — a feature, a fix or a new module — into a work-ready plan in its module's `plans/` folder. The flow is always: **goal stated → infer & reason → ask (Question pattern) → interview only the gaps → confirm → write the plan.** Depth is never chosen up front — it emerges from how many gaps and conflicts the detection pass finds.

**Purpose gate** — `.claude/skills/_shared-conventions.md`; the goal it yields is this skill's starting point. An interview record: follow **Interview record as input** there.

**Detection over judgment.** Never classify the requirement as "clear" or "fuzzy" by impression. Instead, test each of the five elements individually (Step 2): an element is CLEAR only if it can be filled from the user's statement + module docs + code AND survives a contradiction check; otherwise it is a GAP. The gap list — not a vibe — decides how deep the session goes.

**Interview pacing** — `.claude/skills/_shared-conventions.md`.

**Order decisions parent-first.** When one decision depends on another (the choice of storage shape depends on whether a value is nullable; the API shape depends on the chosen boundary), settle the parent before the child — never ask a downstream question while its upstream is still open, or the answer may not survive the parent's resolution. Walk the plan as a tree of decisions, resolving the dependencies in order.

</what-to-do>

<supporting-info>

## Step 0 — Preconditions

- **Hard rules loaded** — `project-memory/stack-architecture.md` is non-negotiable; every inference and option must already respect it.
- **Target module judged** — read the Module Map in root `CLAUDE.md`, then decide by **A new requirement** in `.claude/skills/_module-boundaries.md`: join an existing module, or start a new one (workflow Branch C scaffolds it first). State the call and its one-line reason in the first reply — "joins `<name>`: it writes `<entity>`" or "new module `<name>`: it brings `<entity>`, no module owns it". The user's word overrides; ask only when step 4 of that section applies (none fits, or two fit).

## Step 1 — Evidence before questions

Read the target module's memory BEFORE asking anything: `MODULE.md` (local conventions + known gotchas), `<name>-flow.md` (and the feature flow of the feature at hand), the recorded decisions on each file of the suspected cut (**Recorded decisions** in `.claude/skills/_shared-conventions.md`), `schema/` and `references/` if relevant, and the real code around the suspected cut point. Most "questions" die here — the docs or the code already answer them. Write what the recorded-decisions read found into the plan's `Recorded decisions` row.

If the code is unfamiliar and no flow doc exists, route through `/wp-module-code-trace-flow` first to extract the flow, then come back.

## Step 2 — Five-element gap detection

Test each element against (user statement + docs + code):

| Element | CLEAR when... |
|---|---|
| **Goal** | the what + why is stated or follows unambiguously |
| **Background** | the current behavior / trigger is known from docs, code, or the statement |
| **Material** | the inputs (files, tables, schemas, references) are identified |
| **Boundary** | what is out of scope is explicit or safely inferable |
| **Definition of Done** | a verifiable done-criterion can be written down |

An element is a **GAP** if it cannot be filled (blank) or if filling it contradicts `MODULE.md` rules, known gotchas, a prior `impl/` decision, the flow doc, or the actual code (conflict). Also sharpen terminology here — if the user's words and the module's documented terms diverge, flag it now.

## Step 3 — Converge (the gap list drives the depth)

- **All five CLEAR, cut point obvious** → present the filled five elements + the cut point in one block for a **single confirmation**. This is the trivial-fix fast path — still a confirmation, never a silent assumption.
- **Element fillable but conflicting** → challenge exactly that point, quoting the doc or code it collides with ("MODULE.md says times here are UTC, but your plan formats them in the repository layer — which is it?"). Resolve it with the Question pattern.
- **Element blank** → interview ONLY the blank elements, one at a time, with the question pattern.

Mixed results are normal: two blanks + one conflict = two interview questions + one challenge. Loop until all five are CLEAR and conflicts are zero.

**Shared-symbol check before writing.** If the cut point lands on a shared symbol (`Base*`, `ConstValues/`, `Results/`, or anything with more than one caller), the plan is also changing every other caller — the five elements can all read CLEAR while this stays invisible. Read the fan-in table in `<name>-flow.md`; if it is missing or stale, run `/wp-module-code-trace-flow` Step 3.5 before confirming. List the affected callers as Touch points rows (Step 4): an unstated blast radius is the plan's largest silent decision.

**Implicit-decision sweep before writing.** The five elements reading CLEAR does not prove every call has been made — a downstream decision can still sit silently assumed. Before the final confirmation, sweep once: "what has this plan quietly decided without saying so?" (error handling, an edge case, a default value, a boundary the user never named). Surface each one with the question pattern until nothing important is left implicit. Then do a final confirmation of the assembled plan.

**Log every item the moment it is raised.** At the first item, create the plan at its Step 4 path
with the H1, the `Planned` header and an empty `## Decisions & open items` table; write each
question asked, conflict challenged, implicit decision surfaced, or item parked into that table as
it is raised. A settled row carries the answer + why and
a `☑`; an unsettled one carries what it waits on, a `☐`, and a `🔴`/`🟢` saying whether the build
can start without it — judge that at the moment you park it, not on build day. An item that lived only in the chat is
gone when the session ends, and the next session re-argues it from zero.

## Step 4 — Write the plan and hand off

Complete the plan at `project-memory/modules/<name>/plans/<name>-<date>-<slug>.md` — the file created at the first logged item (Step 3); on the fast path with no item logged, create it now. Same naming as the future paired `impl/` record (written by `/wp-module-save-implementation` at wrap-up). Fill every section of the template below around the `## Decisions & open items` rows already logged.

**The status header** — one line directly under the H1, as in the template below. This
skill writes **`Planned`**, or **`Blocked · **Detail:** <that item>`** while a `🔴` row is open. Shape,
value set and `Detail` rules: `.claude/skills/_status-header.md`.

### Output template — the plan's fixed shape

Write the body in these sections, in this order. Tables over prose: a reader must see the goal,
what gets touched, and what is still open within one screen, without parsing paragraphs. **Rows
scale with content, sections do not** — a trivial fix has one row per table; a complex task has
twenty. A genuinely empty section keeps its heading, with one line saying why it is empty
(`None — no file changes`).

```markdown
# <module> — <short title>

> **Status:** Planned · **Updated:** YYYY-MM-DD

## Goal
<what + why, in one or two lines — a reader who opens this cold knows what they are building>

## The five elements

| Element | Filled with |
|---|---|
| Background | the current behavior / trigger this changes |
| Material | inputs: files, tables, views, references, schemas |
| Boundary | what is explicitly OUT of scope |
| Definition of Done | the verifiable criterion the USER checks after building |
| Recorded decisions | each impl record and decision number read for the cut's files (Step 1), or `none`; a decision this plan reverses is also a Decisions & open items row |

## Touch points — what changes where

| File / object | New or Modified | What changes |
|---|---|---|
| `path/relative/to/root.cs` | Modified | one line, concrete |

<Mermaid flowchart of the touched files grouped by layer — from 3 rows up; **Diagrams** in `.claude/rules/workspace-doc-writing-style.md`>

## Decisions & open items

| # | Item | Decision + why | Status | Blocks build |
|---|---|---|---|---|
| 1 | <the question that was on the table> | <what we chose, and why that over the alternative> | ☑ Resolved | — |
| 2 | <still on the table> | — | ☐ Open — waiting on <who / what> | 🔴 |
| 3 | <a later-phase call, safe to build without> | — | ☐ Open | 🟢 |
| 4 | <belongs to the technical cut> | — | → `/wp-module-technical-design` | 🟢 |
```

Three rules make these tables worth their ink:

- **`Goal` appears once, above the table** — the five-element table carries the other four plus the
  recorded decisions read, so nothing is written twice.
- **Touch points is the coarse cut, not the design.** File + one line of what changes, as far as
  the evidence in Step 1 actually supports. The exact class/method map, the API surface and the SQL
  belong to `/wp-module-technical-design`'s `## Class & file map`; this table is the honest
  first-pass blast radius, including the shared-symbol callers found above, and that skill refines
  it rather than repeating it.
- **Every ☐ is a landmine with a name.** `Status` is one of `☑ Resolved`, `☐ Open — waiting on
  <who/what>`, or `→ <the skill/step that owns it>`. This framework has no ADR layer, so a
  resolved row IS the decision record — the `Decision + why` cell must survive without the
  conversation that produced it.

**`Blocks build` is the column that gets read first**, so it carries a mark, not a sentence:
`🔴` = coding cannot start until this row is `☑`; `🟢` = open, but the build proceeds without it;
`—` = already resolved, nothing to weigh. Every `☐` row gets one of the two marks — an open item
whose cost nobody judged is exactly the item that surfaces on build day.

**No coding starts while a `🔴` row is open.** Either resolve it first, or the header carries the
`Blocked` value above, so the plan announces it instead of hiding it behind `Planned`. `🟢` rows
stay open and the work proceeds around them.

**Sizing check — does this need slicing?** After the plan is written, judge whether it builds in a single code→build→test pass. It does NOT (so suggest slicing) when the plan shows any of: multiple independent user-facing behaviors, a full new page/flow spanning several layers end-to-end, or a wide refactor whose blast radius hits many call sites. The verdict decides the handoff's **Next** line:

- Clearly one pass (a trivial fix, one field, one method) → "Step 2 act loop — say go and coding starts."
- Borderline or clearly too big → "This looks like more than one build pass — run `/wp-module-technical-design` to nail the cut and break it into ordered vertical increments first."
- An open `🔴` row → Next is resolving that row; coding waits.

**Close with the handoff** — the **Handoff** section of `.claude/skills/_shared-conventions.md`: Done = the plan path + the status it carries; You now = review the plan and answer any `🔴` row; Next = the verdict above. Overwrite the plan's `> **Resume:**` line with that same You now · Next in the same turn, so the plan and the reply carry one verdict; edits made earlier in the discussion leave the line alone.

</supporting-info>
