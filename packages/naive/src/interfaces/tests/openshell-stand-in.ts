// One business and a stand-in `openshell` on the PATH that keeps its sandboxes as files, so that real `naive` processes
// meet the same host. openshell-sync-test.ts uses it. The stand-in plays the outside tool: it proves what the bridge
// does when it is killed or run twice, and nothing about a real OpenShell.
import { spawn, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runSync } from "../../core/effect/run.ts";
import { deploy, move } from "../../engine/agents/workers.ts";

const src = join(dirname(fileURLToPath(import.meta.url)), "../..");

for (const key of ["MENTURA_READS_AS_OF", "MENTURA_ACTOR_ID", "MENTURA_ACTOR", "MENTURA_MODEL", "NAIVE_RUNTIME"]) delete process.env[key];
let failed = 0;
export const expect = (name: string, ok: boolean, detail: unknown = ""): void => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail)}`}`);
  if (!ok) failed++;
};
const made: string[] = [];
export const done = (): never => { for (const ws of made) rmSync(ws, { recursive: true, force: true }); process.exit(failed ? 1 : 0); };

/** A new business with a host of its own. */
export function standIn() {
  const ws = mkdtempSync(join(tmpdir(), "sandbox-sync-"));
  made.push(ws);
  const dir = join(ws, "ventures/lab"), bin = join(ws, "bin"), host = join(ws, "host");
  mkdirSync(bin);
  mkdirSync(host);
  // openshell-for-tests.ts answers, and refuses what NVIDIA's documentation does not have. `meet`: a create waits up to 3
  // seconds for a second create, so two syncs overlap. `die`: the sync that called it is killed once the sandbox is made
  // and before it is told so. `die-asking`: that sync is killed before OpenShell has asked for the sandbox, and OpenShell,
  // which nobody killed, asks for it 2 seconds later.
  writeFileSync(join(bin, "openshell"), `#!/bin/sh
H="${host}"
if [ "$1 $2" = "sandbox create" ] && [ -f "$H/meet" ]; then
  : > "$H/at-$$"; n=0
  while [ $(ls "$H" | grep -c '^at-') -lt 2 ] && [ $n -lt 30 ]; do sleep 0.1; n=$((n+1)); done
fi
if [ "$1 $2" = "sandbox create" ] && [ -f "$H/die-asking" ]; then rm "$H/die-asking"; kill -9 $PPID; sleep 2; fi
"${process.execPath}" "${join(src, "engine/agents/openshell-for-tests.ts")}" "$H" "$@"; code=$?
case "$1 $2" in
"sandbox create") if [ -f "$H/die" ]; then rm "$H/die"; kill -9 $PPID; fi;;
"sandbox delete") if [ -f "$H/die-deleting" ]; then rm "$H/die-deleting"; kill -9 $PPID; fi;;
esac
exit $code
`);
  chmodSync(join(bin, "openshell"), 0o755);
  const env: NodeJS.ProcessEnv = { ...process.env, MENTURA_WORKSPACE: ws, PATH: `${bin}:${process.env.PATH}` };
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "lab", "--type", "software-startup"], { encoding: "utf8", env });
  if (init.status !== 0) throw new Error(init.stderr || init.stdout);

  /** A worker a person has activated, whose sandbox no sync has made yet. */
  const started = (task: string): string => {
    const w = runSync(deploy(dir, { role: "strategy-agent", by: "strategy-agent", sponsor: "Ana", task, writes: ["purpose/competitor/*"] }));
    runSync(move(dir, w.id, { event: "activate", by: "Ana" }));
    return w.id;
  };
  const step = (id: string, event: "suspend" | "resume" | "end"): void => { runSync(move(dir, id, { event, by: "Ana" })); };
  /** `naive workers sandbox sync` in a process of its own: its exit code. */
  const sync = (): Promise<number | null> => new Promise((ok) => {
    spawn(process.execPath, [join(src, "interfaces/cli/naive.ts"), "workers", "sandbox", "sync", "--api", "api.naive.test:443", "--venture", dir], { env, stdio: "ignore" }).on("close", ok);
  });
  /** What the host holds now: each sandbox and whether it runs. openshell-for-tests.ts keeps each as a file. */
  const boxes = (): Record<string, string> => Object.fromEntries(readdirSync(host).filter((f) => f.endsWith(".sandbox.json"))
    .map((f) => [f.replace(".sandbox.json", ""), (JSON.parse(readFileSync(join(host, f), "utf8")) as { phase: string }).phase === "Ready" ? "running" : "stopped"]));
  const logged = (): string[] => {
    const file = join(dir, ".naive/sandboxes.jsonl");
    return existsSync(file) ? readFileSync(file, "utf8").trim().split("\n").map((l) => (JSON.parse(l) as { sandbox_id: string }).sandbox_id) : [];
  };
  /** The next sync is killed after the host deleted a sandbox and before the bridge logged it. */
  const nextDeleteDies = (): void => writeFileSync(join(host, "die-deleting"), "");
  /** While on, this host approves network rules by itself, so the bridge starts nothing on it. */
  const approvesByItself = (on: boolean): void => { if (on) writeFileSync(join(host, "auto"), ""); else rmSync(join(host, "auto")); };
  const nextSyncDies = (): void => writeFileSync(join(host, "die"), "");
  /** The next sync is killed while OpenShell has not yet asked for the sandbox, and OpenShell goes on. */
  const nextSyncDiesAsking = (): void => writeFileSync(join(host, "die-asking"), "");
  const twoSyncs = async (): Promise<(number | null)[]> => {
    writeFileSync(join(host, "meet"), "");
    const codes = await Promise.all([sync(), sync()]);
    rmSync(join(host, "meet"));
    for (const f of readdirSync(host).filter((x) => x.startsWith("at-"))) rmSync(join(host, f));
    return codes;
  };
  return { started, step, sync, boxes, logged, nextDeleteDies, approvesByItself, nextSyncDies, nextSyncDiesAsking, twoSyncs };
}
