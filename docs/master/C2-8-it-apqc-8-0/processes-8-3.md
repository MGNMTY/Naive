# IT: the processes of 8.3 Develop and manage IT resilience and risk

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 8.3.1 Develop IT compliance, risk, and security strategy (APQC 20707)

Definition: Sets how much IT risk the business accepts, what compliance it aims for, writes IT's own controls, and asks Risk and compliance to record IT's risks. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.3.1.1 Determine and evaluate IT regulatory and audit requirements | IT regulatory and audit requirements, read from obligations |
| 8.3.1.2 Understand business unit risk tolerance | the business's risk tolerance, read from Risk and compliance |
| 8.3.1.3 Establish IT risk tolerance | IT risk tolerance, as a decision |
| 8.3.1.4 Establish risk ownership | risk ownership per IT risk, as requests to Risk and compliance's risk register |
| 8.3.1.5 Establish and maintain risk management roles | who holds each IT risk role, as part of the decision (decision rights stay the venture's) |
| 8.3.1.6 Establish compliance objectives | compliance objectives, as a decision |
| 8.3.1.7 Identify systems to support compliance | the connections that support compliance, named |
| 8.3.1.8 Identify and evaluate IT risk | IT risks found, as requests to add them to the risk register |
| 8.3.1.9 Evaluate IT-related risks resiliency | resilience of each risk, evaluated |
| 8.3.1.10 Create IT risk mitigation strategies and approaches | mitigation strategies, written as IT's own controls |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the IT intake, a new obligation, or a new connection |
| End state | IT risk tolerance and compliance objectives decided; a request raised for every IT risk found |
| Primary output | decision: IT risk tolerance |
| Outputs | decision: IT risk tolerance (Decision); request: risk entry (Request); control (Stored, IT's own); request (Request); org-unit (Stored); decision-rights (Stored); goal (Stored) |
| Inputs | obligation (boundary); risk (boundary); industry-anatomy (boundary); constraints (boundary); connection (function); configuration-item (function); contract (boundary); money-summary (boundary); people (boundary); policy (venture); incident (function); service (function); continuity-plan (boundary) |
| Controls | decision rights; delegation |
| Mechanisms | IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | IT risks with an owner |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check]; every IT risk found has a request to the risk register [code: reference check] |

APQC note (verbatim): "Ensuring that the organization effectively manages IT and cybersecurity risks by developing rules, standards, and strategies that safeguard the confidentiality, integrity, and availability of IT and OT assets. Establish compliance objectives, align with recognized cybersecurity frameworks, and integrate IT and OT risk management to create a unified approach."

### 8.3.2 Develop IT resilience strategy (APQC 20716)

Definition: Decides how resilient each IT service must be and how its critical risks are met. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.3.2.1 Determine IT delivery resiliency | delivery resiliency per service |
| 8.3.2.2 Determine critical IT risks | critical IT risks |
| 8.3.2.3 Prioritize IT risks | IT risks ranked |
| 8.3.2.4 Establish mitigation approaches for IT risks | mitigation approaches, as requests to Risk and compliance |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | risk tolerance decided, or a critical service is added |
| End state | a resilience strategy decided |
| Primary output | decision: IT resilience strategy |
| Outputs | ranking (Stored); decision: IT resilience strategy (Decision); request: risk entry (Request); request (Request); project (Stored) |
| Inputs | risk (boundary); service (function); service-level (venture); configuration-item (function); spend-register (boundary); control (venture); budget (boundary) |
| Controls | decision rights |
| Mechanisms | IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | critical services with a mitigation |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Developing resilience strategies across IT and cybersecurity functions to proactively avoid risks and disruptions. Identify critical risks, prioritize them based on business needs, and establish mitigation approaches to ensure the organization's ability to adapt and recover from cyber and IT-related threats."

### 8.3.3 Control IT risk, compliance, and security (APQC 20721)

Definition: Assesses IT threats against the business's obligations, writes the IT policies and controls that meet them, and asks Human capital for the training. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.3.3.1 Evaluate enterprise regulatory and compliance obligations | enterprise obligations, evaluated for IT |
| 8.3.3.2 Analyze IT security threat impact | the impact of security threats |
| 8.3.3.3 Create and maintain IT compliance requirements | IT compliance requirements, written as IT's own controls |
| 8.3.3.4 Create and maintain IT security policies, standards, and procedures | IT security policies, standards and procedures, written as IT's own policies |
| 8.3.3.5 Develop and deploy risk management training | risk training, as a request to Human capital |
| 8.3.3.6 Establish risk reporting capabilities and responsibilities | risk reporting duties, as a decision |
| 8.3.3.7 Establish communication standards | communication standards, as part of that decision |
| 8.3.3.8 Conduct IT risk and threat assessments | risk and threat assessments, computed per connection and item |
| 8.3.3.9 Monitor and manage IT activity risk | IT activity risk, watched by code |
| 8.3.3.10 Identify, supervise and monitor IT risk mitigation measures | mitigation measures checked against controls |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new obligation, threat or connection, or the quarterly review |
| End state | threats assessed; a policy, a control or a request for training for every gap |
| Primary output | it-threat-assessment |
| Outputs | it-threat-assessment (Computed); policy (Stored, IT's own); control (Stored, IT's own); request: training (Request); decision: risk reporting (Decision); request (Request); training-plan (Stored); saved-view (Stored); decision-record (Stored) |
| Inputs | obligation (boundary); risk (boundary); policy (venture); control (venture); connection (function); configuration-item (function); permission (own); process (boundary); people (boundary); skill (boundary); service (function); incident (function); spend-register (boundary); control-test (boundary); audit-finding (boundary) |
| Controls | decision rights |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | threats with a control |
| Done conditions | every connection and critical item was assessed [code: count]; every gap has a policy, a control or a request for training [code: reference check] |

APQC note (verbatim): "Ensuring effective control over IT and cybersecurity risks, compliance obligations, and security measures. Formulate and execute guidelines in line with regulatory bodies and organizational security objectives. Implement proactive measures such as threat intelligence, vulnerability management, and OT-specific controls to safeguard the organization's IT and OT environments. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."

### 8.3.4 Plan and manage IT continuity (APQC 20731)

Definition: Finds where the business's IT could not continue through a disruption and asks Risk and compliance to cover it in the continuity plan. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.3.4.1 Evaluate IT continuity | IT continuity evaluated per critical service |
| 8.3.4.2 Identify IT continuity gaps | continuity gaps, computed |
| 8.3.4.3 Manage IT business continuity | a request to Risk and compliance to fold IT's part into the continuity plan |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a critical service changes, or the continuity review falls due |
| End state | gaps computed; a request for each |
| Primary output | it-continuity-gaps |
| Outputs | it-continuity-gaps (Computed); request: continuity plan (Request); service (Stored); crisis-arrangement (Stored) |
| Inputs | service (function); service-level (venture); configuration-item (function); continuity-plan (boundary); risk (boundary); incident (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge) |
| Measures | critical services with no continuity cover |
| Done conditions | every critical service was evaluated [code: count] |

APQC note (verbatim): "Planning and managing the organization's ability to recover from exposure to internal and external threats, with a focus on IT and cybersecurity. Ensure that continuity plans address cyber-specific scenarios, including ransomware attacks and other evolving threats, while maintaining uninterrupted operations of critical IT and OT services."

### 8.3.5 Develop and manage IT security, privacy, and data protection (APQC 20735)

Definition: Reviews how the business's data and systems are protected and decides how data protection risk is governed. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.3.5.1 Assess IT regulatory and confidentiality requirements and policies | regulatory and confidentiality requirements, read from obligations and policy |
| 8.3.5.2 Create IT security, privacy, and data protection risk governance | data protection risk governance, as a decision |
| 8.3.5.3 Define IT data security and privacy policies, standards, and procedures | data security and privacy policies, written as IT's own policies |
| 8.3.5.4 Review and monitor physical and logical IT data security measures | physical and logical data security measures, reviewed |
| 8.3.5.5 Review and monitor application security controls | application security controls, reviewed |
| 8.3.5.6 Review and monitor IT physical environment security controls | physical environment controls, reviewed against Assets' access grants |
| 8.3.5.7 Monitor/analyze network intrusion detection data and resolve threats | intrusion data analysed by code; a confirmed threat goes to 8.3.8.6 |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new obligation, a new connection, or the review falls due |
| End state | the review computed; governance decided |
| Primary output | it-security-review |
| Outputs | it-security-review (Computed); decision: data protection governance (Decision); policy (Stored, IT's own); decision-record (Stored); decision-rights (Stored); request (Request); configuration-item (Stored); security-alert (Stored) |
| Inputs | obligation (boundary); policy (venture); control (venture); access-grant (boundary); permission (own); connection (function); configuration-item (function); people (boundary) |
| Controls | decision rights |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | findings open |
| Done conditions | every connection holding personal data was reviewed [code: count]; the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Creating and deploying an architecture for securing and ensuring the privacy of data flows throughout the organization. Develop and implement protocols and policies to protect IT and OT environments, aligned with global standards. Incorporate modern security paradigms, such as Zero Trust Architecture, to ensure the safe use of IT services and solutions."

### 8.3.6 Conduct and analyze IT compliance assessments (APQC 20743)

Definition: Checks the business's IT against its controls, reports the status, and asks Risk and compliance for tests and corrective actions. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.3.6.1 Conduct projects to enhance IT compliance and remediate risk | compliance projects, as requests for corrective action |
| 8.3.6.2 Conduct IT compliance control auditing of internal and external services | control audits of internal and outside services, as requests for control tests |
| 8.3.6.3 Perform IT compliance reporting | IT compliance status, computed |
| 8.3.6.4 Identify and escalate IT compliance issues and remediation requirements | compliance issues escalated, as requests for corrective action |
| 8.3.6.5 Support external audits and reports | evidence assembled for Risk and compliance's external audits |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a control test falls due, or an auditor asks |
| End state | status computed; a request for every failing control |
| Primary output | it-compliance-status |
| Outputs | it-compliance-status (Computed); request: control test (Request); request: corrective action (Request); project (Stored); request (Request) |
| Inputs | obligation (boundary); control (venture); control-test (boundary); audit (boundary); connection (function); permission (own); change-request (function); audit-finding (boundary); supplier (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge) |
| Measures | failing controls open |
| Done conditions | every IT control has a current status [code: count]; every failing control has a request [code: reference check] |

APQC note (verbatim): "Evaluate and analyze the IT environment for the compliance of industry regulations and government legislation. Ensure that IT capability and resources meet the set standards."

### 8.3.7 Develop and execute IT resilience and continuity operations (APQC 20749)

Definition: Runs the business's IT resilience: improvement work, continuity exercises, training, and enforcing change control. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.3.7.1 Conduct IT resilience improvement projects | resilience improvements, proposed as IT projects through 8.2.2 |
| 8.3.7.2 Develop, document, and maintain IT business continuity planning | IT's part of continuity planning, as a request to Risk and compliance |
| 8.3.7.3 Implement and enforce change control procedures | change control enforced: a computed check that every release had an approved change |
| 8.3.7.4 Execute recurring IT service provider business continuity | supplier continuity exercised, with results as evidence |
| 8.3.7.5 Provide IT resilience training | resilience training, as a request to Human capital |
| 8.3.7.6 Execute recurring IT business operations continuity | business operations continuity exercised, with results as evidence |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a release is deployed, or an exercise falls due |
| End state | every release checked against change control; exercises run |
| Primary output | change-control-conformance |
| Outputs | change-control-conformance (Computed); request: continuity plan (Request); request: training (Request); project (Stored); crisis-arrangement (Stored); request (Request); training-plan (Stored); training-record (Stored) |
| Inputs | change-request (function); software-release (function); continuity-plan (boundary); supplier (boundary); connection (function); exercise (boundary); incident (function); service (function); configuration-item (function); policy (venture); people (boundary); skill (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge) |
| Measures | releases with no approved change (should be 0) |
| Done conditions | every release cites an approved change [code: reference check] |

APQC note (verbatim): "Create and execute a process to rapidly adapt and respond to any internal or external opportunity, demand, disruption, or threat in IT. Maintain continuous IT operations to protect employees, assets, and overall brand equity."

### 8.3.8 Manage IT user identity and authorization (APQC 20756)

Definition: Holds who and which agent role may reach what: each role's permission within the founder's delegation, the people it applies to, reviews of access, and the response to breaches. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.3.8.1 Support integration of identity and authorization policies | identity and authorization policies applied as permission records, within the founder's delegation |
| 8.3.8.2 Manage IT user directory | the user directory: one pointer per person in the box, read from Human capital's people; accounts live on the Naive platform |
| 8.3.8.3 Manage IT user authorization | each role's permission: tightening is a write, widening waits on a person's security-loosening answer |
| 8.3.8.4 Manage IT user authentication mechanisms | authentication requirements (MFA, keys) on each permission; authentication itself runs on the Naive platform |
| 8.3.8.5 Audit IT user identity and authorization systems | a computed access review against delegation and derived reach |
| 8.3.8.6 Respond to IT information security and network breaches | breaches opened and worked as incidents of kind security |
| 8.3.8.7 Conduct penetration testing | penetration tests, as evidence on controls |
| 8.3.8.8 Audit integration of user identity and authorization systems | a computed audit that every connection scope maps to a permission |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a person or role joins, changes or leaves; a service request asks for access; the quarterly review |
| End state | every role's permission within the ceiling; the review computed |
| Primary output | permission |
| Outputs | permission (Stored); incident (Stored); access-review (Computed); user-account (Stored); request (Request); penetration-test (Stored) |
| Inputs | people (boundary); team-plan (boundary); connection (function); service-request (function); configuration-item (function); policy (venture) |
| Controls | delegation (the founder's ceiling); security-loosening approval class |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | permissions wider than used; days from leaver to access removed |
| Done conditions | no permission exceeds the delegation or the role's derived reach [code: check-delegation]; each widening has a person's answer [code: B6 decision check]; every connection scope maps to a permission [code: reference check] |

APQC note (verbatim): "The process of identifying, authenticating, and authorizing IT users to have access to applications, systems, IT components, or networks by associating user rights and restrictions with established identities."
