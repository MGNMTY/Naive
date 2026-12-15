# Master design 17: what each level is, owns and declares (2026-12-14)

> MOVED 2026-12-15: this section's pieces now live in [B1](views/B1-levels-0-to-6.md), [B2](views/B2-the-element-contract-icom.md), [not-built-and-checks](outside-the-design/not-built-and-checks.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Status: design only. Decided with Torian 13:24Z to 13:28Z in thread "Fold APQC scaffold into graph machine". Amends section 1 (T5, T8) and section 16.

## 1. The rule

Only level 1 (the function, APQC category) declares arrows that cross the function's boundary: its inputs from other functions, its outputs to other functions, its controls and its mechanisms (roles). Every level below receives only what its parent hands it, and returns its outputs to its parent. The parent declares the wiring between its children; a child never names a sibling or anything outside its parent. This is IDEF0's rule that a parent diagram is the boundary of its children (IEEE 1320.1), and section 1's rule that functions talk only through the venture.

## 2. The levels

| Level | Is | Owns | Declares |
|---|---|---|---|
| 0 Venture | the box (A-0) | records written across functions; the router, decision queue and timeline | people and outside systems at the boundary (section 3) |
| 1 Function | the boundary | records written across its process groups; the function's layout | inputs from and outputs to other functions, controls, roles; the wiring of its process groups |
| 2 Process group | a record namespace | the record types written only inside it; the templates of the document kinds built from them | the wiring of its processes |
| 3 Process | one Effect program | nothing | its target outputs, bound to arrows level 2 hands it |
| 4 Activity, 5 Task | steps of that program | nothing | nothing new; binds to its parent's arrows |
| 6 Step | one act, one engine | nothing | its prompt, only for generate or judge |

Owner placement: the lowest common ancestor of the writers, never below level 2 (T8 as amended). Documents are rendered views, not records.

## 3. From an APQC definition to ICOM

The definition is parsed (section 1, membership test): the verb is the transformation (the box), the head noun is the output, the modifiers are controls. Inputs are what that output needs, and each one must be supplied by the parent. A definition that needs an input the parent does not supply is a gap at the parent, raised there, not patched below.

## 4. Checks (not built)

- C1 Boundary: only a level 1 module names a record type owned by another function.
- C2 Supply: every input of a child is an input of its parent or an output of a sibling that the parent wired to it.
- C3 Return: every output a child makes is wired by its parent to a sibling or carried up as the parent's output.
- C4 Ownership: every record type has one owner, the writers' lowest common ancestor clamped to level 2 or above.
- C5 Coverage (section 1 theorem): a parent's outputs are all produced by its children.

Each is a structural rule over the element modules, so `tsc` plus these checks seal a function (section 16).

## 5. Example: Finance 9.2 (shape only)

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
