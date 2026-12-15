# Plans, next steps and release stages (not design)

Not part of the master design. Word for word from the old sections.

<!-- from section 1: 10. Next: the 5-step pass (MASTER_DESIGN_1_THE_BOX_2026-12-14.md) -->
## 10. Next: the 5-step pass

Run against today's code and docs, measured against this section:
1. Question each requirement in sections 3 to 7.
2. Delete what this section makes unnecessary (candidates: direct cross-function feeds, duplicated lifecycles, workflows whose only output is another function's fact).
3. Simplify what remains to the box, the zones and the levels.
4. Accelerate: the order to build it in.
5. Automate: the checks (T1 to T7) as generators and Lean cases, each with an exceptions list that may only shrink.

<!-- from section 16: 8. Next (MASTER_DESIGN_16_FUNCTIONS_AS_MODULES_2026-12-14.md) -->
## 8. Next

1. The Strategy pilot as element modules (design first, shown before any PR).
2. The communication and edge-case section for requests.
3. Later: the 270 SKILL.md files reconciled with function-level skills.

<!-- from section 5: 6. Release as stages, each tied to a bet (MASTER_DESIGN_5_OUR_HARNESS_2026-12-14.md) -->
## 6. Release as stages, each tied to a bet

The harness is designed whole now. What is released, and when, is a person's decision, written as a bet with lines Torian sets (Naive ships no line, date or probability). The existing bet `cheaper-verified-outcomes` (EE-307: cost per verified outcome against a general harness) is the measure all three stages share.

| Stage | What ships | Who sees it | Condition to release (Torian sets the lines) |
|---|---|---|---|
| 0. Internal runtime | the reasoning loop runs workflow steps when no `NAIVE_AGENT_CMD` is set, and hosted | nobody directly; workflows just run | none: it is how hosted workflows run at all |
| 1. Web app | an object-first app in the Naive monorepo: the graph's nodes as objects with their states and actions, AI attached to each object, the loop streamed with AG-UI | founders using the web app | Torian's judgment, not a measure (2026-12-14 04:35Z): released when he judges prompt-driven engagement through a harness is holding founders back |
| 2. Our harness as a product | a session-based harness on the CLI and web, competing for business work | everyone | `cheaper-verified-outcomes` supported: our cost per verified outcome below a general harness's on the same workflows, by his line, on eval sets |

Pushback, kept from 12-07: matching the labs' harnesses at general work is a race we lose; ours wins on business workflows because it knows the graph. Stage 2 should claim business work only. Subscriptions: our harness runs on API keys or a gateway paid per token, which is fine hosted and in the web app, and is a cost a founder sees on a laptop.


### 6.1 The web app is object-first, not a prompt box (Torian, 2026-12-14 04:35Z)

A blank prompt box puts the burden on the person to know what to ask and hides what the system can do (Nielsen, aided prompt understanding; Nielsen Norman Group, prompt suggestions). The web app shows objects instead, which the graph machine already defines:

- Each node (a relationship, a meeting, a goal, a document rung, a decision) is an object on screen with its state.
- Its actions are the events of its kind's table, shown only when a row allows them from the current state, and only to whoever may fire them (a person's act is a button for a person, never for an agent). So the buttons are generated from the statecharts and cannot promise what the machine refuses.
- AI is attached to the object it works on ("draft the agenda" on a meeting, "find prospects" on a stakeholder profile), not in a separate chat. A prompt remains for open-ended work, with suggestions drawn from what is due (`naive need-now`) and the object in view.
- Refinement is direct: a person edits the object (a field, a section, a slot), which is a write through the router, instead of re-prompting.

This is also the drawback of the plugin stage: inside a coding harness every action is a prompt. The release of stage 1 answers that drawback, on Torian's judgment. The premise ("object-oriented UX stays the foundation of mainstream software as AI spreads") is written as a proposed bet (Torian said write it, 2026-12-14): `bets/object-oriented-ux.json`, kind forecast, rival prompt-first, with what would show it wrong; the line, the date and the probability are his to set when he registers it.

<!-- from section 18: 5. Phase A: per-audience rendering and the send log (decided 14:06Z, build) (MASTER_DESIGN_18_DOCUMENTS_2026-12-14.md) -->
## 5. Phase A: per-audience rendering and the send log (decided 14:06Z, build)

Built on today's code; the web app and React views (phase B) reuse the same levels and records.

1. **Clearance.** Field visibility (`engine/visibility.ts`) gains a `partner` level between public and internal. Each audience in `functions/audiences.json` gets a clearance (public for the public; partner for investor, lender, advisor, counsel, partner, customer, supplier and regulator; internal for founder, team, employee and board; confidential only through a record's access list). Rendering for an audience is a pure filter: a field above the reader's clearance renders as "withheld" with its citation, never as a blank and never as its value.
2. **Disclosure record.** One record per send: the party, the audience, the document kind, the sha256 of the exact bytes, the channel, the person who approved it and when, logged and delivered times. Its status follows a generated node kind: drafted, approved (a person only), logged, delivered. "What does party X know" is a derived view over these records; "what changed since" renders the same document as of the send time (`readAsOf`) and diffs it with now.
3. **Classification.** An agent proposes a level for each field in batches (the sidecar's `proposed`), and a person approves, as public wording is approved today. Until then every field is internal.

### 5.1 Model check

`models/disclosure/Disclosure.tla`, TLC with `-deadlock`.

| Config | Result | Rule |
|---|---|---|
| `Design.cfg` | no error, 14 distinct states | all five below |
| `DeliverFirst.cfg` | NeverUnlogged violated | delivering before the log leaves a send nobody recorded |
| `AgentApproves.cfg` | OnlyPersonApproves violated | an agent approves what an outsider receives |
| `NoHashCheck.cfg` | SentIsApproved violated | a record changed after approval and the changed bytes went out |
| `NoFilter.cfg` | NothingWithheldLeaks violated | a field above the audience's clearance reaches the party |

A record that changes after approval holds the send at approved until a person approves the new bytes.

<!-- from section 24: Method (MASTER_DESIGN_24_LEVELS_AND_EFFECT_2026-12-15.md) -->
## Method

- Each level is defined before looking at any function.
- Our authored definition is kept separate from the APQC text, which sits beside it as a note only.
- **Rule (02:20Z):** every definition names its immediate children, each with what it adds to the parent's end. Code checks that the named children match the tree.
- **ICOM:** first authored at level 3. Levels 1 and 2 compute theirs from their children. Levels 4 to 6 refine their parent's ICOM, and never add to it.
