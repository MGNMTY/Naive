// An empty Postgres of its own for one run: started on this machine, on a free port, and gone when the scope closes. No
// use reads a real business's rows, and two runs side by side cannot meet.
// Postgres refuses to run as root, so where this process is root it runs as the postgres user.
import { createServer } from "node:net";
import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../../kernel/src/ports/errors.ts";
import { Files } from "../../../kernel/src/ports/fs.ts";
import { Process } from "../../../kernel/src/ports/process.ts";

const INSTALLED = "/usr/lib/postgresql";

const freePort = Effect.callback<number>((resume) => {
  const s = createServer();
  s.listen(0, "127.0.0.1", () => { const at = s.address(); s.close(() => { resume(Effect.succeed(typeof at === "object" && at ? at.port : 0)); }); });
});

/** Starts one and answers its address. */
export const freshPostgres = Effect.fn("freshPostgres")(function* () {
  const fs = yield* Files, p = yield* Process, root = process.getuid?.() === 0;
  const newest = (yield* fs.exists(INSTALLED)) ? (yield* fs.list(INSTALLED)).toSorted((a, b) => Number(b) - Number(a))[0] : undefined;
  const run = Effect.fnUntraced(function* (tool: string, args: readonly string[]) {
    const program = newest ? join(INSTALLED, newest, "bin", tool) : tool;
    const [command, all] = root ? ["runuser", ["-u", "postgres", "--", program, ...args]] as const : [program, args] as const;
    // Its output is not read, because the server keeps it open for as long as it runs.
    const r = yield* p.run({ feature: "a Postgres for the run", command, args: all, cwd: "/", stdout: "ignore", stderr: "ignore" });
    if (r.status !== 0) return yield* new CannotRun({ message: `a Postgres for the run: ${tool} exited ${r.status ?? "on a signal"}` });
  });
  const dir = yield* Effect.acquireRelease(fs.makeTempDirectory("use-postgres-"), (d) => Effect.ignore(fs.remove(d)));
  if (root) yield* p.run({ feature: "a Postgres for the run", command: "chown", args: ["postgres", dir] });
  const port = yield* freePort, data = join(dir, "data");
  yield* run("initdb", ["-D", data, "-U", "owner", "--auth=trust", "--no-sync"]);
  yield* Effect.acquireRelease(
    run("pg_ctl", ["-D", data, "-w", "-l", join(dir, "log"), "-o", `-p ${port} -c listen_addresses=127.0.0.1 -c unix_socket_directories=${dir}`, "start"]),
    () => Effect.ignore(run("pg_ctl", ["-D", data, "-m", "immediate", "stop"])));
  return `postgres://owner@127.0.0.1:${port}/postgres`;
});
