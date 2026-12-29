# UI/UX Standards — Bootstrap 3.4.1 + AdminLTE 2.4.18 back-office views

Rules for how a view looks and behaves: colour, layout, actions, forms, tables, feedback, keyboard.
The project's own look — skin, brand colours, density — lives in `project-memory/DESIGN.md`; these
rules hold for every project.

**Source tags.** Every rule names what it rests on:

| Tag | Source |
|---|---|
| `[W n.n.n]` | WCAG 2.2 success criterion, Level A or AA — https://www.w3.org/TR/WCAG22/ |
| `[H n]` | Nielsen's 10 usability heuristics — https://www.nngroup.com/articles/ten-usability-heuristics/ |
| `[M]` | Measured on the stock CSS of the pinned versions (`bootstrap@3.4.1/dist/css/bootstrap.css`, `admin-lte@2.4.18/dist/css/AdminLTE.css`, `toastr@2.1.4/toastr.js`), 2026-12-15 |

## 1 · The project design file

1. Before writing or restyling a view, read `project-memory/DESIGN.md`. Missing → copy
   `assets/DESIGN.template.md` there, fill its tokens with the user, copy
   `assets/design-preview.template.html` to `project-memory/design-preview.html` beside it, and
   create the theme stylesheet `DESIGN.md` §2 names from the preview's `PROJECT THEME` block.
   Linking that stylesheet into an existing `_Layout.cshtml` restyles every page already built —
   in a brownfield project that link is the user's call, asked before it is added.
2. Every token resolves to something this stack allows: a Bootstrap 3 / AdminLTE class, an AdminLTE
   `skin-*` class, or a rule in the project's one theme stylesheet (`DESIGN.md` §2 names it). CSS
   custom properties stay out (`SKILL.md` → CSS Forbidden).
3. A colour token changes in three places at once: `DESIGN.md`, the theme stylesheet, and the
   preview's `PROJECT THEME` block — then reopen the preview and check the change.

## 2 · Colour and contrast

Stock colours measured against white text `[M]`:

| Stock pair | Ratio | Normal text needs 4.5:1 `[W 1.4.3]` |
|---|---|---|
| AdminLTE `.btn-primary` / `.bg-light-blue` `#3c8dbc` | 3.67 | fail |
| AdminLTE `.btn-success` / `.bg-green` `#00a65a` | 3.18 | fail |
| AdminLTE `.btn-info` / `.bg-aqua` `#00c0ef` | 2.15 | fail |
| AdminLTE `.btn-warning` / `.bg-yellow` `#f39c12` | 2.19 | fail |
| AdminLTE `.btn-danger` / `.bg-red` `#dd4b39` | 4.09 | fail |
| AdminLTE `.has-error` / `.has-warning` / `.has-success` label and `.help-block` on white | 4.09 / 2.19 / 3.18 | fail |
| toastr `.toast-success` / `-info` / `-warning` (and every toast at `opacity: 0.8`) | 3.13 / 3.42 / 2.28 | fail |
| AdminLTE `skin-blue` header links `#3c8dbc` | 3.67 | fail |
| AdminLTE `.text-light-blue` / `-green` / `-aqua` / `-yellow` / `-red` on white | 3.67 / 3.18 / 2.15 / 2.19 / 4.09 | fail |
| AdminLTE `.form-control` border `#d2d6de` on white (needs 3:1 `[W 1.4.11]`) | 1.46 | fail |
| Bootstrap `.text-muted` `#777` on AdminLTE content `#ecf0f5` | 3.91 | fail |
| Bootstrap `.text-success/-info/-warning/-danger`, `.help-block` on white | 4.74 – 5.85 | pass |

AdminLTE paints `.alert-*`, `.callout-*`, `.label-*` and `.modal-*` in the same stock colours with
`color: #fff !important` `[M]`, so they fail with the buttons above; Bootstrap's pale alert colours
never show.

- Colour comes only from the tokens in `DESIGN.md` §2, written into the theme stylesheet: every
  coloured surface carrying white text — buttons, `.bg-*`, `.alert-*`, `.callout-*`, `.label-*`,
  `.modal-*`, `.small-box`, `.info-box-icon`, `.box-solid` headers, toasts (shown at
  `opacity: 1`), the skin header — and
  every coloured text — `.text-*`, `.has-error` / `.has-warning` / `.has-success` labels and help
  text. A hue with no token (AdminLTE's teal, olive, purple, maroon …) gets a measured token in
  `DESIGN.md` before its first use. AdminLTE sets its colour backgrounds with `!important`, so the
  theme rules do too. `[W 1.4.3]`
- **One acting colour:** `primary` marks only what acts — buttons, links, the active menu item, the
  focus ring. Status colours appear only on a status — a label, alert, callout, toast, or a form
  group's state. Headings, body and secondary text take the `ink` / `ink-body` / `ink-meta`
  tokens; a tile, box header or icon is never coloured for decoration. `[H 8]` `[H 4]`
- Large text (18pt, or 14pt bold) needs 3:1; everything else 4.5:1. Measure a new pair before it
  ships. `[W 1.4.3]`
- An input's border and an icon that carries meaning need 3:1 against what touches them: inputs
  take the `input-border` token, since AdminLTE's stock border measures 1.46:1. `[W 1.4.11]`
- Colour is never the only signal: a status also carries its word (`Rejected`) or an icon with a
  text alternative; a required field carries `*` plus an `sr-only` "required". `[W 1.4.1]`

## 3 · Page layout

- Every page opens with `section.content-header`: one `h1` naming the page, then the
  `ol.breadcrumb`. Headings name their content. `[W 2.4.6]` `[H 4]`
- Each block of related content sits in one `.box`: `.box-header.with-border` holding a
  `h3.box-title`, then `.box-body`, then `.box-footer` for the block's actions. `[W 1.3.1]`
- Search criteria come first in their own box, results below; a page shows one task. `[H 8]`
- Grid by Bootstrap 3 columns only; check the page at 768px (`col-sm-*` breakpoint) and at 200%
  browser zoom with no clipped content. `[W 1.4.4]`

## 4 · Buttons and actions

- **One primary action per box** (`.btn-primary`); others are `.btn-default`. The primary sits
  rightmost in the footer. `[H 4]`
- **Label = verb + object** ("Save order", "Export to Excel") — the same action carries the same
  label and icon on every page. `[W 3.2.4]` `[H 4]`
- **Icon-only buttons** carry an `sr-only` text or `aria-label`, plus a `title` tooltip.
  `[W 1.1.1]` `[W 4.1.2]`
- **Delete, approve, post, and anything a user cannot undo** asks for confirmation in a Bootstrap
  modal naming the object ("Delete order SO-1024?"), with the safe button focused first. `[W 3.3.4]`
  `[H 5]` `[H 3]`
- **Target size:** `.btn-xs` renders 22px high (12px × 1.5 line-height + 2px padding + 2px border)
  `[M]` — below 24px `[W 2.5.8]`. Every button is `.btn-sm` (30px) or larger, table row actions
  included. One exception: in a compact table (`.table-condensed`) a row button is 26px `[M]`, by this
  rule in the theme stylesheet: `.table-condensed > tbody > tr > td .btn-sm { padding: 3px 10px; }`.
- Actions are `<button>` or `<a href>` elements — never a clickable `div` or `span`. `[W 2.1.1]`
  `[W 4.1.2]`

## 5 · Forms

- Every input has a visible `<label for>` (`.control-label`); a placeholder never replaces it.
  `[W 3.3.2]` `[W 1.3.1]`
- Field errors show inline: `.has-error` on the `.form-group`, the message in `.help-block`
  beside the field, saying what is wrong and how to fix it ("Date must be on or after 01/01/2026").
  `[W 3.3.1]` `[W 3.3.3]`
- More than one error → also list them in a `.callout.callout-danger` at the top of the form, and
  move focus there. `[W 3.3.1]` `[H 9]`
- A failed submit keeps every value the user typed; a multi-step flow never asks for the same
  value twice. `[W 3.3.7]` `[H 5]`
- Field errors stay inline, never in a toast — a toast disappears and points at no field. `[H 9]`
- Select2 and Bootstrap Datepicker inputs keep their `<label for>` pointing at the underlying
  input; formats are shown in the label or `.help-block` (`DD/MM/YYYY`). `[W 3.3.2]` `[H 6]`

## 6 · Tables (DataTables 2.1.6)

- Two distinct empty messages: `language.emptyTable` ("No orders yet") when the table has no rows,
  `language.zeroRecords` ("No orders match these filters") after filtering. `[H 1]` `[H 9]`
- Numbers and money right-aligned with `columns.className: 'dt-body-right'`; dates through one
  moment.js format, the one `DESIGN.md` names. `[H 4]`
- Row actions sit in the last column, the same order on every page. `[W 3.2.4]`
- `.table-hover` on a table whose rows open or select something. `[H 1]`

## 7 · Feedback and status

- **Loading:** while an AJAX call runs on a box, show `.overlay` with `.fa.fa-refresh.fa-spin`
  inside it and disable the triggering button (`SKILL.md` → Loading State). `[H 1]`
- **Toastr success / info:** default `timeOut` (5000ms) is fine — toastr 2.1.4 sets
  `aria-live="polite"` on them `[M]`. `[W 4.1.3]`
- **Toastr error / warning:** sticky — `timeOut: 0`, `extendedTimeOut: 0`, `closeButton: true` —
  so a slow reader is not timed out of the message. toastr sets `aria-live="assertive"` on them
  `[M]`. `[W 2.2.1]` `[W 4.1.3]`
- An error message says what happened and what to do next, in the user's words — never a stack
  trace or an exception type. `[H 9]` `[H 2]`

## 8 · Keyboard and focus

- Every action works by keyboard alone; tab order follows the visual order. `[W 2.1.1]`
  `[W 2.4.3]`
- Focus stays visible on every control. AdminLTE's `.form-control:focus` changes only the border to
  `#3c8dbc` and removes Bootstrap's glow `[M]`; the theme stylesheet keeps a focus indicator of at
  least 3:1 against white. `[W 2.4.7]` `[W 1.4.11]`
- A fixed header (`.main-header`) or a sticky footer never covers the focused control. `[W 2.4.11]`
- Opening a modal moves focus into it; closing returns focus to the button that opened it.
  `[W 2.4.3]`

## Review checklist

Run against every `.cshtml` the change touches; a failed line cites its tag in the finding.

- [ ] `DESIGN.md` read; no stock colour from §2's table carries white text
- [ ] `primary` only on what acts; status colours only on a status; no decorative colour
- [ ] `content-header` with one `h1` and a breadcrumb; content in `.box` blocks
- [ ] One `.btn-primary` per box; verb + object labels; icon-only buttons named
- [ ] Irreversible actions confirmed in a modal naming the object
- [ ] No `.btn-xs`; no clickable `div` / `span`; no colour outside the `DESIGN.md` tokens
- [ ] Every input labelled; errors inline with `.has-error` + `.help-block`; values kept on failure
- [ ] DataTables: `emptyTable` and `zeroRecords` set; numbers `dt-body-right`
- [ ] Error toasts sticky with a close button; loading overlay on AJAX
- [ ] Keyboard-only pass: every action reachable, focus always visible, modal focus returns
