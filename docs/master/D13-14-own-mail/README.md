# D13.14 The hosted Naive platform: the own mail layer

Up: [The hosted Naive platform](../D13-hosted-platform/README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Layer: one part of the hosted Naive platform, and what passes between it and the others |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | test: each of the 24 [requirements](requirements.md) names what it rests on, and is proved by a run, never by a page (EE-558) |
| Evidence | runs of 2026-12-26 on a local Postgres, under [what was found](#what-was-found). Nothing ran on Neon |
| Encoded as schema | no |
| Implemented | in part. Of 24 requirements, 0 held, 0 held only against a stand-in, 18 failed and 6 had no test. This was counted on 2026-12-26 on a local checkout that also held the open pull requests, so main alone holds fewer. The rest is not built |
| Fold pass | new 2026-12-26. Torian has not verified it. What he decided is marked under [decisions](#decisions), and everything else is proposed |
| Sources | Torian 2026-12-25 21:14Z (every layer, every aspect, down to the plumbing), 21:38Z (the go), 2026-12-26 07:36Z (bring the layers into the master design) |
| Serves | FD7 |

## What it is

This layer is Naive's own mail to a founder: that a step waits for them, and a code when they first sign up. A mail to a guest is no part of it. That leaves from the founder's own mailbox, through the [outside tools layer](../D13-11-outside-tools/README.md).

**How to read it.** A sentence of this view is settled only where [decisions](#decisions) names the record or the message that settled it. All the rest is a proposal that was tried, and Torian may change it.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder who is away | Hears once that a step waits, and is not written to again and again. |
| Whoever reads a mailbox that is not theirs | Learns nothing of the business from the mail. |
| Whoever keeps the Naive platform running | Learns that mails bounce or are refused. |

## Context

One of the 15 layers of [the hosted Naive platform](../D13-hosted-platform/README.md). An arrow says which layer hands something to which. What passes is under [relationships](#relationships).

```mermaid
flowchart LR
  me["Own mail"]
  identity["Identity"] --> me
  harness["Harness"] --> me
  me --> traces["Traces"]
```

## Black box

What the layer gives, and what it needs from others. The codes are those of [the requirements](requirements.md).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | A founder who is away hears that a step waits for them, 15 minutes after it was asked. (OWN-1) | A question nobody answered, from the [harness layer](../D13-10-harness/README.md). |
| Function | The mail is one fixed sentence and one link, and names no business, no person and no work. (OWN-3) | A person's proved address. |
| Authority | A mail goes only to an address that its person proved. (OWN-6) | A code the person typed back. |
| Behavior | A mail that Cloudflare took is not called arrived until Cloudflare says so. (OWN-9) | Cloudflare's answer, and its later news of the mail. |
| Structure | An address is kept once, in the shared database, and in no business's records. (OWN-14) | The shared database. |
| Derivation | How many mails a person got today is counted from the rows. (OWN-15) | The rows of the day. |
| Effects | One question gives one mail, however many programs try. (OWN-16) | Cloudflare's email service. |
| Observation | The founder sees on the page that a mail went out, or that their address takes none. (OWN-19) | The spans of the [traces layer](../D13-15-traces/README.md). |

## White box

How each aspect is met. A binding of "none" gives the reason why no code on main stands there on 2026-12-26.

| Aspect | How | Binding |
|---|---|---|
| Purpose | One mail, 15 minutes after the question was first shown. | none: nothing on main sends Naive's own mail |
| Function | One fixed sentence and one link, sent through Cloudflare's email service. | none: nothing on main sends Naive's own mail |
| Authority | A mail goes only to an address its person proved, and never to one that bounced or complained. | none: no table on main holds a person's own address |
| Behavior | The notice is planned, sending, accepted, delivered, failed or unclear. | none: the notice is not on main |
| Structure | Three tables: the mailbox of a person, the notice, and the news of a mail. | none: the shared database is not on main |
| Derivation | How many mails a person got today is counted from the rows. | none: the notice is not on main |
| Effects | One question gives one mail, however many programs try. One with no answer is sent once more. | none: nothing on main sends Naive's own mail |
| Observation | The question says that a mail went out, and the span holds neither address nor link. | none: nothing on main sends Naive's own mail |

The tables, columns, guards and functions each requirement rests on are listed in [the parts](requirements.md#the-parts).

## Relationships

| From and to | What passes | Requirements |
|---|---|---|
| [identity](../D13-8-identity/README.md) to own mail | a person's address, and a link or a code for them (not built) | [6](../D13-8-identity/requirements.md#identity-to-own-mail) |
| [harness](../D13-10-harness/README.md) to own mail | the question's code, the person it is for, and when it was first shown | [9](../D13-10-harness/requirements.md#harness-to-own-mail) |
| own mail to [traces](../D13-15-traces/README.md) | one span for each attempt: how it ended, in one word | [4](requirements.md#own-mail-to-traces) |

## The rows of one mail

| table | row |
|---|---|
| `mailbox` | person `p1`, address `test.founder@example.com`, proved 2026-12-26, stopped empty |
| `notice` | person `p1`, about `q1`, link `https://naive.example/q/q1`, state `accepted`, tries 1, message `<m1@naive.example>` |
| `mail_event` | id `e1`, message `<m1@naive.example>`, type `message.delivered` |

The mail itself is the same for everybody: "Naive needs an answer from you to go on", the link, and that the page asks for a passkey. It names no business, because whoever reads a mailbox is not known to be the founder.

Proposed: the tables are in the shared database, because a person's address belongs to no business. They are written in the SQL that Postgres and D1 share, so either choice for that database works.

## Runtime view: a founder is away, and Cloudflare is slow

```mermaid
sequenceDiagram
  participant H as Harness layer
  participant S as Shared database
  participant N as Program that sends
  participant C as Cloudflare
  participant F as Founder
  H->>S: a question waits: plan a mail in 15 minutes
  alt they answer in time
    F->>S: answered, the mail is called off
  else nobody answers
    N->>S: take the mail that is due
    N->>C: send
    alt Cloudflare takes it
      C-->>N: 200 and an id: accepted
      C->>S: message.delivered, by the queue
    else no answer
      N->>S: unclear, look again in 10 minutes
      N->>C: send, once more
    else refused for good
      C-->>N: 403: failed
    end
    C->>F: a step is waiting for you
    F->>H: opens the link with their passkey
  end
```

1. **Start.** A question is shown, and a mail is planned for 15 minutes later.
2. **It is sent.** One program takes the notice node, which becomes `sending`. Seven others that try find it taken.
3. **It arrives.** Cloudflare's 200 only makes it `accepted`. The event that follows makes it `delivered`.
4. **Failure path.** No answer comes. Cloudflare has no key that stops a second mail, so nobody can know whether it left. It is sent once more, because a mail that comes twice does less harm than a step that waits for ever.
5. **Failure path.** The address bounces, or the person calls it spam. The mailbox is stopped, and nothing goes there again.
6. **End.** The founder opens the link, and the page asks for their passkey.

## What was found

Dated evidence, from runs on 2026-12-25 and 2026-12-26. A draft named here is on no branch unless a pull request is named.

Read in Cloudflare's pages on 2026-12-26:

- A [200 does not say that the mail arrived](https://developers.cloudflare.com/email-service/api/send-emails/rest-api/). It can still be dropped as spam, and only a later event says so.
- The [events of a mail](https://developers.cloudflare.com/email-service/reference/event-subscriptions/) come over a queue. The program that sends has to read that queue, or it never learns of a bounce.
- A new account has a [small limit a day](https://developers.cloudflare.com/email-service/platform/limits/), and its size is not on the page. Over it, the answer is 429.
- No page read here names a key that would stop the same mail from being sent twice.

Found by running it: the news of a mail can come before the answer to it was written down. The draft keeps the news and puts the two together, whichever is first. All fifteen cases hold on both databases.

## Models

No TLA+ or Lean model belongs to this view yet. The runs above are its evidence.

## Quality

The four questions beyond "does it work", for the layer itself ([ISO/IEC 25010](ref:iso-iec-25010)). Those of each connection stand with it in [the requirements](requirements.md).

| Characteristic | Question | What must hold |
|---|---|---|
| Reliability: fault tolerance | What happens on each error? | Each answer Cloudflare documents means one thing for the mail: taken, later, never, or unclear. (OWN-4) Who calls a mail spam gets no more, whatever is heard after. (OWN-7) When Cloudflare is asked too often, the mail waits five minutes and goes then. (OWN-10) And 2 more in [the requirements](requirements.md#the-own-mail-layer-itself). |
| Functional suitability and capacity | What happens at the edges? | A code proves an address the first time somebody signs up. (OWN-2) An answer in time stops the mail. (OWN-5) Cloudflare's token and the person's address are in no span, and the token is in no row. (OWN-8) And 2 more in [the requirements](requirements.md#the-own-mail-layer-itself). |
| Functional correctness, side by side | What if two happen at once? | The same news twice changes nothing. (OWN-12) |
| Reliability: recoverability | What if it dies halfway? | A program that dies with a mail in hand does not hold it for ever. (OWN-13) |

## Standards

- Cloudflare's [email service](https://developers.cloudflare.com/email-service/) and its own limits. No standard is adopted here.

## Decisions

Settled:

| Point | Settled by |
|---|---|
| Naive's own mail to its users goes through Cloudflare, and no other mail does | [EE-555](../../decisions/EE-555.json) |
| One mail when a question was not answered for 15 minutes, with a sentence and a link | [EE-554](../../decisions/EE-554.json) |
| Sign-ins and memberships are in a small shared database | Torian, 2026-12-25 22:32Z, message cmsg_01TRojivaFzywKqAKrsycdv8U9x6kYDX5euXyr4o9CQuDC |

Proposed, and not decided:

| Point | Recommendation |
|---|---|
| Whether the shared database holds a founder's own address | Yes, the founder's own and nobody else's. Torian's yes to the shared database did not name an address. |
| A mail whose end is unclear | Once more after ten minutes, and never a third time. |
| How many mails a day to one person | Three, over all their businesses. The rest wait on the page. |
| Who hears that Cloudflare refuses our mail | Our own staff, with the other alarms of the Naive platform, which nobody has designed yet. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the own mail layer.

| # | State | Answer |
|---|---|---|
| 1 | answered | an answer nobody can read is unclear, and refused for good is not tried again: [the own mail layer itself](requirements.md#the-own-mail-layer-itself) |
| 2 | answered | an answer in time calls the mail off: [the runtime view](#runtime-view-a-founder-is-away-and-cloudflare-is-slow) |
| 3 | answered | a question nobody answered starts it: [the runtime view](#runtime-view-a-founder-is-away-and-cloudflare-is-slow) |
| 4 | answered | an address nobody proved gets nothing: [the own mail layer itself](requirements.md#the-own-mail-layer-itself) |
| 5 | answered | 15 minutes, then ten more when it is unclear: [the runtime view](#runtime-view-a-founder-is-away-and-cloudflare-is-slow) |
| 6 | answered | one row for one person and one question: [the rows](#the-rows-of-one-mail) |
| 7 | not applicable | no model writes this mail |
| 8 | answered | three a day for one person: [the own mail layer itself](requirements.md#the-own-mail-layer-itself) |
| 9 | answered | the mail says nothing of the work, and the address is in no span: [the rows](#the-rows-of-one-mail) |
| 10 | answered | eight programs send one mail: [the runtime view](#runtime-view-a-founder-is-away-and-cloudflare-is-slow) |
| 11 | answered | a mail whose program died is unclear after two minutes: [the own mail layer itself](requirements.md#the-own-mail-layer-itself) |
| 12 | open | not built: the page shows that a mail went out: [the own mail layer itself](requirements.md#the-own-mail-layer-itself) |

## Open work

| What | Who has it |
|---|---|
| The three tables and the program that sends | the build of this layer |
| Reading Cloudflare's queue, so that a bounce is heard | the build of this layer |
| The page that says a mail went out | the [screens layer](../D13-9-screens/README.md) |
| Turning on Naive's domain for sending | Torian, asked on 2026-12-26 |
