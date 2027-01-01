// The assurance case of one build (EE-801): one main claim, a claim for each state and checklist item of its three things
// and for each rule of its specification, and the evidence each rests on, with who made it, when, and where it is. The
// words and shapes are those of OMG's Structured Assurance Case Metamodel 2.3 (../rules/assurance.ts names the clauses),
// and the items are Essence's (../essence/the-standard.ts). No conformance to SACM is claimed: that needs its exchange files.
//
// The case is worked out on every read and never stored. SACM leaves judging an argument to its user (7.3), so which
// declaration a claim gets is our rule, in `itemDeclared` and `ruleDeclared`. Pure: ./build-case-read.ts does the reading.
import { concluded, type ArgumentationElement, type ArtifactElement, type AssertionDeclaration, type AssuranceCase, type Claim } from "./assurance.ts";
import { itemsWithFacts, JUDGED, NOT_JUDGED, type BuildFacts, type JudgedItem } from "../essence/build-things.ts";
import { ESSENCE } from "../essence/the-standard.ts";

/** Where a build's facts come from. */
export type Source = "record" | "plan line" | "git" | "views" | "preflight" | "claim" | "test" | "verifier" | "pull request" | "joined test" | "method";

/** The source of each fact. A new fact does not compile without one. */
export const SOURCE_OF: Readonly<Record<keyof BuildFacts, Source>> = {
  record: "record", decisions: "record", specified: "record", realizes: "record", acceptance: "record", plan: "record", told: "record", buildOrBuy: "record", outside: "record",
  about: "plan line", planLine: "plan line", recordedBeforeTheRule: "plan line", recordedBeforeTheItems: "plan line",
  shown: "git", rank: "views", readiness: "preflight", claimed: "claim", testsPass: "test", verifier: "verifier", report: "verifier",
  merged: "pull request", joins: "pull request", checksWaited: "pull request", tokensSpent: "pull request", testedJoined: "joined test",
};

/** One piece of evidence, as it was found. `failed` is a run that ended badly. */
export interface Made {
  readonly name: string; readonly version: string; readonly date: string; readonly location: string;
  readonly by: readonly string[]; readonly technique?: string;
  readonly run?: { readonly name: string; readonly start: string; readonly end: string };
  readonly failed?: boolean;
}
export type Evidence = Readonly<Partial<Record<Source, Made>>>;

/** One build, as read. */
export interface BuildSeen {
  readonly id: string; readonly facts: BuildFacts;
  readonly rules: readonly { readonly source: string; readonly case: string; readonly test: string }[];
  readonly evidence: Evidence;
  /** When each judgement on its record was made. */
  readonly judgedAt: Readonly<Partial<Record<JudgedItem, string>>>;
}

/**
 * Our rule for an item: one that holds is asserted. One the build was planned too early to be asked is assumed. One
 * that does not hold is defeated when something that was read says the contrary, which is a run that failed, a judgement
 * that says no, or what git shows; otherwise nothing shows it yet and it needs support.
 */
const itemDeclared = (stands: string, says: string, contrary: boolean): AssertionDeclaration =>
  stands === "yes" ? "asserted" : stands === "not asked" ? "assumed" : stands === "no" && says !== NOT_JUDGED && contrary ? "defeated" : "needsSupport";

/** Our rule for a rule of the specification: its test is there and the tests passed. A run that failed does not say which test did, so it defeats no single rule. */
const ruleDeclared = (facts: BuildFacts, there: boolean): AssertionDeclaration => (there && facts.testsPass ? "asserted" : "needsSupport");

const ITEMS = "Essence 1.2: a thing is in the most advanced state of which every checkpoint holds.";

/** The assurance case of one build. */
export function buildCaseOf(seen: BuildSeen): AssuranceCase {
  const { id, facts, evidence } = seen, argument: ArgumentationElement[] = [], artifacts: ArtifactElement[] = [], cited = new Map<string, string>(), makers = new Map<string, string>();
  /** Writes an artifact with what is known of its making the first time it is cited, and gives the reference to it. */
  const cite = (key: string, made: Made): string => {
    const held = cited.get(key);
    if (held !== undefined) return held;
    const n = cited.size + 1, artifact = `artifact:${n}`, reference = `reference:${n}`;
    const link = (name: string, source: string, target: string): void => { artifacts.push({ type: "ArtifactAssetRelationship", gid: `${name.replaceAll(" ", "-")}:${source}:${target}`, name, source: [source], target: [target] }); };
    const maker = (kind: "Participant" | "Technique", name: string): string => {
      const known = makers.get(`${kind}:${name}`);
      if (known !== undefined) return known;
      const gid = `${kind.toLowerCase()}:${makers.size + 1}`;
      makers.set(`${kind}:${name}`, gid); artifacts.push({ type: kind, gid, name });
      return gid;
    };
    artifacts.push({ type: "Artifact", gid: artifact, name: made.name, version: made.version, date: made.date }, { type: "Resource", gid: `resource:${n}`, name: `where ${made.name} is`, location: made.location });
    link("is located at", artifact, `resource:${n}`);
    if (made.run !== undefined) { artifacts.push({ type: "Activity", gid: `activity:${n}`, name: made.run.name, startTime: made.run.start, endTime: made.run.end }); link("is the output of", artifact, `activity:${n}`); }
    for (const by of made.by) link("was made by", artifact, maker("Participant", by));
    if (made.technique !== undefined) link("was made with", artifact, maker("Technique", made.technique));
    argument.push({ type: "ArtifactReference", gid: reference, name: made.name, referencedArtifactElement: [artifact] });
    cited.set(key, reference);
    return reference;
  };
  const claim = (gid: string, name: string, description: string, state: AssertionDeclaration, note: readonly string[], sources: readonly string[]): string => {
    argument.push({ type: "Claim", gid, name, description, assertionDeclaration: state, ...(note.length === 0 ? {} : { note }) });
    const counts = state === "asserted" || state === "defeated";
    if (counts && sources.length > 0) argument.push({ type: "AssertedEvidence", gid: `evidence:${gid}`, name: state === "defeated" ? "what counts against it" : "what supports it", source: sources, target: gid, isCounter: state === "defeated", assertionDeclaration: "asserted" });
    return gid;
  };
  const stateOf = (gid: string): AssertionDeclaration => { const c = argument.find((e): e is Claim => e.type === "Claim" && e.gid === gid); return c?.assertionDeclaration ?? "needsSupport"; };
  const infer = (gid: string, name: string, description: string, premises: readonly string[], why: string): string => {
    claim(gid, name, description, premises.length === 0 ? "needsSupport" : concluded(premises.map(stateOf)), [], []);
    if (premises.length > 0) argument.push({ type: "ArgumentReasoning", gid: `reasoning:${gid}`, name: `why ${name}`, description: why }, { type: "AssertedInference", gid: `inference:${gid}`, name: `what ${name} rests on`, source: premises, target: gid, isCounter: false, reasoning: `reasoning:${gid}`, assertionDeclaration: "asserted" });
    return gid;
  };

  const itemClaims = new Map<string, string[]>();
  itemsWithFacts(facts).forEach((i, n) => {
    const judgement = (JUDGED as readonly string[]).includes(i.item) ? facts.told.judged[i.item as JudgedItem] : undefined, at = seen.judgedAt[i.item as JudgedItem];
    const sources: Source[] = [...new Set(i.from.length === 0 ? ["method" as const] : i.from.map((k) => SOURCE_OF[k]))];
    /** Only what the part that says no was read from can count against the item. */
    const against = [...new Set(i.against.map((k) => SOURCE_OF[k]))].filter((s) => evidence[s]?.failed === true || s === "git");
    const saidNo = judgement !== undefined && judgement.void === null && !judgement.holds && i.against.includes("told");
    const contrary = saidNo || against.some((s) => evidence[s] !== undefined);
    const state = itemDeclared(i.stands, i.says, contrary);
    const from = state === "defeated" ? against : state === "asserted" ? sources : [];
    const refs = from.flatMap((s) => { const m = evidence[s]; return m === undefined ? [] : [cite(s, m)]; });
    if (judgement !== undefined && judgement.void === null && (state === "defeated" ? i.against : i.from).includes("told") && evidence.record !== undefined && (state === "asserted" || state === "defeated"))
      refs.push(cite(`judged:${i.item}`, { name: `what ${judgement.by} judged`, version: evidence.record.version, date: at ?? evidence.record.date, location: evidence.record.location, by: [judgement.by] }));
    const place = `${i.thing}::${i.state}`;
    itemClaims.set(place, [...(itemClaims.get(place) ?? []), claim(`claim:item:${n + 1}`, place, i.item, state, [i.says], refs)]);
  });
  const states = [...itemClaims].map(([place, premises]) => {
    const [thing, state] = place.split("::") as [keyof typeof ESSENCE, string];
    return infer(`claim:${place}`, place, ESSENCE[thing].states.find((s) => s.name === state)?.description ?? place, premises, ITEMS);
  });
  const rules = seen.rules.map((r, n) => {
    const there = !facts.shown.untested.includes(r.case), state = ruleDeclared(facts, there);
    const note = !there ? `its test ${r.test} is not there` : facts.testsPass ? `held by ${r.test}` : `held by ${r.test}, and the tests have not passed on its pushed head`;
    return claim(`claim:rule:${n + 1}`, r.source, r.case, state, [note], evidence.test === undefined ? [] : [cite("test", evidence.test)]);
  });
  const all = infer("claim:rules", "its rules", `The build ${id} keeps each rule of its specification.`, rules, "A specification is kept when each rule it lists has a test, and the tests pass.");
  infer("claim:top", `${id} can be relied on`, `The build ${id} does what its record asks of it, and is on main.`, [...states, all], "A build can be relied on when it reached every state of its three things and keeps each rule of its specification.");
  return {
    type: "AssuranceCasePackage", gid: `case:${id}`, name: `${id} can be relied on`,
    argumentPackage: { type: "ArgumentPackage", gid: `argument:${id}`, name: `the argument for ${id}`, argumentationElement: argument },
    artifactPackage: { type: "ArtifactPackage", gid: `artifacts:${id}`, name: `the evidence for ${id}`, artifactElement: artifacts },
  };
}

/**
 * The case as a person reads it: the main claim, each claim it rests on under it, and the evidence as a numbered list.
 * Claims that are asserted are counted, and with `all` each is printed too.
 */
export const caseLines = (c: AssuranceCase, all = false): readonly string[] => {
  const argument = c.argumentPackage.argumentationElement, artifacts = c.artifactPackage.artifactElement;
  const claims = new Map(argument.flatMap((e) => (e.type === "Claim" ? [[e.gid, e] as const] : [])));
  const references = argument.flatMap((e) => (e.type === "ArtifactReference" ? [e] : [])), number = new Map(references.map((r, n) => [r.gid, n + 1] as const));
  const under = new Map(argument.flatMap((e) => (e.type === "AssertedInference" ? [[e.target, e] as const] : [])));
  const shown = new Map(argument.flatMap((e) => (e.type === "AssertedEvidence" ? [[e.target, e] as const] : [])));
  const told = (gid: string, depth: number): string[] => {
    const e = claims.get(gid), pad = "  ".repeat(depth);
    if (e === undefined) return [];
    const from = shown.get(gid), rests = under.get(gid), ref = from === undefined ? "" : ` ${from.isCounter ? "(counts against it) " : ""}${from.source.map((s) => `[${number.get(s)}]`).join("")}`;
    return [`${pad}${e.assertionDeclaration}  ${rests === undefined ? e.description : `${e.name}: ${e.description}`}`, ...(e.note ?? []).map((n) => `${pad}    ${n}${ref}`), ...below(rests?.source ?? [], depth + 1)];
  };
  const below = (sources: readonly string[], depth: number): string[] => {
    const held = all ? [] : sources.filter((s) => claims.get(s)?.assertionDeclaration === "asserted"), rest = sources.filter((s) => !held.includes(s));
    return [...rest.flatMap((s) => told(s, depth)), ...held.flatMap((s) => {
      const e = claims.get(s), n = under.get(s)?.source.length;
      return e === undefined || n === undefined ? [] : [`${"  ".repeat(depth)}asserted  ${e.name}: so is all it rests on (${n})`];
    }), ...(held.some((s) => !under.has(s)) ? [`${"  ".repeat(depth)}asserted  ${held.filter((s) => !under.has(s)).length} more`] : [])];
  };
  const named = new Map(artifacts.map((a) => [a.gid, a] as const)), linked = (from: string, name: string) => artifacts.flatMap((a) => (a.type === "ArtifactAssetRelationship" && a.name === name && a.source.includes(from) ? a.target.flatMap((t) => named.get(t) ?? []) : []));
  const evidence = references.map((r, n) => {
    const gid = r.referencedArtifactElement[0]!, a = named.get(gid);
    const when = linked(gid, "is the output of").flatMap((x) => (x.type === "Activity" ? [`${x.name}, ${x.startTime} to ${x.endTime}`] : []));
    const where = linked(gid, "is located at").flatMap((x) => (x.type === "Resource" ? [x.location] : []));
    const by = linked(gid, "was made by").map((x) => x.name), how = linked(gid, "was made with").map((x) => x.name);
    return [`  [${n + 1}] ${r.name}${a?.type === "Artifact" ? `, ${a.version.slice(0, 11)}, ${a.date}` : ""}`, ...(by.length === 0 ? [] : [`      by ${by.join(", ")}${how.length === 0 ? "" : ` with ${how.join(", ")}`}`]), ...when.map((w) => `      from ${w}`), ...where.map((w) => `      ${w}`)];
  });
  const count = (s: AssertionDeclaration): number => [...claims.values()].filter((e) => !under.has(e.gid) && e.assertionDeclaration === s).length;
  return [
    `${c.name}: an assurance case in the words of OMG SACM 2.3, with which no conformance is claimed`,
    `  claims by what they are declared: asserted ${count("asserted")}, needsSupport ${count("needsSupport")}, assumed ${count("assumed")}, defeated ${count("defeated")}`,
    "", ...told("claim:top", 0), "", "Evidence", ...evidence.flat(),
  ];
};
