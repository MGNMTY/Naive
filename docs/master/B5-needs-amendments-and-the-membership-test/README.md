# B5 Needs, amendments and the membership test

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis |
| Evidence | models/need |
| Encoded as schema | no |
| Implemented | no |
| Sources | 22 s1, s2, s3, s8.1, s9.1, s11 Q1; 1 s7 |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z |

## 1. What this view decides

Naive is growing its own version of the PCF. APQC's definitions stay word for word as the source, and each element's ICOM, kept in its element module, is our definition ([D2](../D2-element-and-record-type-modules-in-effect/README.md) says how a module is written). This section sets the controls and mechanisms by which that version changes:

- how a need is noticed;
- how we find who owns it, who reads it and who writes it;
- when, and only when, a new element is proposed;
- how outputs are typed ([B4](../B4-output-types-and-derivation/README.md));
- how decisions are made, recommended and learned from ([B6](../B6-decisions/README.md)).

The membership test (part 4 below) is the last gate of this procedure, not its first step.

## 2. A need, and where it comes from

A need is not an element. It is a typed, stateful node that says "this thing must exist" and cites its evidence.

Decided 12-15 01:21Z (card): a need is its own node kind, raised by a request. A request asks a known owner to produce an existing record type; when no owner or writer can, it escalates into a need, which may end in an amendment. A need is noticed in five ways:

1. **A failed climb.** An `importRecord` fails with `RecordMissing`, and no ancestor up to the venture can supply the record ([B8](../B8-inputs-import-fail-request/README.md)).
2. **An unmodeled noun.** A parsed definition names a noun we have no record for. For example, 1.1.5.3.1 evaluates acquisition candidates, but no record holds them.
3. **An outside document type.** A standard document, such as a cap table or a 10-K, has properties our records don't model.
4. **A superset term.** A definition writes a superset ("stakeholders") where it should name a class.
5. **Function research.** Research into a function against outside standards yields candidate document types, record types and KPIs, each citing its source.

Before it enters, a new need is checked against the open needs and merged if it duplicates one.

## 3. The procedure

```mermaid
flowchart TD
  N0[0 Notice: 5 sources, dedupe] --> N1[1 Classify: document, record, property, KPI, superset; data class]
  N1 --> N2[2 Break down: each property stored, computed, compiled or missing]
  N2 --> N3[3 Readers: who takes it as input; run the climb with and without it]
  N3 -->|nothing blocked| X[dropped]
  N3 --> N4[4 Owner guessed from level 1 definitions incl. exclusions]
  N4 --> N5[5 Writer search: syllogism over candidates, inside and outside the owner]
  N5 -->|an existing step writes it| R[resolved: declare the write]
  N5 --> N6[6 Go down: activities, then tasks, then steps of the best candidate]
  N6 -->|something already does it| R
  N6 -->|every level searched| N7[7 Proposal: widen a definition before adding; lowest level]
  N7 --> M[Membership test]
  M --> P{Person decides}
  P -->|accept| A[amendment logged; writers rechecked first]
  P -->|reject| J[rejected]
```

0. **Notice.** One of the five sources above, after the duplicate check.
1. **Classify.** Decide what the thing is (document type, record type, property, KPI or superset) and its data class (master, reference, transactional or derived; EE-184).
2. **Break down.** Sort each property of a document or KPI into one of four kinds:
   - stored: a field on a record;
   - computed: code derives it from records;
   - compiled: assembled from several records by a rule;
   - missing.

   Only "missing" is a record gap. A property that could be computed or compiled but has no module doing it is a derivation gap, fixed by a pull request to Naive.
3. **Readers first.** List every element whose definition needs the thing as an input, even though it doesn't exist yet. Run the climb twice, without the thing and with it. The elements that are blocked without it and freed with it are what the need is worth. If nothing is blocked, the need is dropped.
4. **Owner, guessed first.** Check each function's level 1 definition, including its exclusions (12.0: "This is not related to customer management"). Decided 00:18Z: the owner is guessed first, the writer search confirms it, and T8 stays the final rule. If the writers turn out to be elsewhere, ownership moves up to their lowest common ancestor.

   Supersets follow the class rule. A superset is never written directly. Its owner is the lowest common ancestor of the owners of its classes:
   - stakeholders: classes in 6 functions, so the venture owns it;
   - supplier: material suppliers and logistics sources, both in Supply Chain, so Supply Chain owns it.

   An element may read a superset, but it may only write a class.
5. **Writer search.** Owning a record is not writing it. Each candidate writer is tested by syllogism:
   - Major premise: element E's parsed verb and noun produce things of class K.
   - Minor premise: the needed thing is of class K.
   - Conclusion: E is a candidate writer.

   The best candidate is the narrowest, measured by distance in the ontology and in the verb list. A tie goes to a person. Quick path: if an existing step already declares the write, the need is resolved here. Most needs should end at this step.
6. **Go down.** At the best candidate, test its existing activities, then their tasks, then their steps, for anything that already performs the write as currently configured. Only after every level has been searched does the need become a proposal.
7. **Proposal.** Widening an existing definition comes before adding an element, and a new element goes in at the lowest level that fits. The membership test (part 4 below, with its fixes) runs on the proposal. A person decides. The amendment is logged with the need, its evidence and the decision.

**Who runs it.** The procedure is APQC's 13.1.2 "Define and manage process frameworks", with 13.1.5 "Improve processes". For Naive's own PCF it runs in our own business and lands as pull requests. For a business adjusting its own process model, it runs in that business's 13.1.2.

**Versions.** Our PCF is the set of element modules plus the amendment log. When APQC releases a new PCF, it is diffed against our amendments.

## 4. The membership test (the last gate)

`belongs(child, parent)` holds when all five hold:
1. **Noun.** The child's head noun is the parent's head noun or narrower in the ontology (shareholder under investor under stakeholder). Code.
2. **Verb.** The child's verb is a part of the parent's verb, from the fixed verb list ("build relationships" = identify, qualify, engage, commit, maintain). Code.
3. **Output.** The child's outputs fit inside the parent's outputs. Code.
4. **Definition.** The child does not contradict the parent's APQC definition. Meaning, so the judge answers and a line in code decides. The judge may only veto, never admit (fix below).
5. **Best fit.** No other parent passes 1 to 3 more narrowly. Code.

Finding a function for something starts from its record type and a writes edge, never from a noun: a noun only proposes candidates, and a reads edge never counts.

**Fixes to the membership test, agreed 23:34Z:**
- Every ontology edge and verb part cites an outside source or the PCF's own tree, and is confirmed by a person.
- The test is calibrated on APQC's own 2,017 elements before it is trusted. It must accept every real child under its real parent and reject children moved under the wrong parent.
- The function step comes first, including exclusions.
- "More narrowly" is measured by distance.
- The output is the record type from step 1, fixed before the test, so the output check isn't circular.
- The judge may only veto, never admit.

## 5. Model check: the need lifecycle

`models/need/Need.tla`: two needs for the same record type at once.
- Invariants: `NoEarlyProposal` (no proposal before every level was searched) and `NoDuplicateElement` (one record type never gets two new writing elements).
- `fresh.cfg`: no error, 151 distinct states.
- `stale.cfg`: `NoDuplicateElement` violated.

```mermaid
stateDiagram-v2
  [*] --> noticed
  noticed --> classified
  classified --> readers
  classified --> dropped: nothing blocked
  readers --> owner
  owner --> search
  search --> search: go down a level
  search --> resolved: a writer exists
  search --> proposed: every level searched
  proposed --> resolved: writer appeared meanwhile (recheck)
  proposed --> accepted: person
  proposed --> rejected: person
  dropped --> [*]
  resolved --> [*]
  accepted --> [*]
  rejected --> [*]
```

## 6. Runtime view: a shareholder register is needed

Trigger: 12.1.3 Communicate with shareholders runs `importRecord(shareholder list)` and fails.

Actors:
- the 12.1.3 step and its ancestors, inside the box;
- the venture boundary: the Naive platform's router and request queue, and the venture's timeline;
- the Finance module;
- the founder, outside the box.

Everything inside runs where the venture runs, on the Naive platform.

```mermaid
sequenceDiagram
  box Venture
    participant S as 12.1.3 step
    participant F12 as 12 External relationships (level 1)
    participant V as Venture boundary (Naive platform router, venture timeline)
    participant F9 as 9 Finance (level 1)
  end
  box Outside
    participant P as Founder
  end
  S->>F12: importRecord(shareholder list) fails: RecordMissing
  Note over S: step: running to waiting (not built)
  F12->>V: climb: no ancestor in 12 supplies it
  V->>V: need: noticed to classified (master record; superset? no, a class)
  V->>V: readers: 12.1.3, 12.3, 9.3.4.6 blocked without it
  V->>F9: owner guessed: Finance (ownership records)
  F9->>F9: writer search: the cap table exists, written only by intake ask-ownership
  alt an existing step writes it
    F9-->>V: need: search to resolved; declare the write
  else every level searched, nothing writes it
    F9->>V: need: proposed (widen a 9.x definition before adding)
    V->>P: decision card: accept the amendment?
    P->>V: signed act: accept
    V->>V: recheck writers (TLC fix); amendment logged
  end
  V-->>S: record supplied; step: waiting to running
```

Failure scenario, from the TLC bug path:
1. Two needs for the same record start at once.
2. Both search all levels while there is no writer, and both reach "proposed".
3. The first is accepted, which adds a writer.
4. The second is accepted on its stale search, which adds a second writer for the same record.

The design refuses this: accepting rechecks the writers first. If a writer now exists, the need resolves instead.

## Folded out of this view
- pstack review 2026-12-15: "Naive on Naive" now reads "our own business".
- Section 22's decision model check (8.2) and decision runtime view (9.2) moved to [B6](../B6-decisions/README.md). Evidence now cites only models/need.
- Decision Q1 of section 22's open questions (need = own node kind, raised by a request) is now stated in part 2, word for word.
- The membership test is renumbered part 4 and placed after the procedure, with the 23:34Z fixes moved from the procedure to sit directly under it. Criterion 4 gains a pointer to the fix "the judge may only veto, never admit" (confirmed by Torian 04:18Z: the 23:34Z fix and section 1's "the judge answers and a line in code decides" are read together as: the judge's answer can only reject).
- "each element's ICOM, written in TypeScript" now says "kept in its element module"; how a module is written lives in [D2](../D2-element-and-record-type-modules-in-effect/README.md), so this view stays independent of the Effect platform.
- Section cross-references (section 1 part 7, section 17) now point to views (part 4, [B8](../B8-inputs-import-fail-request/README.md)).
- "Router, timeline and request queue" is split by the 12-14 box versus platform decision: router and request queue are the Naive platform; the timeline is the venture's.
