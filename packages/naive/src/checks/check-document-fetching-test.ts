// Every rule of the fetching check, broken on a copy of one document, and both directions of the real catalog.
//   node packages/naive/src/checks/check-document-fetching-test.ts
import { catalog, type Kind } from "../engine/documents.ts";
import { recordPaths, type Section } from "../engine/document-sources.ts";
import { fetchedTo, fetchesOf, fieldsOf, findingsFor, type Fetch } from "./check-document-fetching.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};

const types = recordPaths();
const schemaOf = (type: string): unknown | null =>
  type === "competitor" ? { type: "object", properties: { name: { type: "string" }, rivals: { type: "array", items: { type: "object", properties: { who: { type: "string" } } } } } } : null;
const kind = (sections: readonly Section[]): Kind => ({ id: "competitive-analysis", title: "Competitive analysis", sections } as Kind);
const findings = (sections: readonly Section[]) => findingsFor(fetchesOf(kind(sections), types), schemaOf);

// What a section takes, as a path into the record it reads.
ok("a plain field is taken as it stands", JSON.stringify(fieldsOf({ field: "statement" } as Section)) === JSON.stringify(["statement"]));
ok("a list's field is taken inside the list it walks", JSON.stringify(fieldsOf({ items: "principles", field: "statement" } as Section)) === JSON.stringify(["principles[].statement"]));
ok("a table's columns are taken inside the list it walks", JSON.stringify(fieldsOf({ items: "revenue_streams", columns: [{ field: "name" }, { field: "price" }] } as Section)) === JSON.stringify(["revenue_streams[].name", "revenue_streams[].price"]));
ok("a caret reads the record the rows sit in, not the row", JSON.stringify(fieldsOf({ items: "milestones", columns: [{ field: "^name" }] } as Section)) === JSON.stringify(["name"]));
ok("a section that takes no field takes none", fieldsOf({ as: "text" } as Section).length === 0);

// The rules.
ok("a bound section whose field exists passes", findings([{ id: "competitors", from: "competitors/*.json", as: "table", columns: [{ field: "name" }] } as Section]).length === 0,
  findings([{ id: "competitors", from: "competitors/*.json", as: "table", columns: [{ field: "name" }] } as Section]));
ok("a field the schema does not define fails", findings([{ id: "competitors", from: "competitors/*.json", field: "tactics" } as Section]).some((f) => f.why.includes("does not define")));
ok("a field inside a list the schema defines passes", findings([{ id: "competitors", from: "competitors/*.json", items: "rivals", field: "who" } as Section]).length === 0);
ok("a path no record type resolves to fails", findings([{ id: "competitors", from: "rivals/*.json", field: "name" } as Section]).some((f) => f.why.includes("no record type")));
ok("a section that reads nothing at all fails", findings([{ id: "competitors", as: "text" } as Section]).some((f) => f.why.includes("reads nothing")));
ok("a hole a person fills is not held to a record", findings([{ id: "competitors", hole: "what the founder thinks" } as Section]).length === 0);
ok("a section of its own words is not held to a record", findings([{ id: "competitors", write: "the opening" } as Section]).length === 0);

// Both directions, over the real catalog.
const all: readonly Fetch[] = catalog().kinds.flatMap((k) => fetchesOf(k, types));
const to = fetchedTo(all);
ok("every document in the catalog has its sections read", new Set(all.map((f) => f.document)).size === catalog().kinds.length);
ok("a competitor is fetched by the competitive analysis and by more than one document", (to["competitor"] ?? []).includes("competitive-analysis#competitors") && (to["competitor"] ?? []).length > 1, to["competitor"]);
ok("every section the reverse index names is one the forward direction holds", Object.values(to).flat().every((at) => all.some((f) => `${f.document}#${f.section}` === at)));
ok("a record no document reads is absent from the reverse index", to["no-such-record-type"] === undefined);
ok("a handwritten section is in no record's list", Object.values(to).flat().every((at) => all.find((f) => `${f.document}#${f.section}` === at)?.handwritten === null));

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
