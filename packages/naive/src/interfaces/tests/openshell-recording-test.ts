// Holds the stand-in for OpenShell and the script that runs a real one to what is recorded of both.
//
//   node packages/naive/src/interfaces/tests/openshell-recording-test.ts
//
// openshell-real.recording.md holds NVIDIA's own lines for each command, what the real command line answered to the six
// commands the bridge used to send, and what openshell-real.ts printed over a real gateway. This compares files. It
// starts no OpenShell, so it says the recording and the code agree, and not that the run took place.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DOCS, DOCUMENTED, undocumented } from "../../engine/agents/openshell-for-tests.ts";

const at = (name: string): string => readFileSync(fileURLToPath(new URL(name, import.meta.url)), "utf8");
const recording = at("./openshell-real.recording.md");
let failed = 0;
const same = (name: string, wrong: readonly string[]): void => { console.log(`${wrong.length ? "FAIL" : "pass"}  ${name}${wrong.length ? `\n      ${wrong.join("\n      ")}` : ""}`); if (wrong.length) failed++; };
/** The lines of each fenced block under a heading. */
const blocksUnder = (heading: string): string[][] => {
  const [, after = ""] = recording.split(`\n${heading}\n`), [section = ""] = after.split("\n## ");
  return [...section.matchAll(/```text\n([\s\S]*?)\n```/g)].map((m) => m[1]!.split("\n"));
};

// A page's name starts its block at the margin. A line under it that is no command belongs to the command above it.
const pages = new Map<string, string[]>();
let page = "";
for (const line of blocksUnder("## What NVIDIA's pages say")[0] ?? []) {
  if (!line.startsWith(" ")) { page = line; pages.set(page, []); continue; }
  const commands = pages.get(page) ?? [];
  if (line.trim().startsWith("openshell ")) commands.push(line.trim()); else commands.push(`${commands.pop() ?? ""} ${line.trim()}`);
}
const has = (from: string, command: string, flag = ""): boolean => (pages.get(from) ?? []).some((line) => line.startsWith(`openshell ${command} `) && (!flag || line.split(/[\s`]+/).includes(flag)));
same("each command and flag the stand-in takes is in a line copied from the page it names",
  Object.entries(DOCUMENTED).flatMap(([command, known]) => [
    ...(has(known.page, command) ? [] : [`${known.page} has no line for openshell ${command}`]),
    ...Object.entries(known.flags).filter(([flag, f]) => !has(f.page, command, flag)).map(([flag, f]) => `${f.page} has no line for openshell ${command} ${flag}`),
  ]));
same("the pages are the ones of the version the stand-in is held to", recording.includes(`\`${DOCS}/\``) ? [] : [DOCS]);

const [refusals = []] = blocksUnder("## Other commands sent to the same gateway");
const sent = refusals.filter((line) => line.startsWith("$ openshell ")).map((line, i) => ({ command: line.slice("$ openshell ".length), answer: refusals[i * 2 + 1] ?? "" }));
same("the real command line refused each of the six commands the bridge used to send, and the stand-in refuses it too",
  sent.length === 6 ? sent.filter((s) => !s.answer.startsWith("error: ") || undocumented(s.command.split(" ")) === null).map((s) => `${s.command}: ${s.answer}`) : [`${sent.length} commands are recorded, not 6`]);

const asks = [...at("./openshell-real.ts").matchAll(/expect\("([^"]+)", (?!false)/g)].map((m) => m[1]!);
const printed = recording.split("\n").filter((line) => line.startsWith("pass  ")).map((line) => line.slice("pass  ".length));
same("the recorded run printed a pass for each check of openshell-real.ts, in its order, and nothing failed",
  [...asks.filter((name, i) => printed[i] !== name), ...printed.slice(asks.length), ...recording.split("\n").filter((line) => line.startsWith("FAIL")), ...(asks.length ? [] : ["openshell-real.ts has no check"])]);

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("all passed");
