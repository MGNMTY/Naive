// The hosted worker's token rule (Worker.tla: TokenUnrevokedOnlyBeforeEnd) on every way a worker ends: the command, a
// person's write of its record through the router, two processes at once, and a process killed halfway. Real processes
// and a real business folder; nothing plays a part here.
// Run: node packages/naive/src/interfaces/tests/worker-end-test.ts
import { spawn, spawnSync } from "node:child_process";
import { createHash, generateKeyPairSync } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { runSync } from "../../core/effect/run.ts";
import { entries } from "../../core/provenance.ts";
import { deploy, issueWorkerToken, move } from "../../engine/agents/workers.ts";
import { listTokens, tokenWorker } from "../../platform/worker-tokens.ts";
import type { SigningKey, Worker } from "../../records/types/records.d.ts";
import { call } from "../../router/router.ts";

const SRC = fileURLToPath(new URL("../../", import.meta.url)), PERSON = "Ana";
let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 700)}`}`); if (!ok) failed++; };
for (const k of ["MENTURA_READS_AS_OF", "MENTURA_ACTOR_ID", "MENTURA_ACTOR", "MENTURA_MODEL"]) delete process.env[k];
const ws = mkdtempSync(join(tmpdir(), "worker-end-")), dir = join(ws, "ventures/lab");
process.env.MENTURA_WORKSPACE = ws;
const env = { ...process.env };

/** Waits for `done`, or stops after 20 seconds. */
const until = async (done: () => boolean): Promise<boolean> => {
  for (let i = 0; i < 400; i++) { if (done()) return true; await new Promise((r) => setTimeout(r, 50)); }
  return false;
};
/** Another process running `body`, which may use everything this file imports from the code. */
const other = (body: string): { readonly kill: () => void; readonly ended: Promise<string> } => {
  const p = spawn(process.execPath, ["--input-type=module", "-e", `
    const { call } = await import("${SRC}router/router.ts"); const { runSync } = await import("${SRC}core/effect/run.ts");
    const { issueWorkerToken, move } = await import("${SRC}engine/agents/workers.ts");
    const dir = ${JSON.stringify(dir)}, ws = ${JSON.stringify(ws)}; ${body}`], { env, stdio: ["ignore", "pipe", "pipe"] });
  let said = "";
  p.stdout.on("data", (d) => { said += d; }); p.stderr.on("data", (d) => { said += d; });
  return { kill: () => { p.kill("SIGKILL"); }, ended: new Promise((r) => { p.on("close", () => r(said)); }) };
};
const started = (task: string): Worker => {
  const w = runSync(deploy(dir, { role: "strategy-agent", by: "strategy-agent", sponsor: PERSON, task, writes: ["purpose/competitor/*"] }));
  return runSync(move(dir, w.id, { event: "activate", by: PERSON }));
};
const statusOf = (id: string): string => (JSON.parse(readFileSync(join(dir, `operations/workers/${id}.json`), "utf8")) as Worker).status;
const unrevoked = (id: string) => listTokens(dir).filter((x) => x.worker === id && !x.revoked_at);
const endedRecord = (w: Worker): Worker => ({ ...w, status: "ended", ended_at: new Date().toISOString(), ended_by: PERSON, ended_how: "revoked" });
const endAtTheDoor = (w: Worker) => call({ venture: "lab", workspace: ws, route: `operations/workers/${w.id}`, action: "write", input: endedRecord(w), actor: "person", actor_id: PERSON });
const keyFile = (id: string): string => join(dir, `governance/keys/${id}.json`);
const keyOf = (id: string): SigningKey => JSON.parse(readFileSync(keyFile(id), "utf8")) as SigningKey;
/** An active signing key the worker holds, as a person's activation leaves it. */
const keyFor = (worker: string): SigningKey => {
  const der = generateKeyPairSync("ed25519").publicKey.export({ type: "spki", format: "der" }), at = new Date().toISOString();
  const key = { id: `key-${createHash("sha256").update(der).digest("hex").slice(0, 16)}`, holder: { kind: "worker", id: worker }, alg: "ed25519",
    public_key: der.toString("base64"), status: "active", proposed_at: at, activated: { by: "bootstrap", person: PERSON, at } } as SigningKey;
  spawnSync("mkdir", ["-p", join(dir, "governance/keys")]);
  writeFileSync(keyFile(key.id), `${JSON.stringify(key, null, 2)}\n`);
  return key;
};
/** Holds a lock file as this live process, so another process that needs it waits. */
const hold = (lock: string): (() => void) => { writeFileSync(join(dir, lock), String(process.pid), { flag: "wx" }); return () => rmSync(join(dir, lock)); };

try {
  const made = spawnSync(process.execPath, [join(SRC, "engine/init-venture.ts"), dir, "lab", "--type", "software-startup"], { encoding: "utf8", env });
  if (made.status !== 0) throw new Error(made.stderr || made.stdout);

  {
    const w = started("End me through the router"), key = keyFor(w.id);
    const t = issueWorkerToken(dir, w.id, PERSON);
    const before = tokenWorker(dir, t.token), e = await endAtTheDoor(w);
    expect("TokenUnrevokedOnlyBeforeEnd: a worker a person ends through the router keeps no unrevoked token",
      before.ok && e.ok === true && statusOf(w.id) === "ended" && unrevoked(w.id).length === 0, { before, e, status: statusOf(w.id), unrevoked: unrevoked(w.id) });
    const after = keyOf(key.id);
    expect("a worker a person ends through the router keeps no signing key, and the key says who ended it", after.status === "revoked" && after.revoked?.person === PERSON, after);
    const line = entries(dir).filter((x) => x.entity === `governance/keys/${key.id}.json`).at(-1);
    expect("the key's line on the timeline is the program's, since the person's signature is on the end and not on it", line?.agent?.kind === "agent" && line.agent.id === "naive-workers", line);
  }
  {
    const w = started("Only change my task"), key = keyFor(w.id);
    issueWorkerToken(dir, w.id, PERSON);
    const e = await call({ venture: "lab", workspace: ws, route: `operations/workers/${w.id}`, action: "write", input: { ...w, status: "suspended" }, actor: "person", actor_id: PERSON });
    expect("a write that does not end the worker revokes nothing", e.ok === true && unrevoked(w.id).length === 1 && keyOf(key.id).status === "active", { e, unrevoked: unrevoked(w.id) });
  }
  {
    // Killed for real between the ended record and the revocation: this process holds the token lock the end waits for.
    const w = started("Die while ending"), key = keyFor(w.id);
    issueWorkerToken(dir, w.id, PERSON);
    const release = hold(".naive/worker-tokens.lock");
    const p = other(`await call({ venture: "lab", workspace: ws, route: "operations/workers/${w.id}", action: "write", input: ${JSON.stringify(endedRecord(w))}, actor: "person", actor_id: "${PERSON}" });`);
    await until(() => statusOf(w.id) === "ended");
    await new Promise((r) => setTimeout(r, 300));
    p.kill(); await p.ended; release();
    const left = unrevoked(w.id).length;
    const sweep = spawnSync(process.execPath, [join(SRC, "interfaces/cli/naive.ts"), "workers", "expire", "--venture", dir], { encoding: "utf8", env });
    expect("an end killed before it revoked is finished by the next naive workers expire", left === 1 && sweep.status === 0 && unrevoked(w.id).length === 0 && keyOf(key.id).status === "revoked", { left, sweep: sweep.stdout + sweep.stderr, unrevoked: unrevoked(w.id) });
  }
  {
    // Four processes issue at once: an entry that is lost is a token nobody can see or revoke.
    const w = started("Issue many at once"), at = Date.now() + 4000;
    const said = await Promise.all([0, 1, 2, 3].map(() => other(`while (Date.now() < ${at}); for (let i = 0; i < 20; i++) issueWorkerToken(dir, "${w.id}", "${PERSON}");`).ended));
    expect("tokens issued by four processes at once are all on the list", unrevoked(w.id).length === 80, { listed: unrevoked(w.id).length, said });
    const race = Date.now() + 3000;
    const issuing = [0, 1].map(() => other(`while (Date.now() < ${race}); for (;;) issueWorkerToken(dir, "${w.id}", "${PERSON}");`).ended);
    await new Promise((r) => setTimeout(r, race - Date.now() + 40));
    await endAtTheDoor(w);
    await Promise.all(issuing);
    expect("TokenUnrevokedOnlyBeforeEnd: a token issued while the worker ends does not outlive it", statusOf(w.id) === "ended" && unrevoked(w.id).length === 0, { status: statusOf(w.id), unrevoked: unrevoked(w.id).length });
  }
  {
    // A person writes the key at the door, which holds the identity lock, while the worker ends.
    const w = started("End while a key is written"), key = keyFor(w.id);
    const release = hold(".naive/identity.lock");
    const p = other(`runSync(move(dir, "${w.id}", { event: "end", by: "${PERSON}" }));`);
    await until(() => statusOf(w.id) === "ended");
    await new Promise((r) => setTimeout(r, 500));
    const during = keyOf(key.id).status;
    writeFileSync(keyFile(key.id), `${JSON.stringify({ ...key, status: "revoked", revoked: { person: PERSON, at: new Date().toISOString(), why: "laptop lost" } }, null, 2)}\n`);
    release(); const said = await p.ended;
    expect("an end waits for a key write in progress and does not write over it", during === "active" && keyOf(key.id).revoked?.why === "laptop lost", { during, key: keyOf(key.id), said });
  }
  {
    // A person's older copy of the record is still being checked when the worker ends: it never brings the worker back.
    const back: number[] = [];
    let refused = 0;
    for (let turns = 0; turns < 60; turns++) {
      const w = started(`Do not come back ${turns}`);
      const write = call({ venture: "lab", workspace: ws, route: `operations/workers/${w.id}`, action: "write", input: w, actor: "person", actor_id: PERSON });
      for (let i = 0; i < turns; i++) await Promise.resolve();
      let ended = false;
      while (!ended) { try { runSync(move(dir, w.id, { event: "end", by: PERSON })); ended = true; } catch (e) { if (!(e instanceof Error) || !/moved since|lock/.test(e.message)) throw e; await Promise.resolve(); } }
      if (!(await write).ok) refused++;
      if (statusOf(w.id) !== "ended") back.push(turns);
    }
    expect("an ended worker stays ended when an older copy of its record is written at the same moment", back.length === 0, { back, refused });
  }
  expect("no lock is left behind", ![".naive/worker-tokens.lock", ".naive/identity.lock"].some((l) => existsSync(join(dir, l))));
}
catch (e) { expect("the test ran", false, e instanceof Error ? e.stack ?? e.message : String(e)); }
finally { rmSync(ws, { recursive: true, force: true }); }
if (failed) { console.error(`${failed} failed`); process.exit(1); }
