# Capabilities: the element tree, definitions and processes

Up: [the Capabilities view](README.md)

Re-derived on 2026-12-15 under the metamodel. Our definitions are marked (drafted, person confirms). APQC's text is kept word for word as a reference note. PCF 8.0 has ten process groups in 13.0 and 46 processes. No element is added. A measure's figure, the measure-reading, is computed on read and stored nowhere; only a measure's definition is stored.

## 1. The tree

```mermaid
flowchart TB
  V[0 Venture]
  V --> S[13.0 Develop and Manage Business Capabilities]
  S --> G13_1["13.1 Manage business processes"]
  G13_1 --> P13_1_1["13.1.1 Establish and maintain process management governance"]
  G13_1 --> P13_1_2["13.1.2 Define and manage process frameworks"]
  G13_1 --> P13_1_3["13.1.3 Define processes"]
  G13_1 --> P13_1_4["13.1.4 Manage process performance"]
  G13_1 --> P13_1_5["13.1.5 Improve processes"]
  S --> G13_2["13.2 Manage portfolio, program, and project"]
  G13_2 --> P13_2_1["13.2.1 Manage portfolio"]
  G13_2 --> P13_2_2["13.2.2 Manage programs"]
  G13_2 --> P13_2_3["13.2.3 Manage projects"]
  S --> G13_3["13.3 Manage enterprise quality"]
  G13_3 --> P13_3_1["13.3.1 Establish quality requirements"]
  G13_3 --> P13_3_2["13.3.2 Evaluate performance to requirements"]
  G13_3 --> P13_3_3["13.3.3 Manage non-conformance"]
  G13_3 --> P13_3_4["13.3.4 Implement and maintain the enterprise quality management system (EQMS)"]
  S --> G13_4["13.4 Manage change"]
  G13_4 --> P13_4_1["13.4.1 Plan for change"]
  G13_4 --> P13_4_2["13.4.2 Design the change"]
  G13_4 --> P13_4_3["13.4.3 Implement change"]
  G13_4 --> P13_4_4["13.4.4 Sustain improvement"]
  S --> G13_5["13.5 Develop and manage enterprise-wide knowledge management (KM) capability"]
  G13_5 --> P13_5_1["13.5.1 Develop KM strategy"]
  G13_5 --> P13_5_2["13.5.2 Assess KM capabilities"]
  G13_5 --> P13_5_3["13.5.3 Design and implement KM capabilities"]
  G13_5 --> P13_5_4["13.5.4 Evolve and sustain KM capabilities"]
  S --> G13_6["13.6 Manage Content"]
  G13_6 --> P13_6_1["13.6.1 Define content management strategy"]
  G13_6 --> P13_6_2["13.6.2 Develop and manage taxonomies"]
  G13_6 --> P13_6_3["13.6.3 Define content systems of record and storage requirements"]
  G13_6 --> P13_6_4["13.6.4 Manage content infrastructure"]
  G13_6 --> P13_6_5["13.6.5 Develop and manage content"]
  G13_6 --> P13_6_6["13.6.6 Deliver approved content"]
  G13_6 --> P13_6_7["13.6.7 Control delivered content"]
  S --> G13_7["13.7 Measure and benchmark"]
  G13_7 --> P13_7_1["13.7.1 Define and manage organizational performance strategy"]
  G13_7 --> P13_7_2["13.7.2 Benchmark performance"]
  G13_7 --> P13_7_3["13.7.3 Evaluate performance"]
  S --> G13_8["13.8 Develop, manage, and deliver analytics"]
  G13_8 --> P13_8_1["13.8.1 Identify needs from stakeholders"]
  G13_8 --> P13_8_2["13.8.2 Scope analytics project"]
  G13_8 --> P13_8_3["13.8.3 Develop and manage hypotheses"]
  G13_8 --> P13_8_4["13.8.4 Collect data"]
  G13_8 --> P13_8_5["13.8.5 Prepare data"]
  G13_8 --> P13_8_6["13.8.6 Analyze data"]
  G13_8 --> P13_8_7["13.8.7 Create data models"]
  G13_8 --> P13_8_8["13.8.8 Review data models with stakeholders"]
  G13_8 --> P13_8_9["13.8.9 Refine data models"]
  G13_8 --> P13_8_10["13.8.10 Report on analysis"]
  G13_8 --> P13_8_11["13.8.11 Identify remedial actions"]
  S --> G13_9["13.9 Manage environmental health and safety (EHS)"]
  G13_9 --> P13_9_1["13.9.1 Determine environmental health and safety impacts"]
  G13_9 --> P13_9_2["13.9.2 Develop EHS program"]
  G13_9 --> P13_9_3["13.9.3 Monitor and manage EHS program"]
  S --> G13_10["13.10 Manage sustainability"]
  G13_10 --> P13_10_1["13.10.1 Develop sustainability capability"]
  G13_10 --> P13_10_2["13.10.2 Manage sustainability capability"]
```

10 process groups, 46 processes, 169 activities (0 amendments). Activity rows name only what each adds. Level 5 tasks are named inside the activity they belong to.

## 2. Level 1 and level 2: definitions and children

### 13.0 Develop and Manage Business Capabilities (APQC 10013)

Definition: Capabilities is how the business runs its own work: it keeps the process framework and each process's definition, runs projects, sets and checks quality, manages change, keeps knowledge and content, measures and benchmarks, answers questions with analytics, and runs environment, health, safety and sustainability. Its stored results (processes, retirements, quality plans, measures, the taxonomy) are controls handed down to every function. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.1 Manage business processes | the process framework, each process's definition and owner, its performance and its improvement, and the amendment procedure (B5) by which the business changes its own framework |
| 13.2 Manage portfolio, program, and project | the portfolio, programs and projects: one-off work with a start, an end and a budget |
| 13.3 Manage enterprise quality | the quality plan, the evaluation of outputs against it, and the postmortem for each non-conformance |
| 13.4 Manage change | the change plan for each change, and the stakeholders it touches |
| 13.5 Develop and manage enterprise-wide knowledge management (KM) capability | the knowledge management strategy and approaches (decisions), and the assessment of how well knowledge is reused |
| 13.6 Manage Content | the knowledge articles, the taxonomy (glossary), where content lives, and what is published |
| 13.7 Measure and benchmark | the measures, their readings and benchmark comparisons |
| 13.8 Develop, manage, and deliver analytics | answers to stakeholders' questions from data, through computed data sets, models and reports |
| 13.9 Manage environmental health and safety (EHS) | the EHS policy, the EHS events and the EHS performance report |
| 13.10 Manage sustainability | the sustainability policy and the sustainability statement |

APQC note (verbatim): "Performing activities by an organization that are fundamental to the successful operation of the organization, even across functions in a business. Capabilities defined in the PCF include business process management; portfolio, program, and project management; quality management; change management; benchmarking; environmental health and safety management; and knowledge management."

### 13.1 Manage business processes (APQC 16378)

Definition: Governs, frames, defines, runs and improves the business's processes. It owns the business processes master record and runs the amendment procedure (B5) for this business. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.1.1 Establish and maintain process management governance | the governance approach, an owner and a template on every process, and a computed governance review |
| 13.1.2 Define and manage process frameworks | the business's framework: element retirements and amendment decisions, compiled into its process framework |
| 13.1.3 Define processes | each process's scope, model, control points and published procedure |
| 13.1.4 Manage process performance | the process performance report, and each process's cycle time, rework and first-pass yield |
| 13.1.5 Improve processes | improvements chosen from readings, postmortems and benchmarks, made to the process or run as a project |

APQC note (verbatim): "Establishing and administering governance for management of the processes. Outline and manage the frameworks for management of the processes. Define the business processes. Administer the performance of the processes. Enhance the business processes."

### 13.2 Manage portfolio, program, and project (APQC 16400)

Definition: Runs one-off work: the portfolio that chooses it, the programs that group it and the projects that do it. Its stored result is the project, which the placement rule puts at the venture, because 13.2.3 and IT's 8.2.2 both write it. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.2.1 Manage portfolio | portfolio strategy and governance decisions, each project's place in the portfolio, and the portfolio view |
| 13.2.2 Manage programs | programs (projects of kind program), their stakeholders and the program report |
| 13.2.3 Manage projects | each project from scope to close, its compiled status report and computed performance |

APQC note (verbatim): "Managing investments, holdings, products, businesses, and brands, along with the related projects that together constitute a program."

### 13.3 Manage enterprise quality (APQC 17471)

Definition: Says what quality means for each output, checks outputs against it, and learns from every non-conformance. It owns the enterprise quality master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.3.1 Establish quality requirements | the quality plan: critical-to-quality characteristics, controls, sampling and measurement methods |
| 13.3.2 Evaluate performance to requirements | a computed evaluation of outputs against the plan, and a person's disposition of each non-conforming result |
| 13.3.3 Manage non-conformance | a postmortem per non-conformance, with corrective and preventive actions |
| 13.3.4 Implement and maintain the enterprise quality management system (EQMS) | the quality strategy, policy, scope and targets in the quality plan, and an assessment of the quality system |

APQC note (verbatim): "Managing organizational attributes that are closely associated with the quality of output. Determine the quality requirements. Evaluate the correspondence between the quality performance and requirements. Manage non-conformance activities. Ensure implementation and maintenance of the enterprise quality management system."

### 13.4 Manage change (APQC 11074)

Definition: Plans, designs, carries out and sustains each change to how the business works, on its people side. It owns the changes master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.4.1 Plan for change | the change plan's scope, current and future state, readiness and impact, and the stakeholders in the register |
| 13.4.2 Design the change | the change management, communication and training plans, and the adoption measures asked of 13.7 |
| 13.4.3 Implement change | the sponsor's commitment, the process and system changes asked of their owners, and computed adoption |
| 13.4.4 Sustain improvement | sustained performance, lessons sent to 13.6, and corrective action on the change plan |

APQC note (verbatim): "Planning, designing, and implementing the change. Ensure improvement in the change process."

### 13.5 Develop and manage enterprise-wide knowledge management (KM) capability (APQC 11073)

Definition: Decides how the business keeps and reuses what it knows, and checks how well that works. It owns no stored record: its results are decisions, an assessment, and requests to the owners of articles, funding, people and systems. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.5.1 Develop KM strategy | the KM strategy (a decision), with requests for funding, IT, training and measures |
| 13.5.2 Assess KM capabilities | a computed assessment of KM maturity and gaps, with requests to 13.6 for missing articles |
| 13.5.3 Design and implement KM capabilities | decisions on new KM approaches, with requests to carry them out |
| 13.5.4 Evolve and sustain KM capabilities | decisions that change the approaches, with requests to sustain them |

APQC note (verbatim): "Creating and administering the capability of the organization's knowledge management function. Develop a strategy for knowledge management. Assess capabilities of the knowledge management function."

### 13.6 Manage Content (APQC 21646)

Definition: Keeps the business's content: its knowledge articles, the taxonomy, where each kind of content lives and what has been published. It owns the content master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.6.1 Define content management strategy | the content strategy (a decision) and computed content intelligence |
| 13.6.2 Develop and manage taxonomies | the taxonomy as glossary terms through the EE-095 term engine, and the naming and tagging standard |
| 13.6.3 Define content systems of record and storage requirements | decisions on systems of record, access and retention (a person's choice, A3) |
| 13.6.4 Manage content infrastructure | where each kind of content lives (knowledge-sources), and computed content audits |
| 13.6.5 Develop and manage content | knowledge articles written, acquired, refined and branded |
| 13.6.6 Deliver approved content | articles approved by a person, published and stored |
| 13.6.7 Control delivered content | articles evaluated, archived or deleted |

APQC note (verbatim): "Storing, managing, curating and delivering enterprise content and knowledge assets to enable consistent reuse and informed decision making. Establish structures and governance that support classification, semantic enrichment, and lifecycle management of content across formats and repositories. This includes all forms of emerging technologies such as artificial intelligence (AI), machine learning assisted tagging, automated classification, and semantic content processing."

### 13.7 Measure and benchmark (APQC 21584)

Definition: Defines how the business measures itself, takes the readings, compares them with peers and says what the figures mean. It owns the measures and benchmarks master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.7.1 Define and manage organizational performance strategy | the measures, each tied to a goal with decision criteria |
| 13.7.2 Benchmark performance | benchmark comparisons with public peer figures, their gaps, and requests for change |
| 13.7.3 Evaluate performance | readings, trends, the performance report and improvement requests |

APQC note (verbatim): "Defining and managing measurement and benchmarking. Measure and benchmark the performance of internal processes, as well as the organization as a whole."

### 13.8 Develop, manage, and deliver analytics (APQC 20959)

Definition: Answers a stakeholder's question from data: it scopes the question as a project, tests hypotheses, prepares data, builds and reviews models, reports and names remedial actions. It owns no stored record: data sets, models and reports are derived and reproducible from code and sources. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.8.1 Identify needs from stakeholders | the question and its date, as a request to 13.2.3 for an analytics project |
| 13.8.2 Scope analytics project | the analytics project's scope, as a request to 13.2.3 |
| 13.8.3 Develop and manage hypotheses | hypotheses, as requests to Strategy to add or revise bets |
| 13.8.4 Collect data | a computed data set from named sources |
| 13.8.5 Prepare data | a computed, cleaned data set with every cleaning step |
| 13.8.6 Analyze data | a computed analysis result |
| 13.8.7 Create data models | a computed data model |
| 13.8.8 Review data models with stakeholders | a person's decision that the model answers the question |
| 13.8.9 Refine data models | the refined data model |
| 13.8.10 Report on analysis | the compiled analysis report |
| 13.8.11 Identify remedial actions | requests for remedial action to the owners of the affected records |

APQC note (verbatim): "Creating new and improving existing analytical capabilities to enhance data management pipeline."

### 13.9 Manage environmental health and safety (EHS) (APQC 11179)

Definition: Finds the business's environmental, health and safety impacts, sets its EHS policy, records EHS events and reports EHS performance. It owns the EHS master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.9.1 Determine environmental health and safety impacts | requests to Risk and compliance to register EHS risks and to audit |
| 13.9.2 Develop EHS program | the EHS policy (a decision), and EHS events |
| 13.9.3 Monitor and manage EHS program | the EHS performance report, and requests for programs and training |

APQC note (verbatim): "Determining the impacts of environmental health and safety. Create and implement the EHS program. Train and educate employees of the EHS function. Oversee and manage the EHS program."

### 13.10 Manage sustainability (APQC 21588)

Definition: Sets the business's sustainability requirements, policies and plans, and reports on them. It owns no stored record: goals, obligations and projects are asked of their owners. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.10.1 Develop sustainability capability | the sustainability policy (a decision), with requests for goals, obligations, measures and a plan |
| 13.10.2 Manage sustainability capability | the compiled sustainability statement, and requests for training and outside replies |

APQC note (verbatim): "Developing and managing sustainability practices for the organization. Ensure proper understanding and communication of ESG standards, requirements, capabilities, and future trends. Promote awareness, alignment, and continuity."

## 3. Level 3: the processes

Outputs are typed per B4: Stored, Computed or Compiled; a Decision is a B6 node and a Request a B8 node. Input sources: own (this process group owns it), function (another Capabilities group owns it, handed down by 13.0), boundary (another function owns it, declared at 13.0), venture, computed, need (B5). Every done condition counts toward a verified outcome only when code checked it and left evidence (B11).

### 13.1.1 Establish and maintain process management governance (APQC 16379)

Definition: Decides how the business governs its processes: who sets process priorities, which template each process uses, who owns each process, and the routine check that keeps owners and reviews current. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.1.1.1 Define and manage governance approach | a decision on the governance approach (who sets process priorities, and how) |
| 13.1.1.2 Establish and maintain process tools and templates | the template each process uses, on its process record (the templates are Naive platform code, D2) |
| 13.1.1.3 Assign and support process ownership | an owner on each process record |
| 13.1.1.4 Perform process governance activities | a computed governance review: processes with no owner or an overdue review |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, a process with no owner, or the governance review falls due |
| End state | every adopted process has an owner and a template; the governance approach is decided |
| Primary output | process |
| Outputs | process (Stored); decision: governance approach (Decision); process-governance-review (Computed) |
| Inputs | process (own); element-retirement (own); people (boundary); team-plan (boundary) |
| Controls | decision rights; delegation; values (Strategy 1.2) |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | share of adopted processes with an owner; days since the last governance review |
| Done conditions | every adopted process names an owner [code: schema decode plus reference check to people]; each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Defining and managing the organization's approach to governing business process management. Establish and manage tools to support the governance process. Assign ownership for all business processes. Perform activities to administer the governing process."

### 13.1.2 Define and manage process frameworks (APQC 16384)

Definition: Keeps this business's process framework: which shipped APQC elements it performs, which it has retired and which amendments it has made, and names the processes that cross functions. It runs the amendment procedure (B5) for the business. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.1.2.1 Establish and maintain process framework | element retirements and amendment decisions, by the B5 procedure (a need in, the membership test, a person decides), and the compiled framework |
| 13.1.2.2 Identify cross-functional processes | the functions each cross-functional process spans, on its process record |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a need reaches a proposal (B5 step 7), a person asks to retire an element, or 13.1.5 finds an improvement that changes the framework |
| End state | the proposal decided by a person and the framework compiled again |
| Primary output | process-framework |
| Outputs | process-framework (Compiled); element-retirement (Stored); decision: amendment (Decision); process (Stored) |
| Inputs | need (venture); process (own); element-retirement (own); improvement-opportunities (computed) |
| Controls | the shipped element modules (Naive platform code, D2); the membership test (B5 part 4); decision rights |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | proposals open; days from proposal to decision; elements retired |
| Done conditions | every amendment proposal carries its membership-test result [code: membership test parts 1, 2, 3 and 5 with evidence; the judge may only veto]; no record type gets two new writing elements [code: writer recheck (Need.tla NoDuplicateElement)]; each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Determining and organizing the structural composition of business processes. Design, establish, and administer the framework. Identify any cross-functional processes that are mandatory for achieving business excellence."

### 13.1.3 Define processes (APQC 16387)

Definition: Writes down how each process the business performs runs: its scope, the model of who does what with what, its control points and its procedure, and publishes it to the people and agents who run it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.1.3.1 Scope processes | scope (trigger, start and end) on the process record |
| 13.1.3.2 Analyze processes | suppliers, inputs, outputs and customers on the process record, after reading published practice (13.1.3.2.1) |
| 13.1.3.3 Identify and denote process control points | control points on the process record: the checks a run must pass |
| 13.1.3.4 Model and document processes | the working procedure on the process record |
| 13.1.3.5 Publish processes | status published, which makes the process a control on the functions that run it |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a process is adopted, an amendment is accepted, or a request to revise a process arrives |
| End state | the process published with scope, SIPOC, procedure and control points, and accepted by its owner |
| Primary output | process |
| Outputs | process (Stored) |
| Inputs | process (own); element-retirement (own); quality-plan (function); knowledge-article (function); benchmark-comparison (function) |
| Controls | the governance approach (13.1.1); decision rights |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | processes published; control points per process |
| Done conditions | every published process has a trigger, SIPOC, steps and an owner [code: schema decode]; every control point names the check that enforces it [code: reference check]; the owner accepted it [person: signed act] |

APQC note (verbatim): "Outlining and establishing the business processes of the organization. Scope, analyze, map, and publish processes for the employees who may require it."

### 13.1.4 Manage process performance (APQC 16392)

Definition: Keeps processes running well: asks for training, applies control points while a process runs, and reports each process's performance. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.1.4.1 Provide process training | a request to Human Capital for process training |
| 13.1.4.2 Support process execution | support while a process runs: the router applies its control points (no record) |
| 13.1.4.3 Measure and report process performance | the process performance report from readings, and cycle time, rework and first-pass yield on each process record (13.1.4.3.1 asks 13.7 for any further measure) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the weekly process review (today's weekly-process-review workflow), or a reading crosses its measure's decision criteria |
| End state | the report compiled, each process's performance fields current, and requests raised |
| Primary output | process-performance-report |
| Outputs | process-performance-report (Compiled); process (Stored); request: process training (Request); measure (Stored, its own definition) |
| Inputs | process (own); measure (function); measure-reading (function); postmortem (function) |
| Controls | the quality plan (13.3) |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge) |
| Measures | adopted processes with a current reading; readings outside their decision criteria |
| Done conditions | every adopted process has a reading in the period [code: count]; the report cites every reading it uses [code: reference check] |

APQC note (verbatim): "Evaluating and handling the performance of business processes. Provide training to process owners. Support the execution of business processes. Measure and report the performance of the business processes."

### 13.1.5 Improve processes (APQC 21453)

Definition: Finds the improvements worth making, chooses how to make them, and makes them to the process or asks for a project. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.1.5.1 Identify and select improvement opportunities | improvement opportunities computed from readings, postmortems and benchmarks, and the founder's selection |
| 13.1.5.2 Select process improvement methodology | a decision on the method (Lean, Six Sigma or a plain redesign) |
| 13.1.5.3 Manage improvement projects | a request to 13.2.3 to run the improvement as a project |
| 13.1.5.4 Perform continuous improvement activities | the changed procedure on the process record; a change to the framework goes on to 13.1.2 |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a reading misses its target, a postmortem names a process condition, or a benchmark shows a gap |
| End state | each selected improvement made to the process, run as a project, or declined with a reason |
| Primary output | process |
| Outputs | process (Stored); improvement-opportunities (Computed); decision: improvement method (Decision); request: improvement project (Request) |
| Inputs | process (own); measure-reading (function); postmortem (function); benchmark-comparison (function); goal (boundary) |
| Controls | the governance approach (13.1.1); decision rights |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | improvements closed per quarter; change in cycle time after an improvement |
| Done conditions | each selected opportunity ends in a process change, a project request or a decline with a reason [code: reference check]; each process change is accepted by the process owner [person: signed act] |

APQC note (verbatim): "Identifying, selecting, and managing improvements. Based on the type and scope of the improvement, determination of the appropriate improvement methodology (e.g., Lean, Six Sigma, etc.) should guide the effort. This includes continuous improvement, process redesign, process reengineering, and application of the organizations approaches for Manage projects."

### 13.2.1 Manage portfolio (APQC 16401)

Definition: Chooses which one-off work the business funds: sets the portfolio's strategy and governance and keeps each project's place in it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.2.1.1 Establish portfolio strategy | a decision on portfolio strategy (balance and selection criteria), read against Strategy's initiatives |
| 13.2.1.2 Define portfolio governance | a decision on portfolio governance (who may start, stop and fund work) |
| 13.2.1.3 Monitor and control portfolio | each project's place in the portfolio, and the compiled portfolio view |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a strategic initiative is selected (Strategy's start-initiative request), a project is proposed, or the portfolio review falls due |
| End state | every active project sits in the portfolio and the view compiles |
| Primary output | project |
| Outputs | project (Stored); decision: portfolio strategy (Decision); decision: portfolio governance (Decision); portfolio-view (Compiled) |
| Inputs | project (venture); strategic-initiative (boundary); goal (boundary); budget (boundary); money-summary (boundary) |
| Controls | decision rights; long-term strategy (Strategy 1.2) |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | share of spend on projects tied to an initiative; projects with no goal |
| Done conditions | every active project names an initiative or a goal [code: reference check]; the portfolio total fits the budget [code: sum against budget]; each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Managing the business portfolio of the organization, including investments, holdings, products, businesses, and brands. Establish a portfolio strategy. Define portfolio governance. Monitor and control the portfolio."

### 13.2.2 Manage programs (APQC 16405)

Definition: Groups projects that serve one goal into a program and runs them together. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.2.2.1 Establish program structure and approach | a program, as a project of kind program naming the projects it groups |
| 13.2.2.2 Manage program stakeholders and partners | the program's stakeholders and partners in the project-stakeholder-register |
| 13.2.2.3 Manage program execution | execution state on the program record |
| 13.2.2.4 Review and report program performance | the compiled program performance report |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | two or more projects share a goal, or the program review falls due |
| End state | the program record current and its report compiled |
| Primary output | project |
| Outputs | project (Stored); project-stakeholder-register (Stored); program-performance-report (Compiled) |
| Inputs | project (venture); goal (boundary); people (boundary); relationship (boundary); budget (boundary) |
| Controls | portfolio governance (13.2.1) |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | programs on schedule; program cost against budget |
| Done conditions | every program names its projects and its goal [code: schema decode]; the report cites each project's status [code: reference check] |

APQC note (verbatim): "Establishing, implementing, and managing business programs. Successfully handle related projects that together constitute a program. Establish the program structure and approach. Coordinate with stakeholders and partners. Execute the program. Assess and report the performance of the program. Coordinate and prioritize resources across projects. Manage links between the projects and the overall costs and risks of the program."

### 13.2.3 Manage projects (APQC 16410)

Definition: Runs each project from scope to close. Inside Capabilities only 13.2 writes the project; elements outside 13.2 ask 13.2.3 by request. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.2.3.1 Establish project scope | scope, requirements, resources, readiness, business case, measures and selection on the project (13.2.3.1.5 asks 13.7 for new measures) |
| 13.2.3.2 Identify appropriate project management methodologies | a decision on the method (plan-driven or iterative) |
| 13.2.3.3 Develop project plans | the project plan: roles, resources, IT needs, training and communication, launch and deployment, with requests to Human Capital and IT |
| 13.2.3.4 Execute projects | execution: scope and plan changes on the project, the compiled status report (13.2.3.4.2), and reviews whose lessons go to 13.6 by request |
| 13.2.3.5 Review and report project performance | project performance computed against scope, schedule, cost, quality and risk |
| 13.2.3.6 Close projects | the project closed, with its benefits read |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a request to start a project (Strategy 1.3.5, 13.1.5, 13.4, 13.8, 13.10), or a milestone or end date |
| End state | the project closed with its benefits read against their measures, or stopped by a person |
| Primary output | project |
| Outputs | project (Stored); decision: project activation (Decision); project-status-report (Compiled); project-performance (Computed); request: project resources (Request); request: IT requirements (Request); request: lesson learned (Request); measure (Stored, its own definition) |
| Inputs | project (venture); requirement (boundary); goal (boundary); strategic-initiative (boundary); budget (boundary); team-plan (boundary); people (boundary); measure-reading (function); work-item (need) |
| Controls | portfolio governance (13.2.1); decision rights |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | projects on time and on budget; benefits realized at close |
| Done conditions | activation is a person's decision, because it commits money and people [code: B6 decision check]; every active project has milestones, a budget and benefits that name a measure [code: schema decode]; every status report cites the project's milestones [code: reference check]; every closed project has a benefits reading [code: reference check] |

APQC note (verbatim): "Establishing the scope of the projects. Create plans for implementing the projects. Initiate projects. Review and report project performance to management. Close projects."

### 13.3.1 Establish quality requirements (APQC 17472)

Definition: Says what quality means for each output that matters, and how the business will check it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.3.1.1 Define critical-to-quality characteristics | critical-to-quality characteristics per output, in the quality plan |
| 13.3.1.2 Define preventive quality activities | preventive quality activities, in the quality plan |
| 13.3.1.3 Develop quality controls | quality controls in the quality plan: control steps, sampling plan, measurement methods (each measure asked of 13.7) and required competencies |
| 13.3.1.4 Prove capability to assess compliance with requirements | proof that each control can be checked, by code or by a named person |
| 13.3.1.5 Finalize quality plan | the quality plan accepted |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a process is published, a requirement is accepted in Products, or support cases on one product cross a line |
| End state | a quality plan accepted for every output in scope |
| Primary output | quality-plan |
| Outputs | quality-plan (Stored); measure (Stored, its own definition); request: product requirement (Request) |
| Inputs | requirement (boundary); product (boundary); support-case (boundary); bug (boundary); obligation (boundary); process (function) |
| Controls | values (Strategy 1.2); decision rights |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | outputs in scope with an accepted plan; controls with a check |
| Done conditions | every critical-to-quality characteristic has a control and a measurement method [code: schema decode]; every control names its check [code: reference check]; the founder accepted the plan [person: signed act] |

APQC note (verbatim): "Determining essential activities, processes, and attributes for securing enterprise quality. Outline critical characteristics for quality. Outline activities encouraging the preservation of quality. Create quality controls. Confirm capabilities in accordance with quality requirements. Finalize the plan for quality maintenance."

### 13.3.2 Evaluate performance to requirements (APQC 17482)

Definition: Checks outputs against the quality plan and decides what to do with each result that does not conform. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.3.2.1 Test against quality plan | test runs: code runs each control on the sample and leaves evidence on the timeline (B11) |
| 13.3.2.2 Assess results of tests | the assessment of results and a person's decision on next steps |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the sampling plan's schedule, or a release |
| End state | each sampled output dispositioned; each non-conformance opens 13.3.3 |
| Primary output | quality-evaluation |
| Outputs | quality-evaluation (Computed); decision: disposition (Decision) |
| Inputs | quality-plan (own); measure-reading (function); bug (boundary); support-case (boundary) |
| Controls | the quality plan |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge); founder (decide, person store) |
| Measures | share of samples conforming; days from test to disposition |
| Done conditions | every scheduled sample was tested [code: count]; every non-conforming result has a disposition [code: B6 decision check] |

APQC note (verbatim): "Analyzing if the performance of the quality plan has achieved the estimated and desired requirements. Conduct tests against the quality plan. Assess the results of these tests."

### 13.3.3 Manage non-conformance (APQC 17492)

Definition: Handles each non-conformance: contains it, finds its causes as conditions of the process or system, and fixes them. Each one is a blameless postmortem. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.3.3.1 Assess potential impact | the impact, in a postmortem |
| 13.3.3.2 Determine immediate action(s) | immediate actions, in the postmortem's timeline |
| 13.3.3.3 Identify root cause(s) | contributing causes as process or system conditions |
| 13.3.3.4 Take corrective or preventative action | corrective and preventive actions with owners, and a request to Risk and compliance when an action answers an obligation or an audit finding |
| 13.3.3.5 Close non-conformance | the postmortem closed after a person's review |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a non-conforming disposition (13.3.2), a closed incident, an EHS event, or a customer escalation (today's postmortem workflow) |
| End state | the postmortem closed, every action with an owner and a due date |
| Primary output | postmortem |
| Outputs | postmortem (Stored); request: corrective action (Request) |
| Inputs | quality-plan (own); process (function); ehs-event (function); support-case (boundary); bug (boundary); obligation (boundary) |
| Controls | blameless: causes are conditions, never people |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | postmortems closed within 14 days; repeat non-conformances |
| Done conditions | every action has an owner and a due date [code: schema decode]; no contributing cause names a person [code decides on the judge's veto]; a person reviewed it before it closed [person: signed act] |

APQC note (verbatim): "Handling any nonconformance activities or events. Assess the potential impact of nonconformity. Decide the immediate actions to take. Identify the root causes. Take corrective or preventive action. Ensure future conformance."

### 13.3.4 Implement and maintain the enterprise quality management system (EQMS) (APQC 17498)

Definition: Keeps the quality system itself: its strategy, scope, targets and policies, and an assessment of how well it works. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.3.4.1 Define the quality strategy | the quality strategy, in the quality plan |
| 13.3.4.2 Plan and deploy the EQMS scope, targets, and goals | the system's scope, targets and goals, in the quality plan |
| 13.3.4.3 Identify core EQMS processes, controls, and metrics | core quality processes and controls, as requests to 13.1 to revise those processes, and their measures asked of 13.7 |
| 13.3.4.4 Develop and document EQMS policies, procedures, standards, and measures | quality policies, procedures and standards, in the quality plan |
| 13.3.4.5 Assess the EQMS performance | a computed assessment of the quality system |
| 13.3.4.6 Create environment and capability for EQMS improvement(s) | the conditions for improvement: recognition and talent asked of Human Capital, partnerships asked of External Relationships, independent access to authority as a governance decision, and proven methods sent to 13.6 |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the quality plan is first accepted, or the yearly management review |
| End state | the policy, scope and targets accepted and the assessment computed |
| Primary output | quality-plan |
| Outputs | quality-plan (Stored); eqms-assessment (Computed); request: revise process (Request); request: quality support (Request) |
| Inputs | quality-plan (own); postmortem (own); measure-reading (function); obligation (boundary); goal (boundary) |
| Controls | values (Strategy 1.2); decision rights |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | targets met; postmortems per quarter |
| Done conditions | every target names a measure [code: reference check]; the founder accepted the policy [person: signed act] |

APQC note (verbatim): "Establishing and administering the software that manages content and business processes for quality and compliance across the value chain. Define the quality strategy. Plan and deploy the EQMS scope, targets, and goals. Identify core process controls and metric. Develop EQMS governance. Assess the performance of EQMS. Encourage improvements in EQMS."

### 13.4.1 Plan for change (APQC 21457)

Definition: Plans a change: who it touches, how ready they are, what it covers, where it starts and ends, what stands in its way and how success is measured. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.4.1.1 Determine stakeholders | the change's stakeholders in the project-stakeholder-register |
| 13.4.1.2 Assess readiness for change | readiness, in the change plan |
| 13.4.1.3 Identify change champion(s) | change champions, in the change plan |
| 13.4.1.4 Form design team | the design team, in the change plan |
| 13.4.1.5 Define scope | scope, in the change plan |
| 13.4.1.6 Understand current state | the current state |
| 13.4.1.7 Define future state | the future state |
| 13.4.1.8 Conduct organizational risk analysis | organizational risks, as a request to Risk and compliance |
| 13.4.1.9 Assess cultural context | cultural context |
| 13.4.1.10 Identify impacted groups | impacted groups in the register |
| 13.4.1.11 Determine degree/extent of impact | degree of impact per group |
| 13.4.1.12 Establish accountability for change management | who is accountable for the change |
| 13.4.1.13 Identify barriers to change | barriers |
| 13.4.1.14 Determine change enablers | enablers |
| 13.4.1.15 Identify resources and develop measures | resources, and measures asked of 13.7 |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a request for change (13.7.2.5), a process redesign, or a project of kind process change |
| End state | a change plan scoped from current to future state and accepted |
| Primary output | change-plan |
| Outputs | change-plan (Stored); project-stakeholder-register (Stored); request: register risk (Request); measure (Stored, its own definition) |
| Inputs | project (venture); process (function); people (boundary); team-plan (boundary); goal (boundary); risk (boundary) |
| Controls | decision rights |
| Mechanisms | capabilities agent (generate, judge); founder (decide, person store) |
| Measures | changes with an accepted plan; impacted groups with a named contact |
| Done conditions | the plan names current state, future state and accountability [code: schema decode]; every impacted group is in the register [code: reference check]; the sponsor accepted the plan [person: signed act] |

APQC note (verbatim): "Evaluating impact and planning change activities. Spanning the lifecycle of change from initial concept, to designing, implementing, and sustaining the change, change planning identifies the activities to engage and enable the stakeholders and all impacted by the change. Change plans should address the interplay between people, process, technology, and knowledge to guide the transition, or transformation, from current state to the future state."

### 13.4.2 Design the change (APQC 11135)

Definition: Designs how a change will land on people: the change management, communication and training plans, incentives, roles, budget and adoption measures. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.4.2.1 Assess connection to other initiatives | links to other initiatives and projects, in the change plan |
| 13.4.2.2 Develop change management plans | the change management plan |
| 13.4.2.3 Develop training plan | training needs, as a request to Human Capital for a training plan |
| 13.4.2.4 Develop communication plan | the communication plan |
| 13.4.2.5 Assign change champion(s) | champions assigned |
| 13.4.2.6 Develop rewards/incentives plan | rewards and incentives, asked of Human Capital |
| 13.4.2.7 Establish change adoption measures | adoption measures, asked of 13.7 |
| 13.4.2.8 Establish/Clarify new roles | new roles, asked of Human Capital |
| 13.4.2.9 Identify budget/roles | budget, asked of Finance |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the change plan is accepted |
| End state | the change plan's design sections accepted and every request raised |
| Primary output | change-plan |
| Outputs | change-plan (Stored); request: training and roles (Request); request: change budget (Request); measure (Stored, its own definition) |
| Inputs | change-plan (own); strategic-initiative (boundary); project (venture); budget (boundary) |
| Controls | decision rights |
| Mechanisms | capabilities agent (generate, judge); founder (decide, person store) |
| Measures | design sections complete |
| Done conditions | every design section is filled or marked not needed with a reason [code: schema decode]; the sponsor accepted the design [person: signed act] |

APQC note (verbatim): "Developing plans for change management, training, communication, and rewards/incentives. Establish metrics for measuring the change adoption. Clarify new roles for employees. Identify budgets."

### 13.4.3 Implement change (APQC 11136)

Definition: Carries a change out: gets commitment, has the processes and systems changed by their owners, supports people through new roles, and tracks adoption. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.4.3.1 Create commitment for improvement/change | the sponsor's signed commitment on the change plan |
| 13.4.3.2 Reengineer business processes and systems | process and system changes, as requests to 13.1 (process) and to IT (change request) |
| 13.4.3.3 Support transition to new roles or exit strategies for incumbents | transition to new roles or exits, asked of Human Capital |
| 13.4.3.4 Monitor change | adoption computed against the adoption measures |
| 13.4.3.5 Report on change | the compiled change report |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the change plan's design is accepted |
| End state | adoption reached per its measures, or the change stopped by a person |
| Primary output | change-plan |
| Outputs | change-plan (Stored); change-adoption (Computed); change-report (Compiled); request: revise process (Request); request: IT change (Request); request: role transition (Request) |
| Inputs | change-plan (own); measure-reading (function); process (function); connection (boundary) |
| Controls | decision rights |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge); founder (decide, person store) |
| Measures | adoption against target; days from commitment to adoption |
| Done conditions | the sponsor signed the commitment [person: signed act]; every process or system change has a request [code: reference check] |

APQC note (verbatim): "Effectuating the change within the desired impact areas of the organization. Ensure adequate commitment from all corners of the organization for the desired change. Create support structures. Refashion all processes deemed necessary. Observe the progress."

### 13.4.4 Sustain improvement (APQC 11137)

Definition: Keeps a change from sliding back: watches performance after it, captures what was learned, and corrects course. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.4.4.1 Monitor improved process performance | process performance after the change, computed |
| 13.4.4.2 Capture and reuse lessons learned from change process | lessons learned, sent to 13.6 as a request for a knowledge article |
| 13.4.4.3 Take corrective action as necessary | corrective action on the change plan, or a postmortem (13.3.3) when performance falls back |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | adoption is reached, then on the change plan's review dates |
| End state | performance held for the review window, or a corrective action taken |
| Primary output | change-plan |
| Outputs | change-plan (Stored); sustained-performance (Computed); request: lesson learned (Request) |
| Inputs | change-plan (own); measure-reading (function); postmortem (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge); founder (decide, person store) |
| Measures | changes still at target after 90 days |
| Done conditions | each review window has a reading [code: count]; each slide back has a corrective action or a postmortem [code: reference check] |

APQC note (verbatim): "Sustaining the impact of the change process in order to enact continual process improvement. Monitor the performance of re-engineered business processes. Identify best practices and potential issues. Effectuate remedial steps."

### 13.5.1 Develop KM strategy (APQC 11095)

Definition: Decides how the business keeps and reuses what it knows: who governs it, how it is funded, which methods it uses, and how it is measured. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.5.1.1 Develop governance model with roles and accountability | the governance model, in the KM strategy decision |
| 13.5.1.2 Define roles and accountability of core group versus operating units | roles of the core group and the units, in the same decision |
| 13.5.1.3 Develop funding models | a funding model, asked of Finance |
| 13.5.1.4 Identify links to key initiatives | links to key initiatives |
| 13.5.1.5 Develop core KM methodologies | core methods: capture answers in the course of the work, with a review date |
| 13.5.1.6 Assess IT needs and engage IT function | IT needs, asked of IT |
| 13.5.1.7 Develop training and communication plans | training and communication, asked of Human Capital |
| 13.5.1.8 Develop change management approaches | the change approach, run through 13.4 |
| 13.5.1.9 Develop strategic measures and indicators | KM measures, asked of 13.7 |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, or the KM assessment (13.5.2) shows a gap |
| End state | the KM strategy decided and its requests raised |
| Primary output | decision: KM strategy |
| Outputs | decision: KM strategy (Decision); request: KM funding (Request); request: KM IT needs (Request); request: KM training (Request); measure (Stored, its own definition) |
| Inputs | goal (boundary); strategic-initiative (boundary); knowledge-article (function) |
| Controls | decision rights |
| Mechanisms | capabilities agent (generate, judge); founder (decide, person store) |
| Measures | KM strategy reviewed in the last year |
| Done conditions | each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Creating a plan for managing the organization's knowledge base. Determine what kind of specialized knowledge the organization possesses, which elements of this collective knowledge can prove beneficial, how to capture and maintain this knowledge, how to grant access to this library of information, and how the organization should proceed."

### 13.5.2 Assess KM capabilities (APQC 11096)

Definition: Checks how well knowledge is kept and reused, and where answers are missing. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.5.2.1 Assess maturity of existing KM initiatives | KM maturity computed: articles reused, reviews on time |
| 13.5.2.2 Evaluate existing KM approaches | existing approaches evaluated through where-used and findability |
| 13.5.2.3 Identify gaps and needs | gaps: questions asked with no article, as requests to 13.6 |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the KM review falls due, or support cases repeat a question |
| End state | the assessment computed and a request raised for every gap |
| Primary output | km-assessment |
| Outputs | km-assessment (Computed); request: article gap (Request) |
| Inputs | knowledge-article (function); support-case (boundary); where-used (computed); glossary (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge) |
| Measures | questions with no article; article reuse per month |
| Done conditions | every repeated question has an article or a request [code: reference check] |

APQC note (verbatim): "Assessing the maturity of the existing initiatives in knowledge management, and evaluating existing KM approaches. Identify the gaps and needs in order to enhance the existing KM approaches. Develop and implement new KM approaches."

### 13.5.3 Design and implement KM capabilities (APQC 20965)

Definition: Designs and puts in place new ways of keeping knowledge, with the people, systems and measures they need. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.5.3.1 Develop new KM approaches | a decision on new approaches |
| 13.5.3.2 Design resource model for KM approaches | a resource model, asked of Human Capital |
| 13.5.3.3 Implement new KM approaches | implementation, as a change through 13.4 |
| 13.5.3.4 Leverage and enhance IT for KM approaches | IT enhancements, asked of IT |
| 13.5.3.5 Develop measures | measures, asked of 13.7 |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the KM strategy is decided, or the assessment names a gap an approach must close |
| End state | the approaches decided and the requests to carry them out raised |
| Primary output | decision: KM approaches |
| Outputs | decision: KM approaches (Decision); request: KM change (Request); request: KM IT needs (Request); measure (Stored, its own definition) |
| Inputs | km-assessment (computed); knowledge-article (function); connection (boundary) |
| Controls | the KM strategy (13.5.1) |
| Mechanisms | capabilities agent (generate, judge); founder (decide, person store) |
| Measures | approaches in use |
| Done conditions | each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Creating knowledge bases and other repositories to preserve and develop company expertise, and to train new employees."

### 13.5.4 Evolve and sustain KM capabilities (APQC 20969)

Definition: Keeps the approaches working as the business grows: changes them, keeps people engaged and grows the infrastructure. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.5.4.1 Enhance/Modify existing KM approaches | a decision that changes existing approaches |
| 13.5.4.2 Sustain awareness and engagement | awareness and engagement, asked of Human Capital |
| 13.5.4.3 Expand KM infrastructure to meet demand | infrastructure growth, asked of IT |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the assessment falls below a line, or use outgrows the infrastructure |
| End state | the change decided and its requests raised |
| Primary output | decision: KM approach change |
| Outputs | decision: KM approach change (Decision); request: KM engagement (Request); request: KM IT needs (Request) |
| Inputs | km-assessment (computed) |
| Controls | the KM strategy (13.5.1) |
| Mechanisms | capabilities agent (generate, judge); founder (decide, person store) |
| Measures | article reuse trend |
| Done conditions | each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Developing resources for improved knowledge management and knowledge engineering."

### 13.6.1 Define content management strategy (APQC 21647)

Definition: Decides what content the business keeps and how: objectives, governance, funding, methods, systems, training and measures, and reads what content is used. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.6.1.1 Establish content management objectives | content objectives, in the content strategy decision |
| 13.6.1.2 Develop content management governance model | the governance model, in the same decision |
| 13.6.1.3 Develop content management funding models | a funding model, asked of Finance |
| 13.6.1.4 Develop core content management methodologies | core methods |
| 13.6.1.5 Assess content management IT needs and engage IT function | IT needs, asked of IT |
| 13.6.1.6 Develop content management training and communication plans | training and communication, asked of Human Capital |
| 13.6.1.7 Develop strategic measures and indicators for content management | measures, asked of 13.7 |
| 13.6.1.8 Manage content intelligence and insights | content intelligence computed: what is read, reused and missing |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, or content intelligence shows a gap |
| End state | the content strategy decided |
| Primary output | decision: content strategy |
| Outputs | decision: content strategy (Decision); content-intelligence (Computed); request: content funding (Request); request: content IT needs (Request); measure (Stored, its own definition) |
| Inputs | knowledge-article (own); publications (own); support-case (boundary) |
| Controls | publication policy; decision rights |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | articles reused per month |
| Done conditions | each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Establishing a foundational plan that guides how an organization manages its content through the content lifecycle. Outlining the strategy for organizing, delivering, and facilitating access to enterprise content."

### 13.6.2 Develop and manage taxonomies (APQC 21656)

Definition: Keeps the business's taxonomy: the terms its content is classified by, through the EE-095 term engine, and the standard for naming and tagging. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.6.2.1 Determine content management requirements | content management requirements, in the naming and tagging decision |
| 13.6.2.2 Define content taxonomies | the taxonomy as glossary terms, written through the EE-095 term engine |
| 13.6.2.3 Define file naming standards and tagging requirements | the file naming and tagging standard, applied by code to every article's keywords |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new term appears in content, or the content strategy changes |
| End state | the terms resolved by the term engine and the standard decided |
| Primary output | glossary |
| Outputs | glossary (Stored); decision: naming and tagging standard (Decision) |
| Inputs | glossary (own); knowledge-article (own); marketing-brand (boundary) |
| Controls | the EE-095 term engine and the ontology (canonical nouns); EE-014: an established term before a coined one |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | articles with no tag; terms with a disputed meaning |
| Done conditions | every new term passed the term engine [code: term engine result with evidence]; every article's keywords are glossary terms [code: reference check] |

APQC note (verbatim): "Developing and managing taxonomies, ontologies, and related semantic structures to classify, enrich, and relate enterprise content and knowledge assets, supporting consistent interpretation, discoverability, reuse, and advanced capabilities such as automated classification and semantic processing."

### 13.6.3 Define content systems of record and storage requirements (APQC 21660)

Definition: Decides where each kind of content is kept as its system of record, who may see it, and how long it is kept. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.6.3.1 Define content access controls | access controls per content class, under the disclosure levels (a decision) |
| 13.6.3.2 Develop content audit and retention requirements | audit and retention requirements (a decision) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new kind of content, a new obligation, or a new system is connected |
| End state | the person's decisions on system of record, access and retention |
| Primary output | decision: content systems of record |
| Outputs | decision: content systems of record (Decision); decision: access and retention (Decision) |
| Inputs | knowledge-sources (own); connection (boundary); obligation (boundary) |
| Controls | the system-of-record choice is a person's (A3); the box lives only on the Naive platform |
| Mechanisms | capabilities agent (generate, judge); founder (decide, person store) |
| Measures | content kinds with a decided system of record |
| Done conditions | each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Defining requirements for systems of record and storage locations to ensure content is securely stored, retrievable, retained appropriately, and aligned with governance and compliance needs."

### 13.6.4 Manage content infrastructure (APQC 21663)

Definition: Runs the places content lives: records where each kind is kept, who administers it, and audits that the decisions hold. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.6.4.1 Set up and maintain systems of record and storage locations | where each kind of content lives, in knowledge-sources |
| 13.6.4.2 Implement and execute content administration responsibilities | the administrator of each source, in knowledge-sources |
| 13.6.4.3 Audit content compliance | compliance computed against access and retention |
| 13.6.4.4 Plan content audits | the audit plan (cadence and sample) |
| 13.6.4.5 Perform content audits | content audits run by code |
| 13.6.4.6 Track content non-compliance resolution | each non-compliance tracked as a request to its owner |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a systems-of-record decision, or the audit cadence |
| End state | knowledge-sources matches the decisions and every non-compliance has a request |
| Primary output | knowledge-sources |
| Outputs | knowledge-sources (Stored); content-audit (Computed); request: fix non-compliance (Request) |
| Inputs | knowledge-sources (own); connection (boundary); obligation (boundary) |
| Controls | the decisions of 13.6.3 |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge) |
| Measures | sources with an administrator; open non-compliances |
| Done conditions | every content kind has one system of record [code: schema decode]; every non-compliance has a request [code: reference check] |

APQC note (verbatim): "Managing the systems, tools, and repositories that support content storage, access, administration, and control across the content lifecycle. Consider AI supported content services (e.g., auto classification, semantic enrichment, embeddings stores, and knowledge graph infrastructure)."

### 13.6.5 Develop and manage content (APQC 21670)

Definition: Writes and keeps the business's knowledge articles: reusable answers captured in the course of the work, acquired content made usable, and both kept accurate and on brand. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.6.5.1 Identify new and existing content | content to write found: questions asked in cases, projects and postmortems with no article |
| 13.6.5.2 Identify content control requirements | control requirements per article (audience, review date) |
| 13.6.5.3 Prepare created content | articles written from the work |
| 13.6.5.4 Prepare acquired content | acquired content prepared from imports |
| 13.6.5.5 Refine content | articles refined |
| 13.6.5.6 Enhance and adapt content | articles enhanced and adapted |
| 13.6.5.7 Perform content branding | articles checked against Marketing's brand |
| 13.6.5.8 Execute technical edits on content | technical edits |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a request for an article (13.2.3, 13.3.4, 13.4.4, 13.5.2), or a question repeats |
| End state | the article drafted with issue, cause, resolution, audience and review date |
| Primary output | knowledge-article |
| Outputs | knowledge-article (Stored) |
| Inputs | knowledge-article (own); glossary (own); support-case (boundary); project (venture); postmortem (function); product (boundary); marketing-brand (boundary); raw-source (need) |
| Controls | the naming and tagging standard (13.6.2) |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | articles drafted per month; days from question to article |
| Done conditions | every article names its source cases or records [code: reference check]; every article has a review date [code: schema decode] |

APQC note (verbatim): "Creating, acquiring, refining, and maintaining content to ensure it is accurate, relevant, consistent, and aligned with organizational standards and intended use. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI). Apply metadata, tags, and semantic relationships to improve findability, compliance, and reuse."

### 13.6.6 Deliver approved content (APQC 21679)

Definition: Gets each article approved and delivered to the audience it was written for. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.6.6.1 Assess and approve content | a person's approval before use outside the team |
| 13.6.6.2 Publish approved content | the publication recorded in publications |
| 13.6.6.3 Store approved content | the article stored in its system of record |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an article is drafted |
| End state | the article approved, published to its audience and stored |
| Primary output | knowledge-article |
| Outputs | knowledge-article (Stored); publications (Stored) |
| Inputs | knowledge-article (own); knowledge-sources (own) |
| Controls | publication policy; access and retention (13.6.3) |
| Mechanisms | code (store, compute, compile); founder (decide, person store) |
| Measures | days from draft to approval |
| Done conditions | no article is used outside the team without a person's approval [person: signed act]; every publication passes the publication policy [code: publication gate] |

APQC note (verbatim): "Delivering approved content to intended audiences through appropriate channels, repositories, or platforms in accordance with defined standards and controls."

### 13.6.7 Control delivered content (APQC 21683)

Definition: Keeps delivered content right over time: evaluates it, archives it when it is stale, and deletes it when it must go. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.6.7.1 Evaluate content | evaluation: reuse count and review due, on the article |
| 13.6.7.2 Archive content | archived articles, taken down in publications |
| 13.6.7.3 Delete content | deleted articles (a person's decision when it cannot be undone) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an article's review date, or retention ends |
| End state | each article reviewed, archived or deleted |
| Primary output | knowledge-article |
| Outputs | knowledge-article (Stored); publications (Stored); decision: delete content (Decision) |
| Inputs | knowledge-article (own); publications (own); obligation (boundary) |
| Controls | access and retention (13.6.3) |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge); founder (decide, person store) |
| Measures | articles past their review date |
| Done conditions | no article is past its review date [code: count]; every deletion that cannot be undone is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Controlling the use, evaluation, retention, and disposition of delivered content to ensure continued relevance, compliance, and value over time. Includes monitoring content quality and semantic coherence."

### 13.7.1 Define and manage organizational performance strategy (APQC 21585)

Definition: Defines how the business measures itself: each measure, the question it answers, how it is computed, and the reading that would change what the business does. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.7.1.1 Define enterprise measurement models | the measures, each tied to a goal, with decision criteria |
| 13.7.1.2 Maintain enterprise measurement models | maintenance: a changed definition becomes a new measure dated from the day it takes force |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a goal is accepted, or a request for a new measure arrives from any group |
| End state | every goal has at least one measure with decision criteria |
| Primary output | measure |
| Outputs | measure (Stored) |
| Inputs | measure (own); goal (boundary); venture-goal (venture); strategic-initiative (boundary); process (function) |
| Controls | values (Strategy 1.2) |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | goals with a measure; measures with no decision criteria (dropped) |
| Done conditions | every measure has an information need, a unit and decision criteria [code: schema decode]; every measure serves a goal [code: reference check]; the founder accepted the measures [person: signed act] |

APQC note (verbatim): "Creating and implementing a strategy for managing organizational performance. The strategy should include approaches for measuring, tracking, streamlining, and improving internal performance. It encompasses a blueprint for the tactical measurement of internal processes and work force improvement, in alignment with Employee Metrics Developed and Managed [10526]."

### 13.7.2 Benchmark performance (APQC 11072)

Definition: Compares the business's figures with peers' from public sources and says what the gap means. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.7.2.1 Conduct performance assessments | a performance assessment computed from readings |
| 13.7.2.2 Develop benchmarking capabilities | a decision on which public sources and peer groups to use |
| 13.7.2.3 Conduct internal and external benchmarking | comparisons with peer figures |
| 13.7.2.4 Conduct gap analysis | the gap on each comparison, in hours or money a month |
| 13.7.2.5 Establish need for change | a need for change, as a request to 13.4 |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a measure has a year of readings, or the benchmark review falls due |
| End state | each compared measure has a dated comparison, marked comparable or not |
| Primary output | benchmark-comparison |
| Outputs | benchmark-comparison (Stored); decision: benchmark sources (Decision); request: change (Request) |
| Inputs | measure (own); measure-reading (own); industry-anatomy (boundary) |
| Controls | public sources only |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | measures benchmarked; gaps with a request |
| Done conditions | every comparison cites a public source and says if it is comparable [code: schema decode]; figures in two units are never compared [code: unit check] |

APQC note (verbatim): "Comparing organizational performance internally or externally with other organizations."

### 13.7.3 Evaluate performance (APQC 20147)

Definition: Takes the readings, finds the trends, reports what they mean, and asks for improvement where they fall short. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.7.3.1 Establish performance indicators (measures) | indicators: measures marked indicator with a target |
| 13.7.3.2 Establish monitoring frequency | the reading frequency on each measure |
| 13.7.3.3 Collect performance data | data collected by code from the sources each measure names |
| 13.7.3.4 Calculate performance measures | each reading computed and stored, once, never edited |
| 13.7.3.5 Identify performance trends | trends computed across readings |
| 13.7.3.6 Analyze performance | analysis of what moved and why |
| 13.7.3.7 Prepare performance reports | the compiled performance report |
| 13.7.3.8 Develop performance improvement plan | an improvement plan, as requests to 13.1.5 or 13.2.3 |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a measure's frequency comes due |
| End state | the reading stored, the report compiled, and a request raised for each reading outside its decision criteria |
| Primary output | measure-reading |
| Outputs | measure-reading (Computed); measure (Stored); performance-trends (Computed); performance-report (Compiled); request: improvement (Request) |
| Inputs | measure (own); goal (boundary); money-summary (boundary); strategic-initiative (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge) |
| Measures | readings on time; readings resting on too few observations |
| Done conditions | every reading names its source and count [code: schema decode]; every reading outside its criteria has a request [code: reference check] |

APQC note (verbatim): "Assessing process data, measures, and trends in an effort to evaluate process performance and identify possible improvements."

### 13.8.1 Identify needs from stakeholders (APQC 21459)

Definition: Writes down, before any analysis, the question a stakeholder needs answered and by when, and asks 13.2.3 to run it as a project. (drafted, person confirms)

APQC has no activities under this process; the process itself is the writer of its outputs.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a stakeholder asks a question that the records cannot answer directly |
| End state | the question in one sentence with a date, sent as a request |
| Primary output | request: analytics project |
| Outputs | request: analytics project (Request) |
| Inputs | goal (boundary); strategic-initiative (boundary); bet (boundary) |
| Controls | none |
| Mechanisms | capabilities agent (generate, judge); founder (decide, person store) |
| Measures | questions answered by their date |
| Done conditions | the request holds one question and a date [code: schema decode on the request] |

APQC note (verbatim): "Gathering information from stakeholders prior to conducting analytics."

### 13.8.2 Scope analytics project (APQC 21460)

Definition: Sizes the analytics project from the question and the data that exists, and sends the scope to the project. (drafted, person confirms)

APQC has no activities under this process; the process itself is the writer of its outputs.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the analytics project is accepted |
| End state | the scope (in, out, sources, date) on the project, by request |
| Primary output | request: project scope |
| Outputs | request: project scope (Request) |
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
| Outputs | request: add or revise bet (Request) |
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
| End state | a data set computed from the named sources |
| Primary output | analysis-data-set |
| Outputs | analysis-data-set (Computed) |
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
| Primary output | prepared-data-set |
| Outputs | prepared-data-set (Computed) |
| Inputs | analysis-data-set (computed) |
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
| Outputs | analysis-result (Computed) |
| Inputs | prepared-data-set (computed); bet (boundary) |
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
| Outputs | analytic-model (Computed) |
| Inputs | prepared-data-set (computed); venture-data-model (boundary) |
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
| Outputs | decision: model accepted (Decision) |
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
| Outputs | analytic-model (Computed) |
| Inputs | analytic-model (computed); prepared-data-set (computed) |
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
| Outputs | analysis-report (Compiled) |
| Inputs | analysis-result (computed); analytic-model (computed); goal (boundary) |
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
| Outputs | request: remedial action (Request) |
| Inputs | analysis-result (computed); process (function); postmortem (function) |
| Controls | none |
| Mechanisms | capabilities agent (generate, judge) |
| Measures | remedial requests accepted |
| Done conditions | every shortcoming has a request to its owner, found by T8 [code: reference check] |

APQC note (verbatim): "Determining the steps that need to be taken to correct the shortcomings."

### 13.9.1 Determine environmental health and safety impacts (APQC 11180)

Definition: Finds how the business's products, services and operations affect the environment and the health and safety of its people, and has them audited. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.9.1.1 Evaluate environmental impact of products, services, and operations | environmental impacts, as requests to Risk and compliance to register them as risks |
| 13.9.1.2 Conduct health and safety and environmental audits | health, safety and environmental audits, asked of Risk and compliance (owner of audit) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new product, site, asset or supplier, or the yearly EHS review |
| End state | every impact registered as a risk by request and an audit requested |
| Primary output | request: register EHS risk |
| Outputs | request: register EHS risk (Request); request: EHS audit (Request) |
| Inputs | product (boundary); fixed-asset (boundary); lease (boundary); supplier (boundary); hazardous-substance (boundary); risk (boundary); obligation (boundary) |
| Controls | none |
| Mechanisms | capabilities agent (generate, judge); founder (decide, person store) |
| Measures | impacts with a registered risk |
| Done conditions | every impact found has a request to Risk and compliance [code: reference check] |

APQC note (verbatim): "Determining the impact of EHS offering--and the procedures it employs to process them--on the environment at large, as well as the health and safety of employees. Evaluate the environmental impact of the organization's products, services, and operations. Conduct health, safety, and environmental audits."

### 13.9.2 Develop EHS program (APQC 11181)

Definition: Sets the business's EHS policy from its requirements and risks, and records each EHS event. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.9.2.1 Identify regulatory and stakeholder requirements | regulatory and stakeholder requirements, as requests to Risk and compliance (owner of obligation) |
| 13.9.2.2 Assess future risks and opportunities | future risks and opportunities, as requests (owner of risk) |
| 13.9.2.3 Create EHS policy | the EHS policy (a decision) |
| 13.9.2.4 Record and manage EHS events | each EHS event recorded; a serious one opens a postmortem (13.3.3) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the EHS impacts are known, or an EHS event happens |
| End state | the policy decided; every event recorded |
| Primary output | decision: EHS policy |
| Outputs | decision: EHS policy (Decision); ehs-event (Stored); request: EHS obligations and risks (Request) |
| Inputs | obligation (boundary); risk (boundary); ehs-event (own) |
| Controls | decision rights |
| Mechanisms | capabilities agent (generate, judge); founder (decide, person store) |
| Measures | events recorded within a day |
| Done conditions | each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check]; every event has a date, place and severity [code: schema decode] |

APQC note (verbatim): "Identify the requirements for regulation and shareholders. Assess future risks and opportunities. Develop a policy for the EHS program. Record and manage EHS program events."

### 13.9.3 Monitor and manage EHS program (APQC 21587)

Definition: Runs the EHS program: weighs its costs and benefits, reports its performance, and asks for the programs and training it needs. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.9.3.1 Manage EHS costs and benefits | EHS costs and benefits, computed from Finance's money summary |
| 13.9.3.2 Measure and report EHS performance | the compiled EHS performance report (measures asked of 13.7) |
| 13.9.3.3 Implement emergency response program | an emergency response program, as a request to 13.1 for a process |
| 13.9.3.4 Implement pollution prevention program | a pollution prevention program, as a request to 13.1 for a process |
| 13.9.3.5 Train and educate functional employees | EHS training, asked of Human Capital |
| 13.9.3.6 Provide EHS support | support: answers to staff drafted and held for a person |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the EHS reporting period ends, or an event crosses a line |
| End state | the report compiled and every program and training need requested |
| Primary output | ehs-report |
| Outputs | ehs-report (Compiled); request: EHS process (Request); request: EHS training (Request); measure (Stored, its own definition) |
| Inputs | ehs-event (own); measure-reading (function); money-summary (boundary); obligation (boundary) |
| Controls | the EHS policy (13.9.2) |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge); founder (decide, person store) |
| Measures | recordable events per period |
| Done conditions | the report cites every event in the period [code: reference check] |

APQC note (verbatim): "Managing the performance, costs and benefits of EHS. Measure and report the performance of EHS. Implement plans for emergency response and pollution prevention. Train and educate employees. Provide EHS support."

### 13.10.1 Develop sustainability capability (APQC 21589)

Definition: Sets what sustainability means for this business: its requirements, goals, policies, measures and plans. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.10.1.1 Identify sustainability requirements | disclosure, governance and performance requirements, in the policy decision; disclosure duties asked of Risk and compliance as obligations |
| 13.10.1.2 Establish sustainability goals/objectives | sustainability goals, asked of Strategy (owner of goal) |
| 13.10.1.3 Create sustainability policies | sustainability policies (a decision) |
| 13.10.1.4 Define sustainability measures | measures, asked of 13.7 |
| 13.10.1.5 Create sustainability plan(s) | plans, as a request to 13.2.3 for a sustainability project |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | Strategy's sustainability strategy is accepted, or a disclosure duty arises |
| End state | the policy decided and every request raised |
| Primary output | decision: sustainability policy |
| Outputs | decision: sustainability policy (Decision); request: sustainability goals (Request); request: disclosure obligations (Request); request: sustainability project (Request); measure (Stored, its own definition) |
| Inputs | long-term-strategy (boundary); obligation (boundary); supplier (boundary); relationship (boundary); money-summary (boundary) |
| Controls | decision rights; publication policy |
| Mechanisms | capabilities agent (generate, judge); founder (decide, person store) |
| Measures | requirements with an owner |
| Done conditions | each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Developing sustainability (ESG) capabilities for the organization. Understand and communicate legal, regulatory, and social/environmental requirements. Establish policies, objectives, guidelines and approaches for ESG efforts and reporting."

### 13.10.2 Manage sustainability capability (APQC 21598)

Definition: Keeps sustainability going across the business: training, support, and the sustainability statement. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.10.2.1 Provide sustainability training | sustainability training, asked of Human Capital |
| 13.10.2.2 Provide sustainability support | support: replies to stakeholders drafted, held for a person and sent by External Relationships |
| 13.10.2.3 Perform sustainability reporting | reporting: performance from readings, and the compiled sustainability statement |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the reporting period ends, or a stakeholder asks |
| End state | the statement compiled and approved; replies sent by their owner |
| Primary output | sustainability-statement |
| Outputs | sustainability-statement (Compiled); request: sustainability training (Request); request: send statement (Request) |
| Inputs | measure-reading (function); relationship (boundary); money-summary (boundary) |
| Controls | publication policy |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge); founder (decide, person store) |
| Measures | statements issued on time |
| Done conditions | the statement cites every reading it uses [code: reference check]; a person approved it before it was issued [person: signed act] |

APQC note (verbatim): "Managing sustainability across the organization. Provide training, support, reporting, and oversight to the distributed sustainability efforts across functional units and support services."

