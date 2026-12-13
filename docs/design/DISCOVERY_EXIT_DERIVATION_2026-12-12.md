# Discovery exit requirements, derived

Date: Saturday, Dec 12, 2026. Status: the checker computes the list. This file is the record of the five-step run and the migration table.

Discovery's exit requirements are not the legacy names in `packages/naive/src/phases/discovery/phase.json`. That file was not edited. The exit list is what `deriveDiscovery` in `packages/apqc-scaffold/engine/graph.ts` returns, and `node tools/check.ts` prints it. `npm run ready-set -w @naive/engine` prints the same rows with properties.

The gate is a decision a person writes. Its three questions are the ones Discovery already asks:

1. Is the problem real, and frequent or painful enough that people already try to solve it?
2. Who has it, named well enough to find more of them?
3. Does a solution fit the problem well enough to test it with those people?

The exit list is the records that answer those questions, plus every record those writers need in order to seal, followed back through the dependency graph. The walk stays inside elements mapped to Discovery: 1.1.4, 2.2.1, 3.1.1, 1.1.1, 1.1.2, and 3.2.1, which the derivation adds because question 3 needs the offering. A record no PCF element writes is reported as a gap. It does not fail the real tree.

```mermaid
flowchart TD
  Questions[Three gate questions] --> Answers[Records that answer them]
  Answers --> Seal[Seal inputs of those writers]
  Seal --> Mapped{Writer mapped to Discovery?}
  Mapped -->|yes| Exit[Exit row]
  Mapped -->|no| External[External seal, reported]
  Answers --> Gap[No PCF writer: gap G43]
```

## Five-step run

Each row is one legacy requirement: a subphase exit record, the D4 entry, or a gate evidence source. The five steps are question, delete, simplify, speed up, automate.

| Legacy requirement | Where it sits | 1. Who it really comes from | 2. Delete | 3. Simplify | 4. Speed up | 5. Automate | Outcome |
|---|---|---|---|---|---|---|---|
| ideas/graph | D1 exit | An idea sketch. No mapped element produces it. The gate does not ask for an idea graph. | Yes | Nothing left to carry. | It was serializing the start of Discovery. Dropping it lets 1.1.4 start from the mission seed. | The checker does not list it. | Deleted |
| people/founders | D1 exit | The founding team. The gate's "who" is the customer. | Yes | The customer is the ICP. | Founder records no longer block customer work. | The checker does not list it. | Deleted |
| foundation/goals | D1 exit | Goals. The three questions do not ask for goals. | Yes | Nothing to fold in. | Goal writing no longer sits in front of research. | The checker does not list it. | Deleted |
| foundation/pre-registration | D1 exit and D4 entry | A registered test, which question 3 needs before a result exists. No PCF element writes one. | No | Kept as one gap, not as a second record. | It does not order any mapped process. | Reported as gap G43. The real tree still passes. | Gap G43 |
| foundation/icp | D2 customer exit; gate evidence customer-profile | The customer. 3.1.1.2 Identify market segments writes it. | No | One record, 3.1/icp, owner L2 3.1. | Starts from a founder seed, in parallel with research. | C43 requires 3.1.1 in the mapping. | Replaced by 3.1/icp |
| foundation/problem | D2 problem exit; gate evidence problem | The problem. 2.2.1 Perform discovery research writes it. | No | The record id stays 1.1/problem so the element reads still match. The pointer owner is L2 2.2. | 2.2.1 has no start input, so it is ready at once, beside 1.1.4. | The derived row names 2.2.1. | Replaced by 1.1/problem |
| purpose/competitor | D2 alternatives exit | Who else serves them. 1.1.1.1 Identify competitors writes the company relationship. | No | One record, 1.1/company-relationship. | 1.1.1 drafts as soon as the ICP and the offering exist. It does not wait on a precedence list. | The derived row names 1.1.1.1. | Replaced by 1.1/company-relationship |
| markets | D2 alternatives exit | Market size. 1.1.1.9 still writes 1.1/market-analysis. The three questions do not ask for it. | Yes, from the exit | The market-analysis record stays in the scaffold. It is not an exit row. | Market sizing does not block the gate. | The checker does not list it. | Deleted from the exit |
| validation/interviews | D3 exit; gate evidence interviews | What the interviews found. 1.1.2 Survey market and determine customer needs and wants writes it. | No | One record, 1.1.2/customer-needs. | Starts once the ICP exists, overlapping 1.1.1's draft. | The derived row names 1.1.2. | Replaced by 1.1.2/customer-needs |
| evidence | D4 exit | A finished experiment result. Question 3 asks whether a solution is fit enough to test, not for that result. | Yes | The registered test is the pre-registration gap, not a result. | The gate does not wait on a finished experiment. | The checker does not list it. | Deleted |

## Derived exit list

Computed by the checker on the real tree. Levels are the PCF level of the writer. No task (level 5) writes a required record, so none appears.

| Element | Level | Name | Record | Properties | Why it is required |
|---|---|---|---|---|---|
| 2.2.1 | process, 3 | Perform discovery research | 1.1/problem | statement, pain, frequency | problem-real |
| 1.1.2 | process, 3 | Survey market and determine customer needs and wants | 1.1.2/customer-needs | needs[], pain | problem-real |
| 1.1.1.1 | activity, 4 | Identify competitors | 1.1/company-relationship | relationships[].against, relationships[].role, relationships[].status, relationships[].dropped_reason, relationships[].claims[], relationships[].strategy.target_customers[], relationships[].strategy.price_position, relationships[].against_company_product, relationships[].company_version_at_entry | problem-real |
| 3.1.1.2 | activity, 4 | Identify market segments | 3.1/icp | segment, where_to_find | who-has-it |
| 3.2.1.1 | activity, 4 | Define offering and positioning | 3.2/offering | customer, need, category | fit-to-test |
| 1.1.4.1 | activity, 4 | Define the strategic vision | venture/venture-profile | name | seal of 1.1.1 |
| 1.1.4.1 | activity, 4 | Define the strategic vision | 1.1/jurisdictions | jurisdictions[] | seal of 1.1.1 |
| (none) | gap G43 | no PCF element | foundation/pre-registration | none | fit-to-test |

1.1/mission is the seed 1.1.4 starts from. It is not an exit row, because no gate record needs it sealed. 1.1/market-analysis stays a write of 1.1.1.9 and is not an exit row.

Seal inputs whose writers are outside the Discovery mapping are reported, not required: 2.1/product-portfolio from 2.1, 11.2/regulatory-compliance from 11.2, 12.4/ip-portfolio from 12.4, and the venture profile's other writer 1.2.5.

The required processes are 1.1.4, 2.2.1, 3.1.1, 1.1.1, 1.1.2 and 3.2.1. C43 fails when one of them is removed from `DISCOVERY_MAPPED`. The proof deletes `3.1.1` from that array on a temp copy and expects C43.

## Migration table

This is the only use of the legacy names. It records what each one became.

| Legacy record | Became | PCF record | Writer |
|---|---|---|---|
| ideas/graph | deleted | none | none |
| people/founders | deleted | none | none |
| foundation/goals | deleted | none | none |
| foundation/pre-registration | gap G43 | none | none |
| foundation/icp | replaced | 3.1/icp | 3.1.1.2 |
| foundation/problem | replaced | 1.1/problem | 2.2.1 |
| purpose/competitor | replaced | 1.1/company-relationship | 1.1.1.1 |
| markets | deleted from the exit | 1.1/market-analysis still written by 1.1.1.9 | 1.1.1.9 |
| validation/interviews | replaced | 1.1.2/customer-needs | 1.1.2 |
| evidence | deleted | none | none |

Related: [PROCESS_DEPENDENCIES_2026-12-12.md](PROCESS_DEPENDENCIES_2026-12-12.md) and [SCAFFOLD_1_1_1_2026-12-12.md](SCAFFOLD_1_1_1_2026-12-12.md). Diagram: PROCESS_DEPENDENCIES_2026-12-12.png in this folder.
