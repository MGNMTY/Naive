# Capabilities: its kinds, their lifecycles and what each answers

Up: [the Capabilities view](README.md)

## Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs (D11, EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `content-group` | Register | 13.6.2.2 | 13.6 | [content-group.json](kinds/content-group.json) |
| `data-set` | Register | 13.8 | 13.8 | [data-set.json](kinds/data-set.json) |
| `ehs-event` | Case | 13.9.2.4 | 13.9 | [ehs-event.json](kinds/ehs-event.json) |
| `element-retirement` | Request | 13.1 | 13.1 | [element-retirement.json](kinds/element-retirement.json) |
| `emergency-plan` | Document | 13.9.3.3 | 13.9 | [emergency-plan.json](kinds/emergency-plan.json) |
| `environmental-aspect` | Register | 13.9.1.1 | 13.9 | [environmental-aspect.json](kinds/environmental-aspect.json) |
| `organizational-change` | Program | 13.0 | 13.0 | [organizational-change.json](kinds/organizational-change.json) |
| `process-improvement` | Improvement | 13.0 | 13.0 | [process-improvement.json](kinds/process-improvement.json) |
| `project` | Program | 13.0 | 13.0 | [project.json](kinds/project.json) |
| `project-step` | Program | 13.0 | 13.0 | [project-step.json](kinds/project-step.json) |
| `project-stakeholder-register` | Register | 13.2 | 13.2 | [project-stakeholder-register.json](kinds/project-stakeholder-register.json) |
| `knowledge-article` | Document | 13.0 | 13.0 | [knowledge-article.json](kinds/knowledge-article.json) |
| `quality-characteristic` | Register | 13.3.1 | 13.3 | [quality-characteristic.json](kinds/quality-characteristic.json) |
| `sustainability-topic` | Register | 13.0 | 13.0 | [sustainability-topic.json](kinds/sustainability-topic.json) |

Ten of them came with the record types Torian agreed on 2026-12-26: every row above but `element-retirement`, `project`, `project-stakeholder-register` and `knowledge-article`.
The contract of each of the ten lists the activities that write it.
Three more types came with them and are no kinds, because each record is a dated fact that is never moved: [`analysis-result`](../../../packages/naive/src/records/analysis-result.schema.json), [`content-review`](../../../packages/naive/src/records/content-review.schema.json) and [`performance-assessment`](../../../packages/naive/src/records/performance-assessment.schema.json).

Every contract gives each event one sender by the same rule:

- An event the schema gives to code or a person (`cancel-draft`, `create`, `measure`, `retire-proposed`, `revert`, `revise`, `submit`) is sent by code: a program fires it after a model step whose output passed the schema check, or from a figure it read. A person may fire it too.
- An event the schema gives to a person stays a person's.

No event of these 14 kinds is open to `anyone`. An agent's attempt at any of them is held for a person.

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is what an agent could do if the events were open to it.

| Model | Design config | Bug config |
|---|---|---|
| [Case](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla) | Case-design.cfg holds | Case-anyone.cfg breaks AgentNeverMoves |
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [Improvement](../D2-element-and-record-type-modules-in-effect/models/record-types/Improvement.tla) | Improvement-design.cfg holds | Improvement-anyone.cfg breaks AgentNeverMoves |
| [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla) | Program-design.cfg holds | Program-anyone.cfg breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla) | Request-design.cfg holds | Request-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

The table's owner column for two kinds is older than this re-derivation. The placement rule gives the venture for `project`, because 13.2.3 and IT's 8.2.2 both write it, and 13.6 for `knowledge-article`, whose writers all sit in 13.6. The two contracts change with the build that declares those writers ([Open work](README.md#open-work)).

## Improvement (EE-346, EE-621)

An improvement of a process is a record of its own, a [`process-improvement`](kinds/process-improvement.json), and no longer a kind of project (EE-621).
Its states are the ones EE-346 names.
When the work is too big for daily work, a project holds the work and the money, and the improvement names it.

```mermaid
stateDiagram-v2
  [*] --> proposed: create, code or a person
  proposed --> applied: apply, a person
  applied --> measured: measure, code or a person
  measured --> measured: measure again
  measured --> kept: keep, a person
  applied --> reverted: revert, code or a person
  measured --> reverted: revert, code or a person
  kept --> [*]
  reverted --> [*]
```

It names the metric that shows whether it worked and the day the result is judged.
The figures stay on the metric's readings.
A change measured twice with no move in its metric is reverted by a guard, and a change that made any metric worse is reverted at once.
Not built yet: the guard, and the move of the self-improve and ship-loop ledgers to these records.

## Gap table

What holds for all ten kinds of 2026-12-26. A row that one kind answers otherwise is written again under that kind.

| # | State | Answer |
|---|---|---|
| 1 | open | A stored record whose state a changed lifecycle no longer has is refused at its next write, so nothing moves wrongly ([the record door](../../../packages/naive/src/engine/kinds/record-kind.ts)). Moving stored records to a changed lifecycle is not built (owner F-master) |
| 2 | open | The activity that writes the record says what it does when something it read changes or is taken back ([the input rules](../../../packages/naive/src/functions/capabilities/new-types.ts)). Marking a record already in force as resting on an older input is not built (owner F-master) |
| 3 | answered | Only a create starts it, by a person or by a program's code, and an agent's create is held. It has no timer and raises nothing, so it never starts itself ([the record door](../../../packages/naive/src/engine/kinds/record-kind.ts)) |
| 4 | answered | The door refuses a write that lacks a field its schema asks for, a first draft's too, and names what is missing ([the router](../../../packages/naive/src/router/router.ts)). The fields are under each kind |
| 5 | answered | A record waits in its first state until a person moves it, and nothing moves it by time ([Program.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla)). The state is under each kind |
| 6 | answered | The second finds the record already moved. A write that leaves the state as it is records no event, and a move with no row from the new state is refused ([the record door](../../../packages/naive/src/engine/kinds/record-kind.ts)) |
| 7 | answered | An agent's change to a record in force is held for a person ([the rule on approved records](../../../packages/naive/src/engine/kinds/approved-edit.ts)). How a wrong one is put right is under each kind |
| 8 | answered | A move is one write and asks no model ([the router](../../../packages/naive/src/router/router.ts)). What a model drafts for it falls under the rules of the run that asked ([the programs view](../B15-programs/README.md#84-the-other-rules)) |
| 9 | not applicable | The record stays in the box, and moving it sends nothing |
| 10 | open | A program's draft names the version it was written from, and the door refuses it when the record changed since ([the router](../../../packages/naive/src/router/router.ts)). A person's write is not compared with the version that person read, so of two at once the last one stands: not built (owner F-master) |
| 11 | answered | A record stays in the state it had, and a person ends it ([Program.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla)). The events are under each kind |
| 12 | answered | The schema gives each event to a person, or to code or a person, and an agent's try is held ([Acts.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla)). The events are under each kind |

## What each new kind answers for itself

The numbers are those of the 12 questions of the [gap table](../README.md#gap-table).

### `organizational-change`

It holds one change to how people work: how the work goes today, how it will go, what it alters, who speaks for it and what helps or holds it back.

| # | State | Answer |
|---|---|---|
| 4 | answered | Every write needs `project`, a first draft's too. The door refuses one without them and names what is missing ([the schema](../../../packages/naive/src/records/organizational-change.schema.json)). With no project there is no change to describe, so the activity waits for one ([the input rules](../../../packages/naive/src/functions/capabilities/new-types.ts)) |
| 5 | answered | A proposed one waits for a person to activate it, and one on hold for a person to resume it. Neither moves by itself ([Program.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla)) |
| 7 | answered | A person puts it on hold while something is wrong, then resumes or cancels it. An agent's change to an active one is held ([Program.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla), [the rule on approved records](../../../packages/naive/src/engine/kinds/approved-edit.ts)) |
| 11 | answered | A person cancels it while it is proposed, active or on hold. Its project and its steps are records of their own and stay as they are ([Program.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla)) |
| 12 | answered | Only a person fires `activate`, `pause`, `resume`, `complete` and `cancel`. Code or a person fires `create`, and an agent's try is held ([Program.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla)) |

### `project-step`

It holds one piece of work of one project: what is done, who does it, when it is due and which steps come first.

| # | State | Answer |
|---|---|---|
| 4 | answered | Every write needs `project` and `what`, a first draft's too. The door refuses one without them and names what is missing ([the schema](../../../packages/naive/src/records/project-step.schema.json)). With no project there is nothing to split into steps, so the activity waits for one ([the input rules](../../../packages/naive/src/functions/capabilities/new-types.ts)) |
| 5 | answered | A proposed one waits for a person to activate it, and one on hold for a person to resume it. Neither moves by itself ([Program.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla)) |
| 7 | answered | A person puts a wrong step on hold or cancels it, and the right one is a new step. A completed step stays completed ([Program.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla)) |
| 11 | answered | A person cancels it while it is proposed, active or on hold. A step that names it in `after` still names it ([Program.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla), [the schema](../../../packages/naive/src/records/project-step.schema.json)) |
| 12 | answered | Only a person fires `activate`, `pause`, `resume`, `complete` and `cancel`. Code or a person fires `create`, and an agent's try is held ([Program.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla)) |

### `quality-characteristic`

It holds one trait of one product or process that must stay within limits, with the metric that shows it and the controls that keep it there.

| # | State | Answer |
|---|---|---|
| 4 | answered | Every write needs `trait` and `of`, a first draft's too. The door refuses one without them and names what is missing ([the schema](../../../packages/naive/src/records/quality-characteristic.schema.json)). When no customer has said what they need, the activity asks the founder ([the input rules](../../../packages/naive/src/functions/capabilities/new-types.ts)) |
| 5 | answered | A proposed entry waits for a person to activate it. Until then it is not in force ([Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |
| 7 | answered | A person who sees a trait or a limit that is wrong corrects it or retires the entry. An agent's change to an active entry is held ([Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla), [the rule on approved records](../../../packages/naive/src/engine/kinds/approved-edit.ts)) |
| 11 | answered | A person retires an active entry. A proposed one is dropped by code or a person, with `retire-proposed` ([Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |
| 12 | answered | Only a person fires `activate` and `retire`. Code or a person fires `create` and `retire-proposed`, and an agent's try is held ([Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |

### `content-group`

It holds one group the business sorts its content into: its agreed name, what belongs in it and where it sits among the others.

| # | State | Answer |
|---|---|---|
| 4 | answered | Every write needs `name` and `meaning`, a first draft's too. The door refuses one without them and names what is missing ([the schema](../../../packages/naive/src/records/content-group.schema.json)). When no list of subjects exists, the activity proposes the first few groups and a person agrees the names ([the input rules](../../../packages/naive/src/functions/capabilities/new-types.ts)) |
| 5 | answered | A proposed entry waits for a person to activate it. Until then it is not in force ([Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |
| 7 | answered | When two groups could take one article, the activity asks a person which one does ([the input rules](../../../packages/naive/src/functions/capabilities/new-types.ts)). An agent's change to an active group is held ([the rule on approved records](../../../packages/naive/src/engine/kinds/approved-edit.ts)) |
| 11 | answered | A person retires an active entry. A proposed one is dropped by code or a person, with `retire-proposed` ([Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |
| 12 | answered | Only a person fires `activate` and `retire`. Code or a person fires `create` and `retire-proposed`, and an agent's try is held ([Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |

### `data-set`

It holds one set of data: what it covers, how it was gathered, each step taken on it and where the file is. It never holds the data.

| # | State | Answer |
|---|---|---|
| 4 | answered | Every write needs `title` and `covers`, a first draft's too. The door refuses one without them and names what is missing ([the schema](../../../packages/naive/src/records/data-set.schema.json)). When a source cannot be read, the set says what was wanted and what came ([the input rules](../../../packages/naive/src/functions/capabilities/new-types.ts)) |
| 5 | answered | A proposed entry waits for a person to activate it. Until then it is not in force ([Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |
| 7 | answered | Each step says what it did and how many rows it dropped, and `file.sha256` fixes which file it is, so a wrong set can be traced ([the schema](../../../packages/naive/src/records/data-set.schema.json)). An agent's change to an active set is held ([the rule on approved records](../../../packages/naive/src/engine/kinds/approved-edit.ts)) |
| 11 | answered | A person retires an active entry. A proposed one is dropped by code or a person, with `retire-proposed` ([Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |
| 12 | answered | Only a person fires `activate` and `retire`. Code or a person fires `create` and `retire-proposed`, and an agent's try is held ([Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |

### `environmental-aspect`

It holds one thing the business does that touches the environment, how it scores and whether it matters enough to act on.

| # | State | Answer |
|---|---|---|
| 4 | answered | Every write needs `name` and `effects`, a first draft's too. The door refuses one without them and names what is missing ([the schema](../../../packages/naive/src/records/environmental-aspect.schema.json)). When the facts allow only a guess, the entry is proposed without scores and a person is asked for them ([the input rules](../../../packages/naive/src/functions/capabilities/new-types.ts)) |
| 5 | answered | A proposed entry waits for a person to activate it. Until then it is not in force ([Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |
| 7 | answered | Each criterion has its own score, so a person can see which one is wrong and correct it ([the schema](../../../packages/naive/src/records/environmental-aspect.schema.json)). An agent's change to an active entry is held ([the rule on approved records](../../../packages/naive/src/engine/kinds/approved-edit.ts)) |
| 11 | answered | A person retires an active entry. A proposed one is dropped by code or a person, with `retire-proposed` ([Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |
| 12 | answered | Only a person fires `activate` and `retire`. Code or a person fires `create` and `retire-proposed`, and an agent's try is held ([Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |

### `sustainability-topic`

It holds one subject on which the business answers for what it does to people or the environment, and whether it is material.

| # | State | Answer |
|---|---|---|
| 4 | answered | Every write needs `name`, a first draft's too. The door refuses one without them and names what is missing ([the schema](../../../packages/naive/src/records/sustainability-topic.schema.json)). When no duty is known, the topic is proposed only if the business has an effect on it ([the input rules](../../../packages/naive/src/functions/capabilities/new-types.ts)) |
| 5 | answered | A proposed entry waits for a person to activate it. Until then it is not in force ([Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |
| 7 | answered | `reason` says why a topic is material or is not, so a person can judge it ([the schema](../../../packages/naive/src/records/sustainability-topic.schema.json)). An agent's change to an active topic is held ([the rule on approved records](../../../packages/naive/src/engine/kinds/approved-edit.ts)) |
| 11 | answered | A person retires an active entry. A proposed one is dropped by code or a person, with `retire-proposed` ([Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |
| 12 | answered | Only a person fires `activate` and `retire`. Code or a person fires `create` and `retire-proposed`, and an agent's try is held ([Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |

### `emergency-plan`

It holds what people do at one place when something puts them in danger: who takes charge, the steps, the way out and the help to call.

| # | State | Answer |
|---|---|---|
| 4 | answered | Every write needs `place`, `emergencies`, `in_charge` and `steps`, a first draft's too. The door refuses one without them and names what is missing ([the schema](../../../packages/naive/src/records/emergency-plan.schema.json)). When nobody is named to take charge, no plan is put forward and the person who runs the place is asked ([the input rules](../../../packages/naive/src/functions/capabilities/new-types.ts)) |
| 5 | answered | A plan in review waits for a person to approve it. It stays in review and is not the plan in force ([Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla)) |
| 7 | answered | A wrong draft goes back from review with `revise`. An agent's change to an approved plan is held, and a person replaces the plan with `supersede` ([Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla), [the rule on approved records](../../../packages/naive/src/engine/kinds/approved-edit.ts)) |
| 10 | answered | Rules 1 and 2, for two plans of one `place`: both are kept, the first counts and a person is asked which stands. A new version names the plan it replaces, and the old one stays in force until the new one is approved ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)). Two writers of one plan are the same case as for the other nine kinds ([the router](../../../packages/naive/src/router/router.ts)) |
| 11 | answered | A person retires a draft or an approved plan. A plan in review goes back to draft first ([Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla)) |
| 12 | answered | Only a person fires `approve`, `supersede` and `retire`. Code or a person fires `create`, `submit` and `revise`, and an agent's try is held ([Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla)) |

### `ehs-event`

It holds one injury, illness, spill, near miss or unsafe condition: what happened, how many were harmed and whether an authority must be told.

| # | State | Answer |
|---|---|---|
| 4 | answered | It starts at `open`, which is no draft. The first write needs only `kind`, `happened_on`, `place` and `what_happened`, so an event is on record at once ([the schema](../../../packages/naive/src/records/ehs-event.schema.json)). The rest is asked for after that ([the input rules](../../../packages/naive/src/functions/capabilities/new-types.ts)) |
| 5 | open | It stays open or in progress until a person works it, and time never closes it ([Case.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla)). Reminding a person before `report.due_at`, which can be hours away, is not built (owner F-master) |
| 7 | answered | A person reopens a resolved event when the resolution did not hold. A closed one stays closed ([Case.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla)). When two accounts disagree, the record says only what both hold ([the input rules](../../../packages/naive/src/functions/capabilities/new-types.ts)) |
| 9 | answered | The record stays in the box. Telling an authority is no act of this kind: `report.reported_at` only says when a person told it ([the schema](../../../packages/naive/src/records/ehs-event.schema.json)). An authority that was told of an event that did not happen is told again ([the input rules](../../../packages/naive/src/functions/capabilities/new-types.ts)) |
| 11 | answered | A person withdraws an event that is open or in progress. A resolved one is reopened first ([Case.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla)) |
| 12 | open | Only a person fires `start`, `resolve`, `reopen`, `close` and `withdraw`. Code or a person fires `create`, and an agent's try is held ([Case.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla)). Keeping the people listed on one event from others who may read events is not built (owner F-master): a right to read covers the whole record type |

### `process-improvement`

It holds one improvement of one process, from the chance somebody saw to the proof that it worked or was put back.

| # | State | Answer |
|---|---|---|
| 4 | answered | Every write needs `title`, `process` and `problem`, a first draft's too. The door refuses one without them and names what is missing ([the schema](../../../packages/naive/src/records/process-improvement.schema.json)). With no process written down there is nothing to improve, so the activity waits for it ([the input rules](../../../packages/naive/src/functions/capabilities/new-types.ts)) |
| 5 | open | A proposed improvement waits for a person to apply it, and until then nothing in the work changes ([Improvement.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Improvement.tla)). When a person turns it down, `decision` names the decision, and the record stays `proposed`: an event that ends it is not built (owner F-master) |
| 6 | open | A second `measure` leaves the state at `measured`, so the door passes an ordinary write and records no event ([the record door](../../../packages/naive/src/engine/kinds/record-kind.ts)). Counting how often a change was measured is not built (owner F-master) |
| 7 | answered | A change that made things worse is put back, from `applied` or from `measured`. Nothing is kept that was not measured first ([Improvement.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Improvement.tla), `KeptWasMeasured`) |
| 8 | open | A move is one write and asks no model ([the router](../../../packages/naive/src/router/router.ts)). An improvement that is applied and never measured stays `applied`, because a deadline on `judge_on` is not built (owner F-master) |
| 11 | answered | A change stopped part way is reverted from `applied` or `measured` ([Improvement.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Improvement.tla)) |
| 12 | answered | Only a person fires `apply` and `keep`. Code or a person fires `create`, `measure` and `revert`, and an agent's try is held ([Improvement.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Improvement.tla)) |
