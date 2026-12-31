#!/usr/bin/env node
// Two commands changing one record at once, for the commands that write a record outside the router: a goal's status,
// a part of the target, a phase's exit criteria, the phase itself, a publication, an artifact, a field's visibility
// and a page of prose. Each reads a record, changes part of it and writes it whole, so a command judged from bytes
// that no longer stand would write away what landed in between. One command runs in its own process and is stopped
// after it read and before it writes (pause-before-write.ts), the other runs, and the first goes on.
//
//   node packages/naive/src/interfaces/tests/writer-race-test.ts

import { createHash } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { call } from "../../router/router.ts";
import { blobSha } from "../../store/connectors/contract.ts";
import { claims } from "./moving-records.ts";

const { expect, end } = claims();
const src = new URL("../../", import.meta.url).pathname;
const HOOK = join(src, "interfaces/tests/pause-before-write.ts");
for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, k);
process.env.MENTURA_ACTOR = "person";

interface Ran { readonly status: number | null; readonly out: string }
const ws = mkdtempSync(join(tmpdir(), "writer-race-"));
let businesses = 0;

/** A command as node's arguments: a file of this repository's source and its arguments, or a script. */
const command = (args: readonly string[]): string[] => args[0] === "-e" ? ["--input-type=module", ...args] : [join(src, args[0] ?? ""), ...args.slice(1)];

/** A business of its own for each case, with one founder, and the commands of this repository run on it. */
function business() {
  const id = `v${++businesses}`, dir = join(ws, id);
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, id], { encoding: "utf8" });
  if (init.status !== 0) throw new Error(`init-venture failed: ${init.stderr}`);
  const put = (rel: string, v: unknown): void => { mkdirSync(join(dir, rel, ".."), { recursive: true }); writeFileSync(join(dir, rel), typeof v === "string" ? v : `${JSON.stringify(v, null, 2)}\n`); };
  put("people/people.json", { venture: id, mode: "solo", people: [{ id: "founder", name: "Torian", role: "founder" }] });
  // A script finds this repository's packages from the folder it runs in.
  const cwd = (args: readonly string[]): string => (args[0] === "-e" ? src : dir);
  let runs = 0;
  return {
    id, dir, put,
    read: (rel: string) => JSON.parse(readFileSync(join(dir, rel), "utf8")),
    text: (rel: string): string => readFileSync(join(dir, rel), "utf8"),
    /** A person's write through the router. */
    write: (route: string, input: unknown, base?: string) => call({ venture: id, workspace: ws, route, action: "write", actor: "person", input, ...(base ? { base } : {}) }) as Promise<{ ok: boolean; error?: string }>,
    run: (args: readonly string[]): Ran => { const r = spawnSync(process.execPath, command(args), { cwd: cwd(args), encoding: "utf8" }); return { status: r.status, out: r.stdout + r.stderr }; },
    /** The same command in a process that stops at its first write, or at the first write of a path ending in `at`. */
    stopped: async (args: readonly string[], at?: string) => {
      const gate = join(ws, `gate-${id}-${++runs}`);
      const child = spawn(process.execPath, ["--import", HOOK, ...command(args)], { cwd: cwd(args), env: { ...process.env, RACE_DIR: dir, RACE_GATE: gate, ...(at ? { RACE_AT: at } : {}) } });
      let out = "", exited = false;
      child.stdout.on("data", (d) => { out += d; });
      child.stderr.on("data", (d) => { out += d; });
      const done = new Promise<Ran>((ok) => child.on("close", (status) => { exited = true; ok({ status, out }); }));
      const late = Date.now() + 60000;
      while (!existsSync(`${gate}.ready`) && !exited && Date.now() < late) await new Promise((ok) => setTimeout(ok, 10));
      if (!existsSync(`${gate}.ready`)) throw new Error(`it never stopped at ${at ?? "its first write"}: ${out.slice(0, 600)}`);
      return { go: (): Promise<Ran> => { writeFileSync(`${gate}.go`, ""); return done; }, kill: (): Promise<Ran> => { child.kill("SIGKILL"); return done; } };
    },
  };
}

/** A person's write through the router, as a script a process of its own runs. */
const routed = (b: { id: string }, route: string, input: unknown, base?: string): string[] => ["-e", `import { call } from ${JSON.stringify(join(src, "router/router.ts"))};
const r = await call(${JSON.stringify({ venture: b.id, workspace: ws, route, action: "write", actor: "person", input, ...(base ? { base } : {}) })}); console.log(JSON.stringify(r)); process.exitCode = r.ok ? 0 : 1;`];

const FILES = join(src, "engine/publish.ts");
/** Runs publishing's own program with its capability opened, as publish-test.ts does, and prints how it ended. */
const publishing = (b: { dir: string }, call: string): string[] => ["-e", `
import { Effect, Layer } from "effect";
import { NodeFs } from ${JSON.stringify(join(src, "core/effect/fs.ts"))};
import { Deployer } from ${JSON.stringify(join(src, "engine/deploy.ts"))};
import { build as buildEffect, publish, rollback, stale, PublishLock } from ${JSON.stringify(FILES)};
const dir = ${JSON.stringify(b.dir)}, by = { by: "Torian" };
const run = (e) => Effect.runPromise(e.pipe(Effect.provide(Layer.provideMerge(Layer.merge(Deployer.layer, Layer.succeed(PublishLock, () => null)), NodeFs))));
const build = (...a) => run(buildEffect(...a));
try { await (${call}); console.log("done"); } catch (e) { console.log(e.message); process.exitCode = 1; }`];

/** A business with two channels, each with a page built and ready to go out. */
function publisher() {
  const b = business();
  const channel = (id: string) => ({ id, name: id, kind: "docs-site", rules: [], deploy: { adapter: "folder", path: join(b.dir, "_private/host", id), file: "index.md" } });
  b.put("governance/publication-policy.json", { venture: b.id, channels: [channel("docs"), channel("help")] });
  b.put("governance/delegation.json", { founder: ["Torian"], delegations: [] });
  const page = (id: string, words: string): void => b.put(`marketing/content/${id}.mdx`, `---\npublish: true\napproved_by: Torian\nchannel: ${id}\n---\n${words}\n`);
  const run = (call: string): Ran => b.run(publishing(b, call));
  const must = (call: string): void => { const r = run(call); if (r.status !== 0) throw new Error(`${call}: ${r.out}`); };
  page("docs", "A page about deciding.");
  page("help", "A page about asking for help.");
  must(`build(dir, "docs")`); must(`build(dir, "help")`);
  const entry = (id: string) => b.read("governance/publications.json").entries.find((e: { channel: string }) => e.channel === id);
  return { ...b, page, call: run, must, entry, hold: (call: string, at?: string) => b.stopped(publishing(b, call), at) };
}

/** Where a command stops before it writes one record: at the record's own lock, or at the record when it takes none. */
const before = (logical: string): string => `${logical},${logical}.tmp,.naive/locks/${createHash("sha256").update(logical).digest("hex").slice(0, 16)}.lock`;

/** Runs one case, and counts a case that cannot run as failed. */
const kase = async (name: string, body: () => Promise<void>): Promise<void> => {
  try { await body(); } catch (e) { expect(`${name}: runs`, false, e instanceof Error ? e.message : String(e)); }
};

try {
  await Promise.all([
    kase("goal", async () => {
      const b = business();
      b.put("strategy/goals/first-ten.json", { id: "first-ten", statement: "Ten customers pay", kind: "venture", status: "active", status_by: "Torian" });
      const met = await b.stopped(["engine/goals.ts", b.dir, "status", "first-ten", "met", "--by", "Torian", "--note", "Ten paid"]);
      const dropped = b.run(["engine/goals.ts", b.dir, "status", "first-ten", "dropped", "--by", "Torian"]);
      const late = await met.go();
      expect("goal: one a person dropped is not then met by a command that read it before", dropped.status === 0 && late.status !== 0 && b.read("strategy/goals/first-ten.json").status === "dropped", { dropped, late, stored: b.read("strategy/goals/first-ten.json") });
    }),
    kase("killed", async () => {
      const b = business(), file = "strategy/goals/first-ten.json";
      b.put(file, { id: "first-ten", statement: "Ten customers pay", kind: "venture", status: "active", status_by: "Torian" });
      const was = b.text(file);
      const met = await b.stopped(["engine/goals.ts", b.dir, "status", "first-ten", "met", "--by", "Torian", "--note", "Ten paid"], `${file},${file}.tmp`);
      await met.kill();
      const kept = b.text(file) === was;
      const dropped = b.run(["engine/goals.ts", b.dir, "status", "first-ten", "dropped", "--by", "Torian"]);
      expect("goal: a command killed as it writes changes nothing, and the next one goes on", kept && dropped.status === 0 && b.read(file).status === "dropped", { kept, dropped, stored: b.read(file) });
    }),
    kase("target", async () => {
      const b = business();
      const part = (id: string, cell: string) => ({ id, slot: { anatomy: "business-model", cell }, value: `The ${id}.`, origin: { kind: "original" } });
      b.put("strategy/target/business.json", { level: "business", parts: [part("cheap-base", "pricing"), part("paid-extras", "revenue")] });
      const one = await b.stopped(["engine/target.ts", b.dir, "accept", "cheap-base", "--by", "Torian"]);
      const two = b.run(["engine/target.ts", b.dir, "accept", "paid-extras", "--by", "Torian"]);
      const late = await one.go();
      const by = (): (string | undefined)[] => b.read("strategy/target/business.json").parts.map((p: { accepted_by?: string }) => p.accepted_by);
      expect("target: a part a person accepted stays accepted when an accept of another part lands after it", two.status === 0 && by()[1] === "Torian", { two, late, by: by() });
      expect("target: the late accept lands or says it did not", (late.status === 0) === (by()[0] === "Torian"), { late, by: by() });
    }),
    kase("require", async () => {
      const b = business();
      const one = await b.stopped(["engine/lifecycle.ts", b.dir, "require", "Ten founders asked for it", "--by", "Torian"]);
      const two = b.run(["engine/lifecycle.ts", b.dir, "require", "Three paid a deposit", "--by", "Torian"]);
      const late = await one.go();
      const said = b.read("strategy/exit-criteria/discovery.json").criteria.map((c: { statement: string }) => c.statement);
      expect("criteria: both of two stated at once are kept", two.status === 0 && late.status === 0 && said.includes("Ten founders asked for it") && said.includes("Three paid a deposit"), { two, late, said });
    }),
    kase("meet", async () => {
      const b = business();
      b.put("strategy/exit-criteria/discovery.json", { phase: "discovery", criteria: [{ id: "asked", statement: "Ten founders asked for it" }, { id: "paid", statement: "Three paid a deposit" }] });
      const one = await b.stopped(["engine/lifecycle.ts", b.dir, "meet", "asked", "--by", "Torian"]);
      const two = b.run(["engine/lifecycle.ts", b.dir, "meet", "paid", "--by", "Torian"]);
      const late = await one.go();
      const met = b.read("strategy/exit-criteria/discovery.json").criteria.map((c: { met?: unknown }) => !!c.met);
      expect("criteria: both of two marked met at once stay met", two.status === 0 && late.status === 0 && met.every(Boolean), { two, late, met });
    }),
    kase("phase", async () => {
      const b = business();
      const one = await b.stopped(["engine/lifecycle.ts", b.dir, "advance", "validation", "--by", "Torian", "--override", "ten founders already pay"], before("venture.json"));
      const said = await b.write("strategy/core", { promise: "Decisions in a day" });
      const late = await one.go();
      const v = b.read("venture.json");
      expect("phase: the founder's words written while the phase moved are kept, and the phase moved", said.ok && late.status === 0 && v.phase === "validation" && v.core?.promise === "Decisions in a day", { said, late, v });
    }),
    kase("core", async () => {
      const b = business();
      b.put("venture.json", { ...b.read("venture.json"), phase: "validation" });
      const one = await b.stopped(routed(b, "strategy/core", { promise: "Decisions in a day" }), before("venture.json"));
      const moved = b.run(["engine/lifecycle.ts", b.dir, "recycle", "discovery", "--by", "Torian", "--why", "the problem was wrong"]);
      const late = await one.go();
      const v = b.read("venture.json");
      expect("phase: a phase that moved while the founder's words were being written stays moved, and the words land or are refused", moved.status === 0 && v.phase === "discovery" && (late.status === 0) === (v.core?.promise === "Decisions in a day"), { moved, late, v });
    }),
    kase("prose", async () => {
      const b = business();
      const route = "marketing/content/home", page = (words: string) => ({ text: `---\nvariant_of: strategy/problem.json#statement\npublish: false\n---\n${words}\n` });
      const made = await b.write(route, page("First."));
      const file = "marketing/content/home.mdx", read = blobSha(b.text(file));
      const one = await b.stopped(routed(b, route, page("Mine."), read));
      const two = await b.write(route, page("Theirs."), read);
      const late = await one.go();
      expect("prose: of two writes that name the version they read, the later is refused and the first one's words stay", made.ok && two.ok && late.status !== 0 && b.text(file).includes("Theirs."), { made, two, late, text: b.text(file) });
      const old = await b.write(route, page("Old."), read);
      expect("prose: a write that names an older version is refused", !old.ok && b.text(file).includes("Theirs."), old);
    }),
    kase("two channels", async () => {
      const b = publisher();
      const one = await b.hold(`run(publish(dir, "docs", by))`, "index.md");
      const two = b.call(`run(publish(dir, "help", by))`);
      const late = await one.go();
      expect("publish: two channels published at once are both on the manifest, live", two.status === 0 && late.status === 0 && b.entry("docs")?.deployment?.state === "live" && b.entry("help")?.deployment?.state === "live", { two, late, m: b.read("governance/publications.json") });
    }),
    kase("one channel", async () => {
      const b = publisher();
      const one = await b.hold(`run(publish(dir, "docs", by))`, before("governance/publications.json"));
      b.page("docs", "A newer page about deciding."); b.must(`build(dir, "docs")`);
      b.must(`run(publish(dir, "docs", by))`);
      const sha = b.entry("docs").sha256;
      const late = await one.go();
      expect("publish: a publish judged before another one of the channel does not put its older page over it", late.status !== 0 && b.entry("docs")?.sha256 === sha && readFileSync(join(b.dir, "_private/host/docs/index.md"), "utf8").includes("newer page"), { late, entry: b.entry("docs") });
    }),
    kase("stale", async () => {
      const b = publisher();
      b.must(`run(publish(dir, "docs", by))`);
      b.page("docs", "A newer page about deciding.");
      const one = await b.hold(`stale(dir)`);
      b.must(`run(publish(dir, "help", by))`);
      const late = await one.go();
      expect("publish: marking a page stale keeps a publication made meanwhile", late.status === 0 && b.entry("docs")?.stale === true && b.entry("help")?.deployment?.state === "live", { late, m: b.read("governance/publications.json") });
    }),
    kase("artifact", async () => {
      const b = publisher();
      const one = await b.hold(`run(publish(dir, "docs", by))`, "index.md");
      b.page("docs", "A newer page about deciding."); b.must(`build(dir, "docs")`);
      const built = b.read("artifacts/docs.json").output.sha256;
      const late = await one.go();
      const a = b.read("artifacts/docs.json");
      expect("artifact: a page built while an earlier one was going out keeps its own record", a.output.sha256 === built && a.published === true, { late, a, built });
      b.page("docs", "The newest page about deciding.");
      const two = await b.hold(`build(dir, "help")`, before("artifacts/help.json"));
      b.must(`run(publish(dir, "help", by))`);
      const later = await two.go();
      expect("artifact: a build that lands after a publish keeps the mark that it was published", later.status === 0 && b.read("artifacts/help.json").published === true, { later, a: b.read("artifacts/help.json") });
    }),
    kase("visibility", async () => {
      const b = business();
      b.put("strategy/problem.json", { venture: b.id, statement: "Building is easy now.", segment: "founders", evidence: [] });
      const set = (field: string): string[] => ["-e", `import { setLevel } from ${JSON.stringify(join(src, "engine/visibility.ts"))}; const r = setLevel(${JSON.stringify(b.dir)}, "strategy/problem.json", ${JSON.stringify(field)}, "public", { by: "founder" }); console.log(JSON.stringify(r)); process.exitCode = r.ok ? 0 : 1;`];
      const one = await b.stopped(set("statement"));
      const two = b.run(set("segment"));
      const late = await one.go();
      const f = b.read("strategy/problem.visibility.json").fields;
      expect("visibility: both of two fields approved at once stay approved", two.status === 0 && late.status === 0 && f.statement?.visibility === "public" && f.segment?.visibility === "public", { two, late, f });
    }),
  ]);
} finally {
  rmSync(ws, { recursive: true, force: true });
}
end();
