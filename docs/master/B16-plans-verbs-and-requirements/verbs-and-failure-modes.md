# B16 Plans, verbs and requirements: verb frames and failure modes

Up: [B16 Plans, verbs and requirements](README.md)

This companion holds the detailed APQC verb calibration, frame and qualia taxonomy, template failure modes (T1 to T9), and the 1.1.1 worked example (E1 to E8) so that [README.md](README.md) stays within its 32 KB context budget. All tracked `not built` lines remain in [README.md](README.md).

## 1. APQC verb calibration

A first pass over the 2,017 elements (analysis only, with hand-written word lists that missed 21% of head nouns) found:

- 223 of 363 processes, 500 of 1,352 activities and 61 of 215 tasks start with a vague verb.
- About 60% of children change their parent's generic verb (manage to create 204 times). That is decomposition into parts, so a check on verbs alone cannot tell a part from a mistake.
- Of the 366 elements whose generic verb is proposed as "decide", about 41 commit to something; about 215 assess, and most of the rest are reviews behind a light verb.

## 2. Verb frames, qualia and endings

A verb's meaning depends on its object (selectional restrictions; FrameNet and VerbNet frames). "Manage" in APQC is four verbs:

| Object class | Example | Generic verb |
|---|---|---|
| process | Manage IT portfolio strategy | manage (coordinate) |
| record (information artifact) | Manage bills of material | preserve (keep it current) |
| characteristic | Manage enterprise risk | monitor and control |
| party | Manage supplier relationships | manage the relationship |

A frame is:
- the verb's lemma, after light verbs are normalized ("Conduct financial review" is review; 134 elements start with perform, conduct or carry out);
- the object's record class, with its top category from the ontology ([ontology.json](../../../packages/naive/src/terms/ontology.json));
- its aspect (Vendler): ongoing, or with an end;
- whether its object is bounded.

Each frame is a type defined once on the Naive platform, like a record type: one catalog row per verb and object class listing the effect type, the states and the template failure modes. An element whose frame is not in the catalog fails a check. A new frame or word is admitted through the term engine (EE-095), where a model may propose a class and code checks it.

Record types declare two roles from the Generative Lexicon (Pustejovsky's qualia): what the record is for, and how it comes into being. "Manage <record>" then resolves in code to that record's lifecycle verbs. Participles in names ("approved budget", "signed contract") map to record states, never free text.

Endings depend on verb aspect and object boundedness:
- **End + bounded object:** gets a target state as its exit check.
- **Ongoing element:** gets a kept condition ("bills of material are current and approved"), re-checked on every write and started by record-state triggers.
- **End + unbounded object** ("Identify competitors"): must declare a bound (scope, as-of date, stopping rule). About 563 activities fall here.

MIT's "decide" splits in our catalog into **assess** (frame, score, rank, recommend; code or judge step) and **decide** (commit; person only). Narrowing is checked on objects: a child's output must be its parent's output type, a part of it, or an input to it.

## 3. Template failure modes (T1 to T9)

An element inherits these rows and writes only extra modes. "Handled at" is the first level that declares a handler.

| # | Where | Mode | Detected by | Handled at | Handling |
|---|---|---|---|---|---|
| T1 | any generate step | draft fails its schema | validate step (code) | step | retry the generate step with the error, up to the retry cap (variation point, [A5](../A5-sdks-and-variation-points/README.md)) |
| T2 | any generate step | model timeout or refusal | the deadline, an empty answer | step, then task | retry with backoff; past the deadline the task fails and the activity is unmet |
| T3 | any judge step | answer outside the closed set | code | step | retry; then the activity is unmet |
| T4 | any activity | exit check fails after its tries | the exit check (code) | activity, then process | send back to tasks writing failing outputs with the reason; when tries are used up, a person wait to retry or end ([B15](../B15-programs/README.md)) |
| T5 | any run | budget spent | the budget service (B11) | process | end waiting on a person, who raises the budget or ends the run |
| T6 | any input | required input absent | entry guard | activity | waiting, by name; a request goes to the owner ([B8](../B8-inputs-import-fail-request/README.md)) |
| T7 | any write | the door refuses | the door | process | contract writes are checked before the run, so this is authority or the gate: held for a person |
| T8 | any run | a second run on the same subject | the open-run claim | process | refused; the first run continues |
| T9 | any output | an input changed after it was written | the version record ([B15](../B15-programs/README.md)) | process | output marked stale; a re-run request |

## 4. Worked example: 1.1.1 Assess the external environment (E1 to E8)

Read from [p1-1-1.ts](../../../packages/naive/src/functions/strategy/programs/p1-1-1.ts). Extra modes beyond T1 to T9:

| # | Activity | Mode | Before EE-345 | Agreed handling |
|---|---|---|---|---|
| E1 | 1.1.1.1 | genuinely new market has no competitors | exit check needs at least one record, so run loops unmet | "none found" is a legitimate outcome: finding record with searches and sources, confirmed by a person, graded lower |
| E2 | 1.1.1.1 | invented competitor | judge marks uncited, activity unmet, draft task redrafts | as today; after cap, person decides |
| E3 | 1.1.1.2 | rivalry computed, then competitor added | rivalry stays as computed | stale by T9; compute re-runs on request |
| E4 | 1.1.1.3 | no interviews exist (optional input) | run ends waiting on 1.1.1.3 | partial success: other outputs stand, grade lower, wait names interviews |
| E5 | 1.1.1.5 | regulation finding names obligation, no request reaches Risk and compliance | task 1.1.1.5.N2 was a hole | 1.1.1.5 cannot be met while an obligation is named and no request exists |
| E6 | 1.1.1.6, 1.1.1.7, 1.1.1.9 | no record type holds their output | run can never finish | run ends waiting on them by name; [B7](../B7-ownership-and-master-records/README.md) must name the record types |
| E7 | 1.1.1.10 | possible infringement named in a note | stayed a note | request to Risk and compliance, as in E5; never a judgement by a worker |
| E8 | any | source a claim cites disappears or changes | not detected | sources fetched and hashed when read; differing re-read marks claim stale |

Built fixes (EE-345):
- **E1 (PR 645):** Task 1.1.1.1.N4 writes research synthesis `competitors-none-found` with searches; person task 1.1.1.1.N5 approves or rejects via durable wait; exit check accepts cited competitors or approved none-found (graded lower).
- **E5 and E7:** Task 1.1.1.5.N2 drafts a `request` record per obligation; judge 1.1.1.5.N3 checks for unmet obligations; exit check refuses met without a request. 1.1.1.10 does the same for `risk` requests. Built in [p1-1-1.ts](../../../packages/naive/src/functions/strategy/programs/p1-1-1.ts) with [request.schema.json](../../../packages/naive/src/records/request.schema.json).
- **E8:** Code task of kind `sources` fetches every cited URL and stores `sha256` and `fetched`; a differing or failed re-read writes `changed` and the exit check refuses the claim. Built in [sources.ts](../../../packages/naive/src/engine/program/sources.ts) and [p1-1-1.ts](../../../packages/naive/src/functions/strategy/programs/p1-1-1.ts).
