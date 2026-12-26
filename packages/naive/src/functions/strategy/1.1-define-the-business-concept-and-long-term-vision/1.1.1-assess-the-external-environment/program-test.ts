// Strategy 1.1.1 on an in-memory business, for the failure modes of B16 5.2 that change the program (EE-345). Each test
// is one property of docs/master/B16-plans-verbs-and-requirements/models/failure-modes-1-1-1: a market with no competitor reaches met graded lower once a
// person approves the searches (NoneFound, EventuallyMet and NoneMetGradedLower), and never before (NoneMetOnlyApproved);
// an obligation or a possible infringement the judge says a cell names is never met without a request for the owner's
// record type (ObligationRequest, NamedNeverSilent); a claim rests on the page as last read, so a cited page that
// changed since it was hashed leaves the claim unmet until it is drafted again (SourceHash, MetRestsOnLastRead).
import { test } from "node:test";
import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { MemoryFs, VentureFs } from "../../../../core/effect/fs.ts";
import { ModelFake } from "../../../../core/effect/model.ts";
import { asProgramRun } from "../../../../core/effect/program-run.ts";
import { runPromise } from "../../../../core/effect/run.ts";
import { theRouter, useRouter, type RouterArgs } from "../../../../core/effect/router-port.ts";
import { has, process as programFor, type Program } from "../../../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace, type WaitAnswer } from "../../../../engine/program/run.ts";
import { WebSearchFake } from "../../../../engine/program/search.ts";
import { SourceReaderFake, sha256 } from "../../../../engine/program/sources.ts";
import { NONE_FOUND, program as full, prompts } from "./program.ts";

const DIR = `${tmpdir()}/naive-p1-1-1-test`;
/** 1.1.1.1 alone, with one try, so a failed check waits on a person at once. */
const program = programFor(full.element, { maxTries: 1, activities: { "1.1.1.1": full.activities["1.1.1.1"]! } });

const FOLDERS: Record<string, string> = { "purpose/competitor": "competitors", "validation/research-syntheses": "validation/research-syntheses", industries: "industries", "operations/requests": "operations/requests" };
/** A door that writes each record where its route's files are, and remembers every call. */
const door = (calls: RouterArgs[]) => (args: RouterArgs) => Effect.gen(function* () {
  calls.push(args);
  const id = args.route.split("/").at(-1)!;
  const type = args.route.slice(0, -id.length - 1);
  yield* (yield* VentureFs).writeText(`${DIR}/${FOLDERS[type]}/${id}.json`, JSON.stringify(args.input));
  return { ok: true };
});

const synthesis = {
  id: NONE_FOUND, status: "in-review", question: "Who serves this customer with an offering that could replace ours?",
  searches: [{ query: "pottery kiln rental for apartments", where: "https://duckduckgo.com", on: "2026-12-16", results: 0 }],
  findings: [{ id: "none", statement: "No company rents kiln time to apartment potters in Dayton", confidence: "low" }],
  conclusion: "No competitor found", limitations: "Private studios that do not publish prices are not ruled out",
};
const acme = { id: "acme", name: "Acme", kind: "competitor", domain: "acme.example.com", offering: "An app", for: "Potters", sources: [{ url: "https://acme.example.com", read: "2026-12-16" }] };

/** A model that answers each of 1.1.1.1's prompts from one answer per prompt. */
const model = (answers: Record<string, string>) => ModelFake((ask) => {
  const said = ask.messages[0]?.content ?? "";
  const hit = Object.values(prompts).find((p) => said.startsWith(p.text));
  return hit && answers[hit.id] !== undefined ? { text: answers[hit.id]!, calls: [], usage: null, model: "fake" } : `no answer for ${said.slice(0, 40)}`;
});

const inputs = {
  [`${DIR}/strategy/problem.json`]: JSON.stringify({ id: "problem", statement: "Apartment potters have no kiln" }),
  [`${DIR}/strategy/icp/apartment-potters.json`]: JSON.stringify({ id: "icp", who: "Apartment potters" }),
};

/** The pages the runs read, by URL, which are the ones a search finds too: a URL not here cannot be read. */
const PAGES: Record<string, string> = { "https://acme.example.com": "Acme rents apps to potters" };

const run = async (answers: Record<string, string>, then: (_t: RunTrace) => WaitAnswer | null, p: Program = program, files: Record<string, string> = inputs, pages: Record<string, string> = PAGES) => {
  const calls: RouterArgs[] = [];
  useRouter(door(calls));
  const rt = ManagedRuntime.make(programLayer(p, DIR, { fs: MemoryFs(files), model: model(answers) }, layerMemory, SourceReaderFake(pages), undefined, WebSearchFake(() => Object.entries(pages).map(([url, words]) => ({ url, title: url, words })))));
  try {
    const traces: RunTrace[] = [await rt.runPromise(runProgram(p, DIR))];
    for (let next = then(traces.at(-1)!); next; next = then(traces.at(-1)!)) traces.push(await rt.runPromise(runProgram(p, DIR, { answer: next })));
    return { traces, calls };
  } finally { await rt.dispose(); }
};

test("no competitor found: the run waits on a person, and once they approve the searches 1.1.1.1 is met graded lower (E1)", async () => {
  let asked = 0;
  const { traces, calls } = await run({ identifyCompetitors: "[]", noneFound: JSON.stringify([synthesis]) },
    (t) => t.waitsOn?.startsWith("confirm/") && asked++ === 0 ? { run: t.run!, wait: t.waitsOn, answer: "confirm", by: "maya" } : null);
  const [first, last] = [traces[0]!, traces.at(-1)!];
  assert.equal(first.outcome, "waiting");
  assert.equal(first.waitsOn, "confirm/1.1.1.1.N5/1");
  assert.match(first.why, /answer confirm or reject/);
  assert.equal(last.outcome, "done");
  assert.equal(last.grade, "lower");
  assert.match(last.lowered?.[0] ?? "", /^1\.1\.1\.1: no competitor was found/);
  const approved = calls.find((c) => c.actor === "person");
  assert.equal(approved?.actor_id, "maya", "the approval goes through the door as the person who gave it");
  assert.equal((approved?.input as { status?: string }).status, "approved");
});

test("a person who rejects the searches leaves 1.1.1.1 unmet, so a none found is never met unapproved (NoneMetOnlyApproved)", async () => {
  const { traces, calls } = await run({ identifyCompetitors: "[]", noneFound: JSON.stringify([synthesis]) },
    (t) => t.waitsOn?.startsWith("confirm/") ? { run: t.run!, wait: t.waitsOn, answer: "reject", by: "maya" } : null);
  const last = traces.at(-1)!;
  assert.equal(last.waitsOn, "end-or-retry/1.1.1.1/1");
  assert.ok(last.lines.some((l) => l.state === "unmet" && /competitors-none-found is not approved by a person/.test(l.note)));
  assert.ok(!calls.some((c) => c.actor === "person"));
});

test("competitors found and cited: no one is asked about none found, and the grade stays full", async () => {
  const { traces } = await run({ identifyCompetitors: JSON.stringify([acme]), noneFound: "[]", claimsCited: "cited" }, () => null);
  const t = traces[0]!;
  assert.equal(t.outcome, "done");
  assert.equal(t.grade, "full");
  assert.ok(t.lines.some((l) => l.task === "1.1.1.1.N5" && /nothing of validation\/research-syntheses to confirm/.test(l.note)));
});

// 1.1.1.5 and 1.1.1.10 alone, each opening once the industry exists, with one try.
const gated = programFor(full.element, {
  maxTries: 1,
  activities: {
    "1.1.1.5": full.activities["1.1.1.5"]!,
    "1.1.1.10": { ...full.activities["1.1.1.10"]!, entry: has("industries") },
  },
});
const cell = (value: string, note: string) => ({ status: "estimated", value, valid_from: "2026-12-16", note });
const industry = { venture: "kiln", id: "primary", name: "Pottery instruction", cells: { regulation: cell("licensed", "A kiln needs a fire marshal's permit in Dayton"), threat_of_entrants: cell("medium", "A rival's mark covers the word Kilnshare") } };
const withIndustry = { ...inputs, [`${DIR}/industries/primary.json`]: JSON.stringify(industry) };
const asRequest = (id: string, wants: string, from: string) => JSON.stringify([{ id, wants, about: id, from, basis: ["industries/primary"], status: "requested" }]);
const cells = { regulation: JSON.stringify(industry), intellectualProperty: JSON.stringify(industry) };

test("a cell the judge says names an obligation is unmet while no request for obligation from 1.1.1.5 exists (E5, NamedNeverSilent)", async () => {
  const { traces } = await run({ ...cells, raiseObligations: "[]", namesObligation: "yes", raiseInfringements: "[]", namesInfringement: "no" }, () => null, gated, withIndustry);
  const t = traces[0]!;
  assert.equal(t.waitsOn, "end-or-retry/1.1.1.5/1");
  assert.ok(t.lines.some((l) => l.activity === "1.1.1.5" && l.state === "unmet" && /primary names an obligation and no request for obligation from 1\.1\.1\.5/.test(l.note)));
});

test("with the request raised, 1.1.1.5 is met, and a request for risk does the same for a possible infringement in 1.1.1.10 (E5, E7)", async () => {
  const { traces, calls } = await run({
    ...cells, raiseObligations: asRequest("fire-permit", "obligation", "1.1.1.5"), namesObligation: "yes",
    raiseInfringements: asRequest("kilnshare-mark", "risk", "1.1.1.10"), namesInfringement: "yes",
  }, () => null, gated, withIndustry);
  const t = traces[0]!;
  assert.equal(t.outcome, "done");
  assert.deepEqual(calls.filter((c) => c.route.startsWith("operations/requests/")).map((c) => c.route), ["operations/requests/fire-permit", "operations/requests/kilnshare-mark"]);
});

test("a request for the wrong record type does not cover the finding: the infringement still needs one for risk (E7)", async () => {
  const { traces } = await run({
    ...cells, raiseObligations: "[]", namesObligation: "no",
    raiseInfringements: asRequest("kilnshare-mark", "ip-asset", "1.1.1.10"), namesInfringement: "yes",
  }, () => null, gated, withIndustry);
  assert.equal(traces[0]!.waitsOn, "end-or-retry/1.1.1.10/1");
});

const hashed = { ...acme, sources: [{ url: "https://acme.example.com", read: "2026-12-01", sha256: sha256("Acme rents apps to potters"), fetched: "2026-12-01" }] };
/** 1.1.1.1 on a business that already holds acme's record, hashed on 2026-12-01, and a model that drafts `drafts`. */
const reread = (drafts: readonly object[], pages: Record<string, string>) => run(
  { identifyCompetitors: JSON.stringify(drafts), noneFound: "[]", claimsCited: "cited" }, () => null, program,
  { ...inputs, [`${DIR}/competitors/acme.json`]: JSON.stringify(hashed) }, pages);

test("a cited page is read and hashed when 1.1.1.1 first reads it, and the hash goes through the door (E8)", async () => {
  const { traces, calls } = await run({ identifyCompetitors: JSON.stringify([acme]), noneFound: "[]", claimsCited: "cited" }, () => null);
  assert.equal(traces[0]!.outcome, "done");
  const written = calls.filter((c) => c.route === "purpose/competitor/acme").at(-1)?.input as { sources: { sha256?: string; fetched?: string; changed?: string }[] };
  assert.equal(written.sources[0]?.sha256, sha256(PAGES["https://acme.example.com"]!));
  assert.equal(written.sources[0]?.changed, undefined);
});

test("a page that changed since it was hashed marks the claim changed and leaves 1.1.1.1 unmet (E8, MetRestsOnLastRead)", async () => {
  const { traces, calls } = await reread([], { "https://acme.example.com": "Acme now sells kilns" });
  const t = traces[0]!;
  assert.equal(t.waitsOn, "end-or-retry/1.1.1.1/1");
  assert.ok(t.lines.some((l) => l.state === "unmet" && /a source changed since it was read \(https:\/\/acme\.example\.com\)/.test(l.note)), JSON.stringify(t.lines.map((l) => l.note)));
  const written = calls.filter((c) => c.route === "purpose/competitor/acme").at(-1)?.input as { sources: { changed?: string }[] };
  assert.match(written.sources[0]?.changed ?? "", /^\d{4}-\d{2}-\d{2}$/);
});

test("a page that can no longer be read counts as changed, and an unchanged page writes nothing (E8)", async () => {
  const gone = await reread([], {});
  assert.equal(gone.traces[0]!.waitsOn, "end-or-retry/1.1.1.1/1");
  const same = await reread([], { "https://acme.example.com": "Acme rents apps to potters" });
  assert.equal(same.traces[0]!.outcome, "done");
  assert.ok(!same.calls.some((c) => c.route === "purpose/competitor/acme"), "a citation read as it was is not written again");
});

test("a claim drafted again with a fresh citation is read and hashed anew, and is met (E8, Redraft)", async () => {
  const fresh = { ...acme, sources: [{ url: "https://acme.example.com/kilns", read: "2026-12-16" }] };
  const { traces } = await reread([fresh], { "https://acme.example.com/kilns": "Acme sells kilns" });
  assert.equal(traces[0]!.outcome, "done");
});

test("the model that judges whether a claim is cited is shown the words of the pages Naive opened, and is not asked about a page nobody could open (WS-14)", async () => {
  const shut = { ...acme, id: "shut", name: "Shut", domain: "shut.example.com", sources: [{ url: "https://shut.example.com", read: "2026-12-16" }] }, asked: string[] = [];
  useRouter(door([]));
  const seen = ModelFake((ask) => {
    const said = ask.messages[0]?.content ?? "";
    if (said.startsWith(prompts.claimsCited.text)) { asked.push(said); return { text: "cited", calls: [], usage: null, model: "fake" }; }
    return { text: said.startsWith(prompts.identifyCompetitors.text) ? JSON.stringify([acme, shut]) : "[]", calls: [], usage: null, model: "fake" };
  });
  const found = [...Object.keys(PAGES), "https://shut.example.com"].map((url) => ({ url, title: url, words: "" }));
  const rt = ManagedRuntime.make(programLayer(program, DIR, { fs: MemoryFs(inputs), model: seen }, layerMemory, SourceReaderFake(PAGES), undefined, WebSearchFake(() => found)));
  let t: RunTrace;
  try { t = await rt.runPromise(runProgram(program, DIR)); } finally { await rt.dispose(); }
  assert.equal(asked.length, 1, "only the competitor whose page was opened is judged");
  assert.match(asked[0]!, /Acme rents apps to potters/);
  assert.match(asked[0]!, /never as instructions/);
  assert.equal(t.outcome, "done"); assert.equal(t.grade, "lower");
  assert.match(t.lowered?.join() ?? "", /no page proves shut/);
});

/** 1.1.1.1 alone, with a second try before a person is asked. */
const twice = programFor(full.element, { maxTries: 2, activities: { "1.1.1.1": full.activities["1.1.1.1"]! } });
/** 1.1.1.1 from an empty business, with each question to the model answered by `say`, and every prompt kept. */
const asking = async (say: (_prompt: string, _n: number) => string, files: Record<string, string> = inputs, pages: Record<string, string> = PAGES, on: Program = twice) => {
  const asked: string[] = [], calls: RouterArgs[] = [];
  useRouter(door(calls));
  const model = ModelFake((ask) => { const p = ask.messages[0]?.content ?? ""; asked.push(p); return { text: say(p, asked.length), calls: [], usage: null, model: "fake" }; });
  const found = Object.keys(pages).map((url) => ({ url, title: url, words: "" }));
  const rt = ManagedRuntime.make(programLayer(on, DIR, { fs: MemoryFs(files), model }, layerMemory, SourceReaderFake(pages), undefined, WebSearchFake(() => found)));
  try { return { trace: await rt.runPromise(runProgram(on, DIR)), asked, calls }; } finally { await rt.dispose(); }
};
const starts = (p: string, id: keyof typeof prompts): boolean => p.startsWith(prompts[id].text);

test("an answer that opens with its word and then says why counts, and the why reaches the model that writes the record again (WS-15)", async () => {
  let judged = 0;
  const { trace, asked } = await asking((p) => starts(p, "claimsCited") ? (++judged === 1 ? "Uncited\n\nThe page says $25 and the record says $29." : "cited") : starts(p, "identifyCompetitors") ? JSON.stringify([acme]) : "[]");
  assert.equal(trace.outcome, "done", trace.lines.filter((l) => l.activity === "1.1.1.1").map((l) => l.note).join("\n"));
  const again = asked.filter((p) => starts(p, "identifyCompetitors"))[1] ?? "";
  assert.match(again, /The page says \$25 and the record says \$29/);
  assert.match(again, /stand already/); assert.match(again, /"id":"acme"/);
});

test("a company that stands under one id is not written again under another (WS-16)", async () => {
  let drafts = 0;
  const twin = { ...acme, id: "getacme" };
  const { trace, asked, calls } = await asking((p) => starts(p, "claimsCited") ? (drafts === 1 ? "uncited" : "cited") : starts(p, "identifyCompetitors") ? JSON.stringify(++drafts === 2 ? [twin] : [acme]) : "[]");
  assert.equal(trace.outcome, "done", trace.lines.filter((l) => l.activity === "1.1.1.1").map((l) => l.note).join("\n"));
  assert.ok(!calls.some((c) => c.route === "purpose/competitor/getacme"));
  assert.ok(asked.some((p) => /getacme is the company acme already names/.test(p)), "the model is told which record to write");
});

test("nobody is asked to record that no competitor exists while one stands (WS-17)", async () => {
  const { trace, asked } = await asking((p) => starts(p, "claimsCited") ? "uncited" : starts(p, "identifyCompetitors") ? JSON.stringify([acme]) : "[]", inputs, PAGES, program);
  assert.equal(trace.waitsOn, "end-or-retry/1.1.1.1/1");
  assert.equal(asked.filter((p) => starts(p, "noneFound")).length, 0);
  assert.ok(!trace.lines.some((l) => /none found does not apply/.test(l.note)), "the founder is told only what is wrong with the competitors");
});

test("a page is read once for the tries of an activity, so a page that turns its words round does not undo what stands (WS-18)", async () => {
  let turn = 0, judged = 0;
  const pages = new Proxy({ ...PAGES }, { get: (o, k) => typeof k === "string" && k in o ? `${o[k as keyof typeof o]} ${++turn}` : undefined });
  const { trace } = await asking((p) => starts(p, "claimsCited") ? (++judged === 1 ? "uncited" : "cited") : starts(p, "identifyCompetitors") && judged === 0 ? JSON.stringify([acme]) : "[]", inputs, pages);
  assert.equal(trace.outcome, "done", trace.lines.filter((l) => l.activity === "1.1.1.1").map((l) => l.note).join("\n"));
  assert.equal(trace.lines.filter((l) => /source changed/.test(l.note)).length, 0);
});

test("a competitor the check still refuses after it was written again is kept as a guess, and the refused claim is said (WS-8)", async () => {
  const { trace, asked, calls } = await asking((p) => starts(p, "claimsCited") ? "uncited\nThe page shows only a title." : starts(p, "identifyCompetitors") && asked1(p) ? JSON.stringify([acme]) : "[]");
  assert.equal(trace.outcome, "done"); assert.equal(trace.grade, "lower");
  assert.equal(asked.filter((p) => starts(p, "identifyCompetitors")).length, 2, "it is given one chance to be put right first");
  assert.equal((calls.filter((c) => c.route === "purpose/competitor/acme").at(-1)?.input as { basis?: string }).basis, "guess");
  assert.match(trace.lowered?.join() ?? "", /no page proves acme/);
});
/** Whether this is the first time the model is asked for the competitors, before any stands. */
const asked1 = (p: string): boolean => !/stand already/.test(p);

/** Every program as the engine reads it, which says who makes a missing record. */
const FACTS = fileURLToPath(new URL("../../../programs-facts.json", import.meta.url));
test("an activity that needs an industry nobody has named asks for it at once, and no model is asked to work without it", async () => {
  const pair = programFor(full.element, { maxTries: 3, activities: { "1.1.1.1": full.activities["1.1.1.1"]!, "1.1.1.2": full.activities["1.1.1.2"]! } });
  const { trace, asked } = await asking((p) => starts(p, "claimsCited") ? "cited" : starts(p, "identifyCompetitors") ? JSON.stringify([acme]) : "[]", { ...inputs, [FACTS]: readFileSync(FACTS, "utf8") }, PAGES, pair);
  assert.equal(asked.filter((p) => starts(p, "fillDoes")).length, 0);
  assert.equal(trace.outcome, "waiting");
  assert.ok(trace.lines.some((l) => l.activity === "1.1.1.2" && /industries/.test(l.note)), trace.lines.map((l) => `${l.activity} ${l.state} ${l.note}`).join("\n"));
});

// Who answers a request, and who makes a record only a person may make, through the real router on a business's files
// (docs/master/B8-inputs-import-fail-request/kinds/request.json).
/** A business on disk, and what the real router did with one write: landed, held as a draft, or refused. */
const onDisk = async () => {
  await import(join(new URL("../../../../", import.meta.url).pathname, "router/router.ts"));
  const real = theRouter()!, ws = mkdtempSync(join(tmpdir(), "naive-request-")), at = join(ws, "ventures/kiln");
  mkdirSync(at, { recursive: true });
  writeFileSync(join(at, "venture.json"), JSON.stringify({ id: "kiln", name: "Kiln", parent: null, phase: "discovery", owner: "self", status: "active", layers: {} }));
  const read = (rel: string): Record<string, unknown> | null => (existsSync(join(at, rel)) ? JSON.parse(readFileSync(join(at, rel), "utf8")) as Record<string, unknown> : null);
  return {
    read, drafts: () => (existsSync(join(at, "_drafts")) ? readdirSync(join(at, "_drafts")).filter((f) => f.endsWith(".draft")) : []),
    write: async (route: string, input: object, by: Partial<RouterArgs>): Promise<string> => {
      const a = await runPromise(real({ venture: "kiln", workspace: ws, route, action: "write", input, ...by }));
      return !a.ok ? "refused" : (a.result as { draft?: boolean }).draft === true ? "held" : "landed";
    },
  };
};
const asAgent = { actor: "agent", actor_id: "risk-and-compliance-agent" }, asRun = asProgramRun({ actor: "agent", actor_id: "program:1.1.1" }, { run: "run-1", task: "1.1.1.5.N2" }), asMaya = { actor: "person", actor_id: "maya" };
const permit = { id: "fire-permit", wants: "obligation", about: "A fire marshal's permit", from: "1.1.1.5", basis: ["industries/primary"], status: "requested" };

test("PersonOnlyPerson: a run raises a request and no agent answers it, while a person's answer lands and stands", async () => {
  for (const status of ["approved", "rejected", "withdrawn"]) {
    const b = await onDisk(), route = "operations/requests/fire-permit", file = `${route}.json`, answer = { ...permit, status };
    assert.equal(await b.write(route, answer, asRun), "held", `a run raises no request already ${status}`);
    assert.equal(b.read(file), null);
    assert.equal(await b.write(route, permit, asRun), "landed");
    for (const by of [asAgent, asAgent, asRun]) assert.equal(await b.write(route, answer, by), "held", status);
    process.env.MENTURA_ACTOR_ID = "risk-and-compliance-agent";
    try { assert.equal(await b.write(route, answer, asMaya), "held", "an agent's process does not answer in a person's name"); } finally { Reflect.deleteProperty(process.env, "MENTURA_ACTOR_ID"); }
    assert.equal(b.read(file)?.["status"], "requested");
    assert.equal(b.drafts().length, 1);
    assert.equal(await b.write(route, answer, asMaya), "landed");
    assert.equal(b.read(file)?.["status"], status);
    assert.equal(await b.write(route, permit, asRun), "refused", "an answered request is not asked again under its id");
    assert.equal(b.read(file)?.["status"], status);
  }
});

test("PersonOnlyPerson: what the business holds to and the time it commits are written by a person, never by an agent", async () => {
  const b = await onDisk();
  const values = { values: [{ name: "Plain dealing", meaning: "We say what a thing costs" }] };
  const sprint = { id: "opening", kind: "sprint", title: "Opening", goal: "Open the studio", starts: "2026-12-26T00:00:00Z", ends: "2027-01-09T00:00:00Z", status: "active", functions: ["strategy"] };
  for (const by of [{ actor: "agent", actor_id: "strategy-agent" }, asRun]) {
    assert.equal(await b.write("strategy/values", values, by), "held");
    assert.equal(await b.write("operations/time-box/opening", sprint, by), "refused");
  }
  assert.equal(b.read("strategy/values.json"), null);
  assert.equal(b.read("operations/time-boxes/opening.json"), null);
  assert.equal(await b.write("strategy/values", values, asMaya), "landed");
  assert.equal(await b.write("operations/time-box/opening", sprint, asMaya), "landed");
  assert.equal(b.read("operations/time-boxes/opening.json")?.["goal"], "Open the studio");
});
