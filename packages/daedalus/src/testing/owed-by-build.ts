// The rule that holds an open build's frozen acceptance tests in the green test list (D11), and the reader of the
// `node --test` output it judges. Pure: it imports nothing, so the root test runner and a test can both call it.
//
// An open build ships a skeleton and tests that fail until a builder fills it. Each skeleton body fails with the error
// `not built (<build>)`. `owedByBuild` says whether one run of those tests is that and nothing else:
//
//   every test passes                                        holds: the build is done
//   every failing test failed by the thrown not-built error  holds: the behaviour is still owed
//   any test failed any other way (an assertion, a throw)    red: a body answers, and answers wrongly
//   the run crashed                                          red: a crash is never "not built"
//
// The words alone are not enough. A failed assertion is never owed, whatever its message says, so a wrong body cannot
// stay green by failing an assertion whose message holds the phrase.
//
//   node packages/daedalus/src/testing/owed-by-build-test.ts

/** One test that failed: its name, and what the failure says. A failed assertion's message starts `AssertionError: `. */
export interface Failure {
  readonly name: string;
  readonly message: string;
}

/** What one run of a test file came to: the tests that failed, and whether the run itself broke. */
export interface TestRun {
  readonly failures: readonly Failure[];
  readonly crashed: boolean;
}

/** The message a skeleton body of this build fails with until the build fills it, and the only failure that is owed. */
export const notBuiltMessage = (build: string): string => `not built (${build})`;

/**
 * Whether a run of an open build's acceptance tests holds its step. It holds when the run did not crash and every
 * failing test failed with exactly the build's not-built message, which only the skeleton's thrown error gives: a
 * failed assertion carries its error's name in front (`readTap`), so no assertion message can stand in for it. A run
 * where every test passes holds too, which is the build finished. One failure of any other kind, or a crash, is red.
 */
export const owedByBuild = (build: string) => (result: TestRun): boolean =>
  !result.crashed && result.failures.every((f) => f.message === notBuiltMessage(build));

const unquote = (v: string): string => (/^'.*'$/s.test(v) ? v.slice(1, -1).replaceAll("''", "'") : v);

/** The fields of the detail block under one `not ok` line whose own indent is `indent`. A `|-` value keeps its lines. */
const fieldsOf = (lines: readonly string[], from: number, indent: string): Readonly<Record<string, string>> => {
  const out: Record<string, string> = {};
  if (lines[from] !== `${indent}  ---`) return out;
  const key = new RegExp(`^${indent}  ([A-Za-z_]+): ?(.*)$`);
  for (let i = from + 1; i < lines.length && lines[i] !== `${indent}  ...`; i++) {
    const m = key.exec(lines[i] ?? "");
    if (!m) continue;
    const [, name = "", value = ""] = m;
    if (!/^[|>]/.test(value)) { out[name] = unquote(value.trim()); continue; }
    const block: string[] = [];
    while (i + 1 < lines.length && (lines[i + 1] === "" || (lines[i + 1] ?? "").startsWith(`${indent}    `))) block.push((lines[++i] ?? "").slice(indent.length + 4));
    out[name] = block.join("\n").trim();
  }
  return out;
};

const count = (lines: readonly string[], what: string): number | null => {
  const at = `# ${what} `;
  const line = lines.find((l) => l.startsWith(at) && /^\d+$/.test(l.slice(at.length)));
  return line === undefined ? null : Number(line.slice(at.length));
};

/**
 * Reads the TAP that `node --test --test-reporter=tap` prints into a TestRun.
 *
 * A failure is every `not ok` line, at any depth. Its message is the thrown error's message alone when a plain or
 * tagged error was thrown. When the error has a name of its own, as a failed assertion does (`AssertionError`), the
 * message is `<name>: <message>`, the way the error prints, and an error with the code `ERR_ASSERTION` gets
 * `AssertionError: ` in front when it prints no name. So a test that asserts with the words of the not-built message
 * still does not read as not built.
 *
 * The run crashed when any of these is true:
 * - the output has no closing counts (`# tests`, `# fail`, `# cancelled`), which is output cut short or not TAP;
 * - it counts no test at all, or lists a passing test named as a script file is (`ok 1 - <path>.ts`), which is how
 *   node reports a file with no test in it;
 * - a test was cancelled;
 * - the failures read differ from the count it states;
 * - a failure has no error to read, or failed for a reason other than its own code throwing: a timeout, a failed
 *   hook, or a test or suite that failed because a test inside it did. An open build's acceptance tests are flat;
 * - a failure carries an exit code, which is a file whose process ended early (an import that fails, `process.exit`);
 * - a failing test is marked TODO or SKIP, which the counts would pass over;
 * - the runner says anything outside a test: any `# ` line that is not a test's heading or a closing count. That is
 *   how it reports an error thrown beside the tests or after they ended, and it is also what a test's own printing
 *   to standard output becomes, so an open build's acceptance tests print nothing.
 */
export const readTap = (tap: string): TestRun => {
  const lines = tap.split(/\r?\n/);
  const failures: Failure[] = [];
  let odd = false;
  lines.forEach((line, i) => {
    const m = /^( *)not ok \d+ - (.*)$/.exec(line);
    if (!m) return;
    const [, indent = "", name = ""] = m;
    const f = fieldsOf(lines, i + 1, indent);
    const error = f["error"];
    if (error === undefined || f["failureType"] !== "testCodeFailure" || "exitCode" in f || / # (TODO|SKIP)\b/i.test(name)) odd = true;
    const named = f["name"] ?? (f["code"] === "ERR_ASSERTION" ? "AssertionError" : undefined);
    failures.push({ name, message: named === undefined ? error ?? "" : `${named}: ${error ?? ""}` });
  });
  const said = lines.some((l) => l.startsWith("# ") && !/^# (Subtest: |(tests|suites|pass|fail|cancelled|skipped|todo|duration_ms) [\d.]+$)/.test(l));
  const empty = lines.some((l) => /^ok \d+ - .*\.[cm]?[jt]s$/.test(l));
  const tests = count(lines, "tests"), fail = count(lines, "fail"), cancelled = count(lines, "cancelled");
  return { failures, crashed: odd || said || empty || tests === null || tests === 0 || (cancelled ?? 1) > 0 || fail !== failures.length };
};

/** The matcher a step of the root test runner takes: the step's standard output, read as TAP and judged by `owedByBuild`. */
export const owedByBuildTap = (build: string) => (tap: string): boolean => owedByBuild(build)(readTap(tap));
