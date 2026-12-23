---
name: wp-csharp-gof-design-patterns
description: GoF design patterns for this stack: which fit, the pain that must exist first, which are banned. Use when designing or refactoring Service, ServBackend, or integration code (incl. the /wp-module-technical-design class map) and a smell shows — a type-code switch repeated across methods, two classes running the same step sequence, one third-party library (RestSharp, NPOI, NDbfReader) called from several places, Worker.cs gaining a second job — or the user asks which pattern fits (設計模式).
---

# C# Design Patterns

## Scope — what this skill owns, and what it does not

| Concern | Owner |
|---|---|
| Which pattern, when to introduce it, how it is shaped in this stack | **this skill** |
| Repository, UnitOfWork, Dapper | `wp-repository-unitofwork-pattern` |
| What is forbidden (its §4.1 Forbidden list), C# version, layering | `project-memory/stack-architecture.md` |
| Whether logic lives in SQL or in the Service | `wp-database-design` |

---

## The one rule: name the pain first

Before introducing a pattern, write one sentence that names the pain and points at the code:

> "The `switch (customerType)` in `PriceService.Calculate` and `InvoiceService.Build` must change
> together every time a customer type is added."

If you cannot write that sentence, write the plain code — a pattern before its pain is an
abstraction with one caller (`.claude/rules/workspace-reduce-coding-mistake.md` §2). Every pattern
below therefore carries a trigger.

If you can write it, ask before the pattern goes anywhere — one `AskUserQuestion` per pattern,
carrying the pain sentence, the pattern and why it fits that pain, and how it will be written: the
class and file list plus a short skeleton in the option's `preview`. The options are *apply it* or
*write the plain code*. The user's go lets it into the plan's Technical Design →
**Decisions + why** (Touch points while the plan has no Technical Design yet) and into the impl
record's **Decisions + why** — a future session that wants to remove the pattern needs to know
what it was for.

## How this stack shapes every pattern

- **Objects are created in one place:** the Factory, or the Service that owns the pattern. Never a
  static registry or service locator.
- **The family's abstraction is an abstract base class.** Shared step code lives in it, and the
  Base-class convention in `project-memory/stack-architecture.md` §2.3 already makes that the house shape.
- **Every Service class inherits `BaseService`** (§2.3), and C# allows one parent class. A pattern
  family in the Services project is held to the same rule: its base class inherits `BaseService`
  (`DiscountRuleBase : BaseService`), and its members reach it through that base. A C# `static`
  class cannot inherit anything, so a Factory is a regular class the Service `new`s.
- **A pattern class that is not itself a Service holds no UnitOfWork and runs no SQL.** The owning
  Service loads the data and passes it in; the Strategy only decides. A class that needs data
  access is a Service (Template Method across two export Services), and follows every Service rule.
- **Placement: the same folder as the Service that owns it.** Never a new folder such as
  `Services/Strategies/` — the structure in `project-memory/stack-architecture.md` §3 stays as it is. ServBackend
  jobs sit in the ServBackend project beside `Worker.cs`; that project has no mandatory base class
  in §2.3, so a job inherits only its own family's base.
- **Stateless:** synchronous, no mutable static state — IIS serves requests in parallel, so a
  static field that changes is a race.

Code samples below show the shape only. Before writing a real third-party call, verify it per
`.claude/rules/workspace-library-docs-first.md`.

---

## Recommended patterns

### 1. Template Method — same steps, one or two differ

**Trigger:** two or more classes run the same sequence of steps and differ in one or two of them.
Typical cases are two NPOI exports, or two imports that read a DBF or Excel file, validate the
rows, then save.

```csharp
public abstract class ExcelExportServiceBase<TRow> : BaseService where TRow : BaseResult
{
    // The fixed sequence. Not virtual: subclasses fill in steps, never reorder them.
    public byte[] Export(ExportRequestResult request)
    {
        var rows = LoadRows(request);
        var workbook = new XSSFWorkbook();
        var sheet = workbook.CreateSheet(SheetName);
        WriteHeader(sheet);
        WriteRows(sheet, rows);
        var fileBytes = ToBytes(workbook);
        return fileBytes;
    }

    protected abstract string SheetName { get; }
    protected abstract IList<TRow> LoadRows(ExportRequestResult request);
    protected abstract void WriteHeader(ISheet sheet);
    protected abstract void WriteRows(ISheet sheet, IList<TRow> rows);

    private byte[] ToBytes(IWorkbook workbook) { ... }
}
```

**Stop sign:** more than four abstract steps, or a subclass that needs a different sequence. The
classes do not share a shape, so keep them separate.

### 2. Strategy + 3. Simple Factory — one rule per type, chosen in one place

The two travel together. Strategy splits the branches; the Factory is the one place that decides
which branch to `new`.

**Trigger:** the same `switch` or if-chain on a type code appears in a second method, or one
branch grows past about 50 lines of its own rules. A single short `switch` in one method stays a
`switch`.

```csharp
// In the Services project, so the family base inherits BaseService
public abstract class DiscountRuleBase : BaseService
{
    public abstract decimal Apply(OrderResult order);

    protected decimal RoundToCent(decimal amount)
        => Math.Round(amount, 2, MidpointRounding.AwayFromZero);
}

public class MemberDiscountRule : DiscountRuleBase
{
    public override decimal Apply(OrderResult order) { ... }
}

public class StockistDiscountRule : DiscountRuleBase
{
    public override decimal Apply(OrderResult order) { ... }
}

// The only place that news up the family. Not a static class: a static class cannot
// inherit BaseService.
public class DiscountRuleFactory : BaseService
{
    public DiscountRuleBase Create(string customerType)
    {
        switch (customerType)
        {
            case CustomerTypes.MEMBER:   return new MemberDiscountRule();
            case CustomerTypes.STOCKIST: return new StockistDiscountRule();
            default:
                throw new ArgumentOutOfRangeException(nameof(customerType), customerType,
                    "No discount rule for this customer type");
        }
    }
}

// In the owning Service
var rule = new DiscountRuleFactory().Create(order.CustomerType);
order.Discount = rule.Apply(order);
```

- Factory and strategies are *stateless*, so a new instance per call is safe and costs nothing.
- `default` throws. A factory that silently returns a do-nothing rule hides a missing type until
  the numbers are wrong.
- The type codes live in `ConstValues/` (`project-memory/stack-architecture.md` §2.4).

**Stop sign:** a Strategy family with one implementation. Delete the base class and inline it.

### 4. Adapter — keep a third-party library behind one class

**Trigger:** a third-party library (RestSharp, NPOI, NDbfReader) is called directly from a second
Service, or every call site repeats the same setup — base URL, headers, timeout, error mapping.

Shape: one concrete class per external system or library use, in the Services project, exposing
business-shaped methods that take and return Result classes. Library types never leak out of it.
The pinned version's API then lives in one file, so an upgrade touches one file.

```csharp
public class PaymentGatewayClient : BaseService
{
    private readonly RestClient _client;

    public PaymentGatewayClient(string baseUrl)
    {
        _client = new RestClient(baseUrl);
    }

    public PaymentStatusResult GetPaymentStatus(string paymentReference)
    {
        var request = new RestRequest("payments/{reference}", Method.GET);
        request.AddUrlSegment("reference", paymentReference);

        var response = _client.Execute<PaymentStatusResult>(request);
        if (!response.IsSuccessful)
            throw new InvalidOperationException("Payment gateway returned " + response.StatusCode);

        return response.Data;
    }
}
```

The base URL and any credential come from `Web.config`, read by the Service that creates the
client — never written into code or docs (`.claude/rules/workspace-no-secrets.md`).

**Stop sign:** wrapping a .NET Framework type (`File`, `DateTime`, `SqlConnection`). Only third-party
libraries get an Adapter; the data layer belongs to `wp-repository-unitofwork-pattern`.

### 5. Command — one class per ServBackend job

**Trigger:** `Worker.cs` holds a second scheduled job, or one job's body grows past about 30 lines.

```csharp
public abstract class BackendJobBase
{
    public abstract string JobName { get; }
    public abstract bool IsDue(DateTime now);
    public abstract void Run();
}

// In Worker.cs: it dispatches and knows nothing about what a job does
private readonly List<BackendJobBase> _jobs = new List<BackendJobBase>
{
    new StockSyncJob(),
    new DailyReportJob()
};

private void RunDueJobs(DateTime now)
{
    foreach (var job in _jobs.Where(j => j.IsDue(now)))
    {
        try
        {
            job.Run();
        }
        catch (Exception ex)
        {
            _logger.Error(ex, "Backend job failed: " + job.JobName);
        }
    }
}
```

- One failing job is logged and does not stop the others.
- A job calls Services — shared, or `Services.Backend` for backend-only logic (`project-memory/stack-architecture.md` §2.2, §3.1).

---

## Conditional — only when the named condition holds

| Pattern | Only when | Otherwise |
|---|---|---|
| State | An entity has five or more states, the allowed transitions differ per state, and the transition checks are scattered across two or more Services | An enum plus one `CanMoveTo(...)` method in the owning Service |
| Chain of Responsibility | Five or more validation rules that callers reorder or switch on and off | A plain sequence of `Validate...` calls collecting errors into one list |
| Builder | A complex NPOI sheet (merged headers, row groups, styles) shared by two or more exports | Direct NPOI calls. Never for SQL — dynamic queries follow `wp-repository-unitofwork-pattern` |

## Not in this stack

| Pattern | Why not |
|---|---|
| Singleton holding a connection, a UnitOfWork, or any mutable state | Breaks *stateless*, and IIS recycles the app pool; a shared connection also breaks UnitOfWork's lifetime. Allowed: a `static readonly` immutable lookup, or `Lazy<T>` over read-only config |
| Generic Repository, Specification | Forbidden by `project-memory/stack-architecture.md` §4.1 |
| Mediator (MediatR style) | A request/handler layer between Controller and Service — the Service already is the one place each request lands |
| Decorator / Proxy around a Repository | Timing belongs in `BaseRepository`, error logging in the outermost layer (`project-memory/stack-architecture.md` §4.1) — one place, not a wrapper per Repository |
| Abstract Factory, Visitor, Prototype, Flyweight, Memento, Interpreter | No problem in a synchronous CRUD MVC system that these solve |
| Observer between entry points (Web, Api, ServBackend) | Each runs in its own process and shares no memory; in-process events cannot connect them |

---

## Refactoring existing code into a pattern

- **Only code the current task touches.** A trigger in untouched code is one report line; the code
  stays.
- **Shared symbol → list its callers first**, from the fan-in table in `<name>-flow.md`, or by
  running `/wp-module-code-trace-flow`. Every caller compiles and behaves the same afterwards.
- **A refactor is its own Tasks row**, never mixed with a behavior change. Its done-criterion is
  "same observable behavior before and after".

## Review checklist

- [ ] Every pattern has its one-sentence pain in the plan or impl record, and the user's go
- [ ] No pattern family with a single implementation
- [ ] Objects are created in the Factory or the owning Service, not scattered `new`s
- [ ] The family abstraction is an abstract base class
- [ ] Every Service class and pattern family class in the Services project inherits `BaseService`,
      directly or through its family base
- [ ] Pattern classes that are not Services hold no UnitOfWork and run no SQL
- [ ] No new folder — pattern classes sit beside the Service that owns them
- [ ] Pattern classes are *stateless*
- [ ] No third-party type leaks past its Adapter
