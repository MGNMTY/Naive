// The offline checker for a business folder (B18 section 4): checks a folder against the conventions with no part of
// the Naive platform and no network. It is pure code and decides everything it reports.
//
//   node packages/naive/src/checks/check-folder.ts <folder> [--json]
//   naive folder check <folder> [--json]
//
// The rules, each a pure function of what the folder holds (`folderProblems`):
//
//   conventions   .naive/conventions.json names a conventions version this Naive knows and the business id
//   route         the data model claims every file: a record type's path, or a file it allows beside records
//   schema        every record decodes against its record type's schema. A record in draft may lack required fields
//                 (EE-496): they are listed as still to fill (`folderToFill`), and every other error fails
//   state         every state a record claims is reachable in its kind's machine from the kind's first state
//   reference     a reference whose data model entry says how it names its target (`names`) names a record of the folder
//   decision      a decision under a function's folder decides something that function owns, when the record names
//                 what it decides, and no two files hold one decision id
//   decider       a decision that claims decided names the person who decided it: only a person decides (B6 section 5).
//                 Nothing in a folder is signed, so the signer may be unverified (B18 section 3)
//   acts          the acts log, when present, replays through each record's kind without a refused move, and ends
//                 where the record says it is
//
// One warning, which never fails the check (`folderWarnings`):
//
//   personal      the folder is in a git repository and a file outside _private/ holds what looks like a person's
//                 email address or phone number. Where a business keeps its people is its own choice (EE-350); git
//                 keeps every committed line, so the warning says to move it into _private/ and keep that out of git.
//
// Guards are not read: a guard reads what the box holds when the act lands, which a folder does not have, so a
// claimed state passes when some path of moves reaches it. The import replays the same records through the door,
// guards and all, so this checker is a preview of import and never a second judge.
//
// The other references of the data model (`refs`) do not say how a value names its target: by the target's `id`, its
// file name, an item inside a list record, or an entry of a catalog the Naive platform ships. Reading every value as an
// `id` gives false findings on all five examples, so each is looked up once its entry says `names`, and not before.
//
// It prints each finding with its file and line and exits 1 on any, 2 when it cannot run. A warning or a field still to fill
// never changes the exit.

import { basename, dirname, join, resolve } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../core/effect/errors.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { runMain } from "../core/effect/run.ts";
import { logicalFiles, ventureFile } from "../core/venture-paths.ts";
import { ACTS_FILE, CONVENTIONS_FILE, CONVENTIONS_VERSIONS, decisionPlace, functionOfFolder, inFolder, readRecord, recordTypeForPath, schemaForPath } from "../engine/folder-files.ts";
import { decision } from "../engine/kinds/decision.ts";
import { KINDS } from "../engine/kinds/index.ts";
import { checkDraft, inDraft, proposedStates } from "../engine/record-draft.ts";
import { pathKind, readDataModel, venturePaths } from "../records/index.ts";
import { DecisionRecord } from "../records/types/decision-record.record.ts";
import { validateValue } from "../records/validate.ts";
import { refsAt } from "./check-derivation.ts";
import { namedApprover } from "./lint-money.ts";

export type Rule = "conventions" | "route" | "schema" | "state" | "reference" | "decision" | "decider" | "acts";
export interface Finding { readonly file: string; readonly line: number | null; readonly rule: Rule; readonly why: string }

/** One file of a folder as the checker sees it: its logical path and its parsed content (undefined when unreadable). */
export interface FolderFile { readonly path: string; readonly content: unknown }

/** What a folder holds, read once by `readFolder`; every rule below is a pure function of it. */
export interface Folder {
  readonly files: readonly FolderFile[];
  /** The conventions file's content, or undefined when there is none or it is not JSON. */
  readonly conventions: unknown;
  /** The acts log's lines as text, or null when the folder has none. */
  readonly acts: readonly string[] | null;
  /** Whether the folder, or a folder above it, is a git repository. */
  readonly inGit?: boolean;
}

/** A record in draft with required fields still to fill, as paths. It does not fail the check (EE-496). */
export interface ToFill { readonly file: string; readonly fields: readonly string[] }

/** Something the person should see that does not fail the check. */
export interface Warning { readonly file: string; readonly rule: "personal"; readonly why: string }

/** The pieces of a kind the checker reads: the record it is stored in, how a record claims a state, and its rows. */
export interface KindView {
  readonly id: string;
  readonly record: string;
  readonly parts: boolean;
  readonly initial: string;
  readonly read: (record: unknown) => string | null;
  readonly moves: readonly { readonly from: string; readonly on: string; readonly to: string }[];
  /** The states in which its record is in draft: those at the stage proposed. */
  readonly draft?: readonly string[];
}

/** The registered kinds that are stored in a record, as the checker reads them. */
export function kindViews(): KindView[] {
  const out: KindView[] = [];
  for (const k of KINDS as readonly unknown[]) {
    const kind = k as { id: string; source: string; stored?: { record: string; parts?: string; read: (r: unknown) => { s: string } | null }; initial?: { s: string }; moves?: readonly { from: string | readonly string[]; on: string; to: string }[]; states: Readonly<Record<string, { stage: string }>> };
    if (kind.source !== "events" || !kind.stored || !kind.initial || !kind.moves) continue;
    const stored = kind.stored;
    out.push({
      id: kind.id, record: stored.record, parts: stored.parts !== undefined, initial: kind.initial.s,
      read: (r) => { try { return stored.read(r)?.s ?? null; } catch { return null; } },
      moves: kind.moves.flatMap((m) => (Array.isArray(m.from) ? m.from : [m.from]).map((f: string) => ({ from: f, on: m.on, to: m.to === "same" ? f : m.to }))),
      draft: proposedStates(kind.states),
    });
  }
  return out;
}

/** Every state a kind reaches from its first state by some path of moves, guards left out. */
export function reachable(kind: KindView): Set<string> {
  const seen = new Set([kind.initial]);
  const todo = [kind.initial];
  while (todo.length) {
    const s = todo.pop() as string;
    for (const m of kind.moves) if (m.from === s && !seen.has(m.to)) { seen.add(m.to); todo.push(m.to); }
  }
  return seen;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** The conventions rule. */
export function conventionsProblems(conventions: unknown): Finding[] {
  const at = (why: string): Finding[] => [{ file: CONVENTIONS_FILE, line: null, rule: "conventions", why }];
  if (conventions === undefined) return at("there is no conventions file, so nothing says which conventions the folder was written against");
  if (!isObj(conventions)) return at("the conventions file is not a JSON object");
  const v = conventions.version;
  if (typeof v !== "string" || !CONVENTIONS_VERSIONS.includes(v)) return at(`version ${JSON.stringify(v)} is not a conventions version this Naive knows (${CONVENTIONS_VERSIONS.join(", ")})`);
  if (typeof conventions.business !== "string" || !/^[a-z0-9][a-z0-9-]*$/.test(conventions.business)) return at("business is not a lower-case id");
  return [];
}

/**
 * The route rule for one file: the data model must claim its path. A record no record route writes (`venture.json`,
 * `AGENTS.md`, a README) stays a record of the folder: `venture.json` is what the founding act writes, and the rest
 * are kept beside the records and are not uploaded.
 */
export function routeProblem(path: string): Finding | null {
  let kind: string | null;
  try { kind = pathKind(path); } catch (e) { return { file: path, line: null, rule: "route", why: e instanceof Error ? e.message : String(e) }; }
  if (kind === null) return { file: path, line: null, rule: "route", why: "no record type and no file of the data model claims this path" };
  return null;
}

/** The records of a folder an upload carries: every record a record route writes, and `venture.json`. */
export const uploaded = (f: FolderFile): boolean => f.path === "venture.json" || inFolder(f.path, f.content as never);

/** Whether a record is in draft, by the kind of its record type. */
const drafted = (path: string, content: unknown, kinds: readonly KindView[]): boolean => {
  const type = recordTypeForPath(path);
  return inDraft(kinds.find((k) => k.record === type && !k.parts)?.draft, content);
};

/** The schema rule for one record. A record in draft fails on everything but a required field it lacks. */
export function schemaProblems(path: string, content: unknown, kinds: readonly KindView[] = []): Finding[] {
  if (content === undefined) return [{ file: path, line: null, rule: "schema", why: "the file is not valid JSON" }];
  const schema = schemaForPath(path);
  if (!schema) return [];
  const r = drafted(path, content, kinds) ? checkDraft(schema, content) : validateValue(schema, content);
  if (r.status === 0) return [];
  if (r.status === 2) return [{ file: path, line: null, rule: "schema", why: `could not check against ${schema}: ${r.stderr.trim()}` }];
  return r.stdout.trim().split("\n").map((why) => ({ file: path, line: null, rule: "schema" as const, why: `${schema}: ${why}` }));
}

/** The records of a folder that are in draft with fields still to fill, in the folder's order. Pure. */
export function folderToFill(folder: Folder, kinds: readonly KindView[] = kindViews()): ToFill[] {
  return folder.files.flatMap((f) => {
    const schema = drafted(f.path, f.content, kinds) ? schemaForPath(f.path) : null;
    const fields = schema ? checkDraft(schema, f.content).to_fill : [];
    return fields.length ? [{ file: f.path, fields }] : [];
  });
}

/** The state rule for one record: what it claims, against what its kind can reach. */
export function stateProblem(path: string, content: unknown, kinds: readonly KindView[]): Finding | null {
  const type = recordTypeForPath(path);
  const kind = kinds.find((k) => k.record === type && !k.parts);
  if (!kind) return null;
  const claimed = kind.read(content);
  if (claimed === null) return null;
  if (reachable(kind).has(claimed)) return null;
  return { file: path, line: null, rule: "state", why: `claims ${claimed}, which the ${kind.id} kind never reaches from ${kind.initial}` };
}

/** The references a record holds that name nothing in the folder, for the ones whose entry says how they name it. Pure. */
export function referenceProblems(files: readonly FolderFile[], refs: readonly DeclaredRef[] = declaredRefs()): Finding[] {
  const typed = files.map((f) => ({ ...f, type: recordTypeForPath(f.path) }));
  const held = new Map<string, Set<string>>();
  const idsOf = (to: string, names: "id" | "item"): Set<string> => {
    const key = `${to} ${names}`, known = held.get(key);
    if (known) return known;
    const ids = new Set(typed.filter((f) => f.type === to).flatMap((f) => names === "id" ? [idOf(f)] : itemIds(f.content)));
    held.set(key, ids);
    return ids;
  };
  return typed.flatMap((f) => refs.filter((r) => r.from === f.type).flatMap((r) =>
    refsAt(f.content, r.field.replaceAll("[]", "")).filter((value) => !idsOf(r.to, r.names).has(value))
      .map((value): Finding => ({ file: f.path, line: null, rule: "reference", why: `${r.field} names ${r.to} ${value}, and the folder holds none` }))));
}

export type DeclaredRef = { readonly from: string; readonly field: string; readonly to: string; readonly names: "id" | "item" };
/** Every reference of the data model that says how it names its target. */
export const declaredRefs = (): DeclaredRef[] => readDataModel().records.flatMap((t) => (t.refs ?? []).flatMap((r) => r.names ? [{ from: t.id, field: r.field, to: r.to, names: r.names }] : []));
const idOf = (f: FolderFile): string => isObj(f.content) && typeof f.content["id"] === "string" ? f.content["id"] : basename(f.path).replace(/(\.decision)?\.\w+$/, "");
const itemIds = (content: unknown): string[] => !isObj(content) ? [] : Object.values(content).flatMap((v) =>
  Array.isArray(v) ? v.flatMap((x) => isObj(x) && typeof x["id"] === "string" ? [x["id"]] : []) : []);

const topOf = (path: string): string => path.split("/")[0] ?? "";

/** What a decision names in `decides`, the function that owns that record type and the folders the type is kept in; null when it names no owned type. */
function decidedOf(decision: Record<string, unknown>): { readonly what: string; readonly owner: string; readonly folders: readonly string[] } | null {
  const decides = isObj(decision.decides) ? decision.decides : {};
  const path = typeof decides.path === "string" ? decides.path : null;
  const record = typeof decides.record === "string" ? decides.record : null;
  const id = (path === null ? null : recordTypeForPath(path)) ?? record;
  const type = readDataModel().records.find((r) => r.id === id);
  if (!type?.function) return null;
  return { what: path ?? type.id, owner: type.function, folders: venturePaths(type).map(topOf) };
}

/**
 * The decision rule, over a folder's records. A decision lives at the top of the folder or beside what it decides
 * (EE-054). Beside, the folder's function must own the record type it names in `decides`, unless the folder keeps
 * records of that type itself; a decision that names no owned type is held to nothing. One id has one file, as the
 * router holds a decision's write to; a draft or a private copy is in no place and is not compared. Pure.
 */
export function decisionProblems(files: readonly FolderFile[]): Finding[] {
  const out: Finding[] = [];
  const holder = new Map<string, string>();
  const byPath = [...files].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  for (const { path, content } of byPath) {
    if (!decisionPlace(path) || !isObj(content)) continue;
    const at = (why: string): Finding => ({ file: path, line: null, rule: "decision", why });
    if (typeof content.id === "string") {
      const first = holder.get(content.id);
      if (first === undefined) holder.set(content.id, path);
      else out.push(at(`holds decision ${content.id}, which ${first} already holds; one id has one file`));
    }
    const folder = functionOfFolder(path);
    const decided = decidedOf(content);
    if (folder === null || decided === null || decided.owner === folder || decided.folders.includes(topOf(path))) continue;
    out.push(at(`decides ${decided.what}, which ${decided.owner} owns, but ${topOf(path)}/ is ${folder}'s folder; move it beside what it decides, or to decisions/`));
  }
  return out;
}

/** The decider rule for one record: a decision that claims decided names the person who decided it. */
export function deciderProblem(path: string, content: unknown): Finding | null {
  if (recordTypeForPath(path) !== DecisionRecord.id || decision.stored?.read(content)?.s !== "decided") return null;
  const claimed = content as Pick<DecisionRecord, "decided_by" | "provenance">;
  const name = namedApprover(claimed);
  const drafter = claimed.provenance?.drafted_by;
  if (name !== null && !(drafter?.kind === "agent" && drafter.id?.trim() === name)) return null;
  const why = name === null ? "names no person who decided it" : `names ${name}, the agent that drafted it`;
  return { file: path, line: null, rule: "decider", why: `claims decided and ${why}: only a person decides, so name them in provenance.approved_by; signer may be unverified` };
}

/** One act of the acts log (B18 section 2): who acted, as what, which event, on which record, when. */
export interface Act { readonly at: string; readonly who: string; readonly as: "person" | "agent"; readonly event: string; readonly record: string }

function parseAct(text: string): Act | string {
  let v: unknown;
  try { v = JSON.parse(text); } catch { return "the line is not JSON"; }
  if (!isObj(v)) return "the line is not a JSON object";
  for (const k of ["at", "who", "event", "record"] as const) if (typeof v[k] !== "string" || v[k] === "") return `${k} is missing`;
  if (v.as !== "person" && v.as !== "agent") return "as is neither person nor agent";
  if (Number.isNaN(Date.parse(v.at as string))) return "at is not a date";
  return v as unknown as Act;
}

/** The acts rule: each record's acts replay through its kind from the first state, and end where the record says. */
export function actsProblems(lines: readonly string[], files: readonly FolderFile[], kinds: readonly KindView[]): Finding[] {
  const out: Finding[] = [];
  const at = new Map<string, string>();
  const byPath = new Map(files.map((f) => [f.path, f.content]));
  let last = "";
  lines.forEach((text, i) => {
    if (!text.trim()) return;
    const line = i + 1;
    const act = parseAct(text);
    if (typeof act === "string") { out.push({ file: ACTS_FILE, line, rule: "acts", why: act }); return; }
    if (act.at < last) out.push({ file: ACTS_FILE, line, rule: "acts", why: `at ${act.at} is before the line above it; the log is in the order the acts happened` });
    last = act.at > last ? act.at : last;
    if (!byPath.has(act.record)) { out.push({ file: ACTS_FILE, line, rule: "acts", why: `${act.record} is no record of the folder` }); return; }
    const type = recordTypeForPath(act.record);
    const kind = kinds.find((k) => k.record === type && !k.parts);
    if (!kind) { out.push({ file: ACTS_FILE, line, rule: "acts", why: `${act.record} has no lifecycle, so it has no events` }); return; }
    const from = at.get(act.record) ?? kind.initial;
    const move = kind.moves.find((m) => m.from === from && m.on === act.event);
    if (!move) { out.push({ file: ACTS_FILE, line, rule: "acts", why: `${kind.id} has no ${act.event} from ${from}, so the act is refused` }); return; }
    at.set(act.record, move.to);
  });
  for (const [path, s] of at) {
    const type = recordTypeForPath(path);
    const kind = kinds.find((k) => k.record === type && !k.parts);
    const claimed = kind?.read(byPath.get(path)) ?? null;
    if (claimed !== null && claimed !== s) out.push({ file: path, line: null, rule: "acts", why: `the acts log leaves it ${s}, but the record claims ${claimed}` });
  }
  return out;
}

/** Every finding on a folder, in the order the rules run. Pure. */
export function folderProblems(folder: Folder, kinds: readonly KindView[] = kindViews()): Finding[] {
  const out: Finding[] = [...conventionsProblems(folder.conventions)];
  const records: FolderFile[] = [];
  for (const f of folder.files) {
    const routed = routeProblem(f.path);
    if (routed) { out.push(routed); continue; }
    let kind: string | null = null;
    try { kind = pathKind(f.path); } catch { kind = null; }
    if (kind === "record") records.push(f);
  }
  for (const f of records) {
    const schema = schemaProblems(f.path, f.content, kinds);
    out.push(...schema);
    if (schema.length) continue;
    const state = stateProblem(f.path, f.content, kinds);
    if (state) out.push(state);
    const decider = deciderProblem(f.path, f.content);
    if (decider) out.push(decider);
  }
  out.push(...referenceProblems(records), ...decisionProblems(records));
  if (folder.acts) out.push(...actsProblems(folder.acts, records, kinds));
  return out;
}

const EMAIL = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
// A North American number with separators (512-555-0100, (512) 555-0100, +1 512 555 0100) or an E.164 number (+442071838750).
const PHONE = /(?<![\d.])(?:(?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}|\+[1-9]\d{7,14})(?![\d.])/g;

/** Every string a JSON value holds, keys and values. */
function strings(v: unknown, out: string[] = []): string[] {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) for (const x of v) strings(x, out);
  else if (isObj(v)) for (const [k, x] of Object.entries(v)) { out.push(k); strings(x, out); }
  return out;
}

/** What looks like contact details in one value: the email addresses and phone numbers, each once. */
export function contactDetails(content: unknown): { emails: string[]; phones: string[] } {
  const text = strings(content).join("\n");
  return { emails: [...new Set(text.match(EMAIL) ?? [])], phones: [...new Set(text.match(PHONE) ?? [])] };
}

/** The personal rule: a warning per file outside _private/ that holds contact details, when the folder is in git. Pure. */
export function folderWarnings(folder: Folder): Warning[] {
  if (!folder.inGit) return [];
  const out: Warning[] = [];
  for (const f of folder.files) {
    if (f.path.startsWith("_private/") || f.content === undefined) continue;
    const { emails, phones } = contactDetails(f.content);
    const n = emails.length + phones.length;
    if (!n) continue;
    const what = [emails.length ? `${emails.length} email address${emails.length === 1 ? "" : "es"}` : "", phones.length ? `${phones.length} phone number${phones.length === 1 ? "" : "s"}` : ""].filter(Boolean).join(" and ");
    out.push({ file: f.path, rule: "personal", why: `holds ${what}, and git keeps every committed line; if ${n === 1 ? "it is" : "they are"} a person's, move the name and contact into _private/ and keep _private/ out of git` });
  }
  return out;
}

/** The machinery a folder keeps beside its records; the checker reads the conventions and acts files by name. */
const MACHINERY = /^(\.naive\/|\.git\/|\.git$)/;

/** Reads a folder once, through VentureFs. Fails with CannotRun when the path is no folder. */
export const readFolder = Effect.fn("readFolder")(function* (dir: string): Effect.fn.Return<Folder, CannotRun, "kernel/Files"> {
  const fs = yield* VentureFs;
  if (!(yield* fs.isDirectory(dir))) return yield* new CannotRun({ message: `${dir} is no folder` });
  const paths = logicalFiles(dir).filter((p) => !MACHINERY.test(p)).sort();
  const files: FolderFile[] = [];
  for (const path of paths) files.push({ path, content: yield* readRecord(dir, path).pipe(Effect.orElseSucceed(() => undefined)) });
  const text = (p: string) => fs.readText(ventureFile(dir, p)).pipe(Effect.map((t): string | null => t), Effect.orElseSucceed((): string | null => null));
  const conventionsText = yield* text(CONVENTIONS_FILE);
  let conventions: unknown;
  try { conventions = conventionsText === null ? undefined : JSON.parse(conventionsText); } catch { conventions = null; }
  const actsText = yield* text(ACTS_FILE);
  let inGit = false;
  for (let d = resolve(dir); ; d = dirname(d)) {
    if (yield* fs.exists(join(d, ".git"))) { inGit = true; break; }
    if (dirname(d) === d) break;
  }
  return { files, conventions, acts: actsText === null ? null : actsText.split("\n"), inGit };
});

/** Checks one folder: reads it, then applies every rule. */
export const checkFolder = Effect.fn("checkFolder")(function* (dir: string): Effect.fn.Return<Finding[], CannotRun, "kernel/Files"> {
  return folderProblems(yield* readFolder(dir));
});

/** Checks one folder and also returns its warnings and the drafts with fields still to fill. */
export const checkFolderWithWarnings = Effect.fn("checkFolderWithWarnings")(function* (dir: string): Effect.fn.Return<{ findings: Finding[]; warnings: Warning[]; to_fill: ToFill[] }, CannotRun, "kernel/Files"> {
  const folder = yield* readFolder(dir);
  return { findings: folderProblems(folder), warnings: folderWarnings(folder), to_fill: folderToFill(folder) };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const argv = process.argv.slice(2);
  const dir = argv.find((a) => !a.startsWith("--"));
  if (!dir) { console.error("usage: node packages/naive/src/checks/check-folder.ts <folder> [--json]"); process.exit(2); }
  await runMain(Effect.map(checkFolderWithWarnings(dir), ({ findings: found, warnings, to_fill }) => {
    if (argv.includes("--json")) console.log(JSON.stringify({ ok: found.length === 0, findings: found, warnings, to_fill }, null, 2));
    else {
      for (const w of warnings) console.log(`warn  ${w.file}: ${w.rule}: ${w.why}`);
      for (const d of to_fill) console.log(`fill  ${d.file}: in draft, still to fill: ${d.fields.join(", ")}`);
      for (const f of found) console.log(`${f.file}${f.line ? `:${f.line}` : ""}: ${f.rule}: ${f.why}`);
      console.log(found.length ? `${found.length} finding${found.length === 1 ? "" : "s"}` : `ok  the folder passes the conventions${to_fill.length ? `, and ${to_fill.length} record${to_fill.length === 1 ? " is a draft" : "s are drafts"} with fields still to fill` : ""}`);
    }
    if (found.length) process.exitCode = 1;
  }).pipe(Effect.catchTag("CannotRun", (e) => Effect.sync(() => { console.error(e.message); process.exitCode = 2; }))));
}
