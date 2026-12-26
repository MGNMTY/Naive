// The requirements of every design written as code, as requirement-state.ts reads them. A design is a module named
// `*.design.ts` that exports `design` (packages/daedalus/src/standard/shape.ts), and check-design-grid.ts says whether it
// leaves a question blank. Here each of its requirements, and its test of each aspect, gets the proof and the files its
// state is worked out from. A requirement is not built while a piece of its plumbing is not defined in the code.

import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Effect } from "effect";
import { CannotRun, Refused } from "../../kernel/src/ports/errors.ts";
import { Files } from "../../kernel/src/ports/fs.ts";
import { definitionsOf } from "../src/standard/plumbing.ts";
import { isOutside, readDesign, type Design, type Part, type Proof as Stated } from "../src/standard/shape.ts";
import type { Claimed, Proof } from "./requirement-state.ts";

/** A design's own word that the code is not there yet, as the first words of its reason. */
const NOT_BUILT = /^not built\b[.:]?\s*/i;

/** One design's requirements. `texts` holds the text of each plumbing file that exists. Pure. */
export function designedIn(file: string, design: Design, texts: ReadonlyMap<string, string>): Claimed[] {
  const proofOf = (p: Stated, outside: boolean): Proof => {
    if ("missing" in p) return p;
    if ("waitsFor" in p) {
      const need = design.outside.find((n) => n.service === p.waitsFor);
      return { waitsFor: need === undefined ? p.waitsFor : `${p.waitsFor}, which needs ${need.needs}, from ${need.from}` };
    }
    if ("reaches" in p) return { run: [p.run], reaches: p.reaches, receipt: p.receipt };
    if ("standsInFor" in p) return { run: [p.run], standsInFor: p.standsInFor };
    return outside ? { missing: "it is about something somebody else runs, and its proof does not say what it ran against" } : { run: [p.run] };
  };
  const unbuilt = (p: Stated): string[] => "missing" in p && NOT_BUILT.test(p.missing) ? [`it yet: ${p.missing.replace(NOT_BUILT, "") || "its design gives no more"}`] : [];
  const gone = (name: string, part: Part | undefined): string[] => {
    if (part === undefined) return [`${name}, which the design does not declare`];
    return definitionsOf(part, texts.get(part.file) ?? "").length > 0 ? [] : [`the ${part.kind} ${part.name} in ${part.file}`];
  };
  const own = { view: `design ${design.id}`, from: file };
  return [
    ...design.requirements.map((r): Claimed => {
      const parts = r.plumbing.map((name) => [name, Object.hasOwn(design.plumbing, name) ? design.plumbing[name] : undefined] as const);
      return {
        ...own, id: `${design.id}/${r.id}`, says: r.says, proof: proofOf(r.proof, isOutside(r.place)),
        files: [...new Set(parts.flatMap(([, part]) => part === undefined ? [] : [part.file]))].sort(),
        absent: [...parts.flatMap(([name, part]) => gone(name, part)), ...unbuilt(r.proof)],
      };
    }),
    ...Object.entries(design.aspectTests).map(([aspect, proof]): Claimed => ({
      ...own, id: `${design.id}/test-of-${aspect}`, says: `the whole design's test of ${aspect}`, proof: proofOf(proof, false), files: [], absent: unbuilt(proof),
    })),
  ];
}

/** Every requirement of every design among `files`. A design that does not hold the shape is refused, a state typed into one included. */
export const readDesigned = Effect.fn("design-requirements.readDesigned")(function* (root: string, files: ReadonlySet<string>) {
  const fs = yield* Files;
  const paths = [...files].filter((f) => f.startsWith("packages/") && f.endsWith(".design.ts")).sort();
  return (yield* Effect.forEach(paths, Effect.fnUntraced(function* (file) {
    const module = yield* Effect.tryPromise({
      try: (): Promise<Record<string, unknown>> => import(pathToFileURL(join(root, file)).href),
      catch: (e) => new CannotRun({ message: `${file}: ${String(e)}`, cause: e }),
    });
    const design = yield* readDesign(module["design"]).pipe(
      Effect.mapError((e) => new Refused({ rule: "requirement-state", message: `${file}: ${e.message}`, hint: "A state is worked out from recorded runs and is never written." })));
    const named = [...new Set(Object.values(design.plumbing).map((p) => p.file))].filter((f) => files.has(f));
    const texts = new Map(yield* Effect.forEach(named, (f) => fs.readText(join(root, f)).pipe(
      Effect.map((text) => [f, text] as const), Effect.mapError((e) => new CannotRun({ message: `${f}: ${e.message}`, cause: e }))), { concurrency: 16 }));
    return designedIn(file, design, texts);
  }))).flat();
});
