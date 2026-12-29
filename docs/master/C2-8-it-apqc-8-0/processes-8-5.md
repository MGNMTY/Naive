# IT: the processes of 8.5 Develop and manage services/solutions

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 8.5.1 Develop service/solution and integration strategy (APQC 20785)

Definition: Decides how the business builds or buys its solutions, sets the standards agents build to, and declares each outside system it connects behind the connection port. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.5.1.1 Determine IT service/solution development | how solutions are built or bought, as a decision |
| 8.5.1.2 Define IT service/solution development processes/standards | development standards, including the instruction files agents read |
| 8.5.1.3 Identify, deploy, and support development methodologies and tools | methods and tools chosen (tool-selection skill, visibility and language rubrics) |
| 8.5.1.4 Establish service component criteria | service component criteria |
| 8.5.1.5 Understand and select reusable service components | each selected outside system declared as a connection (Nango sits behind the connection port; the token stays in the Naive platform's vault) |
| 8.5.1.6 Maintain service component portfolio | the component portfolio, read from connections and configuration items |
| 8.5.1.7 Establish development standards exception governance | exceptions to standards, as requests to the function that wrote the policy; for one of IT's own, IT's own activity decides with no request |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the IT intake, a decided business case, or a tool is asked for |
| End state | each chosen system declared with its contract; standards written |
| Primary output | connection |
| Outputs | connection (Stored); instruction-file (Stored); decision: build or buy (Decision); request: policy exception (Request); decision-record (Stored); request (Request); decision-rights (Stored) |
| Inputs | product (boundary); product-capability (boundary); requirement (boundary); constraints (boundary); spend-register (boundary); architecture-principle (function); configuration-item (function) |
| Controls | new-dependency approval class; spend approval classes |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | connections with a full contract |
| Done conditions | each declared connection names what it is authoritative for, its scopes and its approval classes [code: check-connections]; a send, pay or sign action without an approval class is refused [code: check-connections] |

APQC note (verbatim): "Developing service/solution along with creating a strategy that provides a base for delivering service/solution aligned with overall business needs. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct research within the services/solutions field for development and integration."

### 8.5.2 Manage service/solution lifecycle planning (APQC 20793)

Definition: Plans each solution's life from adoption to sunset, and retires outside systems the business no longer uses. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.5.2.1 Monitor and track emerging technology capabilities | emerging capabilities tracked from 8.2.1's intelligence |
| 8.5.2.2 Identify IT services/solutions | IT services and solutions identified |
| 8.5.2.3 Determine IT service/solution approach | the approach per solution, as a decision |
| 8.5.2.4 Define IT solution lifecycle | the lifecycle per solution |
| 8.5.2.5 Develop IT service/solution "sunset" plans | sunset plans, as a decision; revoking the connection is a person's act, written box-first |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a solution is adopted, or a notice of end of life arrives |
| End state | each solution has a decided lifecycle; retired systems revoked |
| Primary output | decision: solution lifecycle |
| Outputs | decision: solution lifecycle (Decision); connection (Stored); service (Stored); decision-record (Stored); project (Stored); configuration-item (Stored); request (Request) |
| Inputs | product (boundary); product-capability (boundary); connection (function); spend-register (boundary); requirement (boundary); budget (boundary) |
| Controls | cancel-or-downgrade approval class |
| Mechanisms | IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | connections unused for 90 days |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check]; a revoke is a person's signed act [person: signed act] |

APQC note (verbatim): "Executing life-cycle planning for IT services and solutions. Develop new requirements and feature-function enhancements. Create and design a life cycle plan that addresses the current and future state of IT services and solutions."

### 8.5.3 Develop and manage service/solution architecture (APQC 20799)

Definition: Designs each solution within the principles: its constraints, integrations and reuse, checks conformance, and governs exceptions. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.5.3.1 Assess IT application and infrastructure architecture constraints | application and infrastructure constraints, read from configuration items |
| 8.5.3.2 Assess business constraints on IT service/solution | business constraints, read from Strategy |
| 8.5.3.3 Determine IT component integration requirements | integration requirements, written into each connection's contract (authority, sync, events) |
| 8.5.3.4 Identify opportunities for IT component reuse | reuse opportunities |
| 8.5.3.5 Promote adoption of existing service/solution architecture | existing architecture adopted where it fits |
| 8.5.3.6 Develop and maintain service/solution architectures | the solution architecture, as a decision |
| 8.5.3.7 Assess IT service/solution architecture conformance | conformance computed against principles; stale instruction files marked |
| 8.5.3.8 Manage architectural exceptions | architectural exceptions, as requests for policy exceptions |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a solution is designed or changed |
| End state | an architecture decided; conformance computed |
| Primary output | decision: solution architecture |
| Outputs | decision: solution architecture (Decision); connection (Stored); instruction-file (Stored); architecture-conformance (Computed); request: policy exception (Request); configuration-item (Stored); requirement (Stored); it-calendar-entry (Stored); decision-record (Stored); project-stakeholder-register (Stored); request (Request) |
| Inputs | architecture-principle (function); configuration-item (function); constraints (boundary); product (boundary); requirement (boundary); budget (boundary); venture-data-model (function); spend-register (boundary); service-level (venture); goal (boundary); team-plan (boundary); policy (venture) |
| Controls | decision rights |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | designs with an exception open |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check]; every active principle was checked [code: count] |

APQC note (verbatim): "Creating the architecture for the IT services and solutions. Assess architecture and business constraints in order to understand integration requirements. Promote existing architecture. Manage exceptions."

### 8.5.4 Execute IT service/solution creation and testing (APQC 20808)

Definition: Builds and tests the business's own solutions in its repositories, and raises each result as a change for deployment control. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.5.4.1 Execute IT service/solution development lifecycle | the development lifecycle run; each result raised as a change for 8.6 |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a solution architecture is decided, or a requirement is scheduled |
| End state | each built result raised as a change, with its test evidence |
| Primary output | request: change |
| Outputs | request: change (Request); handoff (Stored); change-request (Stored); request (Request) |
| Inputs | product (boundary); requirement (boundary); bug (boundary); architecture-principle (function); instruction-file (own); venture-data-model (function); version-scope (boundary) |
| Controls | none |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile) |
| Measures | changes raised with passing tests |
| Done conditions | each change request cites its test evidence [code: reference check] |

APQC note (verbatim): "Understanding customer requirements. Design the IT services and solutions based on the requirements. Develop components for providing the requirements. Train resources to provide support. Test the IT services and solutions in advance. Confirm the customer experience post-sale."

### 8.5.5 Perform service/solution maintenance and testing (APQC 20817)

Definition: Maintains the business's solutions: fixes bugs and support cases and raises each fix as a change. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.5.5.1 Execute IT service/solution maintenance lifecycle | the maintenance lifecycle run; each fix raised as a change for 8.6 |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a bug or support case is assigned to a solution |
| End state | each fix raised as a change |
| Primary output | request: change |
| Outputs | request: change (Request); handoff (Stored); change-request (Stored); request (Request) |
| Inputs | bug (boundary); support-case (boundary); product (boundary); configuration-item (function) |
| Controls | none |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile) |
| Measures | days from bug to change |
| Done conditions | each change cites the bug or case it fixes [code: reference check] |

APQC note (verbatim): "Engaging in all aspects of service/solution maintenance and testing includes all preventative, routine, and corrective activates. Ensure that IT service/solution are functioning properly and regulations where applicable."
