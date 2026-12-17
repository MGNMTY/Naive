# B2 The element contract (ICOM)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | none |
| Evidence | `packages/naive/src/functions/metamodel/element-test.ts`, models/version-pin |
| Encoded as schema | partly: inputs, outputs, controls and mechanism with a place in `functions/metamodel/element.ts`; the parsed definition is not encoded |
| Implemented | no |
| Sources | 17 3. From an APQC definition to ICOM; 17 5. Example: Finance 9.2 (shape only); 16 4. Operating against management and support; 1 5. Types (sketch) (moved from B4) |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z |

## Where an element's ICOM comes from

The ICOM is our definition of an element and its only authored form. It is authored at level 1 (what crosses the function boundary, confirmed by a person) and at level 3. Level 2 is computed from its processes and checked against level 1. Levels 4 to 6 refine their parent's ICOM and never add to it ([B1](../B1-levels-0-to-6/README.md)). The APQC text stays verbatim beside it as a note, and a one-sentence definition in our conventions is generated from the ICOM ([B4](../B4-output-types-and-derivation/README.md), definitions inside the modules).

The APQC definition is parsed to help draft it: the verb is the transformation (the box), the head noun is the output, the modifiers are controls. A model drafts the parse and a person confirms it. Inputs are what that output needs, and each one must be supplied by the parent. A definition that needs an input the level 1 contract does not supply is a gap at the level 1 contract. It is a static error, raised as a need ([B5](../B5-needs-amendments-and-the-membership-test/README.md)), not patched below.

The ICOM roles (box, mechanism, control, output) and the output types are in [B4](../B4-output-types-and-derivation/README.md).

## Operating against management and support

PCF 8.0 categories 1 to 6 are operating processes, and 7 to 13 are management and support. This sets the default kind of each arrow:

- What an operating function makes, another operating function reads as an input.
- What a management or support function makes is mostly a control (rules, budgets, policies) or a mechanism (people, systems, tools) for others.

An arrow that goes against its default (a support output read as a plain input, for example) is reported for a person to confirm. It is not refused.

Graph edges: input = reads, control = governed-by, output = writes, mechanism = performed-by.

## Types (sketch)

```ts
type Level = 0 | 1 | 2 | 3 | 4 | 5 | 6
type Origin = { apqc: number; text: string } | { naive: `EE-${number}` }

interface ParsedDefinition {
  verb: VerbId                    // from a fixed verb list; "integrate", "map", "communicate"
  head: NounId                    // an ontology noun; the only noun that counts for membership
  modifiers: readonly Modifier[]  // adjectives and noun adjuncts; never count for membership
  objects: readonly NounId[]
  origin: Origin
  confirmedBy: PersonId           // a model drafts the parse, a person confirms it
}

type Endpoint =
  | { box: ElementId }            // a child box inside the same diagram
  | { boundary: ElementId }       // the edge of the parent box that holds this diagram
  | { outside: OutsideId }        // only at level 0

interface Arrow {
  kind: "input" | "control" | "output" | "mechanism"
  noun: NounId
  recordType?: RecordTypeId       // the key for membership; a noun alone only proposes candidates
  state?: StateName               // the state the output moves its node to
  from: Endpoint
  to: Endpoint
}

interface Box {
  id: ElementId
  level: Level
  parent: ElementId | null
  definition: ParsedDefinition
  icom: { inputs: Arrow[]; controls: Arrow[]; outputs: Arrow[]; mechanisms: Arrow[] }
  children: readonly ElementId[]
}
```

## Example: Finance 9.2 (shape only)

```mermaid
flowchart LR
  subgraph V[0 Venture]
    S[1 Strategy] -- goal --> F
    subgraph F[1 Finance 9.0]
      direction LR
      PG[2 Process group 9.2 owns finance/budget-line]
      PG --> P1[3 9.2.1 program]
      P1 -- budget-line --> P3[3 9.2.3 program]
    end
    F -- budget --> P[1 Products]
  end
```

Strategy's goal enters only at Finance level 1, which hands it to 9.2, which hands it to 9.2.1. 9.2.1's budget line goes to 9.2.3 because 9.2 wired it there; 9.2.1 never names 9.2.3.

## Contract versions (R5)

Every change to an ICOM is a new contract version, under the version rule in [B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5):

1. A program's version hash covers the contracts of its ancestors that it was checked against, so a contract change gives every program under it a new version.
2. The build reruns the level 2 fit check and every child's refinement check on the new contract before anything installs.
3. A change that removes an arrow a live run imports is breaking. The run finishes on the version it is pinned to ([B15 8.1](../B15-programs/README.md#81-a-run-is-pinned-to-the-program-version-it-started-on)), and an open request for the removed input closes with that reason ([B8](../B8-inputs-import-fail-request/README.md#when-the-owner-or-the-contract-changes-under-an-open-request)).
4. Arrows name record types. A change to a record type an arrow names (its schema or its owner) reruns the checks of every contract that names it, and a parse a person confirmed is redrafted beside the old one for the person to confirm again, never rewritten.

Built or not: contract versions in the program hash and the recheck on a record-type change are not built.

## Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view with its local fixes.

1. A parse waiting for a person's confirmation, and an arrow reported for a person to confirm against its default kind, are person waits ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla)). The element builds against its last confirmed version meanwhile.
2. Two amendments to one contract at once: the first to land wins, and the second is rebased on it and checked again before it lands.

## Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | every ICOM change is a new contract version inside the program's hash, rechecked before install, and live runs drain on the old one ([Contract versions](#contract-versions-r5), model [VersionPin](../B1-levels-0-to-6/models/version-pin/VersionPin.tla)) |
| 2 | answered | a change to a record type an arrow names reruns every contract check that names it, and a confirmed parse is redrafted beside the old one ([Contract versions](#contract-versions-r5) rule 4) |
| 3 | answered | B2 ["Where an element's ICOM comes from"](#where-an-elements-icom-comes-from) (authored at level 1 and level 3; a model drafts the parse, a person confirms); [B1](../B1-levels-0-to-6/README.md) "The rule" (the level 1 contract changes only through a need and an amendment, [B5](../B5-needs-amendments-and-the-membership-test/README.md)). A contract never changes itself. |
| 4 | answered | B2 ["Where an element's ICOM comes from"](#where-an-elements-icom-comes-from), paragraph 2 (an input the level 1 contract does not supply is a static error raised as a need); [B8](../B8-inputs-import-fail-request/README.md) bullet 1. |
| 5 | answered | [Waits and endings](#waits-and-endings) rule 1, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla) |
| 6 | answered | [B5](../B5-needs-amendments-and-the-membership-test/README.md) part 2, last line (a new need is checked against open needs and merged), which is how a repeated static gap enters; [B8](../B8-inputs-import-fail-request/README.md) (a second import of the same missing record joins one request). |
| 7 | answered | B2 paragraph 2 (a model drafts the parse, a person confirms it); ["Operating against management and support"](#operating-against-management-and-support) (an arrow against its default kind is reported); [B1](../B1-levels-0-to-6/README.md) "The rule" (level 2 computed and checked against level 1 statically); [B5](../B5-needs-amendments-and-the-membership-test/README.md) part 4 (membership test, calibrated on APQC). |
| 8 | answered | The contract carries the budget as a control: [B11](../B11-outcomes-and-cost-metering/README.md) section 5 (a budget is an ICOM control checked by code before an attempt); [B1](../B1-levels-0-to-6/README.md) "Generated plans" (the contract covers budget). |
| 9 | answered | B2 ["Types (sketch)"](#types-sketch) (an `outside` endpoint exists only at level 0); [B3](../B3-theorems-t1-to-t8/README.md) T7; leaving is a communicate step ([B1](../B1-levels-0-to-6/README.md) level 6) and a snapshot ([B4](../B4-output-types-and-derivation/README.md) rule 2). |
| 10 | answered | [Waits and endings](#waits-and-endings) rule 2 (first wins, second rebases) |
| 11 | answered | Removing an arrow that children still refine is a static error before anything runs ([B1](../B1-levels-0-to-6/README.md) "The rule"; B2 paragraph 2); live runs under the old contract are row 1's gap, and an amendment half applied cannot install. |
| 12 | answered | B2 paragraph 1 and 2 (the level 1 contract and the parse are confirmed by a person); [B5](../B5-needs-amendments-and-the-membership-test/README.md) part 3 step 7 (a person decides the amendment); [B1](../B1-levels-0-to-6/README.md) level 1 ("One owner: one accountable role"); [B14](../B14-operators/README.md) resolves the role to its person holder. |

## Folded out of this view
- Torian's yes 2026-12-15 13:45Z (pstack review choice 1): "levels 1 and 2 are computed" now reads level 1 authored, level 2 computed and checked; "a gap at the parent" is now a gap at the level 1 contract.
- Section 17 section 3 said the ICOM is read off the parsed APQC definition. Under section 22 section 5 and Torian's 01:46Z ruling (definitions are authored, not inferred) the parse is a drafting aid that a person confirms; the ICOM is authored, first at level 3 (section 24). Wording kept, framing changed (confirmed by Torian 04:18Z).
- Section 1's types sketch (Box, Arrow, ParsedDefinition) moves here from B4: it defines the contract, not the output types.
- "on Effect's `Graph`" is dropped from the edge line so this view stays independent of the Effect platform; the Graph binding lives in [D1](../D1-the-levels-in-effect/README.md).
- Section 1's sketch still types `confirmedBy` on the parse; it is a sketch, not encoded (Encoded as schema: no).
