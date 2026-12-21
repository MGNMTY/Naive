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
// What it does not do yet: read unmerged branches that have no pull request, and the gate itself (the `Caught up`
// lines, the `after` and `replaces` waits, the preflight step and the list of today's open work) are the next build.

import { Effect, Schema } from "effect";
import { buildIdOf, Realizes } from "../src/builds.ts";
import { viewId } from "../src/checks/check-design-docs-baseline.ts";
import { edgesOf, NOT_VIEWS, readFaces, type Edge } from "../src/checks/check-view-interfaces.ts";
import { repoOf } from "./claims.ts";
import { CannotRun, Refused } from "../../effect-core/src/errors.ts";
import { NaiveProcess } from "../../effect-core/src/process.ts";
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
  if (folder !== "daedalus") return null;
  const [sub = "", ...below] = rest;
  return below.length > 0 && !NOT_VIEWS.has(sub) ? { view: `daedalus/${sub}`, rest: below } : null;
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

/** The lines of a pull request body under the heading `Caught up`, up to the next heading. Pure. */
export function answersOf(body: string): CaughtUpLine[] {
  void body;
  return [];
}

/** The gate (CU-3, CU-4, CU-8): every overlap has a line with an answer and a reason, and no `after` or `replaces`
 *  line names work that is still open. `open` names all open work (`#<n>` or a branch); a line naming other work is ignored. Pure. */
export function gateOf(self: WorkRef, list: OverlapList, lines: readonly CaughtUpLine[], open: ReadonlySet<string>, excused: ReadonlySet<number>): Verdict {
  void self; void list; void lines; void open; void excused;
  return { state: "nothing owed", failing: [] };
}

/** One run of the gate for pull request `pr`: reads GitHub and the excused list, and derives the overlap list and the verdict. */
export const catchUpGate = Effect.fn("catchUpGate")(function* (root: string, repo: string, pr: number) {
  void root; void repo; void pr;
  const list: OverlapList = { topic: [], overlaps: [], perView: [] };
  const verdict: Verdict = { state: "nothing owed", failing: [] };
  return yield* Effect.succeed({ list, verdict });
});

/** A pull request as the list reads it from GitHub's REST API. */
const Pull = Schema.Struct({ number: Schema.Number, sha: Schema.String, author: Schema.String, opened: Schema.String });
const PULL_JQ = "{number, sha: .head.sha, author: .user.login, opened: .created_at}";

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
    const proc = yield* NaiveProcess;
    const ok = Effect.fnUntraced(function* (command: string, argv: readonly string[]) {
      const r = yield* proc.run({ feature: "catch-up", command, args: argv, cwd: root });
      if (r.status !== 0) return yield* new CannotRun({ message: `${command} ${argv.join(" ")}: ${r.stderr.trim() || r.stdout.trim()}` });
      return r.stdout;
    });
    const repo = flag("--repo") ?? repoOf(yield* ok("git", ["config", "--get", "remote.origin.url"]));
    if (!repo) return yield* new CannotRun({ message: "remote origin is not a GitHub repository; name one with --repo" });
    const decodePull = (line: string) => Schema.decodeUnknownEffect(Schema.fromJsonString(Pull))(line).pipe(
      Effect.mapError((e) => new CannotRun({ message: `gh api pulls did not answer a pull request: ${e.message}` })));
    /** One pull request's changed files and topic, read at its head. */
    const readWork = Effect.fnUntraced(function* (p: typeof Pull.Type) {
      const rows = (yield* ok("gh", ["api", "--paginate", `repos/${repo}/pulls/${p.number}/files?per_page=100`, "--jq", ".[] | [.status, .filename, (.previous_filename // \"\")] | @tsv"]))
        .split("\n").filter(Boolean).map((l) => l.split("\t"));
      const files = [...new Set(rows.flatMap(([, name = "", was = ""]) => [name, was].filter(Boolean)))];
      const records: RecordRealizes[] = [];
      const unread: string[] = [];
      for (const [status = "", path = ""] of rows) {
        if (status === "removed" || buildIdOf(path) === undefined) continue;
        const raw = yield* ok("gh", ["api", `repos/${repo}/contents/${path}?ref=${p.sha}`, "--jq", ".content"]);
        const decoded = yield* Schema.decodeUnknownEffect(Schema.fromJsonString(Realizes))(Buffer.from(raw.trim(), "base64").toString("utf8")).pipe(Effect.option);
        if (decoded._tag === "Some") records.push({ path, realizes: decoded.value.realizes ?? [] });
        else unread.push(`its build record ${path} is not a build record`);
      }
      const work: OpenWork = { ref: { pr: p.number }, topic: topicOf(files, records), files, author: p.author, opened: p.opened, ...(unread.length ? { unread: unread.join("; ") } : {}) };
      return work;
    });
    const faces = yield* readFaces();
    const known = new Set(faces.map((f) => f.view.id));
    const pulls: (typeof Pull.Type)[] = [];
    for (const line of (yield* ok("gh", ["api", "--paginate", `repos/${repo}/pulls?state=open&per_page=100`, "--jq", `.[] | ${PULL_JQ}`])).split("\n").filter(Boolean)) pulls.push(yield* decodePull(line));
    let mine: ReadonlySet<string>;
    if (views !== undefined) {
      mine = new Set(views.split(",").map((v) => v.trim()).filter(Boolean));
      const unknown = [...mine].filter((v) => !known.has(v));
      if (unknown.length) return yield* usage(`no view ${unknown.join(", ")} in docs/master (a view id is B15, C2.1 or daedalus/<name>)`);
    } else {
      const own = pulls.find((p) => p.number === pr) ?? (yield* decodePull(yield* ok("gh", ["api", `repos/${repo}/pulls/${pr}`, "--jq", PULL_JQ])));
      mine = (yield* readWork(own)).topic;
    }
    const others: OpenWork[] = [];
    for (const p of pulls) if (p.number !== pr) others.push(yield* readWork(p));
    for (const line of linesOf(overlaps(mine, others, edgesOf(faces)))) console.log(line);
  }));
}
