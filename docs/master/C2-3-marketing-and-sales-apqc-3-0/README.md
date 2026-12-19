# C2.3 Marketing and sales (APQC 3.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one live Marketing and Sales model across APQC 3.1 to 3.5), FD3 (person-only commitments on quotes, sales orders, campaigns, price lists, and segments) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: TLA+ models in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). TLC finds no error on the four design configs (Commitment 24, Program 21, Document 24 and Register 18 distinct states). Each anyone config breaks AgentNeverMoves (section 5) |
| Evidence | [`kinds/`](kinds/), one build contract per kind; [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 9 2. The contract each process group should have; 9 3. Runtime view: a quote becomes an order (3.5.3 then 3.5.4) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and sales leads | Pricing, quoting, issuing sales orders, and running campaigns without agents silently committing the business outside the box. |
| Downstream function owners (Strategy, Products, Finance, Relationships) | Single-owner commercial records, deterministic quote/order totals, and clean boundary outputs (forecasts to Finance, packaging to Products, validation to Strategy, invoices from Finance 9.2.2). |
| Builders of Naive | Concrete build contracts for ten Marketing and Sales kinds, code-computed line amounts and totals, and schema narrowing of `by: anyone`. |
| Auditors | Traceable APQC 3.0 process contracts and TLC-verified sender restrictions across all four lifecycle families (Commitment, Program, Document, Register). |

## Context

The entity of interest is APQC function 3.0 Market and Sell Products and Services (process groups 3.1 to 3.5, covering 20 process rows and 10 registered record kinds). Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders and sales leads | Outside the box | Signed person acts issuing quotes and sales orders, approving plans and price lists, activating channels and campaigns, and sending quotes through external contact tools. |
| Venture and lifecycle phase | Box root ([C1](../C1-the-venture-and-the-13-functions/README.md)) | Venture lifecycle phase and cross-function rules R4 (no handoffs) and E8 (Strategy owns value proposition). |
| Finance | Sibling level 1 function ([C2.9](../C2-9-finance-apqc-9-0/README.md)) | Sales forecasts and sales budget boundary outputs; Finance 9.2.2 reads issued `sales-order` records to write `invoice`. |
| Relationships | Cross-cutting view ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)) | Customer and partner relationship roles and engagement program spacing. |
| Input requests and decisions | Graph primitives ([B6](../B6-decisions/README.md), [B8](../B8-inputs-import-fail-request/README.md)) | Public commitment rule for person-only issuance (B6) and missing-input requests (B8). |
| Workflow runtime | Execution layer ([B15](../B15-programs/README.md)) | Workflow runs that draft records from model answers, validate schemas, and compute quote/order line amounts and totals in code. |

```mermaid
flowchart LR
  F[Founders and sales leads] -- signed person acts --> MS[3.0 Marketing and Sales]
  V[C1 Venture and phase] -- phase, R4, E8 --> MS
  W[B15 Workflow runs] -- schema-checked drafts and totals --> MS
  MS -- sales-order boundary output and forecasts --> FIN[C2.9 Finance]
  MS -- customer and partner roles --> REL[C3 Relationships]
```

## Black box

What this view provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | Market intelligence, segments, brand and messaging, price lists, channels, marketing plans, loyalty programs, campaigns, customer journeys, quotes, and sales orders. | Venture phase and rules: `C1:phase`. Public commitment authority rule: `B6:decision`. |
| Function | 20 APQC 3.0 process groups/rows (3.1.1 to 3.5.8), ten registered node-kind contracts, and boundary outputs to Strategy, Products, Finance, and Relationships. | Single-owner routes: `B7:route`. Boundary requests: `B8:request`. Invoice boundary consumer: `C2.9:invoice`. |
| Authority | Code submits schema-checked drafts (`create`, `submit`, `revise`, `retire-proposed`, `void-draft`) and `settle` on evidence; persons own every commitment and lifecycle transition (`issue`, `approve`, `activate`, `pause`, `resume`, `complete`, `dispute`, `void`, `cancel`, `retire`). | Door signature and sender checks: `B12:permission`. |
| Behavior | Four TLC-verified lifecycle families (Commitment, Program, Document, Register) across ten kinds enforcing `AgentNeverMoves`, `PersonOnly`, `SystemOnly`, and `AbsorbingStays`. | Version-pinned workflow runs: `B15:workflow-run`. Build contract conventions: `D11:build`. |
| Structure | Ten kinds placed by T8 at level 2 or 3.0 (`market-study`, `segment`, `price-list`, `channel`, `marketing-plan`, `loyalty-program`, `campaign`, `customer-journey`, `quote`, `sales-order`). | None. |
| Derivation | Code computes `line_amount = quantity * unit_price` and `total = sum(line_amount)` in one currency on `quote` and `sales-order`. | None. |
| Effects | Writes only to Marketing and Sales routes (`sales/quotes`, `sales/orders`, and sibling routes); no kind leaves the box directly. | None. |
| Observation | Sequenced acts on the box timeline record every draft, issue, settlement, pause, dispute, cancellation, and retirement. | None. |

## White box

How Marketing and Sales meets each aspect, one row per aspect, with concrete bindings.

| Aspect | How |
|---|---|---|
| Purpose | Process groups 3.1 (market understanding), 3.2 (marketing strategy), 3.3 (marketing plans and campaigns), 3.4 (sales strategy), and 3.5 (sales execution) cover APQC 3.0. Binding: [quote.json](kinds/quote.json), [sales-order.json](kinds/sales-order.json). |
| Function | Section 2 maps each APQC 3.0 process row to its owned record types or cross-function boundary outputs. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Authority | The door's `mayFire` check enforces sender rules derived from each kind's schema transitions, narrowing `by: anyone` to `code` for schema-checked drafts and `person` for commitments. Binding: [machine.ts](../../../packages/naive/src/platform/graph/machine.ts), [quote.json](kinds/quote.json). |
| Behavior | Four shared TLA+ models (`Commitment.tla`, `Program.tla`, `Document.tla`, `Register.tla`) instance `Acts.tla` and verify `AgentNeverMoves`, `PersonOnly`, `SystemOnly`, and `AbsorbingStays`. Binding: [Acts.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). |
| Structure | `record-kinds.ts` imports each kind's schema transitions into `blocks.ts`; T8 places every owner at level 2 (`3.1`, `3.2`, `3.3`, `3.5`) or level 1 (`3.0`). Binding: [blocks.ts](../../../packages/naive/src/engine/kinds/blocks.ts), [market-study.json](kinds/market-study.json), [campaign.json](kinds/campaign.json). |
| Derivation | Code computes quote and sales-order line amounts and totals before `create` appends the draft; worked examples live in item 7 of each commitment contract. Binding: [quote.json](kinds/quote.json), [sales-order.json](kinds/sales-order.json). |
| Effects | All writes enter through the door's idempotent `write` operation with `VersionConflict` checks on stale draft bases; external sending stays in the founder's own tools. Binding: [quote.json](kinds/quote.json), [sales-order.json](kinds/sales-order.json). |
| Observation | Every accepted transition appends a sequenced act on the box timeline; competing acts are ordered by timeline sequence and the second is refused. Binding: [machine.ts](../../../packages/naive/src/platform/graph/machine.ts). |

<!-- from section 9: 2. The contract each process group should have (MASTER_DESIGN_9_MARKETING_AND_SALES_CONTRACTS_2026-12-14.md) -->
## 2. The contract each process group should have

| Process | Output today | Output it should declare |
|---|---|---|
| 3.1.1, 3.1.2 Market intelligence, opportunities | none | market-anatomy, market-study, segment (the customer stakeholder profile stays Strategy's, decided) |
| 3.2.1 Offering and value proposition | marketing-message | marketing-message (the public words); the value proposition itself is Strategy's (E8) |
| 3.2.2 Brands | marketing-brand | marketing-brand, marketing-design-system |
| 3.2.3, 3.3.3 Pricing strategy and pricing | none, marketing-message | price-list |
| 3.2.4, 3.2.5 Channels | none | channel |
| 3.2.6 Communication strategy, 3.3.1, 3.3.2 | none | marketing-plan (goals, budget and measures inside it) |
| 3.2.7 Loyalty program | customer | loyalty-program |
| 3.3.4 Promotional activities | marketing-message, opportunity | campaign, marketing-content |
| 3.3.5, 3.3.6 Customer measures and insight | customer, none | customer-journey; measures on the relationship (role customer) |
| 3.3.7 Packaging | marketing-message | packaging is product data: boundary output to Products |
| 3.3.8 Go-to-market | none | marketing-plan; the go-to-market validation is Strategy's evidence (boundary) |
| 3.3.9 Product marketing material | marketing-message | marketing-content, marketing-sitemap, publish-terms |
| 3.4.1 Sales forecast | none | forecast is Finance's record: boundary output |
| 3.4.3 to 3.4.5 Sales budgets, goals, measures | none | goals and budget lines through Strategy and Finance: boundary outputs |
| 3.4.2, 3.5.5 Sales partners | opportunity, customer | relationship (role partner, [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)) |
| 3.5.1 Leads and opportunities | opportunity | opportunity (the deal), interaction |
| 3.5.2 Customers and accounts | customer, opportunity | relationship (role customer) |
| 3.5.3 Proposals, bids, quotes | opportunity, customer | quote |
| 3.5.4 Sales orders | opportunity, customer | sales-order |
| 3.5.6 to 3.5.8 Physical, field, digital sales | opportunity, customer | sales-order, interaction |

Site copy and site documents become activities of 3.3.9 (product marketing material), subject to the membership test; the two reviews sit under 3.5.1 and 3.3.4.

<!-- from section 9: 3. Runtime view: a quote becomes an order (3.5.3 then 3.5.4) (MASTER_DESIGN_9_MARKETING_AND_SALES_CONTRACTS_2026-12-14.md) -->
## 3. Runtime view: a quote becomes an order (3.5.3 then 3.5.4)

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

## 4. Build contracts for the ten marketing and sales kinds

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract, in [`kinds/`](kinds/), declares the rest a builder needs ([D11](../D11-build-readiness/README.md), EE-348). The writer is the lowest common ancestor of the processes in section 2 that write the record, and the owner is that element, never below level 2 (T8).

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

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `submit`, `revise`, `retire-proposed`, `void-draft`) after a model step whose output passed the schema check. The sender is code.
- Every other act (`issue`, `approve`, `activate`, `pause`, `resume`, `complete`, `dispute`, `void`, `cancel`, `retire`) is a person's.
- `settle` of a quote or a sales order is code's (the evidence system), as the schemas already say.

The schemas still open the draft events and `pause`, `complete` and `dispute` to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

A quote and a sales order each compute two values in code: a line amount is the quantity times the unit price, and the total is the sum of the line amounts in one currency. Item 7 of each contract gives the worked examples.

## 5. The four lifecycles, checked

The models are in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/). Each one holds one lifecycle's table, copied row by row from the transitions blocks of its kinds' schemas, and instances [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), which holds the rules. The design config narrows `anyone` as section 4 says. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| Commitment | Commitment-design.cfg holds | Commitment-anyone.cfg breaks AgentNeverMoves |
| Program | Program-design.cfg holds | Program-anyone.cfg breaks AgentNeverMoves |
| Document | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| Register | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

## Relationships

Marketing and Sales depends on eight graph members and four off-graph rules and shared model views. Every dependency is declared in [interface.json](interface.json).

| Target | Kind | Role |
|---|---|---|
| `B6:decision` | Graph (`uses`) | Governs public commitments so only a person issues a quote or sales order. |
| `B7:route` | Graph (`uses`) | Places the ten Marketing and Sales kinds under T8-assigned single-owner routes. |
| `B8:request` | Graph (`uses`) | Supplies missing inputs and replaces cross-function handoffs (including Finance 9.2.2 invoicing). |
| `B12:permission` | Graph (`uses`) | Enforces door sender checks so agents cannot fire person-only or code-only transitions. |
| `B15:workflow-run` | Graph (`uses`) | Runs schema-checked drafting steps within workflow run budgets. |
| `C1:phase` | Graph (`uses`) | Supplies venture lifecycle phase and cross-function rules R4 and E8. |
| `C2.9:invoice` | Graph (`uses`) | Finance 9.2.2 reads issued `sales-order` boundary outputs to write invoices. |
| `D11:build` | Graph (`uses`) | Defines the build contract structure used by all ten files in [`kinds/`](kinds/). |
| `B1`, `B3`, `C3`, `D2` | Off-graph | APQC level hierarchy (B1), T8 ownership placement (B3), customer/partner relationships and engagement spacing (C3), and shared record-type TLA+ models (D2). |

## Models

All four lifecycle families for the ten Marketing and Sales kinds are verified by TLC in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla):

| Model | Kinds covered | Distinct states (design) | TLC result |
|---|---|---|---|
| [Commitment.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Commitment.tla) | `quote`, `sales-order` | 24 | `Commitment-design.cfg` holds; `Commitment-anyone.cfg` breaks `AgentNeverMoves`. |
| [Program.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla) | `loyalty-program`, `campaign` | 21 | `Program-design.cfg` holds; `Program-anyone.cfg` breaks `AgentNeverMoves`. |
| [Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | `market-study`, `price-list`, `marketing-plan`, `customer-journey` | 24 | `Document-design.cfg` holds; `Document-anyone.cfg` breaks `AgentNeverMoves`. |
| [Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | `segment`, `channel` | 18 | `Register-design.cfg` holds; `Register-anyone.cfg` breaks `AgentNeverMoves`. |

## Quality

- **Authority integrity**: No model or agent can issue a quote or sales order, activate a campaign, or draft a record outside schema-checked code (`AgentNeverMoves` proved by TLC on all four design configs).
- **Arithmetic determinism**: Line amounts and totals on `quote` and `sales-order` are computed in code in one currency, never trusted to model arithmetic.
- **Concurrency safety**: Competing acts on one record are ordered by timeline sequence and the second is refused; competing edits of one draft fail with `VersionConflict`.
- **Absorbing finality**: `settled`, `void`, `completed`, `cancelled`, `superseded`, and `retired` cannot be exited (`AbsorbingStays`).

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): architecture description viewpoint and stakeholder-concern framing.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): design definition lifecycle stage.
- [APQC PCF](ref:apqc-pcf): category 3.0 Market and Sell Products and Services (process groups 3.1 to 3.5).
- [TLA+](ref:tla-plus): formal statechart verification of `Commitment.tla`, `Program.tla`, `Document.tla`, and `Register.tla` with TLC.
- [arc42](ref:arc42): black-box, white-box, context, runtime, and quality view structure.

## Decisions

| Decision | Status | Effect on this view |
|---|---|---|
| EE-348 | Decided | Each of the ten kinds carries a build contract in `kinds/` and narrows `by: anyone` to code (drafts) or person (acts). |
| T8 | Decided | Every record owner sits at level 2 (`3.1`, `3.2`, `3.3`, `3.5`) or level 1 (`3.0`). |
| C1 R4 | Decided | Cross-function handoffs are retired in favour of boundary outputs or B8 requests. |
| C1 E8 | Decided | Value proposition stays Strategy's record; 3.2.1 owns public `marketing-message`. |
| Proposed EE: Quote expiry state and timer | Proposed (needs Torian's yes) | Add an `expired` state (or expiry transition) to the Commitment lifecycle and a timer reading `valid_until` on issued quotes. |
| Proposed EE: Price-list supersession staleness check | Proposed (needs Torian's yes) | Re-check issued quotes (or flag them stale) when the `price-list` they drew from is superseded. |
| Proposed EE: Sales-order boundary to Finance 9.2.2 | Proposed (needs Torian's yes) | Confirm whether Finance 9.2.2 reads issued `sales-order` as a boundary output or sends a B8 request to 3.5.4. |

## 6. Gap table

The 12 questions of the [gap table](../README.md#gap-table), for this view and its ten kinds.

| # | State | Answer |
|---|---|---|
| 1 | answered | a kind's table changes only by a Naive pull request, and a changed record schema gets a new version and a migration (item 11 of each contract in [`kinds/`](kinds/), [D11](../D11-build-readiness/README.md)) |
| 2 | open | not built (owner F-master): an issued quote is not checked again when the price list it was drawn from is superseded |
| 3 | answered | a workflow run of the writing process starts each draft ([section 3](#3-runtime-view-a-quote-becomes-an-order-353-then-354)); no kind starts itself |
| 4 | answered | a missing input is a request to its owner ([B8](../B8-inputs-import-fail-request/README.md)) |
| 5 | answered | a quote nobody answers is the expiry failure of [section 3](#3-runtime-view-a-quote-becomes-an-order-353-then-354), step 7, which is not built |
| 6 | answered | the door writes an act id once (the `write` operation of each contract in [`kinds/`](kinds/)) |
| 7 | answered | code checks a model's draft against the record schema and computes amounts and totals, and a person issues every commitment ([section 3](#3-runtime-view-a-quote-becomes-an-order-353-then-354)) |
| 8 | answered | one model step per draft, inside its workflow run's budget ([B15](../B15-programs/README.md) 8.4 rule 7) |
| 9 | answered | an issued quote and an issued sales order commit the business outside the box, so only a person issues them, and the founder sends them from their own tools ([section 3](#3-runtime-view-a-quote-becomes-an-order-353-then-354), steps 3 to 5) |
| 10 | answered | two acts on one record are ordered by timeline seq and the second is refused; two edits of one draft are a version conflict (item 10 of each contract in [`kinds/`](kinds/)) |
| 11 | answered | only a person cancels, voids or retires, and settled, void, completed, cancelled, superseded and retired are absorbing ([section 5](#5-the-four-lifecycles-checked), AbsorbingStays) |
| 12 | answered | [section 4](#4-build-contracts-for-the-ten-marketing-and-sales-kinds): code writes drafts, a person makes every other act |

## Open work

### Folded out of this view
- Old section references (2, 8, 10) replaced by links to C3 and C2.9.

### To re-derive
1. In the quote-to-order runtime view, Finance 9.2.2 writes the invoice from the sales order. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 that is the sales order as a boundary output that Finance reads, or a [B8](../B8-inputs-import-fail-request/README.md) request from 9.2.2.
2. Narrow `by: anyone` across all ten Marketing and Sales record schemas (EE-348) so agents cannot fire draft or lifecycle events directly.
3. Implement the evidence rule that settles a `quote` once a `sales-order` cites it.
4. Add a timer for `valid_until` and an `expired` state on the Commitment lifecycle, plus a staleness check when a `price-list` is superseded.
