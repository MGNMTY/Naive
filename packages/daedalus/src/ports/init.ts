// Sets a repository up for the kit (EE-790): its manifest, the folders a build is recorded in, and its own empty lists.
// It never changes a file that is there, so running it again after an upgrade adds only what the new release needs.
import { basename, join } from "node:path";
import { Effect } from "effect";
import { DECISION_LOG } from "../../../effect-base/src/decision-log.ts";
import { Files, readJson } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { MANIFEST_PATH } from "../checks/check-config-manifest.ts";
import { kitFile, ownPath } from "../where.ts";
import pkg from "../../package.json" with { type: "json" };

/** The lists a repository starts with: each belongs to a rule that reads decisions, builds or plan lines. */
export const LISTS: readonly string[] = [
  "packages/daedalus/src/checks/decision-enforcers.json",
  "packages/daedalus/src/checks/groundwork.json",
  "packages/daedalus/src/checks/layer-paths.json",
  "packages/daedalus/scripts/decisions-unsettled.json",
  "packages/daedalus/src/deletions.json",
];

/** The folders a build is recorded in. */
export const FOLDERS: readonly string[] = ["docs/master/builds", "docs/master/five-step"];

/** A list with its explanation kept and nothing on it. Pure. */
export const emptied = (list: unknown): unknown =>
  typeof list !== "object" || list === null || Array.isArray(list) ? list
    : Object.fromEntries(Object.entries(list).map(([k, v]) => [k, Array.isArray(v) ? [] : typeof v === "object" && v !== null ? {} : v]));

/** The owner and name in a GitHub remote, or null. Pure. */
const named = (remote: string): readonly [string, string] | null => { const m = /github\.com[/:]([^/]+)\/([^/]+?)(?:\.git)?\/?$/.exec(remote.trim()); return m ? [m[1]!, m[2]!] : null; };

/** Makes what is missing, and returns the path of each file made. */
export const init = Effect.fn("daedalus.init")(function* (root: string) {
  const fs = yield* Files;
  const git = (...args: readonly string[]) => runProcess({ feature: "daedalus.init", command: "git", args, cwd: root });
  const made: string[] = [];
  const make = Effect.fnUntraced(function* (path: string, text: string) {
    if (yield* fs.exists(join(root, path))) return;
    yield* fs.writeText(join(root, path), text);
    made.push(path);
  });
  for (const folder of FOLDERS) if (!(yield* fs.exists(join(root, folder)))) yield* make(`${folder}/.gitkeep`, "");
  for (const list of LISTS) yield* make(ownPath(list, true), `${JSON.stringify(emptied(yield* readJson(kitFile(list))), null, 2)}\n`);
  const [owner, repo] = named((yield* git("remote", "get-url", "origin")).stdout) ?? ["", basename(root)];
  yield* make(DECISION_LOG, `${JSON.stringify({ log: `${repo}'s decisions`, prefix: "D" }, null, 2)}\n`);
  if (!(yield* fs.exists(join(root, MANIFEST_PATH)))) {
    const tracked = (yield* git("ls-files")).stdout.split("\n").filter((f) => f.includes("/")).map((f) => f.slice(0, f.indexOf("/")));
    const folders = [...new Set([...tracked, "docs", ".daedalus"])].sort();
    yield* make(MANIFEST_PATH, `${JSON.stringify({ owner, daedalusVersion: pkg.version, repo, canonicalUrl: owner === "" ? "" : `https://github.com/${owner}/${repo}`, visibility: "private", packages: [], allowedTopLevelFolders: folders }, null, 2)}\n`);
  }
  return made;
});
