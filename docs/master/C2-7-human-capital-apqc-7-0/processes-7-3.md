# Human capital: the processes of 7.3 Manage employee onboarding, training, and development

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 7.3.1 Manage employee onboarding (APQC 10469)

Definition: Writes how a new person is brought in, carries it out, and improves it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.3.1.1 Develop employee onboarding program | the onboarding plan as a training plan |
| 7.3.1.2 Implement employee onboarding program | the person joined (account pointer joined) and the first training records |
| 7.3.1.3 Monitor and update employee onboarding program | computed onboarding progress |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a hire is signed |
| End state | the person's pointer joined and the onboarding plan's actions recorded |
| Primary output | people |
| Outputs | people (Stored); training-plan (Stored); training-record (Stored); onboarding progress (Computed); request: provision access (Request) |
| Inputs | people (function); role (function); policy (boundary); process (boundary); connection (boundary) |
| Controls | delegation; decision rights |
| Mechanisms | human capital agent (generate, judge); code (store, compute, compile); the founder or a person the delegation names (decide, person store) |
| Measures | days from signed hire to first piece of work |
| Done conditions | the pointer moved from invited to joined [code: state check on people]; every onboarding action has a training record [code: count] |

APQC note (verbatim): "Creating and maintaining various employee on-boarding programs typically known as induction programs in order to ensure that the new employees are effectively introduced to the organization and its existing employees. Examine and evaluate the performance of these induction programs. Execute these programs on the ground level."

### 7.3.2 Manage employee performance (APQC 10470)

Definition: Sets each person's objectives, reviews and documents performance, and keeps the performance program and its one-on-ones running. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.3.2.1 Define employee performance objectives | objectives on the performance review, each traced to a goal |
| 7.3.2.2 Review employee performance | the review, prepared from records and held in a one-on-one meeting |
| 7.3.2.3 Document employee performance | what a person reported, with evidence and any dispute |
| 7.3.2.4 Monitor and update performance program | the one-on-one obligation per pair (cadence as an RRULE and a window) and the program's changes |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period starts or ends, or a one-on-one occurrence falls due |
| End state | each person has a documented review for the period and a one-on-one obligation |
| Primary output | performance-review |
| Outputs | performance-review (Stored); meeting-obligation (one-on-one) (Stored) |
| Inputs | people (function); goal (boundary); activity-summary (venture); meeting (venture); org-unit (function) |
| Controls | delegation |
| Mechanisms | human capital agent (generate, judge); code (store, compute, compile); the founder or a person the delegation names (decide, person store) |
| Measures | reviews on time; one-on-one occurrences met |
| Done conditions | each objective cites a goal [code: reference check]; each one-on-one occurrence counts once toward its obligation [code: Occurrence.tla invariant CountsOnce]; a person signed the review [person: signed act] |

APQC note (verbatim): "Defining individual performance objectives. Review performance in order to provide appraisals. Evaluate the efficiency and effectiveness of the current performance program. Update it regularly."

### 7.3.3 Manage employee career development (APQC 10472)

Definition: Sets what the business will fund for learning, lays out career paths and succession, and plans each person's development. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.3.3.1 Define employee development guidelines | development guidelines as the training plan's budget and limits |
| 7.3.3.2 Develop employee career plans and career paths | career plans and paths (`career-plan`), and the training they need in the training plan |
| 7.3.3.3 Manage employee skill and competency development | skill and competency development actions |
| 7.3.3.4 Establish succession plans | succession plans (`succession-plan`), and successors' development in the training plan |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a review names a development need, or the team plan names a successor |
| End state | a training plan accepted by a person, within budget |
| Primary output | training-plan |
| Outputs | training-plan (Stored); career-plan (Stored); succession-plan (Stored) |
| Inputs | people (function); skill (function); team-plan (function); performance-review (own); budget (boundary) |
| Controls | decision rights |
| Mechanisms | human capital agent (generate, judge); code (store, compute, compile); the founder or a person the delegation names (decide, person store) |
| Measures | people with a current plan |
| Done conditions | the plan fits its budget [code: sum against budget]; a person adopted the plan [person: signed act] |

APQC note (verbatim): "Establishing employee development guidelines. Lay out career paths and plans for individual employees. Manage the development of their skills to enhance their skills, ability, and knowledge."

### 7.3.4 Develop and train employees (APQC 10473)

Definition: Finds the training the business needs, plans and runs it, records what each person learned and checks whether it changed the work. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.3.4.1 Align organizational development needs to employees | computed development needs from goals and skills |
| 7.3.4.2 Define employee competencies and skills | the competencies each person's role needs, read from skill (no record: input to 7.3.4.4) |
| 7.3.4.3 Align learning programs with competencies and skills | learning programs mapped to skills in the training plan |
| 7.3.4.4 Establish training needs by analysis of required and available skills | training needs in the training plan |
| 7.3.4.5 Develop, conduct, and manage employee and/or management training programs | training run, as training records |
| 7.3.4.6 Manage examinations and certifications | examinations as training records, and certificates with their expiry (`employee-certificate`) |
| 7.3.4.7 Monitor and evaluate learning programs | computed learning evaluation |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a training plan is adopted, or a certificate nears expiry |
| End state | every planned action has a training record, and expiring certificates are flagged |
| Primary output | training-record |
| Outputs | training-record (Stored); training-plan (Stored); development needs (Computed); learning evaluation (Computed); employee-certificate (Stored) |
| Inputs | skill (function); people (function); process (boundary); postmortem (boundary); goal (boundary); obligation (boundary) |
| Controls | none |
| Mechanisms | human capital agent (generate, judge); code (store, compute, compile); the founder or a person the delegation names (decide, person store) |
| Measures | certificates expired (should be 0); measure before and after on the practised task |
| Done conditions | each training record cites a person and a skill [code: reference check]; no certificate the work requires has expired [code: date check against obligation] |

APQC note (verbatim): "Establish organizational development needs for employees. Creating a link between employee and organizational development needs."
