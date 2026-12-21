// Tests packages/naive/src/checks/check-source-roles.ts (EE-390): breaks each rule on a copy of a small data model and
// its list, checks that a catalog entry's role reaches the data model, and that the real data model and list agree.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BASELINE, DATA_MODEL, SHARED, sourceRoleProblems, type Baseline, type ModelEntry } from "./check-source-roles.ts";
import { dataModelEntryOf, type CatalogEntry } from "../records/record-catalog.ts";

const root = new URL("../../../..", import.meta.url).pathname;
let failed = 0;
const expect = (name: string, ok: boolean, detail = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${detail.slice(0, 600)}`}`); if (!ok) failed++; };

const records: ModelEntry[] = [
  { id: "ledger", function: "finance", source_role: "of-record" },
  { id: "bank-feed", function: "finance", source_role: "mirrored" },
  { id: "invoice", function: "finance" },
  { id: "note", function: null },
];
const list: Baseline = { says: "may only shrink", undeclared: { finance: ["invoice"], [SHARED]: ["note"] } };
const with_ = (b: Baseline["undeclared"]): Baseline => ({ ...list, undeclared: b });
const mentions = (problems: string[], id: string) => problems.length > 0 && problems.some((p) => p.includes(id));

expect("a data model whose every type declares a role or is listed passes", sourceRoleProblems(records, list).length === 0, sourceRoleProblems(records, list).join("\n"));

const added = sourceRoleProblems([...records, { id: "payslip", function: "human-capital" }], list);
expect("a type that declares no role and is not listed fails: a new type never joins the list", mentions(added, "payslip"), added.join("\n"));

const stillListed = sourceRoleProblems(records.map((r) => (r.id === "invoice" ? { ...r, source_role: "of-record" } : r)), list);
expect("a listed type that declares a role fails until it leaves the list", mentions(stillListed, "invoice"), stillListed.join("\n"));

const gone = sourceRoleProblems(records.filter((r) => r.id !== "note"), list);
expect("a listed id with no record type in the data model fails", mentions(gone, "note"), gone.join("\n"));

const wrongKey = sourceRoleProblems(records, with_({ finance: ["invoice", "note"] }));
expect("a type listed under another function's key fails", mentions(wrongKey, "note"), wrongKey.join("\n"));

const twice = sourceRoleProblems(records, with_({ finance: ["invoice", "invoice"], [SHARED]: ["note"] }));
expect("a type listed twice fails", mentions(twice, "invoice"), twice.join("\n"));

const unknown = sourceRoleProblems(records.map((r) => (r.id === "ledger" ? { ...r, source_role: "copied" } : r)), list);
expect("a role other than of-record or mirrored fails", mentions(unknown, "ledger"), unknown.join("\n"));

// A function's catalog carries a type's role into its data-model entry.
const entry: CatalogEntry = {
  id: "bank-line", title: "Bank line", description: "One line of a bank statement.", folder: "finance/bank-lines", data: "transactional",
  lifecycle: null, standard: "ISO 20022 camt.053", properties: {}, need_now: { discovery: 0, validation: 0, beachhead: 0, scale: 0, platform: 0 }, why: "test",
};
expect("a catalog entry's source_role reaches its data-model entry", dataModelEntryOf({ ...entry, source_role: "mirrored" }, "finance", "operations")["source_role"] === "mirrored");
expect("a catalog entry that declares none gives a data-model entry with none", !("source_role" in dataModelEntryOf(entry, "finance", "operations")));

// The real data model and its list.
const model = JSON.parse(readFileSync(join(root, DATA_MODEL), "utf8")) as { records: ModelEntry[], ignore: { path: string }[] };
const baseline = JSON.parse(readFileSync(join(root, BASELINE), "utf8")) as Baseline;
const real = sourceRoleProblems(model.records, baseline);
expect("the data model and source-roles.json agree", real.length === 0, real.join("\n"));
const declared = model.records.filter((r) => r.source_role !== undefined).map((r) => `${r.id}=${String(r.source_role)}`).sort().join(" ");
expect("only the types the ownership view names declare a role: decisions and roles are of record", declared === "decision-record=of-record decision=of-record role=of-record", declared);
const registry = readFileSync(join(root, "packages/daedalus/scripts/preflight-baselines.ts"), "utf8");
expect("source-roles.json is registered as a shrink-only baseline with this check", registry.includes(`b("${BASELINE}", "packages/naive/src/checks/check-source-roles.ts"`));
expect("the data model lists source-roles.json among the files that are not records", model.ignore.some((f) => f.path === BASELINE));

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("check-source-roles: all passed");
