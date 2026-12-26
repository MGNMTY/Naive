#!/usr/bin/env node
// A connection's lifecycle through the router (EE-310, EE-300) on a venture made with init-venture: the it function's
// agent declares a connection, cannot connect it, and a person does; calls failing are the system's, so neither
// writes `failing` by hand; a revoked connection stays revoked for a person too; and check-connections passes on
// what the door wrote.
//
//   node packages/naive/src/interfaces/tests/connection-door-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { blobRel } from "../../core/blobs.ts";
import { batch } from "../../router/context.ts";
import { call } from "../../router/router.ts";
import { draft } from "../../engine/generators/connection.ts";
import type { Connection } from "../../records/types/records.d.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 600)}`}`); if (!ok) failed++; };
const src = new URL("../../", import.meta.url).pathname;
const ws = mkdtempSync(join(tmpdir(), "connection-door-"));
const dir = join(ws, "v");

const env = (): NodeJS.ProcessEnv => {
  const e: NodeJS.ProcessEnv = { ...process.env };
  for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(e, k);
  return e;
};

const made = draft({
  id: "mailer", cluster: "messaging-delivery", system: "the venture's email provider",
  access: { reads: [{ what: "delivery status", scope: "messages:read" }], writes: [] },
  external_id: { field: "message_id" },
  idempotency: { key: "request id", retries: { max: 3 }, reconciliation: { compares: "messages sent against the outbox" } },
  exit: { deletion: "delete contacts on request", export: "export contacts as CSV", disconnect: "revoke the key" },
  failure: { stale: [], blocks: ["sending product email"], degrades: [] },
  endpoints: [{ host: "api.example.com", port: 443, protocol: "https" }],
});
if (!made.ok || !made.draft) throw new Error(`the connection fixture does not validate: ${JSON.stringify(made.errors)}`);
const base = made.draft as Connection;

type Result = { ok: boolean; error?: string; gate_rule?: string };
const write = (input: unknown, agent?: string): Promise<Result> =>
  call({ venture: "v", workspace: ws, route: "it/connections/mailer", action: "write", ...(agent ? { actor_id: agent } : { actor: "person" as const }), input }) as Promise<Result>;
const stored = (): Connection => JSON.parse(readFileSync(join(dir, "it/connections/mailer.json"), "utf8")) as Connection;

try {
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "v"], { encoding: "utf8", env: env() });
  expect("init-venture makes the venture", init.status === 0, init.stderr);
  writeFileSync(join(dir, "people/people.json"), JSON.stringify({ venture: "v", mode: "solo", people: [{ id: "founder", name: "Torian", role: "founder" }] }, null, 2));

  expect("the generator's draft is declared, so a new connection names the state nothing fills yet", base.status === "declared", base.status);
  const born = await write(base, "it-agent");
  expect("the it function's agent declares a connection", born.ok === true, born);
  expect("the record says declared", stored().status === "declared", stored().status);

  const agentConnects = await write({ ...base, status: "connected" }, "it-agent");
  expect("an agent connecting it is refused, naming the person's write and the secret store",
    agentConnects.ok === false && /only a person connects a tool for connection mailer/.test(agentConnects.error ?? "")
    && /the credential stays in the host's secret store/.test(agentConnects.error ?? "") && agentConnects.gate_rule === "connection-lifecycle", agentConnects);
  expect("the refusal wrote nothing", stored().status === "declared", stored().status);

  const agentFails = await write({ ...base, status: "failing" }, "it-agent");
  expect("nobody writes failing from declared: it is reached only from connected, when calls fail",
    agentFails.ok === false && /a connection does not go from declared to failing/.test(agentFails.error ?? ""), agentFails);

  const connected = await write({ ...base, status: "connected" });
  expect("a person connects it", connected.ok === true && stored().status === "connected", connected);

  const noted = await write({ ...base, status: "connected", note: "the key is in the host's secret store" }, "it-agent");
  expect("an agent edits the contract of a connected connection, because the status did not move", noted.ok === true && stored().note === "the key is in the host's secret store", noted);

  const agentRevokes = await write({ ...base, status: "revoked" }, "it-agent");
  expect("an agent revoking it is refused", agentRevokes.ok === false && /only a person revokes connection mailer/.test(agentRevokes.error ?? ""), agentRevokes);
  const revoked = await write({ ...base, status: "revoked" });
  expect("a person revokes it", revoked.ok === true && stored().status === "revoked", revoked);

  const again = await write({ ...base, status: "connected" });
  expect("a revoked connection stays revoked, for a person too", again.ok === false && /was revoked and stays revoked: declare a new connection/.test(again.error ?? ""), again);

  const check = spawnSync(process.execPath, [join(src, "checks/check-connections.ts"), dir], { encoding: "utf8", env: env() });
  expect("check-connections passes on what the door wrote, and counts the connected ones", check.status === 0 && /1 connections in 1 ventures/.test(check.stdout + check.stderr), check.stdout + check.stderr);

  // ConnectOnlyByPerson (Connection.tla). No outside service is called: api.example.com stands in for the tool, so these
  // cases hold Naive's own record and door to the rule and say nothing about a real sign-in.
  const file = join(dir, "it/connections/calendar.json");
  const calendar = { ...base, id: "calendar" };
  const send = (status: string, over: Record<string, unknown>, id = "calendar"): Promise<Result> =>
    call({ venture: "v", workspace: ws, route: `it/connections/${id}`, action: "write", input: { ...calendar, id, status }, ...over }) as Promise<Result>;
  const now = (): string => (JSON.parse(readFileSync(file, "utf8")) as Connection).status ?? "declared";
  await send("declared", { actor_id: "it-agent" });
  const refusal = /only a person connects a tool for connection calendar/;
  const listed = { route: "it/connections/calendar", action: "write", actor_id: "it-agent", input: { ...calendar, status: "connected" } };
  const others: [string, () => Promise<Result | undefined>][] = [
    ["the it agent", () => send("connected", { actor_id: "it-agent" })],
    ["an agent whose call says it is a program's", () => send("connected", { actor: "agent", actor_id: "it-agent", via: "program" })],
    ["an agent in a batch", async () => (await batch({ venture: "v", workspace: ws, via: "cli", calls: [listed] }) as { result: Result[] }).result[0]],
  ];
  for (const [who, tries] of others) {
    const no = await tries();
    expect(`ConnectOnlyByPerson, with a stand-in for the tool: ${who} is refused, and the connection stays declared`, no?.ok === false && refusal.test(no.error ?? "") && now() === "declared", no);
  }
  const posing = await send("connected", { actor: "person", provenance: { agent: { id: "it-agent" } } });
  expect("ConnectOnlyByPerson, with a stand-in for the tool: an agent that makes the call as a person is refused", posing.ok === false && now() === "declared", posing);
  const newborn = [await send("connected", { actor_id: "it-agent" }, "born"), await send("connected", { actor: "person" }, "born")];
  expect("ConnectOnlyByPerson, with a stand-in for the tool: no new connection starts connected, for an agent or a person", newborn.every((r) => !r.ok) && !existsSync(join(dir, "it/connections/born.json")), newborn);

  await Promise.all([send("connected", { actor_id: "it-agent" }), send("connected", { actor: "person" })]);
  const lines = readFileSync(join(dir, "provenance.jsonl"), "utf8").trim().split("\n")
    .map((line) => JSON.parse(line) as { entity: string; sha256: string; agent: { kind: string } }).filter((line) => line.entity === "it/connections/calendar.json");
  const connecting = lines.find((line) => (JSON.parse(readFileSync(join(dir, blobRel(line.sha256)), "utf8")) as Connection).status === "connected");
  expect("ConnectOnlyByPerson, with a stand-in for the tool: an agent and a person connect it at once, and the line that connected it is the person's", now() === "connected" && connecting?.agent.kind === "person", { now: now(), connecting });

  // Calls failed, which only the system reports, so the record is put there as the system would leave it.
  writeFileSync(file, JSON.stringify({ ...calendar, status: "failing" }, null, 2));
  const revived = await send("connected", { actor_id: "it-agent" });
  expect("ConnectOnlyByPerson, with a stand-in for the tool: an agent cannot write a failing connection back to connected", revived.ok === false && now() === "failing", revived);

  // RevokedStays: a revoke that lands between an agent's check and its write is not undone. The outside tool is a
  // stand-in here too: only Naive's own record and door run.
  const pager = { ...base, id: "pager" }, at = join(dir, "it/connections/pager.json");
  const status = (): string => (JSON.parse(readFileSync(at, "utf8")) as Connection).status ?? "declared";
  for (const s of ["declared", "connected", "revoked"]) await send(s, { actor: "person" }, "pager");
  for (const next of ["declared", "connected", "failing"]) for (const who of [{ actor: "person" }, { actor_id: "it-agent" }]) {
    const r = await send(next, who, "pager");
    expect(`RevokedStays, with a stand-in for the tool: ${who.actor_id ?? "a person"} writing ${next} on a revoked connection is refused`, !r.ok && status() === "revoked", r);
  }
  writeFileSync(at, JSON.stringify({ ...pager, status: "connected" }));
  /** One write from its own process. `before` runs whole between that process's check and its write. */
  const program = (input: unknown, who: Record<string, string>, before: string | null): string => `
    import fs from "node:fs"; import { syncBuiltinESMExports } from "node:module"; import { spawnSync } from "node:child_process";
    let done = false; const before = ${JSON.stringify(before)};
    // The moment is the first file this process touches to write the record: the lock it takes for it, or the record itself.
    const first = (f) => { if (before && !done && /it\\/connections|\\.naive\\/locks/.test(String(f))) { done = true;
      const r = spawnSync(process.execPath, ["--input-type=module", "-e", before], { encoding: "utf8" }); console.log("the revoke answers", r.stdout.trim(), r.stderr.slice(-300)); } };
    for (const name of ["writeFileSync", "openSync", "linkSync"]) { const real = fs[name]; fs[name] = (...args) => { if (name !== "openSync" || String(args[1]).includes("w")) args.slice(0, 2).forEach(first); return real(...args); }; }
    syncBuiltinESMExports();
    const { call } = await import(${JSON.stringify(join(src, "router/router.ts"))});
    const r = await call(${JSON.stringify({ venture: "v", workspace: ws, route: "it/connections/pager", action: "write", ...who, input })});
    console.log(JSON.stringify({ ok: r.ok, error: r.error }));`;
  const revoke = program({ ...pager, status: "revoked" }, { actor: "person" }, null);
  const edit = spawnSync(process.execPath, ["--input-type=module", "-e", program({ ...pager, status: "connected", note: "the key was rotated" }, { actor_id: "it-agent" }, revoke)], { encoding: "utf8", env: env() });
  expect("RevokedStays, with a stand-in for the tool: a revoke that lands while an agent's edit is being written stays revoked", /the revoke answers \{"ok":true/.test(edit.stdout) && status() === "revoked", { status: status(), out: edit.stdout, err: edit.stderr.slice(-300) });
} finally {
  rmSync(ws, { recursive: true, force: true });
}

if (failed) { console.error(`\n${failed} failed`); process.exit(1); }
console.log("\nconnection door: all passed");
