// The four record types that are worked out when they are read and are kept nowhere (EE-639): the activity summary, the
// impact of a decision, the idea graph and the competitive landscape. For each one: the program that used to write it
// leaves no file, the route answers with what the other records say now, a file somebody left at its address is not
// read, and nothing may write one. The business is Magnanimity, and every party in it is a labelled test party.
//
//   node packages/naive/src/router/computed-on-read-test.ts
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { signalId } from "../core/signal-id.ts";
import { record } from "../core/provenance.ts";
import { writeActivity } from "../engine/activity.ts";
import { approve, merge, propose } from "../engine/decisions.ts";
import { impact } from "../engine/impact.ts";
import { needNow } from "../engine/need-now.ts";
import { staleOf } from "../engine/stale.ts";
import * as computed from "../records/computed-on-read.ts";
import { dataOf } from "../records/index.ts";
import { routes } from "../records/routes/routes.ts";
import { schemaNameOf, readDataModel, venturePaths } from "../records/index.ts";
import { validateValue } from "../records/validate.ts";
import { writeRecord } from "../store/record-write.ts";
import { computedStore } from "./computed.ts";
import { pull, replay } from "./orchestration/signals.ts";
import { call, registerComputed } from "./router.ts";

let failed = 0;
const expect = (name: string, ok: unknown, saw?: unknown): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${String(JSON.stringify(saw)).slice(0, 900)}`}`); if (!ok) failed++; };
/** One group of cases. A group that throws is a failure with its message, and the next group still runs. */
const group = async (name: string, run: () => Promise<void>): Promise<void> => { try { await run(); } catch (e) { expect(name, false, String((e as Error).stack ?? e)); } };

const ws = mkdtempSync(join(tmpdir(), "computed-on-read-"));
const dir = join(ws, "ventures/magnanimity");
const put = (rel: string, value: unknown, root = dir): void => { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), typeof value === "string" ? value : `${JSON.stringify(value, null, 2)}\n`); };
const read = async (route: string, over: Record<string, unknown> = {}): Promise<{ ok: boolean; error?: string; result?: unknown; not_found?: unknown; computed?: unknown; source?: unknown }> => call({ venture: "magnanimity", workspace: ws, route, action: "read", ...over });
const valid = (schema: string, value: unknown): boolean => validateValue(schema, value).status === 0;
const by = { kind: "person", id: "test-founder", via: "cli" };

const TYPES = ["activity-summary", "competitive-landscape", "decision-impact", "idea-graph"];
/** An address of each type, with a value its schema accepts, for the door to refuse. */
const PLACES: Record<string, { path: string; value: unknown }> = {
  "activity-summary": { path: "operations/activity/_summary.json", value: { venture: "magnanimity", as_of: "2026-12-01", time_zone: "UTC", streak: 99 } },
  "competitive-landscape": { path: "competition/landscape.json", value: { first_seen: "2020-01-01", last_seen: "2020-01-01" } },
  "decision-impact": { path: "product/decisions/shop-price.impact.json", value: { decision: "shop-price", version: 1, functions: [], built_at: "2020-01-01T00:00:00Z" } },
  "idea-graph": { path: "ideas/graph.json", value: { version: "0.1.0", venture: "magnanimity", phase: "discovery", root: "planted", judged_by: "convention", nodes: [], edges: [], lanes: [], next: [] } },
};

process.env.MENTURA_WORKSPACE = ws;
put("naive-workspace.json", { name: "ws", timeZone: "UTC" }, ws);
put("venture.json", { id: "magnanimity", name: "Magnanimity", parent: null, owner: "Test Founder", status: "active", type: "software-startup", phase: "discovery", timeZone: "UTC", layers: { purpose: true, knowledge: true, operations: true, evidence: true, governance: true, interface: true } });
put("people/people.json", { venture: "magnanimity", mode: "solo", people: [{ id: "test-founder", name: "Test Founder", role: "founder" }] });

/** A read before the door registered what works these records out. */
const bare = await read("operations/activity-summary");
registerComputed(computedStore);

try {
  await group("the list", async () => {
    const listed = [...computed.COMPUTED_ON_READ] as string[];
    expect("the four types are listed, each in order", listed.join() === TYPES.join(), listed);
    expect("each is a computed type in the data model", TYPES.every((t) => dataOf(t) === "derived"));
    expect("where a fact is used is not listed, because a person writes what it holds", !listed.includes("where-used"));
    const writable = routes().filter((r) => r.kind === "record" && TYPES.includes(r.record) && r.actions.includes("write")).map((r) => r.route);
    expect("no route of theirs has a write", writable.length === 0, writable);
    expect("a door that registered no computation says so and answers nothing", !bare.ok && /registered nothing/.test(bare.error ?? ""), bare);
    const suggested = needNow(dir).rows.map((r) => r.type).filter((t) => TYPES.includes(t));
    expect("nobody is told to write one", suggested.length === 0, suggested);
  });

  await group("the one writer", async () => {
    for (const t of TYPES) {
      const at = PLACES[t];
      if (!at) throw new Error(`no place for ${t}`);
      const schema = readDataModel().records.find((r) => r.id === t)?.schema;
      expect(`${t}: the value the door is given is one its schema accepts`, schema && valid(schemaNameOf(schema), at.value));
      for (const value of [at.value, JSON.stringify(at.value)]) {
        let said = "";
        try { writeRecord(dir, at.path, value, { agent: by }); } catch (e) { said = (e as Error).message; }
        expect(`${t}: a write of ${typeof value === "string" ? "its text" : "its value"} is refused and says why`, /worked out when it is read/.test(said) && !existsSync(join(dir, at.path)), said);
        rmSync(join(dir, at.path), { force: true });
      }
    }
  });

  await group("the activity summary", async () => {
    const day = (date: string) => ({ venture: "magnanimity", date, time_zone: "UTC", visibility: "internal" as const, sessions: 1, active_minutes: 5, messages: 3, tokens_in: 10 });
    const route = "operations/activity-summary";
    expect("with no day there is no summary", (await read(route)).result === null, await read(route));
    const written = writeActivity([{ venture: "magnanimity", dir, time_zone: "UTC", days: [day("2026-11-29"), day("2026-11-30")] }], new Date("2026-12-01T09:00:00Z"));
    expect("the program writes the days and no summary", written.length === 2 && !existsSync(join(dir, "operations/activity/_summary.json")), written);
    put("operations/activity/_summary.json", PLACES["activity-summary"]?.value);
    const live = await read(route);
    const now = live.result as { last_touch: string; active_days_30: number; streak: number };
    expect("the route counts the days and never the file left at its address", now?.last_touch === "2026-11-30" && now.streak !== 99, live);
    expect("the answer passes its schema and says it was computed", valid("activity-summary.schema.json", live.result) && live.computed === "activity-summary", live);
    put("operations/activity/2026-12-01.json", day("2026-12-01"));
    expect("one more day changes the next read, with no program run", ((await read(route)).result as { last_touch: string }).last_touch === "2026-12-01");
    const past = await read(route, { reads_as_of: "2026-11-01T00:00:00Z" });
    expect("a read as of a time before any day was written finds none", past.ok && past.result === null, past);
    rmSync(join(dir, "operations/activity/_summary.json"));
  });

  await group("the impact of a decision", async () => {
    put("product/shop.json", { id: "shop", name: "Shop", description: "A test shop." });
    put("people/team-plan.json", { roles: ["engineer"] });
    record(dir, { entity: "people/team-plan.json", route: "x", activity: "write", agent: by, derived_from: ["product/shop.json"] } as Parameters<typeof record>[1]);
    propose(dir, { at: "product", id: "shop-price", question: "What does the test shop sell?", answer: "Test goods.", applies_to: [{ file: "product/shop.json", field: "description" }] }, { agentId: "test-agent" });
    approve(dir, "shop-price", { by: "Test Founder" });
    const m = merge(dir, "shop-price", { by: "Test Founder" });
    expect("a merge still says what it affects", m.ok && "affected" in m.result.impact && m.result.impact.affected === 1, m);
    expect("a merge writes no map", !existsSync(join(dir, "product/decisions/shop-price.impact.json")));
    put("product/decisions/shop-price.impact.json", PLACES["decision-impact"]?.value);
    const route = "governance/decision-impact/shop-price";
    type Fn = { function: string; affected_records: string[]; stale: string[]; proposed_decisions: string[] };
    const fn = async (id: string) => ((await read(route)).result as { functions: Fn[] } | null)?.functions.find((f) => f.function === id);
    const first = await read(route);
    expect("the route works the map out and never reads the file left at its address", (await fn("people"))?.affected_records.join() === "people/team-plan.json" && valid("decision-impact.schema.json", first.result), first);
    expect("it says what the merge marked and what it proposed", (await fn("people"))?.stale.join() === "people/team-plan.json" && (await fn("people"))?.proposed_decisions.join() === "revise-people-after-shop-price-v1", await fn("people"));
    put("finance/plan.json", { id: "test-plan" });
    record(dir, { entity: "finance/plan.json", route: "x", activity: "write", agent: by, derived_from: ["product/shop.json"] } as Parameters<typeof record>[1]);
    expect("a record that comes to depend on the change is in the next read", (await fn("finance"))?.affected_records.join() === "finance/plan.json" && (await fn("finance"))?.stale.length === 0, await fn("finance"));
    const list = (await read("governance/decision-impact")).result as Record<string, unknown>;
    expect("the list holds one map for each merged decision", Object.keys(list ?? {}).join() === "shop-price", list);
    expect("a decision that was never merged has no map", (await read("governance/decision-impact/nothing-merged")).result === null);
    // The team plan is written again, so it is fresh, and a second run of the merge's follow-up must not undo that.
    await new Promise((r) => setTimeout(r, 5));
    record(dir, { entity: "people/team-plan.json", route: "x", activity: "write", agent: by, derived_from: ["product/shop.json"] } as Parameters<typeof record>[1]);
    const again = impact(dir, "shop-price");
    expect("following a merge up again marks nothing twice", again.ok && staleOf(dir, "people/team-plan.json") === null, [again, staleOf(dir, "people/team-plan.json")]);
    expect("a read as of a past time says it cannot be worked out, and does not guess", /as of/.test((await read(route, { reads_as_of: "2026-12-01T09:00:00Z" })).error ?? ""), await read(route, { reads_as_of: "2026-12-01T09:00:00Z" }));
    rmSync(join(dir, "product/decisions/shop-price.impact.json"));
  });

  await group("the idea graph", async () => {
    const idea = (id: string, records: string[], text: string) => `<Idea id="${id}" line={1} section="Test ideas" pillar="business" departments={["strategy"]} records={${JSON.stringify(records)}} exists={false}>\n${text}\n</Idea>\n`;
    const map = (...ideas: string[]) => `---\ntype: idea-map\nventure: magnanimity\n---\n\n${ideas.join("\n")}`;
    const route = "ideas/graph";
    expect("with no idea map there is no graph", (await read(route)).result === null);
    put("ideas/map.mdx", map(idea("i-01", ["validation-problem"], "Test makers lose track of orders."), idea("i-02", ["icp"], "Start with test makers who sell online.")));
    put("ideas/graph.json", PLACES["idea-graph"]?.value);
    type Graph = { root: string; nodes: { id: string; text: string; builds_on: string[]; depth: number }[]; judged_by: string };
    const first = await read(route);
    const g = first.result as Graph;
    expect("the graph is built from the map and never from the file left at its address", g?.nodes?.map((n) => n.id).sort().join() === "i-01,i-02" && g.nodes.find((n) => n.id === "i-02")?.builds_on.join() === "i-01" && valid("idea-graph.schema.json", g), first);
    expect("an idea's words are the map's, unchanged", g.nodes.find((n) => n.id === "i-01")?.text === "Test makers lose track of orders.");
    put("ideas/map.mdx", map(idea("i-01", ["validation-problem"], "Test makers lose orders."), idea("i-02", ["icp"], "Start with test makers who sell online.")));
    expect("a changed idea changes the root of the next read", ((await read(route)).result as Graph).root !== g.root);
    rmSync(join(dir, "ideas/graph.json"));
  });

  await group("the competitive landscape", async () => {
    const TYPE = {
      id: "field-round", version: "1.0.0", title: "Field round", description: "A test company in the field raised a round.", subject: "The company's slug",
      props: { type: "object", required: ["company", "series"], additionalProperties: false, properties: { company: { type: "string" }, series: { type: "string" } } },
      projects: [{ route: "competition/landscape", fields: { rounds: { reducer: "append", value: "props", unique_by: ["subject", "props.series"] }, first_seen: { reducer: "min", value: "time" }, last_seen: { reducer: "max", value: "time" } } }],
      cases: [{ id: "one", given: [{ subject: "test-company-a", time: "2026-01-06", props: { company: "test-company-a", series: "seed" } }], expect: { "competition/landscape": { first_seen: "2026-01-06", last_seen: "2026-01-06", rounds: [{ company: "test-company-a", series: "seed", support: "supported" }] } } }],
    };
    put("library/library.json", { id: "field", title: "A test field library", publisher: "test", contract: "naive-signal-library@1", license: "CC0-1.0" }, ws);
    put("library/types/field-round/1.0.0.signal.json", TYPE, ws);
    const publish = (subject: string, time: string): void => {
      const body = { type: "field-round@1.0", producer: "test-desk/research", subject, time, observed: `${time}T12:00:00Z`, props: { company: subject, series: "seed" }, rating: { reliability: "B", credibility: 2 }, cites: [] };
      const id = signalId(body), path = `signals/field-round/${subject}/${time}-${id}.json`;
      put(`library/${path}`, { id, ...body }, ws);
      mkdirSync(join(ws, "library/log/field-round"), { recursive: true });
      appendFileSync(join(ws, "library/log/field-round", `${time}.jsonl`), `${JSON.stringify({ id, subject, path, published: `${time}T12:00:00Z` })}\n`);
    };
    put("knowledge/sources.json", { sources: [{ id: "field", connector: "filesystem", root: "../../library", writes: "none", carries: "signals" }], records: {} });
    put("naive.config.json", { listeners: [{ id: "test-field", hears: "field-round@^1", consumer: { route: "competition/landscape" }, then: "project" }] });
    const route = "purpose/competitive-landscape";
    expect("with no signal there is no landscape", (await read(route)).result === null, await read(route));
    publish("test-company-a", "2026-01-06");
    const p = await pull(dir, { now: "2026-06-01T00:00:00Z" });
    expect("a pull writes no landscape", p.ok && !existsSync(join(dir, "competition/landscape.json")) && !p.written.includes("competition/landscape.json"), p);
    expect("and has nothing to complain about", p.problems.length === 0, p.problems);
    put("competition/landscape.json", PLACES["competitive-landscape"]?.value);
    type Field = { first_seen: string; last_seen: string; rounds?: { company: string }[] };
    const first = await read(route);
    const f = first.result as Field;
    expect("the route folds the signals and never reads the file left at its address", f?.first_seen === "2026-01-06" && f.rounds?.map((r) => r.company).join() === "test-company-a" && valid("competitive-landscape.schema.json", f), first);
    publish("test-company-b", "2026-02-03");
    const next = (await read(route)).result as Field;
    expect("a new signal is in the next read, with no pull", next.last_seen === "2026-02-03" && next.rounds?.length === 2, next);
    const past = (await read(route, { reads_as_of: "2026-01-10T00:00:00Z" }));
    expect("a read as of a past time folds only what was observed by then", (past.result as Field | null)?.last_seen === "2026-01-06", past);
    const back = await replay(dir);
    expect("a replay finds no drift in a record nothing keeps", back.ok && back.result?.drift.length === 0, back);
    rmSync(join(dir, "competition/landscape.json"));
  });

  await group("nothing is left", async () => {
    const kept = readDataModel().records.filter((r) => TYPES.includes(r.id)).flatMap((r) => venturePaths(r)).filter((p) => !p.includes("*") && existsSync(join(dir, p)));
    expect("after all of it no file of the four is on disk", kept.length === 0, kept);
    expect("the log names no write of one", !/"entity":"(?:operations\/activity\/_summary|ideas\/graph|competition\/landscape)\.json"|\.impact\.json"/.test(readFileSync(join(dir, "provenance.jsonl"), "utf8")));
  });
} finally {
  rmSync(ws, { recursive: true, force: true });
}
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
