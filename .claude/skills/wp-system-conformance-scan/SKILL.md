---
name: wp-system-conformance-scan
description: Scan an existing solution against this template's hard rules → a deviation report with file:line, and the stack's Current mode.
disable-model-invocation: true
---

# System Conformance Scan — where the code departs from the rules

An existing solution is to be brought under this template's rules. This skill reads the source and
lists every place it departs from them; it changes no code. `/wp-system-conformance-plan` then turns
the list into refactor batches.

Output: `project-memory/overview/references/conformance-<date>-<slug>.md`, from the template at the
end of this file. The scan writes everything above `## Roadmap`; the plan skill owns that section.

## Evidence rule

The **Evidence rule** and **static reading only** of `.claude/skills/wp-system-reverse-spec/SKILL.md`
apply: every deviation row cites `file:line`, the application stays unstarted, and the compile is the
one exception. A rule whose detection needs judgement is marked **sampled**: its row gives the count
found and up to 3 examples, never a claim that the list is complete.

## Step 0 · Confirm the starting point

- A `conformance-*.md` with a `not yet` row in its Sweep table → resume at that row.
- One with a filled `## Roadmap` → this solution was scanned and planned; ask whether to rescan.
  A rescan writes a new file and leaves the old one as history.
- No module documents and no overview → say so: the scan runs, but the plan needs modules to send
  batches to. `/wp-system-reverse-spec` maps them; it can run before or after this scan.
- Ask which folder holds the solution, and which folders are vendor or generated code (`packages/`,
  `Scripts/` libraries, `*.Designer.cs`, service references). Vendor code is listed in the Sweep table
  and skipped.

## Step 1 · Sweep the rules

Create the report, then sweep one category at a time, saving its rows before the next. Locate with
CodeGraph when the repo root holds `.codegraph/`, else `rg`; open the file behind every row before
writing it.

| Id | Category | Rule source | Detection |
|---|---|---|---|
| V | Stack versions | `project-memory/stack-architecture.md` §1 | `.csproj` `TargetFrameworkVersion`, `LangVersion`; every `packages.config` against §1.1; frontend library files and bundles against §1.2 |
| L | Layers | §2, §3 | `.sln` projects against the §3 tree; each `.csproj` `ProjectReference` against the §2.2 direction; Service, Repository and Result classes that skip their §2.3 base class; SQL, `SqlConnection` or business rules inside a controller; a rule the page enforces by hiding or disabling something that the Service method behind it does not check |
| D | Data access | §4.1, `wp-repository-unitofwork-pattern` | data access other than Dapper (`SqlCommand`, `SqlDataAdapter`, `DataSet`); `BeginTransaction` outside the UnitOfWork; dynamic SQL built other than by the `{UPPER_SNAKE}` template |
| F | Forbidden | §4.1 | `async` / `await` in `.cs`; Entity Framework (package, `DbContext`); `CommandType.StoredProcedure` and `EXEC` in SQL text; a trigger in a `.sql` file or, under `.claude/skills/_database-access.md`, in the database catalog — the §4.1 audit trigger excepted; a generic repository (`Repository<T>`); DTO or Entity layers; `SELECT *` |
| A | Sign-in and page rights | §4.1 **Sign-in and page rights** | `AuthorizeAttribute` missing from the global filters of MVC or Web API; an `.aspx` that is no DevExpress report page, or one without its §4.1 guards; every `[AllowAnonymous]`, against the open actions §4.1 names; an action with neither `[AllowAnonymous]` nor the menu attribute; a sign-in or rights check in a base controller or on `Session`; `Response.Redirect` as the refusal inside a filter; a `catch` inside an authorization attribute |
| E | Error handling | §4.1 **Error handling** | an entry point without its outermost catch; `HandleErrorAttribute`; an NLog reference or a logging `catch` in Services or UnitOfWork; an empty `catch`; an exception's detail shown to the user or the caller |
| X | Another database | §4.1, `wp-database-design` **Another database** | a three- or four-part name (`OtherDb.dbo.Table`, `Server.OtherDb.dbo.Table`) in Repository SQL — each becomes a `vw_` view (read) or a `syn_` synonym (write) |
| Q | SQL safety | §4.1 | `node .claude/hooks/sql-concat-check.mjs --scan <root>` and `node .claude/hooks/sql-comment-check.mjs --scan <root>`; each hit is a row |
| K | Credentials | `.claude/rules/workspace-no-secrets.md` | a password, key or token in source or config, recorded by `file:line` alone as a value to rotate |
| C | Configuration | §4.1, `/wp-connstr-check`, `/wp-nlog-check` | the connection strings of each program, against one per system; the dry runs `node .claude/hooks/connstr-check.mjs --fix <root>` and `node .claude/hooks/nlog-check.mjs --fix <root>`; each finding is a row |
| N | Fixed values | §4.1 | a status code, limit or role name written as a literal where a `ConstValues/` constant or Enum belongs — **sampled** |
| Y | Code style | `.claude/rules/workspace-code-style.md`, §5 | the *Plain syntax* forms, methods past 6 parameters, names against §5 — **sampled** |
| W | Frontend | `wp-aspnet-mvc-frontend-standards` **Syntax Constraints**, §1.2 Usage | the forbidden JavaScript and CSS forms in the project's own scripts and styles; a table, tree, chart, date, select or notification widget other than the §1.2 one |

- Every row names its **kind**, which decides what the plan can do with it:
  - **mechanical** — one pattern, fixed file by file with behaviour unchanged (a config key, a
    `SELECT *`, a concatenated parameter, a three-part name);
  - **structural** — code moves between classes or layers (SQL out of a controller, a missing base
    class, a transaction into the UnitOfWork);
  - **rewrite** — the technology itself is replaced (Entity Framework, `async`, stored procedures,
    triggers, a generic repository).
- A deviation repeated across many files is one row with its count and every `file:line` in a
  collapsed list under the table.
- Rows of the same rule in one program group together; the program and, once known, the module are
  columns of the row.

Done when every category reads `swept`, `none found` or `blocked — <why>` in the Sweep table.

## Step 2 · Compile

Read the build events in the project files first; one that copies, deploys or runs something → skip
the compile and say why. Otherwise run `node .claude/scripts/build-solution.mjs`. Record the result:
the plan's safety nets assume the solution builds, so a red build is the first Attention item.

## Step 3 · Set the Current mode

`project-memory/stack-architecture.md` §0 **Current mode** follows the rows of categories V, L, D,
F, A, E, X, Q, K and C: none → `brownfield-conformant`; any → `brownfield`. Rows of N, Y and W stay in the
report and the plan, and leave the mode as it is: sampled style hits are found in almost any system. Show the line and the counts, and write it on the
user's go. A deviation the user rules a mistake in the architecture doc itself (a wrong version) →
amend the doc on their go and mark the row `doc amended`.

## Step 4 · Hand off

Handoff (**Handoff** in `.claude/skills/_shared-conventions.md`): Done = the report path, the counts
per kind, the build result, the Current mode. Attention = a red build, every `blocked` category, every
credential row, every **sampled** category (its list is incomplete). Next = type
`/wp-system-conformance-plan @<report path>`.

## Report template

Row ids are stable: the category's Id letter (Step 1) and a number, never reused, since the plan cites them.

```markdown
# Conformance Report — <System Name>

> Scanned YYYY-MM-DD · version: <commit, changeset or "no version control"> · root: `<folder>`

## Sweep
| Category | State (swept · none found · blocked — why · not yet) | Where looked | Skipped as vendor or generated |
|---|---|---|---|

## Summary
| Kind | Rows | Occurrences |
|---|---|---|
| mechanical | | |
| structural | | |
| rewrite | | |

Build: <green · red — first error> · Current mode: <brownfield · brownfield-conformant>

## Deviations
| # | Category | Rule (source) | Program · module | Kind | Count | Evidence (`file:line`, first 3) | State (open · doc amended · B<n> · deferred · leave) |
|---|---|---|---|---|---|---|---|
| V1 | | | | | | | open |

<details><summary>V1 — every occurrence</summary>

- `file:line`

</details>

## Roadmap
Written by `/wp-system-conformance-plan`.
```
