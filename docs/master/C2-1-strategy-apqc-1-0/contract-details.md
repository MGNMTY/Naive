# C2.1 Strategy contract details

Up: [C2.1 Strategy (APQC 1.0)](README.md)

These two reference sections, and the note on the light fold's sections at the end, moved word for word out of [C2.1 Strategy (APQC 1.0)](README.md) so the view README follows the 13-section shape and stays under the 32 KB budget.

## 1. The tree

```mermaid
flowchart TB
  V[0 Venture]
  V --> S[1.0 Develop Vision and Strategy]
  S --> G11["1.1 Define the business concept and long-term vision"]
  G11 --> P111["1.1.1 Assess the external environment"]
  G11 --> P112["1.1.2 Survey market and determine customer needs and wants"]
  G11 --> P113["1.1.3 Assess the internal environment"]
  G11 --> P114["1.1.4 Establish strategic vision"]
  G11 --> P115["1.1.5 Conduct organization restructuring opportunities"]
  S --> G12["1.2 Develop business strategy"]
  G12 --> P121["1.2.1 Develop overall mission statement"]
  G12 --> P122["1.2.2 Define and evaluate strategic options to achieve the mission"]
  G12 --> P123["1.2.3 Set/Develop long-term enterprise strategy"]
  G12 --> P124["1.2.4 Coordinate and align cross-functional and process strategies"]
  G12 --> P125["1.2.5 Create organizational design"]
  G12 --> P126["1.2.6 Develop and set organizational objectives"]
  G12 --> P127["1.2.7 Formulate business unit strategies"]
  G12 --> P128["1.2.8 Develop customer experience strategy"]
  G12 --> P129["1.2.9 Communicate strategies internally and externally"]
  S --> G13["1.3 Develop and measure strategic initiatives"]
  G13 --> P131["1.3.1 Develop strategic initiatives"]
  G13 --> P132["1.3.2 Evaluate strategic initiatives"]
  G13 --> P133["1.3.3 Select strategic initiatives"]
  G13 --> P134["1.3.4 Establish high-level measures"]
  G13 --> P135["1.3.5 Execute strategic initiatives"]
  G13 --> P136["1.3.6 Review execution of strategic initiatives"]
  G13 --> P137["1.3.7 Refine strategic initiatives and project plans as needed"]
  S --> G14["1.4 Develop and maintain business models"]
  G14 --> P141["1.4.1 Develop business models"]
  G14 --> P142["1.4.2 Maintain business models"]
  G14 --> P143["1.4.3 Establish business model governance"]
```

4 process groups, 24 processes, 83 activities (one an amendment). Activity rows name only what each adds.


Detailed Level 1, Level 2, and Level 3 process breakdowns (sections 2 and 3) and the generated contract table (section 13) are in [processes.md](processes.md).

## 6. Requests (B8), replacing every handoff

Inbound: a process imports a record not yet existing.

| Id | Record type | Importer | Owner asked | Note |
|---|---|---|---|---|
| RQ1 | product-capability | 1.2.7 | Products (2.0); element per C2.2 re-derivation | 0 producers today; Products must declare a writer or the request escalates to a need there |
| RQ2 | product-capability | 1.2.8 | Products (2.0) | joins RQ1 (B8: one request per missing record) |
| RQ3 | team-plan | 1.1.3 | Human Capital (7.0) | 0 producers today |
| RQ4 | team-plan | 1.2.5 | Human Capital (7.0) | joins RQ3 |
| RQ5 | team-plan | 1.3.3 | Human Capital (7.0) | joins RQ3 |
| RQ6 | validation-team | 1.2.5 | Human Capital (7.0) | 0 producers today |
| RQ7 | venture-goal | 1.1.4 | venture (0): intake's run declares the write | person-only: a decision card to the founder |
| RQ8 | venture-goal | 1.2.1 | venture (0) | joins RQ7 |
| RQ9 | venture-goal | 1.2.6 | venture (0) | joins RQ7 |
| RQ10 | decision rights | 1.4.3 | venture (0) | control; person-only, a decision card |
| RQ11 | delegation | 1.2.5 | venture (0) | control; person-only |
| RQ12 | founder agreement | 1.1.5 | venture (0) | control; person-only, signed by persons |
| RQ13 | publication policy | 1.2.9 | venture (0) | control; person-only |
| RQ14 | exit | 1.1.5 | 1.2 (1.2.3.3 writes it, see P3) | replaces the old Finance boundary input with 0 producers |

Outbound: what a process asks of another function's owner when its result needs work there.

| Id | Process | Request | Owner asked |
|---|---|---|---|
| RO1 | 1.1.4 | communicate vision | Marketing and Sales (3.0), owner of marketing-message; External Relationships (12.0) for stakeholder updates |
| RO2 | 1.1.5 | carry out deal | Finance (9.0), owner of ownership; External Relationships (12.0) |
| RO3 | 1.2.1 | communicate mission | Marketing and Sales (3.0), owner of marketing-message |
| RO4 | 1.2.4 | realign | the owner of each misaligned goal or initiative, found by T8 in that function |
| RO5 | 1.2.5 | team plan | Human Capital (7.0), owner of team-plan |
| RO6 | 1.2.7 | refine unit | the owner of each unit record (Products 2.0 for product) |
| RO7 | 1.2.9 | communicate | Marketing and Sales (3.0) and External Relationships (12.0) |
| RO8 | 1.3.3 | inform | each performing function's level 1 owner |
| RO9 | 1.3.5 | start initiative | the function named on the initiative; its owner of project (C2.13 re-derive item) |

## The light fold's sections

The light fold's sections 4, 5, 8, 19.1 to 19.4, 19.6, 19.9 and 19.11 are replaced by sections 1 to 13 of the README. The level 1 TypeScript sketch goes to D2. The runtime views (mission, first open) and the prereq-lock constraint carry over unchanged except the owner named (1.1) and the mission route (a section of business-strategy.json).
