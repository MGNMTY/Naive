// What git shows of one build (EE-789): the code its commits change, who uses that code, what describes it, which rules
// have no test, what is still a stub, who built it, and the digest of each text somebody may judge. The facts are read at
// the head of the change. Nothing is written.
import { createHash } from "node:crypto";
import { dirname, posix } from "node:path";
import { Effect } from "effect";
import type { BuildRecord } from "../../scripts/preflight.ts";
import { BUILD_DIRS } from "../builds.ts";
import type { JudgedItem } from "./build-things.ts";
import type { Evidence } from "./facts.ts";
import { out, run } from "./state.ts";

const lines = (text: string): string[] => text.split("\n").filter((l) => l !== "");
const digest = (...texts: readonly string[]): string => createHash("sha256").update(JSON.stringify(texts)).digest("hex").slice(0, 16);

/** Code that ships: a TypeScript or JavaScript file that is no test, design, use or fixture. Pure. */
export const isPart = (file: string): boolean => /\.(?:ts|tsx|mjs)$/.test(file) && !/(?:-test|\.design|\.use)\.(?:ts|tsx|mjs)$/.test(file) && !/(?:^|\/)(?:test|fixtures)\//.test(file) && file !== "test.ts";

/** The folders above a file, the nearest first, down to one inside a package. Pure. */
export const foldersOf = (file: string): string[] => {
  const found: string[] = [];
  for (let dir = dirname(file); dir.split("/").length >= 2; dir = dirname(dir)) found.push(dir);
  return found;
};

/** Whether a page names a file, or a folder by itself or by its README. Naming one file of a folder does not name the folder. Pure. */
export const names = (page: string, path: string): boolean => {
  // A check or a command is also named by its file's name alone, when that is no ordinary word.
  const bare = /\/([a-z0-9]+(?:-[a-z0-9]+)+)\.\w+$/.exec(path)?.[1];
  return (bare !== undefined && new RegExp(`(?<![\\w/-])${bare}(?![\\w/-])`).test(page)) || new RegExp(`${path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:/README\\.md|/)?(?![\\w/-]|\\.\\w)`).test(page);
};

/** The files that import one of `targets` and are none of them, from lines of `file:import text`. Pure. */
export const importersOf = (found: readonly string[], targets: readonly string[]): string[] => {
  const wanted = new Set(targets), users = new Set<string>();
  for (const line of found) {
    const m = /^([^:]+):.*?["'](\.{1,2}\/[^"']+)["']/.exec(line);
    if (m && !wanted.has(m[1]!) && wanted.has(posix.join(dirname(m[1]!), m[2]!))) users.add(m[1]!);
  }
  return [...users].filter(isPart).sort();
};

/** Everything git shows of one build of a change. `agreed` is the digest of its specification, or null when it has none. `uses` are the declared uses between views, from the view to the one it uses. */
export const evidenceOf = Effect.fn("essence.evidence")(function* (root: string, change: { readonly base: string; readonly head: string; readonly alone: boolean }, record: BuildRecord, agreed: string | null, about: string | null, uses: readonly { readonly from: string; readonly to: string }[]) {
  const { base, head } = change;
  const text = (path: string) => run(root, "git", ["show", `${head}:${path}`]).pipe(Effect.map((r) => (r.status === 0 ? r.stdout : null)));
  // git grep ends with 1 when nothing matches, which is an answer.
  const grep = (...args: readonly string[]) => run(root, "git", ["grep", ...args]).pipe(Effect.map((r) => lines(r.stdout).map((l) => l.replace(`${head}:`, ""))));

  const claimed = lines(yield* out(root, "git", ["log", "--no-merges", "--extended-regexp", `--grep=^Claim: ${record.id} `, "--name-only", "--format=", `${base}..${head}`]));
  const whole = lines(yield* out(root, "git", ["diff", "--name-only", "--diff-filter=d", `${base}...${head}`]));
  // A change with one build is that build's, whether or not its commits name it.
  const changes = (change.alone ? whole : whole.filter((f) => claimed.includes(f))).filter(isPart);
  const trailers = lines(yield* out(root, "git", ["log", "--no-merges", "--extended-regexp", `--grep=^Claim: ${record.id} `, "--format=%(trailers:key=Claim,valueonly)", `${base}..${head}`]));
  const builders = [...new Set(trailers.flatMap((t) => { const [id, agent] = t.split(" "); return id === record.id && agent !== undefined ? [agent] : []; }))];

  const tree = new Set(lines(yield* out(root, "git", ["ls-tree", "-r", "--name-only", head])));
  const views: string[] = [];
  for (const id of record.realizes) {
    const folder = id.includes("/") ? `docs/master/${id}` : [...tree].find((f) => new RegExp(`^docs/master/${id.replaceAll(".", "-")}-[^/]+/README\\.md$`).test(f))?.replace(/\/README\.md$/, "");
    for (const page of folder === undefined ? [] : [...tree].filter((f) => dirname(f) === folder && f.endsWith(".md"))) views.push((yield* text(page)) ?? "");
  }
  const design = record.design === undefined ? null : yield* text(record.design);
  // A README describes a part when it names it by its path from where the README stands, or by its folder and name.
  const readmes = new Map<string, string>(), describing = new Set<string>(), undescribed: string[] = [];
  for (const file of changes) {
    const near = [...tree].filter((f) => f.endsWith("/README.md") && f.startsWith(`${foldersOf(file).at(-1) ?? dirname(file)}/`));
    for (const f of near) if (!readmes.has(f)) readmes.set(f, (yield* text(f)) ?? "");
    const found = near.filter((f) => (file.startsWith(`${dirname(f)}/`) && readmes.get(f)!.includes(file.slice(dirname(f).length + 1))) || readmes.get(f)!.includes(file.split("/").slice(-2).join("/")));
    for (const f of found) describing.add(f);
    if (found.length === 0 && !(design?.includes(posix.basename(file)) ?? false)) undescribed.push(file);
  }
  const added = new Set(lines(yield* out(root, "git", ["diff", "--name-only", "--diff-filter=A", `${base}...${head}`])));
  const imports = changes.length === 0 ? [] : yield* grep("-E", "(from|import\\() ?[\"']\\.{1,2}/", head, "--", "*.ts", "*.tsx", "*.mjs");
  const stubs = new Set<string>();
  for (const line of yield* grep("-F", `not built (${record.id})`, head, "--", "*.ts", "*.mjs")) {
    const file = line.slice(0, line.indexOf(":")), name = /export const (\w+) =/.exec(line)?.[1];
    if (!isPart(file)) continue;
    // A failure with a name is a stub where code fails with it: here, or in code that imports it from here. A locked test
    // may still import one that no body uses.
    const users = name === undefined ? [] : yield* grep("-w", name, head, "--", file, ...importersOf(imports, [file]));
    if (name === undefined || users.length > 1) stubs.add(file);
  }
  const judgedText = digest(agreed ?? "", about ?? "");
  return {
    shown: {
      changes, undescribed,
      unnamed: changes.filter((f) => added.has(f) && !(design?.includes(posix.basename(f)) ?? false) && ![f, ...foldersOf(f).filter((d) => d.split("/").length >= 3)].some((name) => views.some((v) => names(v, name)))),
      neededBy: importersOf(imports, changes),
      reaches: [...new Set(uses.filter((u) => record.realizes.includes(u.to) && !record.realizes.includes(u.from)).map((u) => u.from))].sort(),
      untested: (record.spec?.edge_cases ?? []).filter((c) => !tree.has(c.test)).map((c) => c.case),
      stubs: [...stubs], records: BUILD_DIRS.filter((dir) => tree.has(`${dir}/${record.id}.json`)).length,
    },
    builders,
    digests: {
      "The Requirement Item is justified as necessary and achievable.": judgedText,
      "The Requirement Item is described clearly, concisely, and consistently.": judgedText,
      "The Requirement Item does not specify a design or solution.": judgedText,
      "It has been specified how other Software System Elements should interact with the Software System Element.": digest(...[...describing].sort().map((f) => readmes.get(f)!), design ?? ""),
    } satisfies Record<JudgedItem, string>,
  } satisfies Evidence;
});
