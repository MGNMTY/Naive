# External relationships: the processes of 12.5 Manage public relations program

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 12.5.1 Manage community relations (APQC 11066)

Definition: Builds and keeps the business's relationships with the community it works in and draws on, through programs that build mutual understanding and trust. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the community profile is approved, or a community program's round falls due |
| End state | each community relationship in its next state; each program round held |
| Primary output | relationship |
| Outputs | relationship (Stored); engagement-program (Stored); meeting (Stored) |
| Inputs | stakeholder-profile (boundary); values (boundary); marketing-message (boundary); goal (boundary); strategy brief (computed) |
| Controls | publication-policy |
| Mechanisms | external relationships agent (draft, judge); code (store, compute, compile, route, deliver); founder (decide, approve, send, commit) |
| Measures | community relationships engaged; program rounds held |
| Done conditions | only a person opens a round [code: engagement program guard (C3)]; each round had goals set [code: engagement program guard (C3)] |

APQC note (verbatim): "Developing and administering community relations. Establish business connections with the people constituting the environment the organization operates in and draws resources from in order to foster mutual understanding, trust, and support. Create programs that promote the organization's image in a positive and community- oriented way."

### 12.5.2 Manage media relations (APQC 11067)

Definition: Builds and keeps the business's relationships with journalists and outlets, and sends each one only what records support. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an outlet or journalist is found, asks a question, or a release is due |
| End state | each press relationship in its next state; every answer sent before a call cited and logged |
| Primary output | relationship |
| Outputs | relationship (Stored); meeting (Stored); disclosure (Stored) |
| Inputs | stakeholder-profile (boundary); marketing-message (boundary); product (boundary); competitor (boundary); press-release (computed) |
| Controls | publication-policy |
| Mechanisms | external relationships agent (draft, judge); code (store, compute, compile, route, deliver); founder (decide, approve, send, commit) |
| Measures | outlets with an engaged relationship; answers sent before the call |
| Done conditions | every figure and claim cites a record of its owner [code: citation check (built)]; the sent bytes are the approved bytes, delivered once [code: disclosure sha256 and intent-log check (C4 send program)] |

APQC note (verbatim): "Developing and managing relations with media. Develop connections with journalists to solicit critical, third-party endorsements for a product, issue, service, or organization."

### 12.5.3 Promote political stability (APQC 11068)

Definition: Supports political stability where the business operates through civic programs and positions, each decided by a person and read against the business's risks. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a political risk in a region is recorded, or a civic program asks for support |
| End state | each position decided, and its spend requested from Finance |
| Primary output | advocacy-position |
| Outputs | advocacy-position (Stored); request: civic spend (Request) |
| Inputs | risk (boundary); obligation (boundary); goal (boundary); values (boundary) |
| Controls | publication-policy; decision-rights (public commitment) |
| Mechanisms | external relationships agent (draft, judge); founder (decide, approve, send, commit) |
| Measures | positions read against a risk |
| Done conditions | each position cites a risk [code: reference check]; each position is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Promoting political security and stability in the regions where the organization conducts business. Encourage political stability in the regions where the organization operates. Support civic programs, citizen engagement, connection platforms, etc."

### 12.5.4 Create press releases (APQC 11069)

Definition: Compiles each press release from the records that show the thing announced happened, with the quotes the people gave, and has a person approve the exact text. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a product, raise or milestone that may be announced is recorded |
| End state | the release compiled, every claim cited, and its text approved |
| Primary output | press-release |
| Outputs | press-release (Compiled); decision: approve the text (Decision) |
| Inputs | marketing-message (boundary); marketing-brand (boundary); product (boundary); money-summary (computed); raise (boundary); relationship (boundary) |
| Controls | publication-policy; consent of any customer named |
| Mechanisms | external relationships agent (draft, judge); code (store, compute, compile, route, deliver); founder (decide, approve, send, commit) |
| Measures | releases with every claim cited |
| Done conditions | every figure and claim cites a record of its owner [code: citation check (built)]; a customer named has consented [code: consent record check (C5)]; a person approved the exact text, recipients and channel [person: signed act] |

APQC note (verbatim): "Developing press releases to communicate developments and generate interest in the organization."

### 12.5.5 Issue press releases (APQC 11070)

Definition: Issues the approved release to the chosen outlets and logs each copy sent, and asks Marketing and sales to log the publication and put it on the business's pages. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a release's text is approved and its embargo has passed |
| End state | each copy delivered and logged; the publication requested |
| Primary output | disclosure |
| Outputs | disclosure (Stored); request: log the publication (Request) |
| Inputs | press-release (computed) |
| Controls | publication-policy; embargo time |
| Mechanisms | code (store, compute, compile, route, deliver); founder (decide, approve, send, commit) |
| Measures | copies delivered as approved |
| Done conditions | the sent bytes are the approved bytes, delivered once [code: disclosure sha256 and intent-log check (C4 send program)]; the publication request exists [code: request node exists] |

APQC note (verbatim): "Issuing press releases to carefully selected media in distribution channels such as the web, newspapers, and social media."
