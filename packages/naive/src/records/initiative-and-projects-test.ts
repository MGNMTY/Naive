// A strategic initiative decides and projects do the work: an initiative holds its place in the order of work and the
// method its improvement is carried out by, and a project names the initiative it carries out.
//   node packages/naive/src/records/initiative-and-projects-test.ts
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readDataModel, schemaNameOf } from "./index.ts";
import { validateValue } from "./validate.ts";

let failed = 0;
const expect = (name: string, ok: boolean) => { console.log(`${ok ? "pass" : "FAIL"}  ${name}`); if (!ok) failed++; };

const records = readDataModel().records;
/** 0 when the value meets the record type's schema, 1 when the schema refuses it. */
const status = (id: string, value: unknown): number | null => {
  const schema = records.find((r) => r.id === id)?.schema;
  return schema ? validateValue(schemaNameOf(schema), value).status : null;
};

const initiative = { id: "faster-support", name: "Faster support", serves: ["keep-customers"] };
const project = { id: "new-help-desk", name: "New help desk", purpose: "Answers go out the same day", sponsor: "founder" };

/** Each field: the record type, values its schema takes, and values it refuses. */
const FIELDS: readonly (readonly [string, string, readonly unknown[], readonly unknown[]])[] = [
  ["strategic-initiative", "rank", [{ ...initiative, rank: 1 }, { ...initiative, rank: 12 }], [{ ...initiative, rank: 0 }, { ...initiative, rank: 1.5 }, { ...initiative, rank: "first" }]],
  ["strategic-initiative", "method", [{ ...initiative, method: "Lean: map the steps, then remove the waits" }], [{ ...initiative, method: "" }, { ...initiative, method: ["Lean"] }]],
  ["project", "initiative", [{ ...project, initiative: "faster-support" }], [{ ...project, initiative: "Faster support" }, { ...project, initiative: ["faster-support"] }]],
];

for (const [id, field, taken, refused] of FIELDS) {
  expect(`${id}: ${field} is taken`, taken.every((v) => status(id, v) === 0));
  expect(`${id}: a ${field} of the wrong shape is refused`, refused.every((v) => status(id, v) === 1));
}
for (const [id, value] of [["strategic-initiative", initiative], ["project", project]] as const) {
  expect(`${id}: a record written before the field existed still holds`, status(id, value) === 0);
}

// The link is held on a business's own records: check-ventures.ts runs on a copy of the software example.
const CHECK = "packages/naive/src/checks/check-ventures.ts";
const root = join(import.meta.dirname, "../../../..");
/** What check-ventures.ts says of the software example with one initiative, faster-support, and `projects`. */
const checked = (...projects: readonly { readonly id: string, readonly initiative?: string }[]): { readonly ok: boolean, readonly said: string } => {
  const dir = mkdtempSync(join(tmpdir(), "initiative-projects-"));
  try {
    cpSync(join(root, "packages/naive/src/records/examples/software"), dir, { recursive: true });
    for (const [folder, value] of [["strategy/initiatives", initiative], ...projects.map((p) => ["capabilities/projects", p] as const)] as const) {
      mkdirSync(join(dir, "ventures/relay", folder), { recursive: true });
      writeFileSync(join(dir, "ventures/relay", folder, `${value.id}.json`), JSON.stringify(value));
    }
    const run = spawnSync("node", [join(root, CHECK), dir], { encoding: "utf8" });
    return { ok: run.status === 0, said: run.stdout + run.stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};
expect("the data model links a project to its initiative, and names the check that holds the link", !!records.find((r) => r.id === "project")?.refs?.some((ref) => ref.field === "initiative" && ref.to === "strategic-initiative" && ref.checked_by === CHECK));
expect("two projects that carry out one initiative the business holds pass, and so does a project that names none", checked({ ...project, initiative: "faster-support" }, { ...project, id: "train-the-team", initiative: "faster-support" }, { ...project, id: "move-office" }).ok);
const unknown = checked({ ...project, initiative: "faster-support" }, { ...project, id: "train-the-team", initiative: "win-schools" });
expect("a project that names an initiative the business does not hold is refused by name", !unknown.ok && unknown.said.includes("train-the-team") && unknown.said.includes("win-schools") && !unknown.said.includes("new-help-desk"));

console.log(failed ? `${failed} failed` : "initiative and projects: all pass");
process.exitCode = failed ? 1 : 0;
