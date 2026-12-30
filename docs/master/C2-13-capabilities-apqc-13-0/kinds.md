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
| `process` | Process | 13.1 (13.1.1 to 13.1.5) | 13.1 | [process.json](kinds/process.json) |
| `postmortem` | Postmortem | 13.3.3 | 13.3 | [postmortem.json](kinds/postmortem.json) |

Nine of them came with the record types Torian agreed on 2026-12-26: every row above but `element-retirement`, `project`, `project-stakeholder-register`, `knowledge-article`, `process` and `postmortem`.
The contract of each of the nine lists the activities that write it.
Three more types came with them and are no kinds, because each record is a dated fact that is never moved: [`analysis-result`](../../../packages/naive/src/records/analysis-result.schema.json), [`content-review`](../../../packages/naive/src/records/content-review.schema.json) and [`performance-assessment`](../../../packages/naive/src/records/performance-assessment.schema.json).

Every contract gives each event one sender by the same rule:

- A program writes a draft (`cancel-draft`, `create`, `draft`, `retire-proposed`, `revise`, `submit`) after a model step whose output passed the schema check, and drops one (`drop-draft`). The sender is code.
- Every other act (`complete`, `fulfil`, `pause`) is a person's.
- Measuring an improvement and putting it back (`measure`, `revert`) are open to code, from a figure it read, and to a person.
- An event the schema gives to a person stays a person's.

The code holds this too: none of these kinds has an event open to `anyone` in the resolved tables of [`blocks.ts`](../../../packages/naive/src/engine/kinds/blocks.ts), so an agent's own attempt is held.

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code before that was narrowed.

| Model | Design config | Bug config |
|---|---|---|
| [Case](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla) | Case-design.cfg holds | Case-anyone.cfg breaks AgentNeverMoves |
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [Improvement](../D2-element-and-record-type-modules-in-effect/models/record-types/Improvement.tla) | Improvement-design.cfg holds | Improvement-anyone.cfg breaks AgentNeverMoves |
| [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla) | Program-design.cfg holds | Program-anyone.cfg breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla) | Request-design.cfg holds | Request-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person) and AbsorbingStays, and those of the shared shapes hold SystemOnly.

The owner and writer columns of `project`, `knowledge-article`, `process`, `postmortem` and `project-stakeholder-register`, and the owner of `benchmark-comparison`, are older than the writers their activities name now, which sit in several process groups. The placement rule gives the venture for `project`, which IT's 8.2.2 writes too, and for `knowledge-article`, which Customer Service writes too. The contracts follow ([Open work](README.md#open-work)).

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

It names one metric that code reads (for Naive's own engineering, the cycle times the ship steward measures). It also names the day the result is judged.
The figures stay on the metric's readings.
The guard that puts back a change which did not help is condition [CP-8](README.md#conditions), and [the view](README.md#improvement-ee-346) says how far it and the two ledgers are.

## What each new kind holds

- `organizational-change`: one change to how people work: how the work goes today, how it will go, what it alters, who speaks for it and what helps or holds it back.
- `project-step`: one piece of work of one project: what is done, who does it, when it is due and which steps come first.
- `quality-characteristic`: one trait of one product or process that must stay within limits, with the metric that shows it and the controls that keep it there.
- `content-group`: one group the business sorts its content into: its agreed name, what belongs in it and where it sits among the others.
- `data-set`: one set of data: what it covers, how it was gathered, each step taken on it and where the file is. It never holds the data.
- `environmental-aspect`: one thing the business does that touches the environment, how it scores and whether it matters enough to act on.
- `emergency-plan`: what people do at one place when something puts them in danger: who takes charge, the steps, the way out and the help to call.
- `ehs-event`: one injury, illness, spill, near miss or unsafe condition: what happened, how many were harmed and whether an authority must be told.
- `process-improvement`: one improvement of one process, from the chance somebody saw to the proof that it worked or was put back.

## Gap table

The nine kinds of 2026-12-26 are record types with a lifecycle, so [the shared table](../README.md#shared-gap-table-for-record-types) answers for them. Row 10 is each kind's own, under [the view's gap tables](README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | [the shared table](../README.md#shared-gap-table-for-record-types), row 1 |
| 2 | answered | [the shared table](../README.md#shared-gap-table-for-record-types), row 2 |
| 3 | answered | [the shared table](../README.md#shared-gap-table-for-record-types), row 3 |
| 4 | answered | [the shared table](../README.md#shared-gap-table-for-record-types), row 4. What an activity does when something it needs is missing, poor, changed or taken back is in [the input rules](../../../packages/naive/src/functions/capabilities/new-types.ts) |
| 5 | answered | [the shared table](../README.md#shared-gap-table-for-record-types), row 5 |
| 6 | answered | [the shared table](../README.md#shared-gap-table-for-record-types), row 6 |
| 7 | answered | [the shared table](../README.md#shared-gap-table-for-record-types), row 7. In the model, nothing is kept that was not measured first, and a measured improvement can be put back ([Improvement.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Improvement.tla), `KeptWasMeasured`) |
| 8 | answered | [the shared table](../README.md#shared-gap-table-for-record-types), row 8 |
| 9 | answered | [the shared table](../README.md#shared-gap-table-for-record-types), row 9 |
| 10 | answered | [The rule each kind names](README.md#gap-table) |
| 11 | answered | [the shared table](../README.md#shared-gap-table-for-record-types), row 11 |
| 12 | answered | [the shared table](../README.md#shared-gap-table-for-record-types), row 12 |
