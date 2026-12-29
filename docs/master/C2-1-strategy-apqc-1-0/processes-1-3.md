# Strategy: the processes of 1.3 Develop and measure strategic initiatives

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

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
| Inputs | goal (function); customer-experience-strategy (function, document); long-term-strategy (function); money-summary (boundary); validation-plan (function) |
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
| 1.3.3.1 Prioritize strategic initiatives | the criteria initiatives are scored against, and priority and selection on each initiative |
| 1.3.3.2 Communicate strategic initiatives to business units and stakeholders | requests to the performing functions and stakeholders to tell them |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | candidates scored, or the budget changes |
| End state | a selected, ordered set accepted by the founder |
| Primary output | strategic-initiative |
| Outputs | strategic-initiative (Stored); prioritization-model (Stored); request: inform (Request) |
| Inputs | constraints (function); money-summary (boundary); team-plan (boundary) |
| Controls | decision rights |
| Mechanisms | strategy agent (generate, judge); founder (decide, person store) |
| Measures | selected within budget |
| Done conditions | the selection fits the budget [code: sum against budget]; the founder accepted the selection [person: signed act] |

APQC note (verbatim): "Selecting relevant projects of strategic significance that create opportunities for the organization to realize its long-term objectives, on the basis of their suitability to the organization's constraints and reality. Select from the process Evaluate strategic initiatives [10058], based on their applicability and feasibility for the organization. Enlist senior management, especially strategy personnel."

### 1.3.4 Establish high-level measures (APQC 10060)

Definition: Gives each selected initiative measures of value, with baselines; its effect can be checked. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 1.3.4.1 Identify business value drivers | value drivers on each initiative |
| 1.3.4.2 Establish baselines for business value drivers | baselines |
| 1.3.4.3 Monitor performance against baselines | each reading against the baseline with the explanation a person gave; the gap is computed on read |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an initiative is selected |
| End state | every selected initiative has measures and baselines |
| Primary output | strategic-initiative |
| Outputs | strategic-initiative (Stored); initiative-performance (Stored) |
| Inputs | goal (function); money-summary (boundary); product-market-fit (function) |
| Controls | exit criteria of the phase |
| Mechanisms | strategy agent (generate, judge); code (store, compute, compile) |
| Measures | initiatives with baselines |
| Done conditions | each selected initiative has a measure and a baseline [code: schema decode] |

APQC note (verbatim): "Devising measures to examine strategic projects. Formulate evaluation criteria to assess the strategic initiatives for the level of impact."

### 1.3.5 Execute strategic initiatives (APQC 19507)

Definition: Starts each selected initiative by asking the function performing it to take it on; the work belongs to that function. (drafted, person confirms)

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
