# D5 Runtime Views

Up: [D5 Other Effect modules](README.md)

### 2. WebAuthn passkey act verification and inbound chat webhook deduplication

1. **Passkey verification:** A browser submits a WebAuthn assertion (DER-encoded ECDSA P-256 signature + COSE public key). The Naive WebAuthn verifier checks client data (`type`, `challenge` equal to the act digest, `origin`), `rpIdHash`, and user-present/user-verified flags, converts the DER signature to raw `r||s` and the COSE key to an uncompressed SEC1 key, and calls `effect/crypto` `Signature` over `authenticatorData || SHA-256(clientDataJSON)`.
2. **Inbound chat interaction or webhook:** A channel adapter (`tools/repos/effect/packages/chat`) receives a button click or webhook carrying the external platform's event id. The adapter submits an act whose id is that event id, which is the `Business` entity's `PrimaryKey` ([D4](../D4-durability-cluster-and-workers/README.md)). A timed-out redelivery hits the same `PrimaryKey` and receives the stored reply without executing twice.

### 3. Effect pin bump rollout (R5)

1. A dedicated pull request updates `effect` in `package.json` and moves `tools/repos/effect` via `packages/daedalus/scripts/vendored.ts`.
2. CI replays recorded workflow journals and model fixtures under the new Effect version; any divergence blocks the pull request.
3. Before any runner on the new version acquires a cluster shard, `sql` `Migrator` applies cluster and queue schema migrations.
4. `PersistedCache` and derived caches embed the Effect version in their keys, forcing recomputation rather than decoding old-version entries.
