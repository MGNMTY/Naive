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

Definition: Says which events could stop the business reaching its objectives, how likely and how costly each is, who owns it and what is done about it, within a tolerance a person sets. Owns the enterprise risk records (the risk register). (drafted, person confirms)

| Child | What it adds |
|---|---|
| 11.1.1 Establish the enterprise risk framework and policies | the risk policy: tolerance figures, rules, the register's tool, and the compiled risk report |
| 11.1.2 Oversee and coordinate enterprise risk management activities | enterprise risks sized and treated, the computed checks that treatment happens, and the report |
| 11.1.3 Manage business unit and function risk | each function's risks ranked by expected loss, their mitigation plans and the controls that carry them out |

APQC note (verbatim): "Creating requisite frameworks and coordinating all risk management activities for the entire organization and each function. Manage the enterprise risk by outlining the risk policies and procedures. Monitor and communicate all risk management activities. Encourage correspondence among the business units. Manage the risk of all business units and functions."

### 11.2 Manage compliance (APQC 17467)

Definition: Finds every duty that law, regulators and other authorities place on the business, makes sure a control meets each, tests the controls, and files what must be filed. Owns the compliance records (the obligations register) and the audit, test, finding, filing and notice files. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 11.2.1 Establish compliance framework and policies | its own compliance and ethics policies, the controls that carry them out, internal audits and the tools controls run on |
| 11.2.2 Manage regulatory compliance | the obligations register, control tests and findings, the compliance scorecard, filings and authority notices |

APQC note (verbatim): "Managing steps to confirm enduring compliance to industry regulations and government legislation."

### 11.3 Manage remediation efforts (APQC 11185)

Definition: Puts things right after harm: plans the correction, takes expert advice, commits resources, handles the legal side, finds the cause, and changes the rules so it does not happen again. Owns the remediation efforts records and the holds, and opens legal matters, which belong to the business (EE-602). (drafted, person confirms)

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

Definition: Keeps the business able to carry on its priority activities through a disruption: sets the recovery limits, writes and tests the plans, keeps them current, and hands each function the controls that bind it. Owns the business resiliency records (the continuity plans) and the exercise files. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 11.4.1 Develop the business resilience strategy | the priority activities and the recovery limits a person sets on each |
| 11.4.2 Perform continuous business operations planning | the runbook and the dependencies of each priority activity |
| 11.4.3 Test continuous business operations | exercises of the plans |
| 11.4.4 Maintain continuous business operations | plans kept current, and the computed continuity coverage |
| 11.4.5 Share knowledge of specific risks across other parts of the organization | the compiled control set handed to each function, and a request to pass on what a finished repair taught |

APQC note (verbatim): "Including the processes required to rapidly adapt and respond to any internal or external opportunity, demand, disruption, or threat. Develop a more dynamic, strategic, and integrated approach to managing compliance obligations."

## 3. Level 3: the processes

Outputs are typed per B4: Stored, Computed or Compiled; a Decision is a B6 node and a Request a B8 node. An output marked **control** is taken by its consumers as a control, not an input ([the contract page](contract.md#51-control-outputs-the-fifth-arrow-kind)). Input sources: own (this process group owns it), function (another group of 11.0 owns it, wired by 11.0), boundary (another function owns it, declared at 11.0), venture (owned at the venture, such as policy and control), computed. Every done condition counts toward a verified outcome only when code checked it and left evidence (B11).

Each process group has its own page:

- [11.1 Manage enterprise risk](processes-11-1.md): 11.1.1 to 11.1.3
- [11.2 Manage compliance](processes-11-2.md): 11.2.1 and 11.2.2
- [11.3 Manage remediation efforts](processes-11-3.md): 11.3.1 to 11.3.6
- [11.4 Manage business resiliency](processes-11-4.md): 11.4.1 to 11.4.5
