// The rule that holds an open build's frozen acceptance tests in the green test list (D11), and the reader of the
// `node --test` output it judges. Pure: it imports nothing, so the root test runner and a test can both call it.
//
// An open build ships a skeleton and tests that fail until a builder fills it. Each skeleton body fails with the error
// `not built (<build>)`. A step that runs those tests holds only while that thrown error is the one reason every
// failing test failed. A failed assertion is a different failure: it means a body returned something, and it was wrong.

/** One test that failed: its name, and what the failure says. */
export interface Failure {
  readonly name: string;
  readonly message: string;
}

/** What one run of a test file came to: the tests that failed, and whether the run itself broke. */
export interface TestRun {
  readonly failures: readonly Failure[];
  readonly crashed: boolean;
}

/** The message a skeleton body of this build fails with until the build fills it. */
export const notBuiltMessage = (build: string): string => `not built (${build})`;

/**
 * Whether a run of an open build's acceptance tests holds its step. It holds when the run did not crash and every
 * failing test failed with exactly the build's not-built message, which only the skeleton's thrown error gives: a
 * failed assertion carries its error's name in front (`readTap`), so no assertion message can stand in for it. A run
 * where every test passes holds too, which is the build finished. One failure of any other kind, or a crash, is red.
 */
export const owedByBuild = (build: string) => (result: TestRun): boolean =>
  !result.crashed && result.failures.every((f) => f.message === notBuiltMessage(build));

const unquote = (s: string): string => {
  const t = s.trim();
  return t.length >= 2 && t.startsWith("'") && t.endsWith("'") ? t.slice(1, -1).replace(/''/g, "'") : t;
};

/** The value of one key of a failed test's detail block: the rest of its line, or the indented lines under `|-`. */
const field = (block: readonly string[], key: string): string | null => {
  const at = block.findIndex((l) => l.startsWith(`  ${key}:`));
  if (at < 0) return null;
  const rest = block[at]!.slice(key.length + 3).trim();
  if (rest !== "|-") return unquote(rest);
  const lines: string[] = [];
  for (const l of block.slice(at + 1)) {
    if (l !== "" && !l.startsWith("    ")) break;
    lines.push(l.slice(4));
  }
  return lines.join("\n").trimEnd();
};

const count = (tap: string, what: string): number | null => {
  const m = new RegExp(`^# ${what} (\\d+)$`, "m").exec(tap);
  return m ? Number(m[1]) : null;
};

/**
 * Reads the TAP that `node --test` prints into a TestRun.
 *
 * A failure's message is the thrown error's message alone when a plain or tagged error was thrown. When the error has
 * a name of its own, as a failed assertion does (`AssertionError`), the message is `<name>: <message>`, the way the
 * error prints. So a test that asserts with the words of the not-built message still does not read as not built.
 *
 * The run crashed when the output has no closing counts, when the failures read differ from the count it states, when
 * a test was cancelled, when a test failed for a reason other than its own code throwing (a timeout, a failed hook, a
 * failed subtest), or when the runner says anything outside a test, which is how it reports an error thrown after the
 * tests ended. A file that does not load is one failing test named after the file, saying `test failed`, so it is
 * red by its message.
 */
export const readTap = (tap: string): TestRun => {
  const lines = tap.split(/\r?\n/);
  const failures: Failure[] = [];
  let odd = false;
  lines.forEach((line, i) => {
    const m = /^not ok \d+ - (.*)$/.exec(line);
    if (!m) return;
    const end = lines.findIndex((l, j) => j > i && l === "  ...");
    const block = lines[i + 1] === "  ---" && end > i ? lines.slice(i + 2, end) : [];
    const error = field(block, "error"), name = field(block, "name");
    if (error === null || field(block, "failureType") !== "testCodeFailure") odd = true;
    failures.push({ name: m[1]!.replace(/ # .*$/, ""), message: name === null ? error ?? "" : `${name}: ${error ?? ""}` });
  });
  const said = lines.some((l) => l.startsWith("# ") && !/^# (Subtest: |(tests|suites|pass|fail|cancelled|skipped|todo|duration_ms) [\d.]+$)/.test(l));
  const fail = count(tap, "fail"), cancelled = count(tap, "cancelled");
  return { failures, crashed: odd || said || fail === null || cancelled === null || cancelled > 0 || fail !== failures.length };
};

/** The matcher a step of the root test runner takes: the step's standard output, read as TAP and judged by `owedByBuild`. */
export const owedByBuildTap = (build: string) => (tap: string): boolean => owedByBuild(build)(readTap(tap));
