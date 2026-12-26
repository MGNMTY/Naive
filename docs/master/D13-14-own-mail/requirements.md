# D13.14 The hosted Naive platform: what the own mail layer must do

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#gap-table).

These are the 24 requirements of the own mail layer and of the connections that are drafted with it, asked in every aspect and with the same five questions (EE-556). They are proposed, except where [the view's decisions](README.md#decisions) name what settled a point. Whether one holds is never written here. It is worked out from recorded runs of its proof (EE-558).

## The own mail layer itself

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| OWN-1 | purpose | works | A founder who is away hears that a step waits for them, 15 minutes after it was asked. | `plan`, `RULES` |
| OWN-2 | purpose | edges | A code proves an address the first time somebody signs up. | `mailbox` |
| OWN-3 | function | works | The mail is one fixed sentence and one link, and names no business, no person and no work. | `mailOf` |
| OWN-4 | function | each error | Each answer Cloudflare documents means one thing for the mail: taken, later, never, or unclear. | `endOf` |
| OWN-5 | function | edges | An answer in time stops the mail. | `callOff` |
| OWN-6 | authority | works | A mail goes only to an address that its person proved. | `mailbox` |
| OWN-7 | authority | each error | Who calls a mail spam gets no more, whatever is heard after. | `mailHeard`, `mailbox` |
| OWN-8 | authority | edges | Cloudflare's token and the person's address are in no span, and the token is in no row. | `Sender`, `sendNext` |
| OWN-9 | behavior | works | A mail that Cloudflare took is not called arrived until Cloudflare says so. | `mailHeard`, `notice` |
| OWN-10 | behavior | each error | When Cloudflare is asked too often, the mail waits five minutes and goes then. | `endOf`, `RULES` |
| OWN-11 | behavior | edges | News of a mail that comes before the answer to it is not lost. | `mail_event`, `mailHeard` |
| OWN-12 | behavior | two at once | The same news twice changes nothing. | `mail_event` |
| OWN-13 | behavior | dies halfway | A program that dies with a mail in hand does not hold it for ever. | `sendNext`, `RULES` |
| OWN-14 | structure | works | An address is kept once, in the shared database, and in no business's records. | `mailbox` |
| OWN-15 | derivation | works | How many mails a person got today is counted from the rows. | `notice`, `sendNext` |
| OWN-16 | effects | works | One question gives one mail, however many programs try. | `plan`, `sendNext` |
| OWN-17 | effects | each error | A mail with no answer is sent once more after ten minutes, and never a third time. | `sendNext`, `RULES` |
| OWN-18 | effects | edges | Nothing is sent to an address that bounced. | `mailbox`, `mailHeard` |
| OWN-19 | observation | works | The founder sees on the page that a mail went out, or that their address takes none. | `notice`, `mailbox` |
| OWN-20 | observation | each error | Our own staff hear when Cloudflare refuses our mail for good, because then nobody gets any. | `endOf` |

What does not apply here, and why:

- purpose, each error, two at once, dies halfway: What the mail is for does not change with how it ends.
- function, two at once, dies halfway: Two programs and a program that dies are asked under effects.
- authority, two at once, dies halfway: Whoever opens the link still needs the passkey, which is asked in the identity layer.
- structure, each error, edges, two at once, dies halfway: The two keys, a person and a question, are what the cases under effects rest on.
- derivation, each error, edges, two at once, dies halfway: Nothing else is worked out.
- effects, two at once, dies halfway: Two programs are the case above, and one that dies is asked under behavior.
- observation, edges, two at once, dies halfway: Each sending is one span with how it ended, as in every layer.

## Own mail to traces

What passes:

- one span for each attempt: how it ended, in one word

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| OWN-TRA-1 | purpose | works | A founder who got no mail can be told why. | `sendNext`, `naiveTracer` |
| OWN-TRA-2 | function | works | Each attempt to send is one span with how it ended. | `sendNext`, `endOf` |
| OWN-TRA-3 | authority | works | The span of a mail holds neither the address nor the link. | `sendNext`, `Sender` |
| OWN-TRA-4 | structure | works | The spans of Naive's own mail are kept with the shared database, since they belong to no business. | `sendNext`, `naiveTracer` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The question is asked for one mail, whatever became of it.
- function, each error, edges, two at once, dies halfway: A second attempt is a second span.
- authority, each error, edges, two at once, dies halfway: A failed attempt says the same as one that went out, with the reason as a word.
- behavior, works, each error, edges, two at once, dies halfway: News that comes later is a span of its own.
- structure, each error, edges, two at once, dies halfway: There is one such place or there is none.
- derivation, works, each error, edges, two at once, dies halfway: The number of mails a day is counted from the rows.
- effects, works, each error, edges, two at once, dies halfway: No mail goes out because of a span.
- observation, works, each error, edges, two at once, dies halfway: The connection is there for observation alone.

## The parts

Every part of the code a requirement rests on. Where it stood is as of 2026-12-26.

| File | Parts | Where it stood |
|---|---|---|
| invitation/own-mail.sql | `mailbox`, `notice`, `mail_event` | a draft, on no branch |
| invitation/own-mail.ts | `plan`, `callOff`, `endOf`, `mailHeard`, `sendNext`, `mailOf`, `Sender`, `RULES` | a draft, on no branch |
| core/effect/tracer.ts | `naiveTracer` | on main, with parts of it changed in open pull requests |
