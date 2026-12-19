# workflow-memory-claude — Reusable Claude Code Memory Framework

A drop-in memory + workflow framework for developing any project with Claude Code.
Copy it into a project, swap the stack file, and Claude gains layered long-term memory and a
consistent development workflow.

## Core idea

**`CLAUDE.md` is a directory / router, not a warehouse.** It is auto-loaded every turn, so it
stays lean and points to detail that loads on demand. Memory is layered so the "always-on"
part stays small and depth is read only when needed.

Per project you swap **`project-memory/stack-architecture.md`** (the stack, architecture, and hard
constraints). On a stack other than this template's (ASP.NET MVC 5 / C# 7.3 / Dapper), the pieces
bound to it are swapped too: the staged `project-memory/stack-architecture.next.md` and the skills
`wp-repository-unitofwork-pattern`, `wp-database-design`,
`wp-csharp-gof-design-patterns`, and `wp-aspnet-mvc-frontend-standards`. `CLAUDE.md`'s system description and Module Map then grow as
you work; everything else is reusable as-is.

## Workflow at a glance

![workflow-memory-claude workflow, template 23.3.0](assets/workflow-diagram.png)

The three steps of `.claude/rules/workspace-workflow.md` as one picture: how a requirement comes in,
the build loop, the wrap-up. The PNG shows template 18.0.0 and lives in this repo only — it is not
part of the sync whitelist, so projects never receive it.

## Layout

```
CLAUDE.md                              Layer 1 index (auto-loaded) + @imports
project-memory/                        the project's own memory — plain folder, always committable
├── stack-architecture.md              the per-project stack / architecture SSOT
├── stack-architecture.next.md         staged, partly-unsealed draft of it — inert until you rename it in (switch by hand)
├── project-memory-status.md           every module plan not Done, in one table — hook-generated, never edited
├── DESIGN.md + design-preview.html    the system's look and feel — created from the frontend skill's templates on the first view work
├── overview/                          system-overview-spec.md (the functional WHAT, one per system) + references/ (system-wide material you provide, and the whole-system spec)
├── docs/                              shared files several modules lean on but none owns (read on demand)
├── interviews/                        records of /wp-interview: an idea or a problem, talked into a confirmed goal
├── tasks/                             one-off task records (/wp-task-record)
└── modules/<name>/                    one folder per module — its whole "brain"
    ├── MODULE.md                      rules, gotchas, boundaries (keep this exact name; tool-neutral)
    ├── <name>-flow.md                 handover map of the module: diagrams and called files/methods (not change history)
    ├── <name>-<feature>-flow.md       one per further feature of the module
    ├── schema/                        every .sql the module owns
    ├── references/                    source material you provide (read on demand)
    ├── plans/                         pre-change plans, each opening with a one-line status header (`.claude/skills/_status-header.md`)
    ├── impl/                          post-change records (/wp-module-save-implementation)
    └── diagrams/                      optional archify HTML diagrams for people — made only when you say yes
.claude/                               tool wiring — gitignore with care, see below
├── settings.json                      hook wiring (commit it — the credential guard and the status view live here)
├── agents/                            wp-code-reviewer.md: the read-only reviewer /wp-code-review spawns
├── hooks/                             guards and checks on tool calls and session start; each file's header says what it does and when it fires
├── scripts/                           build-solution.mjs (Claude's build step) and sync-from-master.mjs (/wp-update-from-master's helper)
├── rules/                             behavioral rules, `workspace-*.md`; each loads at launch unless path-scoped (CLAUDE.md lists them)
└── skills/                            project-bound skills (travel WITH .claude/)
    ├── README.md                      skills map: order, when to use each skill, trigger tiers
    ├── _*.md                          shared files several skills read (not skills): conventions, status header, database access, module boundaries, spec template, optional diagram
    └── wp-*/                          one folder per skill, each with a SKILL.md
```

The files and skills inside each `.claude/` folder: the skills map in `.claude/skills/README.md`, the
header of each hook, and the whitelist in `SYNC-MANIFEST.md`.

**Why the split:** `.claude/` is tool wiring — many teams gitignore it wholesale, which used
to take the handover docs down with it. `project-memory/` is an ordinary folder, so modules,
flow maps, and the system overview are committed, reviewed, and visible to anyone who clones
the repo, with or without Claude Code.

## Apply to a new project (3 steps)

1. Copy `.claude/`, `project-memory/`, `CLAUDE.md`, **and `SYNC-MANIFEST.md`** into the project,
   and add the tasks block of this repo's `.gitignore` to the project's `.gitignore` — task folders
   hold real business data:
   ```gitignore
   project-memory/tasks/*
   !project-memory/tasks/_README.md
   ```
2. Replace `project-memory/stack-architecture.md` with that project's stack / architecture / constraints
   (plus the stack-bound pieces under **Core idea** when the stack differs), and set its
   **§0 Adoption Mode** — for an existing system, by
   `/wp-system-conformance-scan`.
3. Clear `CLAUDE.md`'s "What this system is" and "Module Map" — fill them in as you work.

That's it for the framework files. The rules, the workflow, the module template, and all
project-bound skills in `.claude/skills/` come along unchanged — the framework is fully
self-contained (see **Skill dependencies** below).

### Gitignoring `.claude/`

A project that ignores `.claude/` wholesale still keeps every handover doc, because they all
live in `project-memory/` — but it loses every hook in `.claude/hooks/` (wired in
`.claude/settings.json`): the credential guard, the rebuild of
`project-memory/project-memory-status.md` (the file stays, frozen at its last state), the
connection-string format check, and the template-update notice.
Ignore the machine-local files at minimum:

```gitignore
*.local.json
```

To ignore the whole tool folder, whitelist everything the workflow needs so a fresh clone can
still run it — **including `hooks/` and `settings.json`**, or the hooks silently stop running:
nobody notices the credential guard is gone until a password is already committed, or that the
status view is stale until it hides a half-built plan:

```gitignore
.claude/*
!.claude/rules/
!.claude/skills/
!.claude/agents/
!.claude/hooks/
!.claude/scripts/
!.claude/settings.json
!.claude/*.md
*.local.json
```

Never add `project-memory/` to `.gitignore` — that folder IS the project's memory, and losing
it is the failure this layout exists to prevent.

## Daily workflow (3 steps)

Defined in `.claude/rules/workspace-workflow.md` (always-on; the build, decision check and flow check in `.claude/rules/workspace-build-loop.md`, path-scoped to code files):

1. **Requirement in** — bring the requirement (only an idea or a problem so far → `/wp-interview` turns it into a confirmed goal first / a whole-system spec in the format of `.claude/skills/_system-spec-template.md`, none yet → `/wp-system-spec-discuss`, then `/wp-system-overview-spec-generator` bootstraps a new system or expands a live one / a running system with only its source code → `/wp-system-reverse-spec` writes that spec from the code / an existing system to bring under the rules → `/wp-system-conformance-scan`, then `/wp-system-conformance-plan` orders the refactor batches / stated directly, optionally naming the module + files / or any goal, clear or fuzzy, via `/wp-module-plan-discuss` — its gap detection scales the discussion depth). Claude extracts what + why and identifies the target module + state.
2. **Core loop** — branch by module state (A existing — open BOTH `MODULE.md` and `<name>-flow.md` (plus the feature flow at hand), then grep the plan headers in `plans/` for work left unfinished / B legacy / C new / D one-off task, where the system keeps nothing afterwards → `/wp-task-record`, and Step 3 is skipped) → code → build → test (Claude builds, handles what the build hits when the fix stays inside the task's own code, stops and asks for the rest, and reports both; before the test it checks the changed files against the module's recorded decisions, ruled-out options and Local conventions and stops on a conflict; the user runs the test, Claude fixes from the reported results) → save on every change, the plan's status header included.
3. **Wrap up** — update memory per `workspace-update-memory.md` (review, impl record, gotchas, plan, index).

Every stop — a task done, a skill run finished, a coding chunk handed over for test, or work blocked — ends with a handoff tree. Nothing pending → **✅ Done** · **🏁 Closed**. Still pending → **✅ Done** · **⏳ In progress** (only while work runs) · **⚠️ Attention** (only what needs a human) · **👉 You now** · **🔜 Next**; a live plan also gets You now and Next in its `> **Resume:**` line, so the next session reads them from the plan. Shape and the closed test: `.claude/skills/_shared-conventions.md` → Handoff.

## Mods

One optional mod lives outside this template, in the [`hoong2001/workflow-memory-mods`](https://github.com/hoong2001/workflow-memory-mods)
marketplace: `mods-plan-status` (live plans in a pane). The workflow never depends on it: a teammate
without it loses a view, not a step.

```
/plugin install mods-plan-status --marketplace hoong2001/workflow-memory-mods
```

Every mod is named `mods-<name>` — plugin name, slash command, pane id and state key alike — so `/mods`
lists them and they never collide with a `wp-*` skill. Never put one back in `.claude/skills/`: a
skills-dir plugin whose name matches an installed one is not loaded.

## Portable vs per-project

| Layer | Files | Per project? |
|-------|-------|--------------|
| Framework (copy as-is) | `.claude/rules/workspace-*.md`, `.claude/skills/*` (all project-bound skills; the four stack-bound ones only while the stack matches), `.claude/agents/*`, `.claude/hooks/*`, `.claude/scripts/*`, `.claude/adoption-conformance-scan.md`, `project-memory/modules/example-module/` template, the `_README.md` of `project-memory/tasks/`, `project-memory/docs/` and `project-memory/overview/references/`, `CLAUDE.md` skeleton, `SYNC-MANIFEST.md` | unchanged |
| Framework, but merge by hand | `.claude/settings.json` — take the template hook entries, keep the project's own hooks and permissions | merge, never overwrite |
| The stack config | `project-memory/stack-architecture.md` (+ `stack-architecture.next.md` and the four stack-bound skills when the stack differs — see **Core idea**) | swap each project |
| Grows as you work | `CLAUDE.md` system description + module map, real module folders under `project-memory/modules/` | filled per project |

## Notes

- Every rule in `.claude/rules/` without `paths:` frontmatter loads at launch, so it costs context every turn — keep them tight. `workspace-update-memory.md`, `workspace-doc-writing-style.md`, `workspace-sql-house-style.md`, `workspace-build-loop.md`, and `workspace-code-style.md` are path-scoped: each loads when Claude reads or writes a matching file. The `@import` list in `CLAUDE.md` is an index; removing a line disables nothing — to disable a rule, move it out of `.claude/rules/`.
- `stack-architecture.md` is `@import`ed too: hard constraints stay always-on so Claude never suggests off-stack code.
- Fourteen skills are user-invoked — Claude never runs them; type the command yourself: `/wp-code-review`, `/wp-module-save-implementation`, `/wp-task-record`, `/wp-retro`, `/wp-system-spec-discuss`, `/wp-system-reverse-spec`, `/wp-system-conformance-scan`, `/wp-system-conformance-plan`, `/wp-system-overview-spec-generator`, `/wp-update-from-master`, `/wp-secret-scan`, `/wp-connstr-check`, `/wp-nlog-check`, `/wp-packageref-to-packages-config`. Trigger tiers: `.claude/skills/README.md` → Trigger convention.

## Skill dependencies (important when copying)

All skills the workflow invokes are **project-bound** — they live in `.claude/skills/` and travel
with the folder:

- the module chain: `wp-interview`, `wp-system-spec-discuss`, `wp-system-reverse-spec`, `wp-system-conformance-scan`,
  `wp-system-conformance-plan`, `wp-system-overview-spec-generator`,
  `wp-module-plan-discuss`, `wp-module-code-trace-flow`, `wp-module-technical-design`,
  `wp-code-review` (with its subagent `.claude/agents/wp-code-reviewer.md`),
  `wp-module-save-implementation`, `wp-retro`;
- one-off work: `wp-task-record`;
- the stack-bound standards that apply while coding: `wp-repository-unitofwork-pattern`,
  `wp-database-design`, `wp-csharp-gof-design-patterns`, `wp-aspnet-mvc-frontend-standards`;
- the steering-file writing standard: `wp-writing-for-agents`;
- maintenance: `wp-update-from-master`, `wp-secret-scan`, `wp-connstr-check`, `wp-nlog-check`, `wp-git`,
  `wp-tfvc`, `wp-packageref-to-packages-config`.

No user-level (global) skill is required: copying the framework files (adoption step 1) brings
everything along.

### Machine tools

Skills travel with the folder; these tools do not. Install them on each developer machine.

| Tool | Needed by | Without it | Install |
|---|---|---|---|
| Node.js on `PATH` | every hook in `.claude/hooks/`, the scripts in `.claude/scripts/` | hooks fail open (no secret guard, plan-status rebuild, connection-string check, or update notice); no build, no template sync | nodejs.org installer |
| `msbuild` on `PATH` | the build step of the act loop | build exits `2` | Visual Studio / Build Tools |
| `csharp-ls` on `PATH` + the `csharp-lsp` Claude Code plugin | `/wp-module-code-trace-flow` Step 3.5 (callers of a shared symbol) | falls back to `rg` — more false hits to filter by hand | `dotnet tool install --global csharp-ls` (needs .NET SDK 6+), then `/plugin install csharp-lsp@claude-plugins-official` |
| `nuget.exe` on `PATH` | restoring missing packages during the build | restore once in Visual Studio | nuget.org download |
| `git` on `PATH` | `wp-git` | git commands unavailable | git-scm.com installer |
| `tf.exe` on `PATH` | `wp-tfvc` | TFVC commands unavailable | Visual Studio Team Explorer |
| Python on `PATH` | `wp-packageref-to-packages-config` | that skill cannot run | python.org installer |
| A SQL client on `PATH` (`sqlcmd`) | the read-only catalog read of `.claude/skills/_database-access.md` (`/wp-module-code-trace-flow` Step 3.1, `wp-database-design`) | no direct read — the user runs the catalog query and saves the output to `schema/` | Microsoft's `sqlcmd` (SQL Server command-line tools) |
| `archify` skill (personal, optional) | the diagram offer at the end of `/wp-module-code-trace-flow` and `/wp-module-technical-design` | no offer — the Mermaid diagram in `<name>-flow.md` still renders | install it as a user-level skill; see `.claude/skills/_optional-diagram.md` |

