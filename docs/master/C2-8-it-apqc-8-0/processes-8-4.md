# IT: the processes of 8.4 Manage information

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 8.4.1 Define business information and analytics strategy (APQC 20766)

Definition: Decides what the business wants from its information and analytics and who may govern it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.4.1.1 Establish data, information, and analytic objectives | data and analytics objectives, as a decision |
| 8.4.1.2 Establish data, information, and analytic governance | data governance: who may change a record type's system of record (a person, never delegated) |
| 8.4.1.3 Access IT data/analytic capabilities | a computed view of current data capability (which types are held where) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the IT intake, or a goal needs data the business does not hold |
| End state | objectives and governance decided |
| Primary output | decision: data objectives and governance |
| Outputs | decision: data objectives and governance (Decision); data-capability (Computed); goal (Stored); decision-rights (Stored); decision-record (Stored); service-request (Stored); request (Request) |
| Inputs | goal (boundary); requirement (boundary); knowledge-sources (venture); connection (function); venture-data-model (function); metric (boundary); people (boundary); policy (venture) |
| Controls | decision rights |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | goals with the data they need |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Create an organization-wide strategy for the IT function by combining skills, technologies, applications, and processes in order to attain organizations objectives. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."

### 8.4.2 Define and maintain business information architecture (APQC 20770)

Definition: Says what the business stores and where each kind of record is kept: its own data model, the outside sources it links, a steward per record type, and each record type's system of record, moved only by a person. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.4.2.1 Determine enterprise business information requirements | information requirements per function, read from goals and products |
| 8.4.2.2 Define enterprise data models | the business's own data model (venture-data-model) |
| 8.4.2.3 Identify and understand external data sources | external sources linked per record type: a setting moves from external to synced through a connection |
| 8.4.2.4 Establish data ownership and stewardship responsibilities | a steward per record type, on its line of the business's map of its sources (EE-614) |
| 8.4.2.5 Maintain and evolve enterprise data and information architecture | the setting kept current: begin cutover (freeze the old tool), complete once drained, revert, retire; each a person's act |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | onboarding asks whether the business runs on other systems; a connection is declared; a person asks to move a record type |
| End state | every record type the business keeps elsewhere has a setting; one system of record per type |
| Primary output | knowledge-sources |
| Outputs | knowledge-sources (Stored); venture-data-model (Stored); data-source-check (Stored); change-request (Stored); request (Request) |
| Inputs | connection (function); goal (boundary); product (boundary); requirement (boundary); system-of-record recommendation (computed); people (boundary); configuration-item (function); architecture-principle (function) |
| Controls | decision rights (moves are person-only, never delegated); retire is a one-way door: override and reason |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | record types with a setting; types in cutover with writes pending |
| Done conditions | every type a connection is authoritative for has a setting [code: count against authoritative_for]; no record type has two systems of record [code: check-sources]; cutover completes only at zero pending [code: drain count]; every move is a person's signed act [person: signed act] |

APQC note (verbatim): "Creating strategies to manage the organization's information and content. Outline the architecture for information collection and communication. Administer information resources, data management and content."

### 8.4.3 Define and execute business information lifecycle planning and control (APQC 20776)

Definition: Sets how information is kept through its life (retention, residency, erasure) by writing IT's own policy, and checks the records follow it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.4.3.1 Define and maintain enterprise information policies, standards, and procedures | information policies (retention, residency), written as IT's own policies |
| 8.4.3.2 Implement and execute data administration responsibilities | data administration: retention and erasure (crypto-shredding) run by code, conformance computed |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new obligation or record type, or the yearly review |
| End state | policy written; conformance computed |
| Primary output | data-lifecycle-conformance |
| Outputs | data-lifecycle-conformance (Computed); policy (Stored, IT's own) |
| Inputs | obligation (boundary); policy (venture); knowledge-sources (venture); venture-data-model (own) |
| Controls | none |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge) |
| Measures | records past retention (should be 0) |
| Done conditions | every record type has a retention rule [code: reference check] |

APQC note (verbatim): "Develop and implement strategies to plan and manage the flow of an information system's data from creation and initial storage to the time when it becomes obsolete and deleted."

### 8.4.4 Manage business information (APQC 20779)

Definition: Keeps the business's information healthy: fresh, fed, used as intended and reachable only by those permitted. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.4.4.1 Monitor and control business information | freshness of each synced type watched against its cadence |
| 8.4.4.2 Maintain business information feeds and repositories | failing feeds raised against their connection |
| 8.4.4.3 Perform internal usage audits | internal usage audits, computed from the timeline |
| 8.4.4.4 Implement and administer business information access | access to information administered through permission (8.3.8) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a sync cadence passes, or a connection fails |
| End state | information health computed |
| Primary output | information-health |
| Outputs | ranking (Stored); information-health (Computed); request (Request); connection (Stored); venture-data-model (Stored) |
| Inputs | knowledge-sources (venture); connection (function); permission (function); configuration-item (function); policy (venture) |
| Controls | none |
| Mechanisms | code (store, compute, compile) |
| Measures | synced types stale |
| Done conditions | every synced type was checked in its cadence [code: count] |

APQC note (verbatim): "Creating strategies to administer information and content. Understand the needs of the organization for information and content management. Realize the role of IT services for implementing the overall business strategy. Assess the implications of new technologies for managing information and content. Identify and prioritize the most effective and efficient actions for managing information and content."
