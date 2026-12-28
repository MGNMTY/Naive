# B8 Inputs: what a run lacks, and how it reaches a person

Up: [B8 Inputs](README.md)

State: decided by [EE-544](../../decisions/EE-544.json) on 2026-12-25. Twenty of the twenty-two rules in part 3 run. [One test](../../../packages/naive/src/interfaces/tests/process-lacks-test.ts), which starts the real process, holds twelve of them, and [another](../../../packages/naive/src/engine/program/looked-at-test.ts) holds RL-15. RL-15 came after EE-544, with the build `looked-at`. A [third](../../../packages/naive/src/engine/program/there-but-lacks-test.ts) holds RL-16 to RL-18, and a [fourth](../../../packages/naive/src/engine/program/way-through-test.ts) RL-19 to RL-22. They came with [EE-651](../../decisions/EE-651.json). RL-2 and RL-9 are not built, and neither is the reminder of RL-13. Part 1 says what ran before.

A run can lack two things: a record it reads, or a tool it calls. This page says what happens then, which of them reach a person, where the question shows, and how the run goes on.

## 1. What ran before

Strategy's first process, "Assess the external environment", was started on an empty business on 2026-12-25, with the code of commit db3f61291d.

| Started with | What the founder saw | What is wrong |
|---|---|---|
| no records, no model | one line naming both reasons, "Nothing was started" | nothing waits, so there is no question to answer |
| no records, a model named | the missing record types, each with a command that takes a hand-written JSON file | no request was written, no question was open, and the run was logged as failed |
| test records for the problem and the customer, and a wrong key | "stopped part way", with the model's web address and the number 401 | the run crashed, nothing waits, and the founder is not told to fix the key |
| `naive blocked`, after the second run | "nothing is missing" | the problem and the customer are missing |

Three parts were there already and are used as they are. `naive process` and the process tool a harness calls show every open question in the founder's own terminal or conversation. `importRecord` writes one request for each missing type ([section 4.1](README.md#41-import-fail-and-request-rules-decided-2026-12-14-1311z-to-1316z)). The tool lock compares a role's tools with the business's connections ([what a role needs from outside](../B14-operators/capability-need.md)), and it judges no process yet, because no element names its role.

## 2. Which of them reach a person

| What is lacking | What Naive does |
|---|---|
| a record whose maker can begin | starts the maker itself, and asks nobody |
| a record whose maker waits on something else | follows that wait, and asks only about where it ends |
| a record in a circle: its maker waits, directly or through others, on the record itself | asks the founder to state it |
| a record elements only add to and none creates, or one only a person may give | asks that person |
| a record that is there and lacks something the work needs | asks a person for just that part (RL-16) |
| a record type nobody owns or writes | raises a need ([B5](../B5-needs-amendments-and-the-membership-test/README.md)), and the question says so |
| a tool that is not usable | asks the founder, with the exact reason |

Strategy's first process meets three of these rows. It reads the problem and the customer. The next process, "Survey market and determine customer needs and wants", only adds to the problem, needs both before it starts, and itself waits for the first process, so neither can go first. The founder is asked for the customer and the problem. No element creates the industry record either, so the founder is asked which industry it is. Interviews are held by people, so the founder is asked for those too, and may say there are none yet.

A circle between elements that need each other's records is no longer refused before anything runs. The static check lists each circle and the records a person is asked for, and fails only on a circle in which no record may be stated by a person.

A tool is not usable for one of five reasons, and the question names which:

1. **Not built.** Naive has no code that calls this kind of tool.
2. **Not chosen.** The business has named none.
3. **Not signed in.** One is named and holds no working key.
4. **Refused.** The far side turned the call down, with its own words.
5. **Not answering.** Calls to it fail or run out of time.

Web search is Naive's own tool, on Exa unless the founder chose another service. When our Exa is down, Naive's staff are asked, and the founder is told there is nothing to do. When the service they chose is down, they are asked ([searching the web](../B15-programs/searching-the-web.md#2-who-searches), EE-547).

## 3. Rules

Each rule becomes one test, which starts the real process on a real business folder with the real tools. A stand-in answer is never the proof of a rule about failing.

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| RL-1 | If a run stops on a record that is missing, then one request for that type is open and names every element that waits. | code predicate, model invariant `OneQuestion` | [`process-lacks-test.ts`](../../../packages/naive/src/interfaces/tests/process-lacks-test.ts) |
| RL-2 | If a maker can begin, then Naive starts it and nobody is asked. | model invariant `AskedOnlyWhenNeeded` | `none: not built` |
| RL-3 | If a missing record is in a circle, or no element makes it, then a person is asked for it. | model property `Finishes` | [`process-lacks-test.ts`](../../../packages/naive/src/interfaces/tests/process-lacks-test.ts) |
| RL-4 | If a question about a record is open, then it shows in the terminal and in the harness in the same words: what is missing, who waits, and each field in plain words. | code predicate | [`process-lacks-test.ts`](../../../packages/naive/src/interfaces/tests/process-lacks-test.ts) |
| RL-5 | If a person answers in those places, then the record is written as theirs, the request closes and the run goes on without being started again. | model property `Finishes` | [`process-lacks-test.ts`](../../../packages/naive/src/interfaces/tests/process-lacks-test.ts) |
| RL-6 | If an agent answers, then it is refused. | model invariant `OnlyAPersonAnswers` | [`process-lacks-test.ts`](../../../packages/naive/src/interfaces/tests/process-lacks-test.ts) |
| RL-7 | If a run waits, then it is logged as waiting on what it lacks, never as failed or done. | code predicate | [`process-lacks-test.ts`](../../../packages/naive/src/interfaces/tests/process-lacks-test.ts) |
| RL-8 | If a record is missing, then `naive blocked` names it. | code predicate | [`process-lacks-test.ts`](../../../packages/naive/src/interfaces/tests/process-lacks-test.ts) |
| RL-9 | If a task calls out, then it declares its tool, and a static check refuses one that does not. | code predicate | `none: not built` |
| RL-10 | If a task's tool is not usable, then the task does not begin, the tasks that do not need it go on, and the question gives one of the five reasons. | code predicate | [`process-lacks-test.ts`](../../../packages/naive/src/interfaces/tests/process-lacks-test.ts) |
| RL-11 | If a call goes out, then its tool was read as usable right before it. | model invariant `CallsWithATool` | [`process-lacks-test.ts`](../../../packages/naive/src/interfaces/tests/process-lacks-test.ts) |
| RL-12 | If the far side refuses or does not answer, then the run stops on that tool and asks, and the call is not repeated until something changes. | code predicate | [`process-lacks-test.ts`](../../../packages/naive/src/interfaces/tests/process-lacks-test.ts) |
| RL-13 | If a person says they do not have it yet, then the question stays open without being put again before its reminder, and what does not need it goes on. | code predicate | [`process-lacks-test.ts`](../../../packages/naive/src/interfaces/tests/process-lacks-test.ts) |
| RL-14 | If a question or a log line names a tool's reason, then it holds no key and no part of one. | code predicate | [`process-lacks-test.ts`](../../../packages/naive/src/interfaces/tests/process-lacks-test.ts) |
| RL-15 | If a person is asked for a record, then the question also names each field the waiting work stops at, with what it waits for in its own words, and an answer that would leave the work waiting is sent back once with the reason, before anything is written. The same answer again is taken as it is. | code predicate | [`looked-at-test.ts`](../../../packages/naive/src/engine/program/looked-at-test.ts) |
| RL-16 | If a record is there and lacks what the waiting work needs, then a person is asked for just that part. The question names the record and shows a value that is filled in already, and only the answer changes it. | code predicate | [`there-but-lacks-test.ts`](../../../packages/naive/src/engine/program/there-but-lacks-test.ts) |
| RL-17 | If several records could do, then the one that lacks the least is asked about. If none could and no process can make another, then a person is asked for one more. | code predicate | [`there-but-lacks-test.ts`](../../../packages/naive/src/engine/program/there-but-lacks-test.ts) |
| RL-18 | If a later step of the same process sets the field, a change to the record waits for a yes, or a person stood by their words in this run, then nobody is asked. | code predicate | [`there-but-lacks-test.ts`](../../../packages/naive/src/engine/program/there-but-lacks-test.ts) |
| RL-19 | If the work needs another record of a type, then the answer makes a record beside the ones that are there. An id that is taken is numbered on, on files and on Postgres. | code predicate | [`way-through-test.ts`](../../../packages/naive/src/engine/program/way-through-test.ts) |
| RL-20 | If an answer can't stand, then the question put again lists every field it was sent back for, and what they gave can be taken back. A state that needs more of the record by its schema names that too. Any field the record may have is taken, named or not. | code predicate | [`way-through-test.ts`](../../../packages/naive/src/engine/program/way-through-test.ts) |
| RL-21 | If a field lacks only a part, or has to name another record, then the question is about that field of that record, with the id that would do. | code predicate | [`way-through-test.ts`](../../../packages/naive/src/engine/program/way-through-test.ts) |
| RL-22 | If the work waits for a record its own process writes, or only wants to hear of a type (`unasked`), then nobody is asked and no answer is sent back for it. | code predicate | [`way-through-test.ts`](../../../packages/naive/src/engine/program/way-through-test.ts) |

No field is listed by hand. The waiting activity's own entry guard is tried on the records it reads, filled in with stand-in values until it says yes. Then each value it says yes without is taken away again, and what is left is asked for in one question ([`wants.ts`](../../../packages/naive/src/engine/program/wants.ts)). The guard is asked a bounded number of times, whatever the record types hold ([`wants-test.ts`](../../../packages/naive/src/engine/program/wants-test.ts)). A guard that wants words no stand-in can guess, such as the name of a function, is watched instead, and the field it stops at is asked for ([`looked-at.ts`](../../../packages/naive/src/engine/program/looked-at.ts)). It shows its next field when the answer comes back. A value that is there and is on no list of its schema, such as a last day, counts as said, so work that only waits for that day asks nobody.

Where two processes lack one record, their one question asks for what both check, whichever process shows it, and a field both check keeps only the values both accept. Where no one value suits both, each keeps a question of its own ([`shared-checks-test.ts`](../../../packages/naive/src/engine/program/shared-checks-test.ts)). A question about a record that is there, or about one more beside it, is one run's own: it is shared with no other. The record may change while its question is open. The answer then changes the record as it is now. A part that somebody else changed since is not written over, and the question comes back with what it says now ([`there-but-changed-test.ts`](../../../packages/naive/src/engine/program/there-but-changed-test.ts)).

Not built: a question for a guard that wants what no stand-in can guess and copies its records before it looks at them. Such a run says in its last line what it waits for, as before.

```mermaid
stateDiagram-v2
  [*] --> asked: the record is not there, or lacks what the work needs
  asked --> sentBack: yes, and the work would still wait
  asked --> written: yes, and the work can go on
  sentBack --> sentBack: yes with other words, and the work would still wait
  sentBack --> written: yes with the reason met, or the same words again
  written --> asked: the work wants one more record, or a part of another one
  written --> [*]: the work goes on, or waits for the words they stood by
```

## 4. The eight aspects

| Aspect | Choice |
|---|---|
| Structure | No new kind. A missing record is a [request](kinds/request.json), and an open question is the run's person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step)). |
| Behavior | The statechart in part 5. |
| Function | In: what an element reads and calls. Out: nothing lacking, or the list of what is, each with who can supply it. |
| Effects | None from asking. A call out happens only in a task that declares its tool. |
| Derivation | Whether a maker can begin, and whether a record is in a circle, are worked out from the contracts on every read and stored nowhere. |
| Authority | A person states a record in a circle, chooses a tool and signs in to it. Naive starts makers by itself ([EE-542](../../decisions/EE-542.json)). |
| Observation | The request, the question, the answer and each call out are lines of the run. |
| Purpose | The founder is asked for the least that lets the business move. |

## 5. One lacking thing, from missing to there

```mermaid
stateDiagram-v2
  [*] --> Lacking: a run stops on it
  Lacking --> There: its maker can begin, and makes it
  Lacking --> Asked: no maker can begin, or it is a tool
  Asked --> Asked: another element lacks it too
  Asked --> There: a person answers
  Asked --> There: its maker can begin now, and makes it
  There --> Lacking: the far side refuses the tool
  There --> [*]: the run goes on
```

## 6. Runtime view: an empty business starts its first process

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | Founder, in a harness | nothing | starts "Assess the external environment" | its run: absent to running |
| 2 | The run | the records and tools its tasks need | requests for the problem and the customer | each request: absent to requested |
| 3 | The run | the contracts | nothing: both are in a circle, the interviews are not | its run: running to waiting |
| 4 | The harness | open questions | shows a question for each, and one more when no model is usable | person waits: waiting |
| 5 | Founder, in their own terminal | the question | the customer, in their own words | customer: written, its request closed |
| 6 | Founder | the question | the problem | problem: written, its request closed |
| 7 | The run, by itself | the records and tools again | the first competitors | its run: waiting to running |

```mermaid
sequenceDiagram
  actor F as Founder (outside)
  participant H as Harness (outside)
  participant R as The run
  participant D as The door
  F->>H: assess our environment
  H->>R: start
  R->>D: requests: customer, problem
  R-->>H: waiting on both
  H-->>F: who is it for? what is their problem?
  alt an agent answers
    H->>D: customer, from an agent
    D-->>H: refused: only a person answers this
  else the founder answers
    F->>D: customer, then problem
    D->>R: both are there
    R->>R: goes on by itself
  end
```

Failure paths, each a bug path of the model in part 7:

- `wrl-silent.cfg`: the run stops and asks nobody. This is what ran before.
- `wrl-twice.cfg`: two activities lack the customer, and the founder is asked twice.
- `wrl-agent.cfg`: an agent makes up the customer.
- `wrl-blindcall.cfg`: the far side withdraws the key after the check, and the run calls all the same.
- `wrl-stays.cfg`: everything is there, and the run waits until somebody thinks to start it.

End state: the two records are the founder's own words, both requests are closed and the run has gone on.

## 7. Model

[`what-a-run-lacks/WhatARunLacks.tla`](models/import-request/what-a-run-lacks/WhatARunLacks.tla): three records, two of them in a circle, one tool the far side may refuse once, a person and an agent. Checked with TLC 1.7.4 on 2026-12-25.

| Config | Result |
|---|---|
| `wrl-design.cfg` | holds, 82 distinct states |
| `wrl-silent.cfg` (nothing is asked) | `Finishes` breaks at the first state |
| `wrl-twice.cfg` (a second element does not join the question) | `OneQuestion` breaks in 2 steps |
| `wrl-agent.cfg` (anybody may answer) | `OnlyAPersonAnswers` breaks in 2 steps |
| `wrl-blindcall.cfg` (the tool is not read before the call) | `CallsWithATool` breaks in 9 steps |
| `wrl-stays.cfg` (an answer does not set the run going) | `Finishes` breaks after 9 steps |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for a thing a run lacks.

| # | State | Answer |
|---|---|---|
| 1 | answered | a run keeps the program version it started on, so what it lacks is read from that version: [B15 8.1](../B15-programs/README.md#81-a-run-is-pinned-to-the-program-version-it-started-on) |
| 2 | answered | records and tools are read again when the run goes on, and a tool again before each call: RL-11 in [part 3](#3-rules) |
| 3 | answered | a run that stops starts it, and a maker starts only when what it needs is there: [part 2](#2-which-of-them-reach-a-person) |
| 4 | answered | the whole page; a type nobody owns becomes a need: [part 2](#2-which-of-them-reach-a-person) |
| 5 | answered | "not yet" keeps the question open, RL-13 in [part 3](#3-rules), and it is a person wait with its reminder and its delegate: [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step) |
| 6 | answered | a second element joins the one question, and a second answer finds the record there: RL-1 in [part 3](#3-rules), `wrl-twice.cfg` |
| 7 | answered | the record passes its schema at the door, and a later process may propose a better version, which waits for the founder beside theirs: [part 2](#2-which-of-them-reach-a-person), [B15 8.2](../B15-programs/README.md#82-an-output-records-the-input-versions-it-was-computed-from) |
| 8 | answered | a waiting run spends nothing, and a refused call is not repeated until something changes: RL-12 in [part 3](#3-rules) |
| 9 | answered | asking changes nothing outside, and a question goes only to the business's own people: [part 4](#4-the-eight-aspects) |
| 10 | answered | tasks that lack nothing go on side by side, and two that lack one thing share its question: RL-10 in [part 3](#3-rules) |
| 11 | answered | a run that ends leaves the request's list of who waits, and the request is withdrawn with the last: [section 4.2](README.md#42-owner-or-contract-changes-waits-and-endings) |
| 12 | answered | only a person states a record in a circle or chooses a tool: RL-6 in [part 3](#3-rules), `wrl-agent.cfg` |
