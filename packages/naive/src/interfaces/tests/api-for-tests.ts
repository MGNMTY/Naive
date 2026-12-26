// Starts `naive api` for a test, on a port nothing else holds.
import { spawn, type ChildProcess } from "node:child_process";
import { join } from "node:path";
import { ROOT } from "../../records/index.ts";

/** How many ports are drawn before the start is given up. */
const DRAWS = 5;

/** A port below the range Linux gives to outgoing connections (32768 and up). */
const drawPort = (): number => 20000 + Math.floor(Math.random() * 12000);

export interface StartedApi {
  readonly port: number;
  readonly child: ChildProcess;
  /** Stops the server. `naive` runs the API as its own child, so the whole process group is stopped. */
  readonly stop: () => void;
}

/** One start on one port: it resolves when the server says it listens, and rejects with the server's own words. */
const startOn = async (port: number, cwd: string, env: NodeJS.ProcessEnv, args: readonly string[]): Promise<StartedApi> => {
  const child = spawn(process.execPath, [join(ROOT, "packages/naive/src/interfaces/cli/naive.ts"), "api", "--port", String(port), ...args], { cwd, env, stdio: ["ignore", "pipe", "pipe"], detached: true });
  const stop = (): void => {
    if (child.pid === undefined) return;
    try { process.kill(-child.pid, "SIGTERM"); } catch { child.kill(); }
  };
  let said = "";
  try {
    await new Promise<void>((resolve, reject) => {
      const late = setTimeout(() => reject(new Error(`naive api did not start in 30s\n${said}`)), 30_000);
      const end = (error: Error): void => { clearTimeout(late); reject(error); };
      child.stdout.on("data", (b: Buffer) => { said += String(b); if (said.includes(`127.0.0.1:${port}`) && !said.includes("EADDRINUSE")) { clearTimeout(late); resolve(); } });
      child.stderr.on("data", (b: Buffer) => { said += String(b); });
      child.on("error", end);
      child.on("close", (code) => end(new Error(`naive api exited ${code}\n${said}`)));
    });
  } catch (e) {
    stop();
    throw e;
  }
  return { port, child, stop };
};

/** Starts the API, drawing another port when the one drawn is taken. Any other failure is told at once. */
export const startApi = async ({ cwd, env, args = [], draw = drawPort }: {
  readonly cwd: string;
  readonly env: NodeJS.ProcessEnv;
  readonly args?: readonly string[];
  readonly draw?: () => number;
}): Promise<StartedApi> => {
  for (let left = DRAWS - 1; ; left--) {
    try {
      return await startOn(draw(), cwd, env, args);
    } catch (e) {
      if (left === 0 || !String(e).includes("EADDRINUSE")) throw e;
    }
  }
};
