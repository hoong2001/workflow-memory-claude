---
name: wp-aspnet-mvc-frontend-standards
description: Frontend standards for this ASP.NET MVC stack (jQuery, Razor, Web API 2.2, Bootstrap 3, AdminLTE 2). Use when writing, reviewing, or changing frontend JavaScript or a view's script; a view's markup or look (layout, colours, buttons, forms, tables, toasts, DESIGN.md); or on any Razor-to-JS / AJAX / form-POST data-flow question (@Model, ViewBag, $.ajax, Store-Then-Bind).
---

# Frontend Skill — ASP.NET MVC JavaScript Standards

> **Code patterns:** this SKILL.md carries the **rules**; every rule's concrete, copy-ready
> code example lives in `references/frontend-code-patterns.md` (section headings match). **Read
> that file whenever you're writing or modifying frontend code** — don't reconstruct patterns
> from memory. For reviews and rule questions, the rules below are usually enough on their own.

**Done when** every per-view script this task writes or changes follows the Page Structure order,
Store-Then-Bind in both directions, the Payload Rules, Output Encoding, validation before every
submit, and a loading state on every AJAX call — and every view it writes or restyles passes the
review checklist of `references/ui-ux-standards.md`.

## UI/UX — How a View Looks and Behaves

Before writing or restyling any `.cshtml` or stylesheet, read `references/ui-ux-standards.md`
whole: it opens with the project's `project-memory/DESIGN.md` (created from `assets/` when
missing), then the rules — AdminLTE's stock colours fail contrast with white text, so its §2 comes
before any colour choice.

## Syntax Constraints (ES6 + CSS)

**JavaScript — Allowed ES6:**
- `let` / `const`, arrow functions, template literals
- Destructuring, spread operator, rest parameters
- Default parameters, object shorthand
- `Array.find()` / `findIndex()` / `includes()`
- `Object.assign()` / `Object.keys/values/entries`

Allowed means available, not preferred: readability ranks first
(`.claude/rules/workspace-reduce-coding-mistake.md` §2), so pick the form that reads plainer, and
the *Plain syntax* list in `.claude/rules/workspace-code-style.md` applies to JavaScript too.

**JavaScript — Forbidden:**
- `async` / `await` — use `$.ajax()` with callbacks
- IIFE — use namespace objects
- Promise — jQuery handles internally
- `class` syntax — use constructor functions or plain objects
- ES6 Modules (`import` / `export`) — use `<script>` tags

**CSS — Allowed:** Bootstrap and AdminLTE at the §1.2 versions, CSS3 only.

**CSS — Forbidden:**
- CSS4+ features (`:has()`, `@layer`, `color-mix()`, container queries)
- CSS variables (`--custom-property`) — use Bootstrap 3 utility classes
- Flexbox `gap` — use margin/padding
- CSS Grid — use Bootstrap 3 grid (`col-xs-*`, `col-sm-*`, `col-md-*`, `col-lg-*`)

---

## Naming Conventions (JavaScript)

| Type | Convention | Example |
|------|-----------|---------|
| Constants | UPPER_SNAKE_CASE | `const MAX_PAGE_SIZE = 100;` |
| jQuery objects | `$` prefix | `const $button = $('#btn');` |
| Boolean variables | `is` / `has` / `can` prefix | `let isLoading = false;` |
| Arrays | Plural noun | `const regions = [];` |
| Functions | Verb + Noun | `function loadData() {}` |
| Event handlers | `handle` + Event | `function handleClick() {}` |
| Init functions | `init` + Component | `function initDataTable() {}` |

Every literal — URL, status code, message, placeholder — lives in a named constant, `CONFIG` /
`PAGE_CONFIG`, or `apiUrlObj`; the literals in the reference file are illustrative.

---

## Page Structure (Per-View JavaScript, Required Order)

| Section | Purpose |
|---------|---------|
| 1. CONSTANTS | CONFIG object, API URLs, named values |
| 2. MODULE-SCOPE VARIABLES | pageData, DataTable references, state flags |
| 3. INITIALIZATION | `$(document).ready()` → `initPage()` |
| 4. CONTROL INITIALIZATION | `initControls()`, `initDataTables()` |
| 5. EVENT HANDLERS | `bindEvents()`, `handleClick()`, `handleSubmit()` |
| 6. DATA COLLECTION & VALIDATION | `collectForm()`, `validateData()` |
| 7. AJAX & DATA PROCESSING | `loadData()`, `saveData()`, API calls |
| 8. UI BINDING | `bindDataToTable()`, `renderChart()` |
| 9. UTILITIES | `formatDate()`, `parseAmount()` |
| 10. CONFIGURATION FACTORIES | `getDataTableConfig()`, `getChartOption()` |

---

## Store-Then-Bind (Required, Both Directions)

The single rule behind the AJAX, validation, and export patterns below.

**Backend → Frontend (inbound):**
1. Receive AJAX response
2. Store `response.data` to a module-scope variable
3. Bind the variable to the UI

**Frontend → Backend (outbound):**
1. Collect form data into a named variable — a function-local `const` by default; promote it to module scope only when the payload must be re-read after the call (e.g. retry, debugging inspection)
2. Validate the collected variable (see *Frontend Validation Rules*)
3. Send it — by the method chosen per *Form Submit Rules* (AJAX POST for mutations, MVC Form GET for navigation, Hidden Form POST for export)

> Scope: AJAX response data and outbound payloads. Server values needed at page load follow *Razor → JavaScript Data Passing*.

→ Code: `references/frontend-code-patterns.md` § Store-Then-Bind

---

## Data Flow Rule (Strict Separation)

**One source of truth per data type. No mixing.**

| Data Type | Method | Reason |
|-----------|--------|--------|
| Page init data (dropdowns, defaults, user info) | `@Model` / `ViewBag` | Rendered once on page load, no round trip needed |
| Search & query results | AJAX only | Dynamic, changes per user interaction |
| Save / Update / Delete | AJAX only | Requires response handling |
| Partial page updates | AJAX only | No full page reload |

❌ **Forbidden:**
- Using `@Model` to pass search results — bind via AJAX instead
- Mixing `ViewBag` and AJAX for the same data on the same page

---

## Razor → JavaScript Data Passing

When backend data must be available in JS on page load, put it in `data-*` attributes or one init block — the only places Razor meets JS.

> Init block safety rules — **quoting is type-driven**:
> - **Numeric / boolean typed properties** — output unquoted: `userId: @Model.UserId`.
> - **String values** — always quoted: `userName: '@Model.UserName'`.
> - **Nullable / ViewBag values** — null-guard them: `@(ViewBag.UserId ?? 0)`. ViewBag is dynamic; a null renders as empty (`userId: ,`) and breaks the script with a JS syntax error.
> - **Complex objects / collections** — serialize to JSON: `@Html.Raw(Json.Encode(Model.Users))` (MVC 5 / .NET Framework API; `Json.Serialize` is the ASP.NET Core equivalent — do not use it here). Never hand-build object literals.
> - **External `.js` files** — Razor only executes inside `.cshtml`. Never put `@` expressions in a `.js` file; inject values into `data-*` attributes in the view and read them from the external script (the *pass via data attribute* pattern).

→ Code: `references/frontend-code-patterns.md` § Razor → JavaScript Data Passing (data attribute · init block · wrong-way example)

---

## Dropdown Binding Rules

Dropdowns are always initialized from `@Model` / `ViewBag` on page load.
Only a dependent (cascading) dropdown loads its options by AJAX.

→ Code: `references/frontend-code-patterns.md` § Dropdown Binding (static Razor · cascading AJAX)

---

## Control Initialization Patterns (Mandated Widgets)

Which widget does which job is mandated in `project-memory/stack-architecture.md` §1.2 (Usage column). Standard init per widget — settings in the reference file are the required project defaults.

- **DataTables:** initialize once, keep the instance in a module-scope variable, reload via `clear().rows.add().draw()`. Never re-initialize on data refresh; destroy/re-init only if the column structure itself changes.
- **ECharts:** build the option object in a configuration factory (`getChartOption()`, section 10 of the page structure), never inline in the AJAX callback; bind via a `renderChart(data)` function following Store-Then-Bind.
- **moment.js:** `moment(date).format('YYYY-MM-DD')`.

→ Code: `references/frontend-code-patterns.md` § Control Initialization

---

## AJAX Standard Pattern

### Payload Rules (Mandatory)

1. **Collect the payload into a named variable first** (Store-Then-Bind, outbound step 1), then pass the variable to `$.ajax()`.
2. **`JSON.stringify()` + `contentType: 'application/json'` are mandatory for JSON bodies (POST/PUT)** — omitting either causes the backend to receive malformed data. **Exception: GET requests** — pass `data: { ... }` as a plain object so jQuery serializes it into the query string; never stringify a GET payload.

→ Code: `references/frontend-code-patterns.md` § AJAX Standard Pattern (correct + wrong)

### Standard Response Format (Backend Contract)

All Web API responses must return this structure:
```json
{
    "success": true,
    "message": "Operation completed",
    "data": { }
}
```

### Standard Error Handler

Surface the backend's `message` when the response carries one; fall back to a generic message only when it doesn't.

→ Code: `references/frontend-code-patterns.md` § AJAX Standard Pattern → Standard Error Handler

---

## Output Encoding (XSS Prevention)

Any value that came from the server or the user is untrusted when it re-enters the DOM.

- **Bind data with `.text()`, never `.html()`** — the same applies to `$('<td>').text(value)` style construction.
- **DataTables**: use `columns.data` / text rendering; if a custom `render` builds HTML, escape every data value in it.
- **toastr / notification messages**: static strings or escaped values only — never concatenate raw user input or server data into the message HTML.
- When an HTML string must be built by hand, escape values through a shared helper (e.g. an `escapeHtml()` utility in section 9), not ad-hoc `.replace()` calls.

→ Code: `references/frontend-code-patterns.md` § Output Encoding

---

## Frontend Validation Rules

Validate before every AJAX submission. Backend validation is the safety net, not the first line of defence.
A check here, a hidden button or a missing option only helps the user: the Service checks the same rule again
(`project-memory/stack-architecture.md` §3.1 **Controller or Service?**).

### Validation Order
1. Required fields — block empty submission
2. Format checks — dates, numbers, length
3. Business rules — date range logic, dependency checks
4. Submit → AJAX

→ Code: `references/frontend-code-patterns.md` § Frontend Validation (standard pattern · reusable helpers)

---

## Form Submit Rules

| Scenario | Method |
|----------|--------|
| Simple page navigation with filters | MVC Form GET |
| Data mutation (save, update, delete) | AJAX POST — errors handled without a page reload |
| Partial update without page reload | AJAX |
| File upload | MVC Form POST with `enctype="multipart/form-data"` |
| File export with complex filters | Hidden Form POST (see below) |

### File Export Pattern (Hidden Form POST)

Use this pattern when exporting files (Excel, PDF) with complex filter parameters.
GET requests have URL length limits — hidden Form POST bypasses this and triggers browser download via `target: '_blank'`.

→ Code: `references/frontend-code-patterns.md` § File Export (Hidden Form POST)

---

## Loading State Rules

Always show loading indicator during AJAX calls to prevent double submission.

→ Code: `references/frontend-code-patterns.md` § Loading State
