// No package this repository installs has a known weakness (EE-729): OSV-Scanner compares its lock files with the public
// list of known weaknesses at osv.dev.
//
//   node packages/daedalus/src/scan/packages.ts [--root <folder>] [--findings]
//
// The names and versions of the packages go to osv.dev, and nothing else. The rule is advisory, because its answer can
// change with no change of ours: a weakness made public today would otherwise stop every pull request at once.
import { Effect } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import type { Found } from "../../../effect-base/src/findings.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { describe, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { join } from "node:path";
import { answer, rootIn } from "./answer.ts";
import { seenIn, type Seen } from "./read.ts";
import { inFolder, OSV_SCANNER, programIn, type Scanner } from "./scanners.ts";

/** The lock files of npm, pnpm, yarn and bun, each read by the pinned scanner. */
export const LOCKS = ["package-lock.json", "npm-shrinkwrap.json", "pnpm-lock.yaml", "yarn.lock", "bun.lock"] as const;

/** The scanner's own words for each weakness, with the lock file it stands in. Pure. */
export const weaknesses = (seen: readonly Seen[]): Found[] =>
  seen.map((s) => ({ file: s.file, message: `${s.rule}: ${s.words.replace(/\s+/g, " ").trim()}` }));

/** The known weaknesses of the packages `root` installs. Every lock file of LOCKS that git tracks is read, the vendored sources' left out. */
export const weakPackagesIn = Effect.fn("daedalus.scan.packages")(function* (root: string, scanner: Scanner = OSV_SCANNER) {
  const fs = yield* Files;
  const git = yield* runProcess({ feature: "osv-scanner", command: "git", args: ["ls-files", "--", ...LOCKS.flatMap((l) => [l, `*/${l}`])], cwd: root });
  if (git.status !== 0) return yield* new CannotRun({ message: `osv-scanner: git ls-files: ${git.stderr.trim()}` });
  const locks = git.stdout.split("\n").filter((f) => f !== "" && !f.startsWith("tools/repos/"));
  if (locks.length === 0) return [];
  return yield* inFolder(Effect.fnUntraced(function* (folder: string) {
    const program = yield* programIn(scanner, folder), report = join(folder, "report.sarif");
    const ran = yield* runProcess({ feature: "osv-scanner", command: program, cwd: root, args: ["scan", "source", ...locks.flatMap((l) => ["--lockfile", l]), "--format", "sarif", "--output-file", report] });
    // A lock file that names no package. The scanner writes no log then.
    if (ran.status === 128 && ran.stderr.includes("No package sources found")) return [];
    // 0: nothing found. 1: something found. Anything else is the scanner failing to run.
    if (ran.status !== 0 && ran.status !== 1) return yield* new CannotRun({ message: `osv-scanner ended with ${String(ran.status)}: ${ran.stderr.trim().split("\n").slice(-3).join(" | ")}` });
    const seen = seenIn("osv-scanner", root, yield* fs.readText(report).pipe(Effect.mapError((e) => new CannotRun({ message: `osv-scanner: ${describe(e)}`, cause: e }))));
    return seen instanceof CannotRun ? yield* seen : weaknesses(seen);
  }));
});

/** The command: the findings. */
export const program = Effect.fn("daedalus.scan.packages.program")(function* (args: readonly string[], scanner: Scanner = OSV_SCANNER) {
  return answer(args, yield* weakPackagesIn(rootIn(args), scanner), "no installed package has a known weakness");
});

if (import.meta.url === startedAs()) {
  await runMain(program(process.argv.slice(2)).pipe(Effect.map(({ text, code }) => {
    console.log(text);
    process.exitCode = code;
  })));
}
