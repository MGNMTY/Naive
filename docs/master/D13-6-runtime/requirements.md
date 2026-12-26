# D13.6 The hosted Naive platform: what the runtime layer must do

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#gap-table).

These are the 91 requirements of the runtime layer and of the connections that are drafted with it, asked in every aspect and with the same five questions (EE-556). They are proposed, except where [the view's decisions](README.md#decisions) name what settled a point. Whether one holds is never written here. It is worked out from recorded runs of its proof (EE-558).

## The runtime layer itself

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| RUN-1 | purpose | works | Work that takes days is finished, whatever happens to the programs that do it. | `engine`, `Invite` |
| RUN-2 | purpose | each error | Work that cannot be finished ends, and says why in words the founder can act on. | `NotInvited`, `run_ended` |
| RUN-3 | purpose | edges | Work that waits for something costs nothing while it waits: no program, no connection. | `engine`, `owed` |
| RUN-4 | purpose | two at once | A hundred invitations wait side by side, and one that goes on does not move the others. | `engine`, `owed` |
| RUN-5 | function | works | A step that is done is never done again, and what it gave is there for the next program. | `engine`, `Invite` |
| RUN-6 | function | each error | A mistake in our own code ends the run and says what broke. The run does not hang or start over. | `engine` |
| RUN-7 | function | each error | A step that gets no answer is ended after a time that the step names, and the run is told `took-too-long`. | `Invite`, `engine` |
| RUN-8 | function | edges | A step may give 1 MB, and the next program reads it whole. | `engine` |
| RUN-9 | function | edges | A hundred runs start within ten seconds. | `engine` |
| RUN-10 | function | two at once | Two programs that work on one run do each step once. | `engine` |
| RUN-11 | function | dies halfway | A whole process, killed at ten moments of an answer, leaves one record each time and is finished by the next program. | `runProgram` |
| RUN-12 | authority | works | Whoever may not read what a run reads sees nothing of the run. | `run`, `openQuestions` |
| RUN-13 | authority | each error | The role that reads the records cannot read the engine's journal. | `makeJobTables`, `JobsDatabase` |
| RUN-14 | authority | edges | The engine's role reads only the lines of the business it works for. | `makeJobTables`, `JobsDatabase` |
| RUN-15 | behavior | works | A run is open, waiting or over, and a person can stop it from any state but the last. | `engine`, `run` |
| RUN-16 | behavior | each error | A run that failed says the same when it is asked again. It does not try again by itself. | `engine` |
| RUN-17 | behavior | edges | An answer that comes before the run asks for it is kept, and counts. | `Yes` |
| RUN-18 | behavior | two at once | When two answers come, the first counts and the second changes nothing. | `Yes` |
| RUN-19 | behavior | dies halfway | A timer that ran out while no program ran is noticed by the next one that starts. | `engine`, `owed` |
| RUN-20 | behavior | dies halfway | When a timer runs out and no program runs, something starts one for that business alone, and leaves every other database asleep. | `owed` |
| RUN-21 | behavior | dies halfway | A program that dies after it made a timer, and before it told anybody, loses no timer. | `owed` |
| RUN-22 | structure | works | One piece of work is one run, named after what it is about, so that starting it three times is one run. | `Invite`, `engine` |
| RUN-23 | structure | each error | A run ends under the version of the process it began with. The build refuses a released version whose steps were renamed, moved or taken out: that is a new version. | `workflowOf`, `Invite` |
| RUN-24 | structure | edges | A program that does not know a process leaves its runs for one that does. | `engine` |
| RUN-25 | structure | dies halfway | A run keeps the version of the record shapes it started with, and those cannot be removed while it is open. | `pinRunSchemaVersion` |
| RUN-26 | derivation | works | Whether a step may start is worked out from its inputs, and nobody writes an order by hand. | `runProgram`, `Facts` |
| RUN-27 | derivation | each error | What is missing is asked for by name, and the run goes on when it is there. | `openQuestions`, `startRun` |
| RUN-28 | derivation | edges | A run that is out of tries goes on when a person writes the record by hand, and never because another run did. | `startRun` |
| RUN-29 | effects | works | A step that touches the outside world names the act with a key that is the same each time the step runs. | `Invite`, `draftMail`, `sendMail`, `call.key` |
| RUN-30 | observation | works | The founder can see each run: what it is for, what it waits on and since when. | `openQuestions`, `run` |
| RUN-31 | observation | each error | A run that ended without doing its work leaves a line with the step and the reason, in the records and not only in the journal. | `run_ended`, `NotInvited` |
| RUN-32 | observation | edges | A finished run stays in the journal for 30 days, to find mistakes, and then leaves it. Asked for again, it is not done a second time. | `engine`, `makeJobTables` |

What does not apply here, and why:

- purpose, dies halfway: That work goes on after a program dies is what this layer is for, so it stands as its first requirement.
- authority, two at once, dies halfway: The engine decides nothing about who may do what. Each step asks the records again, also in the second program and after a crash.
- structure, two at once: Two runs with one name are one run, which is the first line of this aspect.
- derivation, two at once, dies halfway: What a run may do next is worked out again from the records each time, so a second program or a new one works out the same.
- effects, each error, edges, two at once, dies halfway: The engine itself touches nothing outside. A step's failures, edges, doubles and crashes at a tool are answered on the way to the outside tools.
- observation, two at once, dies halfway: Which program did which step, and which one died, is told by the trace, on the way to the traces.

## Identity to runtime

What passes:

- a key, held in the memory of the program that works, and used again at each step
- the name of who speaks for the person, such as `run 1.1.2`

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| ID-RUN-1 | purpose | works | Whatever a run does is done in somebody's name, and the name is that of the person who started it. | `sign_in`, `signedInWith` |
| ID-RUN-2 | function | works | Each step signs in again with the key, so what the person may do is as it is now and not as it was at the start. | `inviteLive`, `sign_in` |
| ID-RUN-3 | function | each error | When the key no longer works, the run stops, says so, and waits for the person to sign in. It does not end for good. | `present`, `NotInvited` |
| ID-RUN-4 | function | edges | A run that is woken by a timer or a reply, with nobody there, acts as itself, with only the rights its starter gave it. It needs nobody's key. | `access` |
| ID-RUN-5 | authority | works | A run can do less than its person and never more: it cannot say yes. | `sign_in` |
| ID-RUN-6 | authority | each error | A run whose person left the business writes nothing more. | `present` |
| ID-RUN-7 | authority | edges | The key is never written into the journal. | `inviteLive`, `engine` |
| ID-RUN-8 | authority | two at once | Whoever says yes does not lend the run their own key for what comes after. | `Yes`, `inviteLive` |
| ID-RUN-9 | structure | works | A run names the person who started it, in a column that nobody can change afterwards. | `run` |
| ID-RUN-10 | observation | works | What a run did is told apart from what its person did by hand. | `sign_in`, `inviteLive` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: A run has one starter from beginning to end. What happens when their key fails is under function and authority.
- function, two at once, dies halfway: A key is read and never used up, so two programs may use it, and one that dies leaves it as it was.
- authority, dies halfway: A key lives in the memory of the program that was given it. When the program dies, the key is gone with it.
- behavior, works, each error, edges, two at once, dies halfway: A key has no states that a run moves. It works or it does not, and the states of a sign-in belong to the identity layer.
- structure, each error, edges, two at once, dies halfway: The name is written once, with the run, in one transaction, and there is no second place that could say another.
- derivation, works, each error, edges, two at once, dies halfway: Nothing about a person is worked out by the runtime. It asks the records, which work out rights on every call.
- effects, works, each error, edges, two at once, dies halfway: Signing a run in happens inside Postgres and reaches nobody outside.
- observation, each error, edges, two at once, dies halfway: Refused and doubled sign-ins are seen where keys are kept, between identity and the records.

## Screens to runtime

What passes:

- a person's answer: the question's code, yes or no, their words, and a hash of what they saw
- a wake: the run's name and nothing else
- back: taken, sent back with a reason, or still working

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| SCR-RUN-1 | purpose | works | A person's answer on a screen is what lets the work go on, with nothing more for them to do. | `AnswersLive`, `Yes` |
| SCR-RUN-2 | function | works | The page hands the answer to the run it belongs to, and says what came of it. | `AnswersLive`, `startRun` |
| SCR-RUN-3 | function | each error | An answer the run cannot take is sent back with the reason, and what the person typed is kept. | `AnswersLive`, `startRun` |
| SCR-RUN-4 | function | edges | Work that takes longer than 15 seconds after an answer goes on, and the page says that Naive is working. | `AnswersLive` |
| SCR-RUN-5 | function | two at once | Two founders answer one question at once: one answer counts, and the other person is told. | `startRun`, `openQuestions` |
| SCR-RUN-6 | function | dies halfway | An answer whose server stopped is either taken later or asked for again. It is never lost in silence. | `answer`, `Kept` |
| SCR-RUN-7 | authority | works | Only a person's answer wakes a run that waits for a person. | `Yes`, `permitMail` |
| SCR-RUN-8 | authority | each error | A run that is woken without a person's yes sends nothing. | `Yes`, `sendMail`, `permit` |
| SCR-RUN-9 | behavior | works | The yes and the wake of the run are one act: with the yes kept, the run goes on, whichever program is there. | `permit`, `Yes` |
| SCR-RUN-10 | behavior | each error | A question whose record changed is asked again as the record is now. | `openQuestions` |
| SCR-RUN-11 | behavior | edges | A person can stop a run from a screen, and is told what was already done. | `AnswersLive`, `engine` |
| SCR-RUN-12 | behavior | two at once | A question that was settled elsewhere is asked of nobody, and the run goes on. | `openQuestions` |
| SCR-RUN-13 | derivation | works | What a question asks for is worked out from what the run lacks now, also when the page was open for an hour. | `openQuestions` |
| SCR-RUN-14 | observation | works | The person can read later what came of an answer they gave. | `AnswersLive`, `answer` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: An answer is given for the same reason in every case. What the page says when it goes wrong is under function.
- authority, edges, two at once, dies halfway: The wake itself carries no right. The run reads the yes from `permit`, so a strange, second or cut-off wake gives it nothing.
- behavior, dies halfway: The crash between the answer and the wake is the first line of this aspect: they must be one act.
- structure, works, each error, edges, two at once, dies halfway: An answer reaches a run by the run's own name. The statement that carries it is a record, and its shape is on the records page.
- derivation, each error, edges, two at once, dies halfway: The page works nothing out. It shows the question as the runtime gives it, and gives it again when it changed.
- effects, works, each error, edges, two at once, dies halfway: An answer reaches nobody outside. The mail it lets go is sent by the run, over the outside tools.
- observation, each error, edges, two at once, dies halfway: An answer that failed or was given twice has its own row with what came of it, so the same look shows it.

## Harness to runtime

What passes:

- a request to start or look at a process, such as `1.1.2`
- back: what waits, in words, and one link to Naive's page

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| HAR-RUN-1 | purpose | works | A founder who works in Claude Code starts work there, and hears there when it needs them. | `putOpen`, `startRun` |
| HAR-RUN-2 | function | works | A harness that asks for a process gets the questions that wait, each with a link to Naive's page. | `putOpen`, `openQuestions` |
| HAR-RUN-3 | function | each error | A harness that cannot show links gets the page's address as words. | `putOpen` |
| HAR-RUN-4 | function | edges | A harness that is closed while a run waits changes nothing for the run. The founder finds the question on the page. | `openQuestions`, `engine` |
| HAR-RUN-5 | function | two at once | Two harness windows that start the same work start it once. | `startRun`, `run` |
| HAR-RUN-6 | authority | works | An `accept` from a harness is never a person's answer. The question stays open and nothing is written. | `putOpen` |
| HAR-RUN-7 | authority | each error | An address the harness must not open is not given as a link. | `putOpen` |
| HAR-RUN-8 | behavior | works | A question that a person settled at another door is over in the harness too. | `tellWhenOver` |
| HAR-RUN-9 | behavior | each error | A `cancel` is not a no. A `decline` is not asked again in that window, and the question stays open. | `windowOver`, `putOpen` |
| HAR-RUN-10 | structure | works | Many questions give one link that says how many wait, and holds no word of the business. | `putOpen` |
| HAR-RUN-11 | observation | works | The tool call in the harness and the run it started are one trace. | `startRun`, `naiveTracer` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: A harness is a door to the work for the founder, also when it fails to open. How it fails is under function.
- function, dies halfway: A harness holds none of the run's work, so when it dies halfway nothing of the run dies with it.
- authority, edges, two at once, dies halfway: A harness asks with its AI's key, and what that key may do is answered between the harness and the records.
- behavior, edges, two at once, dies halfway: In a harness a question is open or over. It becomes over in the records, and the harness only repeats that.
- structure, each error, edges, two at once, dies halfway: The link is made anew from the open questions each time, so it can be neither malformed by a past failure nor half there.
- derivation, works, each error, edges, two at once, dies halfway: A harness is told what waits and works nothing out. If its AI does, that is a change to the records, with what it read.
- effects, works, each error, edges, two at once, dies halfway: Asking through a harness reaches the founder's own screen and nobody else. No mail or message leaves.
- observation, each error, edges, two at once, dies halfway: A question that was put, refused or closed leaves its row with the page's answers. The harness keeps nothing that Naive could read.

## Runtime to outside tools

What passes:

- a job (`mail-draft`, `mail-send`, `mail-replies`), the connection, the name of what it is about, and its words
- back: the tool's own ids, or one of five errors

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| RUN-OUT-1 | purpose | works | A run uses the founder's own Gmail to reach a guest, because the guest should hear from the founder. | `draftMail`, `sendMail` |
| RUN-OUT-2 | function | works | A step asks for a job, such as `mail-send`, and never for a service by name. The connection says which service does it. | `Connections`, `sendMail` |
| RUN-OUT-3 | function | each error | A tool's failure reaches the run as one of five errors, each of which has one answer: sign in again, do not repeat, try later, look first, ask a person. | `SignInRefused`, `NotTaken`, `NoAnswer`, `Unclear` |
| RUN-OUT-4 | function | each error | When the tool refuses the sign-in, the connection becomes `failing`, the founder is asked to sign in again, and the run waits and then goes on. | `SignInRefused`, `NotInvited` |
| RUN-OUT-5 | function | edges | Too many calls in a minute slow the run down and do not fail it. | `NotTaken`, `sendMail` |
| RUN-OUT-6 | function | two at once | Two programs at the same step make one call. | `sendMail`, `call` |
| RUN-OUT-7 | function | dies halfway | A step that ran twice, because its program died before the step was written down, reaches the tool once. | `call.key`, `sendMail` |
| RUN-OUT-8 | authority | works | A run calls a tool only for the person who owns the connection, and for a mail only after their yes. | `Connections`, `permit` |
| RUN-OUT-9 | behavior | works | A run goes from draft to waiting to sending to looking for a reply, and no step is passed over. | `Invite`, `inviteLive` |
| RUN-OUT-10 | behavior | each error | After a call that nobody knows the end of, the run looks before it does anything else. | `call.lands_by`, `Unclear` |
| RUN-OUT-11 | behavior | edges | The run looks for a reply for 14 days, less and less often. After 5 days without one it sends the one reminder that the founder approved together with the invitation. Then it reports that no answer came. | `repliesTo`, `Invite` |
| RUN-OUT-12 | behavior | two at once | A reply that arrives while a reminder is being sent stops the reminder, or the reminder is known to have left first. | `repliesTo`, `sendMail` |
| RUN-OUT-13 | behavior | dies halfway | A run that stops between the send and the first look goes on with the look, and does not send again. | `engine`, `repliesTo` |
| RUN-OUT-14 | structure | works | A step's name and the name of what it is about make the call's key: `o-1/send`. | `call.key`, `sendMail` |
| RUN-OUT-15 | effects | works | Every act of a run on the outside world goes through a connection. No step calls a service by itself. | `Connections` |
| RUN-OUT-16 | effects | edges | A run that is stopped takes its draft out of the founder's mailbox, unless the founder changed the draft. | `draftMail`, `Invite` |
| RUN-OUT-17 | observation | works | A run knows whether something happened outside from the tool's own answer, never from having asked. | `sendMail`, `Unclear` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The reason to use a tool is the process's. When the tool fails, the run waits, tries again or asks, as said under function.
- authority, each error, edges, two at once, dies halfway: The run brings a key and a name of a job. Whether that is allowed, also twice or late, is decided where calls are begun.
- structure, each error, edges, two at once, dies halfway: The key is put together from two fixed names, so it is the same after an error, at the edges, in two programs and after a crash.
- derivation, works, each error, edges, two at once, dies halfway: The run hands over what was decided, and takes back what happened. Reading a reply for its meaning is a step of its own, on the records page.
- effects, each error, two at once, dies halfway: Whether something left once, twice or not at all is kept by the outside tools in `call`, and answered on the records page.
- observation, each error, edges, two at once, dies halfway: Each call has its row and its span from before it starts, whoever makes it and however it ends.

## Runtime to traces

What passes:

- a span for each step: its name, the business and the record's id, how long it took, and whether it failed

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| RUN-TRA-1 | purpose | works | Somebody who asks why an invitation did not go out finds the step and the reason in one place. | `naiveTracer`, `NotInvited` |
| RUN-TRA-2 | function | works | Each step of a run is a span with the step's name. | `naiveTracer`, `inviteLive` |
| RUN-TRA-3 | function | each error | A step that failed is a span that says so, with the rule. | `naiveTracer`, `NotInvited` |
| RUN-TRA-4 | function | dies halfway | A program that is killed leaves the spans of the steps it finished. | `naiveTracer` |
| RUN-TRA-5 | structure | works | One run is one trace, also over several programs and several days. | `traceContextOf`, `Invite` |
| RUN-TRA-6 | structure | edges | No span of a run holds an address, a word of a mail, a key or a secret link. | `naiveTracer` |
| RUN-TRA-7 | observation | works | How long each step took, and how long the run waited for a person, can be read from the trace. | `naiveTracer` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: A run is traced so that it can be explained, and that is most needed when it fails, is odd, is doubled or dies.
- function, edges, two at once: A span is written when its step ends, however long the step took and however many programs write.
- authority, works, each error, edges, two at once, dies halfway: Who may read a trace is one question for all layers, and is asked between the records and the traces.
- behavior, works, each error, edges, two at once, dies halfway: Tracing moves nothing in a run: a run with no tracer does the same steps.
- structure, each error, two at once, dies halfway: A span has the same few fields whether its step went well, was one of two or was the last before a crash.
- derivation, works, each error, edges, two at once, dies halfway: No step reads a trace to decide something. If one did, losing a trace would change the work.
- effects, works, each error, edges, two at once, dies halfway: Spans go to a file on the same machine. Sending them on is part of the traces layer.
- observation, each error, edges, two at once, dies halfway: The traces are the look at everything else. What looks at them is asked in the traces layer.

## The parts

Every part of the code a requirement rests on. Where it stood is as of 2026-12-26.

| File | Parts | Where it stood |
|---|---|---|
| store/postgres/jobs.ts | `engine`, `makeJobTables`, `owed`, `JobsDatabase` | pull request 1709 |
| invitation/invite.ts | `Invite`, `Yes`, `NotInvited`, `inviteLive` | a draft, on no branch |
| engine/program/run.ts | `runProgram`, `workflowOf` | on main, with parts of it changed in open pull requests |
| engine/program/start.ts | `startRun` | on main, with parts of it changed in open pull requests |
| engine/program/questions.ts | `openQuestions` | on main, with parts of it changed in open pull requests |
| engine/program/program.ts | `Facts` | on main, with parts of it changed in open pull requests |
| engine/program/door-migration.ts | `pinRunSchemaVersion` | on main, with parts of it changed in open pull requests |
| store/postgres/tables.sql | `run`, `run_ended`, `sign_in`, `present`, `access` | pull request 1709 |
| interfaces/signed-in.ts | `signedInWith` | pull request 1709 |
| interfaces/page/answers.ts | `AnswersLive`, `Kept` | pull request 1710 |
| interfaces/page/page.sql | `answer` | pull request 1710 |
| interfaces/mcp/ask-person.ts | `putOpen`, `tellWhenOver`, `windowOver` | pull request 1709 |
| engine/connections/gmail.ts | `draftMail`, `sendMail`, `permitMail`, `repliesTo` | pull requests 1708 and 1712 |
| engine/connections/port.ts | `Connections`, `NoAnswer`, `Unclear`, `NotTaken`, `SignInRefused` | pull requests 1708 and 1712 |
| store/postgres/connections.sql | `permit`, `call`, `call.lands_by`, `call.key` | pull requests 1708 and 1712 |
| core/effect/tracer.ts | `naiveTracer`, `traceContextOf` | on main, with parts of it changed in open pull requests |
