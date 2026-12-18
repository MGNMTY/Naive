// The build-time check of the extension SDK (A5 section 6): rules E1 to E4 over every bundled extension, against what
// the core holds. The rules are pure (packages/naive/src/platform/extensions/rules.ts); this entry reads the core's
// kinds, record types, PCF elements and person-only acts, which live above the platform's layer, and hands them in.
//
//   node packages/naive/src/engine/kinds/extension-install-check.ts

import { join } from "node:path";
import { Effect, Schema } from "effect";
import { CannotRun } from "../../core/effect/errors.ts";
import { readJson } from "../../core/effect/fs.ts";
import { describe, runMain } from "../../core/effect/run.ts";
import { authorityTable } from "../../platform/graph/admit.ts";
import { Bundled } from "../../platform/extensions/bundled.ts";
import type { Core, Problem } from "../../platform/extensions/rules.ts";
import { problems } from "../../platform/extensions/rules.ts";
import { readDataModel } from "../../records/index.ts";
import { registerKinds } from "./index.ts";

/** APQC's framework as Naive carries it. Read as data, because the functions unit sits after the engine's. */
const PCF = "packages/naive/src/functions/pcf.json";
const root = new URL("../../../../..", import.meta.url).pathname;
const Pcf = Schema.Struct({ elements: Schema.Array(Schema.Struct({ id: Schema.String })) });

/** What the core holds, read once: its kinds, record types, PCF elements and person-only acts. */
export const coreHolds = Effect.fn("coreHolds")(function* () {
  const raw = yield* readJson(join(root, PCF)).pipe(Effect.mapError((e) => new CannotRun({ message: `${PCF}: ${describe(e)}`, cause: e })));
  const pcf = yield* Schema.decodeUnknownEffect(Pcf)(raw).pipe(Effect.mapError((e) => new CannotRun({ message: `${PCF}: ${String(e)}`, cause: e })));
  const registered = registerKinds();
  const core: Core = {
    kinds: new Set(registered.map((k) => k.id as string)),
    recordTypes: new Set(readDataModel().records.map((r) => r.id)),
    elements: new Set(pcf.elements.map((e) => e.id)),
    personActs: new Set(authorityTable(new Map(registered.map((k) => [k.id, k]))).filter((r) => r.by.who === "person").map((r) => r.event)),
  };
  return core;
});

export const checkExtensions = Effect.fn("checkExtensions")(function* () {
  const bundled = yield* Bundled;
  const found: readonly Problem[] = problems(bundled.extensions, yield* coreHolds(), bundled.released);
  return found;
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.gen(function* () {
    const found = yield* checkExtensions();
    const bundled = yield* Bundled;
    console.log(`extensions: ${bundled.extensions.length} bundled, ${found.length} broken rules`);
    for (const p of found) console.log(`  ${p.rule} ${p.extension}: ${p.detail}`);
    if (found.length) process.exitCode = 1;
  }));
}
