# Whole-system verification

Up: [Daedalus](../README.md)

This folder is a record, not a view, like [`builds/`](../builds/) and [`models/`](../models/). [Testing and releases](../testing-and-releases/README.md) owns it. It holds the whole-system verification items once, so each item has one authoritative source ([EE-474](../../../decisions/EE-474.json)). A checked view's Relationships section names the item ids that check it and does not restate the item.

The prose lives in `record.md`, not `README.md`, because `check-view-sections.ts` reads every folder of `docs/master/daedalus/` that holds a `README.md` as a view, except `builds` and `models`. Adding this folder to that exception is a code change for a later build.

The list is a table here rather than an `items.json`, because the data model check fails a JSON file under `docs/master/` that no record type or ignore entry covers, and registering one is a code change for a later build.

## The items

A whole-system verification item is a verification item whose `verify` edge targets a set of views. The table below is the list.

| Item | Kind | Box | Runs | Views checked |
|---|---|---|---|---|
| WSV-1 cold-start happy-path trace | scenario trace | gray-box | pre-build | configuration management, purpose and context, the architecture standard, interfaces, driving ports, the build method, groundwork, testing and releases, the rule registry, consumer readiness, build readiness |
| WSV-2 upgrade, version-pin and self-hosting trace | scenario trace | gray-box | pre-build | testing and releases, configuration management, the rule registry, the architecture standard, driving ports |
| WSV-3 static cross-view contract check | correspondence rule | black-box | pre-build and every pull request | every Daedalus view |
| WSV-4 pre-build whole-system verification gate | gate rule over the findings of WSV-1 to WSV-3 | none: it judges findings, it does not verify a contract | pre-build, then whenever a checked view changes | every view checked by WSV-1 to WSV-3 |
| WSV-5 walking skeleton (Build #1) integration test | integration test | gray-box | Build #1 | the views of the skeleton: driving ports, physical realization ports, configuration management, the architecture standard, testing and releases |

- **WSV-1** walks a brand-new consumer repository from nothing through manifest setup, spec, build, canary, release and upgrade. Each step names the view that acts, the face it uses, the view that receives, and the handoff. A missing or contradictory handoff is a finding.
- **WSV-2** walks a consumer pinned behind the latest release: the `kit.ts` fallback, shrink-only list growth only on an upgrade pull request, and generated-block drift. It uses the same step table.
- **WSV-3** is an [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) correspondence rule, in the same family as the seven rules of `check-view-interfaces.ts`. It is black-box because it reads only declared contracts: a port, schema, command, path, state name or authority rule named differently in two views, or a required face with no provided face.
- **WSV-4** turns the findings into one verdict for one `main` commit.
- **WSV-5** runs after code exists. In-memory driven-port adapters prove wiring and logic; at least one smoke case binds a real temporary git repository, which proves git mechanics such as worktree resolution. Merge-queue behavior stays outside a local smoke case and belongs to CI.

The clean-`main` setup-gap audit that opens a pre-build run is an input: its findings join the same findings list.

## The exit rule (EE-477)

| Finding | Verdict effect |
|---|---|
| Contradiction in authority: two views name different actors for one event | blocking |
| Contradiction in state transitions or state names across a handoff | blocking |
| Contract mismatch: a port, schema, command, path or member named differently across views, or a required face with no provided face | blocking |
| Missing handoff on the cold-start or upgrade trace | blocking |
| A gray-box item that needed internals to judge a contract | non-blocking, recorded as a promotion candidate ([EE-378](../../../decisions/EE-378.json)) |
| Wording, ordering of prose, missing cross-links, and everything else | non-blocking, logged as follow-up |

Only a person may accept a blocking finding as a known risk, citing a message id or an EE id.

Order: the spec-level gate (WSV-1 to WSV-4) passes before Build #1, the walking skeleton. Build #1 passes, including its real temporary git repository smoke case, before feature Build #2.

## The verdict (EE-475)

A verdict names the `main` commit and the set of views it checked. It goes stale when any checked view changes on `main` after that commit, the same pattern as the stale-base rule of [EE-448](../../../decisions/EE-448.json). A feature build's `method-run` may leave `agree` for `build` only when a person agreed and the current verdict is pass and fresh.

The verdict is a phase exit row read by the roadmap ([`models/roadmap-exit`](../models/roadmap-exit/README.md), `ExitHolds`). It is not a rung of the per-capability readiness ladder, which stays `unasked`, `asked`, `specified`, `built`, `canaried`, `released`, `proven` ([EE-476](../../../decisions/EE-476.json)).

No verdict is recorded in this folder yet. The first pre-build run records one here.
