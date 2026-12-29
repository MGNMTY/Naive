# Supply chain: the processes of 4.2 Procure materials and services

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 4.2.1 Provide sourcing governance (APQC 10277)

Definition: Sets how the business buys: the procurement plan, the purchasing requirements, the contingency for a supply failure, the match of needs to supplier capabilities, the spend profile and the savings sought. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.2.1.1 Develop procurement plan | the procurement plan (procurement-plan, kind sourcing) |
| 4.2.1.2 Clarify purchasing requirements | purchasing requirements on the plan, and the sourcing policy with its controls (approval limits, competitive quotes), Supply chain's own |
| 4.2.1.3 Establish materials management contingency plans | a request to Risk and compliance for the materials contingency plan |
| 4.2.1.4 Match needs to supply capabilities | the computed match of needs to supplier capabilities |
| 4.2.1.5 Analyze organization’s spend profile | the computed spend profile, from Finance's spend register and the purchase orders |
| 4.2.1.6 Seek opportunities to improve efficiency and value | savings targets on the plan |
| 4.2.1.7 Collaborate with suppliers to align with long term business goals | long-term goals agreed with key suppliers, noted on the plan |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | 4.2 switches on, the budget changes, or the spend profile crosses a line |
| End state | a procurement plan and the sourcing policy accepted; a request raised for the contingency plan |
| Primary output | procurement-plan |
| Outputs | procurement-plan (Stored); spend-profile (Computed); supply-match (Computed); policy (Stored); control (Stored); request: contingency plan (Request) |
| Inputs | spend-register (boundary); budget (boundary); goal (boundary); purchase-order (own); supplier (own); production-strategy (function) |
| Controls | the switch-on decision (a person signed this element on); decision rights (venture) |
| Mechanisms | supply chain agent (generate, judge); code (rules, store, compute, compile); founder or a delegated person (decide, approve, sign) |
| Measures | spend under an approved supplier; savings achieved against target |
| Done conditions | the plan names what to buy, when and from which sources [code: schema decode]; a person accepted the plan [person: signed act] |

APQC note (verbatim): "Creating strategies for procuring materials and services from various sources, and for managing and evaluating categories. Establish a procurement process that describes the approach for obtaining products and purchasing activities. Evaluate the sources. Create sourcing relationships in order to continuously improve. Re-evaluate purchasing activities."

### 4.2.2 Develop category plan (APQC 16636)

Definition: Plans each category of spend: where it stands, what it will need by market or channel, and the cost and margin targets it must meet. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.2.2.1 Analyze category/product positioning and performance | the category's position and performance on its category plan (procurement-plan, kind category) |
| 4.2.2.2 Forecast demand for each category by market | the category's demand by market on the plan |
| 4.2.2.3 Assign revenue and margin targets to each category | cost and margin targets on the plan |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a category's spend crosses the line set in the procurement plan, or its review falls due |
| End state | a category plan accepted for every category over the line |
| Primary output | procurement-plan |
| Outputs | procurement-plan (Stored) |
| Inputs | spend-profile (computed); purchase-order (own); supplier (own); forecast (boundary); budget (boundary) |
| Controls | the switch-on decision (a person signed this element on) |
| Mechanisms | supply chain agent (generate, judge); code (rules, store, compute, compile); founder or a delegated person (decide, approve, sign) |
| Measures | spend covered by a category plan |
| Done conditions | every category over the line has a plan [code: count against the spend profile]; a person accepted each plan [person: signed act] |

APQC note (verbatim): "Defining sourcing strategies and plans for categories of materials or services to optimize cost, supply continuity, value, and alignment with organizational requirements and market conditions."

### 4.2.3 Select suppliers and develop/maintain contracts (APQC 10278)

Definition: Chooses suppliers, validates and approves them, and negotiates, signs and keeps their contracts. A supplier contract is a `contract`, the one type for every party outside (EE-598); where these tables say supplier-contract, read contract. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.2.3.1 Select suppliers | candidate suppliers on the supplier list |
| 4.2.3.2 Certify and validate suppliers | certification and approval: a person approves, and the entry names who |
| 4.2.3.3 Negotiate and establish contracts | the supplier contract, negotiated, signed by a person, with its terms itemised, and a request to Risk and compliance to open the obligations in them |
| 4.2.3.4 Manage contracts | contract upkeep: renewals, notices and amendments |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a plan or a request names a need no approved supplier meets, a contract nears its notice date, or 4.1.7 or 4.4.1 asks for a relationship |
| End state | the supplier approved by a person, and its contract signed or a person's decision that none is needed |
| Primary output | supplier |
| Outputs | supplier (Stored); supplier-contract (Stored); request: open obligations (Request) |
| Inputs | procurement-plan (function); quality-standard (function); risk (boundary); budget (boundary); supplier-performance (computed) |
| Controls | the switch-on decision (a person signed this element on); sourcing policy and its controls (Supply chain's own, written by 4.2.1.2); decision rights |
| Mechanisms | supply chain agent (generate, judge); code (rules, store, compute, compile); founder or a delegated person (decide, approve, sign) |
| Measures | approved suppliers with a current contract; days from need to approved supplier |
| Done conditions | each approved supplier names the person who approved it [code: schema decode]; each signed contract has its terms itemised and an obligation request [code: reference check]; signing is a person's act [person: signed act] |

APQC note (verbatim): "Evaluating supplier options to select the most effective and efficient suppliers. Validate selected suppliers. Establish and manage supplier contracts."

### 4.2.4 Order materials and services (APQC 10279)

Definition: Turns needs into orders: reviews and approves requisitions, gets quotes, raises and sends purchase orders, chases them, reconciles them against receipt and invoice, and resolves exceptions. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.2.4.1 Process/Review requisitions | requisitions from the materials plan's demand and from people's asks |
| 4.2.4.2 Approve requisitions | approval of each requisition by a person (decision class spend-money) |
| 4.2.4.3 Solicit supplier quotes | a request-for-quotation to the suppliers asked, and their quotes kept as evidence on the requisition |
| 4.2.4.4 Create/Distribute purchase orders | the purchase order, approved by a person, and a request to External relationships to send it |
| 4.2.4.5 Expedite orders and satisfy inquiries | expedited orders: status and dates on the purchase order |
| 4.2.4.6 Reconcile purchase orders | reconciliation: the order matched to its receipt (shipment) and the supplier's invoice, closed, and a request to Finance to pay |
| 4.2.4.7 Research/Resolve order exceptions | exceptions resolved on the purchase order |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a requisition is raised, a supplier confirms or misses a date, or a receipt or invoice arrives |
| End state | every approved requisition has a purchase order, and every received order is matched and closed or has an open exception |
| Primary output | purchase-order |
| Outputs | request-for-quotation (Stored); requisition (Stored); purchase-order (Stored); request: send purchase order (Request); request: pay (Request) |
| Inputs | procurement-plan (function); supplier (own); supplier-contract (own); budget (boundary); inventory-item (function); shipment (function); invoice (boundary) |
| Controls | the switch-on decision (a person signed this element on); sourcing policy and its controls (Supply chain's own, written by 4.2.1.2); spend-money decision class |
| Mechanisms | supply chain agent (generate, judge); code (rules, store, compute, compile); founder or a delegated person (decide, approve, sign) |
| Measures | purchase order cycle time; orders matched first time |
| Done conditions | each order cites an approved requisition and an approved supplier [code: reference check]; each approval is a person's act [code: B6 decision check]; each closed order matches receipt and invoice within tolerance [code: three-way match] |

APQC note (verbatim): "Creating and approving requisitions and distributing purchase orders accordingly. Hasten the procurement process to satisfy internal needs."

### 4.2.5 Manage suppliers (APQC 10280)

Definition: Keeps the supplier information current, rates each supplier on delivery, quality and price, decides its status, and keeps materials flowing to production and stock by rule. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.2.5.1 Monitor/Manage supplier information | supplier information kept current (certifications, lead times, minimum orders) |
| 4.2.5.2 Prepare/Analyze procurement and supplier performance | computed supplier performance, and a person's decision to keep, put on condition, suspend or retire |
| 4.2.5.3 Support inventory and production processes | replenishment requisitions raised by rule when free stock reaches the reorder point |
| 4.2.5.4 Monitor quality of product delivered | computed quality of product delivered, from incoming inspections |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a supplier's review date, a late or rejected delivery, or free stock at a reorder point |
| End state | every active supplier rated in the period; every status change a person's decision |
| Primary output | supplier |
| Outputs | supplier (Stored); requisition (Stored); supplier-performance (Computed); delivered-quality (Computed); decision: supplier status (Decision) |
| Inputs | purchase-order (own); shipment (function); inspection (function); inventory-item (function); stock-position (computed); support-case (boundary) |
| Controls | the switch-on decision (a person signed this element on); decision rights |
| Mechanisms | code (rules, store, compute, compile); supply chain agent (generate, judge); founder or a delegated person (decide, approve, sign) |
| Measures | supplier on-time delivery; supplier defect rate |
| Done conditions | each active supplier has a computed rating for the period [code: count]; each suspension or retirement is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Collecting and analyzing new information in order to track and rate suppliers through a supplier information management system."
