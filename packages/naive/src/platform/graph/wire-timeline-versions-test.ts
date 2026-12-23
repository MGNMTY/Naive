// Frozen acceptance tests for b1-wire-timeline-versions (B1 open work 2, EE-391, EE-482): timeline event
// versions wired into the production write, the production read and the `naive box pin move` command.
//
// Every case runs on a real venture folder made by init-venture, writes through the production writers
// (provenance `record` and the timeline's `appendLine`), reads through the production graph reads
// (`timelineOf`, `readAll`) and runs the real CLI (`naive box pin move`). Nothing here uses an in-memory file
// system.
//
//   node packages/naive/src/platform/graph/wire-timeline-versions-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect } from "effect";
import { nodeFs, VentureFs } from "../../core/effect/fs.ts";
import { record } from "../../core/provenance.ts";
import { actOf, keyIdOf, newKeyPair, signAct } from "../../core/signing.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { readAll, timelineOf } from "./checkpoints.ts";
import { nodeId, type KindId } from "../../../../kernel/src/machine/machine.ts";
import { appendLine } from "./timeline.ts";
import {
  createRegistry, eventVersionOf, moveBoxReleasePin, readUpcastedTimeline, RELEASE_PIN_FILE,
  SNAPSHOTS_FILE, verifySignedSnapshot, type SignedSnapshot, type UpcasterRegistry,
} from "./upcasters.ts";
import { registerProductionUpcaster } from "./timeline-versions.ts";

const ROOT = new URL("../../../../../", import.meta.url).pathname;
const NAIVE = join(ROOT, "packages/naive/src/interfaces/cli/naive.ts");
const INIT = join(ROOT, "packages/naive/src/engine/init-venture.ts");
const budgetNode = nodeId("budget" as KindId, "q1");

let passed = 0;
let failed = 0;
const test = (name: string, fn: () => void | Promise<void>): Promise<void> =>
  Promise.resolve().then(fn).then(
    () => { passed++; console.log(`ok ${name}`); },
    (e: unknown) => { failed++; console.log(`FAIL ${name}\n  ${e instanceof Error ? e.message : String(e)}`); },
  );
const must = (ok: boolean, why: string): void => { if (!ok) throw new Error(why); };

const onDisk = <A, E>(effect: Effect.Effect<A, E, "kernel/Files">): Promise<A> =>
  Effect.runPromise(Effect.provideService(effect, VentureFs, nodeFs));
const exitOnDisk = <A, E>(effect: Effect.Effect<A, E, "kernel/Files">) =>
  Effect.runPromiseExit(Effect.provideService(effect, VentureFs, nodeFs));

const cleanEnv = (extra: Record<string, string> = {}): NodeJS.ProcessEnv => {
  const e: NodeJS.ProcessEnv = { ...process.env };
  for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(e, k);
  return { ...e, ...extra };
};

interface Venture { readonly dir: string; readonly keys: string; readonly cleanup: () => void }

/** A real venture on disk, with its own key store folder outside the venture. */
function newVenture(name: string): Venture {
  const ws = mkdtempSync(join(tmpdir(), `wire-timeline-${name}-`));
  const dir = join(ws, "biz");
  const keys = join(ws, "config", "keys");
  const init = spawnSync(process.execPath, [INIT, dir, name], { encoding: "utf8", env: cleanEnv() });
  must(init.status === 0, `init-venture failed: ${init.stderr}`);
  return { dir, keys, cleanup: () => rmSync(ws, { recursive: true, force: true }) };
}

/** Files a person's or a worker's private key in the key store, as platform/key-store.ts writes it. */
function holdKey(v: Venture, holder: { kind: "person" | "worker"; id: string }, key: { publicKey: string; privateKeyPem: string }): string {
  mkdirSync(v.keys, { recursive: true, mode: 0o700 });
  const id = keyIdOf(key.publicKey);
  writeFileSync(join(v.keys, `${id}.json`), `${JSON.stringify({ id, holder, public_key: key.publicKey, private_key: key.privateKeyPem }, null, 2)}\n`, { mode: 0o600 });
  return id;
}

const cli = (v: Venture, args: string[], extra: Record<string, string> = {}) => {
  const r = spawnSync(process.execPath, [NAIVE, ...args, "--venture", v.dir], {
    cwd: v.dir, encoding: "utf8", env: cleanEnv({ NAIVE_CONFIG_HOME: join(v.keys, ".."), ...extra }),
  });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
};

const runsPath = (dir: string): string => ventureFile(dir, ".naive/workflow-runs.jsonl");
const jsonl = (path: string): Record<string, unknown>[] =>
  existsSync(path) ? readFileSync(path, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l) as Record<string, unknown>) : [];
const snapshots = (dir: string): SignedSnapshot[] => jsonl(join(dir, SNAPSHOTS_FILE)) as unknown as SignedSnapshot[];
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Every event stored on the runs journal, as written on disk. */
const storedRunEvents = (dir: string): Record<string, unknown>[] =>
  jsonl(runsPath(dir)).flatMap((l) => (Array.isArray(l.events) ? (l.events as Record<string, unknown>[]) : []));

/** Appends one budget.set event to the runs journal through the timeline's production append. */
const appendBudget = (dir: string, version: number | null, payload: Record<string, unknown>, key: string) =>
  onDisk(appendLine(dir, "runs", { kind: "run" }, [{ node: budgetNode, kind: "budget.set", payload: version === null ? payload : { ...payload, event_version: version } }], key));

/** Every budget.set event a production read returns, from the decoded events or the line's stored events. */
async function readBudgetEvents(dir: string): Promise<{ version: number; payload: unknown }[]> {
  const tl = await onDisk(timelineOf(dir));
  const out: { version: number; payload: unknown }[] = [];
  for (const line of tl.lines) {
    if (line.events.length > 0) {
      for (const ev of line.events) if (ev.kind === "budget.set") out.push({ version: eventVersionOf(ev), payload: ev.payload });
      continue;
    }
    const raw = line.line["events"];
    if (!Array.isArray(raw)) continue;
    for (const ev of raw) {
      if (isRecord(ev) && ev["kind"] === "budget.set") out.push({ version: eventVersionOf({ kind: "budget.set", payload: ev["payload"], version: ev["version"] }), payload: ev["payload"] });
    }
  }
  return out;
}

const dollarsToCents = (p: unknown): unknown => {
  const rec = isRecord(p) ? p : {};
  const { dollars, ...rest } = rec as { dollars?: number };
  return { ...rest, cents: typeof dollars === "number" ? dollars * 100 : rec["cents"], currency: "USD" };
};
const registryOf = (steps: { kind: string; from: number; to: number; upcast: (_p: unknown) => unknown }[]): UpcasterRegistry => {
  const r = createRegistry(steps);
  if (r.ok === false) throw new Error(r.why);
  return r.registry;
};

/** Writes a release pin record as moveBoxReleasePin writes it, for a box whose pin moved to target versions. */
function writePin(dir: string, releasePin: string, targets: Record<string, number>): void {
  mkdirSync(join(dir, ".naive/graph"), { recursive: true });
  writeFileSync(join(dir, RELEASE_PIN_FILE), `${JSON.stringify({ release_pin: releasePin, target_versions: targets, snapshot_head: null, last_seq: null, cut_reason: "explicit-release-pin-move", at: "2026-12-21T00:00:00.000Z", moved_by: "founder" }, null, 2)}\n`);
}

const moveArgs = (to: string, targets: string, by = "founder") => ["box", "pin", "move", "--to", to, "--targets", targets, "--by", by];

/** Every file under a folder with its bytes, to show a refused move wrote nothing. */
function treeOf(dir: string): string {
  const out: string[] = [];
  const walk = (d: string): void => {
    for (const name of readdirSync(d).sort()) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else out.push(`${p.slice(dir.length)}:${readFileSync(p, "utf8")}`);
    }
  };
  walk(dir);
  return out.join("\n");
}

await test("appendJournal stamps the version of every event a production write appends (EE-391)", async () => {
  const v = newVenture("stamp");
  try {
    // A record write through provenance, the writer behind the router.
    writeFileSync(join(v.dir, "strategy/note.json"), JSON.stringify({ a: 1 }));
    record(v.dir, { entity: "strategy/note.json", route: "strategy/note", activity: "write", agent: { kind: "person", via: "cli" } });
    const provEvents = jsonl(ventureFile(v.dir, "provenance.jsonl")).flatMap((l) => (Array.isArray(l.events) ? (l.events as Record<string, unknown>[]) : []));
    must(provEvents.length > 0, "the venture has provenance events");
    const unstamped = provEvents.filter((ev) => !(isRecord(ev.payload) && Number.isInteger(ev.payload["event_version"]) && (ev.payload["event_version"] as number) >= 1));
    must(unstamped.length === 0, `${unstamped.length} of ${provEvents.length} provenance events were written with no event_version, for example ${JSON.stringify(unstamped[0])}`);

    // A timeline append that names no version is stamped v1.
    await appendBudget(v.dir, null, { dollars: 10 }, "stamp-k1");
    // A timeline append that names its version keeps it.
    await appendBudget(v.dir, 2, { cents: 500, currency: "USD" }, "stamp-k2");
    const runs = storedRunEvents(v.dir);
    must(runs.length === 2, `two runs events, got ${runs.length}`);
    const first = runs[0]!.payload;
    const second = runs[1]!.payload;
    must(isRecord(first) && first["event_version"] === 1 && first["dollars"] === 10, `an event written with no version is stamped v1 and keeps its payload, got ${JSON.stringify(first)}`);
    must(isRecord(second) && second["event_version"] === 2, `an event written at v2 keeps v2, got ${JSON.stringify(second)}`);
  } finally { v.cleanup(); }
});

await test("a production read refuses when an event has no upcaster chain to the release pin's target (EE-391)", async () => {
  const v = newVenture("read-refuse");
  try {
    await appendBudget(v.dir, 1, { dollars: 10 }, "rr-k1");
    writePin(v.dir, "naive-0.2.0", { "budget.set": 2 });
    const exit = await exitOnDisk(timelineOf(v.dir));
    must(exit._tag === "Failure", "timelineOf returned the raw v1 events although the release pin targets budget.set v2 and no upcaster is shipped: the read did not go through readUpcastedTimeline");
    const direct = await exitOnDisk(readUpcastedTimeline(v.dir, { "budget.set": 2 }, registryOf([])));
    must(direct._tag === "Failure", "readUpcastedTimeline refuses the same read");
  } finally { v.cleanup(); }
});

await test("a production read upcasts old events on the fly from the latest signed snapshot and never rewrites a line (EE-391)", async () => {
  const v = newVenture("read-upcast");
  try {
    // The shipped upcaster registry starts empty, so the test ships the budget.set v1 -> v2 step production reads use.
    registerProductionUpcaster({ kind: "budget.set", from: 1, to: 2, upcast: dollarsToCents });
    await appendBudget(v.dir, 1, { dollars: 10 }, "ru-k1");
    await appendBudget(v.dir, 1, { dollars: 25 }, "ru-k2");
    const founder = newKeyPair();
    const box = newKeyPair();
    const before = readFileSync(runsPath(v.dir), "utf8");
    const act = signAct(actOf({ business: "biz", route: "box/release-pin", action: "move", input: { releasePin: "naive-0.2.0" }, holder: { kind: "person", id: "founder" }, at: "2026-12-21T01:00:00.000Z" }), founder.privateKeyPem, founder.publicKey);
    await onDisk(moveBoxReleasePin(v.dir, {
      business: "biz", releasePin: "naive-0.2.0", targetVersions: { "budget.set": 2 }, signedAct: act, actorPublicKey: founder.publicKey,
      snapshotPrivateKeyPem: box.privateKeyPem, snapshotPublicKey: box.publicKey, at: "2026-12-21T01:00:00.000Z",
      computeStateImage: (evs) => ({ count: evs.length }),
    }, registryOf([{ kind: "budget.set", from: 1, to: 2, upcast: dollarsToCents }])));
    // An event written after the move, still at v1 on disk, must also be read upcast.
    await appendBudget(v.dir, 1, { dollars: 5 }, "ru-k3");
    const after = readFileSync(runsPath(v.dir), "utf8");
    const events = await readBudgetEvents(v.dir);
    must(events.length >= 1, "the production read returns the budget.set events after the snapshot");
    for (const ev of events) {
      must(ev.version === 2, `a production read returns budget.set at the pin's target v2, got v${ev.version}: ${JSON.stringify(ev.payload)}`);
      must(isRecord(ev.payload) && typeof ev.payload["cents"] === "number", `a production read returns the upcast payload with cents, got ${JSON.stringify(ev.payload)}`);
    }
    must(after.startsWith(before), "the journal bytes written before the read are unchanged");
    await onDisk(readAll(v.dir, { on: "2026-12-21T02:00:00.000Z" as never, kinds: new Map(), write: false }));
    must(readFileSync(runsPath(v.dir), "utf8") === after, "a graph read never rewrites the journal");
  } finally { v.cleanup(); }
});

await test("naive box pin move refuses a move with no upcaster chain, naming the kind and the missing step, and writes nothing (Upcast-nocheck)", async () => {
  const v = newVenture("move-refuse");
  try {
    const founder = newKeyPair();
    holdKey(v, { kind: "person", id: "founder" }, founder);
    await appendBudget(v.dir, 1, { dollars: 10 }, "mr-k1");
    const before = treeOf(v.dir);
    const r = cli(v, moveArgs("naive-0.2.0", "budget.set=2"));
    must(r.status !== 0, `the move is refused, got exit ${r.status}: ${r.out}`);
    must(/budget\.set/.test(r.out) && /v1 -> v2|missing (upcaster|step)/.test(r.out), `the refusal names budget.set and the missing step v1 -> v2, got: ${r.out}`);
    must(snapshots(v.dir).length === 0, "a refused move cuts no snapshot");
    must(!existsSync(join(v.dir, RELEASE_PIN_FILE)), "a refused move records no release pin");
    must(treeOf(v.dir) === before, "a refused move writes nothing");
  } finally { v.cleanup(); }
});

await test("naive box pin move admits only a person's act", async () => {
  const v = newVenture("move-person");
  try {
    const worker = newKeyPair();
    holdKey(v, { kind: "worker", id: "bot-1" }, worker);
    const r = cli(v, moveArgs("naive-0.1.0", "", "bot-1"), { MENTURA_ACTOR: "agent", MENTURA_ACTOR_ID: "bot-1" });
    must(r.status !== 0, `an agent cannot move a box release pin, got exit ${r.status}: ${r.out}`);
    must(/person/.test(r.out) && !/no route box|not built/.test(r.out), `the command is built and refuses the agent because only a person moves the pin, got: ${r.out}`);
    must(snapshots(v.dir).length === 0 && !existsSync(join(v.dir, RELEASE_PIN_FILE)), "a refused move writes nothing");
  } finally { v.cleanup(); }
});

await test("each explicit naive box pin move cuts exactly one signed snapshot, and reads and writes cut none (EE-482)", async () => {
  const v = newVenture("move-snapshot");
  try {
    const founder = newKeyPair();
    holdKey(v, { kind: "person", id: "founder" }, founder);
    await appendBudget(v.dir, 1, { dollars: 10 }, "ms-k1");
    const before = readFileSync(runsPath(v.dir), "utf8");

    const first = cli(v, moveArgs("naive-0.1.1", "budget.set=1"));
    must(first.status === 0, `a person's move to the versions already written is admitted, got exit ${first.status}: ${first.out}`);
    let snaps = snapshots(v.dir);
    must(snaps.length === 1, `one explicit move cuts exactly one snapshot, got ${snaps.length}`);
    must(snaps[0]!.snapshot.cut_reason === "explicit-release-pin-move", "the snapshot is cut for the explicit release pin move");
    must(snaps[0]!.snapshot.release_pin === "naive-0.1.1", `the snapshot names the new release pin, got ${snaps[0]!.snapshot.release_pin}`);
    const pin = JSON.parse(readFileSync(join(v.dir, RELEASE_PIN_FILE), "utf8")) as { release_pin?: string };
    must(pin.release_pin === "naive-0.1.1", `the release pin record names naive-0.1.1, got ${JSON.stringify(pin)}`);

    // Reads and writes between moves cut no snapshot: no schedule, no every N events.
    await onDisk(timelineOf(v.dir));
    await appendBudget(v.dir, 1, { dollars: 3 }, "ms-k2");
    await onDisk(readAll(v.dir, { on: "2026-12-21T02:00:00.000Z" as never, kinds: new Map(), write: false }));
    must(snapshots(v.dir).length === 1, `reads and writes cut no snapshot, got ${snapshots(v.dir).length}`);

    const second = cli(v, moveArgs("naive-0.1.2", "budget.set=1"));
    must(second.status === 0, `a second explicit move is admitted, got exit ${second.status}: ${second.out}`);
    snaps = snapshots(v.dir);
    must(snaps.length === 2, `two explicit moves cut exactly two snapshots, got ${snaps.length}`);
    must(readFileSync(runsPath(v.dir), "utf8").startsWith(before), "a pin move never rewrites prior journal lines");
  } finally { v.cleanup(); }
});

await test("the signed snapshot a move cuts verifies with the key that signed it", async () => {
  const v = newVenture("move-verify");
  try {
    const founder = newKeyPair();
    holdKey(v, { kind: "person", id: "founder" }, founder);
    const r = cli(v, moveArgs("naive-0.1.1", ""));
    must(r.status === 0, `the move is admitted, got exit ${r.status}: ${r.out}`);
    const snaps = snapshots(v.dir);
    must(snaps.length === 1, `one snapshot, got ${snaps.length}`);
    const ok = verifySignedSnapshot(snaps[0]!, founder.publicKey);
    must(ok.ok, `the snapshot verifies with the person's key: ${ok.ok === false ? ok.why : ""}`);
  } finally { v.cleanup(); }
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
