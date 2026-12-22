# Nouns, definitions and metrics: the noun kind

Companion to [the nouns view](README.md), section 6b. Moved here word for word on 2026-12-21 to keep the README inside its size budget. The states and what the kind replaces stay in the README.

**Who moves it.** Anyone proposes or rewords a proposed noun, and an agent's text is held in its pull request. Code runs the check: the term engine and the catalog checks over the noun's text hash. Admit, reject, reopen and retire are decisions of [the Decisions view](../B6-decisions/README.md), so only a person makes them, an agent's decide is held, and one decision may admit a list of nouns. In this repository a decision is an EE decision with its `agreed_by`. A business's own nouns (section 3) use the same kind through the door. That is not built.

**Guards.**

1. `engine-passes`: admit only when the checks pass on the noun's current text.
2. `uncited`: reopen an admission only while no code cites the noun and no retired noun points to it.
3. `replacement-admitted`: retire only onto admitted nouns. The retiring change moves every use to the replacement and re-points every noun already retired onto this one.

A citation in code is a structured one: a kind contract's `terms`, a handoff type, or the gate's function nouns. Free text in a README is not.

**Structure.** One file per noun, in a folder of noun files beside the ontology, so threads that propose nouns at once never edit one array. `ontology.json` keeps its version, note and the seven top categories. `status` is dropped, with new and kept: git history keeps a word's origin, and `standard: ours` already says it was coined. Added: `admitted_by`, `rejected_by`, `retired_by`, and `rigid` (section 6a). `replaced_by` becomes a list of nouns, or an empty list with a reason. Owner and writer: IT (8.0), changed only by a merged pull request.

**Effects and observation.** Two reads, each a reusable Effect program over the venture file system: derive state (fails `SchemaInvalid`, `NotFound`) and check (fails `Refused`, idempotent on the text hash). Spans `noun.state` and `noun.check`. The verdict carries the text hash it was computed on, and the noun file carries the decision id.

**Purpose.** None declared: no signed goal reads noun admission. The kind serves EE-014, one established word per thing.

**Migration**, when a person says build (`noun-kind-plan`): a script splits `ontology.json` into files; the new and kept nouns that pass the checks, the four function nouns and the 13 term nouns go on one admission decision for a person; the 14 retirements go on one decision with their replacements as lists; `check-nouns` gains the five rules with today's misses on a shrink-only list (215 words the 113 kind contracts cite and the ontology lacks, and 8 citations of proposed nouns); the callers move in the same change.

```mermaid
stateDiagram-v2
  s0: Absent
  s1: Proposed, checks not run
  s2: Proposed, checks pass
  s3: Rejected
  s4: Admitted
  s5: Admitted, cited in code
  s6: Retired
  [*] --> s0
  s0 --> s1: anyone proposes it
  s1 --> s2: the term engine's checks pass
  s1 --> s3: a person rejects it
  s2 --> s1: anyone rewords it
  s2 --> s4: a person admits it
  s2 --> s3: a person rejects it
  s4 --> s2: a person reopens the admission
  s4 --> s5: a pull request cites it in code, or another noun is retired onto it with its uses
  s4 --> s6: a person retires it for its replacement
  s5 --> s6: a person retires it for its replacement
```

The chart is drawn from noun a's side by TLC over two nouns ([chart.mmd](models/noun/chart.mmd)). It hides 418 steps that leave noun a's label unchanged.

## Nouns admitted so far

A decision admits a noun in one exact text: it holds the hash of the noun's words, and a test runs the kind over them and fails when they change. Until noun files exist, `ontology.json` stores no `admitted_by`, so this table and the decisions are where an admission is read.

| Decision | Nouns | Meaning from |
|---|---|---|
| EE-488 | governance | [ISO 37000](ref:iso-37000), coverage unproven |
| EE-495 | business environment, vision, competence, stakeholder | [ISO 9000](ref:iso-9000), wording ours, coverage unproven |
| EE-495 | decision, market, technology, competitor | the established usage each names; competitor is reworded to cover an alternative that is not a company |
| EE-495 | need | Kotler, coverage unproven |
| EE-495 | business concept | [APQC's framework](ref:apqc-pcf) and Abell, coverage unproven |
| EE-495 | metric | [section 6 of the view](README.md#6-business-performance-measurement) |
| EE-495 | intellectual property | [the WIPO Convention](ref:wipo-convention), coverage unproven |

EE-495 also settles which noun each other head word of Strategy's process group 1.1 resolves to. The catalog has no place for a synonym or for a false friend yet (sections 2 and 6a, not built), so those mappings are in the decision only. Tests: [noun-governance-test.ts](../../../packages/naive/src/engine/kinds/noun-governance-test.ts) and [strategy-nouns-test.ts](../../../packages/naive/src/functions/metamodel/strategy-nouns-test.ts).

## The twelve gap questions for the noun kind

The rows answer the twelve gap questions (EE-341) for the planned `noun` kind. They become the kind's gap table when the kind is registered in the build.

| # | State | Answer |
|---|---|---|
| 1 | answered | A noun file in an old shape fails to decode, and its state read fails closed ([section 6b](README.md#6b-the-noun-kind-ee-382-ee-404)). |
| 2 | answered | A reworded proposed noun makes its verdict stale until the check runs again on the new text hash; an admitted noun is not reworded, it is reopened (model `AdmittedPassedEngine`, noengine.cfg). |
| 3 | answered | A proposal starts with a pull request; admission starts with a person's decision; nothing starts itself ([section 8a](README.md#8a-runtime-view-a-design-needs-a-noun-and-a-person-admits-it)). |
| 4 | answered | No noun file gives absent; an empty ontology folder gives no nouns, and every citation in code fails `CodeUsesAdmitted`. |
| 5 | open | A proposal nobody answers waits with no limit. The escalation, a card after a wait limit like the interface requests', is not built. |
| 6 | answered | One noun has one file, so a second proposal of the same word conflicts in git; one decision may admit many nouns. |
| 7 | answered | Code runs the checks and a person decides; a model only drafts text (`OnlyPersonAdmits`, agentadmits.cfg). |
| 8 | not applicable | The checks are pure reads over files in the repository, with no outside call and no cost per run beyond CI. |
| 9 | not applicable | Nouns of the Naive platform are public in this repository; a business's own nouns stay in its box and leave only in a snapshot (B9). |
| 10 | answered | Two pull requests on one noun file conflict in git, and the second rebases; nouns in different files never conflict. |
| 11 | answered | Retired and rejected are absorbing; a retired noun keeps its file, its replacement and its pattern, and nothing may cite it (`ReplacementLive`, `DesignUsesLive`). |
| 12 | answered | Only a person admits, rejects, reopens or retires, through a decision of the Decisions view. |
