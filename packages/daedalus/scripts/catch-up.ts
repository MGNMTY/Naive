// The overlap list of the catch-up gate (EE-485, docs/master/D11-build-readiness/gates-before-work.md part 1).
// Before work starts, or for a pull request, it lists the open pull requests whose topic shares a view with this one,
// or which change a kind contract one of its views uses. It reads GitHub and writes nothing.
//
//   node packages/daedalus/scripts/catch-up.ts --views B15,B2 [--repo <owner/name>]
//   node packages/daedalus/scripts/catch-up.ts --pr <number> [--repo <owner/name>]
//
// A topic is a set of views, computed and never typed: every view a build record the work adds or changes realizes,
// and every view whose folder under docs/master/ it changes. Sharing only files is not an overlap (CU-2).
// The rules (topicOf, overlaps, linesOf) are pure. The program reads the open pull requests, their changed files and
// their build records at their heads through `gh api` (REST), and the uses edges from this checkout's interface.json
// files. A GitHub read that fails stops the run with exit code 2, never a pass. A build record that cannot be decoded
// lists its pull request anyway, with the reason.
//
// The gate (CU-3 to CU-6, CU-8) is here too: answersOf reads the body's lines under the heading `Caught up`, gateOf
// judges them, and catchUpGate runs it for one pull request (`node packages/daedalus/scripts/preflight.ts --catch-up <n>`).
// What it does not do yet: read unmerged branches that have no pull request.

import { join } from "node:path";
import { Effect, Schema } from "effect";
import { buildIdOf, Realizes } from "../src/builds.ts";
import { viewId } from "../src/checks/check-design-docs-baseline.ts";
import { edgesOf, NOT_VIEWS, readFaces, type Edge } from "../src/checks/check-view-interfaces.ts";
import { PARTITIONS } from "../src/checks/check-view-sections.ts";
import { repoOf } from "./claims.ts";
import { CannotRun, Refused } from "../../effect-core/src/errors.ts";
import { NaiveProcess } from "../../effect-core/src/process.ts";
import { VentureFs } from "../../effect-core/src/fs.ts";
import { runMain } from "../../effect-core/src/run.ts";

/** Open work, named by its pull request number or, for a branch with no pull request, its branch name. */
export type WorkRef = { readonly pr: number } | { readonly branch: string };

/** One piece of open work as the overlap list reads it. */
export interface OpenWork {
  readonly ref: WorkRef;
  /** Its topic: the view ids topicOf gives. */
  readonly topic: ReadonlySet<string>;
  /** The paths it changes against main. */
  readonly files: readonly string[];
  readonly author?: string;
  /** When it was opened, an ISO instant from GitHub. */
  readonly opened?: string;
  /** Why its topic could not be read; such work is always listed. */
  readonly unread?: string;
}

/** A build record as the topic reads it: its path and the views it realizes. */
export interface RecordRealizes { readonly path: string; readonly realizes: readonly string[] }

/** One overlapping piece of work: the views it shares, and the used members (`<view>:<kind>...`) it changes. */
export interface Overlap { readonly other: OpenWork; readonly views: readonly string[]; readonly members: readonly string[] }

/** The overlap list for one topic: the topic sorted, each overlap, and how much open work holds each view of it. */
export interface OverlapList {
  readonly topic: readonly string[];
  readonly overlaps: readonly Overlap[];
  readonly perView: readonly { readonly view: string; readonly open: number }[];
}

const MASTER = "docs/master/";

/** The view a docs/master path sits in, with the rest of its path, or null when the path is in no view's folder. Pure. */
function placeOf(path: string): { readonly view: string; readonly rest: readonly string[] } | null {
  if (!path.startsWith(MASTER)) return null;
  const [folder = "", ...rest] = path.slice(MASTER.length).split("/");
  if (rest.length === 0) return null;
  const id = viewId(folder);
  if (id) return { view: id, rest };
  if (!(PARTITIONS as readonly string[]).includes(folder)) return null;
  const [sub = "", ...below] = rest;
  return below.length > 0 && !NOT_VIEWS.has(sub) ? { view: `${folder}/${sub}`, rest: below } : null;
}

/** The kind contract a path is, `<view>:<kind>`, or null: docs/master/<view folder>/kinds/<kind>.json. Pure. */
function contractOf(path: string): string | null {
  const at = placeOf(path);
  if (!at || at.rest.length !== 2 || at.rest[0] !== "kinds" || !at.rest[1]!.endsWith(".json")) return null;
  return `${at.view}:${at.rest[1]!.slice(0, -".json".length)}`;
}

/** The kind contract a used member names, `<view>:<kind>`, or null for a request (`<view>#<id>`). Pure. */
const usedContract = (member: string): string | null => /^([^:#]+):([^.]+)/.exec(member)?.slice(1, 3).join(":") ?? null;

/** The topic of a change: the views its changed build records realize, and the views whose folders it changes. Pure. */
export function topicOf(changed: readonly string[], records: readonly RecordRealizes[]): ReadonlySet<string> {
  const touched = new Set(changed);
  const out = new Set<string>();
  for (const r of records) if (touched.has(r.path)) for (const v of r.realizes) out.add(v);
  for (const p of changed) { const at = placeOf(p); if (at) out.add(at.view); }
  return out;
}

const nameOf = (ref: WorkRef): string => ("pr" in ref ? `#${ref.pr}` : ref.branch);
/** Pull requests by number, then branches by name. */
const byRef = (a: OpenWork, b: OpenWork): number =>
  "pr" in a.ref ? ("pr" in b.ref ? a.ref.pr - b.ref.pr : -1) : "pr" in b.ref ? 1 : a.ref.branch.localeCompare(b.ref.branch);

/** The open work that overlaps `mine`: a shared view, a changed kind contract a view of mine uses, or unread. Pure. */
export function overlaps(mine: ReadonlySet<string>, others: readonly OpenWork[], uses: readonly Edge[]): OverlapList {
  const topic = [...mine].sort();
  const used = new Map<string, string[]>();
  for (const e of uses) {
    const contract = mine.has(e.from) ? usedContract(e.member) : null;
    if (contract) used.set(contract, [...(used.get(contract) ?? []), e.member]);
  }
  const found: Overlap[] = [];
  if (topic.length > 0) {
    for (const other of [...others].sort(byRef)) {
      const views = topic.filter((v) => other.topic.has(v));
      const members = [...new Set(other.files.flatMap((f) => used.get(contractOf(f) ?? "") ?? []))].sort();
      if (views.length > 0 || members.length > 0 || other.unread !== undefined) found.push({ other, views, members });
    }
  }
  const perView = topic.map((view) => ({ view, open: others.filter((o) => o.topic.has(view)).length }));
  return { topic, overlaps: found, perView };
}

/** The printed list. Pure. */
export function linesOf(result: OverlapList): string[] {
  if (result.topic.length === 0) return ["Topic: none (no build record realizes a view and no view folder changes), so nothing owed"];
  const out = [`Topic: ${result.topic.join(", ")}`];
  if (result.overlaps.length === 0) out.push("No open work overlaps this topic.");
  else out.push(`Open work that overlaps (${result.overlaps.length}), each to read and answer under Caught up:`);
  for (const o of result.overlaps) {
    const who = [o.other.author ? ` by ${o.other.author}` : "", o.other.opened ? `, opened ${o.other.opened.slice(0, 10)}` : ""].join("");
    const what = [
      o.views.length ? `shares ${o.views.join(", ")}` : "",
      o.members.length ? `changes ${o.members.join(", ")}, which the topic uses` : "",
      o.other.unread !== undefined ? `listed because its topic could not be read: ${o.other.unread}` : "",
    ].filter(Boolean).join("; ");
    out.push(`  ${nameOf(o.other.ref)}${who}: ${what}`);
  }
  out.push(`Open work per view: ${result.perView.map((p) => `${p.view} ${p.open}`).join(", ")}`);
  return out;
}

/** The three answers a `Caught up` line gives (EE-485, gates-before-work.md section 1.3). */
export const ANSWERS = ["independent", "after", "replaces"] as const;
export type Answer = (typeof ANSWERS)[number];

/** One line under the heading `Caught up`: the work it names, its answer (undefined when the word is none of the three), and its reason. */
export interface CaughtUpLine { readonly ref: WorkRef; readonly answer: Answer | undefined; readonly reason: string }

/** What the gate derives for one pull request at one run, never stored (section 1.4, Behavior). `excused` is a pull
 *  request on the list of today's open work (CU-8). It passes only when `failing` is empty. */
export interface Verdict { readonly state: "nothing owed" | "unanswered" | "caught up" | "excused"; readonly failing: readonly string[] }

/** The list of the pull requests open when the gate landed, which are not asked for lines of their own (CU-8). It may only shrink. */
export const EXCUSED = "packages/daedalus/scripts/catch-up-excused.json";

const HEADING = /^#{1,6}\s/;
const CAUGHT_UP = /^#{1,6}\s+Caught up\s*#*\s*$/i;
/** A line: an optional list mark, the work by `#<n>` or branch name, the answer word, then the reason. Backticks are allowed around both. */
const LINE = /^\s*(?:[-*+]\s+)?`?(#\d+|[\w./-]+)`?\s*[:,]?\s+`?([A-Za-z]+)`?\s*[:,.]?\s*(.*)$/;

/** The lines of a pull request body under the heading `Caught up`, up to the next heading. Pure. */
export function answersOf(body: string): CaughtUpLine[] {
  const out: CaughtUpLine[] = [];
  let inside = false;
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    if (HEADING.test(line)) { inside = CAUGHT_UP.test(line); continue; }
    const m = inside ? LINE.exec(line) : null;
    if (!m) continue;
    const [, name = "", word = "", reason = ""] = m;
    const ref: WorkRef = name.startsWith("#") ? { pr: Number(name.slice(1)) } : { branch: name };
    out.push({ ref, answer: ANSWERS.find((a) => a === word.toLowerCase()), reason: reason.trim() });
  }
  return out;
}

/** The gate (CU-3, CU-4, CU-8): every overlap has a line with an answer and a reason, and no `after` or `replaces`
 *  line names work that is still open. `open` names all open work (`#<n>` or a branch); a line naming other work is
 *  ignored, and the first line that names a piece of work is the one read. Age plays no part, so the rule holds both
 *  ways (the bug path of cu-newer-only.cfg). Pure. */
export function gateOf(self: WorkRef, list: OverlapList, lines: readonly CaughtUpLine[], open: ReadonlySet<string>, excused: ReadonlySet<number>): Verdict {
  if ("pr" in self && excused.has(self.pr)) return { state: "excused", failing: [] };
  const me = nameOf(self);
  const read = new Map<string, CaughtUpLine>();
  for (const l of lines) { const name = nameOf(l.ref); if (name !== me && open.has(name) && !read.has(name)) read.set(name, l); }
  const failing: string[] = [];
  for (const o of list.overlaps) if (!read.has(nameOf(o.other.ref))) failing.push(`${nameOf(o.other.ref)} overlaps this pull request and has no line under Caught up`);
  for (const [name, l] of read) {
    if (l.answer === undefined) failing.push(`${name}: its line gives none of ${ANSWERS.join(", ")}`);
    else if (!/[A-Za-z]/.test(l.reason)) failing.push(`${name}: its line says ${l.answer} and gives no reason`);
    if (l.answer === "after") failing.push(`${name}: after waits until it is merged, and it is still open`);
    if (l.answer === "replaces") failing.push(`${name}: replaces waits until it is closed, and it is still open`);
  }
  return { state: failing.length > 0 ? "unanswered" : list.overlaps.length > 0 ? "caught up" : "nothing owed", failing };
}

/** What the preflight prints for a verdict. Pure. */
export function verdictLines(v: Verdict): string[] {
  if (v.failing.length === 0) return [`pass  catch-up: ${v.state}${v.state === "excused" ? ` (on ${EXCUSED})` : ""}`];
  return [`FAIL  catch-up: ${v.state}`, ...v.failing.map((f) => `  ${f}`),
    "  Read each one, then answer it in the body under a heading Caught up, one line each: #<number> independent, after or replaces, then the reason in a sentence."];
}

/** A pull request as the list reads it from GitHub's REST API. */
const Pull = Schema.Struct({ number: Schema.Number, sha: Schema.String, author: Schema.String, opened: Schema.String, body: Schema.String });
type Pull = typeof Pull.Type;
const PULL_JQ = "{number, sha: .head.sha, author: .user.login, opened: .created_at, body: (.body // \"\")}";
const Excused = Schema.Struct({ says: Schema.String, open: Schema.Array(Schema.Number) });

/** Runs one command at the root; a failed run is CannotRun, so the caller exits 2 (CU-6). */
const ok = Effect.fnUntraced(function* (root: string, command: string, argv: readonly string[]) {
  const r = yield* (yield* NaiveProcess).run({ feature: "catch-up", command, args: argv, cwd: root });
  if (r.status !== 0) return yield* new CannotRun({ message: `${command} ${argv.join(" ")}: ${r.stderr.trim() || r.stdout.trim()}` });
  return r.stdout;
});

/** The repository: the one given, or the checkout's GitHub origin. */
export const repoAt = Effect.fn("catchUp.repoAt")(function* (root: string, given: string | undefined) {
  const repo = given ?? repoOf(yield* ok(root, "git", ["config", "--get", "remote.origin.url"]));
  if (!repo) return yield* new CannotRun({ message: "remote origin is not a GitHub repository; name one with --repo" });
  return repo;
});

const decodePull = (line: string) => Schema.decodeUnknownEffect(Schema.fromJsonString(Pull))(line).pipe(
  Effect.mapError((e) => new CannotRun({ message: `gh api pulls did not answer a pull request: ${e.message}` })));

/** The open pull requests, read through `gh api` (REST, read only). */
export const readPulls = Effect.fn("catchUp.readPulls")(function* (root: string, repo: string) {
  const pulls: Pull[] = [];
  for (const line of (yield* ok(root, "gh", ["api", "--paginate", `repos/${repo}/pulls?state=open&per_page=100`, "--jq", `.[] | ${PULL_JQ}`])).split("\n").filter(Boolean)) pulls.push(yield* decodePull(line));
  return pulls;
});

/** One pull request, open or not. */
export const readPull = Effect.fn("catchUp.readPull")(function* (root: string, repo: string, pr: number) {
  return yield* decodePull(yield* ok(root, "gh", ["api", `repos/${repo}/pulls/${pr}`, "--jq", PULL_JQ]));
});

/** One pull request's changed files and topic, read at its head. */
export const readWork = Effect.fn("catchUp.readWork")(function* (root: string, repo: string, p: Pull) {
  const rows = (yield* ok(root, "gh", ["api", "--paginate", `repos/${repo}/pulls/${p.number}/files?per_page=100`, "--jq", ".[] | [.status, .filename, (.previous_filename // \"\")] | @tsv"]))
    .split("\n").filter(Boolean).map((l) => l.split("\t"));
  const files = [...new Set(rows.flatMap(([, name = "", was = ""]) => [name, was].filter(Boolean)))];
  const records: RecordRealizes[] = [];
  const unread: string[] = [];
  for (const [status = "", path = ""] of rows) {
    if (status === "removed" || buildIdOf(path) === undefined) continue;
    const raw = yield* ok(root, "gh", ["api", `repos/${repo}/contents/${path}?ref=${p.sha}`, "--jq", ".content"]);
    const decoded = yield* Schema.decodeUnknownEffect(Schema.fromJsonString(Realizes))(Buffer.from(raw.trim(), "base64").toString("utf8")).pipe(Effect.option);
    if (decoded._tag === "Some") records.push({ path, realizes: decoded.value.realizes ?? [] });
    else unread.push(`its build record ${path} is not a build record`);
  }
  const work: OpenWork = { ref: { pr: p.number }, topic: topicOf(files, records), files, author: p.author, opened: p.opened, ...(unread.length ? { unread: unread.join("; ") } : {}) };
  return work;
});

/** One run of the gate for pull request `pr`: reads GitHub and the excused list, and derives the overlap list and the
 *  verdict. The body is read from GitHub at the run, so a run started by a body edit reads the edited body. */
export const catchUpGate = Effect.fn("catchUpGate")(function* (root: string, repo: string, pr: number) {
  const pulls = yield* readPulls(root, repo);
  const own = pulls.find((p) => p.number === pr) ?? (yield* readPull(root, repo, pr));
  const text = yield* (yield* VentureFs).readText(join(root, EXCUSED)).pipe(Effect.mapError((e) => new CannotRun({ message: `${EXCUSED}: ${e.message}` })));
  const excused = yield* Schema.decodeUnknownEffect(Schema.fromJsonString(Excused))(text).pipe(
    Effect.mapError((e) => new CannotRun({ message: `${EXCUSED} is not a list of pull request numbers: ${e.message}` })));
  const faces = yield* readFaces();
  const mine = yield* readWork(root, repo, own);
  const others: OpenWork[] = [];
  for (const p of pulls) if (p.number !== pr) others.push(yield* readWork(root, repo, p));
  const list = overlaps(mine.topic, others, edgesOf(faces));
  const verdict = gateOf(mine.ref, list, answersOf(own.body), new Set(pulls.map((p) => `#${p.number}`)), new Set(excused.open));
  return { list, verdict };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = new URL("../../..", import.meta.url).pathname;
  const args = process.argv.slice(2);
  const flag = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const usage = (message: string) => new Refused({ rule: "usage", message, hint: "node packages/daedalus/scripts/catch-up.ts --views <id>,<id> | --pr <number> [--repo <owner/name>]" });
  await runMain(Effect.gen(function* () {
    const views = flag("--views"), prFlag = flag("--pr");
    if ((views === undefined) === (prFlag === undefined)) return yield* usage("name the topic with --views or a pull request with --pr, one of the two");
    const pr = prFlag === undefined ? null : Number(prFlag);
    if (pr !== null && !(Number.isInteger(pr) && pr > 0)) return yield* usage(`--pr is a pull request number: got "${prFlag}"`);
    const repo = yield* repoAt(root, flag("--repo"));
    const faces = yield* readFaces();
    const known = new Set(faces.map((f) => f.view.id));
    const pulls = yield* readPulls(root, repo);
    let mine: ReadonlySet<string>;
    if (views !== undefined) {
      mine = new Set(views.split(",").map((v) => v.trim()).filter(Boolean));
      const unknown = [...mine].filter((v) => !known.has(v));
      if (unknown.length) return yield* usage(`no view ${unknown.join(", ")} in docs/master (a view id is B15, C2.1 or daedalus/<name>)`);
    } else {
      const own = pulls.find((p) => p.number === pr) ?? (yield* readPull(root, repo, pr!));
      mine = (yield* readWork(root, repo, own)).topic;
    }
    const others: OpenWork[] = [];
    for (const p of pulls) if (p.number !== pr) others.push(yield* readWork(root, repo, p));
    for (const line of linesOf(overlaps(mine, others, edgesOf(faces)))) console.log(line);
  }));
}
