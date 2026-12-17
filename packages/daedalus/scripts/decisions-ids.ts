// The decision id allocator (gaps-first item 4): parallel threads kept taking the same next EE id, four times in one
// night. An id is free when no decision on main holds it and no other open pull request adds it. The earlier pull
// request (lower number) keeps a contested id, and the later one renames to the next free id, as AGENTS.md says.
//
//   node packages/daedalus/scripts/decisions-ids.ts --next [--repo <owner/name>]             the next free EE id
//   node packages/daedalus/scripts/decisions-ids.ts --check --base <ref> [--head <ref>] [--pr <n>] [--repo <owner/name>]
//
// --check refuses an id this change adds that main already holds, or that an open pull request numbered below --pr
// also adds. Main is read at --base; the change is `git diff base...head`; open pull requests come from `gh api`.
// The preflight workflow runs --check on every pull request.

import { Effect } from "effect";
import { CannotRun } from "../../../packages/naive/src/core/effect/errors.ts";
import { runProcess } from "../../../packages/naive/src/core/effect/process.ts";
import { runMain } from "../../../packages/naive/src/core/effect/run.ts";

const ID = /^docs\/decisions\/(EE-(\d+))\.json$/;

/** An open pull request and the decision ids it adds. */
export interface Open { readonly pr: number; readonly ids: readonly string[] }

/** The EE ids among `paths`, sorted by number. Pure. */
export function idsOf(paths: readonly string[]): string[] {
  return [...new Set(paths.flatMap((p) => { const m = ID.exec(p); return m ? [m[1]!] : []; }))].sort((a, b) => num(a) - num(b));
}
const num = (id: string): number => Number(id.slice(3));

/** The lowest id above every id main holds and every id an open pull request adds. Pure. */
export function nextFree(main: readonly string[], open: readonly Open[]): string {
  const taken = [...main, ...open.flatMap((o) => o.ids)].map(num);
  return `EE-${String((taken.length ? Math.max(...taken) : 0) + 1).padStart(3, "0")}`;
}

/** Why each id this change adds is not free: main holds it, or an earlier open pull request adds it. Pure. */
export function collisions(added: readonly string[], main: readonly string[], open: readonly Open[], self: number | null): string[] {
  const out: string[] = [];
  const onMain = new Set(main);
  for (const id of added) {
    if (onMain.has(id)) { out.push(`${id} is already a decision on main`); continue; }
    const earlier = open.filter((o) => o.pr !== self && (self === null || o.pr < self) && o.ids.includes(id)).map((o) => `#${o.pr}`);
    if (earlier.length) out.push(`${id} is also added by ${earlier.join(", ")}, opened earlier`);
  }
  if (out.length) out.push(`rename to the next free id, ${nextFree(main, open)} or above, and update every cite`);
  return out;
}

const lines = (s: string): string[] => s.split("\n").map((l) => l.trim()).filter(Boolean);
const run = Effect.fn("decisions-ids.run")(function* (command: string, args: readonly string[]) {
  const r = yield* runProcess({ feature: "decisions-ids", command, args, cwd: process.cwd() });
  if (r.status !== 0) return yield* new CannotRun({ message: `${command} ${args.join(" ")}: ${r.stderr.trim()}` });
  return r.stdout;
});

/** The ids main holds at `ref`. */
export const mainIds = Effect.fn("decisions-ids.mainIds")(function* (ref: string) {
  return idsOf(lines(yield* run("git", ["ls-tree", "--name-only", ref, "docs/decisions/"])));
});

/** Every open pull request of `repo` and the decision files it adds, page by page. */
export const openIds = Effect.fn("decisions-ids.openIds")(function* (repo: string) {
  const out: Open[] = [];
  for (let page = 1; ; page++) {
    const prs = lines(yield* run("gh", ["api", `repos/${repo}/pulls?state=open&per_page=100&page=${page}`, "--jq", ".[].number"])).map(Number);
    for (const pr of prs) {
      const files: string[] = [];
      for (let p = 1; ; p++) {
        const got = lines(yield* run("gh", ["api", `repos/${repo}/pulls/${pr}/files?per_page=100&page=${p}`, "--jq", '.[] | select(.status == "added") | .filename']));
        files.push(...got);
        if (got.length < 100) break;
      }
      const ids = idsOf(files);
      if (ids.length) out.push({ pr, ids });
    }
    if (prs.length < 100) return out;
  }
});

/** The repository's owner/name from the origin remote, when --repo is not given. */
const repoOf = Effect.fn("decisions-ids.repoOf")(function* (given: string | undefined) {
  if (given) return given;
  const url = (yield* run("git", ["remote", "get-url", "origin"])).trim();
  const m = /github\.com[:/](.+?)(?:\.git)?$/.exec(url);
  if (!m) return yield* new CannotRun({ message: `origin ${url} is not a GitHub repository; pass --repo <owner/name>` });
  return m[1]!;
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const arg = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  await runMain(Effect.gen(function* () {
    const repo = yield* repoOf(arg("--repo"));
    const base = arg("--base") ?? "origin/main";
    const open = yield* openIds(repo);
    const main = yield* mainIds(base);
    if (args.includes("--next")) { console.log(nextFree(main, open)); return; }
    const added = idsOf(lines(yield* run("git", ["diff", "--name-only", "--diff-filter=A", `${base}...${arg("--head") ?? "HEAD"}`, "--", "docs/decisions/"])));
    const pr = arg("--pr");
    const found = collisions(added, main, open, pr ? Number(pr) : null);
    if (found.length) { for (const f of found) console.log(`FAIL  decision ids: ${f}`); process.exitCode = 1; return; }
    console.log(`pass  decision ids: ${added.length ? `${added.join(", ")} free` : "this change adds no decision"}; next free ${nextFree(main, open)}`);
  }));
}
