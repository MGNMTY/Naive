# Capabilities: owners, boundary, requests and needs

Up: [the Capabilities view](README.md)

Re-derived on 2026-12-15 under the metamodel. The two points the draft left as choices are settled: one by Torian's decision of 2026-12-21 and one by a decided rule. They are listed [below](#points-settled).

## 4. Owners placed by T5 and T8

T8: the owner is the lowest common ancestor of the writers, lifted to level 2 when it falls lower. Computed by the checker script of 2026-12-15, which ran outside the repository, for Capabilities' own types. Project and measure have writers outside Capabilities, so they are placed by hand under the same rule and listed last.

A file the table names for a process group ([EE-641](../../decisions/EE-641.json)) or for the function ([EE-675](../../decisions/EE-675.json)) is gone: each record is kept on its own under the owner given, and the new names are not decided.

| Record type | Writers | Lowest common ancestor | Owner | Master record (B7) |
|---|---|---|---|---|
| process | 13.1.1.2, 13.1.1.3, 13.1.2.2, 13.1.3.1, 13.1.3.2, 13.1.3.3, 13.1.3.4, 13.1.3.5, 13.1.4.3, 13.1.5.4 | 13.1 | 13.1 | business-processes.json, section |
| element-retirement | 13.1.2.1 | 13.1.2.1 | 13.1 (lifted) | business-processes.json, one file per instance |
| project-stakeholder-register | 13.2.2.2, 13.4.1.1, 13.4.1.10 | 13.0 | 13.0 | capabilities.json, section |
| postmortem | 13.3.3.1, 13.3.3.2, 13.3.3.3, 13.3.3.4, 13.3.3.5 | 13.3.3 | 13.3 (lifted) | enterprise-quality.json, one file per instance |
| knowledge-article | 13.6.5.2, 13.6.5.3, 13.6.5.4, 13.6.5.5, 13.6.5.6, 13.6.5.7, 13.6.5.8, 13.6.6.1, 13.6.6.3, 13.6.7.1, 13.6.7.2, 13.6.7.3 | 13.6 | 13.6 | content.json, one file per article (lifecycle document) |
| glossary | 13.6.2.2 | 13.6.2.2 | 13.6 (lifted) | content.json, section |
| knowledge-sources | 13.6.4.1, 13.6.4.2 | 13.6.4 | 13.6 (lifted) | content.json, section |
| publications | 13.6.6.2, 13.6.7.2 | 13.6 | 13.6 | content.json, section |
| measure-reading | none: computed on read by 13.7.3.4 from the records the measure's definition names | none | none: a computed output has no owner and no file | none |
| benchmark-comparison | 13.7.2.3, 13.7.2.4 | 13.7.2 | 13.7 (lifted) | measures-and-benchmarks.json, one file per instance |
| quality-plan (no record type of its own: see N2) | 13.3.1.1, 13.3.1.2, 13.3.1.3, 13.3.1.4, 13.3.1.5, 13.3.4.1, 13.3.4.2, 13.3.4.4 | 13.3 | 13.3 | enterprise-quality.json, section |
| change-plan (no record type of its own: see N3) | 13.4.1.2, 13.4.1.3, 13.4.1.4, 13.4.1.5, 13.4.1.6, 13.4.1.7, 13.4.1.9, 13.4.1.11, 13.4.1.12, 13.4.1.13, 13.4.1.14, 13.4.1.15, 13.4.2.1, 13.4.2.2, 13.4.2.4, 13.4.2.5, 13.4.3.1, 13.4.4.3 | 13.4 | 13.4 | changes.json, one file per instance |
| ehs-event | 13.9.2.4 | 13.9.2.4 | 13.9 (lifted) | capabilities/ehs-events, one file per event |
| organizational-change | 13.4.1.3, 13.4.1.4, 13.4.1.5, 13.4.1.7, 13.4.1.9, 13.4.1.11, 13.4.1.13, 13.4.1.14, 13.4.2.2, 13.4.2.5, 13.4.3.3, 13.5.1.8, 13.5.3.3, 13.6.1.6, 13.7.2.5 | 13.0 | 13.0 | capabilities/changes, one file per change |
| project-step | 13.2.3.3, 13.2.3.4, 13.5.4.1, 13.10.1.5, 13.10.2.2 | 13.0 | 13.0 | capabilities/project-steps, one file per step |
| process-improvement | 13.1.5.1, 13.1.5.4, 13.4.4.3, 13.5.3.3, 13.5.4.1, 13.7.2.4 | 13.0 | 13.0 | capabilities/process-improvements, one file per improvement |
| performance-assessment | 13.1.3.2, 13.2.1.3, 13.2.2.4, 13.2.3.4, 13.2.3.5, 13.3.2.2, 13.3.4.5, 13.4.1.6, 13.5.2.1, 13.5.2.2, 13.7.2.1, 13.7.2.4, 13.7.3.5, 13.7.3.6, 13.8.11 | 13.0 | 13.0 | capabilities/performance-assessments, one file per assessment |
| quality-characteristic | 13.3.1.1, 13.3.1.3 | 13.3.1 | 13.3 (lifted) | capabilities/quality-characteristics, one file per characteristic |
| content-group | 13.6.2.2 | 13.6.2.2 | 13.6 (lifted) | capabilities/content-groups, one file per group |
| content-review | 13.6.4.5, 13.6.5.4, 13.6.5.5, 13.6.5.6, 13.6.5.7, 13.6.5.8, 13.6.6.1, 13.6.7.1 | 13.6 | 13.6 | capabilities/content-reviews, one file per review |
| data-set | 13.8.4, 13.8.5 | 13.8 | 13.8 | capabilities/data-sets, one file per set |
| analysis-result | 13.8.6 | 13.8.6 | 13.8 (lifted) | capabilities/analysis-results, one file per result |
| environmental-aspect | 13.9.1.1 | 13.9.1.1 | 13.9 (lifted) | capabilities/environmental-aspects, one file per aspect |
| emergency-plan | 13.9.3.3 | 13.9.3.3 | 13.9 (lifted) | capabilities/emergency-plans, one file per plan |
| project | 13.1.5.3, 13.2.1.3, 13.2.2.1, 13.2.2.3, 13.2.3.1, 13.2.3.3, 13.2.3.4, 13.2.3.6, 13.4.1.4, 13.4.1.5, 13.4.2.2, 13.5.1.6, 13.8.1, 13.8.2; IT 8.2.2 (decided) | 0 | venture (0): the rule gives it from the two decided writes | the venture's projects folder, one file per project |
| measure (definition only) | 13.7.1.1, 13.7.1.2, 13.7.3.1, 13.7.3.2 for the measures of the whole business; each activity that names measures for its own work (13.1.4.3.1, 13.2.3.1.5, 13.3.1.3.3, 13.4.2.7, 13.5.1.9, 13.6.1.7, 13.10.1.4); the measuring activities of the other functions | 0 | venture (0): the rule gives it, since every function declares its own measure definitions (decided 2026-12-21) | the venture's measures folder, one file per measure |

The twelve rows from organizational-change to emergency-plan, and ehs-event, are the types agreed on 2026-12-26.
Their writers are read from [the register of new types](../../../packages/naive/src/functions/capabilities/new-record-types.ts), and the same rule places their owners.
Their last column is the folder each type is stored in today.

The rows of `process`, `project-stakeholder-register`, `postmortem`, `knowledge-article`, `benchmark-comparison` and `project` are older than the writers the activities name now, which sit in more process groups than the rows say ([kinds](kinds.md)). Two of the rule's cases: 13.9.2.4 also writes the postmortem of an event it records, which lifts the owner to 13.0; and 13.5.1.9 is to write a measure itself, by the decision of 2026-12-21, as other functions do, so the measure's owner is the venture. Process groups 13.2, 13.5 and 13.10 own no stored record: what they store is owned at 13.0, by another process group, by the venture or by the business, and their other results are decisions, computed and compiled outputs, and requests. Process group 13.8 owns data-set and analysis-result.

## Points settled

One point the December draft left as a choice was decided by Torian, and two are settled by rules already decided.

| Point | Result | What gives it |
|---|---|---|
| Who writes a measure | each function declares its own measure definitions, so the placement rule gives the venture as owner; 13.7 declares the measures of the whole business | Torian, 2026-12-21 08:35Z, decision card cmsg_01TRojivaFzywKqAKrsycdv8C9z1ewQ7ERWbtyVAq1tRBX |
| Whether a figure is stored | the rule gives: no. A figure is computed on read by 13.7.3.4 and has no record type; a target is a person's signed commitment | no fact is stored twice, and code decides what a rule can settle; Torian asked for exactly this on 2026-12-21 08:31Z |
| Who owns the project | the rule gives the venture | the decided writes at 13.2.3 and IT's 8.2.2, then the placement rule; the draft's proposal to reopen this is dropped |
| Who sets a content system of record | the rule gives: a person's decision record; 13.6.3 only proposes | only a person makes a commitment, and a vendor choice is a decision record |

## 5. The level 1 boundary

| Arrow | Record type | Owner | Producers today | Read by |
|---|---|---|---|---|
| Input | project | 0 | 0 today; 13.1, 13.2, 13.4, 13.5, 13.8 and IT 8.2.2 declare writes | 13.2.1, 13.2.2, 13.2.3, 13.4.1, 13.4.2, 13.6.5, 13.8.2, 13.8.4 |
| Input | need | venture (0): a B5 node raised by a request that escalates | 1 | 13.1.2 |
| Input | venture-goal | venture (0) | 1 | 13.7.1 |
| Input | goal | Strategy, 1.2 | 2 | 13.1.5, 13.2.1, 13.2.2, 13.2.3, 13.3.4, 13.4.1, 13.5.1, 13.7.1, 13.7.3, 13.8.1, 13.8.10 |
| Input | strategic-initiative | Strategy, 1.3 | 7 | 13.2.1, 13.2.3, 13.4.2, 13.5.1, 13.7.1, 13.7.3, 13.8.1 |
| Input | long-term-strategy | Strategy, 1.2 | 6 | 13.10.1 |
| Input | bet | Strategy, 1.2 (writer 1.2.2.2 only) | 1 | 13.8.1, 13.8.3, 13.8.6 |
| Input | pre-registration | Strategy, 1.1 | 1 | 13.8.3 |
| Input | industry-anatomy | Strategy, 1.1 | 4 | 13.7.2 |
| Input | requirement | Products (2.0); 2.2.3 writes it (decided) | 2 | 13.2.3, 13.3.1 |
| Input | product | Products (2.0) | 11 | 13.3.1, 13.6.5, 13.9.1 |
| Input | marketing-brand | Marketing and Sales (3.0) | 1 | 13.6.2, 13.6.5 |
| Input | supplier | Supply Chain (4.0) | 4 | 13.9.1, 13.10.1 |
| Input | support-case | Customer Service (6.0) | 20 | 13.3.1, 13.3.2, 13.3.3, 13.5.2, 13.6.1, 13.6.5 |
| Input | bug | 2.3 | 2 | 13.3.1, 13.3.2, 13.3.3 |
| Input | people | Human Capital (7.0); founder folds into people | 8 | 13.1.1, 13.2.2, 13.2.3, 13.4.1 |
| Input | team-plan | Human Capital (7.0) | 8 | 13.1.1, 13.2.3, 13.4.1 |
| Input | connection | IT (8.0) | 4 | 13.4.3, 13.5.3, 13.6.3, 13.6.4, 13.8.2, 13.8.4 |
| Input | venture-data-model | IT (8.0) | 1 | 13.8.2, 13.8.4, 13.8.7 |
| Input | budget | Finance (9.0) | 3 | 13.2.1, 13.2.2, 13.2.3, 13.4.2 |
| Input | fixed-asset | Assets (10.0) | 11 | 13.9.1 |
| Input | lease | Assets (10.0) | 4 | 13.9.1 |
| Input | hazardous-substance | Assets (10.0) | 3 | 13.9.1 |
| Input | risk | Risk and Compliance (11.0) | 8 | 13.4.1, 13.9.1, 13.9.2 |
| Input | obligation | Risk and Compliance (11.0) | 2 | 13.3.1, 13.3.3, 13.3.4, 13.6.3, 13.6.4, 13.6.7, 13.9.1, 13.9.2, 13.9.3, 13.10.1 |
| Input | relationship | 0 | 30 | 13.2.2, 13.10.1, 13.10.2 |
| Input | raw-source | venture (0): the import door | 0 | 13.6.5 |
| Input (computed) | money-summary | Finance (9.0), computed | 10 | 13.2.1, 13.7.3, 13.9.3, 13.10.1, 13.10.2 |
| Control | decision rights, delegation, publication policy, values (Strategy), long-term strategy (Strategy) | venture (0); Strategy 1.2 | 0 for the first three | see the process contracts |
| Output (controls on every function) | process (owner, control points, procedure), element-retirement and amendment decisions, quality-plan, measure, glossary, KM and content decisions (systems of record, access, retention, naming and tagging), EHS policy, sustainability policy, portfolio governance | Capabilities | | every function |
| Output (to other functions) | project (venture-owned), measure-reading (computed), benchmark-comparison, knowledge-article, postmortem, project-status-report, performance-report | Capabilities | | the requesting function |
| Output (key documents, Compiled) | process framework, process performance report, portfolio view, program report, project status report, change report, performance report, analysis report, EHS report, sustainability statement | Capabilities | | B9 |
| Mechanism | capabilities agent, code, the founder (person-only acts) | | | |

## 6. Requests (B8), replacing every handoff

Inbound: a process imports a record that does not exist yet.

| Id | Record type | Importer | Owner asked | Note |
|---|---|---|---|---|
| RQ1 | team-plan | 13.1.1 | Human Capital (7.0) | 0 producers today; joins Strategy RQ3 (one request per missing record) |
| RQ2 | team-plan | 13.2.3 | Human Capital (7.0) | joins RQ1 |
| RQ3 | team-plan | 13.4.1 | Human Capital (7.0) | joins RQ1 |
| RQ4 | venture-goal | 13.7.1 | venture (0): intake's run declares the write | joins Strategy RQ7; person-only, a decision card |
| RQ5 | venture-data-model | 13.8.2 | IT (8.0) | 0 producers today; IT's re-derivation must declare a writer or it becomes a need there |
| RQ6 | venture-data-model | 13.8.4 | IT (8.0) | joins RQ5 |
| RQ7 | venture-data-model | 13.8.7 | IT (8.0) | joins RQ5 |
| RQ8 | hazardous-substance | 13.9.1 | Assets (10.0) | 0 producers today |
| RQ9 | need | 13.1.2 | venture (0) | a need is raised by a request that escalates (B5, decided 01:21Z); no element writes it |
| RQ10 | decision rights | 13.1.1 | venture (0) | control; person-only, a decision card (joins Strategy RQ10) |
| RQ11 | delegation | 13.1.1 | venture (0) | control; person-only (joins Strategy RQ11) |
| RQ12 | publication policy | 13.6.1 | venture (0) | control; person-only (joins Strategy RQ13); also read by 13.6.6, 13.8.10, 13.10.1, 13.10.2 |

Outbound: what a process asks of another owner when its result needs work there. Internal rows go to another Capabilities group.

| Id | Processes | Request | Owner asked |
|---|---|---|---|
| RO1 | 13.1.4, 13.4.2, 13.5.1, 13.6.1, 13.9.3, 13.10.2 | training (process, change, KM, content, EHS, sustainability) | Human Capital (7.0), owner of training-plan |
| RO2 | 13.2.3, 13.4.2, 13.4.3, 13.5.3, 13.5.4, 13.3.4 | resources, new roles, role transitions, rewards, engagement, talent | Human Capital (7.0), owner of team-plan and people |
| RO3 | 13.2.3, 13.4.3, 13.5.1, 13.5.3, 13.5.4, 13.6.1 | IT requirements and system changes | IT (8.0): owner of change-request (8.6.3 writes it) and of connection |
| RO4 | 13.4.2, 13.5.1, 13.6.1 | funding and change budget | Finance (9.0), owner of budget |
| RO5 | 13.3.3, 13.8.11 | corrective action when it answers an obligation or an audit finding | Risk and Compliance (11.0), owner of corrective-action |
| RO6 | 13.4.1, 13.9.1, 13.9.2 | register risks; EHS audit | Risk and Compliance (11.0), owner of risk and audit |
| RO7 | 13.9.2, 13.10.1 | register obligations (EHS requirements, sustainability disclosure) | Risk and Compliance (11.0), owner of obligation |
| RO8 | 13.8.3 | add or revise a bet (a hypothesis is a bet, C1 R7) | Strategy (1.2), owner of bet; 1.2.2.2 is its only writer |
| RO9 | 13.10.1 | sustainability goals | Strategy (1.2), owner of goal |
| RO10 | 13.3.1 | change a product requirement a quality characteristic depends on | Products (2.0); 2.2.3 writes requirement |
| RO11 | 13.3.4, 13.10.2 | quality partnerships; send the sustainability statement and replies outside | External Relationships (12.0) |
| RO12 | 13.1.5, 13.8.1, 13.8.2, 13.10.1, 13.7.3 | start or scope a project (improvement, analytics, sustainability) | 13.2.3 (internal), the main writer of project; owner venture by T8 |
| RO13 | 13.1.4, 13.2.3, 13.3.1, 13.3.4, 13.4.1, 13.4.2, 13.5.1, 13.5.3, 13.6.1, 13.9.3, 13.10.1 | retired as a request: each activity declares its own measure definition (decided 2026-12-21); 13.7.3.4 then computes its figure on read | none |
| RO14 | 13.3.4, 13.4.3, 13.8.11, 13.9.3 | revise a process (core quality processes, reengineering, remedial action, EHS programs) | 13.1 (internal), owner of process |
| RO15 | 13.2.3, 13.3.4, 13.4.4, 13.5.2 | write a knowledge article (lessons learned, proven methods, gaps) | 13.6 (internal), owner of knowledge-article |
| RO16 | 13.7.2 | need for change | 13.4 (internal), 13.4.1 plans it |
| RO17 | 13.6.4 | fix a content non-compliance | the owner of the non-compliant source, found by T8 |

Answered: requests other functions raise to Capabilities.

| From | Request | Answer |
|---|---|---|
| Strategy RO9 | 1.3.5 start initiative | 13.2.3 receives it as a request to start a project; 13.2.1 places it in the portfolio. Project's owner is the venture by the placement rule; 13.2.3 is its writer here. |
| Strategy RO8 | 1.3.3 inform | received by 13.0 when an initiative is performed in Capabilities; no record changes until RO9 arrives |
| Strategy RO4 | 1.2.4 realign | received by the owner of the misaligned record; in Capabilities that is 13.7 for a measure that no longer serves a goal |

## 7. Needs (B5)

| Id | Record type | Raised by | Owner guess | Proposal | Status |
|---|---|---|---|---|---|
| N1 | work-item | 13.2.3 (13.2.3.4.2 reports completed and open tasks; 13.2.3.4.3 manages scope) | 13.2 or the venture (decided: a work item is a need) | no record type; until a person accepts one, the status report compiles task state from the project's milestones and deliverables; the B5 procedure runs in 13.1.2 | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms); replaced 2026-12-26: build work goes on the project record (EE-615) |
| N2 | quality-plan | 13.3.1 and 13.3.4 output; read by 13.1.3, 13.3.2, 13.3.3 | 13.3 (writers 13.3.1.1 to 13.3.1.5, 13.3.4.1, 13.3.4.2, 13.3.4.4) | new record type, a record of its own; elements are APQC, so no membership test on an element | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); gets no type of its own: [the new types](../../../packages/naive/src/functions/capabilities/new-types.ts) fold it into quality-characteristic, project-step, policy and decision-record; the elements still name it as an output they owe |
| N3 | change-plan | 13.4 output; read by 13.4.2 to 13.4.4 | 13.4 (writers in 13.4.1 to 13.4.4) | new record type, one file per change, referencing its project; the people side of a change that project does not hold | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); gets no type of its own: [the new types](../../../packages/naive/src/functions/capabilities/new-types.ts) fold it into organizational-change, project-stakeholder-register, project-step and employee-communication; the elements still name it as an output they owe |
| N4 | ehs-event | 13.9.2.4 output; read by 13.3.3, 13.9.3 | 13.9 (writer 13.9.2.4) | new record type, one file per event (date, place, severity, people affected, immediate action) | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built: [ehs-event](../../../packages/naive/src/records/ehs-event.schema.json) |
| N5 | glossary | read by 13.5.2, 13.6.2, 13.6.5; 0 producers, no owner | 13.6 (writer 13.6.2.2 through the EE-095 term engine) | B5 step 5 quick path: 13.6.2.2 declares the write; if another function also writes terms, T8 moves it to the venture | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N6 | knowledge-sources | read by 13.6.3, 13.6.4, 13.6.6; 0 producers, no owner | 13.6 (writers 13.6.4.1, 13.6.4.2) | B5 step 5 quick path: 13.6.4.1 declares the write | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N7 | publications | read by 13.6.1, 13.6.7; 0 producers in workflows (the publish command writes it today) | 13.6 (writers 13.6.6.2, 13.6.7.2) | B5 step 5 quick path; if Marketing's publishing also writes it, T8 moves it to the venture | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N8 | raw-source | read by 13.6.5 (13.6.5.4 acquired content); 0 producers | venture (the import door, B13 section 5) | name the import door as its producer; no element writes raw (EE-070) | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |

## 8. Reads deleted (rule of 15:12Z: delete first, own what survives)

| Record type | Readers | Why |
|---|---|---|
| evidence, lead-plan, department | 13.1.2, 13.1.3, 13.1.4, 13.1.5, 13.2.1, 13.2.2, 13.2.3, 13.3.2, 13.3.3, 13.3.4, 13.4.3, 13.4.4, 13.7.1, 13.7.2, 13.7.3, 13.8.1 to 13.8.11 | deleted 15:12Z (as in Strategy); evidence is what code leaves on the timeline (B11), not an input |
| process (as a blanket read) | 13.2.1, 13.2.2, 13.2.3, 13.3.2, 13.5.1 to 13.5.4, 13.6.1 to 13.6.7, 13.7.2, 13.7.3, 13.8.x, 13.9.x, 13.10.x | today every workflow reads process; kept only where the definition names processes |
| venture-goal (under its old name) | 13.2.1, 13.3.4, 13.7.3 | goals carry it; kept only in 13.7.1, where measures tie to it |
| knowledge-sources | 13.1.3, 13.5.1 to 13.5.3, 13.7.2, 13.8.2, 13.8.4 | where a record lives is resolved by the router; kept only where content's system of record is the subject (13.6.3, 13.6.4, 13.6.6) |
| venture-profile, research-program | 13.5.1 | prose the KM definition does not name; 0 producers |
| marketing-content, marketing-sitemap, marketing-message | 13.6.1, 13.6.2, 13.6.3, 13.6.4, 13.6.5, 13.6.6, 13.6.7 | Marketing's public content is Marketing's; 13.6 keeps the business's knowledge content; 13.6.5.7 reads marketing-brand instead |
| raw-source | 13.7.2, 13.8.4 | benchmarks cite public reference sources; analytics collects from connected systems; kept for 13.6.5.4 (N8) |
| market-anatomy | 13.7.2 | as in Strategy: market-analysis covers it; 0 producers |
| spend-register | 13.7.3, 13.9.3, 13.10.1, 13.10.2 | money-summary is derived from it (derive, don't read) |
| eval-plan | 13.8.7 | scoring plans for signal recipes, not analytics data models |
| meeting | 13.8.8 | the meeting (C4) is the mechanism of the review; its outcome is the decision |
| validation-team | 13.9.2, 13.9.3 | 0 producers; EHS duties are assigned on processes and people |
| validation-interview | 13.3.1, 13.8.3 | Strategy's research; quality reads support cases and bugs, hypotheses read bets and pre-registrations |
| postmortem | 13.9.3 (and the write in today's 13.9.2 workflow) | 13.9.2.4 writes the postmortem of an EHS event, so 13.9.3 has none to read |
| stakeholder-update | 13.10.2 | External Relationships sends replies; 13.10.2 does not need past updates |
| investor | 13.10.1 | investor folds into relationship (decided) |
| customer | 13.4.1 | impacted groups are people and roles; customers are reached through 13.4.2's communication plan |

## 9. Today's workflows that are not APQC elements

| Workflow | Maps to | Status |
|---|---|---|
| intake (capabilities) | level 1 trigger that opens first runs of 13.1.1 and 13.1.3 for the processes a new business adopts (as in the Strategy view) | mapped (drafted, person confirms) |
| postmortem | a run of 13.3.3 | mapped (drafted, person confirms) |
| weekly-process-review | a scheduled run of 13.1.4 (13.1.4.3) | mapped (drafted, person confirms) |
| 13-x-y (46 numbered workflows) | each is today's run of the same-numbered process; its handoff output becomes the requests in section 6 | mapped (drafted, person confirms) |

## 10. The To re-derive items and the brief's placements

Items 1 to 4 are the light fold's To re-derive list; items 5 to 7 are placements the brief decided for this function.

| Item | Resolution |
|---|---|
| 1. ICOM is not authored | Each of the 46 level 3 processes now has trigger, end state, typed outputs with a primary output, inputs, controls, mechanisms, measures and done conditions ([the processes page](processes.md#3-level-3-the-processes)). Levels 1 and 2 are computed from them (sections 2 and 5). |
| 2. Boundary rows were handoffs | Each is now a B8 request naming the record type and its owner: requirement to Products (2.2.3, RO10), corrective-action to Risk and Compliance (RO5), connection and venture-data-model to IT (RO3, RQ5 to RQ7), bet to Strategy 1.2 (RO8), risk, obligation and audit to Risk and Compliance (RO6, RO7), hazardous-substance to Assets (RQ8). |
| 3. The process record | Kept and restated: a business's process record holds its choices over one shipped element (a Naive platform module, D2): the element it adopts, its owner, its template, SIPOC as this business runs it, control points, the measures it names, its status and its last review. It never holds the element's code or ICOM. Owner 13.1, a record of its own (EE-641). |
| 4. 13.1.2 and 13.1.5 write no needs | Confirmed. 13.1.2 writes element-retirement and the process's functions field, and its amendment decisions are Decision nodes (owned at the venture, B6). 13.1.5 writes process and process-improvement, and asks 13.2.3 for a project when an improvement is too big for daily work. Needs are venture nodes raised by requests (B5, 01:21Z); 13.1.2 reads them. |
| 5. 13.2.3 writes project; status report; work item | 13.2.3 is the main writer of project in Capabilities (activities of every other group may write it too); the status report is Compiled at 13.2.3.4.2; build work is kept on the project (EE-615). By the placement rule with IT 8.2.2, project's owner is the venture. |
| 6. knowledge-article | Owned by 13.6 by its first writers, 13.6.5 to 13.6.7. Activities of 13.1, 13.3, 13.4, 13.5 and 13.9 write articles now too; the articles customers read are knowledge articles too, written by Customer service, with a person's approval before a customer sees one (EE-611). 13.5 owns no record: what it writes is owned at 13.0, by another process group, by the venture or by the business. |
| 7. Controls handed to all functions | Level 1 outputs that act as controls on every function: process (owner, control points, procedure), element retirements and amendments, quality-plan, measure, glossary, the content and KM decisions, the EHS and sustainability policies, and portfolio governance (section 5). |

## 13. Generated contract table

| Process | Trigger | Primary output | Outputs | Inputs | Owner of primary output |
|---|---|---|---|---|---|
| 13.1.1 | intake, a process with no owner, or the governance review falls due | process | process, measure, knowledge-article, decision: governance approach, process-governance-review | process, element-retirement, people, team-plan | 13.1 |
| 13.1.2 | a need reaches a proposal (B5 step 7), a person asks to retire an element, or 13.1.5 finds an improvement that changes the framework | process-framework | process-framework, element-retirement, decision: amendment, process | need, process, element-retirement, process-improvement | compiled |
| 13.1.3 | a process is adopted, an amendment is accepted, or a request to revise a process arrives | process | process, performance-assessment | process, element-retirement, quality-plan, knowledge-article, benchmark-comparison, quality-characteristic | 13.1 |
| 13.1.4 | the weekly process review (today's weekly-process-review workflow), or a reading crosses its measure's decision criteria | process-performance-report | process-performance-report, process, request: process training, measure | process, measure, measure-reading, postmortem | compiled |
| 13.1.5 | a reading misses its target, a postmortem names a process condition, or a benchmark shows a gap | process | process, process-improvement, project, knowledge-article, project-stakeholder-register, decision: improvement method, request: improvement risk | process, measure-reading, postmortem, benchmark-comparison, goal | 13.1 |
| 13.2.1 | a strategic initiative is selected (Strategy's start-initiative request), a project is proposed, or the portfolio review falls due | project | project, performance-assessment, measure, process, decision: portfolio strategy, decision: portfolio governance, portfolio-view | project, strategic-initiative, goal, budget, money-summary | venture |
| 13.2.2 | two or more projects share a goal, or the program review falls due | project | project, project-stakeholder-register, performance-assessment, decision-record, program-performance-report | project, goal, people, relationship, budget | venture |
| 13.2.3 | a request to start a project (Strategy 1.3.5, 13.1.5, 13.4, 13.8, 13.10), or a milestone or end date | project | project, performance-assessment, project-step, decision: project activation, project-status-report, request: project resources, request: IT requirements, request: lesson learned, measure | project, requirement, goal, strategic-initiative, budget, team-plan, people, measure-reading | venture |
| 13.3.1 | a process is published, a requirement is accepted in Products, or support cases on one product cross a line | quality-plan | quality-plan, quality-characteristic, process, decision-record, measure, request: product requirement | requirement, product, support-case, bug, obligation, process | 13.3 |
| 13.3.2 | the sampling plan's schedule, or a release | quality-evaluation | performance-assessment, quality-evaluation, decision: disposition | quality-characteristic, quality-plan, measure-reading, bug, support-case | computed |
| 13.3.3 | a non-conforming disposition (13.3.2), a closed incident, an EHS event, or a customer escalation (today's postmortem workflow) | postmortem | postmortem, request: corrective action | quality-characteristic, quality-plan, process, ehs-event, support-case, bug, obligation | 13.3 |
| 13.3.4 | the quality plan is first accepted, or the yearly management review | quality-plan | quality-plan, performance-assessment, process, decision-record, project, measure, project-stakeholder-register, knowledge-article, request: quality support | quality-characteristic, quality-plan, postmortem, measure-reading, obligation, goal | 13.3 |
| 13.4.1 | a request for change (13.7.2.5), a process redesign, or a project of kind process change | change-plan | change-plan, project-stakeholder-register, performance-assessment, organizational-change, project, decision-record, process, request: register risk, measure | project, process, people, team-plan, goal, risk | 13.4 |
| 13.4.2 | the change plan is accepted | change-plan | change-plan, organizational-change, project, project-stakeholder-register, decision-record, process, request: training and roles, request: change budget, measure | organizational-change, change-plan, strategic-initiative, project, budget | 13.4 |
| 13.4.3 | the change plan's design is accepted | change-plan | change-plan, organizational-change, project-stakeholder-register, measure, decision-record, project, postmortem, change-adoption, change-report, process, request: IT change, request: role transition | organizational-change, change-plan, measure-reading, process, connection | 13.4 |
| 13.4.4 | adoption is reached, then on the change plan's review dates | change-plan | change-plan, process-improvement, measure, postmortem, process, sustained-performance, knowledge-article, request: corrective action | organizational-change, change-plan, measure-reading, postmortem | 13.4 |
| 13.5.1 | intake, or the KM assessment (13.5.2) shows a gap | decision: KM strategy | organizational-change, project, process, knowledge-article, project-stakeholder-register, decision: KM strategy, request: KM funding, request: KM IT needs, request: KM training, measure | goal, strategic-initiative, knowledge-article | B6 or B8 node |
| 13.5.2 | the KM review falls due, or support cases repeat a question | performance-assessment | performance-assessment, project, benchmark-comparison, request: article gap | knowledge-article, support-case, where-used, glossary | 13.0 |
| 13.5.3 | the KM strategy is decided, or the assessment names a gap an approach must close | decision: KM approaches | process-improvement, organizational-change, process, project, decision: KM approaches, request: KM change, request: KM IT needs, measure | performance-assessment, knowledge-article, connection | B6 or B8 node |
| 13.5.4 | the assessment falls below a line, or use outgrows the infrastructure | decision: KM approach change | process-improvement, project-step, knowledge-article, project-stakeholder-register, measure, decision: KM approach change, request: KM engagement, request: KM IT needs | performance-assessment | B6 or B8 node |
| 13.6.1 | intake, or content intelligence shows a gap | decision: content strategy | organizational-change, project, process, knowledge-article, project-stakeholder-register, decision: content strategy, content-intelligence, request: content funding, request: content IT needs, measure | knowledge-article, publications, support-case | B6 or B8 node |
| 13.6.2 | a new term appears in content, or the content strategy changes | glossary | glossary, content-group, decision: naming and tagging standard | glossary, knowledge-article, marketing-brand | 13.6 |
| 13.6.3 | a new kind of content, a new obligation, or a new system is connected | decision: content systems of record | decision: content systems of record, decision: access and retention | knowledge-sources, connection, obligation | B6 or B8 node |
| 13.6.4 | a systems-of-record decision, or the audit cadence | knowledge-sources | knowledge-sources, content-review, knowledge-article, content-audit, request: fix non-compliance | knowledge-sources, connection, obligation | 13.6 |
| 13.6.5 | a request for an article (13.2.3, 13.3.4, 13.4.4, 13.5.2), or a question repeats | knowledge-article | knowledge-article, content-review | knowledge-article, glossary, support-case, project, postmortem, product, marketing-brand, raw-source | 13.6 |
| 13.6.6 | an article is drafted | knowledge-article | knowledge-article, publications, content-review | knowledge-article, knowledge-sources | 13.6 |
| 13.6.7 | an article's review date, or retention ends | knowledge-article | knowledge-article, publications, content-review, decision: delete content | knowledge-article, publications, obligation | 13.6 |
| 13.7.1 | a goal is accepted, or a request for a new measure arrives from any group | measure | measure | measure, goal, venture-goal, strategic-initiative, process | 13.7 |
| 13.7.2 | a measure has a year of readings, or the benchmark review falls due | benchmark-comparison | benchmark-comparison, performance-assessment, process-improvement, organizational-change, process, measure, project, project-stakeholder-register, decision: benchmark sources, decision: need for change | measure, measure-reading, industry-anatomy | 13.7 |
| 13.7.3 | a measure's frequency comes due | measure-reading | decision-record, measure-reading, measure, performance-assessment, performance-report, request: improvement | measure, goal, money-summary, strategic-initiative | 13.7 |
| 13.8.1 | a stakeholder asks a question that the records cannot answer directly | project | project, decision: analytics question, project-stakeholder-register | goal, strategic-initiative, bet | venture |
| 13.8.2 | the analytics project is accepted | project | project, request: project risk | project, connection, venture-data-model | venture |
| 13.8.3 | the scope is set | request: add or revise bet | request: add or revise bet | bet, pre-registration | B6 or B8 node |
| 13.8.4 | the scope is set | data-set | data-set | project, connection, venture-data-model | 13.8 |
| 13.8.5 | the data set is collected | data-set | data-set | data-set | 13.8 |
| 13.8.6 | the data set is prepared | analysis-result | analysis-result | data-set, bet | 13.8 |
| 13.8.7 | the analysis result is ready | analytic-model | analytic-model | data-set, venture-data-model | computed |
| 13.8.8 | the model is built | decision: model accepted | decision: model accepted | analytic-model | B6 or B8 node |
| 13.8.9 | the review sends the model back | analytic-model | analytic-model | data-set, analytic-model | computed |
| 13.8.10 | the model is accepted | analysis-report | analysis-report | analysis-result, analytic-model, goal | compiled |
| 13.8.11 | the report shows a shortcoming | request: remedial action | performance-assessment, decision-record, request: remedial action | analysis-result, process, postmortem | B6 or B8 node |
| 13.9.1 | a new product, site, asset or supplier, or the yearly EHS review | environmental-aspect | environmental-aspect, measure, request: EHS controls, request: EHS audit | product, fixed-asset, lease, supplier, hazardous-substance, risk, obligation | 13.9 |
| 13.9.2 | the EHS impacts are known, or an EHS event happens | decision: EHS policy | process, decision: EHS policy, ehs-event, postmortem, material-topic, project, request: EHS obligations and risks | obligation, risk, ehs-event | B6 or B8 node |
| 13.9.3 | the EHS reporting period ends, or an event crosses a line | ehs-report | emergency-plan, decision-record, knowledge-article, ehs-report, project, request: EHS training, measure | ehs-event, measure-reading, money-summary, obligation | compiled |
| 13.10.1 | Strategy's sustainability strategy is accepted, or a disclosure duty arises | decision: sustainability policy | project, project-step, material-topic, process, project-stakeholder-register, decision: sustainability policy, request: sustainability goals, request: disclosure obligations, measure | long-term-strategy, obligation, supplier, relationship, money-summary | B6 or B8 node |
| 13.10.2 | the reporting period ends, or a stakeholder asks | sustainability-statement | project-step, project, project-stakeholder-register, sustainability-statement, request: sustainability training, request: send statement | measure-reading, relationship, money-summary | compiled |

## Findings for other views (not changed here)

- project: the decided writes (13.2.3 here, 8.2.2 in IT) put its owner at the venture by T8, so its folder leaves capabilities. The IT re-derivation should record the same result.
- No process group has a master record of its own (EE-641). Under this draft 13.2, 13.5 and 13.10 own no record type: what they store is owned at 13.0 or by the business.
- Decisions are owned at the venture (B6), so the KM strategy, content strategy, systems-of-record, EHS and sustainability policies sit outside Capabilities' folders. B7 or B6 should say how a function finds its own policy decisions (by kind and by what they affect).
- The checker script's rule R2 tests that a writer is inside its owner with a string prefix, so a writer 13.10.x passes as inside owner 13.1. It does not change any result here, but it could hide a wrong writer.
- glossary and publications have their writers declared here (N5, N7). If Marketing and Sales also writes terms or publishes, T8 moves both to the venture; check this when Marketing is re-derived.
- capabilities-contracts.md counts 36 producers for connection; the Strategy view used 4. One of the two counts is wrong.
- The code still names project-stakeholder-register as stakeholder (schema and folder capabilities/stakeholders), and process and postmortem have no route line in the data model.
- B4 or B11 should say that a Decision (B6) or Request (B8) counts as a typed primary result: 13 of the 46 processes here end in one (as in Strategy).

