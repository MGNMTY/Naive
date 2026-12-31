// Sets a repository up for the kit (EE-790): its manifest, the folders a build is recorded in, and its own empty lists.
// It never changes a file that is there, so running it again after an upgrade adds only what the new release needs.
// With `--workflow` it also writes the file that has GitHub run the kit on each pull request.
import { basename, join } from "node:path";
import { Effect } from "effect";
import { DECISION_LOG } from "../../../effect-base/src/decision-log.ts";
import { Refused } from "../../../effect-base/src/errors.ts";
import { Files, readJson } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { MANIFEST_PATH } from "../checks/check-config-manifest.ts";
import { kitFile, ownPath, WORKFLOW } from "../where.ts";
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

/** The install command for each lock file, both from npm's registry and neither of which changes the lock file. */
const INSTALLS: Readonly<Record<string, string>> = { "pnpm-lock.yaml": "npx --yes pnpm@10 install --frozen-lockfile", "package-lock.json": "npm ci" };

/** The workflow: it may only read, it takes the pull request's own head, and no step puts what a person typed into a shell. Pure. */
export const workflow = (install: string): string => `# Daedalus reads each pull request: its rules, then the plan of the change. Written by \`daedalus init --workflow\`.
name: daedalus
on: pull_request
permissions:
  contents: read
jobs:
  daedalus:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    env:
      BASE: \${{ github.event.pull_request.base.sha }}
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
          ref: \${{ github.event.pull_request.head.sha }}
          persist-credentials: false
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      - run: ${install}
      - run: node_modules/.bin/daedalus check all --text --base "$BASE" --head HEAD
      - run: node_modules/.bin/daedalus preflight --base "$BASE"
        if: always()
`;

/** A list with its explanation kept and nothing on it. Pure. */
export const emptied = (list: unknown): unknown =>
  typeof list !== "object" || list === null || Array.isArray(list) ? list
    : Object.fromEntries(Object.entries(list).map(([k, v]) => [k, Array.isArray(v) ? [] : typeof v === "object" && v !== null ? {} : v]));

/** The owner and name in a GitHub remote, or null. Pure. */
const named = (remote: string): readonly [string, string] | null => { const m = /github\.com[/:]([^/]+)\/([^/]+?)(?:\.git)?\/?$/.exec(remote.trim()); return m ? [m[1]!, m[2]!] : null; };

/** Makes what is missing, and returns the path of each file made. */
export const init = Effect.fn("daedalus.init")(function* (root: string, onGitHub = false) {
  const fs = yield* Files, made: string[] = [];
  if (onGitHub) {
    // First, so that a repository with no lock file is told so before anything is written.
    let install: string | undefined;
    for (const [lock, command] of Object.entries(INSTALLS)) if (install === undefined && (yield* fs.exists(join(root, lock)))) install = command;
    if (install === undefined) return yield* new Refused({ rule: "daedalus:init", message: `the workflow installs from a lock file, and there is none of ${Object.keys(INSTALLS).join(" and ")}` });
    const there = yield* fs.exists(join(root, WORKFLOW)), folder = WORKFLOW.slice(0, WORKFLOW.indexOf("/"));
    // The manifest is the repository's own, so it is not changed here. A workflow in a folder it does not allow would fail its own check.
    if (!there && (yield* fs.exists(join(root, MANIFEST_PATH)))) {
      const manifest = yield* readJson(join(root, MANIFEST_PATH));
      const allowed = typeof manifest === "object" && manifest !== null && "allowedTopLevelFolders" in manifest ? manifest.allowedTopLevelFolders : [];
      if (!Array.isArray(allowed) || !allowed.includes(folder)) return yield* new Refused({ rule: "daedalus:init", message: `the workflow goes into ${folder}, which ${MANIFEST_PATH} does not allow; add it to allowedTopLevelFolders there first` });
    }
    if (!there) { yield* fs.writeText(join(root, WORKFLOW), workflow(install)); made.push(WORKFLOW); }
  }
  const git = (...args: readonly string[]) => runProcess({ feature: "daedalus.init", command: "git", args, cwd: root });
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
    const folders = [...new Set([...tracked, "docs", ".daedalus", ...(onGitHub ? [".github"] : [])])].sort();
    yield* make(MANIFEST_PATH, `${JSON.stringify({ owner, daedalusVersion: pkg.version, repo, canonicalUrl: owner === "" ? "" : `https://github.com/${owner}/${repo}`, visibility: "private", packages: [], allowedTopLevelFolders: folders }, null, 2)}\n`);
  }
  return made;
});
