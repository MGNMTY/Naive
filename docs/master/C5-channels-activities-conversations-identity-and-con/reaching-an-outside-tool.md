# Reaching an outside tool

Up: [C5 Channels, activities, conversations, identity and connections](README.md)

State: decided by [EE-553](../../decisions/EE-553.json) on 2026-12-25. The connection record is built, and a connection may be reached only while it is connected. [The port and the Nango adapter](../../../packages/naive/src/engine/connections/README.md) are built for Gmail and run on Postgres. Their tests run against a stand-in for Nango and Gmail, and no run on a real account has left a receipt. The rest of this page is not built: the bridge for incoming events, clearing what leaves for a tool, waiting as long as the tool says for a read that belongs to no change, trying a change again when the tool was down, the look on a schedule, Nango's half of a trace, and a business's own limits.

A process chooses a tool, such as Gmail to invite an interview guest. This page says how any step reaches any such tool, how the answer and the errors come back, how an event from outside comes in, and how all of it is seen. Which tool a process uses is chosen elsewhere.

## 1. The path of one call

```mermaid
flowchart LR
  subgraph B [The business]
    S["Step: invite this guest"]
    R["Its connection records,<br/>its limits, what was sent"]
  end
  subgraph P [The Naive platform]
    C["Connection port"]
    A["Nango adapter"]
    I["Bridge for incoming events"]
    T["Traces"]
  end
  subgraph O [Outside]
    N["Nango: sign-ins and calls"]
    G["Gmail"]
  end
  S -->|"send this email"| C
  C -->|reads| R
  C --> A --> N --> G
  G -->|"a reply"| N --> I --> R
  C --> T
  A --> T
  N -.->|"its own traces"| T
```

| Part | Whose | What it does |
|---|---|---|
| Step | the function it sits in | asks for a job by its name, and never names Nango |
| Connection port | the Naive platform, the same for every business | the one way out. It checks the call, records it, gives it a deadline and returns a result or a named error |
| Nango adapter | the Naive platform | the only code that knows Nango. Another vendor means another adapter and no other change |
| Nango | outside | keeps the sign-in, refreshes it and calls the tool |
| Connection record | the business | which tool, what it may do, and whether it is connected |
| Record of the call | the business | what was sent, when, under which key, and how it ended |

Three systems have a port of their own and do not go through this one: the model ([Models and AI](../D3-models-and-ai/README.md)), Naive's own web search ([searching the web](../B15-programs/searching-the-web.md)) and the store that keeps the records ([the hosted Naive platform](../D13-hosted-platform/README.md)).

## 2. What the port checks before a call

1. The connection record says connected.
2. The tool has the job that was asked for, and the business's permission covers it.
3. A read may go. A change goes when the business's limits allow it or a person approved it ([EE-542](../../decisions/EE-542.json)). A job the port cannot tell is a read counts as a change.
4. The record of this change does not already say it was made.
5. What leaves is cleared for that tool ([what may leave the box](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences)).

The port writes the record of a change, with its key, before the call goes out. The record that a Gmail connection starts with asks for a person's yes to each mail, because a business cannot set its own limits yet. A change that check 1, 2 or 3 stops leaves a span and no record, since nothing was tried.

## 3. How a call can end

| Ending | Did the tool do it? | What happens next |
|---|---|---|
| Result | yes | the step goes on with it |
| Not connected, or not allowed | no | nothing leaves. The founder is told which connection or permission is missing |
| The sign-in is refused | no | the connection becomes failing, and the founder is asked to sign in again |
| Turned down, such as an address that does not exist | no | the step gets the tool's reason |
| Too many calls | no | the port waits as long as the tool says, inside the step's time. Whoever asks for a change waits up to 20 seconds and tries three times at most, and a longer wait is told to the step. A read that belongs to no change is tried again only when the tool says to wait less than two seconds |
| Down before the call was taken | no | tried again, inside the step's time |
| No answer | nobody knows | the change is unclear, and is looked up before anything else |

An answer that says no, the tool's or Nango's own, ends the change as failed. A failure that does not settle it counts as no answer.

An unclear change is never made again to be safe. When the longest time a call may take is over, Naive looks in the tool for what the step made. If the tool cannot be asked, a person looks. If the change is there, it is recorded as made. If it is not, the step may try again, and that try has a key of its own.

Nango [drops a repeat of the same key for 24 hours](https://nango.dev/docs/guides/tools/overview.md). That helps inside a day and not after it, so the business's own record is what stops a second email.

## 4. What comes in

An event takes the path of [inbound events](inbound-email-and-manifests.md#72-inbound-events). Three things are added here:

- The bridge accepts a message only when Nango's signature on it is right and its time is recent.
- Nango [tries a message again twice](https://nango.dev/docs/guides/platform/webhooks-from-nango.md), the first time after a tenth of a second. If Naive is down for longer, the message may be gone. So Naive also looks on a schedule for events it was never told about, in every connected tool that can be asked, and not only in tools that send no messages.
- The event's own id is its key, so an event that is told and also found is written once.

## 5. How it is seen

| Span | Opened by | Holds |
|---|---|---|
| the step | the run | the ids of the business, the run and the step |
| the call | the connection port | the tool, the job, read or change, the key, how it ended and how long it took |
| the request | the Nango adapter | Nango's status and its id for the call |
| Nango's side | Nango | its own trace of the call, sent to our collector over [OpenTelemetry](https://nango.dev/docs/guides/platform/observability.md) |
| an incoming event | the bridge | the event's id, and whether it was told or found |

No span holds a message, an address or a sign-in ([redaction](../D9-observability/README.md#redaction)).

Nango's page does not say that it keeps our trace id. Whether its half can be joined to ours, and by which id, is open until a real call shows it. Nango deletes its logs after 15 days, so the record of the call in the business is the lasting one.

## 6. Rules

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| OT-1 | If a step reaches an outside tool, then it goes through the connection port, and no code but the adapter names Nango. | code predicate | `none: not built` |
| OT-2 | If the connection is not connected, then nothing leaves. | model invariant `OnlyConnected` | [`OutsideTool.tla`](models/outside-tool/OutsideTool.tla) |
| OT-3 | If a step makes one change, then the tool does it at most once, however long Naive was down. | model invariant `OnceOutside` | [`OutsideTool.tla`](models/outside-tool/OutsideTool.tla) |
| OT-4 | If a step says a change was made or was not made, then that is what the tool did. | model invariant `SaysWhatHappened` | [`OutsideTool.tla`](models/outside-tool/OutsideTool.tla) |
| OT-5 | If a call gets no answer, then it is settled by looking, by code or by a person. | model property `Settles` | [`OutsideTool.tla`](models/outside-tool/OutsideTool.tla) |
| OT-6 | If something happens in a connected tool, then Naive writes it, told or not. | model property `NothingLost` | [`OutsideTool.tla`](models/outside-tool/OutsideTool.tla) |
| OT-7 | If an event reaches Naive more than once, then it is written once. | model invariant `WrittenOnce` | [`OutsideTool.tla`](models/outside-tool/OutsideTool.tla) |
| OT-8 | If a message's signature is wrong or its time is old, then it is refused and nothing is written. | code predicate | `none: not built` |
| OT-9 | If a call ended, then one span of the port says how, and holds no message, address or sign-in. | code predicate | [`port.ts`](../../../packages/naive/src/engine/connections/port.ts) `ConnectionsLive` |

## 7. How it is proved

Each row is a real run on a real test account, never a stand-in ([EE-552](../../decisions/EE-552.json)). [A script that a person runs](../../../packages/naive/src/engine/connections/on-real-gmail-for-tests.ts) goes through the first, the second and the fifth, and does not collect all the proof they ask for. No run has left a receipt, so no row is proved yet.

| Case | Proof of use | Technical proof |
|---|---|---|
| An email is sent | it is in the test inbox | the spans of part 5, and Nango's half joined to ours or shown not to join |
| The sign-in was taken away at the tool | the founder is asked to sign in again | one refused call, and the connection failing |
| An address that cannot exist | the step shows the tool's reason | one call, turned down |
| Many calls at once, past the tool's limit | every email arrives once | the waits are on the spans |
| The connection is cut after the call left | the founder sees "maybe sent", and then what is true | one email, and one look. We cut the line on our side, and the test says so |
| Naive is stopped in the middle, and started two days later | one email | the record of the call is older than Nango's 24 hours |
| Two steps send the same change at once | one email | one record, one call |
| A reply arrives while Naive is down | the reply is there once Naive is back | its span says found, not told |

## 8. Runtime view: a guest is invited, and the answer is lost

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | The step, in Strategy | the guest and the words of the invitation | asks the port to send an email | its run: running |
| 2 | The connection port | the connection record, the limits, the record of the call | the record of the call with its key | the call: ready to calling |
| 3 | The adapter, through Nango | the sign-in, which Nango holds | the email, in Gmail | the call: calling |
| 4 | The connection port, at its deadline | nothing came back | "unclear" | the call: calling to unclear |
| 5 | The connection port, once the call can no longer land | the draft's own conversation in Gmail | "made" | the call: unclear to done |
| 6 | The guest | the email | a reply | nothing yet |
| 7 | The bridge | the signed message, or its own look | the reply, once | the activity: written |
| 8 | The step | the record of the call | goes on | its run: running |

```mermaid
sequenceDiagram
  participant S as Step
  participant P as Connection port
  participant N as Nango (outside)
  participant G as Gmail (outside)
  participant B as Bridge
  S->>P: send this email
  P->>P: connected? allowed? not sent yet? write the record
  P->>N: call, with its key
  N->>G: send
  G--xP: the answer is lost
  P->>P: unclear
  P->>N: look in the draft's conversation
  N->>G: search
  G-->>P: it is there
  P-->>S: sent
  G->>N: the guest replied
  alt Naive is up
    N->>B: signed message
  else Naive was down
    B->>N: look for what was missed
    N-->>B: the reply
  end
  B->>S: the reply, once
```

Failure paths, each a bug path of the model in part 9:

- `ot-again.cfg`: an unclear email is sent again two days later. Nango has forgotten the key, and the guest gets two.
- `ot-early.cfg`: the tool is looked at while the email is on its way. The step says it was not sent, and it was.
- `ot-told-only.cfg`: Naive is down each time it is told of a reply, never looks, and the reply is lost.
- `ot-twice.cfg`: a reply told twice is written twice.
- `ot-unconnected.cfg`: a call goes out after the founder ended the connection.

End state: the guest has one invitation, the step knows it, and the reply is written once.

## 9. Model

```mermaid
stateDiagram-v2
  [*] --> Ready: a step asks for a change
  Ready --> Refused: not connected or not allowed
  Ready --> Calling: recorded, with its key
  Calling --> Done: the tool answers
  Calling --> Failed: the tool turns it down
  Calling --> Unclear: no answer
  Unclear --> Done: looked, and it is there
  Unclear --> Failed: looked, and it is not
  Done --> [*]
  Failed --> [*]
  Refused --> [*]
```

[`OutsideTool.tla`](models/outside-tool/OutsideTool.tla), checked with TLC 1.7.4 on 2026-12-25.

| Config | Result |
|---|---|
| `ot-design.cfg` | holds, 270 distinct states |
| `ot-unconnected.cfg` (the connection record is not read) | `OnlyConnected` breaks in 2 steps |
| `ot-again.cfg` (an unclear call is made again) | `OnceOutside` breaks in 4 steps |
| `ot-early.cfg` (looked up while it may still land) | `SaysWhatHappened` breaks in 3 steps |
| `ot-told-only.cfg` (Naive never looks for itself) | `NothingLost` breaks |
| `ot-twice.cfg` (the event's id is not its key) | `WrittenOnce` breaks in 3 steps |

This model covers one call. The model of a whole program of several such calls, with a cancel and a lost engine, left main with the kernel ([EE-539](../../decisions/EE-539.json)).

## 10. The eight aspects

| Aspect | Choice |
|---|---|
| Structure | The `connection` kind this view already has, and the record of a call, kept with the run. |
| Behavior | The statechart in part 9. |
| Function | In: a job, its words and a key. Control: the connection record, the permission, the limits and a deadline. Out: a result or a named ending. Mechanism: Nango, behind the adapter. |
| Effects | At most one change in the tool for each change a step makes. |
| Derivation | What a tool can do is read from Nango's catalog, never written by hand. |
| Authority | Naive acts within the business's limits. Only a person connects a tool or ends the connection. |
| Observation | The spans in part 5, and the record of the call in the business. |
| Purpose | A founder's tools do what Naive says they did, once. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for one call.

| # | State | Answer |
|---|---|---|
| 1 | open | not built: a tool that changes at the vendor while a step waits on it. The version of the tool a run started on is not kept |
| 2 | answered | the connection record is read again before each call: [part 2](#2-what-the-port-checks-before-a-call) |
| 3 | answered | only a step starts a call, and an incoming event starts none by itself: [part 1](#1-the-path-of-one-call) |
| 4 | answered | a missing connection or permission is named, and nothing leaves: [part 3](#3-how-a-call-can-end) |
| 5 | answered | every call has a deadline, and then it is unclear: OT-5 in [part 6](#6-rules) |
| 6 | answered | one key for a change and one for an event: OT-3 and OT-7 in [part 6](#6-rules) |
| 7 | answered | the tool is looked at only once the call can no longer land: OT-4 in [part 6](#6-rules), `ot-early.cfg` |
| 8 | open | not built: a limit on what one business's calls may cost in a month |
| 9 | answered | what leaves is cleared for that tool first: [part 2](#2-what-the-port-checks-before-a-call) |
| 10 | answered | the record is written before the call, so the second of two equal changes finds it: [part 7](#7-how-it-is-proved) |
| 11 | answered | a call that left before the connection ended is still settled, by a person when the tool can no longer be asked: [part 3](#3-how-a-call-can-end) |
| 12 | answered | a person connects and ends, and Naive calls within the limits: [part 10](#10-the-eight-aspects) |
