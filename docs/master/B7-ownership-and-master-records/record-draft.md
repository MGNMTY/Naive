# B7 Ownership and master records: a record in draft

Up: [B7 Ownership and master records](README.md)

State: design, with its first two slices built. Torian agreed one rule on 2026-12-22 ([EE-496](../../decisions/EE-496.json)): a draft may leave required fields empty, the checker lists them as still to fill, and only leaving the draft state requires a complete record. The same day he settled what a program does with a draft ([EE-514](../../decisions/EE-514.json), [section 12.1](#121-decided)) and answered the sixteen questions about its aspects (EE-514 and [EE-516](../../decisions/EE-516.json), [section 12.2](#122-the-sixteen-answers)). Everything else on this page is a proposal, and [section 12.3](#123-proposals-of-the-first-slice) lists each one. [Section 13](#13-open-builds-in-order) says what is built.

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

The stage says whether the record is finished, and not whether anyone has answered it. A request just raised and a planned meeting are complete when they are written and only wait, for an answer or for the day, so their first state has the stage `open` and they are not in draft ([`lifecycles.json`](../../../packages/naive/src/records/lifecycles.json), [`meeting.schema.json`](../../../packages/naive/src/records/meeting.schema.json)). A declared connection is in draft, because nobody has connected it ([answer 15](#122-the-sixteen-answers)).

Measured on 2026-12-22 over the 288 record types that have a schema:

| Types | Count | What the rule gives them |
|---|---|---|
| A kind whose `proposed` state is written in `status` | 80 | in draft while they claim it |
| The artifact, whose kind reads `drafted` from the absence of an approval | 1 | never in draft: absence is not a claim |
| A kind with no `proposed` state: venture, decision record, request, meeting, risk, incident, bug, support case, recall, legal matter, fraud case, audit finding, authority notice | 13 | never in draft |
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
- A live record may be taken back to draft where its kind has that move. From then on it is a draft to every reader, and an activity that was met by it reopens ([section 7.2](#72-a-record-that-goes-back-to-draft)). Of the 81 types that can be in draft, 19 have such a move: 18 document types from in review to draft, and the artifact.
- An approved or active record has no way back to draft. A new version replaces it, and the old one stays in force until then ([answer 6](#122-the-sixteen-answers)). Each kind's own table holds this: none of the 80 types that write their draft state has a row back from any state but in review, and the door refuses a move the table has no row for, for a person too ([`recordAdmission`](../../../packages/naive/src/engine/kinds/record-kind.ts), tested in [`record-kinds-test.ts`](../../../packages/naive/importers/record-kinds-test.ts)). The artifact is the exception: an approved one goes stale when a record it binds changes, and then anyone may draft it again ([`document.ts`](../../../packages/naive/src/engine/kinds/document.ts)). It is never in draft by [section 3](#3-the-rule), so nothing reads it as missing. An edit of a file in a folder passes no door, so nothing refuses it there.
- Ending a draft that was dropped needs no completeness, because nothing goes live. This is a proposal: the agreed rule reads the other way, and the built slice follows the agreed rule.

## 7. What a reader does with a draft

| Reader | What it does |
|---|---|
| A program's input, a prerequisite, an unlocked element | treats the record as missing, and says which draft it is and what is still to fill. It raises no request ([B8](../B8-inputs-import-fail-request/README.md)), because the record is there ([EE-514](../../decisions/EE-514.json)). |
| A computed output | leaves the record out and says how many drafts it left out. |
| A document | may show the record, marked as a draft. A document with a draft section is itself not ready for approval. |
| A decision | never rests on a draft as a fact. It may name a draft as what is being decided. |
| An answer to "what has the business decided" | reads decision records alone. That kind has no draft state, so a draft is never quoted as a decision. |

The first row is built. [EE-217](../../decisions/EE-217.json) closed this for held drafts only, and now a record in draft reads the same way in the three places that ask whether a record exists: a prerequisite and its lock ([`prerequisites.ts`](../../../packages/naive/src/engine/prerequisites.ts)), a program's guards, exit checks and tasks ([`program.ts`](../../../packages/naive/src/engine/program/program.ts), `seenBy`) and an import ([`import.ts`](../../../packages/naive/src/engine/program/import.ts)). A code step and a `when` rule open the business's files themselves, so each is given files on which an input in draft is not there ([`live-files.ts`](../../../packages/naive/src/engine/program/live-files.ts)). The other rows are not built, except the last, which needs nothing.

### 7.1 A draft read by a program

The reason a reader gives is one sentence, such as "strategy/goals/first.json is in draft, so it does not count yet, still to fill: statement, kind". It names the file, so a person is sent to the draft and is not told to write another. An optional input that is only a draft is left out and the run goes on, and the run's line or the log says which draft was left out.

This holds from the day it lands, for every business ([EE-514](../../decisions/EE-514.json)). A business whose goals are all still proposed finds each program that needs a goal locked, and the lock prints this line:

```text
no record is live at strategy/goals: strategy/goals/first.json is in draft, so it does not count yet, and nothing is still to fill: it counts once it is moved out of draft
```

It opens again on the next read after a person makes one goal active. Three programs need a goal today: managing the product portfolio, reviewing the strategic initiatives, and lender relations. A business created with no type does not wait on a goal for the first of them, because its preset turns that prerequisite off.

```mermaid
flowchart TD
  R["a program or a prerequisite reads a record type"] --> K{"does the program write this type?"}
  K -->|"yes: its own work"| S["the draft is seen, and the check says which state it wants"]
  K -->|"no: an input"| L{"is any record of it out of draft?"}
  L -->|yes| G["those records are read, and the drafts are left out"]
  L -->|"no, and one is in draft"| M["missing: the reason names the draft and what is still to fill; no request"]
  L -->|"no record at all"| N["missing: an import raises its one request (B8)"]
  G --> X{"later in the run, does one of them go back to draft?"}
  X -->|yes| O["the activity that was met by it is not met, and says which draft"]
  X -->|no| T["the activity stays met"]
```

An input is a record type the program reads and no task of it writes. A type a task writes is the program's own work: its tasks fill the draft, a person confirms it there, and its exit check says which state it wants.

The twelve questions of the [gap table](../README.md#gap-table), for a draft read by a program:

| # | Question | Answer |
|---|---|---|
| 1 | The definition changes | The stage is read from the kind and the gaps from the schema on every read, so a release can put a record in draft or lengthen its list. A read already in a run's journal stays as it was. |
| 2 | Something it read changes | An activity already met reopens when a record it was met by goes back to draft ([section 7.2](#72-a-record-that-goes-back-to-draft)). What it wrote stays, and names the version it read. A record that is gone or changed and is not in draft reopens nothing. |
| 3 | What starts it | Nothing starts when a draft is filled or moved out. A run that ended waiting is asked again. |
| 4 | An input is missing | This is the case. A file that cannot be read, of a type that can be in draft, does not meet a prerequisite either, because nothing says it is live. |
| 5 | A person answers late | Nobody is asked, so nothing expires. The program stays shut and `naive blocked` keeps the reason. |
| 6 | The same event twice | Reading twice gives one answer, and an import that meets a draft writes nothing. |
| 7 | A wrong answer | Code decides from the claimed state. A draft with a wrong value says its schema fails, and is never called ready. |
| 8 | The cost | One more file read per record at a prerequisite, only for a type that can be in draft, and no model call. |
| 9 | What cannot be taken back | Nothing leaves, and nothing is written. |
| 10 | Two at once | Each check reads again, so a record moved out of draft during a run opens the next activity that reads it. |
| 11 | Cancelled part way | The journal keeps each record with its mark, so a run picked up again sees what it saw, and reopens an activity at the read that reopened it. |
| 12 | Who may act | Whoever the kind lets move the record out of draft. A person may also pass the lock on one write ([EE-217](../../decisions/EE-217.json)). |

### 7.2 A record that goes back to draft

An activity already met reopens when a record it was met by goes back to draft ([EE-514](../../decisions/EE-514.json)). It is met by the inputs it read since it last opened: its entry guard's, its tasks' and its exit check's.

```mermaid
stateDiagram-v2
  [*] --> Waiting
  Waiting --> Open: its inputs are live
  Open --> Met: its tasks wrote and its exit check passes
  Met --> Waiting: a record it was met by is back in draft
  Waiting --> Met: the record is back as it was read, and the exit check passes [nothing runs or is written]
```

1. The runner reads the records before each step, and each read is one line of the run's journal. The first read that shows the record in draft takes the activity out of met, and its line says `not met` and names the draft. Nothing already in the journal is rewritten, so a replay reopens the activity at the same place.
2. The activity cannot open while the record is in draft. Other activities go on, and so does one that is already open, even when its entry guard asked for the reopened activity. When nothing else can open, the run waits on a person and stays open.
3. The person answers retry. If each record it was met by is back exactly as it was read, and the exit check passes, the activity is met again: no task runs, no model is asked and nothing is written. If any of them changed, its tasks run again.
4. A run that waits on a person reads nothing. Asking for its state reads the records once and shows `not met` for that answer, and the run itself reopens the activity on its next read.
5. A later activity that is already met and did not read the record stays met. What it wrote names the versions it read.
6. A run that has finished stays finished, and the next run finds the draft.

Decided: that it reopens ([section 12.1](#121-decided)), and steps 3, 5 and 6 and that a person answers retry ([answers 1 to 5](#122-the-sixteen-answers)). That an open activity goes on (step 2) and that a waiting run reads nothing (step 4) are how the build does it. A prerequisite and its lock keep no state, so they are judged again on every read and are not met at once.

Not covered: a record that only a code step reads, and that the activity does not name in its reads. A draft of it is hidden from the step, and its return to draft does not reopen the activity (not built).

Modelled in [`Activity.tla`](../B15-programs/models/activity/Activity.tla), and walked in [B15](../B15-programs/run-lifecycle.md#812-runtime-view-a-record-goes-back-to-draft-under-a-met-activity) with its three failure paths.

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

### 10.1 A draft, aspect by aspect

Asked by Torian on 2026-12-22 (message cmsg_01TRojivaFzywKqAKrsycdv8RZ8MqimMdcdx92CoRLj9kP): what a draft does in its own node, and what it does to the nodes around it. Each row was read off the code that day, and the number in the last column is the answer in [section 12.2](#122-the-sixteen-answers). Where a row names EE-516, the code still does what the row says, and [`draft-by-aspect`](#13-open-builds-in-order) changes it. The way back is the one such row with nothing to build. A dotted line in the chart is one that will change.

```mermaid
flowchart LR
  D["a record in draft"]
  D -->|"missing, and named"| P["programs and prerequisites (built)"]
  D -->|"none raised"| R["requests (built)"]
  D -->|"reopens what it met"| A["met activities (built)"]
  D -.->|"may start one, 8"| T["programs that listen"]
  D -.->|"shown unmarked, 10"| O["documents and exports"]
  D -.->|"counts today, 11 and 12"| G["ranking and phase evidence"]
  D -.->|"marks it started, 13"| E["the element that owns it"]
  D -.->|"no notice, 14"| N["records built from it"]
  D -->|"incomplete write refused"| B["the door (not built: DR-12)"]
```

| Aspect | Node | What a draft does today | Decided | Built in | Answer |
|---|---|---|---|---|---|
| Structure | its own | It is the record itself at its own path, with required fields allowed to be empty. No new type and no new field. | EE-496 | [`record-draft.ts`](../../../packages/naive/src/engine/record-draft.ts) | |
| Structure | requests, meetings, connections | A request just raised and a planned meeting are not in draft: their first state has the stage `open`. A declared connection is in draft. | EE-514 | [`lifecycles.json`](../../../packages/naive/src/records/lifecycles.json), [`meeting.schema.json`](../../../packages/naive/src/records/meeting.schema.json), [`connection.ts`](../../../packages/naive/src/engine/kinds/connection.ts) | 15 |
| Behavior | its own | It moves by the events its kind has, and leaves draft only when complete. | EE-496 | [`router.ts`](../../../packages/naive/src/router/router.ts), `leaveDraftProblem` | |
| Behavior | its own, the way back | 19 of 81 types have a move back to draft. None that writes its draft state has one from approved or active. | EE-516 | [the node kinds](../../../packages/naive/src/engine/kinds/README.md) | 6 |
| Behavior | an activity it met | The activity reopens. | EE-514 | [`run.ts`](../../../packages/naive/src/engine/program/run.ts) | 1 to 5 |
| Behavior | a program that listens for the type | The trigger fires on any write of the type and does not read the state it names, so a draft can start a program. The three triggers shipped listen to types with no draft state. | EE-516 | [`due.ts`](../../../packages/naive/src/engine/due.ts) | 8 |
| Behavior | the element that owns it | Writing a draft marks the element started, or operating for a transactional type. | EE-516 | [`element-state.ts`](../../../packages/naive/src/engine/element-state.ts) | 13 |
| Function | programs | An input in draft is missing to every guard, check, task and code step. A type the program's own tasks write is seen. | EE-514 | [`program.ts`](../../../packages/naive/src/engine/program/program.ts), [`live-files.ts`](../../../packages/naive/src/engine/program/live-files.ts) | |
| Function | prerequisites | Not met, the program is locked and the reason names the draft. A file that cannot be read, of a type that can be in draft, does not count either. | EE-514 | [`prerequisites.ts`](../../../packages/naive/src/engine/prerequisites.ts) | |
| Function | a record in review | It has left draft, so it counts, though nobody approved it. | EE-516 | [`record-draft.ts`](../../../packages/naive/src/engine/record-draft.ts) | 7 |
| Effects | requests | None is raised. The reader points at the draft. | EE-514 | [`import.ts`](../../../packages/naive/src/engine/program/import.ts) | |
| Effects | outside | None. An activity that reopens sends and takes back nothing, and what it wrote stays. | EE-514 | [`run.ts`](../../../packages/naive/src/engine/program/run.ts) | 2 |
| Effects | records built from it | A record derived from it gets a note. A record it feeds gets none. | EE-516 | [`propagate.ts`](../../../packages/naive/src/platform/graph/propagate.ts) `EDGE_RULES` | 14 |
| Derivation | its own list | What is still to fill is worked out on every read and never stored. | EE-496 | [`record-draft.ts`](../../../packages/naive/src/engine/record-draft.ts) `checkDraft` | |
| Derivation | documents and exports | A rendered document and the retrieval export hold a draft with no mark. | EE-516 | [`render-document.ts`](../../../packages/naive/src/engine/render-document.ts), [`retrieval-export.ts`](../../../packages/naive/src/engine/retrieval-export.ts) | 10 |
| Derivation | goals and ranking | The measures of a goal nobody adopted raise the rank of a decision, and are read by a time box's exit. | EE-516 | [`decision-queue.ts`](../../../packages/naive/src/engine/decision-queue.ts), [`time-box-exit.ts`](../../../packages/naive/src/engine/time-box-exit.ts) | 11 |
| Authority | its own | Anyone may draft. The kind says who moves it out. | proposed | [`record-kind.ts`](../../../packages/naive/src/engine/kinds/record-kind.ts) `recordAdmission` | |
| Authority | the door and upload | The door refuses a write with a required field missing, draft or not, so an unfinished draft lives in a folder only. | EE-496, not built | none (DR-12) | |
| Authority | mirrored records | Only the outside system could move its draft on. No type is declared mirrored yet. | EE-516 | [`record-type.ts`](../../../packages/naive/src/records/record-type.ts) `SourceRole` | 16 |
| Observation | its own | The folder checker lists it with what is still to fill. `naive blocked` keeps the reason of each program it locks. | EE-496 | [`check-folder.ts`](../../../packages/naive/src/checks/check-folder.ts), [`prerequisites.ts`](../../../packages/naive/src/engine/prerequisites.ts) | |
| Observation | the timeline | Each move is a line that says a write was made, and does not say that the record entered or left draft. | EE-516 | [`router.ts`](../../../packages/naive/src/router/router.ts) | 9 |
| Purpose | its own | An idea is held the moment it is said. | EE-496 | [`check-folder.ts`](../../../packages/naive/src/checks/check-folder.ts) | |
| Purpose | the phase's evidence | A draft counts as a record the phase asked for. | EE-516 | [`phase-gate.ts`](../../../packages/naive/src/engine/phase-gate.ts) `filesFor`, [`phase-proof.ts`](../../../packages/naive/src/engine/phase-proof.ts) | 12 |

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

`Live` stands for every state out of draft. In the kinds only a record in review has the way back ([section 6](#6-leaving-draft)).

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

After the policy is live a program is met by it, and it goes back to draft: that view, with the paths of `staysmet.cfg`, `rewrites.cfg` and `closes.cfg`, is in [B15](../B15-programs/run-lifecycle.md#812-runtime-view-a-record-goes-back-to-draft-under-a-met-activity).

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
| DR-19 | If a record an activity was met by goes back to draft, then the activity is not met until the record counts again. | model invariant, code predicate | [design.cfg](../B15-programs/models/activity/design.cfg) (`MetByWhatCounts`), [`program.ts`](../../../packages/naive/src/engine/program/program.ts) `backInDraft` |
| DR-20 | If a code step opens the business's files, then an input in draft is not there. | code predicate | [`live-files.ts`](../../../packages/naive/src/engine/program/live-files.ts) `withoutDrafts` |
| DR-21 | If an optional input exists only in draft, then the run goes on and says which draft was left out. | code predicate | [`import.ts`](../../../packages/naive/src/engine/program/import.ts) `importRecord` |
| DR-22 | If a record is complete when it is written and only waits, then its first state has the stage `open` and it is not in draft. | code predicate | [`code-step-draft-test.ts`](../../../packages/naive/src/engine/program/code-step-draft-test.ts), over the kinds' own tables |

## 12. Decisions and proposals

### 12.1 Decided

Decided by Torian on 2026-12-22 ([EE-514](../../decisions/EE-514.json), which cites his messages).

| Decided | Where on this page |
|---|---|
| A program that finds only a draft raises no request and points at the draft. | [section 7.1](#71-a-draft-read-by-a-program) |
| A program sees the drafts of the record types its own tasks write, and no others. | [section 7.1](#71-a-draft-read-by-a-program) |
| An activity already met reopens when a record it was met by goes back to draft. | [section 7.2](#72-a-record-that-goes-back-to-draft) |
| A file that cannot be read, of a type that can be in draft, does not meet a prerequisite, and the reason names the file. | [section 7.1](#71-a-draft-read-by-a-program), question 4 |
| All of this holds from the day it lands, so a business whose records are all drafts finds the programs that wait on them locked. | [section 7.1](#71-a-draft-read-by-a-program) |

The cost of the first: nobody is notified, and the reason stands only where the program or the lock is read. The stricter reading of the second, that no check ever counts a draft, would leave a program that writes a document unable to see it until a person had approved it.

### 12.2 The sixteen answers

The sixteen questions came from [the aspects](#101-a-draft-aspect-by-aspect) (message cmsg_01TRojivaFzywKqAKrsycdv8HTa6Ai1gnFfB6QWfzdCiZp). Torian answered every one of them as recommended on 2026-12-22 (message cmsg_01TRojivaFzywKqAKrsycdv8PEPPaQXnbEpMpV8FNK6joX).

Built ([EE-514](../../decisions/EE-514.json)):

| # | The case | Decided | Built in |
|---|---|---|---|
| 1 | The record comes back out of draft exactly as it was. | The activity is met again without doing its work twice. Nothing it rested on changed. | [`run.ts`](../../../packages/naive/src/engine/program/run.ts) |
| 2 | The record comes back changed, even by a date or a signature. | The activity does its work again, with a new model call and a new write. Code cannot tell a small change from a large one. | [`run.ts`](../../../packages/naive/src/engine/program/run.ts) |
| 3 | A later activity is already met and did not read that record itself. | It stays met. What it wrote names the versions it read, so it can be told to be stale. | [`run.ts`](../../../packages/naive/src/engine/program/run.ts) |
| 4 | The run has nothing else to do. | It goes on only when a person says try again, as with every other run that waits. | [`run.ts`](../../../packages/naive/src/engine/program/run.ts) |
| 5 | The run had already finished. | It stays finished, and the next run finds the draft. | [`run.ts`](../../../packages/naive/src/engine/program/run.ts) |
| 15 | A request just raised, a planned meeting, a declared connection. | The first two are not drafts: they are complete and only wait. The connection is, because nobody has connected it. | [`lifecycles.json`](../../../packages/naive/src/records/lifecycles.json), [`meeting.schema.json`](../../../packages/naive/src/records/meeting.schema.json), [`connection.ts`](../../../packages/naive/src/engine/kinds/connection.ts) |

[`reopen-test.ts`](../../../packages/naive/src/engine/program/reopen-test.ts) tests 1 to 5, and [`code-step-draft-test.ts`](../../../packages/naive/src/engine/program/code-step-draft-test.ts) tests 15.

Decided, with nothing to build ([EE-516](../../decisions/EE-516.json)):

- 6. A person cannot take an approved policy or an active goal back to draft. A new version replaces it, and the old one stays in force until then. The kinds have no such move and the door refuses it ([section 6](#6-leaving-draft)).

Decided ([EE-516](../../decisions/EE-516.json)), and the code does none of them yet. The build [`draft-by-aspect`](#13-open-builds-in-order) is the one that will:

| # | The case | Decided | What the code does until then |
|---|---|---|---|
| 7 | A record in review, and not yet approved. | It does not count for a program or a prerequisite. It counts once it is approved. | It counts as soon as it leaves draft. |
| 8 | A program that listens for a kind of record. | Writing a draft does not start it. It starts when the record reaches the state its trigger names. | Any write of the type starts it. |
| 9 | The timeline. | It says that a record entered or left draft, so what was a draft on a given day can be read back. | It says only that the record was written. |
| 10 | A document that shows a draft. | The draft is marked as a draft, and the document is held back from approval while it has one. The same mark goes on exports. | The draft is shown with no mark. |
| 11 | The measures of a goal nobody has adopted. | They do not raise a decision's rank. | They raise it. |
| 12 | The evidence that a phase is finished. | A draft is not evidence. | A draft counts. |
| 13 | The element that owns the record. | Writing a draft makes it read as started, and never as operating. | A draft of a transactional type makes it read as operating. |
| 14 | The records built from one that goes back to draft. | Each gets a note that it rests on a draft, and nothing stops. | Only a derived one gets a note. |
| 16 | A draft held by an outside system, such as an unsent invoice. | It does not count here, as with any draft, and the reason says to finish it in that system. | No type is declared mirrored and the reason names no system. |

### 12.3 Proposals of the first slice

The agreed rule does not settle these. Each states what this page proposes.

1. In draft means the kind's stage `proposed`, whatever the word. The other reading is the literal word `draft`, which would leave out goals, segments and projects. The cost: a kind whose first state is `planned`, such as a shipment or a pay run, gives it the same stage, so one may also have gaps, though "planned" can mean settled and not yet done. A planned meeting is decided the other way ([answer 15](#122-the-sixteen-answers)).
2. A type with no status takes the shared `document` lifecycle, claimed by an acts log line, and gains no field.
3. A field that is present and empty is a value and not a gap. A person who types `""` for "later" gets a failure.
4. A draft keeps its `id`. Who and when come from the log or the upload, and the record is not asked for them.
5. Ending a dropped draft needs no completeness.
6. A record in draft is missing to every program and prerequisite. This locks elements that were open because a proposed record sat at the route. Decided since ([section 12.1](#121-decided)).
7. Decisions and cases (incidents, bugs, recalls and the rest) have no draft. An undecided decision is `open`, which is its own first state.
8. Submitting a draft for review is leaving draft where the kind gives that state the stage open, as a policy's `in-review` does. So a reviewer always gets a complete record, and an unfinished one is shared as a draft. A complete record in review still does not count for a program until it is approved ([answer 7](#122-the-sixteen-answers), which `draft-by-aspect` builds).
9. A promoted idea is copied into typed fields and the raw text is never edited.
10. The ontology's noun `draft` means the held write today. It should be renamed "held draft", and `draft` should mean the record's state.
11. The door begins to take incomplete drafts only after DR-10 is built.

## 13. Open builds, in order

Built in the second slice: a program and a prerequisite read live records only (DR-10, DR-17, DR-18, DR-20, DR-21), a met activity reopens (DR-19), and a record that only waits is not a draft (DR-22). Built in the first slice: the draft mode of the validator, the rule that says a record is in draft, the folder checker's list, and the function that refuses an incomplete record that leaves draft. The door still holds every write to the full schema, so an incomplete draft can sit in a folder and cannot yet be written to a box.

1. `draft-by-aspect`: answers 7 to 14 and 16 of [section 12.2](#122-the-sixteen-answers), with the documents of DR-11. It is listed on the roadmap item [`metamodel-rest`](../roadmap/items/metamodel-rest.json).
2. The door takes an incomplete record that stays in draft, and the upload keeps it there (DR-12).
3. A lifecycle for the 30 types that have a status and no kind.
4. The shared lifecycle for the types with no status, with its acts log line (DR-15).
5. Computed outputs leave out drafts and count them (DR-11).
6. Promotion from the inbox, with the pointer (DR-14).

## 14. Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The list is computed from the schema on every read, so a release that adds a required field lengthens a draft's list at once. A live record follows the version rule instead: [what is still to fill](#5-what-is-still-to-fill), [B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5) |
| 2 | answered | Something it read changes: a live record a program read goes back to draft, the activity that was met by it reopens, and the program's next run finds the record missing. [`reopen-test.ts`](../../../packages/naive/src/engine/program/reopen-test.ts), [`Activity.tla`](../B15-programs/models/activity/Activity.tla), [a record that goes back to draft](#72-a-record-that-goes-back-to-draft) |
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
