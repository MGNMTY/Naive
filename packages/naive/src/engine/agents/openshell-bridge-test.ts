// The agent host hook and the OpenShell bridge.
// openshell-for-tests.ts stands in for OpenShell and refuses a command its documentation does not have, so this proves the
// bridge and not a real OpenShell. Activate creates once, suspend stops, resume creates generation 2 and deletes generation 1,
// end deletes, a create that fails halfway deletes what it made,
// a rerun of sync does nothing, a worker wider than its role is refused before any command, and an agent
// cannot cause a create. The bridge never issues a worker token.
//
//   node packages/naive/src/engine/agents/openshell-bridge-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { HostedRefusal, clearHooks, envCommand, hostHook, registerHook } from "../../core/runtime.ts";
import type { CommandResult } from "../../core/runtime.ts";
import { runPromise, runSync } from "../../core/effect/run.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { draft } from "../generators/connection.ts";
import { deploy, move } from "./workers.ts";
import { boxes, openshell, undocumented } from "./openshell-for-tests.ts";
import { openShellAgent, sandboxActions, sandboxOf, syncSandboxes } from "./openshell-bridge.ts";
import type { CommandRunner } from "./openshell-bridge.ts";

const repo = new URL("../../../../..", import.meta.url).pathname;
let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 800)}`}`);
  if (!ok) failed++;
};

expect("proposed to active creates", sandboxActions("proposed", "active") === "create");
expect("active to suspended stops", sandboxActions("active", "suspended") === "stop");
expect("suspended to active creates", sandboxActions("suspended", "active") === "create");
expect("ending from active, suspended or proposed deletes", sandboxActions("active", "ended") === "delete" && sandboxActions("suspended", "ended") === "delete" && sandboxActions("proposed", "ended") === "delete");
expect("deploy and a jump the table has no row for do nothing", sandboxActions("absent", "proposed") === null && sandboxActions("active", "proposed") === null && sandboxActions("ended", "ended") === null);

process.env.NAIVE_AGENT_CMD = "echo kept";
expect("a laptop keeps NAIVE_AGENT_CMD", envCommand("NAIVE_AGENT_CMD") === "echo kept");
delete process.env.NAIVE_AGENT_CMD;

const api = { host: "api.naive.test", port: 443 };
type Call = { args: string[]; policy?: string };
const calls: Call[] = [];
const host = mkdtempSync(join(tmpdir(), "openshell-host-"));
const run: CommandRunner = (args) => {
  const policyAt = args.indexOf("--policy");
  const policy = policyAt >= 0 && args[policyAt + 1] ? readFileSync(args[policyAt + 1], "utf8") : undefined;
  calls.push({ args: [...args], policy });
  return openshell(host, args);
};
/** The names of the sandboxes this worker has on a host now, each with its generation. */
const sandboxesOf = (at: string, worker: string): Record<string, string> => Object.fromEntries(Object.entries(boxes(at))
  .filter(([, box]) => box.annotations.includes(`naive.worker=${worker}`)).map(([name, box]) => [name, box.annotations.find((a) => a.startsWith("naive.generation="))?.split("=")[1] ?? ""]));
const nameIn = (call: Call | undefined): string => call?.args[call.args.indexOf("--name") + 1] ?? "";

expect("the stand-in refuses each command the bridge used to send, and a flag the documentation lacks",
  [["sandbox", "create", "--worker", "w", "--generation", "1"], ["policy", "apply", "s", "--policy", "p"], ["provider", "attach", "s", "--name", "n"], ["rule", "approve", "h", "--sandbox", "s"], ["rule", "reject", "h", "--sandbox", "s"],
    ["config", "get", "automatic-approval"], ["sandbox", "delete", "s", "--force"], ["rule", "get", "s", "--output", "json"]].every((args) => undocumented(args) !== null && openshell(host, args).status === 2));
const creates = (): Call[] => calls.filter((call) => call.args[0] === "sandbox" && call.args[1] === "create");
const refused = (): string => {
  try { runSync(syncSandboxes("/no/such/venture", { api, run })); return ""; }
  catch (error) { return error instanceof HostedRefusal ? error.message : `not a refusal: ${error instanceof Error ? error.message : String(error)}`; }
};

delete process.env.NAIVE_RUNTIME;
clearHooks();
registerHook("agent", openShellAgent(run));
expect("a laptop does not consult a registered agent hook", hostHook("agent") === undefined);
clearHooks();

process.env.NAIVE_RUNTIME = "hosted";
clearHooks();
const hosted = refused();
delete process.env.NAIVE_RUNTIME;
expect("hosted with no agent hook refuses and names the hook", /syncing a worker sandbox/.test(hosted) && hosted.includes('registerHook("agent"') && hosted.includes("NAIVE_RUNTIME=hosted"), hosted);
expect("that refusal runs no command", calls.length === 0, calls);

for (const key of ["MENTURA_READS_AS_OF", "MENTURA_ACTOR_ID", "MENTURA_ACTOR", "MENTURA_MODEL", "NAIVE_RUNTIME"]) delete process.env[key];
const ws = mkdtempSync(join(tmpdir(), "openshell-bridge-"));
const env: NodeJS.ProcessEnv = { ...process.env, MENTURA_WORKSPACE: ws };
const dir = join(ws, "ventures/lab");
const PERSON = "Ana";

try {
  const made = spawnSync(process.execPath, [join(repo, "packages/naive/src/engine/init-venture.ts"), dir, "lab", "--type", "software-startup"], { encoding: "utf8", env });
  if (made.status !== 0) throw new Error(made.stderr || made.stdout);
  const go = (over: { prover?: CommandRunner; dryRun?: boolean } = {}) => runPromise(syncSandboxes(dir, { api, run, ...over }));

  const proposed = runSync(deploy(dir, { role: "strategy-agent", by: "strategy-agent", sponsor: PERSON, task: "Record what each competitor charges.", writes: ["purpose/competitor/*"] }));
  let agentActivate: unknown = null;
  process.env.MENTURA_ACTOR_ID = "strategy-agent";
  try { runSync(move(dir, proposed.id, { event: "activate", by: "strategy-agent" })); }
  catch (error) { agentActivate = error; }
  delete process.env.MENTURA_ACTOR_ID;
  expect("an agent's activate is refused", agentActivate instanceof Error && /only a person activates/.test(agentActivate.message), String(agentActivate));
  const untouched = await go();
  expect("an agent cannot cause a create", untouched.ok && untouched.applied.length === 0 && creates().length === 0, untouched);

  runSync(move(dir, proposed.id, { event: "activate", by: PERSON }));
  const preview = await go({ dryRun: true });
  expect("a dry run names the create and writes nothing", preview.ok && preview.pending.length === 1 && preview.pending[0]?.action === "create" && preview.pending[0]?.generation === 1 && preview.applied.length === 0 && creates().length === 0 && !existsSync(ventureFile(dir, ".naive/sandboxes.jsonl")), preview);

  const created = await go();
  const first = creates();
  expect("activate creates once, generation 1", created.ok && first.length === 1 && sandboxesOf(host, proposed.id)[created.applied[0]?.sandbox_id ?? ""] === "1" && boxes(host)[nameIn(first[0])]?.phase === "Ready", { created, first });
  const one = nameIn(first[0]);
  expect("create gives the policy and names the provider that holds the worker token, with no secret",
    !!first[0]?.policy?.includes("api.naive.test") && first[0].args[first[0].args.indexOf("--provider") + 1] === "naive-api" && boxes(host)[one]?.providers.join() === "naive-api"
    && calls.every((call) => !call.args.join(" ").includes("nwt_") && !(call.policy ?? "").includes("nwt_") && !(call.policy ?? "").includes("secret")),
    calls.map((call) => call.args));
  const record = JSON.parse(readFileSync(ventureFile(dir, `operations/workers/${proposed.id}.json`), "utf8")) as { sandbox_id?: unknown; generation?: unknown };
  expect("the sandbox id is not stored on the worker record", record.sandbox_id === undefined && record.generation === undefined, record);

  const afterCreate = calls.length;
  runSync(move(dir, proposed.id, { event: "suspend", by: PERSON }));
  const stopped = await go();
  const stops = calls.slice(afterCreate).filter((call) => call.args[0] === "sandbox" && call.args[1] === "stop");
  expect("suspend stops that sandbox", stopped.ok && stops.length === 1 && stops[0]?.args[2] === one && boxes(host)[one]?.phase === "Stopped", { stopped, stops });

  const afterStop = calls.length;
  runSync(move(dir, proposed.id, { event: "resume", by: PERSON }));
  const resumed = await go();
  const second = creates().slice(1), two = nameIn(second[0]);
  expect("resume creates generation 2", resumed.ok && second.length === 1 && resumed.applied[0]?.sandbox_id === two && sandboxesOf(host, proposed.id)[two] === "2" && two !== one && calls.length > afterStop, { resumed, second });

  // The worker model's shortest leak (docs/master/D4-durability-cluster-and-workers/models/hosted-worker/): suspend stops generation 1, resume makes
  // generation 2, and nothing ever deleted generation 1. Resume now deletes the stopped sandbox it replaces.
  const oldDeletes = calls.slice(afterStop).filter((call) => call.args[0] === "sandbox" && call.args[1] === "delete");
  expect("resume deletes the stopped generation 1 sandbox it replaces", oldDeletes.length === 1 && oldDeletes[0]?.args[2] === one && !boxes(host)[one], oldDeletes.map((call) => call.args));

  const afterResume = calls.length;
  runSync(move(dir, proposed.id, { event: "end", by: PERSON }));
  const ended = await go();
  const deletes = calls.slice(afterResume).filter((call) => call.args[0] === "sandbox" && call.args[1] === "delete");
  expect("end deletes the generation 2 sandbox", ended.ok && deletes.length === 1 && deletes[0]?.args[2] === two && Object.keys(boxes(host)).length === 0, { ended, deletes });

  const settled = calls.length;
  const log = readFileSync(ventureFile(dir, ".naive/sandboxes.jsonl"), "utf8");
  const again = await go();
  expect("a rerun of sync does nothing", again.ok && again.applied.length === 0 && again.pending.length === 0 && calls.length === settled && readFileSync(ventureFile(dir, ".naive/sandboxes.jsonl"), "utf8") === log, again);
  const view = runSync(sandboxOf(dir, proposed.id));
  expect("show names no live sandbox and keeps the generation", view.state === "deleted" && view.sandbox_id === null && view.generation === 2, view);

  const shown = spawnSync(process.execPath, [join(repo, "packages/naive/src/interfaces/cli/naive.ts"), "workers", "sandbox", proposed.id, "--json", "--venture", dir], { encoding: "utf8", env });
  const parsed = shown.status === 0 ? JSON.parse(shown.stdout) as { generation?: number; state?: string; sandbox_id?: string | null } : null;
  expect("naive workers sandbox --json prints that view", !!parsed && parsed.generation === 2 && parsed.state === "deleted" && parsed.sandbox_id === null, shown.stdout + shown.stderr);

  const wide = runSync(deploy(dir, { role: "strategy-agent", by: "strategy-agent", sponsor: PERSON, task: "Keep the wider write off the sandbox.", writes: ["purpose/competitor/*"] }));
  runSync(move(dir, wide.id, { event: "activate", by: PERSON }));
  const wideFile = ventureFile(dir, `operations/workers/${wide.id}.json`);
  const wideRecord = JSON.parse(readFileSync(wideFile, "utf8")) as { writes: string[] };
  wideRecord.writes = ["customers/*"];
  writeFileSync(wideFile, JSON.stringify(wideRecord));
  let proverCalled = false;
  const beforeWide = calls.length;
  const refusedWide = await go({ prover: () => { proverCalled = true; return { status: 0, stdout: "", stderr: "" }; } });
  expect("a worker wider than its role is refused before any command", !refusedWide.ok && !proverCalled && calls.length === beforeWide && refusedWide.errors.some((error) => error.worker === wide.id && /outside/.test(error.error)), refusedWide);

  expect("the bridge issues no worker token", !existsSync(ventureFile(dir, ".naive/worker-tokens.json")));

  const proved = runSync(deploy(dir, { role: "strategy-agent", by: "strategy-agent", sponsor: PERSON, task: "Hold the prover.", writes: ["purpose/competitor/*"] }));
  runSync(move(dir, proved.id, { event: "activate", by: PERSON }));
  const beforeProver = calls.length;
  const proverNo = await go({ prover: () => ({ status: 1, stdout: "", stderr: "wider than the boundary" } satisfies CommandResult) });
  expect("a policy the prover refuses creates nothing", !proverNo.ok && calls.length === beforeProver && proverNo.errors.some((error) => error.worker === proved.id && /boundary/.test(error.error)), proverNo);
  const proverYes = await go({ prover: () => ({ status: 0, stdout: "", stderr: "" }) });
  const provedCreates = creates().filter((call) => call.args.includes(`naive.worker=${proved.id}`));
  expect("a prover pass then creates that worker once, at generation 1", proverYes.applied.some((row) => row.worker === proved.id && row.action === "create" && row.generation === 1) && provedCreates.length === 1 && calls.length > beforeProver, { proverYes, provedCreates });

  // The model's other leak: openshell made the sandbox, then the create failed. The hook threw, the bridge logged
  // nothing, and the next sync made a second sandbox while the first kept running. The bridge now logs the name before
  // it asks for the sandbox, and deletes what the failed create left.
  const halfHost = mkdtempSync(join(tmpdir(), "openshell-half-"));
  let createFails = true;
  const halfNames: string[] = [];
  const logFile = ventureFile(dir, ".naive/sandboxes.jsonl");
  let loggedFirst = true;
  const halfRun: CommandRunner = (args) => {
    if (args[1] === "create") {
      const name = args[args.indexOf("--name") + 1] ?? "";
      halfNames.push(name);
      loggedFirst &&= readFileSync(logFile, "utf8").includes(name);
    }
    const said = openshell(halfHost, args);
    if (args[1] !== "create" || !createFails) return said;
    createFails = false;
    return { status: 1, stdout: "", stderr: "sandbox entered error phase while provisioning" };
  };
  const half = runSync(deploy(dir, { role: "strategy-agent", by: "strategy-agent", sponsor: PERSON, task: "Survive a create that fails halfway.", writes: ["purpose/competitor/*"] }));
  runSync(move(dir, half.id, { event: "activate", by: PERSON }));
  const failedOnce = await runPromise(syncSandboxes(dir, { api, run: halfRun }));
  const left = sandboxesOf(halfHost, half.id);
  const retried = await runPromise(syncSandboxes(dir, { api, run: halfRun }));
  expect("a create that fails after openshell made the sandbox deletes that sandbox", !failedOnce.ok && halfNames.length >= 1 && Object.keys(left).length === 0, { failedOnce, left });
  const alive = Object.keys(sandboxesOf(halfHost, half.id));
  expect("the retry then leaves exactly one sandbox for that worker, a second one", retried.applied.some((row) => row.worker === half.id && row.sandbox_id === alive[0]) && alive.length === 1 && alive[0] !== halfNames[0], { retried, alive, halfNames });
  expect("a sandbox's name is in the log before openshell is asked for it, and is one openshell takes", loggedFirst && halfNames.every((name) => /^[a-z0-9-]{1,19}$/.test(name)), halfNames);
  // A sync that was killed, or whose own delete failed, leaves a sandbox no create ever finished. The next sync deletes it
  // before it asks whether the worker may have one, so a policy that is refused by then does not leave it running.
  let leaves = true;
  const leftRun: CommandRunner = (args) => {
    const failsNow = leaves && (args[1] === "create" || args[1] === "delete");
    if (failsNow && args[1] === "delete") return { status: 1, stdout: "", stderr: "the host is busy" };
    const said = openshell(halfHost, args);
    return failsNow ? { status: 1, stdout: "", stderr: "the host is busy" } : said;
  };
  const orphan = runSync(deploy(dir, { role: "strategy-agent", by: "strategy-agent", sponsor: PERSON, task: "Leave a sandbox behind.", writes: ["purpose/competitor/*"] }));
  runSync(move(dir, orphan.id, { event: "activate", by: PERSON }));
  await runPromise(syncSandboxes(dir, { api, run: leftRun }));
  const orphans = Object.keys(sandboxesOf(halfHost, orphan.id));
  leaves = false;
  const refusedNow = await runPromise(syncSandboxes(dir, { api, run: leftRun, prover: () => ({ status: 1, stdout: "", stderr: "wider than the boundary" }) }));
  expect("a sandbox whose create never finished is deleted by the next sync, also when that sync refuses the worker a new one",
    orphans.length === 1 && Object.keys(sandboxesOf(halfHost, orphan.id)).length === 0 && refusedNow.errors.some((e) => e.worker === orphan.id && /boundary/.test(e.error)), { orphans, refusedNow });
  const madeNow = await runPromise(syncSandboxes(dir, { api, run: leftRun }));
  expect("and the worker gets one sandbox once it is allowed one", madeNow.applied.some((row) => row.worker === orphan.id && row.action === "create") && Object.keys(sandboxesOf(halfHost, orphan.id)).length === 1, madeNow);
  rmSync(halfHost, { recursive: true, force: true });

  process.env.NAIVE_RUNTIME = "hosted";
  const seen: string[] = [];
  registerHook("agent", {
    create(spec) { seen.push(`${spec.worker}:${spec.generation}`); return { sandbox_id: `hook-${spec.worker}` }; },
    stop() { return { ok: true as const }; },
    delete() { return { ok: true as const }; },
  });
  const hooked = runSync(deploy(dir, { role: "strategy-agent", by: "strategy-agent", sponsor: PERSON, task: "Use the host hook.", writes: ["purpose/competitor/*"] }));
  runSync(move(dir, hooked.id, { event: "activate", by: PERSON }));
  const beforeHook = calls.length;
  const hostedSync = await runPromise(syncSandboxes(dir, { api }));
  expect("hosted sync drives the registered agent hook and not the laptop runner", hostedSync.applied.some((row) => row.worker === hooked.id && row.sandbox_id === `hook-${hooked.id}`) && seen.includes(`${hooked.id}:1`) && calls.length === beforeHook, { hostedSync, seen });
  delete process.env.NAIVE_RUNTIME;
  clearHooks();

  // A revoke has to reach a sandbox whose worker is no longer active too: a suspend whose stop failed leaves it running.
  const toolHost = join(ws, "tool-host");
  const refuses = new Set<string>();
  const toolRun: CommandRunner = (args) => (refuses.has(args.slice(0, 2).join(" ")) ? { status: 1, stdout: "", stderr: "the host is busy" } : openshell(toolHost, args));
  const bank = (status: string): void => {
    mkdirSync(ventureFile(dir, "it/connections"), { recursive: true });
    writeFileSync(ventureFile(dir, "it/connections/bank.json"), JSON.stringify({ ...draft({ id: "bank", cluster: "money-and-books", system: "the bank", access: { reads: [{ what: "statements", scope: "accounts:read" }], writes: [] },
      external_id: { field: "id" }, idempotency: { key: "request id", retries: { max: 3 }, reconciliation: { compares: "statements" } }, exit: { deletion: "d", export: "e", disconnect: "revoke the key" },
      failure: { stale: [], blocks: ["the books"], degrades: [] }, endpoints: [{ host: "api.bank.test", port: 443, protocol: "https" }] }).draft, status }));
  };
  const reachesBank = (): boolean => Object.values(boxes(toolHost)).some((box) => box.phase === "Ready" && box.policy.includes("api.bank.test"));
  const keeper = async (task: string): Promise<{ id: string; sync: () => Promise<{ said: string; actions: string }> }> => {
    refuses.clear();
    bank("connected");
    const { id } = runSync(deploy(dir, { role: "finance-agent", by: "finance-agent", sponsor: PERSON, task, writes: ["finance/budget/*"] }));
    runSync(move(dir, id, { event: "activate", by: PERSON }));
    const sync = async (): Promise<{ said: string; actions: string }> => {
      const r = await runPromise(syncSandboxes(dir, { api, run: toolRun, prover: () => ({ status: 0, stdout: "", stderr: "" }) }));
      return { said: r.errors.filter((e) => e.worker === id).map((e) => e.error).join("; "), actions: r.applied.filter((x) => x.worker === id).map((x) => x.action).join() };
    };
    await sync();
    return { id, sync };
  };

  const kept = await keeper("Keep the books while a stop fails.");
  const reachedAtFirst = reachesBank();
  refuses.add("sandbox stop");
  runSync(move(dir, kept.id, { event: "suspend", by: PERSON }));
  await kept.sync();
  const reachedAfterStop = reachesBank();
  bank("revoked");
  const cut = await kept.sync();
  expect("a revoked tool is cut off from a sandbox whose worker was suspended and whose stop fails", reachedAtFirst && reachedAfterStop && !reachesBank() && /bank/.test(cut.said), { reachedAtFirst, reachedAfterStop, cut, boxes: Object.keys(boxes(toolHost)) });
  const rest = await kept.sync();
  runSync(move(dir, kept.id, { event: "resume", by: PERSON }));
  const back = await kept.sync();
  expect("nothing is left to stop then, and resume makes a new sandbox without the tool", rest.said === "" && back.said === "" && back.actions === "create" && !reachesBank() && runSync(sandboxOf(dir, kept.id)).state === "running", { rest, back });

  const leaving = await keeper("Keep the books until the end.");
  refuses.add("sandbox delete");
  runSync(move(dir, leaving.id, { event: "end", by: PERSON }));
  await leaving.sync();
  bank("revoked");
  const stuck = await leaving.sync();
  expect("a sandbox of an ended worker that cannot be deleted is named with the revoked tool it still reaches", reachesBank() && /still reaches bank/.test(stuck.said), stuck);
  refuses.clear();
  const gone = await leaving.sync();
  expect("and it is deleted once the host takes the delete", !reachesBank() && runSync(sandboxOf(dir, leaving.id)).state === "deleted" && gone.said === "", gone);

  const cutOff = await keeper("Keep the books until the policy is refused.");
  refuses.add("policy set");
  bank("revoked");
  await cutOff.sync();
  refuses.clear();
  runSync(move(dir, cutOff.id, { event: "suspend", by: PERSON }));
  const nothingToStop = await cutOff.sync();
  runSync(move(dir, cutOff.id, { event: "resume", by: PERSON }));
  const again2 = await cutOff.sync();
  expect("a worker suspended after a revoke took its sandbox has nothing to stop, and resumes", nothingToStop.said === "" && again2.said === "" && again2.actions === "create", { nothingToStop, again2 });

  const quiet = spawnSync(process.execPath, [join(repo, "packages/naive/src/interfaces/cli/naive.ts"), "workers", "sandbox", "sync", "--api", "api.naive.test:443", "--dry-run", "--json", "--venture", dir], { encoding: "utf8", env });
  const quietReport = quiet.stdout ? JSON.parse(quiet.stdout) as { pending?: unknown[]; applied?: unknown[]; errors?: { error: string }[] } : null;
  expect("naive workers sandbox sync --dry-run applies nothing, and the wider worker is still refused", quiet.status === 1 && quietReport?.pending?.length === 0 && quietReport?.applied?.length === 0 && !!quietReport?.errors?.some((error) => /outside/.test(error.error)), quiet.stdout + quiet.stderr);
}
catch (error) { expect("the test ran", false, error instanceof Error ? error.stack ?? error.message : String(error)); }
finally {
  delete process.env.NAIVE_RUNTIME;
  clearHooks();
  for (const at of [ws, host]) rmSync(at, { recursive: true, force: true });
}

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("all passed");
