# Smell baseline — Standards axis

A fixed set of code smells from Fowler, *Refactoring* (ch. 3), checked even where the project
documents nothing. Two rules bind every entry:

- **The documented source wins.** Where a listed source endorses what a smell flags, the smell is
  dropped. The `This stack` column carries the overrides this stack's rules already settle.
- **Always a judgment call** — 🟡 or 💭, written "possible <smell>", never 🔴.

| Smell | Looks like | Fix | This stack |
|---|---|---|---|
| Mysterious Name | a name that does not say what the thing does or holds | rename it; no honest name → the design is unclear | casing: `project-memory/stack-architecture.md` §5 |
| Duplicated Code | the same logic shape in two hunks or files of the change | extract the shared shape, call it from both | DRY on the second occurrence, never the first (`.claude/rules/workspace-reduce-coding-mistake.md` §2) |
| Feature Envy | a method that uses another object's data more than its own | move it next to the data | — |
| Data Clumps | the same few fields or parameters always travel together | bundle them into one type | that type is a Result class in `UnitOfWork/Results/` or a ViewModel; DTO layers are forbidden (§2.4, §4.1) |
| Primitive Obsession | a string or number standing in for a domain concept | give the concept a type | a status code, limit or role name → a named constant or Enum in `UnitOfWork/ConstValues/` (§4.1) |
| Repeated Switches | the same switch or if-cascade on the same type code in several places | one shared map, or a pattern | report the repeat and the pain it causes; whether a pattern fits is decided by `wp-csharp-gof-design-patterns` (named pain + the user's go) |
| Shotgun Surgery | one logical change scattered across many files | gather what changes together | a vertical slice touches every layer by design (`wp-module-technical-design`); flag scatter inside one layer only |
| Divergent Change | one file edited for several unrelated reasons | split it so each part changes for one reason | — |
| Speculative Generality | abstraction, parameters or hooks the plan does not need | delete it, inline it back | KISS / YAGNI (`.claude/rules/workspace-reduce-coding-mistake.md` §2) |
| Message Chains | long `a.B().C().D()` navigation the caller depends on | hide the walk behind one method on the first object | — |
| Middle Man | a class or method that only delegates onward | call the real target directly | a Controller over a Service and a thin Service method over a Repository are the mandated layering (§2.1–§2.2); flag delegation outside that chain only |
| Refused Bequest | a subclass that ignores most of what it inherits | drop the inheritance, use composition | every Service, Repository and Result inherits its base class by rule (§2.3); flag a pattern family's base class only |
