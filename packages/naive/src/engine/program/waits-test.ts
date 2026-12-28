// A process waits only for the records it reads (./waits.ts), asked of small programs and of every program there is.
// The last part fails today for each function whose processes still wait for another process with no reason given.
//   node packages/naive/src/engine/program/waits-test.ts
import { readFileSync } from "node:fs";
import { allPrograms } from "../../functions/programs.ts";
import { E4_1_1, E4_3_4 } from "../../functions/supply-chain/handles.ts";
import { InventoryItem } from "../../records/types/inventory-item.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { create, placeOf } from "./acts.ts";
import { activity, has, process as program, task, unwritten, unchecked, type Guard, type Program, type ProgramRequires } from "./program.ts";
import { waitProblems } from "./waits.ts";

let pass = 0, fail = 0;
const ok = (holds: boolean, says: string, saw = ""): void => {
  if (holds) { pass += 1; console.log(`pass  ${says}`); } else { fail += 1; console.log(`FAIL  ${says}${saw ? `\n      ${saw}` : ""}`); }
};
const inForce = (id: string): boolean => {
  try { return (JSON.parse(readFileSync(new URL(`../../../../../docs/decisions/${id}.json`, import.meta.url), "utf8")) as { status?: string }).status === "in-force"; } catch { return false; }
};

/** A process of one activity that cannot do without an inventory item. */
const small = (entry: Guard, requires?: ProgramRequires): Program => program({ id: E4_3_4, level: 3 }, {
  title: "A process for this test",
  activities: {
    "4.3.4.1": activity({ title: "Reads an item", entry, exit: unchecked, tasks: { "4.3.4.1.N1": task.code.compute({ title: "Read it", act: create(Request, "id", { ids: ["test-"] }), reads: [InventoryItem], compute: () => [] }) } }),
    "4.3.4.2": activity({ title: "Not written", entry: unwritten, exit: unchecked, tasks: {} }),
  },
  ...(requires ? { requires } : {}),
});
const looks = has(placeOf(InventoryItem));
const said = (p: Program): string => waitProblems(p, inForce).join("; ");

ok(said(small(looks)) === "", "an activity that looks for the record it needs, in a process that waits for no other, is right", said(small(looks)));
ok(said(small(looks, { meetings: [E4_1_1] })).includes("gives no law or decision"), "a wait for another process with no reason is refused");
ok(said(small(looks, { records: [InventoryItem] })).includes("gives no law or decision"), "a record the whole process waits for with no reason is refused, because it shuts the activities that do not read it");
ok(said(small(looks, { meetings: [E4_1_1], because: { decision: "EE-220", says: "a plan is registered before it is tested" } })) === "", "a wait a decision in force wants is right");
ok(said(small(looks, { meetings: [E4_1_1], because: { decision: "EE-0", says: "nobody decided this" } })).includes("no decision in force"), "a wait for a decision that is not there is refused");
ok(said(small(looks, { meetings: [E4_1_1], because: { law: "a law named by this test", says: " " } })).includes("does not say"), "a reason with no words is refused");
ok(said(small(looks, { meetings: [E4_1_1], because: { law: " ", says: "a plan is registered before it is tested" } })).includes("does not name it"), "a wait for a law with no name is refused");
ok(said(small({ says: "it always opens", reads: [], holds: () => true })).includes("its entry does not look for it"), "an activity that opens without looking for a record it cannot do without is refused");

const by = new Map<string, readonly string[]>();
for (const p of allPrograms) { const fn = p.id.split(".")[0]; by.set(fn, [...(by.get(fn) ?? []), ...waitProblems(p, inForce)]); }
for (const [fn, wrong] of by) ok(wrong.length === 0, `category ${fn}: every process waits only for the records it reads`, `${wrong.length} wrong, such as: ${wrong[0]}`);

console.log(`\n${pass} pass, ${fail} fail`);
process.exitCode = fail > 0 ? 1 : 0;
