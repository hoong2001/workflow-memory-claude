# Conformance Scan (run when adopting this framework on an existing system)

> Referenced from older copies of `project-memory/stack-architecture.md` §0 Adoption Mode.

Type `/wp-system-conformance-scan`. It checks each hard rule against the source, writes every
deviation with its `file:line` to `project-memory/overview/references/conformance-<date>-<slug>.md`,
and sets **Current mode** in `project-memory/stack-architecture.md` §0. To change old code to meet
the rules, follow it with `/wp-system-conformance-plan`.
