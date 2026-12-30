# Customer service: the processes of 6.4 Manage product recalls and regulatory audits

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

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
| Outputs | recall report (Compiled); request: file report (Request); request (Stored) |
| Inputs | recall (own); obligation (boundary); risk (boundary) |
| Controls | the obligation and its deadline |
| Mechanisms | code (store, compute, compile); customer service agent (generate, judge); a person: founder or support lead (decide, person store) |
| Measures | reports filed on time |
| Done conditions | each owed report has a filing request before its deadline [code: deadline check] |

APQC note (verbatim): "Creating and delivering reports to regulatory agencies to provide details about handling product recalls."

### 6.4.5 Monitor and audit recall effectiveness (APQC 20115)

Definition: Watches how well the recall is working: units remedied against units affected, holders reached, and returns that came back. Each holder of recalled units has a record of its own (EE-615). (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period passes while a recall is open |
| End state | effectiveness computed and the remedied count current |
| Primary output | recall-effectiveness |
| Outputs | recall-effectiveness (Computed); recall (Stored); recall-holder (Stored) |
| Inputs | recall (own); support-case (function); return-authorisation (function); sales-order (boundary); recall-holder (function) |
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
