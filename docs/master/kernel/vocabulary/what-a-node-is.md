# What a node is

Up: [Vocabulary](./README.md)

A **stateful thing** is one particular thing that keeps its id over time, can be in at least two conditions, and has a reader of which condition it is in. A **node** is that thing's position in the graph. The kernel finds stateful things by code, from the code's definitions and from the timeline, so a thing cannot stay off the graph by being named differently ([EE-519](../../../decisions/EE-519.json)). Designed here; the build is roadmap item `node-forms` and nothing on this page runs yet.

## The three-part test

1. **Identity over time.** It has one id that outlives any single event. This holds for a thing that exists as a whole at each moment, such as a person or a record, and for a process that has started and not ended, such as a run.
2. **Conditions.** It can be in at least two conditions.
3. **Dependents.** Something reads which condition it is in: a guard, a producer, a derived kind, a goal's measure or a person's view.

A thing that nothing reads any more stays a node until a person retires it. A node may have no events yet: it is in the `absent` stage, not missing.

## The other five forms

Anything that fails the test is one of these. Each definition module exports exactly one form, and a form other than node can only be built from the thing it depends on, so the type checker refuses a wrong one.

| Form | In BFO's terms | How code tells | Example |
|---|---|---|---|
| Event | process boundary | it is an entry type on the timeline | a decision being approved |
| Payload | part of a process boundary | it appears only inside an event | the reason given for a withdrawal |
| Quality | quality | a field of one kind's data that changes only when its bearer's node moves | a document's word count |
| Reference | relation | its value is another node's id; it becomes an edge, or a relation node when a person asserts it | a record's owner |
| Value | none | constant over the whole history | an APQC id |

## The category of a kind

Every kind says which of four categories its nodes belong to.

| Category | What it is | What follows |
|---|---|---|
| Object | a thing that exists on its own: a business, a person, a team | nothing more |
| Dependent | a thing that exists only in a bearer: a role, a capability | it names its bearer's kind, and it ends when its bearer ends |
| Information | a definition, a record, a decision, a document | its id is its key, never a file path or a content hash; a file, a row or an export is a copy, and deleting a copy never ends the node |
| Process | a run, a meeting, a period | it is a node until it ends, and then takes no more events; its events are its boundaries |

Two rules hold for every category:

- **A kind is for life.** A node's id contains its kind, so a thing never changes kind. A party who becomes a customer is the same party node bearing a customer role node.
- **Definitions are nodes.** A kind, a noun, a role and a standard are Information nodes: proposed, then admitted, then retired.

## Three edge words

| Word | From, to | What it does |
|---|---|---|
| `inheres-in` | a Dependent node, its bearer | when the bearer is gone, the dependent moves to gone |
| `member-of` | a node, the aggregate it belongs to | membership, which `contains` was standing in for |
| `participates-in` | a node, a process | who or what takes part in a run or a meeting |

They are kernel words because every product needs them with one meaning. NTS uses none of them today, so for NTS that is a judgment and not yet shown.

## How the kernel finds a stateful thing

```mermaid
sequenceDiagram
  participant C as A change (a pull request, or an executable model's writes)
  participant S as Static pass
  participant H as History pass
  participant T as Timeline
  participant L as Exceptions (by name, may only shrink)
  participant P as Person
  C->>S: definition modules changed
  S-->>C: refused if a module has no form, two forms, or a node with no kind
  C->>H: ids it writes
  H->>T: read the facts about each id
  H->>H: two different facts about one id, and a reader of it
  H->>L: not a node, and not on the list?
  L-->>C: refused, naming the id, the two facts and the reader
  P->>C: settles a disputed form by a signed act
```

The history pass needs no field name. It reads one history, the timeline. The coverage count becomes the number of node forms with a registered kind over everything with a form, worked out on every run, so no product keeps a list of its stateful things.

## The eight aspects of the test

| Aspect | Choice |
|---|---|
| Structure | the form and the category, one per definition module |
| Behavior | a candidate id is unseen, found, classified, disputed or decided |
| Function | input: modules and the timeline; control: the three-part test; output: findings and the coverage count; mechanism: the static and history passes |
| Effects | none: both passes only read |
| Derivation | the findings and the count are worked out on every run and never stored |
| Authority | code classifies; only a person settles a disputed form |
| Observation | a finding names the id, its two facts and the reader; the count is printed per product |
| Purpose | FD1: every stateful thing is on one graph |

## What this does not settle

- Whether something reads a condition is found from guards, producers, derived kinds and measures. A person who reads a condition on a screen is seen only when that view is itself a kind on the graph.
- [Basic Formal Ontology](ref:bfo) supplies the categories. The words "function" and "realizes" keep the meanings the kernel already gives them, not BFO's.

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A definition is itself a node: proposed, then admitted, then retired. A thing never changes its kind ([the category of a kind](#the-category-of-a-kind)) |
| 2 | answered | A thing that nothing reads any more stays a node until a person retires it ([the three-part test](#the-three-part-test)) |
| 3 | answered | A change to a definition module starts the static pass, and the ids a change writes start the history pass ([how the kernel finds a stateful thing](#how-the-kernel-finds-a-stateful-thing)) |
| 4 | answered | A module with no form, or a node with no kind, is refused ([how the kernel finds a stateful thing](#how-the-kernel-finds-a-stateful-thing)) |
| 5 | answered | A disputed form stays disputed until a person settles it ([the eight aspects](#the-eight-aspects-of-the-test)) |
| 6 | answered | The findings are worked out on every run and never stored, so a second run finds the same ([the eight aspects](#the-eight-aspects-of-the-test)) |
| 7 | answered | A thing given another form is still found, because the history pass reads its facts and needs no field name ([how the kernel finds a stateful thing](#how-the-kernel-finds-a-stateful-thing)) |
| 8 | answered | The static pass reads the modules that changed, and the history pass the facts about the ids that were written ([how the kernel finds a stateful thing](#how-the-kernel-finds-a-stateful-thing)) |
| 9 | not applicable | Both passes only read. Nothing leaves the box |
| 10 | not applicable | Both passes only read, so two runs cannot disturb each other |
| 11 | answered | A process that ended takes no more events, and a dependent node ends when its bearer ends ([the category of a kind](#the-category-of-a-kind)) |
| 12 | answered | Code classifies, and only a person settles a disputed form ([the eight aspects](#the-eight-aspects-of-the-test)) |
