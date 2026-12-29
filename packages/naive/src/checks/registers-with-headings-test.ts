// Every function's document register has its file of headings, which holds those of its rows with the basis `sourced`, so no register
// stands on the list of those without (EE-746). A row with the basis `standard` names a method or a standard and keeps none.
// And the two documents of Strategy that got clearer names carry them (EE-764).
//   node packages/naive/src/checks/registers-with-headings-test.ts
import { Effect } from "effect";
import { runPromise } from "../core/effect/run.ts";
import { Files, readJson } from "../core/effect/fs.ts";
import { type Register, registersIn } from "./check-document-contents.ts";
import type { Sources } from "./check-document-sources.ts";

const root = new URL("../../../..", import.meta.url).pathname;
let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};

const { registers, list } = await runPromise(Effect.gen(function* () {
  const fs = yield* Files;
  const registers = yield* Effect.forEach(yield* registersIn(root), Effect.fnUntraced(function* (file) {
    const beside = file.replace(/contents\.json$/, "sources.json");
    const register = (yield* readJson(`${root}/${file}`)) as Register;
    return { register, sources: (yield* fs.exists(`${root}/${beside}`)) ? (yield* readJson(`${root}/${beside}`)) as Sources : null };
  }));
  const list = (yield* readJson(`${root}/packages/naive/src/checks/registers-without-sources.json`)) as { readonly functions: readonly string[] };
  return { registers, list };
}));

const without = registers.filter((r) => r.sources === null).map((r) => r.register.function);
ok("every register has the file of headings for its sourced rows", registers.length > 0 && without.length === 0, without);
ok("no register stands on the list of those without headings", list.functions.length === 0, list.functions);

const rows = registers.flatMap((r) => r.register.rows);
const named = (activity: string) => rows.find((r) => r.activity === activity)?.document;
ok("the document of Evaluate B2B options is called Ideal client profile", named("1.2.2.3") === "Ideal client profile", named("1.2.2.3"));
ok("the document of Evaluate B2C options is called Customer segment profile", named("1.2.2.4") === "Customer segment profile", named("1.2.2.4"));

// A note that calls a content the source's own, or not, is only worth something beside the source it speaks of.
const orphans = rows.filter((r) => r.basis !== "sourced" && r.contents.some((c) => /in the source of this row/.test(c.note ?? ""))).map((r) => r.activity);
ok("only a row that cites a published document has notes that speak of its source", orphans.length === 0, orphans);

console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exitCode = 1;
