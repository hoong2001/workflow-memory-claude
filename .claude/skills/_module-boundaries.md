# Module boundaries

A skill that sizes a capability, or proposes, picks or creates a module, reads this section. The
skill that points here names the decision; this section owns the test.

## Three layers

| Layer | Is | Test |
|---|---|---|
| Entry point | one thing that starts work: a route, page, endpoint, job | read from the code; lands in one capability, in `technical`, or in `unplaced` |
| Capability (a feature) | what one actor gets as one business result, named in the users' words | one actor, one business result, one acceptance check: actions that one check covers share a capability; another actor or another result starts a new one |
| Module | the owner of its data | below |

## What a module is

A module is the **owner** of its data: the one unit that writes its entities and carries one
actor's record through one lifecycle (create → change → end). A capability — a screen, an endpoint,
a feature — is smaller. It becomes a module only when it owns an entity no other capability writes.

- Capabilities that write the same entity, or serve one lifecycle of one actor, **share one module**.
- A capability that only reads an entity never becomes that entity's owner.
- A capability with no entity of its own belongs to the module whose data it serves.

## From code (reverse-spec, a taken-over system)

List every writer of an entity as the code has it. Then propose the one owner and name each merge.
Several writers on one entity stay a finding in the spec's 9.2, not something to tidy away.

## A new requirement

1. It writes entities an existing module owns → that module.
2. It brings an entity no module owns → a new module (workflow Branch C).
3. It only reads → the module whose actor and lifecycle it serves.
4. None of these fits, or two modules fit → the user decides, through the **Question pattern**
   (`.claude/skills/_shared-conventions.md`): a module boundary is an architecture decision.

## Where a feature lives

A feature stays inside its module: one plan in `plans/` and one impl record in `impl/`, the slug
naming it. Its flow doc follows the trace of its code:

- The module's first capability is traced into `<name>-flow.md`, which also keeps what spans
  features: Data model, States, Shared symbols.
- Each further feature gets its own **feature flow**, `<name>-<feature>-flow.md`, in the module
  folder (the module-name prefix keeps editor tabs readable): Diagram, Data flow, Called files &
  methods, Notes.
- A skill that reads module memory opens `<name>-flow.md` and the feature flow of the feature at
  hand (`<name>-*-flow.md`).
- `<name>-flow.md` past 300 lines → the trace-flow save offers to move a feature out into its own
  feature flow.

Whether new work joins an existing module is decided by **A new requirement** above.
