// The build-time check of the extension SDK (A5 section 6): rules E1 to E4 over every bundled extension, against what
// the core holds. The rules are pure (packages/naive/src/platform/extensions/rules.ts); this entry reads the core's
// kinds, record types, PCF elements and person-only acts, which live above the platform's layer, and hands them in.
//
//   node packages/naive/src/engine/kinds/extension-install-check.ts

import { Effect } from "effect";
import { runMain } from "../../core/effect/run.ts";
import { pcfElements } from "../../functions/metamodel/pcf-elements.ts";
import { authorityTable } from "../../platform/graph/admit.ts";
import { BUNDLED, RELEASED } from "../../platform/extensions/bundled.ts";
import type { Core, Problem } from "../../platform/extensions/rules.ts";
import { problems } from "../../platform/extensions/rules.ts";
import { readDataModel } from "../../records/index.ts";
import { registerKinds } from "./index.ts";

/** What the core holds, read once. */
export const coreHolds = Effect.sync((): Core => {
  const registered = registerKinds();
  return {
    kinds: new Set(registered.map((k) => k.id as string)),
    recordTypes: new Set(readDataModel().records.map((r) => r.id)),
    elements: new Set(pcfElements.map((e) => e.id)),
    personActs: new Set(authorityTable(new Map(registered.map((k) => [k.id, k]))).filter((r) => r.by.who === "person").map((r) => r.event)),
  };
});

export const checkExtensions = Effect.fn("checkExtensions")(function* (): Effect.fn.Return<readonly Problem[]> {
  return problems(BUNDLED, yield* coreHolds, RELEASED);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.gen(function* () {
    const found = yield* checkExtensions();
    console.log(`extensions: ${BUNDLED.length} bundled, ${found.length} broken rules`);
    for (const p of found) console.log(`  ${p.rule} ${p.extension}: ${p.detail}`);
    if (found.length) process.exitCode = 1;
  }));
}
