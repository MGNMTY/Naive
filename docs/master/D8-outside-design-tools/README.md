# D8 Outside design tools

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding |
| Layer (MOF) | Binding (realizes M2 and M1 on a platform) |
| Platform (MDA, relative) | Specific to each outside design tool's platform (Google Slides, PPTX, Canva, Gamma, Figma) |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | none |
| Evidence | none yet |
| Encoded as schema | no |
| Implemented | no |
| Sources | 18 4. Design tools (moved from B9, confirmed 04:18Z) |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

**Binds:** [B9](../B9-documents-and-snapshots/README.md) (documents, snapshots, permissions), [C5](../C5-channels-activities-conversations-identity-and-con/README.md) (connections), A3 (capability manifests).

## Design tools (decided 13:52Z to 13:56Z)

Design tools (Google Slides, PowerPoint, Canva, Gamma, Figma) are mechanisms outside the box, reached through a connection (Nango behind the connection port, [C5](../C5-channels-activities-conversations-identity-and-con/README.md)), with credentials outside the box. Our permissions do not reach inside them. What comes back passes a lint at the door, and the lint is where the permissions bite.

### Three ways to connect

| Tier | Tools | Out | Back |
|---|---|---|---|
| Structured round trip | Google Slides (first); Canva where its API allows | each bound passage as a text element whose object id is the passage id, its base in our snapshot | read text by object id, run the edit, ask, update loop per passage |
| File round trip | PPTX and DOCX files (first; covers PowerPoint, whose API only moves files) | passage id in the shape name and alt text | parse the file, match by id; text with no id is "unmatched" |
| Generate only | Gamma | the compiled content as the prompt or template input | no ids survive; every sentence goes through the citation check |

What each tool allows (checked 2026-12-14): Google Slides reads and writes every element (`presentations.batchUpdate`, `replaceAllText`); Canva Connect creates designs and exports them, autofill from brand templates needs Enterprise, text read-back is unconfirmed; Figma's REST API is read-only and canvas writes run only through its remote MCP server in beta; Gamma generates, edits by instruction and exports PDF and PPTX on every plan; Microsoft Graph moves PowerPoint files and exposes no editing.

Each connection's capability manifest (A3, a Naive platform record; declared, verified or broken) names its tier.

### What may go out

Each design tool is an audience on the visibility ladder with a clearance a person sets (EE-342, [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences)). An export carries only the passages whose fields the tool's clearance covers, C2 and C3 records only when the tool is on the record's access list, and C4 never; a passage it may not carry is left out of the export and marked so in the snapshot. What goes out cannot be recalled, so the filter runs before the export, at the door, not only in the lint on the way back. Not built: design tools as audiences and the export filter.

### The lint at the door

Every return is a new snapshot version, linted before anything else:

| Rule | Code that exists today |
|---|---|
| Locked wording equals its record word for word | not built (per-passage permissions, [B9](../B9-documents-and-snapshots/README.md)) |
| Every fact matches its record | citation check `stringCheck` (EE-260) |
| Brand, voice, headings, length | artifact lint design rules |
| Public words | publish lint |
| No private field to the wrong audience | `check-audience.ts`, `check-private.ts` |
| Reworded or unmatched passages | the edit, ask, update loop (ask, propose, or mark edited) |

A failing return is never dropped. It is kept as a snapshot version with its findings, and it cannot be approved or sent until each finding is fixed or a person with authority updates the record. So a vision reworded in Canva is possible, and never leaves the business until it matches the record again.

### Returns: what they compare, duplicates, order and cost

- **Three versions.** The lint compares the return with two versions: its base (the snapshot that was exported) and each record as it is now. A passage that differs from the record only because the record changed after the export is reported as "record changed since export", apart from an outside edit, and is refreshed before the return can be approved. A stale deck never passes against an old record, and a person's record change is never blamed on the team member.
- **Duplicates.** A return is keyed by the tool's own revision (the Slides `revisionId`, a file's hash). A change signal delivered twice, or "bring back" pressed twice, for one revision adds no second snapshot version.
- **Order.** Returns of one document go through the door one at a time, and each version records its base. The first return wins; a return whose base is no longer the latest version is diffed three ways (base, latest, return) by [B9](../B9-documents-and-snapshots/README.md)'s edit loop before its lint, so it rebases on the first instead of overwriting it.
- **Cost.** Tool calls go through the connection port's `RateLimiter` and `CircuitBreaker` ([D5](../D5-other-effect-modules/README.md)). A generate-only call (Gamma) is a step that spends: the budget service checks it before the call, and it gets a cost entry ([D1](../D1-the-levels-in-effect/README.md) Bounds, [B11](../B11-outcomes-and-cost-metering/README.md)).

### Runtime view: a deck goes to Google Slides and back

```mermaid
sequenceDiagram
  box Hosted (Naive platform)
    participant W as web app (snapshot)
    participant C as connection (Google Slides)
    participant L as return lint
  end
  box Outside
    participant G as Google Slides
    participant T as team member
  end
  W->>C: export snapshot v1 (object id = passage id)
  C->>G: batchUpdate create
  T->>G: restyle, reword mission and vision
  G-->>C: change signal or person presses "bring back"
  C->>W: read elements by object id (snapshot v2)
  W->>L: lint v2
  alt vision locked and reworded
    L-->>W: finding: locked wording; v2 cannot be approved or sent
  else mission reworded, permitted
    L-->>W: passage edited; ask "update the record?" (edit, ask, update)
  end
  Note over W: v2 kept with findings; v1 unchanged
```

Failure path: an element whose object id the tool dropped or duplicated (copy and paste) is unmatched, so its text is checked as new words by the citation check and never matched to the wrong record. The edit loop itself is the one model-checked in [B9](../B9-documents-and-snapshots/README.md).

Built or not: the citation check, artifact lint, publish lint and audience checks are built; the connection kind exists; the Slides and PPTX adapters, id tagging and the return lint are not built.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table) for this view.

| # | State | Answer |
|---|---|---|
| 1 | answered | each connection's capability manifest names its tier and is declared, verified or broken, so a tool whose API changes moves to broken ([Three ways to connect](#three-ways-to-connect)) |
| 2 | answered | the lint compares the return with its base and the current record, and reports a record changed since export apart from an outside edit ([Returns](#returns-what-they-compare-duplicates-order-and-cost)) |
| 3 | answered | a person exports; a return starts from the tool's change signal or "bring back", and is linted first ([The lint at the door](#the-lint-at-the-door)) |
| 4 | answered | a dropped or duplicated object id leaves the element unmatched, checked as new words by the citation check ([runtime view](#runtime-view-a-deck-goes-to-google-slides-and-back)) |
| 5 | not applicable | nothing in the box waits on a return: the exported snapshot stays unchanged and usable |
| 6 | answered | a return is keyed by the tool's revision, so a repeat adds no snapshot version ([Returns](#returns-what-they-compare-duplicates-order-and-cost)) |
| 7 | answered | the lint at the door: locked wording, citation check, artifact and publish lints, audience checks ([The lint at the door](#the-lint-at-the-door)) |
| 8 | answered | tool calls through `RateLimiter` and `CircuitBreaker`; a generate-only call is budget-checked and metered ([Returns](#returns-what-they-compare-duplicates-order-and-cost)) |
| 9 | answered | a design tool is an audience: an export carries only the passages the tool's clearance and the records' access lists allow, filtered before it leaves ([what may go out](#what-may-go-out); [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences), EE-342) |
| 10 | answered | returns of one document go through the door one at a time; the first wins and a later one is diffed three ways ([Returns](#returns-what-they-compare-duplicates-order-and-cost)) |
| 11 | answered | revoking a connection is the one retire act, which handles its outstanding exports and pending returns ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), [Retire.tla](../B15-programs/models/retire/Retire.tla)) |
| 12 | answered | credentials stay outside the box, and only a person with authority updates a record to clear a finding ([Design tools](#design-tools-decided-1352z-to-1356z), [The lint at the door](#the-lint-at-the-door)) |

## Folded out of this view
- 2026-12-15 gap rules (R6, R8) and local fixes: the returns paragraph (three-version compare, revision keys, first return wins and the second rebases, budget and cost for generate-only calls).
- Capability manifests now point to A3 (moved there and settled as a Naive platform record, confirmed 04:32Z).
- "Above" references (per-passage permissions, the edit loop's model check) now point to B9, where they live after the move.
