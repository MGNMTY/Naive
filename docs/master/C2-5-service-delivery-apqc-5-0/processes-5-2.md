# Service delivery: the processes of 5.2 Manage service delivery resources

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 5.2.1 Manage service delivery resource demand (APQC 20041)

Definition: Works out how much delivery work is coming and what skills it needs, from the pipeline, the engagements in hand and the runs of operated services, agrees the number with a person and the customers, and sends it to Finance for the business's one forecast. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 5.2.1.1 Monitor pipeline | the pipeline read from Marketing and sales' opportunities, per offer |
| 5.2.1.2 Develop baseline forecasts | the computed baseline demand per offer and week |
| 5.2.1.3 Collaborate with customers | customers' own expectations, as evidence on the forecast request |
| 5.2.1.4 Develop consensus forecast | a person's agreed demand (decision), sent as a request to Finance |
| 5.2.1.5 Determine availability of skills to deliver on current and forecast customer orders | the computed skill gap for current and forecast work |
| 5.2.1.6 Monitor activity against forecast and revise forecast | computed variance of actual work against the forecast, raising a revision request |
| 5.2.1.7 Evaluate and revise forecasting approach | a decision to change the forecasting method |
| 5.2.1.8 Measure forecast accuracy | computed forecast accuracy |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | weekly, or when an opportunity changes stage or an engagement is signed or closed |
| End state | demand computed for the next quarter, the agreed lines requested from Finance, and the skill gap named |
| Primary output | service-demand |
| Outputs | service-demand (Computed); skill-gap (Computed); resource-forecast-accuracy (Computed); decision: agreed demand (Decision); request: service demand lines in the forecast (Request) |
| Inputs | opportunity (boundary); service-offer (function); service-engagement (function); service-run (function); skill (boundary); people (boundary); forecast (venture); relationship (boundary) |
| Controls | function switch (5.0 on); set-priorities decision class |
| Mechanisms | code (store, compute, compile); service delivery agent (generate, judge); a person in the delivery role, the founder by default (decide, person store) |
| Measures | forecast accuracy per quarter; weeks of demand with a named skill gap |
| Done conditions | demand is computed for every live offer [code: count]; the agreed demand is a person's decision [code: B6 decision check]; a forecast request exists for the period [code: request node exists] |

APQC note (verbatim): "Ensuring necessary resources are maintained through monitoring pipeline, developing forecasts, and collaborating with customers. Determine skills needed for service deliver and forecast customer orders. Monitor forecasted orders and modify if where needed. Measure forecast accuracy."

### 5.2.2 Create and manage resource plan (APQC 20050)

Definition: Plans who delivers what and when: sets the computed demand against people, shifts, the founder's time and supplier capacity, decides how each gap is covered, and asks the owning functions for the staff, shifts and subcontracts that cover it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 5.2.2.1 Define and manage skills taxonomy | a request to Human capital for the skills the offers need in its skills taxonomy |
| 5.2.2.2 Create resource plan | the computed resource plan per week |
| 5.2.2.3 Match resource demand with capacity, skills, and capabilities | the match of demand to capacity, and a decision for each gap (hire, subcontract, defer, decline) |
| 5.2.2.4 Collaborate with suppliers and partners to supplement skills and capabilities | a request to Supply chain for subcontracted skills |
| 5.2.2.5 Identify critical resources and supplier capacity | critical resources and supplier capacity, read from suppliers |
| 5.2.2.6 Monitor and manage resource capacity and availability | computed capacity and availability, raising a request when a week overbooks |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the service demand or an engagement's assignments change, or weekly |
| End state | the next eight weeks planned, each gap decided, and a request open for every gap covered from outside |
| Primary output | resource-plan |
| Outputs | ranking (Stored); resource-plan (Computed); decision: cover capacity gap (Decision); request: staffing and shifts (Request); request: subcontract (Request); request: skills taxonomy (Request) |
| Inputs | service-demand (computed); skill-gap (computed); service-engagement (function); service-system (function); people (boundary); team-plan (boundary); shift-schedule (boundary); activity (venture); supplier (boundary); budget (boundary) |
| Controls | function switch (5.0 on); spend-money decision class; set-priorities decision class |
| Mechanisms | code (store, compute, compile); service delivery agent (generate, judge); a person in the delivery role, the founder by default (decide, person store) |
| Measures | weeks overbooked; gaps open past their decision date |
| Done conditions | every week in the horizon has capacity at or above planned load, or a decided gap [code: sum per week]; each gap decision is a person's signed act [code: B6 decision check] |

APQC note (verbatim): "Identifying the need for and creating a resource plan. Understand resource demand and align with capacity, skills, and capabilities. Enlist suppliers and partners to supplement needed skills and capabilities. Monitor and manage capabilities and skills with an eye on critical resources and supplier capacity."

### 5.2.3 Enable service delivery resources (APQC 12127)

Definition: Makes sure whoever delivers can run each offer's procedure: names who must learn what, and asks Human capital to train and test them and Capabilities to keep the materials. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 5.2.3.1 Develop service delivery training plan | a request to Human capital for the delivery training plan |
| 5.2.3.2 Develop training materials | a request to Capabilities for training materials as knowledge articles |
| 5.2.3.3 Manage training schedule | the training schedule, inside the training plan request |
| 5.2.3.4 Deliver operations training | operations training, done and recorded by Human capital |
| 5.2.3.5 Deliver technical training | technical training, including constraints on how AI is used, recorded by Human capital |
| 5.2.3.6 Perform skill and capability testing | the computed readiness per offer from Human capital's test results |
| 5.2.3.7 Evaluate training effectiveness | computed training effectiveness from results and service runs |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an offer's procedure changes, a new person or agent joins delivery, or the skill gap names a missing skill |
| End state | every live offer has at least one qualified performer besides the founder, or an open training request |
| Primary output | delivery-readiness |
| Outputs | delivery-readiness (Computed); training-effectiveness (Computed); request: delivery training (Request); request: training materials (Request) |
| Inputs | service-offer (function); skill-gap (computed); people (boundary); training-record (boundary) |
| Controls | function switch (5.0 on); spend-money decision class |
| Mechanisms | code (store, compute, compile); service delivery agent (generate, judge) |
| Measures | live offers with a qualified performer besides the founder; days from procedure change to retraining |
| Done conditions | each live offer is ready or has an open training request [code: reference check] |

APQC note (verbatim): "Instituting training to enable resources to provide service delivery to the customer. Develop a training plan. Create materials that provide for operation and technical training. Schedule, perform, and evaluate training."
