// A month of Polity, for the checks that it runs on the runtime (app-test.ts): a contract is agreed, one duty is late and
// then broken, the post tells the parties, and the contract ends.
import { Effect } from "effect";
import { sign } from "../../../src/index.ts";
import { aDay } from "../../../src/start/runs-on-the-runtime.ts";
import { polityApp } from "./app.ts";
import { at, begins, date, DIG, LINE, post, signer, signers, WELL, wording, type Told, type Who } from "./model.ts";

export default aDay({
  app: polityApp, signers, services: post([]), from: date(1),
  live: Effect.fnUntraced(function* (m) {
    const say = Effect.fnUntraced(function* (who: Who, ...events: readonly Told[]) {
      const now = yield* m.look(signer(who));
      yield* m.act(yield* sign(signer(who), { source: m.source, events: events.map((e) => ({ ...e, seen: now.node(e.node)?.seen ?? 0 })) }));
    });
    for (const who of ["ada", "ben", "cyd"] as const) yield* say(who, { node: `member/${who}`, event: "join" });
    yield* say("ada", { node: WELL, event: "propose", set: wording });
    for (const who of ["ada", "ben"] as const) yield* say(who, { node: WELL, event: "consent" });
    yield* say("cyd", { node: WELL, event: "consent" }, ...begins);
    yield* at(9);
    yield* say("ada", { node: DIG, event: "perform" });
    yield* say("ben", { node: LINE, event: "perform" });
    yield* at(20);
    yield* say("ben", { node: WELL, event: "end" });
  }),
});
