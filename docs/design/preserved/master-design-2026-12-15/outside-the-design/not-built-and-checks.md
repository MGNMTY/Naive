# Planned checks and not-built lists, for the not-built ledger

Not part of the master design. Word for word from the old sections.

<!-- from section 7: 6. Checks to add (each with an exceptions list that may only shrink) (MASTER_DESIGN_7_STRATEGY_CONTRACTS_2026-12-14.md) -->
## 6. Checks to add (each with an exceptions list that may only shrink)

| Check | Fails on | Today |
|---|---|---|
| Produced inputs (T2) | a workflow read of a record type no step writes and no outside party supplies | 90 in Strategy |
| Own output | a process whose declared writes are only decisions and handoffs, unless marked control or boundary | 13 in Strategy, 6 of them justified (section 4 last rows) |
| Home produced | an element registry home no step writes | 9 of 13 |
| Prose write | a step whose sentence says write, record or set into a record and declares no write | 29 |
| Lifecycle on homes | an element home record type with no `transitions` block | 8 of the 9 checked |

The generator and checks run per function, so the same pass covers Finance and Products next.

<!-- from section 8: 3. Checks (same as section 7, now over three functions) (MASTER_DESIGN_8_FINANCE_AND_PRODUCTS_CONTRACTS_2026-12-14.md) -->
## 3. Checks (same as section 7, now over three functions)

| Check | Strategy | Finance | Products |
|---|---|---|---|
| Inputs with no producer | 90 of 219 | 53 of 396 | 37 of 142 |
| Processes with no own output | 13 of 24 (6 decided boundary-only) | 21 of 47 | 3 of 12 |
| Owned record types never produced | 9 element homes and the telos | 14 of 22 | 4 of 6 |
| Prose writes | 29 | 26 | 19 |

<!-- from section 12: 7. Checks (not built) (MASTER_DESIGN_12_PLACEMENT_THEOREM_2026-12-14.md) -->
## 7. Checks (not built)

- `check-placement`: computes T8 from the declared writes and fails on a type whose `function` disagrees, on a venture type with no discriminator and no shared reason, and on an owned type with no writer (shrink-only list, which starts at 187).
- Lean: `Placement.lean` moves into `packages/naive/lean/Naive/` and a generator writes the real tree's cases as `example`s, as `GraphCases.lean` does.

<!-- from section 17: 4. Checks (not built) (MASTER_DESIGN_17_LEVEL_CONTRACT_2026-12-14.md) -->
## 4. Checks (not built)

- C1 Boundary: only a level 1 module names a record type owned by another function.
- C2 Supply: every input of a child is an input of its parent or an output of a sibling that the parent wired to it.
- C3 Return: every output a child makes is wired by its parent to a sibling or carried up as the parent's output.
- C4 Ownership: every record type has one owner, the writers' lowest common ancestor clamped to level 2 or above.
- C5 Coverage (section 1 theorem): a parent's outputs are all produced by its children.

Each is a structural rule over the element modules, so `tsc` plus these checks seal a function (section 16).

<!-- from section 20: 3. What changes in the code (not built) (MASTER_DESIGN_20_MASTER_RECORDS_2026-12-14.md) -->
## 3. What changes in the code (not built)

- The router addresses a section: `strategy/business-strategy#mission`. Today a route names a file.
- The gate holds a section, not a file. The prerequisites lock, provenance and the as-of reads key on the section.
- Sync merges by section with a three-way merge per key (base, ours, theirs). A section changed on both sides becomes a conflict for a person, and the rest merge. Today's `merge.ts` merges whole records.
- A record type module (section 13, the Effect Schema flip) declares which master record and section it lives in. It no longer declares a file path.
- The node on the graph machine is the section, so the graph keeps one node per record, as today.
- The 85 generated kinds and their routes move once, by one migration. Old paths are read for one version and then refused.

<!-- from section 22: 10. Not built (MASTER_DESIGN_22_NEEDS_AMENDMENTS_DECISIONS_2026-12-14.md) -->
## 10. Not built

Nothing in this section is built:
- need node kind;
- operation and output types;
- the decision steps beyond the existing decision kind (EE-306);
- the preference and calibration ledgers;
- the constraint register;
- the calibration run of the membership test;
- the amendment log.

<!-- from section 24: Not built (MASTER_DESIGN_24_LEVELS_AND_EFFECT_2026-12-15.md) -->
## Not built

None of this is built:
- the level modules;
- the `level1` and `level2` Layers;
- the per-output slots;
- the pattern vocabulary;
- the graph enumeration;
- the step constructors per pair.
