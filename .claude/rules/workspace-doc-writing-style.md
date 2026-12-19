---
paths:
  - "project-memory/**"
  - ".claude/**/*.md"
  - "*.md"
---

# Document Writing Style (path-scoped — loads when a matching file is read or written)

> Read this BEFORE writing or editing any document under `project-memory/` or `.claude/`, plus root
> `README.md` / `CLAUDE.md`. It does NOT govern chat replies — response tone and
> language belong to the user's own output style or personal `CLAUDE.md`.

**Language: English** — the document, and the code and comments it quotes.

**Two readerships, two depths.** Steering files — `.claude/rules/`, `.claude/skills/`, `.claude/agents/`, root
`CLAUDE.md` — are read by the agent alone and also follow `wp-writing-for-agents`: every line must
change behaviour, so explanation the model already knows is cut. Documents under `project-memory/`
are read by people too: they keep the explanation and the reasons a reader with no prior context
needs. The rules below apply to both.

## Rules

- **Open with the fact.** No "Here's the thing", "It turns out", "It's worth noting".
- **Cut empty qualifiers** — really, just, simply, actually, fundamentally, basically —
  and business jargon (deep dive, leverage, navigate, landscape, game-changer).
- **Active voice, named actor.** "The decision was reached" and "the data tells us" hide
  who acted; write "we chose X because Y". Critical in impl records: an unowned decision
  is one no future session can reopen.
- **Specific over impressive.** Name the implication, the file, the count — never
  "several places", "various issues", "the implications are significant".
- **State the conclusion, not the contrast.** "Not X, it's Y" → "Y".
- **No pull-quotes.** If a line wants to be tweeted, rewrite it as a fact.

Em dashes are house punctuation for glossing a term; these are reference documents read in
fragments, so essay tuning (rhythm variation, list-length limits, prose scoring) does not apply.

## Diagrams

A section that has structure — a path, a set of relations, a movement of data — carries one Mermaid
diagram (plus a decision flow where a rule branches — see **Decision flow** below), and the prose after it takes ≤3 lines: the reason, a caveat, an `unverified` link. Prose
that restates the diagram is deleted.

| Document | Section | Diagram |
|---|---|---|
| Overview | §5 Module Composition | `flowchart` — how the modules depend on each other; a CRUD matrix (table) — which module creates, reads, updates and deletes each data entity |
| Overview | §6 External Integrations | `flowchart` — what crosses each boundary |
| `MODULE.md` | Public interface / dependencies | `flowchart` — callers → this module → its dependencies |
| `<name>-flow.md`, feature flow | Diagram | `sequenceDiagram` of the main path (numbered parts past 7 participants — **Width**); a Data flow `flowchart` with its Database objects and Files tables when the module reads or writes a database object or a file |
| `<name>-flow.md` | Data model | `erDiagram` — the tables the module reads and writes, keys and relationships; `None` when their structure was not read |
| `<name>-flow.md` | States | `stateDiagram-v2` per status field — its values and the method that makes each transition; `None` when the module has no status field |
| Plan | Touch points | `flowchart` — touched files grouped by layer; omitted at ≤2 rows |
| Plan | Class & file map, Data access | `flowchart` layered map; `flowchart` data flow |
| Plan | Data model | `erDiagram` — tables, keys and relationships; omitted when no table changes. A `stateDiagram-v2` per status field the change adds or changes |
| Impl | Change map | `flowchart` of the structural change; omitted for an internal-only change |

- **New documents carry the diagram; existing ones keep their shape.** A document that has no
  diagram gets none until the user asks; a diagram already there is patched in place when its facts
  change.
- **Every node and edge traces to a file, table or document read this task**; a link nothing
  confirms is labelled `unverified`.
- **Tables and `file:method` lists are data** — the 3-line cap leaves them alone (impl `Files
  touched`, plan `Decisions & open items` and `## Tasks`, flow `Called files & methods`, `Database objects` and `Files`, the
  overview's CRUD matrix).
- **Decision flow:** a rule that branches (validation, routing, approval, status choice) may add one
  extra `flowchart` of decision nodes — in a flow doc's Diagram section, a plan's Touch points
  or Decisions & open items, or the overview §5 — beside the section's table diagram. A decision is a
  diamond `{"question?"}`; each outgoing edge is labelled with the answer (`Yes` / `No` or the value);
  every path ends at a result node. One branching rule per diagram; each diamond traces to the
  `file:method` or document that holds the condition. Prose after it stays ≤3 lines.
- **Comparison and structure use the types above.** Options side by side → a table (parallel
  content). A structure — layers, components, containment — → a `flowchart` with one `subgraph` per
  layer or group, as in the plan's Class & file map.
- **Direction:** every `flowchart` is `TB` — a long chain grows taller, never smaller. `LR` only
  when the whole diagram holds ≤2 subgraphs, or is one short chain of ≤5 nodes.
- **Width — every diagram type:** a renderer shrinks a diagram wider than the page, and its text
  with it, so every diagram stays narrow:
  - A long label or message breaks with `<br/>`, or its detail moves to the table under the diagram.
  - A diagram past its cap — ≤12 nodes, and a `sequenceDiagram` ≤7 participants — splits into parts
    by layer or phase, each under a `**N · <part>**` line. Parts join by a `Note over` that names the
    next or previous part (`sequenceDiagram`), or by an end node named after the next part (other types).
  - Every `sequenceDiagram` opens with `%%{init: {"sequence": {"wrap": true, "width": 180}}}%%`: its
    messages do not wrap by default and widen the gap between participants instead.
- **Syntax:** `flowchart`, `sequenceDiagram`, `classDiagram`, `erDiagram` and `stateDiagram-v2` only; ≤12 nodes per diagram, more
  → split as **Width** says; wrap a node label in double quotes when it holds `()`, `:`, `/` or `|`; a
  `sequenceDiagram` message holds no `;` (Mermaid ends the statement there and fails on the rest). A state
  is named as its constant, one word; each transition is labelled with the method that makes it.
