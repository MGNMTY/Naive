# Customer service: the processes of 6.5 Evaluate customer service operations and customer satisfaction

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 6.5.1 Measure customer satisfaction with customer problems, requests, and inquiries handling (APQC 10401)

Definition: Measures how satisfied customers are with how their questions, problems and requests were handled, finds the questions that repeat, files one decision per frequent cluster, and routes the choice to the function that owns it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 6.5.1.1 Solicit customer feedback on customer service experience (APQC 11687) | the survey on handling, and its responses |
| 6.5.1.2 Analyze customer service data and identify improvement opportunities (APQC 11688) | computed satisfaction; the question clusters' frequency per channel, product and window, against the share and floor a person set; one decision filed by code for each cluster that crosses the line, with candidates help article, bug or capability, and blog post |
| 6.5.1.3 Provide customer feedback to product management on customer service experience (APQC 18126) | the routing of the decided choice: a request to Products (bug or capability) or Marketing and sales (blog post); a help article choice starts a 6.2.2.4 run in this function |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a case closes, the review window rolls, or a cluster crosses the line |
| End state | satisfaction computed, every frequent cluster with one open or closed decision this round, every decided choice routed |
| Primary output | handling-satisfaction |
| Outputs | survey (Stored); survey-response (Stored); handling-satisfaction (Computed); question-cluster (Computed); decision: answer cluster (Decision); request: answer cluster (Request); metric-reading (Stored); decision-record (Stored); request (Stored) |
| Inputs | support-case (function); survey-response (function); support-policy (function); knowledge-article (boundary); product (boundary); relationship (boundary); metric (boundary); decision-record (function) |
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
| Outputs | survey (Stored); survey-response (Stored); consent (Stored); complaint-satisfaction (Computed); question-cluster (Computed); decision: answer cluster (Decision); metric-reading (Stored); decision-record (Stored) |
| Inputs | support-case (function); survey-response (function); support-policy (function); complaint-analysis (computed); metric (boundary) |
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
| Outputs | survey (Stored); survey-response (Stored); product-satisfaction (Computed); request: product feedback (Request); metric-reading (Stored); request (Stored) |
| Inputs | survey-response (function); support-case (function); product (boundary); bug (boundary); relationship (boundary); metric (boundary) |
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
| Outputs | survey (Stored); survey-response (Stored); warranty-performance (Computed); warranty report (Compiled); decision: warranty change (Decision); support-case (Stored); metric-reading (Stored); decision-record (Stored) |
| Inputs | support-case (function); survey-response (function); product (boundary); supplier (boundary); decision-record (function); sales-order (boundary); metric (boundary) |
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
| Outputs | recall-performance (Computed); metric-reading (Stored); request (Stored) |
| Inputs | recall (function); recall-effectiveness (computed); support-case (function); metric (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile); customer service agent (generate, judge) |
| Measures | recalls reviewed |
| Done conditions | each closed recall has a computed review [code: count] |

APQC note (verbatim): "Reviewing customer service feedback to identify areas in which improvements can be made. Engage with management to discuss issues."
