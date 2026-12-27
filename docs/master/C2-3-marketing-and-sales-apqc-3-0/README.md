# C2.3 Marketing and sales (APQC 3.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (Naive decides within the business's limits, and a person where the law or the business asks for one), FD1 (one live model of the business) |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived under the metamodel on 2026-12-15 |
| Verification method | analysis: a checker script over the function's table, run outside the repository on 2026-12-15, with a test that breaks each of its rules; model checking: TLC on the Commitment, Program, Document and Register lifecycle shapes |
| Evidence | the two pages beside this file; [`kinds/`](kinds/), one build contract per kind that exists |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 3.0 Market and Sell Products and Services, Definitions and Key Measures; the record schemas on main; the light-folded view of 2026-12-15 |
| Fold pass | re-derived 2026-12-15; three points settled by rules already decided and one deferred to the Strategy view, 2026-12-21; verified by Torian 2026-12-26 from a plain summary, not read in full (card cmsg_01TRojivaFzywKqAKrsycdv8EaJARu9NxuuaTLuSvVfFbx) |

## 1. What this view holds

Marketing and sales is function 3.0 of the 13. It finds who will buy, decides how to reach them and what to charge, and turns their interest into accepted orders. It owns the markets and segments, the brand and the public words, the channels, price lists, plans and campaigns, and the pipeline from lead to accepted order. It does not own the value proposition, which is Strategy's, or the customer's relationship record, which the venture owns. (drafted, person confirms)

This view is the function's contract. The detail sits on two pages:

- [The element tree, definitions and processes](processes.md): 5 process groups, 31 processes and 149 activities, each with our definition and APQC's text word for word. The processes of each process group are on a page of their own, listed there.
- [Owners, boundary, requests and needs](contract.md): where each of the 23 record types is owned, the level 1 boundary, 5 inbound and 13 outbound requests, the 3 needs, the reads deleted, today's workflows mapped to elements, and one contract row per process.

No element is added to APQC's tree. Site copy failed the membership test and sits in an existing element (Decisions). A deal is an opportunity with a side field, and no deal type is kept. Money is never written here: a sales order crosses the boundary and Finance imports it to invoice.

Not built; owner F-master: the re-derived contract of Marketing and sales. The code today holds the eleven kinds listed under Build contracts, and four record types of the re-derivation have no schema yet.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| The founder | Approving the public words, activating campaigns, issuing every quote and order, and never having an agent commit the business to a price or a buyer. |
| Buyers and prospects | A quote that holds what was offered, and orders that match the quote they accepted, with no contact detail kept in either (EE-563). |
| Sales partners | One partner agreement with its terms, and a relationship that names its role. |
| The Marketing and sales agent and its workers | Knowing which record each process writes and what to ask another function for. |
| Authors of the other function views | A fixed list of what Marketing and sales owns, what it reads and what it asks of them. |
| Builders of Naive | One contract row per process and one build contract per kind. |

## Context

The entity of interest is function 3.0 and every element below it. It sits inside the box at level 1 and speaks to the other functions only through the venture.

| Neighbour | Where it sits | What passes |
|---|---|---|
| The founder, or a person the delegation names | Outside the box | Signed acts: accept segments, approve public words and price lists, activate campaigns, issue quotes and orders, commit or end a relationship. |
| Buyers, prospects and partners | Outside the box | Requests for a price, acceptances, orders and feedback, entered as evidence or as interactions. |
| Strategy (1.0) | Inside the box | In: the value proposition, mission, vision, goals, the customer stakeholder profile, competitors and validation records. Out: requests to add a competitor, run validation interviews and set sales goals. |
| Products (2.0) | Inside the box | In: products and capabilities. Out: requests to carry packaging and to add a requirement. |
| Service delivery (5.0) and Supply chain (4.0) | Inside the box | In: offers and engagements. Out: a request to fulfil an accepted order. |
| Customer service (6.0) | Inside the box | In: support cases. Out: a request to fix what customer insight finds. |
| Finance (9.0) | Inside the box | In: budget and the money summary. Out: budget line requests. Finance imports the sales order to invoice. |
| Risk and compliance (11.0), IT (8.0), Human capital (7.0) | Inside the box | In: obligations, risks, connections, the team plan. Out: requests to record an obligation, approve a price, connect a channel's tool and staff a bid. |
| The venture (0) | Inside the box | The relationship record, decision rights, consent, the publication policy and the publish gate. |

```mermaid
flowchart LR
  F[Founder] -- signed acts --> M[3.0 Marketing and sales]
  S[1.0 Strategy] -- value proposition, goals, profile, competitors --> M
  P[2.0 Products] -- products, capabilities --> M
  M -- requests: competitor, interviews, sales goals --> S
  M -- requests: packaging, requirement --> P
  M -- request: fulfil order --> SD[5.0 Service delivery, 4.0 Supply chain]
  M -- requests: budget lines --> FI[9.0 Finance]
  M -- sales order, forecast, segments, price lists, public words --> ALL[Finance, Customer service, Products, Strategy]
  M -- writes relationships, roles customer and partner --> V[0 Venture]
```

## Black box

What the function provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | The business knows who buys, reaches them in its own words at its own prices, and turns their interest into accepted orders. | Goals, the value proposition and the customer profile from Strategy, read as records. |
| Function | 31 processes, each with a trigger, a primary output, inputs and requests (the contract page, "Generated contract table"). | Boundary requests: `B8:request`. |
| Authority | A person accepts segments, approves words and price lists, activates campaigns, issues quotes and orders, and commits or ends a relationship. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). | Decisions and their states: `B6:decision`. |
| Behavior | Lifecycles of the eleven kinds under Build contracts: ten in four shared shapes, and the opportunity's own. | Runs pinned to a program version: `B15:workflow-run`. |
| Structure | 23 record types owned at 3.0 or at a process group (the contract page, "Owners placed by T5 and T8"). | One owner per record type: the ownership view. The tool that runs a channel: `C5:connection`. |
| Derivation | Computed: market share, channel and site performance, pricing and promotion performance, customer measures and insight, the sales forecast, the sales budget proposal, profitability. Compiled: the marketing plan, the go-to-market plan, the proposal, the site reading copy and the communication calendar. | The money summary, Finance's. |
| Effects | None of its own. The founder sends quotes and contacts buyers from their own tools; publishing passes the venture's publish gate. | None. |
| Observation | Every write and decision lands on the timeline through the door. | None. |

## White box

How the function meets each aspect, with its binding.

| Aspect | How |
|---|---|
| Purpose | Process 3.1.2 ranks segments against capabilities and strategy, and a person accepts the ranking. Binding: `none: not built`. |
| Function | Each process is an element whose contract row names its trigger, outputs and inputs. Binding: [the element contract](../../../packages/naive/src/functions/metamodel/element.ts). |
| Authority | Each issue, approval and activation is a person's event on the kind's machine; an agent's draft is held. Binding: [the quote contract](kinds/quote.json). |
| Behavior | Each kind's machine is its schema's transitions table. Binding: [the campaign contract](kinds/campaign.json). |
| Structure | The owner of a record type is the lowest common ancestor of its writers, never below level 2, and 3.0 when the writers span process groups. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Derivation | Computed outputs are computed on read; compiled documents store no fact of their own. Binding: `none: not built`. |
| Effects | Marketing and sales performs none. Binding: `none: not applicable`. |
| Observation | Writes go through the door and append to the timeline. Binding: [the sales-order contract](kinds/sales-order.json). |

### Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract, in [`kinds/`](kinds/), declares the rest a builder needs (D11, EE-348). The writer is the lowest common ancestor of the processes in section 2 that write the record, and the owner is that element, never below level 2 (T8).

| Kind | Lifecycle model | Writer and owner | Contract |
|---|---|---|---|
| `market-study` | Document | 3.1 (3.1.1 and 3.1.2) | [market-study.json](kinds/market-study.json) |
| `segment` | Register | 3.1 (3.1.1 and 3.1.2) | [segment.json](kinds/segment.json) |
| `price-list` | Document | 3.0 (3.2.3 and 3.3.3) | [price-list.json](kinds/price-list.json) |
| `channel` | Register | 3.2 (3.2.4 and 3.2.5) | [channel.json](kinds/channel.json) |
| `marketing-plan` | Document | 3.0 (3.2.6, 3.3.1, 3.3.2 and 3.3.8) | [marketing-plan.json](kinds/marketing-plan.json) |
| `loyalty-program` | Program | writer 3.2.7, owner 3.2 | [loyalty-program.json](kinds/loyalty-program.json) |
| `campaign` | Program | writer 3.3.4, owner 3.3 | [campaign.json](kinds/campaign.json) |
| `customer-journey` | Document | 3.3 (3.3.5 and 3.3.6) | [customer-journey.json](kinds/customer-journey.json) |
| `quote` | Commitment | writer 3.5.3, owner 3.5 | [quote.json](kinds/quote.json) |
| `sales-order` | Commitment | 3.5 (3.5.4 and 3.5.6 to 3.5.8) | [sales-order.json](kinds/sales-order.json) |
| `opportunity` | Opportunity | 3.5 (3.5.1, 3.5.3 and 3.5.7) | [opportunity.json](kinds/opportunity.json) |

An opportunity has a lifecycle of its own, on its `pipeline_stage` field. A proposal can be made again after talks, and a lost opportunity is not reopened: new interest is a new opportunity. `!` marks what Naive's own code may do; everything else is a person's, and an agent's attempt waits as a draft.

```mermaid
stateDiagram-v2
  state "Opportunity" as Opportunity {
    state "lead" as opportunity_lead
    state "qualified" as opportunity_qualified
    state "proposal" as opportunity_proposal
    state "negotiation" as opportunity_negotiation
    state "won" as opportunity_won
    state "lost" as opportunity_lost
    [*] --> opportunity_lead: capture !
    opportunity_lead --> opportunity_qualified: qualify !
    opportunity_qualified --> opportunity_proposal: offer
    opportunity_negotiation --> opportunity_proposal: offer
    opportunity_proposal --> opportunity_negotiation: negotiate
    opportunity_proposal --> opportunity_won: win
    opportunity_negotiation --> opportunity_won: win
    opportunity_lead --> opportunity_lost: lose
    opportunity_qualified --> opportunity_lost: lose
    opportunity_proposal --> opportunity_lost: lose
    opportunity_negotiation --> opportunity_lost: lose
    opportunity_won --> [*]
    opportunity_lost --> [*]
  }
```

Two people moving one of these records at once: the first write lands, and the second is refused because the record moved since it was judged. A process that dies halfway leaves the record in a state the table has, with its timeline line missing and never one too many. [`Write.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Write.tla) holds both rules and [`opportunity-door-test.ts`](../../../packages/naive/src/interfaces/tests/opportunity-door-test.ts) runs them.

Not built (owner F-master): the guards on the opportunity, that a won one names its customer record, and that a won or lost one says why and who gave the reason.

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `submit`, `revise`, `retire-proposed`, `void-draft`) after a model step whose output passed the schema check. The sender is code.
- Every other act (`issue`, `approve`, `activate`, `pause`, `resume`, `complete`, `dispute`, `void`, `cancel`, `retire`) is a person's.
- `settle` of a quote or a sales order is code's (the evidence system), as the schemas already say.

The code holds this too: none of these kinds has an event open to `anyone` in the resolved tables of [`blocks.ts`](../../../packages/naive/src/engine/kinds/blocks.ts), so an agent's own attempt is held.

A quote and a sales order each compute two values in code: a line amount is the quantity times the unit price, and the total is the sum of the line amounts in one currency. Item 7 of each contract gives the worked examples.

The re-derivation changes four owners in the table above, each by the placement rule over its writers on [the contract page](contract.md#4-owners-placed-by-t5-and-t8): `price-list` 3.3 (3.2.3 writes a pricing decision, not the list), `marketing-plan` 3.3 (3.2.6 no longer writes it), `campaign` 3.0 (trade programs in 3.4.2 also write it) and `customer-journey` 3.2 (its writer is 3.2.4.7). Record types the re-derivation binds and no contract holds yet: `opportunity`, `customer-account`, `customer-contract`, `partner-agreement`, `interaction`, `marketing-message`, `marketing-brand`, `marketing-content` and the other types of the contract page (Open work).

## Runtime view

<a id="3-runtime-view-a-quote-becomes-an-order-353-then-354"></a>

### Scenario 1: a quote becomes an order (3.5.3 then 3.5.4)

Trigger: a prospect asks for a price. Where: the hosted working copy. The prospect and the billing rail are outside.

```mermaid
sequenceDiagram
    actor F as Founder
    participant W as 3.5.3 workflow run
    participant M as Model step
    participant C as Code
    participant Q as quote (sales/quotes)
    participant O as sales-order (sales/orders)
    W->>M: quote generator's questions
    M-->>C: answers
    C->>C: schema check, line amounts, total
    C->>Q: create (code): absent to draft
    F->>Q: issue (person): draft to issued
    Note over F: sends the quote from own tools, customer accepts outside
    C->>O: create (code): absent to draft
    F->>O: issue (person): draft to issued
    C->>Q: settle (code): issued to settled (not built)
    Note over M,Q: Failure (Commitment-anyone.cfg): the agent fires create itself, absent to draft with by = agent. Under the design it is held and the node stays absent.
```

1. The relationship (role customer) is engaged ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md); not built). The opportunity is open, and the opportunity record is written today.
2. 3.5.3 runs as a workflow run. Its model step answers the quote generator's questions from the approved price list and the opportunity. Code validates the answer against the quote schema and computes each line amount and the total. Node `quote` (route sales/quotes): absent to draft (`create`, code).
3. The founder reads the draft and issues it. Node `quote`: draft to issued (`issue`, person). Issuing is a public commitment, so only a person does it ([B6](../B6-decisions/README.md)).
4. The founder sends the quote from their own tools, because contact channels stay outside the box.
5. The customer accepts outside the box, and the founder records it. 3.5.4 drafts the sales order from the quote, and the founder issues it. Node `sales-order` (route sales/orders): absent to draft (`create`, code), then draft to issued (`issue`, person). Node `quote`: issued to settled (`settle`, code) once the order cites it (not built: no evidence rule reads sales orders). Finance 9.2.2 writes the invoice from the order ([C2.9](../C2-9-finance-apqc-9-0/README.md)).
6. Failure, the bug path of Commitment-anyone.cfg: the agent of 3.5.3 fires `create` itself, with no schema check and no total computed. TLC's path is one step: absent, then draft with `by = agent`. Under the design the agent's attempt is held and the node stays absent until code or a person writes it. The same path breaks Program-anyone.cfg (an agent proposes a campaign), Document-anyone.cfg (an agent drafts a price list) and Register-anyone.cfg (an agent proposes a segment).
7. Failure: the quote expires unanswered. An issued quote past `valid_until` is due to expire, and the engagement program's next round waits on the founder's spacing ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md); not built: no timer reads `valid_until`, and the commitment lifecycle has no expired state).
8. End: the quote is settled, the order is issued, and the invoice comes back from the billing rail. The relationship moves to committed by a person's act (not built).

The re-derivation reads step 5 this way: the sales order is a stored output of 3.5.4 that crosses the level 1 boundary, and Finance's 9.2.2 imports it. No handoff and no request goes from Marketing to Finance (the contract page, section 10, item 1).

### Scenario 2: a new price list replaces the old one (3.3.3, then 3.5.3)

Trigger: the founder takes the pricing strategy decision of 3.2.3. Where: the hosted working copy. Nodes: `decision:PS`, `price-list:PL1` (approved), `price-list:PL2`, `quote:Q` (route sales/quotes).

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
  end
  box Hosted
    participant R as Workflow run of 3.3.3
    participant D as Door
    participant S as Step of 3.5.1
  end
  R->>D: create price-list PL2 (code, after the schema check)
  Note over D: price-list PL2: absent to draft
  R->>D: submit PL2 (code)
  Note over D: price-list PL2: draft to in-review
  F->>D: approve PL2 (a signed act)
  Note over D: price-list PL2: in-review to approved
  F->>D: supersede PL1 (a signed act)
  Note over D: price-list PL1: approved to superseded
  alt a pipeline review changes a price itself
    S->>D: revise PL2
    D-->>S: refused: only elements of 3.3 write the price list
  end
```

1. 3.3.3 runs as a workflow run, opened by the decision `decision:PS` (drafted by 3.2.3, decided by the founder). Its model step answers the price list generator's questions from the decision, the products, the offers and the competitors. Code validates the answer against the price-list schema. Node `price-list:PL2`: absent to draft (`create`, code).
2. Code puts it forward. Node `price-list:PL2`: draft to in-review (`submit`, code).
3. The founder reads it and approves it. Node `price-list:PL2`: in-review to approved (`approve`, person). A price is a public commitment, so only a person approves it.
4. The founder retires the old list. Node `price-list:PL1`: approved to superseded (`supersede`, person). Superseded is absorbing.
5. The next quote of 3.5.3 draws every line from PL2, or marks a line off-list with a reason. Node `quote:Q`: absent to draft (`create`, code). Its issue then follows Scenario 1.
6. Failure: the weekly pipeline review (a run of 3.5.1.6) finds a competitor's lower price and revises PL2 itself. The door refuses the write, because every writer of the price list is under 3.3; the review raises its finding for 3.3.3.11 instead. Were the write allowed, the price list's owner would rise from 3.3 to 3.0, which is the case the checker's rule test catches. The refusal waits on condition MS-5.
7. Failure: two runs of 3.3.3 revise PL2 at once. Each write carries the version it read; the second fails with `VersionConflict`, and its run reads again. A write that fails the schema ends with nothing appended.
8. A quote issued from PL1 before step 4 is not checked again against PL2 (gap table, row 2).
9. End: PL2 is approved, PL1 is superseded, and new quotes cite PL2.

### Scenario 3: two people act on one opportunity, and a process dies (3.5.3)

Trigger: the founder records a sale as won while a co-founder records that the buyer walked away. Where: the business's own folder, through the router.

```mermaid
sequenceDiagram
  participant A as Founder
  participant B as Co-founder
  participant D as The door
  participant T as Timeline
  A->>D: O was won
  Note over D: opportunity:O: negotiation, and the move is judged from it
  B->>D: O was lost, the buyer chose another
  D->>T: lost, by the co-founder
  Note over D: opportunity:O: negotiation to lost
  D-->>A: refused: the record changed while this was being checked
  Note over D: opportunity:O: stays lost
```

1. The founder records that O was won. Node `opportunity:O`: negotiation. The door judges the move from the bytes it read.
2. Before that write lands, the co-founder records that the buyer walked away. Node `opportunity:O`: negotiation to lost (`lose`, person), with its line on the timeline.
3. The founder's write takes the record's lock and compares. The record moved, so nothing is written and the founder is told to read it again. Node `opportunity:O`: stays lost.
4. Failure: without that compare, the pipeline would count a sale the buyer had turned down (Opportunity-norecheck.cfg). The router did this until the build `record-move-compared`.
5. Failure: an agent makes a person's move itself (Opportunity-anyone.cfg). The door holds its write as a draft, and the node does not move.
6. Failure: the process dies between the record and its timeline line. The record stands at the new state with no line for it, and the next move goes on from there. Were the line written first (Opportunity-logfirst.cfg), the timeline would say a move happened that the record does not hold. Not built (owner F-master): finding the missing line and writing it.
7. End: O is lost once, with its reason, and the founder knows.

## Relationships

Views this one names in plain text have no kind on the graph to point at, or are named only as neighbours.

| View | Relationship |
|---|---|
| [The inputs and requests view](../B8-inputs-import-fail-request/README.md) | Every handoff of Marketing and sales is a request (`B8:request`). |
| [The decisions view](../B6-decisions/README.md) | Segment priorities, the pricing strategy, packaging, sales measures and issuing a quote are decisions or signed acts (`B6:decision`). |
| [The programs view](../B15-programs/README.md) | Each process run is pinned and bounded (`B15:workflow-run`). |
| [The channels and connections view](../C5-channels-activities-conversations-identity-and-con/README.md) | The tool that runs a channel is connected by IT on request (`C5:connection`). |
| The Strategy view | Owner of the value proposition, goals, the customer stakeholder profile, competitors, validation records and market-analysis. |
| The Finance view | Owner of the budget, the money summary and the invoice; it imports the sales order. |
| The Products view | Owner of products and capabilities; packaging reaches it by request. |
| The relationships view and the stakeholder list | The relationship kind with its role field, owned by the venture; the engagement program. |
| The membership test view | The test that site copy failed. |
| The venture view | Rules R1 to R10. |
| The ownership view | Where the records live for the 23 record types. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The shared lifecycle rules the kind models instance. |

## Models

| Model and config | What it allows | Result (TLC) |
|---|---|---|
| [Commitment](../D2-element-and-record-type-modules-in-effect/models/record-types/Commitment.tla), Commitment-design.cfg | only a person issues a quote or a sales order; code drafts and settles | holds |
| Commitment-anyone.cfg | an agent may fire the draft events | breaks AgentNeverMoves |
| [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla), Program-design.cfg | only a person activates, resumes or cancels a campaign or a loyalty program | holds |
| Program-anyone.cfg | an agent may propose, pause or complete one | breaks AgentNeverMoves |
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla), Document-design.cfg | the same rule for market studies, price lists, marketing plans and customer journeys | holds |
| Document-anyone.cfg | an agent may fire the draft events | breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla), Register-design.cfg | the same rule for segments and channels | holds |
| Register-anyone.cfg | an agent may fire the draft events | breaks AgentNeverMoves |
| [Opportunity](../D2-element-and-record-type-modules-in-effect/models/record-types/Opportunity.tla) | Opportunity-design.cfg holds | Opportunity-anyone.cfg breaks AgentNeverMoves, Opportunity-norecheck.cfg breaks EveryMoveHasARow, Opportunity-logfirst.cfg breaks LineIsNeverAhead |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays. The customer account and the other unbound types have no model (Open work).

## Quality

| Quality | Target | Measured by |
|---|---|---|
| One owner per record type | every record type of Marketing and sales has one owner, equal to the placement rule over its writers | the checker script of 2026-12-15, outside the repository, and its rule test that lifts the price list to 3.0 |
| No orphan read | every input has a writer, a computing element or a request | the same script |
| A person commits | no agent issues a quote or an order, approves a price or activates a campaign | the design configs of the four shapes |
| One fact, one place | a quote's lines cite the price list; revenue comes from sales orders, never copied from Finance's registers | not measured yet |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| MS-1 | If an event issues a quote or a sales order, then a person sent it. | model invariant | [Commitment-design.cfg](../D2-element-and-record-type-modules-in-effect/models/record-types/Commitment-design.cfg) |
| MS-2 | If an event activates a campaign or a loyalty program, then a person sent it. | model invariant | [Program-design.cfg](../D2-element-and-record-type-modules-in-effect/models/record-types/Program-design.cfg) |
| MS-3 | If an event approves or supersedes a price list, then a person sent it. | model invariant | [Document-design.cfg](../D2-element-and-record-type-modules-in-effect/models/record-types/Document-design.cfg) |
| MS-4 | If a record type of Marketing and sales has writers, then its owner is their lowest common ancestor, lifted to level 2, and 3.0 when they span process groups. | code predicate | `none: not built` |
| MS-5 | If a step outside 3.3 writes a price list, then the door refuses it. | code predicate | `none: not built` |
| MS-6 | If a quote line does not cite an approved price list, then it is marked off-list with a reason. | code predicate | `none: not built` |
| MS-7 | If a relationship with role customer or partner is committed or ended, then a person signed the act. | person's act | `none: not built` |
| MS-8 | If an opportunity is written, then it carries a side, sell or buy, and no deal record is written. | code predicate | `none: not built` |

## Standards

- APQC Process Classification Framework 8.0, function 3.0: the elements, their ids and their text, kept word for word on the processes page.
- IDEF0: each process contract is stated as inputs, controls, outputs and mechanisms.

## Decisions

Four points the December draft left as choices, and the owners of its record types. Three points and the owners are settled by rules already decided, so no card was needed. The fourth is deferred (Open work).

| Point | Result | Rule that gives it |
|---|---|---|
| Site copy as a new element 3.3.9.3 | The rule gives: no new element; site copy sits in 3.3.4.2 Develop marketing messages, the existing element the draft names as the nearest, and copy that describes a product stays in 3.3.9.2. | the membership test, which fails for 3.3.9.3 on its noun and on APQC's definition of 3.3.9 |
| Who owns the relationship record | The rule gives: the venture owns it. 3.4.2, 3.5.1, 3.5.2, 3.5.4 and 3.5.5 write customer and partner relationships directly, and only a person commits or ends one. | one relationship kind with a role field is decided, and the placement rule puts it where its writers meet, in six functions |
| Deal | The rule gives: a deal folds into opportunity with a side field, sell, or buy for an investment the business makes; no deal type. | the opportunity type is kept for the concept, and deal is retired |
| Owners of the 23 record types | The rule gives each owner from its writers: campaign, customer-account, interaction and marketing-message sit at 3.0 because their writers span process groups; the rest sit at their process group. | the placement rule: the lowest common ancestor of the writers, raised to the process group, and 3.0 across groups |

| Id | Decision | Agreed |
|---|---|---|
| | Needs N1 to N3 (customer-account, customer-contract, partner-agreement) are accepted as design. | Torian, 2026-12-15 08:40Z |
| | A question a decided rule settles is not put to a person; the rule is applied and reported. | Torian, 2026-12-21 07:27Z, message cmsg_01TRojivaFzywKqAKrsycdv8TfcDbXrG7UfFj1WFLAYDpB |
| EE-348 | Every kind has a build contract. | the kind contracts in [`kinds/`](kinds/) |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | a run is pinned to its program's version ([the programs view](../B15-programs/README.md)); a changed contract reaches new runs only |
| 2 | open | not built (owner F-master): an issued quote is not checked again when the price list it was drawn from is superseded; decided: the quote keeps its price until its end date, and the person who sent it is told (EE-593) |
| 3 | answered | each process names its trigger ([the contract table](contract.md#13-generated-contract-table)); none starts itself |
| 4 | answered | a missing input raises a request to its owner ([requests RQ1 to RQ5](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | answered | a quote nobody answers is the expiry failure of [section 3](#3-runtime-view-a-quote-becomes-an-order-353-then-354), step 7, which is not built |
| 6 | answered | a write carries the version it read; a second arrival fails with a version conflict ([Scenario 2](#scenario-2-a-new-price-list-replaces-the-old-one-333-then-353), step 7) |
| 7 | answered | code checks a model's draft against the record schema and computes amounts and totals, and a person issues every commitment ([Scenario 1](#scenario-1-a-quote-becomes-an-order-353-then-354), steps 2 and 3) |
| 8 | answered | one model step per draft, inside its workflow run's budget ([the programs view](../B15-programs/README.md)) |
| 9 | answered | an issued quote and an issued sales order commit the business outside the box, so only a person issues them, and the founder sends them from their own tools ([Scenario 1](#scenario-1-a-quote-becomes-an-order-353-then-354), steps 3 to 5) |
| 10 | answered | two acts on one record are ordered by timeline seq and the second is refused; two edits of one draft are a version conflict (item 10 of each contract in [`kinds/`](kinds/)) |
| 11 | answered | only a person cancels, voids or retires, and settled, void, completed, cancelled, superseded and retired are absorbing ([Models](#models), AbsorbingStays) |
| 12 | answered | code writes drafts and a person makes every other act ([Build contracts](#build-contracts)) |

## Open work

- Not built; owner F-master: record schemas for customer-account, customer-contract, partner-agreement and marketing-content, the side field on opportunity, and campaign results and site presence made computed.
- Not built; owner F-master: an expired step on the quote, which code sets after `valid_until` (EE-593).
- One build contract each for the customer account and the other bound types, with lifecycle models, and the four changed owners brought into the price-list, marketing-plan, campaign and customer-journey contracts.
- The writers of all 23 record types declared as element outputs in code, so the record placement check proves each owner.
- The checker script and its rule tests brought into the repository.
- The refusals and checks of conditions MS-4 to MS-8.
- market-anatomy and Strategy's market-analysis become one record, called market analysis ([EE-640](../../decisions/EE-640.json)); the Strategy view lists what is left, and until then both are kept as they are.

## Folded out of this view

- The light fold's section 2 table is replaced by the processes page and the contract page. Its rows change where the placement rule moves an owner (Build contracts) and where a read is deleted (the contract page, section 8).
- The light fold's section 5 table of the four lifecycles is now the Models section.
- The "To re-derive" list is closed. Its one item, the quote-to-order handoff to Finance, is resolved on the contract page, section 10, and in the note under Scenario 1.
- The draft's list of four person choices is replaced by the table of rule results under Decisions and one line under Open work.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
- Earlier folds: old section references (2, 8, 10) replaced by links to the relationships view and the Finance view.
