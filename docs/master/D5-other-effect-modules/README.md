# D5 Other Effect modules

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Binding to the Effect platform |
| Layer (MOF) | Binding (realizes M2 and M1 on the Effect platform) |
| Platform (MDA, relative) | Specific to the Effect platform (`effect@4.2.1`, vendored in `tools/repos/effect` and pinned; every module used behind a Naive port) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Serves | FD1, FD2, FD3, FD5, FD7 |
| Verification method | inspection and model checking ([VersionPin.tla](../B1-levels-0-to-6/models/version-pin/VersionPin.tla)) |
| Evidence | [VersionPin.tla](../B1-levels-0-to-6/models/version-pin/VersionPin.tla) |
| Encoded as schema | no |
| Implemented | partly (core `Schema`, `Config`, `Clock`, and `sql` bindings exist; WebAuthn verifier, record variant schemas, and Effect pin-bump replay gate remain open builds) |
| Sources | 25 3d. Remaining module families (03:27Z); vendored `tools/repos/effect` at `effect@4.2.1` |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

**Binds:** [B1](../B1-levels-0-to-6/README.md) (version pinning), [B4](../B4-output-types-and-derivation/README.md) (`Schema`, `reactivity`), [B9](../B9-documents-and-snapshots/README.md) (`JsonPatch`, `TextDiff`, rendering), [B10](../B10-wiring-hand-off-and-resource-lifetime/README.md) (`Graph`), [B12](../B12-authority-and-threat-model/README.md) (`crypto`, WebAuthn verification), [B15](../B15-programs/README.md) (deadlines, replay fixtures), [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md) and [C5](../C5-channels-activities-conversations-identity-and-con/README.md) (`chat` adapters, founder connections).

Rule (decided 03:30Z): every Effect module is used behind a Naive port, with the version pinned, because every module here is marked `@stability unstable` at `effect@4.2.1`.

## Stakeholders and concerns

| Stakeholder | Concern | How this view answers it |
|---|---|---|
| Torian (founder and owner) | Unstable upstream Effect APIs must never break business records, signed acts, or hosted multi-business isolation. | Every module sits behind a Naive port, `effect@4.2.1` is vendored and pinned in `tools/repos/effect`, and a pin bump requires replay, migration, and version-keyed caches. |
| Core and Naive platform engineers | Need exact bindings from conceptual contracts (schema, config, time, crypto, HTTP, SQL, reactivity, chat) to vendored `tools/repos/effect` modules without raw environment reads or ad-hoc libraries. | Names every adopted module family, its vendored path in `tools/repos/effect`, its Naive port rule, and the modules explicitly rejected (`eventlog`, `ui`, direct `PersistedQueue`). |
| Security and authority reviewers | Need assurance that secrets never leak, missing business config isolates failure, and Ed25519 and ES256/WebAuthn acts verify cleanly. | Binds `Redacted`, per-business `LayerMap` failure as `ConfigMissing`, and `effect/crypto` `Signature` plus the Naive WebAuthn verifier. |
| Outside builders | Need clear boundaries between what this view binds and what belongs to [D1](../D1-the-levels-in-effect/README.md), [D3](../D3-models-and-ai/README.md), [D4](../D4-durability-cluster-and-workers/README.md), [D9](../D9-observability/README.md), and [D10](../D10-the-web-app/README.md). | Declares the port boundary, cross-view dependencies in `interface.json`, and concrete open builds. |

## Context

This view covers every vendored Effect module family outside the core levels ([D1](../D1-the-levels-in-effect/README.md)), record-type generation ([D2](../D2-element-and-record-type-modules-in-effect/README.md)), AI and MCP ([D3](../D3-models-and-ai/README.md)), and durability, cluster, and workers ([D4](../D4-durability-cluster-and-workers/README.md)). All modules live inside the single vendored subtree `tools/repos/effect` (checked by `packages/daedalus/scripts/vendored.ts`) and sit behind Naive ports so that upgrading `effect@4.2.1` never leaks unstable imports into business logic.

```mermaid
flowchart LR
  subgraph Conceptual["Conceptual contracts (B and C views)"]
    B1[B1 version pins]
    B4[B4 schema and derivation]
    B9[B9 diffs and documents]
    B10[B10 graph wiring]
    B12[B12 signed acts and keys]
    C5[C5 channels and webhooks]
  end
  subgraph Ports["Naive ports (this view)"]
    P1[Schema / Config / Clock ports]
    P2[LayerMap / Cache / Persistence ports]
    P3[HttpApi / Rpc / Sql / Encoding ports]
    P4[Crypto + WebAuthn / Jose / Chat / Reactivity ports]
  end
  subgraph Vendored["Vendored Effect platform (tools/repos/effect @ 4.2.1)"]
    E1[tools/repos/effect/packages/effect/src]
    E2[tools/repos/effect/packages/sql + chat + atom]
  end
  Conceptual --> Ports
  Ports --> Vendored
```

## Black box

| Aspect | Contract |
|---|---|
| Purpose | Bind every remaining Effect platform module family behind a Naive port at pinned `effect@4.2.1`, isolating unstable upstream APIs from domain code and governing pin bumps under R5. |
| Function | Provide typed decoding (`Schema`), redacted config (`Config`, `Redacted`), deterministic time (`Clock`, `DateTime`, `Cron`, `Schedule`), per-business service scopes (`LayerMap`, `RcMap`), provider fallback (`ExecutionPlan`), acyclic graph checks (`Graph`), streaming (`Stream`, `PubSub`), diffs (`JsonPatch`, `TextDiff`), transport (`HttpApi`, `http`, `rpc`), SQL storage and migrations (`sql`, `Migrator`), resilience (`CircuitBreaker`, `RateLimiter`, `PersistedCache`, `Semaphore`), cryptography (`crypto`, WebAuthn, `jose`), encodings, reactivity (`Atom`), chat adapters, and CLI specs. |
| Authority | Secrets stay `Redacted`; missing business config fails only that business's layer with `ConfigMissing` -> door `Refused` with no default fallback; signed acts verify Ed25519 and ES256/WebAuthn behind `effect/crypto` `Signature`; sends travel only through the founder's connection. |
| Behavior | Per-business layers build on first use, stay live while `RcMap` holds a scope, and invalidate on settings writes via timeline subscribers; inbound chat events deduplicate by external event id on the `Business` entity `PrimaryKey`; outgoing `http` calls race deadlines feeding `CircuitBreaker`. |
| Structure | One Naive port per capability family over vendored `tools/repos/effect`; rejected modules (`eventlog`, `ui`, direct `PersistedQueue`) are excluded from the port surface. |
| Derivation | Record-derived `Cache` entries key on timeline sequence; `PersistedCache` judge answers key on input, prompt version, model, and Effect version; `reactivity` re-derives along acyclic `record:` imports checked by `Graph.isAcyclic`. |
| Effects | Hosted SQL tables (`sqlite-node` / `pg`), outbound HTTP and chat provider sends carrying send ids as idempotency keys, `Otlp` telemetry emission, and `ChildProcess` execution under `NaiveProcess`. |
| Observation | `Otlp` traces, logs, and metrics (redacted per [D9](../D9-observability/README.md)), `OpenApi` and `OpenRpc` generated contracts, `ProblemDetails` HTTP errors, and `CommandSpec` CLI documentation. |

## White box

| Aspect | Realization |
|---|---|
| Purpose | Every module family below binds a specific file or directory in `tools/repos/effect` behind a Naive port, with `packages/daedalus/scripts/vendored.ts` enforcing the exact `effect@4.2.1` pin. |
| Function | Core families bind `tools/repos/effect/packages/effect/src/Schema.ts`, `Config.ts`, `Redacted.ts`, `Clock.ts`, `DateTime.ts`, `Cron.ts`, `Schedule.ts`, `ExecutionPlan.ts`, `LayerMap.ts`, `RcMap.ts`, `Graph.ts`, `Stream.ts`, `PubSub.ts`, `JsonPatch.ts`, `TextDiff.ts`, `PrimaryKey.ts`, `Request.ts`, `RequestResolver.ts`, `Cache.ts`, and `Semaphore.ts`; unstable families bind `rpc`, `http-api`, `http`, `sql`, `persistence`, `crypto`, `jose`, `encoding`, `observability`, `process`, `reactivity`, `chat`, `cli`, `graphql`, `protobuf`, `devtools`, `socket`, and `net`. |
| Authority | `tools/repos/effect/packages/effect/src/Config.ts` and `tools/repos/effect/packages/effect/src/Redacted.ts` replace raw environment reads with `ConfigMissing` isolation; the Naive WebAuthn verifier sits in front of `tools/repos/effect/packages/effect/src/crypto` `Signature` (`B12:signing-key`); `tools/repos/effect/packages/effect/src/jose` `Jwt` signs worker and API gate tokens. |
| Behavior | `tools/repos/effect/packages/effect/src/LayerMap.ts` invalidates per-business scopes from a `Stream`/`PubSub` subscriber on settings writes; `tools/repos/effect/packages/effect/src/persistence` backs `DurableQueue` (`D4:worker`) with single-instance `PersistedQueue.layerCleanup` and pre-`offer` depth checks; `tools/repos/effect/packages/chat` maps external event ids to `PrimaryKey` acts. |
| Structure | Hosted SQL runs via `tools/repos/effect/packages/sql/sqlite-node` and `tools/repos/effect/packages/sql/pg` with `Migrator`; web state uses `tools/repos/effect/packages/atom/react` (`Atom`) under Next.js + shadcn; `eventlog` and `ui` are explicitly excluded. |
| Derivation | `reactivity` re-derives process-locally on writes while timeline events trigger cross-process re-derivation; `PersistedCache` and [B4](../B4-output-types-and-derivation/README.md) derived caches embed the Effect version in their keys so pin bumps recompute. |
| Effects | Outgoing `http` calls use `ProblemDetails`, `HttpTraceContext`, and B15 deadlines; `process` runs `ChildProcess` under `NaiveProcess` via `tools/repos/effect/packages/platform/node-shared`; `chat` adapters live in `tools/repos/effect/packages/chat`. |
| Observation | `tools/repos/effect/packages/effect/src/observability` binds `Otlp` traces, logs, and metrics alongside `effect/ai` `Telemetry` spans; `tools/repos/effect/packages/effect/src/testing` (`TestClock`) replaces wall clocks in every time test; pin-bump replay runs against recorded `B15:workflow-run` fixtures. |

### The module families (03:27Z, decided 03:30Z)

| Family | Naive use | Rule or note |
|---|---|---|
| Core: `Schema` | Every record type module, tool, decision and message | Canonical since the 12-14 flip; JSON Schema generated. `schema/Model` and `VariantSchema` for record variants (not built); `SchemaAOTCompiler` only if decoding is measured slow. |
| Core: `Config`, `Redacted` | All settings and secrets | Replaces raw environment reads (203 at naive main `c45ceaf`, 2026-12-14). Secrets are never printed. A setting or secret missing for one business fails only that business's layer, with a tagged `ConfigMissing` that the door returns as `Refused` naming the setting, so the business sees a missing connection and other businesses run on; nothing falls back to a default secret. |
| Core: `Clock`, `DateTime`, `Cron`, `Schedule` | Business time, due dates, engagement spacing | Business time only through `packages/naive/src/platform/clock.ts` (a code folder named platform; its rename is a separate decision); Schedule stored as config data. `testing/TestClock` in every time test. |
| Core: `ExecutionPlan` | The Model port | Ordered fallback across providers with attempts and retry schedules (packages/ai/*). Decided 03:30Z. |
| Core: `LayerMap`, `RcMap` | One set of services per business, keyed by business id | Built on first use, released when idle; the hosted multi-business runtime. Decided 03:30Z. A write to a business's settings or connections invalidates its entry (`LayerMap.invalidate`) from a timeline subscriber, so the next call builds it from the new settings. |
| Core: `Graph` | Wiring order, cycle checks | [D1](../D1-the-levels-in-effect/README.md), [B10](../B10-wiring-hand-off-and-resource-lifetime/README.md). |
| Core: `Stream`, `PubSub` | Timeline subscribers, AG-UI and SSE streams | Bound via `tools/repos/effect/packages/effect/src/Stream.ts` and `tools/repos/effect/packages/effect/src/PubSub.ts`. |
| Core: `JsonPatch`, `TextDiff` | Proposals as diffs to a record; reworded document passages | [B9](../B9-documents-and-snapshots/README.md); vendored in `tools/repos/effect/packages/effect/src/JsonPatch.ts` and `tools/repos/effect/packages/effect/src/TextDiff.ts`. |
| Core: `PrimaryKey`, `Request`/`RequestResolver`, `Cache`, `Semaphore` | Act ids, batched reads, caches, local limits | A `Cache` entry built from a record has the record's version (its timeline seq) in its key, so a write makes a new key and a stale entry is never read. |
| `rpc` | Internal protocols only (entities, workers); `OpenRpc` for their docs | Outside doors stay MCP and HTTP. Vendored in `tools/repos/effect/packages/effect/src/rpc`. |
| `http-api` | The HTTP door; `OpenApi` generated | Decided 03:30Z: `HttpApi` is the HTTP contract (reverses the 12-14 audit, whose blocker, JSON Schema canonical, went with the 07:18Z flip). Vendored in `tools/repos/effect/packages/effect/src/http-api`. |
| `http` | Outgoing calls (sync, connectors), `ProblemDetails` errors, `HttpTraceContext` | Every outgoing call races a deadline ([B15](../B15-programs/README.md#86-every-outside-call-has-a-deadline)); vendored in `tools/repos/effect/packages/effect/src/http`. |
| `sql` + `sqlite-node` / `pg` | Engine journal, cluster storage, indexes (library index) | Records live in the hosted box on the Naive platform, never on the user's disk (decided 2026-12-15 07:33Z). SQL holds runtime state and indexes. `Migrator` for its tables. Vendored in `tools/repos/effect/packages/effect/src/sql`, `tools/repos/effect/packages/sql/sqlite-node`, and `tools/repos/effect/packages/sql/pg`. |
| `persistence` | `CircuitBreaker` + `RateLimiter` on providers and connectors; `PersistedCache` for judge answers; `UserDirectories` | A cached judge answer is keyed by input, prompt version and model. `PersistedQueue` is not used directly. Work queues are `DurableQueue` in workflows, which runs on `PersistedQueue`, so one instance runs `PersistedQueue.layerCleanup`. `PersistedQueue` offers only `offer`, `take` and `cleanup`: it has no requeue and no size limit, so a dead letter is never revived ([D1](../D1-the-levels-in-effect/README.md)) and a step checks a queue's depth in code before it offers. |
| `eventlog` | Not used | It is not the timeline (single writer, hash chain, signed acts). The sync use it was kept for is gone, because the box lives only on the Naive platform (2026-12-15 07:33Z). |
| `crypto` | `Signature` for signed acts: Ed25519 for a CLI key, ECDSA P-256 (ES256) for a passkey and for a browser session key ([D10](../D10-the-web-app/README.md)); `Digest` SHA-256 for the hash chain and the act digest, `SecureRandom` UUIDv7/ULID ids, `Aead` for blobs | Decided 03:30Z: signing and hashing move to `effect/crypto` (reverses the 12-14 "keep signing" verdict). The vendored `Signature` verifies ECDSA as raw `r‖s` against an uncompressed SEC1 public key, while a WebAuthn assertion carries a DER signature and a COSE key, so the passkey path converts both before the call. A passkey's signature is a WebAuthn assertion, so a Naive WebAuthn verifier sits in front of `Signature`: it checks the client data (type, challenge equal to the digest it signs, origin), the rpId hash and the user present and user verified flags, turns the DER signature into raw r and s, and verifies over the authenticator data and the SHA-256 of the client data (EE-342, [B12 section 8](../B12-authority-and-threat-model/README.md#55-keys-enrolment-verification-and-recovery)). Not built: the WebAuthn verifier. |
| `jose` | `Jwt` worker tokens and API gate tokens | Vendored in `tools/repos/effect/packages/effect/src/jose`. |
| `encoding` | `Yaml` (skills, frontmatter), `Csv` (bank imports), `Xml` (XBRL, filings), `Ndjson` (timeline export), `Zip`/`Tar` (data room export), `Sse` | Vendored in `tools/repos/effect/packages/effect/src/encoding`. |
| `observability` | `Otlp` traces, logs, metrics; with ai `Telemetry` gen_ai spans | Bound in [D9](../D9-observability/README.md); vendored in `tools/repos/effect/packages/effect/src/observability`. |
| `process` | `ChildProcess` under `NaiveProcess` | Vendored in `tools/repos/effect/packages/effect/src/process` and `tools/repos/effect/packages/platform/node-shared`. |
| `reactivity` | Derived records re-derive when a source is written (12-14 decision, [B4](../B4-output-types-and-derivation/README.md)) | Process-local only; across processes the timeline event triggers it. `Atom` for web app state (`tools/repos/effect/packages/atom/react`). The `record:` imports it re-derives along must have no cycle, refused by the one `Graph.isAcyclic` check ([D1](../D1-the-levels-in-effect/README.md), Bounds). |
| `chat` (+ packages/chat) | Channel adapters (Slack, Teams, Telegram, WhatsApp, Discord); `ChatInteraction` buttons = statechart events | Sends go through the founder's connection, never contact details in the box ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md), [C5](../C5-channels-activities-conversations-identity-and-con/README.md)). Outside platforms redeliver an interaction or webhook they think timed out, so each one becomes an act whose id is the platform's event id, the `Business` entity's `PrimaryKey` ([D4](../D4-durability-cluster-and-workers/README.md)), and a redelivery gets the stored reply. Each send carries its send id as the provider's idempotency key where the provider has one ([D4](../D4-durability-cluster-and-workers/README.md), timed send). |
| `cli` | The `naive` CLI; `CommandSpec` docs, `Completions` | Vendored in `tools/repos/effect/packages/effect/src/cli`. |
| `graphql`, `protobuf` | Only when an outside system needs them | Vendored in `tools/repos/effect/packages/effect/src/graphql` and `tools/repos/effect/packages/effect/src/protobuf`. |
| `devtools`, `socket`, `net` | Dev and transport plumbing | Vendored in `tools/repos/effect/packages/effect/src/devtools`, `tools/repos/effect/packages/effect/src/socket`, and `tools/repos/effect/packages/effect/src/net`. |
| `ui` (Effect UI, Elm-style components) | Not used | DECIDED 03:30Z: keep Next.js + shadcn; Effect `reactivity` (Atom) for state underneath. |

### Moving the Effect pin (R5)

The version rule is in [B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5). The Effect pin is a version too: workflow journals, cluster `MessageStorage` rows and `PersistedQueue` items written by one Effect version are replayed and decoded by the next, and every module here is `@stability unstable`. Sketch, not built:

1. A pin bump is its own pull request (repository rule), and the vendored source moves with it (`packages/daedalus/scripts/vendored.ts`).
2. It passes a replay test: the recorded journals and model fixtures of runs ([B15 8.4](../B15-programs/README.md#84-the-other-rules) rule 6) replay under the new version with the same results. A replay that differs blocks the bump.
3. The `sql` `Migrator` runs the cluster and queue table migrations of the new version before any runner on it takes a shard.
4. Caches built by Effect code (`PersistedCache`, and the derived cache of [B4](../B4-output-types-and-derivation/README.md)) hold the Effect version in their key, so a bump recomputes rather than reads an entry the old version wrote.

## Relationships

Declared in `interface.json`:

- **Uses on the graph:** `B1:element` (version-pin rules), `B9:document` (`JsonPatch` and `TextDiff` for proposals and reworded passages), `B12:signing-key` (Ed25519 and ES256/WebAuthn verification via `effect/crypto`), `B12:permission` (door `Refused` responses on `ConfigMissing` and secret redaction), `B15:workflow-run` (deadlines on outgoing `http` calls and recorded journal fixtures for pin bumps), `C5:connection` (channel adapters sending through the founder's connection and deduplicating inbound events by external event id), and `D4:worker` (`Business` entity `PrimaryKey` deduplication and `PersistedQueue.layerCleanup` single-instance scheduling).
- **Off-graph bindings:** [B4](../B4-output-types-and-derivation/README.md) (derived-record `Schema` and `reactivity` cache keys), [B10](../B10-wiring-hand-off-and-resource-lifetime/README.md) (`Graph.isAcyclic` wiring order), [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md) (no contact details in the box), [D1](../D1-the-levels-in-effect/README.md) (bounds, dead letters, and cycle check), [D3](../D3-models-and-ai/README.md) (`ExecutionPlan` fallback in the Model port), [D9](../D9-observability/README.md) (`Otlp` telemetry redaction), and [D10](../D10-the-web-app/README.md) (Next.js + shadcn with `Atom` state and browser ES256 session keys).

## Runtime views

### 1. Per-business service build, settings write invalidation, and `ConfigMissing`

Trigger: a request reaches the door for business `b1`, or a settings write updates `b1`'s connections.

1. The hosted runtime looks up `b1` in `LayerMap` (`tools/repos/effect/packages/effect/src/LayerMap.ts`). On first use, `LayerMap` constructs `b1`'s service layer using `Config` and `Redacted`, while `RcMap` retains the entry as long as an active scope holds it.
2. If a required setting or secret for `b1` is missing, only `b1`'s layer fails with a tagged `ConfigMissing` error. The door translates `ConfigMissing` into `Refused` naming the missing setting; no default secret is substituted, and all other businesses in the `LayerMap` keep running unaffected.
3. When a person writes updated settings or connections for `b1`, a timeline subscriber over `Stream`/`PubSub` calls `LayerMap.invalidate("b1")`. The next request builds a fresh layer from the new settings.
4. Any `Cache` entry derived from a record carries the record's timeline sequence number in its key, so the write naturally produces a new key and stale entries are never read.

Additional runtime views moved word for word to [runtime-views.md](runtime-views.md) to keep this view README under 32 KB.

## Models

This view binds the [TLA+](ref:tla-plus) version-pinning model [VersionPin.tla](../B1-levels-0-to-6/models/version-pin/VersionPin.tla), which formalizes the R5 pin-bump discipline (migration before shard take, version-keyed caches, replay/upcast compatibility, and version guard). All 5 TLC configs were verified via `node packages/daedalus/scripts/tla.ts`:

| Model | Config | Result | Property checked |
|---|---|---|---|
| [VersionPin.tla](../B1-levels-0-to-6/models/version-pin/VersionPin.tla) | `vp-design.cfg` | holds | Full pin-bump protocol holds all invariants |
| [VersionPin.tla](../B1-levels-0-to-6/models/version-pin/VersionPin.tla) | `vp-nocachekey.cfg` | breaks | Dropping the version from cache keys allows stale-version cache reads |
| [VersionPin.tla](../B1-levels-0-to-6/models/version-pin/VersionPin.tla) | `vp-noguard.cfg` | breaks | Dropping the version guard allows mismatched-version execution |
| [VersionPin.tla](../B1-levels-0-to-6/models/version-pin/VersionPin.tla) | `vp-nomigration.cfg` | breaks | Taking shards before running `Migrator` violates schema-before-runner |
| [VersionPin.tla](../B1-levels-0-to-6/models/version-pin/VersionPin.tla) | `vp-noupcast.cfg` | breaks | Skipping replay/upcast verification allows incompatible journal decoding |

## Quality

- **Isolation:** Missing config or secrets fail only the affected business's `LayerMap` entry with `ConfigMissing`; other businesses continue uninterrupted.
- **Determinism and testability:** Business time is read exclusively through `packages/naive/src/platform/clock.ts`, and every time-dependent test uses `testing/TestClock`.
- **Bounded work:** Outgoing `http` calls race deadlines feeding `CircuitBreaker`; `RateLimiter` and `Semaphore` bound external and local concurrency; queue depth is checked in code before calling `PersistedQueue.offer`.
- **Security:** `Redacted` prevents secret logging; `Signature` and `Digest` reject forged acts and broken hash chains; `Aead` protects stored blobs.
- **Upgradability:** Every unstable Effect module sits behind a Naive port, so an upstream API change in `effect@4.2.1` touches only the port adapter.

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| D5-C1 | Every unstable Effect module is used only behind a Naive port with `effect@4.2.1` pinned. | code predicate | none: pending implementation (see Open work) |
| D5-C2 | A missing business setting or secret fails only that business's `LayerMap` entry with `ConfigMissing` -> `Refused` and never falls back to a default secret. | code predicate | none: pending implementation (see Open work) |
| D5-C3 | A write to a business's settings or connections invalidates its `LayerMap` entry from a timeline subscriber, and `Cache` entries include the record's timeline seq in their key. | code predicate | none: pending implementation (see Open work) |
| D5-C4 | Every `record:` import chain used by `reactivity` is acyclic, enforced by `Graph.isAcyclic`. | code predicate | none: pending implementation (D1 Bounds) |
| D5-C5 | Every passkey WebAuthn assertion is verified (clientData, `rpIdHash`, UP/UV flags, DER-to-raw, COSE-to-SEC1) before calling `effect/crypto` `Signature` (EE-342). | code predicate | none: pending implementation (see Open work) |
| D5-C6 | Every outgoing `http` call races a deadline feeding `CircuitBreaker`, and every `PersistedQueue.offer` checks queue depth in code first. | code predicate | none: pending implementation (see Open work) |
| D5-C7 | Moving the Effect pin requires the R5 version-pinning protocol (replay over recorded workflow journals and `sql` `Migrator` before shard acquisition). | model invariant | [VersionPin.tla](../B1-levels-0-to-6/models/version-pin/VersionPin.tla) |

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): Architecture description viewpoint, stakeholders, and concerns.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): Lifecycle stage (design definition) and verification discipline.
- [arc42](ref:arc42): 13-section view structure (EE-406).
- [TLA+](ref:tla-plus): Formal verification of the R5 version-pinning protocol in `VersionPin.tla`.

## Decisions

| Decision | Summary |
|---|---|
| 2026-12-15 03:30Z (Torian) | Every Effect module sits behind a Naive port with `effect@4.2.1` pinned; `HttpApi` is the HTTP door contract; `effect/crypto` owns signing and hashing; `ExecutionPlan` owns Model port fallback; `LayerMap`/`RcMap` own per-business services; keep Next.js + shadcn with Effect `reactivity` (`Atom`) rather than Effect `ui`. |
| 2026-12-15 07:33Z (Torian) | The box lives only on the Naive platform, never on the user's disk; `eventlog` is not used. |
| EE-342 | Passkey signatures are WebAuthn assertions verified in front of `effect/crypto` `Signature` with DER-to-raw and COSE-to-SEC1 conversion. |
| Proposed EE (for Torian) | Rename `packages/naive/src/platform/clock.ts` out of the `platform/` code folder so the folder name does not collide with "the Naive platform". |
| Proposed EE (for Torian) | Set an explicit per-queue depth cap checked before `PersistedQueue.offer` because `PersistedQueue` has no built-in size limit. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table) for this view. Effect facts checked against the vendored effect@4.2.1.

| # | State | Answer |
|---|---|---|
| 1 | answered | a pin bump passes a replay of recorded journals, runs the `Migrator` first and keys caches by the Effect version ([Moving the Effect pin](#moving-the-effect-pin-r5), model [VersionPin](../B1-levels-0-to-6/models/version-pin/VersionPin.tla)) |
| 2 | answered | a `Cache` key holds the record version, a settings write invalidates the business's `LayerMap` entry, and a judge answer is keyed by input, prompt version and model ([module families](#the-module-families-0327z-decided-0330z)) |
| 3 | answered | `reactivity` re-derives along `record:` imports that the one cycle check keeps acyclic ([module families](#the-module-families-0327z-decided-0330z), [D1](../D1-the-levels-in-effect/README.md) Bounds) |
| 4 | answered | a missing setting or secret fails only that business's layer with `ConfigMissing` ([module families](#the-module-families-0327z-decided-0330z), `Config` row) |
| 5 | answered | every outgoing `http` call races a deadline, and a timeout counts as a failure for the `CircuitBreaker` ([B15 8.6](../B15-programs/README.md#86-every-outside-call-has-a-deadline)) |
| 6 | answered | an inbound interaction or webhook is an act keyed by the platform's event id, and a send carries its send id to the provider ([module families](#the-module-families-0327z-decided-0330z), `chat` row) |
| 7 | answered | `Schema` decodes every record, tool, decision and message; `Signature` and `Digest` catch a forged act and a broken chain ([module families](#the-module-families-0327z-decided-0330z)) |
| 8 | answered | `RateLimiter` and `CircuitBreaker` on providers and connectors, `Semaphore` for local limits, a queue's depth checked before `offer` ([module families](#the-module-families-0327z-decided-0330z)); money budgets are [D1](../D1-the-levels-in-effect/README.md) Bounds |
| 9 | answered | sends go through the founder's connection, and secrets are `Redacted` and never printed ([module families](#the-module-families-0327z-decided-0330z)); telemetry redaction is [D9](../D9-observability/README.md) section 4 |
| 10 | answered | one set of services per business from `LayerMap`; one instance runs `PersistedQueue.layerCleanup` ([module families](#the-module-families-0327z-decided-0330z)) |
| 11 | answered | a business's services are released only when idle, and `RcMap` keeps an entry while a scope holds it ([module families](#the-module-families-0327z-decided-0330z)) |
| 12 | answered | `Signature` verifies Ed25519 and ES256 behind the WebAuthn verifier, which runs the full level 3 assertion check ([module families](#the-module-families-0327z-decided-0330z), `crypto` row; [B12 section 8](../B12-authority-and-threat-model/README.md#55-keys-enrolment-verification-and-recovery), EE-342) |

## Open work

1. **WebAuthn verifier in front of `effect/crypto` `Signature`:** Build the level 3 assertion verifier (clientData JSON checks, `rpIdHash`, UP/UV flags, DER-to-raw `r||s`, COSE-to-SEC1 uncompressed key conversion).
2. **Effect pin-bump replay and migration gate (R5):** Build the CI replay check over recorded workflow journals and model fixtures, enforce `sql` `Migrator` before shard acquisition, and include the Effect version in `PersistedCache` and derived cache keys.
3. **Replace remaining raw environment reads with `Config` and `Redacted`:** Wire per-business `LayerMap` construction so missing settings return `ConfigMissing` -> `Refused` without affecting other businesses, plus timeline-driven `LayerMap.invalidate`.
4. **Record variant schemas:** Adopt `Model` and `VariantSchema` from `tools/repos/effect/packages/effect/src/schema` behind the Naive schema port where record variants need them.
5. **Queue depth guard and `clock.ts` folder rename:** Add the pre-`offer` depth check for `PersistedQueue`-backed queues and move `packages/naive/src/platform/clock.ts` once Torian approves the folder name.

## Folded out of this view
- 2026-12-15 gap rules (R6, R7, R10) and local fixes: the `crypto` row named Ed25519 only; it now names ES256 for passkeys and the DER and COSE conversion the vendored `Signature` needs. `PersistedQueue` has no requeue and no size limit. Added cache and `LayerMap` invalidation on a write, the `ConfigMissing` failure, dedupe of redelivered interactions and webhooks by event id, and the cycle check for `reactivity`.
- 2026-12-15 review: the `sql` row said records may live on the user's disk, and the `eventlog` row kept it for syncing a box between the user's machine and hosted. Both contradicted the 07:33Z rule (the box lives only on the Naive platform) and are corrected. `eventlog` is not used.
- 2026-12-15 review: the `persistence` row said `PersistedQueue` is not used. `DurableQueue` runs on it (`workflow/DurableQueue.ts`), so the row says "not used directly".
- 2026-12-15 review: the count of raw environment reads moved to the assessments.
- The http-api and crypto rows' pushbacks are replaced by the 03:30Z decisions they led to; ExecutionPlan and LayerMap rows marked decided.
- Added the 03:30Z rule: every module behind a Naive port, version pinned.
- `platform/clock.ts` written as the code folder's full path, since "platform" there is a folder name, not the Naive platform.
- "Section 24" and "section on documents" replaced by view links.
- Sibling page in this folder: [runtime-views.md](runtime-views.md) (additional runtime view moved word for word to stay under 32 KB).
