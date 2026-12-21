# Placing a thing

Up: [needs, amendments and the membership test](README.md)

How a record, an output or a piece of work finds its element. It is the method behind step 6 (descend) and step 7 (proposal) of [the procedure](README.md#3-the-procedure). Torian agreed its rules on 2026-12-15 (09:31Z, 09:35Z, 09:42Z, 09:50Z) and its wording on 2026-12-21 (05:41Z, message cmsg_01TRojivaFzywKqAKrsycdv882TVEQYkcgzGbSzbYu5Kag). No step of it has code yet ([Open work](README.md#open-work)).

## Six questions every element answers by structure

| Question | Answered by | Points to |
|---|---|---|
| What | its outputs | same level |
| Why | its parent, and which parent output it serves | one up |
| How | its children: activities, then tasks, then steps | one down |
| Who | its mechanism, a role | same level |
| When | its trigger | same level |
| Where | its place, inside the box or outside | same level |

The slots that answer them are in [the element contract view](../B2-the-element-contract-icom/README.md), "The explicit element".

## Descent

1. Prove the function, by the placement theorem ([the theorems view](../B3-theorems-t1-to-t8/README.md), T8) and the level 1 definitions. Once proved, the thing never leaves that function.
2. Process group, then process: the thing must serve that element's output (condition P-2).
3. Inside the process, follow the resolution order.

## Resolution order

Each step is allowed only when the one before it has failed, and the failure is recorded with its reason.

1. If widening an existing element's definition covers the thing without contradicting APQC's text, then widen it and stop (P-3). APQC's name stays word for word, and its text stays a note.
2. If no existing element can be widened, then add tasks or steps under the nearest activity and stop (P-4).
3. If tasks and steps under every existing activity cannot cover it, then propose a new activity (P-5).
4. If no existing process can hold that activity, then propose a new process (P-6).

Steps 3 and 4 also need the best fit search over all 2,017 APQC definitions, the [membership test](README.md#4-the-membership-test-the-last-gate) and a person's decision (P-7). An element of ours is numbered by its parent's APQC number and an N sequence, such as 9.7.4.N1.

## The form of every pressure test

A pressure test is one disputed question in [the argument graph](../B6-decisions/argument-graph.md) of the decisions view: "whether T belongs to element E". APQC's own text for E is the sed contra. The answer rests on genus and differentia from [the nouns view](../B17-nouns-definitions-and-metrics/README.md). A model may write objections and replies, code computes which arguments stand, and a criterion with no objection is recorded as "no objection found".

## Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| P-1 | If an element's children exist, then their outputs cover its outputs. | code predicate | none: not built |
| P-2 | If a thing is placed under an element, then its output is part of that element's output, by record type. | code predicate | none: not built |
| P-3 | If an element is widened, then a pressure test for it stands in the argument graph with every objection answered. | code predicate | none: not built |
| P-4 | If tasks or steps are added under an activity, then every existing activity's pressure test for widening failed and each failure is recorded with its reason. | code predicate | none: not built |
| P-5 | If a new activity is proposed, then the thing's output is part of no existing activity's output, by record type. | code predicate | none: not built |
| P-6 | If a new process is proposed, then P-5 holds for every activity of every process in the group. | code predicate | none: not built |
| P-7 | If a new activity or process is admitted, then the membership test passed and a person decided it. | person's act | none: not built |

## Evidence for the membership test

Run against APQC's own placements on 2026-12-15, a classifier agreed with APQC for 79.6% of processes. Asked of each of the 1,352 activities whether it belongs to its true parent, it said yes for 77.3% and no for 1.7%. Asked the same of a parent in an unrelated function, it said yes for 0.7%. Asked of a related parent that is not the true one, it said yes for 73.2% and never no. So text measures fit and cannot tell the true parent from a related one. Part-of is decided by code on outputs (P-2).

Of the 638 places where the classifier and APQC disagreed, almost none was a wrong placement. The pairs were related in other ways, and more than one relation can hold for a pair: one element feeds or governs the other (a flow), the two are sibling verbs on one object, or the two are duplicates (11 pairs). A flow becomes a declared arrow between the two elements, sibling verbs go to the verb tree, and a duplicate goes to disputation. None of the three is a reason to move an element.

## What the method changed

Four elements we had added were replaced by widenings of existing APQC elements, each after two rounds of disputation (Torian, 2026-12-21 05:43Z, message cmsg_01TRojivaFzywKqAKrsycdv81AZBcAuF6gTMWPpRH2YcLi, reversing the cards of 2026-12-15 08:37Z):

| Was | Becomes |
|---|---|
| 9.7.4.N1, raise equity and keep the cap table | 9.7.4.5 widened to equity issuances and notes; 9.7.4.7 widened to the capitalization table, which is computed from instrument records |
| 12.1.N1, investor relations | 12.1.3 widened to equity investors, current and prospective |
| 12.3.N1, relations with directors | 12.4.2 widened to board composition; communicating with directors stays with 12.3.1 and 12.3.2 |
| 1.2.1.N1, values | 1.2.1.1 widened to the core ideology: core purpose and core values |

Each function's view takes its widening when that view is brought to the 13 sections.
