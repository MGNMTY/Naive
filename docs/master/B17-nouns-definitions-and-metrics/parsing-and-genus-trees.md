# Nouns, definitions and metrics: parsing APQC's text, and the genus trees

Companion to [the nouns view](README.md). It records how the nouns, verbs and slots were found in APQC's 2,017 element definitions on 2026-12-15, what the runs showed, and the two genus trees that came out of them. The scripts and their output files were analysis work outside the repository. They are not carried over: the method and the numbers below are what the design keeps, and running the parse as code in the repository is open work 4 of the README.

## The method

Code finds candidates with high recall. The judge (Jev) answers one closed question per candidate. Code decides at fixed lines: 0.7 and above is yes, 0.3 and below is no, and anything between goes to a stronger model or a person. A model never decides.

```mermaid
flowchart LR
  T[APQC names and definitions, 2,017 elements] --> P[1. Dependency parse: verb, head noun, modifiers]
  P --> C[2. Term extraction: multiword terms by C-value]
  P --> H[3. Superset discovery: Hearst patterns]
  P --> V[4. Verb mapping: 8 generic verbs]
  P --> R[5. Roles: cue phrases per slot]
  H --> J{Judge: one closed question each}
  V --> J
  R --> J
  J -->|0.7 and above| Y[kept]
  J -->|0.3 and below| N[dropped]
  J -->|between| Q[a stronger model or a person]
  Y --> G[Genus trees and the explicit element's slots]
```

| Step | What code does | What it found |
|---|---|---|
| 1. Parse | a dependency parse of each name and each definition's first sentence, with Universal Dependencies labels: verb, coordinated verbs, head noun, prepositional object, modifiers | 229 distinct verbs (manage 235, develop 188, define 120, identify 100, establish 90); 489 distinct head nouns (strategy 80, plan 74, requirement 60); 367 names where the parse needs a candidate pick |
| 2. Terms | C-value term extraction (Frantzi, Ananiadou and Mima 2000) over names and definitions | 2,794 terms seen at least twice; top multiword terms: product service 159, business process 39, service delivery 38 |
| 3. Supersets | Hearst patterns ("including", "such as", "and other") give candidate kind-of pairs; the judge reads each pair inside its own definition | 786 candidate pairs under 123 broader nouns; 233 kept, 419 dropped, 134 unsure |
| 4. Verbs | each element is asked against the 8 generic verbs of the MIT Process Handbook, twice with the option order reversed | create 674, manage 529, decide 403, modify 169, preserve 86, separate 78, combine 61, destroy 17; the same answer in both orders for 1,876 of 2,017 (93%) |
| 5. Roles | cue phrases propose a slot (purpose, input, mechanism, control, trigger, condition) for a phrase; the judge confirms | the judge agreed with the cue's role on 851 of 1,167 phrases (73%); "based on X" is usually an input, not a control |

## What the runs showed

- **APQC's text rarely states a slot.** 1,032 of 2,017 elements state no slot clearly, and 22 state three or more.

| Slot | yes | unsure | no |
|---|---|---|---|
| output (a concrete thing) | 286 | 805 | 926 |
| input | 211 | 678 | 1,128 |
| purpose | 630 | 694 | 693 |
| control | 49 | 261 | 1,707 |
| mechanism | 53 | 94 | 1,870 |
| trigger | 9 | 55 | 1,953 |

  APQC names the work and often why, and almost never the rule it follows, who does it or what starts it. That is why text alone could not prove part-of, and why the explicit element of [the element contract view](../B2-the-element-contract-icom/README.md) states these slots itself.
- **One PCF id names two elements in four pairs:** 1.2.2.9 and 1.2.3.5 (19950), 1.2.2.10 and 1.2.3.6 (19951), 1.2.2.11 and 1.2.3.7 (14197), 7.5.5 and 7.7.9 (10530). A lookup keyed by PCF id alone is wrong for these.
- **"Manage" mostly means coordinate.** APQC's most common verb maps to the generic Manage in 184 of its stable cases. Develop, define and establish map to Create. Assess, evaluate, determine and analyze map to Decide. Maintain maps to Preserve.
- **Destroy is almost absent.** 13 elements in the whole framework. Functions 1, 4, 5, 6, 9, 11 and 12 have no element whose work includes retiring, disposing, deleting or ending anything. This is the first verb gap list.
- **A light verb hides the content verb.** In 143 elements the name's verb is manage, conduct, perform or process over a nominalization: "Conduct penetration testing" is test.
- **Asking about a whole element is too broad.** The per-verb questions were mostly unsure (decide: 1,075 unsure of 2,017). The question has to be asked per element, verb and output type.
- **APQC never lists kinds of investor, lender, partner or capital.** Those trees come from outside standards.

## The genus trees

Each node is a typed ontology entry: noun, genus, differentia, source, and a binding (a record inside the box, a connection to an outside system, or abstract). A code check holds each tree to one root, no cycles, a differentia and a source on every node, and record types that exist.

- **Stakeholder: 25 nodes,** rooted in "party in role". A party is the party record, and a role is the relationship record's role field. Prospect, contacted, engaged and committed are relationship states, not subtypes. Torian agreed adding competitor, media and user on 2026-12-15 at 10:45Z, after the first run found 23 mentions that no node fit.
- **Capital: 9 nodes,** the six capitals of the integrated reporting framework, with financial capital split into equity and debt.

Placing APQC's 912 party mentions into the stakeholder tree (the judge, one choice per level, with a parent fallback): 890 are stakeholders, 20 unsure, 2 not. Placed: customer 403, employee 183, supplier 80, community 50, candidate 31, government 29, channel partner 25, shareholder 20, alliance partner 19, competitor 12, user 10, lender 8, board member 8, media 4. Six mentions stop at a genus, and each stop is correct: a bank with no lending or service named, "stakeholders" in general, and "investors" with no instrument named.

A bank lands in four places (lender, supplier, capital provider, stakeholder). That is right: a bank is a party, not a role. The role comes from what the text has it do.

Two bindings point at things with no code yet: the relationship record type (17 stakeholder nodes and one capital), and a share or SAFE value for the financial instrument kind.

## Conditions

Each condition this page states, with its test ([the conditions rule](../daedalus/architecture-standard/conditions.md)). No row is bound yet.

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| PG-1 | If the judge's answer is between 0.3 and 0.7, then code does not use it, and the case goes to a stronger model or a person. | code predicate | `none: not built` |
| PG-2 | If a genus tree is admitted, then it has one root, no cycle, and a differentia and a source on every node. | code predicate | `none: not built` |
| PG-3 | If a node binds a record type, then that record type exists. | code predicate | `none: not built` |
| PG-4 | If a party mention fits no node, then it stops at the nearest genus and is listed as a gap. | code predicate | `none: not built` |
| PG-5 | If an element is looked up, then the key is its hierarchy id, never the PCF id alone. | code predicate | `none: not built` |
