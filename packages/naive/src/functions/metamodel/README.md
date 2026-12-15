# Metamodel

Up: [functions](../README.md)

## What this is

The explicit element: what every element of levels 0 to 6 states, written as Effect Schema (EE-336).
Level 0 is the business, levels 1 to 5 are APQC's function, process group, process, activity and task, and level 6 is the step, one act by one engine.
APQC's name and definition stay verbatim in `apqc` as notes and never decide anything.
Every slot the text does not prove is a typed hole (`{ _tag: "Hole", reason }`), so an unknown is a value a check can count.

## Where things are

| Path | Holds |
|---|---|
| [`element.ts`](./element.ts) | The `Element` schema, its parts (`Output`, `Need`, `Control`, `Trigger`, `Arrow`), `holes`, and the output-type rules `stepRule`, `familyRule` and `treeProblems` |
| [`element-test.ts`](./element-test.ts) | A passing and a failing case for each rule |

## The rules

- An output has one record type, one output type (stored, computed, compiled or decision) and one place (inside the box or outside it).
- A step declares exactly one output type, and each of its outputs carries it.
- Every level above the step declares a set. A parent grants its children their types: a child using an ungranted type fails. The parent's set is the union of its children's: a type no child produces is a phantom, a child's type the parent does not list is undeclared.
- An element declares needs (record type, operation, origin, freshness), never a connector.

```mermaid
flowchart TD
  P["parent element<br/>output_types = {stored, computed}"] -- grants its types (control) --> A["child: stored"]
  P -- grants --> B["child: computed"]
  A -- union rolls up --> P
  B -- union rolls up --> P
  S["step (level 6)<br/>exactly one output type"] --- O["each output: record type, type, place"]
```

## Run and test

- `node packages/naive/src/functions/metamodel/element-test.ts` runs the cases; `node test.ts` runs it as a step.

## Not built

- The 2,017 element modules generated from APQC's framework, and a check that the count of holes only shrinks.
- Operators (role templates, holdings) and the need lifecycle as a node kind.
