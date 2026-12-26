# B16. Plans, verbs and requirements: verb frames and failure modes

Up: [B16. Plans, verbs and requirements](README.md)

This page holds sections 4.1 to 4.5 and 5.1 to 5.2 of [B16](README.md), word for word, so that the view README stays under its 32 KB budget.
Section 4 is "Verbs narrow by level" and section 5 is "Effects, states and failure modes", both under the README's white box.
The TLC results for the 1.1.1 models are in the README's Models section.

## 4.1 What calibration over APQC found

A first pass over the 2,017 elements (analysis only, with hand-written word lists that missed 21% of head nouns) found:

- 223 of 363 processes, 500 of 1,352 activities and 61 of 215 tasks start with a vague verb.
- About 60% of children change their parent's generic verb (manage to create 204 times). That is decomposition into parts, so a check on verbs alone cannot tell a part from a mistake.
- Of the 366 elements whose generic verb is proposed as "decide", about 41 commit to something; about 215 assess, and most of the rest are reviews behind a light verb.

The draft with the counts is `naive-design/master-design-restructure/plans/VERB_FRAMES_DRAFT.md` in the project files.

## 4.2 Frames: a verb is classified with its object

A verb's meaning depends on its object (selectional restrictions; FrameNet and VerbNet frames).
"Manage" in APQC is four verbs:

| Object class | Example | Generic verb |
|---|---|---|
| process | Manage IT portfolio strategy | manage (coordinate) |
| record (information artifact) | Manage bills of material | preserve (keep it current) |
| characteristic | Manage enterprise risk | monitor and control |
| party | Manage supplier relationships | manage the relationship |

So the unit is the frame, not the word. A frame is:

- the verb's lemma, after light verbs are normalized ("Conduct financial review" is review; 134 elements start with perform, conduct or carry out);
- the object's record class, with its top category from the ontology (`packages/naive/src/terms/ontology.json`);
- its aspect (Vendler): ongoing, or with an end;
- whether its object is bounded.

Each frame is a type defined once on the Naive platform, like a record type: one catalog row per verb and object class.
The row lists the effect type, the states and the template failure modes (section 5.1) for that frame.
The catalog therefore states how many object classes each verb may act on.
An element whose frame is not in the catalog fails a check.
A new frame or word is admitted through the term engine (EE-095), where a model may propose a class and code checks it.

Record types declare two roles from the Generative Lexicon (Pustejovsky's qualia): what the record is for, and how it comes into being.
"Manage <record>" then resolves in code to that record's lifecycle verbs.
Participles in names ("approved budget", "signed contract") map to record states, never free text.

## 4.3 Endings: target states, kept conditions and bounds

Whether an element ends depends on its verb and its object:

- **A verb with an end and a bounded object** gets a target state as its exit check.
- **An ongoing element** ("Manage bills of material") gets a condition that must stay true ("bills of material are current and approved"). It is re-checked on every write and started by record-state triggers, not by a one-off exit.
- **A verb with an end and an unbounded object** ("Identify competitors": a bare plural has no end point) must declare a bound: scope (market, segment, period), an as-of date, and a stopping rule (sources searched, or a person confirms there are no more). Without one it fails the check. This is the general form of 1.1.1's E1 (section 5.2). About 563 activities are in this group.

## 4.4 Assess and decide are two verbs

MIT's "decide" splits in our catalog:

- **assess**: frame, score, rank, recommend ([B6](../B6-decisions/README.md)); code or a judge step may perform it;
- **decide**: commit; a person, or Naive within a limit the business set (EE-542).

## 4.5 Narrowing is checked on objects

A child's output must be its parent's output type, a part of it, or an input to it.
The level table above stays as a vocabulary rule; the narrowing check runs on frames and record types.
It needs each function's record types ([B7](../B7-ownership-and-master-records/README.md)), so it runs as each function is re-derived.

## 5.1 Template failure modes every element inherits

An element writes only the rows these do not cover.
"Handled at" is the first level that declares a handler.

| # | Where | Mode | Detected by | Handled at | Handling |
|---|---|---|---|---|---|
| T1 | any generate step | draft fails its schema | validate step (code) | step | retry the generate step with the error, up to the retry cap (a variation point, A5) |
| T2 | any generate step | model timeout or refusal | the deadline, an empty answer | step, then task | retry with backoff; past the deadline the task fails and the activity is unmet |
| T3 | any judge step | answer outside the closed set | code | step | retry; then the activity is unmet |
| T4 | any activity | exit check fails after its tries | the exit check (code) | activity, then process | send back to the tasks writing the failing outputs, with the reason; when the tries are used up, a person wait to retry or end (B15) |
| T5 | any run | budget spent | the budget service (B11) | process | end waiting on a person, who raises the budget or ends the run |
| T6 | any input | absent, and its answer holds the element (EE-543) | entry guard | activity | waiting, by name; a request goes to the owner (B8) |
| T7 | any write | the door refuses | the door | process | contract writes are checked before the run, so this is authority or the gate: held for a person |
| T8 | any run | a second run on the same subject | the open-run claim | process | refused; the first run continues |
| T9 | any output | an input changed after it was written | the version record (B15) | process | output marked stale; a re-run request |

## 5.2 Worked example: 1.1.1 Assess the external environment

Read from the program on main, `packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program.ts`.
Its own modes, beyond T1 to T9:

| # | Activity | Mode | Today | Agreed handling |
|---|---|---|---|---|
| E1 | 1.1.1.1 | a genuinely new market has no competitors | the exit check needs at least one record, so the run stays unmet until a person ends it | "none found" is a legitimate outcome: a finding record with the searches and sources, which a person confirms, graded lower |
| E2 | 1.1.1.1 | an invented competitor | the judge marks it uncited, the activity is unmet, the draft task redrafts | as today; after the cap, a person decides |
| E3 | 1.1.1.2 | rivalry computed, then a competitor added | rivalry stays as computed | stale by T9; the compute re-runs on the request |
| E4 | 1.1.1.3 | no interviews exist (an input it goes on without, EE-543) | the run ends waiting on 1.1.1.3 | partial success: the other outputs stand, the grade is lower, the wait names the interviews |
| E5 | 1.1.1.5 | the regulation finding names an obligation, but no request reaches Risk and compliance | task 1.1.1.5.N2 is a hole, so the obligation stays a note | 1.1.1.5 cannot be met while an obligation is named and no request for it exists |
| E6 | 1.1.1.6, 1.1.1.7, 1.1.1.9 | no record type holds their output | the run can never be done | the run ends waiting on them by name; B7 must name the record types |
| E7 | 1.1.1.10 | a possible infringement named in a note | stays a note | a request to Risk and compliance, as in E5; never a judgement by a worker |
| E8 | any | a source a claim cites disappears or changes | not detected | sources are fetched and hashed when read; a re-read that differs marks the claim stale |

E1, E5, E7 and E8 change the program; how each is built is below.
Agreed 2026-12-16 01:52Z (message cmsg_01TRojivaFzywKqAKrsycdv8JYwnzbBNvXJQFdNTdHhkR7).

How each fix is built (EE-345):

- **E1.** Built ([PR 645](https://github.com/MGNMTY/Naive/pull/645)). The finding is a research synthesis with the id `competitors-none-found`, written by task 1.1.1.1.N4 with its searches. Task 1.1.1.1.N5 is a person task: the person approves or rejects it. The exit check passes on cited competitors, or on none found and approved, and the second branch grades the run lower. A person task in a program run is a durable wait, `confirm/<task>/<n>`.
- **E5 and E7.** Task 1.1.1.5.N2 drafts one `request` record for each obligation. Task 1.1.1.5.N3 is a judge: does the regulation cell name an unmet obligation? The exit check refuses met while the judge says yes and no request from 1.1.1.5 exists. 1.1.1.10 does the same for possible infringement, with a request for `risk`; both record types belong to Risk and compliance. Built in [`p1-1-1.ts`](../../../packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program.ts), with the request record type [`request.schema.json`](../../../packages/naive/src/records/request.schema.json) and its node kind from the shared request lifecycle. The owner's side of a request, which picks it up and answers it ([B8](../B8-inputs-import-fail-request/README.md)), is `not built`.
- **E8.** A code task of kind `sources` fetches every cited URL and keeps `sha256`, the hash of the page's words, and `fetched` on the citation. A later read that differs or fails writes `changed`, and the activity's exit check refuses that claim. Built in [`sources.ts`](../../../packages/naive/src/engine/program/sources.ts) and [`p1-1-1.ts`](../../../packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program.ts): 1.1.1.1 reads the pages its competitors cite, and 1.1.1.4, 1.1.1.5, 1.1.1.8 and 1.1.1.10 the pages their industry cells cite.
