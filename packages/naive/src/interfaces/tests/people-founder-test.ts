#!/usr/bin/env node
// Who may answer for a business once its list of people changes, through the router's own write on a business made with
// init-venture. A list that names no founder would leave nobody who may approve everything: the founder who saved it
// could answer nothing, and the first person on it would answer for them. Such a list is
// refused, an agent's too, which never waits as a draft. A business can still change hands in one step. One that was left
// without a founder before this rule still knows the founders it has a file for, so they can put themselves back.
//
//   node packages/naive/src/interfaces/tests/people-founder-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ventureFile } from "../../core/venture-paths.ts";
import { lacksRight, personMeant, signers } from "../../engine/decisions.ts";
import { call } from "../../router/router.ts";

const src = new URL("../../", import.meta.url).pathname;
for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON", "MENTURA_READS_AS_OF"]) Reflect.deleteProperty(process.env, k);
let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail)?.slice(0, 500)}`}`); if (!ok) failed++; };

type Reply = { ok: boolean; error?: string; gate_rule?: string; result?: { draft?: boolean } };
type Person = { id: string; name: string; role: string };
const ws = mkdtempSync(join(tmpdir(), "people-founder-"));
const founder: Person = { id: "founder", name: "Founder", role: "founder" }, baker: Person = { id: "test-person", name: "Test Person", role: "test-baker" };
const second: Person = { id: "test-second", name: "Test Second", role: "co-founder" };

const business = (name: string) => {
  const dir = join(ws, name), file = ventureFile(dir, "people/people.json");
  const made = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, name], { encoding: "utf8" });
  if (made.status !== 0) throw new Error(made.stderr || made.stdout);
  // The founder's own file, as create-venture writes it.
  mkdirSync(ventureFile(dir, "people/founders"), { recursive: true });
  writeFileSync(ventureFile(dir, "people/founders/founder.json"), JSON.stringify({ ...founder, joined: "2026-12-26" }));
  const list = (...people: Person[]) => ({ venture: name, mode: people.length > 1 ? "team" : "solo", people });
  const write = async (route: string, input: unknown, who: object): Promise<Reply> => await call({ venture: name, workspace: ws, route, action: "write", input, ...who }) as Reply;
  return {
    dir, list, write,
    /** The list as it stands, put there by hand, as a business had it before the rule. */
    left: (...people: Person[]) => { writeFileSync(file, JSON.stringify(list(...people))); },
    people: (who: object, ...people: Person[]) => write("people", list(...people), who),
    named: () => (JSON.parse(readFileSync(file, "utf8")) as { people: Person[] }).people.map((p) => p.id),
  };
};
const asPerson = { actor: "person" }, by = (id: string) => ({ actor: "person", actor_id: id, provenance: { agent: { id } } }), asFounder = by("Founder");
const speaks = (dir: string, who: string): boolean => "by" in personMeant(dir, who) && lacksRight(dir, who, "strategy", "strategy/problem") === null;

try {
  {
    const b = business("shut-out");
    b.left(founder);
    const first = await b.people(asFounder, baker);
    expect("1. a list that names no founder is refused", !first.ok && first.gate_rule === "last-approver", first);
    expect("1. the refusal says why and what to do", /nobody .*approve/.test(first.error ?? "") && /name .*founder/.test(first.error ?? ""), first.error);
    expect("1. the founder still answers, and nobody answers for them", speaks(b.dir, "Founder") && !speaks(b.dir, "Test Person") && b.named().join() === "founder", b.named());
    const unnamed = await b.people(asPerson, baker);
    expect("1. a write that does not say who made it is refused the same way", !unnamed.ok && unnamed.gate_rule === "last-approver", unnamed);
    const drafted = await b.people({ actor: "agent", actor_id: "human-capital-agent" }, baker);
    const drafts = join(ventureFile(b.dir, "_drafts"));
    expect("1. an agent's list is refused too, and never waits as a draft", !drafted.ok && drafted.gate_rule === "last-approver" && !(existsSync(drafts) && readdirSync(drafts).some((f) => f.startsWith("people"))), drafted);
  }
  {
    const b = business("hands-over");
    b.left(founder);
    const both = await b.people(asFounder, founder, baker);
    expect("2. a list that keeps the founder is written", both.ok && b.named().join() === "founder,test-person", both);
    const handed = await b.people(asFounder, second, baker);
    expect("2. a business changes hands in one step", handed.ok && speaks(b.dir, "Test Second") && !speaks(b.dir, "Test Person"), handed);
  }
  {
    const b = business("left-without");
    b.left(baker);
    expect("3. a founder a business left off its list still answers", speaks(b.dir, "Founder"), [...signers(b.dir)]);
    expect("3. the first person on that list does not answer for them", !speaks(b.dir, "Test Person"), [...signers(b.dir)]);
    const back = await b.people(asFounder, founder, baker);
    expect("3. they put themselves back", back.ok && b.named().join() === "founder,test-person", back);
  }
  {
    const b = business("delegates");
    const template = JSON.parse(readFileSync(new URL("../../../template/governance/delegation.json", import.meta.url), "utf8")) as Record<string, unknown>;
    b.left(baker);
    rmSync(ventureFile(b.dir, "people/founders"), { recursive: true, force: true });
    mkdirSync(ventureFile(b.dir, "governance"), { recursive: true });
    writeFileSync(ventureFile(b.dir, "governance/delegation.json"), JSON.stringify({ ...template, venture: "delegates", founder: "Test Outside" }));
    expect("4. a founder only the delegation names answers", speaks(b.dir, "Test Outside"), [...signers(b.dir)]);
    const listed = await b.people(by("Test Outside"), baker, { ...baker, id: "test-third", name: "Test Third" });
    expect("4. the list may leave out a founder the delegation names", listed.ok, listed);
  }
} finally {
  rmSync(ws, { recursive: true, force: true });
}
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
