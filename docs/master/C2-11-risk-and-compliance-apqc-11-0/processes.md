# Risk and compliance: the element tree, definitions and processes

Up: [the Risk and compliance view](README.md)

Re-derived on 2026-12-15 under the metamodel, with the rule results of 2026-12-21 applied (the view's Decisions). Our definitions are marked (drafted, person confirms). APQC's text is kept word for word as a reference note. PCF 8.0 has four process groups in 11.0 and 16 processes; 11.3 and 11.4 have no activities, so their processes write at level 3. 11.1.3.3.1 is the function's one level 5 task. No element is added: 11.3.4's definition is widened instead.

## 1. The tree

```mermaid
flowchart TB
  V[0 Venture]
  V --> S["11.0 Manage Enterprise Risk, Compliance, Remediation, and Resiliency"]
  S --> G111["11.1 Manage enterprise risk"]
  G111 --> P1111["11.1.1 Establish the enterprise risk framework and policies"]
  G111 --> P1112["11.1.2 Oversee and coordinate enterprise risk management activities"]
  G111 --> P1113["11.1.3 Manage business unit and function risk"]
  S --> G112["11.2 Manage compliance"]
  G112 --> P1121["11.2.1 Establish compliance framework and policies"]
  G112 --> P1122["11.2.2 Manage regulatory compliance"]
  S --> G113["11.3 Manage remediation efforts"]
  G113 --> P1131["11.3.1 Create remediation plans"]
  G113 --> P1132["11.3.2 Contact and confer with experts"]
  G113 --> P1133["11.3.3 Identify/dedicate resources"]
  G113 --> P1134["11.3.4 Investigate legal aspects"]
  G113 --> P1135["11.3.5 Investigate damage cause"]
  G113 --> P1136["11.3.6 Amend or create policy"]
  S --> G114["11.4 Manage business resiliency"]
  G114 --> P1141["11.4.1 Develop the business resilience strategy"]
  G114 --> P1142["11.4.2 Perform continuous business operations planning"]
  G114 --> P1143["11.4.3 Test continuous business operations"]
  G114 --> P1144["11.4.4 Maintain continuous business operations"]
  G114 --> P1145["11.4.5 Share knowledge of specific risks across other parts of the organization"]
```

4 process groups, 16 processes, 34 activities and 1 task, all APQC (0 amendments). 11.3 and 11.4 have no activities in the PCF, so their processes declare their writes at level 3. Activity rows name only what each adds.

## 2. Level 1 and level 2: definitions and children

### 11.0 Manage Enterprise Risk, Compliance, Remediation, and Resiliency (APQC 16437)

Definition: Risk and compliance decides what the business must and must not do to stay lawful and safe, and keeps it able to carry on when something goes wrong. It writes its own policies and controls, as every function writes its own (Torian's decision of 2026-12-21 08:22Z, card cmsg_01TRojivaFzywKqAKrsycdv8DsRoCPRjGDczf3VidA6Rst). It owns the risk register, the obligations register, the remediation records and the continuity plans, and hands each function one compiled control set that stores no fact of its own. When another function's policy must reflect a compliance duty, it raises a request to that function. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 11.1 Manage enterprise risk | the risk register and the risk policy with its tolerance: which events could hurt the business, how badly, who owns each and what is done about it |
| 11.2 Manage compliance | the obligations register, its own compliance policies and controls, requests to the function whose policy or control must meet a duty, audits, control tests and findings, filings and authority notices |
| 11.3 Manage remediation efforts | corrective actions, legal matters and legal holds, its own amended policies, requests to amend another function's, and exceptions after something has gone wrong |
| 11.4 Manage business resiliency | the continuity plans for the activities the business cannot stop, their exercises, and the control set handed to every function |

APQC note (verbatim): "Ensuring that an organization effectively manages its risk. Process groups are aligned with traditional risk management activities."

### 11.1 Manage enterprise risk (APQC 17060)

Definition: Says which events could stop the business reaching its objectives, how likely and how costly each is, who owns it and what is done about it, within a tolerance a person sets. Owns the enterprise risk master record (the risk register). (drafted, person confirms)

| Child | What it adds |
|---|---|
| 11.1.1 Establish the enterprise risk framework and policies | the risk policy: tolerance figures, rules, the register's tool, and the compiled risk report |
| 11.1.2 Oversee and coordinate enterprise risk management activities | enterprise risks sized and treated, the computed checks that treatment happens, and the report |
| 11.1.3 Manage business unit and function risk | each function's risks ranked by expected loss, their mitigation plans and the controls that carry them out |

APQC note (verbatim): "Creating requisite frameworks and coordinating all risk management activities for the entire organization and each function. Manage the enterprise risk by outlining the risk policies and procedures. Monitor and communicate all risk management activities. Encourage correspondence among the business units. Manage the risk of all business units and functions."

### 11.2 Manage compliance (APQC 17467)

Definition: Finds every duty that law, regulators and other authorities place on the business, makes sure a control meets each, tests the controls, and files what must be filed. Owns the compliance master record (the obligations register) and the audit, test, finding, filing and notice files. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 11.2.1 Establish compliance framework and policies | its own compliance and ethics policies, the controls that carry them out, internal audits and the tools controls run on |
| 11.2.2 Manage regulatory compliance | the obligations register, control tests and findings, the compliance scorecard, filings and authority notices |

APQC note (verbatim): "Managing steps to confirm enduring compliance to industry regulations and government legislation."

### 11.3 Manage remediation efforts (APQC 11185)

Definition: Puts things right after harm: plans the correction, takes expert advice, commits resources, handles the legal side, finds the cause, and changes the rules so it does not happen again. Owns the remediation efforts records, including legal matters and holds. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 11.3.1 Create remediation plans | the corrective action plan |
| 11.3.2 Contact and confer with experts | expert review of the plan, recorded on the corrective action |
| 11.3.3 Identify/dedicate resources | a decision on the resources a remediation gets, with requests to Finance and Human Capital |
| 11.3.4 Investigate legal aspects | legal matters and legal holds |
| 11.3.5 Investigate damage cause | the cause of the damage, recorded on the corrective action |
| 11.3.6 Amend or create policy | its own new or amended policies, requests to amend another function's, and policy exceptions |

APQC note (verbatim): "Administering the efforts and activities for remediation. This process element requires the organization to create plans for corrective action in collaboration with government agencies and pertinent professional services agencies which specialize in remediation efforts relevant to the organization's operations. Additionally, the organization needs to consult experts to validate the plan, determine resources allocation, resolve any legal concerns, and formulate a company-wide policy for remediation."

### 11.4 Manage business resiliency (APQC 11216)

Definition: Keeps the business able to carry on its priority activities through a disruption: sets the recovery limits, writes and tests the plans, keeps them current, and hands each function the controls that bind it. Owns the business resiliency master record (the continuity plans) and the exercise files. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 11.4.1 Develop the business resilience strategy | the priority activities and the recovery limits a person sets on each |
| 11.4.2 Perform continuous business operations planning | the runbook and the dependencies of each priority activity |
| 11.4.3 Test continuous business operations | exercises of the plans |
| 11.4.4 Maintain continuous business operations | plans kept current, and the computed continuity coverage |
| 11.4.5 Share knowledge of specific risks across other parts of the organization | the compiled control set handed to each function |

APQC note (verbatim): "Including the processes required to rapidly adapt and respond to any internal or external opportunity, demand, disruption, or threat. Develop a more dynamic, strategic, and integrated approach to managing compliance obligations."

## 3. Level 3: the processes

Outputs are typed per B4: Stored, Computed or Compiled; a Decision is a B6 node and a Request a B8 node. An output marked **control** is taken by its consumers as a control, not an input ([the contract page](contract.md#51-control-outputs-the-fifth-arrow-kind)). Input sources: own (this process group owns it), function (another group of 11.0 owns it, wired by 11.0), boundary (another function owns it, declared at 11.0), venture (owned at the venture, such as policy and control), computed. Every done condition counts toward a verified outcome only when code checked it and left evidence (B11).

### 11.1.1 Establish the enterprise risk framework and policies (APQC 16439)

Definition: Sets the rules the business manages risk by: how much risk it will carry, the risk policy and its procedures, the tool that holds the register, and how risk is reported to the founder and the board. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 11.1.1.1 Determine risk tolerance for organization | tolerance figures as limits on the risk policy, set by a person |
| 11.1.1.2 Develop and maintain enterprise risk policies and procedures | the risk policy's rules and procedures |
| 11.1.1.3 Identify and implement enterprise risk management tools | the tool that holds the register, named on the policy, with a request to IT |
| 11.1.1.4 Coordinate the sharing of risk knowledge across the organization | a request to each function to take the risk policy as a control |
| 11.1.1.5 Prepare and report enterprise risk to executive management and board | the compiled risk register document, with a request to the venture to put it on the board's agenda |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the function's intake, the risk policy's review date, or a change to the goals |
| End state | the risk policy accepted, with tolerance figures a person set |
| Primary output | policy |
| Outputs | policy (Stored, control); decision: risk tolerance (Decision); risk-register document (Compiled); request: board agenda (Request); request: risk tool (Request); request: adopt risk policy (Request) |
| Inputs | goal (boundary); money-summary (computed); risk (own); decision-rights (venture) |
| Controls | decision rights; venture phase |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check); founder (decide, sign, file, pay, answer an authority) |
| Measures | limits with a figure and a basis; days since the policy was reviewed |
| Done conditions | every limit has a figure and a basis [code: schema decode]; the founder approved the policy and its tolerance [person: signed act]; the board report cites only register entries [code: reference check] |

APQC note (verbatim): "Creating an agenda for the rules and regulations of enterprise risk that deal with hazardous, financial, operational, and strategic risks. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."

<details><summary>APQC notes for the activities (verbatim)</summary>

- 11.1.1.1 Determine risk tolerance for organization: "Recognizing the organization's tolerance for risk, given risk-return trade-offs for one or more anticipated and predictable consequences."
- 11.1.1.2 Develop and maintain enterprise risk policies and procedures: "Establishing and maintaining the policies and procedures for managing risk. Create rules and regulations for enterprise risk dealing with hazardous, financial, operational, and strategic risks."
- 11.1.1.3 Identify and implement enterprise risk management tools: "Recognizing and implementing tools for managing risk. Identify and apply enterprise risk management tools. Leverage methods and processes to manage risks and opportunities associated with business objectives."
- 11.1.1.4 Coordinate the sharing of risk knowledge across the organization: "Communicating the knowledge about risk within the organization. Identify operational risks. Share risk information within the organization."
- 11.1.1.5 Prepare and report enterprise risk to executive management and board: "Preparing and presenting reports about enterprise risk to the management of the organization. Create reports for management on hazard risks (e.g., property damage and liability torts), financial risks (e.g., currency and liquidity risks), and operational risks (e.g., product failure, customer satisfaction, social trends, and competition)."

</details>

### 11.1.2 Oversee and coordinate enterprise risk management activities (APQC 16445)

Definition: Keeps the enterprise risk register: finds the risks that could stop the business reaching its objectives, sizes each, decides which to treat, checks that treatment happens and that every function follows the process, and reports. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 11.1.2.1 Identify enterprise level risks | enterprise-level risks on the register |
| 11.1.2.2 Assess risks to determine which to mitigate | likelihood and impact as 90% ranges, the computed expected loss, and the treatment decision |
| 11.1.2.3 Develop risk mitigation and management strategy and integrate with existing performance management processes | the treatment plan on each risk, and a request to Strategy 1.2.6 when treating a risk needs an objective |
| 11.1.2.4 Verify business unit and functional risk mitigation plans are implemented | a computed check that each risk under treatment has an active control |
| 11.1.2.5 Ensure risks and risk mitigation actions are monitored | a computed list of risks and treatments due for review |
| 11.1.2.6 Report on enterprise risk activities | the enterprise section of the risk register document |
| 11.1.2.7 Coordinate business unit and functional risk management activities | requests to each function to review the risks tied to its records |
| 11.1.2.8 Ensure that each business unit/function follows the enterprise risk management process | a computed check that each function's risks follow the process (owner, ranges, review date) |
| 11.1.2.9 Ensure that each business unit/function follows the enterprise risk reporting process | a computed check that each function's risks are reported on time |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the risk policy is accepted, a quarter ends (today's quarterly-risk-review), or an incident, finding or exercise names a new risk |
| End state | every enterprise risk has an owner, ranges, a treatment and a review date, and each over tolerance has a person's decision |
| Primary output | risk |
| Outputs | risk (Stored, control); expected-loss (Computed); decision: risk treatment (Decision); risk-treatment-status (Computed); risks-due (Computed); risk-process-conformance (Computed); risk-register document (Compiled); request: review function risks (Request); request: objective (Request) |
| Inputs | policy (venture); goal (boundary); constraints (boundary); money-summary (computed); incident (boundary); audit-finding (function); exercise (function); control (venture) |
| Controls | the risk policy's tolerance limits; decision rights |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check); founder (decide, sign, file, pay, answer an authority) |
| Measures | risks over tolerance without a decision (should be 0); risks past their review date |
| Done conditions | each risk has an owner, both ranges and a review date [code: schema decode (today's follow-the-risk-process body)]; each risk over tolerance has a decision [code: B6 decision check]; each risk under treatment cites an active control [code: reference check] |

APQC note (verbatim): "Coordinating to plan, organize, lead, and control the activities of an organization in order to minimize the special effects of risk on capital and earnings."

<details><summary>APQC notes for the activities (verbatim)</summary>

- 11.1.2.1 Identify enterprise level risks: "Determining risks that could thwart objectives, including crises that may impact customer service such as data breaches or significant product issues. Document and communicate the concern."
- 11.1.2.2 Assess risks to determine which to mitigate: "Identifying options/actions to enhance opportunities and reduce threats. Recognize the root reasons of the identified risks."
- 11.1.2.3 Develop risk mitigation and management strategy and integrate with existing performance management processes: "Developing activities to improve opportunities and lessen threats. Specify the organization's objectives. Evolve strategies and policies to attain these objectives. Assign resources to project objectives."
- 11.1.2.4 Verify business unit and functional risk mitigation plans are implemented: "Checking that the blueprint created for managing risk in individual business units and divisions is correctly effectuated. Validate the implementation of all activities geared to mitigate risks."
- 11.1.2.5 Ensure risks and risk mitigation actions are monitored: "Ensuring risk monitoring and mitigation activities. Monitor actions to enhance opportunities and reduce threats to project objectives."
- 11.1.2.6 Report on enterprise risk activities: "Creating a report of activities to address hazard risks, liability torts, financial risks, operational risks, social trends, competition, etc."
- 11.1.2.7 Coordinate business unit and functional risk management activities: "Coordinating risk management activities to improve opportunities and lessen threats. Specify the organization's objectives. Assign resources to project objectives."
- 11.1.2.8 Ensure that each business unit/function follows the enterprise risk management process: "Checking each business unit's/function's options and activities to improve opportunities and lessen threats."
- 11.1.2.9 Ensure that each business unit/function follows the enterprise risk reporting process: "Checking the reporting process of each business unit's/function's options and activities to improve opportunities and lessen threats."

</details>

### 11.1.3 Manage business unit and function risk (APQC 17462)

Definition: Finds and treats the risks each function faces, ranks them by expected loss so the function puts its own controls where they matter, and checks insurance. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 11.1.3.1 Identify risks | each function's risks, tied to the processes and records they concern |
| 11.1.3.2 Assess risks using enterprise risk framework policies and procedures | each assessed against the risk policy |
| 11.1.3.3 Develop mitigation plans for risks | the mitigation plan on each risk |
| 11.1.3.3.1 Assess adequacy of insurance coverage (task) | insurance coverage as a transfer treatment on the risk (N1) |
| 11.1.3.4 Implement mitigation plans for risks | for a risk of Risk and compliance, its own control; for another function's risk, a request to that function to write the control that carries the reduce treatment |
| 11.1.3.5 Monitor risks | a computed watch on each risk's review date and measures |
| 11.1.3.6 Analyze risk activities and update plans | risks updated after a review |
| 11.1.3.7 Report on risk activities | the function sections of the risk register document |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a function's processes or records change, a function's owner asks, or a review date falls due |
| End state | each function's risks ranked by expected loss, each treated or accepted by a person |
| Primary output | risk |
| Outputs | risk (Stored, control); control (Stored, control, its own only); risks-due (Computed); risk-register document (Compiled); request: control for a treatment (Request) |
| Inputs | policy (venture); process (boundary); money-summary (computed); control (venture) |
| Controls | the risk policy's tolerance limits; decision rights |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check); founder (decide, sign, file, pay, answer an authority) |
| Measures | functions with a ranked risk list; share of reduce treatments with an active control |
| Done conditions | each function's risks are ranked by computed expected loss [code: compute]; each reduce treatment cites a control [code: reference check]; each accepted risk over tolerance is a person's act [code: B6 decision check] |

APQC note (verbatim): "Analyzing the threats a business unit/function faces to prioritize the controls it implements.."

<details><summary>APQC notes for the activities (verbatim)</summary>

- 11.1.3.1 Identify risks: "Developing a timely and continuous process to identify activities that might hinder a project's goals."
- 11.1.3.2 Assess risks using enterprise risk framework policies and procedures: "Determining the possibility that a specified undesirable event will occur using established tools, implements, and frameworks. Use risk assessments to determine, for example, whether to undertake a particular venture, what rate of return a particular investment requires, and how to mitigate an activity's potential losses."
- 11.1.3.3 Develop mitigation plans for risks: "Developing possibilities and arrangements to improve opportunities and reduce deviations to project objectives."
  - 11.1.3.3.1 Assess adequacy of insurance coverage: "Evaluating the changing needs for insurance coverage. Research available insurance providers and offerings."
- 11.1.3.4 Implement mitigation plans for risks: "Executing mitigation plans to improve opportunities and reduce deviations to project objectives."
- 11.1.3.5 Monitor risks: "Identifying, examining, and recognizing/justifying any improbability in investment decision making."
- 11.1.3.6 Analyze risk activities and update plans: "Examining the impact of risk activities in order to update the existing scheme of risk management. Analyze and substantiate the potential for adverse consequences to occur. Consider the risks associated with the activity and the methods available to manage those risks."
- 11.1.3.7 Report on risk activities: "Creating reports on risk activities, and communicating them to management. Prepare reports on the potential for adverse safety consequences."

</details>

### 11.2.1 Establish compliance framework and policies (APQC 17468)

Definition: Sets how the business stays compliant: Risk and compliance's own compliance and ethics policies and the controls that carry them out, internal audits of whether the business's controls work, and the tools controls run on. A function whose policy must reflect a compliance duty is asked to amend it; it writes its own policy. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 11.2.1.1 Develop enterprise compliance policies and procedures | its own compliance and ethics policies, the compiled privacy policy, and a request to a function whose own policy must reflect a compliance duty |
| 11.2.1.2 Implement enterprise compliance activities | its own controls that carry each of its policy rules out |
| 11.2.1.3 Manage internal audits | internal audits and their findings |
| 11.2.1.4 Maintain controls-related technologies and tools | the tool each automated control runs on, linked to IT's connection, with a request to IT |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the risk policy is accepted, a new obligation must be reflected in a policy, or an internal audit is due |
| End state | each of its own policies accepted and each of its rules carried by at least one control, and each request to another function answered |
| Primary output | policy |
| Outputs | policy (Stored, control, its own only); control (Stored, control, its own only); audit (Stored); audit-finding (Stored); privacy-policy document (Compiled); request: controls tool (Request); request: reflect an obligation in a policy (Request) |
| Inputs | risk (function); obligation (own); connection (boundary) |
| Controls | decision rights; venture phase |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check); founder (decide, sign, file, pay, answer an authority) |
| Measures | policy rules with no control; audit findings open past their date |
| Done conditions | each policy rule is served by a control [code: reference check]; the founder approved each policy [person: signed act]; each audit has a scope, a period and a conclusion [code: schema decode] |

APQC note (verbatim): "Developing a set of procedures detailing an organization's progress in complying with established guidelines, provisions, and legislation."

<details><summary>APQC notes for the activities (verbatim)</summary>

- 11.2.1.1 Develop enterprise compliance policies and procedures: "Creating a standardized approach to ethics and compliance. Have a programmatic approach for compliance that focuses on the definite risks the organization faces."
- 11.2.1.2 Implement enterprise compliance activities: "Implementing standardized for ethics and compliance. Have a programmatic approach, built from the top down, to enterprise compliance that focuses on the definite risks the organization faces."
- 11.2.1.3 Manage internal audits: "Managing accounts and prepare regular reports on financial performance."
- 11.2.1.4 Maintain controls-related technologies and tools: "Managing technologies and tools related to the confidentiality, integrity, and availability of data in order to ensure the security of the organization's information. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."

</details>

### 11.2.2 Manage regulatory compliance (APQC 16463)

Definition: Finds every duty authorities place on the business, watches for new ones, checks the business meets each, tests the controls, files what must be filed, and answers authorities. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 11.2.2.1 Develop regulatory compliance procedures | procedures as directive controls |
| 11.2.2.2 Identify applicable regulatory requirements | the obligations register: each duty from the law, the entity and its equity grants, tax registrations, permits, leases, customer data and legal matters |
| 11.2.2.3 Monitor the regulatory environment for changing or emerging regulations | new and changed duties from the regulatory environment |
| 11.2.2.4 Assess current compliance position and identify weaknesses or shortfalls therein | the computed compliance position, and a finding for each weakness |
| 11.2.2.5 Implement missing or stronger regulatory compliance controls and policies | its own missing or stronger controls and policies; a request to the function whose policy or control falls short; a request to IT when a connection must tighten |
| 11.2.2.6 Monitor and test regulatory compliance position and existing controls | control tests, their findings, and the computed list of obligations due (today's weekly-compliance-check) |
| 11.2.2.7 Compile and communicate compliance scorecard(s) | the computed compliance scorecard |
| 11.2.2.8 Compile and communicate internal and regulatory compliance reports | filings a person signs and files, the compiled compliance calendar, and a request to Finance to pay fees |
| 11.2.2.9 Maintain relationships with regulators as appropriate | authority notices, and a request to External Relationships for the regulator relationship |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, the weekly compliance check, a new lease, grant, permit or tax registration, or a notice arrives |
| End state | every duty that applies is an obligation with an owner and a due date, each due one is met or raised, and every filing has a receipt |
| Primary output | obligation |
| Outputs | obligation (Stored, control); control (Stored, control, its own only); policy (Stored, control, its own only); control-test (Stored); audit-finding (Stored); filing (Stored); authority-notice (Stored); compliance-position (Computed); obligations-due (Computed); compliance-scorecard (Computed); compliance-calendar document (Compiled); request: tighten connection (Request); request: pay fee (Request); request: regulator relationship (Request); request: reflect an obligation in a policy (Request) |
| Inputs | ownership (boundary); lease (boundary); permit (boundary); tax-registration (boundary); legal-matter (function); policy (venture); control (venture); constraint-register (computed); publication-policy (venture); relationship (boundary) |
| Controls | publication policy (what may go to an authority); decision rights (only a person files, signs, pays or answers an authority) |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check); founder (decide, sign, file, pay, answer an authority) |
| Measures | compliance_met: share of obligations met by their due date; days before the due date each duty was raised |
| Done conditions | each obligation has an owner, a due date, preparation days and a cure [code: schema decode]; each obligation past its alert date is raised, most urgent first [code: due check (today's find-due body)]; each filing cites a receipt or evidence [code: reference check]; each answer to an authority is a person's act [code: B6 decision check] |

APQC note (verbatim): "Obeying laws, guidelines, strategies, and stipulations related to the business."

<details><summary>APQC notes for the activities (verbatim)</summary>

- 11.2.2.1 Develop regulatory compliance procedures: "Developing procedures and methodologies to comply with relevant laws and regulations of an organization's obedience to laws, guidelines, strategies and stipulations related to business."
- 11.2.2.2 Identify applicable regulatory requirements: "Determining the regulatory requirements that are most appropriate for the organization. Identify goals in order to follow the appropriate rules and regulations, guidelines, and strategies."
- 11.2.2.3 Monitor the regulatory environment for changing or emerging regulations: "Analyzing and overseeing the regulatory environment in order to spot any changing or emerging regulations. This process element calls upon the organization to monitor the regulatory environment for any new statutes, policies, and enactments issued by the respective government authorities or those which have been updated."
- 11.2.2.4 Assess current compliance position and identify weaknesses or shortfalls therein: "Evaluating current regulatory policies and regulations. Assess their performance. Make necessary changes."
- 11.2.2.5 Implement missing or stronger regulatory compliance controls and policies: "Assessing the current policies and policies. Implement missing and necessary changes environmental changes, political changes, technological changes, etc."
- 11.2.2.6 Monitor and test regulatory compliance position and existing controls: "Monitoring, appraising, and evaluating the compliance position of the organization in order to fine-tune for effective remediation. Track efforts for handling regulatory and compliance requirements necessitated by law. Test the robustness of internal frameworks, procedures, and approaches for dealing with these requirements, in order to clearly identify any necessary changes."
- 11.2.2.7 Compile and communicate compliance scorecard(s): "Creating a graphical representation of metrics in order to communicate the general health of the organization in relation to risk and compliancy."
- 11.2.2.8 Compile and communicate internal and regulatory compliance reports: "Submitting compliance reports to regulatory agencies. These reports can be made to environmental, securities, or human resources agencies as stipulated by the local governing body."
- 11.2.2.9 Maintain relationships with regulators as appropriate: "Developing and preserving relationships with the regulators, without compromising the legal basis of the relationship."

</details>

### 11.3.1 Create remediation plans (APQC 11201)

Definition: Plans how to put right a harm the business caused or suffered: what stops it now, what fixes it, and dated steps with owners. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an audit finding, a failed control test, an incident or a damage cause opens a remediation |
| End state | a corrective action with containment and correction steps, each dated and owned, accepted by the founder |
| Primary output | corrective-action |
| Outputs | corrective-action (Stored) |
| Inputs | audit-finding (function); risk (function); obligation (function) |
| Controls | the remediation policy; decision rights |
| Mechanisms | risk and compliance agent (generate, judge); founder (decide, sign, file, pay, answer an authority) |
| Measures | days from finding to accepted plan |
| Done conditions | containment is kept apart from correction [code: schema decode]; each step has an owner and a date [code: schema decode]; the founder accepted the plan [person: signed act] |

APQC note (verbatim): "Creating plans for remediation efforts. Make a plan to address a case of environmental adulteration. Identify and treat the adulteration so that the area will become operational again."

### 11.3.2 Contact and confer with experts (APQC 11202)

Definition: Asks an outside expert to check a remediation plan, and records the advice on it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a corrective action needs a skill the business lacks, or the founder asks |
| End state | the advice recorded on the corrective action, each point applied or declined with a reason |
| Primary output | corrective-action |
| Outputs | corrective-action (Stored); request: engage expert (Request) |
| Inputs | corrective-action (own) |
| Controls | decision rights; publication policy (what may be shared with the expert) |
| Mechanisms | risk and compliance agent (generate, judge); founder (decide, sign, file, pay, answer an authority); outside expert or counsel (a party reached through External Relationships) |
| Measures | plans checked by an expert |
| Done conditions | each point of advice is applied or declined with a reason [code: schema decode] |

APQC note (verbatim): "Discussing and soliciting advice from experts for in order to incorporate their suggestion (regarding Create remediation plans [11201])."

### 11.3.3 Identify/dedicate resources (APQC 11203)

Definition: Decides what people, money and tools a remediation gets, and asks the functions that hold them. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a corrective action is accepted |
| End state | a decision on resources, and accepted requests to Finance and Human Capital |
| Primary output | decision: remediation resources |
| Outputs | decision: remediation resources (Decision); request: fund remediation (Request); request: staff remediation (Request) |
| Inputs | corrective-action (own); budget (boundary); money-summary (computed); people (boundary) |
| Controls | decision rights; the budget ceiling |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check); founder (decide, sign, file, pay, answer an authority) |
| Measures | days from accepted plan to resources committed |
| Done conditions | a decision that spends money is a person's signed act [code: B6 decision check]; the requests to Finance and Human Capital exist [code: request node exists] |

APQC note (verbatim): "Identifying and dedicating the resources for managing remediation efforts. Discern the resources needed for remediation efforts. Dispense with resources in a sound and well-reasoned manner."

### 11.3.4 Investigate legal aspects (APQC 11204)

Definition: Works out the legal side of any legal matter the business is party to, whether it comes from a remediation, a dispute or litigation, a claim, a counselling question or a registration: what the law and the contracts require, what the business may owe, whether counsel is needed, and which records must be frozen while it is live. It opens and carries each matter as a legal matter record; other functions raise a request for one. This definition is widened (the view's Decisions). (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a remediation, a dispute, a claim, an authority notice or another function's request (12.4) opens a legal question |
| End state | a legal matter open with its exposure and budget, and a hold in force when one is due |
| Primary output | legal-matter |
| Outputs | legal-matter (Stored); legal-hold (Stored, control); decision: engage counsel (Decision); request: counsel relationship (Request) |
| Inputs | corrective-action (own); authority-notice (function); contracts (boundary); risk (function); obligation (function) |
| Controls | decision rights; privilege (what came from counsel stays out of anything public) |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check); founder (decide, sign, file, pay, answer an authority); outside expert or counsel (a party reached through External Relationships) |
| Measures | open matters over budget; holds acknowledged by every custodian |
| Done conditions | each open matter has an exposure and a budget a person approved [code: schema decode, then person: signed act]; each hold is acknowledged by every custodian [code: count]; a hold is released only by a person [code: B6 decision check] |

APQC note (verbatim): "Examining regulatory and legislative frameworks. Obligate the organization to remediate any damages through compensations, fines, and any other remedial efforts necessitated to correct the situations. Analyze local environmental laws, binding international covenants, etc. in order to examine legal accuracy about the rules and procedures."

### 11.3.5 Investigate damage cause (APQC 11205)

Definition: Finds why the damage happened, so the plan treats the cause and not only the harm. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an incident, a postmortem, a support case or an audit finding shows harm |
| End state | a cause recorded on the corrective action, citing the records it rests on |
| Primary output | corrective-action |
| Outputs | corrective-action (Stored) |
| Inputs | incident (boundary); postmortem (boundary); support-case (boundary); audit-finding (function) |
| Controls | none beyond the function's (risk policy, decision rights) |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check) |
| Measures | corrective actions with a cause |
| Done conditions | the cause cites the records it rests on [code: reference check] |

APQC note (verbatim): "Studying the causes of damage, which could be environmental, physical, social, etc. at country level in order to institute better policies and regulations."

### 11.3.6 Amend or create policy (APQC 11206)

Definition: Changes Risk and compliance's own rules after a remediation shows them wrong or missing, asks the owning function to change a rule of its own, and records any time-limited departure from a rule as an exception. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a corrective action finds a rule wrong or missing, or a function asks to depart from a rule |
| End state | the policy amended and approved, or an exception approved with an expiry |
| Primary output | policy |
| Outputs | policy (Stored, control, its own only); policy-exception (Stored, control); decision: policy change (Decision); request: amend a function's policy (Request) |
| Inputs | corrective-action (own); policy (venture); control (venture); risk (function); decision-rights (venture) |
| Controls | decision rights |
| Mechanisms | risk and compliance agent (generate, judge); founder (decide, sign, file, pay, answer an authority) |
| Measures | exceptions past expiry (should be 0) |
| Done conditions | each exception has an expiry and compensating controls [code: schema decode]; each amendment or exception is a person's decision [code: B6 decision check]; an amended policy names the one it supersedes [code: reference check] |

APQC note (verbatim): "Crafting a new framework of policies and procedures for deploying remediation efforts, or change existing policies and procedures. Adapt the policy structure to the context of the apposite national and international regulatory frameworks."

### 11.4.1 Develop the business resilience strategy (APQC 11221)

Definition: Names the activities the business cannot stop for long and the two limits on each (how long it may be down, how much work it may lose), which a person sets. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | customers first depend on the business, or a product, a service level or a dependency changes |
| End state | each priority activity has recovery limits a person set |
| Primary output | continuity-plan |
| Outputs | continuity-plan (Stored, control); decision: recovery limits (Decision) |
| Inputs | product (boundary); service-level (boundary); support-policy (boundary); risk (function); relationship (boundary) |
| Controls | decision rights |
| Mechanisms | risk and compliance agent (generate, judge); founder (decide, sign, file, pay, answer an authority) |
| Measures | priority activities with limits |
| Done conditions | the limits are a person's signed act [person: signed act]; each limit is no looser than the service level promised for it [code: compare] |

APQC note (verbatim): "Creating a strategy for rapidly adapting to disturbances. Maintain continuous business processes and protecting employees, assets, and overall brand equity. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."

### 11.4.2 Perform continuous business operations planning (APQC 11222)

Definition: Writes the runbook for each priority activity: what it depends on, who acts, and the order of steps, marking any single person or account that is the only way in. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | recovery limits are set, or a dependency changes |
| End state | a runbook for each priority activity, with every dependency named |
| Primary output | continuity-plan |
| Outputs | continuity-plan (Stored, control); request: recovery prerequisites (Request) |
| Inputs | continuity-plan (own); connection (boundary); people (boundary); obligation (function) |
| Controls | none beyond the function's (risk policy, decision rights) |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check) |
| Measures | single points of access with a risk |
| Done conditions | each dependency cites a connection, a person or a party [code: reference check]; each single point of access has a risk on the register [code: reference check] |

APQC note (verbatim): "Developing plans to ensure continuous business operations."

### 11.4.3 Test continuous business operations (APQC 11223)

Definition: Exercises each plan against its limits, and records what it showed, what it took and which step failed. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a plan's exercise is due, or the plan changed |
| End state | an exercise recorded with the time it took and what was lost |
| Primary output | exercise |
| Outputs | exercise (Stored) |
| Inputs | continuity-plan (own); connection (boundary) |
| Controls | decision rights (an exercise that touches live data, a customer or a production account is approved by a person first) |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check); founder (decide, sign, file, pay, answer an authority) |
| Measures | plans exercised within their interval |
| Done conditions | the exercise was planned against the limits before it ran [code: timestamps on the timeline]; the measured time is compared to the recovery time objective [code: compute]; a live exercise has a person's approval [code: B6 decision check] |

APQC note (verbatim): "Assessing ongoing activities within the organization that are not intended to stop except for in an emergency."

### 11.4.4 Maintain continuous business operations (APQC 11224)

Definition: Keeps the plans current as the business changes, and computes which priority activities are covered. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a plan's review date, an exercise, or a change to a dependency |
| End state | each plan read against current records and re-dated; coverage computed |
| Primary output | continuity-plan |
| Outputs | continuity-plan (Stored, control); continuity-coverage (Computed) |
| Inputs | continuity-plan (own); exercise (own); connection (boundary); people (boundary) |
| Controls | none beyond the function's (risk policy, decision rights) |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check) |
| Measures | plans past their review date (should be 0) |
| Done conditions | each plan was reviewed before its review date [code: count]; coverage computed for every priority activity [code: compute] |

APQC note (verbatim): "Evaluating business operations. Determine which activities generate revenues, perform best, and provide good returns."

### 11.4.5 Share knowledge of specific risks across other parts of the organization (APQC 16471)

Definition: Hands each function the policies and controls of Risk and compliance and the obligations, risks, holds and exceptions that bind it, as one compiled control set that cites each record and stores no fact of its own, and asks it to take it up. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | any control output changes (policy, control, obligation, risk, hold, exception, plan) |
| End state | each function holds a current control set and has acknowledged it |
| Primary output | function-control-set |
| Outputs | function-control-set (Compiled, control); request: adopt control set (Request) |
| Inputs | policy (venture); control (venture); obligation (function); risk (function); legal-hold (function); policy-exception (function); continuity-plan (own); publication-policy (venture) |
| Controls | publication policy (privileged matter never enters a set) |
| Mechanisms | code (store, compute, compile, check) |
| Measures | functions with a current, acknowledged set |
| Done conditions | every function's set matches the current registers [code: content hash compare]; every function acknowledged its set [code: request node state] |

APQC note (verbatim): "Sharing information about risks and resilience strategies of business operations across the organization so that prospective risks can be avoided."

