// Starts and stops copies of the function, the way Neon would.
import { type ChildProcess, spawn } from "node:child_process";
import { once } from "node:events";
import { createInterface } from "node:readline";
import type { Postgres } from "./postgres.ts";

export type Copy = { readonly port: number; readonly process: ChildProcess; readonly startedIn: number; readonly gone: Promise<string>; readonly at: (_path: string, _init?: RequestInit) => Promise<Response>; readonly kill: () => Promise<string>; readonly end: () => Promise<string> };

export const startCopy = async (pg: Postgres, database: string, env: Record<string, string> = {}): Promise<Copy> => {
  const t = Date.now();
  const child = spawn(process.execPath, [new URL("./copy.ts", import.meta.url).pathname], {
    env: { PATH: process.env["PATH"], NAIVE_DATABASE_URL: pg.url("naive_app", database), NAIVE_JOBS_URL: pg.url("naive_jobs", database), ...env }, stdio: ["ignore", "pipe", "inherit"] });
  let last = "";
  const gone = once(child, "exit").then(([code, signal]) => `${signal ?? code} ${last}`.trim());
  const mine = await new Promise<number>((ok, no) => { createInterface({ input: child.stdout! }).on("line", (l) => { if (l.startsWith("port ")) ok(Number(l.slice(5))); else last = l; }); void gone.then((w) => no(new Error(`the copy ended before it was ready: ${w}`))); });
  return {
    port: mine, process: child, startedIn: Date.now() - t, gone,
    at: (path, init) => fetch(`http://127.0.0.1:${mine}${path}`, init),
    kill: () => { child.kill("SIGKILL"); return gone; },
    end: async () => { child.kill("SIGINT"); const hard = setTimeout(() => child.kill("SIGKILL"), 5000); const how = await gone; clearTimeout(hard); return how; },
  };
};
export const byTimer = { method: "POST", headers: { "x-neon-trigger-invocation-id": "test" } };
