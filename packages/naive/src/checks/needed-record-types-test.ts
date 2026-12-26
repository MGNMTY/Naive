// Every rule a needed record type is held to, broken on a copy, and all of them kept once the type is built.
//   node packages/naive/src/checks/needed-record-types-test.ts
import type { Item, Row } from "./check-document-contents.ts";
import { heldProblems, modelProblems, schemaProblems, specProblems, writerProblems, type Needed, type TypeEntry } from "./needed-record-types.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};
const has = (problems: readonly string[], words: string) => problems.some((p) => p.includes(words));

// A made-up type: a list of repair codes, written by a made-up activity 9.9.9.9.
const needed: Needed = {
  id: "repair-code", function: "products", data: "reference", writer: "9.9.9.9",
  fields: ["code", "steps[].minutes"], computed: ["total_minutes"],
  holds: [{ activity: "9.9.9.9", item: "Each code with the time allowed", fields: ["code", "steps[].minutes"] }],
};
const item = (over: Partial<Item> = {}): Item =>
  ({ item: "Each code with the time allowed", state: "held", fields: ["repair-code.code", "repair-code.steps[].minutes"], fix: null, note: "", ...over });
const row = (i: Item, writes: readonly string[] = ["repair-code"]): Row => ({
  activity: "9.9.9.9", pcf: null, name: "Keep repair codes", document: "Repair code list",
  alternative: null, basis: "proposal", source: null, writes, contents: [i],
});
const built: readonly TypeEntry[] = [{ id: "repair-code", function: "products", data: "reference" }];
const defined = new Set(["repair-code.code", "repair-code.steps[].minutes"]);
const defines = (type: string, path: string) => defined.has(`${type}.${path}`);

// The specification itself.
ok("a specification whose contents rest on its own fields is sound", specProblems(needed).length === 0, specProblems(needed));
ok("a content that rests on a field the type is not specified to have fails", has(specProblems({ ...needed, fields: ["code"] }), "is not one of its fields"));
ok("a content that names no field fails", has(specProblems({ ...needed, holds: [{ ...needed.holds[0]!, fields: [] }] }), "names no field"));
ok("a type that holds no content of the register is not needed by it", has(specProblems({ ...needed, holds: [] }), "does not need it"));
ok("a figure cannot be both stored and computed", has(specProblems({ ...needed, computed: ["code"] }), "both a field and a computed figure"));

// Rule 1: the data model.
ok("a type the data model lacks fails", has(modelProblems(needed, []), "no record type of that name"));
ok("a type owned by another function fails", has(modelProblems(needed, [{ id: "repair-code", function: "customer-service", data: "reference" }]), "not by products"));
ok("a type no function owns fails", has(modelProblems(needed, [{ id: "repair-code", function: null, data: "reference" }]), "owned by no function"));
ok("a type of another class fails", has(modelProblems(needed, [{ id: "repair-code", function: "products", data: "master" }]), "its class is master, not reference"));
ok("a type with no class fails", has(modelProblems(needed, [{ id: "repair-code", function: "products" }]), "its class is not stated"));
ok("a type in the data model with its owner and class passes", modelProblems(needed, built).length === 0, modelProblems(needed, built));

// Rule 2: the schema.
ok("a field the schema does not define fails", has(schemaProblems(needed, (t, p) => defines(t, p) && p !== "steps[].minutes"), "does not define steps[].minutes"));
ok("a computed figure the schema stores fails", has(schemaProblems(needed, (t, p) => defines(t, p) || p === "total_minutes"), "stores total_minutes"));
ok("a schema with every field and no computed figure passes", schemaProblems(needed, defines).length === 0, schemaProblems(needed, defines));

// Rule 3: the writer.
ok("a writer with no row in the register fails", has(writerProblems({ ...needed, writer: "9.9.9.8" }, [row(item())], built), "has no row"));
ok("a writer that writes nothing fails", has(writerProblems(needed, [row(item(), [])], built), "writes nothing, not repair-code"));
ok("a writer that writes another type fails", has(writerProblems(needed, [row(item(), ["support-policy"])], built), "writes support-policy, not repair-code"));
ok("a writer that names a type the data model lacks writes nothing", has(writerProblems(needed, [row(item())], []), "no record type of that name exists to write"));
ok("a writer that writes the type passes", writerProblems(needed, [row(item())], built).length === 0);

// Rule 4: the register's contents.
ok("a content the register does not have fails", has(heldProblems(needed, [row(item({ item: "Each code" }))]), "has no such content"));
ok("a content still absent fails", has(heldProblems(needed, [row(item({ state: "absent", fields: [], fix: "add-field" }))]), "is absent, not held"));
ok("a content held by another type's field fails", has(heldProblems(needed, [row(item({ fields: ["support-policy.reasons"] }))]), "is not held by repair-code.code"));
ok("a content held by only some of its fields fails", has(heldProblems(needed, [row(item({ fields: ["repair-code.code"] }))]), "is not held by repair-code.steps[].minutes"));
ok("a content held by every field passes", heldProblems(needed, [row(item())]).length === 0, heldProblems(needed, [row(item())]));

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
