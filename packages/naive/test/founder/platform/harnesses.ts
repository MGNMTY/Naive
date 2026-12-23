// One founder opens the same business in Claude Code, Cursor and Codex. For each, this reads the file that harness
// reads, starts the server exactly as the file says, and does through it what the founder's agent would do: finds the
// business, writes a record, and leaves it for the founder to accept. No harness and no model runs here, so what each
// harness does with its file is not tested.
//
//   node packages/naive/test/founder/platform/harnesses.ts
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { createInterface } from "node:readline";
import { must, report, scratch } from "./cli.ts";

type Server = { readonly command: string; readonly args: readonly string[] };
const fromJson = (text: string): Server | undefined => (JSON.parse(text) as { mcpServers?: { naive?: Server } }).mcpServers?.naive;
const fromToml = (text: string): Server | undefined => {
  const table = text.split("[mcp_servers.naive]")[1]?.split("\n[")[0] ?? "";
  const of = (key: string): unknown => { const found = new RegExp(`^${key} = (.*)$`, "m").exec(table)?.[1]; return found === undefined ? undefined : JSON.parse(found); };
  const command = of("command"), args = of("args");
  return typeof command === "string" && Array.isArray(args) ? { command, args: args.map(String) } : undefined;
};
const HARNESSES = [
  { name: "Claude Code", file: ".mcp.json", read: fromJson },
  { name: "Cursor", file: ".cursor/mcp.json", read: fromJson },
  { name: "Codex", file: ".codex/config.toml", read: fromToml },
] as const;

const { work, env, cases, naive, row, remove } = scratch();
/** Each file runs `npx naive`, and a scratch business has no Naive installed, so npx here starts this checkout's. */
const bin = join(work, "npx-here");
const cli = new URL("../../../src/interfaces/cli/naive.ts", import.meta.url).pathname;

type Said = { readonly ok: boolean; readonly said: string };
/** Starts a server as a harness does, calls each tool in turn, and gives what each one said. */
const uses = async (cwd: string, server: Server, calls: readonly { readonly name: string; readonly arguments: unknown }[]): Promise<Said[]> => {
  const child = spawn(server.command, server.args, { cwd, env: { ...env, PATH: `${bin}${delimiter}${process.env["PATH"] ?? ""}` }, stdio: ["pipe", "pipe", "ignore"] });
  const stop = setTimeout(() => child.kill(), 30_000);
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  const ask = async (id: number, method: string, params: unknown): Promise<{ content?: { text?: string }[]; isError?: boolean }> => {
    child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`);
    for (;;) {
      const next = await lines.next();
      if (next.done) throw new Error("the server ended before it answered");
      const answer = JSON.parse(next.value) as { id?: number; result?: object; error?: { message: string } };
      if (answer.error) throw new Error(answer.error.message);
      if (answer.id === id) return answer.result ?? {};
    }
  };
  try {
    await ask(0, "initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "a-harness", version: "0" } });
    const said: Said[] = [];
    for (const [i, call] of calls.entries()) { const r = await ask(i + 1, "tools/call", call); said.push({ ok: r.isError !== true, said: r.content?.[0]?.text ?? "" }); }
    return said;
  } finally { clearTimeout(stop); child.kill(); }
};

try {
  mkdirSync(bin);
  writeFileSync(join(bin, "npx"), `#!/bin/sh\nshift\nexec '${process.execPath}' '${cli}' "$@"\n`, { mode: 0o755 });
  for (const [i, harness] of HARNESSES.entries()) {
    const id = `business-${i + 1}`, dir = join(work, id);
    must(naive(work, ["new", id, "--yes", "--name", "A Founder", "--skip-install", "--no-git", "--layout", "hidden"]), `making ${id}`);
    const path = join(dir, harness.file), server = existsSync(path) ? harness.read(readFileSync(path, "utf8")) : undefined;
    row(harness.name, `opens the business and finds Naive's server in ${harness.file}`, "done", { ok: server !== undefined, said: `${harness.file} ${server ? "names it" : "is not there"}` });
    if (!server) continue;
    const problem = { venture: id, statement: "An invented problem", segment: "Invented people", evidence: [] };
    const [found, wrote] = await uses(dir, server, [
      { name: "mentura_ventures", arguments: {} },
      { name: "mentura_write", arguments: { venture: id, route: "strategy/problem", record: problem, reason: "The founder said so.", source: "founder" } },
    ]);
    row(harness.name, "the agent asks which business this is", "done", { ok: found!.ok && found!.said.includes(id), said: found!.said }, `It finds ${id}.`);
    row(harness.name, "the agent writes the problem, and it waits as a draft", "done", { ok: wrote!.ok && /"draft":\s*true/.test(wrote!.said), said: wrote!.said }, wrote!.ok ? "Waiting for the founder." : undefined);
    row(harness.name, "the founder accepts it in the terminal", "done", naive(dir, ["accept", "strategy/problem", "--confirm", "strategy/problem"]), "Accepted.");
    const read = naive(dir, ["strategy/problem", "read"]);
    row(harness.name, "the record is there afterwards", "done", { ok: read.ok && read.said.includes(problem.statement), said: read.said }, "Read back.");
  }
} finally { remove(); }
report(cases);
