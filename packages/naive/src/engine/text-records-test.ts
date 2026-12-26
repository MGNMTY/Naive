// A record type whose file is text (form prose or markdown) still has a schema: its front matter, where the type
// has any, and its text. This reads every text file of the example businesses as the record it is, checks it against
// that schema, and checks that no line of its front matter was lost on the way.
//   node packages/naive/src/engine/text-records-test.ts
import { globSync, readFileSync } from "node:fs";
import { readDataModel, readSchema, schemaNameOf } from "../records/index.ts";
import { schemaProblems } from "../checks/check-folder.ts";
import { validateValue } from "../records/validate.ts";
import { catalog } from "./documents.ts";
import * as passages from "./generators/document-passages.ts";
import * as rawDump from "./generators/raw-dump.ts";
import { frontMatterFields, textRecord } from "./text-record.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `  ${detail.slice(0, 600)}`}`); if (!ok) failed++; };

const root = new URL("../../../..", import.meta.url).pathname;
const types = readDataModel().records.filter((r) => r.level === "venture" && (r.form === "prose" || r.form === "markdown"));
expect("every text record type of a business has a schema", types.length === 9 && types.every((r) => r.schema), types.filter((r) => !r.schema).map((r) => r.id).join(", "));

const wrong = (schema: string, value: unknown): string => { const v = validateValue(schema, value); return v.status === 0 ? "" : (v.stdout || v.stderr).trim() || "refused"; };

for (const r of types) {
  const schema = schemaNameOf(String(r.schema));
  const files = [...new Set(r.paths.filter((p) => p.startsWith("packages/")).concat(r.paths.filter((p) => p.startsWith("instance/")).map((p) => p.replace("instance/", "packages/naive/src/records/examples/"))).flatMap((p) => globSync(p, { cwd: root })))].sort();
  const bad: string[] = [];
  for (const f of files) {
    const text = readFileSync(`${root}/${f}`, "utf8"), record = textRecord(schema, text);
    const why = wrong(schema, record);
    if (why) bad.push(`${f}: ${why}`);
    const head = frontMatterFields(schema).length ? text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "" : "";
    for (const key of head.split("\n").flatMap((l) => l.match(/^([^\s:]+):/)?.[1] ?? [])) if (!(key in record)) bad.push(`${f}: front matter ${key} was lost`);
  }
  expect(`${r.id}: ${files.length} example files read as records that meet the schema, with nothing lost`, !bad.length, bad.join("; "));
}

const capture = rawDump.draft({ text: "A thought about the weekend rush", channel: "naive capture", person: "founder" });
const captured = textRecord("raw-dump.schema.json", capture.ok && capture.draft ? capture.draft.text : "");
expect("raw-dump: what naive capture writes meets the schema, its words unchanged", !wrong("raw-dump.schema.json", captured) && captured["text"] === "A thought about the weekend rush\n" && captured["person"] === "founder", wrong("raw-dump.schema.json", captured));
expect("naive folder check judges a text file as its record: a good one passes and an unknown method is a finding",
  !schemaProblems("programs/strategy.md", "---\nmethods: [standards]\n---\n\nLook here\n").length && schemaProblems("programs/strategy.md", "---\nmethods: [guessing]\n---\n\nLook here\n").length > 0);
const kind = catalog().kinds[0]?.id ?? "";
const drafted = passages.draft({ kind });
expect("document-passages: what its generator writes meets the schema", drafted.ok && !wrong("document-passages.schema.json", textRecord("document-passages.schema.json", String(drafted.draft))));

const variant = { variant_of: "strategy/problem.json#statement", audience: "customer", publish: false, text: "Three hours a week is enough." };
expect("marketing-content: a variant that is not published needs no approver", !wrong("marketing-content.schema.json", variant));
expect("marketing-content: a published variant with no approver is refused (EE-025)", !!wrong("marketing-content.schema.json", { ...variant, publish: true }) && !wrong("marketing-content.schema.json", { ...variant, publish: true, approved_by: "p-maya" }));
for (const k of ["variant_of", "audience", "publish", "text"]) expect(`marketing-content: a variant with no ${k} is refused`, !!wrong("marketing-content.schema.json", Object.fromEntries(Object.entries(variant).filter(([x]) => x !== k))));
expect("research-program: a method that is not a research method is refused", !!wrong("research-program.schema.json", { methods: ["guessing"], text: "Look here" }) && !wrong("research-program.schema.json", { methods: ["standards"], text: "Look here" }));
for (const r of types) {
  const schema = schemaNameOf(String(r.schema));
  expect(`${r.id}: an empty text and an unknown field are each refused`, !!wrong(schema, { text: "" }) && !!wrong(schema, { ...variant, text: "words", invented: 1 }));
}

const phases = (v: unknown) => JSON.stringify((v as { enum?: unknown }).enum);
expect("phase.schema.json names the phases of venture.schema.json, in order", phases(readSchema("phase")) === phases((readSchema("venture") as { properties: Record<string, unknown> }).properties["phase"]));

console.log(failed ? `${failed} failed` : "text records: all pass");
process.exitCode = failed ? 1 : 0;
