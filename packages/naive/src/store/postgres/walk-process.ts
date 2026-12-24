// Walks all of Strategy's first process on a local Postgres, over the connection a person's AI uses.
// Steadfast is the made-up coaching business in records/examples. The AI's answers are the ones saved for the old
// runner (fixtures/p1-1-1.json), so any difference comes from the new runner and not from a model.
//   bash walk.sh, with this file in place of walk.ts
import { spawn } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { PgClient } from "@effect/sql-pg";
import { Config, Effect, Layer, ManagedRuntime } from "effect";
import { NodeFs } from "../../core/effect/fs.ts";
import { prompts } from "../../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program.ts";
import { type RecordsShape, Records, RecordsLive } from "./records.ts";
import { found, makeTables } from "./tables.ts";

const json = (u: URL) => JSON.parse(readFileSync(u, "utf8"));
const home = new URL("../../records/examples/coaching/ventures/steadfast/", import.meta.url);
const saved = json(new URL("../../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/fixtures/p1-1-1.json", import.meta.url)) as { pages: Record<string, string>; answers: Record<string, string[]> };
writeFileSync(process.env.NAIVE_PAGES!, JSON.stringify(saved.pages));
const url = (name: string) => PgClient.layerConfig({ url: Config.Redacted(name) });

const owner = ManagedRuntime.make(Layer.merge(url("NAIVE_OWNER_URL"), NodeFs));
await owner.runPromise(makeTables.pipe(Effect.andThen(found({
  business: { id: "steadfast", name: "Steadfast" },
  people: [{ id: "maya", name: "Maya", role: "owner", key: "maya-key" }, { id: "dev", name: "Dev", role: "strategist", key: "dev-key", aiKey: "dev-ai-key" }],
  rights: { owner: { "*": ["read", "write", "approve"] }, strategist: { "*": ["read", "write"] } },
  gated: ["validation-problem", "icp", "request"],
}))));
await owner.dispose();
const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provide(url("NAIVE_DATABASE_URL"))));
const records = <A>(f: (_r: RecordsShape) => Effect.Effect<A, unknown>) => app.runPromise(Effect.flatMap(Records, f));
const maya = await records((r) => r.connect("maya-key"));

const start: [string, string, string][] = [["validation-problem", "problem", "strategy/problem.json"], ["industry-anatomy", "primary", "industries/primary.json"],
  ...["strategy/icp", "validation/interviews"].flatMap((d) => readdirSync(new URL(`${d}/`, home)).filter((f) => f.endsWith(".json")).map((f): [string, string, string] => [d === "strategy/icp" ? "icp" : "validation-interview", f.slice(0, -5), `${d}/${f}`]))];
for (const [type, id, file] of start) {
  const c = await records((r) => r.change(maya, { type, id, base: 0, value: json(new URL(file, home)), reads: [] }));
  if ("waits" in c) await records((r) => r.decide(maya, c.waits, true));
}
console.log(`Maya       hands in ${start.length} records to start from: ${[...new Set(start.map((s) => s[0]))].join(", ")}\n`);

const child = spawn("node", [new URL("../../interfaces/mcp/connect.ts", import.meta.url).pathname], { env: { ...process.env, NAIVE_ACCESS: "dev-ai-key" }, stdio: ["pipe", "pipe", "inherit"] });
const waits = new Map<number, (_m: any) => void>();
createInterface({ input: child.stdout }).on("line", (l) => { const m = JSON.parse(l); waits.get(m.id)?.(m); });
let n = 0;
const ask = (method: string, params: unknown) => new Promise<any>((ok) => { waits.set(++n, ok); child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: n, method, params })}\n`); });
await ask("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "walk", version: "1" } });
child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}\n`);
const use = async (name: string, args: unknown): Promise<any> => {
  const t = (await ask("tools/call", { name, arguments: args })).result?.content?.[0]?.text ?? "";
  try { const v = JSON.parse(t); return typeof v === "string" ? JSON.parse(v) : v; } catch { return t; }
};

const used = new Map<string, number>();
/** The saved answers to a prompt, in order; the last one is given again. */
const answerTo = (text: string): string => {
  const id = Object.values(prompts).find((p) => p.text === text)!.id, all = saved.answers[id]!, i = used.get(id) ?? 0;
  used.set(id, i + 1);
  return all[Math.min(i, all.length - 1)]!;
};
const min = Number(process.env.NAIVE_STEPS ?? 60), t0 = Date.now();
let v: any, last = "";
for (let i = 0; i < min; i++) {
  v = await use("next_step", { process: "1.1.1" });
  if (typeof v === "string") { console.log("error", v); break; }
  const x = v.next;
  if (x.do === "write") {
    const got = JSON.parse(answerTo(x.ask)), rows = (Array.isArray(got) ? got : [got]) as { id: string }[];
    const r = await use("write_records", { process: "1.1.1", task: x.task, records: rows.map((value) => ({ id: value.id, value })) });
    console.log(`Dev's AI   ${x.task} writes ${rows.map((r2) => r2.id).join(", ") || "nothing"}${typeof r === "string" ? `: ${r}` : r.some((c: any) => c.waits) ? ", which waits for a person" : ""}`);
    const now = JSON.stringify([x.task, rows, x.notYet]); if (now === last) { console.log(`stuck      ${x.activity}: ${x.notYet}`); break; } last = now;
  } else if (x.do === "answer") {
    const answers = x.about.map((a: any) => ({ id: a.id, n: a.n, answer: answerTo(x.ask) }));
    await use("answer_question", { process: "1.1.1", task: x.task, answers });
    console.log(`Dev's AI   ${x.task} answers ${answers.map((a: any) => `${a.id}: ${a.answer}`).join(", ")}`);
  } else if (x.do === "wait for a person") {
    for (const d of x.drafts) { await records((r) => r.decide(maya, d.draft, true)); console.log(`Maya       approves ${d.type} ${d.id}`); }
  } else break;
}
console.log(`\n${((Date.now() - t0) / 1000).toFixed(1)} s`);
for (const s of v.standing) console.log(`${s.activity.padEnd(9)} ${s.state.padEnd(8)} ${s.title}: ${s.why.slice(0, 210)}`);
child.kill(); await app.dispose();
