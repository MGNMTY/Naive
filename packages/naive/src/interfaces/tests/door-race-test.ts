#!/usr/bin/env node
// Two people moving one connection, worker or permission record at once, through the router's own write (EE-310,
// EE-235, EE-308). These three have a door of their own in the router, beside the one record-race-test.ts holds for
// every record type with a transitions block. The rule is the same: a move is made only from the state it was judged
// from, so what a person ended, revoked or replaced stays so. A signing key is not here, because the router holds the
// identity lock from its read of the keys to its write.
//
//   node packages/naive/src/interfaces/tests/door-race-test.ts

import { copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { draft } from "../../engine/generators/connection.ts";
import { business, claims, moved, type Rec } from "./moving-records.ts";

const { expect, end } = claims();
type Business = ReturnType<typeof business>;

/** One write is stopped after it was judged, another ends the record, and the first goes on. */
async function ends(b: Business, name: string, rec: (status: string, over?: object) => Rec, late: Rec, last: string): Promise<void> {
  const stopped = await b.stopped(late);
  const ended = await b.write(rec(last));
  const answer = await stopped.go();
  expect(`${name}: it stays ${last} when a write judged before that lands after it`, ended.ok && b.stored(late.id)?.status === last, { ended, answer, stored: b.stored(late.id) });
  expect(`${name}: the write that came late is told the record changed`, moved(answer), answer);
  const again = await b.write(late);
  expect(`${name}: asked again, it is refused by the table`, !again.ok && !moved(again) && b.stored(late.id)?.status === last, again);
}

const connections = business("it/connections");
const workers = business("operations/workers");
const permissions = business("it/permissions");
try {
  const made = draft({ id: "mailer", cluster: "messaging-delivery", system: "the email provider", access: { reads: [{ what: "delivery status", scope: "messages:read" }], writes: [] },
    external_id: { field: "message_id" }, idempotency: { key: "request id", retries: { max: 3 }, reconciliation: { compares: "messages sent" } },
    exit: { deletion: "delete the contacts", export: "export the contacts", disconnect: "revoke the key" }, failure: { stale: [], blocks: ["product email"], degrades: [] } });
  if (!made.ok || !made.draft) throw new Error(`the connection does not match its schema: ${JSON.stringify(made.errors)}`);
  const mailer = made.draft as Rec;
  const connection = (status: string, over: object = {}): Rec => ({ ...mailer, status, ...over });
  for (const s of ["declared", "connected"]) expect(`connection: a person writes it ${s}`, (await connections.write(connection(s))).ok);
  await ends(connections, "connection", connection, connection("connected", { note: "the key was rotated" }), "revoked");

  const worker = (status: string, over: object = {}): Rec => ({ id: "finance-worker-1", role: "finance-agent", mode: "durable", level: 2, sponsor: "founder", writes: ["finance/budget/*"],
    started_at: "2026-10-01T13:00:00Z", status, deployed_by: "founder", ...(status === "proposed" ? {} : { activated_by: "founder", activated_at: "2026-10-01T13:05:00Z" }), ...(status === "ended" ? { ended_by: "founder", ended_at: "2026-10-02T13:00:00Z" } : {}), ...over });
  for (const s of ["proposed", "active"]) { const r = await workers.write(worker(s)); expect(`worker: a person writes it ${s}`, r.ok, r); }
  await ends(workers, "worker", worker, worker("suspended"), "ended");

  mkdirSync(join(permissions.dir, "governance"), { recursive: true });
  copyFileSync(new URL("../../../template/governance/delegation.json", import.meta.url).pathname, join(permissions.dir, "governance/delegation.json"));
  const permission = (status: string, over: object = {}): Rec => ({ id: "finance-agent", role: "finance-agent", status, writes: ["finance/budget/*", "decisions/*"],
    ...(status === "drafted" ? {} : { activated_by: "founder", activated_at: "2026-12-07" }), ...over });
  for (const s of ["drafted", "active"]) { const r = await permissions.write(permission(s)); expect(`permission: a person writes it ${s}`, r.ok, r); }
  await ends(permissions, "permission", permission, permission("active", { writes: ["finance/budget/*"] }), "superseded");
} finally {
  for (const b of [connections, workers, permissions]) b.end();
}
end();
