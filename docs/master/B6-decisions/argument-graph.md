# The argument graph (part 6 of the Decisions view)

Up: [the Decisions view](README.md#6-rationale-the-argument-graph)

This file holds sections 6.1 to 6.4 and 6.8 of [the Decisions view](README.md), split out of its README by section to keep that README within its size budget (EE-416). Its first paragraphs, what the argument graph is and why, stay in the README's part 6.

## 6.1 The eight aspects

| Aspect | The argument graph's choice |
|---|---|
| Structure | One new node kind, `argument`. One new edge kind, `argues`, whose `role` is `supports`, `objects-to` or `replies-to`. Its target is a decision with one option key, the decision itself (an objection to the frame: the question or its option set), or another argument. A citation is a `grounds` edge from an argument to a catalog record, a record, a view or a dated source. Its pin is declared: only a person moves it (Torian, card 2026-12-17 07:55Z). The existing `cites` edge is unchanged. The issue is the decision and a position is an option, so no `issue` or `position` kind is added. |
| Behavior | The argument's statechart (part 6.2). The decision's Decide move gains three guards: no standing objection without a reply, no stale argument read, and every argument read under the current schema version. Model [Argument](models/argument/Argument.tla). |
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

## 6.5 Model check (full table) and 6.6 full sequence walkthrough

Moved from [README.md](README.md#6-rationale-the-argument-graph) to keep the main view under its 32 KB context budget (EE-416).

### 6.5 Model check: the argument graph

[Argument.tla](models/argument/Argument.tla) runs two decisions and two arguments. One argument may be linked from both decisions. Each config turns one design rule off. Checked with TLC 1.7.4, the jar pinned for pstack's statechart skill, on 2026-12-17. [The model's README](models/argument/README.md) has the run command.

| Config | Row | Result |
|---|---|---|
| design.cfg (every rule on) | all | holds, 1,128,096 states, no deadlock |
| version.cfg (decide reads unmigrated arguments) | 1 | `DecidedUnderCurrentSchema` breaks in 6 steps |
| cited.cfg (decide ignores a stale argument) | 2 | `DecidedOnCurrentRationale` breaks in 6 steps: the failure scenario in part 6.6 |
| autolink.cfg (the pin follows the source on its own) | 2 | `DecidedOnCurrentRationale` breaks in 7 steps |
| depth.cfg (no depth limit) | 3 | `DepthBounded` breaks in 3 steps |
| never.cfg (the wait on the person never escalates) | 5 | `WaitBounded` breaks in 2 steps |
| withdrawn.cfg (withdrawing a decision withdraws its arguments) | 11 | `NoDeadLink` breaks in 4 steps: the other decision silently loses its objection |
| unanswered.cfg (decide with an objection unanswered) | disputation | `ObjectionsAnswered` breaks in 3 steps |
| frame.cfg (decide with an objection to the frame unanswered) | disputation | `ObjectionsAnswered` breaks in 3 steps |

The model leaves out who acts (the decision model's `ByPerson` and `OnlyPersonDecides` cover that), visibility and principles.

### 6.6 Runtime view: a decision card becomes a disputed question and an FAQ entry

Trigger: the decision step of 3.2 opens "What monthly price?" with the options $15, $20 and the status quo. The founder is Torian. Everything runs in the hosted Naive platform except Torian's own acts.

```mermaid
sequenceDiagram
  box Naive (hosted)
    participant S as 3.2 decision step (code)
    participant G as strategy agent
    participant R as router (the one door)
    participant C as document compiler (code)
  end
  box Outside
    participant P as Torian (founder)
  end
  box Graph
    participant D as decision/price
    participant A as argument/a1, a2, a3
  end
  S->>R: propose, options $15, $20, status quo
  R->>D: propose
  Note over D: Absent to Open
  G->>R: draft a1 "$20 is above the competitors' median", grounds market-survey v3
  R-->>G: held as a draft until a person admits it
  P->>R: admit a1 (signed)
  R->>A: a1 Absent to Standing, link objects-to $20
  Note over D: Open, an objection unanswered
  P->>R: write a2 "interviews show willingness to pay $25", grounds wtp-interviews v2, supports $20
  R->>A: a2 Standing
  P->>R: write a3 "competitors ship fewer features", replies-to a1
  R->>A: a3 Standing
  Note over D: Open, every objection answered
  Note over A: market-survey moves to v4, a1 is stale (derived)
  P->>R: decide $20
  R-->>P: refused, a1 is stale, reread market-survey v4
  P->>R: reaffirm a1 at v4 (signed)
  Note over A: a1 pin v3 to v4, not stale
  P->>R: decide $20, determination text (signed)
  R->>D: decide
  Note over D: Decided, by Torian
  C->>C: compile the article and the FAQ entry from D and A
  Note over C: document/faq-entry#reading: Missing to Drafted (kind declared in Decisions, R1)
  P->>R: approve the FAQ rung
  Note over C: Drafted to Approved. Publishing still needs a decided public-commitment decision
  alt decide ignores staleness (cited.cfg)
    P->>R: decide $20 while a1 is stale
    R->>D: decide
    Note over D: Decided on an objection whose source changed
  end
```

Steps, with the node and its state at each one:

1. The 3.2 decision step proposes the decision (decision/price: Absent to Open).
2. The strategy agent drafts objection a1, grounded on market-survey v3. The router holds it as a draft (argument/a1: Absent, a draft waits).
3. Torian admits a1, and it links as objects-to on the $20 option (argument/a1: Standing; decision/price: Open, one objection unanswered).
4. Torian writes the support a2, grounded on the willingness-to-pay interviews at v2. This is the sed contra (argument/a2: Standing).
5. Torian writes the reply a3 to a1 (argument/a3: Standing; decision/price: Open, every objection answered).
6. Finance updates market-survey to v4. The `grounds` edge moved past its pin (argument/a1: Standing, stale, derived).
7. Torian decides. The router refuses because a1 is stale (decision/price: Open).
8. Torian rereads the survey and reaffirms a1. The pin moves to v4 (argument/a1: Standing, not stale).
9. Torian decides $20 with his determination text (decision/price: Decided, by Torian).
10. Code compiles the disputed-question article and the FAQ entry. Nothing is stored (document/faq-entry#reading: Missing to Drafted; the kind is declared in Decisions, R1).
11. Torian approves the FAQ rung (document/faq-entry#reading: Drafted to Approved). The public site gets it only through a publication under a decided public-commitment decision.

Failure scenario: the cited.cfg bug path, where `DecidedOnCurrentRationale` breaks in 6 steps.

1. An author writes two arguments (argument/a1 and a2: Standing).
2. a1 objects to an option of decision d1 (d1: Open, an objection unanswered).
3. a2 replies to a1 (d1: Open, every objection answered).
4. The source a1 cites changes (argument/a1: Standing, stale).
5. A person decides d1 (d1: Decided, on an objection whose source no longer says what it said).

The design refuses this at step 5: Decide is guarded on no stale argument read, so the person reaffirms or retracts a1 first (step 8 of the main path). The autolink.cfg path is the same failure reached another way: the pin follows the source on its own, so nothing ever reads as stale. That is why a citation's pin is declared (decided 2026-12-17 07:55Z).

The other bug paths, each the shortest TLC found, and the rule that refuses it:

- version.cfg, 6 steps: two arguments are written (argument/a1, a2: Standing), a1 objects to an option of d1 and a2 replies (d1: Open, every objection answered), the argument schema changes, and a person decides d1 (d1: Decided under a schema its arguments were never migrated to). Refused by the guard that every argument read is at the current schema version (rule 5).
- depth.cfg, 3 steps: an argument is written (argument/a1: Standing), then raises a question of its own, and that question raises another (no limit, so the map never ends). Refused by the depth limit (rule 6).
- never.cfg, 2 steps: the person does not answer for one wait period, then another (decision/d1: Open, the wait never escalates). Refused by escalating the wait to the person after the wait budget (part 6.7, row 5).
- withdrawn.cfg, 4 steps: argument a1 is written and objects to options of both d1 and d2 (d1 and d2: Open, an objection unanswered), then a person withdraws d1 and the withdrawal takes a1 with it (d1: Withdrawn; d2: Open, every objection answered, because its objection silently vanished). Refused by keeping a shared argument standing when one decision that links it is withdrawn (rule 7).
- unanswered.cfg, 3 steps: an argument is written and objects to an option of d1 (d1: Open, an objection unanswered), and a person decides d1 anyway (d1: Decided with the objection unanswered). Refused by the guard that every standing objection to the chosen option has a reply (rule 3).
- frame.cfg, 3 steps: an argument is written and objects to the question of d1 itself (d1: Open, a frame objection unanswered), and a person decides d1 while the guard counts only objections to options (d1: Decided over an unanswered "this is a false choice"). Refused because rule 3 counts frame objections too.

End state: decision/price is decided, its three arguments stand, and the FAQ entry's reading copy is approved and not yet published.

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

