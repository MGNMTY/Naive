// Tests the validation study's support (VALIDATION_STUDY_DESIGN section 5): the interview, feedback and bug
// records, the shared telemetry schema and writer, and the feedback router. No network: Jev and the telemetry sender
// are stubs.
//
//   node packages/naive/src/interfaces/tests/validation-study-test.ts

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { call, resolve } from "../../router/router.ts";
import { route } from "../../engine/feedback-route.ts";
import { events, flush, record, refuse, ventureHash } from "../../engine/telemetry.ts";
import { summary } from "../../engine/bugs.ts";

const repo = new URL("../../../../..", import.meta.url).pathname;
let failed = 0;
const expect = (name: string, ok: unknown, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${detail}`}`); if (!ok) failed++; };
const ws = mkdtempSync(join(tmpdir(), "validation-study-test-"));
const env: NodeJS.ProcessEnv = { ...process.env, MENTURA_WORKSPACE: ws };
delete env.MENTURA_ACTOR_ID;
delete process.env.MENTURA_ACTOR_ID;
const cli = (...a: string[]) => spawnSync("node", [join(repo, "packages/naive/src/interfaces/cli/mentura.ts"), ...a], { encoding: "utf8", env });
const naive = (...a: string[]) => spawnSync("node", [join(repo, "packages/naive/src/interfaces/cli/naive.ts"), ...a], { encoding: "utf8", env });
const routesMd = () => readFileSync(join(repo, "docs/reference/ROUTES.md"), "utf8");
const json = (o: unknown) => JSON.stringify(o, null, 2) + "\n";
const put = (f: string, o: unknown) => { mkdirSync(join(f, ".."), { recursive: true }); writeFileSync(f, json(o)); };
const valid = (schema: string, o: unknown) => { const f = join(ws, `v-${Math.random().toString(36).slice(2)}.json`); writeFileSync(f, JSON.stringify(o)); const r = spawnSync(process.execPath, [join(repo, "packages/naive/src/records/validate.ts"), "--schema", schema, "--file", f], { encoding: "utf8" }); rmSync(f); return r.status === 0; };

// A stand-in judge (EE-252): answers every question with one Choice, the option and confidence its arguments name,
// counts each call in a log when given one, and fails like a network error when the option is "fail".
const fakeJudge = join(ws, "fake-judge.ts");
writeFileSync(fakeJudge, `import { appendFileSync } from "node:fs";
let s = ""; for await (const c of process.stdin) s += c;
const [choice, conf, log] = process.argv.slice(2);
if (log) appendFileSync(log, "asked\\n");
if (choice === "fail") { console.error("network"); process.exit(1); }
const req = JSON.parse(s);
console.log(JSON.stringify({ model: "jev-test", answers: Object.fromEntries(Object.keys(req.questions).map((k) => [k, { type: "choice", choice, probabilities: {}, confidence: Number(conf) }])) }));
`);
const judgeSays = (choice: string, conf: number, log?: string) => ["node", fakeJudge, choice, String(conf), ...(log ? [log] : [])];
const init = cli("init", join(ws, "ventures/vs"), "--id", "vs", "--layers", "purpose");
expect("a venture to test in", init.status === 0, init.stderr);
const dir = join(ws, "ventures/vs");
const cfg = (c: unknown) => writeFileSync(join(dir, "naive.config.json"), json(c));
// The validation routes are written by strategy 1.1.2, the program the old run-experiment became (B15 section 9). It
// waits on a meeting that walked strategy 1.1.1 and on a live pre-registration (EE-217, EE-220). Those locks are tested
// in prerequisites-test.ts, so a person settles both in each venture here first.
const settleStrategyLocks = async (venture: string, at: string): Promise<void> => {
  mkdirSync(join(at, "operations/meetings"), { recursive: true });
  writeFileSync(join(at, "operations/meetings/strategy-intake.json"), json({ id: "strategy-intake", title: "Strategy intake", goal: "Settle the strategy brief.", outcome_expected: ["a record"], workflow: "strategy/1.1.1", called_by: "founder", attendees: [{ id: "founder", kind: "person" }], status: "closed", agenda: [{ id: "work", title: "Work", status: "done" }], outcome: { reached: "yes", summary: "Settled." } }));
  const planned = await call({ venture, route: "strategy/pre-registration/ask-founders", action: "write", actor: "person", workspace: ws, input: {
    id: "ask-founders", status: "draft",
    thesis: { statement: "Founders lose a week deciding what to build", falsified_if: "Fewer than half of the founders asked say so" },
    assumptions: [{ id: "founders-answer", statement: "A founder answers the question", criticality: "high", uncertainty: "high" }],
    method: { who: "solo founders", how_many: 10, recruitment: "every founder in the sample frame, no selection", asked_or_observed: "how long deciding what to build takes" },
    measures: [{ id: "share", statement: "the share that say it takes a week", threshold: { operator: ">=", value: 50, unit: "%", set_by: "founder" }, judged_by: "2027-06-30" }],
    exclusions: [{ statement: "a founder who is a tester already", why: "they have used it" }],
    on_pass: { action: "persevere", what: "build the ranking" },
    on_fail: { action: "pivot", what: "ask a different founder" },
  } });
  if (!planned.ok) throw new Error(JSON.stringify(planned));
};
await settleStrategyLocks("vs", dir);

// Records.
{
  const interview = { id: "i-01", person: "p-01", icp: "solo-founder", consent: { given: true, at: "2026-10-30T10:00:00Z", method: "verbal-recorded" }, transcript: { source: "raw/sources/i-01" },
    bottlenecks: ["deciding what to build next"], current_solutions: [{ for: "deciding what to build next", what_it_does: "a Notion list", what_it_doesnt: "rank by value" }],
    chosen_problem: "deciding what to build next", prediction: { with_naive: "decides in a day", status_quo: "a week" }, follow_up: { date: "2026-11-13", outcome_vs_prediction: "matched", evidence: ["e-1"] } };
  expect("an interview record is valid", valid("validation-interview.schema.json", interview));
  expect("an interview needs consent", !valid("validation-interview.schema.json", { ...interview, consent: undefined }));
  expect("an interview's person is an anonymised ref, not a name", !valid("validation-interview.schema.json", { ...interview, person: "Jane Doe" }));
  expect("a bug needs severity P0 to P3", valid("bug.schema.json", { id: "b-1", title: "crash", severity: "P1", status: "open", found_in: "0.5.0" }) && !valid("bug.schema.json", { id: "b-1", title: "crash", severity: "P5", status: "open", found_in: "0.5.0" }));
  expect("a feedback record is valid", valid("validation-feedback.schema.json", { id: "f-1", at: "2026-10-30T10:00:00Z", tester: "t", capability: "venture", checkpoint: "venture-created", answers: { ease: 4 }, routed_to: "validation/feedback", routing: { model: "fallback", confidence: 0.5, fallback: true } }));
  const rec = (tester: string) => ({ id: "f-2", at: "2026-10-30T10:00:00Z", tester, capability: "venture", checkpoint: "c", answers: {} });
  expect("a feedback record takes an anonymous tester id and refuses an email", valid("validation-feedback.schema.json", rec("t-1")) && !valid("validation-feedback.schema.json", rec("jane@example.com")));
  const routes = ["validation/interviews/[id]", "validation/feedback/[id]", "product/bugs/[id]"];
  const r = await call({ venture: "vs", route: "validation/interviews", action: "layout", workspace: ws });
  expect("the router has routes for interviews, feedback and bugs", r.ok && routes.every((x) => resolve(x).r?.route === x && resolve(x).r?.actions.includes("write")), JSON.stringify(r).slice(0, 200));
  const w = await call({ venture: "vs", route: "validation/interviews/i-01", action: "write", input: interview, actor: "person", workspace: ws });
  expect("a person writes an interview through the router", w.ok && existsSync(join(dir, "validation/interviews/i-01.json")), JSON.stringify(w));
  put(join(dir, "product/bugs/b-1.json"), { id: "b-1", title: "setup crashes", severity: "P0", status: "open", found_in: "0.5.0" });
  put(join(dir, "product/bugs/b-2.json"), { id: "b-2", title: "typo", severity: "P3", status: "open", found_in: "0.5.0" });
  put(join(dir, "product/bugs/b-3.json"), { id: "b-3", title: "slow", severity: "P1", status: "fixed", found_in: "0.5.0", fixed_in: "0.5.1" });
  const s = summary(dir);
  expect("naive bugs: not stable while a P0 is open; fixed and P3 bugs do not count", !s.stable && s.blocking.length === 1 && s.blocking[0].id === "b-1", JSON.stringify(s));
  const out = naive("bugs", "--venture", dir);
  expect("naive bugs prints the open P0/P1", out.status === 0 && /not stable: 1 open P0\/P1/.test(out.stdout) && /b-1/.test(out.stdout), out.stdout + out.stderr);
}

// Telemetry.
{
  const e = { name: "route.write", capability: "strategy", session: "s-1234", duration_ms: 12, outcome: "ok", source: "plugin-beta" };
  expect("telemetry is off by default: nothing is written", !record(dir, e).written && !existsSync(join(dir, ".naive/telemetry.jsonl")));
  cfg({ telemetry: { enabled: true } });
  const w = record(dir, e);
  expect("opted in, an event is written to .naive/telemetry.jsonl with the venture id hashed", w.written && events(dir).length === 1 && events(dir)[0].venture === ventureHash(dir, "vs") && !JSON.stringify(events(dir)).includes('"vs"'), JSON.stringify(w));
  const salted = mkdtempSync(join(tmpdir(), "vs-salt-"));
  writeFileSync(join(salted, "venture.json"), JSON.stringify({ id: "vs" }));
  expect("the venture hash is salted per venture: the bare id's hash and another venture's hash of the same id differ", events(dir)[0].venture !== createHash("sha256").update("vs").digest("hex").slice(0, 16) && ventureHash(salted, "vs") !== events(dir)[0].venture);
  expect("telemetry refuses free text in at", !record(dir, { ...e, at: "Jane Doe said pricing is too high" }).written);
  expect("telemetry refuses free text in source", !record(dir, { ...e, source: "customer list: Bob, Alice" }).written && !refuse({ ...events(dir)[0], source: "mentura" }));
  expect("an event is valid against telemetry.schema.json", valid("telemetry.schema.json", events(dir)[0]));
  expect("telemetry refuses record contents", !record(dir, { ...e, input: { statement: "secret plan" } }).written);
  expect("telemetry refuses a _private path", !record(dir, { ...e, name: "route.read", capability: "strategy", session: "_private/x" }).written && !valid("telemetry.schema.json", { ...events(dir)[0], path: "_private/people.json" }));
  let sent: unknown[] = [];
  const send = async (b: unknown[]) => { sent = sent.concat(b); };
  expect("nothing is sent while telemetry.send is off", (await flush(dir, { send })).sent === 0 && sent.length === 0);
  cfg({ telemetry: { enabled: true, send: true } });
  expect("send without a person who set it sends nothing", (await flush(dir, { send })).sent === 0 && sent.length === 0);
  cfg({ telemetry: { enabled: true, send: true, set_by: { person: "Torian", at: "2026-10-30T10:00:00Z" } } });
  expect("a person turned sending on: waiting events are sent once", (await flush(dir, { send })).sent === 1 && (await flush(dir, { send })).sent === 0 && sent.length === 1);
  expect("check-config accepts the telemetry settings", spawnSync("node", [join(repo, "packages/naive/src/checks/check-config.ts"), dir], { encoding: "utf8", env }).status === 0);
  rmSync(join(dir, "naive.config.json"));
}

// Feedback routing, through the judge seam with a stand-in judge.
{
  const fb = { capability: "venture", answers: { confusing: "setup crashed when I named the venture" } };
  const calls = join(ws, "no-consent.log");
  const noConsent = await route(fb, { cmd: judgeSays("decisions", 0.99, calls) });
  expect("with no consent the fallback routes and the judge is never asked", noConsent.fallback && noConsent.destination === "product/bugs" && noConsent.model === "fallback" && !existsSync(calls), JSON.stringify(noConsent));
  const sure = await route(fb, { cmd: judgeSays("decisions", 0.97), send: true });
  expect("with consent, the judge's Choice at 0.95 or more is accepted, named by its model", sure.model === "jev-test" && sure.destination === "decisions" && !sure.fallback, JSON.stringify(sure));
  const unsure = await route(fb, { cmd: judgeSays("decisions", 0.9), fallback: () => ({ destination: "inbox", confidence: 0.6, model: "stub" }), send: true });
  expect("below 0.95 the injected fallback decides", unsure.fallback && unsure.destination === "inbox" && unsure.model === "stub", JSON.stringify(unsure));
  const broken = await route(fb, { cmd: judgeSays("fail", 0), send: true });
  expect("a judge failure falls back", broken.fallback && broken.destination === "product/bugs");
  const offList = await route(fb, { cmd: judgeSays("the moon", 0.99), send: true });
  expect("an answer that is not one of the destinations is not used", offList.fallback && offList.destination === "product/bugs", JSON.stringify(offList));
}

// Feedback reaches the judge only under the venture's judge.send with a named person: a judge alone is not consent.
{
  const sentLog = join(ws, "sent.log");
  const sentCount = () => existsSync(sentLog) ? readFileSync(sentLog, "utf8").split("\n").filter(Boolean).length : 0;
  const cmd = judgeSays("decisions", 0.99, sentLog);
  const fb = { capability: "venture", answers: { confusing: "the judge routes this one" } };
  await route(fb, { dir, cmd });
  expect("a judge alone sends nothing", sentCount() === 0, String(sentCount()));
  put(join(dir, "naive.config.json"), { judge: { send: true, set_by: { person: "torian", at: "2026-11-28T10:00:00Z" } } });
  const consented = await route(fb, { dir, cmd });
  expect("the venture's judge.send lets feedback reach the judge", sentCount() === 1 && consented.model === "jev-test" && consented.destination === "decisions", JSON.stringify(consented));
  const logged = readFileSync(join(dir, ".naive/judge-answers.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l)).at(-1);
  expect("the routed answer is in the judge answer log with its site and model", logged?.site === "feedback-route" && logged?.model === "jev-test" && logged?.asked.join() === "destination", JSON.stringify(logged));
  rmSync(join(dir, "naive.config.json"));
}

// Telemetry slugs, study data kept out of releases, and .naive/ never routed.
{
  // Telemetry slugs are bounded, and flush re-checks each line.
  const ev = { name: "route.write", capability: "core", session: "abcd-1234", outcome: "ok" };
  const at = "2026-10-30T10:00:00Z";
  const venture = "0123456789abcdef";
  const bounded = (o: Record<string, unknown>) => refuse({ ...ev, at, venture, ...o });
  expect("telemetry takes a slug at the bound", !bounded({ name: `a${"b".repeat(31)}`, capability: `a${"b".repeat(31)}` }));
  for (const o of [{ name: "jane-doe-at-x-com-said-pricing-is-too-high" }, { capability: "jane-doe-at-x-com-said-pricing-is-too-high" }, { session: "a".repeat(65) }, { session: "abc" }]) {
    expect(`telemetry refuses ${Object.keys(o)[0]} ${Object.values(o)[0].slice(0, 12)}`, !!bounded(o) && !valid("telemetry.schema.json", { ...ev, at, venture, ...o }));
  }
  for (const person of [{ x: 1 }, " "]) {
    put(join(dir, "naive.config.json"), { telemetry: { enabled: true, send: true, set_by: { person, at } } });
    expect(`telemetry refuses set_by.person ${JSON.stringify(person)}`, (await flush(dir, { send: () => { throw new Error("sent"); } })).sent === 0);
  }
  put(join(dir, "naive.config.json"), { telemetry: { enabled: true, send: true, set_by: { person: "torian", at } } });
  await flush(dir, { send: () => {} });
  const tf = join(dir, ".naive/telemetry.jsonl");
  const good = JSON.stringify({ ...ev, at, venture });
  writeFileSync(tf, readFileSync(tf, "utf8") + [JSON.stringify({ ...ev, at, venture, note: "SECRET" }), JSON.stringify({ ...ev, at, venture: "SECRET" }), "not json", good].join("\n") + "\n");
  const flushed: unknown[] = [];
  const fl = await flush(dir, { send: (b) => flushed.push(...b) });
  expect("flush skips bad lines and sends the good one", fl.sent === 1 && "skipped" in fl && fl.skipped === 3 && JSON.stringify(flushed) === `[${good}]`, JSON.stringify(fl));
  expect("flush does not retry skipped lines", (await flush(dir, { send: () => { throw new Error("resent"); } })).sent === 0);
  rmSync(join(dir, "naive.config.json"));

  // Study data never reaches a release, confirmed or not.
  {
    const name = "rel";
    const rd = join(ws, "ventures", name);
    const r = (...a: string[]) => cli(...a);
    expect("release venture created", r("init", rd, "--id", name, "--layers", "purpose").status === 0);
    await settleStrategyLocks(name, rd);
    const fb = { id: "f-9", at, tester: "t1", capability: "venture", checkpoint: "venture-created", answers: { ease: 4, confusing: "SECRET-FEEDBACK" } };
    const iv = { id: "i-01", person: "p-01", icp: "solo-founder", consent: { given: true, at, method: "verbal-recorded" }, transcript: { source: "raw/sources/i-01" }, bottlenecks: ["SECRET-INTERVIEW"], current_solutions: [{ for: "x", what_it_does: "a", what_it_doesnt: "b" }], chosen_problem: "x", prediction: { with_naive: "a", status_quo: "b" }, follow_up: { date: "2026-11-13", outcome_vs_prediction: "matched", evidence: ["e-1"] } };
    expect("a person writes feedback", (await call({ venture: name, route: "validation/feedback/f-9", action: "write", input: fb, actor: "person", workspace: ws })).ok);
    const wi = await call({ venture: name, route: "validation/interviews/i-01", action: "write", input: iv, actor: "person", workspace: ws });
    expect("a person writes an interview", wi.ok, JSON.stringify(wi).slice(0, 300));
    const build = () => spawnSync("node", [join(repo, "packages/naive/src/router/orchestration/build-release.ts"), rd, "--now", "2026-10-30T00:00:00Z"], { encoding: "utf8", env });
    const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
    const leaks = (d: string) => walk(d).filter((f) => readFileSync(f, "utf8").includes("SECRET-"));
    const left = () => JSON.parse(readFileSync(join(rd, ".release/release.json"), "utf8")).left_out.map((x: { file: string }) => x.file);
    const study = ["validation/feedback/f-9.json", "validation/interviews/i-01.json"];
    const b1 = build();
    expect("a person's feedback and interview stay out of the release", b1.status === 0 && !leaks(join(rd, ".release")).length && study.every((f) => left().includes(f)), b1.stderr + leaks(join(rd, ".release")));
    const base = r("baseline", "--venture", name, "--as", "person");
    const b2 = build();
    expect("they stay out after mentura baseline --as person", base.status === 0 && b2.status === 0 && !leaks(join(rd, ".release")).length && study.every((f) => left().includes(f)), base.stderr + b2.stderr);
    const out = join(ws, "release-export");
    const ex = spawnSync("node", ["-e", `import(${JSON.stringify(join(repo, "packages/naive/src/router/orchestration/releases.ts"))}).then((m) => m.exportRelease(${JSON.stringify(rd)}, ${JSON.stringify(out)}))`], { encoding: "utf8", env });
    expect("the export holds neither", ex.status === 0 && !leaks(out).length, ex.stderr);
  }

  // .naive/ is never routed: telemetry stays on this machine.
  expect("system/telemetry is not a route", await call({ venture: "vs", route: "system/telemetry", action: "read", workspace: ws, actor: "person" }).then((r: { ok: boolean }) => !r.ok));
  expect("the route table has no route into .naive/", !routesMd().includes("`.naive/"));
}

rmSync(ws, { recursive: true, force: true });
console.log(failed ? `\n${failed} failing` : "\nall passing");
process.exit(failed ? 1 : 0);
