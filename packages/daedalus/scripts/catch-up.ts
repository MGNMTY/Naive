// The overlap list (EE-485, docs/master/D11-build-readiness/gates-before-work.md part 1). Before work starts, or for a pull
// request, it lists the open pull requests whose topic shares a view with this one, or which change a kind contract one of
// its views uses. It reads GitHub and writes nothing. It is for the author to read: no check asks for an answer (EE-777).
//
//   node packages/daedalus/scripts/catch-up.ts --views B15,B2 [--repo <owner/name>]
//   node packages/daedalus/scripts/catch-up.ts --pr <number> [--repo <owner/name>]
//
// A topic is a set of views, computed and never typed: every view a build record the work adds or changes realizes,
// and every view whose folder under docs/master/ it changes. Sharing only files is not an overlap (CU-2).
// The rules (topicOf, overlaps, linesOf) are pure. The program lists the open pull requests with one `gh api` read, reads
// their changed files and build records at the listed heads through git (./open-pulls.ts), and the uses edges from this checkout's interface.json
// files. A GitHub read that fails stops the run with exit code 2, never an empty list. A build record that cannot be decoded
// lists its pull request anyway, with the reason. What it does not do yet: read unmerged branches that have no pull request.

import { Effect, Schema } from "effect";
import { buildIdOf, Realizes } from "../src/builds.ts";
import { viewId } from "../src/checks/check-design-docs-baseline.ts";
import { edgesOf, readFaces, type Edge } from "../src/checks/check-view-interfaces.ts";
import { partitionViewOf } from "../src/manifest.ts";
import { repoOf } from "./claims.ts";
import { changesOf, fileAt, readPull, readPulls, type Pull } from "./open-pulls.ts";
import { CannotRun, Refused } from "../../effect-base/src/errors.ts";
import { Process } from "../../effect-base/src/process.ts";
import { runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { repository } from "../src/where.ts";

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
  return partitionViewOf(path.slice(MASTER.length));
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
  if (result.topic.length === 0) return ["Topic: none (no build record realizes a view and no view folder changes), so nothing overlaps"];
  const out = [`Topic: ${result.topic.join(", ")}`];
  if (result.overlaps.length === 0) out.push("No open work overlaps this topic.");
  else out.push(`Open work that overlaps (${result.overlaps.length}), each to read before you go on:`);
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

/** Runs one command at the root; a failed run is CannotRun, so the caller exits 2. */
const ok = Effect.fnUntraced(function* (root: string, command: string, argv: readonly string[]) {
  const r = yield* (yield* Process).run({ feature: "catch-up", command, args: argv, cwd: root });
  if (r.status !== 0) return yield* new CannotRun({ message: `${command} ${argv.join(" ")}: ${r.stderr.trim() || r.stdout.trim()}` });
  return r.stdout;
});

/** The repository: the one given, or the checkout's GitHub origin. */
export const repoAt = Effect.fn("catchUp.repoAt")(function* (root: string, given: string | undefined) {
  const repo = given ?? repoOf(yield* ok(root, "git", ["config", "--get", "remote.origin.url"]));
  if (!repo) return yield* new CannotRun({ message: "remote origin is not a GitHub repository; name one with --repo" });
  return repo;
});

/** Each pull request's changed files and topic, read at the head it was listed with, in the order given. */
export const readWorks = Effect.fn("catchUp.readWorks")(function* (root: string, pulls: readonly Pull[]) {
  const changes = yield* changesOf(root, pulls);
  return yield* Effect.forEach(pulls, Effect.fnUntraced(function* (p: Pull) {
    const rows = changes.get(p.number) ?? [];
    const files = rows.map((r) => r.path);
    const records: RecordRealizes[] = [];
    const unread: string[] = [];
    for (const { status, path } of rows) {
      if (status === "removed" || buildIdOf(path) === undefined) continue;
      const decoded = yield* Schema.decodeUnknownEffect(Schema.fromJsonString(Realizes))(yield* fileAt(root, p.sha, path)).pipe(Effect.option);
      if (decoded._tag === "Some") records.push({ path, realizes: decoded.value.realizes ?? [] });
      else unread.push(`its build record ${path} is not a build record`);
    }
    const work: OpenWork = { ref: { pr: p.number }, topic: topicOf(files, records), files, author: p.author, opened: p.opened, ...(unread.length ? { unread: unread.join("; ") } : {}) };
    return work;
  }));
});

/** The list for one open pull request: it and every other one read at the commit the listing named (CU-6). */
export const overlapsOf = Effect.fn("catchUp.overlapsOf")(function* (root: string, repo: string, pr: number) {
  const pulls = yield* readPulls(root, repo), own = pulls.find((p) => p.number === pr) ?? (yield* readPull(root, repo, pr));
  const [mine, ...others] = yield* readWorks(root, [own, ...pulls.filter((p) => p.number !== pr)]);
  if (mine === undefined) return yield* new CannotRun({ message: `#${pr} was not read` });
  return overlaps(mine.topic, others, edgesOf(yield* readFaces()));
});

if (import.meta.url === startedAs()) {
  const root = repository();
  const args = process.argv.slice(2);
  const flag = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const usage = (message: string) => new Refused({ rule: "usage", message, hint: "node packages/daedalus/scripts/catch-up.ts --views <id>,<id> | --pr <number> [--repo <owner/name>]" });
  await runMain(Effect.gen(function* () {
    const views = flag("--views"), prFlag = flag("--pr");
    if ((views === undefined) === (prFlag === undefined)) return yield* usage("name the topic with --views or a pull request with --pr, one of the two");
    const pr = prFlag === undefined ? null : Number(prFlag);
    if (pr !== null && !(Number.isInteger(pr) && pr > 0)) return yield* usage(`--pr is a pull request number: got "${prFlag}"`);
    const repo = yield* repoAt(root, flag("--repo"));
    if (pr !== null) { for (const line of linesOf(yield* overlapsOf(root, repo, pr))) console.log(line); return; }
    const faces = yield* readFaces(), known = new Set(faces.map((f) => f.view.id));
    const mine = new Set((views ?? "").split(",").map((v) => v.trim()).filter(Boolean)), unknown = [...mine].filter((v) => !known.has(v));
    if (unknown.length) return yield* usage(`no view ${unknown.join(", ")} in docs/master (a view id is B15, C2.1 or daedalus/<name>)`);
    for (const line of linesOf(overlaps(mine, yield* readWorks(root, yield* readPulls(root, repo)), edgesOf(faces)))) console.log(line);
  }));
}
