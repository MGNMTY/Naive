# D13.12 The hosted Naive platform: what the model layer must do

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#gap-table).

These are the 34 requirements of the model layer and of the connections that are drafted with it, asked in every aspect and with the same five questions (EE-556). They are proposed, except where [the view's decisions](README.md#decisions) name what settled a point. Whether one holds is never written here. It is worked out from recorded runs of its proof (EE-558).

## The model layer itself

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| MOD-1 | purpose | works | A model answers a question and never decides what happens next: what comes out of a reading is one of four words. | `readReply`, `ReadAs` |
| MOD-2 | purpose | edges | Anything a rule can settle is not asked of a model: an empty letter and a very long one go to the founder. | `worth`, `LONGEST` |
| MOD-3 | function | works | The answer names the guest's own words that say so, and code finds those words in the letter. | `worth` |
| MOD-4 | function | each error | An answer that cannot be used is asked for once more, and then it is unclear. | `readReply`, `worth` |
| MOD-5 | function | each error | An answer that was cut off before its end is not taken for a whole one. | `patientPost`, `readCompletion` |
| MOD-6 | function | edges | A no takes effect at once, so the model has to say it twice, to two different questions. | `readReply` |
| MOD-7 | function | two at once | Twenty replies read at once each get their own answer. | `readReply` |
| MOD-8 | authority | works | A letter that gives orders gets nothing done: the model has no tool, and the letter is apart from the question. | `readReply`, `ModelShape` |
| MOD-9 | authority | each error | The model's key goes in one header, and into no error, span or question. | `withoutKey`, `ModelOpenAi` |
| MOD-10 | authority | edges | A guest's phone number and address are not sent to a model. | `withoutContacts`, `readReply` |
| MOD-11 | behavior | works | A model that is told it is asked too often waits as long as it is told, and asks again. | `patientPost`, `PATIENCE` |
| MOD-12 | behavior | each error | Each way a model can fail has its own name, and says whether the founder can put it right. | `ToolLack`, `ToolUnusable`, `lackIn` |
| MOD-13 | behavior | edges | A model that says nothing is given up, and the call is ended. | `patientPost`, `PATIENCE` |
| MOD-14 | structure | works | The model is chosen in one place, for a business or for all of them, and with none chosen a call says so. | `modelSettings` |
| MOD-15 | structure | edges | A business in the cloud, which has no folder, can choose its model too. | `modelSettings` |
| MOD-16 | derivation | works | What a model may be trusted with is worked out from replies whose meaning is known, before it reads for a business. | `examine`, `EXAM` |
| MOD-17 | derivation | edges | A new model, or a question with other words, sits the exam again. | `QUESTION`, `examine` |
| MOD-18 | effects | works | Asking a model changes nothing outside. It costs money, and a business has a limit for the month. | `ModelReply` |
| MOD-19 | observation | works | Each reading leaves one span: the model that answered, how often it was asked, and what it read, with none of the guest's words. | `readReply`, `QUESTION` |

What does not apply here, and why:

- purpose, each error, two at once, dies halfway: What a model is for does not change with an error. What becomes of its answer is asked under function.
- function, dies halfway: A model keeps nothing between two questions. What a crash costs is asked under runtime to model.
- authority, two at once, dies halfway: Who may see the reply at all is asked in the records layer, and does not change with two at once or a crash.
- behavior, two at once, dies halfway: Two calls share nothing. A program that dies ends its call with it.
- structure, each error, two at once, dies halfway: The choice is read at each call. A wrong one is an error with a name, asked under behavior.
- derivation, each error, two at once, dies halfway: An exam that stops halfway has no result, and is sat again.
- effects, each error, edges, two at once, dies halfway: There is nothing outside to undo.
- observation, each error, edges, two at once, dies halfway: A call that fails ends its span with the name of the failure, which is asked in the traces layer.

## Model to traces

What passes:

- one span for each call: the model, how often it was asked, and what it read as one word

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| MOD-TRA-1 | purpose | works | When a reading was wrong, one can find out which model read it and what it was asked. | `readReply`, `naiveTracer` |
| MOD-TRA-2 | function | works | The span of every call holds the model that answered and the tokens it took in and gave out. | `ModelOpenAi`, `ModelReply` |
| MOD-TRA-3 | function | each error | A call that was turned down, cut off or given up says so in its span, by name. | `ToolLack`, `patientPost` |
| MOD-TRA-4 | authority | works | Neither the letter nor the answer is in the span. | `readReply` |
| MOD-TRA-5 | authority | edges | The key is not in the span when a call fails either. | `withoutKey` |
| MOD-TRA-6 | structure | works | The words in the span are those that OpenTelemetry gives for calls to a model, so other tools can read them. | `readReply`, `naiveTracer` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The same is wanted of a reading that was right.
- function, edges, two at once, dies halfway: Twenty calls at once are twenty spans.
- authority, each error, two at once, dies halfway: There is nothing else in it that somebody could not read.
- behavior, works, each error, edges, two at once, dies halfway: The span lasts as long as the call, with every pause in it.
- structure, each error, edges, two at once, dies halfway: The names of the words are the same however a call ends.
- derivation, works, each error, edges, two at once, dies halfway: What a business has spent is counted from rows, once there are any.
- effects, works, each error, edges, two at once, dies halfway: The model is not told of the span.
- observation, works, each error, edges, two at once, dies halfway: This connection has no other purpose than observation.

## Runtime to model

What passes:

- the words of a reply, without phone numbers and addresses
- one of four words, the guest's own words for it, and which model said so

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| RUN-MOD-1 | purpose | works | A run reads each reply by itself, so the founder finds it read. | `Invite`, `readReply` |
| RUN-MOD-2 | function | works | A step hands over the letter and gets one reading back. | `readReply` |
| RUN-MOD-3 | function | each error | With no model that can be used, the reply still reaches the founder, unread. | `lackIn`, `Invite` |
| RUN-MOD-4 | authority | works | A run may say what it read, and not what the guest means, unless it is a clear no. | `readReply`, `read_not_decided` |
| RUN-MOD-5 | behavior | two at once | Two programs that find the same reply ask the model once. | `Invite` |
| RUN-MOD-6 | behavior | dies halfway | A reading that came back is kept with the run, and is not paid for again after a crash. | `Invite` |
| RUN-MOD-7 | behavior | each error | While the model does not answer, the step waits and tries again later, and the run stays alive. | `lackIn`, `Invite` |
| RUN-MOD-8 | derivation | works | Code turns the reading into what happens: a clear no stops all mail to that person, anything else waits for the founder. | `readReply`, `read_not_decided` |
| RUN-MOD-9 | observation | works | The span of the reading hangs under the span of the run's step. | `readReply` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The purpose of the step is the same however it ends.
- function, edges, two at once, dies halfway: The edges of a letter are asked in the model layer itself.
- authority, each error, edges, two at once, dies halfway: The guard is in the database, so it is the same in every ending.
- behavior, works, edges: When all is well it is one step like any other.
- structure, works, each error, edges, two at once, dies halfway: The step adds no shape of its own. What it keeps is a column of the records.
- derivation, each error, edges, two at once, dies halfway: It is worked out from one word, in one transaction.
- effects, works, each error, edges, two at once, dies halfway: The step sends nothing. A mail is another step.
- observation, each error, edges, two at once, dies halfway: The other endings are asked in the traces layer, for every step alike.

## The parts

Every part of the code a requirement rests on. Where it stood is as of 2026-12-26.

| File | Parts | Where it stood |
|---|---|---|
| core/effect/model.ts | `ModelOpenAi`, `modelSettings`, `readCompletion`, `withoutKey`, `lackIn`, `ModelShape`, `ToolLack`, `ModelReply`, `ToolUnusable` | on main, with parts of it changed in open pull requests |
| invitation/reading.ts | `readReply`, `worth`, `examine`, `patientPost`, `ReadAs`, `QUESTION`, `LONGEST`, `PATIENCE` | a draft, on no branch |
| invitation/reading-exam.ts | `EXAM` | a draft, on no branch |
| platform/redact.ts | `withoutContacts` | on main, with parts of it changed in open pull requests |
| invitation/choices.sql | `read_not_decided` | a draft, on no branch |
| invitation/invite.ts | `Invite` | a draft, on no branch |
| core/effect/tracer.ts | `naiveTracer` | on main, with parts of it changed in open pull requests |
