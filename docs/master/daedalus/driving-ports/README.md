# Daedalus's driving ports: the command line, the Model Context Protocol server and the HTTP interface

Up: [Daedalus's part of the master design](../README.md)

Daedalus is reached today only by naming a file: one entry point per check. This view designs three driving ports onto the same kit, so a person at a terminal, a building agent and another program reach the same capabilities. Nothing here is built. Torian verified the design on 2026-12-17 at 22:05Z with one change: inward ports are **driving ports**, outward ones **driven ports**, the hexagonal terms, never "doors" ([EE-423](../../../decisions/EE-423.json)). The outward half is [physical realization ports](../physical-realization-ports/README.md).
| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Interface, an instance of [the Interfaces standard](../interfaces/README.md) |
| Layer (MOF) | M2 for the capability table, M1 for the three bindings |
| Platform (MDA, relative) | The capability table and resource model are independent of the Effect platform and Node; the three bindings are the Effect and Node binding |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition |
| Verification method | analysis: [check-run](../models/check-run/README.md) and [port-contract](../models/port-contract/README.md), TLC 1.7.4, ten configs; inspected by Torian 2026-12-17 22:05Z |
| Evidence | [CheckRun.tla](../models/check-run/CheckRun.tla), [PortContract.tla](../models/port-contract/PortContract.tla), and the state counts in the Models section |
| Encoded as schema | no |
| Implemented | no. Nothing in this view exists in `packages/daedalus/src/`: the ports, the capability table, the contract document and the run are not built |
| Sources | The ports design spec and architect pass, 2026-12-17, read against [the Interfaces standard](../interfaces/README.md), [the architecture standard](../architecture-standard/README.md), [physical realization ports](../physical-realization-ports/README.md), [the build method in Effect](../../D14-the-build-method-in-effect/README.md) and the two package READMEs it names |
| Fold pass | new 2026-12-17, verified by Torian 2026-12-17 22:05Z (message cmsg_01TRojivaFzywKqAKrsycdv8HasLq2MSxafXqoy2TE5MuJ) |
| Serves | FD2 (every read and run is an Effect program), FD3 (only a person decides; a write is a person's act), FD7 (outside parties reach the box through a named surface) |

## Stakeholders and concerns

| Stakeholder | Concern | Where it is answered |
|---|---|---|
| Torian, at a terminal | One command for every check, and the `person` writes stay his | the second runtime view |
| A building agent | Discovering what the kit can do without a file path, and running a check that takes minutes | [EE-425](../../../decisions/EE-425.json) |
| The verifier agent | The same checks on a head it did not write, with a verdict naming the commit it read | `VerdictPinned` |
| A repository that pins the kit | Asking the kit about itself at the release it pinned, not the branch under test | `PinnedStillAnswered` |
| Whoever builds this | A surface that adds no capability to the kit | the rule below |

One rule stands above them: **no port adds a capability the kit does not already have.** A port needing new logic inside a check changes that check, in its own pull request.

## Context

```mermaid
flowchart TB
  subgraph people["People and agents"]
    T["Torian, at a terminal"]
    A["a building agent"]
    V["the verifier agent"]
  end
  subgraph ports["Daedalus's driving ports (this view, not built)"]
    CLI["the daedalus command line"]
    MCP["the Model Context Protocol server"]
    API["the HTTP interface and its contract"]
  end
  subgraph kit["Daedalus, the build kit (built)"]
    CAT["the capability table"]
    GR["the architecture graph"]
    CH["the checks"]
    TS["the testing phase"]
  end
  subgraph outside["Driven ports and the outside"]
    GIT["git, through Process"]
    GH["GitHub and TLC, through gh and the pinned jar"]
    REL["the pinned release"]
  end
  T --> CLI
  V --> CLI
  A --> MCP
  CONS["a consumer repository"] --> API
  CLI --> CAT
  MCP --> CAT
  API --> CAT
  CAT --> GR
  CAT --> CH
  CAT --> TS
  GR --> GIT
  CH --> GIT
  TS --> GH
  REL -. "which version the ports serve" .-> CAT
```

Git is an outside system, observed; no port treats it as the timeline. Only the health run reaches GitHub, and only the canary runs TLC.
**Not a dependency.** Naive's own command line, server and HTTP interface are siblings, conventions to follow and never to import: Naive's three surfaces pass through one router enforcing schema, gate, reach and provenance over a record store; Daedalus has none. Confusing the two is the largest risk here, so the authority face says what stands in place of the gate.

**The shared Effect primitives ([EE-539](../../../decisions/EE-539.json)).** The low-level Effect primitives (`Errors`, `Fs`, `Process`, `Tracer`) are in `packages/effect-base/src`, which both `packages/daedalus` and `packages/naive` depend on. That package and the state rules in `packages/statechart` are the only shared core `packages/daedalus` may import; every other `packages/naive` surface, Naive's domain and app surfaces included, stays forbidden. Existing `packages/naive/src/core/effect/*` imports are the tracked migration target, and builders add no new import into `packages/naive`.

## Black box

One provided and one required face per aspect, purpose first. The last column names the white-box entry realizing each provided face.

| Aspect | Provided | Required | Realized by |
|---|---|---|---|
| Purpose | **None.** A goal belongs to the consumer; [purpose and context](../purpose-and-context/README.md) holds the kit's purpose. A port with an opinion about the work it checks would break the rule that only a person decides | **None**, for the same reason: no port reads a goal to decide, and every verdict is arithmetic over the repository | nothing: the empty face is the claim |
| Function | A **verdict** per check (`pass`, `fail` with each finding, or `cannot-run`), a **plan** of every module short of built, a **graph answer** for the nodes a query names, a **contract** as an OpenAPI document and as a tool list, and a **coverage report** of the corpus gaps | A checkout and a commit id; the module manifests and the three check lists; the corpus and its baseline; the build records a deletions check reads | the capability table and the kit service, both not built |
| Authority | Every capability carries an actor, `anyone` or `person`. Exactly one is `person`: lowering a shrink-only list. The server and the HTTP bindings do not render a `person` capability at all, so an agent cannot reach it, be refused it, or argue about it | **None from Naive.** With no record store there is no gate, no reach rule and no provenance line. The authority is the file system's and git's: a write needs a writable checkout and a merge needs a person | the table's actor column, not built; the rule is `OnlyPersonWrites` |
| Behavior | The **run** states `queued`, `running`, `passed`, `failed`, `cannot-run` and `cancelled`, the last four terminal, with the events ask, start, finish, cancel and, for the command line alone, fix. A run is the ports' only stateful thing | The four derived kinds' states, which a port renders and never invents: module, view, check and standard | the run kind, not built ([EE-426](../../../decisions/EE-426.json)) |
| Structure | Seven resources, cursor paging on every collection, one path shape, six tool names and the committed contract document | The schemas of the manifests and the check lists, each already encoded in the kit, and git's commit ids | the renderers, not built |
| Derivation | Every element's state is computed at read time from the commit the path names, and nothing about an element is stored. A **run key** is the hash of the repository, the commit, the check and the inputs, and two asks with one key are one run | The derive rules of the four kinds, which a port calls and never reimplements | [`packages/daedalus/src/kinds.ts`](../../../../packages/daedalus/src/kinds.ts) for the kinds; the run key is not built |
| Effects | Eleven operations, with `NotFound`, `ParseError`, `SchemaInvalid`, `Refused` and `CannotRun` as the failures, where a run that cannot run is never a verdict. Exactly two things leave the box: lowering a list writes files, and the health run writes GitHub issues, both the command line's alone | `VentureFs`, `NaiveProcess`, the clock, and one new service for the run handles | the run service, not built |
| Observation | One span per capability call, named for the capability, carrying the repository, the commit, the capability and, for a run, the check, the verdict and the run key | The tracer, and the clock for a run's times so a test can fix them | not built |

### The resource model

From the [SysML v2](ref:sysml-v2) API and Services, whose REST binding names Project, Branch, Tag, Commit, Element, Relationship and Query.

| That precedent | Daedalus | Read or write |
|---|---|---|
| Project | A repository: a checkout that pins a Daedalus release | read |
| Commit, Branch, Tag | Git's commit, branch and tag | read |
| Element, Relationship | A node of the architecture graph (a view, a module, and a check or standard once their readers exist), and the `contains`, `realizes`, `cites` and `uses` edges | read |
| Roots, Query | The root's top-level modules and the view index; which modules realize a view, which checks a decision requires | read |
| **No counterpart** | **A run**: one execution of one check against one commit | write, as a job |

That last row is the one departure. The precedent's writes create model data; Daedalus has none, since git derives every element on each read. A caller only asks the kit to run a check, and a check run is a job: answered with an acceptance and a location, and as a task over the Model Context Protocol.

### Rules

Not a ninth aspect. Each constrains faces above, listed once for a consumer to pin.

| Rule | Constrains | Checked by |
|---|---|---|
| `VerdictPinned`: a verdict belongs to the commit the run read, never a head that moved under it | derivation, behavior | check-run |
| `HandleDurable`: a handle a caller was given still reaches its run after a restart | behavior, effects | check-run |
| `OneRunPerKey`: one run key makes one run | derivation, effects | check-run |
| `OnlyPersonWrites`: no agent's act lowers a shrink-only list, and `CancelKeepsNoVerdict`: a cancelled run reports no verdict | authority, effects, behavior | check-run |
| `NoDriftedBinding`: no binding offers less, or more, than the table holds | structure, function | port-contract |
| `ContractMatches`: the committed contract document is the table as it stands on main | structure | port-contract |
| `WriteNeverOverTheWire`: the writing capability is reachable from the command line alone | authority | port-contract |
| `PinnedStillAnswered`: a capability a consumer's pin still names is still answered | structure | port-contract |

## White box

Eight modules, none built, in a new layer C folder ([EE-422](../../../decisions/EE-422.json)):

```
packages/daedalus/src/ports/
  catalog.ts     the capability table: pure data, one entry per capability
  contract.ts    pure renderers: the table to an OpenAPI document, and to the tool list
  kit.ts         Kit, one service, one reusable effect per capability
  runs.ts        Runs, the durable run handles
  cli.ts         the daedalus entry point: argv to a capability
  mcp.ts         the Model Context Protocol server: tools from the table, runs as tasks
  http.ts        the HTTP binding: routes from the table
  openapi.json   the committed contract, regenerated and compared by a check
```

```mermaid
flowchart TB
  subgraph entry["Entry points, the only place effects run"]
    cli["cli.ts"]
    mcp["mcp.ts"]
    http["http.ts"]
  end
  cat["catalog.ts: the capability table, pure data"]
  con["contract.ts: pure renderers"]
  kit["kit.ts: Kit"]
  runs["runs.ts: Runs"]
  subgraph existing["Built already, layer B"]
    graph["graph.ts"]
    kinds["kinds.ts"]
    checks["placement.ts, deletions.ts, root.ts"]
    testing["testing/"]
  end
  services["Effect services: Files, Process, the clock, the tracer"]
  cli --> cat
  mcp --> cat
  http --> cat
  cli --> kit
  mcp --> kit
  http --> kit
  cat --> con
  con --> mcp
  con --> http
  kit --> runs
  kit --> graph
  kit --> kinds
  kit --> checks
  kit --> testing
  kit --> services
  runs --> services
```

| Aspect | How the face is met | Binding |
|---|---|---|
| Purpose | Nothing realizes it: the table has no goal field, so a port cannot publish one even by accident | none: the face is empty by design and needs no code |
| Function | One table entry per capability (id, resource, summary, input and output schema, three flags), and one service with one reusable effect per entry. A capability is added once and all three bindings gain it | inputs and outputs are Effect schemas, `repos/effect/packages/effect/src/schema/Schema.ts`; verdicts come from the checks in [`placement.ts`](../../../../packages/daedalus/src/placement.ts) |
| Authority | Two flags, not one. `writes` says the capability changes files, so HTTP would need a non-read verb; `actor` says who may ask, so the two wire bindings drop the entry. The tool renderer drops every `person` capability, so `WriteNeverOverTheWire` holds by absence, not by a guard | the write it guards is [the `--fix` write in placement.ts](../../../../packages/daedalus/src/placement.ts#L195-L198), which lowers a shrink-only list and never adds a line |
| Behavior | A run's handle is written through the file service before the answer that carries it is sent, which makes `HandleDurable` true, and `byKey` returns the run a key already made, which makes `OneRunPerKey` true | the states a port renders are the derived kinds in [`kinds.ts`](../../../../packages/daedalus/src/kinds.ts); the run's own six states are not built |
| Structure | Two pure functions render routes and tools from the table, so a test breaks each rule on a copy with no file system. A check regenerates and compares the contract, as the authority map does | the renderers would be written on `repos/effect/packages/effect/src/http-api/HttpApi.ts` and `repos/effect/packages/effect/src/cli/Command.ts` ([EE-424](../../../decisions/EE-424.json)) |
| Derivation | Nothing is stored about an element: the kit walks git's file list at the commit the run pinned and calls the kinds' derive rules | [`architectureGraph` in graph.ts](../../../../packages/daedalus/src/graph.ts#L25-L29) builds the graph from the views and placed modules, pure and deterministic |
| Effects | Effects run at the three entry points and nowhere below. Errors are tagged, from the shared set, never thrown; processes start through the process service so a test runs on a fake | [`errors.ts`](../../../../packages/naive/src/core/effect/errors.ts) for the five failures, [`fs.ts`](../../../../packages/naive/src/core/effect/fs.ts) for every file and [`process.ts`](../../../../packages/naive/src/core/effect/process.ts) for git, java and gh |
| Observation | One span per capability call, opened by the kit service, not the bindings, so all three ports are observed alike | [`tracer.ts`](../../../../packages/naive/src/core/effect/tracer.ts), with a run's times read through [`clock.ts`](../../../../packages/naive/src/platform/clock.ts) |

### The command line

```sh
daedalus check <id> [--root <dir>] [--at <commit>] [--json] [--fix]
daedalus plan | contract [--check] | runs <list|show|cancel> [<run id>]
daedalus inherits <id> | elements | element <id> | relationships <id> | query <kind> <argument>
daedalus serve [--port 4340] [--mcp] | mcp | health [--repo <owner/name>] | due --event <event>
```

None is built. `<id>` is any check the pinned release declares, dispatched from `src/standard/rules.json` (EE-436) and `corpus/checks.json`: `config-manifest`, `generated-blocks`, `docs-claims`, `context-budgets`, `view-interfaces`, `placement`, `deletions`, `root`, `canary`, `preflight`. `daedalus inherits` is reserved (EE-375). The `person` writes, command line only: lowering a shrink-only list, regenerating marker-bounded blocks (`generate-blocks`), promoting a rule ([rule registry](../rule-registry/README.md)), signing off a standard ([standards coverage](../standards-coverage/README.md)). The optional name flag on a fix names a person for the terminal message; the git author of the commit carrying the line records who lowered it, which a verifier reads ([EE-427](../../../decisions/EE-427.json)).

### Variability, and the gray box value per face

Three variability points only: the checkout a process serves, the commit each read is as of, and whether the health run writes GitHub issues. The pinned release fixes everything else, so the rule set, shrink-only lists and table move only with the pin.

The gray box value is a property of the verify edge, not a view of its own, so each provided face carries one. Function, authority, behavior and structure are black box: a verdict, a plan, a contract and every run state show at the port, as does a `person` capability's absence in the tool list. The run key and idempotency are gray box: two asks returning one run is observable, the key's hash inputs are not; a consumer needing to compute the key would show that face incomplete and promote the recipe into the contract. Spans are white box, proven by a tracer test.

## Relationships

| Kind | From | To |
|---|---|---|
| part of, realizes | this view; the eight modules above, once built | [Daedalus](../README.md); the black box's provided faces, row by row in the white box table |
| uses | this view | [the Interfaces standard](../interfaces/README.md) for the contract shape, [the architecture standard](../architecture-standard/README.md) for the eight aspects and section list, [testing and releases](../testing-and-releases/README.md) for the pin and corpus |
| uses | this view | [the build method in Effect](../../D14-the-build-method-in-effect/README.md) for the kit's Effect binding, with these models' runtime views |
| allocation, satisfy, verify | the function aspect's outputs, the two authority rules, the nine rules | the white box's modules; FD3, that only a person decides; the two models |
| derive | the nine rules | the inherited requirements of the views above, read by hand because the inherits command is not built |
| verify | [whole-system verification](../whole-system-verification/record.md) | checked by WSV-1, WSV-2, WSV-3 and WSV-5 |

No `uses` edge is declared in an `interface.json`: the view interface check reads only id-named view folders, and this view is in the Daedalus partition.

## Runtime view

Three flows. Each step names the graph node it touches and its state. The run node kind this view proposes is not built.

### An agent runs the placement check over the Model Context Protocol

Trigger: a building agent has moved a module and wants to know if the placement check still passes. People: none until a finding needs one.

```mermaid
sequenceDiagram
  participant A as building agent
  participant M as mcp.ts
  participant K as Kit
  participant R as Runs
  participant G as the architecture graph
  A->>M: discover, with the tasks extension in its capabilities
  M-->>A: the tools the table renders; the writing capability is absent
  A->>M: run the placement check at commit c0
  M->>K: create a run at c0
  K->>R: no run for this key, so write the handle file, then answer
  M-->>A: a task id, working, with a time to live and a poll interval
  K->>G: walk git's file list at c0 and derive each module's state
  G-->>K: one module is an orphan
  K->>R: move the run to failed, verdict at c0
  A->>M: poll the task
  M-->>A: completed, fail, one finding, at commit c0
```

**Failure path, from `check-run/nopin.cfg`.** Between start and walk a pull request merges and the head moves from c0 to c1. Without the pin the binding writes the verdict against c1, and the agent is told c1 passes placement though nothing read c1. The design refuses it: `at` is fixed at run creation and the walk reads `at`, so a caller wanting c1 asks for a second run with its own key.

**End state:** the run is failed with its verdict at c0, the check reads failing, the module reads orphan, and no repository file changed.

### A person lowers a shrink-only list

Trigger: the placement check fails because a listed module no longer fails, so its line must go. People: Torian, at a terminal.

1. `daedalus check placement --at c0`. The run goes from queued to running with `at` fixed at c0, the listed module no longer fails, and finishes failed with its verdict at c0. The terminal prints the finding and the line to drop.
2. `daedalus check placement --fix`. The one write drops that resolved line from the check's shrink-only list and never adds a misplaced module.
3. `daedalus check placement --at c0` again. A second run, a second key, and it passes. The check reads required.

**Failure path, from `check-run/agentfix.cfg` and `port-contract/writeoverwire.cfg`.** Had the write been a tool, the first flow's agent would reach it and silently drop lines from the list, a person's act alone. The design refuses it by absence, not by a guard: no tool to call, no refusal to argue with. The commit carrying the lowered line names its author, which is the record.

**End state:** the list has one line fewer, lowered by a person, and the check is required again.

### A consumer repository reads the graph at its pinned release

Trigger: a repository that pins Daedalus asks which modules realize one of its views, to place a new folder. People: none.

1. It reads the contract document at the version its pin names.
2. It asks the query resource which modules realize that view, as of the commit it names. The view reads verified, each module it finds reads built.
3. It places its new folder under the module the answer names. Nothing was written, and the kit served the pinned release, not the branch under test.

**Failure path, from `port-contract/removepinned.cfg`.** A capability is added and published, the consumer pins that version, and the capability is then retired under it, so the consumer's next call is refused for something its own pinned contract promises. The rule that a capability goes only once no live pin names it refuses that, and it is the deprecate-before-remove shape [the Interfaces standard](../interfaces/README.md) already models. Its enforcer is not built: no check reads which versions other repositories pin.

**Failure paths, from `port-contract/handwritten.cfg` and `nogate.cfg`.** A hand-written binding or stale document breaks a promise of the pinned contract; rendering both from the table refuses it.

## Models

Two models, ten configs, all run in TLC.

[check-run](../models/check-run/README.md) models one long-running check run through any binding, holding in 147 distinct states at depth 9; `nopin.cfg`, `nodurable.cfg`, `nodedup.cfg` and `agentfix.cfg` each break one rule. [port-contract](../models/port-contract/README.md) models the table, its three bindings, the document and a consumer's pin, holding in 20 distinct states at depth 6; `handwritten.cfg`, `nogate.cfg`, `writeoverwire.cfg` and `removepinned.cfg` each break one rule.

Each config drops one guard and breaks one rule. The hand-written shape, the architect pass's alternative, breaks in two steps, so the table won over three hand-written adapters.

**Replay against the real code.** No bug path can be replayed yet: no run exists in the kit. Once the ports are built, each of the eight bug paths becomes a known-bad corpus case, and the pin path a test moving the head between start and finish that asserts the verdict names the pinned commit. The cases running these ten configs on every pull request are in [`packages/daedalus/corpus/cases`](../../../../packages/daedalus/corpus/cases).

## Quality

The general quality slot of [the architecture standard](../architecture-standard/README.md), filled for software by [ISO/IEC 25010](ref:iso-iec-25010).

| Characteristic | Target | How it would be read |
|---|---|---|
| Functional correctness | A verdict names the commit it read, always | `VerdictPinned`, and the replay test above once the run is built |
| Compatibility | Three bindings never drift from one table | `NoDriftedBinding` and `ContractMatches`, with the contract comparison in the suite |
| Reliability | A handle survives a restart of the process that issued it | `HandleDurable` |
| Security | No capability reaches a writable action over the wire, and HTTP is not a network service | `WriteNeverOverTheWire` and [EE-428](../../../decisions/EE-428.json) |
| Maintainability | A capability is added in one edit and all three ports gain it | the table owns what the kit can do |
| Performance efficiency | Not answered: no budget bounds a run's time, the number of live runs or how much of a checkout a walk reads. It is not built | gap row 8 |

## Standards

- [SysML v2](ref:sysml-v2), the API and Services part, for the resource model, path shape and cursor paging. Read from the pilot implementation's published interface document, not the issuer's text, so the catalog record's `checked` field stays until someone reads it.
- The two in the header, for what a view is and its stage; [arc42](ref:arc42) for the runtime views, [ISO/IEC 25010](ref:iso-iec-25010) for the quality slot and [TLA+](ref:tla-plus) for the models.
- The Model Context Protocol, revision 2026-07-28, with its tasks extension, for the server and for a run's handle ([EE-425](../../../decisions/EE-425.json)). Its catalog record is not built.
- Ports and adapters, the hexagonal pattern, for the words driving and driven ([EE-423](../../../decisions/EE-423.json)). Its reference record and the two nouns in the ontology are not built.

## Decisions

Each names what fails when the repository disagrees.

| Decision | What it settles | Enforcer |
|---|---|---|
| [EE-421](../../../decisions/EE-421.json) | Its own view here, not a section of the Interfaces standard; the per-file entry points stay one release | needs judgment, F-master |
| [EE-422](../../../decisions/EE-422.json) | One home per package for the stack rule, and the ports folder is layer C | the stack rules check |
| [EE-423](../../../decisions/EE-423.json) | Driving inward, driven outward, never doors | needs judgment until the nouns land |
| [EE-424](../../../decisions/EE-424.json) | One capability table, three rendered bindings, on Effect's own modules | port-contract `handwritten.cfg` |
| [EE-425](../../../decisions/EE-425.json) | The Model Context Protocol revision 2026-07-28 with the tasks extension | needs judgment, F-master |
| [EE-426](../../../decisions/EE-426.json) | A run is a stateful node kind, not a handle beside the graph | needs judgment, F-master |
| [EE-427](../../../decisions/EE-427.json) | The name flag is optional; the git author is the record | check-run `agentfix.cfg` |
| [EE-428](../../../decisions/EE-428.json) | One checkout named `self`, and the loopback address with no widening flag | needs judgment, F-master |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | **The definition changes while an instance is live.** The table moves only when the pinned release moves, and a run is read against the table of the release that created it, because its handle names it. A consumer's pin is covered by [`PinnedStillAnswered`](#rules), whose enforcer is **not built**: no check reads which versions other repositories pin, because none can pin Daedalus yet |
| 2 | answered | **Something it read changes.** Every read is as of a commit, and a run pins its commit at creation. The head moving under a run is [the pin bug path](../models/check-run/README.md), walked in the first runtime view |
| 3 | answered | **What starts it, and can it start itself.** A run starts from one of the three bindings and nothing else. The kit itself starts nothing except the health run, fired from a workflow. A run cannot start a run: no capability's output is another run's input ([effects](#black-box)) |
| 4 | answered | **An input is missing.** A missing repository, commit, element or run is `NotFound`; a manifest that will not parse is `ParseError`, one that does not fit its schema `SchemaInvalid`; a missing git, java or gh, or a jar with a wrong checksum, is `CannotRun`, never a verdict ([effects](#black-box)) |
| 5 | answered | **A person answers late or never.** A capability that needs a person does not wait: refused unless a person asks for it, so nothing waits in flight for an answer. The server never uses the tasks extension's input-required status, and saying so is part of the contract ([EE-425](../../../decisions/EE-425.json)) |
| 6 | answered | **The same event arrives twice.** The run service returns the run a key already made. Every read is idempotent because nothing is stored, and lowering a list twice changes nothing ([derivation](#black-box)) |
| 7 | answered | **An answer is wrong, and how that is caught.** Not by the ports: a port never judges a verdict. The canary corpus runs known-good and known-bad cases on every pull request, and the health run seeds each check with a bad input and opens an issue when the check does not fire. Behind both is the bootstrapping rule: the previous release checks this one, so a port change never approves itself ([models](#models)) |
| 8 | open | **What bounds its cost and time.** A run has a time to live on its handle and a poll interval, both carried in the task result, and the model bounds polls. A budget is **not built**: nothing caps how long a check may run, how many runs may exist at once, or how much of a checkout a walk may read |
| 9 | answered | **What leaves the box and cannot be undone.** Exactly two things, both the command line's alone: lowering a list writes files in the repository, idempotently, and the health run writes GitHub issues, only when given a repository. No port sends mail, posts a comment, merges, pushes or tags ([effects](#black-box)) |
| 10 | answered | **Two of it run at once on the same thing.** Two runs of one check at one commit are one run, by the key. Runs of different checks do not interact: each derives its answer from the same immutable commit and writes only its own handle file, and a case editing files runs in its own git worktree, as the canary does ([derivation](#black-box)) |
| 11 | answered | **It is ended, cancelled or retired part way.** A run is cancelled through the capability each binding renders for it. Cancellation is cooperative, and `CancelKeepsNoVerdict` makes it safe: a cancelled run reports no verdict, ever. A capability is retired under [`PinnedStillAnswered`](#rules), whose enforcer is **not built**, as row 1 says |
| 12 | answered | **Who may act on it, and who decides.** Every capability carries an actor, the `person` writes are listed under [the command line](#the-command-line), and the two wire bindings do not render them. [`OnlyPersonWrites` and `WriteNeverOverTheWire`](#rules) are the rules. Nothing a port serves is a decision: a verdict is arithmetic, and only a person lowers a list or merges a pull request ([rules](#rules)) |

## Open work

Five builds this view implies, each decidable by a check. None is built.

| Build | What a check decides | Owner |
|---|---|---|
| `daedalus-ports-home` | The stack rule takes a list of homes and the ports folder has its layer C line, so a harness file there passes the stack and layer rules with nothing added to either exception list. **Not built**, and it blocks the three below | F-master |
| `daedalus-port-terms` | The nouns driving port and driven port are in the ontology with their standard and usage, both views use them, and the ontology tests pass. **Not built** | F-master |
| `daedalus-capability-table` | The table and the two pure renderers exist, and a frozen test breaks each port-contract rule on a copy of the table with no file system. **Not built** | F-master |
| `daedalus-run-kind` | The run kind has its contract and statechart, the contract machine check reads it, and a frozen test replays each check-run bug path against the real service. **Not built** | F-master |
| `daedalus-contract-check` | The contract comparison regenerates the committed document from the table and fails when they differ, and a canary case proves it fires. **Not built** | F-master |

Two further gaps are owed to this view: the run budget of gap row 8, and the missing enforcer of rows 1 and 11, which no check can decide until a second repository pins Daedalus.
