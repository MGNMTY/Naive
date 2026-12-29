# Human capital: the processes of 7.2 Recruit, source, and select employees

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 7.2.1 Manage employee requisitions (APQC 10439)

Definition: Opens, approves, posts and tracks requisitions, each for a seat in the team plan. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.2.1.1 Align staffing plan to work force plan and business unit strategies/resource needs | a computed check that each requisition matches a seat in the team plan |
| 7.2.1.2 Open job requisitions | the requisition, opened |
| 7.2.1.3 Approve job requisition | approval (a person's act on the requisition) |
| 7.2.1.4 Post job requisitions | posted, with a request to the port to publish |
| 7.2.1.5 Modify job requisitions | changes to the requisition |
| 7.2.1.6 Notify hiring manager | a notice to the hiring person (an event on the requisition's state change, noted on the requisition) |
| 7.2.1.7 Manage requisition dates | the requisition's dates |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the team plan opens a person seat |
| End state | a requisition approved by a person and posted, or closed with a reason |
| Primary output | job-requisition |
| Outputs | job-requisition (Stored); relationship (Stored); staffing alignment (Computed); request: publish posting (Request) |
| Inputs | team-plan (function); role (function); budget (boundary); money-summary (boundary) |
| Controls | decision rights; delegation; publication policy; internal terms |
| Mechanisms | human capital agent (generate, judge); code (store, compute, compile); the founder or a person the delegation names (decide, person store) |
| Measures | days from seat opened to requisition approved |
| Done conditions | every requisition cites a seat in the team plan [code: reference check]; approval is a person's signed act [person: signed act]; the posting passed the publication gate [code: publication gate] |

APQC note (verbatim): "Handling the requirements for new employees. Create and open job requisitions by clearly defining the job descriptions. Post these requirements internally and externally, and modify them as appropriate. Manage the dates of the whole requisition process."

### 7.2.2 Recruit/Source candidates (APQC 10440)

Definition: Finds people who could fill an open seat, a cofounder included, and keeps them as candidate relationships. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.2.2.1 Determine recruitment methods and channels | methods and channels on the requisition |
| 7.2.2.2 Perform recruiting activities/events | each recruiting event (`recruiting-event`) |
| 7.2.2.3 Develop and maintain candidate pool | the candidate pool: relationships with role candidate, employee, cofounder or advisor (cofounder sourcing; its commit is a person's governance act) |
| 7.2.2.4 Manage recruitment vendors | a request to the owner of supplier records for a recruitment vendor |
| 7.2.2.5 Manage employee referral programs | referrals, as the introduced_by edge on each relationship |
| 7.2.2.6 Manage recruitment channels | computed yield per channel |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a requisition is approved, or the founder seeks a cofounder (the cofounder stakeholder profile) |
| End state | a pool per requisition, each candidate matched to the role's stakeholder profile |
| Primary output | relationship |
| Outputs | relationship (Stored); job-requisition (Stored); consent (Stored); channel yield (Computed); request: recruitment vendor (Request); recruiting-event (Stored) |
| Inputs | job-requisition (own); stakeholder-profile (boundary); party (venture); marketing-brand (boundary); budget (boundary) |
| Controls | publication policy; no contact details in any record (C3, EE-563) |
| Mechanisms | human capital agent (generate, judge); code (store, compute, compile); the founder or a person the delegation names (decide, person store) |
| Measures | candidates per requisition; cost per candidate reaching interview |
| Done conditions | every candidate cites a public source or a referral [code: reference check]; only a person accepts a proposed candidate [person: signed act] |

APQC note (verbatim): "Recruiting new candidates for deployment across various functional areas inside the organization. Select methods for sourcing new employees. Manage relationships with third-party agencies. Stage recruitment fairs and drives. Manage employee referral programs."

### 7.2.3 Screen and select candidates (APQC 20123)

Definition: Judges candidates with tools chosen in advance, interviews and tests them, and selects or rejects each. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.2.3.1 Identify and deploy candidate selection tools | the selection tools (`assessment-tool`), named on the requisition before the first interview |
| 7.2.3.2 Interview candidates | interviews as meetings, and what each judge found (`candidate-assessment`) |
| 7.2.3.3 Test candidates | test results (`candidate-assessment`) |
| 7.2.3.4 Select and reject candidates | selected or rejected on the relationship, by a person's decision |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a candidate is accepted into the pool |
| End state | each candidate selected or rejected with evidence |
| Primary output | decision: selection |
| Outputs | decision: selection (Decision); relationship (Stored); job-requisition (Stored); assessment-tool (Stored); candidate-assessment (Stored) |
| Inputs | job-requisition (own); relationship (venture); role (function); skill (function); meeting (venture) |
| Controls | selection tools fixed before the first interview |
| Mechanisms | human capital agent (generate, judge); code (store, compute, compile); the founder or a person the delegation names (decide, person store) |
| Measures | days from pool to decision |
| Done conditions | the tools predate the first interview [code: timestamps on the timeline]; each selection is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Evaluating and selecting potential employees through interviews, tests, etc."

### 7.2.4 Manage new hire/re-hire (APQC 10443)

Definition: Makes, negotiates and closes the offer, and adds the new person to the people record with an account pointer invited. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.2.4.1 Draw up and make offer | the offer, drafted as an employment contract |
| 7.2.4.2 Negotiate offer | negotiated terms on the contract |
| 7.2.4.3 Hire candidate | the hire: relationship committed (offer accepted, or for a cofounder the founder agreement signed), the person added to people, account pointer invited |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a candidate is selected |
| End state | the contract signed by both sides and the person in the people record, or the offer withdrawn |
| Primary output | people |
| Outputs | people (Stored); employment-contract (Stored); relationship (Stored); request: equity grant (Request); request: founder agreement (Request); request: provision access (Request) |
| Inputs | relationship (venture); job-requisition (own); compensation-plan (function); ownership (boundary); budget (boundary); obligation (boundary) |
| Controls | decision rights; founder agreement; delegation |
| Mechanisms | human capital agent (generate, judge); the founder or a person the delegation names (decide, person store) |
| Measures | days from selection to signed offer |
| Done conditions | only a person sent the offer and signed the contract [person: signed act]; the new person's role exists in the role records [code: reference check]; the pointer was invited only after the commit [code: timestamps on the timeline] |

APQC note (verbatim): "Creating and making job offers to the selected candidates. Fairly negotiate the job offers. Agree on terms with the candidate to complete the hiring process."

### 7.2.5 Manage applicant information (APQC 10444)

Definition: Keeps what the business knows about applicants lawful and current, and archives non-hires by the retention rule. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.2.5.1 Obtain candidate background information | background information with the candidate's consent (`background-check`) |
| 7.2.5.2 Create applicant record | the applicant record is the candidate relationship |
| 7.2.5.3 Manage/track applicant data | tracked state on the relationship |
| 7.2.5.4 Archive and retain records of non-hires | non-hires ended and kept only until the obligation's date; each removal a person's decision |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a candidate enters the pool, or a retention date passes |
| End state | every applicant's information has a source and a retention date |
| Primary output | relationship |
| Outputs | relationship (Stored); background-check (Stored); job-requisition (Stored) |
| Inputs | relationship (venture); obligation (boundary); connection (boundary) |
| Controls | no personal data beyond what consent allows |
| Mechanisms | code (store, compute, compile); human capital agent (generate, judge); the founder or a person the delegation names (decide, person store) |
| Measures | applicants held past their retention date (should be 0) |
| Done conditions | each field has a source and a retention date [code: schema decode]; each removal is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Creating and maintaining a system for managing the information of applicants. Create records for all candidates who apply. Maintain and track information through the use applicant-tracking systems."
