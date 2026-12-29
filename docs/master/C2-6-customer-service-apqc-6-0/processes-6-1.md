# Customer service: the processes of 6.1 Develop customer service strategy

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 6.1.1 Define customer service requirements across the enterprise (APQC 20086)

Definition: Says what customers in each segment need and expect from support, and the behaviours, skills and policies the business needs to give it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the customer service intake after the first paying customer, or a change to the customer experience strategy |
| End state | the requirements section of the support policy accepted by a person |
| Primary output | support-policy |
| Outputs | support-policy (Stored) |
| Inputs | customer-experience-strategy (boundary, document); stakeholder-profile (boundary); segment (boundary); support-case (function); product (boundary); obligation (boundary) |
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
| Inputs | support-policy (own); customer-experience-strategy (boundary, document); stakeholder-profile (boundary); marketing-brand (boundary) |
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
