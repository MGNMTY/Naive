// What Daedalus's rules establish, worked out as an assurance case from the rule registry and the SARIF log of the
// rule runs (EE-757, EE-728). The words and shapes are those of OMG's Structured Assurance Case Metamodel 2.3
// (formal/23-05-08); each case names the clause it holds us to. Nothing here is stored: the case is a pure reading
// of the log.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Log } from "sarif";
import type { RuleRunReport } from "./dispatch.ts";
import { RULES } from "./registry.ts";
import { sarifOf } from "./sarif.ts";
import { assuranceCaseOf, type AssuranceCase, type TopClaim } from "./assurance.ts";

const live = RULES.filter((r) => !r.retired);
const required = live.filter((r) => r.lands === "required");
const advisory = live.filter((r) => r.lands === "advisory");
const LOCATED = "daedalus:config-manifest";
const whole = required.filter((r) => r.id !== LOCATED);
const TOP: TopClaim = { gid: "claim:build:demo", name: "demo is fit to merge", description: "The change of the build demo breaks none of the rules a change must pass." };
const OPTIONS = { at: "2026-12-28T15:00:00Z", logLocation: "daedalus-rules.sarif" };

const ran = (id: string, failed: boolean): RuleRunReport => {
  const r = live.find((x) => x.id === id)!;
  return { id, ok: !failed || r.lands === "advisory", severity: r.severity, lands: r.lands, exitCode: failed ? 1 : 0, findingsCount: failed ? 1 : 0, baseline: r.list ?? null, summary: failed ? `FAIL  ${id}: ${r.says}` : `OK  ${id}`, output: "" };
};
/** A log in which every rule passed except those named. */
const logOf = (opts: { failed?: readonly string[]; left?: readonly string[]; couldNotRun?: readonly string[]; findings?: number } = {}): Log => {
  const skip = new Set([...(opts.left ?? []), ...(opts.couldNotRun ?? [])]);
  const reports = live.filter((r) => !skip.has(r.id)).map((r): RuleRunReport => {
    if (r.id === LOCATED && opts.findings !== undefined) {
      return { ...ran(r.id, opts.findings > 0), findingsCount: opts.findings, findings: Array.from({ length: opts.findings }, (_, i) => ({ message: `finding ${i + 1}`, file: "package.json", line: i + 1 })) };
    }
    return ran(r.id, (opts.failed ?? []).includes(r.id));
  });
  return sarifOf(reports, RULES, { version: "1.2.3", couldNotRun: (opts.couldNotRun ?? []).map((id) => ({ id, message: "it was given no file to read" })) });
};
const caseOf = (log: Log): AssuranceCase => assuranceCaseOf(log, RULES, TOP, OPTIONS);
const elements = (c: AssuranceCase) => c.argumentPackage.argumentationElement;
const claim = (c: AssuranceCase, gid: string) => { const found = elements(c).find((e) => e.type === "Claim" && e.gid === gid); assert.ok(found && found.type === "Claim", `no claim ${gid}`); return found; };
const evidenceFor = (c: AssuranceCase, gid: string) => elements(c).filter((e) => e.type === "AssertedEvidence" && e.target === gid).map((e) => { assert.ok(e.type === "AssertedEvidence"); return e; });
const first = whole[0]!.id;
const second = whole[1]!.id;

test("every rule in force is one claim, and the claim's statement is the rule's own sentence (SACM 11.11)", () => {
  const c = caseOf(logOf());
  const claims = elements(c).filter((e) => e.type === "Claim" && e.gid !== TOP.gid);
  assert.deepEqual(claims.map((e) => e.gid), live.map((r) => `claim:${r.id}`));
  for (const r of live) assert.equal(claim(c, `claim:${r.id}`).description, r.about);
});

test("a rule that passed is a claim asserted, with the result cited as evidence for it (SACM 11.8, 11.15)", () => {
  const c = caseOf(logOf());
  assert.equal(claim(c, `claim:${first}`).assertionDeclaration, "asserted");
  const links = evidenceFor(c, `claim:${first}`);
  assert.equal(links.length, 1);
  assert.equal(links[0]!.isCounter, false);
  assert.equal(links[0]!.source.length, 1);
});

test("a rule that failed is a claim defeated, and its result is counter-evidence (SACM 11.8, 11.13)", () => {
  const c = caseOf(logOf({ failed: [first] }));
  assert.equal(claim(c, `claim:${first}`).assertionDeclaration, "defeated");
  const links = evidenceFor(c, `claim:${first}`);
  assert.equal(links.length, 1);
  assert.equal(links[0]!.isCounter, true);
  assert.equal(claim(c, `claim:${second}`).assertionDeclaration, "asserted");
});

test("a rule with a result for each finding is defeated once, and every finding is cited (SACM 11.13: source is one or more)", () => {
  const c = caseOf(logOf({ findings: 3 }));
  assert.equal(claim(c, `claim:${LOCATED}`).assertionDeclaration, "defeated");
  const links = evidenceFor(c, `claim:${LOCATED}`);
  assert.equal(links.length, 1);
  assert.equal(links[0]!.isCounter, true);
  assert.equal(links[0]!.source.length, 3);
});

test("a rule that could not run leaves its claim needing support, with no evidence either way (SACM 11.11)", () => {
  const c = caseOf(logOf({ couldNotRun: [first] }));
  assert.equal(claim(c, `claim:${first}`).assertionDeclaration, "needsSupport");
  assert.deepEqual(evidenceFor(c, `claim:${first}`), []);
});

test("a rule that did not run leaves its claim needing support: no result is not a pass", () => {
  const c = caseOf(logOf({ left: [first] }));
  assert.equal(claim(c, `claim:${first}`).assertionDeclaration, "needsSupport");
  assert.deepEqual(evidenceFor(c, `claim:${first}`), []);
});

test("evidence is cited through an artifact reference, never linked to a claim directly (SACM 11.15 constraint, 11.9)", () => {
  const c = caseOf(logOf({ failed: [first], findings: 2 }));
  const byGid = new Map(elements(c).map((e) => [e.gid, e] as const));
  const artifacts = new Map(c.artifactPackage.artifactElement.map((e) => [e.gid, e] as const));
  for (const e of elements(c)) {
    if (e.type !== "AssertedEvidence") continue;
    for (const s of e.source) {
      const ref = byGid.get(s);
      assert.ok(ref !== undefined && ref.type === "ArtifactReference", `${e.gid} has a source that is no artifact reference`);
      assert.equal(ref.referencedArtifactElement.length, 1);
      assert.equal(artifacts.get(ref.referencedArtifactElement[0]!)?.type, "Artifact");
    }
  }
});

test("each cited result is an artifact with the tool's version and the day it was read, and a resource that says where it is (SACM 12.7, 12.10, 12.14)", () => {
  const log = logOf({ failed: [first] });
  const c = caseOf(log);
  const things = c.artifactPackage.artifactElement;
  const made = things.filter((e) => e.type === "Artifact");
  assert.equal(made.length, log.runs[0]!.results!.length);
  for (const a of made) {
    assert.ok(a.type === "Artifact");
    assert.equal(a.version, "1.2.3");
    assert.equal(a.date, OPTIONS.at);
    const link = things.find((e) => e.type === "ArtifactAssetRelationship" && e.source.includes(a.gid));
    assert.ok(link !== undefined && link.type === "ArtifactAssetRelationship", `${a.gid} has no resource`);
    const where = things.find((e) => e.gid === link.target[0]);
    assert.ok(where !== undefined && where.type === "Resource");
    const [file, pointer] = where.location.split("#");
    assert.equal(file, OPTIONS.logLocation);
    const index = Number(/^\/runs\/0\/results\/(\d+)$/.exec(pointer!)![1]);
    assert.ok(a.name.includes(log.runs[0]!.results![index]!.ruleId!), `${a.gid} points at a result of another rule`);
  }
});

test("the top claim is the one written by hand, and its premises are the claims of the rules a change must pass (SACM 11.14)", () => {
  const c = caseOf(logOf());
  const top = claim(c, TOP.gid);
  assert.equal(top.name, TOP.name);
  assert.equal(top.description, TOP.description);
  const inferences = elements(c).filter((e) => e.type === "AssertedInference");
  assert.equal(inferences.length, 1);
  const only = inferences[0]!;
  assert.ok(only.type === "AssertedInference");
  assert.equal(only.target, TOP.gid);
  assert.equal(only.isCounter, false);
  assert.deepEqual(only.source, required.map((r) => `claim:${r.id}`));
  for (const r of advisory) assert.ok(!only.source.includes(`claim:${r.id}`));
});

test("the top claim is asserted when every premise is, defeated when one is defeated, and needs support when one needs support and none is defeated", () => {
  assert.equal(claim(caseOf(logOf()), TOP.gid).assertionDeclaration, "asserted");
  assert.equal(claim(caseOf(logOf({ failed: [first] })), TOP.gid).assertionDeclaration, "defeated");
  assert.equal(claim(caseOf(logOf({ left: [first] })), TOP.gid).assertionDeclaration, "needsSupport");
  assert.equal(claim(caseOf(logOf({ couldNotRun: [first] })), TOP.gid).assertionDeclaration, "needsSupport");
  assert.equal(claim(caseOf(logOf({ failed: [first], left: [second] })), TOP.gid).assertionDeclaration, "defeated");
});

test("a rule that only advises keeps its claim in the case, and its defeat does not defeat the top claim", () => {
  const c = caseOf(logOf({ failed: [advisory[0]!.id] }));
  assert.equal(claim(c, `claim:${advisory[0]!.id}`).assertionDeclaration, "defeated");
  assert.equal(evidenceFor(c, `claim:${advisory[0]!.id}`)[0]!.isCounter, true);
  assert.equal(claim(c, TOP.gid).assertionDeclaration, "asserted");
});

test("no claim is called assumed, axiomatic or as cited: no log says a run used a stand-in, and nothing is taken on trust (SACM 11.8)", () => {
  for (const log of [logOf(), logOf({ failed: [first], left: [second], findings: 2 })]) {
    for (const e of elements(caseOf(log))) if (e.type === "Claim") assert.ok(["asserted", "needsSupport", "defeated"].includes(e.assertionDeclaration), `${e.gid} is ${e.assertionDeclaration}`);
  }
});

test("every identifier is unique in the case, and every link points at something the case holds (SACM 8.2)", () => {
  const c = caseOf(logOf({ failed: [first], couldNotRun: [second], findings: 2 }));
  const all = [c.gid, c.argumentPackage.gid, c.artifactPackage.gid, ...elements(c).map((e) => e.gid), ...c.artifactPackage.artifactElement.map((e) => e.gid)];
  assert.equal(new Set(all).size, all.length);
  const known = new Set(all);
  for (const e of elements(c)) {
    if (e.type === "AssertedEvidence" || e.type === "AssertedInference") for (const g of [...e.source, e.target]) assert.ok(known.has(g), `${e.gid} points at ${g}`);
    if (e.type === "ArtifactReference") for (const g of e.referencedArtifactElement) assert.ok(known.has(g), `${e.gid} cites ${g}`);
  }
  for (const e of c.artifactPackage.artifactElement) if (e.type === "ArtifactAssetRelationship") for (const g of [...e.source, ...e.target]) assert.ok(known.has(g), `${e.gid} links ${g}`);
});

test("a result for a rule the registry does not hold is refused, never read as a claim", () => {
  const log = structuredClone(logOf());
  log.runs[0]!.results![0]!.ruleId = "daedalus:no-such-rule";
  assert.throws(() => caseOf(log), (e: unknown) => (e as { _tag?: string })._tag === "Refused" && String((e as { message?: string }).message).includes("daedalus:no-such-rule"));
});

test("a log with no run, or a result of a kind that neither passes nor fails, is refused", () => {
  assert.throws(() => caseOf({ version: "2.1.0", runs: [] }), (e: unknown) => (e as { _tag?: string })._tag === "Refused");
  const log = structuredClone(logOf());
  log.runs[0]!.results![0]!.kind = "open";
  assert.throws(() => caseOf(log), (e: unknown) => (e as { _tag?: string })._tag === "Refused");
});

test("the same log gives the same case, byte for byte, and reading it changes nothing in the log", () => {
  const log = logOf({ failed: [first], couldNotRun: [second], findings: 2 });
  const before = JSON.stringify(log);
  assert.equal(JSON.stringify(caseOf(log)), JSON.stringify(caseOf(structuredClone(log))));
  assert.equal(JSON.stringify(log), before);
});
