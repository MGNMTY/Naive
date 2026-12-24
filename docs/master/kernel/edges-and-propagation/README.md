# Edges and propagation

Up: [The shared kernel](../README.md)

Edges have one source of truth. An edge that a node's own state already implies (a decision cites the records it read, a run belongs to its program) is **derived**: the node's kind declares a pure producer that reads the node's own state, configuration and data and returns its edges, and nothing stores them (EE-493: nothing derivable is handwritten). An edge no state implies (a person relates two nodes) is **asserted**: it is a node of the kernel's `relation` kind, with its own statechart, created and retracted by events through the door. On every read the kernel builds the executable model's graph in Effect `Graph` from the producers and the live relations, and propagation runs over it in the three strata EE-300 set out. A producer may read only stratum 1, so propagation always settles. This view refines the Structure and Derivation faces of [Purpose and context](../purpose-and-context/README.md).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Structure of the executable model's graph, and how harm travels on it |
| Layer (MOF) | M2 |
| Platform (MDA, relative) | Black box independent of any product; white box specific to `effect@4.2.1` (`Graph`) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | operation for propagation, producers, relations, the Effect `Graph` and the edges of Naive's records |
| Verification method | analysis: [models/edges](../models/edges/Edges.tla) (design settles in 7 distinct states; `unstratified.cfg` oscillates in 2 steps); [Propagate.tla and Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/) (TLC); `Naive/Graph/Propagate.lean` (least fixpoint, proved) |
| Evidence | the models above; `propagate-test.ts`; `model-graph-test.ts` |
| Encoded as schema | `Edge` in `propagate.ts`, `EdgeRule` in the kernel's `word.ts`, `Producer` and `Produced` in `machine.ts`, and the relation's data in `relation.ts` |
| Implemented | partial: the graph, the producers' contract, the `relation` kind and propagation in the kernel; the producers of Naive's hand-written kinds, which its graph read takes its edges from; the producers of its generated record kinds, whose nodes reach a timeline once Naive writes through the kernel's door |
| Sources | [EE-188](../../../decisions/EE-188.json), [EE-300](../../../decisions/EE-300.json), [EE-354](../../../decisions/EE-354.json); EE-493 (open PR 1484) |
| Fold pass | new view of 2026-12-22, verified by Torian 2026-12-23 05:14Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv839kRLfZJy8YZiFP2JgBr9S`), who said yes to the question whether he verifies it with the five rules of [EE-525](../../../decisions/EE-525.json) in, and did not say he read it line by line. Takes over `A1-the-box-and-its-zones/models/graph-propagation` by the five-step pass |
| Serves | FD1 (edges carry state) |

## Stakeholders and concerns

- **Torian.** State propagates on edges, and the graph is an Effect graph (EE-188), not maps a caller hands in.
- **Product authors.** Declare edges once, on the kind, and never write them by hand.
- **Readers of a node.** A node's standing names the far root of its harm, every time, with one answer.
- **Daedalus.** Unity and emergence of a system of interest are read off this graph (EE-493), so the graph must be complete.

## Context

```mermaid
flowchart TD
  OS[Stratum 1: every node's own configuration, by replay] --> PR[Producers on each kind: derived edges]
  RL[Live relation nodes: asserted edges] --> G[(The executable model's Effect Graph)]
  PR --> G
  OS --> G
  G --> S2[Stratum 2: derived kinds, in after order]
  S2 --> S3[Stratum 3: causes, roots and levels to a least fixpoint]
```

## Black box

### Purpose

Provided: anything that depends on anything else is connected, so harm and readiness travel without a person tracing them. Required: none.

### Function

Provided: `edgesOf(own) -> edges`, `modelGraph(nodes, edges) -> Graph`, `effective(own, on) -> graph and states`, `whatIf(node, move)`, `upstream`, `downstream`, and `unproduced(own)`, the nodes whose dependencies the graph does not show. Required: each kind's producer.

### Authority

Provided: a derived edge needs no authority, because it follows from an admitted state. An asserted edge is created by an event of the `relation` kind through the door: an act, or a draft held for a person; the relate loop's judge proposes, never decides (EE-300). No route writes a derived edge by hand: a person who wants an edge asserts a relation node. Required: none.

### Behavior

Provided: the `relation` kind's statechart: `absent` until its first event, `proposed` (a draft), `active` with a validity window, `retracted`; plus the reading rule: a producer is a pure function of stratum 1 only. Propagation settles on a cycle of edges too, at its least fixpoint (`Propagate.lean`). Required: none.

### Structure

Provided: an edge is `{ kind, dependent, on, valid: [from, to), pin? }`; its kind is a vocabulary word that brings its propagation rule ([vocabulary](../vocabulary/README.md)). The graph is an Effect `Graph` whose node data is the node id and whose edge data is the edge. An edge to a node in another executable model names it by a model-qualified id, `<box>::<kind>/<key>` ([hosts and executable models](../hosts-and-boxes/README.md#black-box)). A node that exists only in a bearer, such as a role, has an `inheres-in` edge to it and moves to gone when the bearer is gone, which is a move and not a cause ([what a node is](../vocabulary/what-a-node-is.md#three-edge-words)). An edge naming a node nothing knows reads it as an absent dependency, never an error. Required: none.

### Derivation

Provided: derived edges and the graph are computed on every read, cached only with the checkpoint keys ([projections and reads](../projections-and-reads/README.md)). Required: none stored.

### Effects

Provided: building the graph is pure. Required: none.

### Observation

Provided: a cause carries its roots, so a node at the end of a chain names where the harm started. Required: none.

## White box

### Purpose

`none: edges hold no goal`.

### Function

Bound to `packages/kernel/src/graph/model-graph.ts` (`edgesOf`, `modelGraph`, `effective`, `upstream`, `downstream`, `unproduced`), which an executable model's registry offers over its own kinds; to `packages/kernel/src/machine/propagate.ts` (`propagate`, `whatIf`, `graphStates`); and to `packages/naive/src/platform/graph/checkpoints.ts` (`graphOf`), Naive's cached read.

### Authority

Bound to `packages/kernel/src/graph/relation.ts` and `packages/kernel/src/graph/same.ts`, whose events say who may fire each, to `packages/kernel/src/door/same-rules.ts`, which says when two nodes may be joined and parted, and to `packages/naive/src/platform/graph/admit.ts`, Naive's door.

### Behavior

The `relation` kind (`packages/kernel/src/graph/relation.ts`), which every registry holds whatever products it enables:

```mermaid
stateDiagram-v2
  [*] --> absent
  absent --> proposed: propose, by anyone
  absent --> active: observe, by the connector
  proposed --> active: assert, by a person
  proposed --> retracted: reject, by a person
  active --> active: amend, by a person
  active --> retracted: retract, by a person
  active --> retracted: lose, by the connector, only what it observed
  retracted --> [*]
```

A person asserts, amends, rejects and retracts, and an agent that tries is held for a person. The connector to an outside system reports a relation it read there with `observe`, and `lose` ends only a relation a connector reported. The word and the two ends of a relation never change: another edge is another relation. `amend` changes the validity window alone, which is read bitemporally. The relate loop: an event whose spec says `relate` asks the judge for candidate relations, each written as a `proposed` relation node, so a model proposes and a person or rule asserts.

#### Producers

A kind whose data names another node declares `produces: producer(words, of)`. `of` is given the node's own id, state, configuration and data and nothing that arrives along an edge (stratum 1), and returns its edges. Each names the other end: most name what the node depends `on`, and a part names the `dependent` that contains it. `words` lists every edge word `of` may use. `tsc` refuses an edge whose word is not in it, and a registry refuses a kind whose word no enabled product has.

A kind carries no schema of its data, so a missing producer is found on the data itself. `unproduced` lists each node that names another node of the model while its kind has no producer, with the field.

#### The edges of Naive's records

A record type names its references in Naive's data model, and each reference to a record that is a node says the edge word it means, beside the field that holds it. `dependent: other` marks a reference whose other end is the one that depends: a goal's `parent` contains it, and an incident's `services` are what it harms. The generator (`packages/naive/importers/record-kinds.ts`) refuses a reference to a node that names no word, and a word on a reference to no node. `producerOf` in `packages/naive/src/engine/kinds/record-edges.ts` turns the references of a record type into its kind's producer, and the node's data is what its record says, laid down by its moves, `amend` and `revise`. A business has one record of some types, such as `people` or `decision-rights`. A reference to a person or a class inside one joins the record, and a reference from one part of it to another is no edge. An id with a slash, such as `first-ten/paying-clients`, names a measure inside a goal, and the edge is to the goal.

```mermaid
flowchart LR
  incident[incident/outage, open] -- "naive:affects" --> service
  stripe[connection/stripe, failing] -- "feeds" --> api[configuration-item/billing-api]
  api -- "feeds" --> service[service/subscriptions]
```

Harm runs along the arrows. A connection whose calls fail raises `anomaly` on itself and clears it when they succeed, so the service two steps away is impaired for as long as the tool is.

#### The graph in Effect Graph

`modelGraph` builds one Effect `Graph` (`tools/repos/effect/packages/effect/src/Graph.ts`) on every read: a node per live node, and an edge per produced edge and per `active` relation. Two edges are one when their word, dependent, on, pin and window are the same, so one node may cite two versions of another. A node's version is the sha256 of the state it is in and what it says, or of the part its kind names as what others build on, such as a document's text and not its approval (`versionOf` in [`world.ts`](../../../../packages/kernel/src/reads/world.ts)), worked out on each read for the nodes an edge pins. Once that differs from the pin the edge has moved past it, and once it is back it has not ([`node-version-test.ts`](../../../../packages/kernel/src/door/node-version-test.ts)). The same nodes and edges in any order give the same graph.

#### Promised results

A node may name what it is to bring about, with the edge `promises` from its own data or a relation. It then counts as done only while everything it promised is done. Its own state stays what its events say, so a plan somebody agreed still reads `agreed`, and its stage reads `open` until its result is there. It carries the cause `result-missing`, which names the result.

- **One stage for every reader.** The stage is settled before harm travels, so a gate, a guard and a view cannot disagree. What requires the node stays blocked, and so does whoever promised that node.
- **A result taken back is missing again**, and a newer one in its place counts through `supersedes`.
- **The order cannot matter**, because settling only takes done away. Two nodes that promised each other are both done once each has done its own part.
- **Done work that is not to be judged by its result promises nothing.** The kernel asks for a result only where a node names one.

`packages/kernel/src/machine/promises-test.ts` holds it to the largest set of done nodes whose promises are all in it, over 2,000 made-up graphs.

#### Two nodes that are one thing

One supplier written down twice, or a customer and a lead that are one person, are two nodes. A person joins them with a node of the kernel's `same` kind (`packages/kernel/src/graph/same.ts`), which says which one is kept:

```mermaid
stateDiagram-v2
  [*] --> absent
  absent --> proposed: propose, by anyone
  proposed --> joined: join, by a person
  proposed --> rejected: reject, by a person
  joined --> joined: settle, by a person
  joined --> parted: part, by a person
  parted --> [*]
  rejected --> [*]
```

- **Joining changes how both are read and moves no line.** Both nodes go on being folded from their own lines. Every edge that names either has the kept one at that end, the other is in no list and no view, and an act on it is refused with the name of the one to act on. A part gives both back as they are. `history` gives the lines of both, each with the node it was signed for.
- **The person says what they saw.** A join carries the digest of both nodes and the name of everything that differs: state, fields, causes and deadlines. `look` gives both (`asOne`) to a reader who may read all of the two. A join without them is refused with the names and never with what a node says, and so is one signed before either node moved.
- **What harms the other still counts.** Its causes are the kept node's until a person settles them, and so is every node it names. Its fields are not copied: the person writes on the kept one what they want to keep.
- **There is no chain.** Two joins are two nodes, so the door looks at both ends as each one lands. A node that is joined is kept by nobody, and one that keeps another is joined to nobody. The refusal names the pair to part, or the node to keep. Several nodes may be joined to one.
- **No work goes on unseen.** While a run of the other has not ended, or has failed and is not closed, the join is refused with the run to cancel or close.
- **Its deadlines are quiet while it is joined.** They move its state, so a part shows it as it would have been, and start nothing. Whoever parts them says of each one that passed whether its work starts now or is left.
- **Whoever is erased on one is erased on both.** `erasedWith` gives the nodes to erase together. A node somebody was erased from is joined to nothing. The act that erases is not built.
- **A join lets nobody read or do more.** A kind says it may be joined (`joinable`), and the kernel's own never do. A kind whose nodes let somebody read another may not be, and one that is joinable gives nobody a right to decide. The kept node's own readers read it, and to one who may not read the other its causes have no name. Only whoever keeps both nodes joins, settles or parts them.

#### Incremental propagation

Each round of `propagate` works out only the nodes that depend on one the round before changed. What a node becomes depends on its own view and on what it depends on, so this gives what working out every node each round would, and one harm at the end of a chain costs one node a round.

### Structure

Bound to `packages/kernel/src/machine/propagate.ts` (`Edge`, and `EDGE_RULES` read off the vocabulary's edge words) and to Effect's `Graph` at `tools/repos/effect/packages/effect/src/Graph.ts`, which `packages/kernel/src/graph/model-graph.ts` builds.

### Derivation

Bound to the `produces` of each of Naive's registered hand-written kinds in `packages/naive/src/engine/kinds/`, tested in `producers-test.ts` beside them, which lists each kind that has none and why. `graphOf` reads its edges from them. The kinds generated from record schemas build theirs from the data model ([the edges of Naive's records](#the-edges-of-naives-records)).

### Effects

`none: building and reading the graph is pure`.

### Observation

Bound to `packages/kernel/src/machine/machine.ts` (`Cause.roots`).

## Relationships

- **part-of:** [the shared kernel](../README.md).
- **realizes:** [EE-188](../../../decisions/EE-188.json) (Effect `Graph` holds structure), [EE-300](../../../decisions/EE-300.json) section 6 (edge rules), EE-493 (unity read off the graph).
- **uses:** [the machine](../the-machine/README.md) (stratum 1), [the vocabulary](../vocabulary/README.md) (edge words and rules).
- **verify:** [models/edges](../models/edges/Edges.tla), Propagate.tla, Cache.tla, `Propagate.lean`.

## Runtime view

### A failed check reaches the view that depends on it

```mermaid
sequenceDiagram
  participant R as Reader (Daedalus status)
  participant K as Kernel: effective
  participant P as Producers
  participant G as Effect Graph
  participant Pr as Propagation
  R->>K: effective state of daedalus:view/the-machine at now
  K->>K: stratum 1: replay every node (check docs-required is {required, failing})
  K->>P: each node's producer over its own state
  P-->>K: view the-machine requires check docs-required (derived)
  K->>G: build nodes and edges
  K->>Pr: strata 2 and 3 over G
  Pr-->>R: view the-machine impaired, cause upstream, root check docs-required
```

### Agreed work whose result was never made

A person agrees `plan/spring` (own state `agreed`), which promised `plan/flyer`. Nobody wrote the flyer, so `plan/spring` has the stage `open`, `gate/launch` is `locked`, and the door refuses to approve `launch/spring`. Somebody writes the flyer and a person agrees it (`plan/flyer`: `agreed`): the plan is done and the gate opens. The flyer is withdrawn: the gate is locked again. No line was written to the plan or the gate. The scenario runs in `packages/kernel/src/scenarios/scenarios-test.ts`.

### Two nodes that are one person are joined, and parted again

```mermaid
sequenceDiagram
  actor A as Ada
  participant L as look
  participant D as Door
  participant T as Timeline
  participant W as World
  A->>D: propose same/1: keep contact/ann, the other is contact/anne
  D->>T: same/1 absent to proposed
  A->>L: asOne(contact/ann, contact/anne)
  L-->>A: the digest of each, and that name and with differ
  A->>D: join same/1, signed with both
  D->>D: read contact/anne's runs and both nodes again
  D->>T: same/1 proposed to joined
  W-->>L: gate/billing requires contact/ann, contact/anne is in no list
  A->>D: note on contact/anne
  D-->>A: refused: act on contact/ann, or part them first
  A->>D: part same/1, and leave the deadline that passed
  D->>T: same/1 joined to parted
  W-->>L: both nodes, and gate/billing requires contact/anne
```

It runs in `packages/kernel/src/scenarios/scenarios-test.ts`.

### Failure scenarios: joining two nodes (TLC bug paths of models/same-thing)

- **A join makes a chain** (`race.cfg`, 6 states): one person joins C to A while another joins A to B. Each was right when it was signed, and with both C reads A, which is read as B. The design looks at both ends as the join lands, so the second is refused and says which to part or keep.
- **A node moved after it was read** (`unread.cfg`, 5 states): somebody complains about `contact/anne` after Ada read both and before her join lands, so she joined away a complaint she never saw. The design refuses a join whose digests are not those of the nodes as they stand.
- **Work goes on where nobody looks** (`busy.cfg`, 4 states): `contact/anne` started a payment and is joined away while it runs. The design refuses the join and names the run.
- **Parting starts old work** (`burst.cfg`, 6 states): Ada reads that no deadline has passed and signs a part. The ten days end before it lands, and the part sends a message nobody chose. The design refuses the part until it says of that deadline whether its work starts.
- **Somebody erased is still there** (`eraseone.cfg`, 4 states): one person is two joined contacts and is erased on one. The design gives whoever erases both nodes.
- **Somebody erased comes back** (`erasedbefore.cfg`, 4 states): a contact somebody was erased from is joined to one that still names them. The design refuses it.

### Failure scenario: a producer reads standing (TLC bug path of models/edges)

A producer emits an edge only while its node is sound. Round 1: the edge exists, harm arrives, the node goes down. Round 2: the edge disappears, the harm goes, the node is sound again, and so on forever (`unstratified.cfg`, 2 steps). The design lets a producer read only the node's own state, so the edge is fixed before propagation starts and the third stratum settles at its least fixpoint (`design.cfg`). The type of `of` gives it no causes, standing or level, and a test holds what it is given to the node's own state.

## Models

| Model | Rule | Holds | Breaks |
|---|---|---|---|
| [models/edges](../models/edges/Edges.tla) | propagation settles | `design.cfg` | `unstratified.cfg`, 2 steps |
| [models/same-thing](../models/same-thing/SameThing.tla) | one step finds the node to read, whoever joins had read both, no work goes on unseen, parting starts nothing by itself, and erasing covers both | `design.cfg` | `race.cfg`, `unread.cfg`, `busy.cfg`, `burst.cfg`, `eraseone.cfg`, `erasedbefore.cfg` |
| [Propagate.tla](../../A1-the-box-and-its-zones/models/graph-propagation/) | one order-free fixpoint, roots reach the far end | design configs | two bug paths, now tests |
| `Naive/Graph/Propagate.lean` | settles within the lattice height at the least fixpoint | proved | not applicable |

## Quality

Performance after [ISO/IEC 25010](ref:iso-iec-25010): a model of 10,000 nodes is read, from own states to every effective state, within five seconds, also when they are one chain that harm travels from end to end (`model-graph-test.ts`). A chain in which every node is harmed in itself costs the square of its length, because each node names every root behind it.

## Standards

Effect `Graph` (the vendored source). The edge kinds follow EE-300; `realizes` and `uses` follow SysML v2's trace relations through Daedalus.

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-188](../../../decisions/EE-188.json) Effect `Graph` holds structure | `model-graph-test.ts`, over the `Graph` that `modelGraph` builds |
| [EE-300](../../../decisions/EE-300.json) three strata | `Propagate.lean`, `propagate-test.ts` |
| [EE-519](../../../decisions/EE-519.json) `inheres-in`, `member-of` and `participates-in` are kernel edge words | [models/node-test](../models/node-test/NodeTest.tla), `noinhere.cfg` |
| [EE-501](../../../decisions/EE-501.json) producers read stratum 1 only; asserted edges are relation nodes | [models/edges](../models/edges/Edges.tla), `model-graph-test.ts` |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: edges are produced again on every read from the kind's current producer and never stored, and a cached answer is dropped when a kind is rebuilt ([Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla), [`checkpoints-test.ts`](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 2 | answered | Something it read changes: a producer reads only its node's own state, so an edge never changes with harm and propagation settles; a cached answer is dropped when the lines under it were rechained ([`model-graph-test.ts`](../../../../packages/kernel/src/graph/model-graph-test.ts), [Edges.tla](../models/edges/Edges.tla), [Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla)) |
| 3 | answered | What starts it, and can it start itself: a read starts it (`graphOf` runs replay, then the derived kinds, then propagation); it writes nothing, so it cannot start itself, and it settles even on a cycle ([Edges.tla](../models/edges/Edges.tla), [`Propagate.lean`](../../../../packages/naive/lean/Naive/Graph/Propagate.lean), [`checkpoints-test.ts`](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 4 | answered | An input is missing: an edge naming a node nothing knows reads it as an absent dependency and never throws, a node of a kind the reader does not have is reported, and a node whose data names another while its kind has no producer is listed by `unproduced` ([`model-graph-test.ts`](../../../../packages/kernel/src/graph/model-graph-test.ts), [`propagate-test.ts`](../../../../packages/naive/src/platform/graph/propagate-test.ts), [`checkpoints-test.ts`](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 5 | answered | A person or outside party answers late or never: an edge counts only inside its validity window, read bitemporally, so a relation asserted late takes effect from its valid time; a relation no one asserts stays `proposed` and makes no edge ([`model-graph-test.ts`](../../../../packages/kernel/src/graph/model-graph-test.ts), [`propagate-test.ts`](../../../../packages/naive/src/platform/graph/propagate-test.ts)) |
| 6 | answered | The same event arrives twice: two producers that emit the same edge give one edge, keyed by word, dependent, on, pin and window, and two lines of one rule are one cause in either order ([`model-graph-test.ts`](../../../../packages/kernel/src/graph/model-graph-test.ts), [`propagate-test.ts`](../../../../packages/naive/src/platform/graph/propagate-test.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: `checkState` finds a cached answer that differs from a full replay, and TLC's bug paths for dropped roots and a capped level are regression tests ([`checkpoints-test.ts`](../../../../packages/naive/src/platform/graph/checkpoints-test.ts), [`propagate-test.ts`](../../../../packages/naive/src/platform/graph/propagate-test.ts)) |
| 8 | answered | What bounds its cost and time: propagation reaches its least fixpoint within the height of the lattice, a round works out only the nodes that depend on one that changed, 10,000 nodes are read within five seconds, and a repeated read comes from the checkpoint cache ([`model-graph-test.ts`](../../../../packages/kernel/src/graph/model-graph-test.ts), [`Propagate.lean`](../../../../packages/naive/lean/Naive/Graph/Propagate.lean), [`checkpoints-test.ts`](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 9 | not applicable | What leaves the box and cannot be undone: nothing; building and reading the graph is pure, and an asserted edge is a line on this executable model's own timeline |
| 10 | answered | Two of it run at once on the same thing: two passes over one graph give one answer, because the fixpoint does not depend on the order of nodes or edges ([Propagate.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Propagate.tla), [`propagate-test.ts`](../../../../packages/naive/src/platform/graph/propagate-test.ts)) |
| 11 | answered | It is ended, cancelled or retired part way: a pass stopped part way leaves nothing behind, because the graph is built pure and again on the next read; an edge outside its window is not read, and an edge to a node that is gone reads as absent ([`propagate-test.ts`](../../../../packages/naive/src/platform/graph/propagate-test.ts), [`checkpoints-test.ts`](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 12 | answered | Who may act on it, and who decides: a derived edge needs no authority, because it follows from an admitted state; an asserted edge is a relation event through the door, by a person or by the system its authority names, and an agent's assert is held for a person ([`model-graph-test.ts`](../../../../packages/kernel/src/graph/model-graph-test.ts)) |

## Open work

- The act that erases somebody, which must cover every node `erasedWith` gives (not built).
- Fold `A1-the-box-and-its-zones/models/graph-propagation` into this view (not built).
