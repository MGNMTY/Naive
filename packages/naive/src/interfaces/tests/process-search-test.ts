// Naive runs every web search itself (docs/master/B15-programs/searching-the-web.md, EE-547). Every test starts the real
// process 1.1.1, or the real MCP server, on a business folder of its own, and the search goes over a real connection to
// a far side that counts its calls. What the model and the search answer is marked TEST ONLY: no rule here is about what
// they say, only about who is asked, what is kept, and what a person is told.
//   node packages/naive/src/interfaces/tests/process-search-test.ts
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer, type IncomingHttpHeaders } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const at = (path: string): string => fileURLToPath(new URL(path, import.meta.url));
const NAIVE = at("../cli/naive.ts"), SERVER = at("../mcp/server.ts"), PERSON = "Test Person";
const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(MENTURA_|NAIVE_|EXA_|FIRECRAWL_|PARALLEL_|TRACEPARENT)/.test(k)));
const DOWN = /Naive's search is down\. There is nothing for you to do, and this goes on once it is back\./;
const KEY = "test-0123456789abcdef-key";

/** Magnanimity with a problem and a customer, both TEST ONLY, one test person and its traces on. */
const business = (config: Readonly<Record<string, unknown>> = {}): string => {
  const dir = join(mkdtempSync(join(tmpdir(), "naive-search-")), "magnanimity");
  for (const [rel, v] of Object.entries({
    "venture.json": { id: "magnanimity", name: "Magnanimity", parent: null, phase: "discovery", owner: "self", status: "active", departments: ["strategy"], layers: { purpose: true, knowledge: true, operations: true, evidence: true } },
    "people/people.json": { venture: "magnanimity", mode: "solo", people: [{ id: "test-person", name: PERSON, role: "founder" }], updated: "2026-12-25" },
    "strategy/problem.json": { venture: "magnanimity", statement: "TEST ONLY they do not know what to do next", segment: "TEST ONLY segment", evidence: [] },
    "strategy/icp/test-only.json": { id: "test-only", who: "TEST ONLY founders of one" },
    "naive.config.json": { traces: true, ...config },
  })) { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); }
  return dir;
};
const files = (dir: string): readonly string[] => readdirSync(dir, { recursive: true, encoding: "utf8" });
const textOf = (dir: string): string => files(dir).filter((f) => /\.(jsonl?|md)$/.test(f) && existsSync(join(dir, f))).map((f) => readFileSync(join(dir, f), "utf8")).join("\n");
/** Every record of a competitor, live or waiting as a draft. */
const competitors = (dir: string): readonly Record<string, unknown>[] => files(dir).filter((f) => /competitors\/[^/]+\.json$/.test(f) || /_drafts\/.*competitor.*\.json$/.test(f)).map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as Record<string, unknown>);
type Span = { readonly name: string; readonly status: string; readonly attributes: Readonly<Record<string, unknown>> };
const searches = (dir: string): readonly Span[] => files(dir).filter((f) => f.startsWith("traces/") && f.endsWith(".jsonl")).flatMap((f) => readFileSync(join(dir, f), "utf8").trim().split("\n").map((l) => JSON.parse(l) as Span)).filter((s) => s.name === "naive.search");

type Ran = { readonly code: number | null; readonly text: string };
const naive = (dir: string, args: readonly string[], env: Readonly<Record<string, string>>): Promise<Ran> => new Promise((done) => {
  const child = spawn(process.execPath, [NAIVE, "process", ...args, "--venture", dir], { env: { ...ENV, ...env } }), heard: string[] = [];
  for (const s of [child.stdout, child.stderr]) s.setEncoding("utf8").on("data", (x: string) => heard.push(x));
  child.on("close", (code) => { done({ code, text: heard.join("") }); });
});
const codeOf = (text: string, about: RegExp): string => {
  const q = text.split(/(?=Question \w+\. )/).find((part) => part.startsWith("Question ") && about.test(part));
  assert.ok(q, `no question about ${String(about)} in:\n${text}`);
  return /^Question (\w+)\./.exec(q)![1]!;
};

type Call = { readonly path: string; readonly headers: IncomingHttpHeaders; readonly body: string };
type Far = { readonly url: string; readonly calls: Call[]; answer: (_c: Call) => readonly [status: number, body: unknown]; readonly close: () => void };
const farSide = async (answer: Far["answer"]): Promise<Far> => {
  const calls: Call[] = [];
  const server = createServer((req, res) => {
    let body = "";
    req.setEncoding("utf8").on("data", (x: string) => { body += x; }).on("end", () => {
      const call = { path: req.url ?? "", headers: req.headers, body };
      calls.push(call);
      const [status, said] = far.answer(call);
      res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(said));
    });
  });
  await new Promise<void>((up) => { server.listen(0, "127.0.0.1", up); });
  const far: Far = { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, calls, answer, close: () => { server.close(); } };
  return far;
};

/** A page no program may read: the page reader refuses every address that is not public. */
const PAGE = "http://127.0.0.1:9/test-only-rival";
const FOUND = { requestId: "test-only-request", costDollars: { total: 0.007 }, results: [{ url: PAGE, title: "TEST ONLY rival", highlights: ["TEST ONLY words on the page"] }] };
const REFUSED = { error: `This key was not taken: ${KEY}. TEST ONLY` };
const rival = (url: string) => ({ id: "test-only-rival", name: "TEST ONLY rival", kind: "competitor", domain: "rival.example.com", offering: "TEST ONLY offering", for: "TEST ONLY founders", sources: [{ url, read: "2020-01-01" }] });
/** A model that drafts one rival, says every claim is cited, and answers anything else with an empty list. */
const drafts = (url: string): Far["answer"] => ({ body }) => {
  const asked = (JSON.parse(body) as { messages: { content: string }[] }).messages[0]!.content;
  const text = asked.startsWith("Read the problem record and each customer profile, then list") ? JSON.stringify([rival(url)]) : asked.startsWith("Does every claim") ? "cited" : "[]";
  return [200, { choices: [{ message: { content: text } }], model: "test-only" }];
};
const asModel = (far: Far) => ({ NAIVE_MODEL_BASE_URL: far.url, NAIVE_MODEL: "a-model" });
const asSearch = (far: Far) => ({ NAIVE_SEARCH_BASE_URL: far.url, EXA_API_KEY: KEY });
const promptOf = (c: Call): string => (JSON.parse(c.body) as { messages: { content: string }[] }).messages[0]!.content;

// Each case has its own folder, far sides and process, so they run side by side.
describe("Naive's own search", { concurrency: 3 }, () => {
  test("WS-13, WS-2, WS-9, WS-10: with nothing chosen it runs on Exa, and its one span holds neither the key nor the words", async () => {
    const exa = await farSide(() => [200, FOUND]), model = await farSide(drafts(PAGE));
    try {
      const dir = business(), r = await naive(dir, ["1.1.1"], { ...asModel(model), ...asSearch(exa) });
      assert.doesNotMatch(r.text, /choose|Exa|search is down/i, "they are asked nothing about a search");
      const call = exa.calls[0]; assert.ok(call, `no search was made:\n${r.text}`);
      assert.equal(call.path, "/search"); assert.equal(call.headers["x-api-key"], KEY); assert.equal(call.headers["traceparent"], undefined, "the service is not sent our trace");
      const sent = JSON.parse(call.body) as { query: string; objective: string };
      assert.match(sent.query, /founders of one/); assert.match(sent.query, /what to do next/); assert.ok(sent.objective.length > 20);
      assert.ok(!call.body.includes(PERSON), "no person's name leaves the business");
      assert.match(promptOf(model.calls[0]!), /TEST ONLY words on the page/, "the model is shown the pages that were found");
      const [span, ...more] = searches(dir); assert.ok(span, "no span"); assert.equal(more.length, exa.calls.length - 1, "one span for each search");
      assert.equal(span.attributes["search.service"], "exa"); assert.equal(span.attributes["search.request"], "test-only-request");
      assert.equal(span.attributes["search.pages"], 1); assert.equal(span.attributes["search.cost"], 0.007);
      assert.ok(!JSON.stringify(searches(dir)).includes("founders of one"), "the words are on the span");
      assert.ok(!`${r.text}${textOf(dir)}`.includes(KEY.slice(0, 9)), "a part of the key was kept");
    } finally { exa.close(); model.close(); }
  });

  test("WS-1, WS-4: when our own search is down no model is asked, the founder reads there is nothing to do, and it goes on once it is back", async () => {
    const exa = await farSide(() => [401, REFUSED]), model = await farSide(drafts(PAGE));
    try {
      const dir = business(), env = { ...asModel(model), ...asSearch(exa) }, r = await naive(dir, ["1.1.1"], env);
      assert.equal(r.code, 5, r.text); assert.match(r.text, DOWN);
      const notice = r.text.split(/(?=Question \w+\. )|\n\n(?=\S)/).find((p) => DOWN.test(p))!;
      assert.doesNotMatch(notice, /naive process (yes|no)|key|Exa/i, `nothing is asked of them:\n${notice}`);
      assert.equal(model.calls.length, 0, "the task does not begin"); assert.equal(exa.calls.length, 1, "it is not repeated by itself");
      assert.equal(searches(dir)[0]?.attributes["search.lacks"], "not-signed-in", "our staff can read the reason");
      assert.ok(!`${r.text}${textOf(dir)}`.includes(KEY.slice(0, 9)), "a part of the key was kept");
      exa.answer = () => [200, FOUND];
      const back = await naive(dir, ["1.1.1"], env);
      assert.doesNotMatch(back.text, DOWN, back.text); assert.equal(competitors(dir).length, 1, back.text);
    } finally { exa.close(); model.close(); }
  });

  test("WS-1: a search that nobody answers is told apart from one that is refused", async () => {
    const model = await farSide(drafts(PAGE));
    try {
      const dir = business(), r = await naive(dir, ["1.1.1"], { ...asModel(model), NAIVE_SEARCH_BASE_URL: "http://127.0.0.1:9" });
      assert.match(r.text, DOWN); assert.equal(searches(dir)[0]?.attributes["search.lacks"], "not-answering");
    } finally { model.close(); }
  });

  for (const [service, name, path, header, body] of [
    ["firecrawl", "Firecrawl", "/v2/search", "authorization", { success: true, id: "test-only-request", creditsUsed: 2, data: { web: [{ url: PAGE, title: "TEST ONLY rival", description: "TEST ONLY words on the page" }] } }],
    ["parallel", "Parallel", "/v1/search", "x-api-key", { search_id: "test-only-request", session_id: "s", results: [{ url: PAGE, title: "TEST ONLY rival", excerpts: ["TEST ONLY words on the page"] }] }],
  ] as const) {
    test(`WS-12: a founder who chose ${name} is searched for on ${name} and never on Exa, and when it cannot run they are told why and offered Exa`, async () => {
      const exa = await farSide(() => [200, FOUND]), theirs = await farSide(() => [401, REFUSED]), model = await farSide(drafts(PAGE));
      try {
        const dir = business({ search: { service, base_url: theirs.url, key_env: "THEIR_KEY" } }), env = { ...asModel(model), ...asSearch(exa), THEIR_KEY: KEY };
        const r = await naive(dir, ["1.1.1"], env), code = codeOf(r.text, new RegExp(`searches the web with ${name}`));
        assert.match(r.text, /Not signed in/); assert.match(r.text, /THEIR_KEY/); assert.match(r.text, /go back to Exa/);
        assert.doesNotMatch(r.text, DOWN); assert.ok(!`${r.text}${textOf(dir)}`.includes(KEY.slice(0, 9)), "a part of the key was kept");
        await naive(dir, ["1.1.1"], env);
        assert.equal(theirs.calls.length, 1, "it is not called again before they answer");
        theirs.answer = () => [200, body];
        const on = await naive(dir, ["yes", code, "--by", PERSON], env);
        const call = theirs.calls[1]; assert.ok(call, on.text);
        assert.equal(call.path, path); assert.equal(call.headers[header], header === "authorization" ? `Bearer ${KEY}` : KEY);
        assert.equal(competitors(dir).length, 1, on.text); assert.equal(exa.calls.length, 0, "Exa was called without a word to them");
        const span = searches(dir).at(-1)!; assert.equal(span.attributes["search.service"], service); assert.equal(span.attributes["search.request"], "test-only-request"); assert.equal(span.attributes["search.pages"], 1);
      } finally { exa.close(); theirs.close(); model.close(); }
    });
  }

  test("WS-12: a founder may go back to Exa with their answer", async () => {
    const exa = await farSide(() => [200, FOUND]), theirs = await farSide(() => [403, REFUSED]), model = await farSide(drafts(PAGE));
    try {
      const dir = business({ search: { service: "parallel", base_url: theirs.url, key_env: "THEIR_KEY" } }), env = { ...asModel(model), ...asSearch(exa), THEIR_KEY: KEY };
      const r = await naive(dir, ["1.1.1"], env), on = await naive(dir, ["yes", codeOf(r.text, /searches the web with Parallel/), "--by", PERSON, "--set", "service=exa"], env);
      assert.equal(theirs.calls.length, 1); assert.ok(exa.calls.length >= 1, on.text); assert.equal(competitors(dir).length, 1, on.text);
      assert.equal((JSON.parse(readFileSync(join(dir, "naive.config.json"), "utf8")) as { search?: { service?: string } }).search?.service ?? "exa", "exa", "it stays their choice for the next run");
    } finally { exa.close(); theirs.close(); model.close(); }
  });

  test("WS-1: a service Naive does not know is said to be not built, and nobody is called", async () => {
    const exa = await farSide(() => [200, FOUND]), model = await farSide(drafts(PAGE));
    try {
      const dir = business({ search: { service: "bing" } }), r = await naive(dir, ["1.1.1"], { ...asModel(model), ...asSearch(exa) });
      codeOf(r.text, /searches the web with bing/); assert.match(r.text, /Not built/); assert.match(r.text, /exa, firecrawl or parallel/i);
      assert.equal(exa.calls.length, 0); assert.equal(model.calls.length, 0);
    } finally { exa.close(); model.close(); }
  });

  test("WS-6: a search that came back is kept, so a run that stops after it does not pay for it again", async () => {
    const exa = await farSide(() => [200, FOUND]), model = await farSide(() => [401, REFUSED]);
    try {
      const dir = business(), env = { ...asModel(model), ...asSearch(exa) }, r = await naive(dir, ["1.1.1"], env);
      assert.equal(exa.calls.length, 1, r.text);
      model.answer = drafts(PAGE);
      const on = await naive(dir, ["yes", codeOf(r.text, /AI model/i), "--by", PERSON], env);
      assert.equal(competitors(dir).length, 1, on.text);
      assert.equal(exa.calls.filter((c) => c.body === exa.calls[0]!.body).length, 1, "the same search was paid for twice");
    } finally { exa.close(); model.close(); }
  });

  test("WS-7, WS-8: a competitor whose page refuses Naive is kept and marked a guess, dated by code and with no proof on it", async () => {
    const exa = await farSide(() => [200, FOUND]), model = await farSide(drafts(PAGE));
    try {
      const dir = business(), r = await naive(dir, ["1.1.1"], { ...asModel(model), ...asSearch(exa) }), [kept] = competitors(dir);
      assert.ok(kept, r.text); assert.equal(kept["basis"], "guess");
      const [source] = kept["sources"] as { url: string; read: string; sha256?: string }[];
      assert.equal(source!.sha256, undefined); assert.notEqual(source!.read, "2020-01-01", "the model does not say when a page was read");
      assert.doesNotMatch(r.text, /tried \d+ times and could not finish "Identify competitors"/, "a guess does not hold the process up");
    } finally { exa.close(); model.close(); }
  });

  test("WS-7: a page the model names that Naive's search did not find is not taken", async () => {
    const exa = await farSide(() => [200, FOUND]), model = await farSide(drafts("https://made-up.example.com/rival"));
    try {
      const dir = business(); await naive(dir, ["1.1.1"], { ...asModel(model), ...asSearch(exa) });
      assert.deepEqual(competitors(dir), []);
      assert.ok(model.calls.some((c) => /made-up\.example\.com\/rival is not a page Naive's search found/.test(promptOf(c))), "the model is told why");
    } finally { exa.close(); model.close(); }
  });

  test("WS-3, WS-11: a harness's own links are refused in one line and nothing is written, and the search Naive then runs carries the id of its tool call", async () => {
    const exa = await farSide(() => [200, FOUND]), model = await farSide(drafts(PAGE));
    const dir = business(), child = spawn(process.execPath, [SERVER], { env: { ...ENV, MENTURA_WORKSPACE: dirname(dir), ...asModel(model), ...asSearch(exa) } });
    try {
      const waiting = new Map<number, (_v: { content: { text: string }[]; isError: boolean }) => void>();
      let rest = "", id = 0;
      child.stdout.setEncoding("utf8").on("data", (x: string) => {
        const lines = (rest + x).split("\n"); rest = lines.pop()!;
        for (const m of lines.map((l) => JSON.parse(l) as { id?: number; result: { content: { text: string }[]; isError: boolean } })) if (m.id !== undefined) waiting.get(m.id)?.(m.result);
      });
      const tool = (name: string, args: object, meta: object = {}) => new Promise<{ content: { text: string }[]; isError: boolean }>((done) => {
        waiting.set(++id, done);
        child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method: "tools/call", params: { name, arguments: { venture: "magnanimity", ...args }, _meta: meta } })}\n`);
      });
      const links = await tool("mentura_write", { route: "purpose/competitor/test-only-rival", record: rival("https://found-by-the-harness.example.com") });
      assert.equal(links.isError, true); assert.match(links.content[0]!.text, /Naive only uses its own search\. Ask it to search instead\./);
      assert.deepEqual(competitors(dir), []); assert.ok(!textOf(dir).includes("found-by-the-harness"), "a link of the harness was kept");
      const named = await tool("mentura_write", { route: "purpose/competitor/test-only-named", record: { id: "test-only-named", name: "TEST ONLY named by a person" } });
      assert.doesNotMatch(named.content[0]!.text, /only uses its own search/, "a name with no link is no search");
      await tool("mentura_process", { process: "1.1.1" }, { "claudecode/toolUseId": "toolu_test_only" });
      assert.ok(exa.calls.length >= 1); assert.equal(searches(dir)[0]?.attributes["harness.tool_call"], "toolu_test_only");
    } finally { child.kill(); exa.close(); model.close(); }
  });
});
