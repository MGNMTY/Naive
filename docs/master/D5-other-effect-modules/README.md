# D5 Other Effect modules

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding to the Effect platform |
| Layer (MOF) | Binding (realizes M2 and M1 on a platform) |
| Platform (MDA, relative) | Specific to the Effect platform (effect@4.2.1, vendored and pinned; every module used behind a Naive port) |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | inspection (Torian verified 03:30Z) |
| Evidence | none yet |
| Encoded as schema | no |
| Implemented | no |
| Sources | 25 3d. Remaining module families (03:27Z) |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

**Binds:** [B4](../B4-output-types-and-derivation/README.md) (Schema, reactivity), [B9](../B9-documents-and-snapshots/README.md) (diffs, rendering), [B10](../B10-wiring-hand-off-and-resource-lifetime/README.md) (Graph), C5 (chat channels), signed acts (crypto).

Rule (decided 03:30Z): every Effect module is used behind a Naive port, with the version pinned, because every module here is marked unstable at 4.2.1.

## The module families (03:27Z, decided 03:30Z)

| Family | Naive use | Rule or note |
|---|---|---|
| Core: `Schema` | Every record type module, tool, decision and message | Canonical since the 12-14 flip; JSON Schema generated. `schema/Model` and `VariantSchema` for record variants (not built); `SchemaAOTCompiler` only if decoding is measured slow. |
| Core: `Config`, `Redacted` | All settings and secrets | Replaces raw environment reads (203 at naive main `c45ceaf`, 2026-12-14). Secrets are never printed. A setting or secret missing for one business fails only that business's layer, with a tagged `ConfigMissing` that the door returns as `Refused` naming the setting, so the business sees a missing connection and other businesses run on; nothing falls back to a default secret. |
| Core: `Clock`, `DateTime`, `Cron`, `Schedule` | Business time, due dates, engagement spacing | Business time only through `packages/naive/src/platform/clock.ts` (a code folder named platform; its rename is a separate decision); Schedule stored as config data. `testing/TestClock` in every time test. |
| Core: `ExecutionPlan` | The Model port | Ordered fallback across providers with attempts and retry schedules (packages/ai/*). Decided 03:30Z. |
| Core: `LayerMap`, `RcMap` | One set of services per business, keyed by business id | Built on first use, released when idle; the hosted multi-business runtime. Decided 03:30Z. A write to a business's settings or connections invalidates its entry (`LayerMap.invalidate`) from a timeline subscriber, so the next call builds it from the new settings. |
| Core: `Graph` | Wiring order, cycle checks | [D1](../D1-the-levels-in-effect/README.md), [B10](../B10-wiring-hand-off-and-resource-lifetime/README.md). |
| Core: `Stream`, `PubSub` | Timeline subscribers, AG-UI and SSE streams | |
| Core: `JsonPatch`, `TextDiff` | Proposals as diffs to a record; reworded document passages | [B9](../B9-documents-and-snapshots/README.md). |
| Core: `PrimaryKey`, `Request`/`RequestResolver`, `Cache`, `Semaphore` | Act ids, batched reads, caches, local limits | A `Cache` entry built from a record has the record's version (its timeline seq) in its key, so a write makes a new key and a stale entry is never read. |
| `rpc` | Internal protocols only (entities, workers); `OpenRpc` for their docs | Outside doors stay MCP and HTTP. |
| `http-api` | The HTTP door; `OpenApi` generated | Decided 03:30Z: `HttpApi` is the HTTP contract (reverses the 12-14 audit, whose blocker, JSON Schema canonical, went with the 07:18Z flip). |
| `http` | Outgoing calls (sync, connectors), `ProblemDetails` errors, `HttpTraceContext` | |
| `sql` + `sqlite-node` / `pg` | Engine journal, cluster storage, indexes (library index) | Records live in the hosted box on the Naive platform, never on the user's disk (decided 2026-12-15 07:33Z). SQL holds runtime state and indexes. `Migrator` for its tables. |
| `persistence` | `CircuitBreaker` + `RateLimiter` on providers and connectors; `PersistedCache` for judge answers; `UserDirectories` | A cached judge answer is keyed by input, prompt version and model. `PersistedQueue` is not used directly. Work queues are `DurableQueue` in workflows, which runs on `PersistedQueue`, so one instance runs `PersistedQueue.layerCleanup`. `PersistedQueue` offers only `offer`, `take` and `cleanup`: it has no requeue and no size limit, so a dead letter is never revived ([D1](../D1-the-levels-in-effect/README.md)) and a step checks a queue's depth in code before it offers. |
| `eventlog` | Not used | It is not the timeline (single writer, hash chain, signed acts). The sync use it was kept for is gone, because the box lives only on the Naive platform (2026-12-15 07:33Z). |
| `crypto` | `Signature` for signed acts: Ed25519 for a CLI key, ECDSA P-256 (ES256) for a passkey and for a browser session key ([D10](../D10-the-web-app/README.md)); `Digest` SHA-256 for the hash chain and the act digest, `SecureRandom` UUIDv7/ULID ids, `Aead` for blobs | Decided 03:30Z: signing and hashing move to `effect/crypto` (reverses the 12-14 "keep signing" verdict). The vendored `Signature` verifies ECDSA as raw `r‖s` against an uncompressed SEC1 public key, while a WebAuthn assertion carries a DER signature and a COSE key, so the passkey path converts both before the call. A passkey's signature is a WebAuthn assertion, so a Naive WebAuthn verifier sits in front of `Signature`: it checks the client data (type, challenge equal to the digest it signs, origin), the rpId hash and the user present and user verified flags, turns the DER signature into raw r and s, and verifies over the authenticator data and the SHA-256 of the client data (EE-342, [B12 section 8](../B12-authority-and-threat-model/README.md#55-keys-enrolment-verification-and-recovery)). Not built: the WebAuthn verifier. |
| `jose` | `Jwt` worker tokens and API gate tokens | |
| `encoding` | `Yaml` (skills, frontmatter), `Csv` (bank imports), `Xml` (XBRL, filings), `Ndjson` (timeline export), `Zip`/`Tar` (data room export), `Sse` | |
| `observability` | `Otlp` traces, logs, metrics; with ai `Telemetry` gen_ai spans | |
| `process` | `ChildProcess` under `NaiveProcess` | |
| `reactivity` | Derived records re-derive when a source is written (12-14 decision, [B4](../B4-output-types-and-derivation/README.md)) | Process-local only; across processes the timeline event triggers it. `Atom` for web app state. The `record:` imports it re-derives along must have no cycle, refused by the one `Graph.isAcyclic` check ([D1](../D1-the-levels-in-effect/README.md), Bounds). |
| `chat` (+ packages/chat) | Channel adapters (Slack, Teams, Telegram, WhatsApp, Discord); `ChatInteraction` buttons = statechart events | Sends go through the founder's connection, never contact details in the box ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md), [C5](../C5-channels-activities-conversations-identity-and-con/README.md)). Outside platforms redeliver an interaction or webhook they think timed out, so each one becomes an act whose id is the platform's event id, the `Business` entity's `PrimaryKey` ([D4](../D4-durability-cluster-and-workers/README.md)), and a redelivery gets the stored reply. Each send carries its send id as the provider's idempotency key where the provider has one ([D4](../D4-durability-cluster-and-workers/README.md), timed send). |
| `cli` | The `naive` CLI; `CommandSpec` docs, `Completions` | |
| `graphql`, `protobuf` | Only when an outside system needs them | |
| `devtools`, `socket`, `net` | Dev and transport plumbing | |
| `ui` (Effect UI, Elm-style components) | Not used | DECIDED 03:30Z: keep Next.js + shadcn; Effect `reactivity` (Atom) for state underneath. |

## Moving the Effect pin (R5)

The version rule is in [B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5). The Effect pin is a version too: workflow journals, cluster `MessageStorage` rows and `PersistedQueue` items written by one Effect version are replayed and decoded by the next, and every module here is `@stability unstable`. Sketch, not built:

1. A pin bump is its own pull request (repository rule), and the vendored source moves with it (`packages/daedalus/scripts/vendored.ts`).
2. It passes a replay test: the recorded journals and model fixtures of runs ([B15 8.4](../B15-programs/README.md#84-the-other-rules) rule 6) replay under the new version with the same results. A replay that differs blocks the bump.
3. The `sql` `Migrator` runs the cluster and queue table migrations of the new version before any runner on it takes a shard.
4. Caches built by Effect code (`PersistedCache`, and the derived cache of [B4](../B4-output-types-and-derivation/README.md)) hold the Effect version in their key, so a bump recomputes rather than reads an entry the old version wrote.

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

## Folded out of this view
- 2026-12-15 gap rules (R6, R7, R10) and local fixes: the `crypto` row named Ed25519 only; it now names ES256 for passkeys and the DER and COSE conversion the vendored `Signature` needs. `PersistedQueue` has no requeue and no size limit. Added cache and `LayerMap` invalidation on a write, the `ConfigMissing` failure, dedupe of redelivered interactions and webhooks by event id, and the cycle check for `reactivity`.
- 2026-12-15 review: the `sql` row said records may live on the user's disk, and the `eventlog` row kept it for syncing a box between the user's machine and hosted. Both contradicted the 07:33Z rule (the box lives only on the Naive platform) and are corrected. `eventlog` is not used.
- 2026-12-15 review: the `persistence` row said `PersistedQueue` is not used. `DurableQueue` runs on it (`workflow/DurableQueue.ts`), so the row says "not used directly".
- 2026-12-15 review: the count of raw environment reads moved to the assessments.
- The http-api and crypto rows' pushbacks are replaced by the 03:30Z decisions they led to; ExecutionPlan and LayerMap rows marked decided.
- Added the 03:30Z rule: every module behind a Naive port, version pinned.
- `platform/clock.ts` written as the code folder's full path, since "platform" there is a folder name, not the Naive platform.
- "Section 24" and "section on documents" replaced by view links.
