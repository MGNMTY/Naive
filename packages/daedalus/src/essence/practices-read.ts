// Reads the pstack that is installed on this machine and says where it no longer matches the practices (EE-800).
import { Effect } from "effect";
import { Files } from "../../../effect-base/src/fs.ts";
import { said } from "./activities.ts";
import { METHOD, PRACTICES, PSTACK, type Method } from "./practices.ts";

const PLAYBOOKS = "skills/poteto-mode/playbooks";
const oneLine = (text: string): string => text.replace(/\s+/g, " ").trim();
const newest = (a: string, b: string): number => b.localeCompare(a, "en", { numeric: true });

/** The folder of the newest pstack a harness installed under `home`, or null. */
export const installedUnder = Effect.fn("essence.installedUnder")(function* (home: string) {
  const files = yield* Files, at = `${home.replace(/\/+$/, "")}/.claude/plugins/cache/cursor-plugins/pstack`;
  if (!(yield* files.isDirectory(at))) return null;
  const versions = (yield* files.list(at)).filter((name) => /^\d/.test(name)).sort(newest);
  return versions[0] === undefined ? null : `${at}/${versions[0]}`;
});

/** What the pstack in `folder` says otherwise than `method`, one line each. */
export const driftOf = Effect.fn("essence.driftOf")(function* (folder: string, method: Method = METHOD) {
  const files = yield* Files, lines: string[] = [], known = new Set(method.practices.map((p) => p.resource));
  if (!(yield* files.isDirectory(`${folder}/${PLAYBOOKS}`))) return [`${folder} holds no pstack: it has no ${PLAYBOOKS}`];
  for (const name of (yield* files.list(`${folder}/${PLAYBOOKS}`)).filter((n) => n.endsWith(".md")).sort())
    if (!known.has(`${PLAYBOOKS}/${name}`)) lines.push(`pstack has a playbook no practice describes: ${name}`);
  for (const p of method.practices) {
    const text = yield* files.readText(`${folder}/${p.resource}`).pipe(Effect.orElseSucceed(() => null));
    if (text === null) { lines.push(`${p.name}: its playbook is gone (${p.resource})`); continue; }
    for (const words of p.result) if (!oneLine(text).includes(oneLine(words))) lines.push(`${p.name}: its playbook does not say "${words}" any more`);
    if (p.result.length === 0 && text.includes("**Reply:**")) lines.push(`${p.name}: its playbook now says what it hands back, and the practice names nothing`);
  }
  return lines;
});

/** The method as a person reads it, with `all` every field of each practice. */
export const methodLines = (method: Method = METHOD, all = false): readonly string[] => [
  `${method.name}, on ${method.baseKernel.name}`, method.purpose,
  ...method.practices.flatMap((p) => [
    `${p.name}: ${p.objective}`,
    ...(!all ? [] : [
      ...p.entry.map((e) => `    starts when: ${e}`),
      ...(p.result.length === 0 ? ["    leaves behind: its playbook does not say"] : p.result.map((r) => `    leaves behind: ${r}`)),
      ...p.measures.map((m) => `    measured by: ${m}`),
      ...(p.reaches.length === 0 ? [] : [`    helps a build reach: ${p.reaches.map(said).join(", ")}`]),
      `    kept consistent by: ${p.consistencyRules}`, `    in full: ${p.resource}`]),
  ])];

/** The method, and how the pstack in `folder` differs from it. A null folder is a machine with no pstack. */
export const practicesTold = Effect.fn("essence.practicesTold")(function* (folder: string | null, all = false) {
  const lines = methodLines(METHOD, all);
  if (folder === null) return [...lines, "", `No pstack is installed here, so nothing was compared. The practices were read from ${PSTACK}.`];
  const drift = yield* driftOf(folder);
  return [...lines, "", drift.length === 0 ? `The installed pstack (${folder}) matches the ${PRACTICES.length} practices, read from ${PSTACK}.` : `The installed pstack (${folder}) differs from the practices, read from ${PSTACK}:`, ...drift.map((d) => `  ${d}`)];
});
