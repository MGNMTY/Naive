// Reads a file of rules in SHACL (EE-550) and refuses one that could never find anything. rudof is the engine, inside the program itself.
//
//   rules.ttl -> readRules -> BadRules, with everything that is wrong at once
//                          -> Rules: what each rule is called and says, and which fields it asks for
//
// Naive runs the parts of SHACL that were compared with Apache Jena, and refuses every other by its name.
import { createHash } from "node:crypto";
import { Rudof, validateShacl } from "@rudof/rudof";
import { Data, Effect } from "effect";

/** What the names of records, types and fields begin with in a file of rules. */
export const BASE = "https://naive.example/";
/** Which fields the rules ask for, by record type. Nothing else is read. */
export type Asks = Readonly<Record<string, readonly string[]>>;
export interface Rule { readonly name: string; readonly says: string; readonly must: boolean }
export interface Rules {
  readonly text: string;
  /** Made from the text, so any change to a file of rules is a new version. */
  readonly version: string;
  readonly asks: Asks;
  /** By the name of the rule, and by the name of each part of one, because the engine reports the part. */
  readonly byShape: ReadonlyMap<string, Rule>;
}
/** A file of rules that Naive does not run, with every reason. */
export class BadRules extends Data.TaggedError("BadRules")<{ readonly problems: readonly string[]; readonly message: string }> {}

const SH = "http://www.w3.org/ns/shacl#", TYPE = "<http://www.w3.org/1999/02/22-rdf-syntax-ns#type>";
const RUNS: ReadonlySet<string> = new Set(["NodeShape", "PropertyShape", "Warning", "Violation", "targetClass", "targetSubjectsOf", "property", "path", "or", "not", "hasValue", "minCount", "message", "severity", "sparql", "select"]);
const TARGETS: readonly string[] = [`<${SH}targetClass>`, `<${SH}targetSubjectsOf>`];

type Triple = readonly [subject: string, predicate: string, object: string];
const saysOf = (e: unknown): string => (e instanceof Error ? e.message : String(e)).replace(/\s+/g, " ").slice(0, 200);
/** The text of a literal as the engine writes it, or the term itself. Pure. */
const textOf = (term: string): string => {
  const m = /^"((?:[^"\\]|\\.)*)"/s.exec(term);
  return m ? m[1]!.replace(/\\(.)/gs, (_, c: string) => ({ n: "\n", r: "\r", t: "\t" })[c] ?? c) : term;
};
const nameOf = (rule: string): string => rule.replace(`<${BASE}rule/`, "").replace(/>$/, "");

/** The file as a graph, or why it is not one. */
const triplesOf = (text: string): Effect.Effect<readonly Triple[], BadRules> => Effect.try({
  try: () => {
    const graph = new Rudof();
    try {
      graph.readData(text);
      return graph.triples().triples.map((t): Triple => [t.subject, t.predicate, t.object]);
    } finally { graph.free(); }
  },
  catch: (e) => refusal([`it is not a file of rules: ${saysOf(e)}`]),
});
const refusal = (problems: readonly string[]): BadRules => new BadRules({ problems, message: `Naive does not run these rules:\n${problems.map((p) => `- ${p}`).join("\n")}` });

/** What is wrong with a question in SPARQL, asked of no records at all, or null. */
const brokenQuestion = (select: string): string | null => {
  const graph = new Rudof();
  try {
    graph.readData(`<${BASE}none> <${BASE}none> <${BASE}none> .`);
    graph.readQuery(select);
    graph.runQuery();
    return null;
  } catch (e) { return saysOf(e); } finally { graph.free(); }
};

/** Which fields are named anywhere, in the questions too. Pure. */
const asksOf = (triples: readonly Triple[]): Asks => {
  const by = new Map<string, Set<string>>();
  for (const term of triples.flat()) for (const [, type = "", field] of term.matchAll(/<https:\/\/naive\.example\/(\w+)(?:#(\w+))?>/g)) {
    const fields = by.get(type) ?? new Set<string>();
    by.set(type, field ? fields.add(field) : fields);
  }
  return Object.fromEntries([...by].sort(([a], [b]) => (a < b ? -1 : 1)).map(([type, fields]) => [type, [...fields].sort()]));
};

/** Reads a file of rules. `fields` are the fields there are, by record type; without them, none is looked up. */
export const readRules = Effect.fn("rules.readRules")(function* (text: string, fields?: Asks): Effect.fn.Return<Rules, BadRules> {
  const triples = yield* triplesOf(text), problems: string[] = [], byShape = new Map<string, Rule>();
  const of = (subject: string, term: string): readonly string[] => triples.filter(([s, p]) => s === subject && p === `<${SH}${term}>`).map(([, , o]) => o);
  const rules = triples.filter(([, p, o]) => p === TYPE && o === `<${SH}NodeShape>`).map(([s]) => s).sort();
  if (rules.length === 0) problems.push("it holds no rule");
  for (const term of new Set(triples.flat().flatMap((t) => (t.startsWith(`<${SH}`) ? [t.slice(SH.length + 1, -1)] : [])))) if (!RUNS.has(term)) problems.push(`sh:${term}: Naive does not run this part of SHACL`);

  for (const rule of rules) {
    const name = nameOf(rule), parts = new Set([rule]);
    if (!rule.startsWith(`<${BASE}rule/`)) problems.push(`${name}: its name does not begin with ${BASE}rule/`);
    for (const part of parts) for (const [s, , o] of triples) if (s === part && (o.startsWith("_:") || o.startsWith(`<${BASE}rule/`))) parts.add(o);
    const all = [...parts], says = all.flatMap((p) => of(p, "message")).map(textOf);
    if (!triples.some(([s, p]) => s === rule && TARGETS.includes(p))) problems.push(`${name}: it does not say which records it is about, so it would never find anything`);
    if (says.length === 0) problems.push(`${name}: it does not say in words what is wrong`);
    if (says.length > 1) problems.push(`${name}: it says ${says.length} different things. Make a rule of each`);
    if (all.every((p) => ["or", "not", "hasValue", "minCount", "sparql"].every((term) => of(p, term).length === 0))) problems.push(`${name}: it asks nothing of a record, so it would never find anything`);
    if (all.some((p) => of(p, "property").some((o) => o.startsWith("_:")))) problems.push(`${name}: a part under sh:property has no name, so what it finds could not be told from another rule's`);
    for (const select of all.flatMap((p) => of(p, "select"))) {
      const broken = brokenQuestion(textOf(select));
      if (broken) problems.push(`${name}: its question cannot be asked: ${broken}`);
    }
    const its: Rule = { name, says: says[0] ?? "", must: !all.some((p) => of(p, "severity").includes(`<${SH}Warning>`)) };
    for (const part of all) if (!part.startsWith("_:")) {
      const other = byShape.get(part.slice(1, -1));
      if (other) problems.push(`${name}: it shares a part with ${other.name}`);
      byShape.set(part.slice(1, -1), its);
    }
  }

  const asks = asksOf(triples);
  for (const [type, named] of fields ? Object.entries(asks) : []) {
    const there = fields?.[type];
    if (!there) { problems.push(`${type}: there is no such record type`); continue; }
    for (const field of named) if (!there.includes(field)) problems.push(`${type}.${field}: there is no such field, so a rule that asks for it is always or never broken`);
  }
  if (problems.length === 0) yield* Effect.try({ try: () => validateShacl("", text), catch: (e) => refusal([`the engine cannot run it: ${saysOf(e)}`]) });
  if (problems.length > 0) return yield* refusal(problems);
  return { text, version: createHash("sha256").update(text).digest("hex").slice(0, 12), asks, byShape };
});
