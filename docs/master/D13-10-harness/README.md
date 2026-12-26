# D13.10 The hosted Naive platform: the harness layer

Up: [The hosted Naive platform](../D13-hosted-platform/README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Layer: one part of the hosted Naive platform, and what passes between it and the others |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | test: each of the 65 [requirements](requirements.md) names what it rests on, and is proved by a run, never by a page (EE-558) |
| Evidence | runs of 2026-12-26 on a local Postgres, under [what was found](#what-was-found-by-running-it). Nothing ran on Neon |
| Encoded as schema | no |
| Implemented | in part. Of 65 requirements, 35 held, 0 held only against a stand-in, 7 failed and 23 had no test. This was counted on 2026-12-26 on a local checkout that also held the open pull requests, so main alone holds fewer. The rest is not built |
| Fold pass | new 2026-12-26. Torian has not verified it. What he decided is marked under [decisions](#decisions), and everything else is proposed |
| Sources | Torian 2026-12-25 21:14Z (every layer, every aspect, down to the plumbing), 21:38Z (the go), 2026-12-26 07:36Z (bring the layers into the master design) |
| Serves | FD7 |

## What it is

A founder works with Naive from the tool they already sit in, such as Claude Code, or from a terminal. This layer passes on what that tool asks, and brings the founder's own questions to them. How the two talk is designed in [Talking with a harness](../A4-how-people-reach-the-box-channels-and-harnesses/talking-with-a-harness.md), and this view does not repeat it. It adds what is asked of the layer, and what the code does.

**How to read it.** A sentence of this view is settled only where [decisions](#decisions) names the record or the message that settled it. All the rest is a proposal that was tried, and Torian may change it.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder | Is asked for what only they can give, where they already work. |
| The founder's AI | Reads and works on the business with a key of its own, and can answer nothing for a person. |
| The maker of a harness | Gets nothing of the business as part of a trace. |

## Context

One of the 15 layers of [the hosted Naive platform](../D13-hosted-platform/README.md). An arrow says which layer hands something to which. What passes is under [relationships](#relationships).

```mermaid
flowchart LR
  me["Harness"]
  rules["Rules"] --> me
  me --> runtime["Runtime"]
  me --> records["Records"]
  identity["Identity"] --> me
  me --> screens["Screens"]
  me --> own_mail["Own mail"]
  me --> traces["Traces"]
```

## Black box

What the layer gives, and what it needs from others. The codes are those of [the requirements](requirements.md).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | A founder works with Naive from the tool they already sit in, and is asked for what only they can give. (HAR-1) | The open questions, from the [runtime layer](../D13-6-runtime/README.md). |
| Function | A call answers with what was done, what waits and where to answer it. (HAR-4) | A tool call with its input. |
| Authority | Whatever comes from a harness counts as the AI's. No tool lets a harness answer a question for a person. (HAR-11) | The AI's key, from the [identity layer](../D13-8-identity/README.md). |
| Behavior | A question in a window is open or over, and becomes over only when the business says so. (HAR-14) | What the person did on the page. |
| Structure | What a harness can show is read from what it says when it connects, and never from a list of names. (HAR-19) | What the harness says it can show. |
| Derivation | What a harness is shown is worked out from the open questions at that moment. (HAR-22) | The open questions at that moment. |
| Effects | One link is put in a window at a time, and it says how many more wait. (HAR-23) | The [own mail layer](../D13-14-own-mail/README.md), when no window is open. |
| Observation | Each call from a harness is kept: which harness, which tool, for which business, and how it ended. (HAR-26) | The spans of the [traces layer](../D13-15-traces/README.md). |

## White box

How each aspect is met. A binding of "none" gives the reason why no code on main stands there on 2026-12-26.

| Aspect | How | Binding |
|---|---|---|
| Purpose | One server that a harness starts, and the same work from the terminal. | `packages/naive/src/interfaces/mcp/server.ts` |
| Function | The server answers with what was done, what waits and where to answer it. | `packages/naive/src/interfaces/mcp/server.ts` |
| Authority | What a harness says is never proof of a person. | none: the link to Naive's page waits on pull request 1709 |
| Behavior | A question in a window is open or over, and only the business says when it is over. | none: the question in a window waits on pull request 1709 |
| Structure | Nothing is kept in the window. The run and its question are rows of the business. | `B8:request` |
| Derivation | What a window is shown is worked out from the questions. | `packages/naive/src/engine/program/questions.ts` |
| Effects | One link at a time in a window, with how many more wait. | none: the link in a window waits on pull request 1709 |
| Observation | The id of the harness's tool call is on the spans of the work it started. | `packages/naive/src/core/effect/tracer.ts` |

The tables, columns, guards and functions each requirement rests on are listed in [the parts](requirements.md#the-parts).

## Relationships

| From and to | What passes | Requirements |
|---|---|---|
| [rules](../D13-4-rules/README.md) to harness | the findings about a record, beside the record | [3](../D13-4-rules/requirements.md#rules-to-harness) |
| harness to [runtime](../D13-6-runtime/README.md) | a request to start or look at a process, such as `1.1.2`; back: what waits, in words, and one link to Naive's page | [11](../D13-6-runtime/requirements.md#harness-to-runtime) |
| harness to [records](../D13-7-records/README.md) | a change: kind, id, the version it was written from, the value as JSON, and the versions that were read; back: kept as version n, unchanged, or waiting as draft and its id; a question: SQL over the tables, as the AI, or `list`; a refusal: a rule and a sentence | [18](../D13-7-records/requirements.md#harness-to-records) |
| [identity](../D13-8-identity/README.md) to harness | the AI's key, from the harness's settings, with every call; back: the business it opens and the name it speaks for, or a refusal with a reason | [11](requirements.md#identity-to-harness) |
| harness to [screens](../D13-9-screens/README.md) | a link: Naive's address and the question's five-letter code; back: that the question is over | [12](requirements.md#harness-to-screens) |
| harness to [own mail](../D13-14-own-mail/README.md) | the question's code, the person it is for, and when it was first shown | [9](requirements.md#harness-to-own-mail) |
| harness to [traces](../D13-15-traces/README.md) | the id the harness gave its tool call, and the harness's name and version | [6](requirements.md#harness-to-traces) |

## One question, as messages

The founder's AI starts process 1.1.1 in a test business that has nothing written down yet. These are the real messages of one run, shortened. The times are milliseconds after the window opened.

| Time | Way | Message |
|---|---|---|
| 0 | harness to Naive | `initialize`, with `"elicitation":{"form":{},"url":{}}`: this harness can show a form and a link |
| 895 | harness to Naive | `tools/call` `mentura_process` `{"venture":"test-business","process":"1.1.1"}` |
| 2609 | Naive to harness | `elicitation/create` `{"mode":"url","elicitationId":"3n77c","url":"https://page.example/q/3n77c","message":"\"Assess the external environment\" needs you. Open Naive's page to answer. 3 more questions wait there."}` |
| | founder | answers in the terminal in this run, and later on Naive's page |
| 8481 | Naive to harness | `notifications/elicitation/complete` `{"elicitationId":"3n77c"}` |

What stands in Postgres for it: one row in `run` with the name of the process and what it waits for. The code `3n77c` names the question. The harness never gets a value to fill in, and the message holds no word of the business.

## Runtime view: a question that needs the founder

```mermaid
sequenceDiagram
  participant F as Founder
  participant C as Harness, window 1
  participant N as Naive's server for window 1
  participant P as Postgres
  participant W as Naive's page
  F->>C: assess the external environment
  C->>N: tools/call mentura_process 1.1.1, with the AI's key
  N->>P: sign_in(key), start or find the one run
  P-->>N: the run waits, 4 questions are open
  N->>C: a link for the first question
  alt the founder opens it
    F->>W: answers, with a touch of their passkey
    W->>P: the answer, and the run goes on
    N->>C: this question is over
  else the founder is away
    N-->>C: after 3 seconds, the link stands and the question is open (pull request 1731)
  else the server is killed
    Note over N: window 1 is gone, the run and its question stay in Postgres
    C->>N: a new window asks what waits
    N->>C: the same question, 3n77c
  end
```

1. **Start.** The harness starts Naive's server and gives it the AI's key. The run `workflow-run/1.1.1` is started, or found if it is there. Three calls from two windows left one run.
2. **The question.** The run is waiting, and its question is open. The harness gets one link and is told how many more wait.
3. **The person decides.** Only on Naive's page or in their own terminal. When the harness says "accept", that means the link was shown. It answers nothing.
4. **End.** The question is over, every window that showed it is told, and the run goes on.
5. **Failure path.** The server was killed at four moments of a call: 0.25, 0.7, 1.2 and 2 seconds in. Each time one run was left at most, and the next window carried it on.

## What was found by running it

Dated evidence, from runs on 2026-12-25 and 2026-12-26. A draft named here is on no branch unless a pull request is named.

| What | What happened | State of a fix |
|---|---|---|
| A link holds up the window | the call that put a link stayed open for up to 4 minutes, and no other call in that window was answered meanwhile. H-17 of the design says that no call is held open | fixed in [#1731](https://github.com/MGNMTY/Naive/pull/1731), not merged. The call answers after 3 seconds and the link stays |
| Most tools do not reach Postgres | 14 of the 17 tools that work on a business answer `no venture`, because they look for a folder | fixed in part in [#1734](https://github.com/MGNMTY/Naive/pull/1734), not merged. Reading, writing, what waits for a yes and the name of the business work there. The other tools are not offered there any more, and still have to be built |
| The harness is sent to those tools first | the server's first message to the AI says to start with `mentura_decisions` and `mentura_run`. The first fails on Postgres | fixed in pull request 1734 with the row above |
| A mail that waits is not shown | an invitation that waited for the founder's yes was not among the questions | none yet. The question list knows only what a process of the older kind asks |
| No way to stop a run | no tool stops one, and taking a call back changes nothing | none yet. H-18 of the design asks for it |
| A caller over the network needs no key | `naive api` answered a caller without a key, and used the key of the server itself. It listens on this machine alone, so only a program on the same machine can do this today | closed in pull request 1734: over the network no business is opened until signing in there is built |

What held: a key opens one business and no other, a wrong key starts nothing and says so, an AI cannot answer for a person, a secret typed into a call is kept in no row, nonsense does not end the window, a harness with a newer MCP still gets its questions, and no answer is longer than a harness shows.

## Models

No TLA+ or Lean model belongs to this view yet. The runs above are its evidence.

## Quality

The four questions beyond "does it work", for the layer itself ([ISO/IEC 25010](ref:iso-iec-25010)). Those of each connection stand with it in [the requirements](requirements.md).

| Characteristic | Question | What must hold |
|---|---|---|
| Reliability: fault tolerance | What happens on each error? | A founder in a harness is told what Naive needs in words they understand, also when the harness can show nothing but text. (HAR-2) A line that is no JSON, a method, a tool or a process that nobody knows is answered with an error, and the window goes on. (HAR-5) A yes that a setting of the harness gave, with nobody there, writes nothing. (HAR-12) And 4 more in [the requirements](requirements.md#the-harness-layer-itself). |
| Functional suitability and capacity | What happens at the edges? | A business whose records are in Postgres can be read and worked on with every tool that Naive offers to a harness. (HAR-3) A call that puts a link in the window comes back within seconds, and does not wait for the person. (HAR-6) What comes back is short enough for the harness to show whole. (HAR-7) And 4 more in [the requirements](requirements.md#the-harness-layer-itself). |
| Functional correctness, side by side | What if two happen at once? | While a link is open in a window, other calls from that window are answered. (HAR-8) The same start, sent three times from two windows, is one run. (HAR-9) When one question stands in two windows and is settled, both are told. (HAR-17) |
| Reliability: recoverability | What if it dies halfway? | Naive's server, killed at four moments of a call, leaves one run, and the next window carries it on. (HAR-10) A new window, after the old one was closed, is given the same questions. (HAR-18) |

## Standards

- [Model Context Protocol](https://modelcontextprotocol.io/specification) and its elicitation: how a harness shows a form or a link.
- [JSON Schema](ref:json-schema): the shape of a tool's input.

## Decisions

Settled:

| Point | Settled by |
|---|---|
| The harness layer: a harness's accept is never an answer, and what needs a person is done on Naive's page or in their own terminal | [EE-554](../../decisions/EE-554.json) |
| One mail to the founder when a question was not answered for 15 minutes | [EE-554](../../decisions/EE-554.json), [Talking with a harness](../A4-how-people-reach-the-box-channels-and-harnesses/talking-with-a-harness.md), part 5 |
| No call is held open, and a run can be stopped from the harness | [Talking with a harness](../A4-how-people-reach-the-box-channels-and-harnesses/talking-with-a-harness.md), H-17 and H-18 |
| What a run lacks is asked in the harness | [EE-544](../../decisions/EE-544.json) |
| Links a harness found with its own search are refused | [EE-547](../../decisions/EE-547.json) |

Proposed, and not decided:

| Point | Recommendation |
|---|---|
| How many questions and mails one person gets in a day | No limit on the page, one link at a time in a window, and at most 3 mails a day over all their businesses, with the rest gathered in the last one. |
| A key for each harness | One each, so that a lost laptop is shut out alone. Today a person's AI has one key, and every harness shares it. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the harness layer.

| # | State | Answer |
|---|---|---|
| 1 | answered | a harness with a newer MCP is told which version Naive speaks, and gets its questions: [the harness layer itself](requirements.md#the-harness-layer-itself) |
| 2 | answered | questions are worked out from what is open at that moment, and nothing is kept in the window: [the harness layer itself](requirements.md#the-harness-layer-itself) |
| 3 | answered | a call starts work, and a question never starts a call: [the runtime view](#runtime-view-a-question-that-needs-the-founder) |
| 4 | answered | a run that lacks something asks for it by name, and the harness shows it: [one question](#one-question-as-messages) |
| 5 | open | not built: the mail to a founder whose harness is closed. The question itself waits as a row: [harness to own mail](requirements.md#harness-to-own-mail) |
| 6 | answered | the same start sent three times is one run: [the harness layer itself](requirements.md#the-harness-layer-itself) |
| 7 | open | not built: a check of a tool's input against its declared shape before the tool runs: [the harness layer itself](requirements.md#the-harness-layer-itself) |
| 8 | open | not built: a limit on how many questions and mails one person gets in a day: [what is open](#decisions) |
| 9 | answered | a harness changes nothing outside the business by itself, and a mail needs the person's yes: [harness to screens](requirements.md#harness-to-screens) |
| 10 | answered | a question in two windows is settled once and both are told: [the harness layer itself](requirements.md#the-harness-layer-itself) |
| 11 | answered | a server killed in the middle of a call leaves one run, which goes on: [the runtime view](#runtime-view-a-question-that-needs-the-founder) |
| 12 | open | not built: a key asked of every caller over the network. In a window and a terminal the key decides who asks: [identity to harness](requirements.md#identity-to-harness) |

## Open work

| What | Who has it |
|---|---|
| The tools that do not read Postgres yet | the build of this layer |
| A mail that waits for a yes, among the questions | the [screens layer](../D13-9-screens/README.md) |
| Stopping a run from the harness | the [runtime layer](../D13-6-runtime/README.md) |
| A check of a tool's input against its declared shape | the build of this layer |
| Signing in for a caller over the network | the [identity layer](../D13-8-identity/README.md) |
