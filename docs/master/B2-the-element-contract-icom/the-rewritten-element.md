# The rewritten element

Up: [the element contract view](README.md)

This page states the shape every element is rewritten to. Naive keeps its own version of the process framework: each element is written as code, in slots, and code prints our own name and our own definition from those slots. APQC's wording is a note, and only APQC's id stays as data.

Agreed by Torian on 2026-12-21, in messages cmsg_01TRojivaFzywKqAKrsycdv8Gc7d4i6UKjigSnUNiqeppU (our own version, the parsed form), cmsg_01TRojivaFzywKqAKrsycdv8SGFobmN1KcevLngbjbp824 (the prose sits in the module, later narrowed: see below), cmsg_01TRojivaFzywKqAKrsycdv8SA9WoZQBeTcnDMwwA82bcr (APQC's words are a note, not a field) and cmsg_01TRojivaFzywKqAKrsycdv8QoGCBwTrWtSVajmkYftqLt (every element is written this way). On the same day he agreed that we write only the slots: the name and the definition are not stored in the element, and code prints them with no model (message cmsg_01TRojivaFzywKqAKrsycdv8Ttz4qHNYD6qgr753HtBbVN). Decision EE-483 records it.

State: partly built. Build printed-definition holds the element with no name or definition field, prints both from the slots into the comment and [the file of definitions](../../../packages/naive/src/functions/metamodel/our-definitions.ts), checks EL-3, EL-4, EL-5, EL-7 and EL-8, keys [the governance template](../../../packages/naive/src/functions/metamodel/head-nouns.ts) to the ontology noun governance, admitted by EE-488, and rewrites 5.1.1 as section 6 shows. Build strategy-1-1-elements writes the slots of Strategy's process group 1.1 and rewrites 1.1.1.1, 1.1.1.2 and 1.1.1.8 with two more templates, competitor and technology, drafted and not read by a person yet; the nouns the others wait on are admitted by EE-495 (build strategy-nouns-admitted). Build strategy-1-1-rest drafts the last template, market, prints the second object of a name that joins two nouns, and rewrites the group 1.1 itself and the 31 elements below it, so all 35 elements of the group have a name and a definition of ours, each a proposal until a person reads it, and writes programs 1.1.4 and 1.1.5. Build process-contracts writes the object of every other element and adds [the rules that work out a slot](#3b-the-slots-a-rule-works-out), so all 2,017 elements of the framework have a name and a definition of ours, each a proposal until a person reads it. The list of elements not yet rewritten that only shrinks is not built. The other builds are listed under Open builds.

## 1. The shape

```mermaid
flowchart TD
  S[APQC source file in the repository] -- printed by id, checked --> C[APQC comment above the element]
  E[Element module] --> I[pcf_id: the anchor]
  E --> V[verb]
  E --> O[object: head noun template, subject, parts]
  E --> N[the nine slots of the contract]
  T[Head noun template, an imported module] -- names the parts and their sentences --> O
  V --> P[Printing code, no model]
  O --> P
  N --> P
  P -- printed, checked --> OC[Our comment above the element: name and definition]
  P -- printed, checked --> F[One file of every definition, by element id]
```

| Part of the module | Holds | Whose | Read by code |
|---|---|---|---|
| The APQC comment above the element | APQC's name and definition, word for word | APQC's | no |
| Our comment above the element | our name and our definition, printed from the slots below it | ours | no, a check prints it again and compares |
| `pcf_id` | APQC's own number for the element | APQC's | yes, as a pointer only |
| `verb` | a generic verb and a content verb | ours | yes |
| `object` | the head noun's template, its subject and the template's parts | ours | yes |
| the nine slots | outputs, output types, inputs, controls, mechanism, trigger, conditions, purpose, arrows | ours | yes |

The element type has no field for a name or a definition, ours or APQC's. Ours would repeat what the slots already say, so storing it would store one fact twice. Code prints both from the slots.

The element type has no field for APQC's name or definition. APQC's text is already in the repository as a source file, so a copy in each module would store one fact twice. The comment is printed from that file by the id, and a check compares them.

## 2. The object

The verb acts on a thing. The object slot says what that thing is.

1. Parse the element's name into a verb, a head noun and modifiers. The head noun is the last noun of the phrase. It says what kind of thing the object is. The modifiers say which one. "Service delivery governance" is a governance, of service delivery.
2. The head noun goes in `head`, as the imported template of that noun. The modifiers go in `subject`: the thing they name, by import, and the words a person reads for it.
3. The head noun picks a template from the noun catalog. The template names the parts every object of that kind has.
4. `parts` fills each part of the template for this subject.

Rules for the cases a parse meets:

- A name that joins two nouns, such as "vision and strategy", has two objects. The element lists both. The first gives the name. The first is in `object` and the others are in `also`, and the definition says the purpose and the parts of each.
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
| a record type | the part is carried by a stored record, with its writer when one element writes it. The owner is not written: the placement rule computes it from the writers |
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

## 3b. The slots a rule works out

Some slots follow from other slots. Writing one by hand would store one fact twice, and leaving it empty would say nobody knows. Such a slot is `derived(rule)`: it names its rule by import and holds no value. The rules are in [derivations.ts](../../../packages/naive/src/functions/metamodel/derivations.ts).

| Slot | Level | Worked out as |
|---|---|---|
| outputs | 2 | everything its processes write |
| inputs | 2 | everything its processes read that none of them writes |
| controls | 2 | every control that holds one of its processes |
| mechanism | 2 | the role that performs most of its processes |
| trigger | 2 | everything that starts one of its processes |
| controls | 4 and 5 | the controls of its parent, handed down by the parent |
| trigger | 4 and 5 | an earlier sibling has written what it reads; when none writes it, what starts its parent |
| conditions | 2 to 5 | it may start once what it reads exists, and it is done once what it writes exists |
| purpose | 2 to 5 | the one output of its parent that it writes, or that a sibling makes from what it writes |
| arrows | 1 to 5 | each sibling that reads what it writes, or is held to it |

A rule gives a suggestion, as the slots it reads are, or a hole that says what it lacks. The open slots are counted after the rules have run, so a rule that finds nothing does not hide a hole. The elements of process group 1.1 and process 5.1.1 keep the slots they were rewritten with.

A part of an object that is a computation names the element that computes it only inside its own function. An element below level 1 does not name another function's elements, so there the part names the computation alone, and code finds the one process that computes it.

## 4. The name and the definition

We write only the slots. The name and the definition are printed from them by code. No model takes part, so printing costs nothing and the same slots always print the same words.

The name is the verb and the object read out. When our parse agrees with APQC's, the name is the same as theirs. When it differs, the name differs, and APQC's stays in its comment.

The definition is prose a person can read as easily as APQC's. Its first sentence is the name and the purpose. Then each part of the object is stated with the sentence the head noun's template gives for that part. Then come what starts the work, what it reads, what holds it, who performs it and what it writes or computes. A slot that is a hole adds no sentence.

The wording lives in the template. A head noun has one template, so its sentences are written once and every element of that kind prints with them. A better sentence is a change to one template.

Both are printed ahead of time, into two places:

1. Two comment lines above the element, under APQC's two lines.
2. One generated file that holds every rewritten element's name and definition by element id. A reader fetches a definition from it and prints nothing.

The generator writes both. A check prints them again on every pull request and fails when either differs, so a line edited by hand, or left stale after a slot changed, does not merge.

A page may show the definition with each named thing as a link, because the printing code keeps each thing as a piece and not as text.

## 5. Fact and suggestion

Each value in a slot is a hole, a suggestion, a declared fact or a verified fact. This is the slot states the element type already has. A slot a rule works out takes the state its rule gives: a suggestion or a hole.

- A value that APQC's own text gives, or that a decided rule gives, is written as a declared fact. It counts when its pull request merges.
- A value we invented is written as a suggestion. It counts only after a person reads it. In the function views these are the lines marked "drafted, person confirms".

Torian agreed this split on 2026-12-21 (message cmsg_01TRojivaFzywKqAKrsycdv8UsyZDP1bkVvzsJdUNJKaZ1).

## 6. The worked element

Process 5.1.1, as it is rewritten in the element shape build. The names it uses are imports: `Governance` is the head noun's template, `ServiceLevel` and the other record types are record type modules, and `E5_1_1_2` and `E5_3_4` are element handles. A name with no module of its own yet is declared above the element as owed, with its kind and the reason, and [check-owed-names.ts](../../../packages/naive/src/checks/check-owed-names.ts) counts it in a report it holds to the code.

```ts
// APQC PCF 8.0, element 20027, name: "Establish service delivery governance"
// APQC PCF 8.0, element 20027, definition: "Establishing service delivery governance through a system that manages performance, development, and direction. Allow for customer feedback on delivery satisfaction."
// Ours, printed from the slots below, name: "Establish the governance of service delivery"
// Ours, printed from the slots below, definition: "Establish the governance of service delivery, so that decisions about service delivery are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the scope change decision, the deliverable sign off decision, the offer change decision and the delivery direction decision. Who holds each decision is stated by the decision rights record. Each decision is held to the service level record that activity 5.1.1.2 writes. Whether the rules are kept is seen from service performance, which process 5.3.4 computes. A broken rule is answered by a remedy request that process 5.3.4 raises. The governance itself changes only by the delivery governance decision. It starts when a service offer is first approved, a governance review falls due or shortfalls form a pattern. It reads the service offer, service engagement, goal, spend register, timesheet and survey records. It is held to the decision rights record. The delivery lead performs it. It writes the service level record. It computes engagement margin."
export const e5_1_1: Element = {
  id: "5.1.1", level: 3, parent: E5_1,
  pcf_id: 20027,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: objectOf(Governance, ServiceDelivery, {
    decisions: proposed([{ decision: ScopeChange }, { decision: DeliverableSignOff }, { decision: OfferChange }, { decision: DeliveryDirection }], VIEW_DRAFT),
    rights: proposed({ record: DecisionRights }, VIEW_DRAFT),
    rules: proposed({ record: ServiceLevel, writer: E5_1_1_2 }, VIEW_DRAFT),
    watching: proposed({ computed: ServicePerformance, from: E5_3_4 }, VIEW_DRAFT),
    remedy: proposed({ request: Remedy, raised_by: E5_3_4 }, VIEW_DRAFT),
    amendment: proposed({ decision: DeliveryGovernance }, VIEW_DRAFT),
  }),
  outputs: proposed([
    { record: ServiceLevel, type: "stored", place: "inside" },
    { record: EngagementMargin, type: "computed", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Goal, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Timesheet, place: "inside" },
    { record: Survey, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: DeliveryLead, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: OfferApproved }, { kind: "schedule", ref: ReviewDue }, { kind: "event", ref: ShortfallPattern }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  // the arrows follow
};
```

Every value is a suggestion, marked `proposed`: the contract page of the service delivery view drafted them, and a person has not read them yet. The trigger is a list, because three things start this work.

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
  G->>G: print our name and definition from the slots, into our comment and the file of definitions
  G->>K: element module
  K->>K: no hole, head noun has a template, every part filled, every named record exists
  K->>K: print our name and definition again and compare with the comment and the file
  K-->>A: pass
  P->>K: reads the suggestions and confirms them
  alt our comment or the file differs from what the slots print
    K-->>A: fail: the module to print again
    A->>G: run the generator
  end
  alt the head noun has no template
    K-->>A: fail: write the template first
  end
```

1. The author fills the slots. Each slot: hole to declared for a value APQC's text or a rule gives, hole to proposed for a value of ours.
2. The generator prints APQC's comment, our comment and the file of definitions. None is typed.
3. The checks run conditions EL-1 to EL-8. A failure appends nothing: the pull request does not merge.
4. A person reads what is still a suggestion. Each such slot: proposed to verified, method person.
5. Failure, a slot changed and the printed words did not, or a printed line was edited by hand: the check names the module, and running the generator prints it again.
6. Failure, no template: the element cannot be rewritten before its head noun has one. This orders the work.
7. End: the element has no hole, its name and definition are printed from its own slots, and only APQC's id is kept as data.

## 8. Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| EL-1 | If a module declares an element, then it keeps APQC's id as data and no other field of APQC's. | code predicate | `none: not built` |
| EL-2 | If an element has a pcf_id, then the comment above it equals the APQC source file's name and definition for that id. | code predicate | `none: not built` |
| EL-3 | If an element is rewritten, then its verb and its object hold no hole. | code predicate | [rewritten.ts](../../../packages/naive/src/functions/metamodel/rewritten.ts), `rewriteProblems` |
| EL-4 | If an object names a head noun, then the noun catalog holds that noun with a template. | code predicate | the import of a template from [head-nouns.ts](../../../packages/naive/src/functions/metamodel/head-nouns.ts), and `headNounProblems` against the ontology |
| EL-5 | If a template names a part, then the object fills it or says none with a reason. | code predicate | [rewritten.ts](../../../packages/naive/src/functions/metamodel/rewritten.ts), `rewriteProblems` |
| EL-6 | If a part names a record type, a decision, a computation or a request, then it exists. | code predicate | `none: not built` |
| EL-7 | If an element is rewritten, then the comment above it holds exactly the name and the definition its slots print. | code predicate | [prose.ts](../../../packages/naive/src/functions/metamodel/prose.ts), `oursProblems` |
| EL-8 | If an element is rewritten, then the file of definitions holds exactly the name and the definition its slots print, and holds no other element. | code predicate | [prose.ts](../../../packages/naive/src/functions/metamodel/prose.ts), `oursProblems` |
| EL-9 | If a value is ours and not APQC's or a rule's, then it is a suggestion until a person confirms it. | person's act | [the element type](../../../packages/naive/src/functions/metamodel/element.ts), `Proposed` and `Verified` |

An element is properly rewritten when EL-1 to EL-8 hold. It is proved when EL-9 leaves no suggestion standing.

## 9. Open builds

In order. Each is cut as an open build with a frozen spec.

0. A module per record type, generated from the record JSON that exists, each exporting a typed handle an element imports.
1. The element type: `pcf_id` and `object` added; the APQC note field removed; inputs, outputs and parts hold imported record types; the check that reads APQC's name from the element moved to the source file.
2. The generator prints the APQC comment from the source file, and a check compares them (EL-1, EL-2).
3. The noun catalog holds a template per head noun; the governance template is the first entry (EL-4).
4. The code that prints our name and definition, the generator step that writes our comment and the file of definitions, and the checks for EL-3, EL-5, EL-7 and EL-8, with a list of elements not yet rewritten that only shrinks.
5. Templates for the head noun families, in order of elements covered.
6. Every element rewritten, function by function, from the function views, one pull request per function.
