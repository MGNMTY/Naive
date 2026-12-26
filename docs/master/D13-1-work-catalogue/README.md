# D13.1 The hosted Naive platform: the work catalogue layer

Up: [The hosted Naive platform](../D13-hosted-platform/README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Layer: one part of the hosted Naive platform, and what passes between it and the others |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | test: each of the 35 [requirements](requirements.md) names what it rests on, and is proved by a run, never by a page (EE-558) |
| Evidence | runs of 2026-12-26 on a local Postgres, under [what was found](#what-was-found-by-running-it). Nothing ran on Neon |
| Encoded as schema | no |
| Implemented | in part. Of 35 requirements, 6 held, 0 held only against a stand-in, 19 failed and 10 had no test. This was counted on 2026-12-26 on a local checkout that also held the open pull requests, so main alone holds fewer. The rest is not built |
| Fold pass | new 2026-12-26. Torian has not verified it. What he decided is marked under [decisions](#decisions), and everything else is proposed |
| Sources | Torian 2026-12-25 21:14Z (every layer, every aspect, down to the plumbing), 21:38Z (the go), 2026-12-26 07:36Z (bring the layers into the master design) |
| Serves | FD4 |

## What it is

All the work a business can have stands in one tree, which APQC made and many companies share. This layer gives the other layers the element a piece of work belongs to: its place, its number, its words, and the records it reads and writes. [Levels 0 to 6](../B1-levels-0-to-6/README.md) says what a process, an activity and a task are.

**How to read it.** A sentence of this view is settled only where [decisions](#decisions) names the record or the message that settled it. All the rest is a proposal that was tried, and Torian may change it.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder | Reads APQC's own number, name and definition before anything Naive says about a piece of work. |
| Builder of a process | Learns at build time, and not while somebody runs it, that a chart names work or records that do not exist. |
| APQC | Its words stand unchanged, with the attribution its licence asks for. |

## Context

One of the 15 layers of [the hosted Naive platform](../D13-hosted-platform/README.md). An arrow says which layer hands something to which. What passes is under [relationships](#relationships).

```mermaid
flowchart LR
  me["Work catalogue"]
  me --> order["Order"]
  me --> identity["Identity"]
  me --> records["Records"]
  me --> runtime["Runtime"]
  me --> screens["Screens"]
  me --> traces["Traces"]
```

## Black box

What the layer gives, and what it needs from others. The codes are those of [the requirements](requirements.md).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | All the work a business can have is named in one tree that APQC made and many companies share, and not in one of ours. (WOR-1) | None: the framework is read as it is published. |
| Function | From APQC's number one gets the element: its place, its name, its words, what it reads and what it writes. (WOR-3) | The number of an element, from whoever asks. |
| Authority | APQC's names and definitions stand word for word, with the attribution that its licence asks for. (WOR-6) | A person's confirmation of what Naive adds to an element. |
| Behavior | When APQC moves an element to another place in a new release, its number still finds it. (WOR-8) | A new release of the framework. |
| Structure | Each of APQC's 2,017 elements is one typed element here, inside the one that APQC puts it in. (WOR-10) | The kinds of record the [records layer](../D13-7-records/README.md) holds. |
| Derivation | What nobody has decided about an element is worked out from the element, and is kept on no list. (WOR-12) | None: it works from the element alone. |
| Effects | Not applicable: a name has no effect on anything outside. | None. |
| Observation | Somebody can see which elements have a chart that runs, and which have none. (WOR-13) | The [traces layer](../D13-15-traces/README.md) keeps what a span says. |

## White box

How each aspect is met. A binding of "none" gives the reason why no code on main stands there on 2026-12-26.

| Aspect | How | Binding |
|---|---|---|
| Purpose | APQC's own tree is carried whole, and work of our own is marked as ours below one of its elements. | `packages/naive/src/functions/metamodel/pcf-elements.ts` |
| Function | One typed element for each of APQC's, found by its number. | `packages/naive/src/functions/metamodel/element.ts` |
| Authority | APQC's names and definitions are data that no program changes. | `packages/naive/src/functions/metamodel/apqc-names.ts` |
| Behavior | The five-digit number is the key. The place, such as 1.1.2.1, may move. | `packages/naive/src/functions/metamodel/pcf-elements.ts` |
| Structure | The element node, with the records it reads and writes named by kind. | `B1:element` |
| Derivation | Proposed: the rights of a run are worked out from its element. | none: the code that works out a run's rights from an element is not on main |
| Effects | Reading the tree changes nothing outside. | none: this layer has no effect outside |
| Observation | Proposed: each span of a run names the element's place and its number. | none: no span on main names the element of a run in this form |

The tables, columns, guards and functions each requirement rests on are listed in [the parts](requirements.md#the-parts).

## Relationships

| From and to | What passes | Requirements |
|---|---|---|
| work catalogue to [order](../D13-2-order/README.md) | the number of the element that a chart performs | [4](requirements.md#work-catalogue-to-order) |
| work catalogue to [identity](../D13-8-identity/README.md) | the kinds of record a run may read and write | [5](requirements.md#work-catalogue-to-identity) |
| work catalogue to [records](../D13-7-records/README.md) | the kinds of record that an element writes | [4](requirements.md#work-catalogue-to-records) |
| work catalogue to [runtime](../D13-6-runtime/README.md) | the name of a run: APQC's number, the chart, and what it is about | [4](requirements.md#work-catalogue-to-runtime) |
| work catalogue to [screens](../D13-9-screens/README.md) | APQC's number, name and definition, word for word | [3](requirements.md#work-catalogue-to-screens) |
| work catalogue to [traces](../D13-15-traces/README.md) | two words in a span: the place in the tree and APQC's number | [2](requirements.md#work-catalogue-to-traces) |

## The element that an invitation belongs to

APQC's words, unchanged:

> **1.1.2.1 Conduct qualitative/quantitative research and assessments [10028].** Investigating key market features and customer characteristics, using qualitative and quantitative measures to capture relevant aspects. Distill key ingredients that allow the organization to Capture customer needs and wants [19946], and Assess customer needs and wants [19947]. Conduct standardized appraisals by defining selection parameters and setting quotas.

It stands inside 1.1.2 Survey market and determine customer needs and wants [10018], which stands inside 1.1 and 1.0. The number in brackets is the one that lasts. The place, 1.1.2.1, can change with a new release of the framework.

## What the other layers get from it

| Layer | What it gets | For an invitation |
|---|---|---|
| the order of the work | which element a chart performs | `invite` performs 10028 |
| identity | what a run may do | read `icp`, `contact`, `outreach`, `interview`; write `contact`, `outreach`, `interview` |
| records | which element fills a table | today 1.1.2.1 names none of these three |
| runtime | the name of a run | `10028/invite/p-1` |
| screens | the heading of the page | the words above |
| traces | two words in a span | `work.id` 1.1.2.1, `work.pcf` 10028 |

## Runtime view: a founder invites a guest, and the run gets its rights

```mermaid
sequenceDiagram
  participant F as Founder
  participant C as Catalogue
  participant P as Postgres
  participant R as Run
  F->>C: start the chart "invite" for p-1
  alt no such element, or a record it does not write
    C-->>F: refused, with every fault named
  end
  C->>P: start_run("10028/invite/p-1", read and write what 10028 does)
  P-->>R: a run with seven rights
  R->>P: write contact p-1
  P-->>R: saved
  R->>P: write need n-1
  P-->>R: no-right, because that is the work of 1.1.2.2
```

1. **Start.** A founder starts the work. The catalogue reads the element that the chart performs.
2. **The rights.** What the element reads and writes becomes the rights of the run. Nobody types them. The run node is `running`.
3. **Failure path.** The chart writes a record its element does not name, or APQC has no such number any more: nothing starts, and each fault is named.
4. **Failure path.** The run tries to write the record of another activity: Postgres refuses it.
5. **End.** The run ends, and it is still found by its number. The run node is `ended`.

## What was found by running it

Dated evidence, from runs on 2026-12-25 and 2026-12-26. A draft named here is on no branch unless a pull request is named.

| What | Found |
|---|---|
| Is APQC's framework whole | yes: 2,017 elements, each with its number, name and level |
| Are the words APQC's own | for the 35 elements under 1.1, every name and definition is word for word in APQC's file. Main checks the others against the text taken from it, not against the file |
| Do our elements know the new tables | no. 1.1.2.1 names a record from before, `validation-interview`, and none of `contact`, `outreach` and `interview`. The proposal adds the three, and the tree has no new fault |
| Can a number always stand alone | no. 19950, 19951, 14197 and 10530 stand at two places each, so whoever uses one has to say which |
| Is the element of an invitation finished | no. Its controls, mechanism, trigger, conditions and arrows are open, and its outputs and inputs are proposals that nobody has confirmed |

## Models

No TLA+ or Lean model belongs to this view yet. The runs above are its evidence.

## Quality

The four questions beyond "does it work", for the layer itself ([ISO/IEC 25010](ref:iso-iec-25010)). Those of each connection stand with it in [the requirements](requirements.md).

| Characteristic | Question | What must hold |
|---|---|---|
| Reliability: fault tolerance | What happens on each error? | A number that does not exist, a group of processes, or a record the element does not write is refused, and each fault is named. (WOR-4) When APQC takes an element out, every chart that performed it is refused by name. (WOR-9) An element that names a record by a bare word, and not by its kind, is refused. (WOR-11) |
| Functional suitability and capacity | What happens at the edges? | Work that APQC does not name is added below one of its elements, and is marked as ours. (WOR-2) Four of APQC's numbers stand at two places each. Whoever asks for one gets both, and has to choose. (WOR-5) What we say of an element is shown as unconfirmed until a person has confirmed it. (WOR-7) |
| Functional correctness, side by side | What if two happen at once? | Nothing for this layer by itself. The reason stands in [the requirements](requirements.md#the-work-catalogue-layer-itself). |
| Reliability: recoverability | What if it dies halfway? | Nothing for this layer by itself. The reason stands in [the requirements](requirements.md#the-work-catalogue-layer-itself). |

## Standards

- [APQC PCF](ref:apqc-pcf) 8.0, cross-industry: the elements, their numbers, names and definitions.

## Decisions

Settled:

| Point | Settled by |
|---|---|
| APQC's framework names the work, and its five-digit number is what lasts | [EE-165](../../decisions/EE-165.json), [EE-550](../../decisions/EE-550.json) |
| Only a process has a program, and an activity is how a part of it is done | [EE-340](../../decisions/EE-340.json) |
| No order is fixed between processes | [EE-551](../../decisions/EE-551.json) |

Proposed, and not decided:

| Point | Recommendation |
|---|---|
| Where a chart sits | A chart is how one activity of a process is done, so an invitation is one way to do 1.1.2.1. |
| Where a run's rights come from | From its element, so that nobody keeps a second list. |
| The records of an interview | `contact`, `outreach` and `interview` become kinds of record, and take the place of `validation-interview` in the element. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the work catalogue.

| # | State | Answer |
|---|---|---|
| 1 | answered | a wrong number or record is refused and named: [the work catalogue itself](requirements.md#the-work-catalogue-layer-itself) |
| 2 | answered | a run gets the rights that its element has when it starts: [the runtime view](#runtime-view-a-founder-invites-a-guest-and-the-run-gets-its-rights) |
| 3 | answered | a founder who starts a chart: [the runtime view](#runtime-view-a-founder-invites-a-guest-and-the-run-gets-its-rights) |
| 4 | open | not built: work with no chart is offered to a person by hand: [what the other layers get](#what-the-other-layers-get-from-it) |
| 5 | not applicable | the catalogue waits for nobody |
| 6 | answered | the same number gives the same element: [the work catalogue itself](requirements.md#the-work-catalogue-layer-itself) |
| 7 | open | not built: a person who confirms what an element says: [what was found](#what-was-found-by-running-it) |
| 8 | answered | 2,017 elements, and the whole tree is read with the program: [what was found](#what-was-found-by-running-it) |
| 9 | not applicable | reading a name leaves nothing to undo |
| 10 | answered | two guests side by side are two runs of one element: [the runtime view](#runtime-view-a-founder-invites-a-guest-and-the-run-gets-its-rights) |
| 11 | not applicable | the catalogue is not written while Naive runs |
| 12 | answered | APQC's number finds an element after it has moved: [the element of an invitation](#the-element-that-an-invitation-belongs-to) |

## Open work

| What | Who has it |
|---|---|
| Tie each chart to its element, refused at build time when they disagree | the build of this layer |
| Offer work with no chart to a person to do by hand | the build of this layer |
| Let a person confirm what Naive says of an element | [Levels 0 to 6](../B1-levels-0-to-6/README.md) |
