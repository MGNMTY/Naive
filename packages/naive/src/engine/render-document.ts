// naive render (EE-218): write a document's reading copy from the records the catalog says it is made of, and say
// what to do for every other format.
//
//   node packages/naive/src/engine/render-document.ts <venture dir> [<document kind>] [--format md|pdf|docx|pptx|html|site] [--audience <id>] [--json]
//
//   naive render                     the catalog: every kind, its formats, the rung it climbs to and why
//   naive render one-pager           writes artifacts/one-pager-reading-copy.md and its artifact record
//   naive render one-pager --audience investor
//                                    writes artifacts/one-pager-reading-copy-for-investor.md: every field above the
//                                    investor's clearance (audiences.json) shows "Withheld for Investor"
//   naive render one-pager --format pdf
//                                    does not render: prints what the harness must do, because the heavy format
//                                    renderers are the harness's (its adapter names the skill), not Naive's
//
// The reading copy is Markdown, rendered in house, so the framework carries no document dependency. Every section
// cites the record it came from; a record that is missing is shown as missing and never filled in. A written section,
// or a hole a person filled, shows the passage kept in documents/<kind>.md and cites it (EE-282).
//
// A document a person approved stays in force (EE-543). Drawing it again writes the new copy beside it, under a name of
// its own, and holds the new record as a draft. One accept moves the record, and with it which copy is in force.
//
// It fails closed on who a copy is for: a copy for someone outside the business is refused when a section reads every
// record about a party without being tied to the reader or saying why everyone may see it, and a document with a
// section tied to its reader is refused when its own record names no one party (./document-selection.ts). The one
// exception is the business's own copy, --audience founder: it lists every party's records, each under its party (EE-659).
//
// It fails closed on the ladder: a format above the reading copy is refused until the rung below it is a live
// artifact a person approved, and the live rung also needs what the catalog's rung requires (EE-217). Rendering is
// the agent's work; approving is a person's, through the gate, and this command never approves.

import { createHash } from "node:crypto";
import { basename, join } from "node:path";
import { Effect } from "effect";
import { ParseError, Refused, type NaiveError } from "../core/effect/errors.ts";
import { readJson, VentureFs } from "../core/effect/fs.ts";
import { recordProvenance } from "../core/effect/provenance.ts";
import { runMain } from "../core/effect/run.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { AUDIENCES, CATALOG, artifactPath, audienceClearances, catalog, climbTo, firstRung, kind, outputPath, prerequisites, rung, format as formatOf, renderMarkdown, type Requires, type Under } from "./documents.ts";
import { confidentialIn, fieldVisibility, personIn, type Level, type SidecarField } from "./visibility.ts";
import { boundTo, keeps, outsideOf, recordModel, refusalOf, relatedAsks, selectionOf, subjectOf, whoseOf, type DocumentRecord, type EveryParty, type Model, type Reach, type Subject } from "./document-selection.ts";
import { passagePath, readsOf, recordPaths, recordTypesOf, type Section } from "./document-sources.ts";
import { decisionFiles } from "./decisions.ts";
import { draftBase, draftFile, settle, writeHeld } from "./gate-drafts.ts";
import { claimedStatus } from "./kinds/document.ts";
import { gatherFacts, judge, requirementsIn } from "./prerequisites.ts";
import { globRegExp, readDataModel, venturePaths } from "../records/index.ts";
import type { Artifact, AudienceCatalog, DocumentCatalog } from "../records/types/records.d.ts";
import { withRecordLockEffect, writeRecordEffect, programWriter } from "../store/record-write.ts";
import { nowIso } from "../platform/clock.ts";

/** What a render produced, or what stands in its way. */
export type Rendered = { kind: string; rung: string; format: string; output?: string; record?: string; instructions: string[] };

const sha = (text: string) => createHash("sha256").update(text).digest("hex");
const repo = new URL("../../../..", import.meta.url).pathname;

/**
 * The level of each field of the records a render cites, from their visibility sidecars and people/people.json
 * (visibility.ts's rules: a level a person did not set reads as internal). A record confidential as a whole gives
 * confidential for every field. A record that is not JSON has no sidecar and its fields are internal.
 */
const levelsOf = Effect.fnUntraced(function* (venture: string, records: readonly { path: string; body: unknown }[]) {
  const fs = yield* VentureFs;
  const optional = Effect.fnUntraced(function* (rel: string) {
    const file = ventureFile(venture, rel);
    return (yield* fs.exists(file)) ? yield* readJson(file) : null;
  });
  const people = yield* optional("people/people.json");
  const sides = new Map<string, unknown>();
  const bodies = new Map<string, unknown>();
  for (const { path, body } of records) {
    if (!path.endsWith(".json") || sides.has(path)) continue;
    bodies.set(path, body);
    sides.set(path, yield* optional(path.replace(/\.json$/, ".visibility.json")));
  }
  return (path: string, field: string): Level => {
    const side = sides.get(path);
    if (confidentialIn(side)) return "confidential";
    const fields = (side as { fields?: Record<string, SidecarField> } | null)?.fields ?? {};
    return fieldVisibility(Object.hasOwn(fields, field) ? fields[field] : undefined, field, () => bodies.get(path), (id) => personIn(people, id)).visibility;
  };
});

/** Party names for an artifact's readers, and the paths to write back. Missing parties keep the id. */
const readerNames = Effect.fnUntraced(function* (venture: string, artifact: string) {
  const fs = yield* VentureFs;
  const file = ventureFile(venture, artifact);
  if (!(yield* fs.exists(file))) return null;
  const body = (yield* readJson(file).pipe(Effect.orElseSucceed(() => null))) as { readers?: unknown } | null;
  if (!body || !Array.isArray(body.readers)) return null;
  const paths: string[] = [];
  const names: string[] = [];
  for (const rel of body.readers) {
    if (typeof rel !== "string") continue;
    paths.push(rel);
    const id = /^parties\/([a-z0-9][a-z0-9-]*)\.json$/.exec(rel)?.[1] ?? rel;
    const party = ventureFile(venture, rel);
    if (!(yield* fs.exists(party))) { names.push(id); continue; }
    const rec = (yield* readJson(party).pipe(Effect.orElseSucceed(() => null))) as { name?: unknown } | null;
    names.push(rec && typeof rec.name === "string" && rec.name ? rec.name : id);
  }
  return paths.length ? { paths, names } : null;
});

/** The brand fields a kind is styled with (EE-230), grouped by the venture record that holds them. */
const styleLine = (style: DocumentCatalog["kinds"][number]["style"]): string => {
  const records = readDataModel().records;
  const fields = new Map<string, string[]>();
  for (const s of style) fields.set(s.record_type, [...(fields.get(s.record_type) ?? []), s.field]);
  return [...fields].map(([id, f]) => `${venturePaths(records.find((r) => r.id === id))[0] ?? id} (${f.join(", ")})`).join("; ");
};

/**
 * The logical paths of the records a `from` with a * reads in one business, in name order. A * may name a folder as
 * well as a file (competitors/<any>/signals.json). A private or draft folder (its name starts with . or _) is left out.
 */
export const pathsOf = Effect.fnUntraced(function* (venture: string, from: string) {
  const fs = yield* VentureFs;
  const steps = from.split("/");
  let at: string[] = [""];
  for (const [i, step] of steps.entries()) {
    const last = i === steps.length - 1;
    const found: string[] = [];
    for (const folder of at) {
      if (!step.includes("*")) { found.push(`${folder}${step}`); continue; }
      const names = globRegExp(step);
      for (const e of yield* fs.listEntries(ventureFile(venture, folder.replace(/\/$/, ""))))
        if (names.test(e.name) && (last || (e.isDirectory && !/^[._]/.test(e.name)))) found.push(`${folder}${e.name}`);
    }
    at = last ? found : found.map((path) => `${path}/`);
  }
  const out: string[] = [];
  for (const path of readsOf(from, at)) if (yield* fs.exists(ventureFile(venture, path))) out.push(path);
  return out;
});

/** Every record a section's `from` reads: one for a plain path, all of them for a path with *. */
type Found = { path: string; body: unknown };
/** A record a section shows, and the party it is shown under in a copy that shows every party's. */
type Shown = Found & { under?: Under };
const readSection = Effect.fnUntraced(function* (venture: string, from: string): Effect.fn.Return<Found[], NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  if (!from.includes("*")) {
    const file = ventureFile(venture, from);
    if (!(yield* fs.exists(file))) return [];
    // A prose record, such as a document's own passages (EE-282), is read as its text.
    return [{ path: from, body: from.endsWith(".md") ? yield* fs.readText(file) : yield* readJson(file) }];
  }
  const out: { path: string; body: unknown }[] = [];
  for (const path of yield* pathsOf(venture, from)) out.push({ path, body: yield* readJson(ventureFile(venture, path)) });
  return out;
});

/**
 * The requirements of a rung that this venture does not meet yet, each as one line. `below` is the artifact record of
 * the rung below, which must exist and carry a person's approved_by; every other required record need only be there.
 */
const unmet = Effect.fnUntraced(function* (venture: string, kindId: string, below: string | null, needs: Requires) {
  const fs = yield* VentureFs;
  const out: string[] = [];
  for (const path of needs.records) {
    if (!(yield* fs.exists(ventureFile(venture, path)))) {
      out.push(path === below ? `${path} is missing: the rung below has not been rendered` : `${path} is missing`);
      continue;
    }
    if (path !== below) continue;
    const body = yield* readJson(ventureFile(venture, path)).pipe(Effect.orElseSucceed(() => null));
    if (typeof (body as Artifact | null)?.approved_by !== "string")
      out.push(`${path} has no approved_by: a person approves the rung below before this one is built`);
  }
  // Meetings are judged as every workflow's are (EE-217): closed with the goal reached, or it blocks.
  if (needs.meetings.length) {
    const reqs = requirementsIn({ meetings: needs.meetings });
    for (const m of judge(reqs, yield* gatherFacts(venture, reqs)).missing) out.push(m.why);
  }
  // A decision is required by class: a decided decision of that class that names one of this document's artifacts.
  // A decision about another document unlocks nothing here, and a file that cannot be read counts as not decided.
  if (needs.decisions.length) {
    const mine = `artifacts/${kindId}-`;
    const decided = new Set<string>();
    const files = yield* Effect.orElseSucceed(Effect.try(() => decisionFiles(venture)), () => [] as string[]);
    for (const f of files) {
      const d = (yield* readJson(ventureFile(venture, f)).pipe(Effect.orElseSucceed(() => null))) as { status?: string; class?: string; applies_to?: { file?: string }[] } | null;
      if (d?.status === "decided" && typeof d.class === "string" && (d.applies_to ?? []).some((t) => t?.file?.startsWith(mine))) decided.add(d.class);
    }
    for (const d of needs.decisions) if (!decided.has(d))
      out.push(`no decided decision of class ${d} names an artifact of ${kindId} (applies_to ${mine}...): raise it, and a person decides it`);
  }
  return out;
});

/** The records of one type that hold each value named, each with its id. */
const recordsHolding = Effect.fnUntraced(function* (venture: string, type: string, match: Readonly<Record<string, unknown>>): Effect.fn.Return<(Found & { id: string })[], NaiveError, "kernel/Files"> {
  const out: (Found & { id: string })[] = [];
  for (const pattern of recordPaths().find((t) => t.id === type)?.paths ?? [])
    for (const { path, body } of yield* readSection(venture, pattern)) {
      const record = body as Readonly<Record<string, unknown>> | null;
      if (record !== null && Object.entries(match).every(([field, is]) => record[field] === is))
        out.push({ path, body, id: typeof record["id"] === "string" ? record["id"] : basename(path, ".json") });
    }
  return out;
});

/**
 * The party one bound value names, and the records that say so: the relationship record it is the id of, when it
 * reaches through one, and the party's own. A value that leads to no party record is shown as the id it holds.
 */
const partyUnder = Effect.fnUntraced(function* (venture: string, id: string, reach: Reach, relationships: readonly (Found & { id: string })[]): Effect.fn.Return<{ under: Under; behind: Found[] }, NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const through = relationships.filter((r) => r.id === id).map(({ path, body }): Found => ({ path, body }));
  const party = reach._tag === "Direct" ? id : (through[0]?.body as Readonly<Record<string, unknown>> | undefined)?.[reach.party];
  const path = `parties/${party}.json`;
  if (typeof party !== "string" || !(yield* fs.exists(ventureFile(venture, path)))) return { under: { id, name: id }, behind: through };
  const body = (yield* readJson(ventureFile(venture, path))) as { readonly name?: unknown } | null;
  const under: Under = typeof body?.name === "string" && body.name ? { id: party, name: body.name, path } : { id: party, name: party };
  return { under, behind: [...through, { path, body }] };
});

/**
 * The records a section with a `where` selects out of the ones its `from` read. Each file was read once, so the body
 * that is judged is the body that is printed. The relationship records that name the subject are read first. For the
 * business's own copy each record carries the party it is bound to, and `behind` is the records that name those parties.
 */
const selectedIn = Effect.fnUntraced(function* (venture: string, s: Section, read: readonly Found[], whose: Subject | EveryParty | null, model: Model): Effect.fn.Return<{ shown: Shown[]; behind: Found[] }, NaiveError, "kernel/Files"> {
  const types = recordPaths();
  const every = whose !== null && !("party" in whose) ? whose : null;
  const subject = whose !== null && "party" in whose ? whose : null;
  const selections = new Map(recordTypesOf(s.from ?? "", types).flatMap((type) => { const of = selectionOf(s, type, model); return of === null ? [] : [[type, of] as const]; }));
  const related = new Map<string, Record<string, readonly string[]>>();
  if (subject !== null) for (const [type, selection] of selections) {
    const ids: Record<string, readonly string[]> = {};
    for (const ask of relatedAsks(selection, subject)) ids[ask.type] = (yield* recordsHolding(venture, ask.type, ask.match)).map((r) => r.id);
    related.set(type, ids);
  }
  const shown: Shown[] = [], behind: Found[] = [];
  const parties = new Map<string, Under>();
  // Each relationship record type is read once, however many of its records the section's own name.
  const relationships = new Map<string, (Found & { id: string })[]>();
  for (const r of read) {
    const of = recordTypesOf(r.path, types).map((type) => selections.get(type));
    if (every === null) {
      if (of.length > 0 && of.every((selection) => selection !== undefined && keeps(selection, subject, related.get(selection.type) ?? {}, r.body))) shown.push(r);
      continue;
    }
    const ids = of.map((selection) => (selection === undefined ? null : boundTo(selection, every, r.body)));
    if (ids.length === 0 || ids.includes(null)) continue;
    const first = ids[0]?.[0];
    if (first === undefined) { shown.push(r); continue; }
    const key = JSON.stringify(first);
    let under = parties.get(key);
    if (under === undefined) {
      const type = first.reach._tag === "Through" ? first.reach.type : null;
      const known = type === null ? [] : relationships.get(type) ?? (yield* recordsHolding(venture, type, {}));
      if (type !== null) relationships.set(type, known);
      const found = yield* partyUnder(venture, first.id, first.reach, known);
      under = found.under;
      parties.set(key, under);
      behind.push(...found.behind);
    }
    shown.push({ ...r, under });
  }
  return { shown, behind };
});

type Audience = Pick<AudienceCatalog["audiences"][number], "id" | "title" | "clearance">;

/** The catalog's kind, format, rung and audience for one render, or a refusal with what stands in the way, the ladder included. */
const plan = Effect.fnUntraced(function* (venture: string, kindId: string, want: string, audienceId: string | undefined, c: DocumentCatalog) {
  const k = kind(c, kindId);
  if (!k) return yield* Effect.fail(new Refused({ rule: "unknown-document-kind", message: `no document kind ${kindId}`, hint: `the catalog has ${c.kinds.map((x) => x.id).join(", ")}; a new kind is a pull request against packages/naive/src/functions/documents.json` }));
  // A copy for one audience: an id from the audience catalog that this kind is written for.
  let audience: Audience | undefined;
  if (audienceId !== undefined) {
    const known = ((yield* readJson(join(repo, AUDIENCES))) as AudienceCatalog).audiences;
    const a = known.find((x) => x.id === audienceId);
    if (!a) return yield* Effect.fail(new Refused({ rule: "unknown-audience", message: `no audience ${audienceId}.`, hint: `The audiences are ${known.map((x) => x.id).join(", ")} (${AUDIENCES}).` }));
    if (!k.audience.some((x) => x === a.id)) return yield* Effect.fail(new Refused({ rule: "audience-not-for-kind", message: `${k.title} is not written for ${a.id}.`, hint: `It is written for ${k.audience.join(", ")}.` }));
    audience = { id: a.id, title: a.title, clearance: a.clearance };
  }
  if (!k.formats.includes(want as Artifact["format"] & string)) return yield* Effect.fail(new Refused({ rule: "format-not-for-kind", message: `${k.title} is not made as ${want}`, hint: `It is made as ${k.formats.join(", ")} only, because ${k.why_format.charAt(0).toLowerCase()}${k.why_format.slice(1)}` }));
  const f = formatOf(c, want);
  const r = f ? rung(c, f.rung) : null;
  if (!f || !r) return yield* Effect.fail(new Refused({ rule: "unknown-format", message: `the catalog has no format ${want}`, hint: `formats are ${c.formats.map((x) => x.id).join(", ")}` }));
  if (!climbTo(c, k.highest_rung).some((x) => x.id === r.id))
    return yield* Effect.fail(new Refused({ rule: "rung-above-kind", message: `${k.title} does not climb to ${r.id}`, hint: `${k.id} stops at ${k.highest_rung}` }));

  const below = climbTo(c, r.id).at(-2);
  const blocked = yield* unmet(venture, k.id, below ? artifactPath(k.id, below.id) : null, prerequisites(c, k.id, r.id));
  if (blocked.length) return yield* Effect.fail(new Refused({ rule: "ladder-order", message: `${k.title} cannot be built as ${want} yet: ${blocked.join("; ")}`, hint: `${c.ladder.note} Render the rung below first with naive render ${k.id}.` }));
  return { c, k, f, r, audience };
});

/**
 * The subject of one render, or a refusal before any record a section reads is read. The subject comes from the
 * document's own record: the artifact record of the reading copy, or `sent`, the record of the copy that is being
 * sent to a party. A copy leaves the business when it is sent, when its audience is outside, or, with no audience
 * named, when the kind is written for anyone outside. A copy that stays, for a named audience of the business's own,
 * with no reader on its record, shows every party's (`whoseOf`, EE-659). Whether an audience is the business's own is
 * the clearance the audience catalog holds for it, and a copy that is sent never is, whatever audience it asks for.
 */
const subjectFor = Effect.fnUntraced(function* (venture: string, c: DocumentCatalog, k: DocumentCatalog["kinds"][number], model: Model, audience?: Audience, sent?: DocumentRecord) {
  const fs = yield* VentureFs;
  const path = sent?.path ?? artifactPath(k.id, firstRung(c)?.id ?? "reading-copy", audience?.id);
  let own: DocumentRecord | null = sent ?? null;
  if (sent === undefined && (yield* fs.exists(ventureFile(venture, path)))) {
    const body = (yield* readJson(ventureFile(venture, path)).pipe(Effect.orElseSucceed(() => null))) as Artifact | null;
    own = body === null ? null : { path, ...(Array.isArray(body.readers) ? { readers: body.readers } : {}) };
  }
  const audiences = audienceClearances();
  const outside = outsideOf(audiences);
  const goesOutside = sent !== undefined || (audience ? [audience.id] : k.audience).some((a) => outside.includes(a));
  const whose = whoseOf(subjectOf(own), { audience: audience?.id, sent: sent !== undefined }, audiences);
  const refusal = refusalOf(k, whose, goesOutside, outside, model);
  if (refusal !== null) {
    const inside = k.audience.find((a) => !outside.includes(a));
    const inHouse = goesOutside && inside && sent === undefined ? ` The business's own copy is naive render ${k.id} --audience ${inside}.` : "";
    return yield* new Refused({ ...refusal, hint: refusal.rule === "no-subject"
      ? `A person names the one party it is for, as parties/<id>.json, in readers on ${path}.${inHouse}`
      : `Tie the section to the reader with where, or state everyone and because, in ${CATALOG}.${inHouse}` });
  }
  return whose._tag === "Subject" ? whose.subject : whose._tag === "EveryParty" ? whose.every : null;
});

/** The reading copy's bytes and every record they cite, read once, so the document cites exactly those bytes. Writes nothing. */
const readingCopy = Effect.fnUntraced(function* (venture: string, c: DocumentCatalog, k: DocumentCatalog["kinds"][number], at: string, readers: readonly string[] | undefined, whose: Subject | EveryParty | null, model: Model, audience?: Audience) {
  const fs = yield* VentureFs;
  // What each path holds, read once. A section with a `where` prints the ones it selects, and no other is cited.
  const read = new Map<string, Found[]>();
  const found = new Map<string, Shown[]>();
  const behind: Found[] = [];
  const keyOf = (from: string, s?: Section): string => (s?.where === undefined ? from : `${from}#${s.id}`);
  for (const s of k.sections) {
    if (s.from === undefined || found.has(keyOf(s.from, s))) continue;
    const all = read.get(s.from) ?? (yield* readSection(venture, s.from));
    read.set(s.from, all);
    if (s.where === undefined) { found.set(keyOf(s.from, s), all); continue; }
    const selected = yield* selectedIn(venture, s, all, whose, model);
    found.set(keyOf(s.from, s), selected.shown);
    behind.push(...selected.behind);
  }
  // The document's own passages (EE-282): the written sections and the holes a person filled, read when any section is one.
  if (k.sections.some((s) => s.write !== undefined || s.hole !== undefined)) found.set(passagePath(k.id), yield* readSection(venture, passagePath(k.id)));
  const profile = (yield* fs.exists(ventureFile(venture, "venture.json"))) ? (yield* readJson(ventureFile(venture, "venture.json"))) as { name?: unknown } : {};
  const levelOf = audience ? yield* levelsOf(venture, [...[...found.values()].flat(), ...behind]) : null;
  const md = renderMarkdown(c, k.id, (from, s) => found.get(keyOf(from, s)) ?? [], {
    at,
    ...(typeof profile.name === "string" ? { business: profile.name } : {}),
    ...(readers?.length ? { readers } : {}),
    ...(audience && levelOf ? { audience: { id: audience.id, title: audience.title, clearance: audience.clearance, levelOf } } : {}),
  });
  const cited = new Map([...[...found.values()].flat(), ...behind].map((s) => [s.path, s.body] as const));
  return { md, cited };
});

/**
 * The reading copy of one document kind as `naive render` builds it, refused where `naive render` refuses, with the
 * date and the reader names given, so the same records give the same bytes. Writes nothing: naive disclose keeps the
 * bytes in the blob store and compares a later render with them (EE-334). `sent` is the record of a copy sent to a
 * party: such a copy always leaves the business, and its subject is the party that record names. `readers` are names
 * for the title block and choose no record.
 */
export const compose = Effect.fn("compose")(function* (venture: string, kindId: string, { at, readers, audience: audienceId, sent, from = catalog() }: { at: string; readers?: readonly string[]; audience?: string; sent?: DocumentRecord; from?: DocumentCatalog }) {
  const { c, k, audience } = yield* plan(venture, kindId, "md", audienceId, from);
  const model = recordModel();
  const whose = yield* subjectFor(venture, c, k, model, audience, sent);
  return { kind: k.id, ...(yield* readingCopy(venture, c, k, at, readers, whose, model, audience)) };
});

/** Renders one document kind in one format, or refuses with what stands in the way. */
export const render = Effect.fn("render")(function* (venture: string, kindId: string, want: string, { now = nowIso(), audience: audienceId, from = catalog() }: { now?: string; audience?: string; from?: DocumentCatalog } = {}) {
  const { c, k, f, r, audience } = yield* plan(venture, kindId, want, audienceId, from);
  const model = recordModel();
  const whose = yield* subjectFor(venture, c, k, model, audience);

  // Only the reading copy is rendered here. Every other format is the harness's, so this prints its instructions.
  if (f.renderer !== "naive")
    return { kind: k.id, rung: r.id, format: want, instructions: [
      `${k.title} as ${f.name} is the harness's to render, not Naive's: ${f.why}`,
      `Read the approved reading copy at ${outputPath(k.id, climbTo(c, r.id).at(-2)?.id ?? "reading-copy", "md", audience?.id)} and build the ${want} from it, changing no fact.`,
      f.renderer === "site-build" ? "Publishing is naive publish, under the gate a person approves (EE-025)." : "Your harness adapter names the skill for this format in its artifacts list; use it and nothing heavier.",
      `Style it from the venture's own brand, using only these fields: ${styleLine(k.style)}. A field the venture has not written is a hole to raise, never a style to invent.`,
      `Then give it to a person. Only a person approves a rung (${r.approved_by}).`,
    ] } satisfies Rendered;

  const file = artifactPath(k.id, r.id, audience?.id);
  // The record's lock is held from the read to the last write, so a yes given meanwhile is never drawn over.
  return yield* withRecordLockEffect(venture, file, Effect.gen(function* () {
    const live = yield* storedText(venture, file);
    const stands = live === null ? null : yield* parsed(file, live);
    const prior = yield* readerNames(venture, file);
    const { md, cited } = yield* readingCopy(venture, c, k, now, prior?.names, whose, model, audience);
    const agent = programWriter("naive-render");
    const recordOf = (out: string): Artifact => ({
      id: `${k.id}-${r.id}${audience ? `-for-${audience.id}` : ""}`,
      kind: k.artifact_kind,
      title: k.title,
      audience: audience ? [audience.id] : k.audience,
      ...(prior ? { readers: prior.paths } : {}),
      document_kind: k.id,
      format: "md",
      built_at: now,
      built_from: cited.size
        ? [...cited].map(([path, body]) => ({ record: path, sha256: sha(typeof body === "string" ? body : JSON.stringify(body)) }))
        : [{ record: "venture.json" }],
      output: { path: out, sha256: sha(md) },
    });

    if (stands !== null && APPROVED.has(claimedStatus(stands))) {
      const approver = stands.approved_by ?? "a person", route = `interface/artifact/${stands.id}`;
      const again = yield* readingCopy(venture, c, k, stands.built_at, prior?.names, whose, model, audience);
      if (sha(again.md) === stands.output?.sha256) {
        yield* dropWaiting(venture, file, null);
        return { kind: k.id, rung: r.id, format: want, output: stands.output.path, record: file, instructions: [
          `${stands.output.path}, which ${approver} approved, says the same as the records it is made of, so nothing was drawn and it stays in force.`,
        ] } satisfies Rendered;
      }
      const out = outputPath(k.id, r.id, `${sha(md).slice(0, 12)}.md`, audience?.id), draft = draftFile(file);
      const record = JSON.stringify(recordOf(out), null, 2) + "\n";
      yield* writeRecordEffect(venture, out, md, { agent, note: `naive render ${k.id}: a new version of the ${r.id}, which waits` });
      yield* dropWaiting(venture, file, out);
      yield* Effect.sync(() => writeHeld(venture, { draft, file, text: record, route, agent, verdict: { then: "draft", rule: "approved-document", source: file } }));
      yield* recordProvenance(venture, { entity: draft, route, activity: "draft", agent, derived_from: [...cited.keys(), draftBase(file, live)], note: `naive render ${k.id}: a new version of what ${approver} approved` });
      return { kind: k.id, rung: r.id, format: want, output: out, record: draft, instructions: [
        `${stands.output?.path ?? file}, which ${approver} approved, stays in force. The new version waits at ${out}, because the records it is made of changed.`,
        `Read it end to end. To put it in force as a person: naive accept ${route} --venture ${basename(venture)} --by <your name>.`,
      ] } satisfies Rendered;
    }

    const out = stands?.output?.path.endsWith(".md") ? stands.output.path : outputPath(k.id, r.id, "md", audience?.id);
    yield* writeRecordEffect(venture, out, md, { agent, note: `naive render ${k.id}: the ${r.id}` });
    yield* writeRecordEffect(venture, file, recordOf(out), { agent, derived_from: [...cited.keys()], note: `naive render ${k.id}: the artifact record of the ${r.id}` });
    return { kind: k.id, rung: r.id, format: want, output: out, record: file, instructions: [
      `Wrote ${out}, the reading copy${audience ? ` for ${audience.title}, every field above ${audience.clearance} withheld` : ""}, and ${file}, the artifact record naming every record it cites.`,
      "Read it end to end, then approve it as a person. No rung above it is built until you have.",
    ] } satisfies Rendered;
  }));
});

/** The states of a document that say a person approved it. */
const APPROVED: ReadonlySet<string> = new Set(["approved", "published"]);

/** A file's text in the business folder, or null when there is none. */
const storedText = Effect.fnUntraced(function* (venture: string, rel: string) {
  const fs = yield* VentureFs, at = ventureFile(venture, rel);
  return (yield* fs.exists(at)) ? yield* fs.readText(at) : null;
});
const parsed = (path: string, text: string) => Effect.try({ try: () => JSON.parse(text) as Artifact, catch: (cause) => new ParseError({ path, cause }) });

/**
 * Takes away the version of `file` that waits, when `next` takes its place or the records say again what was approved:
 * its draft, and the copy only that draft named. Nobody approved either.
 */
const dropWaiting = Effect.fnUntraced(function* (venture: string, file: string, next: string | null) {
  const draft = draftFile(file), text = yield* storedText(venture, draft);
  if (text === null) return;
  const live = yield* storedText(venture, file);
  const copy = (yield* parsed(draft, text)).output?.path, inForce = live === null ? undefined : (yield* parsed(file, live)).output?.path;
  const fs = yield* VentureFs;
  if (copy !== undefined && copy !== next && copy !== inForce) yield* fs.remove(ventureFile(venture, copy));
  yield* Effect.sync(() => settle(venture, draft));
});

/** The catalog as a person reads it: every kind, what it is for, its formats and the rung it climbs to. */
export const list = (): string[] => {
  const c = catalog();
  const out = [c.note ?? "", "", "Kinds:"];
  for (const k of c.kinds) out.push(`  ${k.id.padEnd(30)} ${k.formats.join(", ").padEnd(18)} to ${k.highest_rung.padEnd(12)} ${k.purpose}`);
  out.push("", "Rules:");
  for (const r of c.rules) out.push(`  ${r.when} -> ${r.then.join(", ")}${r.not?.length ? ` (not ${r.not.join(", ")})` : ""}`);
  out.push("", `Ladder: ${c.ladder.rungs.map((r) => r.id).join(" then ")}. ${c.ladder.note}`);
  return out;
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  const flag = (n: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
  const plain = args.filter((a, i) => !a.startsWith("--") && !["--format", "--audience"].includes(args[i - 1] ?? ""));
  const [venture, kindId] = plain;
  if (!venture) { console.error("usage: node packages/naive/src/engine/render-document.ts <venture dir> [<document kind>] [--format md] [--audience <id>] [--json]"); process.exitCode = 2; }
  else if (!kindId) { const lines = list(); console.log(json ? JSON.stringify({ catalog: catalog() }, null, 2) : lines.join("\n")); }
  else await runMain(Effect.map(render(venture, kindId, flag("format") ?? "md", flag("audience") === undefined ? {} : { audience: flag("audience") }), (r) => {
    if (json) console.log(JSON.stringify(r, null, 2));
    else for (const line of r.instructions) console.log(line);
  }));
}
