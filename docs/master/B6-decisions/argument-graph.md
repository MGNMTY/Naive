# The argument graph (part 6 of the Decisions view)

Up: [the Decisions view](README.md#6-rationale-the-argument-graph)

This file holds sections 6.1 to 6.4 and 6.8 of [the Decisions view](README.md), split out of its README by section to keep that README within its size budget (EE-416). Its first paragraphs, what the argument graph is and why, stay in the README's part 6.

## 6.1 The eight aspects

| Aspect | The argument graph's choice |
|---|---|
| Structure | One new node kind, `argument`. One new edge kind, `argues`, whose `role` is `supports`, `objects-to` or `replies-to`. Its target is a decision with one option key, the decision itself (an objection to the frame: the question or its option set), or another argument. A citation is a `grounds` edge from an argument to a catalog record, a record, a view or a dated source. Its pin is declared: only a person moves it (Torian, card 2026-12-17 07:55Z). The existing `cites` edge is unchanged. The issue is the decision and a position is an option, so no `issue` or `position` kind is added. |
| Behavior | The argument's statechart (part 6.2). The decision's Decide move gains three guards: no standing objection without a reply, no stale argument read, and every argument read under the current schema version. Model [Argument](../models/argument/Argument.tla). |
| Function | The Dispute step, as an IDEF0 box. Input: the decision's frame. Controls: decision rights, the visibility ladder, the references rule, and the budget for drafted objections. Mechanisms: a person, and a generate step that code checks. Outputs: arguments and their links. The step belongs to the deciding element. |
| Effects | None at this layer. The binding view for programs carries the writes through the one door, the generate step as an activity of the decision program, and the wait on the person. |
| Derivation | Computed, never stored: an argument's staleness, a decision's unanswered objections, and how often an argument is linked (the input to promoting it to a principle). The article and the FAQ entry are rendered documents, through the Documents view's published `document` kind (part 6.4; Decisions declares both kinds, R1). |
| Authority | Only a person writes the determination, reaffirms a stale argument, removes a link, confirms a merge, promotes an argument to a principle, and publishes. An agent drafts arguments, and each draft is held until a person admits it (Torian, card 2026-12-17 07:55Z). An argument's author or a person retracts it. |
| Observation | Every argument carries its provenance: the author, its origin grade (original, relayed, stated or generated), the model and its version when a model drafted it, and each source with its date. Every event goes on the one timeline: write, link, revise, reaffirm and retract. |
| Purpose | An argument may cite the business's signed purpose records (mission, values, goals) as authority. Arguments never move the decision weights (part 1.2). The answer to "what decided it?" after a surprising choice (part 1.2, rule 4) is written as an argument that supports the chosen option, so the missing factor gets a source. |

## 6.2 The argument node

Each argument is a node of the `argument` kind, with three states:

- **Absent.** Nobody has written it.
- **Standing.** It is written and can be linked. A change to its claim is its next version, so it stays standing.
- **Withdrawn.** Its author or a person retracted it. Its links are removed with it. Nothing brings a withdrawn argument back, so the same claim written again is a new argument.

Two causes are derived, and neither is a stored state:

- **Stale.** A source it grounds on moved past the version it was pinned to, or the argument moved past the version a link pinned. A person rereads the source and reaffirms the argument, which moves the pin. Nothing moves the pin on its own.
- **Unsupported.** A source it grounds on is gone.

```mermaid
stateDiagram-v2
  s0: Absent
  s1: Standing
  s2: Withdrawn
  [*] --> s0
  s0 --> s1: a person writes it, or an agent's draft is admitted
  s1 --> s1: its author or a person revises it (next version)
  s1 --> s1: a person reaffirms it after a source moved (the pin moves)
  s1 --> s2: its author or a person retracts it
  s2 --> [*]
```

The build contract is [argument](kinds/argument.json).

## 6.3 Rules

1. **One argument, many links.** An argument is written once, and any decision links it. A second copy of the same claim, found by its normalized text, is refused, and the writer links the first one instead. Near duplicates are found the way duplicate decisions already are, by the duplicate decision finder: code shortlists pairs that share terms, one judge request asks same, related or different, and a person merges. Embeddings stay deferred until the volume justifies them.
2. **Roles, not kinds.** Objection, reply, support and sed contra are roles a link plays. One argument can object to an option in one decision and support another option somewhere else.
3. **Reply to every objection.** Deciding needs a standing reply to every standing objection to the chosen option and to every standing objection to the frame (Torian, card 2026-12-17 08:45Z). A frame objection says the question or its option set is wrong, such as a false choice, so deciding over it unanswered is the failure the Attack premises step exists to stop. The person may write that reply inside the determination, in one line, such as "conceded, outweighed by the support from the interviews". Model rule `ObjectionsAnswered`.
4. **Decide on current rationale.** Deciding is refused while an argument the decision reads is stale. Model rule `DecidedOnCurrentRationale`. This is the rationale's version of `DecidedOnCurrentFacts`.
5. **Decide under the current schema.** When the argument schema changes, a migration moves each argument to the new version, and deciding reads only migrated arguments. Model rule `DecidedUnderCurrentSchema`.
6. **Depth.** An argument that raises a question of its own opens a child decision, under the same depth limit as lifting a requirement (part 1.3). Model rule `DepthBounded`.
7. **Withdraw and merge.** Withdrawing a decision removes its links and keeps its arguments, because another decision may link them. Merging a duplicate decision moves its links to the survivor. Merges follow entity resolution: code finds candidates and scores them, and a person confirms ([Fellegi and Sunter, 1969](ref:fellegi-sunter-1969-record-linkage)). Model rule `NoDeadLink`.
8. **Budget.** Drafted objections per decision are bounded by the run's budget (the Programs view, part 8.4, rule 7) and by a cap per decision. The cap is not built.
9. **Visibility.** Each argument has its own rung on the visibility ladder. A rendered document shows only the arguments whose rung reaches its audience.
10. **Principles.** An argument linked often can be promoted to a principle, a catalog record that arguments cite by id. Code scores the candidate by minimum description length ([Rissanen, 1978](ref:rissanen-1978-mdl)): promote when citing the principle makes the whole map shorter than repeating it. A person promotes. Not built.
11. **Where it lives.** A decision about Naive's own code base keeps its arguments in the repository, beside its decision record. A business's decision keeps them in its box. Both are the same kind.
12. **No backfill.** Existing decisions get no arguments written after the fact. Arguments are added when a decision is reopened.

## 6.4 Interfaces

Part 6 provides the `argument` kind ([argument.json](kinds/argument.json)) and two document kinds that Decisions declares, bound to the `decision` kind: the disputed-question article (one per decision) and the FAQ entry (one per decided decision, listed per audience). A view may declare a document kind bound to one of its own node kinds (Torian, 2026-12-17 08:33Z).

Part 6 connects to other views only through what they publish. Its uses, each pinned to the hash of the member it names, and the rules it relies on off the graph are listed once, in [Interfaces](README.md#black-box). Where a needed interface is not published, part 6.8 records a request to the view that owns it, and part 6 does not design it.

Sections 6.5 (the model check), 6.6 (the runtime view) and 6.7 (the gap table for the argument kind) stay in [the Decisions view's README](README.md#65-model-check-the-argument-graph), where the view checks read them.

## 6.8 Interface requests

Each request is owned by the view or design item named. Part 6 waits on it and does not design it. When a request is answered, it becomes a use pinned to the target's member, listed in [Interfaces](README.md#black-box) until `interface.json` is built.

| # | Needs interface from | What |
|---|---|---|
| R2 | The writing kind (a design item after step 8) | A `discusses` edge that may target a decision or an argument, and the list of writing that discusses a decision. "faq" is dropped as an authored writing kind: an FAQ is always rendered from decisions (Torian, card 2026-12-17 07:55Z). |
| R3 | Agent experience (a design item after step 8) | A measure of whether agents link an existing argument instead of writing a duplicate, and whether they reopen an objection that already has a reply (premise P4 of the gap hunt). |

## References

- Kunz, W. and Rittel, H. W. J. (1970). Issues as elements of information systems. Working Paper 131, Institute of Urban and Regional Development, University of California, Berkeley. The source of IBIS: issue, position, argument.
- Thomas Aquinas, [Summa Theologiae](ref:aquinas-summa-theologiae) (1265 to 1274). Each article has the form of a disputed question: objections, sed contra, respondeo, replies.
- [ISO/IEC/IEEE 42010:2022](ref:iso-iec-ieee-42010), Software, systems and enterprise: architecture description. It requires architecture rationale.
- [Toulmin](ref:toulmin-1958-uses-of-argument), S. (1958). The Uses of Argument. Cambridge University Press. Claim, grounds, warrant and rebuttal, the near standard for one argument's parts.
- Chesñevar, C. et al. (2006). Towards an argument interchange format. The Knowledge Engineering Review 21(4). The [Argument Interchange Format](ref:chesnevar-2006-argument-interchange-format) (AIF), the exchange format if arguments ever leave the box as data.
- Rissanen, J. (1978). Modeling by shortest data description. Automatica 14(5). Minimum description length, the test for promoting a principle.
- Fellegi, I. P. and Sunter, A. B. (1969). A theory for record linkage. Journal of the American Statistical Association 64(328). Entity resolution, the steps for merging duplicate decisions.
- Prior art found in the gap hunt, for parity: Compendium (an IBIS tool), Argdown, Kialo, and MADR (Markdown Architectural Decision Records).

## Terms through the term engine

None of these nouns is in the ontology today (searched by exact name on main at e5def95). Each is proposed as an information artifact:

- argument
- argument role, whose values are support, objection and reply
- authority citation
- determination
- disputed question
- rationale

`issue` and `position` are not added. In Decisions they are the decision and the option.

