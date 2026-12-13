# The interface: decision queue, batches and plan view

Date: Sunday, Dec 13, 2026. Status: proposed, revised with Torian's decisions of Dec 13. Scope: Discovery and Validation. This page changes nothing in the repo. It builds on [PHASES_RAW_SOURCES_AND_OWNERSHIP_2026-12-13.md](PHASES_RAW_SOURCES_AND_OWNERSHIP_2026-12-13.md), merged as PR #555. Diagram: [DECISION_QUEUE_INTERFACE_2026-12-13.png](DECISION_QUEUE_INTERFACE_2026-12-13.png), source [DECISION_QUEUE_INTERFACE_2026-12-13.mmd](DECISION_QUEUE_INTERFACE_2026-12-13.mmd). Paths are relative to the repository root at 6ad9157. The diagram files use this page's dated name. Paths that do not exist yet are marked (new).

## Summary

- The primary GUI is a decision queue. Chat is a secondary side panel for open-ended work, and it can start workflows.
- A decision is a person-input step that the graph's frontier is waiting on. It is derived from the graph, never listed by hand. Each answer is a raw source.
- Every person step declares a required `input`: approve, choose, write or upload. The decision kind is the pair (workflow, step).
- Decisions are grouped into batches over the whole plan, in dependency order, capped at about 10 minutes of estimated effort. Batches form their own graph, and each is locked, ready or done.
- The queue ranks deadline batches first, then the critical path to the nearest gate, then how many downstream workflows a batch unblocks. There are no hand-set priorities. This ranking replaces the old weighted queue.
- Hosted Naive works in the background. It notifies the person while the app is closed for four events only, through the one delivery channel the founder picked. An inactive initiative is suspended, not deactivated.

![Queue, batches, plan view, background runner, the notification port with one channel, and suspension](DECISION_QUEUE_INTERFACE_2026-12-13.png)

## 1. Terms

| Term | Meaning here | Do not confuse with |
|---|---|---|
| Decision | One person-input step the frontier waits on. | The existing `decision-record` (a decision a venture has to make, in a `decisions/` folder, EE-054). That record is today's wait point for a person's step. See section 3. |
| Decision kind | The pair (workflow, step) that asked. Effort medians and acceptance rates are measured per decision kind. | Input kind. |
| Input kind | How the person answers one step: approve, choose, write or upload. Declared on the step. | Decision kind. |
| Frontier | The steps whose inputs are ready and that have not run. | The ready set of `packages/apqc-scaffold/engine/graph.ts`, which lists processes. |
| Batch | A group of decisions answered in one sitting of about 10 minutes. | A parallel step group in a workflow. |
| Effort | Estimated minutes a person needs to answer. | A time constraint. |
| Time constraint | A deadline or a free calendar slot, taken from raw-source events. | Effort. |
| Session | One sitting in which the person answers one batch. | A login session. |
| Notification port | The one interface Naive sends a notification through. | A delivery channel. |
| Delivery channel | One adapter behind the notification port, such as the Naive app, email or Slack. | A raw source. A broken channel is reported the same way as a broken source. |
| Suspension | Scheduled workflows and source syncing stop for one initiative. Records and the event log stay. | Deactivation. |

## 2. The GUI

Torian's rule is to build a GUI only when work needs agents running while the laptop is closed, share links or hosted pages for outsiders, teams on one venture, or backups, the fund, or cross-founder network data ([OBSERVED_VENTURES_2026-11-26.md](OBSERVED_VENTURES_2026-11-26.md)). Hosted Naive and its notifications meet the first condition, so a GUI is allowed here.

Two screens and one panel:

1. The decision queue is the first screen. It lists ready batches in rank order, with the batch the free calendar slot suggests at the top. The person clicks a batch to start a session. It is the only place an answer to a decision is taken (section 9).
2. The plan view is the second screen (section 8).
3. The chat side panel is for open-ended work: what the founder wants that the graph has not asked for. The queue covers what the graph needs. The panel can start workflows. A workflow started from chat runs through the same processes as any other run, and everything said or started there is recorded in the same event log. What the person says is a person input, captured as a raw source by a process step, as in #555. If a chat-started workflow reaches a person step, that decision appears in the queue like any other.

A session shows the batch's decisions in dependency order. Each decision shows its question, the recommendation with what it cites, and the answer control for its input kind. When the batch ends, the workflows between batches run in the background, and the locked batches are regrouped.

The repo has no such GUI today. `packages/naive/src/interfaces/operator-console/README.md` says the console "is not built". `site/app/workspace` serves the documentation pages.

## 3. Decisions come from the frontier

The 400 workflows hold 450 steps with `engine: "person"` (`packages/naive/src/records/function-workflow.schema.json` lists the four engines: code, judge, generate, person). A person's step already waits for the person: `packages/naive/src/engine/workflow-wait.ts` files one decision for the step, keyed by run and step, and suspends the run on a `DurableDeferred` until a person answers.

The queue is the set of person steps that are waiting, or that will wait because a workflow on the regressed plan reaches them. Nothing is written by hand to make a decision appear.

Two rules keep the queue derived:

- The only stored facts are events: the step started waiting, the decision was shown, and the person answered. Queue, batches and ranks are computed from those events.
- A decision that no process waits on does not appear.

### The input field

Every person step declares a required `input` field with one of four values: `approve`, `choose`, `write` or `upload`. A step with `choose` also lists its `options`. Today no step declares either: none of the 450 person steps has an `options` field, and the schema's step object refuses unknown fields (`additionalProperties: false`).

The field is used three ways:

- The queue draws the control for the input kind: a confirm button, a list of options, a text box or a file picker.
- Effort starts from a default per input kind (section 6).
- Acceptance is tracked per decision kind, and input kinds group those results (section 11).

The decision kind stays the pair (workflow, step). The input kind says how the step is answered, not which step asked.

Files to change:

| Change | File |
|---|---|
| Add `input` (enum approve, choose, write, upload) and `options` to a step. Require `input` when `engine` is `person`, require `options` when `input` is `choose`, and refuse both on any other engine. Use the same `if`/`then` pattern the schema already uses for `judge`. | `packages/naive/src/records/function-workflow.schema.json` |
| Regenerate the step type from the schema. | `packages/naive/src/records/types/records.d.ts` |
| Validate the new fields. The check already fails on any schema error in a workflow (`schemaErrors("function-workflow.schema.json", w)`), so the schema rules alone make the build fail when a person step lacks `input`. Add one message that names the step, so the failure is easy to read. | `packages/naive/src/checks/check-functions.ts` |
| Add `input` and `options` to `STEP_FIELDS`, so generated JSON keeps a stable field order. | `packages/naive/src/engine/workflow-module.ts` |
| Declare `input` (and `options` for `choose`) on each of the 450 person steps. The modules are the source, and `scripts/workflow-json.ts` writes the `.json` beside each one. | `packages/naive/src/functions/<function>/workflows/<id>.ts` and `<id>.json` |

## 4. Batches

Batches are built over the whole plan, not only over the decisions that are ready now. The build walks the decisions in dependency order, so a decision never sits in an earlier batch than one it depends on.

1. Take the regressed plan for the initiative's next gate.
2. Collect every person step in it, including the ones later workflows will reach.
3. Order them by dependency.
4. Cut the order into batches. A batch closes when adding the next decision would take its estimated effort over about 10 minutes. The cap is time, not a count of decisions.

The batches form their own graph. A batch depends on another when one of its decisions depends on a decision in the other, directly or through workflows between them. Each batch is in one of three states:

| State | Meaning |
|---|---|
| locked | At least one upstream batch is not done. |
| ready | Every upstream batch is done. |
| done | The person answered every decision in it, or the batch was closed early. |

After each batch, the locked batches are regrouped, because answers can change the plan. Done batches never change. A later answer that contradicts a done batch becomes a new decision in a later batch.

A batch that is done is a fact about the event log, so it is not stored as a status field. Its state is read from the answers.

## 5. Ranking

Batches with a deadline come first, ordered by due date. The rest follow by how close they are to the nearest gate on the critical path. Ties are broken by how many downstream workflows the batch unblocks.

No priority is set by hand.

A deadline comes from a real-world raw-source event: a calendar event read through the read-only connector, a payment due date, or a Stripe trial end. A new such event re-ranks the batches.

### What the ranking replaces

The existing queue, `packages/naive/src/engine/decision-queue.ts`, ranks open decision records by a score built from impact, weight and the function's weight in the phase (`crossScore`, with `GATE_LIFT` and `MEASURE_LIFT`). It also lets a person write their own order in `operations/decision-queue.json`, whose schema is `packages/naive/src/records/decision-queue-order.schema.json`. Critical-path ranking replaces both, so both go:

| Delete or change | Path | Note |
|---|---|---|
| Delete the weighted score and the person's order | `packages/naive/src/engine/decision-queue.ts` | Not the whole file. `packages/naive/src/interfaces/folders.ts` imports `ownerOf`, `rankingContextEffect` and `VENTURE` from it to put a question in its function's folder. Keep those, or move them first. |
| Delete its test | `packages/naive/src/engine/decision-queue-test.ts` | Listed in `test.ts`. |
| Stop calling `rank` | `packages/naive/src/engine/decision-index.ts` | Imports `rank` from `decision-queue.ts` for the queue, the per-function index and the themes. |
| Delete the person's order schema | `packages/naive/src/records/decision-queue-order.schema.json` | It serves only the person's order of the old queue. |
| Delete its generator | `packages/naive/src/engine/generators/decision-queue-order.ts` | |
| Remove the record type | `packages/naive/src/records/data-model.json`, `packages/naive/src/records/routes/routes.ts`, `packages/naive/src/records/layers/operations/layer.json`, `packages/naive/src/records/types/records.d.ts` | Each names `decision-queue-order`. |
| Remove the phase weights, if nothing else reads them | `weights` in `packages/naive/src/phases/<phase>/phase.json` (discovery, validation, beachhead, scale, platform), `phaseWeights` in `packages/naive/src/phases/phases.ts` | The note on each says the decision queue ranks with them. `packages/naive/src/checks/check-phases-test.ts` tests `phaseWeights`. |

`packages/naive/src/engine/need-now.json` stays. The earlier draft called it "the pattern this ranking replaces", but it does not rank decisions. It holds priors for when each of 230 record types is needed, per phase, and many parts read it: `packages/naive/src/engine/need-now.ts`, the route table (`packages/naive/src/records/routes/routes.ts`), `packages/naive/src/checks/check-functions.ts`, `packages/naive/src/checks/check-phases.ts`, `packages/naive/src/checks/check-tools.ts` and `scripts/record-catalog.ts`. Deleting it would break them. It is listed here so the earlier wording is not carried into the build.

## 6. Effort estimate

Effort is the estimated minutes a person needs. For each decision kind, it is the measured median time from the decision being shown to being answered, taken from the timestamps in the event log. Until a kind has 5 answers, a default per input kind applies:

| Input kind | Default effort | Why |
|---|---|---|
| approve | 1 minute | The person reads a recommendation and confirms or rejects it. |
| choose | 2 minutes | The person reads a short list of options and picks one. |
| upload | 3 minutes | The person finds a file and attaches it. |
| write | 5 minutes | The person composes an answer in their own words. |

The median replaces the default once the kind has 5 answers. Five is enough for a median that one outlier cannot move far.

These are starting values to be measured on Torian's ventures.

Effort and time constraints are different. Effort sizes a batch. A deadline orders batches, and a free calendar slot decides which batch is offered.

The person has a free slot when the calendar, read read-only, shows an open stretch. The offered batch is the highest-ranked ready batch whose estimated effort fits in that slot. The person can still pick another ready batch.

## 7. Effort versus time, in one table

| | Effort | Time constraint |
|---|---|---|
| Source | measured answer times, or the per-input-kind default | calendar, payment and trial events |
| Used for | size of a batch | order of batches, and which batch is offered |
| Changes when | more answers arrive | a new deadline or slot event arrives |

## 8. Plan view

The plan view draws goal regression for the current initiative's next gate. It shows the goal condition, the required records and documents, the workflows that produce them, and the batch chain. Each node is done, ready or blocked.

For Validation, the goal condition has four records: `validation-solution`, `validation-pricing`, `validation-product-market-fit` and `validation-tracking-plan` (new), grouped by subphase as #555 sets out. Beachhead, Scale and Platform appear as collapsed placeholders until their goal conditions are defined.

Nothing in the plan view is stored. It is the same graph query that builds the queue.

## 9. Notifications

Naive is hosted (`NAIVE_RUNTIME=hosted`, `packages/naive/src/core/runtime.ts`) and runs in the background. While the app is closed it sends a notification for four events only:

| Event | Sent when | Names |
|---|---|---|
| Deadline batch at risk | A batch with a deadline is due within 3 days and cannot be answered in time at its estimated effort and rank | the batch's deadline record |
| Gate ready | Every goal record is done and the gate decision is waiting | the gate |
| Source broken | A source fails with a typed error (`SourceUnavailable`) and work is blocked, or the chosen delivery channel fails | the source or channel, and the blocked record |
| Suspension coming | The one notice, 7 days before an initiative is suspended | the initiative |

Everything else waits in the queue.

### Delivery channels

Naive defines one notification port (new). Each delivery channel is an adapter behind it:

| Channel | Ownership |
|---|---|
| Naive's own app: in-app and phone push | owned, and the default |
| Email (Resend), SMS, WhatsApp, Slack, Telegram, the founder's harness | bring your own |

Each founder picks exactly one channel, and every notification goes only there. There is no fallback chain and no duplicate send, so the same prompt never reaches the person twice.

A notification is a pointer, not an answer surface. It links to the record or gate it names, and the answer is taken only in Naive's decision queue. There is one place a decision is recorded, so two answers to the same prompt cannot happen.

If the chosen channel fails, the app shows it as a broken source, the same as any other source. Every send is logged as an event in the event log, with its channel, time and outcome.

The port and its adapters are not built. They would live in (new) `packages/naive/src/notifications/`, with one file per adapter.

## 10. Suspension

The unit is the initiative. Scheduled workflows and source syncing stop. Records and the event log stay.

An initiative is inactive when, for 30 days, there is both no person input and no external raw-source activity: no payments, no usage events, no customer email. One notice goes out 7 days before it is suspended, at day 23. This is a starting value to be measured.

A venture's state is derived from its initiatives. It is suspended when all of them are suspended.

A suspended initiative resumes only when the person says so. That resume is a person-input raw-source event, recorded like any other person input. Opening the app does not resume it.

## 11. Recommendations

The process that waits on a decision writes its recommendation, citing the records and sources it used. The answer is one raw-source event that holds the recommendation and the choice, marked accepted or changed.

The acceptance rate is measured per decision kind from those events. Starting values, to be measured:

| Rate | Rule | Why |
|---|---|---|
| High | at least 90% accepted, over at least 20 answers | At 20 answers, 90% means at most 2 changes, so the rate is not moved much by one or two unusual answers. |
| Low | 50% or less accepted, over at least 10 answers | Half or more of the recommendations were changed, which is enough to show the recommendation needs work. |

A kind with a high acceptance rate may become automatic, with undo. That needs a gate-style founder approval, recorded as a person-input event, before it starts. A kind with a low acceptance rate flags its recommendation for work. Only a person answers a decision today (`workflow-wait.ts`), so automatic answering also needs a change there.

## 12. Running between batches while the app is closed

What the code does today, read at 6ad9157:

- `packages/naive/src/engine/due.ts` says which function workflows are due and why, from each workflow's `trigger` (intake, schedule, event or request), the run log and the provenance log. It starts nothing.
- `packages/naive/src/engine/loop.ts` starts due workflows as far as the loop mode allows. The default mode is `manual`, which starts nothing; `ask` files a decision per due occurrence; `auto` starts the workflow through the observed runner.
- The loop runs only when something calls it. `naive loop tick` runs once. `naive loop watch` ticks every 15 minutes by default, inside one Node process, until that process is stopped. Its journal, `.naive/loop-watch.json` (`packages/naive/src/engine/loop-journal.ts`), lets a restarted watch keep its place, but nothing restarts it.
- The loop's starter runs `workflow-run.ts` without `--wait`, so a person's step is skipped for a person instead of held on a wait point.
- Nothing in the repo schedules the loop. `site/vercel.json` has no cron entry, and no GitHub workflow runs it.

So today the loop and the due check cannot run workflows between batches while the app is closed. They run only while a process someone started is alive.

A hosted scheduler is not built. It would live in (new) `packages/naive/src/engine/scheduler.ts`, beside `loop.ts`. The host calls it on an interval, and it runs one `tick` per active initiative, skipping suspended ones. It would need two changes in `loop.ts`: run hosted initiatives in `auto` unless a person set another mode, and pass `--wait`, so a person's step waits and appears in the queue. Where the host's timer itself runs is a hosting choice and is not decided here. `durable.engine` postgres (`packages/naive/src/core/effect/durable.ts`) gives durable runs on a host, but no timer.

## 13. Five-step algorithm

| Step | Result |
|---|---|
| 1. Question the requirements | A stored queue, batch or rank record is not needed, because each is a query over the event log. A per-person order is not needed, because the ranking is derived, so the old person's order goes with the old queue. The chat panel needs no new capture path, because person input is already a raw source, and a workflow it starts is an ordinary run. Notifications need no new list of kinds, because there are exactly four, and no fallback logic, because each founder has one channel. The existing loop and due check cannot run between batches while the app is closed (section 12), so a hosted scheduler is needed. |
| 2. Delete | The design adds no ranking table, no priority field and no batch status field. The old weighted score in `packages/naive/src/engine/decision-queue.ts`, the person's order and `packages/naive/src/records/decision-queue-order.schema.json` are deleted (section 5). `need-now.json` stays, because it ranks records, not decisions, and many checks read it. |
| 3. Simplify | One new folder for the derived views, and one for the notification port. One raw-source event for an answer, holding recommendation and choice. One `input` field per person step, declared once in the workflow. Batches are cut by time, so there is no batch-size setting. One delivery channel per founder, and answers only in the queue. Suspension is one rule over two kinds of activity, and resume is one person-input event. |
| 4. Accelerate | The derived views do not depend on the GUI. The queue, batches and ranking can be built and tested from the event log before any screen exists. Torian validates by running Naive on his own ventures before any GUI is built, so the first checks are command-line reads, and those runs also measure the starting values in sections 6, 9, 10 and 11. |
| 5. Automate | The frontier, batches, ranks and effort medians are recomputed after each batch. Acceptance rate per kind is a fold over answer events. Suspension is a check on the last activity time of each initiative. The hosted scheduler (new) ticks the loop for each active initiative, and the build check fails when a person step lacks `input`. |

## 14. Proposed files and order

This is a sketch of the order, not a plan to run. Every new path is marked (new). The design waits for #555's event log (`packages/naive/src/source-events/`, new in #555, not built).

| Step | Change | Files |
|---|---|---|
| 1 | The required `input` field on person steps, and the build check. | change `packages/naive/src/records/function-workflow.schema.json`, `packages/naive/src/records/types/records.d.ts`, `packages/naive/src/checks/check-functions.ts`, `packages/naive/src/engine/workflow-module.ts`, and the workflow modules and JSON under `packages/naive/src/functions/` |
| 2 | Frontier decisions from the graph and the waiting person steps. | add (new, not built) `packages/naive/src/interface-views/frontier.ts` |
| 3 | Batches, effort estimate and ranking. | add (new, not built) `packages/naive/src/interface-views/batches.ts`, `effort.ts`, `ranking.ts` |
| 4 | Remove the old weighted queue and the person's order. | see section 5 |
| 5 | Plan view query. | add (new, not built) `packages/naive/src/interface-views/plan.ts` |
| 6 | Notifications, the notification port and suspension, as derived checks. | add (new, not built) `packages/naive/src/interface-views/notifications.ts`, `suspension.ts`, and (new, not built) `packages/naive/src/notifications/` |
| 7 | The hosted scheduler. | add (new, not built) `packages/naive/src/engine/scheduler.ts`; change `packages/naive/src/engine/loop.ts` |
| 8 | The GUI, after the views have run on Torian's ventures. | not placed yet |

Each step ends with a test that reads a labeled event log and checks the computed queue, batches, ranks or notices.

## 15. Decisions that close the open items

All decided by Torian on Dec 13, 2026, except the tuning numbers, which he asked me to set.

| Earlier open item | Decision |
|---|---|
| 1. Decision kind and input kind | Decision kind is (workflow, step). Every person step declares a required `input`: approve, choose, write or upload, with `options` for `choose`. The build fails if any of the 450 person steps lacks it (section 3). |
| 2. Default effort and when the median takes over | approve 1, choose 2, upload 3, write 5 minutes. The median replaces the default after 5 answers for the kind (section 6). Starting values. |
| 3. Acceptance thresholds and approving automatic-with-undo | High: 90% or more over at least 20 answers. Low: 50% or less over at least 10 answers. Automatic-with-undo starts only after a gate-style founder approval recorded as a person-input event (section 11). Starting values. |
| 4. Lead times | A deadline batch is at risk from 3 days before its deadline. The suspension notice goes out 7 days before suspension (sections 9 and 10). Starting values. |
| 5. Notification channel and resume | One notification port with channel adapters. The Naive app is the owned default; email (Resend), SMS, WhatsApp, Slack, Telegram and the harness are bring-your-own. Each founder picks exactly one channel. Notifications point to the record or gate, and answers are taken only in the queue. Resume is a person-input raw-source event (sections 9 and 10). |
| 6. Chat starting workflows | The chat side panel can start workflows. They run through the same processes and the same event log. The queue covers what the graph needs; chat covers what the founder wants that the graph has not asked for (section 2). |
| 7. The old decision queue | Removed. Critical-path ranking replaces the weighted score and the person's order. `need-now.json` stays, because it serves other checks (section 5). |
| 8. Running between batches while closed | Not possible today. `loop.ts` and `due.ts` run only when called, and nothing schedules them. A hosted scheduler (new, not built) `packages/naive/src/engine/scheduler.ts` would call one tick per active initiative (section 12). |
