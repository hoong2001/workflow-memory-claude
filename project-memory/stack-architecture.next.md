# Project Stack & Architecture

> The single source of truth for development environment, tooling, and standards — once it is
> renamed to `stack-architecture.md` (below). Until then it is a draft.

> **In force only when this file is named `stack-architecture.md`.** Under any other name it is
> the staged, partly-unsealed draft of that file: read it, never code against it. Switching is
> manual — rename the current `stack-architecture.md` to `stack-architecture.legacy.md`, then this
> file to `stack-architecture.md`. `CLAUDE.md` `@import`s that name, so nothing else changes.

### Unsealing log

Each row is one change from the legacy baseline; a stage can hold several rows. The rest of this
file is unchanged from it.

| Stage | Change from the legacy baseline | Still forbidden |
|---|---|---|
| 1 | Runtime .NET Framework 4.7.2 → 4.8 | — |
| 2 | Async / Await removed from the §4.1 forbidden list | — |

---

## 0. Adoption Mode

> This document is PRESCRIPTIVE (it governs code Claude will WRITE), not descriptive
> (it is never an inventory of existing code). Set **Current mode** per project.

- **greenfield** — new system built on this stack from day one. Hard rules apply to ALL code.
- **brownfield-conformant** — existing system verified (by the conformance scan below) to
  already follow this stack. Hard rules apply to ALL code; keep this file as-is.
- **brownfield** — existing system with a different or mixed architecture. Hard rules govern
  NEW code only. When modifying existing code, match local style; never rewrite old code to
  satisfy these rules unless explicitly asked. Module-level deviations are recorded in that
  module's `MODULE.md` (Local conventions / Known gotchas) as you touch them — never here. The
  one whole-system list is the `/wp-system-conformance-scan` report under
  `project-memory/overview/references/`. Exception: security-critical rules
  (e.g. parameterized SQL) apply to ALL code, old and new. Old code brought under the rules on
  purpose is the explicit request: each batch the user puts on a `/wp-system-conformance-plan`
  roadmap may change it.

**Conformance scan** (when adopting this framework on an existing system) → type
`/wp-system-conformance-scan`: it lists every deviation with `file:line` and sets **Current mode**.

**Current mode:** greenfield

---

## 1. Technology Stack

### 1.1 Backend

| Component | Version | Purpose | Usage |
|-----------|---------|---------|-------|
| IDE | Visual Studio 2017 Professional | Development environment | |
| Language | C# 7.3 | Backend language | |
| Framework | ASP.NET MVC 5, Web API 2.2 | Web framework | |
| Runtime | .NET Framework 4.8 | Runtime environment | Built into Windows Server 2022 |
| Database | SQL Server 2022 | Database server | |
| Dapper.NET | 1.60.6 | Data access | |
| RestSharp | 106.15.0 | External API calls | |
| NPOI | 2.6.2 | Excel file generation | |
| Npoi.Mapper | 6.2.1 | Excel object mapping | |
| Humanizer | 2.14.1 | String/date humanization | |
| NLog | 6.1.1 | Exception logging | |
| NLog.Targets.Mail | 6.1.1 | Email notification via NLog | Required for NLog email alerts |
| Newtonsoft.Json | 12.0.3 | JSON serialization / deserialization | |
| NDbfReader / NDbfReaderEx | 2.4.0 / 1.4.1.1 | DBF file reading | |

### 1.2 Frontend

| Component | Version | Purpose | Usage |
|-----------|---------|---------|-------|
| Bootstrap | 3.4.1 | UI styling | ALL UI layout and components |
| AdminLTE | v2.4.18 | Admin panel layout | Admin panel layout and widgets |
| Markup | HTML5 | Page structure | |
| JavaScript | ES6 (limited) | Frontend logic | |
| jQuery | 3.6 | DOM manipulation & AJAX | ALL DOM manipulation and AJAX calls |
| DataTables | 2.1.6 | Tabular data | ALL tabular data |
| jsTree | 3.3.17 | Tree / hierarchical view | ALL tree / hierarchical data displays |
| ECharts | 6.0.0 | Data visualization | ALL charts and graphs |
| Bootstrap Datepicker | 1.10.0 | Date input fields | ALL date inputs |
| Select2 | 4.0.13 | Enhanced select | ALL select boxes |
| moment.js | 2.30.1 | Date/time formatting | ALL date formatting |
| Toastr | 2.1.4 | User notifications | ALL notifications |

### 1.3 Deployment

| Component | Version | Purpose |
|-----------|---------|---------|
| OS | Windows Server 2022 | Server operating system |
| Web Server | IIS 10 | Web application server |

---

## 2. Architecture

### 2.1 Layers & Responsibilities

The solution follows a classic layered architecture. Each project maps to exactly one layer. Never mix responsibilities across projects.

| Layer | Project | Responsibility |
|-------|---------|---------------|
| Presentation | [Name].Web | MVC controllers, and the Web API controllers its own pages call (route to Service — no business logic, no data access), Razor views, ViewModels |
| Presentation (API) | [Name].Api | Optional. Web API 2.2 controllers for every other caller — other systems, mobile apps, partners (route to Service — no business logic, no data access) |
| Business Logic | [Name].Services | All business logic, shared by every entry point (Web, Api, ServBackend) — no direct data access, no UI concerns |
| Data Access | [Name].UnitOfWork | Repositories (SQL via Dapper only — no business logic); UnitOfWork owns transactions (`Commit()` / `Rollback()`) and DB connection lifetime |
| Windows Service | [Name].ServBackend | Background workers, scheduled jobs — depends on Services + UnitOfWork |

> **Web or Api — the caller decides.** An endpoint the Web's own pages call stays in
> `[Name].Web/ApiControllers/`: same origin, same login cookie, deployed with the page that calls it.
> An endpoint any other caller uses goes in `[Name].Api`, which deploys as its own IIS application —
> an API change then redeploys the Api alone, never the Web. The cost: a second `Web.config`
> (connection strings, NLog) kept in step with the Web's. Add `[Name].Api` only when the system has
> such callers.

### 2.2 Dependency Direction

Dependencies flow strictly downward. No layer may reference a layer above it.

```
Web          ──►  Services  ──►  UnitOfWork  ──►  SQL Server
Api          ──►  Services  ──►  UnitOfWork  ──►  SQL Server
ServBackend  ──►  Services  ──►  UnitOfWork  ──►  SQL Server
```

> Web, Api and ServBackend are independent entry points. None references another; what two of
> them share lives in Services.

### 2.3 Base Classes

Every Service, Repository and Result class inherits its base class.

| Base Class | Location | Mandatory? | Purpose |
|------------|----------|------------|---------|
| `BaseService` | `Services/` | Yes — ALL Services (shared, Web, Api, Backend) | Shared properties and common helper methods across all service types |
| `BaseRepository` | `UnitOfWork/Repositories/` | Yes — all Repositories | DB connection, shared Dapper execute helpers |
| `BaseResult` | `UnitOfWork/Results/` | Yes — all Result classes | Shared properties to avoid duplication across Result classes |

> Base class contents evolve during development — the rule is that they exist and are inherited, not what specific members they contain.

### 2.4 Data Model: Result Objects

Dapper query results are wrapped in Result classes. There are no separate DTO or Entity layers.

| Location | Purpose |
|----------|---------|
| `UnitOfWork/Results/` | Result classes shared across Repository methods — a single class (e.g. `StockistResult`) may be reused by multiple queries |
| `UnitOfWork/ConstValues/` | Shared constants and Enums — accessible to all projects via existing UnitOfWork reference |
| `Web/Models/` | ViewModels for MVC views — UI-bound, NOT shared with Api or ServBackend |
| `Api/Models/` | The Api's counterpart of ViewModels: request models, and response models whose shape differs from any Result — Api-only, NOT shared. A Result whose shape already is the response is returned as-is |

> Reuse an existing Result class where possible — a single class may cover multiple Repository methods.
>
> A Result the Api returns as-is is part of the Api's contract with outside callers: renaming or
> removing one of its properties breaks them. Before that change, check the Api's callers, or give
> the endpoint its own response model in `Api/Models/`.

---

## 3. Solution Structure

> `[Name]` is the app's name. A solution with one app uses the system name (`MyApp.Web`,
> `MyApp.Api`). A solution holding several apps names each one `<System>.<App>`, and every project
> of that app carries it (`MyApp.Reports.Web`, `MyApp.Reports.Services`, `MyApp.Reports.Api`).

```
[YourSolution].sln
│
├── [Name].Web                     ← Presentation Layer (MVC 5)
│   ├── ApiControllers/            ← Web API 2.2 controllers its own pages call
│   ├── Controllers/               ← MVC controllers
│   ├── Views/                     ← Razor views
│   ├── Models/                    ← ViewModels (Web-only, not shared)
│   ├── Scripts/                   ← JavaScript files
│   ├── Content/                   ← CSS, images
│   └── App_Start/                 ← Route, bundle config
│
├── [Name].Api                     ← Presentation Layer (Web API 2.2, no views) — optional (§2.1)
│   ├── Controllers/               ← Web API 2.2 controllers for every other caller
│   ├── Models/                    ← Request / response models (Api-only, not shared — §2.4)
│   └── App_Start/                 ← WebApiConfig (routes, formatters)
│
├── [Name].Services                ← Business Logic Layer
│   ├── Web/                       ← Web-only services (namespace: Services.Web)
│   │   └── [Entity]Service.cs
│   ├── Api/                       ← Api-only services (namespace: Services.Api)
│   │   └── [Entity]Service.cs
│   ├── Backend/                   ← Backend-only services (namespace: Services.Backend)
│   │   └── [Entity]Service.cs
│   ├── BaseService.cs
│   └── [Entity]Service.cs        ← Shared services
│
├── [Name].UnitOfWork              ← Data Access Layer
│   ├── ConstValues/                ← Shared constants and Enums
│   ├── Repositories/              ← Repository classes, organised by Entity
│   │   ├── BaseRepository.cs
│   │   └── [Entity]Repository.cs
│   ├── Results/                    ← Result objects
│   │   ├── BaseResult.cs
│   │   └── [Entity]Result.cs
│   └── UnitOfWork.cs              ← Implements IDisposable
│
└── [Name].ServBackend             ← Windows Service
    └── Worker.cs                  ← Background job entry point
```

### 3.1 Where to Put Logic — Decision Rule

| Logic type | Where it lives |
|------------|---------------|
| Shared business rules (more than one entry point) | `[Name].Services/[Entity]Service.cs` : `BaseService` |
| Web-only business logic | `[Name].Services/Web/[Entity]Service.cs` : `BaseService` |
| Api-only business logic | `[Name].Services/Api/[Entity]Service.cs` : `BaseService` |
| Backend-only business logic | `[Name].Services/Backend/[Entity]Service.cs` : `BaseService` |
| Database queries and result shaping | `[Name].UnitOfWork/Repositories/[Entity]Repository.cs` : `BaseRepository` |
| Query result / reusable data objects | `[Name].UnitOfWork/Results/[Entity]Result.cs` : `BaseResult` |
| Shared constants and Enums | `[Name].UnitOfWork/ConstValues/` |
| MVC ViewModels (UI-bound) | `[Name].Web/Models/` |
| Api request / response models | `[Name].Api/Models/` (§2.4) |

> Repository is split by Entity, never by entry point. The same `OrderRepository` may be used by Web, Api and ServBackend.

---

## 4. Constraints & Forbidden Patterns

### 4.1 Backend (C#)

**Required:**
- ✔ Repository + Unit of Work pattern
- ✔ Parameterized SQL queries (prevent SQL injection)
- ✔ Explicit transaction control via UnitOfWork
- ✔ Dapper (micro-ORM) as the sole data-access library — raw, parameterized SQL only
- ✔ One connection string per system — its own database. Repository SQL never names another
  database (`OtherDb.dbo.Table`): reads go through a `vw_` view and writes through a `syn_`
  synonym in the system DB — mechanics, naming and MSDTC in the **`wp-database-design`** skill.
- ✔ Query design per the **`wp-database-design`** skill — the row-count test decides what
  belongs in SQL vs the Service layer; SQL stays simple and readable; `SELECT *` is forbidden
- ✔ A literal that carries meaning (status code, limit, role name) is a named constant or Enum in
  `UnitOfWork/ConstValues/`
- ✔ C# 7.3 syntax maximum — the ceiling of the VS2017 compiler (§1.1 IDE)

**Forbidden:**
- ✘ Generic Repository
- ✘ Entity Framework, or any heavy/full ORM with change-tracking, lazy-loading, or LINQ-to-SQL translation — Dapper.NET (micro-ORM) is the only permitted data-access library
- ✘ Stored procedures — SQL lives in Repository methods as raw, parameterized SQL
- ✘ Triggers — a rule, a cascade or a check lives in Service or Repository code, where a reader
  of the call path sees it. One exception, the **audit trigger**: an `AFTER` trigger that opens
  with `SET NOCOUNT ON` and only inserts the `inserted` / `deleted` rows into an audit table in
  the same database, with no `ROLLBACK` or `THROW`. Audit columns (`CreatedBy`, `UpdatedAt` …)
  stay in the Repository's SQL. `SET NOCOUNT ON` keeps the row count Dapper's `Execute` returns
  to the audited table's rows — without it, the trigger's rows are added in.
- ✘ DTO or Entity layers — use Result objects only

### 4.2 Frontend (JavaScript & CSS)

> Frontend coding rules (allowed/forbidden ES6 features, CSS constraints), all frontend how-to patterns **and** the UI/UX rules (`references/ui-ux-standards.md`: contrast, layout, forms, tables, feedback, keyboard) live in the **`wp-aspnet-mvc-frontend-standards`** skill — the single source of truth for frontend. This system's own look (skin, colours, formats) lives in `project-memory/DESIGN.md`, created from that skill's template. This architecture doc owns only §1.2 — the frontend versions and the widget mandates in its Usage column ("ALL tabular data" …) — and the backend rules above. Comment, import and naming-principle rules for every language live in `.claude/rules/workspace-code-style.md` (**Comments and imports**, **Naming**).

---

## 5. Naming Conventions

> The language-independent naming principles live in **Naming** of `.claude/rules/workspace-code-style.md`; this section holds the stack's casing rules.

### 5.1 Backend (C#)

| Type | Convention | Example |
|------|-----------|---------|
| Classes | PascalCase, noun | `ProductRepository`, `OrderService` |
| Methods | PascalCase, verb | `GetCustomerById`, `SaveOrder` |
| Parameters / Variables | camelCase | `customerId`, `orderItems` |
| Private fields | `_camelCase` | `_unitOfWork`, `_connectionString` |
| Constants | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT` |
| Repositories | `[Entity]Repository` | `CustomerRepository` |
| Services | `[Entity]Service` | `ProductService` |

> Frontend (JavaScript) naming conventions, Store-Then-Bind, and the per-view JS structure → **`wp-aspnet-mvc-frontend-standards`** skill.

---

## 6. Database & Data Flow

> Table conventions, data ownership and data flow live in the **`wp-database-design`** skill — the single source of truth for database design. This architecture doc owns only the stack facts it builds on: SQL Server and Dapper (§1.1), the layers (§2) and the data-access rules (§4.1).
