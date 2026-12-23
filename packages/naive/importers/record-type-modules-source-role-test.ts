// Tests that a record type's handle says whether the box is of record for it or mirrors it (EE-390): the generator
// writes `sourceRole` into a module only when the data model declares one, and a handle with none reads null, never a
// guess. The rest of the generator is tested in record-type-modules-test.ts.
import { renderModule, type ModelRecord } from "./record-type-modules.ts";
import { recordType } from "../src/records/record-type.ts";
import { Decision } from "../src/records/types/decision.record.ts";
import { DecisionRecord } from "../src/records/types/decision-record.record.ts";
import { Role } from "../src/records/types/role.record.ts";
import { ServiceLevel } from "../src/records/types/service-level.record.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${detail.slice(0, 600)}`}`); if (!ok) failed++; };

const base: ModelRecord = { id: "bank-line", function: "finance", data: "transactional", route: "finance/bank-lines", paths: [], schema: "packages/naive/src/records/bank-line.schema.json" };
const mirrored = renderModule({ ...base, source_role: "mirrored" });
expect("a declared role is written into the module", mirrored.includes('  sourceRole: "mirrored",\n'), mirrored);
expect("the role follows the schema line", mirrored.includes('  schema: "bank-line.schema.json",\n  sourceRole: "mirrored",\n'), mirrored);
expect("an of-record role is written the same way", renderModule({ ...base, source_role: "of-record" }).includes('  sourceRole: "of-record",\n'));
expect("a type that declares none gets no role line", !renderModule(base).includes("sourceRole"));

const looked = renderModule({ ...base, needs: { lookups: [{ by: ["account"], newestBy: "booked", personal: false }] } });
expect("the fields a type is looked up by are written into the module after its schema (SN-10)", looked.includes('  schema: "bank-line.schema.json",\n  needs: {"lookups":[{"by":["account"],"newestBy":"booked","personal":false}]},\n'), looked);
expect("a type that declares no need gets no needs line", !renderModule(base).includes("needs:"));

const plain = recordType<{ id: string }>()({ id: "made", function: null, data: null, route: null, paths: [], schema: "venture.schema.json" });
expect("a handle made with no role reads null", plain.sourceRole === null);
const declared = recordType<{ id: string }>()({ id: "made", function: null, data: null, route: null, paths: [], schema: "venture.schema.json", sourceRole: "mirrored" });
expect("a handle made with a role keeps it", declared.sourceRole === "mirrored");

expect("the generated handles of the types the ownership view names are of record", [Decision, DecisionRecord, Role].every((h) => h.sourceRole === "of-record"), [Decision, DecisionRecord, Role].map((h) => `${h.id}=${String(h.sourceRole)}`).join(" "));
expect("a generated handle whose type declares none reads null", ServiceLevel.sourceRole === null);

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("record-type-modules source role: all passed");
