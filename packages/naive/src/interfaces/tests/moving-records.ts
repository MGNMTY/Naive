// Not a test: a business for the tests of two people moving one record at once, and of a process that dies halfway.
// `business` makes one with init-venture in a folder of its own. `write` is the router's own write. `stopped` runs one
// write in its own process with pause-before-write.ts preloaded, which stops it after it was judged and before its
// first write (or before the first path ending in `at`), so another write lands in between, or it is killed there.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { call } from "../../router/router.ts";

const src = new URL("../../", import.meta.url).pathname;
const HOOK = join(src, "interfaces/tests/pause-before-write.ts");
/** The first path a write touches once its record is written: the lock on the timeline its provenance line joins. */
export const BEFORE_ITS_LINE = ".naive/timeline.lock";

export type Rec = Readonly<Record<string, unknown>> & { readonly id: string };
export interface Result { readonly ok: boolean; readonly error?: string; readonly result?: { readonly draft?: boolean; readonly note?: string } }

/** A write that was judged from bytes that no longer stand is told so. */
export const moved = (r: Result | null): boolean => r !== null && !r.ok && /changed while this was being checked/.test(r.error ?? "");

/** What a test prints and counts: one line per claim, and the exit code at the end. */
export function claims() {
  let failed = 0;
  return {
    expect: (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail)?.slice(0, 600)}`}`); if (!ok) failed++; },
    end: (): never => { console.log(failed ? `\n${failed} failed` : "\nall passed"); process.exit(failed ? 1 : 0); },
  };
}

/** A new business with one founder. `folder` is where the records of one route sit, such as product/bugs. */
export function business(folder: string) {
  const ws = mkdtempSync(join(tmpdir(), "moving-records-"));
  const dir = join(ws, "v");
  for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, k);
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "v"], { encoding: "utf8" });
  if (init.status !== 0) throw new Error(`init-venture failed: ${init.stderr}`);
  writeFileSync(join(dir, "people/people.json"), JSON.stringify({ venture: "v", mode: "solo", people: [{ id: "founder", name: "Torian", role: "founder" }] }, null, 2));

  const args = (rec: Rec, agent?: string) => ({ venture: "v", workspace: ws, route: `${folder}/${rec.id}`, action: "write", ...(agent ? { actor_id: agent } : { actor: "person" as const }), input: rec });
  let runs = 0;
  return {
    dir,
    write: (rec: Rec, agent?: string): Promise<Result> => call(args(rec, agent)) as Promise<Result>,
    stored: (id: string): Rec | null => (existsSync(join(dir, folder, `${id}.json`)) ? JSON.parse(readFileSync(join(dir, folder, `${id}.json`), "utf8")) as Rec : null),
    /** How many lines the provenance log holds for one record. */
    lines: (id: string): number => readFileSync(join(dir, "provenance.jsonl"), "utf8").split("\n").filter((l) => l.includes(`"entity":"${folder}/${id}.json"`)).length,
    stopped: async (rec: Rec, at?: string) => {
      const gate = join(ws, `gate-${++runs}`);
      const script = `import { call } from ${JSON.stringify(join(src, "router/router.ts"))}; process.stdout.write(JSON.stringify(await call(${JSON.stringify(args(rec))})));`;
      const child = spawn(process.execPath, ["--import", HOOK, "--input-type=module", "-e", script], { env: { ...process.env, RACE_DIR: dir, RACE_GATE: gate, ...(at ? { RACE_AT: at } : {}) } });
      let out = "", exited = false;
      child.stdout.on("data", (d) => { out += d; });
      child.stderr.resume();
      const done = new Promise<Result | null>((ok) => child.on("close", () => { exited = true; try { ok(JSON.parse(out) as Result); } catch { ok(null); } }));
      const end = Date.now() + 30000;
      while (!existsSync(`${gate}.ready`) && !exited && Date.now() < end) await new Promise((ok) => setTimeout(ok, 10));
      if (!existsSync(`${gate}.ready`)) throw new Error(`the write of ${rec.id} never stopped at ${at ?? "its first write"}: ${out.slice(0, 300)}`);
      return { go: () => { writeFileSync(`${gate}.go`, ""); return done; }, kill: () => { child.kill("SIGKILL"); return done; } };
    },
    end: (): void => rmSync(ws, { recursive: true, force: true }),
  };
}
