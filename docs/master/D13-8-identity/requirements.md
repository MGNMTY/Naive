# D13.8 The hosted Naive platform: what the identity layer must do

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#gap-table).

These are the 45 requirements of the identity layer and of the connections that are drafted with it, asked in every aspect and with the same five questions (EE-556). They are proposed, except where [the view's decisions](README.md#decisions) name what settled a point. Whether one holds is never written here. It is worked out from recorded runs of its proof (EE-558).

## The identity layer itself

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| IDE-1 | purpose | works | One sign-in opens each business a person belongs to, and nothing else. | `keys`, `member` |
| IDE-2 | purpose | each error | Somebody who lost their only passkey gets back in without anybody at Naive deciding who they are. | `passkey` |
| IDE-3 | function | works | A person proves who they are with a passkey on their own device. Naive keeps no password and no secret of theirs. | `SignInLive`, `passkey` |
| IDE-4 | function | each error | A sign-in that ended, was made up or was forged gives no key and no reason. | `keys`, `session` |
| IDE-5 | function | edges | A key the page makes for itself lasts for one request and a little more, and is then cleared away. | `keys`, `made_key`, `access.until` |
| IDE-6 | function | two at once | Two links for a first passkey, or one link used twice at the same moment, leave one passkey. | `one_passkey`, `first_link` |
| IDE-7 | function | dies halfway | When a first passkey breaks off in the middle, the person asks for a new link and loses nothing. | `first_passkey`, `personOf` |
| IDE-8 | authority | works | Neither a person's key nor an AI's can make a key, prolong one, or let somebody in by itself. | `access`, `member` |
| IDE-9 | authority | each error | An AI cannot add a passkey for its person, and is told why. | `first_passkey`, `access.via` |
| IDE-10 | authority | edges | The server of the page can read no record, no member and no key while nobody is signed in. | `keys` |
| IDE-11 | authority | edges | A founder can shut out one key at once, such as that of a lost laptop, and the others go on. | `access.until` |
| IDE-12 | authority | two at once | Two founders who leave in the same moment cannot leave a business with nobody who may say yes. | `still_approved` |
| IDE-13 | behavior | works | A founder lets a co-founder in, who gets the role that was named and keys of their own. | `member`, `person` |
| IDE-14 | behavior | each error | Somebody who left is out everywhere at once: with their own key, their AI's, and on the page. | `present`, `member.until` |
| IDE-15 | behavior | works | Somebody whose role changes keeps their keys, and may do at once what the new role may. | `member.role`, `present` |
| IDE-16 | behavior | edges | Somebody who left and comes back gets new keys. The old ones stay shut. | `present`, `member.until`, `access.until` |
| IDE-17 | behavior | two at once | Somebody who leaves while their run is at work takes their rights with them, and the run stops or is taken over by another founder. | `present` |
| IDE-18 | behavior | dies halfway | Who is in a business is the same in its own database and in the small shared one, also after a program died between the two. | `member` |
| IDE-19 | structure | works | What somebody was in a business stays, with its beginning and its end, after they left. | `member`, `member.role`, `member.until` |
| IDE-20 | structure | edges | A guest who is invited to an interview is a contact in the records. They get no account, no key and no role. | `person`, `member` |
| IDE-21 | derivation | works | Who is asking is worked out from the key on each call. A name that the caller writes themselves counts for nothing. | `sign_in`, `who`, `sealed` |
| IDE-22 | effects | each error | Before a key runs out its person is told, so that a run or a harness does not stop without a word. | `access.until` |
| IDE-23 | observation | works | A person sees where they are signed in, with which keys and since when, and can end each. | `session`, `access` |
| IDE-24 | observation | each error | A refused sign-in is seen as refused in its trace. | `sign_in`, `naiveTracer` |

What does not apply here, and why:

- purpose, edges, two at once, dies halfway: Who somebody is has one purpose. Its edges are asked under authority and behavior, where they are decided.
- authority, dies halfway: Each change of who may do what is one transaction. A program that dies in it changed nothing.
- structure, each error, two at once, dies halfway: The tables hold a person once, and a membership by business, person, role and beginning, so no second one can stand beside it.
- derivation, each error, edges, two at once, dies halfway: The rest of what follows from a key, such as its rights, is worked out in the records and is asked there.
- effects, works, edges, two at once, dies halfway: Signing in changes nothing outside Naive. The passkey stays on the person's device, and the mails are asked under identity to own mail.
- observation, edges, two at once, dies halfway: How the use of keys is counted is asked under identity to records.

## Identity to screens

What passes:

- a cookie that names the browser's sign-in, and from it a short key to each business of the person
- back: what the passkey signed, for one exact statement

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| ID-SCR-1 | purpose | works | Being signed in lets a person read what waits for them. Each answer needs the person again, with a touch. | `ask`, `signed` |
| ID-SCR-2 | function | works | A person with two businesses signs in once and sees what waits in both. | `keys`, `asker` |
| ID-SCR-3 | function | each error | A question for somebody else and one that never was look the same. | `asker` |
| ID-SCR-4 | function | edges | An answer that somebody already gave at another door takes nothing from the page. | `signed` |
| ID-SCR-5 | function | dies halfway | An answer that was signed when the server stopped is not lost in silence. | `answer` |
| ID-SCR-6 | authority | works | The passkey signs the exact words of the answer, the question and the business, so a signature is good for nothing else. | `challengeOf`, `signed` |
| ID-SCR-7 | authority | each error | Another site, or a page that is not Naive's own, can do nothing with somebody's sign-in. | `fromPage` |
| ID-SCR-8 | authority | edges | Somebody who left while the page was open is told that nothing is here for them, and their answer is not taken. | `keys`, `signed` |
| ID-SCR-9 | authority | two at once | Of two copies of one touch, one counts. | `signed`, `answer` |
| ID-SCR-10 | behavior | works | A sign-in in a browser ends after 12 hours, or when the person signs out. | `SIGNED_IN_HOURS`, `session` |
| ID-SCR-11 | structure | works | What was signed is kept word for word, with the key that signed it, so that it can be checked again years later. | `answer` |
| ID-SCR-12 | observation | works | The person can see later what they signed, and what came of it. | `answer` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: Reading and answering are the two things a sign-in is for on a screen. How each fails is asked under function.
- function, two at once: Two copies of one touch are asked under authority.
- authority, dies halfway: What was signed and what became of it are kept, and a half-done one is asked under function.
- behavior, each error, edges, two at once, dies halfway: A sign-in is there or it is over. It has no other states.
- structure, each error, edges, two at once, dies halfway: The four fields of a signature are written together or not at all, by a rule of the table.
- derivation, works, each error, edges, two at once, dies halfway: The page works out nothing about who somebody is. It asks for their keys each time.
- effects, works, each error, edges, two at once, dies halfway: What an answer sets in motion belongs to the runtime and the outside tools.
- observation, each error, edges, two at once, dies halfway: A signature that did not count leaves its question open, and is seen there.

## Identity to own mail

What passes:

- a person's address, and a link or a code for them (not built)

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| ID-OWN-1 | purpose | works | Naive can write to a person: when a question waits, and to let them in the first time. | `person` |
| ID-OWN-2 | function | works | The first time somebody signs up, a code sent to their address proves that it is theirs. | `SignInLive` |
| ID-OWN-3 | function | each error | When the mail does not come, the person can ask again, and an older code stops working. | `SignInLive` |
| ID-OWN-4 | authority | works | An address says where to write, and never who somebody is: whoever reads the mail still needs the passkey. | `passkey` |
| ID-OWN-5 | authority | edges | When a passkey is added or a way back is started, the person is told at once at every address they have. | `passkey` |
| ID-OWN-6 | structure | works | A person's own address is kept once, in the shared database, and is no part of any business's records. | `person` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: What each mail is for is decided in the own mail layer.
- function, edges, two at once, dies halfway: A code is for one address and works once. The rest is asked in the own mail layer, where codes are sent.
- authority, each error, two at once, dies halfway: No right passes to the mail. It carries a link that opens a page, and the page asks for the passkey.
- behavior, works, each error, edges, two at once, dies halfway: The states of a mail belong to the own mail layer.
- structure, each error, edges, two at once, dies halfway: One address for one person, which they can change after they signed in.
- derivation, works, each error, edges, two at once, dies halfway: Nothing about a person is worked out from their address.
- effects, works, each error, edges, two at once, dies halfway: The mail that leaves is asked in the own mail layer.
- observation, works, each error, edges, two at once, dies halfway: Whether a mail arrived is asked in the own mail layer.

## Identity to traces

What passes:

- a span for each sign-in: whether it was refused, with no name and no key

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| ID-TRA-1 | purpose | works | From a trace one can tell for which business a thing was done, to help the founder who asks about it. | `naiveTracer` |
| ID-TRA-2 | function | works | Each sign-in is a span of its own, also one that was refused. | `sign_in` |
| ID-TRA-3 | authority | works | No span holds a person's name, a key, or the secret of a link. | `sign_in`, `naiveTracer` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The name is on the span or it is not.
- function, each error, edges, two at once, dies halfway: A span is written when the call ends, and what becomes of it is asked in the traces layer.
- authority, each error, edges, two at once, dies halfway: Who may open the trace of a sign-in is asked of all traces at once, in the traces layer.
- behavior, works, each error, edges, two at once, dies halfway: The span of a sign-in has no states.
- structure, works, each error, edges, two at once, dies halfway: The span of a sign-in has the one shape that the traces layer gives every span.
- derivation, works, each error, edges, two at once, dies halfway: Nothing is worked out from the span of a sign-in.
- effects, works, each error, edges, two at once, dies halfway: Nothing about a person leaves with a trace, which is asked under authority.
- observation, works, each error, edges, two at once, dies halfway: This is how sign-ins are seen. Whether traces arrive belongs to the traces layer.

## The parts

Every part of the code a requirement rests on. Where it stood is as of 2026-12-26.

| File | Parts | Where it stood |
|---|---|---|
| store/postgres/tables.sql | `person`, `member`, `access`, `member.role`, `member.until`, `access.until`, `access.via`, `sign_in`, `present`, `who`, `sealed`, `still_approved` | pull request 1709 |
| interfaces/page/page.sql | `passkey`, `session`, `first_link`, `answer`, `made_key`, `first_passkey`, `keys`, `one_passkey` | pull request 1710 |
| interfaces/page/sign-in.ts | `SignInLive`, `personOf`, `SIGNED_IN_HOURS` | pull request 1710 |
| interfaces/page/signing.ts | `ask`, `signed` | pull request 1710 |
| interfaces/page/server.ts | `asker`, `fromPage` | pull request 1710 |
| interfaces/page/statement.ts | `challengeOf` | pull request 1710 |
| core/effect/tracer.ts | `naiveTracer` | on main, with parts of it changed in open pull requests |
