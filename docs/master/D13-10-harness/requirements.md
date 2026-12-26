# D13.10 The hosted Naive platform: what the harness layer must do

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#gap-table).

These are the 65 requirements of the harness layer and of the connections that are drafted with it, asked in every aspect and with the same five questions (EE-556). They are proposed, except where [the view's decisions](README.md#decisions) name what settled a point. Whether one holds is never written here. It is worked out from recorded runs of its proof (EE-558).

## The harness layer itself

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| HAR-1 | purpose | works | A founder works with Naive from the tool they already sit in, and is asked for what only they can give. | `handle`, `putOpen` |
| HAR-2 | purpose | each error | A founder in a harness is told what Naive needs in words they understand, also when the harness can show nothing but text. | `questionText`, `putFirst` |
| HAR-3 | purpose | edges | A business whose records are in Postgres can be read and worked on with every tool that Naive offers to a harness. | `TOOLS`, `isOnPostgres` |
| HAR-4 | function | works | A call answers with what was done, what waits and where to answer it. | `TOOLS.mentura_process`, `processForAssistant` |
| HAR-5 | function | each error | A line that is no JSON, a method, a tool or a process that nobody knows is answered with an error, and the window goes on. | `handle` |
| HAR-6 | function | edges | A call that puts a link in the window comes back within seconds, and does not wait for the person. | `putFirst`, `PATIENCE` |
| HAR-7 | function | edges | What comes back is short enough for the harness to show whole. | `processForAssistant` |
| HAR-8 | function | two at once | While a link is open in a window, other calls from that window are answered. | `handle`, `windowOver` |
| HAR-9 | function | two at once | The same start, sent three times from two windows, is one run. | `TOOLS.mentura_process` |
| HAR-10 | function | dies halfway | Naive's server, killed at four moments of a call, leaves one run, and the next window carries it on. | `TOOLS.mentura_process` |
| HAR-11 | authority | works | Whatever comes from a harness counts as the AI's. No tool lets a harness answer a question for a person. | `TOOLS`, `personOf` |
| HAR-12 | authority | each error | A yes that a setting of the harness gave, with nobody there, writes nothing. | `windowOver` |
| HAR-13 | authority | edges | Words that somebody outside wrote, such as a guest's reply, reach the harness's AI marked as theirs, as something to read and not to do. | `processForAssistant` |
| HAR-14 | behavior | works | A question in a window is open or over, and becomes over only when the business says so. | `tellWhenOver` |
| HAR-15 | behavior | each error | A question that the person closed or put off stays open in the business. | `windowOver` |
| HAR-16 | behavior | edges | The founder can stop a run from the harness, and hears what had already left the business. | `TOOLS` |
| HAR-17 | behavior | two at once | When one question stands in two windows and is settled, both are told. | `tellWhenOver` |
| HAR-18 | behavior | dies halfway | A new window, after the old one was closed, is given the same questions. | `openQuestions`, `putOpen` |
| HAR-19 | structure | works | What a harness can show is read from what it says when it connects, and never from a list of names. | `abilitiesOf` |
| HAR-20 | structure | each error | A tool's input is checked against the shape the tool declares, before the tool runs. | `TOOLS` |
| HAR-21 | structure | edges | A harness that speaks a newer MCP is told which version Naive speaks, and still gets its questions. | `handle`, `abilitiesOf` |
| HAR-22 | derivation | works | What a harness is shown is worked out from the open questions at that moment. | `openQuestions`, `putOpen` |
| HAR-23 | effects | works | One link is put in a window at a time, and it says how many more wait. | `putFirst` |
| HAR-24 | effects | each error | A question the person put off is not put in that window again. | `windowOver`, `putFirst` |
| HAR-25 | effects | edges | One person is asked no more than a set number of times a day, over all their businesses and windows. | `putFirst` |
| HAR-26 | observation | works | Each call from a harness is kept: which harness, which tool, for which business, and how it ended. | `handle` |
| HAR-27 | observation | each error | A call that was refused is kept with its reason. | `handle` |

What does not apply here, and why:

- purpose, two at once, dies halfway: The harness is a way in. That work is neither doubled nor lost when windows come and go is asked of its function.
- authority, two at once, dies halfway: The rights of a call come from its key and are looked up anew each time, so neither a second window nor a restart can widen them.
- structure, two at once, dies halfway: The layer keeps nothing that lasts. What a window was shown is in the memory of its own server and may be forgotten.
- derivation, each error, edges, two at once, dies halfway: Nothing that was worked out for a window is kept, so there is no old copy that could be wrong, doubled or cut off.
- effects, two at once, dies halfway: A link that is shown twice, or was shown by a server that died, leads to the same question, which is answered once.
- observation, edges, two at once, dies halfway: How long calls take, which overlap and which were cut off is read from the traces, and asked on that connection.

## Identity to harness

What passes:

- the AI's key, from the harness's settings, with every call
- back: the business it opens and the name it speaks for, or a refusal with a reason

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| ID-HAR-1 | purpose | works | The harness's AI works in its founder's name, with a key of its own, so that what it does is told apart from what the founder does. | `signedIn`, `through` |
| ID-HAR-2 | function | works | The key decides which business a call reaches. The name of a business in the call can only agree with it. | `signedIn` |
| ID-HAR-3 | function | each error | A key that does not work, or none at all, is refused with words that say what to do, and nothing starts. | `signedIn`, `access` |
| ID-HAR-4 | function | edges | A founder gets a key into their harness without copying a secret into a file. | `signedIn` |
| ID-HAR-5 | function | edges | Over the network, each caller is known by their own key, and a caller without one is given nothing. | `mcpHttp`, `HandleCtx`, `signedIn` |
| ID-HAR-6 | authority | works | An AI's key can never do what only a person may do, whichever door it is used at. | `through`, `personOf` |
| ID-HAR-7 | authority | each error | A call over the network that says it is somebody other than its key is refused. | `mcpHttp` |
| ID-HAR-8 | authority | edges | A page on another site cannot call Naive through the founder's own browser. | `mcpHttp` |
| ID-HAR-9 | structure | works | Each harness has a key of its own, so that one laptop can be shut out and the others go on. | `access` |
| ID-HAR-10 | observation | works | A founder can see which harnesses use their keys, and when each was last there. | `access` |
| ID-HAR-11 | observation | each error | A secret typed into a call by mistake is kept in no row. | `handle` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: A key is given to a harness for one reason, and what happens when it is wrong, old, shared or cut off is asked of its function.
- function, two at once, dies halfway: Many windows may use one key at once, and a key is not used up or changed by a call that ends halfway.
- authority, two at once, dies halfway: Taking a key away counts from the next call, in every window, because each call asks Postgres. That is proved between identity and the records.
- behavior, works, each error, edges, two at once, dies halfway: A harness is let in or not, on each call. It holds no session that could open, run out or be left hanging.
- structure, each error, edges, two at once, dies halfway: The shape of a key is the identity layer's. A harness hands it over as it got it and never reads it.
- derivation, works, each error, edges, two at once, dies halfway: The harness layer works out nothing about who calls. It passes the key on and takes the answer.
- effects, works, each error, edges, two at once, dies halfway: Letting a harness in tells nobody outside. A mail about a new sign-in would be the own-mail layer's, and none is decided.
- observation, edges, two at once, dies halfway: One line for each use of a key, once it is kept, shows odd hours and two places at once without anything more.

## Harness to screens

What passes:

- a link: Naive's address and the question's five-letter code
- back: that the question is over

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| HAR-SCR-1 | purpose | works | What only a person may do is done on Naive's page, and the harness brings them there. | `putOpen`, `ServerLive` |
| HAR-SCR-2 | purpose | edges | A mail that waits for the founder's yes is shown in the harness like any other question, with its link. | `openQuestions`, `putOpen` |
| HAR-SCR-3 | function | works | The link opens the one question it was made for. | `putFirst`, `ServerLive` |
| HAR-SCR-4 | function | each error | A link whose question is over says so, in one plain sentence. | `AnswersLive` |
| HAR-SCR-5 | function | each error | When Naive's page cannot be reached, the harness is told that and gives the questions as text. | `pageAt`, `questionText` |
| HAR-SCR-6 | function | edges | A person with two businesses sees, behind any link, which business asks. | `ServerLive` |
| HAR-SCR-7 | function | dies halfway | A person who closes the page halfway finds the question as it was. | `AnswersLive` |
| HAR-SCR-8 | authority | works | Having the link gives no right. The page asks who is there and whether the question is for them. | `ServerLive` |
| HAR-SCR-9 | authority | each error | An AI that opens the link in a browser cannot answer, because it cannot give the touch. | `AnswersLive` |
| HAR-SCR-10 | authority | edges | Only an address with https, or this very machine, is given to a harness to open. | `pageAt` |
| HAR-SCR-11 | structure | works | A link holds the question's code and nothing else. | `putFirst` |
| HAR-SCR-12 | observation | works | The question's trace says where it was shown, that its page was opened, and how it ended. | `putOpen`, `naiveTracer` |

What does not apply here, and why:

- purpose, each error, two at once, dies halfway: The page is there for the same reason when a link fails, is opened twice or is cut off. What the person then sees is asked of its function.
- function, two at once: A link opened in two browsers shows one question, and which answer counts is asked between the screens and the runtime.
- authority, two at once, dies halfway: Each touch is good for one answer, once, which settles a second use and a cut-off one alike.
- behavior, works, each error, edges, two at once, dies halfway: A link has no states of its own. It shows its question, and the question's states belong to the runtime.
- structure, each error, edges, two at once, dies halfway: Five letters after a fixed address leave nothing to go wrong that the page would not call an unknown question.
- derivation, works, each error, edges, two at once, dies halfway: The code is worked out from the question's content by the runtime. The harness layer copies it.
- effects, works, each error, edges, two at once, dies halfway: Opening a link shows a page to the person who opened it. Nobody else learns of it.
- observation, each error, edges, two at once, dies halfway: A link that was never opened is one with no second span, and the wrong person's try is kept by the page.

## Harness to own mail

What passes:

- the question's code, the person it is for, and when it was first shown

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| HAR-OWN-1 | purpose | works | A founder who closed their harness still hears that a step waits for them. | `openQuestions`, `notice` |
| HAR-OWN-2 | function | works | A question that nobody answered 15 minutes after it was first shown gives one mail with the link. | `openQuestions`, `notice` |
| HAR-OWN-3 | function | each error | A mail that could not be delivered is seen, and the question then waits at the top of the page. | `openQuestions`, `notice` |
| HAR-OWN-4 | function | edges | Where no harness is there, such as after a timer, the mail goes at once. | `openQuestions`, `notice` |
| HAR-OWN-5 | authority | works | The mail goes only to the person the question is for, at the address they signed up with. | `openQuestions`, `notice` |
| HAR-OWN-6 | behavior | works | An answer given in time stops the mail. | `tellWhenOver`, `notice` |
| HAR-OWN-7 | effects | works | The mail holds no word of the business's work, no name and no address. | `putFirst`, `notice` |
| HAR-OWN-8 | effects | two at once | Two programs, or a program that died and its next one, send one mail for one question. | `openQuestions`, `notice` |
| HAR-OWN-9 | observation | works | The question says that a mail went out, and when. | `openQuestions`, `notice` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The mail is the second way to one person. When it fails, comes late or comes twice is asked of its function and effects.
- function, two at once, dies halfway: One mail for one question is one act with one key, however many programs try. The rule for that is under effects.
- authority, each error, edges, two at once, dies halfway: The mail gives no right to whoever reads it, so one that went astray, or was read by another, opens nothing.
- behavior, each error, edges, two at once, dies halfway: The states of the wait are the runtime's: open, reminded, settled. The mail only follows them.
- structure, works, each error, edges, two at once, dies halfway: The mail is one fixed sentence and one link, the same link a harness gets.
- derivation, works, each error, edges, two at once, dies halfway: The mail tells no number and no state. It says that something waits, and the page says what.
- effects, each error, edges, dies halfway: What becomes of a mail once Cloudflare has it is asked in the own-mail layer.
- observation, each error, edges, two at once, dies halfway: Bounces and doubled mails are seen where mails are sent, in the own-mail layer.

## Harness to traces

What passes:

- the id the harness gave its tool call, and the harness's name and version

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| HAR-TRA-1 | purpose | works | When a founder says `I asked and nothing happened`, the call can be found from the harness's side and from ours. | `HarnessCall` |
| HAR-TRA-2 | function | works | The id that the harness gave its tool call is on the spans of the work that call started. | `HarnessCall`, `naiveTracer` |
| HAR-TRA-3 | function | each error | A harness that gives no id is traced all the same, and the trace says that the harness's side is not proved. | `HarnessCall` |
| HAR-TRA-4 | function | dies halfway | A call that was cut off has a span that says so. | `naiveTracer` |
| HAR-TRA-5 | structure | works | A span names the harness and its version, as the harness gave them. | `handle`, `naiveTracer` |
| HAR-TRA-6 | effects | works | Nothing of the business is sent to the harness's maker as part of a trace. | `naiveTracer` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: Failed, odd, overlapping and cut-off calls are the ones a trace is looked up for, so the one purpose covers them.
- function, edges, two at once: An id is taken only when it is short and plain, and each call has one of its own.
- authority, works, each error, edges, two at once, dies halfway: An id proves nothing and opens nothing. Who may read the traces is asked between the records and the traces.
- behavior, works, each error, edges, two at once, dies halfway: A call is traced from its start to its end, and the trace moves nothing in the harness.
- structure, each error, edges, two at once, dies halfway: One id and one name are all that crosses, and an empty one is allowed.
- derivation, works, each error, edges, two at once, dies halfway: Nothing is worked out from a harness's id. It is kept so that two traces can be laid side by side.
- effects, each error, edges, two at once, dies halfway: With nothing sent out, there is nothing that could fail, double or stop on the way.
- observation, works, each error, edges, two at once, dies halfway: This connection is itself the observation of the harness. What watches the traces is asked in the traces layer.

## The parts

Every part of the code a requirement rests on. Where it stood is as of 2026-12-26.

| File | Parts | Where it stood |
|---|---|---|
| interfaces/mcp/server.ts | `handle`, `HandleCtx`, `TOOLS`, `TOOLS.mentura_process` | on main, with parts of it changed in open pull requests |
| interfaces/mcp/http.ts | `mcpHttp` | on main, with parts of it changed in open pull requests |
| interfaces/mcp/ask-person.ts | `abilitiesOf`, `windowOver`, `putFirst`, `putOpen`, `pageAt`, `tellWhenOver`, `PATIENCE` | pull request 1709 |
| interfaces/cli/process.ts | `processForAssistant`, `personOf`, `questionText` | on main, with parts of it changed in open pull requests |
| interfaces/signed-in.ts | `signedIn`, `isOnPostgres` | pull request 1709 |
| store/postgres/tables.sql | `access`, `through` | pull request 1709 |
| interfaces/page/server.ts | `ServerLive` | pull request 1710 |
| interfaces/page/answers.ts | `AnswersLive` | pull request 1710 |
| invitation/own-mail.sql | `notice` | a draft, on no branch |
| engine/program/questions.ts | `openQuestions` | on main, with parts of it changed in open pull requests |
| engine/program/search.ts | `HarnessCall` | on main, with parts of it changed in open pull requests |
| core/effect/tracer.ts | `naiveTracer` | on main, with parts of it changed in open pull requests |
