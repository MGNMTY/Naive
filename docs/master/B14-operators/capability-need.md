# B14 Operators: what an element's role needs from outside, and the lock when it is unmet

Up: [B14 Operators](README.md)

State: decided by [EE-487](../../decisions/EE-487.json), which carries the answers to the nine questions this page asked ([the answers](#11-the-nine-questions-answered)). The three states and the lock are built in [`tool-lock.ts`](../../../packages/naive/src/engine/tool-lock.ts); what is left is in [open builds](#10-open-builds-in-order). It answers the roadmap item "An element's need for an outside capability is computed, and unmet shows as locked" (`element-capability-need`).

This page stores no fact. It computes one answer: whether an element's mechanism role reaches a usable connection for every tool it requires, and if not, which tool and why.

## 1. The defect it closes

A role says which tools it cannot work without. A business says which of its connections the role may use. A connection says whether it is connected. All three are built. Before this lock nothing joined them to an element, so a program whose role had no usable tool was started, and it failed at the step that calls out. [`check-connections.ts`](../../../packages/naive/src/checks/check-connections.ts) reports the gap, and EE-311 says it does so "as a report and never a failure".

Measured on this base on 2026-12-21:

| Fact | Count |
|---|---|
| Role modules (`role.json` under [the role library](../../../packages/naive/src/roles/README.md)) | 103 |
| Roles that declare `tools` | 1, `purchasing-agent`, and it declares only a preferred entry. The 13 function agents derive theirs from their function module's `clusters`, and the 4 leads (finance, strategy, product, growth) from their portfolio, all preferred |
| Capability clusters ([capability-clusters.json](../../../packages/naive/src/functions/it/capability-clusters.json)) | 6 |
| Mechanism slots in element modules | 2,017: 1,963 holes, 53 proposals whose role is owed as "a phrase of APQC's definition, not a role", and 1 owed role (`strategy-lead`, in [the Strategy level 1 contract](../../../packages/naive/src/functions/strategy/level-1-contract.ts), line 128) |
| Mechanism slots at place `outside` | 0 |

No element names a real role by handle. The Strategy contract says why: "the role library sits above the functions, so no role module can be imported here yet". So the one required entry any element could reach today comes through a function agent's derived clusters, and no element reaches even that, because none names a role.

## 2. What is designed, built and missing

Designed:

- [Three layers](README.md#three-layers), row 2: "each role's configuration (ceiling of limits, decision rights, tooling)" is in the box, and a worker holding's "instructions, tools, budget, schedule and model adapter" sit on the holding.
- [Rule 2](README.md#rules): "A mechanism names a role, never a person." EE-411 says the same.
- [B2, The explicit element](../B2-the-element-contract-icom/README.md#the-explicit-element): an input, output or mechanism at place outside "is a connection requirement", and "Its state is derived from the `connection` kind: unmet when no connected connection covers it, bound when one does, degraded when that connection is failing." Agreed 2026-12-21 05:31Z ([B2 section 11](../B2-the-element-contract-icom/README.md#11-decisions)); not built ([B2 section 13](../B2-the-element-contract-icom/README.md#13-open-work)).
- [B15, Connections](../B15-programs/grammar-and-packs.md#7-connections-where-they-are-defined-and-where-they-run): the requirement is held at level 3, the level 4 "entry guard checks that a matching connection is connected", and with none it "fails as \"connection missing\", which raises a request to connect".
- [A3, capability manifests](../A3-the-outside-boundary-roles-system-of-record-capabi/capability-manifests.md): a business sees the manifests "narrowed by its connections and permission records".

Built (each checked against this base; file and line):

| What | Where |
|---|---|
| The need, per role: `tools.required` and `tools.preferred`, each a cluster or a tool kind (EE-311) | [role.schema.json](../../../packages/naive/src/records/role.schema.json); `toolsOf` (line 181) and `clusterTools` (line 139) in [role-tools.ts](../../../packages/naive/src/engine/role-tools.ts) |
| The configuration: `tooling.connections` on the permission record (line 61 of [permission.schema.json](../../../packages/naive/src/records/permission.schema.json)), in the active status's `never_widens` | [kinds/permission.ts](../../../packages/naive/src/engine/kinds/permission.ts): `never_widens` line 99, `toolingAdded` line 264, `holdsTooling` line 325, `ReachCheck.tooling` line 339; `toolingOf` in [permissions.ts](../../../packages/naive/src/engine/permissions.ts) line 274 |
| The cap: a configured connection outside the role's tools is refused | `capErrors` in [role-tools.ts](../../../packages/naive/src/engine/role-tools.ts) line 319, imported into permissions.ts (line 62) and used there (line 359) |
| The connection's state: declared, connected, failing, revoked (EE-310) | `connection` (line 90) and `isConnected` (line 51) in [kinds/connection.ts](../../../packages/naive/src/engine/kinds/connection.ts) |
| The join per role, with the reason | `toolFills` (line 247), `unfilled` (line 260), `toolReach` (line 286), `toolGaps` (line 304) in [role-tools.ts](../../../packages/naive/src/engine/role-tools.ts) |
| Its readers | the agent brief ([brief.ts](../../../packages/naive/src/engine/agents/brief.ts), lines 151 to 156); `toolGapsIn` in check-connections.ts (line 209), a report; `policyFor` in [runtime-policy.ts](../../../packages/naive/src/engine/runtime-policy.ts), which names only connected, configured connections |
| A lock every caller already reads | `prerequisitesOf` in [prerequisites.ts](../../../packages/naive/src/engine/prerequisites.ts) (EE-217), read by `due.ts`, the loop (line 162 of [loop.ts](../../../packages/naive/src/engine/loop.ts)), `naive agent run` and the router ([gate-hooks.ts](../../../packages/naive/src/router/gate-hooks.ts), line 51) |

The head comment of kinds/connection.ts listed it as not built, and that is corrected.

Missing before the lock was built (items 1 to 3 are now built, and 4 to 7 are not):

1. Three states (built: `toolStandings`). `toolFills` counts only `connected` as filled, and [anatomy/business.ts](../../../packages/naive/src/engine/anatomy/business.ts) line 154 folds `failing` into `declared`, so nothing tells bound from degraded.
2. A function from an element to its tool state (built: `toolLocksOf`). Nothing read an element's mechanism to find its role's tools.
3. The lock (built: `toolLock` and `workerRefusal`). No caller refused or blocked work on a tool gap.
4. An element module that names a role by handle, as EE-483 asks of every reference.
5. Anything that fires `fail` or `recover` on a connection: the kind has no timers (its own comment, line 22), and no caller was found.
6. A widening that asks for tooling through its own block: the permission kind lists it as not built (line 47).
7. A policy read again at the moment its inputs change. Each run of `naive workers sandbox sync` works it out again and gives a running sandbox the new one (`settlePolicy` in [openshell-bridge.ts](../../../packages/naive/src/engine/agents/openshell-bridge.ts)). A connection that fails or is revoked, or tooling that narrows, starts no sync, so until someone runs one the sandbox keeps the policy it has ([the walk](../C5-channels-activities-conversations-identity-and-con/a-revoke-and-a-running-sandbox.md)).

## 3. Two shapes

```mermaid
flowchart LR
  E[Element mechanism: a role] --> R[The role's tools: required entries]
  R --> T[The role's tooling on its permission record]
  T --> C[Connection status]
  C --> S{each required entry}
  S -->|a connected connection in reach| B[bound]
  S -->|only failing ones in reach| D[degraded]
  S -->|none in reach| U[unmet]
  U --> L[element locked for workers, with the reason]
  D --> L2[element marked degraded, and open]
  B --> O[open]
```

**Shape A, the need on the role (decided, EE-487).** Each fact has one owner:

| Fact | Owner |
|---|---|
| Which tools a role needs | the role module's `tools`, or its derivation (Naive platform, [layer 1](README.md#three-layers)) |
| Which connections the role may use | the business's permission record for the role, `tooling.connections` (box) |
| Whether a connection is usable | the connection record's status (box) |
| Which role performs an element | the element's mechanism slot |
| Bound, degraded, unmet, and the lock | computed on read, stored nowhere |

The need is a read of the role's tools, not a second declaration. B2's connection requirement on a slot stays as the designed narrowing, and no slot uses it today. The cost: the lock is as coarse as the role, so an element that never sends mail is locked while its role's mail cluster is unmet.

**Shape B, the need on the element.** An element's outside inputs, outputs and mechanism carry the requirement (record type and operation, as B2 and B15 say), and a cluster is computed from them. The role's `tools` stays only as the ceiling, and `required` either loses its meaning or is computed as the union over the elements that name the role. The cost: no map from record type and operation to a cluster exists, no slot is at place outside, 1,963 mechanisms are holes, and it goes against the item's agreed scope.

EE-544 adds the narrowing for a task that calls out: the task names its kind of tool, so only that task waits and not the whole element ([what a run lacks](../B8-inputs-import-fail-request/what-a-run-lacks.md)).

Shape A was chosen: it is the agreed scope, most of it is built, and Shape B has no data. An element's outside slots can narrow it later without a new stored fact.

## 4. The answer

One pure function takes the role an element's mechanism names, that role's declared tools, the role's configured tooling and the business's connections. It returns open, degraded or locked, with the required entries that are not bound, each with its state and its sentence, or not judged when the mechanism names no role.

1. Per required entry: bound when a connected connection of its cluster is in the role's reach; degraded when the only ones in reach are failing; unmet otherwise. A tool kind entry is always unmet, because no connection names a kind.
2. A preferred entry never locks, as `unfilled` already counts only required ones.
3. An element with an unmet entry is locked. An element with a degraded entry and no unmet one is degraded: it is marked, with the failing connection named, and it runs. The reason of a lock names the role, the cluster and the case: no connection of the cluster, none connected, or none in the role's tooling.
4. The lock is one of its own beside the prerequisites lock, asked where that one is asked: `due` and `naive blocked` show it, and the loop, `naive agent run`, the workflow runner and the router refuse the element's work to a worker. It binds workers only: a person may do the work by hand. Only a person clears it, by connecting a tool (EE-310) or widening the role's tooling (EE-311). No agent clears it.
5. A worker's policy is read again at every outside call against the connection's state, and a change to the role's tooling reaches a running worker's policy in the same act. A run that meets a gap parks and raises a request to connect.
6. An element whose mechanism is a hole, a proposal or a role nobody has is not judged. It is reported and never locked.
7. Asking twice on the same inputs gives the same answer and writes nothing.

### The name

"Capability" already means three other things in the code: what a phase unlocks ([capabilities.ts](../../../packages/naive/src/engine/capabilities.ts), `capability_locked` at line 149), the process capability level in [element-state.ts](../../../packages/naive/src/engine/element-state.ts), and the capability clusters themselves. A3's capability manifests are a fourth, in design.

"Capability need" went through the term engine on 2026-12-21, with this page's meanings of it and its neighbours written as terms over 240 cases of one tool entry. Its test is valid, and its pass set is equal to that of the **required tool** EE-311 already names (`tools.required`), so it adds a second name and no meaning, and it is disjoint from the other senses of "capability". One meaning keeps one name (EE-014), so the code says required tool, and no noun is added to [the ontology](../../../packages/naive/src/terms/ontology.json). The other names the run placed are **tool gap** (a required tool no connected connection in reach answers, `toolGaps`), a kind of required tool, and **tool lock** (an unmet one, which locks the element), a kind of tool gap. "Capability need" stays the working name of this page only.

## 5. The eight aspects

| Aspect | Choice |
|---|---|
| Structure | No new record type and no new node kind: one pure function, and one lock beside the prerequisites lock. |
| Behavior | None of its own. The connection and permission statecharts move its inputs; the run parks and resumes. |
| Function | Input: an element, its role's tools, the role's tooling and the business's connections. Output: open, or the entries with their state and reason. |
| Effects | None. The caller reads the role, the permission record and the connections through VentureFs. |
| Derivation | The role from the mechanism slot; the need from `toolsOf`; the state from `toolReach`, with failing kept apart from not connected. |
| Authority | A role's author declares its tools in a pull request. Only a person connects, revokes or widens tooling. Code computes the lock. |
| Observation | The lock shows in `naive blocked` and `naive due` with its reason; a degraded entry names the failing connection. |
| Purpose | No business is handed work its performer cannot do, and it is told which tool to connect. |

## 6. Model

[`ToolLock.tla`](models/tool-lock/ToolLock.tla) models one element whose role requires one tool, one connection (declared, connected, failing, revoked), the role's tooling, and one run (idle, running, parked, done) with the policy it holds. Its rules: `CallOnlyWhenUsable` (every outside call happens while the connection is connected and in the role's tooling), `NoStartWhileLocked` (no run starts while the tool is unmet), `DegradedRuns` (a degraded tool never locks the element) and `ParkedIsAsked` (a run parked on a tool gap has an open request to a person). A run started on a degraded tool holds a policy that does not name the failing connection, so it does the rest of its work and parks if it comes to need the tool. C5's `Connection.tla` checks `UsedOnlyWhenConnected` for one call; this adds the tooling and the run. The performer it models is a worker, because a person is not held.

| Config | Rule left out | Result |
|---|---|---|
| `tl-design.cfg` | none | holds in 35 distinct states, depth 7 |
| `tl-snapshot.cfg` | a call reads only the policy taken at start | `CallOnlyWhenUsable` breaks in 5 steps: connect, widen, start, fail, call |
| `tl-narrow.cfg` | narrowing the tooling does not reach a running worker | `CallOnlyWhenUsable` breaks in 5 steps: connect, widen, start, narrow, call |
| `tl-degraded-open.cfg` | a failing connection counts as usable for a call | `CallOnlyWhenUsable` breaks in 5 steps: connect, fail, widen, start, call |
| `tl-degraded-locks.cfg` | a failing connection locks the element | `DegradedRuns` breaks in 3 steps: connect, fail, widen |
| `tl-nolock.cfg` | a start does not read the lock | `NoStartWhileLocked` breaks in 1 step: start |
| `tl-silent.cfg` | a parked run raises no request | `ParkedIsAsked` breaks in 5 steps: connect, fail, widen, start, park |

`tl-snapshot.cfg` and `tl-narrow.cfg` are the code as it stands between two syncs (missing item 7): a sync gives a running sandbox the policy worked out again, and nothing but a person starts one.

## 7. Runtime view: a worker's run while its mail connection fails

```mermaid
sequenceDiagram
  actor P as Person (outside)
  participant L as Loop
  participant A as Tool answer (computed)
  participant W as Worker run
  participant C as Connection
  L->>A: is the element open
  A-->>L: open: mail cluster bound
  L->>W: start, with a policy naming the connection
  C-->>C: calls fail, status failing
  W->>A: before the call, is the tool usable
  A-->>W: degraded: the connection is failing
  W-->>W: park
  W->>P: request to connect, naming the role and the cluster
  P->>C: recover or connect another
  W->>A: is the tool bound
  A-->>W: bound
  W->>C: call
  Note over L,A: built
  Note over W,C: the read before each call and the park are not built
```

1. Trigger: a loop tick finds the element due. Where: the box, in the loop.
2. The loop asks the element's state, and the tool answer is read beside its prerequisites. Open, so the run starts, and its policy names the connected connection in the role's tooling.
3. Calls to the mail tool fail, and the connection moves to failing.
4. Before its next outside call the worker reads the answer again. It is degraded, so the call is not made: the run parks and asks a person. A run that needs no call goes on, because a degraded element is open.
5. Failure path, from `tl-snapshot.cfg`: with only the policy taken at start, the worker calls the failing connection.
6. Failure path, from `tl-narrow.cfg`: a person takes the connection out of the role's tooling, the running policy still names it, and the worker calls it.
7. Failure path, from `tl-degraded-open.cfg`: degraded counts as bound for a call, so a run calls the failing connection. From `tl-degraded-locks.cfg`: degraded locks, so work that needs no call is refused.
8. Failure path, from `tl-nolock.cfg`: the start does not read the lock, so a run starts with no usable tool.
9. Failure path, from `tl-silent.cfg`: the run parks and no one is told, so it waits forever.
10. End state: every outside call was made on a usable connection, and every parked run has a request open to a person.

## 8. Conditions

Each condition this page states, with its test ([the conditions rule](../daedalus/architecture-standard/conditions.md)). TN-6 and TN-7 are bound to the model only: the code that reads the answer again during a run and parks is not built.

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| TN-1 | If a required entry has a connected connection in the role's reach, then it is bound. | code predicate | `toolStandings` in [`tool-lock.ts`](../../../packages/naive/src/engine/tool-lock.ts), tested in [`tool-lock-test.ts`](../../../packages/naive/src/interfaces/tool-lock-test.ts) |
| TN-2 | If the only connections in reach are failing, then the entry is degraded, never bound, and the element is marked degraded and not locked. | code predicate | `toolStandings` and `toolLock` in tool-lock.ts, and the model invariant `DegradedRuns` in [`tl-design.cfg`](models/tool-lock/tl-design.cfg) |
| TN-3 | If an element's role has an unmet required entry, then the element is locked and the reason names the role, the cluster and the case. | code predicate | `toolLock` in tool-lock.ts |
| TN-4 | If only preferred entries are unfilled, then the element is not locked. | code predicate | `toolStandings` in tool-lock.ts |
| TN-5 | If an element is locked, then no worker's run of its program starts, and a person is not held. | model invariant `NoStartWhileLocked` | [`tl-design.cfg`](models/tool-lock/tl-design.cfg), and in code `workerRefusal` in tool-lock.ts and `toolLockedWriteEffect` in [`prerequisites.ts`](../../../packages/naive/src/engine/prerequisites.ts) |
| TN-6 | If a worker calls out, then the connection is connected and in the role's tooling at that call. | model invariant `CallOnlyWhenUsable` | [`tl-design.cfg`](models/tool-lock/tl-design.cfg); the code is not built |
| TN-7 | If a run parks on a tool gap, then a request to a person is open. | model invariant `ParkedIsAsked` | [`tl-design.cfg`](models/tool-lock/tl-design.cfg); the code is not built |
| TN-8 | If the answer is asked twice on the same inputs, then it is the same and nothing is written. | code predicate | `toolLocksOf` in tool-lock.ts |
| TN-9 | If an agent tries to connect a tool or widen a role's tooling, then the door refuses it. | code predicate | `connectionRefusal` in [`kinds/connection.ts`](../../../packages/naive/src/engine/kinds/connection.ts) and `permissionAdmission` in [`kinds/permission.ts`](../../../packages/naive/src/engine/kinds/permission.ts) |
| TN-10 | If an element's mechanism names no role, then it is not judged, and it is not locked. | code predicate | `mechanismRole` in [`generate-programs.ts`](../../../packages/naive/importers/generate-programs.ts) and `notJudged` in tool-lock.ts |

## 9. Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A role's tools change only in a pull request, and the answer is computed on read, so a new version is answered at the next read: [the answer](#4-the-answer) |
| 2 | answered | A connection that fails or is revoked, or tooling that narrows, while a run is in flight: the call reads the connection's state and the narrowing reaches the policy, [the model](#6-model), `tl-snapshot.cfg` and `tl-narrow.cfg` |
| 3 | answered | A read starts it, and it writes nothing, so it cannot start itself: [the eight aspects, Effects](#5-the-eight-aspects) |
| 4 | answered | An element whose mechanism is a hole (1,963 of 2,017) has no role to read, so the function gives no answer for it; it is not judged, and it is reported and never locked: [the answer, rule 6](#4-the-answer) |
| 5 | answered | A lock waits on a person's connect or widen, raised as B15's request to connect, and a parked run asks: [the answer, rules 4 and 5](#4-the-answer), `tl-silent.cfg` |
| 6 | answered | The function is pure, so asking twice gives one answer: [conditions, TN-8](#8-conditions) |
| 7 | answered | A wrong declared need shows as a lock with its reason, and is fixed in the role module: [the answer](#4-the-answer) |
| 8 | answered | One pass over the role's entries, at most the 6 clusters: [the eight aspects, Effects](#5-the-eight-aspects) |
| 9 | not applicable | Nothing leaves the box: the answer is read inside it, and a call out is the worker's, held by EE-310 |
| 10 | answered | Two runs of one element read the same computed answer, and each call is checked at the call: [the answer, rule 5](#4-the-answer) |
| 11 | answered | A revoked connection is absorbing, so the entry is unmet and a running worker parks and asks; a new connection is declared (EE-310): [the model](#6-model) |
| 12 | answered | A role's author declares, a person connects and widens, code locks: [the eight aspects, Authority](#5-the-eight-aspects) |

## 10. Open builds, in order

Built by `capability-lock`: the three states per entry, the element's answer and the lock beside the prerequisites lock (TN-1 to TN-5, TN-8 to TN-10).

1. A way for an element module to name a role by handle (EE-483): not built. The build reads a declared mechanism's owed name against the role library until then. Every level 3 mechanism is a hole or a proposal, so today every program is not judged and nothing is locked.
2. The policy read again at each outside call and on every tooling change, and the parked run's request (TN-6, TN-7): not built. The bridge reads the policy again at each sync, which a person starts, so a connection that fails in the middle of a run is not seen before the next one. ToolLock.tla is its model.
3. Something that fires `fail` and `recover` on a connection: not built. Until then degraded shows only when that status is written on the record.
4. A cause for a degraded tool in the element statechart ([element-state.ts](../../../packages/naive/src/engine/element-state.ts), with its Lean model), so `naive effects` shows it: not built. `naive blocked` and `naive due` show it.

## 11. The nine questions, answered

Torian agreed to the recommendations on 2026-12-21 at 22:13Z ([EE-487](../../decisions/EE-487.json)). No question is open.

| # | Question | Answer |
|---|---|---|
| 1 | Does B2's connection requirement on an element slot stay, become a read of the role's tools, or replace them? | The need is a read of the role's tools (Shape A). The slot's requirement stays as the designed narrowing, unused today. |
| 2 | Does a degraded entry lock the element? | No. It marks the element degraded and lets it run. Only a missing connection, or one that is no longer connected, locks. |
| 3 | Does a tooling gap lock? | Yes. This amends EE-311's "as a report and never a failure" for the lock only, and `check-connections.ts` stays a report. The lock stands beside the prerequisites lock and is no fourth kind, so EE-217 is unchanged. |
| 4 | Is a lock as coarse as the role acceptable? | Yes, for now. A finer need per element is later work. |
| 5 | Is a mechanism that is a hole locked? | No. It is not judged: it is reported and never locked. |
| 6 | Does the lock hold a person? | No. It binds workers only, and a person who holds the role may work by hand. |
| 7 | Which owns tooling, the role configuration or the worker holding? | The per-role permission record. A worker holding reads it. |
| 8 | What is the answer called? | What the term engine yields: [the name](#the-name). |
| 9 | Is the roadmap scope corrected? | Yes. The tooling field is built (EE-311), and the item is the three states and the lock. |
