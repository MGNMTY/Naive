# rules

Up: [engine](../README.md)

## What this is

Finds what is wrong between the records of one business, by rules written in SHACL and checked by rudof (EE-550). What must be true of one record alone is in its schema. A rule finds, and it stops nothing: two writes at once can each be right and break a rule together, so what may never be broken needs a guard in the database as well.
No process on main checks its records with these rules yet: not built.

```mermaid
flowchart LR
  file["name.ttl"] --> read["readRules"]
  read -->|"it could never find anything"| bad["BadRules: everything that is wrong, by the name of each rule"]
  read --> rules["Rules, and the fields they ask for"] --> check["check"]
  records["the records of one business"] --> check
  check --> found["the record, the rule, what to do, and whether it must be mended"]
```

## Where things are

| Path | Holds |
|---|---|
| [`rules.ts`](./rules.ts) | Reads a file of rules and refuses one Naive cannot run. |
| [`check.ts`](./check.ts) | Makes a graph of the fields the rules ask for, asks rudof, and says what was found. |
| [`check-rules.ts`](./check-rules.ts) | The command for whoever writes rules. |
| [`interview.ttl`](./interview.ttl) | Six rules between the records of an interview. The tests run them. |
| [`rules.design.ts`](./rules.design.ts) | What must be true of this layer, and what proves each part. |
| [`rules.use.ts`](./rules.use.ts), [`rules.recording.md`](./rules.recording.md) | Somebody trying their rules, and what they saw. |
| [`records-for-tests.ts`](./records-for-tests.ts) | Businesses drawn by chance, and the six rules a second time in plain code. |
| [`jena/`](./jena) | What Apache Jena, an engine in Java, found in the same businesses, in its own words, and how to ask it again. |

## How to write a rule

- A record is `<type>/<id>`, its type is its class, and a field is `<type>:<field>`. A rule's name begins with `rule:`.
- Each rule says which records it is about (`sh:targetClass` or `sh:targetSubjectsOf`) and says once, in words, what is wrong and what to do (`sh:message`).
- `sh:severity sh:Warning` makes it good to know. Without it, a finding must be mended.
- Naive runs `sh:property`, `sh:path`, `sh:or`, `sh:not`, `sh:hasValue`, `sh:minCount` and a question in SPARQL (`sh:sparql`), because those were compared with Apache Jena. Every other part is refused by its name. To add one, use it in `interview.ttl`, ask Jena again, and add it to the list in `rules.ts`.
- A part under `sh:property` has a name. In a question, a field is written with its whole address.

## Run and test

- `node packages/naive/src/engine/rules/check-rules.ts <rules.ttl> [<records.json>]` says what is wrong with a file of rules, or what it finds. It writes nothing.
- `node packages/naive/src/engine/rules/rules-test.ts` runs every case, in memory. `node test.ts` runs it.
- `node packages/daedalus/src/groundwork/run-use.ts packages/naive/src/engine/rules/rules.use.ts --write` plays the use again.

## How it connects

- Called by: nothing on main yet.
- Calls: `@rudof/rudof`, which runs inside the program and reaches nothing outside it.
- Records: it reads those it is given and keeps nothing. Reading them from the store is not here.
