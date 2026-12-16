// Breaks check-functions.ts on copies of the repository: each rule fails when its file is wrong, and the real
// repository passes without --complete.
import { spawn, spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";

const repo = new URL("../../../..", import.meta.url).pathname;
const check = join(repo, "packages/naive/src/checks/check-functions.ts");
let failed = 0;
const expect = (name: string, ok: boolean, detail = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${detail.slice(0, 800)}`}`); if (!ok) failed++; };
const run = (root: string, ...a: string[]) => spawnSync("node", [check, "--root", root, ...a], { encoding: "utf8" });

// CI splits the copies across shards (--part 2/3). With no flag the whole file runs, as before.
const partAt = process.argv.indexOf("--part");
const [part, parts] = partAt >= 0 ? (process.argv[partAt + 1] ?? "").split("/").map(Number) : [1, 1];
if (!(Number.isInteger(part) && Number.isInteger(parts) && part >= 1 && part <= parts)) {
  console.error("--part takes <i>/<n>, for example --part 2/3");
  process.exit(2);
}
if (part === 1) {
  const real = run(repo);
  expect("the repository's function modules pass", real.status === 0, real.stdout + real.stderr);
}

const copy = (): string => {
  const d = mkdtempSync(join(tmpdir(), "check-functions-"));
  for (const p of ["packages/naive/src/functions", "packages/naive/src/records", "packages/naive/src/roles", "packages/naive/template/governance"]) cpSync(join(repo, p), join(d, p), { recursive: true });
  return d;
};
type Row = { class: string, level: string, approver?: string, examples: string[] };
type Doc = { rows: Row[], intake?: string, clusters?: string[], grants: { id: string }[] };
const edit = (root: string, rel: string, f: (j: Doc) => void) => { const p = join(root, rel); const j = JSON.parse(readFileSync(p, "utf8")) as Doc; f(j); writeFileSync(p, JSON.stringify(j, null, 2) + "\n"); };
const FIN = "packages/naive/src/functions/finance";
const cases: [string, (d: string) => void, RegExp][] = [
  ["a one-way door that is not escalate fails", (d) => edit(d, `${FIN}/decisions.json`, (j) => { const row = j.rows.find((r) => r.class === "ownership-or-control"); if (row) row.level = "decide"; }), /ownership-or-control is a one-way door or never redelegated/],
  ["a class decision-rights does not have fails", (d) => edit(d, `${FIN}/decisions.json`, (j) => { j.rows.push({ class: "made-up", level: "decide", examples: ["x"] }); }), /made-up is not in decision-rights/],
  ["a manifest that still names an intake fails the schema, since the program that runs once is the intake", (d) => edit(d, `${FIN}/function.json`, (j) => { j.intake = "intake"; }), /function\.json: .*'intake' was unexpected/],
  ["an unknown capability cluster fails", (d) => edit(d, `${FIN}/function.json`, (j) => { j.clusters = ["vendor-x"]; }), /cluster vendor-x is not in capability-clusters/],
  ["an approver who holds no grant of the class fails", (d) => edit(d, "packages/naive/src/functions/it/decisions.json", (j) => { const row = j.rows.find((r) => r.class === "new-dependency-free"); if (row) row.approver = "product-lead"; }), /class new-dependency-free names approver product-lead, who holds no live grant of new-dependency-free reaching founder/],
  ["an approver whose grants miss a folder of the function's records fails", (d) => edit(d, "packages/naive/template/governance/delegation.json", (j) => { j.grants = j.grants.filter((g) => g.id !== "chief-of-staff-to-finance-lead-priorities-fund"); }), /class set-priorities names approver finance-lead, whose grants of set-priorities do not cover fund, where the function's records sit/],
  ["a recommend row whose approver is not in the function's line fails", (d) => edit(d, `${FIN}/decisions.json`, (j) => { const row = j.rows.find((r) => r.class === "set-priorities"); if (row) row.approver = "no-such-role"; }), /recommends to no-such-role, who is not in this function's line/],
];
// Each case is its own copy and its own check, and the checks do not share a process. They run together, one per core.
const runP = (root: string, ...a: string[]) => new Promise<{ status: number | null, stdout: string, stderr: string }>((resolve, reject) => {
  const child = spawn(process.execPath, [check, "--root", root, ...a]);
  let stdout = "", stderr = "";
  child.stdout.setEncoding("utf8").on("data", (d: string) => { stdout += d; });
  child.stderr.setEncoding("utf8").on("data", (d: string) => { stderr += d; });
  child.on("error", reject);
  child.on("close", (status) => resolve({ status, stdout, stderr }));
});
const selected = cases.filter((_, i) => i % parts === part - 1);
const width = Math.max(1, Math.min(selected.length || 1, availableParallelism()));
let cursor = 0;
const lane = (): Promise<void> => {
  if (cursor >= selected.length) return Promise.resolve();
  const [name, breakIt, want] = selected[cursor++];
  const d = copy();
  try { breakIt(d); }
  catch (e) { rmSync(d, { recursive: true, force: true }); return Promise.reject(e); }
  return runP(d).then((r) => {
    expect(name, r.status === 1 && want.test(r.stdout), r.stdout + r.stderr);
  }).finally(() => { rmSync(d, { recursive: true, force: true }); }).then(lane);
};
await Promise.all(Array.from({ length: width }, lane));
if (part === 1) {
  const complete = run(repo, "--complete");
  expect("every one of the 13 modules is complete", complete.status === 0 && /13 checked, every one complete/.test(complete.stdout), complete.stdout);
  {
    const d = copy();
    try { rmSync(join(d, `${FIN}/decisions.json`)); const r = run(d, "--complete"); expect("--complete names a missing piece", r.status === 1 && /finance\/decisions.json: missing/.test(r.stdout), r.stdout); }
    finally { rmSync(d, { recursive: true, force: true }); }
  }
}

if (failed) { console.log(`\n${failed} failing`); process.exit(1); }
console.log("function modules check: all passed");
