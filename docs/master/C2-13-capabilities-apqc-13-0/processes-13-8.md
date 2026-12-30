# Capabilities: the processes of 13.8 Develop, manage, and deliver analytics

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 13.8.1 Identify needs from stakeholders (APQC 21459)

Definition: Writes down, before any analysis, the question a stakeholder needs answered and by when, and proposes the project that answers it. (drafted, person confirms)

APQC has no activities under this process; the process itself is the writer of its outputs.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a stakeholder asks a question that the records cannot answer directly |
| End state | the question in one sentence with a date, on a proposed project |
| Primary output | project |
| Outputs | project (Stored); project-stakeholder-register (Stored); decision-record (Stored: analytics question) |
| Inputs | goal (boundary); strategic-initiative (boundary); bet (boundary) |
| Controls | none |
| Mechanisms | capabilities agent (generate, judge); founder (decide, person store) |
| Measures | questions answered by their date |
| Done conditions | the decision holds one question and the project a date [code: schema decode] |

APQC note (verbatim): "Gathering information from stakeholders prior to conducting analytics."

### 13.8.2 Scope analytics project (APQC 21460)

Definition: Sizes the analytics project from the question and the data that exists, and writes the scope on the project. (drafted, person confirms)

APQC has no activities under this process; the process itself is the writer of its outputs.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the analytics project is accepted |
| End state | the scope (in, out, sources, date) on the project |
| Primary output | project |
| Outputs | project (Stored); request (Stored: project risk) |
| Inputs | project (venture); connection (boundary); venture-data-model (boundary) |
| Controls | none |
| Mechanisms | capabilities agent (generate, judge) |
| Measures | projects scoped within a week |
| Done conditions | every source in scope is a connected system or a record type [code: reference check] |

APQC note (verbatim): "Determining the size and scale of the project based upon the collected information and analytics."

### 13.8.3 Develop and manage hypotheses (APQC 20960)

Definition: States the hypotheses the analysis will test; a hypothesis is a bet, so it is asked of Strategy. (drafted, person confirms)

APQC has no activities under this process; the process itself is the writer of its outputs.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the scope is set |
| End state | each hypothesis matches a bet, or a request to add one is raised |
| Primary output | request: add or revise bet |
| Outputs | request (Stored: add or revise bet) |
| Inputs | bet (boundary); pre-registration (boundary) |
| Controls | pre-registration before results are read (Strategy 1.1.2) |
| Mechanisms | capabilities agent (generate, judge); founder (decide, person store) |
| Measures | hypotheses tied to a bet |
| Done conditions | every hypothesis cites a bet or a request [code: reference check] |

APQC note (verbatim): "Creating theories that explain empirical data. Use the hypotheses to guide feature selection in the process of data collection."

### 13.8.4 Collect data (APQC 20961)

Definition: Gathers the data the scope names, only what is needed, from connected systems and records. (drafted, person confirms)

APQC has no activities under this process; the process itself is the writer of its outputs.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the scope is set |
| End state | a data set on record, made from the named sources |
| Primary output | data-set |
| Outputs | data-set (Stored); request (Stored) |
| Inputs | project (venture); connection (boundary); venture-data-model (boundary) |
| Controls | no personal data beyond what consent allows |
| Mechanisms | code (store, compute, compile) |
| Measures | share of the scope's sources collected |
| Done conditions | every column names its source [code: reference check] |

APQC note (verbatim): "Gathering and harvesting structured and unstructured data from disparate sources. Clean and pre-process data. Remove duplicates. Convert to a uniform format to make records comparable."

### 13.8.5 Prepare data (APQC 21461)

Definition: Cleans the data into one shape, recording each step so it can be done again. (drafted, person confirms)

APQC has no activities under this process; the process itself is the writer of its outputs.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the data set is collected |
| End state | a prepared data set and its cleaning steps |
| Primary output | data-set |
| Outputs | data-set (Stored) |
| Inputs | data-set (own) |
| Controls | none |
| Mechanisms | code (store, compute, compile) |
| Measures | rows dropped, with reasons |
| Done conditions | every dropped row is counted with its reason [code: count] |

APQC note (verbatim): "Creation and validation of data in order to initiate the process of analysis."

### 13.8.6 Analyze data (APQC 20962)

Definition: Runs the analysis that tests the hypotheses and states error rates and outliers. (drafted, person confirms)

APQC has no activities under this process; the process itself is the writer of its outputs.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the data set is prepared |
| End state | an analysis result for each hypothesis |
| Primary output | analysis-result |
| Outputs | analysis-result (Stored); measure-reading (Stored); request (Stored) |
| Inputs | data-set (own); bet (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge) |
| Measures | hypotheses tested |
| Done conditions | every result states its error rate [code: schema decode] |

APQC note (verbatim): "Conducting data analysis. Choose statistical algorithms that best reveal patterns and trends in the data. Compare with hypotheses and time series forecasts. Determine error rates and significant outliers."

### 13.8.7 Create data models (APQC 21462)

Definition: Builds the data model that shows how the answer is structured. (drafted, person confirms)

APQC has no activities under this process; the process itself is the writer of its outputs.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the analysis result is ready |
| End state | a data model computed from the prepared data |
| Primary output | analytic-model |
| Outputs | analytic-model (Computed); request (Stored) |
| Inputs | data-set (own); venture-data-model (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge) |
| Measures | models built |
| Done conditions | the model can be rebuilt from its code and sources [code: rebuild check] |

APQC note (verbatim): "Creation of conceptual and physical data models as an outline for data structure and storage."

### 13.8.8 Review data models with stakeholders (APQC 21463)

Definition: Has the stakeholder confirm that the model answers the question asked; the review is held as a meeting (C4). (drafted, person confirms)

APQC has no activities under this process; the process itself is the writer of its outputs.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the model is built |
| End state | a person's decision: the model answers the question, or it is sent back |
| Primary output | decision: model accepted |
| Outputs | decision: model accepted (Decision); request (Stored) |
| Inputs | analytic-model (computed) |
| Controls | none |
| Mechanisms | founder (decide, person store); capabilities agent (generate, judge) |
| Measures | models accepted on first review |
| Done conditions | each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Confirm data models represent the hypothesis supporting the original research question"

### 13.8.9 Refine data models (APQC 21464)

Definition: Changes the model as the review asked. (drafted, person confirms)

APQC has no activities under this process; the process itself is the writer of its outputs.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the review sends the model back |
| End state | the refined model |
| Primary output | analytic-model |
| Outputs | analytic-model (Computed); request (Stored) |
| Inputs | data-set (own); analytic-model (computed) |
| Controls | none |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge) |
| Measures | review rounds per model |
| Done conditions | every requested change is applied or declined with a reason [code: reference check] |

APQC note (verbatim): "Make required changes to data model based upon review with stakeholders."

### 13.8.10 Report on analysis (APQC 20963)

Definition: Writes up the answer first, then the evidence, with graphs where they help. (drafted, person confirms)

APQC has no activities under this process; the process itself is the writer of its outputs.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the model is accepted |
| End state | the analysis report compiled and sent to the stakeholder |
| Primary output | analysis-report |
| Outputs | analysis-report (Compiled); request (Stored) |
| Inputs | analysis-result (own); analytic-model (computed); goal (boundary) |
| Controls | publication policy |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge) |
| Measures | reports delivered by the question's date |
| Done conditions | the report cites every result it uses [code: reference check] |

APQC note (verbatim): "Summarizing and documenting the results of data analysis. Create graphs and visualizations to illustrate numerical findings to make them more accessible to readers."

### 13.8.11 Identify remedial actions (APQC 20964)

Definition: Names what must change to correct what the analysis found, and asks the owner of each affected record. (drafted, person confirms)

APQC has no activities under this process; the process itself is the writer of its outputs.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the report shows a shortcoming |
| End state | a request to the owner of each affected record |
| Primary output | request: remedial action |
| Outputs | performance-assessment (Stored); decision-record (Stored); request (Stored: remedial action) |
| Inputs | analysis-result (own); process (function); postmortem (function) |
| Controls | none |
| Mechanisms | capabilities agent (generate, judge) |
| Measures | remedial requests accepted |
| Done conditions | every shortcoming has a request to its owner, found by T8 [code: reference check] |

APQC note (verbatim): "Determining the steps that need to be taken to correct the shortcomings."
