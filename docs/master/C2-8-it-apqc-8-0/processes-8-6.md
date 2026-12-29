# IT: the processes of 8.6 Deploy services/solutions

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 8.6.1 Develop and manage service/solution deployment strategy (APQC 20825)

Definition: Decides how the business deploys: its standards for change and release, the order of the work, and who approves, and learns from outcomes. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.6.1.1 Assess IT deployment business impact | the business impact of deploying |
| 8.6.1.2 Establish IT deployment policies | deployment policies, written as IT's own policies |
| 8.6.1.3 Define and create deployment procedure workflow | the deployment procedure (change, release, rollout) |
| 8.6.1.4 Define IT change/release standards | change and release standards, as a decision |
| 8.6.1.5 Assign deployment approval responsibilities | approval duties, raised as a decision card to the founder (decision rights are the venture's) |
| 8.6.1.6 Analyze deployments outcomes | deployment outcomes, computed from releases |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the first deployment, or outcomes cross a line |
| End state | standards decided; outcomes computed |
| Primary output | decision: deployment standards |
| Outputs | decision: deployment standards (Decision); policy (Stored, IT's own); deployment-outcomes (Computed); it-calendar-entry (Stored); request (Request); decision-rights (Stored) |
| Inputs | process (boundary); team-plan (boundary); software-release (own); change-request (own); connection (function); configuration-item (function); service (function); delegation (boundary) |
| Controls | decision rights; delegation |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | failed deployments per period |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Creating and implementing a strategy for the deployment of IT service/solution. Define all of the activities that make the IT function available for use. Establish the change policies for IT services and solutions. Define the deployment process, procedures, and tools. Select the most feasible and practical methodologies for the deployment process."

### 8.6.2 Plan service and solution implementation (APQC 20832)

Definition: Plans each change: its risk, schedule, rollout sequence, testing and rollback, and the communications and training it needs. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.6.2.1 Assess IT deployment risk | deployment risk on each change |
| 8.6.2.2 Define implementation schedule and roll-out sequence | window and rollout groups on each change |
| 8.6.2.3 Determine implementation requirements | implementation requirements on each change |
| 8.6.2.4 Plan and align user testing and resources | user testing and people, as a request to Human capital where people are needed |
| 8.6.2.5 Develop IT training | IT training, as a request to Human capital |
| 8.6.2.6 Create implementation communications | implementation communications, compiled |
| 8.6.2.7 Manage IT roll-back procedures | the rollback procedure on each change |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a change is raised |
| End state | each change planned with a window and a rollback |
| Primary output | change-request |
| Outputs | change-request (Stored); employee-communication (Stored); request: training (Request); implementation-communications (Compiled); system-test (Stored); training-plan (Stored); request (Request) |
| Inputs | product (boundary); team-plan (boundary); configuration-item (function); service (function); skill (boundary) |
| Controls | none |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile) |
| Measures | changes with a rollback |
| Done conditions | each planned change has a window, rollout groups and a rollback [code: schema decode] |

APQC note (verbatim): "Strategizing and executing changes in IT solutions and services. Create a plan for deploying the changes. Communicate with stakeholders about the changes. Administer and implement the changes. Train the resources who will be affected by these changes. Install changes and verify their effect."

### 8.6.3 Manage change deployment control (APQC 20840)

Definition: Weighs every change for impact, compliance and risk, gathers them into one dated release, has a person approve each, and records how it went. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.6.3.1 Asses IT change/release impact | impact on each change |
| 8.6.3.2 Confirm change/release compliance | compliance confirmed against obligations, release standards and the publication policy |
| 8.6.3.3 Assess IT change/release risk | risk level on each change |
| 8.6.3.4 Consolidate IT change | changes consolidated into one release window |
| 8.6.3.5 Create and communicate deployment schedule | the deployment schedule, compiled |
| 8.6.3.6 Approve change/release deployment | approval: a person's signed act on each change |
| 8.6.3.7 Document IT change/release outcome | the outcome on each change |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a change is planned |
| End state | each change approved or refused by a person, and closed with its outcome |
| Primary output | change-request |
| Outputs | change-request (Stored); deployment-schedule (Compiled); system-test (Stored); it-calendar-entry (Stored) |
| Inputs | product (boundary); bug (boundary); obligation (boundary); configuration-item (function); service (function); connection (function) |
| Controls | publication policy; delegation (who may approve) |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | changes approved before deployment (should be all); changes that failed |
| Done conditions | no change moves without a person's approval [person: signed act]; each change names the obligations checked [code: reference check]; each closed change has an outcome [code: schema decode] |

APQC note (verbatim): "Creating and deploying an architecture for securing the changes deployed in the organization. Create and develop protocols that ensure proper and efficient use of deployed IT services and solutions. Test, evaluate, and implement the policies and protocols."

### 8.6.4 Implement technology solutions (APQC 20848)

Definition: Deploys approved changes as releases, verifies them and backs them out when needed, and connects the outside systems the business chose. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.6.4.1 Confirm hardware/software operational status | operational status of hardware and software, read from configuration items |
| 8.6.4.2 Confirm operational availability | availability confirmed |
| 8.6.4.3 Execute internal IT implementation plan | the implementation plan run; outside systems connected through Nango's hosted auth, signed by the person who connects |
| 8.6.4.4 Confirm implementation completion | completion confirmed |
| 8.6.4.5 Implement software change/release | the software release recorded and deployed |
| 8.6.4.6 Perform post-installation testing | post-installation tests, as verification on the release |
| 8.6.4.7 Distribute software components network-wide | components distributed |
| 8.6.4.8 Verify change/release implementation success | success verified on the release |
| 8.6.4.9 Execute roll-back plan | the rollback run and recorded on the release |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a change is approved and its window opens |
| End state | the release deployed and verified, or rolled back |
| Primary output | software-release |
| Outputs | software-release (Stored); connection (Stored); system-test (Stored) |
| Inputs | change-request (own); configuration-item (function); fixed-asset (boundary); product (boundary) |
| Controls | irreversible-data-change approval class |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | releases verified; rollbacks per period |
| Done conditions | each release cites an approved change [code: reference check]; each release has a verification result [code: schema decode]; each connect is signed by a person, never by Nango [code: signed act check] |

APQC note (verbatim): "Deploy the identified solutions for information technology important for healthy business operations. Confirm status and operational availability of IT resources. Perform testing and distribution of change. Execute roll-back protocol if necessary."

### 8.6.5 Perform service and solution rollout (APQC 20858)

Definition: Rolls a release out to the people and customers it affects, by group, with training, communications and support, and records what went wrong. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.6.5.1 Conduct IT training | training run, as a request to Human capital |
| 8.6.5.2 Prepare and distribute service/solution communications | communications: requests to Customer service for customer-facing notes and to Human capital for the team |
| 8.6.5.3 Support organizational changes | organizational changes, as requests to Human capital |
| 8.6.5.4 Execute rollout plans | the rollout run per group, recorded on the release |
| 8.6.5.5 Provide rollout support | rollout support through service requests |
| 8.6.5.6 Manage rollout support capabilities | support capability, read from the support policy |
| 8.6.5.7 Monitor and record rollout issues | rollout issues recorded on the release |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a release is verified |
| End state | every group rolled out, issues recorded |
| Primary output | software-release |
| Outputs | software-release (Stored); request: communications (Request); request: training (Request); training-record (Stored) |
| Inputs | change-request (own); support-policy (boundary); support-case (boundary); team-plan (boundary); service-request (function); training-plan (boundary) |
| Controls | none |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile) |
| Measures | rollout issues per release |
| Done conditions | every rollout group has a result on the release [code: schema decode] |

APQC note (verbatim): "Strategizing and executing changes in IT solutions and services. Create a plan for deploying the changes. Communicate with stakeholders about the changes. Administer and implement the changes. Train the resources who will be affected by these changes. Install changes and verify their effect."
