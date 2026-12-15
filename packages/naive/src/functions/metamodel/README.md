# Metamodel

Up: [functions](../README.md)

## What this is

The explicit element: what every element of levels 0 to 6 states, written as Effect Schema (EE-336).
Level 0 is the business, levels 1 to 5 are APQC's function, process group, process, activity and task, and level 6 is the step, one act by one engine.
APQC's name and definition stay verbatim in `apqc` as notes and never decide anything.
Each slot is in one of the element anatomy's cell states (EE-302): absent (a hole, `{ _tag: "Hole", reason }`), proposed (the evidence suggests a value), declared (a value written by pull request, a choice its author makes and answers for), or verified (a declared value a structural proof holds).
A proposal names its source and the model's probability, and carries grades code works out: `grounded` when every phrase is verbatim in APQC's words (for a verb, when it is in APQC's name), `stable` when the model gave the same answer with its options in both orders at p 0.7 or more. A grade is never verification: it says the evidence holds, not that the element needs the value. The check reruns every grade.
Only a structural proof verifies: an output's record type exists, every input has a producer, the children's outputs cover the parent's, the output is part of the parent's. None of these proofs is built (not built), so no slot is verified yet.

## Where things are

| Path | Holds |
|---|---|
| [`element.ts`](./element.ts) | The `Element` schema, its parts (`Output`, `Need`, `Control`, `Trigger`, `Arrow`), `holes`, and the output-type rules `stepRule`, `familyRule` and `treeProblems` |
| [`element-test.ts`](./element-test.ts) | A passing and a failing case for each rule |
| [`pcf-elements.ts`](./pcf-elements.ts) | Every element of levels 0 to 5: the business (`0`), then each function's list from its `pcf/` folder (EE-337) |
| [`holes.json`](./holes.json) | Holes, and slots not verified (holes plus proposals), per function: a baseline that only shrinks |
| [`proposals.json`](./proposals.json) | The evidence of 2026-12-15 as a proposal per slot of every element, each naming its source |
| [`sources.ts`](./sources.ts) | What each source of a proposal is |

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

## Naive's version of APQC's framework

Each function folder holds `pcf/`: one module per process group (`p1-1.ts`) and one per process with its activities and tasks (`p1-1-1.ts`), each element a named export (`e1_1_1`), and `index.ts` with the function element and the list of them all.
`node scripts/generate-pcf-elements.ts` wrote them from `pcf.json`, [`pcf-definitions/definitions.json`](../pcf-definitions/definitions.json) and `proposals.json`, each slot verified when its method holds, else proposed, else a hole; it writes only a module that is missing, so a module once written is source, and a function pass fills its holes by pull request.
`node packages/naive/src/checks/check-pcf-elements.ts` holds one element per element of `pcf.json` and the business, APQC's words verbatim, the output-type rules, and the holes and unverified slots per function to `holes.json`; `--fix` lowers the baseline after a pass and never raises it.

## Run and test

- `node packages/naive/src/functions/metamodel/element-test.ts` runs the cases; `node test.ts` runs it as a step.
- `node packages/naive/src/checks/check-pcf-elements-test.ts` breaks each rule of the check on a copy.
- `node scripts/generate-pcf-elements.ts --check` fails when a module is missing or an index differs.

## Not built

- Operators (role templates, holdings) and the need lifecycle as a node kind.
