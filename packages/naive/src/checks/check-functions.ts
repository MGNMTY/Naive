// Checks the 13 function modules (packages/naive/src/functions/<id>/): each one a folder with a manifest and a
// decision matrix, agreeing with the data Naive already has. A module's work is its programs
// (packages/naive/src/engine/program/), which packages/naive/src/checks/check-programs.ts checks.
//
//   node packages/naive/src/checks/check-functions.ts [--complete] [--json] [--root <repo copy>]
//
// Always, for every file a module has:
//   - function.json and decisions.json match their schemas (function-module, function-decisions), and each names its
//     own function;
//   - every decision class is a class in packages/naive/template/governance/decision-rights.json, and a class in
//     delegation.json one_way_doors or never_redelegated is escalate (a function's matrix never loosens them); a
//     recommend row names its approver, and that approver holds, in the default delegation, a live grant of the
//     row's class that reaches the founder and whose scope is the venture or covers every folder the function's record
//     types sit in (functionScopes below), so the matrix never names an approver without authority,
//     and the approver is the founder, the chief of staff, the lead whose portfolio holds the function, or a role
//     the delegation grants that class to (EE-215);
//   - every capability cluster is in packages/naive/src/functions/it/capability-clusters.json.
// Across the modules, from packages/naive/src/functions/programs-facts.json as this install ships it (the programs as the
// engine reads them, which --root does not change):
//   - every entry of a program's `requires` resolves: a record route, a program some module has, and no decision,
//     since a venture's decision ids are its own (EE-217); no program requires a pre-registration as a whole,
//     since only making a strategy document live waits for one (EE-700, EE-714); and no cycle between the programs' requires;
//   - the maker start's loosening (packages/naive/src/engine/scaffold/defaults.json) names only its own functions'
//     programs and only entries they ship (EE-604).
// With --complete, a module must also have every piece: function.json, decisions.json, and at least one
// venture-level record type in data-model.json whose function is its id, and its function must sit in exactly one
// lead's portfolio.
//
// It reads files through VentureFs (EE-125). Findings exit 1; a shared file it needs (departments, decision rights,
// delegation, the cluster catalog) that cannot be read exits 2.

import { join } from "node:path";
import { loadRoles } from "../roles/roles.ts";
import { Effect } from "effect";
import { CannotRun } from "../core/effect/errors.ts";
import { readJson, VentureFs } from "../core/effect/fs.ts";
import { describe, runMain } from "../core/effect/run.ts";
import { matrixRight, rightErrors, type RightCeiling } from "../engine/permissions.ts";
import type { Delegation } from "../records/types/records.d.ts";
import { recordsIn, venturePaths } from "../records/index.ts";
import { resolve } from "../records/routes/routes.ts";
import { allFlows, makerStart, requireProblems, startOffProblems } from "../engine/prerequisites.ts";
import { validateValue } from "../records/validate.ts";
import { now as clockNow } from "../platform/clock.ts";

const args = process.argv.slice(2);
const flag = (f: string) => args.includes(f);
const at = args.indexOf("--root");
const root = at >= 0 ? args[at + 1] : new URL("../../../..", import.meta.url).pathname;
const complete = flag("--complete");

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const schemaErrors = (schema: string, value: unknown): string[] => {
  const v = validateValue(schema, value);
  return v.status === 0 ? [] : (v.stdout + v.stderr).trim().split("\n").filter((l: string) => l && !/checked against/.test(l));
};
/** A shared file the check cannot do without: one that cannot be read means the check cannot run (exit 2). */
const required = (f: string) => readJson(f).pipe(Effect.mapError((e) => new CannotRun({ message: describe(e), cause: e })));
const ids = (v: unknown, key: string): string[] =>
  isObject(v) && Array.isArray(v[key]) ? v[key].flatMap((x: unknown) => (isObject(x) && typeof x.id === "string" ? [x.id] : [])) : [];

const FUNCTIONS = join(root, "packages/naive/src/functions");
const model = recordsIn(root).readDataModel() as { records: { id: string, function?: string | null, level?: string, paths?: string[] }[] };

/**
 * The folders a function's venture record types sit in, as delegation scopes: each record type's folder (the first
 * path's folder before its wildcard), widened to its top folder when no other function's record type sits under that
 * folder, and narrowed to nothing when another function's record type sits in the very same folder (shared, such as
 * governance/ or people/), since a scope is a folder and cannot name one file.
 */
export function functionScopes(records: typeof model.records, fn: string): { scopes: string[], shared: string[] } {
  const folderOf = (p: string) => { const head = p.includes("*") ? p.slice(0, p.indexOf("*")) : p; return head.includes("/") ? head.slice(0, head.lastIndexOf("/")) : ""; };
  const venture = records.filter((r) => r.level === "venture");
  const others = venture.filter((r) => r.function !== fn).flatMap((r) => venturePaths(r).map(folderOf));
  const scopes = new Set<string>(), shared = new Set<string>();
  for (const r of venture.filter((x) => x.function === fn)) {
    const first = venturePaths(r)[0];
    if (first === undefined) continue;
    const folder = folderOf(first);
    if (!folder || others.includes(folder)) { shared.add(folder || "(venture top)"); continue; }
    const top = folder.split("/")[0];
    scopes.add(others.some((o) => o === top || o.startsWith(`${top}/`)) ? folder : top);
  }
  return { scopes: [...scopes].filter((d) => ![...scopes].some((e) => e !== d && d.startsWith(`${e}/`))).sort(), shared: [...shared].sort() };
}


type Finding = { fn: string, file: string, error: string };
const PROGRAMS = "packages/naive/src/functions/programs-facts.json";

/** Checks every function module under root and returns the findings, in department order. */
export const checkFunctions = Effect.gen(function* () {
  const fs = yield* VentureFs;
  const departments = ids(yield* required(join(FUNCTIONS, "departments.json")), "departments");
  const classes = new Set(ids(yield* required(join(root, "packages/naive/template/governance/decision-rights.json")), "classes"));
  const delegation = yield* required(join(root, "packages/naive/template/governance/delegation.json"));
  const today = clockNow().toISOString().slice(0, 10);
  const personOnly = new Set(isObject(delegation) ? [...strings(delegation.one_way_doors), ...strings(delegation.never_redelegated)] : []);
  const clusters = new Set(ids(yield* required(join(FUNCTIONS, "it/capability-clusters.json")), "clusters"));
  const leads = [...loadRoles(undefined, root).values()].filter((r) => Array.isArray(r.portfolio)).map((r) => ({ id: r.id, portfolio: r.portfolio ?? [] }));

  const findings: Finding[] = [];
  const fail = (fn: string, file: string, error: string) => { findings.push({ fn, file, error }); };

  for (const fn of departments) {
    const dir = join(FUNCTIONS, fn);
    const rel = (f: string) => `packages/naive/src/functions/${fn}/${f}`;
    if (!(yield* fs.exists(dir))) { fail(fn, rel(""), "the function has no module folder"); continue; }
    const leadOf = leads.filter((l) => l.portfolio.includes(fn)).map((l) => l.id);

    // The decision matrix: the classes this function's work raises, and the framework's default rights over them for
    // its agent. Each row is read as a right and held to the one rule a business's permission record is held to
    // (rightErrors in ../engine/permissions.ts, EE-309), with this function's line and the folders its records sit in.
    if (yield* fs.exists(join(dir, "decisions.json"))) {
      const d = yield* readJson(join(dir, "decisions.json"));
      for (const e of schemaErrors("function-decisions.schema.json", d)) fail(fn, rel("decisions.json"), e);
      if (isObject(d)) {
        if (d.function !== fn) fail(fn, rel("decisions.json"), `names function ${String(d.function)}, not ${fn}`);
        const ceiling: RightCeiling = {
          role: `${fn}-agent`, delegation: isObject(delegation) ? delegation as Delegation : null, today, classes, personOnly,
          where: "packages/naive/template/governance/delegation.json",
          scopes: functionScopes(model.records, fn).scopes,
          line: { ids: ["founder", "chief-of-staff", ...leadOf], says: `founder, chief-of-staff, ${leadOf.join(" or ") || "the lead whose portfolio holds the function"}` },
        };
        const rows = new Set<string>();
        for (const row of Array.isArray(d.rows) ? d.rows.filter(isObject) : []) {
          const c = String(row.class);
          if (rows.has(c)) fail(fn, rel("decisions.json"), `class ${c} has two rows`);
          rows.add(c);
          const right = matrixRight(row);
          if (!right) fail(fn, rel("decisions.json"), `class ${c} names level ${String(row.level)}, which is not decide, recommend or escalate`);
          else for (const why of rightErrors(right, ceiling)) fail(fn, rel("decisions.json"), why);
        }
      }
    } else if (complete) fail(fn, rel("decisions.json"), "missing");

    // The manifest.
    if (yield* fs.exists(join(dir, "function.json"))) {
      const manifest = yield* readJson(join(dir, "function.json"));
      for (const e of schemaErrors("function-module.schema.json", manifest)) fail(fn, rel("function.json"), e);
      if (isObject(manifest)) {
        if (manifest.id !== fn) fail(fn, rel("function.json"), `id ${String(manifest.id)} is not the folder's name`);
        for (const c of strings(manifest.clusters)) if (!clusters.has(c)) fail(fn, rel("function.json"), `cluster ${c} is not in capability-clusters.json`);
      }
    } else if (complete) fail(fn, rel("function.json"), "missing");

    if (complete) {
      if (!model.records.some((r) => r.function === fn && r.level === "venture")) fail(fn, "the data model", "the function owns no venture record type, so its agent could write nothing of its own");
      const in_ = leads.filter((l) => l.portfolio.includes(fn));
      if (in_.length !== 1) fail(fn, "packages/naive/src/roles/", `sits in ${in_.length} lead portfolios; it must sit in exactly one`);
    }
  }

  // Prerequisites (EE-217): every entry of a program's `requires` resolves, no shipped program names a venture's
  // decision, and no program waits, through the records written and the meetings held, on a program that waits on
  // it. The rules are packages/naive/src/engine/prerequisites.ts requireProblems, so the lock and its check read the
  // same field once, over the programs this install ships.
  const programs = allFlows();
  for (const p of requireProblems(programs, {
    recordRoute: (ref) => resolve(ref).r?.kind === "record",
    hasWorkflow: (id) => programs.has(id),
  })) fail(p.workflow.split("/")[0], PROGRAMS, `${p.workflow}: ${p.error}`);
  // The maker start's loosening (EE-604) names only entries its own functions' programs ship (B15 section 9).
  for (const p of startOffProblems(makerStart(), programs)) fail(p.workflow.split("/")[0], "packages/naive/src/engine/scaffold/defaults.json", p.error);

  return { departments, findings };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.map(checkFunctions, ({ departments, findings }) => {
    if (flag("--json")) console.log(JSON.stringify({ ok: findings.length === 0, complete, findings }, null, 2));
    else {
      for (const f of findings) console.log(`FAIL  ${f.fn}: ${f.file}: ${f.error}`);
      console.log(findings.length ? `\n${findings.length} finding${findings.length === 1 ? "" : "s"}` : `function modules: ${departments.length} checked${complete ? ", every one complete" : ""}`);
    }
    process.exitCode = findings.length ? 1 : 0;
  }));
}
