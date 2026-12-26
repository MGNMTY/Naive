// An open build's frozen acceptance tests in the root test list (D11). A skeleton's bodies fail with one error whose
// message is `not built (<build>)`, and its acceptance tests fail by that thrown error until a builder fills the
// bodies. `owedByBuild` says whether one run of the tests is that and nothing else:
//
//   every test passes                                      holds: the build is done
//   every failing test failed by the thrown not-built error holds: the behaviour is still owed
//   any test failed any other way (an assertion, a throw)   red: a body answers, and answers wrongly
//   the file did not run to its end                          red: a crash is never "not built"
//
// The words alone are not enough. An assertion that fails is never owed, whatever its message says, so a wrong body
// cannot stay green by failing an assertion whose message holds the phrase. `readTap` reads the run from the TAP
// that `node --test` prints, and names an assertion as one. Pure, and it imports nothing.
//
//   node --test packages/daedalus/src/testing/owed-by-build-test.ts

/** One test that failed: its name, and the message of what it failed with. An assertion's message starts `AssertionError: `. */
export type Failure = { readonly name: string; readonly message: string };

/** One run of a test file: the tests that failed, and whether the file did not run to its end. */
export type Run = { readonly failures: readonly Failure[]; readonly crashed: boolean };

/** The message a skeleton body of a build fails with, and the only failure that is owed. */
export const notBuilt = (build: string): string => `not built (${build})`;

/**
 * Whether a run of an open build's acceptance tests holds: nothing crashed, and every test that failed did so by the
 * thrown not-built error of this build, message for message. No failure at all holds too. Pure.
 */
export const owedByBuild = (build: string) => (result: { readonly failures: readonly { readonly name: string; readonly message: string }[]; readonly crashed: boolean }): boolean =>
  !result.crashed && result.failures.every((f) => f.message === notBuilt(build));

const unquoted = (v: string): string => (/^'.*'$/s.test(v) ? v.slice(1, -1).replaceAll("''", "'") : v);

/** The fields of the YAML block under one `not ok` line whose own indent is `indent`. A `|-` value keeps its lines. */
const fieldsOf = (lines: readonly string[], from: number, indent: string): Readonly<Record<string, string>> => {
  const out: Record<string, string> = {};
  if (lines[from] !== `${indent}  ---`) return out;
  const key = new RegExp(`^${indent}  ([A-Za-z_]+): ?(.*)$`);
  for (let i = from + 1; i < lines.length && lines[i] !== `${indent}  ...`; i++) {
    const m = key.exec(lines[i] ?? "");
    if (!m) continue;
    const [, name = "", value = ""] = m;
    if (!/^[|>]/.test(value)) { out[name] = unquoted(value); continue; }
    const block: string[] = [];
    while (i + 1 < lines.length && (lines[i + 1] === "" || (lines[i + 1] ?? "").startsWith(`${indent}    `))) block.push((lines[++i] ?? "").slice(indent.length + 4));
    out[name] = block.join("\n").trim();
  }
  return out;
};

const count = (tap: string, what: string): number | null => {
  const m = new RegExp(`^# ${what} (\\d+)$`, "m").exec(tap);
  return m ? Number(m[1]) : null;
};

/**
 * One run of `node --test`, read from its TAP. A failure is every `not ok` line at any depth but a parent that failed
 * only because a test inside it did, which is listed itself. The message is the error's own text, and an assertion's
 * is given the prefix `AssertionError: `, so no assertion can read as a thrown error.
 *
 * Crashed is any of: no summary at the end, no test at all (node then lists the file itself as one passing test,
 * named by its path), a cancelled test, a test file whose process ended with
 * an exit code (an import that fails, `process.exit`), an error the runner caught outside every test and printed as
 * `# Error: ` (a throw beside the tests), or a count of failed tests with no failure to show for it. Pure.
 */
export const readTap = (tap: string): Run => {
  const lines = tap.split("\n");
  const failures: Failure[] = [];
  let exited = false;
  for (let i = 0; i < lines.length; i++) {
    const m = /^( *)not ok \d+ - (.*)$/.exec(lines[i] ?? "");
    if (!m) continue;
    const [, indent = "", name = ""] = m;
    if (/ # (TODO|SKIP)\b/i.test(name)) continue;
    const f = fieldsOf(lines, i + 1, indent);
    if ("exitCode" in f) exited = true;
    if (f["failureType"] === "subtestsFailed") continue;
    const text = f["error"] ?? "";
    failures.push({ name, message: f["code"] === "ERR_ASSERTION" || f["name"] === "AssertionError" ? `AssertionError: ${text}` : text });
  }
  const tests = count(tap, "tests");
  const failed = count(tap, "fail");
  const cancelled = count(tap, "cancelled");
  const empty = /^ok \d+ - (?:\/|[A-Za-z]:\\).*\.[cm]?[jt]s$/m.test(tap);
  const crashed = exited || empty || /^# Error: /m.test(tap) || tests === null || failed === null || tests === 0 || (cancelled ?? 0) > 0 || (failed > 0 && failures.length === 0);
  return { failures, crashed };
};

/** The same answer for a step of the root test list, whose check is handed what `node --test` printed. */
export const owedInTap = (build: string) => (tap: string): boolean => owedByBuild(build)(readTap(tap));
