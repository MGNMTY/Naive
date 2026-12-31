// naive workspace init, rename and the clock (Torian, 2026-10-30): a workspace starts with its clock and
// holds no venture yet, or one created, ported or migrated in. It keeps no calendar of its own (deleted 2026-12-14).
//
//   node packages/naive/src/engine/workspace-init-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { join } from "node:path";
import { due, inDays, localDate, overdue, toInstant, zoneOf } from "../platform/clock.ts";
import { ventureFile } from "../core/venture-paths.ts";

// Every package the framework's runtime and peer dependencies install, their own dependencies included, read from this checkout's node_modules, so an offline install finds each one packed.
const installs = (repo: string, names: string[]): string[] => {
  const req = createRequire(import.meta.url);
  const seen = new Set<string>();
  const walk = (d: string): void => {
    if (seen.has(d)) return;
    let m: { dependencies?: Record<string, string> };
    try { m = req(join(repo, "node_modules", d, "package.json")); } catch { return; }
    seen.add(d);
    for (const x of Object.keys(m.dependencies ?? {})) walk(x);
  };
  names.forEach(walk);
  return [...seen];
};

// CI runs the case that packs and installs the framework as a step of its own (--part 2/2) and the others as another (--part 1/2). With no flag every case runs.
const partAt = process.argv.indexOf("--part"), part = partAt >= 0 ? process.argv[partAt + 1] : "all";
if (part !== "all" && part !== "1/2" && part !== "2/2") { console.error("--part takes 1/2 or 2/2"); process.exit(2); }

const repo = new URL("../../../..", import.meta.url).pathname;
const naive = join(repo, "packages/naive/src/interfaces/cli/naive.ts");
const base = mkdtempSync(join(tmpdir(), "workspace-init-"));
const env = ({ ...process.env, XDG_CONFIG_HOME: join(base, ".config"), NAIVE_AGENT_CMD: `node ${join(repo, "packages/naive/src/records/examples/migrate/agent.ts")}`, CREATE_VENTURE_PROMPTS: "" }) as NodeJS.ProcessEnv;
delete env.MENTURA_WORKSPACE;
const sh = (args: string[], opts: { cwd?: string, input?: string, env?: NodeJS.ProcessEnv } = {}) => spawnSync("node", [naive, ...args], { cwd: base, env, encoding: "utf8", ...opts });
const load = (f: string) => JSON.parse(readFileSync(f, "utf8"));
let failed = 0;
const t = async (name: string, fn: () => unknown, packed = false) => { if (part !== "all" && packed !== (part === "2/2")) return; try { await fn(); console.log(`ok    ${name}`); } catch (e) { failed++; console.log(`FAIL  ${name}\n      ${(e as Error).message}`); } };
const ok = (c: unknown, m?: string) => { if (!c) throw new Error(m ?? "assertion failed"); };
const FLAGS = ["--skip-install", "--no-git", "--layout", "flat"];
const validate = (schema: string, file: string) => spawnSync(process.execPath, [join(repo, "packages/naive/src/records/validate.ts"), "--schema", schema, "--file", file], { encoding: "utf8" });

await t("a named workspace needs no venture: the organization comes first, and its first offering joins it later", () => {
  const r = sh(["workspace", "init", "org", "--name", "An Organization", "--time-zone", "America/Chicago"]);
  ok(r.status === 0 && /naive new/.test(r.stdout), r.stderr + r.stdout);
  const org = join(base, "org"), file = join(org, "naive-workspace.json");
  ok(load(file).name === "An Organization" && load(file).ventures.length === 0, JSON.stringify(load(file)));
  const v = validate("workspace.schema.json", file);
  ok(v.status === 0, v.stdout + v.stderr);
  const made = sh(["new", "first", "--yes", ...FLAGS], { cwd: org });
  ok(made.status === 0, made.stderr + made.stdout);
  ok(load(file).ventures.join() === "first" && load(file).name === "An Organization", JSON.stringify(load(file)));
  ok(sh(["workspace", "init", "org", "--name", "Another"]).status !== 0 && load(file).name === "An Organization", "naming it again is refused");
});

await t("init refuses with neither a name nor a venture to create, port or migrate", () => {
  const r = sh(["workspace", "init", "empty"]);
  ok(r.status === 2 && /--name/.test(r.stderr), r.stderr);
  ok(!existsSync(join(base, "empty")), "nothing is written when it refuses");
  ok(sh(["workspace", "init", "two", "--venture", "A", "--port", base]).status === 2, "two ways in at once are refused");
});

await t("init --venture: Naive workspace by default, with its clock and venture", () => {
  const r = sh(["workspace", "init", "ws", "--venture", "Kettle", "--time-zone", "America/Chicago", ...FLAGS]);
  ok(r.status === 0, r.stderr + r.stdout);
  const ws = join(base, "ws");
  const w = load(join(ws, "naive-workspace.json"));
  ok(w.name === "Naive workspace" && w.timeZone === "America/Chicago" && w.ventures.join() === "kettle", JSON.stringify(w));
  ok(load(join(ws, "kettle/venture.json")).name === "Kettle");
  ok(!existsSync(join(ws, "calendar")), "no calendar folder: times go through a calendar connection");
  ok(zoneOf(join(ws, "kettle")) === "America/Chicago", "a venture reads its workspace's zone");
  const v = validate("workspace.schema.json", join(ws, "naive-workspace.json"));
  ok(v.status === 0, v.stdout + v.stderr);
  ok(sh(["workspace", "init", "ws", "--venture", "Again", ...FLAGS]).status !== 0, "an existing workspace is not initiated twice");
});

await t("a failed init is finished by running it again", () => {
  const r = sh(["workspace", "init", "half", "--venture", "Kettle", "--type", "no-such-type", ...FLAGS]);
  ok(r.status !== 0 && /run the same naive workspace init again/.test(r.stderr), r.stderr);
  ok(!existsSync(join(base, "half/kettle")), "the half-made venture folder is removed");
  const again = sh(["workspace", "init", "half", "--venture", "Kettle", ...FLAGS]);
  ok(again.status === 0, again.stderr + again.stdout);
  ok(load(join(base, "half/naive-workspace.json")).ventures.join() === "kettle", "the re-run lists the venture");
  ok(load(join(base, "half/kettle/venture.json")).name === "Kettle");
});

await t("interactive init with no flags: Naive workspace and My first venture", () => {
  const r = sh(["workspace", "init", "asked", ...FLAGS], { env: { ...env, CREATE_VENTURE_PROMPTS: "1" }, input: "\n\n\n" });
  ok(r.status === 0, r.stderr + r.stdout);
  const w = load(join(base, "asked/naive-workspace.json"));
  ok(w.name === "Naive workspace" && w.ventures.join() === "my-first-venture", JSON.stringify(w));
  ok(load(join(base, "asked/my-first-venture/venture.json")).name === "My first venture");
});

await t("init --port: the venture is named after the folder, and the move is planned", () => {
  const src = join(base, "old-app");
  mkdirSync(src);
  writeFileSync(join(src, "README.md"), "# Old app\n");
  const r = sh(["workspace", "init", "ported", "--name", "Studio", "--port", src, ...FLAGS]);
  ok(r.status === 0, r.stderr + r.stdout);
  const w = load(join(base, "ported/naive-workspace.json"));
  ok(w.name === "Studio" && w.ventures.join() === "old-app", JSON.stringify(w));
  ok(existsSync(ventureFile(join(base, "ported/old-app"), ".release/port-plan.json")) || existsSync(join(base, "ported/old-app/.release/port-plan.json")), "a port plan");
  ok(existsSync(join(src, "README.md")), "nothing moves without --apply --confirm port");
  const a = sh(["workspace", "init", "ported2", "--port", src, "--apply", "--confirm", "port", ...FLAGS]);
  ok(a.status === 0, a.stderr + a.stdout);
  ok(!existsSync(src) && readdirSync(join(base, "ported2/old-app")).length, "moved with --apply --confirm port");
});

await t("init --migrate: the project's rewrite is planned in the new venture", () => {
  const src = join(base, "kettle-src");
  mkdirSync(src);
  writeFileSync(join(src, "README.md"), "# Kettle\n\nA smart kettle for offices. Customers: office managers who run out of hot water.\n");
  const r = sh(["workspace", "init", "migrated", "--migrate", src, "--venture-name", "Kettle Co", ...FLAGS]);
  ok(r.status === 0, r.stderr + r.stdout);
  ok(load(join(base, "migrated/naive-workspace.json")).ventures.join() === "kettle-co");
  ok(existsSync(join(base, "migrated/kettle-co/.release/migrate-plan.json")) || existsSync(ventureFile(join(base, "migrated/kettle-co"), ".release/migrate-plan.json")), "a migrate plan");
});

await t("rename updates the workspace and logs who and when", () => {
  const r = sh(["workspace", "rename", "Torian's", "ventures"], { cwd: join(base, "ws/kettle") });
  ok(r.status === 0, r.stderr + r.stdout);
  ok(load(join(base, "ws/naive-workspace.json")).name === "Torian's ventures");
  const log = readFileSync(join(base, "ws/meta/provenance.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
  ok(log.some((e) => e.action === "workspace-rename" && e.from === "Naive workspace" && e.to === "Torian's ventures"), JSON.stringify(log));
  ok(sh(["workspace", "rename", " "], { cwd: join(base, "ws") }).status !== 0, "an empty name is refused");
});

await t("the clock: local dates in the zone, inDays, due and overdue", () => {
  const at = new Date("2026-10-30T03:30:00Z");
  ok(localDate(at, "America/Chicago") === "2026-10-29" && localDate(at, "Europe/London") === "2026-10-30");
  ok(toInstant("2026-10-29T22:30:00", "America/Chicago").toISOString() === "2026-10-30T03:30:00.000Z");
  ok(inDays("2026-11-01", "America/Chicago", at) === 3 && inDays("2026-10-28", "America/Chicago", at) === -1);
  ok(due("2026-10-29", "America/Chicago", at) && !overdue("2026-10-29", "America/Chicago", at) && overdue("2026-10-28", "America/Chicago", at));
  ok(!due("2026-10-31", "America/Chicago", at));
});

await t("create-venture's own workspace gets the same clock", () => {
  const dir = join(base, "cv");
  mkdirSync(dir);
  const r = spawnSync("node", [join(repo, "packages/create-venture/index.mjs"), "--yes", ...FLAGS], { cwd: dir, env, encoding: "utf8" });
  ok(r.status === 0, r.stderr + r.stdout);
  const w = load(join(dir, "naive-workspace.json"));
  ok(w.name === "Naive workspace" && w.timeZone && !existsSync(join(dir, "calendar")), JSON.stringify(w));
});

const bad = '{"name":"Mine","ventures":["one","two"],';

await t("a workspace file that does not parse stops the command and stays as it was", () => {
  const dir = join(base, "corrupt");
  mkdirSync(dir);
  writeFileSync(join(dir, "naive-workspace.json"), bad);
  const cv = spawnSync("node", [join(repo, "packages/create-venture/index.mjs"), "three", "--yes", ...FLAGS], { cwd: dir, env, encoding: "utf8" });
  ok(cv.status === 1 && /naive-workspace\.json does not parse/.test(cv.stderr), cv.stderr + cv.stdout);
  ok(readFileSync(join(dir, "naive-workspace.json"), "utf8") === bad, "create-venture left the file untouched");
  ok(!existsSync(join(dir, "three")), "no venture folder is made");
  const init = sh(["workspace", "init", dir, "--venture", "Two", ...FLAGS]);
  ok(init.status === 1 && /does not parse/.test(init.stderr), init.stderr + init.stdout);
  ok(readFileSync(join(dir, "naive-workspace.json"), "utf8") === bad, "init left the file untouched");
  ok(sh(["capture", "a note"], { cwd: dir }).status === 1, "capture stops too");
  const nul = join(base, "corrupt-null");
  mkdirSync(nul);
  writeFileSync(join(nul, "naive-workspace.json"), "null");
  ok(sh(["workspace", "init", nul, "--venture", "Two", ...FLAGS]).status === 1, "valid JSON that is not an object stops too");
  ok(readFileSync(join(nul, "naive-workspace.json"), "utf8") === "null");
});

await t("another tool's workspace.json is left alone", () => {
  const dir = join(base, "nx");
  mkdirSync(dir);
  const nx = JSON.stringify({ version: 2, projects: {} });
  writeFileSync(join(dir, "workspace.json"), nx);
  const r = spawnSync("node", [join(repo, "packages/create-venture/index.mjs"), "app", "--yes", ...FLAGS], { cwd: dir, env, encoding: "utf8" });
  ok(r.status === 0, r.stderr + r.stdout);
  ok(readFileSync(join(dir, "workspace.json"), "utf8") === nx, "the other tool's file is untouched");
  ok(load(join(dir, "naive-workspace.json")).ventures.join() === "app", "ours is written beside it");
});

await t("mistakes the flags show are refused before anything is written", () => {
  const src = join(base, "src-a");
  mkdirSync(src);
  writeFileSync(join(src, "README.md"), "# A\n");
  const r = sh(["workspace", "init", "noconfirm", "--port", src, "--apply", ...FLAGS]);
  ok(r.status === 2 && /--apply --confirm port/.test(r.stderr), r.stderr);
  ok(!existsSync(join(base, "noconfirm")), "nothing is left to finish");
  const inside = sh(["workspace", "init", "--port", ".", ...FLAGS], { cwd: src });
  ok(inside.status === 2 && /inside the folder it ports/.test(inside.stderr), inside.stderr);
  ok(readdirSync(src).join() === "README.md", "the source folder is unchanged");
  const fixed = sh(["workspace", "init", "noconfirm", "--port", src, "--apply", "--confirm", "port", ...FLAGS]);
  ok(fixed.status === 0, fixed.stderr + fixed.stdout);
});

await t("a folder left by a stopped run is named, and kept", () => {
  const dir = join(base, "stopped/kettle");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "half.txt"), "x");
  const r = sh(["workspace", "init", "stopped", "--venture", "Kettle", ...FLAGS]);
  ok(r.status === 1 && r.stderr.includes(`${dir} was already there`) && /remove it/.test(r.stderr), r.stderr);
  ok(existsSync(join(dir, "half.txt")), "it may be the founder's folder");
});

await t("a workspace from before the calendar was deleted drops the field and keeps its files", () => {
  const dir = join(base, "old");
  mkdirSync(join(dir, "calendar/events"), { recursive: true });
  writeFileSync(join(dir, "calendar/events/kept.json"), "{}");
  writeFileSync(join(dir, "naive-workspace.json"), JSON.stringify({ schema: "everything-ecosystem", schema_version: "0.5.0", ventures: [], calendar: "calendar/" }));
  const r = spawnSync("node", [join(repo, "packages/create-venture/index.mjs"), "app", "--yes", ...FLAGS], { cwd: dir, env, encoding: "utf8" });
  ok(r.status === 0, r.stderr + r.stdout);
  const w = load(join(dir, "naive-workspace.json"));
  ok(!("calendar" in w) && w.timeZone, JSON.stringify(w));
  const v = validate("workspace.schema.json", join(dir, "naive-workspace.json"));
  ok(v.status === 0, v.stdout + v.stderr);
  ok(existsSync(join(dir, "calendar/events/kept.json")), "the person's calendar files are left where they were");
});

await t("from a packed npm install: naive workspace init makes the workspace and its venture", () => {
  const out = join(base, "pack");
  mkdirSync(out);
  const p = spawnSync("npm", ["pack", "--silent", "--pack-destination", out], { cwd: repo, encoding: "utf8" });
  ok(p.status === 0, p.stderr);
  const app = join(out, "app");
  mkdirSync(app);
  writeFileSync(join(app, "package.json"), "{}");
  // The framework's runtime and peer dependencies (effect, EE-125) come packed from this checkout's node_modules, so the install stays offline.
  // Packing a directory runs its prepare script. The installed copy is already built, so the script runs through /bin/true and the files on disk are what get packed.
  const manifest = JSON.parse(readFileSync(join(repo, "package.json"), "utf8"));
  const deps = installs(repo, Object.keys({ ...manifest.dependencies, ...manifest.peerDependencies }))
    .map((d) => join(out, spawnSync("npm", ["pack", "--script-shell=/bin/true", "--silent", "--pack-destination", out], { cwd: join(repo, "node_modules", d), encoding: "utf8" }).stdout.trim()));
  const i = spawnSync("npm", ["install", "--offline", "--no-audit", "--no-fund", join(out, p.stdout.trim()), ...deps], { cwd: app, encoding: "utf8" });
  ok(i.status === 0, i.stderr);
  const bin = join(app, "node_modules/.bin/naive");
  const r = spawnSync(bin, ["workspace", "init", "ws1", "--venture", "Kettle", ...FLAGS], { cwd: app, env, encoding: "utf8" });
  ok(r.status === 0, r.stderr + r.stdout);
  ok(load(join(app, "ws1/naive-workspace.json")).ventures.join() === "kettle" && existsSync(join(app, "ws1/kettle/venture.json")), "the venture is made and listed");
  ok(!existsSync(join(app, "node_modules/naive-framework/packages/create-venture/test.mjs")), "tests stay out of the package");

  // The compiled package (EE-159): Node refuses to strip types under node_modules, so the installed source of a .ts
  // module does not load, and the same module through the package's exports does, with type stripping off entirely.
  const noStrip = { ...env, NODE_OPTIONS: "--no-experimental-strip-types" };
  const importIn = (spec: string) => spawnSync(process.execPath, ["--input-type=module", "-e", `const m = await import(${JSON.stringify(spec)}); console.log(typeof m.run);`], { cwd: app, env: noStrip, encoding: "utf8" });
  const source = importIn(join(app, "node_modules/naive-framework/packages/naive/src/terms/engine.ts"));
  ok(source.status !== 0 && /ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING|ERR_UNKNOWN_FILE_EXTENSION/.test(source.stderr), `the installed source loads: ${source.stderr}`);
  const compiled = importIn("naive-framework/src/terms/engine.ts");
  ok(compiled.status === 0 && compiled.stdout.trim() === "function", compiled.stderr + compiled.stdout);
  // naive check runs the installed CLI, router and checks from node_modules with no type stripping.
  const c = spawnSync(bin, ["check"], { cwd: join(app, "ws1/kettle"), env: noStrip, encoding: "utf8" });
  ok(c.status === 0 && /all passing/.test(c.stdout), c.stdout + c.stderr);
}, true);

rmSync(base, { recursive: true, force: true });
if (failed) { console.log(`${failed} failed`); process.exit(1); }
console.log("all passed");
