# Customer service: the element tree, definitions and processes

Up: [the Customer service view](README.md)

Re-derived on 2026-12-15 under the metamodel. Our definitions are marked (drafted, person confirms). APQC's text is kept word for word as a reference note. PCF 8.0 has five process groups in 6.0 and 26 processes; 11 of them have activities (49), and five activities have tasks, which the activity rows cover. No element is added.

## 1. The tree

```mermaid
flowchart TB
  V[0 Venture]
  V --> S[6.0 Manage Customer Service]
  S --> G61["6.1 Develop customer service strategy"]
  G61 --> P611["6.1.1 Define customer service requirements across the enterprise"]
  G61 --> P612["6.1.2 Define customer service experience"]
  G61 --> P613["6.1.3 Define and manage customer service channel strategy"]
  G61 --> P614["6.1.4 Define customer service policies and procedures"]
  G61 --> P615["6.1.5 Establish target service level for each customer segment"]
  G61 --> P616["6.1.6 Identify and define customer service strategy integrations"]
  S --> G62["6.2 Plan and manage customer service contacts"]
  G62 --> P621["6.2.1 Plan and manage customer service work force"]
  G62 --> P622["6.2.2 Manage customer service problems, requests, and inquiries"]
  G62 --> P623["6.2.3 Manage customer complaints"]
  G62 --> P624["6.2.4 Process returns"]
  G62 --> P625["6.2.5 Report incidents and risks to regulatory bodies"]
  S --> G63["6.3 Service products after sales"]
  G63 --> P631["6.3.1 Register products"]
  G63 --> P632["6.3.2 Process warranty claims"]
  G63 --> P633["6.3.3 Manage supplier recovery"]
  G63 --> P634["6.3.4 Service products"]
  S --> G64["6.4 Manage product recalls and regulatory audits"]
  G64 --> P641["6.4.1 Initiate recall"]
  G64 --> P642["6.4.2 Assess the likelihood and consequences of occurrence of any hazards"]
  G64 --> P643["6.4.3 Manage recall related communications"]
  G64 --> P644["6.4.4 Submit regulatory reports"]
  G64 --> P645["6.4.5 Monitor and audit recall effectiveness"]
  G64 --> P646["6.4.6 Manage recall termination"]
  S --> G65["6.5 Evaluate customer service operations and customer satisfaction"]
  G65 --> P651["6.5.1 Measure customer satisfaction with customer problems, requests, and inquiries handling"]
  G65 --> P652["6.5.2 Measure customer satisfaction with customer- complaint handling and resolution"]
  G65 --> P653["6.5.3 Measure customer satisfaction with products and services"]
  G65 --> P654["6.5.4 Evaluate and manage warranty performance"]
  G65 --> P655["6.5.5 Evaluate recall performance"]
```

5 process groups, 26 processes, 49 activities (0 amendments). Activity rows name only what each adds.

## 2. Level 1 and level 2: definitions and children

### 6.0 Manage Customer Service (APQC 20085)

Definition: Customer service looks after customers once they have bought: it sets how support works, answers every question, problem, request and complaint that arrives on its channels, services products after the sale, runs recalls, and measures how satisfied customers are. It is the only writer of answers customers read. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 6.1 Develop customer service strategy | the support policy: requirements, experience, channels, procedures, service level targets per segment and how support works with other functions |
| 6.2 Plan and manage customer service contacts | the handling of each contact: the support case, the reply, the help article it cites or captures, returns, and reports owed to regulators |
| 6.3 Service products after sales | after-sales service: product registration, warranty claims, supplier recovery and servicing products for individual customers |
| 6.4 Manage product recalls and regulatory audits | the recall, from the decision to start it to the decision to end it, with its notices and regulatory reports |
| 6.5 Evaluate customer service operations and customer satisfaction | customer surveys and the measures computed from them and from cases, and the frequent-questions loop that turns repeated questions into answers |

APQC note (verbatim): "Managing interactions with current customers after the delivery of products and services. This includes developing and planning customer service practices with a focus on handling inquiries after sales, feedback, warranties, recalls, and other related processes."

### 6.1 Develop customer service strategy (APQC 10378)

Definition: Decides how the business supports its customers and writes it down as the support policy: what each segment needs, how a contact should go, which channels are open, the rules for complaints, refunds, warranties and returns, the targets per segment, and how support works with the other functions. Owns the customer service strategy master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 6.1.1 Define customer service requirements across the enterprise | the requirements per customer segment, and the behaviours, skills and policies support needs |
| 6.1.2 Define customer service experience | how a contact should go, from first reply to close, tied to the targets |
| 6.1.3 Define and manage customer service channel strategy | the channels customers use to reach support, with who may start and a response target on each (Customer service's channel policy, C5) |
| 6.1.4 Define customer service policies and procedures | the procedures: complaints, refunds and credits, returns, warranty terms and claim codes, escalation, record keeping, and the frequent-questions line |
| 6.1.5 Establish target service level for each customer segment | first response and resolution targets per segment and channel: the support service's own service level (E2 split by service) |
| 6.1.6 Identify and define customer service strategy integrations | how support works with Marketing and sales, Products and the other functions, with a request to each |

APQC note (verbatim): "Defining a plan that removes customer obstacles by gathering operational insight and competitive insight, as well as improving soft skills and forward resolution for employees. Develop customer segmentation. Define rules and regulations for customer service. Establish service levels for customers."

### 6.2 Plan and manage customer service contacts (APQC 10379)

Definition: Handles every contact: plans the team for the volume, opens a case for each customer request that arrives on a support channel, analyzes and routes it, answers it with a cited or newly captured help article, handles complaints and returns, and compiles what a regulator must hear. Owns the customer service contacts master record (help articles) and the return authorisations. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 6.2.1 Plan and manage customer service work force | a computed contact forecast and utilization, a request to Human capital for the schedule, and quality scores on sampled cases |
| 6.2.2 Manage customer service problems, requests, and inquiries | the support case for each question, problem or request, the reply, and the help article (KCS solve loop) |
| 6.2.3 Manage customer complaints | the complaint case, the redress decision and the computed complaint analysis |
| 6.2.4 Process returns | the return authorisation and the refund decision, with requests to Finance and Supply chain |
| 6.2.5 Report incidents and risks to regulatory bodies | a compiled incident report, and a request to Risk and compliance to file it |

APQC note (verbatim): "Planning and administering workforce operations for customer service provision by taking care of customer services requests/inquiries, as well as the complaints."

### 6.3 Service products after sales (APQC 12658)

Definition: Services products after the sale: registers units to customers, settles warranty claims, recovers costs from suppliers and services products for individual customers. Owns the after-sales service master record (product registrations, when a business needs them). (drafted, person confirms)

| Child | What it adds |
|---|---|
| 6.3.1 Register products | the product registration: which customer holds which unit (a dormant need, E5) |
| 6.3.2 Process warranty claims | the warranty claim case from receipt to reconciled close, with the approve or reject decision and the payment decision |
| 6.3.3 Manage supplier recovery | a decision to recover a claim's cost from a supplier, and the request to Supply chain and Finance that carries it out |
| 6.3.4 Service products | the service case for an individual customer, its compiled schedule, and the feedback on it |

APQC note (verbatim): "Assigning post-sales policies and paying claims on purchased products. This is a process that is an administrative function focused on creating rules (claim codes). This group ensures that claims are valid and are processed quickly. As well as to quickly determine responsibility for claim settlement."

### 6.4 Manage product recalls and regulatory audits (APQC 20110)

Definition: Runs each product recall from the decision to start it to the decision to end it: the hazard, the notices to holders and the public, the reports owed to regulators and the effectiveness. Owns the recall records. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 6.4.1 Initiate recall | the decision to start a recall and the recall record |
| 6.4.2 Assess the likelihood and consequences of occurrence of any hazards | the hazard and its severity on the recall, and a request to Risk and compliance to record the risk |
| 6.4.3 Manage recall related communications | the compiled recall notice and the count of holders reached, with a request for the press release |
| 6.4.4 Submit regulatory reports | the compiled recall report and a request to Risk and compliance to file it |
| 6.4.5 Monitor and audit recall effectiveness | the remedied count and the computed recall effectiveness |
| 6.4.6 Manage recall termination | the decision to end the recall, the closing notice and the final report request |

APQC note (verbatim): "Removing defective products from the distribution chain. Participate in audits from watchdog agencies."

### 6.5 Evaluate customer service operations and customer satisfaction (APQC 20595)

Definition: Measures how customers experience support and the products: runs customer surveys, computes satisfaction from responses and cases, finds questions and complaints that repeat, files one decision per repeat, routes the choice, and evaluates warranty and recall performance. Every measure here is computed; surveys and responses are the stored evidence. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 6.5.1 Measure customer satisfaction with customer problems, requests, and inquiries handling | satisfaction with handling, the question clusters, the decision on each frequent cluster, and the routing of the choice |
| 6.5.2 Measure customer satisfaction with customer- complaint handling and resolution | satisfaction with complaint handling, and the common complaints as clusters in the same loop |
| 6.5.3 Measure customer satisfaction with products and services | satisfaction with products and services, and the feedback requests to Products, Marketing and sales and Supply chain |
| 6.5.4 Evaluate and manage warranty performance | computed warranty performance, the warranty report, decisions to change warranty terms, and fraud findings on claims |
| 6.5.5 Evaluate recall performance | computed recall performance |

APQC note (verbatim): "Calculating and assessing the operational activities of the customer service function. Evaluation is achieved through the customer requests/inquiries handling process, the customer complaint handling process, and product and services quality. Examine activities to ensure high levels of customer service."

## 3. Level 3: the processes

Outputs are typed per B4: Stored, Computed or Compiled; a Decision is a B6 node and a Request a B8 node. Input sources: own (this process group owns it), function (another Customer service group owns it, or 6.0 owns it, handed down by 6.0), boundary (another function owns it, declared at 6.0), venture, computed. Every done condition counts toward a verified outcome only when code checked it and left evidence (B11).

### 6.1.1 Define customer service requirements across the enterprise (APQC 20086)

Definition: Says what customers in each segment need and expect from support, and the behaviours, skills and policies the business needs to give it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the customer service intake after the first paying customer, or a change to the customer experience strategy |
| End state | the requirements section of the support policy accepted by a person |
| Primary output | support-policy |
| Outputs | support-policy (Stored) |
| Inputs | customer-experience-strategy (boundary); stakeholder-profile (boundary); segment (boundary); support-case (function); product (boundary); obligation (boundary) |
| Controls | venture phase; decision rights |
| Mechanisms | customer service agent (generate, judge); code (store, compute, compile); a person: founder or support lead (decide, person store) |
| Measures | segments with stated requirements |
| Done conditions | each segment the business serves has requirements [code: count against segments]; a person accepted the requirements [person: signed act] |

APQC note (verbatim): "Identifying the customer service requirements across the organization, including the needs and expectations of different customer segments. Additionally this includes defining a set of behaviors, skills, and policies needed to provide customer service effectively across the enterprise."

### 6.1.2 Define customer service experience (APQC 20087)

Definition: Says how a support contact should go, from first reply to close, in the brand's voice, and ties the service level targets to what the team does. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the requirements are accepted, or the brand changes |
| End state | the experience section accepted by a person |
| Primary output | support-policy |
| Outputs | support-policy (Stored) |
| Inputs | support-policy (own); customer-experience-strategy (boundary); stakeholder-profile (boundary); marketing-brand (boundary) |
| Controls | decision rights |
| Mechanisms | customer service agent (generate, judge); a person: founder or support lead (decide, person store) |
| Measures | contact kinds with a defined path |
| Done conditions | each contact kind (question, problem, request, complaint) has a first reply, an escalation and a close [code: schema decode]; a person accepted the experience [person: signed act] |

APQC note (verbatim): "Communicating how customer service interactions are handled including what is expected when engaging the customer. Relate service level expectations to the workforce. Ensure positive customer experience."

### 6.1.3 Define and manage customer service channel strategy (APQC 20088)

Definition: Picks the channels customers use to reach support (email, chat, SMS with consent, a forum), who may start on each and the response target per channel. This is Customer service's channel policy (C5 part 4): the rule (decided 2026-12-14, each function declares its channel policy) gives the channel policy as a section of the function's own record, not a new record type, here the channels section of the support policy. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the experience is accepted, a connection changes, or a channel's volume crosses the forecast |
| End state | the channels section accepted by a person |
| Primary output | support-policy |
| Outputs | support-policy (Stored) |
| Inputs | support-policy (own); connection (boundary); support-case (function); stakeholder-profile (boundary) |
| Controls | the business-wide channel policy (a function's policy may tighten it, never loosen it); consent gates SMS and messaging templates; publication policy for public channels |
| Mechanisms | customer service agent (generate, judge); code (store, compute, compile); a person: founder or support lead (decide, person store) |
| Measures | channels with a live connection; contacts on channels outside the policy |
| Done conditions | every listed channel has a connection or is marked not connected [code: reference check against connections]; the policy only tightens the business-wide policy [code: rule compare]; a person accepted the channels [person: signed act] |

APQC note (verbatim): "Define the channels and communication methods that will be used to deliver customer service, including phone, email, chat, social media, and in-person interactions."

### 6.1.4 Define customer service policies and procedures (APQC 10382)

Definition: Writes the rules for handling contacts: complaints, refunds and credits, returns, warranty terms and claim codes, escalation, record keeping, and the line at which a question counts as frequent. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the experience is accepted, an obligation changes, or a warranty decision from 6.5.4 asks for a change |
| End state | the procedures accepted by a person |
| Primary output | support-policy |
| Outputs | support-policy (Stored) |
| Inputs | support-policy (own); obligation (boundary); support-case (function); warranty-performance (computed) |
| Controls | decision rights; the international complaints handling standard; legal-or-terms and spend-money decision classes |
| Mechanisms | customer service agent (generate, judge); a person: founder or support lead (decide, person store) |
| Measures | procedures reviewed in the year; refunds outside the rule (should be 0) |
| Done conditions | the refund rule names who may approve and a limit [code: schema decode]; the frequent line has a share and an absolute floor [code: schema decode]; a person accepted the procedures (public-commitment) [person: signed act] |

APQC note (verbatim): "Develop policies and procedures for delivering customer service, including handling customer complaints, resolving issues, and maintaining customer records."

### 6.1.5 Establish target service level for each customer segment (APQC 10383)

Definition: Sets first response and resolution targets for each customer segment and channel, from a benchmark or a measured baseline. These are the support service's own service level (E2 split by service); the promise for a delivered service stays with Service delivery. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a segment is added, the channels change, or a period's results miss the targets |
| End state | targets accepted for every segment and channel |
| Primary output | support-policy |
| Outputs | support-policy (Stored) |
| Inputs | support-policy (own); segment (boundary); support-case (function) |
| Controls | decision rights; public-commitment |
| Mechanisms | customer service agent (generate, judge); code (store, compute, compile); a person: founder or support lead (decide, person store) |
| Measures | segment and channel pairs with targets; share of cases inside target |
| Done conditions | every segment and channel pair has both targets [code: count]; each target cites a benchmark or a baseline [code: reference check]; a person accepted the targets [person: signed act] |

APQC note (verbatim): "Determining and implementing levels for customer services. Benchmark certain customer service practices, and base customer level services on those benchmarks. Create a service level agreement, which is an agreement designed to create a common understanding about services, priorities, and responsibilities."

### 6.1.6 Identify and define customer service strategy integrations (APQC 21707)

Definition: Says how support works with Marketing and sales, Products and the other functions: what each sends to the other, and by which request. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the policy is first accepted, or a function changes what it needs from support |
| End state | each integration named and a request raised to each function |
| Primary output | support-policy |
| Outputs | support-policy (Stored); request: agree integration (Request) |
| Inputs | support-policy (own); connection (boundary); product (boundary) |
| Controls | decision rights |
| Mechanisms | customer service agent (generate, judge); code (store, compute, compile); a person: founder or support lead (decide, person store) |
| Measures | integrations with an accepted request |
| Done conditions | each integration names the owner of the record type it sends to (T8) [code: owner lookup]; a person accepted the integrations [person: signed act] |

APQC note (verbatim): "Define how the customer service strategy will integrate with other departments like marketing, sales, and product development to ensure a seamless customer experience."

### 6.2.1 Plan and manage customer service work force (APQC 10387)

Definition: Plans the support team (people and digital workers) against the forecast volume, asks Human capital for the schedule, tracks utilization and scores the quality of sampled contacts. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 6.2.1.1 Forecast volume of customer service contacts (APQC 10390) | the computed contact forecast per channel and period |
| 6.2.1.2 Schedule customer service workforce (APQC 10391) | a request to Human capital for the shift schedule |
| 6.2.1.3 Track work force utilization (APQC 10392) | computed utilization of the team |
| 6.2.1.4 Monitor and evaluate quality of customer interactions with customer service representatives (APQC 10393) | a quality score on each sampled case, with its rubric (judge) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period starts, or the forecast moves past capacity |
| End state | the forecast computed, a schedule request raised when needed, sampled cases scored |
| Primary output | contact-forecast |
| Outputs | contact-forecast (Computed); workforce-utilization (Computed); support-case (Stored); request: staff schedule (Request) |
| Inputs | support-case (function); support-policy (function); team-plan (boundary); product (boundary) |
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
| Outputs | support-case (Stored); help-article (Stored); reply (Compiled); request: route to owner (Request); request: file bug (Request); request: open opportunity (Request) |
| Inputs | request (venture); activity (venture); support-policy (function); product (boundary); bug (boundary); help-article (own); knowledge-article (boundary); question-cluster (computed); relationship (boundary) |
| Controls | support-policy (targets, escalation, reasons); consent, checked at intent and at delivery (C5); publication policy for public answers |
| Mechanisms | customer service agent (generate, judge); code (store, compute, compile); a person: founder or support lead (decide, person store) |
| Measures | first response time against target; share of replies citing an article (reuse); repeat contacts |
| Done conditions | each request node is linked to a case [code: reference check]; each reply cites an approved article or is marked new [code: citation check]; a request is answered only by our reply in its own conversation [code: C5 AnsweredInItsConversation]; a reply that commits the business was approved by a person [code: gate] |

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
| Outputs | support-case (Stored); decision: redress (Decision); reply (Compiled); help-article (Stored); complaint-analysis (Computed); request: pay redress (Request); request: file bug (Request) |
| Inputs | request (venture); activity (venture); support-policy (function); product (boundary); bug (boundary); obligation (boundary); risk (boundary); help-article (own); relationship (boundary) |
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
| 6.2.4.2 Process return and record reason (APQC 20095) | receipt, reason and disposition on the authorisation, and the requests to Finance and Supply chain |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a customer asks to return goods (a case of kind request) |
| End state | the return received and refunded, replaced or refused, with its reason |
| Primary output | return-authorisation |
| Outputs | return-authorisation (Stored); decision: refund (Decision); request: refund payment (Request); request: receive stock (Request) |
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
| Outputs | incident report (Compiled); request: file report (Request); request: notify stakeholders (Request) |
| Inputs | support-case (function); recall (function); obligation (boundary); risk (boundary); product (boundary) |
| Controls | the obligation to report and its deadline; decision rights (legal-or-terms) |
| Mechanisms | code (store, compute, compile); customer service agent (generate, judge); a person: founder or support lead (decide, person store) |
| Measures | reports filed on time |
| Done conditions | each reportable incident has a filing request before its deadline [code: deadline check]; the report cites the cases it covers [code: reference check] |

APQC note (verbatim): "Notifying all stakeholders, legal, and industry regulatory bodies of the incidents and risks related to a return or recall, if needed."

### 6.3.1 Register products (APQC 20605)

Definition: Records which customer holds which unit, so warranty claims and recalls can find the holder. A business that sells no registrable units does not run it. The rule (delete by default, no type until a business needs it) gives no record type now: product registration is listed as a dormant need, and the contract below is what 6.3.1 writes once a business raises it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a registrable unit is sold, or a customer registers one |
| End state | the registration recorded |
| Primary output | product-registration |
| Outputs | product-registration (Stored) |
| Inputs | product (boundary); sales-order (boundary); relationship (boundary) |
| Controls | consent for contact about the unit |
| Mechanisms | code (store, compute, compile); customer service agent (generate, judge) |
| Measures | sold units registered |
| Done conditions | each registration names a customer, a product and a unit identifier [code: schema decode] |

APQC note (verbatim): "Filing product registrations."

### 6.3.2 Process warranty claims (APQC 12669)

Definition: Settles warranty claims: receives and validates each claim against the warranty terms, investigates the issue, names the responsible party, approves or rejects, tells the customer, authorizes payment, closes and reconciles. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 6.3.2.1 Receive warranty claim (APQC 20096) | a warranty claim case (kind warranty) |
| 6.3.2.2 Validate warranty claim (APQC 12671) | validation against the warranty terms in the support policy (code) |
| 6.3.2.3 Investigate warranty issues (APQC 20097) | the issue, root cause and corrective recommendation on the case, with requests for field service and the defective part |
| 6.3.2.4 Determine responsible party (APQC 20101) | the responsible party on the case |
| 6.3.2.5 Manage pre-authorizations (APQC 20102) | pre-authorization on the case, within the policy's limit |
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
| Outputs | support-case (Stored); decision: approve or reject claim (Decision); decision: authorize payment (Decision); reply (Compiled); request: pay claim (Request); request: field service and part (Request); request: corrective action (Request) |
| Inputs | support-policy (function); product (boundary); sales-order (boundary); product-registration (own); supplier (boundary); obligation (boundary); bug (boundary); payment (boundary); relationship (boundary) |
| Controls | support-policy (warranty terms, claim codes, limits); decision rights (spend-money) |
| Mechanisms | customer service agent (generate, judge); code (store, compute, compile); a person: founder or support lead (decide, person store) |
| Measures | claims processed automatically; days from claim to close; claims per million of revenue |
| Done conditions | each claim was validated by the rule before its decision [code: timeline order]; each approval or rejection is a person's act, or a rule inside the policy's limit and not a one-way door [code: B6 decision check]; each payment decision has a request to Finance [code: request node exists]; each closed claim reconciles to a payment or a rejection [code: reference check] |

APQC note (verbatim): "Identifying, investigating, and processes warranty claims. This process includes: receipt and validation of a warranty claim; definition and diagnosis /root cause analysis of an issue and recommendation for corrective action; the determination of responsibility for settlement of the claim; the transaction being approved or denied; and the originator being notified and payment authorized. In the case of a recurring event, further investigation (definition and diagnosis or root cause analysis) is performed, and a recommendation for corrective action is made and implemented in production/design. It ends when the claim is closed."

### 6.3.3 Manage supplier recovery (APQC 20106)

Definition: Recovers the cost of a claim from the supplier responsible: decides to pursue it and asks Supply chain, which holds the supplier relationship, and Finance to carry it out. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 6.3.3.1 Create supplier recovery claims (APQC 20107) | the decision to raise a recovery claim, from the investigation result |
| 6.3.3.2 Negotiate recoveries with suppliers (APQC 20108) | the request to Supply chain to negotiate the recovery and arrange the return of parts |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a claim's investigation names a supplier as responsible |
| End state | a decision taken and, if pursued, a recovery request accepted |
| Primary output | request: recover cost |
| Outputs | decision: pursue recovery (Decision); request: recover cost (Request) |
| Inputs | support-case (function); supplier (boundary); purchase-order (boundary); recall (function) |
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
| Outputs | support-case (Stored); service schedule (Compiled); service-quality (Computed); survey (Stored); survey-response (Stored); request: service resources (Request) |
| Inputs | support-policy (function); product (boundary); service-offer (boundary); service-engagement (boundary); team-plan (boundary); relationship (boundary) |
| Controls | support-policy; decision rights (spend-money for parts) |
| Mechanisms | customer service agent (generate, judge); code (store, compute, compile); a person: founder or support lead (decide, person store) |
| Measures | first-time fix rate; days from request to service |
| Done conditions | each service case is scheduled before dispatch [code: reference check]; each completed case was offered feedback [code: count]; each failed service has a cause [code: schema decode] |

APQC note (verbatim): "Validating specific service requirements for individual customers. Determine and schedule resource to fulfill these requirements. Provide service to specific individual customers. Ensure the quality of service delivery."

### 6.4.1 Initiate recall (APQC 20111)

Definition: Decides to start a recall of a defective product and opens the recall record, asking Supply chain to stop distribution and Risk and compliance to record the risk. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | cases, bugs or a regulator show a hazard in units customers hold |
| End state | a person's decision taken; if a recall starts, the recall record opened |
| Primary output | recall |
| Outputs | decision: start recall (Decision); recall (Stored); request: stop distribution (Request) |
| Inputs | support-case (function); product (boundary); bug (boundary); risk (boundary); obligation (boundary); sales-order (boundary) |
| Controls | decision rights (public-commitment) |
| Mechanisms | customer service agent (generate, judge); a person: founder or support lead (decide, person store) |
| Measures | days from first signal to decision |
| Done conditions | the recall cites the decision that started it [code: reference check]; the decision is a person's signed act [code: B6 decision check] |

APQC note (verbatim): "Commencing the removal process of defective products."

### 6.4.2 Assess the likelihood and consequences of occurrence of any hazards (APQC 20112)

Definition: Assesses each hazard: how likely it is and how bad, on the scale of the international consumer product safety standard, and asks Risk and compliance to record the risk. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a recall is opened, or new evidence on its hazard arrives |
| End state | hazard and severity recorded on the recall with evidence |
| Primary output | recall |
| Outputs | recall (Stored); request: record risk (Request) |
| Inputs | recall (own); product (boundary); bug (boundary); risk (boundary); support-case (function) |
| Controls | risk assessment under the international consumer product safety standard |
| Mechanisms | customer service agent (generate, judge); code (store, compute, compile) |
| Measures | hazards assessed within a day |
| Done conditions | severity is set on the scale with evidence [code: schema decode] |

APQC note (verbatim): "Performing risk analysis. Identify all dangers, evaluate how probable they are, and what kinds of negative results or adverse side effect they carry."

### 6.4.3 Manage recall related communications (APQC 20113)

Definition: Tells holders and the public about the recall: compiles the notice, sends it to each reachable holder through the support channels, and asks External relationships for the press release. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the hazard is assessed |
| End state | every reachable holder sent the notice, the public notice issued |
| Primary output | recall notice |
| Outputs | recall notice (Compiled); recall (Stored); request: press release (Request) |
| Inputs | recall (own); product-registration (function); sales-order (boundary); marketing-brand (boundary); relationship (boundary) |
| Controls | publication policy (a person approves every public notice); consent, except where a safety notice is owed by law |
| Mechanisms | customer service agent (generate, judge); code (store, compute, compile); a person: founder or support lead (decide, person store) |
| Measures | share of holders reached |
| Done conditions | the notice passed the publication gate [code: publication gate]; every reachable holder has a delivery [code: count against holders] |

APQC note (verbatim): "Handling communications that are related to product recalls."

### 6.4.4 Submit regulatory reports (APQC 20114)

Definition: Compiles the reports a regulator is owed about the recall and asks Risk and compliance to file them. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an obligation names a report and its date |
| End state | each owed report compiled and a filing request raised before its deadline |
| Primary output | recall report |
| Outputs | recall report (Compiled); request: file report (Request) |
| Inputs | recall (own); obligation (boundary); risk (boundary) |
| Controls | the obligation and its deadline |
| Mechanisms | code (store, compute, compile); customer service agent (generate, judge); a person: founder or support lead (decide, person store) |
| Measures | reports filed on time |
| Done conditions | each owed report has a filing request before its deadline [code: deadline check] |

APQC note (verbatim): "Creating and delivering reports to regulatory agencies to provide details about handling product recalls."

### 6.4.5 Monitor and audit recall effectiveness (APQC 20115)

Definition: Watches how well the recall is working: units remedied against units affected, holders reached, and returns that came back. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period passes while a recall is open |
| End state | effectiveness computed and the remedied count current |
| Primary output | recall-effectiveness |
| Outputs | recall-effectiveness (Computed); recall (Stored) |
| Inputs | recall (own); support-case (function); return-authorisation (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile); customer service agent (generate, judge) |
| Measures | units remedied as a share of units affected |
| Done conditions | effectiveness is computed each period while the recall is open [code: count] |

APQC note (verbatim): "Analyzing the effectiveness of product recalls."

### 6.4.6 Manage recall termination (APQC 20116)

Definition: Ends the recall when a person decides it has done its work: closes the record, issues the closing notice and asks for the final report and press release. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | effectiveness reaches the line the start decision set, or the regulator closes it |
| End state | a person's decision to end, the recall closed, the final notice and report requested |
| Primary output | decision: end recall |
| Outputs | decision: end recall (Decision); recall (Stored); recall notice (Compiled); request: file report (Request); request: press release (Request) |
| Inputs | recall (own); recall-effectiveness (computed); obligation (boundary) |
| Controls | decision rights (public-commitment, legal-or-terms) |
| Mechanisms | customer service agent (generate, judge); a person: founder or support lead (decide, person store) |
| Measures | days from line reached to close |
| Done conditions | the end is a person's decision citing the effectiveness [code: B6 decision check] |

APQC note (verbatim): "Ending product recalls, communicating to the public and filing reports."

### 6.5.1 Measure customer satisfaction with customer problems, requests, and inquiries handling (APQC 10401)

Definition: Measures how satisfied customers are with how their questions, problems and requests were handled, finds the questions that repeat, files one decision per frequent cluster, and routes the choice to the function that owns it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 6.5.1.1 Solicit customer feedback on customer service experience (APQC 11687) | the survey on handling, and its responses |
| 6.5.1.2 Analyze customer service data and identify improvement opportunities (APQC 11688) | computed satisfaction; the question clusters' frequency per channel, product and window, against the share and floor a person set; one decision filed by code for each cluster that crosses the line, with candidates help article, bug or capability, and blog post |
| 6.5.1.3 Provide customer feedback to product management on customer service experience (APQC 18126) | the routing of the decided choice: a request to Products (bug or capability) or Marketing and sales (blog post); a help article choice starts a 6.2.2.4 run in this function |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a case closes, the review window rolls (today's weekly-contact-review), or a cluster crosses the line |
| End state | satisfaction computed, every frequent cluster with one open or closed decision this round, every decided choice routed |
| Primary output | handling-satisfaction |
| Outputs | survey (Stored); survey-response (Stored); handling-satisfaction (Computed); question-cluster (Computed); decision: answer cluster (Decision); request: answer cluster (Request) |
| Inputs | support-case (function); survey-response (function); support-policy (function); help-article (function); product (boundary); relationship (boundary) |
| Controls | the frequent line in the support policy (a person sets it); one decision per cluster per round (QuestionCluster.tla); publication policy for public output |
| Mechanisms | code (store, compute, compile); customer service agent (generate, judge); a person: founder or support lead (decide, person store) |
| Measures | satisfaction with handling; clusters answered; article reuse |
| Done conditions | each frequent cluster has exactly one decision per round [code: QuestionCluster RaiseAgain invariant]; a cluster is answered only when its decision is closed and this round's article is approved [code: QuestionCluster StaleAnswer invariant]; only a person decides the cluster's choice [code: QuestionCluster AgentDecides invariant]; satisfaction is computed from responses, never stored [code: B4 derivation] |

APQC note (verbatim): "Calculating satisfaction levels of customers by effectively evaluating the process of handling requests/inquiries of customers. Effectively calculate the performance of customer-requests/inquiries handling and resolution. Obtain information regarding requests/inquiries handling and resolution through customer feedback. Use it to explore new ideas and opportunities for enhanced customer requests/inquiries handling and resolution process."

### 6.5.2 Measure customer satisfaction with customer- complaint handling and resolution (APQC 10402)

Definition: Measures how satisfied customers are with how their complaints were handled, analyzes complaint data, and finds the complaints that repeat, through the same cluster loop as questions. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 6.5.2.1 Solicit customer feedback on complaint handling and resolution (APQC 11236) | the survey on complaint handling, and its responses |
| 6.5.2.2 Analyze customer complaint data and identify improvement opportunities (APQC 11237) | computed satisfaction with complaint handling, by speed, accuracy, courtesy and the other APQC categories |
| 6.5.2.3 Identify common customer complaints (APQC 11689) | complaint clusters and one decision per frequent cluster (routed by 6.5.1.3) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a complaint closes, or the review window rolls |
| End state | satisfaction computed and every frequent complaint cluster with a decision |
| Primary output | complaint-satisfaction |
| Outputs | survey (Stored); survey-response (Stored); complaint-satisfaction (Computed); question-cluster (Computed); decision: answer cluster (Decision) |
| Inputs | support-case (function); survey-response (function); support-policy (function); complaint-analysis (computed) |
| Controls | the frequent line in the support policy; one decision per cluster per round |
| Mechanisms | code (store, compute, compile); customer service agent (generate, judge); a person: founder or support lead (decide, person store) |
| Measures | satisfaction with complaint handling; retained complainants |
| Done conditions | each frequent complaint cluster has exactly one decision per round [code: QuestionCluster RaiseAgain invariant]; satisfaction is computed from responses, never stored [code: B4 derivation] |

APQC note (verbatim): "Measuring the satisfaction level of customers as pertains to how their complaints are handled and resolved. This process element requires the organization to estimate the customers level of fulfillment with the process reconciling their complaints and towards the objective of ensuring customer retention. The feedback received can be used to develop concepts for new opportunities to boost the level of customer satisfaction."

### 6.5.3 Measure customer satisfaction with products and services (APQC 10403)

Definition: Measures how satisfied customers are with the products and services after the sale, with the effect of promotions and with the channels they used, and sends what it finds to the teams that can act on it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 6.5.3.1 Gather and solicit post-sale customer feedback on products and services (APQC 11238) | the post-sale survey and its responses |
| 6.5.3.2 Solicit post-sale customer feedback on ad effectiveness (APQC 11239) | the survey on promotions and its responses (results go to Marketing and sales by 6.5.3.5) |
| 6.5.3.3 Solicit customer feedback on cross-channel experience (APQC 20117) | the cross-channel survey and its responses |
| 6.5.3.4 Analyze product and service satisfaction data and identify improvement opportunities (APQC 11240) | computed satisfaction with products and services |
| 6.5.3.5 Provide feedback and insights to appropriate teams (product design/development, marketing, manufacturing) (APQC 11241) | requests to Products, Marketing and sales and Supply chain with the findings |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a sale passes the survey delay, or the review window rolls |
| End state | satisfaction computed and a request raised for each finding |
| Primary output | product-satisfaction |
| Outputs | survey (Stored); survey-response (Stored); product-satisfaction (Computed); request: product feedback (Request) |
| Inputs | survey-response (function); support-case (function); product (boundary); bug (boundary); relationship (boundary) |
| Controls | consent for surveys; publication policy for quoted reviews |
| Mechanisms | code (store, compute, compile); customer service agent (generate, judge); a person: founder or support lead (decide, person store) |
| Measures | satisfaction with products; findings acted on |
| Done conditions | each finding cites the responses or cases it comes from [code: reference check]; each finding has a request to the owning function [code: request node exists] |

APQC note (verbatim): "Calculating satisfaction levels of customers with products/services. Obtain customer feedback on products/services, as well as the effectiveness of the advertising campaigns. Examine this information to reach meaningful conclusions, which could then be used to enhance the customer service operations."

### 6.5.4 Evaluate and manage warranty performance (APQC 12672)

Definition: Evaluates warranties: how satisfied customers are with claims, what warranties cost, where they can be improved or dropped, and which claims look fraudulent. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 6.5.4.1 Measure customer satisfaction with warranty handling and resolution (APQC 20118) | the survey on warranty handling, and its responses |
| 6.5.4.2 Monitor and report on warranty management metrics (APQC 12676) | computed warranty metrics and the compiled warranty report |
| 6.5.4.3 Identify improvement opportunities (APQC 20119) | a decision to change warranty terms (carried out by a 6.1.4 run) |
| 6.5.4.4 Identify opportunities to eliminate warranty waste (APQC 12674) | a decision to drop unused warranties (carried out by a 6.1.4 run) |
| 6.5.4.5 Investigate fraudulent claims (APQC 20120) | a fraud finding on each doubtful claim, for a person to decide |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period ends, or a claim fails a fraud rule |
| End state | metrics computed, report compiled, decisions taken on proposed changes |
| Primary output | warranty-performance |
| Outputs | survey (Stored); survey-response (Stored); warranty-performance (Computed); warranty report (Compiled); decision: warranty change (Decision); support-case (Stored) |
| Inputs | support-case (function); survey-response (function); product (boundary); supplier (boundary) |
| Controls | decision rights |
| Mechanisms | code (store, compute, compile); customer service agent (generate, judge); a person: founder or support lead (decide, person store) |
| Measures | warranty claims rate; warranty cost forecast accuracy |
| Done conditions | metrics are computed from cases, never stored [code: B4 derivation]; each fraud finding goes to a person before any refusal [code: B6 decision check] |

APQC note (verbatim): "Assessing the cost and effectiveness of warranties."

### 6.5.5 Evaluate recall performance (APQC 20121)

Definition: Reviews how each recall performed, to improve the next one. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a recall closes |
| End state | recall performance computed |
| Primary output | recall-performance |
| Outputs | recall-performance (Computed) |
| Inputs | recall (function); recall-effectiveness (computed); support-case (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile); customer service agent (generate, judge) |
| Measures | recalls reviewed |
| Done conditions | each closed recall has a computed review [code: count] |

APQC note (verbatim): "Reviewing customer service feedback to identify areas in which improvements can be made. Engage with management to discuss issues."

