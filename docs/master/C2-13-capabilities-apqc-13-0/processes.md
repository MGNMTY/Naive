# Capabilities: the element tree, definitions and processes

Up: [the Capabilities view](README.md)

Re-derived on 2026-12-15 under the metamodel. Our definitions are marked (drafted, person confirms). APQC's text is kept word for word as a reference note. PCF 8.0 has ten process groups in 13.0 and 46 processes. No element is added. A measure's figure, the measure-reading, is computed on read and stored nowhere; only a measure's definition is stored. The activities built so far still store a figure they read as a metric reading ([Open work](README.md#open-work)). An Outputs line names the records of a process, and `writes.ts` beside its program names every field and every request.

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
| 13.8 Develop, manage, and deliver analytics | answers to stakeholders' questions from data, through stored data sets and analysis results, computed models and compiled reports |
| 13.9 Manage environmental health and safety (EHS) | the EHS policy, the EHS events and the EHS performance report |
| 13.10 Manage sustainability | the sustainability policy and the sustainability statement |

APQC note (verbatim): "Performing activities by an organization that are fundamental to the successful operation of the organization, even across functions in a business. Capabilities defined in the PCF include business process management; portfolio, program, and project management; quality management; change management; benchmarking; environmental health and safety management; and knowledge management."

### 13.1 Manage business processes (APQC 16378)

Definition: Governs, frames, defines, runs and improves the business's processes. It owns the business processes records and runs the amendment procedure (B5) for this business. (drafted, person confirms)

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

Definition: Says what quality means for each output, checks outputs against it, and learns from every non-conformance. It owns the enterprise quality records. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.3.1 Establish quality requirements | the quality plan: critical-to-quality characteristics, controls, sampling and measurement methods |
| 13.3.2 Evaluate performance to requirements | a computed evaluation of outputs against the plan, and a person's disposition of each non-conforming result |
| 13.3.3 Manage non-conformance | a postmortem per non-conformance, with corrective and preventive actions |
| 13.3.4 Implement and maintain the enterprise quality management system (EQMS) | the quality strategy, policy, scope and targets in the quality plan, and an assessment on record of the quality system |

APQC note (verbatim): "Managing organizational attributes that are closely associated with the quality of output. Determine the quality requirements. Evaluate the correspondence between the quality performance and requirements. Manage non-conformance activities. Ensure implementation and maintenance of the enterprise quality management system."

### 13.4 Manage change (APQC 11074)

Definition: Plans, designs, carries out and sustains each change to how the business works, on its people side. It owns the changes records. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.4.1 Plan for change | the change plan's scope, current and future state, readiness and impact, and the stakeholders in the register |
| 13.4.2 Design the change | the change management, communication and training plans, and the adoption measures asked of 13.7 |
| 13.4.3 Implement change | the sponsor's commitment, the process and system changes asked of their owners, and computed adoption |
| 13.4.4 Sustain improvement | sustained performance, lessons kept as knowledge articles, and corrective action on the change plan |

APQC note (verbatim): "Planning, designing, and implementing the change. Ensure improvement in the change process."

### 13.5 Develop and manage enterprise-wide knowledge management (KM) capability (APQC 11073)

Definition: Decides how the business keeps and reuses what it knows, and checks how well that works. It owns no stored record: what it writes is owned at 13.0, by the venture or by the business, and it asks the owners of whatever else it needs. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.5.1 Develop KM strategy | the KM strategy (a decision), with requests for funding, IT, training and measures |
| 13.5.2 Assess KM capabilities | an assessment on record of KM maturity and gaps, with requests to 13.6 for missing articles |
| 13.5.3 Design and implement KM capabilities | decisions on new KM approaches, with requests to carry them out |
| 13.5.4 Evolve and sustain KM capabilities | decisions that change the approaches, with requests to sustain them |

APQC note (verbatim): "Creating and administering the capability of the organization's knowledge management function. Develop a strategy for knowledge management. Assess capabilities of the knowledge management function."

### 13.6 Manage Content (APQC 21646)

Definition: Keeps the business's content: its knowledge articles, the taxonomy, where each kind of content lives and what has been published. It owns the content records. (drafted, person confirms)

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

Definition: Defines how the business measures itself, takes the readings, compares them with peers and says what the figures mean. It owns the measures and benchmarks records. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.7.1 Define and manage organizational performance strategy | the measures, each tied to a goal with decision criteria |
| 13.7.2 Benchmark performance | benchmark comparisons with public peer figures, their gaps, and the need for change, as a decision with the project and the change it starts |
| 13.7.3 Evaluate performance | readings, trends, the performance report and improvement requests |

APQC note (verbatim): "Defining and managing measurement and benchmarking. Measure and benchmark the performance of internal processes, as well as the organization as a whole."

### 13.8 Develop, manage, and deliver analytics (APQC 20959)

Definition: Answers a stakeholder's question from data: it scopes the question as a project, tests hypotheses, prepares data, builds and reviews models, reports and names remedial actions. It owns two stored records, the data set and the analysis result: models and reports are derived from them. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.8.1 Identify needs from stakeholders | the question and its date, as a decision and a proposed analytics project |
| 13.8.2 Scope analytics project | the analytics project's scope, written on the project |
| 13.8.3 Develop and manage hypotheses | hypotheses, as requests to Strategy to add or revise bets |
| 13.8.4 Collect data | a data set on record, from named sources |
| 13.8.5 Prepare data | a cleaned data set on record, with every cleaning step |
| 13.8.6 Analyze data | an analysis result on record |
| 13.8.7 Create data models | a computed data model |
| 13.8.8 Review data models with stakeholders | a person's decision that the model answers the question |
| 13.8.9 Refine data models | the refined data model |
| 13.8.10 Report on analysis | the compiled analysis report |
| 13.8.11 Identify remedial actions | requests for remedial action to the owners of the affected records |

APQC note (verbatim): "Creating new and improving existing analytical capabilities to enhance data management pipeline."

### 13.9 Manage environmental health and safety (EHS) (APQC 11179)

Definition: Finds the business's environmental, health and safety impacts, sets its EHS policy, records EHS events and reports EHS performance. It owns the EHS records. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.9.1 Determine environmental health and safety impacts | the environmental aspects and their measures, with requests for obligations, controls and audits |
| 13.9.2 Develop EHS program | the EHS policy (a decision), and EHS events |
| 13.9.3 Monitor and manage EHS program | the EHS performance report, and requests for budget, drills and training |

APQC note (verbatim): "Determining the impacts of environmental health and safety. Create and implement the EHS program. Train and educate employees of the EHS function. Oversee and manage the EHS program."

### 13.10 Manage sustainability (APQC 21588)

Definition: Sets the business's sustainability requirements, policies and plans, and reports on them. It owns no stored record: the project steps it writes are owned at 13.0, projects are the venture's, a material topic is the business's, and goals and obligations are asked of their owners. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 13.10.1 Develop sustainability capability | the sustainability policy (a decision), the topics it covers, its measures and its plan as a project, with requests for goals, obligations, a policy and controls |
| 13.10.2 Manage sustainability capability | the compiled sustainability statement, and requests for training and outside replies |

APQC note (verbatim): "Developing and managing sustainability practices for the organization. Ensure proper understanding and communication of ESG standards, requirements, capabilities, and future trends. Promote awareness, alignment, and continuity."

## 3. Level 3: the processes

Outputs are typed per B4: Stored, Computed or Compiled; a Decision is a B6 node and a Request a B8 node. Input sources: own (this process group owns it), function (another Capabilities group owns it, handed down by 13.0), boundary (another function owns it, declared at 13.0), venture, computed, need (B5). Every done condition counts toward a verified outcome only when code checked it and left evidence (B11).

Each process group has its own page:

- [13.1 Manage business processes](processes-13-1.md): 13.1.1 to 13.1.5
- [13.2 Manage portfolio, program, and project](processes-13-2.md): 13.2.1 to 13.2.3
- [13.3 Manage enterprise quality](processes-13-3.md): 13.3.1 to 13.3.4
- [13.4 Manage change](processes-13-4.md): 13.4.1 to 13.4.4
- [13.5 Develop and manage enterprise-wide knowledge management (KM) capability](processes-13-5.md): 13.5.1 to 13.5.4
- [13.6 Manage Content](processes-13-6.md): 13.6.1 to 13.6.7
- [13.7 Measure and benchmark](processes-13-7.md): 13.7.1 to 13.7.3
- [13.8 Develop, manage, and deliver analytics](processes-13-8.md): 13.8.1 to 13.8.11
- [13.9 Manage environmental health and safety (EHS)](processes-13-9.md): 13.9.1 to 13.9.3
- [13.10 Manage sustainability](processes-13-10.md): 13.10.1 and 13.10.2
