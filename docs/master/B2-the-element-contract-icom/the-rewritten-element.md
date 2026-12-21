# The rewritten element

Up: [the element contract view](README.md)

This page states the shape every element is rewritten to. Naive keeps its own version of the process framework: each element has our own name and our own definition, written as code first and as prose second. APQC's wording is a note, and only APQC's id stays as data.

Agreed by Torian on 2026-12-21, in messages cmsg_01TRojivaFzywKqAKrsycdv8Gc7d4i6UKjigSnUNiqeppU (our own version, the parsed form), cmsg_01TRojivaFzywKqAKrsycdv8SGFobmN1KcevLngbjbp824 (the prose sits in the module), cmsg_01TRojivaFzywKqAKrsycdv8SA9WoZQBeTcnDMwwA82bcr (APQC's words are a note, not a field) and cmsg_01TRojivaFzywKqAKrsycdv8QoGCBwTrWtSVajmkYftqLt (every element is written this way). Decision EE-483 records it.

State: design. The element type on main does not hold this shape yet. The builds are listed under Open builds.

## 1. The shape

```mermaid
flowchart TD
  S[APQC source file in the repository] -- printed by id, checked --> C[Comment above the element]
  E[Element module] --> I[pcf_id: the anchor]
  E --> V[verb]
  E --> O[object: head noun, subject, parts]
  E --> N[the nine slots of the contract]
  T[Head noun template in the noun catalog] -- names the parts --> O
  V --> NM[name: verb and object read out]
  O --> NM
  O --> D[definition: prose produced from the slots]
  N --> D
  D -- checked both ways --> O
```

| Part of the module | Holds | Whose | Read by code |
|---|---|---|---|
| The comment above the element | APQC's name and definition, word for word | APQC's | no |
| `pcf_id` | APQC's own number for the element | APQC's | yes, as a pointer only |
| `name` | the verb and the object read out | ours | yes |
| `definition` | prose, as clear as APQC's, produced from the slots | ours | yes, by the prose check |
| `verb` | a generic verb and a content verb | ours | yes |
| `object` | the head noun, its subject and the head noun's parts | ours | yes |
| the nine slots | outputs, output types, inputs, controls, mechanism, trigger, conditions, purpose, arrows | ours | yes |

The element type has no field for APQC's name or definition. APQC's text is already in the repository as a source file, so a copy in each module would store one fact twice. The comment is printed from that file by the id, and a check compares them.

## 2. The object

The verb acts on a thing. The object slot says what that thing is.

1. Parse the element's name into a verb, a head noun and modifiers. The head noun is the last noun of the phrase. It says what kind of thing the object is. The modifiers say which one. "Service delivery governance" is a governance, of service delivery.
2. The head noun goes in `head`. The modifiers go in `subject`.
3. The head noun picks a template from the noun catalog. The template names the parts every object of that kind has.
4. `parts` fills each part of the template for this subject.

Rules for the cases a parse meets:

- A name that joins two nouns, such as "vision and strategy", has two objects. The element lists both. The first gives the name.
- A name with no head noun the parser can find is written by hand and marked a suggestion.
- When what the element produces is a different kind of thing from what APQC's name says, the object follows what it produces. "Develop service delivery strategies" produces the service offer, so its object is the service offer. APQC's name stays in the comment.

## 3. Head noun templates

A template is derived from what the thing is for, not copied from examples. Ask what the thing must do, and list what it must state to do that. Nothing else earns a part.

Real examples are the test and never the source. After a template is derived, hold real examples against it. A part every example has and the template lacks is either a gap in the reasoning or a habit that is named and rejected on purpose.

Head nouns fall into families that share most of a template: a strategy, a plan, a program and a schedule are each an intended course of action. A template is written for the family first, then the difference for each noun.

Measured over APQC's 2,017 names by the December parse: 483 distinct head nouns; the top 25 cover 680 elements and the top 100 cover 1,257; 221 appear once; 596 names join two nouns; 90 did not parse to a head noun.

### Governance, the worked template

Purpose: decisions about a subject are made by the right party, under known rules, and can be checked and changed.

| Part | States |
|---|---|
| subject | what is governed |
| decisions | which decisions exist for the subject |
| rights | who holds each decision |
| rules | what each decision is held to |
| watching | how it is seen whether the rules are kept |
| remedy | what follows when one is broken |
| amendment | how the governance itself changes, and who may change it |

Tested against examples: the international standard for governance names three verbs, evaluate, direct and monitor, which cover decisions, rights, rules and watching. APQC's four activities under 5.1.1 cover the same four. Neither has remedy or amendment. Both are kept on purpose: a rule with no consequence and no way to change is not governed.

### What a part may hold

| Value | Meaning |
|---|---|
| a record type | the part is carried by a stored record, with its writer |
| a decision | the part is a person's signed decision |
| a computation | the part is worked out on read and never stored |
| a request | the part is a request raised to another owner |
| none, with a reason | the part does not apply here |

A part is never a sentence where one of these can be named.

## 3a. Records are imported

An element names a record type by importing its module, never by a string. This holds for inputs, outputs, and every part of the object that points at a record. A head noun's template is a module in the noun catalog and is imported the same way.

```ts
import { ServiceLevel } from "<the service level record type module>";
import { ServiceOffer } from "<the service offer record type module>";
import { Governance }   from "<the governance template in the noun catalog>";
import { fromParent }   from "./p5-1.ts";

// in the element
outputs: [{ record: ServiceLevel, type: "stored", place: "inside" }],
inputs: [
  { record: ServiceOffer,      place: "inside" },
  { record: fromParent.Goal,   place: "inside" },
  { record: fromParent.Survey, place: "inside" },
],
```

What the import gives:

- A record type that does not exist does not compile, so condition EL-6 is held by the type checker for records.
- Only the function's own element, at level 1, imports from another function. Each parent hands down what its children need, and a child imports from its parent. A process that imports from another function's folder is a wrong-way import.
- Which elements read or write a record type is the set of modules that import it.

Record types are not importable modules on main: each is a JSON entry and a JSON schema file. Torian agreed on 2026-12-14 that record type modules become the source and the JSON is generated from them; that is not landed. Open build 0 generates one module per record type from the JSON that exists, exporting a typed handle. The later switch of source does not change an element, which imports only the handle.

The worked element in section 6 is shown with strings for the record types, as the element type on main accepts today. Under this section each of those strings is an import.

## 4. The name and the definition

The name is the verb and the object read out. Code prints it. When our parse agrees with APQC's, the name is the same as theirs. When it differs, the name differs, and APQC's stays in the comment.

The definition is prose a person can read as easily as APQC's. It is produced from the slots and never edited by hand. Two ways produce it, in this order:

1. A model writes the wording once from the slots. Code then checks that every slot is stated and that the prose states nothing no slot holds. The model writes words and decides nothing.
2. When that check fails, code prints the definition from a fixed pattern for the head noun.

## 5. Fact and suggestion

Each value in a slot is a hole, a suggestion, a declared fact or a verified fact. This is the slot states the element type already has.

- A value that APQC's own text gives, or that a decided rule gives, is written as a declared fact. It counts when its pull request merges.
- A value we invented is written as a suggestion. It counts only after a person reads it. In the function views these are the lines marked "drafted, person confirms".

Torian agreed this split on 2026-12-21 (message cmsg_01TRojivaFzywKqAKrsycdv8UsyZDP1bkVvzsJdUNJKaZ1).

## 6. The worked element

Process 5.1.1, as it is rewritten. On main today the same module has six holes, no object and no definition of ours.

```ts
// APQC PCF 8.0, element 20027: "Establish service delivery governance"
// "Establishing service delivery governance through a system that manages
//  performance, development, and direction. Allow for customer feedback on
//  delivery satisfaction."
// A note only. Printed here from the APQC source file by its id.
export const e5_1_1: Element = {
  id: "5.1.1", level: 3, parent: "5.1",
  pcf_id: 20027,

  name: "Establish the governance of service delivery",
  definition:
    "Set who decides what in delivery and what each decision is held to. " +
    "Four decisions are governed: a change of scope, the sign-off of a deliverable, " +
    "a change to a service offer, and the direction delivery takes. " +
    "The venture's decision rights say who holds each. " +
    "Each service is held to its service level. " +
    "Service performance is computed against that level, and a miss raises a remedy. " +
    "A person changes this governance by a signed decision. " +
    "It starts when an offer is approved, when a governance review falls due, " +
    "or when shortfalls form a pattern. " +
    "It produces the service level and the computed engagement margin.",

  verb: { generic: "create", content: "establish" },

  object: {
    head: "governance",
    subject: "service-delivery",
    parts: {
      decisions: ["scope-change", "deliverable-sign-off", "offer-change", "delivery-direction"],
      rights:    { record: "decision-rights", owner: "venture" },
      rules:     { record: "service-level", writer: "5.1.1.2" },
      watching:  { computed: "service-performance", from: "5.3.4" },
      remedy:    { request: "remedy", raised_by: "5.3.4" },
      amendment: proposed({ decision: "delivery-governance", by: "person" }, VIEW_DRAFT),
    },
  },

  outputs: [
    { record_type: "service-level", type: "stored", place: "inside" },
    { record_type: "engagement-margin", type: "computed", place: "inside" },
  ],
  inputs: [
    { record_type: "service-offer", place: "inside" },
    { record_type: "goal", place: "inside" },
    { record_type: "survey", place: "inside" },
  ],
  controls: [
    { ref: "function-switch", source: "venture" },
    { ref: "decision-rights", source: "venture" },
  ],
  mechanism: { role: "delivery-lead", place: "inside" },
  trigger: { kind: "event", ref: "offer-approved" },
  purpose: "decisions-made-by-the-right-party-and-checkable",
};
```

Plain values are declared facts. The one `proposed` value is ours: APQC says nothing about how this governance changes.

## 7. Runtime view: an element is rewritten

Trigger: a pull request rewrites an element module. Where: the repository and its checks. Nodes: the element and each of its slots, on the element-slot machine of [the levels view](../B1-levels-0-to-6/README.md).

```mermaid
sequenceDiagram
  participant A as Author (agent or person)
  participant G as Generator
  participant K as Checks
  participant P as Person
  A->>G: fill verb, object and slots
  G->>G: print the APQC comment from the source file by pcf_id
  G->>G: print the name from verb and object
  A->>G: a model writes the definition from the slots
  G->>K: element module
  K->>K: no hole, head noun has a template, every part filled, every named record exists
  K->>K: every slot stated in the prose, nothing stated that no slot holds
  K-->>A: pass
  P->>K: reads the suggestions and confirms them
  alt the prose states something no slot holds
    K-->>A: fail: the sentence and the missing slot
    G->>G: print the definition from the head noun's pattern
  end
  alt the head noun has no template
    K-->>A: fail: write the template first
  end
```

1. The author fills the slots. Each slot: hole to declared for a value APQC's text or a rule gives, hole to proposed for a value of ours.
2. The generator prints the comment and the name. Neither is typed.
3. The checks run conditions EL-1 to EL-8. A failure appends nothing: the pull request does not merge.
4. A person reads what is still a suggestion. Each such slot: proposed to verified, method person.
5. Failure, the prose drifts from the slots: the check names the sentence, and the definition falls back to the printed pattern.
6. Failure, no template: the element cannot be rewritten before its head noun has one. This orders the work.
7. End: the element has no hole, its name and definition are ours, and only APQC's id is kept as data.

## 8. Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| EL-1 | If a module declares an element, then it keeps APQC's id as data and no other field of APQC's. | code predicate | `none: not built` |
| EL-2 | If an element has a pcf_id, then the comment above it equals the APQC source file's name and definition for that id. | code predicate | `none: not built` |
| EL-3 | If an element is rewritten, then its verb and its object hold no hole. | code predicate | `none: not built` |
| EL-4 | If an object names a head noun, then the noun catalog holds that noun with a template. | code predicate | `none: not built` |
| EL-5 | If a template names a part, then the object fills it or says none with a reason. | code predicate | `none: not built` |
| EL-6 | If a part names a record type, a decision, a computation or a request, then it exists. | code predicate | `none: not built` |
| EL-7 | If an element has a name, then it equals the verb and the object read out. | code predicate | `none: not built` |
| EL-8 | If an element has a definition, then every slot is stated in it and it states nothing no slot holds. | code predicate | `none: not built` |
| EL-9 | If a value is ours and not APQC's or a rule's, then it is a suggestion until a person confirms it. | person's act | [the element type](../../../packages/naive/src/functions/metamodel/element.ts), `Proposed` and `Verified` |

An element is properly rewritten when EL-1 to EL-8 hold. It is proved when EL-9 leaves no suggestion standing.

## 9. Open builds

In order. Each is cut as an open build with a frozen spec.

0. A module per record type, generated from the record JSON that exists, each exporting a typed handle an element imports.
1. The element type: `pcf_id`, `name`, `definition` and `object` added; the APQC note field removed; inputs, outputs and parts hold imported record types; the check that reads APQC's name from the element moved to the source file.
2. The generator prints the APQC comment from the source file, and a check compares them (EL-1, EL-2).
3. The noun catalog holds a template per head noun; the governance template is the first entry (EL-4).
4. The checks for EL-3 and EL-5 to EL-8, with a list of elements not yet rewritten that only shrinks.
5. Templates for the head noun families, in order of elements covered.
6. Every element rewritten, function by function, from the function views, one pull request per function.
