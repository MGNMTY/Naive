// The real command line in a scratch folder with its own key store, for the walks beside this file. Each call is a new
// process, as it is for a person who closes the terminal and comes back.
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export type Said = { readonly ok: boolean; readonly said: string };
export type Case = { readonly step: string; readonly did: string; readonly wants: "done" | "refused"; readonly holds: boolean; readonly said: string };

const cli = new URL("../../../src/interfaces/cli/naive.ts", import.meta.url).pathname;
const IDENTITY = ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_PERSON", "MENTURA_MODEL", "NAIVE_RUNTIME"];

export const scratch = () => {
  const root = mkdtempSync(join(tmpdir(), "platform-walk-"));
  mkdirSync(join(root, "work"));
  const work = join(root, "work");
  const env: NodeJS.ProcessEnv = { ...process.env, HOME: join(root, "home"), NAIVE_CONFIG_HOME: join(root, "home", "naive") };
  for (const k of IDENTITY) Reflect.deleteProperty(env, k);
  const cases: Case[] = [];
  return {
    work,
    env,
    cases,
    naive: (cwd: string, args: readonly string[], who: Readonly<Record<string, string>> = {}): Said => {
      const r = spawnSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8", env: { ...env, ...who } });
      return { ok: r.status === 0, said: `${r.stdout}${r.stderr}`.trim() };
    },
    file: (name: string, value: unknown): string => { const f = join(root, name); writeFileSync(f, JSON.stringify(value)); return f; },
    /** One case: what was done, whether it should have worked, and what the command line said. */
    row: (step: string, did: string, wants: "done" | "refused", r: Said, note?: string): void => {
      cases.push({ step, did, wants, holds: r.ok === (wants === "done"), said: note ?? r.said.split("\n")[0]!.slice(0, 160) });
    },
    remove: (): void => rmSync(root, { recursive: true, force: true }),
  };
};

export const must = (r: Said, what: string): string => { if (!r.ok) throw new Error(`${what}: ${r.said.slice(0, 400)}`); return r.said; };

/** Prints every case, then the first stop, and exits 1 while any case does not hold. */
export const report = (cases: readonly Case[]): void => {
  for (const c of cases) console.log(`${c.holds ? "holds " : "BROKEN"}  ${c.step}: ${c.did}. Should be ${c.wants}. ${c.said}`);
  const stop = cases.find((c) => !c.holds);
  if (stop) console.log(`\n${cases.filter((c) => !c.holds).length} of ${cases.length} do not hold. First stop: ${stop.step}, ${stop.did}.`);
  process.exitCode = stop ? 1 : 0;
};
