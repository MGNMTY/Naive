# D13.9 The hosted Naive platform: what the screens layer must do

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#gap-table).

These are the 38 requirements of the screens layer and of the connections that are drafted with it, asked in every aspect and with the same five questions (EE-556). They are proposed, except where [the view's decisions](README.md#decisions) name what settled a point. Whether one holds is never written here. It is worked out from recorded runs of its proof (EE-558).

## The screens layer itself

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| SCR-1 | purpose | works | A person sees in one place what waits for them, reads one thing, answers it, and is told what came of it. | `look`, `drawQuestion`, `answer` |
| SCR-2 | purpose | each error | When nothing waits, or not for them, the page says so in one sentence. | `show` |
| SCR-3 | purpose | edges | With two hundred things waiting a person still finds the one they look for. | `drawMore` |
| SCR-4 | function | works | A person reads all that they say yes to, in plain words, before the button. | `shownOf`, `drawQuestion` |
| SCR-5 | function | works | The founder reads the invitation as the guest will get it: to whom, from which mailbox, the subject and every word. | `shownOf` |
| SCR-6 | function | each error | What is wrong with an answer is said at the box it is about, and the keyboard is put there. | `fieldOf`, `trouble` |
| SCR-7 | function | edges | A text that is too long is never cut without a word. | `fieldOf` |
| SCR-8 | function | edges | A browser that cannot use passkeys is told so, and what to use instead. | `passkey` |
| SCR-9 | function | edges | A browser that runs no script says that, and does not look as if it were still loading. | `PAGE` |
| SCR-10 | function | two at once | A button pressed twice gives one answer. | `run` |
| SCR-11 | function | dies halfway | A page that was reloaded, or closed and restored, still holds what the person typed. | `fieldOf` |
| SCR-12 | authority | works | A screen shows a button only to somebody who may do what it says. | `shownOf`, `waiting` |
| SCR-13 | authority | each error | Words from a guest, an AI or a business are only words on the page. They run nothing, and they do not push it out of shape. | `made`, `SAFE` |
| SCR-14 | authority | edges | No other site can show Naive's page inside its own, or act through it. | `SAFE` |
| SCR-15 | behavior | works | A list that is left open shows a new question by itself, within 15 seconds. | `look`, `drawMore` |
| SCR-16 | behavior | each error | When Naive cannot be reached the page says so, keeps what was typed, and the same press works once it is back. | `trouble`, `run` |
| SCR-17 | behavior | each error | When Naive goes away after the touch, the page finds out by itself what became of the answer. | `answer`, `follow` |
| SCR-18 | behavior | edges | Back and forward show what is true now, and not what was true before the answer. | `look` |
| SCR-19 | behavior | two at once | Of two windows with one question the first answer counts, and the second is told why its own was not used. | `stands`, `seenOf` |
| SCR-20 | behavior | two at once | When a question changed while somebody was answering it, they see the new one with their own words still in it. | `stands`, `fieldOf` |
| SCR-21 | behavior | dies halfway | A window that is closed after the touch stops nothing. | `AnswersLive` |
| SCR-22 | behavior | dies halfway | When a sign-in ends while somebody types, they sign in again at the same place and find their words. | `look`, `fieldOf` |
| SCR-23 | structure | works | Every screen can be used with the keyboard alone, and shows where the keyboard is. | `PAGE`, `STYLE` |
| SCR-24 | structure | edges | Nothing runs off a phone 320 dots wide, or off a screen with letters twice as big, and each thing to press is at least 24 dots high. | `STYLE` |
| SCR-25 | structure | edges | Every word stands out at least 4.5 to 1 from what is behind it, in light and in dark. | `STYLE` |
| SCR-26 | structure | edges | Somebody who listens to the page with a screen reader can answer an invitation from beginning to end. | `show`, `fieldOf` |
| SCR-27 | structure | works | Every kind of record has a page made from its own definition: what it says, its state, and what may be done now. | `PAGE` |
| SCR-28 | derivation | works | What a question says, its boxes and its buttons are worked out from the record and its definition, and nobody writes a screen for one process. | `shownOf`, `textOf` |
| SCR-29 | derivation | edges | A day and a time are shown as they are where the person is. | `when` |
| SCR-30 | derivation | each error | A record that rests on something that changed is shown with a mark, and says what changed beneath it. | `shownOf` |
| SCR-31 | effects | works | The page loads nothing from anybody else: no font, no picture, no counter. | `SAFE` |
| SCR-32 | observation | works | Once signed in, a question stands on the screen within a second. | `ServerLive` |
| SCR-33 | observation | each error | When the page itself breaks in somebody's browser, Naive hears of it, without their words. | `run`, `trouble` |
| SCR-34 | observation | works | A person can look back at what they answered, when, and what came of it. | `AnswersLive` |

What does not apply here, and why:

- purpose, two at once, dies halfway: What a screen is for does not change when two are open or one is closed. What then happens is asked under behavior.
- authority, two at once, dies halfway: Who may answer is decided in the records and by the passkey, each time, whatever the screen shows.
- structure, each error, two at once, dies halfway: The page keeps no record of its own that could be wrong, doubled or half written.
- derivation, two at once, dies halfway: A screen is worked out afresh each time it is opened, so two of them agree and none is left half done.
- effects, each error, edges, two at once, dies halfway: A screen changes nothing outside Naive. What an answer sets in motion is asked in the runtime and in the outside tools.
- observation, edges, two at once, dies halfway: What is seen of a page that is slow or left is asked under screens to traces.

## Screens to traces

What passes:

- a span for each thing the page asks of its server (made, and not collected)

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| SCR-TRA-1 | purpose | works | Someone who says that the page did not work can be helped, because what they pressed can be found. | `naiveTracer` |
| SCR-TRA-2 | function | works | A press, the answer it gave, the run it woke and the call that run made are one trace. | `answer`, `AnswersLive`, `naiveTracer` |
| SCR-TRA-3 | function | each error | A request that was refused leaves a span that says by which rule. | `ServerLive`, `naiveTracer` |
| SCR-TRA-4 | authority | works | No trace of a page holds what a person typed, the secret of a link, or a cookie. | `naiveTracer` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: It is found or it is not. How it fails is asked under function.
- function, edges, two at once, dies halfway: How long a trace is kept, and what happens when it cannot be written, belongs to the traces layer.
- authority, each error, edges, two at once, dies halfway: Who may open the trace of a screen is asked of all traces at once, in the traces layer.
- behavior, works, each error, edges, two at once, dies halfway: The span of a screen has no states.
- structure, works, each error, edges, two at once, dies halfway: The span of a screen has the one shape that the traces layer gives every span.
- derivation, works, each error, edges, two at once, dies halfway: Nothing is worked out from the span of a screen.
- effects, works, each error, edges, two at once, dies halfway: The page sends to Naive's own server and to nobody else, which is asked in the layer itself.
- observation, works, each error, edges, two at once, dies halfway: This is how pages are seen. Whether traces arrive belongs to the traces layer.

## The parts

Every part of the code a requirement rests on. Where it stood is as of 2026-12-26.

| File | Parts | Where it stood |
|---|---|---|
| interfaces/page/browser/page.ts | `look`, `answer`, `follow`, `fieldOf`, `drawQuestion`, `drawMore`, `trouble`, `run`, `passkey`, `made`, `show`, `when` | pull request 1710 |
| interfaces/page/browser/html.ts | `PAGE`, `STYLE` | pull request 1710 |
| interfaces/page/view.ts | `shownOf`, `textOf`, `seenOf` | pull request 1710 |
| interfaces/page/server.ts | `SAFE`, `ServerLive` | pull request 1710 |
| interfaces/page/answers.ts | `waiting`, `AnswersLive`, `stands` | pull request 1710 |
| core/effect/tracer.ts | `naiveTracer` | on main, with parts of it changed in open pull requests |
