// Tests the hidden layout end to end:
// init-venture --layout hidden writes a folder whose top holds the rules for agents and
// one folder per function it runs, every record route reads and writes through the router, provenance and the blob store work, sync
// lists the same records as before and still leaves the store's own internals out, and naive upgrade --layout
// hidden moves a venture there with every logical path resolving where the files went.
//
// The path mapping itself is tested without a venture in packages/naive/src/core/hidden-layout-test.ts.

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { entries } from "../../core/provenance.ts";
import { readBlob } from "../../core/blobs.ts";
import { scopeOf } from "../../core/scope.ts";
import { BUSINESS, HIDDEN, HIDDEN_CONFIG, HISTORY, RECORDS, RULES, layoutOf, logical, logicalFiles, physical, storeIgnore, ventureFile } from "../../core/venture-paths.ts";
import { folderPaths as folderPathsEffect, inFolder } from "../../engine/folder-files.ts";
import { runSync } from "../../core/effect/run.ts";
import { call, registerComputed } from "../../router/router.ts";
import { computedStore } from "../../router/computed.ts";
import { readConfig, writeConfig } from "../../engine/naive-config.ts";
import { routes } from "../../records/routes/routes.ts";
const folderPaths = (dir: string): string[] => runSync(folderPathsEffect(dir));

const repo = new URL("../../../../..", import.meta.url).pathname;
let failed = 0;
const expect = (name: string, ok: unknown, detail = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`); if (!ok) failed++; };

const base = mkdtempSync(join(tmpdir(), "hidden-layout-"));
const ws = join(base, "workspace");
const naive = (...a: string[]) => spawnSync(process.execPath, [join(repo, "packages/naive/src/interfaces/cli/naive.ts"), ...a], { encoding: "utf8", env: { ...process.env, NAIVE_CEILING_DIRECTORIES: base } });
const init = (at: string, id: string, ...a: string[]) => spawnSync(process.execPath, [join(repo, "packages/naive/src/engine/init-venture.ts"), at, id, ...a], { encoding: "utf8" });

// ---------------------------------------------------------------------------------------------------------------
// A new venture on the hidden layout.
// ---------------------------------------------------------------------------------------------------------------

const fresh = join(ws, "ventures/steadfast");
const made = init(fresh, "steadfast", "--layout", "hidden", "--layers", "purpose");
expect("init-venture --layout hidden makes a venture", made.status === 0, made.stdout + made.stderr);
expect("the folder a person opens holds the rules for agents, one folder per function it runs, and nothing else",
  readdirSync(fresh).sort().join(",") === ".claude,.codex,.cursor,.mcp.json,.naive,AGENTS.md,Products,Strategy",
  readdirSync(fresh).sort().join(","));
expect("each of those folders holds its own rules and no record, because the pages come later (naive render folders)",
  ["Strategy", "Products"].every((f) => readdirSync(join(fresh, f)).join(",") === "AGENTS.md"),
  ["Strategy", "Products"].map((f) => `${f}: ${readdirSync(join(fresh, f)).join(",")}`).join(" / "));
expect("no machinery is visible: no venture.json, no naive.config.json, no src/ and no decisions/ at the top",
  !existsSync(join(fresh, "venture.json")) && !existsSync(join(fresh, "naive.config.json")) && !existsSync(join(fresh, "src")) && !existsSync(join(fresh, "decisions")));
expect("the layout is read from the venture record in the hidden store", layoutOf(fresh) === "hidden" && existsSync(join(fresh, BUSINESS)));
expect("the store carries its own .gitignore from the start, so the first commit holds the business and not its internals",
  readFileSync(join(fresh, HIDDEN, ".gitignore"), "utf8") === storeIgnore("hidden"));
expect("the folder is still the project scope level", scopeOf(fresh) === "project");
expect("the store holds the records, the history and the rules where the layout says",
  existsSync(join(fresh, `${RECORDS}/strategy`)) && existsSync(join(fresh, `${HISTORY}/provenance.jsonl`))
  && existsSync(ventureFile(fresh, "decisions")) && existsSync(ventureFile(fresh, "products")));
expect("every file of the venture reads back as the logical path it came from",
  logicalFiles(fresh).every((l) => logical(fresh, physical(fresh, l)) === l),
  logicalFiles(fresh).filter((l) => logical(fresh, physical(fresh, l)) !== l).slice(0, 5).join(", "));

// The router: every record route answers, and a write lands with its provenance line and its blob.
// This test is its own door, so it registers what works out the records that are kept nowhere (EE-639), as every door does.
registerComputed(computedStore);
const reads = routes().filter((r) => r.kind === "record" && (r.actions ?? []).includes("read"));
let threw = "";
let answered = 0;
for (const r of reads) {
  const route = r.route.replace(/\[\.\.\.(\w+)\]/g, "x").replace(/\[(\w+)\]/g, "x");
  try { if ((await call({ venture: "steadfast", route, action: "read", workspace: ws, actor: "person" })).ok) answered++; }
  catch (e) { threw += `${route}: ${e instanceof Error ? e.message : String(e)}\n      `; }
}
expect(`every record route reads through the router (${reads.length} routes)`, answered === reads.length && !threw, threw || `answered ${answered}`);

// The test is about the layout, not the order of work: a person opens the lock on the one program that writes the
// solution (strategy 1.1.2 waits on the strategy intake and the pre-registration), as naive.config.json lets them.
writeConfig(fresh, { ...readConfig(fresh), prerequisites: { set_by: { person: "Torian", at: "2026-12-15T12:00:00Z" }, workflows: { "strategy/1.1.2": { off: ["meeting strategy/1.1.1", "strategy/pre-registration"] } } } });
const solution = { venture: "steadfast", statement: "a weekly plan the owner writes in ten minutes", alternatives: ["a receptionist"], evidence: [] };
const wrote = await call({ venture: "steadfast", route: "validation/solution", action: "write", input: solution, workspace: ws, actor: "person" }) as { ok: boolean, error?: string, result?: { written?: string, draft?: boolean } };
expect("a person's write through the router lands", wrote.ok && wrote.result?.written === "validation/solution.json" && !wrote.result?.draft, wrote.error ?? JSON.stringify(wrote.result));
expect("the record sits in the hidden store at its logical path",
  existsSync(join(fresh, `${RECORDS}/validation/solution.json`)) && ventureFile(fresh, "validation/solution.json") === join(fresh, `${RECORDS}/validation/solution.json`));
const line = entries(fresh).filter((l) => l.entity === "validation/solution.json").at(-1) as { sha256?: string, entity?: string } | undefined;
expect("the write is a provenance line naming the record by its logical path, with its bytes in the blob store",
  !!line?.sha256 && readBlob(fresh, line.sha256)?.toString("utf8") === JSON.stringify(solution, null, 2) + "\n", JSON.stringify(line));

const agentWrite = await call({ venture: "steadfast", route: "validation/solution", action: "write", workspace: ws, actor: "agent", actor_id: "strategy-agent",
  input: { ...solution, statement: "an agent's version" } }) as { ok: boolean, error?: string };
expect("an agent writes through the same router on this layout", agentWrite.ok, agentWrite.error);

// The business's own record, through the router: the `venture` route reads the manifest, views it and checks its
// boundaries wherever the layout keeps the record, and its views write the few fields each one owns.
for (const action of ["read", "view", "check"] as const) {
  const a = await call({ venture: "steadfast", route: "venture", action, workspace: ws, actor: "person" }) as { ok: boolean, error?: string };
  expect(`the venture route ${action}s the business's own record on this layout`, a.ok, a.error);
}
const industry = await call({ venture: "steadfast", route: "strategy/industry", action: "write", workspace: ws, actor: "person",
  input: { code: "611620", label: "Sports and Recreation Instruction" } }) as { ok: boolean, error?: string, result?: { written?: string, draft?: boolean } };
expect("a view of the venture record writes the fields it owns, into the record where the layout keeps it",
  industry.ok && industry.result?.written === "venture.json" && !industry.result?.draft, industry.error);
const readBack = await call({ venture: "steadfast", route: "strategy/industry", action: "read", workspace: ws, actor: "person" }) as { ok: boolean, result?: Record<string, unknown> };
const business = JSON.parse(readFileSync(join(fresh, BUSINESS), "utf8")) as { industry?: { code?: string }, id?: string, phase?: string };
expect("the view reads back what it wrote, and the fields no view owns are untouched",
  readBack.result?.code === "611620" && business.industry?.code === "611620" && business.id === "steadfast" && business.phase === "discovery",
  JSON.stringify({ read: readBack.result, id: business.id, phase: business.phase }));
const byAgent = await call({ venture: "steadfast", route: "strategy/industry", action: "write", workspace: ws, actor: "agent", actor_id: "strategy-agent",
  input: { code: "541611" } }) as { ok: boolean, error?: string };
expect("only a person writes a view of the venture record", !byAgent.ok && business.industry?.code === "611620", byAgent.error);

// Every checker and lint finds a business on this layout, because they ask isVentureDir rather than looking for a
// venture.json by that name. A checker that cannot see it passes vacuously, which is worse than failing.
for (const c of ["check-ventures", "check-people", "check-goals", "check-departments", "check-observed", "check-authorship", "check-derivation"]) {
  const r = spawnSync(process.execPath, [join(repo, `packages/naive/src/checks/${c}.ts`), fresh], { encoding: "utf8" });
  expect(`${c} sees the business on the hidden layout`, /\b1 venture/.test(r.stdout + r.stderr), (r.stdout + r.stderr).trim().split("\n")[0]);
}

// The platform's checks read what they check on this layout: each fails on a file planted broken where the store keeps it.
const platform = (c: string, at: string) => spawnSync(process.execPath, [join(repo, `packages/naive/src/platform/${c}.ts`), at], { encoding: "utf8" });
const planted = (path: string, text: string, check: string, says: RegExp): void => {
  const at = ventureFile(fresh, path), was = existsSync(at) ? readFileSync(at, "utf8") : null;
  mkdirSync(dirname(at), { recursive: true });
  writeFileSync(at, text);
  const r = platform(check, fresh);
  expect(`${check} reads ${path} on the hidden layout`, r.status !== 0 && says.test(r.stdout + r.stderr), (r.stdout + r.stderr).trim().split("\n").slice(-2).join("\n      "));
  if (was === null) rmSync(at); else writeFileSync(at, was);
};
planted("provenance.jsonl", "not a line\n", "check-provenance", /provenance\.jsonl:1/);
planted("traces/broken.jsonl", "not a span\n", "check-traces", /broken\.jsonl:1: not JSON/);
planted("knowledge/sources.json", JSON.stringify({ sources: [{ id: "x", connector: "no-such-connector" }] }), "check-sources", /no connector no-such-connector/);
planted("knowledge/where-used.json", JSON.stringify({ facts: [{ id: "x", parent: { route: "no/such/route", pointer: "/a" }, children: [] }] }), "check-where-used", /is not a record route/);
planted("validation/handoff.provenance.jsonl", "not a line\n", "check-provenance", /handoff/);
const above = platform("check-timeline", ws);
expect("check-timeline finds the business from the folder above it", /timeline: 1 ventures/.test(above.stdout + above.stderr), above.stdout + above.stderr);

// The folder's records keep their logical paths, so the filter is the one it always was, and no machinery counts.
const paths = folderPaths(fresh);
expect("the folder lists its records by their logical path, not by where the store keeps them",
  paths.includes("validation/solution.json") && paths.every((p) => !p.startsWith(".naive/")), paths.join(", "));
expect("the folder's own machinery is never one of its records", !inFolder(".naive/sync.json") && !inFolder(".naive/blobs/ab/abc") && !inFolder("provenance.jsonl"));
expect("a record is in the folder on this layout exactly as it is on any other", inFolder("strategy/problem.json") && inFolder("naive.config.json"));

// ---------------------------------------------------------------------------------------------------------------
// naive upgrade --layout hidden, from the flat and the structured layouts.
// ---------------------------------------------------------------------------------------------------------------

cpSync(join(repo, "packages/naive/src/records/examples/workspace"), join(ws, "example"), { recursive: true });
const dir = join(ws, "example/ventures/acme-labs");
// The example venture keeps no rules of its own, so one is written first: the rules folder is where the layout
// puts governance/, and this file is in the sync list before and after the move.
mkdirSync(ventureFile(dir, "governance"), { recursive: true });
writeFileSync(ventureFile(dir, "governance/delegation.json"), JSON.stringify({ register: "delegation", root: "self", grants: [] }, null, 2) + "\n");
const before = { lines: entries(dir).length, records: folderPaths(dir), files: logicalFiles(dir).sort() };
writeFileSync(ventureFile(dir, "naive.config.json"), JSON.stringify({ checks: { off: [] } }, null, 2) + "\n");

const check = naive("upgrade", dir, "--layout", "hidden", "--check");
expect("--check says what would move and moves nothing",
  check.status === 0 && /would: moved \d+ entries from the flat layout/.test(check.stdout) && existsSync(join(dir, "people")) && layoutOf(dir) === "flat", check.stdout + check.stderr);

// One venture goes structured first, so the move from structured is tested too.
const viaStructured = join(ws, "example/ventures/northstar");
const s = naive("upgrade", viaStructured, "--layout", "structured");
expect("a venture moves onto the structured layout first", s.status === 0 && layoutOf(viaStructured) === "structured", s.stderr);

for (const v of readdirSync(join(ws, "example/ventures"))) {
  const r = naive("upgrade", join(ws, "example/ventures", v), "--layout", "hidden");
  if (r.status !== 0) expect(`${v} moves`, false, r.stderr);
}
expect("the venture is on the hidden layout, with the rules for agents and its function folders the only things left at the top",
  layoutOf(dir) === "hidden" && readdirSync(dir).every((e) => [".naive", ".claude", ".codex", ".cursor", ".mcp.json", "AGENTS.md", "README.md"].includes(e) || /^[A-Z]/.test(e))
  && !existsSync(join(dir, "people")) && !existsSync(join(dir, "decisions")) && !existsSync(join(dir, "provenance.jsonl")) && !existsSync(join(dir, "governance")),
  readdirSync(dir).join(", "));
expect("the venture record and the config moved into the store",
  existsSync(join(dir, BUSINESS)) && existsSync(join(dir, HIDDEN_CONFIG)) && !existsSync(join(dir, "venture.json")) && !existsSync(join(dir, "naive.config.json")));
expect("logical paths resolve where the files went",
  ventureFile(dir, "strategy/problem.json") === join(dir, `${RECORDS}/strategy/problem.json`) && existsSync(ventureFile(dir, "people/people.json"))
  && existsSync(ventureFile(dir, "governance/delegation.json")) && physical(dir, "governance/delegation.json") === `${RULES}/delegation.json`
  && existsSync(ventureFile(dir, "provenance.jsonl")) && logical(dir, physical(dir, "people/people.json")) === "people/people.json");
expect("a structured venture's k-base/ and meta/ empty into the store",
  layoutOf(viaStructured) === "hidden" && !existsSync(join(viaStructured, "k-base")) && !existsSync(join(viaStructured, "meta"))
  && existsSync(ventureFile(viaStructured, "provenance.jsonl")) && existsSync(join(viaStructured, "README.md")));
expect("every file the move left reads back as the logical path it came from",
  logicalFiles(dir).every((l) => logical(dir, physical(dir, l)) === l),
  logicalFiles(dir).filter((l) => logical(dir, physical(dir, l)) !== l).slice(0, 5).join(", "));
expect("every logical path the venture had is still a logical path of it",
  before.files.filter((f) => f !== "naive.config.json").every((f) => logicalFiles(dir).includes(f)),
  before.files.filter((f) => !logicalFiles(dir).includes(f)).slice(0, 5).join(", "));
expect("the folder lists the same records before and after the move",
  folderPaths(dir).filter((p) => p !== "naive.config.json").join(",") === before.records.join(","),
  `before ${before.records.length}, after ${folderPaths(dir).length}`);
expect("the provenance log keeps its chain and records the move",
  entries(dir).length === before.lines + 1 && /hidden layout/.test(String(entries(dir).at(-1)?.note)), String(entries(dir).at(-1)?.note));
const chain = spawnSync(process.execPath, [join(repo, "packages/naive/src/platform/check-provenance.ts"), dir], { encoding: "utf8" });
expect("check-provenance reads the moved log and its chain holds", chain.status === 0 && /^1 provenance logs, [1-9]/m.test(chain.stdout), (chain.stdout + chain.stderr).trim().split("\n").slice(-3).join("\n      "));

const again = naive("upgrade", dir, "--layout", "hidden");
expect("a venture on the hidden layout is left alone", again.status === 0 && /already on the hidden layout/.test(again.stdout), again.stdout + again.stderr);

// The router finds a moved venture by its id, with no venture.json at the top of its folder.
const read = await call({ venture: "acme-labs", route: "strategy/problem", action: "read", workspace: join(ws, "example"), actor: "person" }) as { ok: boolean, error?: string };
expect("the router finds a moved venture by its id and reads its records", read.ok, read.error);

rmSync(base, { recursive: true, force: true });
console.log(failed ? `\n${failed} failing` : "\nall passing");
process.exit(failed ? 1 : 0);
