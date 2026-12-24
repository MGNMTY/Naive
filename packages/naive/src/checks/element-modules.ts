// Where the element modules and the programs are, for every check that reads their text. An element is in `element.ts` in
// its own folder, or still in its function's flat `pcf/` until it is moved. Either way a check gets the flat name and
// the imports as they would read from `pcf/`, so its rules are the same for both.
import { basename, dirname, join, relative, resolve } from "node:path";
import { Effect } from "effect";
import { VentureFs } from "../core/effect/fs.ts";
import { FUNCTIONS } from "../core/venture-paths.ts";

export interface Module { readonly home: "programs" | "pcf"; readonly fn: string; readonly file: string; readonly path: string; readonly text: string }
/** Which home a file below `functions/` is one of, or null. Pure. */
export const homeOf = (path: string): Module["home"] | null =>
  /^[^/]+\/(?:\d[^/]*\/)+program\.ts$/.test(path) ? "programs" : /^[^/]+\/(?:pcf\/p[0-9-]+|(?:\d[^/]*\/)*element)\.ts$/.test(path) && !path.startsWith("metamodel/") ? "pcf" : null;
/** The flat name of a module below `functions/`: `strategy/1.1-define/element.ts` is `p1-1.ts`, and a function's own is `p1-0.ts`. Pure. */
export const flatName = (path: string, functionNo: number): string => {
  const own = basename(dirname(path)), id = /^\d[0-9.]*(?=-)/.exec(own)?.[0];
  return basename(path) === "element.ts" || basename(path) === "program.ts" ? `p${(id ?? `${functionNo}.0`).replaceAll(".", "-")}.ts` : basename(path);
};
/** What an element hands down to the elements inside it, in its own folder: a name they owe, stated once for all of them. */
const HANDED_DOWN = /^[^/]+\/(?:\d[^/]*\/)+from-parent\.ts$/;
const IMPORTED = /(\bfrom\s+")(\.[^"]+)(")/g;
/** A module's text with each import written as if it and every module it names were in a flat `pcf/`. Pure. */
export const asInPcf = (path: string, text: string, no: (fn: string) => number): string => {
  const fn = path.split("/")[0] ?? "", from = join("/", fn, "pcf");
  return text.replace(IMPORTED, (_, a: string, to: string, b: string) => {
    const at = relative("/", resolve("/", "x", dirname(path), to)), below = at.startsWith("x/") ? at.slice(2) : null, its = below?.split("/")[0] ?? "";
    const flat = below === null ? at : homeOf(below) === "pcf" ? join(its, "pcf", flatName(below, no(its))) : /^[^/]+\/handles\.ts$/.test(below) ? join(its, "pcf/handles.ts") : HANDED_DOWN.test(below) ? join(its, "pcf", flatName(join(dirname(below), "element.ts"), no(its)).replace(".ts", ".from-parent.ts")) : below;
    const r = relative(join("/x", from), below === null ? join("/", flat) : join("/x", flat));
    return `${a}${r.startsWith(".") ? r : `./${r}`}${b}`;
  });
};
/** Every element module and every program under the functions folder. */
export const elementModules = Effect.fnUntraced(function* (functions: string) {
  const fs = yield* VentureFs, no = (fn: string) => FUNCTIONS.findIndex((f) => f === fn) + 1;
  return yield* Effect.forEach((yield* fs.listTree(functions)).filter((p) => homeOf(p) !== null), (path) => Effect.map(fs.readText(join(functions, path)), (text): Module => {
    const home = homeOf(path) ?? "pcf", fn = path.split("/")[0] ?? "";
    return { home, fn, path, file: flatName(path, no(fn)), text: home === "pcf" ? asInPcf(path, text, no) : text };
  }));
});
