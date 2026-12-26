# D13.11 The hosted Naive platform: the outside tools layer

Up: [The hosted Naive platform](../D13-hosted-platform/README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Layer: one part of the hosted Naive platform, and what passes between it and the others |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | test: each of the 62 [requirements](requirements.md) names what it rests on, and is proved by a run, never by a page (EE-558) |
| Evidence | runs of 2026-12-26 on a local Postgres, under [what was found](#what-was-found-by-running-it). Nothing ran on Neon |
| Encoded as schema | no |
| Implemented | in part. Of 62 requirements, 0 held, 49 held only against a stand-in, 3 failed and 10 had no test. This was counted on 2026-12-26 on a local checkout that also held the open pull requests, so main alone holds fewer. The rest is not built |
| Fold pass | new 2026-12-26. Torian has not verified it. What he decided is marked under [decisions](#decisions), and everything else is proposed |
| Sources | Torian 2026-12-25 21:14Z (every layer, every aspect, down to the plumbing), 21:38Z (the go), 2026-12-26 07:36Z (bring the layers into the master design) |
| Serves | FD7 |

## What it is

This layer is the one way a step of Naive reaches a service that belongs to somebody else. For the invitation that is the founder's own Gmail, and Nango stands between. The design is [Reaching an outside tool](../C5-channels-activities-conversations-identity-and-con/reaching-an-outside-tool.md) and [Email for a founder](../C5-channels-activities-conversations-identity-and-con/email-for-a-founder.md), and this view does not repeat them. It adds what is asked of the layer.

**How to read it.** A sentence of this view is settled only where [decisions](#decisions) names the record or the message that settled it. All the rest is a proposal that was tried, and Torian may change it.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder | Their own mailbox sends, once for each yes, and nothing else uses it. |
| Guest | Gets one mail, from a person they know, and none after a no. |
| Builder of a step | Asks for a job, such as sending a mail, and never for a vendor. |
| Google, Nango | Are told a random word for the person, and nothing of the business. |

## Context

One of the 15 layers of [the hosted Naive platform](../D13-hosted-platform/README.md). An arrow says which layer hands something to which. What passes is under [relationships](#relationships).

```mermaid
flowchart LR
  me["Outside tools"]
  runtime["Runtime"] --> me
  me --> records["Records"]
  identity["Identity"] --> me
  screens["Screens"] --> me
  me --> traces["Traces"]
```

## Black box

What the layer gives, and what it needs from others. The codes are those of [the requirements](requirements.md).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | A business works with the accounts it already has: the invitation leaves from the founder's own mailbox, and the answer comes back there. (OUT-1) | The accounts a business already has. |
| Function | One mail is drafted, read back, allowed and sent once, however often it is asked for. (OUT-4) | A job and its input, from a step of the [runtime layer](../D13-6-runtime/README.md). |
| Authority | A change leaves only when its connection may do that job and a person said yes to exactly this. (OUT-11) | A person's yes to exactly this. |
| Behavior | A connection is declared, connected, failing or revoked, and only signing in, a refused call or its end moves it. (OUT-16) | The vendor's answer, or none. |
| Structure | Each try of a change is one row, written before it leaves, with the tool's own ids as its result and no word and no address. (OUT-21) | The tables of the [records layer](../D13-7-records/README.md). |
| Derivation | A reply is a person's, a machine's or a returned mail, by rules over its headers, and it says which. (OUT-24) | The headers of a mail. |
| Effects | One yes, one mail. (OUT-27) | Gmail, through Nango. |
| Observation | Every call says how it ended in one word, for which job and at which tool. (OUT-33) | The spans of the [traces layer](../D13-15-traces/README.md). |

## White box

How each aspect is met. A binding of "none" gives the reason why no code on main stands there on 2026-12-26.

| Aspect | How | Binding |
|---|---|---|
| Purpose | A connection belongs to one person and one service. | `C5:connection` |
| Function | One port with a list of jobs, and one adapter that knows the vendor. | none: the port and its adapter wait on pull request 1708 |
| Authority | Postgres checks the connection, its rights and the yes before a call leaves. | none: the check waits on pull request 1708 |
| Behavior | A connection is declared, connected, failing or revoked. A call is calling, done, failed or unclear. | `C5:connection` |
| Structure | One row for each try of a change, written before it leaves, with no word and no address in it. | none: the table of calls waits on pull request 1708 |
| Derivation | Whether a reply is a person's, a machine's or a returned mail is worked out by rules. | none: the rules wait on pull request 1712 |
| Effects | One yes, one mail. A call whose end is unknown is looked up and never made again to be safe. | none: the call waits on pull request 1708 |
| Observation | Each call says how it ended in one word, with the vendor's own id. | `packages/naive/src/core/effect/tracer.ts` |

The tables, columns, guards and functions each requirement rests on are listed in [the parts](requirements.md#the-parts).

## Relationships

| From and to | What passes | Requirements |
|---|---|---|
| [runtime](../D13-6-runtime/README.md) to outside tools | a job (`mail-draft`, `mail-send`, `mail-replies`), the connection, the name of what it is about, and its words; back: the tool's own ids, or one of five errors | [17](../D13-6-runtime/requirements.md#runtime-to-outside-tools) |
| outside tools to [records](../D13-7-records/README.md) | a question for one address: `address_for('o-1')`, and back one email address; the start and the end of a call: key, hashes of what was asked and allowed, state, outcome with the tool's own ids; a yes: the hash of exactly what was seen; a reply: the mail's id at Gmail, its time, and what it answers, without its words | [24](../D13-7-records/requirements.md#outside-tools-to-records) |
| [identity](../D13-8-identity/README.md) to outside tools | the person's session: business, person, and the AI or run between them; back: a link for that person alone, or a refusal | [12](requirements.md#identity-to-outside-tools) |
| [screens](../D13-9-screens/README.md) to outside tools | a signed wish: connect or disconnect, the business and the connection; back: the link to sign in, then the mailbox's address to show, or why not | [10](requirements.md#screens-to-outside-tools) |
| outside tools to [traces](../D13-15-traces/README.md) | a span for each call: service, job, read or change, the row it wrote, how it ended; a span for each request to the vendor: its status and its id for the call | [5](requirements.md#outside-tools-to-traces) |

## One mail, as rows

After invitation `o-1` was sent, from a recorded run:

`account`: the founder's sign-in.

| connection | service | person | ref | outside | account_hash |
|---|---|---|---|---|---|
| google-mail-1 | google-mail | founder | a random word, all that Nango is told | sign-in-2, Nango's name for it | a hash of the mailbox's address |

`permit`: the founder's yes to exactly what they saw.

| key | connection | job | covers |
|---|---|---|---|
| o-1/send | google-mail-1 | mail-send | a hash of the address, the subject and the words |

`call`: one row for each try of each change.

| key | n | job | state | outcome | via |
|---|---|---|---|---|---|
| o-1/draft | 1 | mail-draft | done | `{"draft":"t2","thread":"t3"}` | the founder's AI |
| o-1/send | 1 | mail-send | done | `{"mail":"t4","thread":"t3"}` | |

No row holds an address or a word of the mail. Those are in the founder's mailbox, and the address is in the records' own `contact_detail`.

## Runtime view: one mail, and a sign-in that breaks

```mermaid
sequenceDiagram
  participant F as Founder on Naive's page
  participant S as Step of the run
  participant P as Port and Postgres
  participant N as Nango
  participant G as Gmail
  F->>P: connect my Gmail, signed with a touch
  P->>N: a link for ref
  F->>G: signs in at Google itself
  P->>N: is ref signed in?
  P->>P: connection is connected
  S->>P: send o-1
  P->>P: allowed? a yes to exactly this? write the call
  P->>N: send-draft, with the call's own key
  alt Gmail answers
    N->>G: send
    G-->>P: mail t4
    P->>P: call is done
  else the sign-in is refused
    N-->>P: invalid credentials
    P->>P: call failed, may be tried again. connection is failing
    Note over F: proposed: the founder is asked to sign in again
    F->>G: signs in again, same connection
    S->>P: send o-1 again, and one mail leaves
  else no answer
    P->>P: call is unclear
    Note over P: after 3 minutes it can no longer land
    P->>N: is a mail of thread t3 among the sent ones?
    P->>P: done if it is there, failed if it is not
  end
```

1. **Start.** The founder connects their Gmail. The node `connection/google-mail-1` goes from `declared` to `connected`.
2. **The check.** Before a mail leaves, Postgres looks at the connection, its rights, and the yes. It writes the row `call` first. Without that row nothing leaves.
3. **The person decides.** The yes is a hash of what the founder saw. When the draft changed since, it counts no more, and they are asked again.
4. **Failure path.** A sign-in that Google ended makes the connection `failing`, and nothing leaves. The founder signs in again on the same connection. The same mail then goes once, with the yes it already had.
5. **Failure path.** No answer means nobody knows. The port waits until the mail can no longer land, looks, and never sends again to be safe. When Gmail cannot say, a person looks.
6. **End.** `call` is `done` or `failed`, and never both. One mail left, or none.

## What was found by running it

Dated evidence, from runs on 2026-12-25 and 2026-12-26. A draft named here is on no branch unless a pull request is named.

| What | What happened | State of a fix |
|---|---|---|
| A tool that says "too many calls, wait 7 seconds" | the port gave up at once, and the run would end. The design says that the port waits, inside the step's time | fixed in [#1732](https://github.com/MGNMTY/Naive/pull/1732), not merged. It waits up to 20 seconds, twice at most, and tells a longer wait. The proofs here run without it |
| An owner takes a right away from their own connection | it became a draft that waited for the co-founder's yes, and the mail left meanwhile | none yet. The rule that nobody approves their own work is right for giving a right, and wrong for taking one away. Ending the whole connection does count at once |
| The row of a call does not name its trace | the span names the row, and nothing leads back | none yet. It is the same gap as in [the records layer](../D13-7-records/README.md), and one column mends both |

What held: another business and the co-founder reach nothing, six presses at once make one connection, a founder who left sends nothing, ending a connection while a mail is on its way records that mail and stops the next one, an answer in a strange shape counts as no answer, no transaction stays open while a tool is slow, no request carries our trace, and only one file knows Nango.

## What real Gmail showed

From the record of that run, which this page did not repeat:

| Seen on real Gmail | Not seen there, and so known from the stand-in only |
|---|---|
| one mail for one yes, also when it was asked for twice | a tool that says too many calls |
| a send whose answer was lost, and one whose program was killed: found, and not sent again | eight steps that send one mail at once |
| a draft that a person changed is held back until a new yes | a lost draft that a person changed |
| an answer written by hand is read as a person's | a machine's answer, and a returned mail |
| access taken away at Google: the next call is refused, and the connection is `failing` | signing in again on the same connection, after which the waiting mail goes |
| ending a connection leaves no sign-in at Nango | two people with two mailboxes, another business, a founder who left |

It also corrected the design: Gmail replaces a draft's Message-ID, so a lost draft is found by a header of our own.

## Models

No TLA+ or Lean model belongs to this view yet. The runs above are its evidence.

## Quality

The four questions beyond "does it work", for the layer itself ([ISO/IEC 25010](ref:iso-iec-25010)). Those of each connection stand with it in [the requirements](requirements.md).

| Characteristic | Question | What must hold |
|---|---|---|
| Reliability: fault tolerance | What happens on each error? | Whatever goes wrong at a tool reaches the founder as a sentence that says what happened and what they can do. (OUT-2) A tool that says too many calls, and for how long, is waited for inside the step's time. A longer pause is told to the run. (OUT-5) A tool that is down is said to be down, nothing is made up, and later the same work goes on. (OUT-6) And 7 more in [the requirements](requirements.md#the-outside-tools-layer-itself). |
| Functional suitability and capacity | What happens at the edges? | A founder whose mail is at Outlook can invite people as one with Gmail can. (OUT-3) A conversation too long to read to its end, or a mail in parts that cannot be read, says that some of it may be missing. (OUT-8) An owner who takes a right away from their own connection is obeyed at once, and does not wait for somebody else's yes. (OUT-13) And 6 more in [the requirements](requirements.md#the-outside-tools-layer-itself). |
| Functional correctness, side by side | What if two happen at once? | Eight steps that send one mail at the same moment send one, and all eight hear the same answer. (OUT-9) A connection that is ended while a mail is on its way lets that one be recorded, and no other leaves. (OUT-14) Six presses of the button at the same moment make one connection. (OUT-19) And 1 more in [the requirements](requirements.md#the-outside-tools-layer-itself). |
| Reliability: recoverability | What if it dies halfway? | A program that dies in the middle of a call leaves its record, and the next one looks before it does anything. (OUT-10) An ended connection stays ended whatever dies: its sign-in is deleted at the vendor then, or the next time somebody looks. (OUT-15) A call with no answer is `unclear`. It is looked up only when it can no longer land, and is never made again to be safe. (OUT-20) And 1 more in [the requirements](requirements.md#the-outside-tools-layer-itself). |

## Standards

- The Internet Message Format for a mail's own headers, as Gmail writes them.
- The services' own rules: [Gmail's API](https://developers.google.com/workspace/gmail/api/guides) and [Nango](https://nango.dev/docs).

## Decisions

Settled:

| Point | Settled by |
|---|---|
| Every step reaches an outside tool one way, through the connection port, and only the adapter names Nango | [EE-553](../../decisions/EE-553.json) |
| Nango keeps the sign-ins, and Naive never holds a credential | [EE-362](../../decisions/EE-362.json) |
| A one to one mail leaves from the founder's own mailbox, with a yes for each person | [EE-555](../../decisions/EE-555.json) |
| Naive builds no email service of its own for now | [EE-555](../../decisions/EE-555.json) |
| A broken sign-in is `failing`, and the founder is asked to sign in again | [Reaching an outside tool](../C5-channels-activities-conversations-identity-and-con/reaching-an-outside-tool.md), part 3 |
| A stand-in is no proof of what a real service does | [EE-552](../../decisions/EE-552.json) |

Proposed, and not decided:

| Point | Recommendation |
|---|---|
| How many interview invitations leave one mailbox in a day | 20. A founder who writes to more people than that by the day is running a campaign, and that goes through Resend. |
| What a run may do over a connection | Only the jobs it was given by name when it started, such as drafting and sending. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the outside tools layer.

| # | State | Answer |
|---|---|---|
| 1 | answered | an answer in another shape counts as no answer, and is looked up: [the outside tools layer itself](requirements.md#the-outside-tools-layer-itself) |
| 2 | answered | the draft is read again right before it leaves, and a changed one waits for a new yes: [the runtime view](#runtime-view-one-mail-and-a-sign-in-that-breaks) |
| 3 | answered | only a step or a person starts a call, and a call starts nothing: [the runtime view](#runtime-view-one-mail-and-a-sign-in-that-breaks) |
| 4 | answered | without a connection nothing leaves, and the refusal names what is missing: [identity to outside tools](requirements.md#identity-to-outside-tools) |
| 5 | open | not built: asking the founder to sign in again when a connection is `failing`: [screens to outside tools](requirements.md#screens-to-outside-tools) |
| 6 | answered | a change has one key, and the same key never makes a second one: [the outside tools layer itself](requirements.md#the-outside-tools-layer-itself) |
| 7 | answered | an address with more than one mailbox in it never becomes a draft: [the outside tools layer itself](requirements.md#the-outside-tools-layer-itself) |
| 8 | open | not built: a count of the mails of a day, and waiting when a tool says too many calls: [what was found](#what-was-found-by-running-it) |
| 9 | answered | a mail cannot be called back, so it needs a person's yes to its exact words: [the runtime view](#runtime-view-one-mail-and-a-sign-in-that-breaks) |
| 10 | answered | eight steps that send one mail send it once: [the outside tools layer itself](requirements.md#the-outside-tools-layer-itself) |
| 11 | answered | a call is written before it leaves, so whoever comes next knows to look: [the outside tools layer itself](requirements.md#the-outside-tools-layer-itself) |
| 12 | answered | only the owner of a mailbox connects it and says yes, and an AI or a run never does: [identity to outside tools](requirements.md#identity-to-outside-tools) |

## Open work

| What | Who has it |
|---|---|
| Asking the founder to sign in again when a connection is `failing` | the [screens layer](../D13-9-screens/README.md) |
| Taking a right away from one's own connection, at once | the build of this layer |
| A count of the mails of a day | the build of this layer, after Torian's answer of the question asked on 2026-12-26 |
| A trace named in the row of each call | the [traces layer](../D13-15-traces/README.md) |
| The cases that ran on a stand-in only, on the two test mailboxes | the build of this layer |
