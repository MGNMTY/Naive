// One CLI: naive new starts a venture, and every record command of mentura runs through naive in it.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ventureFile } from "../../core/venture-paths.ts";
import { runSync } from "../../core/effect/run.ts";
import { repo, routes as everyRoute } from "../../router/router.ts";
import { writeHelp } from "../cli/write-help.ts";

const cli = fileURLToPath(new URL("../cli/naive.ts", import.meta.url));
const root = mkdtempSync(join(tmpdir(), "naive-cli-"));
const naive = (cwd: string, ...args: string[]) => spawnSync("node", [cli, ...args], { cwd, encoding: "utf8", env: { ...process.env, MENTURA_WORKSPACE: "" } });
let pass = 0; const t = (n: string, f: () => void) => { f(); pass++; console.log(`pass  ${n}`); };
const dir = join(root, "kettle");

t("naive new scaffolds a venture with create-venture's defaults", () => {
  const r = naive(root, "new", "kettle", "--yes", "--skip-install", "--no-git", "--no-workspace");
  assert.equal(r.status, 0, r.stderr);
  assert.ok(existsSync(join(dir, "venture.json")));
  assert.equal(JSON.parse(readFileSync(join(dir, "venture.json"), "utf8")).id, "kettle");
});

t("a route command runs through naive inside the venture, as mentura <route> <action>", () => {
  const r = naive(dir, "venture", "read");
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout).identity.id, "kettle");
});

t("the decision queue runs through naive", () => {
  const r = naive(dir, "decisions", "--json");
  assert.equal(r.status, 0, r.stderr);
  assert.ok(Array.isArray(JSON.parse(r.stdout).decisions));
});

t("naive help lists naive's commands and the record commands, named naive", () => {
  const r = naive(root, "help");
  assert.equal(r.status, 0);
  assert.match(r.stderr, /^naive new /m);
  assert.match(r.stderr, /^Record commands/m);
  assert.match(r.stderr, /^naive decide /m);
  assert.doesNotMatch(r.stderr, /^mentura /m);
  assert.doesNotMatch(r.stderr, /naive naive/);
});

t("a command asked with --help says what it does and does nothing", () => {
  const before = readdirSync(root).sort();
  const said = (...args: string[]) => { const r = naive(root, ...args, "--help"); assert.equal(r.status, 0, r.stderr); return r.stderr; };
  assert.match(said("capture"), /^naive capture "<text>"/m);
  assert.doesNotMatch(said("capture"), /^naive prereg /m, "only this command's lines");
  assert.match(said("prereg", "register"), /^naive prereg register <id>/m);
  assert.match(said("decide"), /^naive decide /m, "a record command too");
  assert.match(said("strategy/goals"), /^Record commands/m, "a route has no line of its own, so it gets the whole help");
  assert.deepEqual(readdirSync(root).sort(), before, "nothing was written");
});

t("naive check runs every checker that reads a venture, and honours checks.off and checks.warn", () => {
  const units = ["../../checks/", "../../platform/"].map((u) => fileURLToPath(new URL(u, import.meta.url)));
  // The checkers of Naive's own files, and the ones that need an argument a venture folder does not give.
  const notVenture = new Set(["check-activities", "check-folder", "check-anatomy", "check-authority", "check-boundary", "check-capabilities", "check-clock", "check-data-model", "check-decisions", "check-direct-writes", "check-docs-claims", "check-document-contents", "check-document-fetching", "check-document-sources", "check-record-obligations", "check-element-imports", "check-string-references", "check-program-places", "check-request-names", "check-unread-fields", "check-owed-names", "check-source-roles", "check-effect-foundation", "check-element-anatomy", "check-experiments", "check-faithful-author", "check-functions", "check-design-docs", "check-design-docs-baseline", "check-design-docs-models", "check-design-docs-text", "check-design-docs-contracts", "check-gap-table", "check-context-budgets", "check-view-header", "check-view-interfaces", "check-view-sections", "check-integrations", "check-judges", "check-document-exposure",
    "check-language-rubric", "check-ledger-shape", "check-naics", "check-not-built", "check-nouns", "check-patterns", "check-pcf", "check-pcf-elements", "check-phases", "check-programs", "check-ready", "check-record-placement", "check-record-paths", "check-requirements", "check-route-not-path", "check-seams", "check-tools",
    "check-inputs-on-change", "check-types", "check-visibility-rubric", "check-visibility", "check-write-scope"]);
  const all = units.flatMap((u) => readdirSync(u)).filter((f) => /^(check|lint)-[a-z-]+\.ts$/.test(f) && !f.endsWith("-test.ts")).map((f) => f.replace(/\.ts$/, ""));
  const r = naive(dir, "check");
  const ran = new Set([...r.stdout.matchAll(/^(?:pass|FAIL|warn|off )\s+([a-z-]+):/gm)].map((m) => m[1]));
  const missed = all.filter((c) => !notVenture.has(c) && !ran.has(c.replace(/^check-/, "")));
  assert.deepEqual(missed, [], `naive check leaves out: ${missed.join(", ")}`);
  assert.equal(r.status, 0, r.stdout);
  const cfg = ventureFile(dir, "naive.config.json");
  writeFileSync(cfg, JSON.stringify({ ...(existsSync(cfg) ? JSON.parse(readFileSync(cfg, "utf8")) : {}), checks: { off: ["packages/naive/src/checks/check-telos.ts", "packages/naive/src/platform/check-where-used.ts"], warn: [] } }, null, 2));
  const off = naive(dir, "check");
  assert.match(off.stdout, /^off\s+telos: turned off/m, off.stdout + off.stderr);
  assert.doesNotMatch(off.stdout, /^(pass|FAIL)\s+telos:/m);
  // A checker in platform is named by its path there.
  assert.match(off.stdout, /^off\s+where-used: turned off/m, off.stdout + off.stderr);
});

// The hidden layout: the venture record moves
// into the store, so a command finds the venture through isVentureDir and reads the record through ventureFile.
t("a command finds a hidden venture and reads its venture record in the store", () => {
  const up = naive(dir, "upgrade", dir, "--layout", "hidden");
  assert.equal(up.status, 0, up.stderr);
  assert.ok(!existsSync(join(dir, "venture.json")), "venture.json is gone from the top of the folder");
  assert.ok(existsSync(join(dir, ".naive", "business.json")));
  // naive info reads the record itself, so a raw join(dir, "venture.json") would not find it.
  const i = naive(dir, "info");
  assert.equal(i.status, 0, i.stderr);
  assert.match(i.stdout, /^Venture {6}(?!none here).*kettle/m, i.stdout);
  // The venture route is served here too: structure.ts and packages.ts find the business with isVentureDir and
  // read its record with ventureFile, so the manifest the route answers from is built wherever the record sits.
  const r = naive(dir, "venture", "read");
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /kettle/, r.stdout);
});

t("an unknown command is named, and the help is not printed over it", () => {
  const r = naive(root, "no-such-command");
  assert.equal(r.status, 2);
  assert.equal(r.stderr.trim(), "there is no command no-such-command. naive help lists the commands");
});
t("a write with no record says which file it takes, what the record must have and what it may have", () => {
  const r = naive(dir, "supply-chain/bills-of-materials/first-bill", "write");
  assert.equal(r.status, 2, r.stdout);
  assert.match(r.stderr, /naive supply-chain\/bills-of-materials\/first-bill write --input <file\.json> --as person/);
  assert.match(r.stderr, /^ {2}id: first-bill$/m);
  assert.match(r.stderr, /^ {2}lines: a list of at least 1, each a group with item \(text\), quantity \(a number\)$/m);
  assert.match(r.stderr, /^It may also have: .*\brevision\b/m);
  const item = naive(dir, "supply-chain/items/a-part", "write");
  assert.match(item.stderr, /^ {2}kind: one of part, material, packaging, /m);
});
t("the help for a write names the fields of which one is needed, and says when an answer asks for more", () => {
  const queue = naive(dir, "operations/decision-queue", "write");
  assert.match(queue.stderr, /^It must have at least one of these: order, or notes\.$/m);
  assert.match(queue.stderr, /Only a person writes this record, so it needs --as person\.$/m);
  const box = naive(dir, "operations/time-box/first-box", "write");
  assert.match(box.stderr, /^It must have at least one of these: functions, or workflows\.$/m);
  assert.match(box.stderr, /^Some answers ask for more fields/m);
  assert.match(naive(dir, "strategy/core", "write").stderr, /^It must have at least 1 of the fields below\.$/m);
  assert.doesNotMatch(naive(dir, "supply-chain/items/a-part", "write").stderr, /at least one of these|Some answers ask/);
});
t("a record that only Naive writes is not offered to a person to write", () => {
  const r = naive(dir, "purpose/competitor-signals/first-one", "write");
  assert.notEqual(r.status, 0);
  assert.doesNotMatch(r.stderr, /--input <file\.json>/);
  assert.match(r.stderr, /Naive writes/);
});
t("the help for a decision of the workspace keeps the scope in the command", () => {
  const r = naive(dir, "decisions/first-choice", "write", "--scope", "workspace");
  assert.match(r.stderr, /naive decisions\/first-choice write --scope workspace --input <file\.json> --as person/);
});
t("the help for a write says what each line of a list holds, also when another schema describes it", () => {
  const problem = naive(dir, "purpose/validation/problem", "write");
  assert.match(problem.stderr, /^ {2}evidence: a list, each a group with id \(text\), kind \(one of /m);
  const all = join(repo, "packages/naive/src/records"), files = readdirSync(all, { recursive: true, encoding: "utf8" }).filter((x) => x.endsWith(".schema.json"));
  assert.ok(files.length > 100);
  for (const file of files) {
    const help = runSync(writeHelp("a/route", undefined, join(all, file)));
    assert.doesNotMatch(help, /\$ref|undefined/, file);
    const s = JSON.parse(readFileSync(join(all, file), "utf8"));
    for (const k of s.required ?? []) if (s.properties?.[k]?.items?.$ref) assert.doesNotMatch(help, new RegExp(`^ {2}${k}: a list[^,]*, each any value`, "m"), `${file} ${k}`);
  }
});
t("the help says how a record is written from a file", () => {
  assert.match(naive(root, "help").stderr, /naive <route>\/<id> write --input <file\.json> --as person/);
});
t("every record a person can write says what it must have, or that nothing is required, and names each field's kind", () => {
  const wrong = everyRoute().filter((r) => r.kind === "record" && r.form === "json" && r.schema && r.actions.includes("write")).filter((r) => {
    const text = runSync(writeHelp(r.route, "x", join(repo, r.schema as string)));
    return !/^The record (must have:|has no field it must have\.)$/m.test(text) || (/^ {2}\w+: any value/m.test(text) && r.route !== "knowledge/judgment/[id]"); // a judgment's answer is any value
  });
  assert.deepEqual(wrong.map((r) => r.route), []);
});
t("a name that no person's call carries is refused, never dropped", () => {
  const r = naive(root, "strategy/problem", "write", "--venture", "kettle", "--value", "x", "--by", "someone");
  assert.equal(r.status, 2);
  assert.match(r.stderr, /add --as person/);
});

// Output larger than a pipe's buffer reaches a slow reader whole: naive routes was cut at 65,536 bytes before.
const slowRead = (...args: string[]): Promise<string> => new Promise((done, fail) => {
  const p = spawn("node", [cli, ...args], { cwd: root, env: { ...process.env, MENTURA_WORKSPACE: "" } });
  const chunks: Buffer[] = [];
  p.stdout.on("data", (c: Buffer) => chunks.push(c));
  p.stdout.pause();
  setTimeout(() => p.stdout.resume(), 500);
  p.on("error", fail);
  p.on("close", (code) => (code === 0 ? done(Buffer.concat(chunks).toString("utf8")) : fail(new Error(`exit ${code}`))));
});
const routes = await slowRead("routes", "--json");
assert.ok(routes.length > 65_536, `only ${routes.length} bytes`);
assert.ok((JSON.parse(routes) as { route: string }[]).some((r) => r.route === "validation/interviews"));
pass++; console.log("pass  naive routes reaches a slow reader whole, past one pipe buffer");

console.log(`naive-cli: ${pass} passed`);
