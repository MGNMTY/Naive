// The connection's rule UsedOnlyWhenConnected (Connection.tla) for a sandbox that is already running: once a person
// revokes a connection and the bridge syncs, no running sandbox reaches it, whatever the host answers. OpenShell and
// the outside tools are stand-ins here, so this proves the bridge and not a real OpenShell. The stand-in for OpenShell
// is openshell-for-tests.ts, which refuses a command its documentation does not have.
// Run: node packages/naive/src/interfaces/tests/connection-revoked-test.ts
import { spawnSync } from "node:child_process";
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { runPromise, runSync } from "../../core/effect/run.ts";
import { clearHooks, registerHook } from "../../core/runtime.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { openShellAgent, RULES_LOG, SANDBOX_LOG, sandboxOf, syncSandboxes, type SyncOptions } from "../../engine/agents/openshell-bridge.ts";
import { boxes, openshell, putBox } from "../../engine/agents/openshell-for-tests.ts";
import { deploy, move } from "../../engine/agents/workers.ts";
import { draft } from "../../engine/generators/connection.ts";
import { call } from "../../router/router.ts";

const src = fileURLToPath(new URL("../../", import.meta.url));
let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 700)}`}`); if (!ok) failed++; };
for (const key of ["MENTURA_READS_AS_OF", "MENTURA_ACTOR_ID", "MENTURA_ACTOR", "MENTURA_MODEL", "NAIVE_RUNTIME"]) delete process.env[key];
const made: string[] = [];

/** One business with a connected bank and a running finance worker, and a host that keeps each live sandbox's policy. */
const business = async (hosted = false) => {
  const ws = mkdtempSync(join(tmpdir(), "connection-revoked-")), dir = join(ws, "ventures/lab");
  made.push(ws);
  const at = join(ws, "host");
  const commands: string[] = [];
  const host = { refuses: "", proverSays: 0 };
  const run = (args: readonly string[]) => {
    const said = args.slice(0, 2).join(" ");
    commands.push(args.join(" "));
    // A create the host fails halfway has made the sandbox.
    if (said === host.refuses.replace(" halfway", "")) { if (host.refuses.endsWith("halfway")) openshell(at, args); return { status: 1, stdout: "", stderr: "the host is busy" }; }
    return openshell(at, args);
  };
  /** The policy of each sandbox that runs, by its name. */
  const live = (): Map<string, string> => new Map(Object.entries(boxes(at)).filter(([, box]) => box.phase === "Ready").map(([name, box]) => [name, box.policy]));
  const only = (): string => { const names = [...live().keys()]; return names.length === 1 ? names[0] ?? "" : `${names.length} sandboxes`; };
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "lab", "--type", "software-startup"], { encoding: "utf8", env: { ...process.env, MENTURA_WORKSPACE: ws } });
  if (init.status !== 0) throw new Error(init.stderr);
  const connection = (id: string, at: string): Record<string, unknown> => draft({ id, cluster: "money-and-books", system: `the ${id}`, access: { reads: [{ what: "statements", scope: "accounts:read" }], writes: [] },
    external_id: { field: "id" }, idempotency: { key: "request id", retries: { max: 3 }, reconciliation: { compares: "statements" } },
    exit: { deletion: "d", export: "e", disconnect: "revoke the key" }, failure: { stale: [], blocks: ["the books"], degrades: [] }, endpoints: [{ host: at, port: 443, protocol: "https" }] }).draft as unknown as Record<string, unknown>;
  const write = async (id: string, at: string, status: string): Promise<void> => {
    const r = await call({ venture: "lab", workspace: ws, route: `it/connections/${id}`, action: "write", actor: "person", input: { ...connection(id, at), status } });
    if (!r.ok) throw new Error(JSON.stringify(r));
  };
  const connect = async (id: string, at: string): Promise<void> => { await write(id, at, "declared"); await write(id, at, "connected"); };
  mkdirSync(ventureFile(dir, "it/connections"), { recursive: true });
  await connect("bank", "api.bank.test");
  const w = runSync(deploy(dir, { role: "finance-agent", by: "finance-agent", sponsor: "Ana", task: "Keep the books.", writes: ["finance/budget/*"] }));
  runSync(move(dir, w.id, { event: "activate", by: "Ana" }));
  const opts: SyncOptions = { api: { host: "api.naive.test", port: 443 }, ...(hosted ? {} : { run }), prover: () => ({ status: host.proverSays, stdout: "", stderr: host.proverSays ? "outside the boundary" : "" }) };
  const sync = (more: Partial<SyncOptions> = {}) => runPromise(syncSandboxes(dir, { ...opts, ...more }));
  return { dir, at, live, only, commands, host, run, connect, revoke: (id = "bank", at = "api.bank.test") => write(id, at, "revoked"), sync, worker: w.id,
    reaches: (at: string) => [...live().values()].some((p) => p.includes(at)), log: ventureFile(dir, SANDBOX_LOG) };
};

try {
  {
    const b = await business();
    const first = await b.sync();
    const box = b.only();
    expect("UsedOnlyWhenConnected: a running worker's sandbox reaches the connected bank, with the bank's provider", b.live().get(box)?.includes("api.bank.test") === true && boxes(b.at)[box]?.providers.join() === "naive-api,bank", { first, commands: b.commands });
    await b.revoke();
    const dry = await b.sync({ dryRun: true });
    expect("a dry run names the change and makes none", dry.pending.map((p) => p.action).join() === "policy" && b.reaches("api.bank.test"), dry);
    const before = b.commands.length, second = await b.sync();
    expect("UsedOnlyWhenConnected: once a person revokes the bank and the bridge syncs, no running sandbox reaches it", second.ok && b.only() === box && !b.reaches("api.bank.test") && boxes(b.at)[box]?.providers.join() === "naive-api", { second, commandsAfterRevoke: b.commands.slice(before) });
    const settled = b.commands.length, third = await b.sync();
    expect("a rerun of sync does nothing", third.ok && third.applied.length === 0 && b.commands.length === settled, { third, commands: b.commands.slice(settled) });
    await b.connect("ledger", "api.ledger.test");
    const fourth = await b.sync();
    expect("a tool a person connects later is reached by the same sandbox", fourth.ok && b.only() === box && b.live().get(box)?.includes("api.ledger.test") === true && boxes(b.at)[box]?.providers.join() === "naive-api,ledger", { fourth, live: [...b.live().keys()] });
  }
  {
    const b = await business();
    await b.sync();
    const box = b.only();
    b.host.refuses = "policy set";
    await b.connect("ledger", "api.ledger.test");
    const wider = await b.sync();
    expect("a host that refuses a wider policy leaves the sandbox running and says so", !wider.ok && b.only() === box && b.reaches("api.bank.test"), { wider, live: [...b.live().keys()] });
    await b.revoke();
    const cut = await b.sync();
    expect("UsedOnlyWhenConnected: a host that refuses the narrower policy has the sandbox deleted, and the report names the tool", !cut.ok && b.live().size === 0 && /bank/.test(cut.errors[0]?.error ?? ""), { cut, live: [...b.live().keys()] });
    b.host.refuses = "";
    const back = await b.sync();
    expect("the worker gets a new sandbox once the host takes the policy", back.ok && b.live().size === 1 && !b.reaches("api.bank.test") && b.reaches("api.ledger.test") && runSync(sandboxOf(b.dir, b.worker)).generation === 2, { back, live: [...b.live().keys()] });
  }
  {
    const b = await business();
    await b.sync();
    await b.revoke();
    b.host.proverSays = 1;
    const cut = await b.sync();
    expect("UsedOnlyWhenConnected: a new policy the prover refuses still cuts the revoked bank off", !cut.ok && b.live().size === 0, { cut, live: [...b.live().keys()] });
    b.host.refuses = "sandbox create";
    b.host.proverSays = 0;
    const failing = await b.sync();
    b.host.refuses = "sandbox create halfway";
    const halfway = await b.sync(), left = b.live().size;
    b.host.refuses = "";
    const back = await b.sync();
    expect("a new sandbox that fails or stops halfway is tried again, and one runs in the end", !failing.ok && !halfway.ok && left === 0 && back.ok && b.live().size === 1 && !b.reaches("api.bank.test"), { failing, halfway, back, live: [...b.live().keys()] });
  }
  {
    // A log an older bridge wrote.
    const b = await business();
    await b.sync();
    writeFileSync(b.log, readFileSync(b.log, "utf8").trim().split("\n").map((l) => { const { policy: _policy, tools: _tools, ...line } = JSON.parse(l) as Record<string, unknown>; return JSON.stringify(line); }).join("\n") + "\n");
    await b.revoke();
    const old = await b.sync();
    expect("UsedOnlyWhenConnected: a sandbox an older bridge made is cut off too", old.ok && b.live().size === 1 && !b.reaches("api.bank.test"), old);
  }
  {
    // Killed after the host took a wider policy and before the log says so, and then the new tool is revoked.
    const b = await business();
    await b.revoke();
    await b.sync();
    await b.connect("ledger", "api.ledger.test");
    await b.sync();
    writeFileSync(b.log, readFileSync(b.log, "utf8").trim().split("\n").slice(0, -1).join("\n") + "\n");
    const had = b.reaches("api.ledger.test");
    await b.revoke("ledger", "api.ledger.test");
    const again = await b.sync(), after = await b.sync();
    expect("UsedOnlyWhenConnected: a tool whose policy was given by a sync that was then killed is cut off too", had && again.applied.length === 1 && after.applied.length === 0 && b.live().size === 1 && !b.reaches("api.ledger.test"), { had, again, after });
  }
  {
    // A person allowed two network rules on this sandbox. Its new policy replaces the old one, rules and all.
    const b = await business();
    await b.sync();
    const box = b.only(), chunk = (id: string, to: string) => ({ id, status: "pending" as const, rule: `allow_${id}`, endpoints: `${to}:443 [L7 rest, allow GET /v1]`, binaries: "/usr/bin/node" });
    const chunks = [chunk("a1", "news.test"), chunk("a2", "api.bank.test")], given = boxes(b.at)[box];
    if (!given) throw new Error("no sandbox");
    putBox(b.at, box, { ...given, chunks });
    for (const c of chunks) {
      if (openshell(b.at, ["rule", "approve", box, "--chunk-id", c.id]).status !== 0) throw new Error("the stand-in did not approve");
      appendFileSync(ventureFile(b.dir, RULES_LOG), `${JSON.stringify({ at: "2026-12-26T00:00:00.000Z", worker: b.worker, sandbox_id: box, decision: `sandbox-${c.id}`, hash: c.id, host: c.endpoints.split(":")[0], action: "GET", rule: `${c.endpoints} for ${c.binaries}`, answer: "allow", by: "Ana", reason: "" })}\n`);
    }
    const had = b.reaches("news.test");
    await b.revoke();
    const before = b.commands.length, r = await b.sync(), asked = b.commands.slice(before).filter((c) => c.startsWith("rule approve"));
    expect("a rule a person allowed is allowed again, and one for the revoked bank is not", had && r.ok && asked.join() === `rule approve ${box} --chunk-id a1` && b.reaches("news.test") && !b.reaches("api.bank.test"), { r, asked });
  }
  {
    // A host that can only create, stop and delete.
    const b = await business(true);
    const { create, stop, delete: remove } = openShellAgent(b.run);
    process.env.NAIVE_RUNTIME = "hosted";
    registerHook("agent", { create, stop, delete: remove } as Parameters<typeof registerHook<"agent">>[1]);
    await b.sync();
    const had = b.reaches("api.bank.test"), box = b.only();
    delete process.env.NAIVE_RUNTIME;
    await b.revoke();
    process.env.NAIVE_RUNTIME = "hosted";
    const r = await b.sync(), after = await b.sync();
    delete process.env.NAIVE_RUNTIME;
    clearHooks();
    expect("UsedOnlyWhenConnected: a host that cannot change a policy gets a new sandbox in place of the old one", had && r.ok && b.live().size === 1 && b.only() !== box && !b.reaches("api.bank.test") && after.applied.length === 0, { had, r, after, live: [...b.live().keys()] });
  }
}
catch (e) { expect("the test ran", false, e instanceof Error ? e.stack ?? e.message : String(e)); }
finally { for (const ws of made) rmSync(ws, { recursive: true, force: true }); }
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
