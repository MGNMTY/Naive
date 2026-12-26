# D13.15 The hosted Naive platform: the traces layer

Up: [The hosted Naive platform](../D13-hosted-platform/README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Layer: one part of the hosted Naive platform, and what passes between it and the others |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | test: each of the 23 [requirements](requirements.md) names what it rests on, and is proved by a run, never by a page (EE-558) |
| Evidence | runs of 2026-12-26 on a local Postgres, under [what was found](#what-was-found-by-running-it). Nothing ran on Neon |
| Encoded as schema | no |
| Implemented | in part. Of 23 requirements, 3 held, 0 held only against a stand-in, 15 failed and 5 had no test. This was counted on 2026-12-26 on a local checkout that also held the open pull requests, so main alone holds fewer. The rest is not built |
| Fold pass | new 2026-12-26. Torian has not verified it. What he decided is marked under [decisions](#decisions), and everything else is proposed |
| Sources | Torian 2026-12-25 21:14Z (every layer, every aspect, down to the plumbing), 21:38Z (the go), 2026-12-26 07:36Z (bring the layers into the master design) |
| Serves | FD1 |

## What it is

A trace is the story of one run: each step, each change and each call to a tool, when it began, when it ended and how. [Observability](../D9-observability/README.md) says what a trace is for. This view says where a hosted business's traces are kept and who may open them. On main those lines go into files beside the program, and a hosted business has no such files.

**How to read it.** A sentence of this view is settled only where [decisions](#decisions) names the record or the message that settled it. All the rest is a proposal that was tried, and Torian may change it.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder | Opens an invitation's run and reads each step, with the reason where one failed. |
| Guest | No trace holds their name, their address or their words. |
| Naive's own staff | See how the work ran, in codes, and no word of a business. |

## Context

One of the 15 layers of [the hosted Naive platform](../D13-hosted-platform/README.md). An arrow says which layer hands something to which. What passes is under [relationships](#relationships).

```mermaid
flowchart LR
  me["Traces"]
  work_catalogue["Work catalogue"] --> me
  order["Order"] --> me
  decisions["Decisions"] --> me
  rules["Rules"] --> me
  runtime["Runtime"] --> me
  records["Records"] --> me
  identity["Identity"] --> me
  screens["Screens"] --> me
  harness["Harness"] --> me
  outside_tools["Outside tools"] --> me
  model["Model"] --> me
  web_search["Web search"] --> me
  own_mail["Own mail"] --> me
```

## Black box

What the layer gives, and what it needs from others. The codes are those of [the requirements](requirements.md).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | A founder who asks what happened to an invitation opens its run and reads each step, in order, with the reason where one failed. (TRA-1) | None. |
| Function | Each step, each change and each call to a tool leaves one span, with its beginning, its end and how it ended. (TRA-3) | The end of each step, change and call. |
| Authority | The founder of a business may open its traces, and so may the founder's own AI. Nobody else may, in that business or another. (TRA-8) | Who is asking, from the [identity layer](../D13-8-identity/README.md). |
| Behavior | A piece of work is told at once when it ends, and after a second when it goes on for longer. (TRA-11) | None. |
| Structure | A span says which run, which step, which record and which version, in codes that lead to the rows. (TRA-16) | The business's own database. |
| Derivation | The trace of a run is worked out from the run's own code, so that every program that carries it finds the same one. (TRA-18) | The run's own code. |
| Effects | What leaves for our staff's collector is in OpenTelemetry's own form, and holds no word of the business. (TRA-20) | A collector for our own staff. |
| Observation | Keeping traces costs little: a run of 3,000 steps loses less than three seconds. (TRA-22) | None: this layer is the observation of the others. |

## White box

How each aspect is met. A binding of "none" gives the reason why no code on main stands there on 2026-12-26.

| Aspect | How | Binding |
|---|---|---|
| Purpose | A trace explains, and nothing is ever decided from one. | [Observability](../D9-observability/README.md) |
| Function | The tracer makes one span for each. | `packages/naive/src/core/effect/tracer.ts` |
| Authority | Proposed: whoever may read everything in the business may open its traces, and nobody may change a line. | none: a hosted business's traces are kept nowhere on main |
| Behavior | Spans wait in a list in memory and are sent in batches, so the work never waits for them. | `repos/effect/packages/effect/src/observability/OtlpExporter.ts` |
| Structure | Proposed: a row for each span, and a list of the only facts one may hold. | none: the table of spans is not on main |
| Derivation | The trace's code is worked out from the run's, so every program that carries the run writes into one trace. | none: a run carried by two programs gives two traces on main |
| Effects | What leaves is in OpenTelemetry's own form, and holds codes only. | `repos/effect/packages/effect/src/observability/OtlpTracer.ts` |
| Observation | Proposed: what was left out is counted, and our staff hear when no spans arrive. | none: nothing on main counts what was left out |

The tables, columns, guards and functions each requirement rests on are listed in [the parts](requirements.md#the-parts).

## Relationships

| From and to | What passes | Requirements |
|---|---|---|
| [work catalogue](../D13-1-work-catalogue/README.md) to traces | two words in a span: the place in the tree and APQC's number | [2](../D13-1-work-catalogue/requirements.md#work-catalogue-to-traces) |
| [order](../D13-2-order/README.md) to traces | one span for each step: its id, the chart, the version and the visit | [2](../D13-2-order/requirements.md#order-to-traces) |
| [decisions](../D13-3-decisions/README.md) to traces | one span: the table, its version and the row | [3](../D13-3-decisions/requirements.md#decisions-to-traces) |
| [rules](../D13-4-rules/README.md) to traces | one span: the version of the rules, how many records, how many findings | [3](../D13-4-rules/requirements.md#rules-to-traces) |
| [runtime](../D13-6-runtime/README.md) to traces | a span for each step: its name, the business and the record's id, how long it took, and whether it failed | [7](../D13-6-runtime/requirements.md#runtime-to-traces) |
| [records](../D13-7-records/README.md) to traces | a span for each statement: the SQL with $1 in place of every value, how long it took, and whether it failed | [7](../D13-7-records/requirements.md#records-to-traces) |
| [identity](../D13-8-identity/README.md) to traces | a span for each sign-in: whether it was refused, with no name and no key | [3](../D13-8-identity/requirements.md#identity-to-traces) |
| [screens](../D13-9-screens/README.md) to traces | a span for each thing the page asks of its server (made, and not collected) | [4](../D13-9-screens/requirements.md#screens-to-traces) |
| [harness](../D13-10-harness/README.md) to traces | the id the harness gave its tool call, and the harness's name and version | [6](../D13-10-harness/requirements.md#harness-to-traces) |
| [outside tools](../D13-11-outside-tools/README.md) to traces | a span for each call: service, job, read or change, the row it wrote, how it ended; a span for each request to the vendor: its status and its id for the call | [5](../D13-11-outside-tools/requirements.md#outside-tools-to-traces) |
| [model](../D13-12-model/README.md) to traces | one span for each call: the model, how often it was asked, and what it read as one word | [6](../D13-12-model/requirements.md#model-to-traces) |
| [web search](../D13-13-web-search/README.md) to traces | one span: the service, its number for the request, the pages and the cost | [4](../D13-13-web-search/requirements.md#web-search-to-traces) |
| [own mail](../D13-14-own-mail/README.md) to traces | one span for each attempt: how it ended, in one word | [4](../D13-14-own-mail/requirements.md#own-mail-to-traces) |

## One invitation's trace, as rows

An example made up for this page, in the shape of the proposed table `span`:

| trace | span | parent | name | began | ended | outcome | facts |
|---|---|---|---|---|---|---|---|
| 82f3… | 3c7e… | 82f3… | plan | 09:14:02.1 | 09:14:02.3 | done | naive.id o-1, naive.type outreach |
| 82f3… | a01b… | 82f3… | draft | 09:14:02.3 | 09:14:04.0 | done | connection.service gmail, connection.job draft, nango.status 200 |
| 82f3… | e76a… | 82f3… | send | 11:40:31.0 | 11:40:31.2 | said-no | connection.service gmail, connection.job send |

The last line is why the invitation did not go out: the guest had said no in the meantime. The rule is there, and what the guest wrote is not. The trace's own code is worked out from the run's, so the program of 09:14 and the one of 11:40 write into one trace, and nobody has to tell them.

`span_fact` lists the only facts a trace may hold. A fact that is not on the list never arrives, and one that holds a sentence or an address is left out too.

## Runtime view: a run is carried, and the founder asks why it stopped

```mermaid
sequenceDiagram
  participant R as Program that carries the run
  participant L as List in its memory
  participant P as Business's Postgres
  participant C as Our staff's collector
  participant F as Founder
  R->>L: a step ended, with its rule
  Note over R,L: the run does not wait
  loop every second, while the program works
    L->>P: keep_spans, all of them in one statement
    alt Postgres does not answer
      P--xL: the list stays, up to 10,000 lines, and the rest is counted
    else it answers
      P-->>L: kept, each span once
    end
  end
  R->>C: the same spans, only codes
  F->>P: what happened to o-1?
  P-->>F: the steps in order, and the rule that stopped the last one
```

1. **Start.** Each step of a run begins a span. The node is the run, and it is open.
2. **End of a step.** The span goes into a list, with one word for how it ended. The run goes on at once.
3. **Kept.** Once a second the list goes to Postgres, in one statement and with the key of whoever the run works as.
4. **Failure path.** Postgres is away: the list waits, and the work does not. Past 10,000 lines the newest are left out, and how many is written on the next line that is kept.
5. **Failure path.** The program is killed in the middle of a step: after a second that step is there, with no end.
6. **The person asks.** The founder, or their own AI, reads the trace by the run's name. Somebody who may not read everything finds nothing.
7. **End.** A trace goes after 30 days, and one in which something went wrong after 90.

## What was found by running it

Dated evidence, from runs on 2026-12-25 and 2026-12-26. A draft named here is on no branch unless a pull request is named.

14 cases were tried against what Naive has today, and against the draft. 2 hold today. All 14 hold with the draft, which is on no branch yet.

| What | Today | With the draft |
|---|---|---|
| Words of a business in a trace | an error's message is kept word for word, with the name and address in it. So is any fact that is not one of seven that are left out | a list says what may be kept, and the database holds to it |
| Time | the whole file is read again for each line, so 3,000 steps in one trace took 6.3 seconds longer | 0.03 seconds longer |
| Who may open it | whoever reaches the machine | the founder and their AI, with their own key. A helper and another business see nothing |
| A killed program | the step it was in leaves nothing | it is there, with no end |
| The store is away | the work goes on, and the lines are gone | the work goes on, and the lines come later, once each |
| How long it is kept | until somebody deletes the file | 30 days, or 90 |
| What Effect's own sender would send to a collector | the letter to the guest, word for word, when a step fails over it | codes and the rule |

What held today: two programs can write one trace at once, and a disk that cannot be written stops no work.

## Models

No TLA+ or Lean model belongs to this view yet. The runs above are its evidence.

## Quality

The four questions beyond "does it work", for the layer itself ([ISO/IEC 25010](ref:iso-iec-25010)). Those of each connection stand with it in [the requirements](requirements.md).

| Characteristic | Question | What must hold |
|---|---|---|
| Reliability: fault tolerance | What happens on each error? | Nothing is ever decided from a trace. No check, no count of money and no next step reads one. (TRA-2) A step that failed is kept with the rule that stopped it, and never with the message. (TRA-4) Nobody changes, deletes or makes up a line of a trace, a founder included. (TRA-9) And 5 more in [the requirements](requirements.md#the-traces-layer-itself). |
| Functional suitability and capacity | What happens at the edges? | There is a limit to what waits in memory, and what is left out is counted. (TRA-5) Naive's own staff see how the work ran, in codes, and no word of a business. A founder can let them into one trace, for a day. (TRA-10) What was made while it was away is kept once it is back. (TRA-13) And 1 more in [the requirements](requirements.md#the-traces-layer-itself). |
| Functional correctness, side by side | What if two happen at once? | Two programs that work on one run at once keep one trace with the spans of both. (TRA-6) A span that is sent twice is kept once, and its first end stands. (TRA-14) |
| Reliability: recoverability | What if it dies halfway? | A program that is killed leaves the steps it finished, and the one it was in, with no end. (TRA-7) |

## Standards

- [OpenTelemetry](https://opentelemetry.io/docs/specs/otel/): traces, spans and the form in which they leave.

## Decisions

Settled:

| Point | Settled by |
|---|---|
| A trace is never a fact: no check, no price and no next step reads one | [Observability](../D9-observability/README.md) |
| A trace holds codes: ids, kinds, states and counts | [Observability](../D9-observability/README.md) |
| Traces leave for our staff as OpenTelemetry, to a collector outside | [Observability](../D9-observability/README.md) |
| Each business has a database of its own | [EE-559](../../decisions/EE-559.json) |
| A business's traces are shown only to its founder and the founder's own AI | [EE-587](../../decisions/EE-587.json) |

Proposed, and not decided:

| Point | Recommendation |
|---|---|
| Where a business's own traces are kept | In its own database. [EE-121](../../decisions/EE-121.json) keeps them in files of the business's folder, and a hosted business has none. |
| Whether a run may read its own trace | No, or it could begin to decide from one. |
| How long | 30 days, as for the journal, and 90 when something went wrong. |
| What our staff may see | Codes always. The trace itself only when a founder lets them in, for one day. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the traces layer.

| # | State | Answer |
|---|---|---|
| 1 | answered | a fact that is not on the list is left out, and the rest is kept: [the traces layer itself](requirements.md#the-traces-layer-itself) |
| 2 | answered | nothing reads a trace to decide, so an old one misleads no run: [what is decided](#decisions) |
| 3 | answered | each step begins its own span: [the runtime view](#runtime-view-a-run-is-carried-and-the-founder-asks-why-it-stopped) |
| 4 | answered | a run with no lines was never begun, or its program was away from the start: [the traces layer itself](requirements.md#the-traces-layer-itself) |
| 5 | open | not built: a word to our staff when no spans arrive: [the traces layer itself](requirements.md#the-traces-layer-itself) |
| 6 | answered | a span that is sent twice is kept once: [the traces layer itself](requirements.md#the-traces-layer-itself) |
| 7 | answered | nobody can write or change a line, a founder included: [the traces layer itself](requirements.md#the-traces-layer-itself) |
| 8 | answered | there is a limit in memory, and what is left out is counted: [the traces layer itself](requirements.md#the-traces-layer-itself) |
| 9 | answered | the clearing is by age and takes whole traces: [the traces layer itself](requirements.md#the-traces-layer-itself) |
| 10 | answered | two programs write into one trace: [the traces layer itself](requirements.md#the-traces-layer-itself) |
| 11 | answered | a killed program leaves the step it was in, with no end: [the traces layer itself](requirements.md#the-traces-layer-itself) |
| 12 | open | not built: a founder who lets our staff into one trace: [what is open](#decisions) |

## Open work

| What | Who has it |
|---|---|
| Where a hosted business's traces are kept, in place of EE-121's files | Torian, asked on 2026-12-26 |
| The table of spans, the list of allowed facts and the sender | the build of this layer |
| The way a founder lets our staff into one trace | the build of this layer |
| Word to our staff when no spans arrive, and which collector | [Observability](../D9-observability/README.md) |
