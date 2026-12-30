# Customer service: the processes of 6.3 Service products after sales

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 6.3.1 Register products (APQC 20605)

Definition: Records which customer holds which unit, so warranty claims and recalls can find the holder. A business that sells no registrable units does not run it. It writes [product-registration](../../../packages/naive/src/records/types/product-registration.record.ts), a record of its own (EE-615). (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a registrable unit is sold, or a customer registers one |
| End state | the registration recorded |
| Primary output | product-registration |
| Outputs | product-registration (Stored); customer-account (Stored) |
| Inputs | product (boundary); sales-order (boundary); relationship (boundary); support-case (function) |
| Controls | consent for contact about the unit |
| Mechanisms | code (store, compute, compile); customer service agent (generate, judge) |
| Measures | sold units registered |
| Done conditions | each registration names a customer, a product and a unit identifier [code: schema decode] |

APQC note (verbatim): "Filing product registrations."

### 6.3.2 Process warranty claims (APQC 12669)

Definition: Settles warranty claims: receives and validates each claim against the warranty terms, investigates the issue, names the responsible party, approves or rejects, tells the customer, authorizes payment, closes and reconciles. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 6.3.2.1 Receive warranty claim (APQC 20096) | a warranty claim, in a record of its own beside the support case it came in as (EE-615) |
| 6.3.2.2 Validate warranty claim (APQC 12671) | validation against the warranty terms in the support policy (code) |
| 6.3.2.3 Investigate warranty issues (APQC 20097) | the issue, root cause and corrective recommendation on the claim, with requests for field service and the defective part |
| 6.3.2.4 Determine responsible party (APQC 20101) | the responsible party on the claim |
| 6.3.2.5 Manage pre-authorizations (APQC 20102) | pre-authorization on the claim, within the policy's limit |
| 6.3.2.6 Approve or reject warranty claim (APQC 12668) | the approve or reject decision |
| 6.3.2.7 Notify originator of approve/reject decision (APQC 20103) | the reply to the originator |
| 6.3.2.8 Authorize payment (APQC 20104) | the payment decision and a request to Finance to pay |
| 6.3.2.9 Close claim (APQC 20105) | the claim closed |
| 6.3.2.10 Reconcile warranty transaction disposition (APQC 12667) | the reconciliation of the claim against Finance's payment |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a warranty claim arrives on a support channel |
| End state | the claim closed, approved and paid or rejected, and reconciled |
| Primary output | support-case |
| Outputs | support-case (Stored); decision: approve or reject claim (Decision); decision: authorize payment (Decision); reply (Compiled); request: pay claim (Request); request: field service and part (Request); request: corrective action (Request); warranty-claim (Stored); returned-item (Stored); decision-record (Stored); interaction (Stored); request (Stored) |
| Inputs | support-policy (function); product (boundary); sales-order (boundary); product-registration (own); supplier (boundary); obligation (boundary); bug (boundary); payment (boundary); relationship (boundary); artifact (boundary); return-authorisation (function) |
| Controls | support-policy (warranty terms, claim codes, limits); decision rights (spend-money) |
| Mechanisms | customer service agent (generate, judge); code (store, compute, compile); a person: founder or support lead (decide, person store) |
| Measures | claims processed automatically; days from claim to close; claims per million of revenue |
| Done conditions | each claim was validated by the rule before its decision [code: timeline order]; each approval or rejection is a person's act, or a rule inside the policy's limit and not a one-way door [code: B6 decision check]; each payment decision has a request to Finance [code: request node exists]; each closed claim reconciles to a payment or a rejection [code: reference check] |

APQC note (verbatim): "Identifying, investigating, and processes warranty claims. This process includes: receipt and validation of a warranty claim; definition and diagnosis /root cause analysis of an issue and recommendation for corrective action; the determination of responsibility for settlement of the claim; the transaction being approved or denied; and the originator being notified and payment authorized. In the case of a recurring event, further investigation (definition and diagnosis or root cause analysis) is performed, and a recommendation for corrective action is made and implemented in production/design. It ends when the claim is closed."

### 6.3.3 Manage supplier recovery (APQC 20106)

Definition: Recovers the cost of a claim from the supplier responsible: decides to pursue it and asks Supply chain, which holds the supplier relationship, and Finance to carry it out. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 6.3.3.1 Create supplier recovery claims (APQC 20107) | the decision to raise a recovery claim, from the investigation result, and the claim in a record of its own (EE-615) |
| 6.3.3.2 Negotiate recoveries with suppliers (APQC 20108) | the request to Supply chain to negotiate the recovery and arrange the return of parts |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a claim's investigation names a supplier as responsible |
| End state | a decision taken and, if pursued, a recovery request accepted |
| Primary output | request: recover cost |
| Outputs | decision: pursue recovery (Decision); request: recover cost (Request); supplier-recovery-claim (Stored); decision-record (Stored); request (Stored) |
| Inputs | support-case (function); supplier (boundary); purchase-order (boundary); recall (function); warranty-claim (own); product-registration (own) |
| Controls | decision rights |
| Mechanisms | customer service agent (generate, judge); a person: founder or support lead (decide, person store) |
| Measures | cost recovered as a share of claims paid for supplier faults |
| Done conditions | each recovery request cites the claim and the investigation result [code: reference check]; the decision is a person's act [code: B6 decision check] |

APQC note (verbatim): "Managing the recovery of costs from suppliers for individual claims."

### 6.3.4 Service products (APQC 10218)

Definition: Services a product for an individual customer: confirms what the customer needs, schedules people and parts, carries out the service and checks its quality with the customer's feedback. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 6.3.4.1 Confirm specific service requirements for individual customer (APQC 10320) | the service case (kind service): the request, the customer's service needs and the service order |
| 6.3.4.2 Identify and schedule resources to meet service requirements (APQC 10321) | the compiled resourcing plan and schedule, and requests for people and parts |
| 6.3.4.3 Provide service to specific customers (APQC 10322) | progress and completion on the case (repair, dispatch, fulfilment) |
| 6.3.4.4 Ensure quality of service (APQC 10323) | computed service quality, and the survey and responses on services delivered |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a customer asks for service on a product |
| End state | the service done, the case closed, and feedback asked for |
| Primary output | support-case |
| Outputs | support-case (Stored); service schedule (Compiled); service-quality (Computed); survey (Stored); survey-response (Stored); request: service resources (Request); request (Stored) |
| Inputs | support-policy (function); product (boundary); service-offer (boundary); service-engagement (boundary); team-plan (boundary); relationship (boundary) |
| Controls | support-policy; decision rights (spend-money for parts) |
| Mechanisms | customer service agent (generate, judge); code (store, compute, compile); a person: founder or support lead (decide, person store) |
| Measures | first-time fix rate; days from request to service |
| Done conditions | each service case is scheduled before dispatch [code: reference check]; each completed case was offered feedback [code: count]; each failed service has a cause [code: schema decode] |

APQC note (verbatim): "Validating specific service requirements for individual customers. Determine and schedule resource to fulfill these requirements. Provide service to specific individual customers. Ensure the quality of service delivery."
