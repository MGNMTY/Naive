// A test that starts `naive api` draws a port, and another program may hold it. The start draws again when the port is
// taken, and says what the server said when it stops for any other reason.
//   node packages/naive/src/interfaces/tests/api-for-tests-test.ts
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { createServer, type AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT } from "../../records/index.ts";
import { startApi } from "./api-for-tests.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${detail.slice(0, 600)}`}`); if (!ok) failed++; };

/** Holds a port the system picked, until `free`. */
const hold = async (): Promise<{ readonly port: number, readonly free: () => Promise<void> }> => {
  const server = createServer();
  await new Promise<void>((resolve) => { server.listen(0, "127.0.0.1", resolve); });
  return { port: (server.address() as AddressInfo).port, free: () => new Promise((resolve) => { server.close(() => resolve()); }) };
};

const ws = mkdtempSync(join(tmpdir(), "api-for-tests-"));
cpSync(join(ROOT, "packages/naive/src/records/examples/software"), ws, { recursive: true });
const env: NodeJS.ProcessEnv = { ...process.env, MENTURA_WORKSPACE: ws };
delete env.MENTURA_ACTOR_ID;
const taken = await hold();
try {
  const spare = await hold();
  await spare.free();
  const draws = [taken.port, spare.port];
  const api = await startApi({ cwd: ws, env, draw: () => draws.shift() ?? 0 });
  try {
    expect("a taken port is left and the next one drawn is used", api.port === spare.port && draws.length === 0, String(api.port));
    expect("the server answers on it", (await fetch(`http://127.0.0.1:${api.port}/ventures/relay/strategy/problem`)).ok);
  } finally {
    api.stop();
  }

  let tries = 0;
  const always = await startApi({ cwd: ws, env, draw: () => { tries++; return taken.port; } }).then(() => "", (e: unknown) => String(e));
  expect("a port that is always taken stops after five draws, in the server's own words", tries === 5 && always.includes("EADDRINUSE"), `${tries} ${always}`);

  tries = 0;
  const broken = await startApi({ cwd: join(ws, "no-such-folder"), env, draw: () => { tries++; return spare.port; } }).then(() => "", (e: unknown) => String(e));
  expect("any other failure is told at once and not tried again", tries === 1 && broken !== "" && !broken.includes("EADDRINUSE"), `${tries} ${broken}`);
} finally {
  await taken.free();
  rmSync(ws, { recursive: true, force: true });
}

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("api for tests: all pass");
