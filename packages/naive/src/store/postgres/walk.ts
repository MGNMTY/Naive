// Walks Strategy's first activity end to end on a local Postgres, through the same connection a person's AI uses.
// Relay is the made-up business in records/examples/software. Its competitors and their pages are made up here too.
//   node packages/naive/src/store/postgres/walk.ts      (needs a Postgres at NAIVE_OWNER_URL and NAIVE_DATABASE_URL)
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { PgClient } from "@effect/sql-pg";
import { Config, Effect, Layer, ManagedRuntime } from "effect";
import { NodeFs } from "../../core/effect/fs.ts";
import { type RecordsShape, Records, RecordsLive } from "./records.ts";
import { found, makeTables } from "./tables.ts";

const url = (name: string) => PgClient.layerConfig({ url: Config.Redacted(name) });
const here = new URL("../../records/examples/software/ventures/relay/strategy/", import.meta.url);
const example = (f: string) => JSON.parse(readFileSync(new URL(f, here), "utf8")) as Record<string, unknown>;
const say = (who: string, what: string) => console.log(`${who.padEnd(10)} ${what}`);

const owner = ManagedRuntime.make(Layer.merge(url("NAIVE_OWNER_URL"), NodeFs));
await owner.runPromise(makeTables.pipe(Effect.andThen(found({
  business: { id: "relay", name: "Relay" },
  people: [{ id: "ada", name: "Ada", role: "owner", key: "ada-key" }, { id: "ben", name: "Ben", role: "strategist", key: "ben-key", aiKey: "ben-ai-key" }, { id: "cam", name: "Cam", role: "investor", key: "cam-key", aiKey: "cam-ai-key" }],
  rights: { owner: { "*": ["read", "write", "approve"] }, strategist: { "*": ["read", "write"] }, investor: { competitor: ["read"] } },
  gated: ["validation-problem", "icp"],
}))));
await owner.dispose();

const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provide(url("NAIVE_DATABASE_URL"))));
const records = <A>(f: (_r: RecordsShape) => Effect.Effect<A, unknown>) => app.runPromise(Effect.flatMap(Records, f));

/** One AI connection: the MCP server as its own process, spoken to over its input and output. */
const connect = async (key: string) => {
  const child = spawn("node", [new URL("../../interfaces/mcp/connect.ts", import.meta.url).pathname], { env: { ...process.env, NAIVE_ACCESS: key }, stdio: ["pipe", "pipe", "inherit"] });
  const waits = new Map<number, (_m: any) => void>();
  createInterface({ input: child.stdout }).on("line", (l) => { const m = JSON.parse(l); waits.get(m.id)?.(m); });
  let n = 0;
  const ask = (method: string, params: unknown) => new Promise<any>((ok) => { waits.set(++n, ok); child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: n, method, params })}\n`); });
  await ask("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "walk", version: "1" } });
  child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}\n`);
  return { ask, stop: () => child.kill("SIGKILL"), use: async (name: string, args: unknown): Promise<any> => {
    const r = await ask("tools/call", { name, arguments: args });
    const t = r.result?.content?.[0]?.text ?? JSON.stringify(r);
    try { const v = JSON.parse(t); return typeof v === "string" ? tryJson(v) : v; } catch { return t; }
  } };
};
const tryJson = (t: string): unknown => { try { return JSON.parse(t); } catch { return t; } };

const pages = { "https://installer.example/": "Installer builds one package for every machine.", "https://boxed.example/": "Boxed ships tools inside a container." };
writeFileSync(process.env.NAIVE_PAGES!, JSON.stringify(pages));
const competitor = (id: string, name: string, offering: string) => ({ id, value: { id, name, kind: "competitor", domain: `${id}.example`, offering, for: "People who maintain small command-line tools", sources: [{ url: `https://${id}.example/`, read: "2026-12-24" }] } });

const ben = await connect("ben-ai-key");
say("connection", `offers ${(await ben.ask("tools/list", {})).result.tools.map((t: { name: string }) => t.name).join(", ")}`);
let v = await ben.use("next_step", { process: "1.1.1" });
say("naive", `${v.next.do}: ${v.next.why ?? v.next}`);
for (const [type, id, value] of [["validation-problem", "problem", example("problem.json")], ["icp", "maintainers", example("icp/maintainers.json")]] as const)
  say("Ben's AI", `${type}: ${JSON.stringify(await ben.use("change_record", { type, id, base: 0, value, reads: [] }))}`);
const [ada, camAi, benHimself] = await Promise.all(["ada-key", "cam-ai-key", "ben-key"].map((k) => records((r) => r.connect(k))));
for (const d of await records((r) => r.waiting(ada!))) {
  say("Ben", String(await records((r) => r.decide(benHimself!, d.draft, true).pipe(Effect.catch((e) => Effect.succeed(`refused: ${(e as Error).message}`))))));
  say("Ada", `approves ${d.type}: ${JSON.stringify(await records((r) => r.decide(ada!, d.draft, true)))}`);
}
v = await ben.use("next_step", { process: "1.1.1" });
say("naive", `${v.next.do} ${v.next.type} for ${v.next.activity}, reading ${Object.keys(v.next.inputs)}`);
say("Ben's AI", JSON.stringify(await ben.use("write_records", { process: "1.1.1", task: v.next.task, records: [competitor("installer", "Installer", "One installer for every machine"), competitor("boxed", "Boxed", "Tools shipped inside a container")] })));
ben.stop(); say("machine", "the connection is killed here");
const again = await connect("ben-ai-key");
v = await again.use("next_step", { process: "1.1.1" });
say("naive", `goes on: ${v.next.do} about ${v.next.about?.map((a: any) => `${a.id} version ${a.n}`)}`);
await again.use("answer_question", { process: "1.1.1", task: v.next.task, answers: v.next.about.map((a: any) => ({ id: a.id, n: a.n, answer: "cited" })) });
v = await again.use("next_step", { process: "1.1.1" });
for (const s of v.standing) say("naive", `${s.activity} ${s.state}: ${s.why}`);
say("naive", `next: ${v.next.do} ${v.next.why ?? v.next.task}`);
const cam = await connect("cam-ai-key");
say("Cam's AI", `competitors: ${(await cam.use("read_records", { type: "competitor" })).map((r: any) => r.id)}; customers: ${await cam.use("read_records", { type: "icp" })}`);
const icp = (await records((r) => r.list(ada!, "icp")))[0]!;
await records((r) => r.change(ada!, { type: "icp", id: icp.id, base: icp.n, value: { ...icp.value, who: "Maintainers of command-line tools used inside companies" }, reads: [] }));
say("Ada", "changes who the customer is");
v = await again.use("next_step", { process: "1.1.1" });
for (const c of v.changedSinceRead) say("naive", `${c.type} ${c.id} may no longer hold: ${c.because}`);
say("Cam's AI", `sees: ${JSON.stringify((await cam.use("read_records", { type: "competitor" }))[0].shaken)}`);
void camAi; again.stop(); cam.stop(); await app.dispose();
