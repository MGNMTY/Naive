# B7 Ownership and master records: a record in draft

Up: [B7 Ownership and master records](README.md)

State: design, with its first two slices built. Torian agreed one rule on 2026-12-22 ([EE-496](../../decisions/EE-496.json)): a draft may leave required fields empty, the checker lists them as still to fill, and only leaving the draft state requires a complete record. Everything else on this page is a proposal, and [section 12](#12-choices-for-a-person-to-confirm) lists each one. [Section 13](#13-open-builds-in-order) says what is built.

## 1. The defect it closes

A schema says which fields a record requires, and every reader of a schema applied it at every moment of the record's life. A policy with only a title failed the folder checker exactly as a corrupt policy does. So a person with half an idea had two choices: invent the missing values, or keep the idea out of the records. Both are worse than an honest gap.

The company folder shows the cost. Its tagline record carries the sentence "Draft by Claude 2026-12-16, not approved by a person." in a free text note, because the type has no way to say it is a draft.

## 2. What was decided before

| Where | What it says about drafts |
|---|---|
| [EE-030](../../decisions/EE-030.json), [EE-387](../../decisions/EE-387.json) | An agent's write to a gated record is held in `_drafts/` until a person accepts it. |
| [EE-217](../../decisions/EE-217.json) | A held draft does not make a prerequisite live. |
| [EE-300](../../decisions/EE-300.json) | Every node kind gives each of its states one of five stages: absent, proposed, open, done, gone. |
| [B18 section 3](../B18-the-business-folder/README.md#3-a-folders-records-are-claims) | A state in a folder is a claim, and a record only a person may settle arrives unsigned. |
| [Section 4.3](README.md#43-why-sections-carry-the-state) | The state belongs to the section, so a draft of one section never blocks another. |

Two different things share the word. They are two axes, and one record can be on both.

| | A held draft | A record in draft |
|---|---|---|
| What it is | a write that waits at the gate for a person | the state the record itself is in |
| Where it is | `_drafts/`, beside the records | at the record's own path |
| Complete | yes, the schema was checked before it was held | not required |
| Ends when | a person accepts or rejects the write | a person moves the record out of draft |

No new noun is coined. This page says "held draft" for the first and "in draft" for the second. "Still to fill" is the name of a finding, not of a thing.

## 3. The rule

A record is in draft when both hold:

1. Its record type has a node kind, and that kind gives the claimed state the stage `proposed`.
2. The record writes that state in its `status`. A kind may read a missing status as its first state; a missing status claims nothing, so it is not a draft.

This is one rule of the metamodel. No record type states it and no list of types is kept. The words differ (`draft`, `proposed`, `planned`, `declared`), and the stage is the same.

Measured on main on 2026-12-22, over the 288 record types that have a schema:

| Types | Count | What the rule gives them |
|---|---|---|
| A kind whose `proposed` state is written in `status` | 82 | in draft while they claim it |
| The artifact, whose kind reads `drafted` from the absence of an approval | 1 | never in draft: absence is not a claim |
| A kind with no `proposed` state: venture, decision record, risk, incident, bug, support case, recall, legal matter, fraud case, audit finding, authority notice | 11 | never in draft |
| No kind, with a `status` list in the schema (service offer, handoff, process, stakeholder update and others) | 30 | not in draft yet: each needs its lifecycle declared first |
| No kind and no status (mission, vision, value proposition, ideal customer and others) | 164 | not in draft yet: the shared lifecycle below |

For a type with no status, the design is the shared `document` lifecycle that [`lifecycles.json`](../../../packages/naive/src/records/lifecycles.json) already holds: draft, approved by a person, retired. The state is not written into the record. In a box it is on the timeline. In a folder it is claimed by a line of the acts log, which already says who, as what, when and which record.

Two other shapes were compared and rejected:

- A `draft: true` key in every record. It adds a field to every schema, and it is a second truth beside `status`: a record could say it is live and a draft at once.
- Draft files in `_drafts/`. That folder is the held write. A record there would have two paths, and a move between them for each change of state.

## 4. What a draft must still have

| A draft must have | Where it comes from |
|---|---|
| Its identity | the `id`, when the type requires one, and the file's path |
| Its type | the path, which one record type claims |
| Its state | the `status` it writes, or the acts log line |
| Who drafted it | the acts log line; with no log, the person who uploads the folder |
| When | the acts log line; with no log, the upload |

Everything else may be absent. A file that is not a JSON object is not a draft of anything and fails. Who and when are not asked for inside the record, because the log and the timeline already hold them.

## 5. What is still to fill

Code computes the list from the type's schema. No model is asked.

1. A field the schema requires and the record does not have is still to fill, at any depth. The list names it by its path, such as `rules/0/text`.
2. Every other schema error fails as before: a wrong type, an unknown field, a word outside a list, a text that breaks its pattern. A draft may be unfinished, and what it does say must be right.
3. A field that is present and empty (`""`, `[]`, `null`) is a value. It fails where the schema refuses it.
4. A schema condition that tests a field still to fill is undecided, and neither branch applies. When the field is filled the condition is read again, and the list may then grow.
5. Where a schema offers alternatives, the draft is held to the alternative it is closest to: the one with no failure and the fewest fields to fill.

[JSON Schema](ref:json-schema) defines no partial validation, so the two outcomes are one walk of the same schema with a required miss sent to a second list. There is one schema per type, never a loose copy.

| Shown in | What it shows |
|---|---|
| `naive folder check` | one line per record in draft with fields missing, and a count. The folder passes. |
| A rendered document | the section says what is still to prepare. The renderer already does this and never invents a value ([B9](../B9-documents-and-snapshots/README.md)). |
| The door's answer to a write that leaves draft | the refusal names each field. |

## 6. Leaving draft

- A move from draft to any live state requires the full schema. The check is made when the act lands, on the record as it then is, and never only when a form opened.
- Where the kind gives the move to a person, a person's signed act makes it. Completeness is necessary and never sufficient: a complete record stays in draft until someone moves it.
- A live record may be taken back to draft where its kind has that move. From then on it is a draft to every reader.
- Ending a draft that was dropped needs no completeness, because nothing goes live. This is a proposal: the agreed rule reads the other way, and the built slice follows the agreed rule.

## 7. What a reader does with a draft

| Reader | What it does |
|---|---|
| A program's input, a prerequisite, an unlocked element | treats the record as missing, and says which draft it is and what is still to fill. It raises no request ([B8](../B8-inputs-import-fail-request/README.md)), because the record is there ([choice 12](#12-choices-for-a-person-to-confirm)). |
| A computed output | leaves the record out and says how many drafts it left out. |
| A document | may show the record, marked as a draft. A document with a draft section is itself not ready for approval. |
| A decision | never rests on a draft as a fact. It may name a draft as what is being decided. |
| An answer to "what has the business decided" | reads decision records alone. That kind has no draft state, so a draft is never quoted as a decision. |

The first row is built. [EE-217](../../decisions/EE-217.json) closed this for held drafts only, and now a record in draft reads the same way in the three places that ask whether a record exists: a prerequisite and its lock ([`prerequisites.ts`](../../../packages/naive/src/engine/prerequisites.ts)), a program's guards, exit checks and tasks ([`program.ts`](../../../packages/naive/src/engine/program/program.ts), `seenBy`) and an import ([`import.ts`](../../../packages/naive/src/engine/program/import.ts)). The other rows are not built, except the last, which needs nothing.

### 7.1 A draft read by a program

The reason a reader gives is one sentence, such as "strategy/goals/first.json is in draft, so it does not count yet, still to fill: statement, kind". It names the file, so a person is sent to the draft and is not told to write another.

```mermaid
flowchart TD
  R["a program or a prerequisite reads a record type"] --> K{"does the program write this type?"}
  K -->|"yes: its own work"| S["the draft is seen, and the check says which state it wants"]
  K -->|"no: an input"| L{"is any record of it out of draft?"}
  L -->|yes| G["those records are read, and the drafts are left out"]
  L -->|"no, and one is in draft"| M["missing: the reason names the draft and what is still to fill; no request"]
  L -->|"no record at all"| N["missing: an import raises its one request (B8)"]
```

An input is a record type the program reads and no task of it writes. A type a task writes is the program's own work: its tasks fill the draft, a person confirms it there, and its exit check says which state it wants. Strategy 1.1.1 needs this, because it is met once it has raised a request, and a request starts in draft and only a person moves it.

The twelve questions of the [gap table](../README.md#gap-table), for a draft read by a program:

| # | Question | Answer |
|---|---|---|
| 1 | The definition changes | The stage is read from the kind and the gaps from the schema on every read, so a release can put a record in draft or lengthen its list. A read already in a run's journal stays as it was. |
| 2 | Something it read changes | An activity already met stays met when its record goes back to draft. The next activity that reads the record finds it missing, and so does the next run. The write it made names the version it read, so it can be told to be stale. |
| 3 | What starts it | Nothing starts when a draft is filled or moved out. A run that ended waiting is asked again. |
| 4 | An input is missing | This is the case. A file that cannot be read, of a type that can be in draft, does not meet a prerequisite either, because nothing says it is live. |
| 5 | A person answers late | Nobody is asked, so nothing expires. The program stays shut and `naive blocked` keeps the reason. |
| 6 | The same event twice | Reading twice gives one answer, and an import that meets a draft writes nothing. |
| 7 | A wrong answer | Code decides from the claimed state. A draft with a wrong value says its schema fails, and is never called ready. |
| 8 | The cost | One more file read per record at a prerequisite, only for a type that can be in draft, and no model call. |
| 9 | What cannot be taken back | Nothing leaves, and nothing is written. |
| 10 | Two at once | Each check reads again, so a record moved out of draft during a run opens the next activity that reads it. |
| 11 | Cancelled part way | The journal keeps each record with its mark, so a run picked up again sees what it saw. |
| 12 | Who may act | Whoever the kind lets move the record out of draft. A person may also pass the lock on one write ([EE-217](../../decisions/EE-217.json)). |

## 8. A folder, and its upload

A folder is where drafts are mostly written, because it needs no box. The checker passes it with a list. The upload replays each record in draft into the state it claims, still incomplete, with the same list. It never enters one as live, and it does not refuse the folder. A record that claims a live state and lacks a field fails the checker and the upload.

## 9. From a raw idea to a draft

A raw idea is text in `inbox/`, kept word for word and never rewritten. It has no type.

1. Someone, or an agent, says which record type the idea could become.
2. A draft record of that type is written with its `id`, its draft state and only the fields the text states. Nothing is guessed to fill the rest.
3. The write's provenance names the raw text in `derived_from`, which is [PROV](ref:prov-o)'s derivation. In a folder, the acts log line names it in a new `from` field.
4. The raw text stays as it was. One idea may lead to several drafts, and each names it.

An idea that fits no type stays in the inbox. That is an ending, not an error.

## 10. The eight aspects

| Aspect | Choice |
|---|---|
| Structure | No new record type and no new field. The state is the kind's; a type with no status uses the shared lifecycle. |
| Behavior | The chart below. A record in draft moves by the events its kind already has. |
| Function | Input: a schema, a kind, a record. Output: the failures and the fields still to fill. |
| Effects | None. The check is a pure function; the checker reads files and the door writes. |
| Derivation | The list is computed on every read from the schema and the record, and is never stored. |
| Authority | Anyone may draft. The kind says who may move the record out of draft, and for a person's record only a person may. |
| Observation | The checker counts the drafts with fields to fill. Each one's age comes from its acts line. |
| Purpose | An idea can be written down the moment it is said, and nothing unfinished is taken for something decided. |

## 11. Statechart and model

[`RecordDraft.tla`](models/record-draft/RecordDraft.tla) models one record with two required fields, its writers, a reader and an upload. The chart is generated from the reachable states of the design config.

```mermaid
stateDiagram-v2
  [*] --> Absent
  Absent --> Draft: anyone drafts it (identity and type, the rest may be empty)
  Draft --> Live: a person accepts it [nothing still to fill, checked when the act lands]
  Live --> Draft: anyone takes it back to draft
  Draft --> Ended: a person ends the draft
```

| Config | Rule left out | Result |
|---|---|---|
| `rd-design.cfg` | none | holds in 42 distinct states, depth 12 |
| `rd-noguard.cfg` | leaving draft requires a complete record | `LiveIsComplete` breaks in 3 steps |
| `rd-early.cfg` | the check is made when the act lands | `LiveIsComplete` breaks in 6 steps |
| `rd-silent.cfg` | a write to a live record is held to the full schema | `LiveIsComplete` breaks in 6 steps |
| `rd-replay.cfg` | an upload keeps a draft in draft | `LiveIsComplete` breaks in 2 steps |
| `rd-anyread.cfg` | a program reads live records only | `ReadIsLive` breaks in 2 steps |
| `rd-agent.cfg` | only a person accepts a person's record | `LiveIsAccepted` breaks in 4 steps |

### Runtime view: an idea becomes a policy in force

```mermaid
sequenceDiagram
  actor P as Person (outside)
  participant A as Agent
  participant F as Business folder
  participant C as Checker
  participant D as Door of the box
  P->>F: says an idea, kept word for word in the inbox
  A->>F: writes a policy in state draft: its id and its title
  P->>C: checks the folder
  C-->>P: passes, still to fill: topic, purpose, scope, owner, rules, effective_from, review_date
  P->>D: uploads the folder
  D->>D: the policy enters as a draft, with the same list
  P->>D: approves the policy
  alt a field is still to fill
    D-->>P: refused, and each field named
  else nothing is still to fill
    D-->>P: the policy is live, signed by the person
  end
  Note over D: the box's part is not built
```

1. Trigger: a person states an idea. Where: a conversation or the inbox.
2. An agent or a person writes the draft at the route of its type. State after: in draft.
3. The checker computes the list and passes the folder. Nothing is written.
4. The upload enters the record in the state it claims.
5. A program that needs the policy reads now, before it is approved. It finds no live policy, names the draft and what is still to fill, and raises no request.
6. The person's act arrives. The door checks the record as it is at that moment against the full schema.
7. End state: the policy is live and complete, or it is still a draft and the person has the names of the fields.

Failure paths, one per breaking config:

- `rd-noguard.cfg`: a person approves a policy with no rules. The door refuses and names `rules`.
- `rd-early.cfg`: the form was complete when it opened, and someone emptied a field before the person signed. The door checks again when the act lands and refuses.
- `rd-silent.cfg`: a later write drops a field of a live policy without moving it. The door holds a live record to the full schema and refuses the write.
- `rd-replay.cfg`: the upload enters every record as live. The replay takes the claimed state, and a record that claims to be live and is incomplete stops the upload.
- `rd-anyread.cfg`: a program works from a policy nobody approved. The program is given live records only ([section 7.1](#71-a-draft-read-by-a-program)).
- `rd-agent.cfg`: an agent fills the last field and approves the policy itself. The kind gives that move to a person, so the door holds or refuses it.

### Conditions

Each condition with its test ([the conditions rule](../daedalus/architecture-standard/conditions.md)).

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| DR-1 | If a record writes a `status` its kind gives the stage `proposed`, then it is in draft. | code predicate | [`record-draft.ts`](../../../packages/naive/src/engine/record-draft.ts) `inDraft` |
| DR-2 | If a record's type has no kind, or it writes no `status`, then it is not in draft and must be complete. | code predicate | [`record-draft.ts`](../../../packages/naive/src/engine/record-draft.ts) `inDraft` |
| DR-3 | If a record in draft lacks a required field, then the field is still to fill and is not a failure. | code predicate | [`validate.ts`](../../../packages/naive/src/records/validate.ts) `validateDraft` |
| DR-4 | If a record in draft has any other schema error, then it fails. | code predicate | [`validate.ts`](../../../packages/naive/src/records/validate.ts) `validateDraft` |
| DR-5 | If a draft lacks the `id` its type requires, then it fails. | code predicate | [`record-draft.ts`](../../../packages/naive/src/engine/record-draft.ts) `checkDraft` |
| DR-6 | If a schema condition tests a field still to fill, then neither branch applies until it is filled. | code predicate | [`validate.ts`](../../../packages/naive/src/records/validate.ts) `validateDraft` |
| DR-7 | If the only gaps in a folder are fields still to fill, then the folder passes and each record's list is printed. | code predicate | [`check-folder.ts`](../../../packages/naive/src/checks/check-folder.ts) `folderToFill` |
| DR-8 | A record may leave draft only when nothing is still to fill, checked when the act lands. | model invariant, code predicate | [rd-design.cfg](models/record-draft/rd-design.cfg) (`LiveIsComplete`), [`record-draft.ts`](../../../packages/naive/src/engine/record-draft.ts) `leaveDraftProblem` |
| DR-9 | If the kind gives a move out of draft to a person, then only a person's signed act makes it. | model invariant, code predicate | [rd-design.cfg](models/record-draft/rd-design.cfg) (`LiveIsAccepted`), [`record-kind.ts`](../../../packages/naive/src/engine/kinds/record-kind.ts) `recordAdmission` |
| DR-10 | If a record is in draft, then a program or a prerequisite treats it as missing. | model invariant, code predicate | [rd-design.cfg](models/record-draft/rd-design.cfg) (`ReadIsLive`), [`record-draft.ts`](../../../packages/naive/src/engine/record-draft.ts) `readsAsMissing` |
| DR-11 | If a computed output or a document meets a draft, then it leaves the draft out and counts it, or marks it. | code predicate | `none: not built` |
| DR-12 | If an uploaded folder holds a record in draft, then the box holds it in draft. | model invariant | [rd-design.cfg](models/record-draft/rd-design.cfg) (`LiveIsComplete`); in code `none: not built` |
| DR-13 | If a record is a decision, then it is never in draft. | code predicate | [`record-draft.ts`](../../../packages/naive/src/engine/record-draft.ts) `inDraft` |
| DR-14 | If a draft came from a raw idea, then its provenance names the raw text, and the text is unchanged. | code predicate | `none: not built` |
| DR-15 | If a type has no `status`, then its draft state is a line of the acts log or the timeline. | code predicate | `none: not built` |
| DR-16 | If a draft is ended, then nothing need be complete. | code predicate | `none: open decision` |
| DR-17 | If a task of a program writes a record type, then that program sees its drafts; a draft of any other type it reads is left out. | code predicate | [`program.ts`](../../../packages/naive/src/engine/program/program.ts) `seenBy` |
| DR-18 | If a type exists only in draft, then an import of it fails naming each draft and raises no request. | code predicate | [`import.ts`](../../../packages/naive/src/engine/program/import.ts) `importRecord` |

## 12. Choices for a person to confirm

The agreed rule does not settle these. Each states what this page proposes.

1. In draft means the kind's stage `proposed`, whatever the word. The other reading is the literal word `draft`, which would leave out goals, segments and projects. The cost: `planned` has the same stage, so a planned meeting, shipment or pay run may also have gaps, though "planned" can mean settled and not yet done.
2. A type with no status takes the shared `document` lifecycle, claimed by an acts log line, and gains no field.
3. A field that is present and empty is a value and not a gap. A person who types `""` for "later" gets a failure.
4. A draft keeps its `id`. Who and when come from the log or the upload, and the record is not asked for them.
5. Ending a dropped draft needs no completeness.
6. A record in draft is missing to every program and prerequisite. This will lock elements that are open today because a proposed record sits at the route.
7. Decisions and cases (incidents, bugs, recalls and the rest) have no draft. An undecided decision is `open`, which is its own first state.
8. Submitting a draft for review is leaving draft where the kind gives that state the stage open, as a policy's `in-review` does. So a reviewer always gets a complete record, and an unfinished one is shared as a draft.
9. A promoted idea is copied into typed fields and the raw text is never edited.
10. The ontology's noun `draft` means the held write today. It should be renamed "held draft", and `draft` should mean the record's state.
11. The door begins to take incomplete drafts only after DR-10 is built.
12. A program that meets only a draft raises no request. The page first proposed that it raises one, as for a record that does not exist. A request asks for a record to be written, and this one is written; what it lacks is a person's move out of draft. The cost: nobody is notified, and the reason stands only where the program or the lock is read.
13. A program sees the drafts of a type its own tasks write. The stricter reading, that no check ever counts a draft, would leave Strategy 1.1.1 unmet until a person answers each request it raised.
14. An activity that was met stays met when the record it read goes back to draft. The other reading reopens it, and would run its tasks again in the middle of a run.
15. A file of a type that can be in draft, and that cannot be read, does not meet a prerequisite. Before, any file at the route did.

## 13. Open builds, in order

Built in the second slice: a program and a prerequisite read live records only (DR-10, DR-17, DR-18). Built in the first slice: the draft mode of the validator, the rule that says a record is in draft, the folder checker's list, and the function that refuses an incomplete record that leaves draft. The door still holds every write to the full schema, so an incomplete draft can sit in a folder and cannot yet be written to a box.

1. The door takes an incomplete record that stays in draft, and the upload keeps it there (DR-12).
2. A lifecycle for the 30 types that have a status and no kind.
3. The shared lifecycle for the types with no status, with its acts log line (DR-15).
4. Computed outputs and documents mark or leave out drafts (DR-11).
5. Promotion from the inbox, with the pointer (DR-14).

## 14. Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The list is computed from the schema on every read, so a release that adds a required field lengthens a draft's list at once. A live record follows the version rule instead: [what is still to fill](#5-what-is-still-to-fill), [B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5) |
| 2 | answered | A live record a program read goes back to draft: the reader's output is stale, and its next run finds the record missing: [leaving draft](#6-leaving-draft), [readers](#7-what-a-reader-does-with-a-draft) |
| 3 | answered | A write starts a draft and nothing else does. Filling the last field moves nothing, because completeness is never sufficient: [leaving draft](#6-leaving-draft) |
| 4 | answered | A missing field is the case this page is about. A draft with nothing but its identity is valid, and one without its identity fails: [what a draft must still have](#4-what-a-draft-must-still-have) |
| 5 | answered | A draft nobody returns to stays a draft, harms no reader and is listed with its age: [the eight aspects, Observation](#10-the-eight-aspects) |
| 6 | answered | The check is pure, so asking twice gives one list. A second accept finds the record already live and has no move: `rd-design.cfg` in [the model](#11-statechart-and-model) |
| 7 | answered | A wrong value in a draft fails as in any record. A right-looking value nobody meant is what the person's act is for: [what is still to fill](#5-what-is-still-to-fill), rule 2 |
| 8 | answered | One walk of one schema per record, linear in the record except where alternatives are tried, and no model call: [the eight aspects, Function](#10-the-eight-aspects) |
| 9 | answered | A draft does not leave: a document with a draft section is not ready for approval, so it is not published: [readers](#7-what-a-reader-does-with-a-draft) |
| 10 | answered | Two writers of one section meet the base check, and two drafts of one record are one record at one path: [why sections carry the state](README.md#43-why-sections-carry-the-state) |
| 11 | answered | A person ends a dropped draft, and it is kept: [leaving draft](#6-leaving-draft), [waits and endings](README.md#47-waits-and-endings) |
| 12 | answered | Anyone drafts, the kind says who moves the record out of draft, and code alone says what is missing: [the eight aspects, Authority](#10-the-eight-aspects) |
