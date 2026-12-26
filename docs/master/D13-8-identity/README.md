# D13.8 The hosted Naive platform: the identity layer

Up: [The hosted Naive platform](../D13-hosted-platform/README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Layer: one part of the hosted Naive platform, and what passes between it and the others |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | test: each of the 45 [requirements](requirements.md) names what it rests on, and is proved by a run, never by a page (EE-558) |
| Evidence | runs of 2026-12-26 on a local Postgres, under [what was found](#what-was-found-by-running-it). Nothing ran on Neon |
| Encoded as schema | no |
| Implemented | in part. Of 45 requirements, 27 held, 0 held only against a stand-in, 3 failed and 15 had no test. This was counted on 2026-12-26 on a local checkout that also held the open pull requests, so main alone holds fewer. The rest is not built |
| Fold pass | new 2026-12-26. Torian has not verified it. What he decided is marked under [decisions](#decisions), and everything else is proposed |
| Sources | Torian 2026-12-25 21:14Z (every layer, every aspect, down to the plumbing), 21:38Z (the go), 2026-12-26 07:36Z (bring the layers into the master design) |
| Serves | FD3 |

## What it is

This layer says who somebody is, how they prove it, and how they come into a business and leave it. What a person may then do is worked out in the [records layer](../D13-7-records/README.md).

**How to read it.** A sentence of this view is settled only where [decisions](#decisions) names the record or the message that settled it. All the rest is a proposal that was tried, and Torian may change it.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder | One sign-in opens each of their businesses, and a lost laptop can be shut out. |
| Co-founder or helper | Has their own keys, and is out everywhere at once when they leave. |
| Guest | Is a contact, and gets no account, no key and no role. |
| Naive's own staff | Can never open a business, or decide who somebody is. |

## Context

One of the 15 layers of [the hosted Naive platform](../D13-hosted-platform/README.md). An arrow says which layer hands something to which. What passes is under [relationships](#relationships).

```mermaid
flowchart LR
  me["Identity"]
  work_catalogue["Work catalogue"] --> me
  me --> runtime["Runtime"]
  me --> records["Records"]
  me --> screens["Screens"]
  me --> own_mail["Own mail"]
  me --> traces["Traces"]
  me --> harness["Harness"]
  me --> outside_tools["Outside tools"]
```

## Black box

What the layer gives, and what it needs from others. The codes are those of [the requirements](requirements.md).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | One sign-in opens each business a person belongs to, and nothing else. (IDE-1) | None. |
| Function | A person proves who they are with a passkey on their own device. Naive keeps no password and no secret of theirs. (IDE-3) | A touch on the person's own device. |
| Authority | Neither a person's key nor an AI's can make a key, prolong one, or let somebody in by itself. (IDE-8) | The role a founder gave. |
| Behavior | A founder lets a co-founder in, who gets the role that was named and keys of their own. (IDE-13) Somebody whose role changes keeps their keys, and may do at once what the new role may. (IDE-15) | A founder's act that lets somebody in or out. |
| Structure | What somebody was in a business stays, with its beginning and its end, after they left. (IDE-19) | The shared database. |
| Derivation | Who is asking is worked out from the key on each call. A name that the caller writes themselves counts for nothing. (IDE-21) | The key on each call. |
| Effects | Not applicable: signing in changes nothing outside Naive. The passkey stays on the person's device, and the mails are asked under identity to own mail. | The [own mail layer](../D13-14-own-mail/README.md), for a code and a warning. |
| Observation | A person sees where they are signed in, with which keys and since when, and can end each. (IDE-23) | The spans of the [traces layer](../D13-15-traces/README.md). |

## White box

How each aspect is met. A binding of "none" gives the reason why no code on main stands there on 2026-12-26.

| Aspect | How | Binding |
|---|---|---|
| Purpose | One account for a person, and a membership for each business. | none: sign-in on the page waits on pull request 1710 |
| Function | Better Auth checks a passkey. Naive keeps no password. | none: sign-in on the page waits on pull request 1710 |
| Authority | A key is read in Postgres at the start of every transaction, and no key makes another. | none: the keys wait on pull request 1709 |
| Behavior | A membership begins and ends, and the keys end with it. | none: the membership table waits on pull request 1709 |
| Structure | Rows for a person, a membership, a key and a passkey. Of a key only a hash is kept. A signing key of the business is another thing. | `B12:signing-key` |
| Derivation | Who is asking is worked out from the key, and never from a name in the call. | none: the function that reads a key waits on pull request 1709 |
| Effects | Proposed: a person is told before their key runs out. | none: no such mail is sent on main |
| Observation | Proposed: a person sees where they are signed in and can end each. | none: no page shows a person's keys |

The tables, columns, guards and functions each requirement rests on are listed in [the parts](requirements.md#the-parts).

## Relationships

| From and to | What passes | Requirements |
|---|---|---|
| [work catalogue](../D13-1-work-catalogue/README.md) to identity | the kinds of record a run may read and write | [5](../D13-1-work-catalogue/requirements.md#work-catalogue-to-identity) |
| identity to [runtime](../D13-6-runtime/README.md) | a key, held in the memory of the program that works, and used again at each step; the name of who speaks for the person, such as `run 1.1.2` | [10](../D13-6-runtime/requirements.md#identity-to-runtime) |
| identity to [records](../D13-7-records/README.md) | the key, as text, in `sign_in(key)` at the start of every transaction; back: business, person, and the AI between them, or no row | [22](../D13-7-records/requirements.md#identity-to-records) |
| identity to [screens](../D13-9-screens/README.md) | a cookie that names the browser's sign-in, and from it a short key to each business of the person; back: what the passkey signed, for one exact statement | [12](requirements.md#identity-to-screens) |
| identity to [own mail](../D13-14-own-mail/README.md) | a person's address, and a link or a code for them (not built) | [6](requirements.md#identity-to-own-mail) |
| identity to [traces](../D13-15-traces/README.md) | a span for each sign-in: whether it was refused, with no name and no key | [3](requirements.md#identity-to-traces) |
| identity to [harness](../D13-10-harness/README.md) | the AI's key, from the harness's settings, with every call; back: the business it opens and the name it speaks for, or a refusal with a reason | [11](../D13-10-harness/requirements.md#identity-to-harness) |
| identity to [outside tools](../D13-11-outside-tools/README.md) | the person's session: business, person, and the AI or run between them; back: a link for that person alone, or a refusal | [12](../D13-11-outside-tools/requirements.md#identity-to-outside-tools) |

## Three people and their keys, as rows

An example made up for this page, in the shape of the real tables.

`person` and `member`: who they are, and what they are in a business.

| business | person | role | since | until |
|---|---|---|---|---|
| test-business | test-founder | founder | 2026-12-01 | |
| test-business | test-cofounder | founder | 2026-12-01 | 2026-12-20 |
| test-business | test-helper | helper | 2026-12-05 | |

`access`: the keys. Only a hash of each is kept.

| token_sha256 | business | person | via | until |
|---|---|---|---|---|
| 9f2c… | test-business | test-founder | | 90 days after it was made |
| 41ab… | test-business | test-founder | their AI | 90 days after it was made |
| c07e… | test-business | test-founder | | 2 minutes after the page asked for it |

`sign_in.passkey` holds the public half of a passkey, `sign_in.session` a browser that is signed in, for 12 hours, and `sign_in.answer` each statement a person signed, word for word.

A guest who is invited to an interview is in none of these. They are a contact in the records.

## Runtime view: a founder answers, and a founder leaves

```mermaid
sequenceDiagram
  participant F as Founder, in their browser
  participant S as Page's server
  participant I as Identity, in Postgres
  participant R as Records, in Postgres
  F->>S: open the question
  S->>I: whose sign-in is this cookie?
  I-->>S: a key to each of their businesses, for 2 minutes
  S->>R: what waits, with that key
  R-->>F: the invitation to o-1
  F->>S: press yes
  S-->>F: the exact words to sign
  F->>S: touch of the passkey
  S->>I: is this their passkey, on these words, for the first time?
  alt the founder still belongs to the business
    S->>R: yes, with their key
    R-->>F: your answer is in
  else they left while the page was open
    I-->>S: no key
    S-->>F: nothing here for you
  end
```

1. **Start.** The founder opens the link from their harness. The link carries no right.
2. **Who is it.** The cookie names a sign-in. Postgres makes a key to each of that person's businesses, and the browser never sees it.
3. **The person decides.** The passkey signs the hash of the exact answer. The node is the question of the run, and it goes from open to answered.
4. **Failure path.** Somebody who left gets no key, also when their page was open and their sign-in is still good.
5. **Failure path.** A second copy of the same signature finds nothing left to sign.
6. **End.** The answer is kept with its signature, and the short key runs out by itself.

## What was found by running it

Dated evidence, from runs on 2026-12-25 and 2026-12-26. A draft named here is on no branch unless a pull request is named.

| What | What happened | State of a fix |
|---|---|---|
| A founder left and came back | their old key opened the business again, and so did their AI's old key. Whoever had found one of them in between was let back in with them | drafted, 13 lines: the keys end when the person leaves. The test holds with it, and a change of role still keeps the keys |
| A lost passkey | there is no way back. The table refuses a second passkey, though EE-342 decided that one is made at setup | none yet. It is a build of its own: the second passkey, the recovery person and the seven days |
| Who let somebody in, or out | `member` says what somebody was and until when, and not who decided it | none yet. Two columns, once there is a way to let somebody in |

Found by reading, with no test because there is nothing to run: nobody can be let into a business after it was made, no key can be ended before it runs out, and a person cannot see where they are signed in.

What held: both founders cannot leave at once, somebody who left is out with every key and on the page, no key makes another key, an AI cannot add a passkey, the page's own server reads nothing while nobody is signed in, and no name or key stands in a span.

## Models

No TLA+ or Lean model belongs to this view yet. The runs above are its evidence.

## Quality

The four questions beyond "does it work", for the layer itself ([ISO/IEC 25010](ref:iso-iec-25010)). Those of each connection stand with it in [the requirements](requirements.md).

| Characteristic | Question | What must hold |
|---|---|---|
| Reliability: fault tolerance | What happens on each error? | Somebody who lost their only passkey gets back in without anybody at Naive deciding who they are. (IDE-2) A sign-in that ended, was made up or was forged gives no key and no reason. (IDE-4) An AI cannot add a passkey for its person, and is told why. (IDE-9) And 3 more in [the requirements](requirements.md#the-identity-layer-itself). |
| Functional suitability and capacity | What happens at the edges? | A key the page makes for itself lasts for one request and a little more, and is then cleared away. (IDE-5) The server of the page can read no record, no member and no key while nobody is signed in. (IDE-10) A founder can shut out one key at once, such as that of a lost laptop, and the others go on. (IDE-11) And 2 more in [the requirements](requirements.md#the-identity-layer-itself). |
| Functional correctness, side by side | What if two happen at once? | Two links for a first passkey, or one link used twice at the same moment, leave one passkey. (IDE-6) Two founders who leave in the same moment cannot leave a business with nobody who may say yes. (IDE-12) Somebody who leaves while their run is at work takes their rights with them, and the run stops or is taken over by another founder. (IDE-17) |
| Reliability: recoverability | What if it dies halfway? | When a first passkey breaks off in the middle, the person asks for a new link and loses nothing. (IDE-7) Who is in a business is the same in its own database and in the small shared one, also after a program died between the two. (IDE-18) |

## Standards

- [Web Authentication](https://www.w3.org/TR/webauthn-3/) (W3C): passkeys, through Better Auth.
- [OWASP ASVS](ref:owasp-asvs): how long a sign-in lasts and how it ends.

## Decisions

Settled:

| Point | Settled by |
|---|---|
| Better Auth does the signing in, and we run it ourselves | [EE-363](../../decisions/EE-363.json) |
| The way back after a lost passkey: a second passkey at setup, one recovery person, and seven days in which the founder can stop it. Nobody at Naive can open a business | [EE-342](../../decisions/EE-342.json) |
| The page asks for the passkey for each answer. This replaces the part of EE-342 in which one sign-in signed most answers | [EE-554](../../decisions/EE-554.json) |
| Sign-ins and memberships are in the small shared database | [EE-559](../../decisions/EE-559.json) |
| A run acts as itself and needs nobody's key | [EE-560](../../decisions/EE-560.json) |
| When somebody leaves, the work they started stops | [EE-590](../../decisions/EE-590.json) |
| Only a founder with full rights lets people in | [EE-590](../../decisions/EE-590.json) |

Proposed, and not decided:

| Point | Recommendation |
|---|---|
| Which database says who belongs to a business | The business's own, because its rights are there and it refuses in the same transaction. The shared one is only the list that finds it. |
| What follows when somebody's work stops | It stops before its next step, and another founder is asked whether to start it again as theirs. |
| How somebody is let in | With a touch of the founder's passkey, and the other founders are told. |
| A key for each harness | One each, so that a lost laptop is shut out alone. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the identity layer.

| # | State | Answer |
|---|---|---|
| 1 | answered | a key that is not a key, or a cookie that is made up, gives nothing and no reason: [the identity layer itself](requirements.md#the-identity-layer-itself) |
| 2 | open | not built: a run that notices that its starter left: [what is open](#decisions) |
| 3 | answered | signing in starts nothing by itself: [the runtime view](#runtime-view-a-founder-answers-and-a-founder-leaves) |
| 4 | answered | with nobody signed in the page's server reads nothing: [the identity layer itself](requirements.md#the-identity-layer-itself) |
| 5 | open | not built: a way back after a lost passkey, and a word before a key runs out: [what was found](#what-was-found-by-running-it) |
| 6 | answered | a link for a passkey works once, and a signature counts once: [identity to screens](requirements.md#identity-to-screens) |
| 7 | answered | the passkey signs the exact words, so no other words can be put under it: [identity to screens](requirements.md#identity-to-screens) |
| 8 | open | not built: a limit on how often somebody may try to sign in, and a count of refused keys: [the identity layer itself](requirements.md#the-identity-layer-itself) |
| 9 | answered | leaving can be undone only by being let in again, and the last founder cannot leave: [the identity layer itself](requirements.md#the-identity-layer-itself) |
| 10 | answered | of two founders who leave at once, one stays: [the identity layer itself](requirements.md#the-identity-layer-itself) |
| 11 | answered | a first passkey that breaks off costs a new link and nothing else: [the identity layer itself](requirements.md#the-identity-layer-itself) |
| 12 | answered | rights are looked up from the key on each call, so taking one away counts at once: [the identity layer itself](requirements.md#the-identity-layer-itself) |

## Open work

| What | Who has it |
|---|---|
| The way back after a lost passkey: today's table refuses a second one | the build of this layer |
| Letting somebody into a business after it was made, and keeping who decided it | the build of this layer |
| Ending old keys when a person leaves | the build of this layer |
| A page with a person's keys | the [screens layer](../D13-9-screens/README.md) |
| A limit on how often somebody may try to sign in | [Authority and threat model](../B12-authority-and-threat-model/README.md) |
