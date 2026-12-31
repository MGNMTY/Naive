// No password or key stands in the repository's files (EE-729): Gitleaks reads them, and each place it marks is a finding.
//
//   node packages/daedalus/src/scan/secrets.ts [--root <folder>] [--fix] [--findings]
//
// A finding names the file, the line and the kind of key, and never the key. Gitleaks is started with its redaction on,
// and its words are not read (read.ts). Files named `.env` are not opened, and neither are the vendored sources.
//
// Gitleaks passes over some files by their name alone, lock files and pictures among them. Those are copied to names of
// their own and read there, so that a key in one is a finding too.
//
// known-secrets.json lists what stood there when the rule began: made-up keys of tests and examples, each file with the
// kind, the number and why it is no key. It may only shrink. --fix lowers it and never adds a line. A real key never goes
// on it: the key is replaced where it was given out, because old versions of the file still hold it.
//
// A comment that tells Gitleaks to pass over a line is not obeyed, so that list is the only way to keep one.
//
// What it does not prove: that no key was ever committed. It reads the files as they are now, not their old versions. A key
// inside something packed, such as a Word file or the drawn part of a picture, is not seen either.
import { join } from "node:path";
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import type { Found } from "../../../effect-base/src/findings.ts";
import { Files, writeJson } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { describe, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { listAt } from "../where.ts";
import { answer, rootIn, type Answer } from "./answer.ts";
import { seenIn, type Seen } from "./read.ts";
import { GITLEAKS, inFolder, programIn, type Scanner } from "./scanners.ts";

export const KNOWN = listAt("packages/daedalus/src/scan/known-secrets.json");

/** The file Gitleaks itself reads to pass over places. */
const IGNORES = ".gitleaksignore";

const Line = Schema.Struct({ file: Schema.String, kind: Schema.String, count: Schema.Number.check(Schema.isInt(), Schema.isGreaterThan(0)), why: Schema.String.check(Schema.isMinLength(10)) });
export const Known = Schema.Struct({ says: Schema.String, known: Schema.Array(Line) });
export type Known = typeof Known.Type;

const NOT_OPENED = [String.raw`(^|/)\.env[^/]*$`, "(^|/)node_modules(/|$)", String.raw`(^|/)\.git(/|$)`, "(^|/)tools/repos(/|$)"];

/** Gitleaks's own rules, and the paths it leaves unopened. A folder is named without a slash after it, or Gitleaks would still walk through it. */
export const CONFIG = `[extend]
useDefault = true

[[allowlists]]
description = "Not opened: environment files, installed packages, git's own folder and vendored sources"
paths = [${NOT_OPENED.map((path) => `'''${path}'''`).join(", ")}]
`;

/** The names Gitleaks's own settings pass over, in the pinned version. They move with the version. */
const PASSED_OVER = [
  String.raw`gitleaks\.toml`, String.raw`verification-metadata\.xml`, "Database.refactorlog",
  String.raw`\.(bmp|gif|jpe?g|png|svg|tiff?|eot|[ot]tf|woff2?|docx?|xlsx?|pdf|bin|socket|vsidx|v2|suo|wsuo|.?dll|pdb|exe|gltf|gem)$`,
  String.raw`go\.(mod|sum|work(\.sum)?)$`,
  String.raw`(^|/)(gradlew(\.bat)?|gradle\.lockfile|mvnw(\.cmd)?|\.mvn/wrapper/MavenWrapperDownloader\.java|javascript\.json)$`,
  String.raw`(^|/)(deno\.lock|npm-shrinkwrap\.json|package-lock\.json|pnpm-lock\.yaml|yarn\.lock|(Pipfile|poetry)\.lock)$`,
  String.raw`(^|/)(angular|bootstrap|jquery(-?ui)?|plotly|swagger-?ui)[a-z0-9.-]*\.js(\.map)?$`,
  String.raw`(^|/)vendor/(modules\.txt$|(github\.com|golang\.org/x|google\.golang\.org|gopkg\.in|istio\.io|k8s\.io|sigs\.k8s\.io|bundle|ruby)(/|$))`,
  String.raw`(^|/)(bower_components|(v?env|virtualenv)/lib(64)?|lib(64)?/python[23](\.\d+)+|python/[23](\.\d+)+/lib(64)?|[a-z0-9_.]+-[0-9.]+\.dist-info)(/|$)`,
].map((name) => new RegExp(name, "i"));

/** Whether Gitleaks passes over a file for its name, though the scan has to read it. Pure. */
export const passedOver = (file: string): boolean => PASSED_OVER.some((name) => name.test(file)) && !NOT_OPENED.some((path) => new RegExp(path).test(file));

/** The findings: each place that `known` does not account for, and each line of `known` that counts more than is there. Pure. */
export function problems(seen: readonly Seen[], known: Known): Found[] {
  const at = (file: string, kind: string) => seen.filter((s) => s.file === file && s.rule === kind);
  const kinds = [...new Map(seen.map((s) => [`${s.file}\n${s.rule}`, s])).values()];
  const out: Found[] = [];
  for (const { file, rule } of kinds) {
    const allowed = known.known.find((k) => k.file === file && k.kind === rule)?.count ?? 0;
    const here = at(file, rule);
    if (here.length <= allowed) continue;
    for (const s of here) {
      out.push({ file, ...(s.line === undefined ? {} : { line: s.line }), message: `looks like a key or password (${rule}); take it out and replace it where it was given out${allowed === 0 ? "" : `, or say which of the ${here.length} here is new: ${KNOWN} knows ${allowed}`}` });
    }
  }
  for (const k of known.known) {
    const here = at(k.file, k.kind).length;
    if (here < k.count) out.push({ message: `${KNOWN} knows ${k.count} of ${k.kind} in ${k.file} and ${here === 0 ? "none is" : `${here} are`} there; lower it (--fix does it)` });
  }
  return out;
}

/** The list lowered to what is there. It never gains a line and no count rises. Pure. */
export const lowered = (seen: readonly Seen[], known: Known): Known => ({
  ...known,
  known: known.known.flatMap((k) => {
    const here = seen.filter((s) => s.file === k.file && s.rule === k.kind).length;
    return here === 0 ? [] : [{ ...k, count: Math.min(k.count, here) }];
  }),
});

/** The list of a repository, empty where it has none. */
export const knownIn = Effect.fn("daedalus.scan.known")(function* (root: string) {
  const fs = yield* Files;
  if (!(yield* fs.exists(join(root, KNOWN)))) return { says: "", known: [] } satisfies Known;
  const text = yield* fs.readText(join(root, KNOWN)).pipe(Effect.mapError((e) => new CannotRun({ message: `${KNOWN}: ${describe(e)}`, cause: e })));
  return yield* Schema.decodeUnknownEffect(Schema.fromJsonString(Known))(text).pipe(Effect.mapError((cause) => new CannotRun({ message: `${KNOWN} does not have the list's shape: ${cause.message}`, cause })));
});

/** What Gitleaks marks in the files under `root` that git tracks. */
export const secretsIn = Effect.fn("daedalus.scan.secrets")(function* (root: string, scanner: Scanner = GITLEAKS) {
  const fs = yield* Files;
  const git = yield* runProcess({ feature: "gitleaks", command: "git", args: ["ls-files", "-s", "-z"], cwd: root });
  if (git.status !== 0) return yield* new CannotRun({ message: `gitleaks: git ls-files: ${git.stderr.trim()}` });
  // One line for each file: its mode, its hash, its stage and, after a tab, its name.
  const lines = git.stdout.split("\0").filter((f) => f !== "").map((l) => ({ plain: l.startsWith("100"), file: l.slice(l.indexOf("\t") + 1) }));
  const tracked = new Set(lines.map((l) => l.file));
  if (tracked.size === 0) return [];
  // Gitleaks would pass over what this file names, and nobody would see it. known-secrets.json is the one list.
  if (tracked.has(IGNORES)) return yield* new CannotRun({ message: `gitleaks: ${IGNORES} hides places from the scan; list them in ${KNOWN} and take it out` });
  return yield* inFolder(Effect.fnUntraced(function* (folder: string) {
    const io = (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `gitleaks: ${describe(e)}`, cause: e });
    const program = yield* programIn(scanner, folder);
    const config = join(folder, "gitleaks.toml"), copies = join(folder, "copies");
    yield* fs.writeText(config, CONFIG).pipe(Effect.mapError(io));
    const marks = Effect.fnUntraced(function* (where: string, report: string) {
      const ran = yield* runProcess({ feature: "gitleaks", command: program, cwd: where, args: ["dir", ".", "--config", config, "--redact=100", "--ignore-gitleaks-allow", "--no-banner", "--log-level", "error", "--exit-code", "3", "--report-format", "sarif", "--report-path", report] });
      // Its words are left out here too: they could name what it read.
      if (ran.status !== 0 && ran.status !== 3) return yield* new CannotRun({ message: `gitleaks ended with ${String(ran.status)}, so nothing is known of what it found` });
      const seen = seenIn("gitleaks", where, yield* fs.readText(report).pipe(Effect.mapError(io)));
      return seen instanceof CannotRun ? yield* seen : seen;
    });
    const seen = (yield* marks(root, join(folder, "report.sarif"))).filter((s) => tracked.has(s.file));
    // A link is not followed: it could lead to a file that is not to be opened.
    const again = new Map([...new Set(lines.filter((l) => l.plain && passedOver(l.file)).map((l) => l.file))].map((file, i) => [`${i}.txt`, file]));
    if (again.size === 0) return seen;
    yield* fs.makeDirectory(copies).pipe(Effect.mapError(io));
    yield* Effect.forEach(again, Effect.fnUntraced(function* ([copy, file]) {
      if (yield* fs.exists(join(root, file))) yield* fs.writeText(join(copies, copy), yield* fs.readBytes(join(root, file)));
    }), { concurrency: 8, discard: true }).pipe(Effect.mapError(io));
    const read = new Set(seen.map((s) => s.file));
    const more = (yield* marks(copies, join(folder, "copies.sarif"))).flatMap((s) => {
      const file = again.get(s.file);
      return file === undefined || read.has(file) ? [] : [{ ...s, file }];
    });
    return [...seen, ...more];
  }));
});

/** The command: the findings, or with --fix the lowered list. */
export const program = Effect.fn("daedalus.scan.secrets.program")(function* (args: readonly string[], scanner: Scanner = GITLEAKS) {
  const root = rootIn(args);
  const known = yield* knownIn(root), seen = yield* secretsIn(root, scanner);
  if (args.includes("--fix")) {
    const next = lowered(seen, known);
    if (JSON.stringify(next) !== JSON.stringify(known)) yield* writeJson(join(root, KNOWN), next);
    return { text: `${KNOWN} holds ${next.known.length} line(s)`, code: 0 } satisfies Answer;
  }
  return answer(args, problems(seen, known), `no key or password in the files, save ${known.known.length} known line(s) of made-up ones`);
});

if (import.meta.url === startedAs()) {
  await runMain(program(process.argv.slice(2)).pipe(Effect.map(({ text, code }) => {
    console.log(text);
    process.exitCode = code;
  })));
}
