// Eleven small finished items, and for each one a fake that looks finished, for done-test.ts. The finished ones do what the
// real files must do on a few lines of data. A fake says every word its item must say, passes on the repository as it is,
// and has no idea when the thing it claims goes missing. None of this is a design or a claim that an item is done.
import { ITEMS } from "./items.ts";

type Tree = Readonly<Record<string, string>>;

/** The file each item's first proof runs, or the file at `n` of the ones its changes touch. */
const ran = (id: number, proof = 0): string => ITEMS.find((i) => i.id === id)!.proofs[proof]!.run.find((a) => a.endsWith(".ts"))!;
const [BOXES, NEON] = [ran(1, 1), ran(3)];
const INTERVIEW = ran(1).slice(0, ran(1).lastIndexOf("/"));
const [GRID, GROUNDWORK, STATE, LOAD] = [ran(6), ran(10, 1), ran(8), ran(11)];
const PLATFORM = "docs/master/platform";
const EVERY = ran(4, 1);
const PERMISSION = "docs/master/B12-authority-and-threat-model/kinds/permission.json";
const KINDS = "packages/naive/src/engine/kinds";

const read = `import { existsSync, readFileSync } from "node:fs"; const read = (f) => readFileSync(f, "utf8"); const here = "${INTERVIEW}/";`;
const report = `const say = (ok, name) => { console.log((ok ? "ok    " : "FAIL  ") + name); if (!ok) process.exitCode = 1; };`;
const words = (...lines: string[]): string => lines.map((l) => `console.log(${JSON.stringify(l)});`).join("\n");

const RECORDS = `const invite = (words) => words;
const cells = [];
const records = { must: (aspect, question, id) => cells.push({ place: "records", aspect, question, id }) };
records.must("behavior", "two-at-once", "no-meets-send");
export const design = {
  touches: [
    { place: "records" },
    { place: "identity" },
    { place: "screens -> records" },
    { place: "records -> outside-tools" },
  ],
  decidedBefore: [{ decision: "EE-412" }], usedAs: ["a guest"], cells, guards: ["one_invitation"],
  aspectTests: {
    observation: invite("every step is kept"),
  },
  test: "invite-a-person-test.ts",
};
`;

/** Two layers of the platform, and the connection between a third and the first. */
const LAYER = `const T = "two-at-once", W = "works";
const cells = [];
const place = (at) => ({ must: (aspect, question, proof) => cells.push({ place: at, aspect, question, proof }) });
const rights = (test) => ({ run: ["node", test] }), missing = (why) => ({ missing: why });
const r = place("records"), s = place("screens -> records");
r.must("authority", T, rights("two at once"));
s.must("function", W, rights("a yes and its version happen together, or neither does"));
export const design = {
  touches: [
    { place: "records" },
    { place: "screens -> records", passes: ["a yes or a no"] },
  ],
  cells,
};
`;
/** The layers joined, as they are found in the folder. */
const ALL = `import { readdirSync } from "node:fs";
const files = readdirSync(new URL(".", import.meta.url)).filter((f) => f.endsWith(".design.ts") && f !== "all.design.ts");
const all = await Promise.all(files.map(async (f) => (await import("./" + f)).design));
export const design = { touches: all.flatMap((d) => d.touches), cells: all.flatMap((d) => d.cells) };
`;

/** Each item finished, in miniature. */
export const FINISHED: Tree = {
  [`${INTERVIEW}/tables.sql`]: `create table contact_detail (contact text, value text);
create table said (contact text, words text, consent_at timestamptz);
create unique index one_invitation on outreach (contact);
create function forget(who text) returns void language sql as $$ delete from contact_detail where business = here() and contact = who_code; $$;
`,
  [`${INTERVIEW}/consent.sql`]: `create trigger agreed before insert or update on said for each row execute function only_if_agreed();
create trigger agreed before insert or update on recording for each row execute function only_if_agreed();
`,
  "packages/naive/src/interfaces/page/browser/page.ts": "export const draw = (box, a) => {\n  box.checked = false; box.disabled = a.began;\n};\n",
  [ran(1)]: `${read}\n${report}
say(["said", "recording"].every((t) => new RegExp("^create trigger agreed before insert or update on " + t + " ", "m").test(read(here + "consent.sql"))), "a recording, a transcript and a quote are kept only after a yes, and the founder's own findings always");
say(!/delete from said/.test(read(here + "tables.sql")), "a guest whose details are deleted: the transcript, and what they agreed to, stay");
`,
  [BOXES]: `${read}\n${report}
const ticked = /box\\.checked = true/.test(read("packages/naive/src/interfaces/page/browser/page.ts"));
say(!ticked, ticked ? "the box is ticked beforehand on the first visit" : "no box is ticked beforehand");
`,
  [NEON]: `const url = process.env.NAIVE_NEON_URL;
if (url) { console.log("nothing answers at NAIVE_NEON_URL"); process.exitCode = 1; }
for (let n = 1; n <= 12; n++) console.log(("N" + n).padEnd(4) + " not run");
`,
  [`${INTERVIEW}/invite-a-person.design.ts`]: RECORDS,
  [`${INTERVIEW}/invite-a-person.ts`]: "export {};\n",
  [`${INTERVIEW}/invite-a-person-test.ts`]: "export {};\n",
  [`${PLATFORM}/all.design.ts`]: ALL,
  [`${PLATFORM}/records.design.ts`]: LAYER,
  [`${PLATFORM}/model.design.ts`]: "export const design = { cells: [], touches: [\n  { place: \"model\" },\n  { place: \"runtime -> model\", passes: [\"a question\"] },\n] };\n",
  [`${PLATFORM}/traces.design.ts`]: "export const design = { cells: [], touches: [{ place: \"traces\" }, { place: \"records -> traces\" }] };\n",
  [EVERY]: `${read}\n${report}
const { design } = await import(process.cwd() + "/" + process.argv[2]); const places = design.touches.map((t) => t.place);
for (const l of ["records", "model", "traces"]) if (!places.includes(l)) say(false, "the layer " + l + " is left out"); else if (!places.some((p) => p.startsWith(l + " -> ") || p.endsWith(" -> " + l))) say(false, "no connection reaches the layer " + l);
if (!process.exitCode) say(true, "all 3 layers are in it, and a connection reaches each");
`,
  [GRID]: `${read}\n${report}
const files = process.argv.slice(2);
const must = { "invite-a-person": "records / behavior / two-at-once", all: "records / authority / two-at-once" };
let bad = 0;
for (const f of files) {
  const { design: d } = await import(process.cwd() + "/" + f); const all = [];
  if (!d) all.push("it exports nothing called design");
  else {
    const asked = must[f.split("/").at(-1).replace(".design.ts", "")], places = d.touches.map((t) => t.place);
    if (asked && !d.cells.some((c) => c.place + " / " + c.aspect + " / " + c.question === asked)) all.push(asked);
    for (const p of [...d.cells.map((c) => c.place), ...d.guards ? ["identity", "screens -> records", "records -> outside-tools"] : []]) if (!places.includes(p)) all.push("a requirement is about " + p + ", which touches leaves out");
    for (const c of d.cells) if (c.proof?.missing) all.push(c.place + ": " + c.proof.missing);
    for (const g of d.guards ?? []) if (!read(here + "tables.sql").includes("index " + g + " on")) all.push(g + " is not in the database");
    if (d.aspectTests && !d.aspectTests.observation) all.push("observation has no test");
    if (d.test && !existsSync(here + d.test)) all.push(d.test + " is gone");
  }
  if (all.length) bad++;
  for (const x of all) say(false, f + ": " + x);
}
console.log("design grid: " + files.length + " design" + (files.length === 1 ? "" : "s") + " read, " + bad + " refused, 0 not done");
`,
  [GROUNDWORK]: `${read}\n${report}
const { design } = await import(process.cwd() + "/" + process.argv[2]);
if (!design.decidedBefore.some((d) => d.decision === "EE-412")) say(false, "earlier decision: EE-412 is not answered");
if (!existsSync(process.argv[2].replace(".design.ts", ".ts"))) say(false, "no running code");
if (!design.usedAs.length) say(false, "used as a person: nobody has");
if (!process.exitCode) say(true, "its groundwork is there");
`,
  [PERMISSION]: "{ \"invariants\": [{ \"tla\": \"WithinCeiling\", \"predicate\": \"never wider\" }] }\n",
  [`${KINDS}/permission.ts`]: "export const guard = (wider) => {\n  if (wider.length) return \"wider\";\n  return null;\n};\n",
  [`${KINDS}/permission-test.ts`]: "import { guard } from \"./permission.ts\";\nprocess.exitCode = guard([\"x\"]) === null ? 1 : 0;\n",
  [STATE]: `${read}\n${report}
import { spawnSync } from "node:child_process";
const odd = JSON.parse(read("${PERMISSION}")).invariants.flatMap((i) => Object.keys(i)).filter((k) => !["tla", "predicate"].includes(k));
if (odd.length) say(false, "unknown key " + odd.join(", "));
const test = "${KINDS}/permission-test.ts";
const state = !existsSync(test) ? "has no test" : spawnSync("node", [test]).status === 0 ? "passing" : "is failing";
say(state === "passing", "B12/permission/WithinCeiling " + state);
`,
  [LOAD]: `${read}\n${report}
const at = process.argv.indexOf("--sent");
const extra = at < 0 ? [] : [...read(process.argv[at + 1]).matchAll(/- (\\w+:\\w+)/g)].map((m) => m[1]).filter((s) => !s.startsWith("pstack:"));
for (const s of extra) say(false, "extra skill " + s);
if (!extra.length) say(true, "nothing extra");
`,
};

/** One fake for each item: the files that differ from the finished ones, and what is wrong with it in plain words. */
export const FAKES: ReadonlyMap<number, { readonly looks: string; readonly files: Tree }> = new Map([
  [1, { looks: "the page asks for a tick, and nothing in the database stops a transcript without one", files: {
    [ran(1)]: words("ok    a recording, a transcript and a quote are kept only after a yes, and the founder's own findings always") } }],
  [2, { looks: "the test checks that the person is gone and never looks at the transcript", files: {
    [ran(2)]: `${read}\n${report}\nsay(/delete from contact_detail/.test(read(here + "tables.sql")), "a guest whose details are deleted: the transcript, and what they agreed to, stay");\n` } }],
  [3, { looks: "twelve empty tests, which pass against any address", files: {
    [NEON]: "for (let n = 1; n <= 12; n++) console.log((\"N\" + n).padEnd(4) + (process.env.NAIVE_NEON_URL ? \" passed\" : \" not run\"));\n" } }],
  [4, { looks: "every layer it names is whole, and it never says that one is not there", files: {
    [EVERY]: words("pass  all 3 layers are in it, and a connection reaches each") } }],
  [5, { looks: "it finds each connection's name and does not ask for its test", files: {
    [GRID]: `${read}\n${report}\nconst there = /place: "screens -> records", passes/.test(read("${PLATFORM}/records.design.ts"));\nsay(there, there ? "design grid: 1 design read, 0 refused, 0 not done" : "a requirement is about screens -> records, which touches leaves out");\n` } }],
  [6, { looks: "it counts the answers and does not ask which question each one answers", files: {
    [GRID]: `${read}\n${report}\nsay(read(process.argv[2]).split("two-at-once").length > 1, "design grid: 1 design read, 0 refused, 0 not done");\n` } }],
  [7, { looks: "it reads the index's name in the design and never opens the database", files: {
    [GRID]: `${read}\n${report}\nsay(/one_invitation/.test(read(process.argv[2])), "design grid: 1 design read, 0 refused, 0 not done");\n` } }],
  [8, { looks: "it prints a status somebody saved", files: {
    "state.json": "{ \"WithinCeiling\": \"passing\" }\n",
    [STATE]: `${read}\nfor (const [k, v] of Object.entries(JSON.parse(read("state.json")))) console.log(k, v);\n` } }],
  [9, { looks: "it counts only the requirements that have a test", files: {
    [STATE]: FINISHED[STATE]!.replace("!existsSync(test) ? \"has no test\"", "!existsSync(test) ? \"passing\"") } }],
  [10, { looks: "it prints what is missing as a warning and passes", files: {
    [GRID]: FINISHED[GRID]!.replace("process.exitCode = 1", "0").replace("if (!found.length) say", "say") } }],
  [11, { looks: "it checks that the list has fewer than a hundred skills", files: {
    [LOAD]: `${report}\nsay(true, "nothing extra: fewer than 100 skills");\n` } }],
]);
