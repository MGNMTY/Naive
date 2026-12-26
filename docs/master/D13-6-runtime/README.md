# D13.6 The hosted Naive platform: the runtime layer

Up: [The hosted Naive platform](../D13-hosted-platform/README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Layer: one part of the hosted Naive platform, and what passes between it and the others |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | test: each of the 91 [requirements](requirements.md) names what it rests on, and is proved by a run, never by a page (EE-558) |
| Evidence | runs of 2026-12-26 on a local Postgres, under [what was found](#what-was-found-by-running-it). Nothing ran on Neon |
| Encoded as schema | no |
| Implemented | in part. Of 91 requirements, 57 held, 11 held only against a stand-in, 6 failed and 17 had no test. This was counted on 2026-12-26 on a local checkout that also held the open pull requests, so main alone holds fewer. The rest is not built |
| Fold pass | new 2026-12-26. Torian has not verified it. What he decided is marked under [decisions](#decisions), and everything else is proposed |
| Sources | Torian 2026-12-25 21:14Z (every layer, every aspect, down to the plumbing), 21:38Z (the go), 2026-12-26 07:36Z (bring the layers into the master design) |
| Serves | FD2 |

## What it is

This layer does the work, one step after another, and remembers which steps are done. It is Effect's workflow engine, and it keeps its memory in the business's own Postgres, in a schema of its own. When a program stops, the next one reads those rows and goes on. The records say what is true of the business. The runtime's rows, called the journal, say only how far a piece of work has come. [Programs](../B15-programs/README.md) says what a run is.

**How to read it.** A sentence of this view is settled only where [decisions](#decisions) names the record or the message that settled it. All the rest is a proposal that was tried, and Torian may change it.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder | Work that takes days is finished, or ends with a reason they can act on. |
| Guest | Gets one mail, also when a program died in the middle of sending it. |
| Whoever keeps the Naive platform running | Work that waits costs no program and no connection. |

## Context

One of the 15 layers of [the hosted Naive platform](../D13-hosted-platform/README.md). An arrow says which layer hands something to which. What passes is under [relationships](#relationships).

```mermaid
flowchart LR
  me["Runtime"]
  work_catalogue["Work catalogue"] --> me
  order["Order"] --> me
  state["State"] --> me
  identity["Identity"] --> me
  screens["Screens"] --> me
  harness["Harness"] --> me
  me --> outside_tools["Outside tools"]
  me --> traces["Traces"]
  me --> records["Records"]
  me --> model["Model"]
  me --> web_search["Web search"]
```

## Black box

What the layer gives, and what it needs from others. The codes are those of [the requirements](requirements.md).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | Work that takes days is finished, whatever happens to the programs that do it. (RUN-1) | What to do, from the [order layer](../D13-2-order/README.md) and the inputs of each step. |
| Function | A step that is done is never done again, and what it gave is there for the next program. (RUN-5) | What each step needs, from the [records layer](../D13-7-records/README.md). |
| Authority | Whoever may not read what a run reads sees nothing of the run. (RUN-12) | The rights the starter gave, from the [identity layer](../D13-8-identity/README.md). |
| Behavior | A run is open, waiting or over, and a person can stop it from any state but the last. (RUN-15) | A person's answer, a tool's answer or the clock. |
| Structure | One piece of work is one run, named after what it is about, so that starting it three times is one run. (RUN-22) | A name for the piece of work. |
| Derivation | Whether a step may start is worked out from its inputs, and nobody writes an order by hand. (RUN-26) | The state of each input. |
| Effects | A step that touches the outside world names the act with a key that is the same each time the step runs. (RUN-29) | A connection, from the [outside tools layer](../D13-11-outside-tools/README.md). |
| Observation | The founder can see each run: what it is for, what it waits on and since when. (RUN-30) | The spans of the [traces layer](../D13-15-traces/README.md). |

## White box

How each aspect is met. A binding of "none" gives the reason why no code on main stands there on 2026-12-26.

| Aspect | How | Binding |
|---|---|---|
| Purpose | Each run is a durable workflow that any program can carry on. | `repos/effect/packages/effect/src/workflow/Workflow.ts` |
| Function | Each step is an activity whose result is kept in the journal. | `repos/effect/packages/effect/src/workflow/Activity.ts` |
| Authority | The journal is in a schema that the role reading the records cannot open. | none: the journal in Postgres waits on pull request 1709 |
| Behavior | The run node is open, waiting or over. An answer ends a durable wait, and the first one counts. | `repos/effect/packages/effect/src/workflow/DurableDeferred.ts` |
| Structure | One run for one piece of work, pinned to the version it began with. | `B15:workflow-run` |
| Derivation | Whether a step may start is worked out from its inputs, and what is missing is asked for by name. | `packages/naive/src/engine/program/run.ts` |
| Effects | Each act outside carries a key made from the step and what it is about. | `repos/effect/packages/effect/src/workflow/Activity.ts` |
| Observation | The open questions of a run are read from the run itself. | `packages/naive/src/engine/program/questions.ts` |

The tables, columns, guards and functions each requirement rests on are listed in [the parts](requirements.md#the-parts).

## Relationships

| From and to | What passes | Requirements |
|---|---|---|
| [work catalogue](../D13-1-work-catalogue/README.md) to runtime | the name of a run: APQC's number, the chart, and what it is about | [4](../D13-1-work-catalogue/requirements.md#work-catalogue-to-runtime) |
| [order](../D13-2-order/README.md) to runtime | steps, each named by its id in the chart and its visit; waits for a message, a person or a time; back: the end that was reached, and what is known then, in single words | [6](../D13-2-order/requirements.md#order-to-runtime) |
| [state](../D13-5-state/README.md) to runtime | how long a wait lasts, and the move that ends it | [4](../D13-5-state/requirements.md#state-to-runtime) |
| [identity](../D13-8-identity/README.md) to runtime | a key, held in the memory of the program that works, and used again at each step; the name of who speaks for the person, such as `run 1.1.2` | [10](requirements.md#identity-to-runtime) |
| [screens](../D13-9-screens/README.md) to runtime | a person's answer: the question's code, yes or no, their words, and a hash of what they saw; a wake: the run's name and nothing else; back: taken, sent back with a reason, or still working | [14](requirements.md#screens-to-runtime) |
| [harness](../D13-10-harness/README.md) to runtime | a request to start or look at a process, such as `1.1.2`; back: what waits, in words, and one link to Naive's page | [11](requirements.md#harness-to-runtime) |
| runtime to [outside tools](../D13-11-outside-tools/README.md) | a job (`mail-draft`, `mail-send`, `mail-replies`), the connection, the name of what it is about, and its words; back: the tool's own ids, or one of five errors | [17](requirements.md#runtime-to-outside-tools) |
| runtime to [traces](../D13-15-traces/README.md) | a span for each step: its name, the business and the record's id, how long it took, and whether it failed | [7](requirements.md#runtime-to-traces) |
| runtime to [records](../D13-7-records/README.md) | the same change, with `run:<run>/<step>` as its task; a finished step and the versions it read, in `task_done`; one open row in `run`, and the line it leaves when it ends | [23](../D13-7-records/requirements.md#runtime-to-records) |
| runtime to [model](../D13-12-model/README.md) | the words of a reply, without phone numbers and addresses; one of four words, the guest's own words for it, and which model said so | [9](../D13-12-model/requirements.md#runtime-to-model) |
| runtime to [web search](../D13-13-web-search/README.md) | the words to search for, and the aim; back: pages, with the words read there, or the reason there are none | [6](../D13-13-web-search/requirements.md#runtime-to-web-search) |

## One invitation, as rows of the journal

These rows are in `jobs.cluster_messages` and `jobs.cluster_replies`, after invitation `o-1` was sent and answered. All six carry the same run id, `246852ec`, which the engine makes from the business and the invitation. Starting `o-1` again gives the same id, so it is the same run.

| tag | payload: what was asked | reply: what came out |
|---|---|---|
| run | `{"business":"test-a","outreach":"o-1","connection":"google-mail-1","looks":20}` | `{"mail":"t4","replies":1}` |
| activity | `{"name":"draft","attempt":1}` | `{"covers":"69f54b66…"}` |
| deferred | `{"name":"yes"}` | nothing: what was agreed to is in `permit` |
| activity | `{"name":"send","attempt":1}` | `{"mail":"t4","thread":"t3"}` |
| activity | `{"name":"DurableClock/before look 1","attempt":1}` | nothing: the time has passed |
| activity | `{"name":"look 1","attempt":1}` | `1`: one reply |

The rows hold ids and one hash, and no address, no word of the mail and no key. A step with a reply is never done again: the next program takes the reply from its row.

While the run waits for the founder, no program runs. The rows for `run` and `draft` are there, and the row for `yes` is not.

## Runtime view: one run, three programs

```mermaid
sequenceDiagram
  participant F as Founder on Naive's page
  participant A as First program
  participant J as Journal (Postgres, jobs)
  participant P as Records (Postgres, public)
  participant B as Later programs
  participant G as Gmail through Nango
  A->>J: run o-1
  A->>G: step draft
  A->>J: draft is done, covers 69f54b66
  Note over A: stops, nothing runs
  F->>P: permit, and a row in wake, in one write (proposed)
  B->>P: which runs are to be woken?
  B->>J: yes for o-1
  B->>P: cross the row in wake off
  B->>G: step send
  alt it hears the answer
    B->>J: send is done, mail t4
  else it is killed before it hears
    Note over J: send has no reply, so it is not done
    B->>P: a new program finds call o-1/send with no end
    B->>G: did this mail leave?
    G-->>B: yes, t4
    B->>J: send is done, one mail
  end
  B->>J: look 1 is done, one reply
  B->>J: run is over
```

1. **Start.** A program asks for the run of `o-1`. The records node is `outreach/o-1`, in the state `waiting-for-yes`. If the run exists, nothing starts twice.
2. **The draft.** The step `draft` runs with the key of whoever started it. Its result is written to the journal.
3. **The wait.** The run waits for `yes`, and the program stops. A hundred such runs were left waiting at once, and none of them needs a program.
4. **The person decides.** The founder says yes on the page. Proposed: the same write leaves a row in `wake`. An AI cannot make this row, because it cannot make the `permit`.
5. **The wake.** Whatever program works next reads `wake`, wakes the run, and then crosses the row off. If it dies between the two, the run is woken again, which changes nothing, because the first answer counts.
6. **The send.** The step `send` begins a `call` in the records, and `outreach/o-1` becomes `sending`.
7. **Failure path.** The program was killed after Gmail sent the mail and before it heard so. The journal says that `send` is not done, so the next program does it again. The `call` row tells that program to look in Gmail first. It finds the mail, and one mail left.
8. **End.** `outreach/o-1` is `sent`, the reply `outreach/r-r1` is `received`, and the run is over.

## What was found by running it

Dated evidence, from runs on 2026-12-25 and 2026-12-26. A draft named here is on no branch unless a pull request is named.

Each fix below is proposed, and was tried in a draft.

| What | What happened | The fix, and what was tried |
|---|---|---|
| The founder's yes and the wake were two writes | the yes was kept, the program died, and the run slept for good | one write holds the yes and the wake. The same program was killed again, and the next one sent the mail |
| A step has no end | a step whose tool never answers held its run for good | each step names its time. The run ends with `took-too-long` |
| A step that is renamed is done again | a run began under old code, the new code had another name for the finished step, and the step ran twice | a process is a list of versions. A run ends under the one it began with, and new runs take the newest. The build refuses a released version whose steps changed |
| Finished runs stay in the journal | 8 rows stayed after one finished run | after 30 days the engine's own function clears them, and one line stays, so the run is never done a second time. A run that still waits is not touched |
| One run gives many traces | two programs and the caller gave 3 traces for one run | the trace is worked out from the run's id. Two programs give one trace |
| Nothing starts a program when a timer runs out | the run slept until somebody started a program | a schedule that opens only the business that is due: [one database for each business](../D13-7-records/README.md#one-database-for-each-business) |

One thing the fix for time limits does not settle: a mail whose send took too long may have left. The `call` row stays `calling`, and the next try looks in Gmail before it sends. That path is tried for a program that dies, and not yet for a step that ran out of time.

## Models

A TLA+ model of three programs that may die at any step, and of the mark that saves a timer, is drafted: it finds no way to lose a timer with the mark, and one without it. It is not on main, and comes with the code it describes.

## Quality

The four questions beyond "does it work", for the layer itself ([ISO/IEC 25010](ref:iso-iec-25010)). Those of each connection stand with it in [the requirements](requirements.md).

| Characteristic | Question | What must hold |
|---|---|---|
| Reliability: fault tolerance | What happens on each error? | Work that cannot be finished ends, and says why in words the founder can act on. (RUN-2) A mistake in our own code ends the run and says what broke. The run does not hang or start over. (RUN-6) A step that gets no answer is ended after a time that the step names, and the run is told `took-too-long`. (RUN-7) And 5 more in [the requirements](requirements.md#the-runtime-layer-itself). |
| Functional suitability and capacity | What happens at the edges? | Work that waits for something costs nothing while it waits: no program, no connection. (RUN-3) A step may give 1 MB, and the next program reads it whole. (RUN-8) A hundred runs start within ten seconds. (RUN-9) And 5 more in [the requirements](requirements.md#the-runtime-layer-itself). |
| Functional correctness, side by side | What if two happen at once? | A hundred invitations wait side by side, and one that goes on does not move the others. (RUN-4) Two programs that work on one run do each step once. (RUN-10) When two answers come, the first counts and the second changes nothing. (RUN-18) |
| Reliability: recoverability | What if it dies halfway? | A whole process, killed at ten moments of an answer, leaves one record each time and is finished by the next program. (RUN-11) A timer that ran out while no program ran is noticed by the next one that starts. (RUN-19) When a timer runs out and no program runs, something starts one for that business alone, and leaves every other database asleep. (RUN-20) And 2 more in [the requirements](requirements.md#the-runtime-layer-itself). |

## Standards

- None from outside. The meaning of a durable workflow is that of the vendored Effect source at the pinned version.

## Decisions

Settled:

| Point | Settled by |
|---|---|
| Effect does the work and its workflow engine remembers it, in Postgres, with no separate service | [EE-550](../../decisions/EE-550.json), [EE-546](../../decisions/EE-546.json) |
| Every step is an Effect, and programs run only at an entry point | [EE-542](../../decisions/EE-542.json) |
| A run that lacks something asks for it by name | [EE-544](../../decisions/EE-544.json) |
| A run stays on the version it began with | [run lifecycle](../B15-programs/run-lifecycle.md#81-a-run-is-pinned-to-the-program-version-it-started-on) |
| A run acts as itself, with only the rights its starter gave it at the start | Torian, 2026-12-25 22:32Z, message cmsg_01TRojivaFzywKqAKrsycdv8U9x6kYDX5euXyr4o9CQuDC |
| Each business has a database of its own, and its journal lives there | Torian, 2026-12-25 22:32Z, message cmsg_01TRojivaFzywKqAKrsycdv8U9x6kYDX5euXyr4o9CQuDC |
| A refused sign-in in the middle of a run makes the connection `failing`, and the run waits | [Reaching an outside tool](../C5-channels-activities-conversations-identity-and-con/reaching-an-outside-tool.md), part 3 |
| A guest is reminded once, if the founder said yes to it together with the invitation | [Email for a founder](../C5-channels-activities-conversations-identity-and-con/email-for-a-founder.md#5-how-an-invitation-can-end), part 5 |

Proposed, and not decided:

| Point | Recommendation |
|---|---|
| Four numbers, told to Torian on 2026-12-25 and his to change | The reminder goes after 5 days, Naive stops looking after 14, a stopped run's draft is removed unless the founder changed it, and the journal keeps a finished run for 30 days. |
| How a program that dies loses no timer | A small shared database holds when each business is next due, and a mark is written there before the work and removed after it. |
| A step that takes too long | Each step names its own time, and the run is told `took-too-long`. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the runtime layer.

| # | State | Answer |
|---|---|---|
| 1 | open | not built: versions of a process, so that an open run keeps its steps. Drafted and tried: [what was found](#what-was-found-by-running-it) |
| 2 | answered | a yes covers only what the person saw, and a question whose record changed is asked again: [screens to runtime](requirements.md#screens-to-runtime) |
| 3 | open | not built: the schedule that wakes a business whose timer ran out. Drafted and tried: [what was found](#what-was-found-by-running-it) |
| 4 | answered | what is missing is asked for by name, and the run goes on when it is there: [the runtime layer itself](requirements.md#the-runtime-layer-itself) |
| 5 | open | not built: a time limit on each step. A person may take as long as they like, and a tool may not. Drafted and tried: [what was found](#what-was-found-by-running-it) |
| 6 | answered | asked for three times it is one run, and of two answers the first counts: [the runtime layer itself](requirements.md#the-runtime-layer-itself) |
| 7 | answered | an answer that cannot stand is sent back with the reason: [screens to runtime](requirements.md#screens-to-runtime) |
| 8 | open | not built: a limit on what one run may cost, and slower calls when a tool says too many. A hundred runs start within ten seconds: [runtime to outside tools](requirements.md#runtime-to-outside-tools) |
| 9 | answered | only steps that call a tool reach outside, and each call has one key, so a step done twice sends once: [runtime to outside tools](requirements.md#runtime-to-outside-tools) |
| 10 | answered | two programs do each step once between them: [the runtime layer itself](requirements.md#the-runtime-layer-itself) |
| 11 | open | not built: a button that stops a run, and taking its draft back. The engine itself can stop one: [screens to runtime](requirements.md#screens-to-runtime) |
| 12 | open | not built: a run that acts as itself (Torian's decision of 2026-12-25 22:32Z). Today each step signs in with a person's key: [identity to runtime](requirements.md#identity-to-runtime) |

## Open work

| What | Who has it |
|---|---|
| Versions of a process, a time limit for each step, and the clearing of finished runs | the build of this layer |
| The schedule that wakes the one business whose timer ran out | the build of this layer |
| A run that acts as itself | the build of this layer |
| A button that stops a run and takes its draft back | the [screens layer](../D13-9-screens/README.md) |
| A limit on what one run may cost | [Programs](../B15-programs/README.md) |
