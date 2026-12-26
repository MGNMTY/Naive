# D13.9 The hosted Naive platform: the screens layer

Up: [The hosted Naive platform](../D13-hosted-platform/README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Layer: one part of the hosted Naive platform, and what passes between it and the others |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | test: each of the 38 [requirements](requirements.md) names what it rests on, and is proved by a run, never by a page (EE-558) |
| Evidence | runs of 2026-12-26 on a local Postgres, under [what was found](#what-was-found-by-running-it). Nothing ran on Neon |
| Encoded as schema | no |
| Implemented | in part. Of 38 requirements, 17 held, 0 held only against a stand-in, 11 failed and 10 had no test. This was counted on 2026-12-26 on a local checkout that also held the open pull requests, so main alone holds fewer. The rest is not built |
| Fold pass | new 2026-12-26. Torian has not verified it. What he decided is marked under [decisions](#decisions), and everything else is proposed |
| Sources | Torian 2026-12-25 21:14Z (every layer, every aspect, down to the plumbing), 21:38Z (the go), 2026-12-26 07:36Z (bring the layers into the master design) |
| Serves | FD3 |

## What it is

This layer is what a person sees of Naive, and how they answer. In the open pull requests that is one page with five parts: the list of what waits, one question, what became of an answer, a first passkey, and Gmail. [The web app](../D10-the-web-app/README.md) is the page for each kind of record.

**How to read it.** A sentence of this view is settled only where [decisions](#decisions) names the record or the message that settled it. All the rest is a proposal that was tried, and Torian may change it.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder | Sees in one place what waits, reads all they say yes to, and is told what came of it. |
| Somebody who uses a screen reader, a keyboard alone or a small phone | Can answer an invitation from beginning to end. |
| Guest | Their words are only words on a page, and run nothing. |

## Context

One of the 15 layers of [the hosted Naive platform](../D13-hosted-platform/README.md). An arrow says which layer hands something to which. What passes is under [relationships](#relationships).

```mermaid
flowchart LR
  me["Screens"]
  work_catalogue["Work catalogue"] --> me
  order["Order"] --> me
  decisions["Decisions"] --> me
  rules["Rules"] --> me
  state["State"] --> me
  me --> runtime["Runtime"]
  me --> records["Records"]
  identity["Identity"] --> me
  me --> traces["Traces"]
  harness["Harness"] --> me
  me --> outside_tools["Outside tools"]
```

## Black box

What the layer gives, and what it needs from others. The codes are those of [the requirements](requirements.md).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | A person sees in one place what waits for them, reads one thing, answers it, and is told what came of it. (SCR-1) | What waits for this person, from the [runtime layer](../D13-6-runtime/README.md). |
| Function | A person reads all that they say yes to, in plain words, before the button. (SCR-4) The founder reads the invitation as the guest will get it: to whom, from which mailbox, the subject and every word. (SCR-5) | The question and its boxes. |
| Authority | A screen shows a button only to somebody who may do what it says. (SCR-12) | Who is signed in, from the [identity layer](../D13-8-identity/README.md). |
| Behavior | A list that is left open shows a new question by itself, within 15 seconds. (SCR-15) | The chart of the thing, from the [state layer](../D13-5-state/README.md). |
| Structure | Every screen can be used with the keyboard alone, and shows where the keyboard is. (SCR-23) Every kind of record has a page made from its own definition: what it says, its state, and what may be done now. (SCR-27) | None: the page keeps no table. |
| Derivation | What a question says, its boxes and its buttons are worked out from the record and its definition, and nobody writes a screen for one process. (SCR-28) | The record and its definition. |
| Effects | The page loads nothing from anybody else: no font, no picture, no counter. (SCR-31) | None. |
| Observation | Once signed in, a question stands on the screen within a second. (SCR-32) A person can look back at what they answered, when, and what came of it. (SCR-34) | The spans of the [traces layer](../D13-15-traces/README.md). |

## White box

How each aspect is met. A binding of "none" gives the reason why no code on main stands there on 2026-12-26.

| Aspect | How | Binding |
|---|---|---|
| Purpose | One page for one question, and one list. | none: Naive's page waits on pull request 1710 |
| Function | The server sends the question as data, and the page sends back a button, the changed boxes and a hash of what was seen. | none: Naive's page waits on pull request 1710 |
| Authority | The passkey signs the exact words of the answer. | none: the signed answer waits on pull request 1710 |
| Behavior | A question is open or answered. A changed question is shown again. | none: Naive's page waits on pull request 1710 |
| Structure | Next.js and React for the web app, bpmn.io for charts and tables, and one small page of its own for signing. | [The web app](../D10-the-web-app/README.md) |
| Derivation | The words, the boxes and the buttons are worked out from the question. Nobody writes a screen for one process. | `packages/naive/src/engine/program/questions.ts` |
| Effects | The page loads nothing from anybody else. | none: Naive's page waits on pull request 1710 |
| Observation | Proposed: a break in somebody's browser is told to Naive, without their words. | none: nothing on main tells Naive of a break in a browser |

The tables, columns, guards and functions each requirement rests on are listed in [the parts](requirements.md#the-parts).

## Relationships

| From and to | What passes | Requirements |
|---|---|---|
| [work catalogue](../D13-1-work-catalogue/README.md) to screens | APQC's number, name and definition, word for word | [3](../D13-1-work-catalogue/requirements.md#work-catalogue-to-screens) |
| [order](../D13-2-order/README.md) to screens | the chart's own file, with the place of every box; the id of the place where the run waits | [5](../D13-2-order/requirements.md#order-to-screens) |
| [decisions](../D13-3-decisions/README.md) to screens | the table's own file; the id of the row that was used | [3](../D13-3-decisions/requirements.md#decisions-to-screens) |
| [rules](../D13-4-rules/README.md) to screens | findings: the record, the rule, what to do, and whether it must be mended | [4](../D13-4-rules/requirements.md#rules-to-screens) |
| [state](../D13-5-state/README.md) to screens | the state of a thing; what this person may do with it now | [5](../D13-5-state/requirements.md#state-to-screens) |
| screens to [runtime](../D13-6-runtime/README.md) | a person's answer: the question's code, yes or no, their words, and a hash of what they saw; a wake: the run's name and nothing else; back: taken, sent back with a reason, or still working | [14](../D13-6-runtime/requirements.md#screens-to-runtime) |
| screens to [records](../D13-7-records/README.md) | a decision: the draft's uuid, yes or no, the reason, the person's own words if they changed any, and which revision they saw; the statement a passkey signed, as JSON text; back: what waits, with who wrote it and whether it is theirs to answer | [15](../D13-7-records/requirements.md#screens-to-records) |
| [identity](../D13-8-identity/README.md) to screens | a cookie that names the browser's sign-in, and from it a short key to each business of the person; back: what the passkey signed, for one exact statement | [12](../D13-8-identity/requirements.md#identity-to-screens) |
| screens to [traces](../D13-15-traces/README.md) | a span for each thing the page asks of its server (made, and not collected) | [4](requirements.md#screens-to-traces) |
| [harness](../D13-10-harness/README.md) to screens | a link: Naive's address and the question's five-letter code; back: that the question is over | [12](../D13-10-harness/requirements.md#harness-to-screens) |
| screens to [outside tools](../D13-11-outside-tools/README.md) | a signed wish: connect or disconnect, the business and the connection; back: the link to sign in, then the mailbox's address to show, or why not | [10](../D13-11-outside-tools/requirements.md#screens-to-outside-tools) |

## What the page is sent, and what it sends back

The page keeps no table. This is one question as its server sent it, from a test business, made shorter:

| question.code | question.business | question.process | question.text | question.fields | question.buttons | seen |
|---|---|---|---|---|---|---|
| zwc66 | A business (test only) | Assess the external environment | The problem is not written down yet, and only a person can give the first one. | statement (needed), segment (needed) | yes: Save this and go on. no: I do not have it yet | a hash of all that is shown |

| What goes back | Holds | Kept as |
|---|---|---|
| `POST /api/questions/zwc66/ask` | the button, each box that was changed, and `seen` | a row in `sign_in.answer`, with the exact words to sign |
| `POST /api/questions/zwc66/answer` | the passkey's signature | the same row, now signed, and later what came of it |

`seen` is why nobody says yes to something that changed while they read it: when the hash is another one, the answer is refused and the question is shown again.

## Runtime view: a founder answers a question

```mermaid
sequenceDiagram
  participant F as Founder
  participant B as Page, in their browser
  participant S as Page's server
  participant P as Postgres
  participant R as Run of the process
  F->>B: open the link of question zwc66
  B->>S: what waits here?
  S->>P: with the founder's own key
  P-->>B: the question, its boxes and its buttons
  F->>B: types, and presses Save
  B->>S: ask, with what was seen
  alt it changed since
    S-->>B: refused, and the question as it is now
  else it stands
    S-->>B: the exact words to sign
    F->>B: touch of the passkey
    B->>S: answer, signed
    S->>P: keep the answer
    S->>R: go on
    R-->>B: what came of it, asked for every 3 seconds
  end
```

1. **Start.** The founder opens the link from their harness, or the list. The page is the same for both.
2. **Read.** The server works out the words, the boxes and the buttons from the record and its definition. The question is open.
3. **The person decides.** They type, press a button and touch their passkey.
4. **Failure path.** The question changed in the meantime: nothing is taken, and the new one is shown. Today their words are gone. With the fix they are still in the boxes.
5. **Failure path.** Naive goes away right after the touch. The answer is safe in Postgres, and the page goes on saying "Naive has your answer" for ever. With the fix it looks again by itself.
6. **End.** The question is answered, and the page says in a sentence what came of it. Closing the window changes nothing.

## What was found by running it

Dated evidence, from runs on 2026-12-25 and 2026-12-26. A draft named here is on no branch unless a pull request is named.

21 cases were tried. 10 held at first. A fix changes two files of the page, and with it all 21 hold. It is a draft pull request ([#1736](https://github.com/MGNMTY/Naive/pull/1736)).

| What | What happened | With the fix |
|---|---|---|
| Typed words | a reload, a sign-in that ended and a question that changed each emptied the boxes | the words stay in that window until they are answered or the person signs out |
| A long text | 12,000 letters were pasted, and 10,000 were kept, without a word | nothing is cut, and the page says how many letters fit |
| Naive goes away after the touch | the page said "Naive has your answer" for ever, beside "Naive could not be reached" | it asks again every 3 seconds and then says what came of it |
| An empty box | named at the top of the page, and not marked where it is | marked, and the keyboard is put in the first one |
| A browser with no passkeys | "No passkey was used, so nothing was done", again and again | says that this browser cannot do it, and which ones can |
| A browser that runs no script | "One moment", for ever | says what is wrong |
| A list left open | never showed a new question | looks every 10 seconds while somebody has the window in front of them |
| Two hundred that wait | 18 screens of them, in no order one can choose | a box to find one, once more than 12 wait |
| A business whose name is one long word | pushed the page sideways | the word is broken |

Two of these cases put rows into what the browser was sent, because no database here holds that many: the two hundred, and the new question.

What held: the keyboard alone is enough, nothing runs off a phone 320 dots wide or off a screen with letters twice as big, every word stands out at least 6.7 to 1 in light and 8 to 1 in dark, code in a business's name is shown as text and does nothing, a button pressed twice gives one answer, and a question opens in about a twentieth of a second on this machine.

## Models

No TLA+ or Lean model belongs to this view yet. The runs above are its evidence.

## Quality

The four questions beyond "does it work", for the layer itself ([ISO/IEC 25010](ref:iso-iec-25010)). Those of each connection stand with it in [the requirements](requirements.md).

| Characteristic | Question | What must hold |
|---|---|---|
| Reliability: fault tolerance | What happens on each error? | When nothing waits, or not for them, the page says so in one sentence. (SCR-2) What is wrong with an answer is said at the box it is about, and the keyboard is put there. (SCR-6) Words from a guest, an AI or a business are only words on the page. They run nothing, and they do not push it out of shape. (SCR-13) And 4 more in [the requirements](requirements.md#the-screens-layer-itself). |
| Functional suitability and capacity | What happens at the edges? | With two hundred things waiting a person still finds the one they look for. (SCR-3) A text that is too long is never cut without a word. (SCR-7) A browser that cannot use passkeys is told so, and what to use instead. (SCR-8) And 7 more in [the requirements](requirements.md#the-screens-layer-itself). |
| Functional correctness, side by side | What if two happen at once? | A button pressed twice gives one answer. (SCR-10) Of two windows with one question the first answer counts, and the second is told why its own was not used. (SCR-19) When a question changed while somebody was answering it, they see the new one with their own words still in it. (SCR-20) |
| Reliability: recoverability | What if it dies halfway? | A page that was reloaded, or closed and restored, still holds what the person typed. (SCR-11) A window that is closed after the touch stops nothing. (SCR-21) When a sign-in ends while somebody types, they sign in again at the same place and find their words. (SCR-22) |

## Standards

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) (W3C), level AA: contrast, keyboard, reflow and the size of what is pressed.
- [Next.js App Router](ref:nextjs-app-router) for the web app.

## Decisions

Settled:

| Point | Settled by |
|---|---|
| A question opens Naive's own page, and lets in only the person it is for, with a touch of their passkey | [EE-554](../../decisions/EE-554.json) |
| The screens are React, with bpmn.io for charts and tables | [EE-550](../../decisions/EE-550.json) |
| A person is asked only where the law or the business wants a person | [EE-542](../../decisions/EE-542.json) |
| A screen shows an object, its state and what may be done with it | [The web app](../D10-the-web-app/README.md) |
| The screen that shows a founder the invitation before it goes out is built first | Torian, 2026-12-26 15:52Z, message cmsg_01TRojivaFzywKqAKrsycdv8UTuWxUcDJ6F7fvcx6xFwAA |

Proposed, and not decided:

| Point | Recommendation |
|---|---|
| What that screen is | The invitation as the guest will get it, before the founder's yes. It is one more kind of question on the page that exists, and without it 1.1.2 stops for a founder. |
| Where the signing page goes once there is a web app | It stays a small page of its own, because it is where a person signs. It loads nothing from anybody, and the web app links to it. |
| Typed words kept in the browser | Only in that window, and gone with the answer, with signing out or with closing the window. |
| A person with a real screen reader | Tries it once, before the first founder who is not Torian. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the screens layer.

| # | State | Answer |
|---|---|---|
| 1 | answered | a wrong or empty answer is refused with the name of the box: [the screens layer itself](requirements.md#the-screens-layer-itself) |
| 2 | answered | a page left open for an hour takes no answer to something that changed: [the runtime view](#runtime-view-a-founder-answers-a-question) |
| 3 | answered | a screen starts nothing by itself: [the runtime view](#runtime-view-a-founder-answers-a-question) |
| 4 | answered | with nothing that waits it says so: [the screens layer itself](requirements.md#the-screens-layer-itself) |
| 5 | open | not built: a mail that waits for a yes has no screen: [what is open](#decisions) |
| 6 | answered | a button pressed twice gives one answer: [the screens layer itself](requirements.md#the-screens-layer-itself) |
| 7 | answered | the person signs a hash of what they saw: [what the page is sent](#what-the-page-is-sent-and-what-it-sends-back) |
| 8 | open | not built: a break in somebody's browser is told to nobody: [screens to traces](requirements.md#screens-to-traces) |
| 9 | open | not built: a list of what a person answered before, where they could take one back: [the screens layer itself](requirements.md#the-screens-layer-itself) |
| 10 | answered | of two windows with one question the first answer counts: [the screens layer itself](requirements.md#the-screens-layer-itself) |
| 11 | answered | a window closed after the touch stops nothing: [the screens layer itself](requirements.md#the-screens-layer-itself) |
| 12 | answered | a button is shown only to who may press it, and the records decide again: [the screens layer itself](requirements.md#the-screens-layer-itself) |

## Open work

| What | Who has it |
|---|---|
| The invitation on the screen before the yes | the build of this layer, and it comes first |
| What a person answered before, and a way to look back | the build of this layer |
| Where the web app runs | [The web app](../D10-the-web-app/README.md) |
| Word to Naive when the page breaks in a browser | the [traces layer](../D13-15-traces/README.md) |
