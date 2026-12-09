---
paths:
  - "**/*.sql"
---

# SQL House Style — Schema, Seed & Delivered Scripts

Scope: `.sql` files — table/view definitions, seed/reference-data scripts, and any script delivered
for a person to run.

## 1. Seed scripts are plain INSERTs

Write `INSERT INTO ... VALUES (...)`. Do NOT add `IF NOT EXISTS` / `NOT EXISTS` guards,
`MERGE`, or `INSERT ... SELECT` patterns unless the user explicitly asks for them.

**Why:** these scripts are run once, deliberately, by a person who already knows the state
of the target database. Defensive guards make the script harder to read and hide the fact
that it silently did nothing.

## 2. Read the real definition before writing SQL against it

Moved to `.claude/skills/wp-database-design/references/query-design.md` → **Read the real definition first** — it applies to every piece of SQL.

## 3. A seed script is a delivered file, never prose

If a module needs seed / reference data, ship it as a real `.sql` file under that module's
`schema/` folder — the single home for every `.sql` the module owns, provided or generated
(see `project-memory/modules/example-module/schema/_README.md`). Name a generated script `<name>-<date>-<slug>.sql` to match
its plan, so it is distinguishable from the files the user provided. Describing the inserts in a plan, an implementation record, or a chat
reply does NOT count as delivering them.

**Why:** a described script is indistinguishable from a finished one in a status report,
so the gap only surfaces at deployment time.

## 4. RAISERROR arguments are plain variables

Pass each `RAISERROR` substitution argument (`%s`, `%d`) as a bare variable or literal: assign the
value to its own variable first — `VARCHAR` for `%s`, `INT` for `%d` — then pass that variable.

```sql
DECLARE @CutoffText VARCHAR(10) = CONVERT(VARCHAR(10), @Cutoff, 120);
RAISERROR('Cut-off %s done', 0, 1, @CutoffText) WITH NOWAIT;
```

**Why:** the argument slot accepts no expression and no `DATE` type, though the same expression is
legal everywhere else in the statement. Seen on SQL Server 2022: a `DATE` variable fails with
Msg 2748, an inline `CONVERT(...)` with Msg 156, `YEAR(@x)` with Msg 102. The script reads fine in
review, so the error surfaces only when the person runs it.
