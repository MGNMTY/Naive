// The bridge against a real OpenShell. Nothing here is a stand-in for it: `naive workers sandbox sync` runs as a process,
// calls the `openshell` on the PATH, and each check reads back what the gateway holds or what a program inside the
// sandbox can reach. A person runs it by hand, because it needs a gateway. No test run includes it.
//
//   node packages/naive/src/interfaces/tests/openshell-real.ts
//
// What it needs, all of it free and without an account:
//   - `openshell` on the PATH, and a gateway it is connected to, with no sandbox on it that matters and no value for
//     proposal_approval_mode, which the last check sets for the whole gateway and removes
//   - an image as the gateway's default_image that has a user `sandbox`, /usr/bin/node and the folder /tmp/naive-scratch
//   - providers named naive-api, bank and ledger on that gateway, each with a credential that need not be a real one
//   - no `openshell-prover` on the PATH: a credential binding, which every worker's policy has, is not among the parts
//     its page says it covers, and the bridge starts no sandbox the prover does not accept
// The hosts it reaches for are example.com, example.org and example.net, which exist for this.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { runSync } from "../../core/effect/run.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { deploy, move } from "../../engine/agents/workers.ts";
import { approve } from "../../engine/decisions.ts";
import { draft } from "../../engine/generators/connection.ts";
import { call } from "../../router/router.ts";

const src = fileURLToPath(new URL("../../", import.meta.url));
let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 1500)}`}`); if (!ok) failed++; };
for (const key of ["MENTURA_READS_AS_OF", "MENTURA_ACTOR_ID", "MENTURA_ACTOR", "MENTURA_MODEL", "NAIVE_RUNTIME"]) delete process.env[key];

const openshell = (...args: string[]): string => {
  const r = spawnSync("openshell", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  if (r.status !== 0) throw new Error(`openshell ${args.slice(0, 3).join(" ")}: ${r.error?.message ?? r.stderr}`);
  return r.stdout;
};
type Listed = { name: string; phase: string };
/** The sandboxes the gateway holds that the bridge named, and the phase of each. */
const held = (): Record<string, string> => Object.fromEntries((JSON.parse(openshell("sandbox", "list", "--output", "json")) as { sandboxes: Listed[] }).sandboxes.filter((s) => s.name.startsWith("nw-")).map((s) => [s.name, s.phase]));
const providers = (name: string): string => (JSON.parse(openshell("sandbox", "provider", "list", name, "--output", "json")) as { providers: { name: string }[] }).providers.map((p) => p.name).toSorted().join();
/** What a request from inside the sandbox meets. OpenShell refuses with EACCES; any other answer came from past it. */
const reach = (name: string, host: string): string => openshell("sandbox", "exec", "-n", name, "--no-tty", "--", "/usr/bin/node", "-e",
  "fetch(`https://${process.argv[1]}/`).then((r) => console.log(`answered ${r.status}`), (e) => console.log(e.cause?.code === 'EACCES' ? 'refused by OpenShell' : `past OpenShell, then: ${e.cause?.message ?? e.message}`))", host).trim();
/** The same, once OpenShell has loaded a rule it has just approved, which it does after it answers. At most 20 seconds. */
const reachSoon = async (name: string, host: string): Promise<string> => {
  let answer = reach(name, host);
  for (let tries = 0; tries < 20 && refused(answer); tries++) { await wait(1000); answer = reach(name, host); }
  return answer;
};
const refused = (answer: string): boolean => answer === "refused by OpenShell";

const ws = mkdtempSync(join(tmpdir(), "openshell-real-")), dir = join(ws, "ventures/lab");
const env: NodeJS.ProcessEnv = { ...process.env, MENTURA_WORKSPACE: ws };
const cli = [join(src, "interfaces/cli/naive.ts"), "workers", "sandbox"];
const naive = (verb: string) => {
  const child = spawn(process.execPath, [...cli, verb, "--api", "api.naive.test:443", "--json", "--venture", dir], { env, stdio: ["ignore", "pipe", "pipe"] });
  let out = "";
  child.stdout.on("data", (d) => { out += String(d); });
  child.stderr.on("data", (d) => { out += String(d); });
  return { child, done: new Promise<{ code: number | null; out: string }>((ok) => { child.on("close", (code) => ok({ code, out })); }) };
};
const sync = () => naive("sync").done;
const worker = (task: string): string => {
  const w = runSync(deploy(dir, { role: "finance-agent", by: "finance-agent", sponsor: "Ana", task, writes: ["finance/budget/*"] }));
  runSync(move(dir, w.id, { event: "activate", by: "Ana" }));
  return w.id;
};
const write = async (id: string, at: string, status: string): Promise<void> => {
  const { draft: record } = draft({ id, cluster: "money-and-books", system: `the ${id}`, access: { reads: [{ what: "statements", scope: "accounts:read" }], writes: [] },
    external_id: { field: "id" }, idempotency: { key: "request id", retries: { max: 3 }, reconciliation: { compares: "statements" } },
    exit: { deletion: "d", export: "e", disconnect: "revoke the key" }, failure: { stale: [], blocks: ["the books"], degrades: [] }, endpoints: [{ host: at, port: 443, protocol: "https" }] });
  const r = await call({ venture: "lab", workspace: ws, route: `it/connections/${id}`, action: "write", actor: "person", input: { ...record, status } });
  if (!r.ok) throw new Error(JSON.stringify(r));
};
const connect = async (id: string, at: string): Promise<void> => { await write(id, at, "declared"); await write(id, at, "connected"); };
/** The process that waits for this run's `openshell sandbox create`, or 0. Linux only. */
const parentOfCreate = (): number => {
  for (const pid of readdirSync("/proc").filter((p) => /^\d+$/.test(p))) {
    try {
      const said = readFileSync(`/proc/${pid}/cmdline`, "utf8").split("\0");
      if (said[0]?.endsWith("openshell") && said[1] === "sandbox" && said[2] === "create") return Number(/^PPid:\s*(\d+)/m.exec(readFileSync(`/proc/${pid}/status`, "utf8"))?.[1] ?? 0);
    } catch { continue; } // It ended while it was read.
  }
  return 0;
};
/** Starts a sync and kills the process that asked OpenShell for a sandbox. OpenShell's own command is left alone and goes on. */
const killWhileCreating = async (): Promise<number> => {
  const cut = naive("sync");
  let creating = 0;
  while (!creating && cut.child.exitCode === null) { await wait(2); creating = parentOfCreate(); }
  if (creating) process.kill(creating, "SIGKILL");
  await cut.done;
  return creating;
};
const logged = (): string => { const file = ventureFile(dir, ".naive/sandboxes.jsonl"); return existsSync(file) ? readFileSync(file, "utf8") : ""; };

/** The setting that says who approves a network rule. The last check turns it on for the whole gateway and then removes it. */
const MODE = "proposal_approval_mode";
let automatic = false;

try {
  console.log(openshell("--version").trim(), "against gateway", /Version: *(\S+)/.exec(openshell("status"))?.[1]);
  if (Object.keys(held()).length) throw new Error("this gateway already has sandboxes of ours: delete them first");
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "lab", "--type", "software-startup"], { encoding: "utf8", env });
  if (init.status !== 0) throw new Error(init.stderr);
  mkdirSync(ventureFile(dir, "it/connections"), { recursive: true });
  await connect("bank", "example.com");

  const id = worker("Keep the books.");
  const first = await sync(), [one = ""] = Object.keys(held());
  expect("a person activates a worker, and one sync leaves one sandbox, ready, with the two providers its policy names", first.code === 0 && held()[one] === "Ready" && Object.keys(held()).length === 1 && providers(one) === "bank,naive-api", { first, held: held() });
  const bank = reach(one, "example.com"), other = reach(one, "example.net");
  expect("a program in it gets past OpenShell to the connected bank, and to no other host", !refused(bank) && refused(other), { bank, other });
  console.log(`      the bank: ${bank}\n      another host: ${other}`);
  const idle = logged(), again = await sync();
  expect("a second sync changes nothing", again.code === 0 && logged() === idle, again);

  // OpenShell drafts a rule from the connection it just refused. A person allows it.
  let filed: { decision: string }[] = [];
  for (let tries = 0; tries < 20 && !filed.length; tries++) {
    const asked = await naive("proposals").done;
    filed = (JSON.parse(asked.out) as { filed: { decision: string }[] }).filed;
    if (!filed.length) await wait(1000);
  }
  const allowed = approve(dir, filed[0]?.decision ?? "", { by: "Ana", answer: "allow" }), applied = await naive("proposals").done, news = await reachSoon(one, "example.net");
  expect("the refused host becomes one decision, and once a person allows it the program gets past OpenShell to it", filed.length === 1 && allowed.ok && applied.code === 0 && !refused(news), { filed, allowed, applied, news });

  await write("bank", "example.com", "revoked");
  const revoked = await sync(), after = reach(one, "example.com"), kept = await reachSoon(one, "example.net");
  expect("a person revokes the bank, and one sync cuts it off in the same running sandbox and detaches its provider", revoked.code === 0 && Object.keys(held()).join() === one && refused(after) && providers(one) === "naive-api", { revoked, after, held: held() });
  expect("the rule the person allowed still holds after that change of policy", !refused(kept), kept);
  await connect("ledger", "example.org");
  const wider = await sync(), ledger = reach(one, "example.org");
  expect("a tool a person connects later is reached by the same sandbox", wider.code === 0 && Object.keys(held()).join() === one && !refused(ledger) && providers(one) === "ledger,naive-api", { wider, ledger });

  runSync(move(dir, id, { event: "suspend", by: "Ana" }));
  const suspended = await sync(), phase = held()[one];
  expect("suspend stops the sandbox", suspended.code === 0 && phase !== undefined && phase !== "Ready", { suspended, phase });
  runSync(move(dir, id, { event: "resume", by: "Ana" }));
  const resumed = await sync(), [two = ""] = Object.keys(held());
  expect("resume makes a new sandbox and deletes the stopped one", resumed.code === 0 && Object.keys(held()).length === 1 && two !== one && held()[two] === "Ready", { resumed, held: held() });
  runSync(move(dir, id, { event: "end", by: "Ana" }));
  const ended = await sync();
  expect("end deletes it", ended.code === 0 && Object.keys(held()).length === 0, { ended, held: held() });

  const killed = worker("Be killed halfway."), creating = await killWhileCreating();
  await wait(4000);
  expect("a sync is killed while its `openshell sandbox create` runs, and has logged no sandbox as made", creating > 0 && logged().trim().split("\n").at(-1)?.includes("#made") === true, { creating, last: logged().trim().split("\n").at(-1) });
  const orphan = Object.keys(held());
  expect("a sync killed while OpenShell makes the sandbox leaves one running that the log already names", orphan.length === 1 && logged().includes(orphan[0] ?? "none"), { orphan });
  const mended = await sync(), now = Object.keys(held());
  expect("the next sync deletes it and leaves the worker one sandbox", mended.code === 0 && now.length === 1 && now[0] !== orphan[0], { mended, now });
  runSync(move(dir, killed, { event: "end", by: "Ana" }));
  await sync();
  const hurried = worker("Be killed and started again at once."), again2 = await killWhileCreating(), atOnce = await sync();
  await wait(4000);
  expect("a sync started the moment the other is killed leaves one sandbox too", again2 > 0 && atOnce.code === 0 && Object.values(held()).join() === "Ready", { atOnce, held: held() });
  runSync(move(dir, hurried, { event: "end", by: "Ana" }));
  await sync();

  const twice = worker("Be started twice."), both = await Promise.all([sync(), sync()]);
  expect("two syncs at once make one sandbox for one worker", Object.keys(held()).length === 1, { both, held: held() });
  runSync(move(dir, twice, { event: "end", by: "Ana" }));
  const last = await sync();
  expect("and none is left once it ends", last.code === 0 && Object.keys(held()).length === 0, { last, held: held() });

  automatic = true;
  openshell("settings", "set", "--global", "--key", MODE, "--value", "auto", "--yes");
  const alone = worker("Wait for a person."), loose = await sync();
  expect("a gateway set to approve network rules by itself gets no worker, and keeps no sandbox", loose.code !== 0 && /automatic approval/.test(loose.out) && Object.keys(held()).length === 0, { loose, held: held() });
  runSync(move(dir, alone, { event: "end", by: "Ana" }));
}
catch (e) { expect("the run finished", false, e instanceof Error ? e.stack ?? e.message : String(e)); }
finally {
  if (automatic) openshell("settings", "delete", "--global", "--key", MODE, "--yes");
  // Only what this run's own bridge named, on a gateway that had none when it began.
  for (const name of Object.keys(held())) if (logged().includes(name)) openshell("sandbox", "delete", name);
  rmSync(ws, { recursive: true, force: true });
}
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
