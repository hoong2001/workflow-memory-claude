# DESIGN.md — <SYSTEM NAME> look and feel

> Copied from `.claude/skills/wp-aspnet-mvc-frontend-standards/assets/DESIGN.template.md`.
> This file is project state: a template sync never overwrites it. Fill every `<...>` value with
> the team, then delete this note.
>
> **Who reads it:** developers and the AI agent, before writing or restyling a view. The general
> rules — contrast, forms, tables, feedback, keyboard — live in the frontend skill's
> `references/ui-ux-standards.md`; this file holds only what is particular to this system.
>
> **Keep in step:** a colour change here is also made in the theme stylesheet (§2) and in the
> `PROJECT THEME` block of `project-memory/design-preview.html`. Open the preview to check it.
>
> Format adapted from the Stitch DESIGN.md sections (as used by the MIT-licensed
> VoltAgent/awesome-design-md collection), narrowed to an AdminLTE back office.

## 1 · Visual theme

| Setting | Value | Why |
|---|---|---|
| Who uses it | `<e.g. warehouse supervisors on 1366×768 office PCs>` | Density and font size follow from this |
| Density | `<compact \| comfortable>` | Compact is the default: `.table-condensed`, `.btn-sm` toolbars. Comfortable drops `.table-condensed` |
| Look | `<standard \| quiet>` | **standard** — AdminLTE's frame: coloured skin header, boxes with a coloured top border and a faint shadow. **quiet** — a white header and light sidebar (`skin-black-light`), flat boxes ringed by a 1px grey line, and `primary` as the one colour in the frame; the preview's `QUIET LOOK` block joins the theme stylesheet (§6) |
| AdminLTE skin | `<skin-blue>` for standard, `skin-black-light` for quiet (class on `<body>`) | Sidebar and header colours. The starter theme recolours the `skin-blue` header only; another coloured skin needs its own header rules, measured the same way |
| Layout options | `<fixed \| sidebar-mini \| layout-boxed>` (classes on `<body>`) | |
| Mood in one line | `<e.g. calm, data-first, no decoration>` | |

## 2 · Colour roles

**Theme stylesheet:** `<path, e.g. Content/site-theme.css>` — loaded after `AdminLTE.css` and the
skin. CSS custom properties are not allowed in this stack, so each token below is written into
that stylesheet as a plain value.

The starter values replace AdminLTE's stock colours, which fail the WCAG 2.2 4.5:1 text contrast
with white text (measured ratios in `references/ui-ux-standards.md` §2). Each starter is the stock
hue darkened until it passes on white (`#ffffff`) and on the content background (`#ecf0f5`).
Replace them with the system's brand colours only after measuring the new pair.

| Token | Role | Starter value | Hover | Contrast with `#fff` | Classes it covers |
|---|---|---|---|---|---|
| `primary` | Main action, links, focus ring | `#317399` | `#2a6282` | 5.19 | `.btn-primary`, `.bg-light-blue`, `.text-light-blue`, `.label-primary`, `.modal-primary`, `skin-blue` header; each colour token also covers its `.box-solid.box-*` header |
| `success` | Saved, approved, positive status | `#007d44` | `#005e33` | 5.23 | `.btn-success`, `.bg-green`, `.text-green`, `.alert-success`, `.callout-success`, `.label-success`, `.has-success` text and border, `.toast-success` |
| `info` | Neutral notice | `#007693` | `#005d74` | 5.23 | `.btn-info`, `.bg-aqua`, `.text-aqua`, `.alert-info`, `.callout-info`, `.label-info`, `.toast-info` |
| `warning` | Needs attention, reversible | `#976008` | `#7a4e06` | 5.26 | `.btn-warning`, `.bg-yellow`, `.text-yellow`, `.alert-warning`, `.callout-warning`, `.label-warning`, `.has-warning` text and border, `.toast-warning` |
| `danger` | Error, delete, irreversible | `#ca3523` | `#b02e1e` | 5.19 | `.btn-danger`, `.bg-red`, `.text-red`, `.alert-danger`, `.callout-danger`, `.label-danger`, `.has-error` text and border, `.toast-error` |
| `input-border` | Border of text inputs and selects | `#8a8a8a` | — | 3.45 (needs 3:1) | `.form-control` |
| `ink` | Page, box and modal titles | `#1c2329` | — | 15.89 | `.content-header > h1`, `.box:not(.box-solid) > .box-header .box-title`, `.modal-title` — never a bare `h1`–`h6` or `.box-title` rule: a `.small-box` number and a `.box-solid` title sit on colour and stay white |
| `ink-body` | Body text, table cells | `#333d47` | — | 11.06 | `body` |
| `ink-meta` | Secondary text: captions, timestamps, help | `#5c6670` | — | 5.85 (5.11 on `#ecf0f5`) | `.text-muted` |
| `content-bg` | Page background | `#ecf0f5` (stock; quiet look `#f9fafc`) | — | — | `.content-wrapper` |

**One acting colour.** `primary` marks only what acts — buttons, links, the active menu item, the
focus ring. `success` / `info` / `warning` / `danger` appear only on a status — a label, an alert,
a callout, a toast, a form group's state. Everything else stays in the `ink` greys on white.

The three `ink` tokens step from near-black headings to slate body to grey secondary text, so the
hierarchy reads by colour as well as size; each passes 4.5:1 on white, `#ecf0f5` and `#f9fafc`.

Toasts: toastr 2.1.4 shows every toast at `opacity: 0.8` until hovered, which lowers the contrast
of its text; the theme stylesheet sets `#toast-container > div { opacity: 1; }`.

AdminLTE sets the `.bg-*`, `.alert-*`, `.callout-*`, `.label-*` and `.modal-*` backgrounds with
`!important`, so the theme stylesheet's rules for them carry `!important` too.

Status words used on screens, with their token (one status, one colour, on every page):

| Status | Token | Label class |
|---|---|---|
| `<Draft>` | `<info>` | `label-info` |
| `<Approved>` | `<success>` | `label-success` |
| `<Rejected>` | `<danger>` | `label-danger` |

## 3 · Typography

| Setting | Value |
|---|---|
| Font | `<'Source Sans Pro', 'Helvetica Neue', Helvetica, Arial, sans-serif>` — AdminLTE's stock stack. Self-host the font files if the servers cannot reach Google Fonts, or drop it and let the fallbacks render |
| Body size | `<14px>` (Bootstrap 3 default) |
| Page title | `h1` in `.content-header` (AdminLTE: 24px) |
| Box title | `h3.box-title` (AdminLTE: 18px) |
| Date format | `<DD/MM/YYYY>` — one moment.js format string for every screen |
| Number format | `<1,234.56>` — thousands separator, decimals for money |

## 4 · Components

| Component | This system's choice |
|---|---|
| Primary button | `.btn-primary`, rightmost in `.box-footer`, one per box |
| Secondary button | `.btn-default` |
| Toolbar buttons | `<.btn-sm>` |
| Box style | `<.box.box-primary \| .box.box-solid>` |
| Tables | `<.table.table-condensed.table-bordered.table-hover>`, DataTables `pageLength: <25>` |
| Table row buttons | `.btn-sm`; 26px high in a compact table, by the rule in `ui-ux-standards.md` §4 copied into the theme stylesheet |
| Empty table text | `<No records yet>` / filtered: `<No records match these filters>` |
| Toast position | `<toast-top-right>` |
| Confirm dialog | Bootstrap modal, title `<Confirm>`, safe button focused first |

## 5 · Layout

- Page skeleton: `.content-header` (`h1` + breadcrumb) → search box → results box.
- Form layout: `<.form-horizontal with col-sm-3 labels \| stacked labels>`.
- Lowest screen width the system supports: `<1024px>`.

## 6 · Depth and shape

| Look | Boxes | Page |
|---|---|---|
| standard | AdminLTE's stock box: white, 3px coloured top border, faint shadow | `#ecf0f5` |
| quiet | Flat: no shadow, a 1px `#d2d6de` line on every side; sections part by spacing and the box header's rule | `#f9fafc` |

Corners: 3px on buttons, inputs and boxes (AdminLTE's own button and box radius; the theme raises
`.form-control` from 0 to match); nothing rounder. Modals use Bootstrap's stock backdrop.
`<Note any change here.>`

## 7 · Do and don't for this system

| Do | Don't |
|---|---|
| Keep `primary` for what acts: buttons, links, the active menu item | Colour a tile, header or icon for decoration |
| Set headings in `ink`, body in `ink-body`, secondary text in `ink-meta` | Grey out text that carries content below `ink-meta` |
| `<Show the document number in every page title, e.g. "Order SO-1024">` | `<Use red for anything that is not an error or a delete>` |
| `<...>` | `<...>` |

## 8 · Responsive

| Width | What changes |
|---|---|
| ≥ 1200px | `<Full layout>` |
| 768–1199px | `<Sidebar collapses to mini>` |
| < 768px | `<Supported? yes / no — if no, say so here>` |

## 9 · Agent quick reference

One block the agent reads first when building a view:

```
Look: <standard | quiet>. Skin: <skin-blue>. Theme CSS: <Content/site-theme.css>.
Colours: primary #317399, success #007d44, info #007693, warning #976008, danger #ca3523,
input border #8a8a8a. Text: ink #1c2329, ink-body #333d47, ink-meta #5c6670.
primary only on what acts; status colours only on a status. No other colour without a measured token in §2.
Density: <compact>. Toolbar buttons .btn-sm. Dates <DD/MM/YYYY>.
Page: content-header h1 + breadcrumb, search box, results box; one .btn-primary per box.
```
