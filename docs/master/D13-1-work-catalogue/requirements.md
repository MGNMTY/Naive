# D13.1 The hosted Naive platform: what the work catalogue layer must do

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#gap-table).

These are the 35 requirements of the work catalogue layer and of the connections that are drafted with it, asked in every aspect and with the same five questions (EE-556). They are proposed, except where [the view's decisions](README.md#decisions) name what settled a point. Whether one holds is never written here. It is worked out from recorded runs of its proof (EE-558).

## The work catalogue layer itself

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| WOR-1 | purpose | works | All the work a business can have is named in one tree that APQC made and many companies share, and not in one of ours. | `pcfElements`, `APQC_NAME` |
| WOR-2 | purpose | edges | Work that APQC does not name is added below one of its elements, and is marked as ours. | `Element` |
| WOR-3 | function | works | From APQC's number one gets the element: its place, its name, its words, what it reads and what it writes. | `readWork`, `Work` |
| WOR-4 | function | each error | A number that does not exist, a group of processes, or a record the element does not write is refused, and each fault is named. | `readWork`, `BadWork` |
| WOR-5 | function | edges | Four of APQC's numbers stand at two places each. Whoever asks for one gets both, and has to choose. | `placesOf` |
| WOR-6 | authority | works | APQC's names and definitions stand word for word, with the attribution that its licence asks for. | `APQC_NAME`, `pcfElements` |
| WOR-7 | authority | edges | What we say of an element is shown as unconfirmed until a person has confirmed it. | `proposals` |
| WOR-8 | behavior | works | When APQC moves an element to another place in a new release, its number still finds it. | `placesOf` |
| WOR-9 | behavior | each error | When APQC takes an element out, every chart that performed it is refused by name. | `readWork`, `BadWork` |
| WOR-10 | structure | works | Each of APQC's 2,017 elements is one typed element here, inside the one that APQC puts it in. | `pcfElements`, `Element` |
| WOR-11 | structure | each error | An element that names a record by a bare word, and not by its kind, is refused. | `Element` |
| WOR-12 | derivation | works | What nobody has decided about an element is worked out from the element, and is kept on no list. | `holes` |
| WOR-13 | observation | works | Somebody can see which elements have a chart that runs, and which have none. | `pcfElements`, `Performs` |

What does not apply here, and why:

- purpose, each error, two at once, dies halfway: A tree of names is for the same thing whatever happens to a run.
- function, two at once, dies halfway: The tree is read and never written while Naive runs.
- authority, each error, two at once, dies halfway: Nobody changes the tree in a running business. A pull request does.
- behavior, edges, two at once, dies halfway: The tree changes only with a release of Naive.
- structure, edges, two at once, dies halfway: The seven levels have their limits, and main checks those already.
- derivation, each error, edges, two at once, dies halfway: The two lists come from the element each time they are asked for.
- effects, works, each error, edges, two at once, dies halfway: A name has no effect on anything outside.
- observation, each error, edges, two at once, dies halfway: It is one count over a tree that stands still.

## Work catalogue to order

What passes:

- the number of the element that a chart performs

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| WOR-ORD-1 | purpose | works | Every chart performs one element, so that nobody draws work that has no place in the business. | `INVITE`, `readWork`, `readChart` |
| WOR-ORD-2 | function | works | The file of a chart says itself which element it performs. | `readChart`, `Performs` |
| WOR-ORD-3 | function | each error | A chart whose element does not exist is refused when Naive is built, and not when somebody runs it. | `readWork` |
| WOR-ORD-4 | function | edges | A chart stays inside one process, and never leads from one process to the next. | `readWork` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: A chart belongs to its element for as long as there is the chart.
- function, two at once, dies halfway: It is settled before anything runs.
- authority, works, each error, edges, two at once, dies halfway: An element gives a chart no right by itself. That goes over the connection to identity.
- behavior, works, each error, edges, two at once, dies halfway: What waits for what inside a chart is asked in the order layer.
- structure, works, each error, edges, two at once, dies halfway: The reference is one number.
- derivation, works, each error, edges, two at once, dies halfway: A chart is drawn by somebody. It is not worked out from the element.
- effects, works, each error, edges, two at once, dies halfway: To say which element a chart performs sends nothing.
- observation, works, each error, edges, two at once, dies halfway: Which charts there are is asked in the catalogue itself.

## Work catalogue to identity

What passes:

- the kinds of record a run may read and write

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| WOR-IDE-1 | purpose | works | A run may do what its element does and nothing else, and nobody writes that list by hand. | `rightsOf`, `run_right` |
| WOR-IDE-2 | function | works | The records that an element reads and writes become the rights of the run, in the form in which a run is started. | `rightsOf`, `Work` |
| WOR-IDE-3 | function | each error | A run that writes a record of another activity is refused by Postgres. | `run_right` |
| WOR-IDE-4 | authority | works | A run never gets a right that the founder who starts it does not have, whatever the element says. | `rightsOf`, `run_right` |
| WOR-IDE-5 | behavior | edges | A run that is under way keeps the rights it started with when a release changes the element. | `run_right` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The list has this one use.
- function, edges, two at once, dies halfway: The rights are written once, when the run starts.
- authority, each error, edges, two at once, dies halfway: Who may start a run at all is asked in the identity layer.
- behavior, works, each error, two at once, dies halfway: Rights are given at the start and end with the run.
- structure, works, each error, edges, two at once, dies halfway: A right is a kind of record and one of two words.
- derivation, works, each error, edges, two at once, dies halfway: That the rights are worked out from the element is the function of this connection.
- effects, works, each error, edges, two at once, dies halfway: Which outside tools a run may use is asked in the outside tools layer.
- observation, works, each error, edges, two at once, dies halfway: A refused write is seen where every refusal is.

## Work catalogue to records

What passes:

- the kinds of record that an element writes

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| WOR-REC-1 | purpose | works | For every table one can say which activity fills it. | `contact`, `outreach`, `interview`, `Element` |
| WOR-REC-2 | function | works | Every record that a chart writes is an output of the element it performs. | `readWork`, `INVITE` |
| WOR-REC-3 | function | edges | When an activity writes more, the process around it says so too, and the whole tree stays free of faults. | `treeProblems` |
| WOR-REC-4 | structure | works | An element names a record by its kind, and that kind has a table. | `Element`, `interview` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: It is asked of the element and the table, and no run is part of it.
- function, each error, two at once, dies halfway: A record that the element does not name is refused before a run could write it.
- authority, works, each error, edges, two at once, dies halfway: Who may write a table goes over the connection to identity.
- behavior, works, each error, edges, two at once, dies halfway: The element does not change when a record does.
- structure, each error, edges, two at once, dies halfway: A kind has one table.
- derivation, works, each error, edges, two at once, dies halfway: How a table is worked out from the kind of its record is asked in the records layer.
- effects, works, each error, edges, two at once, dies halfway: The names of records leave Naive nowhere.
- observation, works, each error, edges, two at once, dies halfway: The history of a record names the run, and the run names the element.

## Work catalogue to runtime

What passes:

- the name of a run: APQC's number, the chart, and what it is about

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| WOR-RUN-1 | purpose | works | Of everything that runs one can say which work of the business it is. | `runName`, `run` |
| WOR-RUN-2 | function | works | The name of a run begins with APQC's number, so that a later release of the framework still finds it. | `runName`, `run` |
| WOR-RUN-3 | function | two at once | Two invitations to two guests run side by side for the same element. | `runName`, `start_run` |
| WOR-RUN-4 | behavior | edges | Work with no chart is offered to a person to do by hand, and is not passed over. | `Performs`, `Work` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: A run has one element from its first moment to its last.
- function, each error, edges, dies halfway: A second run for one guest is refused by the runtime, which allows one of each name.
- authority, works, each error, edges, two at once, dies halfway: The name of a run gives no right.
- behavior, works, each error, two at once, dies halfway: The states of a run are asked in the runtime layer.
- structure, works, each error, edges, two at once, dies halfway: The name is one line of text in a column that is there.
- derivation, works, each error, edges, two at once, dies halfway: The name is put together from the element, the chart and the guest, and from nothing else.
- effects, works, each error, edges, two at once, dies halfway: To name a run does nothing outside.
- observation, works, each error, edges, two at once, dies halfway: That a run can be found is the purpose of this connection.

## Work catalogue to screens

What passes:

- APQC's number, name and definition, word for word

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| WOR-SCR-1 | purpose | works | A founder who opens a piece of work first reads APQC's number, name and definition. | `PAGE`, `heading` |
| WOR-SCR-2 | function | works | The heading holds APQC's words with nothing changed. | `heading` |
| WOR-SCR-3 | authority | works | A page with APQC's words carries the attribution of its licence. | `PAGE` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The heading is the same for everybody and at any time.
- function, each error, edges, two at once, dies halfway: The words come with the program, so they cannot fail to load by themselves.
- authority, each error, edges, two at once, dies halfway: The framework is public, so nothing in it is hidden from anybody.
- behavior, works, each error, edges, two at once, dies halfway: The heading does not change while a page is open.
- structure, works, each error, edges, two at once, dies halfway: The heading is two lines of text.
- derivation, works, each error, edges, two at once, dies halfway: The page works out nothing from the words.
- effects, works, each error, edges, two at once, dies halfway: A heading on a page sends nothing.
- observation, works, each error, edges, two at once, dies halfway: Which page was opened is asked in the screens layer, as for all pages.

## Work catalogue to traces

What passes:

- two words in a span: the place in the tree and APQC's number

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| WOR-TRA-1 | purpose | works | The trace of a run says which work of the business it belongs to. | `readWork`, `naiveTracer` |
| WOR-TRA-2 | function | works | The span holds the place in the tree and APQC's number. | `readWork` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The work of a run stays the same to its end.
- function, each error, edges, two at once, dies halfway: When the element is refused the span ends with that error.
- authority, works, each error, edges, two at once, dies halfway: The two numbers are public and tell nothing of a business.
- behavior, works, each error, edges, two at once, dies halfway: The element is looked up once, at the start of a run.
- structure, works, each error, edges, two at once, dies halfway: It is an ordinary span with two numbers more.
- derivation, works, each error, edges, two at once, dies halfway: How long an activity takes can be counted from the runs, which carry the number too.
- effects, works, each error, edges, two at once, dies halfway: This span is stored with the others and goes nowhere else.
- observation, works, each error, edges, two at once, dies halfway: To be seen is all this connection is for.

## The parts

Every part of the code a requirement rests on. Where it stood is as of 2026-12-26.

| File | Parts | Where it stood |
|---|---|---|
| invitation/catalogue.ts | `readWork`, `placesOf`, `rightsOf`, `runName`, `heading`, `INVITE`, `Work`, `Performs`, `BadWork` | a draft, on no branch |
| functions/metamodel/element.ts | `Element`, `holes`, `proposals`, `treeProblems` | on main, with parts of it changed in open pull requests |
| functions/metamodel/pcf-elements.ts | `pcfElements` | on main, with parts of it changed in open pull requests |
| functions/metamodel/apqc-names.ts | `APQC_NAME` | on main, with parts of it changed in open pull requests |
| invitation/order.ts | `readChart` | a draft, on no branch |
| invitation/choices.sql | `run_right`, `start_run` | a draft, on no branch |
| store/postgres/tables.sql | `run` | pull request 1709 |
| invitation/tables.sql | `contact`, `outreach`, `interview` | a draft, on no branch |
| interfaces/page/browser/html.ts | `PAGE` | pull request 1710 |
| core/effect/tracer.ts | `naiveTracer` | on main, with parts of it changed in open pull requests |
