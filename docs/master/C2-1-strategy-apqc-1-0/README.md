# C2.1 Strategy (APQC 1.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived 2026-12-15 |
| Verification method | analysis: the review C checker over the derivation table of this view, with a rule test that breaks each rule (section 12); analysis: the lifecycle models (Document, Goal and Program) in [`models/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). TLC finds no error on each design config, and each anyone config breaks AgentNeverMoves (Build contracts) |
| Evidence | the review C checker over the derivation table of this view, exit 0 with no failure (section 12); the checker ran outside the repository, and a check for it in the repository is not built (owner F-master); [`kinds/`](kinds/), one build contract per kind |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 1.0 Develop Vision and Strategy, Definitions and Key Measures (K012574); pcf.json on main; views B1, B4, B5, B7, B8, B9, B11, C1, C3, C6, the light-folded C2.1 |
| Fold pass | re-derived 2026-12-15; group C review fixes verified by Torian 14:51Z |

This view replaces the light-folded C2.1. Every authored item is marked (drafted, person confirms). APQC text is kept word for word as a reference note, apart from our definitions. PCF 8.0 has four process groups in 1.0 (1.1 to 1.4) and 24 processes; the brief named three groups, so 1.4 is included. The tables were generated from the review C derivation table, which this repository does not keep, so this file is the table.

## 1. The tree

```mermaid
flowchart TB
  V[0 Venture]
  V --> S[1.0 Develop Vision and Strategy]
  S --> G11["1.1 Define the business concept and long-term vision"]
  G11 --> P111["1.1.1 Assess the external environment"]
  G11 --> P112["1.1.2 Survey market and determine customer needs and wants"]
  G11 --> P113["1.1.3 Assess the internal environment"]
  G11 --> P114["1.1.4 Establish strategic vision"]
  G11 --> P115["1.1.5 Conduct organization restructuring opportunities"]
  S --> G12["1.2 Develop business strategy"]
  G12 --> P121["1.2.1 Develop overall mission statement"]
  G12 --> P122["1.2.2 Define and evaluate strategic options to achieve the mission"]
  G12 --> P123["1.2.3 Set/Develop long-term enterprise strategy"]
  G12 --> P124["1.2.4 Coordinate and align cross-functional and process strategies"]
  G12 --> P125["1.2.5 Create organizational design"]
  G12 --> P126["1.2.6 Develop and set organizational objectives"]
  G12 --> P127["1.2.7 Formulate business unit strategies"]
  G12 --> P128["1.2.8 Develop customer experience strategy"]
  G12 --> P129["1.2.9 Communicate strategies internally and externally"]
  S --> G13["1.3 Develop and measure strategic initiatives"]
  G13 --> P131["1.3.1 Develop strategic initiatives"]
  G13 --> P132["1.3.2 Evaluate strategic initiatives"]
  G13 --> P133["1.3.3 Select strategic initiatives"]
  G13 --> P134["1.3.4 Establish high-level measures"]
  G13 --> P135["1.3.5 Execute strategic initiatives"]
  G13 --> P136["1.3.6 Review execution of strategic initiatives"]
  G13 --> P137["1.3.7 Refine strategic initiatives and project plans as needed"]
  S --> G14["1.4 Develop and maintain business models"]
  G14 --> P141["1.4.1 Develop business models"]
  G14 --> P142["1.4.2 Maintain business models"]
  G14 --> P143["1.4.3 Establish business model governance"]
```

4 process groups, 24 processes, 83 activities (one an amendment). Activity rows name only what each adds.

## 2. Level 1 and level 2: definitions and children

### 1.0 Develop Vision and Strategy (APQC 10002)

Definition: Strategy decides what the business is for, where it means to go and which bets it funds to get there. It owns the concept, the strategy, the initiatives and the business model, and hands them to every other function as controls. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 1.1 Define the business concept and long-term vision | the concept: what the world, the customer and the business itself look like, the stakeholder profiles, and the vision |
| 1.2 Develop business strategy | the strategy: mission, values, options, long-term strategy, objectives and the customer experience strategy |
| 1.3 Develop and measure strategic initiatives | the initiatives that carry the strategy out, with their value, selection and measures |
| 1.4 Develop and maintain business models | the business model that says how value is created, delivered and captured |

APQC note (verbatim): "Establishing a direction and vision for an organization. This involves defining the business concept and long-term vision, as well as developing the business strategy and managing strategic initiatives. Processes in this category focus on creating a vision, a mission, and strategic objectives, and culminate in creating measures to ensure that the organization is moving in the desired direction."

### 1.1 Define the business concept and long-term vision (APQC 17040)

Definition: Builds the picture the strategy stands on: the outside world, the customer's needs, the business's own capabilities and constraints, the stakeholder profiles and the vision. Owns the concept and vision master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 1.1.1 Assess the external environment | the outside: competitors, industry, market size and trends |
| 1.1.2 Survey market and determine customer needs and wants | the customer: researched problem, needs and wants, and what the research concluded |
| 1.1.3 Assess the internal environment | the inside: constraints, strengths and weaknesses, financial health |
| 1.1.4 Establish strategic vision | the vision, and the stakeholder profiles that say who must align with it |
| 1.1.5 Conduct organization restructuring opportunities | a decision on restructuring (merge, sell part, partner), with requests to the functions that carry a deal out |

APQC note (verbatim): "Creating a conceptual framework of the organization's business activity and strategic vision with long-term applicability. Scout the organization's internal capabilities, as well as the customer's needs and desires, to identify a fit that can be used to advance a conceptual structure of the organization's business activity. Conduct analysis in light of relevant externalities and large-scale shifts in the market landscape."

### 1.2 Develop business strategy (APQC 10015)

Definition: Turns the concept into choices: why the business exists, what it values, which options it takes, its long-term strategy and objectives, and how customers should experience it. Owns the business strategy master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 1.2.1 Develop overall mission statement | the mission and the values |
| 1.2.2 Define and evaluate strategic options to achieve the mission | the strategic options, the value proposition and the opportunities and threats |
| 1.2.3 Set/Develop long-term enterprise strategy | the long-term strategy per area (partners, sustainability, exit, innovation, support, shared services, lean) |
| 1.2.4 Coordinate and align cross-functional and process strategies | a computed check that every function's goals and initiatives serve Strategy's objectives |
| 1.2.5 Create organizational design | a decision on organizational design, with a request to Human Capital for the team plan |
| 1.2.6 Develop and set organizational objectives | the organizational objectives (goals) with baselines |
| 1.2.7 Formulate business unit strategies | one strategy view per business unit, compiled from objectives and products |
| 1.2.8 Develop customer experience strategy | the customer experience strategy, read against the customer stakeholder profile |
| 1.2.9 Communicate strategies internally and externally | a compiled strategy brief per audience, with requests to the functions that communicate it |

APQC note (verbatim): "Developing an organization's mission statement, strategy, and business design. Create a concise statement that clearly articulates the mission of the organization, outlining practicable targets to Establish a strategic vision [10020]. Delineate strategic options by matching these alternatives with the organization's internal capabilities. Create an organizational design, and identify goals by developing strategies at the functional and process levels."

### 1.3 Develop and measure strategic initiatives (APQC 10016)

Definition: Turns objectives into funded work: develops, values, selects, measures, launches, reviews and refines strategic initiatives. Owns the strategic initiatives master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 1.3.1 Develop strategic initiatives | candidate initiatives tied to objectives |
| 1.3.2 Evaluate strategic initiatives | each initiative's business and customer value |
| 1.3.3 Select strategic initiatives | the selected and prioritized initiatives |
| 1.3.4 Establish high-level measures | each initiative's measures and baselines |
| 1.3.5 Execute strategic initiatives | requests to the performing functions to start each selected initiative |
| 1.3.6 Review execution of strategic initiatives | a computed review of execution against measures |
| 1.3.7 Refine strategic initiatives and project plans as needed | refined initiatives and plans |

APQC note (verbatim): "Managing strategic initiatives, from development through selection, execution, and evaluation. Conduct and oversee strategic projects supporting long-term objectives. Administer programs of strategic significance by developing such initiatives, select the most appropriate projects, and formulate measures to assess their impact."

### 1.4 Develop and maintain business models (APQC 20944)

Definition: Says how the business creates, delivers and captures value, keeps that model current, and governs who may change it. Owns the business models master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 1.4.1 Develop business models | the business model, assembled, approved and adopted |
| 1.4.2 Maintain business models | updates to the model from feedback |
| 1.4.3 Establish business model governance | decisions that govern changes to the model (a control on 1.4.1 and 1.4.2) |

APQC note (verbatim): "Establishing how an organization creates, delivers and captures value or makes profit. Identify the products or services that a business will sell, its target market, anticipated expenses, and other core aspects of its modus operandi. Revise the plan as required to reflect changing circumstances."

## 3. Level 3: the processes

Outputs are typed per B4: Stored, Computed or Compiled; a Decision is a B6 node and a Request a B8 node. Input sources: own (this process group owns it), function (another Strategy group owns it, handed down by 1.0), boundary (another function owns it, declared at 1.0), venture, computed. Every done condition counts toward a verified outcome only when code checked it and left evidence (B11).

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

Definition: Finds out what customers need and want, by research planned in advance, and states the problem and what the research concluded. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.1.2.1 Conduct qualitative/quantitative research and assessments | the validation plan, each pre-registration, interviews and feedback (today's run-experiment workflow is a run of this activity) |
| 1.1.2.2 Capture customer needs and wants | captured needs and wants in validation-problem |
| 1.1.2.3 Assess customer needs and wants | the research synthesis and the computed product-market-fit signal |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake names a problem, or a pre-registered experiment is due |
| End state | the problem accepted by the founder, and a research synthesis citing every interview it used |
| Primary output | validation-problem |
| Outputs | validation-problem (Stored); validation-plan (Stored); pre-registration (Stored); validation-interview (Stored); validation-feedback (Stored); validation-pricing (Stored); validation-solution (Stored); research-synthesis (Stored); product-market-fit (Computed) |
| Inputs | stakeholder-profile (own); product (boundary) |
| Controls | pre-registration before results are read; no personal data beyond what consent allows |
| Mechanisms | strategy agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | interviews per accepted problem; share of claims in the synthesis traced to an interview |
| Done conditions | each experiment's pre-registration predates its first result [code: timestamps on the timeline]; every synthesis claim cites an interview or feedback entry [code: reference check]; the founder accepted the problem [person: signed act] |

APQC note (verbatim): "Examining the market to identify customer required solutions. Assess the relevant market(s) to determine the products/services that are needed or wanted by customers. Carry out quantitative and qualitative analyses to capture and investigate products/services. Employ creative techniques that allow for a closer appreciation of the customer, and design relevant solutions."

### 1.1.3 Assess the internal environment (APQC 10019)

Definition: Describes the business as it is: how it is organized, how it runs, what its systems are, how healthy its money is, what it is good at, and what it must not do. (drafted, person confirms)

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
| Trigger | after intake, and when Finance or IT changes a record this process reads |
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

Definition: States where the business means to be, and who must share that picture: it writes the vision and the stakeholder profile for each role. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.1.4.1 Define the strategic vision | the vision |
| 1.1.4.2 Align stakeholders around strategic vision | the stakeholder profile per role (customer, investor, lender, employee, cofounder), and the compiled alignment map (C3) |
| 1.1.4.3 Communicate strategic vision to stakeholders | requests to Marketing and Sales and External Relationships to communicate the vision |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, or a change to the venture-goal |
| End state | vision accepted, and a profile accepted for every role the founder named |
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

### 1.2.1 Develop overall mission statement (APQC 10037)

Definition: States in a few sentences what the business does, for whom and why, and what it holds to and will not do. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.2.1.1 Define current business | a draft description of the current business (no record: input to 1.2.1.2) |
| 1.2.1.2 Formulate mission | the mission |
| 1.2.1.3 Communicate mission | a request to Marketing and Sales to communicate it |
| 1.2.1.N1 Define values and what the business will not do (amendment, membership test pending) | the values, including what the business will not do (amendment) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the vision is accepted, or the founder opens the business strategy document |
| End state | mission and values accepted by the founder |
| Primary output | mission |
| Outputs | mission (Stored); values (Stored); request: communicate mission (Request) |
| Inputs | venture-goal (venture); vision (own); validation-problem (own); stakeholder-profile (own); constraints (own); product (boundary) |
| Controls | decision rights |
| Mechanisms | strategy agent (generate, judge); founder (decide, person store) |
| Measures | revisions per year; share of strategy records that cite the mission |
| Done conditions | the founder accepted the mission [person: signed act]; the founder accepted the values [person: signed act] |

APQC note (verbatim): "Establishing an overarching, compact statement that concisely underscores the mission of the organization. Define and communicate a clear and succinct mission statement, which encapsulates how the organization aims to proceed in order to Establish a strategic vision [10020]. Solicit critical inputs from senior management and strategy executives, and collaborate with marketing or personnel from allied functions."

### 1.2.2 Define and evaluate strategic options to achieve the mission (APQC 10038)

Definition: Lists the ways the business could reach its mission, weighs each, and says why customers will choose it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.2.2.1 Define strategic options | options |
| 1.2.2.2 Assess and analyze impact of each option | impact of each option, and the bets behind them |
| 1.2.2.3 Evaluate B2B options | B2B options |
| 1.2.2.4 Evaluate B2C options | B2C options |
| 1.2.2.5 Evaluate partner/alliance options | partner and alliance options |
| 1.2.2.6 Evaluate IP acquisition options | IP acquisition options |
| 1.2.2.7 Evaluate innovation options | innovation options |
| 1.2.2.8 Evaluate sustainability options | sustainability options |
| 1.2.2.9 Evaluate global support options | global support options |
| 1.2.2.10 Evaluate shared services options | shared services options |
| 1.2.2.11 Evaluate lean/continuous improvement options | lean and continuous improvement options |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the mission is accepted, or a bet review falls due |
| End state | options weighed, the value proposition accepted, and opportunities and threats written |
| Primary output | value-proposition |
| Outputs | value-proposition (Stored); swot (Stored); bet (Stored) |
| Inputs | mission (own); validation-problem (own); stakeholder-profile (own); constraints (own); goal (function); market-analysis (own); industry-anatomy (own); competitor (own); money-summary (boundary); product (boundary); research-synthesis (own); validation-pricing (own); validation-solution (own) |
| Controls | venture phase |
| Mechanisms | strategy agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | options with an impact estimate; bets with a test |
| Done conditions | each option has an impact estimate [code: schema decode]; the founder accepted the value proposition [person: signed act] |

APQC note (verbatim): "Assessing sets of strategic decisions designed to drive the organization's long-term objectives. Identify various strategies concerning core functional areas. Appraise strategic options in light of auxiliary decision frameworks that ensure smooth functioning, the advancement of functional efficiencies, and vitality. Involve senior management executives, especially strategy and/or business unit personnel, with need-based consultative assistance from professional services providers."

### 1.2.3 Set/Develop long-term enterprise strategy (APQC 10039)

Definition: Sets the long-term strategy for each area the options touch: partners, sustainability, exit, innovation, support, shared services and lean. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.2.3.1 Develop partner/alliance strategy | partner and alliance strategy |
| 1.2.3.2 Develop sustainability strategy | sustainability strategy |
| 1.2.3.3 Develop merger/demerger/acquisition/exit strategy | merger, acquisition and exit strategy (writes exit) |
| 1.2.3.4 Develop innovation strategy | innovation strategy |
| 1.2.3.5 Develop global support strategy | global support strategy |
| 1.2.3.6 Develop shared services strategy | shared services strategy |
| 1.2.3.7 Develop lean/continuous improvement strategy | lean and continuous improvement strategy |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the value proposition is accepted |
| End state | every area the chosen options touch has an accepted strategy; the strategic plan compiles |
| Primary output | long-term-strategy |
| Outputs | long-term-strategy (Stored); exit (Stored); strategic-plan (Compiled) |
| Inputs | value-proposition (own); bet (own); mission (own); goal (function); ownership (boundary) |
| Controls | founder agreement; decision rights |
| Mechanisms | strategy agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | areas with an accepted strategy |
| Done conditions | each chosen option maps to an area strategy [code: reference check]; the founder accepted each area strategy [person: signed act] |

APQC note (verbatim): "Developing a strategy for the achievement of business goals over the distant future. Adopt one of the strategic options for realizing its mission over the long term. Enlist senior management executives, comprising strategy and/or business unit personnel."

### 1.2.4 Coordinate and align cross-functional and process strategies (APQC 10040)

Definition: Checks that every function's goals and initiatives serve Strategy's objectives, and asks the owner of each that does not to change it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a goal or initiative changes in any function |
| End state | alignment computed; a request raised for every misaligned record |
| Primary output | cross-functional alignment |
| Outputs | cross-functional alignment (Computed); request: realign (Request) |
| Inputs | goal (function); strategic-initiative (function); long-term-strategy (own) |
| Controls | decision rights |
| Mechanisms | code (store, compute, compile); strategy agent (generate, judge) |
| Measures | misaligned records open |
| Done conditions | every function's goals were read [code: count]; every misaligned record has a request [code: reference check] |

APQC note (verbatim): "Aligning the approach and method of individual units, departments, systems, and operations within the organization, in accordance with the larger strategic course adopted. Employ the organization's strategic path to guide the functions, divisions, and operations. Calibrate the plan and method of each functional area, as well as the processes therein, to Select the long-term business strategy [10039]."

### 1.2.5 Create organizational design (APQC 10041)

Definition: Decides how the organization is structured (units, roles, how they relate) and asks Human Capital to carry it out. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.2.5.1 Evaluate breadth and depth of organizational structure | breadth and depth evaluation (evidence on the decision) |
| 1.2.5.2 Perform job-specific roles mapping and value-added analyses | role mapping and value analysis |
| 1.2.5.3 Develop role activity diagrams to assess hand-off activity | role activity diagrams for handovers between roles |
| 1.2.5.4 Perform organization redesign workshops | redesign workshop notes as evidence |
| 1.2.5.5 Design the relationships between organizational units | relationships between units |
| 1.2.5.6 Develop role analysis and activity diagrams for key processes | role analysis for key processes |
| 1.2.5.7 Assess organizational implication of feasible alternatives | implications of alternatives |
| 1.2.5.8 Migrate to new organization | a request to Human Capital to migrate |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the long-term strategy changes, or the team plan no longer covers the goals |
| End state | a decision on the design, and a request to Human Capital |
| Primary output | decision: organizational design |
| Outputs | decision: organizational design (Decision); request: team plan (Request) |
| Inputs | team-plan (boundary); validation-team (computed); goal (function); long-term-strategy (own) |
| Controls | delegation; decision rights |
| Mechanisms | strategy agent (generate, judge); founder (decide, person store) |
| Measures | roles without an owner |
| Done conditions | the decision is a person's signed act [code: B6 decision check]; the request to Human Capital exists [code: request node exists] |

APQC note (verbatim): "Formulating a design for the organization's resources that allows it to meet its objectives. Develop a new framework for molding the organization's various processes into a coherent and seamless whole."

### 1.2.6 Develop and set organizational objectives (APQC 10042)

Definition: Sets the organization's objectives, each with a baseline, and watches performance against them. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.2.6.1 Identify organizational objectives | objectives as goals |
| 1.2.6.2 Establish baseline metrics | baseline metrics on each goal |
| 1.2.6.3 Monitor performance against objective | computed performance against each objective |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the mission or long-term strategy is accepted, or a period ends |
| End state | objectives accepted, each with a baseline |
| Primary output | goal |
| Outputs | goal (Stored); objective-performance (Computed) |
| Inputs | mission (own); long-term-strategy (own); venture-goal (venture); money-summary (boundary); product-market-fit (computed) |
| Controls | exit criteria of the phase; venture phase |
| Mechanisms | strategy agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | objectives with a baseline; objectives on track |
| Done conditions | each objective has a measure, a baseline and a date [code: schema decode]; the founder accepted the objectives [person: signed act] |

APQC note (verbatim): "Developing overall goals for the organization that helps in accomplishing its mission. Formulate organization-wide targets in the near to middle term, which will accumulate and propel the organization to realize its long-term objectives, as outlined in Develop an overall mission statement [10037]. Enlist business unit heads or equivalent personnel, in close collaboration with senior management executives."

### 1.2.7 Formulate business unit strategies (APQC 10043)

Definition: Gives each business unit (product line) its own strategy, compiled from the objectives and its products. A business with one unit compiles one. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.2.7.1 Analyze business unit strategies | analysis of each unit's strategy |
| 1.2.7.2 Identify core competency for each business unit | core competency per unit |
| 1.2.7.3 Refine business unit strategies in support of organizational strategy | refinements as requests to the owners of the unit's records |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | objectives change, or a product line is added |
| End state | one compiled view per unit |
| Primary output | business-unit strategy view |
| Outputs | business-unit strategy view (Compiled); request: refine unit (Request) |
| Inputs | goal (function); product (boundary); product-capability (boundary); stakeholder-profile (own); money-summary (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile); strategy agent (generate, judge) |
| Measures | units with a view |
| Done conditions | every product line has a view [code: count] |

APQC note (verbatim): "Charting a strategic course for business units in order to leverage opportunities, sidestep hurdles, and create synergies among each other. Create strategic road maps for the organization's units--in light of their individual resources and requirements, as well as their relationships with other business units--to achieve organizational goals."

### 1.2.8 Develop customer experience strategy (APQC 19959)

Definition: Says how customers should experience the business from first contact to support, read against the customer stakeholder profile, and lays out a roadmap. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.2.8.1 Assess customer experience | assessment of today's experience (reads bugs and brand) |
| 1.2.8.2 Design customer experience | the designed experience |
| 1.2.8.3 Design customer experience support structure | the support structure |
| 1.2.8.4 Develop customer experience roadmap to develop and implement defined capabilities | the roadmap, which 1.3.1 turns into initiatives |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the customer profile is accepted, or bugs cross a line |
| End state | customer experience strategy accepted |
| Primary output | customer-experience-strategy |
| Outputs | customer-experience-strategy (Stored) |
| Inputs | stakeholder-profile (own); validation-problem (own); validation-interview (own); validation-feedback (own); product (boundary); product-capability (boundary); bug (boundary); marketing-brand (boundary) |
| Controls | none |
| Mechanisms | strategy agent (generate, judge); founder (decide, person store) |
| Measures | roadmap items with an initiative |
| Done conditions | the founder accepted the strategy [person: signed act] |

APQC note (verbatim): "Defining a roadmap to meet customer expectations while considering how it will affect the business."

### 1.2.9 Communicate strategies internally and externally (APQC 18916)

Definition: Shapes the strategy for each audience (team, customers, suppliers, investors) and asks the functions that speak to them to send it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the strategy changes, or a stakeholder update falls due |
| End state | a brief compiled per audience; a request to each communicating function |
| Primary output | strategy brief |
| Outputs | strategy brief (Compiled); request: communicate (Request) |
| Inputs | mission (own); values (own); vision (own); goal (function); long-term-strategy (own); marketing-message (boundary) |
| Controls | publication policy |
| Mechanisms | code (store, compute, compile); strategy agent (generate, judge) |
| Measures | audiences with a current brief |
| Done conditions | every brief passes the publication policy [code: publication gate] |

APQC note (verbatim): "Conveying planned procedures and methods to both internal departments and external stakeholders like customers, suppliers, etc., in an effective manner based on organizational objective."

### 1.3.1 Develop strategic initiatives (APQC 10057)

Definition: Proposes initiatives that would meet the objectives, each tied to a goal and to business or customer value. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.3.1.1 Identify strategic priorities | strategic priorities (an order on goals) |
| 1.3.1.2 Develop strategic initiatives based on business/customer value | initiatives |
| 1.3.1.3 Review with stakeholders | stakeholder review as evidence |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | objectives accepted, or the CX roadmap changes |
| End state | candidate initiatives, each tied to a goal |
| Primary output | strategic-initiative |
| Outputs | strategic-initiative (Stored) |
| Inputs | goal (function); customer-experience-strategy (function); long-term-strategy (function); money-summary (boundary); validation-plan (function) |
| Controls | none |
| Mechanisms | strategy agent (generate, judge); founder (decide, person store) |
| Measures | goals with at least one initiative |
| Done conditions | each initiative names a goal [code: reference check] |

APQC note (verbatim): "Developing strategic projects that help fulfill long-term goals. Develop time-bound projects that are discretionary in nature and lie beyond the scope of the organization's routine operations."

### 1.3.2 Evaluate strategic initiatives (APQC 10058)

Definition: Scores each candidate initiative's value to the business and to customers. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.3.2.1 Determine business value for each strategic priority | business value on each initiative |
| 1.3.2.2 Determine the customer value for each strategic priority | customer value on each initiative |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a candidate initiative is added |
| End state | every candidate scored |
| Primary output | strategic-initiative |
| Outputs | strategic-initiative (Stored) |
| Inputs | stakeholder-profile (function); money-summary (boundary); budget (boundary); validation-pricing (function) |
| Controls | none |
| Mechanisms | strategy agent (generate, judge); code (store, compute, compile) |
| Measures | candidates scored |
| Done conditions | each candidate has both scores with a method [code: schema decode] |

APQC note (verbatim): "Examining projects of strategic significance that lie outside the purview of the organization's routine operations. Closely analyze strategic initiatives for their applicability and feasibility, given the organization's vision."

### 1.3.3 Select strategic initiatives (APQC 10059)

Definition: Chooses and orders the initiatives the business will fund, within its constraints and budget. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.3.3.1 Prioritize strategic initiatives | priority and selection on each initiative |
| 1.3.3.2 Communicate strategic initiatives to business units and stakeholders | requests to the performing functions and stakeholders to tell them |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | candidates scored, or the budget changes |
| End state | a selected, ordered set accepted by the founder |
| Primary output | strategic-initiative |
| Outputs | strategic-initiative (Stored); request: inform (Request) |
| Inputs | constraints (function); money-summary (boundary); team-plan (boundary) |
| Controls | decision rights |
| Mechanisms | strategy agent (generate, judge); founder (decide, person store) |
| Measures | selected within budget |
| Done conditions | the selection fits the budget [code: sum against budget]; the founder accepted the selection [person: signed act] |

APQC note (verbatim): "Selecting relevant projects of strategic significance that create opportunities for the organization to realize its long-term objectives, on the basis of their suitability to the organization's constraints and reality. Select from the process Evaluate strategic initiatives [10058], based on their applicability and feasibility for the organization. Enlist senior management, especially strategy personnel."

### 1.3.4 Establish high-level measures (APQC 10060)

Definition: Gives each selected initiative measures of value, with baselines, so its effect can be checked. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.3.4.1 Identify business value drivers | value drivers on each initiative |
| 1.3.4.2 Establish baselines for business value drivers | baselines |
| 1.3.4.3 Monitor performance against baselines | computed performance against baselines |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an initiative is selected |
| End state | every selected initiative has measures and baselines |
| Primary output | strategic-initiative |
| Outputs | strategic-initiative (Stored); initiative-performance (Computed) |
| Inputs | goal (function); money-summary (boundary); product-market-fit (function) |
| Controls | exit criteria of the phase |
| Mechanisms | strategy agent (generate, judge); code (store, compute, compile) |
| Measures | initiatives with baselines |
| Done conditions | each selected initiative has a measure and a baseline [code: schema decode] |

APQC note (verbatim): "Devising measures to examine strategic projects. Formulate evaluation criteria to assess the strategic initiatives for the level of impact."

### 1.3.5 Execute strategic initiatives (APQC 19507)

Definition: Starts each selected initiative by asking the function that performs it to take it on; the work itself belongs to that function. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an initiative is selected and measured |
| End state | a request raised and accepted for each selected initiative |
| Primary output | request: start initiative |
| Outputs | request: start initiative (Request) |
| Inputs | strategic-initiative (own) |
| Controls | none |
| Mechanisms | code (store, compute, compile) |
| Measures | days from selection to start |
| Done conditions | every selected initiative has an accepted request [code: request node state] |

APQC note (verbatim): "Successfully implement strategic initiatives. Execution of strategy is also defined as the process of implementing logical set of connected activities by an organization to make a strategy work."

### 1.3.6 Review execution of strategic initiatives (APQC 21422)

Definition: Reviews how each initiative is doing against its measures and says what to change. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a review date on an initiative, or a measure crosses a line |
| End state | a computed review per initiative; a decision to keep, change or stop |
| Primary output | execution review |
| Outputs | execution review (Computed); decision: keep, change or stop (Decision) |
| Inputs | strategic-initiative (own); initiative-performance (own); bet (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile); strategy agent (generate, judge); founder (decide, person store) |
| Measures | initiatives reviewed on time |
| Done conditions | each active initiative was reviewed in the period [code: count]; each change or stop is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Periodic review of initiatives based performance, conditions, and marketplace response."

### 1.3.7 Refine strategic initiatives and project plans as needed (APQC 21423)

Definition: Changes initiatives and their plans as the review decides. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a review decides change |
| End state | the initiative updated and accepted |
| Primary output | strategic-initiative |
| Outputs | strategic-initiative (Stored) |
| Inputs | strategic-initiative (own); bet (function) |
| Controls | none |
| Mechanisms | strategy agent (generate, judge); founder (decide, person store) |
| Measures | days from decision to refinement |
| Done conditions | the founder accepted the refinement [person: signed act] |

APQC note (verbatim): "Performing required updates to strategic initiatives based upon changes in the marketplace or performance."

### 1.4.1 Develop business models (APQC 20945)

Definition: Assembles the business model (customers, value, channels, revenue, costs, partners), gets it approved and adopts it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.4.1.1 Assemble business model information | business model information |
| 1.4.1.2 Secure appropriate approvals | approval (a person act) |
| 1.4.1.3 Identify integration points with existing models | links to the models other functions keep (Finance's plan, Products' portfolio) |
| 1.4.1.4 Adopt the business model | adoption: the model becomes current |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the value proposition is accepted |
| End state | a business model accepted and current |
| Primary output | business-model |
| Outputs | business-model (Stored) |
| Inputs | value-proposition (function); stakeholder-profile (function); constraints (function); product (boundary); budget (boundary); money-summary (boundary); competitor (function); validation-pricing (function); validation-solution (function) |
| Controls | business model governance |
| Mechanisms | strategy agent (generate, judge); founder (decide, person store) |
| Measures | days since the model was checked against results |
| Done conditions | each block of the model cites a record [code: reference check]; the founder approved it [person: signed act] |

APQC note (verbatim): "Creating an economic model that describes the goals of an organization, and the business processes needed to achieve those goals. This involves information gathering, securing necessary approvals and authorizations, integrating with preexisting models, including the general business concept [10002] and business strategy [10015], and formally accepting the model as the basis for organization's day- to-day operations."

### 1.4.2 Maintain business models (APQC 20950)

Definition: Keeps the business model current: takes in feedback, ranks it and updates the model. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.4.2.1 Establish business model maintenance parameters | maintenance parameters (when to review) |
| 1.4.2.2 Accept business model feedback parameters | feedback parameters |
| 1.4.2.3 Prioritize and manage incoming feedback | ranked feedback |
| 1.4.2.4 Update existing models | the updated model |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | feedback arrives, or the review set by the parameters falls due |
| End state | the model updated, or the feedback declined with a reason |
| Primary output | business-model |
| Outputs | business-model (Stored) |
| Inputs | business-model (own); validation-feedback (function); money-summary (boundary) |
| Controls | business model governance |
| Mechanisms | strategy agent (generate, judge); founder (decide, person store) |
| Measures | feedback items open |
| Done conditions | each feedback item is applied or declined with a reason [code: schema decode] |

APQC note (verbatim): "Revising and updating business models to reflect the changes in the marketed services, product inventory, market behavior, available resources or accrued expenses. Determine how and when to modify the accepted business model in response to incoming feedback."

### 1.4.3 Establish business model governance (APQC 20955)

Definition: Decides who may change the business model, how changes are approved and how often it is reviewed. These decisions are a control on 1.4.1 and 1.4.2. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a business model is first adopted, or decision rights change |
| End state | governance decisions taken |
| Primary output | decision: business model governance |
| Outputs | decision: business model governance (Decision) |
| Inputs |  |
| Controls | decision rights; delegation |
| Mechanisms | founder (decide, person store) |
| Measures | changes made outside governance (should be 0) |
| Done conditions | each governance rule is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Creating and implementing a strategy, responsibilities and control mechanisms for managing business models that are timely, efficient and cost-effective."

## 4. Owners placed by T5 and T8

T8: the owner is the lowest common ancestor of the writers, lifted to level 2 when it falls lower. Computed by the checker.

| Record type | Writers | Lowest common ancestor | Owner | Master record (B7) |
|---|---|---|---|---|
| competitor | 1.1.1.1, 1.1.1.2, 1.1.1.3 | 1.1.1 | 1.1 (lifted) | concept-and-vision.json, one file per entry |
| industry-anatomy | 1.1.1.5, 1.1.1.6, 1.1.1.8, 1.1.1.10 | 1.1.1 | 1.1 (lifted) | concept-and-vision.json, section |
| market-analysis | 1.1.1.4, 1.1.1.7, 1.1.1.9 | 1.1.1 | 1.1 (lifted) | concept-and-vision.json, section |
| validation-problem | 1.1.2.2 | 1.1.2.2 | 1.1 (lifted) | concept-and-vision.json, section |
| validation-plan | 1.1.2.1 | 1.1.2.1 | 1.1 (lifted) | concept-and-vision.json, section |
| pre-registration | 1.1.2.1 | 1.1.2.1 | 1.1 (lifted) | concept-and-vision.json, one file per entry |
| validation-interview | 1.1.2.1 | 1.1.2.1 | 1.1 (lifted) | concept-and-vision.json, one file per entry |
| validation-feedback | 1.1.2.1 | 1.1.2.1 | 1.1 (lifted) | concept-and-vision.json, one file per entry |
| validation-pricing | 1.1.2.1 | 1.1.2.1 | 1.1 (lifted) | concept-and-vision.json, section |
| validation-solution | 1.1.2.1 | 1.1.2.1 | 1.1 (lifted) | concept-and-vision.json, section |
| research-synthesis | 1.1.2.3 | 1.1.2.3 | 1.1 (lifted) | concept-and-vision.json, section |
| constraints | 1.1.3.1, 1.1.3.2, 1.1.3.3 | 1.1.3 | 1.1 (lifted) | concept-and-vision.json, section |
| vision | 1.1.4.1 | 1.1.4.1 | 1.1 (lifted) | concept-and-vision.json, section |
| mission | 1.2.1.2 | 1.2.1.2 | 1.2 (lifted) | business-strategy.json, section |
| values | 1.2.1.N1 | 1.2.1.N1 | 1.2 (lifted) | business-strategy.json, section |
| value-proposition | 1.2.2.1 | 1.2.2.1 | 1.2 (lifted) | business-strategy.json, section |
| swot | 1.1.3.6, 1.2.2.2 | 1.0 | 1.0 | strategy.json, section |
| bet | 1.2.2.2 | 1.2.2.2 | 1.2 (lifted) | business-strategy.json, one file per entry |
| goal | 1.2.6.1, 1.2.6.2 | 1.2.6 | 1.2 (lifted) | business-strategy.json, section |
| strategic-initiative | 1.3.1.2, 1.3.2.1, 1.3.2.2, 1.3.3.1, 1.3.4.1, 1.3.4.2, 1.3.7 | 1.3 | 1.3 | strategic-initiatives.json, one file per entry |
| business-model | 1.4.1.1, 1.4.1.4, 1.4.2.4 | 1.4 | 1.4 | business-models.json, section |
| exit | 1.2.3.3 | 1.2.3.3 | 1.2 (lifted) | business-strategy.json, section |
| stakeholder-profile (schema not built) | 1.1.4.2 | 1.1.4.2 | 1.1 (lifted) | concept-and-vision.json, section |
| customer-experience-strategy (schema not built) | 1.2.8.2, 1.2.8.3, 1.2.8.4 | 1.2.8 | 1.2 (lifted) | business-strategy.json, section |
| long-term-strategy (schema not built) | 1.2.3.1, 1.2.3.2, 1.2.3.4, 1.2.3.5, 1.2.3.6, 1.2.3.7 | 1.2.3 | 1.2 (lifted) | business-strategy.json, section |

The checker test confirms the 04:43Z point: if 1.2.8 also wrote the stakeholder profile, T8 would put the owner at 1.0. In this draft it does not.

## 5. The level 1 boundary

| Arrow | Record type | Owner | Producers today | Read by |
|---|---|---|---|---|
| Input | stakeholder-list | None | None | 1.1.4 |
| Input | money-summary | Finance (9.0), computed | 10 | 1.1.3, 1.1.5, 1.2.2, 1.2.6, 1.2.7, 1.3.1, 1.3.2, 1.3.3, 1.3.4, 1.4.1, 1.4.2 |
| Input | product | Products (2.0) | 11 | 1.1.1, 1.1.2, 1.1.3, 1.2.1, 1.2.2, 1.2.7, 1.2.8, 1.4.1 |
| Input | product-capability | Products (2.0) | 17 | 1.2.7, 1.2.8 |
| Input | marketing-brand | Marketing and Sales (3.0) | 1 | 1.2.8 |
| Input | marketing-message | Marketing and Sales (3.0) | 4 | 1.2.9 |
| Input | budget | Finance (9.0) | 3 | 1.1.3, 1.3.2, 1.4.1 |
| Input | ownership | Finance (9.0) | 1 | 1.1.5, 1.2.3 |
| Input | team-plan | Human Capital (7.0) | 8 | 1.1.3, 1.2.5, 1.3.3 |
| Input | validation-team | Human Capital (7.0) | 0 | 1.2.5 |
| Input | bug | 2.3 | 2 | 1.2.8 |
| Input | connection | IT (8.0) | 4 | 1.1.3 |
| Input | venture-goal | venture (0), by T8 over intake and 1.1.4.1 | 1 | 1.1.4, 1.2.1, 1.2.6 |
| Input | people | Human capital (7.0) | 8 | 1.1.4 |
| Control | decision rights, delegation, founder agreement, publication policy, venture phase, exit criteria | venture (0) | 0 for the first four | see the process contracts |
| Output | mission, values, vision, value-proposition, goal, strategic-initiative, stakeholder-profile, business-model, customer-experience-strategy, long-term-strategy | Strategy | | controls on every function |
| Output (key documents, Compiled at 1.0) | one-pager, business plan, pitch deck, SWOT, strategic plan | Strategy | | B9 |
| Mechanism | strategy agent, code, the founder (person-only acts) | | | |

## 6. Requests (B8), replacing every handoff

Inbound: a process imports a record that does not exist yet.

| Id | Record type | Importer | Owner asked | Note |
|---|---|---|---|---|
| RQ1 | product-capability | 1.2.7 | Products (2.0); element per C2.2 re-derivation | 0 producers today; Products must declare a writer or the request escalates to a need there |
| RQ2 | product-capability | 1.2.8 | Products (2.0) | joins RQ1 (B8: one request per missing record) |
| RQ3 | team-plan | 1.1.3 | Human Capital (7.0) | 0 producers today |
| RQ4 | team-plan | 1.2.5 | Human Capital (7.0) | joins RQ3 |
| RQ5 | team-plan | 1.3.3 | Human Capital (7.0) | joins RQ3 |
| RQ6 | validation-team | 1.2.5 | Human Capital (7.0) | 0 producers today |
| RQ7 | venture-goal | 1.1.4 | venture (0): intake's run declares the write | person-only: a decision card to the founder |
| RQ8 | venture-goal | 1.2.1 | venture (0) | joins RQ7 |
| RQ9 | venture-goal | 1.2.6 | venture (0) | joins RQ7 |
| RQ10 | decision rights | 1.4.3 | venture (0) | control; person-only, a decision card |
| RQ11 | delegation | 1.2.5 | venture (0) | control; person-only |
| RQ12 | founder agreement | 1.1.5 | venture (0) | control; person-only, signed by persons |
| RQ13 | publication policy | 1.2.9 | venture (0) | control; person-only |
| RQ14 | exit | 1.1.5 | 1.2 (1.2.3.3 writes it, see P3) | replaces the old Finance boundary input with 0 producers |

Outbound: what a process asks of another function's owner when its result needs work there.

| Id | Process | Request | Owner asked |
|---|---|---|---|
| RO1 | 1.1.4 | communicate vision | Marketing and Sales (3.0), owner of marketing-message; External Relationships (12.0) for stakeholder updates |
| RO2 | 1.1.5 | carry out deal | Finance (9.0), owner of ownership; External Relationships (12.0) |
| RO3 | 1.2.1 | communicate mission | Marketing and Sales (3.0), owner of marketing-message |
| RO4 | 1.2.4 | realign | the owner of each misaligned goal or initiative, found by T8 in that function |
| RO5 | 1.2.5 | team plan | Human Capital (7.0), owner of team-plan |
| RO6 | 1.2.7 | refine unit | the owner of each unit record (Products 2.0 for product) |
| RO7 | 1.2.9 | communicate | Marketing and Sales (3.0) and External Relationships (12.0) |
| RO8 | 1.3.3 | inform | each performing function's level 1 owner |
| RO9 | 1.3.5 | start initiative | the function named on the initiative; its owner of project (C2.13 re-derive item) |

## 7. Needs (B5)

| Id | Record type | Raised by | Owner guess | Proposal | Status |
|---|---|---|---|---|---|
| N1 | customer-experience-strategy | 1.2.8 output; read by 1.3.1 and Customer Service (6.0) | 1.2 (writers 1.2.8.2 to 1.2.8.4) | new record type, a section of the business-strategy master record; the element 1.2.8 is APQC, so no membership test on an element | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N2 | long-term-strategy | 1.2.3 output; read by 1.2.4, 1.2.5, 1.2.6, 1.2.9, 1.3.1 and the strategic plan | 1.2 (writers 1.2.3.1, .2, .4 to .7) | new record type, a keyed map per area in the business-strategy master record | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N3 | validation-plan | read by 1.3.1; 0 producers, no owner | 1.1 (writer 1.1.2.1) | B5 step 5 quick path: 1.1.2.1 (conduct research) declares the write | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N4 | research-synthesis | read by 1.2.2; 0 producers, no owner | 1.1 (writer 1.1.2.3) | B5 step 5 quick path: 1.1.2.3 (assess needs and wants) declares the write | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |

## 8. Reads deleted (rule of 15:12Z: delete first, own what survives)

| Record type | Readers | Why |
|---|---|---|
| market-anatomy | 1.1.1, 1.2.2 | market-analysis (1.1.1's own output) covers it; 0 producers |
| marketing-sitemap | 1.2.8 | not needed to design the experience; 0 producers |
| spend-register | 1.1.3 | money-summary is derived from it (derive, don't read) |
| requirement | 1.2.6, 1.3.1, 1.3.7 | moved to Products; objectives and initiatives do not need product requirements |
| validation-go-to-market | 1.2.2, 1.2.6, 1.2.7, 1.2.8, 1.3.6, 1.4.1, 1.4.2 | go-to-market is Marketing and Sales; 0 producers |
| validation-operations-readiness | 1.2.2, 1.2.6, 1.2.7, 1.3.6 | not named by any Strategy definition; 0 producers |
| exit-criteria | 1.3.1, 1.3.6 (kept as a control on 1.2.6, 1.3.4) | the phase's exit criteria are a venture control, not an input |
| bug | 1.3.4, 1.4.2 | kept only for 1.2.8.1, which assesses the experience |
| lead-plan, time-box, department, evidence, element-owners, activity-assignments, pillar | as section 11 | deleted 15:12Z (unchanged) |

## 9. Today's workflows that are not APQC elements

| Workflow | Maps to | Status |
|---|---|---|
| intake (strategy) | level 1 trigger that opens first runs of 1.1.2, 1.1.3, 1.1.4 and 1.2.1 (see P1) | mapped (drafted, person confirms) |
| competitor-review | a scheduled run of 1.1.1 | mapped (drafted, person confirms) |
| run-experiment | a run of activity 1.1.2.1 | mapped (drafted, person confirms) |
| bet-review | a run of activity 1.2.2.2 (see P2) | mapped (drafted, person confirms) |

## 10. The six To re-derive items

| Item | Resolution |
|---|---|
| 1. Customer stakeholder profile owner | C3 (verified) makes 1.1.4.2 its only writer; 1.2.8 reads it and writes the customer-experience-strategy (N1). LCA{1.1.4.2} = 1.1.4, lifted to level 2: owner 1.1. B7's example layout puts stakeholder profiles in business-strategy.json: that line should move to concept-and-vision.json (a fix for B7, not made here). |
| 2. Handoff in the boundary-only processes | Each of the six now ends in a typed result (Decision, Computed, Compiled or Request) and raises B8 requests named RO1 to RO9 to the record type's owner. None of them owns a record, as decided. |
| 3. Strategic plan as a document rung | A key document: Compiled<key-document, strategic-plan> at 1.0, compiled from mission, values, vision, value-proposition, long-term-strategy, goals and initiatives. |
| 4. Mission route | A section (mission) of process group 1.2's master record, business-strategy.json (B7). Route strategy/mission is retired in the design; the schema's path line is a code change (not built). |
| 5. TypeScript sketch | Moves to D2; this draft keeps only the boundary table. |
| 6. Owner in the runtime view's missing-record reply | owner 1.1 via 1.1.4.2 (from item 1). |

## 11. Person choices (cards later)

| Id | Question | Options | Recommended | Why |
|---|---|---|---|---|
| P1 | Where intake's writes sit (constraints, problem, profile, pre-registration, venture-goal) | (1) intake is a trigger that runs the owning processes, which declare the writes (owners stay at level 2) / (2) intake is a level 1 writer (every type it writes moves to owner 1.0) | (1) | keeps owners at level 2 and keeps the first producer unblocked, as the prereq-lock model requires |
| P2 | Who writes bets | (1) 1.2.2.2 only (bet-review is its run): owner 1.2 / (2) 1.2.2.2 and 1.3.6: owner 1.0 / (3) merge bet into strategic-initiative | (1) | a bet is the claim behind an option; 1.3.6 reads it and decides, it does not write it |
| P3 | Who owns exit (today a Finance input with no producer) | (1) 1.2.3.3 writes it: owner 1.2 / (2) Finance writes it: stays a boundary input with a request to Finance | (1) | APQC 1.2.3.3 is named for exactly this; Finance records the money effects of an exit, not the strategy |
| P4 | Who writes the venture-goal after intake | (1) intake only (owner venture); 1.1.4.1 writes vision and reads venture-goal / (2) intake and 1.1.4.1 (owner venture either way) | (1) | same owner, fewer writers; the vision is 1.1.4's result |
| P5 | validation-pricing and validation-solution | (1) owned by 1.1 for now (writer 1.1.2.1), revisited when Marketing (3.3.3 pricing) and Products are re-derived / (2) move now to Marketing and Products | (1) | if Marketing or Products also writes them, T8 moves them to the venture; that is checked when those functions are re-derived |
| P6 | The amendment 1.2.1.N1 values activity | (1) run the formal membership test now (B5 part 4) / (2) keep it marked pending until all 13 functions are re-derived | (1) | it is the only amendment in Strategy and the test is cheap |

## 12. Checker results

The checker over the derivation table: pass, no failures. Notes: R6 1.2.1.N1: amendment, membership test passed 2026-12-15 07:43Z after widening 1.2.1 to core ideology (Torian, card).

The first run failed 11 times: money-summary, read by 11 processes, had no computing element in the table. It is Finance's Computed record, so the table now names Finance as its computer. R4 (no owner below level 2) holds by construction of the lift; a declared owner below level 2 fails R2.

Rule tests:

```
baseline pass
caught | 1.2.8 also writes the stakeholder profile (04:43Z conflict) | ['R2 stakeholder-profile: T8 gives 1.0, declared 1.1']
caught | 1.1.5 loses its trigger | ['R1 1.1.5: missing trigger']
caught | venture-goal request removed | ['R3 1.1.4: venture-goal has 0 producers and no request or need']
caught | an L3 declared as owner | ['R2 vision: T8 gives 1.1, declared 1.1.4']
caught | 1.2 forgets to name 1.2.8 | ["R5 1.2: names [] extra, ['1.2.8'] missing"]
caught | amendment without a membership-test status | ['R6 1.2.1.4: amendment without membership-test status']
```

## 13. Generated contract table

| Process | Trigger | Primary output | Outputs | Inputs | Owner of primary output |
|---|---|---|---|---|---|
| 1.1.1 | a new venture after intake, or the scheduled competitor review (today's competitor-review workflow is a run of this process) | market-analysis | competitor, industry-anatomy, market-analysis | validation-problem, stakeholder-profile, product, competitor-signals | 1.1 |
| 1.1.2 | intake names a problem, or a pre-registered experiment is due | validation-problem | validation-problem, validation-plan, pre-registration, validation-interview, validation-feedback, validation-pricing, validation-solution, research-synthesis, product-market-fit | stakeholder-profile, product | 1.1 |
| 1.1.3 | after intake, and when Finance or IT changes a record this process reads | constraints | constraints, swot | goal, budget, money-summary, connection, team-plan, product | 1.1 |
| 1.1.4 | intake, or a change to the venture-goal | vision | vision, stakeholder-profile, alignment-map, request: communicate vision | venture-goal, validation-problem, constraints, goal, people, stakeholder-list | 1.1 |
| 1.1.5 | an offer arrives, or the review set by a goal falls due | decision: restructuring | decision: restructuring, request: carry out deal | goal, constraints, ownership, exit, money-summary, competitor | B6 or B8 node |
| 1.2.1 | the vision is accepted, or the founder opens the business strategy document | mission | mission, values, request: communicate mission | venture-goal, vision, validation-problem, stakeholder-profile, constraints, product | 1.2 |
| 1.2.2 | the mission is accepted, or a bet review falls due | value-proposition | value-proposition, swot, bet | mission, validation-problem, stakeholder-profile, constraints, goal, market-analysis, industry-anatomy, competitor, money-summary, product, research-synthesis, validation-pricing, validation-solution | 1.2 |
| 1.2.3 | the value proposition is accepted | long-term-strategy | long-term-strategy, exit, strategic-plan | value-proposition, bet, mission, goal, ownership | 1.2 |
| 1.2.4 | a goal or initiative changes in any function | cross-functional alignment | cross-functional alignment, request: realign | goal, strategic-initiative, long-term-strategy | computed |
| 1.2.5 | the long-term strategy changes, or the team plan no longer covers the goals | decision: organizational design | decision: organizational design, request: team plan | team-plan, validation-team, goal, long-term-strategy | B6 or B8 node |
| 1.2.6 | the mission or long-term strategy is accepted, or a period ends | goal | goal, objective-performance | mission, long-term-strategy, venture-goal, money-summary, product-market-fit | 1.2 |
| 1.2.7 | objectives change, or a product line is added | business-unit strategy view | business-unit strategy view, request: refine unit | goal, product, product-capability, stakeholder-profile, money-summary | compiled |
| 1.2.8 | the customer profile is accepted, or bugs cross a line | customer-experience-strategy | customer-experience-strategy | stakeholder-profile, validation-problem, validation-interview, validation-feedback, product, product-capability, bug, marketing-brand | 1.2 |
| 1.2.9 | the strategy changes, or a stakeholder update falls due | strategy brief | strategy brief, request: communicate | mission, values, vision, goal, long-term-strategy, marketing-message | compiled |
| 1.3.1 | objectives accepted, or the CX roadmap changes | strategic-initiative | strategic-initiative | goal, customer-experience-strategy, long-term-strategy, money-summary, validation-plan | 1.3 |
| 1.3.2 | a candidate initiative is added | strategic-initiative | strategic-initiative | stakeholder-profile, money-summary, budget, validation-pricing | 1.3 |
| 1.3.3 | candidates scored, or the budget changes | strategic-initiative | strategic-initiative, request: inform | constraints, money-summary, team-plan | 1.3 |
| 1.3.4 | an initiative is selected | strategic-initiative | strategic-initiative, initiative-performance | goal, money-summary, product-market-fit | 1.3 |
| 1.3.5 | an initiative is selected and measured | request: start initiative | request: start initiative | strategic-initiative | B6 or B8 node |
| 1.3.6 | a review date on an initiative, or a measure crosses a line | execution review | execution review, decision: keep, change or stop | strategic-initiative, initiative-performance, bet | computed |
| 1.3.7 | a review decides change | strategic-initiative | strategic-initiative | strategic-initiative, bet | 1.3 |
| 1.4.1 | the value proposition is accepted | business-model | business-model | value-proposition, stakeholder-profile, constraints, product, budget, money-summary, competitor, validation-pricing, validation-solution | 1.4 |
| 1.4.2 | feedback arrives, or the review set by the parameters falls due | business-model | business-model | business-model, validation-feedback, money-summary | 1.4 |
| 1.4.3 | a business model is first adopted, or decision rights change | decision: business model governance | decision: business model governance |  | B6 or B8 node |

## Findings for other views (not changed here)

- B7's Strategy layout puts stakeholder profiles in business-strategy.json; by C3 and T8 they belong in concept-and-vision.json.
- C3 names the route strategy/stakeholders/<role>.json; under B7 the profile is a keyed section of 1.1's master record. One of the two should change.
- B4 names three output types; boundary-only processes end in a Decision (B6) or Request (B8) node. B4 or B11 should say these count as a typed primary result.
- validation-pricing and validation-solution may also be written by Marketing and Sales and by Products; if so T8 moves them to the venture (P5).

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | each process run is pinned to its program's version ([B15](../B15-programs/README.md) 8.1) |
| 2 | answered | section 13 triggers (for example 1.1.3 reruns when Finance or IT changes a record it reads); [B15](../B15-programs/README.md) 8.2 |
| 3 | answered | section 13 trigger column; whether triggers form a cycle is the trigger-cycle check of [B15](../B15-programs/README.md) 8.3 |
| 4 | answered | [section 6](#6-requests-b8-replacing-every-handoff) (B8 requests) and section 7 (needs) |
| 5 | open | not built (owner F-master): a founder who never settles the mission or vision; the escalation is [B15](../B15-programs/README.md) 8.4 rule 5 |
| 6 | answered | [B15](../B15-programs/README.md) 8.4 (one run per process and subject) |
| 7 | answered | [section 12](#12-checker-results): checker and rule tests; a person confirms each drafted item |
| 8 | answered | [B15](../B15-programs/README.md) 8.4 rule 7 (run budget) |
| 9 | not applicable | inside Strategy: the strategy brief (1.2.9) leaves only through a request to the function that sends it |
| 10 | answered | [section 4](#4-owners-placed-by-t5-and-t8): T8 gives one owner per record type |
| 11 | open | not built (owner F-master): an initiative stopped part way by 1.3.6; [B15](../B15-programs/README.md) 8.4 rule 8 |
| 12 | answered | [section 11](#11-person-choices-cards-later): person choices; only a person settles a drafted item |

## Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs (D11, EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `corporate-transaction` | Program | 1.1.5 | 1.1 | [corporate-transaction.json](kinds/corporate-transaction.json) |
| `goal` | Goal | 1.2.6 | 1.2 | [goal.json](kinds/goal.json) |
| `research-synthesis` | Document | 1.1.2.3 | 1.1 | [research-synthesis.json](kinds/research-synthesis.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `revise`, `submit`) after a model step whose output passed the schema check. The sender is code.
- Every other act the code opens to `anyone` (`complete`, `pause`, `propose`) is a person's.
- An event the schema gives to a person stays a person's.

The schemas still open these events to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [Goal](models/goal/Goal.tla) | Goal-design.cfg holds | Goal-anyone.cfg breaks AgentNeverMoves |
| [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla) | Program-design.cfg holds | Program-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

## Runtime view: a model drafts a corporate transaction, a person moves it

Trigger: element 1.1.5 needs a `corporate-transaction`. Where: the hosted working copy. Node: `corporate-transaction:<id>` (route strategy/corporate-transactions).

```mermaid
sequenceDiagram
  participant R as Workflow run of 1.1.5
  participant L as Model
  participant D as Door
  participant P as Person
  R->>L: draft corporate-transaction (the generator's questions)
  L-->>R: answer
  R->>R: check the answer against the schema
  R->>D: create (code)
  D-->>R: corporate-transaction proposed
  P->>D: activate (a signed act)
  D-->>P: corporate-transaction active
```

1. 1.1.5 runs as a workflow run. Its model step answers the corporate transaction generator's questions, and code validates the answer against the corporate-transaction schema. Node `corporate-transaction`: absent to proposed (`create`, code).
2. A person reads it and acts in the web app. Node `corporate-transaction`: proposed to active (`activate`, person).
3. Failure, the bug path of Program-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then proposed with `by = agent`. Under the design (Program-design.cfg) the agent's attempt is held and the node stays absent. The same path breaks Document-anyone.cfg and Goal-anyone.cfg for the other kinds of this view, and their design configs hold (Document-design.cfg and Goal-design.cfg).
4. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
5. End: the node is active.

## Folded out of this view
- The light fold's sections 4, 5, 8, 19.1 to 19.4, 19.6, 19.9 and 19.11 are replaced by sections 1 to 13 here. The level 1 TypeScript sketch goes to D2. The runtime views (mission, first open) and the prereq-lock constraint carry over unchanged except for the owner named (1.1) and the mission route (a section of business-strategy.json).
