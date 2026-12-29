# A revoked connection and a sandbox that is already running

Up: [C5 Channels, activities, conversations, identity and connections](README.md)

State: built. A worker's sandbox reads the policy it was given, not the connection, so a revoke reaches it at the next sync.

## 1. Runtime view

```mermaid
sequenceDiagram
  actor P as Maya
  participant C as Connection record
  participant B as Sandbox bridge
  participant O as OpenShell
  P->>C: revoke the bank
  Note over C: connection: connected to revoked
  B->>C: sync: read which connections are connected
  B->>B: work the worker's policy out again, without the bank
  B->>B: log that a policy is on its way
  B->>O: give the running sandbox the new policy
  alt OpenShell takes it
    B->>B: log the policy's hash and its tools
  else it is refused
    B->>O: delete the sandbox, which still reaches the bank
    Note over B: the next sync that can makes a new one
  end
```

- **Where each step runs:** the record and the bridge on the Naive platform; Maya and OpenShell outside.
- **Reads and writes:** the bridge's own log holds, on the line that ends a create and on each line of a new policy, the policy's hash and the connections the sandbox may reach. The line written before a policy is given has no hash yet. A sync whose hash is the same does nothing.
- **Person decisions:** the revoke. A network rule a person allowed on that sandbox is allowed again after the new policy, unless its host is the revoked tool's.
- **Failure paths:** `CutNoRecheck.cfg`, `CutStaysOpen.cfg` and `CutLateLog.cfg` ([the model](models/plugin-setup/running-sandbox/README.md)). [`connection-revoked-test.ts`](../../../packages/naive/src/interfaces/tests/connection-revoked-test.ts) walks them over a stand-in for OpenShell, and [`openshell-real.ts`](../../../packages/naive/src/interfaces/tests/openshell-real.ts) walks the revoke over a real one, by hand.
- **A worker that is not active:** its sandbox is stopped or deleted. When OpenShell refuses the stop, the sandbox still runs, so a sync that finds a revoked tool in it deletes it, and a resume makes a new one (`cutOff` in [the bridge](../../../packages/naive/src/engine/agents/openshell-bridge.ts), tested in [`openshell-bridge-test.ts`](../../../packages/naive/src/engine/agents/openshell-bridge-test.ts)). The model has no such worker.
- **End state:** the worker still runs, or waits for a new sandbox, and nothing it runs in reaches the bank.

## 2. Model

Model: models/plugin-setup/running-sandbox/Cut.tla. Its rule is UsedOnlyWhenConnected for a sandbox, which reads the policy it was given and not the connection.

Cut.cfg holds in 66 distinct states. CutNoRecheck.cfg, CutStaysOpen.cfg and CutLateLog.cfg each break it. [The runtime view](#1-runtime-view) walks each path.

## 3. Gap table

The 12 questions of the [gap table](../README.md#gap-table), for a revoke and a sandbox that is running.

| # | State | Answer |
|---|---|---|
| 1 | answered | A new release that writes the policy differently gives it another hash, so the next sync gives every running sandbox the new policy: `settlePolicy` in [the bridge](../../../packages/naive/src/engine/agents/openshell-bridge.ts) |
| 2 | answered | The connection is what changes, and the sandbox does not read it. The sync works the policy out again: [the runtime view](#1-runtime-view) |
| 3 | answered | A person runs `naive workers sandbox sync`. The revoke does not start it, and until someone does the sandbox still reaches the tool: [the view](README.md#67-a-person-revokes-a-connection-while-a-workers-sandbox-is-running) lists that work |
| 4 | answered | A connection file that does not parse is left out, so its tool is closed. A log line that does not read stops the sync, which names the log: [the bridge](../../../packages/naive/src/engine/agents/openshell-bridge.ts) |
| 5 | answered | OpenShell refuses a policy that closes a tool: the sandbox is deleted. It refuses that too: the sync ends with an error that names the sandbox and the tools it still reaches, and the next sync tries again: `CutStaysOpen.cfg` in [the model](models/plugin-setup/running-sandbox/README.md) |
| 6 | answered | Revoked is an end state, and a sync that finds the same hash does nothing: [the runtime view](#1-runtime-view) |
| 7 | answered | Code works the policy out, and `openshell-prover`, where it is installed, holds it to the role's boundary before OpenShell gets it: [the bridge](../../../packages/naive/src/engine/agents/openshell-bridge.ts) |
| 8 | answered | At most one new policy or one new sandbox for a worker in a sync, and no model call: `settlePolicy` in [the bridge](../../../packages/naive/src/engine/agents/openshell-bridge.ts) |
| 9 | not applicable | The revoke sends nothing out. What the worker sent through the tool before the sync stays sent |
| 10 | answered | One sync runs at a time in a business, and a second one waits: [the sandbox sync model](../D4-durability-cluster-and-workers/models/sandbox-sync/README.md) |
| 11 | answered | A sync killed after OpenShell took a policy leaves a log line that asks for it again: `CutLateLog.cfg` in [the model](models/plugin-setup/running-sandbox/README.md) |
| 12 | answered | A person revokes, and code decides what the sandbox may still reach: [the runtime view](#1-runtime-view) |
