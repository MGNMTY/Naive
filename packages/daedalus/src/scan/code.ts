// The code holds none of the weaknesses our own rules look for (EE-732, EE-795): Opengrep reads it by the rules of
// code-rules.ts, and each place it marks is a finding.
//
//   node packages/daedalus/src/scan/code.ts [--root <folder>] [--fix] [--findings]
//
// known-weaknesses.json lists the places that stood there when the rule began, each file with the rule, the number and the
// check that makes it safe. It may only shrink. --fix lowers it and never adds a line. Opengrep's own ways to pass over a
// line or a file, a `nosem` comment and a `.semgrepignore` file, are not obeyed, so that list is the only way to keep one.
//
// Which files: the TypeScript and JavaScript git tracks. Left out are tests, uses, fixtures and vendored sources, because
// nobody outside sends them anything, and a file that holds no word a rule could start from.
//
// What it does not prove: that no weakness is there. A value is followed inside one file and not into another, and a request
// is known by its type or by the names people give it. Which of the standard's patterns have no rule yet is patterns-owed.json.
import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { describe, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { listAt } from "../where.ts";
import { answer, rootIn, type Answer } from "./answer.ts";
import { CODE_RULES, config, WORTH_READING } from "./code-rules.ts";
import { beyond, listIn, lowerIn, type List } from "./known.ts";
import { seenIn, type Seen } from "./read.ts";
import { inFolder, OPENGREP, programIn, type Scanner } from "./scanners.ts";

export const LIST: List = {
  path: listAt("packages/daedalus/src/scan/known-weaknesses.json"),
  says: (kind) => `${CODE_RULES.find((r) => r.id === kind)?.says ?? "a weakness"} (${kind})`,
};

const CODE = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;
const NOT_THE_CODE = /^tools\/repos\/|(^|\/)test\.\w+$|[-.](test|spec|for-tests|for-uses|use)\.\w+$|\.d\.ts$|(^|\/)(tests?|__tests__|fixtures|corpus|node_modules)\//;
/** Whether a file is code of ours that someone outside can reach. Pure. */
export const isOurs = (file: string): boolean => CODE.test(file) && !NOT_THE_CODE.test(file);

/** What Opengrep marks in the code under `root` that git tracks. */
export const weaknessesIn = Effect.fn("daedalus.scan.code")(function* (root: string, scanner: Scanner = OPENGREP) {
  const fs = yield* Files;
  const git = yield* runProcess({ feature: "opengrep", command: "git", args: ["ls-files", "-z"], cwd: root });
  if (git.status !== 0) return yield* new CannotRun({ message: `opengrep: git ls-files: ${git.stderr.trim()}` });
  const io = (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `opengrep: ${describe(e)}`, cause: e });
  // A tracked file that is not there was deleted and not committed yet.
  const files = yield* Effect.filter(git.stdout.split("\0").filter(isOurs), (f) => fs.exists(join(root, f)).pipe(
    Effect.flatMap((there) => there ? fs.readText(join(root, f)) : Effect.succeed("")), Effect.map((text) => WORTH_READING.test(text)), Effect.mapError(io)), { concurrency: 16 });
  if (files.length === 0) return [];
  return yield* inFolder(Effect.fnUntraced(function* (folder: string) {
    const program = yield* programIn(scanner, folder), rules = join(folder, "rules.json"), report = join(folder, "report.sarif");
    yield* fs.writeText(rules, config()).pipe(Effect.mapError(io));
    const ran = yield* runProcess({ feature: "opengrep", command: program, cwd: root, args: ["scan", "--config", rules, `--sarif-output=${report}`, "--quiet", "--disable-nosem", "--semgrepignore-filename=.no-file-hides-anything", "--no-git-ignore", "--max-target-bytes=0", "--", ...files] });
    if (ran.status !== 0) return yield* new CannotRun({ message: `opengrep ended with ${String(ran.status)}: ${`${ran.stdout}\n${ran.stderr}`.trim().split("\n").slice(-3).join(" | ")}` });
    const seen = seenIn("opengrep", root, yield* fs.readText(report).pipe(Effect.mapError(io)));
    if (seen instanceof CannotRun) return yield* seen;
    // Opengrep writes the folder of the rules before a rule's name.
    return seen.map((s): Seen => ({ ...s, rule: s.rule.slice(s.rule.lastIndexOf(".") + 1) }));
  }));
});

/** The command: the findings, or with --fix the lowered list. */
export const program = Effect.fn("daedalus.scan.code.program")(function* (args: readonly string[], scanner: Scanner = OPENGREP) {
  const root = rootIn(args);
  const known = yield* listIn(root, LIST), seen = yield* weaknessesIn(root, scanner);
  if (args.includes("--fix")) return { text: yield* lowerIn(root, LIST, seen, known), code: 0 } satisfies Answer;
  return answer(args, beyond(LIST, seen, known), `none of the ${CODE_RULES.length} kinds of weakness we look for is in the code, save ${known.known.length} known line(s) with the check that makes each safe`);
});

if (import.meta.url === startedAs()) {
  await runMain(program(process.argv.slice(2)).pipe(Effect.map(({ text, code }) => {
    console.log(text);
    process.exitCode = code;
  })));
}
