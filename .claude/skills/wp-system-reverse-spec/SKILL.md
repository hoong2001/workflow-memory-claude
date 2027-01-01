---
name: wp-system-reverse-spec
description: Reverse-engineer a system you took over with only its source code → evidence file + run-safety check + whole-system spec + management summary.
disable-model-invocation: true
---

# System Reverse Spec — from source code to a spec

The user has taken over a running system and holds its source code, often with nobody left to ask.
This skill reads the source and writes three files to `project-memory/overview/references/`:

| File | Holds |
|---|---|
| `evidence-<date>-<slug>.md` | the evidence, each row with its `file:line`; how to run the system without touching production; what the source cannot answer |
| `spec-<date>-<slug>.md` | the system's WHAT, in the format of `.claude/skills/_system-spec-template.md`, each statement citing evidence rows |
| `summary-<date>-<slug>.md` | one to two pages for a manager or PM with no technical background: what it is, its functions ranked by importance, the main risks, the decisions needed |

The first is **the evidence file** below. A run older than template 23.13.0 named it `inventory-*.md`:
read, resume and update that file under the name it has, since its spec cites it.

`/wp-system-overview-spec-generator` then turns the spec into the overview and the modules.

## Evidence rule

Source code proves **what** a system does, and only suggests **why** and **for whom**. Every
statement in both files carries one mark:

- **observed** — read in the source; cites `file:line` (evidence file) or an evidence row (spec).
- **inferred** — a conclusion; names the rows it rests on.
- **unknown** — names who or what would settle it.
- **confirmed** — a person said so; names who and the date. Only Step 5 and Step 7 give this mark.

A comment, a README or a name is a claim somebody once made: on its own it supports **inferred**,
and where the code disagrees, the code wins and the disagreement is recorded.

**Static reading only.** The application, its jobs and its scripts stay unstarted for the whole
run: until Step 2 is done nobody knows what they write to. The compile in Step 3 is the one exception.

## Step 0 · Confirm the starting point

- `project-memory/overview/system-overview-spec.md` already filled → this system has been mapped;
  say so and ask whether to redo it.
- An evidence file whose **For a person to fill** table holds an answer not yet `folded in`, or the
  user brings answers in chat → go to Step 7.
- An evidence file with a `not yet` row in its Sweep table → resume at that row. A Step 1 source its Sweep table does not list counts as `not yet`.
- `project-memory/stack-architecture.md` §0 says `greenfield` → a taken-over system is not: carry on,
  and name `/wp-system-conformance-scan` in the handoff's Next. Stack deviations belong to that
  scan's report; the evidence file carries none.
- Module documents already cover part of the system → finish Steps 1–4 without them, then compare: what
  they know and the sweep missed becomes a row citing the document; where the two disagree, the code
  wins and the stale document is named in the handoff.
- Ask for any material beside the code: a manual, a screenshot, a database script, a server login
  note, an old email. None is a normal answer.

## Step 1 · Sweep the source

Create the evidence file from the template below, then sweep one source at a time, saving its rows before
the next. Locate with CodeGraph when the repo root holds `.codegraph/`, else `rg`; open the file
behind every row.

| Source | Read it from | What it tells |
|---|---|---|
| Programs | the solution and project files: output type, references | what is deployed — website, API, service, desktop program, console job |
| Entry points | routes, controllers, pages, forms, `Main`, timers, service starts, queue consumers, file watchers | everything that can start work |
| Schedules | the **Schedule search** below | what runs with nobody at the screen, and how often |
| Screens | menus, page titles, report headings, button labels, validation messages | the users' own words for the features |
| Roles | login code, role and permission checks, menu filters | who uses it, and who may do what |
| Data | SQL text, table mappings, `.sql` files, stored-procedure names | the entities, and which program creates, reads, updates or deletes each |
| Database logic | triggers, views, stored procedures, functions and SQL Agent jobs: `.sql` files, else the database catalog | data changes that no program in the source makes |
| Status values | constants, enums, literals compared with a status column | the business process: what moves a record from one state to the next |
| Outside world | HTTP clients, web-service references, FTP, mail, linked servers, other databases; network paths and exchange folders (**Outside or not** below); endpoints that other systems call | each external API and system: which way the call goes, what is sent, what comes back |
| Files | `System.IO` calls, streams, upload objects, and every file library the projects reference (Excel, DBF, CSV, PDF, report engines) | each file read, produced, moved or deleted, and where its path comes from |
| Configuration | every config file and its per-environment variants; keys read in code and absent from the config | the environments, and what must exist for it to run |
| Machine | references outside the package manager, COM and Office interop, ODBC / OLE DB providers, report runtimes, the platform target (32/64-bit), install and scheduler scripts, accounts the programs run under | what a machine must have before any of it works |
| Fixed values | literals compared with a user, department, customer or company code; dates in conditions; certificate, licence and key files | rules made for one person or place, and what stops working on a date |
| History | version-control log, change comments, the newest file dates | what changed most and most recently, and the names of past maintainers |

- **Labels stay verbatim** in the evidence file, in the language of the screen, with an English gloss:
  they are the best evidence of purpose.
- **An entry point with no caller in the source** is recorded as `no caller found`. An outside
  system, a bookmark or a scheduler may still call it; whether it is dead is a Step 5 question.
- **Configuration values stay in the config.** A row names the file, the key, and whether the value
  points at this machine or another one (`.claude/rules/workspace-no-secrets.md`).
- **Every file gets its own row**, imports and exports alike: format, the columns or layout the code
  expects, the path's source (config key, database value, user input, hard-coded at `file:line`), and
  what happens to the file afterwards — kept, moved, deleted. A path built from parts is followed
  back to each part.
- **Each API and file row says what the code does on failure and on a rerun**: the call times out, the
  file is missing or half-written, the same file is imported twice. An empty `catch` is a finding.
- **Outside or not** — ask who is at the other end. Anyone but this system's own programs, its own
  database and its users → an Outside world row. A path is judged the same way, after it is followed back
  to its config key, database value or literal:
  - a network path (`\\host\share`, a mapped drive, `net use`, `WNetAddConnection`) → an Outside world
    row naming the host and share, even when the other end turns out to be our own second server;
  - a local folder where a file arrives that no program here writes, or leaves with no program here
    reading it and no user downloading it → an exchange folder: an Outside world row, the other side
    `unknown` until someone names it (a **For a person to fill** row);
  - the program's own folder (`MapPath`, temp, logs, a download just produced) → a Files row only.

  An Outside world path keeps its Files rows too: the first says who, the second says which file.
- **Schedule search** — search every file type, `*.Designer.*` and the config files included, package and
  build folders left out, for each line:
  - timers: `Timers.Timer`, `Threading.Timer`, `DispatcherTimer`, `Forms.Timer`, a bare `New Timer`, and the
    handlers, which name the work: `Elapsed`, `Tick`;
  - loops that wait: `Thread.Sleep`, `Task.Delay`, `WAITFOR DELAY`;
  - scheduler libraries: `Quartz`, `Hangfire`, `FluentScheduler`, a cron expression;
  - background work: `ServiceBase`, `FileSystemWatcher`, `QueueBackgroundWorkItem`, a thread started in
    `Application_Start`;
  - outside schedulers: `schtasks`, `Win32.TaskScheduler`, an exported task `.xml`, a `.bat` / `.cmd` /
    `.ps1` that starts a program, `sp_add_job`;
  - settings: a config key or a table column named like `interval`, `schedule`, `cron`, `runtime`, `timer`.

  Each hit is followed to its interval or time of day, and to whether it is switched on: a timer that is
  declared and never started is recorded as such. The Sweep row gives the files hit per line, zeros
  included. A wait inside a retry or a screen's own timer goes on the **Not batch jobs** line.
- **A batch job** is work that a timer or scheduler starts with no user present: an in-code timer, a
  Windows service worker, a console program an outside scheduler runs, or a SQL Agent job. Each gets one
  **Batch jobs** row that cites the rows holding its evidence (E, P, L, D, B), so every fact stays in one
  section; its files in and out are a column, `none` when it has none. A console program that nothing in
  the source starts is listed too, **Started by** `unknown`.
- **The database holds what the source cannot show.** Under `.claude/skills/_database-access.md`, read
  the definition of every table or procedure the source names but does not define, and list the
  triggers and SQL Agent jobs, which the source never names. Not readable → `unknown`, with a
  **For a person to fill** row for the triggers and jobs. No module exists yet, so the definitions are saved to
  `project-memory/overview/references/schema-<date>-<slug>/`, a credential inside one masked as `***`.
- **A suspected defect** met on the way (a check that does not stop the action, a swallowed error, a
  write with no owner) becomes a **Findings** row, with the test that would prove it. The sweep records;
  fixing is later work.
- **A hard-coded credential** is recorded by `file:line` alone, as a fixed value to rotate.

Done when every source in the table reads `swept`, `none found` or `blocked — <why>` in
the Sweep table, and every file the Schedule search hit, service worker and console program is a **Batch jobs** row or sits on
its **Not batch jobs** line with a reason.

## Step 2 · Run safety — what starting it would touch

A source copy often carries the production config, so the first local run can write to the live
database or mail real customers. From the rows of Step 1, list every **outward effect**: database
write, mail, API call, file written, moved or deleted outside the project folder, job that starts by
itself. A database write that fires a trigger includes what the trigger does.

For each: what triggers it (application start, a timer, a user action) · the config key that aims it ·
where it points now · the local value that makes it harmless. A target hard-coded in source has no
key: give its `file:line`, as a change the user must approve.

Order the list by trigger, application start first: those fire before anyone clicks. Then write the
first-run steps: tools and versions, the Machine rows, packages to restore, the database and folders it needs, the keys
to change, the project to start, the first screen expected.

Done when every Outside world, Files, Data-write and timer row of the evidence file is either in the list or
marked `no outward effect`. The verdict opens the section: **Safe to run as is** / **Change these
keys first** / **Do not run** — the last when any effect that fires at start points at another
machine and has no key, or its target is `unknown`.

## Step 3 · Is the source complete?

Read the build events in the project files first; one that copies, deploys or runs something → skip
the compile and say why. Otherwise run `node .claude/scripts/build-solution.mjs`. Record the result
as evidence and leave its errors unfixed: a missing project, DLL or package means the source copy is
incomplete, which the user must know before trusting anything else here.

Whether this source is the version now running stays **unknown** unless a deployed copy can be
compared. Give the check: file version and modified date of the deployed DLLs against this build.

## Step 4 · Infer the system

Work from the evidence upward:

1. **Capabilities** — group entry points that serve the same business result: shared entities
   written, shared menu branch, shared status flow. Name each in the users' words from the screens, sized by `.claude/skills/_module-boundaries.md`.
   Every entry point lands in one capability, in `technical` (login, error page, health check), or in
   `unplaced`.
2. **Actors** — from the roles and menu filters; a system calling an endpoint is an actor too.
3. **Purpose** — one sentence the capabilities support: *"a ___, for ___, solving ___"*. Two readings
   fit → write both, with the rows behind each.
4. **Modules and data** — propose modules under `.claude/skills/_module-boundaries.md`: capabilities
   that write one entity share one module. Record every entry point, trigger and job that writes an
   entity, as it is now; several writers on one entity is a finding for the spec's 9.2, not
   something to tidy away. Each merge is named in the proposal.

Done when every entry point is placed and every capability cites at least one entry point and one
entity, file or outside system.

## Step 5 · Ask only what the source cannot answer

Collect the `unknown` and the weakest `inferred` statements. Put those that would change the
purpose, the capabilities or the run-safety verdict to the user through the **Question pattern**
(`.claude/skills/_shared-conventions.md`), one round of up to 4: the inferred reading first with its
evidence, and "I don't know" always among the options. "I don't know" keeps the mark
and sends the question to the table below, for someone else.

Everything still open goes to the evidence file's **For a person to fill** table, most consequential first, so that a
person who has never seen the code can answer each row: the question in plain words, the best guess
with its reason (or `no basis to guess`), and an empty Answer. It takes every `unknown`, plus every
`inferred` statement of the spec's Purpose, Actors, Scope and Capabilities as "is this right?".
Name who or what would settle each: a past maintainer from the history, the person who uses a screen
daily, the server administrator, the production server itself.

One question is always in the table, since no source can show it: **which other systems read or write
this database directly?** The logins and permissions on the live database settle it.

Two more are always there, since importance is a person's call: are the function priorities of the summary
right, and who owns each function? How long may the system be down before the business is hurt?

Each batch job whose **Started by** is `unknown` adds one more: who starts it, at what time and on which
server, or is it run by hand? The server administrator, or the job list of its scheduler, settles it; a
program run by hand moves to the **Not batch jobs** line.

## Step 6 · Write the spec and the summary, and hand off

Fill a copy of `.claude/skills/_system-spec-template.md`, with these differences:

- Each statement ends with its mark and rows: `(observed — E4, D2)`, `(inferred — S1, S7)`. File paths stay in
  the evidence file.
- **9.1 Context** — a Mermaid `flowchart` (**Diagrams** in `.claude/rules/workspace-doc-writing-style.md`):
  the system as one box, every Actor of Step 4 and every Outside world row around it, each edge
  labelled with what crosses it and which way. Below it, one line of marks and rows:
  `(observed — X1, X2, A1)`; an edge no row confirms is labelled `unverified`. Done when each Actor
  and each Outside world row is a node.
- **9.3 Entry points and jobs** — one line per batch job, citing its row: `(observed — J1, E15)`.
- **Scope** — in scope is what the code does today; out of scope is `unknown` unless a person says.
- **Acceptance Checks** — what the current code does with a given input: the baseline a later change
  is compared with. One that has an outward effect says so.
- **Implementation Decisions** — choices visible in the code, each with its reason `unknown` unless
  recorded somewhere; then the Findings, one line each, as possible defects.

Then fill a copy of `assets/management-summary.template.md` from the finished spec. Its reader knows the
business and no code:

- **Plain business English**: what a person can do or cannot do. Marks, row ids, table names, file names and
  technical terms stay in the spec; certainty goes in the **How sure** column in words.
- **Functions** — every capability of the spec, once, ranked by what happens when it stops: how many people
  and systems wait for it, and whether there is another way. **Why this priority** states that reason.
  Usage volume is not in the source, so each priority is a proposal.
- **Importance and risk are ranked apart**: a minor function can carry the worst risk, and its row in
  section 2 then points at section 3.
- **Risks** — at most 5, grouped from the Findings by what they do to the business. Say what could happen,
  never how to do it: this file travels further than the spec.
- **Decisions** — at most 5 rows of **For a person to fill**, those a manager or an owner can answer.

Done when every capability has one row, and a reader can act on each line without opening the spec.

Handoff (**Handoff** in `.claude/skills/_shared-conventions.md`): Done = the three paths, the counts of
observed / inferred / unknown, the build result. Attention = the run-safety verdict when it is not
"Safe to run as is", an incomplete source, every `unplaced` entry point, the most
serious Findings. You now = fill the
Answer column of `<evidence path>` → **For a person to fill** (N rows), or pass it to whoever knows;
a few rows are enough, and the top three are quoted in the reply. Next = type
`/wp-system-reverse-spec` again to fold the answers in, or go straight to
`/wp-system-overview-spec-generator @<spec path>` when nobody can answer: the gaps stay marked.

## Step 7 · Fold the answers in

For every answered row not yet `folded in`:

- **It settles the statement** → rewrite it in the spec, marked `(confirmed — <who>, <date>)`, along
  with every other statement that rested on the old reading; an answer that changes an actor or an
  outside system redraws the 9.1 diagram. The summary follows: a confirmed priority or owner replaces the
  proposal, an answered question leaves its section 4. A blank or "I don't know" keeps its mark.
- **It contradicts the code** → keep both: the code says what the system does, the person says what
  it should do. Record the difference in the spec's Implementation Decisions as a possible defect.
- **It opens a new lead** (a program, a job, a system the sweep missed) → sweep that source again, then
  run Step 4 on what it adds.
- The overview already exists → make the same change there, in the line or `(TBD — …)` it answers. A
  change to the capabilities or modules is shown to the user before it is written.

Set the row's State to `folded in`. Done when no answered row is left; close with the Step 6 handoff,
its counts now including `confirmed`.

## Evidence file template

Row ids are stable: a letter per section and a number, never reused, since the spec cites them.

```markdown
# System Evidence — <System Name>

> Read from source on YYYY-MM-DD · version: <commit, changeset or "no version control"> · spec: `<spec file>`

## Sweep
| Source | State (swept · none found · blocked — why · not yet) | Where looked |
|---|---|---|

## For a person to fill
Write in the Answer column, in any language; "I don't know" is a useful answer.

| # | Question | Best guess, and why | Why it matters | Who may know | Answer | Answered by, date | State (open · folded in) |
|---|---|---|---|---|---|---|---|
| Q1 | | | | | | | open |

## Run safety
**Verdict:** <Safe to run as is · Change these keys first · Do not run> — <the deciding row>

| # | Effect | Triggered by | Aimed by (file → key) | Points at | Harmless local value |
|---|---|---|---|---|---|
| R1 | | | | | |

### First local run
1. <step>

## Source completeness
<build result · missing parts · whether it matches the deployed version, and how to check>

## Programs
| # | Program | Kind | Evidence |
|---|---|---|---|
| P1 | | | |

## Entry points
| # | Entry point | Started by | Capability | Evidence |
|---|---|---|---|---|
| E1 | | | | |

## Screens and labels
| # | Label (verbatim) | English | Evidence |
|---|---|---|---|
| S1 | | | |

## Roles
| # | Role | May do | Evidence |
|---|---|---|---|
| A1 | | | |

## Data
| # | Entity / table | Created, read, updated, deleted by | Database (connection key) | Evidence |
|---|---|---|---|---|
| D1 | | | | |

## Database logic
| # | Object or job | Kind | Fires on / schedule | Reads → writes | Evidence |
|---|---|---|---|---|---|
| B1 | | | | | |

## Status flows
| # | Field | Values and what moves between them | Evidence |
|---|---|---|---|
| F1 | | | |

## Outside world
| # | System / API | Direction (we call · it calls us) | Sent → returned | Config key | Used by | On failure · on rerun | Evidence |
|---|---|---|---|---|---|---|---|
| X1 | | | | | | | |

## Files
| # | File (name or pattern) | Read · produced · moved · deleted | Format and layout | Path comes from | Used by | On failure · on rerun | Evidence |
|---|---|---|---|---|---|---|---|
| L1 | | | | | | | |

## Batch jobs
| # | Job | Program | Started by (timer key and interval · outside scheduler · unknown) | What it processes | Files in → out | Data written | On failure · on rerun | Evidence |
|---|---|---|---|---|---|---|---|---|
| J1 | | | | | | | | |

Not batch jobs: <timer, service worker or console program — why>

## Configuration
| # | File → key | Needed for | Points at (this machine · another · missing) | Evidence |
|---|---|---|---|---|
| C1 | | | | |

## Machine
| # | Requirement | Needed by | Evidence |
|---|---|---|---|
| M1 | | | |

## Fixed values
| # | Value (a credential: location only) | What it decides | Expires or breaks when | Evidence |
|---|---|---|---|---|
| V1 | | | | |

## Findings
| # | Suspected defect | Why it matters | The test that proves it | Evidence |
|---|---|---|---|---|
| N1 | | | | |

## History
| # | Finding | Evidence |
|---|---|---|
| H1 | | |
```
