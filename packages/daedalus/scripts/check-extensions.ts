// The composition root of the bundle (EE-420): the build kit registers Daedalus with the core's Bundled port and runs
// the extension install check (rules E1 to E4) over it. The core never imports the kit; the kit imports the core.
//
//   node packages/daedalus/scripts/check-extensions.ts

import { Effect, type Layer } from "effect";
import { NodeFs } from "../../effect-base/src/fs.ts";
import { handOver, runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { checkExtensions } from "../../naive/src/engine/kinds/extension-install-check.ts";
import { bundle } from "../../naive/src/platform/extensions/bundled.ts";
import { DAEDALUS } from "../src/extension.ts";

/** The bundle this Naive platform's build compiles in: Daedalus, with no released version yet. */
export const daedalusBundle: Layer.Layer<never> = bundle([DAEDALUS]);

if (import.meta.url === startedAs()) {
  await runMain(Effect.gen(function* () {
    const found = yield* checkExtensions().pipe(Effect.provide(daedalusBundle));
    if (handOver(found.map((p) => `${p.rule} ${p.extension}: ${p.detail}`))) return;
    console.log(`extensions: 1 bundled, ${found.length} broken rules`);
    for (const p of found) console.log(`  ${p.rule} ${p.extension}: ${p.detail}`);
    if (found.length) process.exitCode = 1;
  }).pipe(Effect.provide(NodeFs)));
}
