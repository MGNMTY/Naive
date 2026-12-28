# External relationships: the processes of 12.2 Manage government and industry relationships

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 12.2.1 Manage government relations (APQC 11038)

Definition: Keeps the business's relationships with government at every level it deals with: who they are, who holds each, how each is going, what advisors say, and what each meeting with an authority revealed. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 12.2.1.1 Assess relationships | a relationship entry for each level of government the business deals with, with the gaps to grow |
| 12.2.1.2 Appoint responsible executives | the holder of each government relationship, a person's decision recorded on the relationship |
| 12.2.1.3 Monitor relationships | the computed relationship review (state, last activity, overdue causes, alignment) |
| 12.2.1.4 Receive input from internal advisors | internal advice captured as activities on the relationship (the activity record is the venture's) |
| 12.2.1.5 Receive input from external advisors | external advice captured the same way |
| 12.2.1.6 Liaise with authorities | meetings with authorities, and a request to Risk and compliance for every obligation they reveal |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a rule or authority that affects the business is named by an obligation or a risk, or a relationship's review falls due |
| End state | each government body the business depends on has a relationship with a holder; every obligation met in a meeting is with Risk and compliance |
| Primary output | relationship |
| Outputs | relationship (Stored); meeting (Stored); relationship-review (Computed); decision: responsible executive (Decision); request: record the obligation (Request); relationship-assessment (Stored); advice-given (Stored) |
| Inputs | obligation (boundary); risk (boundary); industry-anatomy (boundary); stakeholder-profile (boundary); people (boundary); advocacy-position (function) |
| Controls | delegation (who may speak for the business); decision-rights; publication-policy |
| Mechanisms | external relationships agent (draft, judge); code (store, compute, compile, route, deliver); founder (decide, approve, send, commit) |
| Measures | government relationships with a holder; obligations found in meetings and handed to Risk and compliance |
| Done conditions | each relationship has a holder named by a person [code: schema decode plus B6 decision check]; each obligation named in minutes has a request [code: reference check] |

APQC note (verbatim): "Persuading public and government policy at the local, regional, national, and global level (subject to government regulations)."

Activity APQC notes (verbatim):

- 12.2.1.1 Assess relationships (APQC 12869): "Ascertaining how the business entity relates to all levels of government. Identify areas that needs further growth and resources to foster those relationships."
- 12.2.1.2 Appoint responsible executives (APQC 12870): "Assigning executive level resources to manage, grow, and drive relationships with government bodies."
- 12.2.1.3 Monitor relationships (APQC 12871): "Analyzing current relationships with government bodies and entities."
- 12.2.1.4 Receive input from internal advisors (APQC 12872): "Garnering internal advice from an informal group in order to successfully maintain and advance relationships."
- 12.2.1.5 Receive input from external advisors (APQC 12873): "Garnering third party advice from an informal group in order to successfully maintain and advance relationships."
- 12.2.1.6 Liaise with authorities (APQC 12874): "Meeting with government heads and representatives."

### 12.2.2 Manage relations with quasi-government bodies (APQC 11039)

Definition: Keeps the business's relationships with agencies that sit under government supervision but act on their own: it establishes them, documents the contacts, holds the meetings, and answers audit inquiries from records other functions own. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 12.2.2.1 Establish relationships with agencies | a relationship entry for each agency, with what inclusion requires |
| 12.2.2.2 Respond to audit inquiries | each answer to an audit inquiry, compiled from Risk and compliance's records, and its sent copy |
| 12.2.2.3 Maintain documentation of contacts | the contacts on each relationship, as party references with roles and no contact details |
| 12.2.2.4 Plan and manage meetings | meetings with each agency, run as an engagement program |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an agency the business must deal with is named, an audit inquiry is routed here, or a meeting with an agency falls due |
| End state | each agency has a relationship with current contacts; each inquiry answered from records and logged |
| Primary output | relationship |
| Outputs | relationship (Stored); meeting (Stored); engagement-program (Stored); disclosure (Stored); audit-inquiry-response (Compiled); request: audit evidence (Request) |
| Inputs | obligation (boundary); audit (boundary); audit-finding (boundary); filing (boundary); stakeholder-profile (boundary) |
| Controls | publication-policy; decision-rights |
| Mechanisms | external relationships agent (draft, judge); code (store, compute, compile, route, deliver); founder (decide, approve, send, commit) |
| Measures | inquiries answered by their deadline; agencies with contacts reviewed this year |
| Done conditions | every claim in an inquiry answer cites a Risk and compliance record [code: citation check (built)]; the sent bytes are the approved bytes, delivered once [code: disclosure sha256 and intent-log check (C4 send program)]; no contact detail is stored on a relationship [code: schema decode] |

APQC note (verbatim): "Managing relations with quasi-governmental organizations, corporations, businesses, or any other agency that is treated by national laws and principles to be under the supervision of the government but also distinct and self-directed from the government."

Activity APQC notes (verbatim):

- 12.2.2.1 Establish relationships with agencies (APQC 12875): "Engaging government, regulatory, or industry agencies to establish relationships. Analyze steps and requirements necessary for inclusion, if needed."
- 12.2.2.2 Respond to audit inquiries (APQC 12876): "Cooperating with auditors regarding potential or ongoing inquiries."
- 12.2.2.3 Maintain documentation of contacts (APQC 12877): "Keeping a repository of documents that contain information about the network of partners, prospects and customers. Keep records up-to-date with routine reviews and modify as needed."
- 12.2.2.4 Plan and manage meetings (APQC 12878): "Ensuring regular interaction between business entity and quasi-government bodies in order to maintain established relationships. Collect and record meeting data for further analysis and use."

### 12.2.3 Manage relations with trade or industry groups (APQC 11040)

Definition: Chooses, watches and changes the business's memberships of trade and industry groups, so each costs what it is worth. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 12.2.3.1 Evaluate the requirements for strategic relationships | the requirements and purpose of each membership on its relationship, and the decision to join |
| 12.2.3.2 Monitor the success of the partnerships | the computed review of each membership against its purpose |
| 12.2.3.3 Extend or change the relationships | the changed relationship, with requests for the agreement (12.4.9) and the fee (Finance) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a trade group is proposed, a membership's renewal falls due, or its review shows it no longer serves its purpose |
| End state | each membership joined, kept, changed or left by a person's decision, with a reason |
| Primary output | relationship |
| Outputs | relationship (Stored); relationship-review (Computed); decision: join, keep or leave (Decision); request: membership agreement and fee (Request) |
| Inputs | industry-anatomy (boundary); goal (boundary); budget (boundary); money-summary (computed); stakeholder-profile (boundary); stakeholder-agreement (function); partner (function) |
| Controls | decision-rights (spending) |
| Mechanisms | external relationships agent (draft, judge); code (store, compute, compile, route, deliver); founder (decide, approve, send, commit) |
| Measures | memberships reviewed before renewal; cost per membership against its purpose |
| Done conditions | each membership has a purpose and a renewal date [code: schema decode]; join, keep or leave is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Managing relations with organizations established and financed by businesses that operate in a specific industry. Participate in public relations actions such as lobbying and publishing, advertising, education, and political donations."

Activity APQC notes (verbatim):

- 12.2.3.1 Evaluate the requirements for strategic relationships (APQC 12879): "Determining the requirements to enter in to an agreement with trade or industry agencies. Discover what activities or processes can be conducted to provide the best mutual outcome."
- 12.2.3.2 Monitor the success of the partnerships (APQC 12880): "Analyzing current relationships with trade and industry groups. Ensure that the partnership in successful and make modifications where needed."
- 12.2.3.3 Extend or change the relationships (APQC 12881): "Providing additional information or inclusion for third party trade or industry entities; or changing existing parameters to modify the current relationship. Communicate and execute changes."

### 12.2.4 Manage lobby activities (APQC 11041)

Definition: Decides which positions the business puts to government, to whom and through whom, after reading whether doing so crosses a lobbying registration line. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a rule that affects the business is proposed or changing, or a position's reporting period ends |
| End state | each position decided by a person, its bodies named, and its registration reading confirmed before any contact |
| Primary output | advocacy-position |
| Outputs | advocacy-position (Stored); decision: take a position (Decision); request: registration filing and spend (Request) |
| Inputs | obligation (boundary); risk (boundary); industry-anatomy (boundary); goal (boundary); values (boundary); relationship (function) |
| Controls | publication-policy; decision-rights (public commitment) |
| Mechanisms | external relationships agent (draft, judge); founder (decide, approve, send, commit) |
| Measures | positions with a confirmed registration reading |
| Done conditions | no contact is made before the registration reading is confirmed [code: state guard on the position]; the position is a person's public-commitment decision [code: B6 decision check] |

APQC note (verbatim): "Managing lobbying activities to affect government policies."
