# `interviews/` — an idea or a problem, talked into a goal

`/wp-interview` writes here. It takes an idea or a problem that is not a requirement yet, asks one
question at a time until it becomes one confirmed goal, then routes that goal to the skill that
builds it. The record keeps every answer, so the next skill starts from them instead of asking
again: it arrives pasted after the command, as `@project-memory/interviews/<file>.md`.

## What the folder holds

- One record per interview, `<name>-<date>-<slug>.md`. `<name>` is the module or system the goal
  lands in, `tbd` until the route settles. The record's sections and its status line are defined
  in `.claude/skills/wp-interview/SKILL.md` (**The record**).
- `references/<date>-<slug>/` — the files the user supplied during that interview.

A routed record stays here: `/wp-interview` can reopen it to revisit an answer.

## Committed to git

A project commits its interviews like its plans. Only the master template keeps the records out of
git (`.gitignore`): interviews run there test the skill itself.
