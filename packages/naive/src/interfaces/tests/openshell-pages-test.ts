// Holds the stand-in for OpenShell to NVIDIA's pages.
//
//   node packages/naive/src/interfaces/tests/openshell-pages-test.ts          opens the pages when this change touches them
//   node packages/naive/src/interfaces/tests/openshell-pages-test.ts --open   opens them whatever changed
//
// openshell-pages.txt holds the lines of the pages that show each command and flag. Every run compares the stand-in
// with those lines. A pull request that changes the lines, the stand-in or this test also opens the pages and looks for
// each line. The merge queue and main open nothing, so a site that is down turns no other change red
// (check-document-sources.ts works the same way, and its opener is used here).
//
// It starts no OpenShell and says nothing about how a real one behaves.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { Opener, OpenerLive, wayOut } from "../../checks/check-document-sources.ts";
import { runPromise } from "../../core/effect/run.ts";
import { DOCS, DOCUMENTED } from "../../engine/agents/openshell-for-tests.ts";

const root = fileURLToPath(new URL("../../../../..", import.meta.url)), here = "packages/naive/src/interfaces/tests/";
const kept = readFileSync(`${root}${here}openshell-pages.txt`, "utf8");
let failed = 0;
const same = (name: string, wrong: readonly string[]): void => { console.log(`${wrong.length ? "FAIL" : "pass"}  ${name}${wrong.length ? `\n      ${wrong.join("\n      ")}` : ""}`); if (wrong.length) failed++; };
const [shown = [], old = []] = [...kept.matchAll(/```text\n([\s\S]*?)\n```/g)].map((m) => m[1]!.split("\n"));

// A page's name starts its block at the margin. A line under it that is no command belongs to the command above it.
const lines = new Map<string, string[]>(), commands = new Map<string, string[]>();
let page = "";
for (const line of shown) {
  if (!line.startsWith(" ")) { page = line; lines.set(page, []); commands.set(page, []); continue; }
  const text = line.trim(), all = commands.get(page) ?? [];
  lines.get(page)?.push(text);
  if (text.startsWith("openshell ")) all.push(text); else all.push(`${all.pop() ?? ""} ${text}`);
}
const has = (from: string, command: string, flag = ""): boolean => (commands.get(from) ?? []).some((line) => line.startsWith(`openshell ${command} `) && (!flag || line.split(/[\s`]+/).includes(flag)));
same("each command and flag the stand-in takes is in a line copied from the page it names",
  Object.entries(DOCUMENTED).flatMap(([command, known]) => [
    ...(has(known.page, command) ? [] : [`${known.page} has no line for openshell ${command}`]),
    ...Object.entries(known.flags).filter(([flag, f]) => !has(f.page, command, flag)).map(([flag, f]) => `${f.page} has no line for openshell ${command} ${flag}`),
  ]));
same("the pages are the ones of the version the stand-in is held to", kept.includes(`\`${DOCS}/\``) ? [] : [DOCS]);

/** What a page may not hold: an old command as it was sent, whatever stood in the place of its hash. */
const holds = (text: string, command: string): boolean => new RegExp(command.split(/ ?<hash> ?/).map((part) => part.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[^\\n]* ")).test(text);
same("the six old commands are named, and the search for one finds it where it stands",
  [...(old.length === 6 ? [] : [`${old.length} are named`]), ...old.filter((c) => !holds(`openshell ${c.replace("<hash>", "3f2a")} s`, c.replace(/^openshell /, "")))]);

const git = (...args: string[]) => spawnSync("git", args, { cwd: root, encoding: "utf8" });
const landing = process.env.GITHUB_EVENT_NAME !== undefined && process.env.GITHUB_EVENT_NAME !== "pull_request";
const base = git("merge-base", "origin/main", "HEAD").stdout.trim();
const touched = base !== "" && git("diff", "--quiet", base, "--", `${here}openshell-pages.txt`, `${here}openshell-pages-test.ts`, "packages/naive/src/engine/agents/openshell-for-tests.ts").status !== 0;
if (process.argv.includes("--open") || (touched && !landing)) {
  // Node's own fetch goes past a machine's proxy unless it is told not to, and it reads that only when it starts.
  if (wayOut(process.env, process.allowedNodeEnvironmentFlags.has("--use-env-proxy")) === "restart") process.exit(spawnSync(process.execPath, process.argv.slice(1), { env: { ...process.env, NODE_USE_ENV_PROXY: "1" }, stdio: "inherit" }).status ?? 1);
  for (const [name, wanted] of lines) {
    const url = `${DOCS}/${name}.md`;
    const came = await runPromise(Effect.gen(function* () { return yield* (yield* Opener).open(url); }).pipe(Effect.provide(OpenerLive)));
    const text = came._tag === "Open" ? new TextDecoder().decode(came.bytes) : "";
    same(`${url} opens, holds the ${wanted.length} lines copied from it, and none of the six old commands`,
      came._tag !== "Open" ? [came.why] : [...wanted.filter((line) => !text.includes(line)).map((line) => `it does not hold: ${line}`), ...old.filter((c) => holds(text, c)).map((c) => `it holds: ${c}`)]);
    if (name === "policies/prover") same("the prover's page says nothing about a credential binding", came._tag !== "Open" ? [came.why] : /binding/i.test(text) ? ["it speaks of a binding"] : []);
  }
} else console.log(`note  the pages were not opened: ${landing ? "a pull request opened them before it got here" : "this change touches neither the lines nor the stand-in"}`);

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("all passed");
