# Example Module — Flow (handover map)

> **Paired with `MODULE.md` — read that one FIRST.** It holds the rules and gotchas; this file holds the map. A new conversation needs BOTH.
> A further feature of the module has its own `<name>-<feature>-flow.md` beside this file; open it too when the work is on that feature.
>
> **Purpose: a handover document.** Orient anyone taking over this module (future-you or Claude).
> Captures how the module works NOW: its flow, the files/methods it calls, with short notes.
> **NOT a changelog** — change history lives in `impl/`, plans in `plans/`.
>
> Keep it current when the module's structure changes. You can seed/refresh it with
> `/wp-module-code-trace-flow`, but keep only the stable "how it works" parts — a specific change's
> "where to cut" belongs in that change's plan (`plans/`), not here.

## Diagram
(The main path, end to end — how a request / operation travels through this module — as a Mermaid
`sequenceDiagram`, drawn by `/wp-module-code-trace-flow` and kept in step with the table below by
`/wp-module-save-implementation`. After it, ≤3 lines: the reason and the caveats the diagram cannot
show. An optional interactive archify diagram is linked here as one line:
`Diagram: diagrams/<folder>/<file>.html — <type>, <date>`.)

```mermaid
%%{init: {"sequence": {"wrap": true, "width": 180}}}%%
sequenceDiagram
    participant C as (e.g.) order controller
    participant R as (e.g.) order repository
    C->>R: getById(id)
    R-->>C: order
```

## Data flow
(A Mermaid `flowchart` of the database objects and files the module reads and writes, and which
method touches each; then the Database objects table, one row per object — the objects behind a
view or stored procedure included — and the Files table, one row per file read or written. A
table with no rows holds `None`.)

```mermaid
flowchart TB
    R["(e.g.) order repository"] -->|reads| T[("(e.g.) Orders")]
```

### Database objects
(Database = the connection-string key the method runs on, or the database prefix in the object's
name — never the connection string itself.)

| Object | Kind (table / view / stored procedure / function / synonym) | Database | Read / Write | Method |
|---|---|---|---|---|
| (e.g.) `Orders` | table | (e.g.) `MainDb` | Read | (e.g.) order repository `getById` |
| | | | | |

### Files
(Path source = the config key, request field or constant the path comes from — never a machine
path.)

| File | Format | Path source | Input / Output | Method |
|---|---|---|---|---|
| (e.g.) order export | (e.g.) Excel | (e.g.) config key `ExportFolder` | Output | (e.g.) order service `exportOrders` |
| | | | | |

## Data model
(A Mermaid `erDiagram` of the tables the module reads and writes — keys and relationships — drawn
from the module's `schema/` or from the database catalog. `None — structure not read` when
neither gave it.)

```mermaid
erDiagram
    ORDERS ||--o{ ORDER_ITEMS : "(e.g.) has"
    ORDERS {
        int OrderId PK
    }
    ORDER_ITEMS {
        int OrderItemId PK
        int OrderId FK
    }
```

## States
(One Mermaid `stateDiagram-v2` per status field the module owns: one state per value, named as its
constant; one arrow per transition, labelled with the method that makes it. `None — no status
field` when it has none.)

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Submitted: e.g. submitOrder
    Submitted --> [*]
```

## Called files & methods
(`#` = the call's order on the main path; blank for a file that sits off the path.)

| # | File | Method | Role (short) |
|---|---|---|---|
| 1 | (e.g., any stack) order repository file | `getById` | reads one order from the DB |
| | | | |

## Shared symbols & their callers (fan-in)
(Symbols reused beyond the main path — base classes, shared constants/enums, reused result
objects, or anything a grep shows with more than one caller. The blast-radius map: who else
inherits an edit to this symbol. Filled by `/wp-module-code-trace-flow` Step 3.5.)

| Shared symbol | Callers (`file:method`) | Entry points |
|---|---|---|
| (e.g., any stack) base repository column builder | `orderRepo:insert`, `stockRepo:insert` | Web, Backend |
| | | |

## Notes
Traced by: CodeGraph (Step 1.6) | inline | agent — <why> (Step 1.5)
(Brief — only what genuinely helps someone pick this module up.)
