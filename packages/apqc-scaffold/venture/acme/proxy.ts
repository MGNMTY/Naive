// proxy.ts: the record-store Layer every write goes through (conventions, decision 5). Gate 2 of 3.
// It refuses writes by a process that does not own the record or part, writes to folders that are not built,
// writes into _folders, and raw values in sensitive fields. The rules live in the engine; this file wires them in.
import { proxyLayer } from "@naive/engine/effect/proxy.ts"
import type { ProxyModule } from "@naive/engine/effect/conventions.ts"

export default proxyLayer satisfies ProxyModule
