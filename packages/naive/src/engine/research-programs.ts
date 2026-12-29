// Research programs (autoresearch). A function's research program is programs/<function>.md in the venture: the person-edited
// instructions its researcher (the <function>-researcher role) reads, one section per pattern it works. Only a person
// writes it (writer person in the data model; writerRule in packages/naive/src/engine/gate.ts).

import { existsSync, readFileSync } from "node:fs";
import { ventureFile } from "../core/venture-paths.ts";
import { functionList } from "./function-list.ts";
import { Effect } from "effect";
import type { IoError, NotFound, ParseError } from "../core/effect/errors.ts";
import { VentureFs, readJson } from "../core/effect/fs.ts";
import { RESEARCH_METHODS } from "../records/research-methods.ts";
import type { ResearchMethod } from "../records/research-methods.ts";
import { frontmatter } from "./frontmatter.ts";

/** The folder a venture keeps its research programs in, relative to the venture. */
export const PROGRAMS = "programs";

/** The venture-relative path of one function's research program. */
export const programPath = (fn: string) => `${PROGRAMS}/${fn}.md`;

/**
 * The research methods a program lets its researcher use: `methods: [...]` in its front matter, each a value of
 * packages/naive/src/records/research-method.schema.json (EE-233). They come back in the order the methods are worked,
 * whatever order the program lists them in. A program that names no methods gives null, and its researcher works every
 * method in that order. A value that is not a method, a method named twice, an empty list or a value that is not a list
 * is a problem, and the methods are then null.
 */
export function programMethods(text: string): { methods: ResearchMethod[] | null; problems: string[] } {
  const { meta } = frontmatter(text);
  if (!("methods" in meta)) return { methods: null, problems: [] };
  const listed = meta.methods;
  const known = `one or more of ${RESEARCH_METHODS.join(", ")}`;
  if (!Array.isArray(listed)) return { methods: null, problems: [`methods is a list in the front matter, such as methods: [organizational, stakeholder], of ${known}`] };
  if (!listed.length) return { methods: null, problems: [`methods names no method: list ${known}, or leave the field out to work every method`] };
  const problems = [
    ...listed.filter((m) => !(RESEARCH_METHODS as readonly string[]).includes(m)).map((m) => `methods names ${JSON.stringify(m)}, which is not a research method: use ${known}`),
    ...[...new Set(listed.filter((m, i) => listed.indexOf(m) !== i))].map((m) => `methods names ${m} twice`),
  ];
  return problems.length ? { methods: null, problems } : { methods: RESEARCH_METHODS.filter((m) => listed.includes(m)), problems: [] };
}

/** Whether an id names one of the functions in packages/naive/src/functions/departments.json. */
export const isFunction = (fn: string) => functionList().some((d: { id: string }) => d.id === fn);

/** The functions a venture lists in venture.json departments, in the catalog's order. Unknown ids are left out. */
export function functionsOf(dir: string): string[] {
  const f = ventureFile(dir, "venture.json");
  if (!existsSync(f)) return [];
  const listed = new Set<unknown>(JSON.parse(readFileSync(f, "utf8")).departments ?? []);
  return functionList().map((d: { id: string }) => d.id).filter((id: string) => listed.has(id));
}

/** functionsOf as an Effect: venture.json read through VentureFs. The catalog is the package's own departments.json. */
export const functionsOfEffect = Effect.fnUntraced(function* (dir: string): Effect.fn.Return<string[], IoError | NotFound | ParseError, "kernel/Files"> {
  const f = ventureFile(dir, "venture.json");
  if (!(yield* (yield* VentureFs).exists(f))) return [];
  const venture = (yield* readJson(f)) as { departments?: unknown[] };
  const listed = new Set<unknown>(venture.departments ?? []);
  return functionList().map((d: { id: string }) => d.id).filter((id: string) => listed.has(id));
});
