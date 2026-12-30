// Says whether a design of the whole platform leaves a layer out. The design check asks its questions of the places a design
// names, so it cannot see a layer nobody named, or one that no connection reaches. This holds the design to the shape's own
// list of layers (../standard/shape.ts), which only a decision changes.
//
//   node packages/daedalus/src/done/every-layer.ts <file>.design.ts
//
// Exits 1 and names each layer that is left out or joined to nothing, and 2 when the file cannot be read.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Effect } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { LAYERS, readDesign, type Design } from "../standard/shape.ts";

/** What a design of the whole platform leaves out, one line for each. Pure. */
export function leftOut(design: Design): readonly string[] {
  const places = design.groundwork.touches.map((t): string => t.place);
  const joined = new Set(places.filter((p) => p.includes(" -> ")).flatMap((p) => p.split(" -> ")));
  return LAYERS.flatMap((l) => (!places.includes(l) ? [`the layer ${l} is left out`] : joined.has(l) ? [] : [`no connection reaches the layer ${l}`]));
}

if (import.meta.url === startedAs()) {
  await runMain(Effect.gen(function* () {
    const file = process.argv[2];
    if (file === undefined) return yield* new CannotRun({ message: "usage: node packages/daedalus/src/done/every-layer.ts <file>.design.ts" });
    const module = yield* Effect.tryPromise({
      try: (): Promise<Record<string, unknown>> => import(pathToFileURL(resolve(file)).href),
      catch: (e) => new CannotRun({ message: `${file}: ${String(e)}`, cause: e }),
    });
    const design = yield* readDesign(module["design"]).pipe(Effect.mapError((e) => new CannotRun({ message: `${file} does not hold the shape of a design: ${e.message}`, cause: e })));
    const out = leftOut(design);
    for (const line of out) console.log(`FAIL  ${line}`);
    if (out.length === 0) console.log(`pass  all ${LAYERS.length} layers are in it, and a connection reaches each`);
    process.exitCode = out.length > 0 ? 1 : 0;
  }));
}
