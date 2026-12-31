// The list a scan starts with when the repository already holds places it would refuse: each file with the kind, the number
// and why it stays. It may only shrink (EE-409). A comment in the code is never obeyed, so the list is the only way to keep one.
import { join } from "node:path";
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import type { Found } from "../../../effect-base/src/findings.ts";
import { Files, writeJson } from "../../../effect-base/src/fs.ts";
import { describe } from "../../../effect-base/src/run.ts";
import type { Seen } from "./read.ts";

const Line = Schema.Struct({ file: Schema.String, kind: Schema.String, count: Schema.Number.check(Schema.isInt(), Schema.isGreaterThan(0)), why: Schema.String.check(Schema.isMinLength(10)) });
export const Known = Schema.Struct({ says: Schema.String, known: Schema.Array(Line) });
export type Known = typeof Known.Type;

/** One scan's list: where it stands, and what a finding of one kind says. */
export interface List { readonly path: string; readonly says: (kind: string) => string }

/** The findings: each place that `known` does not account for, and each line of `known` that counts more than is there. Pure. */
export function beyond(list: List, seen: readonly Seen[], known: Known): Found[] {
  const at = (file: string, kind: string) => seen.filter((s) => s.file === file && s.rule === kind);
  const kinds = [...new Map(seen.map((s) => [`${s.file}\n${s.rule}`, s])).values()];
  const out: Found[] = [];
  for (const { file, rule } of kinds) {
    const allowed = known.known.find((k) => k.file === file && k.kind === rule)?.count ?? 0;
    const here = at(file, rule);
    if (here.length <= allowed) continue;
    for (const s of here) {
      out.push({ file, ...(s.line === undefined ? {} : { line: s.line }), message: `${list.says(rule)}${allowed === 0 ? "" : `, or say which of the ${here.length} here is new: ${list.path} knows ${allowed}`}` });
    }
  }
  for (const k of known.known) {
    const here = at(k.file, k.kind).length;
    if (here < k.count) out.push({ message: `${list.path} knows ${k.count} of ${k.kind} in ${k.file} and ${here === 0 ? "none is" : `${here} are`} there; lower it (--fix does it)` });
  }
  return out;
}

/** The list lowered to what is there. It never gains a line and no count rises. Pure. */
export const lowered = (seen: readonly Seen[], known: Known): Known => ({
  ...known,
  known: known.known.flatMap((k) => {
    const here = seen.filter((s) => s.file === k.file && s.rule === k.kind).length;
    return here === 0 ? [] : [{ ...k, count: Math.min(k.count, here) }];
  }),
});

/** The list of a repository, empty where it has none. */
export const listIn = Effect.fn("daedalus.scan.listIn")(function* (root: string, { path }: List) {
  const fs = yield* Files;
  if (!(yield* fs.exists(join(root, path)))) return { says: "", known: [] } satisfies Known;
  const text = yield* fs.readText(join(root, path)).pipe(Effect.mapError((e) => new CannotRun({ message: `${path}: ${describe(e)}`, cause: e })));
  return yield* Schema.decodeUnknownEffect(Schema.fromJsonString(Known))(text).pipe(Effect.mapError((cause) => new CannotRun({ message: `${path} does not have the list's shape: ${cause.message}`, cause })));
});

/** Writes the lowered list, and says how many lines are left. */
export const lowerIn = Effect.fn("daedalus.scan.lowerIn")(function* (root: string, { path }: List, seen: readonly Seen[], known: Known) {
  const next = lowered(seen, known);
  if (JSON.stringify(next) !== JSON.stringify(known)) yield* writeJson(join(root, path), next);
  return `${path} holds ${next.known.length} line(s)`;
});
