# Metamodel

Up: [functions](../README.md)

## What this is

The explicit element: what every element of levels 0 to 6 states, written as Effect Schema (EE-336).
Level 0 is the business, levels 1 to 5 are APQC's function, process group, process, activity and task, and level 6 is the step, one act by one engine.
An element holds one piece of APQC data, its `pcf_id` (EE-483). APQC's name and definition are two comment lines above the element in its module, printed from APQC's source by that id, and `check-pcf-elements.ts` fails a comment that is reworded, moved or invented.
Our own `object` (the head noun's template, its subject and its parts) is a slot of the element. Our name and our definition are not stored: code prints them from the verb, the object and the slots with no model (`prose.ts`), into two comment lines above each rewritten element, under APQC's, and into `our-definitions.ts`, and `check-pcf-elements.ts` prints them again and fails a line edited by hand or left stale (EE-483). The wording lives in the head noun's template: each part has the sentence a definition says for it. Every element of levels 1 to 5 is rewritten. Every value of ours in them is a suggestion a person has not confirmed. An object that waits on a noun the ontology lacks is a hole whose reason names the noun.
An element names a thing only by importing it: a record type by its module's handle, another element by its handle from the function's generated `handles.ts`, and a name with no module yet as `owed(id, kind, why, words)`, which compiles and is counted by [`check-owed-names.ts`](../../checks/check-owed-names.ts). A plain string in one of those places does not decode.
A slot that follows from other slots is `derived(rule)`: it names a rule of [`derivations.ts`](./derivations.ts) and holds no value, and the checks read what the rule gives, a proposal or a hole.
Each slot is in one of the element anatomy's cell states (EE-302): absent (a hole, `{ _tag: "Hole", reason }`), proposed (the evidence suggests a value), declared (a value written by pull request, a choice its author makes and answers for), or verified (a declared value a structural proof holds).
A proposal names its source and the model's probability, and carries grades code works out: `grounded` when every phrase is verbatim in APQC's words (for a verb, when it is in APQC's name), `stable` when the model gave the same answer with its options in both orders at p 0.7 or more. A grade is never verification: it says the evidence holds, not that the element needs the value. The check reruns every grade.
Two things verify. A structural proof does for levels 2 to 6: an output's record type exists, every input has a producer, the children's outputs cover the parent's, the output is part of the parent's. None of these proofs is built (not built). A person does for level 1: the function's contract is authored, so its ICOM slots are verified only by the method `person`. No slot is verified yet.

## Where things are

| Path | Holds |
|---|---|
| [`element.ts`](./element.ts) | The `Element` schema, its parts (`Output`, `Input`, `Mechanism`, `Control`, `Trigger`, `Arrow`, `ElementObject`, `PartRef`), `RecordRef` (a record type handle or an owed name), `holes`, `also` (the other objects of a name that joins two nouns), the output-type rules `stepRule` and `familyRule`, the level 1 contract rules `personRule` and `contractRule`, and `treeProblems`, which runs them all |
| [`head-nouns.ts`](./head-nouns.ts) | The head noun templates an object picks from, each keyed to a noun of [`../../terms/ontology.json`](../../terms/ontology.json): what a thing of that kind is for, the phrase that names one and its parts, each with its sentence. There is one for each kind of thing an element acts on, from policy and plan to forecast and inventory. A noun whose word the ontology uses in two senses carries the sense in brackets, `strategy (choice)`, and a person reads it without. `headNounProblems` fails a template whose noun the ontology does not hold, or holds retired or rejected |
| [`prose.ts`](./prose.ts) | Prints our name and definition from an element's slots (`ourName`, `ourDefinition`, `definitionPieces`, which keeps each named thing whole so a page can link it), the comment lines (`oursComment`, `withOurs`), the file of definitions (`oursSource`) and `oursProblems`, which compares what is written with what the slots print |
| [`derivations.ts`](./derivations.ts) | The rules that work out a slot nobody writes (`derived(rule)`, [the rewritten element](../../../../../docs/master/B2-the-element-contract-icom/the-rewritten-element.md)): a process group's contract from its processes, an activity's controls and trigger from its process and its siblings, and the conditions, purpose and arrows of every element. `resolvedAll` gives the elements with each rule worked out, and `unmadeParts` names a part whose computation no one process makes |
| [`derivations-test.ts`](./derivations-test.ts) | Each rule on a small tree, with its failing case, and every rule over the real tree |
| [`rewritten.ts`](./rewritten.ts) | `rewriteProblems`: a rewritten element's verb and object hold no hole, and its object, and each other object of a name that joins two nouns, fills every part of its template and no other (EL-3, EL-5) |
| [`rewritten-test.ts`](./rewritten-test.ts) | The rewritten element's frozen test (build `printed-definition`): 5.1.1 prints the page's name and definition word for word, and each condition has a failing case |
| [`strategy-nouns-test.ts`](./strategy-nouns-test.ts) | The frozen test of build `strategy-nouns-admitted`: the twelve nouns EE-495 admits run through the noun kind, and every head noun a template or an element cites is admitted by a decision that holds the hash of its text |
| [`our-definitions.ts`](./our-definitions.ts) | Written by the generator: every rewritten element's name and definition by element id. Never edited by hand |
| [`level-limits.ts`](./level-limits.ts) | The limits of each level as the levels view states them: `LEVEL_LIMITS` (what each level is, where its names come from, whether it may own records, whether it performs, how its ICOM is made), `OPERATION_LIMITS` (the engines allowed for each level 6 operation), `PERFORMER_ENGINES`, the rule `stepEngineProblems`, and `limitsOf`, which prints a level's limits from the same table (`node packages/naive/src/functions/metamodel/level-limits.ts 4`) |
| [`level-limits-test.ts`](./level-limits-test.ts) | The table equal to the view's two tables row by row, and a passing and a failing case for the engine rule |
| [`apqc-names.ts`](./apqc-names.ts) | `APQC_NAME`, APQC's name of every element by id, written by `generate-pcf-elements.ts` from `pcf.json`; the program generator reads titles from it, since an element no longer holds APQC's name |
| [`element-test.ts`](./element-test.ts) | A passing and a failing case for each rule |
| [`record-changed.ts`](./record-changed.ts) | What an element is owed when a record it read gets a new version (EE-620): `owedOnChange`, one answer for every reading, by the word its input states in `changed` or the default, the next phase gate; and `unanswered`, the raised items no person's answer covers. Pure: it starts no run and writes no record. A version is a number or a hash, compared only as same or different. A change is named by the record's id and its version, and a hash also by the place of its write on the timeline, so neither another record of the type nor a value that comes back is taken for it. Pull request 1877 shows, for each record, the hash that was read and the hash that stands now, and that is what the gate reads. [The model](../../../../../docs/master/B2-the-element-contract-icom/models/record-changed/README.md) |
| [`record-changed-test.ts`](./record-changed-test.ts) | The frozen acceptance tests of build `run-again-on-change`, one per path of the model |
| [`record-changed-walk-test.ts`](./record-changed-walk-test.ts) | The model walked with the real functions: every reachable state keeps its five rules, and each of its five mistakes breaks one. Also two records of one type at one version, and a record that goes A, B, A |
| [`computed-output-test.ts`](./computed-output-test.ts) | A passing and a failing case for `computedOutputProblems` in `element.ts`: a computed output names its function (`by`, a computation from [`../../records/computation.ts`](../../records/computation.ts) or an owed name), a stored or compiled output names none, and a computed output's record type is a derived one |
| [`pcf-elements.ts`](./pcf-elements.ts) | Every element of levels 0 to 5: the business (`0`), then each function's `elements.ts` (EE-337) |
| [`element-nodes.ts`](./element-nodes.ts) | Every element and each of its slots as nodes on the one machine (`element/<id>`, `element-slot/<id>/<slot>`), each slot's state read back from its tag through the slot kind's table ([`../../engine/kinds/element-slot.ts`](../../engine/kinds/element-slot.ts)) and the element's derived from its slots ([`../../engine/kinds/element.ts`](../../engine/kinds/element.ts)) |
| [`element-nodes-test.ts`](./element-nodes-test.ts) | Each tag's state, a level 1 slot a proof claims reading declared, and a state for all 2,018 elements |
| [`holes.json`](./holes.json) | Holes, and slots not verified (holes plus proposals), per function: a baseline that only shrinks |
| [`proposals.json`](./proposals.json) | The evidence of 2026-12-15 as a proposal per slot of every element, each naming its source |
| [`sources.ts`](./sources.ts) | What each source of a proposal is |

## The rules

- An output has one record type, one output type (stored, computed or compiled) and one place (inside the box or outside it). A decision is not an output type: it is a stored record its deciding element writes.
- A step declares exactly one output type, and each of its outputs carries it.
- Every level above the step declares a set. A parent grants its children their types: a child using an ungranted type fails. The parent's set is the union of its children's: a type no child produces is a phantom, a child's type the parent does not list is undeclared.
- An input is a record type with a place, and an outside input may say how its bytes reach the box (original, relayed or stated). A mechanism is a role with a place. What the box reaches outside itself is an input or a mechanism with place `outside`. An element never names a connector.
- The level 1 contract is authored. A level 1 slot among inputs, outputs, controls and mechanism is verified only by a person (`contract-by-person`).
- Level 2 is computed and checked against level 1. Once a function's inputs and outputs are both verified, each process group's inputs and outputs are computed from its processes' settled values. An input that no process of the function produces must be among level 1's inputs, and every process output must be among level 1's outputs; anything else is `outside-contract`. The rule compares inputs and outputs only.

- Each level has limits ([B1](../../../../../docs/master/B1-levels-0-to-6/README.md), "The levels at a glance"), kept in `level-limits.ts` and held equal to the view by its test. A process group is the lowest level that owns records, and levels 3 to 6 own none. An activity performs nothing itself; a task and a step perform.
- Each level 6 operation has its allowed engines: `store` code, model or person, `compute` and `compile` code only, `judge` the judge, `decide` person only, `communicate` code. A program's worker is a model or the judge, its code is code and its person is a person. A step of a program whose operation is `compute`, `compile` or `judge` and whose performer is not an allowed engine fails (`engine-not-allowed`); `check-programs.ts` runs the rule over every task of every program.
- Three limits are in the table and are not checked (not built): which element owns a record, because ownership is worked out by the record placement rule; that an activity performs nothing, because a program's activity has no performer for a rule to read and the element has no slot that says so; and the operations `store`, `decide` and `communicate`, because the program's step operations do not name them.

```mermaid
flowchart TD
  P["parent element<br/>output_types = {stored, computed}"] -- grants its types (control) --> A["child: stored"]
  P -- grants --> B["child: computed"]
  A -- union rolls up --> P
  B -- union rolls up --> P
  S["step (level 6)<br/>exactly one output type"] --- O["each output: record type, type, place"]
```

## Naive's version of APQC's framework

Each element has its own folder, inside its parent's, named by its id and APQC's name for it (`1.1.1-assess-the-external-environment/`). Its `element.ts` holds the element as one named export (`e1_1_1`), and the program, the effects and the tests of that element sit beside it. The function's own `element.ts`, the level 1 contract, is at the function's root, with `handles.ts` and `elements.ts`, the list of them all. Those two are rewritten on every run; the element modules are source. A name that several elements owe is once in [`../shared/owed.ts`](../shared/owed.ts).
`node packages/naive/importers/generate-pcf-elements.ts` wrote them from `pcf.json`, [`pcf-definitions/definitions.json`](../pcf-definitions/definitions.json) and `proposals.json`, each slot verified when its method holds, else proposed, else a hole; it writes only a module that is missing, so a module once written is source, and a function pass fills its holes by pull request.
`node packages/naive/src/checks/check-pcf-elements.ts` prints how many element and element-slot nodes stand in each state, and holds one element per element of `pcf.json` and the business, APQC's words verbatim, the output-type rules, the level 1 contract rules, and the holes and unverified slots per function to `holes.json`; `--fix` lowers the baseline after a pass and never raises it.

## Run and test

- `node packages/naive/src/functions/metamodel/element-test.ts` runs the cases; `node test.ts` runs it as a step.
- `node packages/naive/src/functions/metamodel/element-nodes-test.ts` reads every element back as nodes.
- `node packages/naive/src/functions/metamodel/rewritten-test.ts` prints 5.1.1 and breaks each condition of the rewritten element.
- `node packages/naive/src/functions/metamodel/derivations-test.ts` runs each rule that works out a slot.
- `node packages/naive/src/functions/metamodel/level-limits-test.ts` holds the level limits equal to the levels view and breaks the engine rule.
- `node packages/naive/src/checks/check-pcf-elements-test.ts` breaks each rule of the check on a copy.
- `node packages/naive/importers/generate-pcf-elements.ts --check` fails when a module is missing or an index differs.

## Not built

- Operators (role templates, holdings) and the need lifecycle as a node kind.
