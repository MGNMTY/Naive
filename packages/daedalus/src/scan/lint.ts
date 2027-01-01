// The code keeps the rules its repository sets for ESLint (EE-730, EE-735): the repository's own ESLint reads it by the
// repository's own rules, and each error is a finding of its own.
//
//   node packages/daedalus/src/scan/lint.ts [--root <folder>] [--findings]
//
// ESLint writes SARIF 2.1.0 through Microsoft's formatter. Both are the repository's to install, so a repository without
// them is not asked. Warnings are left out, as `npm run lint` lets them pass, and so is a line the code excuses in place.
//
// The formatter puts a file ESLint can't read among the notices of the run and not among its results. That is a finding
// too: a log read for its results alone would call such a run clean.
import { join } from "node:path";
import { Effect, Option, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import type { Found } from "../../../effect-base/src/findings.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { describe, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { answer, rootIn } from "./answer.ts";
import { pathIn } from "./read.ts";
import { inFolder } from "./scanners.ts";

const Place = Schema.Struct({
  physicalLocation: Schema.Struct({
    artifactLocation: Schema.Struct({ uri: Schema.String }),
    region: Schema.optional(Schema.Struct({ startLine: Schema.optional(Schema.Number) })),
  }),
});
const Said = { message: Schema.Struct({ text: Schema.String }), level: Schema.optional(Schema.String), locations: Schema.optional(Schema.Array(Place)) };
const Log = Schema.fromJsonString(Schema.Struct({
  version: Schema.Literal("2.1.0"),
  runs: Schema.Array(Schema.Struct({
    results: Schema.optional(Schema.Array(Schema.Struct({ ...Said, ruleId: Schema.optional(Schema.String), suppressions: Schema.optional(Schema.Array(Schema.Unknown)) }))),
    invocations: Schema.optional(Schema.Array(Schema.Struct({ toolConfigurationNotifications: Schema.optional(Schema.Array(Schema.Struct(Said))) }))),
  })),
}));

/** The errors in a log of ESLint's, each with its file, its line and its rule, or undefined when the text is no such log. Pure. */
export const errorsIn = (root: string, text: string): readonly Found[] | undefined =>
  Option.getOrUndefined(Option.map(Schema.decodeUnknownOption(Log)(text), (log) => log.runs.flatMap((run) => {
    const unread = (run.invocations ?? []).flatMap((i) => i.toolConfigurationNotifications ?? []);
    const broken = (run.results ?? []).filter((r) => (r.suppressions ?? []).length === 0);
    return [...unread, ...broken].filter((r) => r.level === "error").map((r): Found => {
      const at = r.locations?.[0]?.physicalLocation, line = at?.region?.startLine;
      const words = r.message.text.replace(/\s+/g, " ").trim();
      return {
        message: "ruleId" in r && r.ruleId !== undefined ? `${words} (${r.ruleId})` : words,
        ...(at === undefined ? {} : { file: pathIn(root, at.artifactLocation.uri) }), ...(line === undefined || line < 1 ? {} : { line }),
      };
    });
  })));

/** What the ESLint installed in `root` refuses there. */
export const lintErrorsIn = Effect.fn("daedalus.scan.lint")(function* (root: string) {
  const fs = yield* Files;
  return yield* inFolder(Effect.fnUntraced(function* (folder: string) {
    const report = join(folder, "eslint.sarif");
    const ran = yield* runProcess({
      feature: "eslint", command: process.execPath, cwd: root,
      args: [join(root, "node_modules/eslint/bin/eslint.js"), ".", "--quiet", "--format", join(root, "node_modules/@microsoft/eslint-formatter-sarif/sarif.js"), "--output-file", report],
    });
    const stopped = (why: string) => new CannotRun({ message: `eslint ${why}: ${ran.stderr.trim().split("\n").filter((l) => l.trim() !== "").slice(0, 3).join(" | ")}` });
    // 0: no error. 1: errors. Anything else is ESLint failing to run.
    if (ran.status !== 0 && ran.status !== 1) return yield* stopped(`ended with ${String(ran.status)}`);
    const found = errorsIn(root, yield* fs.readText(report).pipe(Effect.mapError((e) => stopped(`wrote no report (${describe(e)})`))));
    if (found === undefined) return yield* stopped("did not write a SARIF 2.1.0 log, so nothing is known of what it found");
    if (ran.status === 1 && found.length === 0) return yield* stopped("refused the code and its report names no error");
    return found;
  }));
});

/** The command: the findings. */
export const program = Effect.fn("daedalus.scan.lint.program")(function* (args: readonly string[]) {
  return answer(args, yield* lintErrorsIn(rootIn(args)), "ESLint finds no error by the rules this repository sets");
});

if (import.meta.url === startedAs()) {
  await runMain(program(process.argv.slice(2)).pipe(Effect.map(({ text, code }) => {
    console.log(text);
    process.exitCode = code;
  })));
}
