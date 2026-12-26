# Service delivery: the processes of 5.4 Deliver service to customer

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 5.4.1 Initiate service delivery (APQC 20059)

Definition: Opens a customer's engagement from the agreed terms: reads the contract and requirements, plans the work, confirms the system is ready, and assigns resources with objectives and rules of engagement. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 5.4.1.1 Review contract and agreed terms | the agreed terms recorded on the engagement (reads the customer agreement) |
| 5.4.1.2 Understand customer requirements and define refine approach | the customer's requirements and the refined approach |
| 5.4.1.3 Modify/revise and approve project plan | the engagement plan: deliverables, acceptance tests, dates, approved by a person |
| 5.4.1.4 Review customer business objectives | the customer's business objectives the engagement serves |
| 5.4.1.5 Confirm environmental readiness | readiness confirmed from the service system's state |
| 5.4.1.6 Identify, select, and assign resources | assignments per deliverable (person, agent or supplier). Tasks: 5.4.1.6.1 Establish people objectives (people objectives for the engagement's performers); 5.4.1.6.2 Establish engagement rules (rules of engagement with the customer) |
| 5.4.1.7 Plan for service delivery | the delivery plan of action and payment points |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a customer agreement is signed or a sales order for a service offer is recorded |
| End state | an active engagement with every deliverable assigned and holding an acceptance test, and a plan a person approved |
| Primary output | service-engagement |
| Outputs | service-engagement (Stored); customer-requirement (Stored) |
| Inputs | customer-contract (boundary); sales-order (boundary); service-offer (function); service-level (function); service-system (function); people (boundary); obligation (boundary); relationship (boundary); customer-requirement (boundary) |
| Controls | function switch (5.0 on); legal-or-terms decision class (the terms are signed outside, recorded here); decision rights |
| Mechanisms | service delivery agent (generate, judge); code (store, compute, compile); a person in the delivery role, the founder by default (decide, person store) |
| Measures | days from signature to active; deliverables without an acceptance test (should be 0) |
| Done conditions | every deliverable has an acceptance test, a due date and an assignee [code: schema decode]; the plan was approved by a person [person: signed act]; the engagement cites the signed agreement [code: reference check] |

APQC note (verbatim): "Collaborating with the customer to understand service needs. Review, understand, and modify the delivery scope with the organization needs of the customer in mind. Confirm readiness and identify, select, and assign resources. Plan for service delivery."

### 5.4.2 Execute service delivery (APQC 20069)

Definition: Builds and hands over each deliverable: analyses the need, defines and validates a solution, approves changes before work, builds it or buys it, and deploys it to the customer. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 5.4.2.1 Analyze environment and customer needs | the environment and needs analysis on the deliverable |
| 5.4.2.2 Define solution | the defined solution |
| 5.4.2.3 Validate solution | validation against the acceptance test |
| 5.4.2.4 Identify changes | scope changes with their effect on price and date |
| 5.4.2.5 Obtain approval to proceed | a person's approval to proceed, recorded on the change |
| 5.4.2.6 Make build/buy solution | the built deliverable, or a request to Supply chain to buy it |
| 5.4.2.7 Deploy solution | the deployed deliverable and the customer's acceptance |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an engagement is active and a deliverable is due to start, or a change is raised |
| End state | each deliverable accepted with evidence, or a change approved before any work on it |
| Primary output | service-engagement |
| Outputs | service-engagement (Stored); customer-requirement (Stored); service-solution (Stored); decision: proceed with change (Decision); request: buy solution part (Request) |
| Inputs | service-engagement (own); service-offer (function); customer-requirement (boundary); service-solution (boundary) |
| Controls | function switch (5.0 on); legal-or-terms decision class (a change to terms); spend-money decision class; public-commitment decision class (sending a deliverable) |
| Mechanisms | service delivery agent (generate, judge); code (store, compute, compile); a person in the delivery role, the founder by default (decide, person store) |
| Measures | deliverables accepted on time; changes worked before approval (should be 0) |
| Done conditions | each deployed deliverable has acceptance-test evidence [code: reference check]; no change has work recorded before its approval [code: timestamps on the timeline]; the customer's acceptance is recorded by a person [person: signed act] |

APQC note (verbatim): "Carrying out service delivery to the customer by creating and deploying the necessary solution. Analyze need and create a solution. Validate the solution and make changes if needed. Obtain approval to build/buy solution and then deploy solution to customer."

### 5.4.3 Complete service delivery (APQC 20077)

Definition: Closes the engagement: reviews it, confirms delivery against the terms, has the final amount billed, releases resources, harvests what was learned and fixes the record. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 5.4.3.1 Conduct service delivery/project review and evaluate success | the close review |
| 5.4.3.2 Complete/finalize financial management activities | a request to Finance to bill the final amount, and the payments read back |
| 5.4.3.3 Confirm delivery according to contract terms | delivery confirmed against the terms (code) |
| 5.4.3.4 Release resources | assignments released, and subcontract orders asked to close |
| 5.4.3.5 Manage service delivery completion | completion managed to the closed state |
| 5.4.3.6 Harvest knowledge | lessons on the review, and a request to Capabilities for knowledge articles |
| 5.4.3.7 Archive records and update systems | the record archived (its fixity point), and a request to update the customer record |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | every deliverable is accepted, or a person cancels the engagement |
| End state | the engagement closed and fixed, the final invoice requested, and the close report compiled |
| Primary output | service-engagement |
| Outputs | service-engagement (Stored); engagement close report (Compiled); request: bill final amount (Request); request: harvest knowledge (Request); request: close subcontract orders (Request); request: update customer (Request) |
| Inputs | service-engagement (own); engagement-margin (computed); invoice (boundary); purchase-order (boundary); customer-contract (boundary) |
| Controls | function switch (5.0 on); public-commitment decision class (sending the close report) |
| Mechanisms | code (store, compute, compile); service delivery agent (generate, judge); a person in the delivery role, the founder by default (decide, person store) |
| Measures | days from last acceptance to close; margin at close against the agreed price |
| Done conditions | every deliverable is accepted or cancelled with a reason [code: schema decode]; delivery matches the agreement's terms [code: compare against the agreement]; the final invoice request exists and payments are read back [code: request node and invoice status]; the record is fixed [code: fixity state] |

APQC note (verbatim): "Implementing final steps to complete service delivery to the customer. Evaluate success through project review, complete finance activities, and confirm delivery. Release resources and manage completion by harvesting knowledge and systems by archiving records."
