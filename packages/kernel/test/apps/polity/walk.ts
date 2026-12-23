// One path from an empty model to the end of a contract among three equals. `node packages/kernel/test/apps/polity/walk.ts`
import assert from "node:assert/strict";
import { Effect } from "effect";
import { TestClock } from "effect/testing";
import { look } from "../../../src/index.ts";
import { polity, send, signed, type Told, type Who } from "./model.ts";
import type { Wording } from "./kinds.ts";

const date = (d: number) => `2027-01-${String(d).padStart(2, "0")}T00:00:00.000Z`;
const at = (d: number) => TestClock.setTime(Date.parse(date(d)));
const C1 = "contract/well";
const wording: Wording = {
  parties: ["ada", "ben", "cyd"], repair_days: 5, open_until: date(5),
  owes: [
    { duty: "well-dig", by: "ada", does: "dig the well", due: date(10) },
    { duty: "well-line", by: "ben", does: "line the well", due: date(12) },
    { duty: "well-rope", by: "cyd", does: "bring the rope", due: date(14) },
  ],
};
const begins: readonly Told[] = wording.owes.map(({ duty, ...o }) => ({ node: `duty/${duty}`, event: "begin", set: { ...o, contract: C1, repair_days: wording.repair_days } }));

const tell = Effect.fnUntraced(function* (who: Who, events: readonly Told[], want: string) {
  const { said, line } = yield* send(yield* signed(who, events));
  console.log(`${who}: ${events.map((e) => `${e.event} ${e.node}`).join(", ")}\n   -> ${said}`);
  assert.ok(said.startsWith(want), `${said} is not ${want}`);
  assert.equal(line?.outcome._tag, want === "moved" || want === "held" ? want : undefined);
});
const stands = Effect.fnUntraced(function* (node: string, s: string, standing = "sound") {
  const n = (yield* look()).node(node);
  console.log(`   ${node} is ${n?.active.at(-1)}, ${n?.standing}${n?.causes.length ? `, by ${n.causes.map((c) => `${c.kind} from ${c.roots.join(" ")}`).join("; ")}` : ""}`);
  assert.deepEqual([n?.active.at(-1), n?.standing], [s, standing]);
  return n!;
});

const walk = Effect.gen(function* () {
  yield* at(1);
  for (const who of ["ada", "ben", "cyd"] as const) yield* tell(who, [{ node: `member/${who}`, event: "join" }], "moved");
  yield* tell("ada", [{ node: C1, event: "propose", set: wording }], "moved");
  yield* tell("ada", [{ node: C1, event: "consent" }], "moved");
  yield* tell("ben", [{ node: C1, event: "consent" }], "moved");
  yield* stands(C1, "offered");
  yield* tell("ben", [begins[0]!], "refused, guard");
  yield* tell("cyd", [{ node: C1, event: "consent" }, ...begins], "moved");
  yield* stands(C1, "in_force");
  yield* at(9);
  yield* tell("ada", [{ node: "duty/well-dig", event: "perform" }], "moved");
  yield* tell("ben", [{ node: "duty/well-line", event: "perform" }], "moved");
  yield* tell("ada", [{ node: C1, event: "close" }], "refused, guard");
  yield* at(15);
  yield* stands("duty/well-rope", "late", "impaired");
  yield* stands(C1, "in_force", "impaired");
  yield* tell("ben", [{ node: C1, event: "end" }], "refused, guard");
  yield* at(20);
  yield* stands("duty/well-rope", "broken", "down");
  yield* stands(C1, "in_force", "down");
  yield* tell("cyd", [{ node: C1, event: "end" }], "refused, guard");
  yield* tell("ben", [{ node: C1, event: "end" }], "moved");
  yield* stands(C1, "ended", "down");
});
await Effect.runPromise(walk.pipe(Effect.provide(polity())));
