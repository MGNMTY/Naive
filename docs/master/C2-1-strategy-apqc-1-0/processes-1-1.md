# Strategy: the processes of 1.1 Define the business concept and long-term vision

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 1.1.1 Assess the external environment (APQC 10017)

Definition: Describes the world outside the business that can change its fate: who competes, what the industry is like, how big the market is and where it is moving. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.1.1.1 Identify competitors | competitor entries |
| 1.1.1.2 Analyze and evaluate competition | evaluation on each competitor entry |
| 1.1.1.3 Identify potential product or service alternatives | alternatives as competitor entries of kind alternative |
| 1.1.1.4 Identify economic trends | economic trends in market-analysis |
| 1.1.1.5 Identify political and regulatory factors | political and regulatory factors in industry-anatomy |
| 1.1.1.6 Identify environmental factors | environmental factors in industry-anatomy |
| 1.1.1.7 Identify social and cultural changes | social and cultural changes in market-analysis |
| 1.1.1.8 Assess new technologies | technology shifts in industry-anatomy |
| 1.1.1.9 Analyze demographics | demographics and market size (TAM, SAM, SOM) in market-analysis |
| 1.1.1.10 Evaluate intellectual property | intellectual property held by others in industry-anatomy |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new venture after intake, or the scheduled competitor review (today's competitor-review workflow is a run of this process) |
| End state | competitor list, industry-anatomy and market-analysis each accepted, with sources |
| Primary output | market-analysis |
| Outputs | competitor (Stored); industry-anatomy (Stored); market-analysis (Stored) |
| Inputs | validation-problem (own); stakeholder-profile (own); product (boundary); competitor-signals (computed) |
| Controls | publication-policy (sources must be public); venture phase |
| Mechanisms | strategy agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | share of market-analysis fields with a cited source; days since last competitor review |
| Done conditions | every competitor entry has at least one source [code: schema decode plus source link check]; TAM, SAM and SOM each have a method and a source [code: schema decode]; the founder accepted the market-analysis [person: signed act] |

APQC note (verbatim): "Assessing all forces, entities, and systems that are external to an organization but can affect its operation. Analyze far-reaching currents in the macroeconomic situation, assess the competition, evaluate technological changes, and identify societal as well as ecological issues of concern. Create a big-picture understanding of externalities, with sufficient depth across individual aspects."

### 1.1.2 Survey market and determine customer needs and wants (APQC 10018)

Definition: Finds out what customers need and want, by research planned in advance; states the problem and what the research concluded. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.1.2.1 Conduct qualitative/quantitative research and assessments | the validation plan, each pre-registration, interviews and feedback (today's run-experiment workflow is a run of this activity) |
| 1.1.2.2 Capture customer needs and wants | captured needs and wants in validation-problem |
| 1.1.2.3 Assess customer needs and wants | the research synthesis and the computed product-market-fit signal |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake names a problem, or a pre-registered experiment is due |
| End state | the problem accepted by the founder; a research synthesis citing every interview it used |
| Primary output | validation-problem |
| Outputs | validation-problem (Stored); validation-plan (Stored); pre-registration (Stored); validation-interview (Stored); validation-feedback (Stored); validation-pricing (Stored); validation-solution (Stored); research-synthesis (Stored); product-market-fit (Computed) |
| Inputs | stakeholder-profile (own); product (boundary) |
| Controls | pre-registration before results are read; no personal data beyond what consent allows |
| Mechanisms | strategy agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | interviews per accepted problem; share of claims in the synthesis traced to an interview |
| Done conditions | each experiment's pre-registration predates its first result [code: timestamps on the timeline]; every synthesis claim cites an interview or feedback entry [code: reference check]; the founder accepted the problem [person: signed act] |

APQC note (verbatim): "Examining the market to identify customer required solutions. Assess the relevant market(s) to determine the products/services that are needed or wanted by customers. Carry out quantitative and qualitative analyses to capture and investigate products/services. Employ creative techniques that allow for a closer appreciation of the customer, and design relevant solutions."

### 1.1.3 Assess the internal environment (APQC 10019)

Definition: Describes the business as it is: how it is organized, how it runs, what its systems are, how healthy its money is, what it is good at; what it must not do. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.1.3.1 Analyze organizational characteristics | organizational characteristics in constraints |
| 1.1.3.2 Analyze internal operations | internal operations in constraints |
| 1.1.3.3 Create baselines for current processes | process baselines in constraints |
| 1.1.3.4 Analyze systems and technology | systems and technology, read from IT's connections |
| 1.1.3.5 Analyze financial health | financial health, read from Finance's money summary |
| 1.1.3.6 Identify core competencies | core competencies, as strengths and weaknesses in swot |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | after intake; when Finance or IT changes a record this process reads |
| End state | constraints and the strengths and weaknesses accepted |
| Primary output | constraints |
| Outputs | constraints (Stored); swot (Stored) |
| Inputs | goal (function); budget (boundary); money-summary (boundary); connection (boundary); team-plan (boundary); product (boundary) |
| Controls | venture phase |
| Mechanisms | strategy agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | constraints with a stated reason; strengths and weaknesses each backed by a record |
| Done conditions | each constraint has a reason and an owner who may lift it [code: schema decode]; each strength or weakness cites a record [code: reference check]; the founder accepted the constraints [person: signed act] |

APQC note (verbatim): "Undertaking a review of the organization's in-house skills and resources in order to create a big-picture understanding of internal capacities. Assess the organization's capabilities in order to advance the advantageous and weed out the detrimental aspects. Identify synergic associations within the backdrop of the forces and players active in the market, and take into account all externalities."

### 1.1.4 Establish strategic vision (APQC 10020)

Definition: States where the business means to be; who must share that picture: it writes the vision and the stakeholder profile for each role. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.1.4.1 Define the strategic vision | the vision |
| 1.1.4.2 Align stakeholders around strategic vision | the stakeholder profile per role (customer, investor, lender, employee, cofounder); the compiled alignment map (C3) |
| 1.1.4.3 Communicate strategic vision to stakeholders | requests to Marketing and Sales and External Relationships to communicate the vision |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, or a change to the venture-goal |
| End state | vision accepted; a profile accepted for every role the founder named |
| Primary output | vision |
| Outputs | vision (Stored); stakeholder-profile (Stored); alignment-map (Compiled); request: communicate vision (Request) |
| Inputs | venture-goal (venture); validation-problem (own); constraints (own); goal (function); people (venture); stakeholder-list (computed) |
| Controls | venture phase; decision rights |
| Mechanisms | strategy agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | roles with an accepted profile; relationships with alignment known |
| Done conditions | the founder accepted the vision [person: signed act]; each named role has an accepted profile [code: count against the founder's answer (C3 coverage)] |

APQC note (verbatim): "Establishing the organization's long-term vision as a strategic positioning and engagement of stakeholders. Institute the vision by creating strategic orientations of all stakeholders. Understand the strategy development frameworks in this context."

### 1.1.5 Conduct organization restructuring opportunities (APQC 16792)

Definition: Looks for ways to change the shape of the business (merge, split, sell a part, partner) and decides whether to pursue one. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.1.5.1 Identify restructuring opportunities | candidate restructuring options |
| 1.1.5.2 Perform due-diligence | due diligence on each, as evidence on the decision |
| 1.1.5.3 Analyze deal options | the deal analysis and the decision, with requests to Finance and External Relationships if a deal goes ahead |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an offer arrives, or the review set by a goal falls due |
| End state | a decision taken (pursue one option or none) |
| Primary output | decision: restructuring |
| Outputs | decision: restructuring (Decision); request: carry out deal (Request) |
| Inputs | goal (function); constraints (own); ownership (boundary); exit (function); money-summary (boundary); competitor (own) |
| Controls | founder agreement; decision rights |
| Mechanisms | strategy agent (generate, judge); founder (decide, person store) |
| Measures | days from offer to decision |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Examining the scope and contingencies for restructuring based on market situation and internal realities. Map the market forces over which any and all probabilities can be probed for utility and viability. Once the restructuring options have been analyzed and the due-diligence performed, execute the deal. Consider seeking professional services for assistance in formalizing these opportunities."
