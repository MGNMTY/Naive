// Which functions must have a document register, and the numbers of a register that may only shrink: each rule on a small
// made-up tree of two registers, then the real one.
//   node packages/naive/src/checks/check-document-contents-registers-test.ts
import { Effect } from "effect";
import { MemoryFs } from "../core/effect/fs.ts";
import { runSync } from "../core/effect/run.ts";
import { FUNCTIONS } from "../core/venture-paths.ts";
import { checkDocumentContents, type Item, type Row } from "./check-document-contents.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};

const absent: Item = { item: "What each rival spends", state: "absent", fields: [], fix: "add-field", holder: "competitor", note: "" };
const partly: Item = { item: "What each rival plans", state: "partly", fields: ["competitor.offering"], fix: "add-field", holder: "competitor", note: "" };
const held: Item = { item: "What each rival offers", state: "held", fields: ["competitor.offering"], fix: null, note: "" };
const row = (activity: string, contents: readonly Item[]): Row =>
  ({ activity, pcf: null, name: "", document: "Test document", alternative: null, basis: null, source: null, writes: ["competitor"], contents });
const register = (fn: string, rows: readonly Row[], items = rows.flatMap((r) => r.contents).length) => ({ version: "0.1.0", note: "", function: fn, items, rows });

const at = "/tree";
const functions = `${at}/packages/naive/src/functions`;
const baselines = `${at}/packages/naive/src/checks/document-contents`;
const others = FUNCTIONS.filter((f) => f !== "strategy" && f !== "products");

/** A tree that passes: Strategy covers its one activity and its one bare process, Products its one process. */
const tree: Readonly<Record<string, unknown>> = {
  [`${functions}/pcf.json`]: { elements: [{ id: "1.1.1", level: 3 }, { id: "1.1.1.1", level: 4 }, { id: "1.1.2", level: 3 }, { id: "2.1.1", level: 3 }] },
  [`${functions}/strategy/document-contents.json`]: register("strategy", [row("1.1.1.1", [held, partly, absent]), row("1.1.2", [held])]),
  [`${functions}/products/document-contents.json`]: register("products", [row("2.1.1", [absent])]),
  [`${baselines}/no-register.json`]: { functions: others },
  [`${baselines}/strategy.json`]: { counts: { unheld: 2, absent: 1, noHolder: 0 } },
  [`${baselines}/products.json`]: { counts: { unheld: 1, absent: 1, noHolder: 0 } },
};
/** What the check says of the tree with some files changed, or taken out with null. */
const problems = (over: Readonly<Record<string, unknown>> = {}): readonly string[] => {
  const files = Object.entries({ ...tree, ...over }).filter(([, v]) => v !== null).map(([k, v]) => [k, JSON.stringify(v)] as const);
  const r = runSync(checkDocumentContents(at).pipe(Effect.provide(MemoryFs(Object.fromEntries(files)))));
  return [...r.findings, ...r.problems];
};
const says = (what: string, over: Readonly<Record<string, unknown>>, ...words: readonly string[]) => {
  const found = problems(over);
  ok(what, found.some((p) => words.every((w) => p.includes(w))), found);
};

ok("the made-up tree passes as it stands", problems().length === 0, problems());

// Which functions must have a register.
says("a function's register that is gone fails", { [`${functions}/products/document-contents.json`]: null }, "products", "has no register");
says("a tree with no register at all fails", { [`${functions}/products/document-contents.json`]: null, [`${functions}/strategy/document-contents.json`]: null }, "strategy", "has no register");
says("a register whose function is still listed as having none fails", { [`${baselines}/no-register.json`]: { functions: [...others, "products"] } }, "products", "take it off");
says("a register in a folder that is no function's fails", { [`${functions}/sales/document-contents.json`]: register("sales", []) }, "sales", "none of the 13 functions");
says("a name on the list that is no function fails", { [`${baselines}/no-register.json`]: { functions: [...others, "sales"] } }, "sales", "none of the 13 functions");
says("a register with no baseline of its own fails", { [`${baselines}/products.json`]: null }, "products.json", "is not there");

// What a register must cover: its function's activities and bare processes, read from the function and not from its rows.
says("a register with no row at all fails", { [`${functions}/products/document-contents.json`]: register("products", []) }, "2.1.1", "no row");
says("an activity or bare process with no row fails", { [`${functions}/strategy/document-contents.json`]: register("strategy", [row("1.1.1.1", [held, partly, absent])]) }, "1.1.2", "no row");
says("a row of another function fails", { [`${functions}/products/document-contents.json`]: register("products", [row("2.1.1", [absent]), row("1.1.2", [held])]) }, "another function", "1.1.2");

// The numbers that may only shrink.
const strategy = (contents: readonly Item[], items = 4) => ({ [`${functions}/strategy/document-contents.json`]: register("strategy", [row("1.1.1.1", contents), row("1.1.2", [held])], items) });
says("more unheld contents than the baseline fail", strategy([partly, partly, absent]), "unheld is 3", "baseline of 2");
says("a partly held item that becomes absent fails, though the unheld ones are as many", strategy([held, absent, absent]), "absent is 2", "baseline of 1");
says("an absent item that becomes partly held needs its baseline lowered first", strategy([held, partly, partly]), "partly is 2", "baseline of 1");
says("an unheld item that loses the name of its holder fails", strategy([held, partly, { ...absent, holder: null }]), "noHolder is 1", "baseline of 0");
says("more contents than the register says it has fail", strategy([held, held, partly, absent]), "5 contents", "says 4");
ok("a held item that is added, with the register's own count, passes", problems(strategy([held, held, partly, absent], 5)).length === 0, problems(strategy([held, held, partly, absent], 5)));
ok("an item that becomes held passes", problems(strategy([held, held, absent])).length === 0, problems(strategy([held, held, absent])));

// The repository as it stands.
const real = runSync(checkDocumentContents());
ok("the real registers pass, and there is one for Strategy and one for Products at least", real.findings.length === 0 && real.problems.length === 0 && real.registers >= 2, [real.findings, real.problems, real.registers]);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
