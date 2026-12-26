// Starts `naive api` for a test, on a port nothing else holds.
import type { ChildProcess } from "node:child_process";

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

/** Starts the API, drawing another port when the one drawn is taken. Any other failure is told at once. */
export const startApi = async ({ cwd, env, args = [], draw = drawPort }: {
  readonly cwd: string;
  readonly env: NodeJS.ProcessEnv;
  readonly args?: readonly string[];
  readonly draw?: () => number;
}): Promise<StartedApi> => {
  throw new Error(`not built: ${cwd} ${args.length} ${draw()} ${DRAWS} ${Object.keys(env).length}`);
};
