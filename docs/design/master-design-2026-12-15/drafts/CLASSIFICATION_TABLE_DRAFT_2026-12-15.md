# Draft: master design restructure, classification table

Status: proposal for Torian's approval (2026-12-15). Nothing in the master design moves until he approves.
Frame: ISO/IEC/IEEE 42010 views; MOF layer; MDA platform-relative (independent of / specific to which platform); ISO/IEC/IEEE 15288 stage and verification method. Old section numbers stay as aliases; no old file is deleted (each gets a "moved to" line).

## Proposed views

| View | Layer (MOF) | Platform | Pieces from today's sections | 15288 stage today |
|---|---|---|---|---|
| A1 The box and its zones | M1, context | independent of Naive and Effect | 1 s1, s3 | architecture definition |
| A2 Terms | M1, context | independent | 24 Terms | architecture definition |
| A3 The outside: boundary roles, system of record, capability manifest | M1, context | independent | 3 s4-s6 | architecture definition; analysis (models/system-of-record) |
| A4 How people reach the box: channels and harnesses (concept) | M1, context | independent | 14 s1-s2, 15 s2 | architecture definition |
| B1 Levels 0 to 6 | M2, metamodel | independent of Effect | 24 levels; replaces 1 s4, 17 s1-s2 | design definition |
| B2 The element contract (ICOM) | M2 | independent | 17 s3, 16 s4 | design definition |
| B3 Theorems T1-T8 | M2 | independent | 1 s6, 12 s1-s2, 12 s6 | design definition; proof sketch, Lean not written |
| B4 Output types and derivation (stored, computed, compiled; derive, don't read) | M2 | independent | 22 s4-s5, 13 s1-s2 | design definition; analysis (13 freshness) |
| B5 Needs, amendments, membership test | M2 | independent | 22 s2-s3, 1 s7 | design definition; analysis (models/need) |
| B6 Decisions | M2 | independent | 22 s6-s7 | design definition; analysis (models/decision) |
| B7 Ownership and master records | M2 | independent | 16 s5, 20 s1-s2, 12 s5 | design definition |
| B8 Inputs: import, fail, request | M2 | independent | 16 s6 | design definition |
| B9 Documents and snapshots | M2 | independent | 18 s1-s2, s4 | design definition; Phase A send log implemented (evidence to link) |
| B10 Wiring, hand-off and resource lifetime (rules) | M2 | independent | 24 Siblings, Scope rules | design definition; analysis (models/wiring, models/scope) |
| C1 The venture and the 13 functions (cross-function: rules R1-R9, venture-owned records, stakeholder list link) | M1, model | independent | 10 s1, 10 s2, 11 s10 | design definition |
| C2.1 Strategy | M1 | independent | 7 s4, 19 s2-s4, s6, s11 | design definition, written before the metamodel; re-derive against B1-B2 (first) |
| C2.2 Products | M1 | independent | 8 s2 | design definition, written before the metamodel; re-derive against B1-B2 |
| C2.3 Marketing and sales | M1 | independent | 9 s2 | design definition, written before the metamodel; re-derive against B1-B2 |
| C2.4 Supply chain | M1 | independent | 11 s1 | design definition, written before the metamodel; re-derive against B1-B2 |
| C2.5 Service delivery | M1 | independent | 11 s2 | design definition, written before the metamodel; re-derive against B1-B2 |
| C2.6 Customer service | M1 | independent | 11 s3, 14 s13 | design definition, written before the metamodel; re-derive against B1-B2 |
| C2.7 Human capital | M1 | independent | 11 s4 | design definition, written before the metamodel; re-derive against B1-B2 |
| C2.8 IT | M1 | independent | 11 s5 | design definition, written before the metamodel; re-derive against B1-B2 |
| C2.9 Finance | M1 | independent | 8 s1 | design definition, written before the metamodel; re-derive against B1-B2 |
| C2.10 Assets | M1 | independent | 11 s6 | design definition, written before the metamodel; re-derive against B1-B2 |
| C2.11 Risk and compliance | M1 | independent | 11 s7 | design definition, written before the metamodel; re-derive against B1-B2 |
| C2.12 External relationships | M1 | independent | 11 s8 | design definition, written before the metamodel; re-derive against B1-B2 |
| C2.13 Capabilities | M1 | independent | 11 s9 | design definition, written before the metamodel; re-derive against B1-B2 |
| C3 Relationships, stakeholder profiles, engagement program | M1 | independent | 2 s4-s5, s10 | design definition; analysis (models/relationship, models/engagement) |
| C4 Meetings and scheduling | M1 | independent | 4 s4-s6 | design definition; analysis (models/meetings) |
| C5 Channels, activities, conversations, identity, connections | M1 | independent | 14 s3-s7, s10-s11, s13 | design definition; analysis (14 s8, s12) |
| C6 The stakeholder list | M1 | independent | 21 s5-s6 | design definition |
| D1 The levels in Effect (runtime, layers, workflows, activities, scope) | binding | specific to Effect 4.2.1 | 24 Effect table, Scope table, Wiring model | design definition; analysis (models/wiring, models/scope) |
| D2 Element and record-type modules in Effect | binding | specific to Effect | 16 s2-s3, 13 s6, 19 s5 | design definition; spike evidence (spike-record-modules) |
| D3 Models and AI | binding | specific to Effect | 25 s1-s2 | design definition |
| D4 Durability: cluster and workers | binding | specific to Effect | 25 s3-s3c | design definition; analysis (models/door-entity) |
| D5 Other Effect modules | binding | specific to Effect | 25 s3d | design definition |
| D6 Our harness | binding | specific to Effect | 5 s2, s4-s5 | design definition; analysis (Session.tla) |
| D7 What ships per harness | binding | specific to each harness platform (Claude Code, Codex, ...) | 15 s5, s7 | design definition |

Runtime views stay with the view they exercise (each listed in the index): 1 s8 -> A1; 2 s7 -> C3; 3 s7 -> A3; 4 s7 -> C4; 5 s7 -> D6; 7 s5, 8 s4, 9 s3, 19 s9 -> C2; 13 s5 -> B4; 14 s9 -> C5; 16 s7 -> B8; 18 s3 -> B9; 20 s4 -> B7; 22 s9 -> B5/B6; 24 hand-off diagram -> B10.

## Moves out of the design

| Today | Goes to |
|---|---|
| Measurements and findings: 6 (all), 7 s2-s3, 8 findings, 9 s1, 11 s10-s11, 12 s3-s4, 15 s3-s4, s8, 19 s7-s8, 21 s1-s4, 13 s4; every "where today's code disagrees" (1 s9, 2 s8, 3 s8, 4 s8, 5 s8) | Assessments: dated reports cited as evidence |
| Alternatives considered (1 s2, 2 s3, 3 s3) and every "Questions answered / Decided" list | Decision log, one EE record per decision |
| Open questions | One list at the end of each view |
| "Checks to add (not built)" (7 s6, 8 s3, 12 s7, 17 s4) and every "Not built" | Not-built ledger with owners; the view's status line |
| "Next" (1 s10, 16 s8, 23 s5), 5 s6 release stages, 18 s5 Phase A build | Plans and bets, not design |
| 23 (withdrawn) | Retired |
| Prior art (4 s3), sources (15 s9) | Kept as each view's references |

## Splits (sections that mix layers)

24 -> B1, B10, A2, D1. 25 -> D3, D4, D5. 16 -> B2, B7, B8, D2. 13 -> B4, D2. 19 -> C2, D2. 14 -> A4, C5. 22 -> B4, B5, B6. 1 -> A1, B3, B5. 7 to 11 -> C2 plus assessments.

## C2 rule (approved 2026-12-15 04:09Z)
One view per function, in APQC order. Each holds only authored parts (level 3 contracts, decisions, open questions); outputs, owners, producers and missing inputs are a table generated from code. Each sits beside its function's README in src/functions/<fn>/ once in the repo. All 13 are re-derived under the new metamodel, Strategy first.
