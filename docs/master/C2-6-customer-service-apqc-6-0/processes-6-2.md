# Customer service: the processes of 6.2 Plan and manage customer service contacts

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 6.2.1 Plan and manage customer service work force (APQC 10387)

Definition: Plans the support team (people and digital workers) against the forecast volume, asks Human capital for the schedule, tracks utilization and scores the quality of sampled contacts. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 6.2.1.1 Forecast volume of customer service contacts (APQC 10390) | the computed contact forecast per channel and period |
| 6.2.1.2 Schedule customer service workforce (APQC 10391) | a request to Human capital for the shift schedule |
| 6.2.1.3 Track work force utilization (APQC 10392) | computed utilization of the team |
| 6.2.1.4 Monitor and evaluate quality of customer interactions with customer service representatives (APQC 10393) | a quality score for each sampled case, with its rubric (judge), in a record of its own (EE-615) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period starts, or the forecast moves past capacity |
| End state | the forecast computed, a schedule request raised when needed, sampled cases scored |
| Primary output | contact-forecast |
| Outputs | contact-forecast (Computed); workforce-utilization (Computed); request: staff schedule (Request); contact-review (Stored); forecast (Stored); request (Stored); metric-reading (Stored) |
| Inputs | support-case (function); support-policy (function); team-plan (boundary); product (boundary); timesheet (boundary); metric (boundary); interaction (boundary); contact-review (function) |
| Controls | support-policy targets |
| Mechanisms | code (store, compute, compile); customer service agent (generate, judge); a person: founder or support lead (decide, person store) |
| Measures | forecast error; schedule adherence |
| Done conditions | the forecast covers the next period for every channel [code: count]; a schedule request exists when the forecast exceeds capacity [code: request node exists]; each sampled case has a quality score and its rubric [code: schema decode] |

APQC note (verbatim): "Planning and administering workforce operations for customer service provision by taking care of customer services requests/inquiries, as well as the complaints."

### 6.2.2 Manage customer service problems, requests, and inquiries (APQC 10388)

Definition: Handles each question, problem and request that arrives on a support channel: opens a case linked to the customer's request node, analyzes and routes it, answers it with a cited help article or captures a new one, and passes buying interest to sales. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 6.2.2.1 Receive customer problems, requests, and inquiries (APQC 10394) | a support case opened for each customer request node on a support channel (C5), linked to its conversation |
| 6.2.2.2 Analyze problems, requests, and inquiries (APQC 13482) | the case's kind, reason and severity (case-triage), and its question cluster (judge: same, related or different over the nearest clusters, which code short-lists), stored as one field on the case; the cluster itself is computed on read |
| 6.2.2.3 Resolve customer problems, requests, and inquiries (APQC 10395) | routing to the best person or system, and requests to the owning function (a bug to Products, a billing question to Finance) |
| 6.2.2.4 Respond to customer problems, requests, and inquiries (APQC 10396) | the reply, with a citation check, and the help article it cites or captures (KCS solve loop); once a cluster's article is approved, replies to its open requests |
| 6.2.2.5 Identify and capture upsell/cross-sell opportunities (APQC 16928) | buying interest recorded on the case |
| 6.2.2.6 Deliver opportunity to sales team (APQC 16937) | a request to Marketing and sales to open an opportunity |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a customer request node opens on a Customer service channel (C5), or a cluster's article is approved and its open requests wait |
| End state | the case resolved, the request node answered by a reply in its own conversation, and a help article cited or captured |
| Primary output | support-case |
| Outputs | support-case (Stored); consent (Stored); knowledge-article (Stored); reply (Compiled); request: route to owner (Request); request: file bug (Request); request: open opportunity (Request); request (Stored) |
| Inputs | request (venture); activity (venture); support-policy (function); product (boundary); bug (boundary); knowledge-article (boundary); question-cluster (computed); relationship (boundary) |
| Controls | support-policy (targets, escalation, reasons); consent, checked at intent and at delivery (C5); publication policy for public answers |
| Mechanisms | customer service agent (generate, judge); code (store, compute, compile); a person: founder or support lead (decide, person store) |
| Measures | first response time against target; share of replies citing an article (reuse); repeat contacts |
| Done conditions | each request node is linked to a case [code: reference check]; each reply cites an approved article or is marked new [code: citation check]; a request is answered only by our reply in its own conversation [code: C5 AnsweredInItsConversation]; until the business's limits are built, each reply was approved by a person (EE-615) [code: gate] |

APQC note (verbatim): "Handling the requests and inquiries from customers that seek information regarding the organization's products/services. Obtain the customer requests online and by phone. Direct these requests to higher-level representatives. Approve requests, and respond to customers."

### 6.2.3 Manage customer complaints (APQC 10389)

Definition: Handles each complaint under the international complaints handling standard: receives it as a case, routes it, decides redress, replies, and analyzes complaints by cause and time to redress. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 6.2.3.1 Receive customer complaints (APQC 10397) | a complaint case for each complaint received |
| 6.2.3.2 Route customer complaints (APQC 10398) | routing and escalation on the case |
| 6.2.3.3 Resolve customer complaints (APQC 10399) | the redress decision, and a request to Finance when redress moves money |
| 6.2.3.4 Respond to customer complaints (APQC 10400) | the reply, and the help article for a common complaint |
| 6.2.3.5 Analyze customer complaints and response/redressal (APQC 19072) | the computed complaint analysis by cause and days to redress (today's analyze-complaints code) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a request node the judge classes as a complaint, or a case reclassed as one |
| End state | the complaint closed by a person, with a root cause and a reply sent |
| Primary output | support-case |
| Outputs | support-case (Stored); decision: redress (Decision); reply (Compiled); knowledge-article (Stored); complaint-analysis (Computed); request: pay redress (Request); request: file bug (Request); metric-reading (Stored) |
| Inputs | request (venture); activity (venture); support-policy (function); product (boundary); bug (boundary); obligation (boundary); risk (boundary); knowledge-article (boundary); relationship (boundary); metric (boundary) |
| Controls | support-policy (complaint procedure); decision rights (spend-money, legal-or-terms); the international complaints handling standard |
| Mechanisms | customer service agent (generate, judge); code (store, compute, compile); a person: founder or support lead (decide, person store) |
| Measures | days to redress; complaints reopened |
| Done conditions | a person closed each complaint [code: B6 check on the close act]; each redress that moves money is a person's decision [code: B6 decision check]; each closed complaint has a root cause [code: schema decode] |

APQC note (verbatim): "Obtaining customer complaints online or by phone. Direct these complaints to higher- level representatives as appropriate. Resolve them. Respond to customers."

### 6.2.4 Process returns (APQC 20094)

Definition: Takes goods back: authorizes or refuses each return, records it on receipt with its reason and whether it is scrapped or salvaged, and asks Finance to refund and Supply chain to take the stock. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 6.2.4.1 Authorize return (APQC 10364) | the return authorisation, authorised or refused, and the refund decision |
| 6.2.4.2 Process return and record reason (APQC 20095) | receipt and reason on the authorisation, the condition and disposition of each returned item in a record of its own (EE-615), and the requests to Finance and Supply chain |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a customer asks to return goods (a case of kind request) |
| End state | the return received and refunded, replaced or refused, with its reason |
| Primary output | return-authorisation |
| Outputs | return-authorisation (Stored); decision: refund (Decision); request: refund payment (Request); request: receive stock (Request); returned-item (Stored) |
| Inputs | support-case (function); support-policy (function); sales-order (boundary); product (boundary); relationship (boundary) |
| Controls | support-policy (returns window, refund rule); decision rights (spend-money) |
| Mechanisms | customer service agent (generate, judge); code (store, compute, compile); a person: founder or support lead (decide, person store) |
| Measures | days from request to refund; returns by reason |
| Done conditions | each authorisation cites the order and falls inside the policy's window [code: rule]; each refund is a person's decision, or a rule inside the policy's limit and not a one-way door [code: B6 decision check]; each received return has a reason and a disposition [code: schema decode] |

APQC note (verbatim): "Acquiring returns and identify if the returns are scraped or salvaged."

### 6.2.5 Report incidents and risks to regulatory bodies (APQC 12840)

Definition: When a case, a return or a recall shows an incident or risk a regulator or another stakeholder must hear of, compiles the report and asks Risk and compliance, which owns filings, to file it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a case or recall meets an obligation to report |
| End state | a report compiled and a filing request raised before the obligation's deadline |
| Primary output | incident report |
| Outputs | incident report (Compiled); request: file report (Request); request: notify stakeholders (Request); request (Stored) |
| Inputs | support-case (function); recall (function); obligation (boundary); risk (boundary); product (boundary) |
| Controls | the obligation to report and its deadline; decision rights (legal-or-terms) |
| Mechanisms | code (store, compute, compile); customer service agent (generate, judge); a person: founder or support lead (decide, person store) |
| Measures | reports filed on time |
| Done conditions | each reportable incident has a filing request before its deadline [code: deadline check]; the report cites the cases it covers [code: reference check] |

APQC note (verbatim): "Notifying all stakeholders, legal, and industry regulatory bodies of the incidents and risks related to a return or recall, if needed."
