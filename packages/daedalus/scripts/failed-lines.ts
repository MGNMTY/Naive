// What to show of a check that failed. A check that says what is wrong in its own words, without the word FAIL, is still shown.

const PASSED = /^\s*((pass|warn|ok)\b|# Subtest)/, NAMED = /FAIL|✗|error|Error|not /;

/** At most `most` lines of what a failed check printed: what it says beside its passes, and where that is too long the lines that name a failure. Pure. */
export function failedLines(output: string, most: number): string[] {
  const all = output.trimEnd().split("\n").filter((l) => l.trim() !== ""), rest = all.filter((l) => !PASSED.test(l));
  if (rest.length === 0) return all.slice(-most);
  if (rest.length <= most) return rest;
  const named = rest.filter((l) => NAMED.test(l));
  return named.length > 0 ? named.slice(0, most) : rest.slice(-most);
}
