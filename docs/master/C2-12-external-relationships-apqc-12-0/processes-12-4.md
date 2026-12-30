# External relationships: the processes of 12.4 Manage legal and ethical issues

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 12.4.1 Create ethics policies (APQC 11044)

Definition: Compiles the business's code of ethics from its values and its policies, so employees, vendors and the public read one statement of what the business holds to. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the values or a policy change |
| End state | the code compiled from the current values and policies, and approved |
| Primary output | code-of-ethics |
| Outputs | code-of-ethics (Compiled); request: adopt the policy (Request) |
| Inputs | values (boundary); policy (boundary) |
| Controls | publication-policy |
| Mechanisms | code (store, compute, compile, route, deliver); external relationships agent (draft, judge); founder (decide, approve, send, commit) |
| Measures | days since the code matched the values |
| Done conditions | every rule in the code cites a value or a policy [code: citation check (built)]; a person approved the exact text, recipients and channel [person: signed act] |

APQC note (verbatim): "Creating a code of ethics that communicate the organization's philosophy to employees, vendors, customers, clients, and the public."

### 12.4.2 Manage corporate governance policies (APQC 11045)

Definition: Compiles how the business is directed and controlled (decision rights, delegation, the board, ownership) into one governance summary, and asks the venture to change governance where a person wants it changed. Widened to board composition: the summary states who sits on the board and on which seat, and a change of seat is a request to the venture (the contract page, [section 4a](contract.md#4a-widenings-in-place-of-added-elements)). (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a governance record changes, or a disclosure that states governance falls due |
| End state | the governance summary current, and every change asked for raised to the venture |
| Primary output | governance-summary |
| Outputs | governance-summary (Compiled); request: change governance (Request) |
| Inputs | decision-rights (boundary); delegation (boundary); founder-agreement (boundary); board (boundary); ownership (boundary) |
| Controls | decision-rights |
| Mechanisms | code (store, compute, compile, route, deliver); external relationships agent (draft, judge); founder (decide, approve, send, commit) |
| Measures | governance records cited by the summary |
| Done conditions | the summary cites every governance record it states [code: citation check (built)]; each change is a request to the venture, settled by a person [code: request node state] |

APQC note (verbatim): "Administering the system of rules, practices, and processes through which a company is directed and controlled. Balance stakeholder interests including shareholders, management, customers, suppliers, financiers, government, and the community. Outline a strategy for achieving organizational goals, from action plans and internal controls to performance measurement and corporate disclosure."

### 12.4.3 Develop and perform preventive law programs (APQC 11046)

Definition: Asks Risk and compliance to run the preventive law programs the business's obligations call for, and Human capital to train for them. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an obligation or risk names an area a preventive program would cover |
| End state | a request raised and accepted for each area |
| Primary output | request: preventive program |
| Outputs | request: preventive program (Request) |
| Inputs | risk (boundary); obligation (boundary); policy (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile, route, deliver); external relationships agent (draft, judge) |
| Measures | areas with an accepted request |
| Done conditions | each named area has an accepted request [code: request node state] |

APQC note (verbatim): "Creating and applying programs and activities. Encourage the adherence preventive laws, such as environmental law, sex discrimination, computer law, estate planning, corporate compliance, business planning, and property transactions."

### 12.4.4 Ensure compliance (APQC 11047)

Definition: Computes whether the obligations owed at the boundary (to investors, lenders, agencies and bodies) are met, and asks Risk and compliance, which owns the compliance program, to act on each gap. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 12.4.4.1 Plan and initiate compliance program | a request to Risk and compliance to plan the compliance program for the boundary's obligations |
| 12.4.4.2 Execute compliance program | the computed compliance status of each boundary obligation |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an occurrence or filing falls due, or the period ends |
| End state | status computed for every boundary obligation; a request raised for every gap |
| Primary output | boundary-compliance-status |
| Outputs | boundary-compliance-status (Computed); request: close the gap (Request) |
| Inputs | obligation (boundary); filing (boundary); meeting-obligation (function); disclosure (function); risk (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile, route, deliver) |
| Measures | boundary obligations met on time |
| Done conditions | every boundary obligation was read [code: count]; every gap has a request [code: reference check] |

APQC note (verbatim): "Ensuring the organization's compliance position. Validate compliance with different statutes, regulatory directions, and legal principles (using Establish compliance framework and policies [17468]). Coordinate with compliance and risk management personnel."

Activity APQC notes (verbatim):

- 12.4.4.1 Plan and initiate compliance program (APQC 11053): "Employing an internal system or process to identify and reduce the risk of breaching the Competition and Consumer Act 2010. Remedy any breach. Create a culture of compliance. Design compliance programs."
- 12.4.4.2 Execute compliance program (APQC 11054): "Implementing the established compliance program in order to meet the government laws and regulations. Create a compliance team that scrutinizes the rules set out by government bodies such as the Securities and Exchange Commission."

### 12.4.5 Manage outside counsel (APQC 11048)

Definition: Decides when outside counsel is needed and engages them, while the matter, its budget and its payment are recorded by the functions that own them. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 12.4.5.1 Assess problem and determine work requirements | the facts, the question and the tasks, written onto the legal matter (EE-602) |
| 12.4.5.2 Engage/Retain outside counsel if necessary | the decision to engage or retain counsel, and a request to Risk and compliance to open the matter |
| 12.4.5.3 Receive strategy/budget | a request to Finance for the matter's budget |
| 12.4.5.4 Receive work product and manage/monitor case and work performed | counsel's work product routed to the matter's owner |
| 12.4.5.5 Process payment for legal services | a request to Finance to pay for legal services |
| 12.4.5.6 Track legal activity/performance | the computed legal performance (matters, fees against budget, outcomes against prediction) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a legal question exceeds what the business can answer itself, or a matter needs counsel |
| End state | a person's decision on counsel, and the matter open with Risk and compliance |
| Primary output | decision: engage counsel |
| Outputs | decision: engage counsel (Decision); request: open the legal matter (Request); request: budget and payment (Request); legal-performance (Computed); legal-matter (Stored); interest-declaration (Stored); matter-budget (Stored); counsel-work (Stored) |
| Inputs | risk (boundary); obligation (boundary); legal-matter (boundary); budget (boundary); money-summary (computed); authority-notice (boundary); contract (function); party (boundary); people (boundary); invoice (boundary); supplier (boundary); payment (boundary); spend-register (boundary) |
| Controls | decision-rights (spending, legal terms) |
| Mechanisms | external relationships agent (draft, judge); code (store, compute, compile, route, deliver); founder (decide, approve, send, commit) |
| Measures | fees against budget; matters with counsel and no budget (should be 0) |
| Done conditions | engaging counsel is a person's decision [code: B6 decision check]; each engagement has an open matter and a budget request [code: reference check] |

APQC note (verbatim): "Managing professionals, sought externally for assistance over legal and ethical concerns. Administer and oversee assistance from subject matter experts and professionals for sourcing expert opinion and counseling over legal and ethical matters."

Activity APQC notes (verbatim):

- 12.4.5.1 Assess problem and determine work requirements (APQC 11056): "Examining the problems and deciding the action requirements for engaging outside counsel. This process element calls upon the organization to internally analyze the issues for which assistance from external counsel is needed. Additionally, the organization needs to break-down the issue, identifying the tasks and exercises where outside counsel can help."
- 12.4.5.2 Engage/Retain outside counsel if necessary (APQC 11057): "Recruiting the assistance of outside counsel for any legal and/or ethical concerns. Engage and/or retain any external counsel sought from subject matter experts and professionals."
- 12.4.5.3 Receive strategy/budget (APQC 11058): "Making a financial plan. This strategy sets out, using figures, an organization's expected future results. Enlist the finance function to support work generated by other business functions in order to build and secure their support for the budget."
- 12.4.5.4 Receive work product and manage/monitor case and work performed (APQC 11059): "Receiving deliverables from outside counsel, and monitoring the efforts committed by them. Track the progress of, collect, and validate the required work product from the subject matter experts and professionals engaged as external counsel. Verify the amount of effort dedicated by these counsels to the issue at hand, in order to confirm their fees."
- 12.4.5.5 Process payment for legal services (APQC 11060): "Making payments to legal advisers for their services. Payments include addressing issues or suits by customers, suppliers, competitors, bankers, government agencies, etc."
- 12.4.5.6 Track legal activity/performance (APQC 11061): "Keeping track of the legal activities and performance of the organization."

### 12.4.6 Protect intellectual property (APQC 11049)

Definition: Sees that the business's intellectual property is registered, ruled and licensed by the functions that own it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 12.4.6.1 Manage copyrights, patents, and trademarks | a request to Products to file, renew or defend each right |
| 12.4.6.2 Maintain intellectual property rights and restrictions | a request to Risk and compliance for the rules on using the business's intellectual property |
| 12.4.6.3 Administer licensing terms | a request to 12.4.9 for each licence contract |
| 12.4.6.4 Administer options | the same for options under a licence |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a product or brand creates something protectable, a renewal falls due, or a misuse is routed here |
| End state | a request accepted for each right, rule and licence |
| Primary output | request: protect the right |
| Outputs | request: protect the right (Request); ip-use (Stored) |
| Inputs | ip-asset (boundary); product (boundary); marketing-brand (boundary); policy (boundary); contract (function) |
| Controls | decision-rights (legal terms) |
| Mechanisms | external relationships agent (draft, judge); code (store, compute, compile, route, deliver) |
| Measures | rights with a renewal request before their date |
| Done conditions | each right that falls due has an accepted request [code: request node state] |

APQC note (verbatim): "Safeguarding the intellectual property of the organization. This process requires the organization to protect a wide variety of intellectual property created by it. This includes leveraging artificial intelligence (AI) to identify potential infringement of intellectual property and making sure employees are adhering to company policies around use of artificial intelligence (AI). It involves creating and managing non- disclosure agreements (NDAs), following up on current developments in the areas where the organization holds patents, tracking the use of the organization's copyrighted material, creating and upholding licensing terms, and administering policies for safeguarding intellectual property."

Activity APQC notes (verbatim):

- 12.4.6.1 Manage copyrights, patents, and trademarks (APQC 11062): "Managing the patents and copyrights already held or sought by the organization. Administer and oversee applying for, securing, and maintaining intellectual property rights in the form of patents and copyrights. Submit applications for such rights. Handle associated legal issues. Draft and communicate proper attributions. Collect royalties. Monitor any misuse of the intellectual property rights."
- 12.4.6.2 Maintain intellectual property rights and restrictions (APQC 11063): "Managing the upkeep of intellectual property rights by creating and managing a framework of rules, policies, procedures, and restrictions. Outline a clear policy for any possible scenario of their use by any external agent."
- 12.4.6.3 Administer licensing terms (APQC 11064): "Administering and overseeing the terms and policies associated with licensing the organization's intellectual property. Create and manage the policies and terms governing the possible granting of a license to any external agent. Demarcate a clear framework that governs the licensing of any patents or copyrights held by the organization."
- 12.4.6.4 Administer options (APQC 11065): "Managing options regarding licensing agreements. Follow favorable terms and conditions."

### 12.4.7 Resolve disputes and litigations (APQC 11050)

Definition: Decides how each dispute or lawsuit is resolved, after Risk and compliance opens the matter and counsel costs the options. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a dispute or claim is routed here |
| End state | a person's decision to settle, defend or do nothing, with the matter held by Risk and compliance |
| Primary output | decision: settle, defend or do nothing |
| Outputs | decision: settle, defend or do nothing (Decision); request: open the dispute matter (Request) |
| Inputs | legal-matter (boundary); risk (boundary); obligation (boundary); stakeholder-agreement (function) |
| Controls | decision-rights (legal terms) |
| Mechanisms | external relationships agent (draft, judge); founder (decide, approve, send, commit) |
| Measures | days from claim to decision |
| Done conditions | the resolution is a person's decision [code: B6 decision check]; each option has a cost cited from a record [code: citation check (built)] |

APQC note (verbatim): "Resolving disputes or civil lawsuits internally or externally."

### 12.4.8 Provide legal advice/counseling (APQC 11051)

Definition: Takes each legal question to the owner who can answer it: Risk and compliance opens a counselling matter and records the advice. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a legal question is routed here |
| End state | a request accepted for each question, and the answer routed back to whoever asked |
| Primary output | request: legal question |
| Outputs | request: legal question (Request); legal-opinion (Stored) |
| Inputs | obligation (boundary); risk (boundary); legal-matter (boundary); policy (boundary) |
| Controls | none |
| Mechanisms | external relationships agent (draft, judge); code (store, compute, compile, route, deliver) |
| Measures | questions answered by their due time |
| Done conditions | each question has an accepted request [code: request node state] |

APQC note (verbatim): "Providing legal advice concerning the substance or procedure of a law in relation to a particular situation."

### 12.4.9 Negotiate and document agreements/contracts (APQC 11052)

Definition: Negotiates and documents the agreements with every party outside the business as one type, `contract` (EE-598); the terms of an employee stay in Human capital's own record, which it asks for. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a relationship of 12's reaches the point of an agreement, or another function asks for terms to be negotiated |
| End state | each agreement signed by a person and recorded with its terms, or a request for an employee's terms accepted by Human capital |
| Primary output | stakeholder-agreement |
| Outputs | stakeholder-agreement (Stored); request: contract for another role (Request) |
| Inputs | relationship (function); raise (boundary); obligation (boundary); risk (boundary); constraints (boundary) |
| Controls | decision-rights (legal terms); signed by a person |
| Mechanisms | external relationships agent (draft, judge); code (store, compute, compile, route, deliver); founder (decide, approve, send, commit) |
| Measures | agreements with every term owned; days from term sheet to signature |
| Done conditions | each term names the function that must meet it [code: schema decode]; signing is a person's act [person: signed act] |

APQC note (verbatim): "Negotiating terms to reach a final draft of a contract that is acceptable to all parties."
