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
| Core: `Config`, `Redacted` | All settings and secrets | Replaces raw environment reads (count in [assessments](../outside-the-design/assessments.md)). Secrets are never printed. |
| Core: `Clock`, `DateTime`, `Cron`, `Schedule` | Business time, due dates, engagement spacing | Business time only through `packages/naive/src/platform/clock.ts` (a code folder named platform; its rename is a separate decision); Schedule stored as config data. `testing/TestClock` in every time test. |
| Core: `ExecutionPlan` | The Model port | Ordered fallback across providers with attempts and retry schedules (packages/ai/*). Decided 03:30Z. |
| Core: `LayerMap`, `RcMap` | One set of services per business, keyed by business id | Built on first use, released when idle; the hosted multi-business runtime. Decided 03:30Z. |
| Core: `Graph` | Wiring order, cycle checks | [D1](../D1-the-levels-in-effect/README.md), [B10](../B10-wiring-hand-off-and-resource-lifetime/README.md). |
| Core: `Stream`, `PubSub` | Timeline subscribers, AG-UI and SSE streams | |
| Core: `JsonPatch`, `TextDiff` | Proposals as diffs to a record; reworded document passages | [B9](../B9-documents-and-snapshots/README.md). |
| Core: `PrimaryKey`, `Request`/`RequestResolver`, `Cache`, `Semaphore` | Act ids, batched reads, caches, local limits | |
| `rpc` | Internal protocols only (entities, workers); `OpenRpc` for their docs | Outside doors stay MCP and HTTP. |
| `http-api` | The HTTP door; `OpenApi` generated | Decided 03:30Z: `HttpApi` is the HTTP contract (reverses the 12-14 audit, whose blocker, JSON Schema canonical, went with the 07:18Z flip). |
| `http` | Outgoing calls (sync, connectors), `ProblemDetails` errors, `HttpTraceContext` | |
| `sql` + `sqlite-node` / `pg` | Engine journal, cluster storage, indexes (library index) | Records live in the hosted box on the Naive platform, never on the user's disk (decided 2026-12-15 07:33Z). SQL holds runtime state and indexes. `Migrator` for its tables. |
| `persistence` | `CircuitBreaker` + `RateLimiter` on providers and connectors; `PersistedCache` for judge answers; `UserDirectories` | A cached judge answer is keyed by input, prompt version and model. `PersistedQueue` is not used directly. Work queues are `DurableQueue` in workflows, which runs on `PersistedQueue`, so one instance runs `PersistedQueue.layerCleanup`. |
| `eventlog` | Not used | It is not the timeline (single writer, hash chain, signed acts). The sync use it was kept for is gone, because the box lives only on the Naive platform (2026-12-15 07:33Z). |
| `crypto` | `Signature` for signed acts: Ed25519 for CLI keys, ECDSA P-256 (ES256) for passkeys and for browser session keys; `Digest` SHA-256 for the hash chain and the act digest; `SecureRandom` UUIDv7/ULID ids; `Aead` for blobs | Decided 03:30Z: signing and hashing move to `effect/crypto` (reverses the 12-14 "keep signing" verdict). A passkey's signature is a WebAuthn assertion, so a Naive WebAuthn verifier sits in front of `Signature`: it checks the client data (type, challenge equal to the digest it signs, origin), the rpId hash and the user present and user verified flags, turns the DER signature into raw r and s, and verifies over the authenticator data and the SHA-256 of the client data (EE-342, [B12 section 8](../B12-authority-and-threat-model/README.md#8-keys-enrolment-verification-and-recovery)). Not built: the WebAuthn verifier. |
| `jose` | `Jwt` worker tokens and API gate tokens | |
| `encoding` | `Yaml` (skills, frontmatter), `Csv` (bank imports), `Xml` (XBRL, filings), `Ndjson` (timeline export), `Zip`/`Tar` (data room export), `Sse` | |
| `observability` | `Otlp` traces, logs, metrics; with ai `Telemetry` gen_ai spans | |
| `process` | `ChildProcess` under `NaiveProcess` | |
| `reactivity` | Derived records re-derive when a source is written (12-14 decision, [B4](../B4-output-types-and-derivation/README.md)) | Process-local only; across processes the timeline event triggers it. `Atom` for web app state. |
| `chat` (+ packages/chat) | Channel adapters (Slack, Teams, Telegram, WhatsApp, Discord); `ChatInteraction` buttons = statechart events | Sends go through the founder's connection, never contact details in the box ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md), [C5](../C5-channels-activities-conversations-identity-and-con/README.md)). |
| `cli` | The `naive` CLI; `CommandSpec` docs, `Completions` | |
| `graphql`, `protobuf` | Only when an outside system needs them | |
| `devtools`, `socket`, `net` | Dev and transport plumbing | |
| `ui` (Effect UI, Elm-style components) | Not used | DECIDED 03:30Z: keep Next.js + shadcn; Effect `reactivity` (Atom) for state underneath. |

## Folded out of this view
- 2026-12-15 review: the `sql` row said records may live on the user's disk, and the `eventlog` row kept it for syncing a box between the user's machine and hosted. Both contradicted the 07:33Z rule (the box lives only on the Naive platform) and are corrected. `eventlog` is not used.
- 2026-12-15 review: the `persistence` row said `PersistedQueue` is not used. `DurableQueue` runs on it (`workflow/DurableQueue.ts`), so the row says "not used directly".
- 2026-12-15 review: the count of raw environment reads moved to the assessments.
- The http-api and crypto rows' pushbacks are replaced by the 03:30Z decisions they led to; ExecutionPlan and LayerMap rows marked decided.
- Added the 03:30Z rule: every module behind a Naive port, version pinned.
- `platform/clock.ts` written as the code folder's full path, since "platform" there is a folder name, not the Naive platform.
- "Section 24" and "section on documents" replaced by view links.
