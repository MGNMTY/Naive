#!/usr/bin/env node
// When Naive approves a passage by itself, on a business made with init-venture whose records go through the router:
// only a passage that repeats records a founder approved, and only while the business leaves the limit on. Each bug path
// of docs/master/B9-documents-and-snapshots/models/component/PassageLimit.tla is walked here, all but the limit read
// before the write, because nothing stores the approval yet.
//
//   node packages/naive/src/engine/passage-limit-test.ts

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { contentHash } from "../core/provenance.ts";
import { runPromise } from "../core/effect/run.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { call } from "../router/router.ts";
import { approvalsIn, approveAlone, LIMIT, repeatsOnly, type Answer, type Passage, type Piece } from "./passage-limit.ts";

for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON", "MENTURA_READS_AS_OF"]) Reflect.deleteProperty(process.env, k);
let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail)?.slice(0, 500)}`}`); if (!ok) failed++; };

type Reply = { ok: boolean; error?: string; result?: { draft?: boolean } };
const ws = mkdtempSync(join(tmpdir(), "passage-limit-")), dir = join(ws, "b");
const FOUNDER = { actor: "person", actor_id: "Founder", provenance: { agent: { id: "Founder" } } };
const BAKER = { actor: "person", actor_id: "Test Person", provenance: { agent: { id: "Test Person" } } };
const AGENT = { actor: "agent", actor_id: "strategy-agent" };
const write = async (route: string, input: unknown, who: object): Promise<Reply> => await call({ venture: "b", workspace: ws, route, action: "write", input, ...who }) as Reply;
const goal = (id: string, statement: string) => ({ id, statement, kind: "venture", status: "proposed" });
const put = (rel: string, text: string): void => { const f = ventureFile(dir, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text); };
const at = (id: string): string => `strategy/goals/${id}.json`;

const SAYS: readonly Piece[] = [{ words: "Our goal: " }, { record: at("g1"), field: "statement" }, { words: "." }];
/** A passage made just now from the records as they stand. */
const made = (text: string, pieces: readonly Piece[] = SAYS, over: Partial<Passage["data"]> = {}): Passage => ({
  pieces, text,
  data: { built_from: [...new Set(pieces.flatMap((p) => ("record" in p ? [p.record] : [])))].map((record) => ({ record, sha256: contentHash(ventureFile(dir, record)) })), only_a_person: false, taken_back: null, ...over },
});
const ask = async (p: Passage): Promise<Answer> => await runPromise(approveAlone(dir, p));
const asks = (a: Answer, why: RegExp): boolean => a.then === "ask-a-person" && why.test(a.why);

try {
  const init = spawnSync(process.execPath, [new URL("./init-venture.ts", import.meta.url).pathname, dir, "b"], { encoding: "utf8" });
  if (init.status !== 0) throw new Error(init.stderr || init.stdout);
  put("people/people.json", JSON.stringify({ venture: "b", mode: "team", people: [{ id: "founder", name: "Founder", role: "founder" }, { id: "test-person", name: "Test Person", role: "test-baker" }] }));

  const wrote = await write("strategy/goals/g1", goal("g1", "a bakery on every corner"), FOUNDER);
  expect("the founder writes the record", wrote.ok && wrote.result?.draft === false, wrote);
  const same = made("Our goal: a bakery on every corner.");
  {
    const a = await ask(same);
    expect("1. a passage that repeats a record the founder wrote is approved by Naive, in a business that never spoke of the limit", a.then === "approved" && a.by === "naive", a);
    expect("1. the answer says under which limit and on which version", a.then === "approved" && a.limit === LIMIT && a.on[0]?.sha256 === same.data.built_from[0]?.sha256 && a.data.approval?.by === "naive", a);
  }
  {
    const a = await ask(made("Our goal: a bakery on every corner, and we will win."));
    expect("2. one that says more than its records goes to a person (PassageLimitSaysMore)", asks(a, /records do not/), a);
    expect("2. one that shows no record goes to a person", asks(await ask(made("We will win.", [{ words: "We will win." }])), /no record/));
    const hidden = { ...same, pieces: [...SAYS, { record: "strategy/problem.json", field: "statement" }] };
    expect("2. one that shows a record it does not say it was made from goes to a person", asks(await ask(hidden), /not made from/), await ask(hidden));
    const blank = made("Our goal: .", [{ words: "Our goal: " }, { record: at("g1"), field: "due" }, { words: "." }]);
    expect("2. one whose field holds nothing goes to a person", asks(await ask(blank), /holds nothing/), await ask(blank));
  }
  {
    await write("strategy/goals/g2", goal("g2", "ten shops"), BAKER);
    const two = made("ten shops", [{ record: at("g2"), field: "statement" }]);
    expect("3. a record written by somebody who does not sign for the business is not approved (PassageLimitAnybodysYes)", asks(await ask(two), /nobody who signs/), await ask(two));
    const both = made("a bakery on every corner; ten shops", [{ record: at("g1"), field: "statement" }, { words: "; " }, { record: at("g2"), field: "statement" }]);
    expect("3. one approved record does not carry another (PassageLimitOneRecordIsEnough)", asks(await ask(both), /nobody who signs.*g2/), await ask(both));
  }
  {
    const before = readFileSync(ventureFile(dir, at("g1")), "utf8");
    put(at("g1"), before.replace("every corner", "every street"));
    expect("4. a passage made before its record moved goes to a person (PassageLimitAMovedRecord)", asks(await ask(same), /not as it was/), await ask(same));
    const again = made("Our goal: a bakery on every street.");
    expect("4. a yes to an older version does not carry to the new one (PassageLimitAnOlderYes)", asks(await ask(again), /nobody who signs/), await ask(again));
    put(at("g1"), before);
  }
  {
    const drafted = await write("strategy/goals/g3", goal("g3", "a school for bakers"), AGENT);
    expect("5. an agent's record waits as a draft", drafted.ok && drafted.result?.draft === true, drafted);
    const yes = spawnSync(process.execPath, [new URL("../interfaces/cli/naive.ts", import.meta.url).pathname, "accept", "strategy/goals/g3", "--venture", "b", "--by", "Founder"], { cwd: ws, encoding: "utf8" });
    const three = (): Passage => made("a school for bakers", [{ record: at("g3"), field: "statement" }]);
    expect("5. once the founder accepts it, a passage that repeats it is approved", yes.status === 0 && (await ask(three())).then === "approved", yes.stdout + yes.stderr);
  }
  {
    const law = await ask(made(same.text, SAYS, { only_a_person: true }));
    expect("6. a passage the law leaves to a person still goes to one", asks(law, /law/), law);
    const back = await ask(made(same.text, SAYS, { taken_back: same.data.built_from }));
    expect("6. a yes a person took back is not given again", asks(back, /took the yes/), back);
  }
  {
    // Only a person changes the settings: an agent's write of them waits as a draft.
    const turn = async (to: string, who: object): Promise<Reply> => await write("system/naive-config", { limits: { [LIMIT]: to } }, who);
    const byAgent = await turn("off", { actor: "agent" }), byStrategy = await turn("off", AGENT);
    expect("7. an agent does not turn the limit off: its write is a draft, and a function's agent is refused", byAgent.result?.draft === true && !byStrategy.ok && (await ask(same)).then === "approved", { byAgent, byStrategy });
    const off = await turn("off", FOUNDER);
    expect("7. the founder turns it off, and the same passage goes to a person (PassageLimitCannotBeTurnedOff)", off.ok && asks(await ask(same), /turned this limit off/), off);
    const agentOn = await turn("in-force", { actor: "agent" });
    expect("7. an agent does not turn it on again", agentOn.result?.draft === true && (await ask(same)).then === "ask-a-person", agentOn);
    const odd = await turn("sometimes", FOUNDER);
    expect("7. a word the limit does not know is refused", !odd.ok && /schema/.test(odd.error ?? ""), odd);
    const on = await turn("in-force", FOUNDER);
    expect("7. the founder turns it on again", on.ok && (await ask(same)).then === "approved", on);
    put("naive.config.json", "{ not json");
    expect("7. settings that cannot be read let nothing through", (await ask(same)).then === "ask-a-person");
  }
  {
    const line = (activity: string, id: string | undefined, kind = "person") => ({ at: "", entity: "r.json", activity, sha256: "aa", prev: "", hash: "", agent: { kind, via: "cli", ...(id ? { id } : {}) } }) as unknown as Parameters<typeof approvalsIn>[0][number];
    const says = (l: ReturnType<typeof line>, signs: string[]) => approvalsIn([l], new Set(signs)).has("r.json@aa");
    expect("8. a yes to one statement, a draft, a baseline and a move are not a yes to the record", ["confirm", "draft", "baseline", "move"].every((a) => !says(line(a, "Founder"), ["Founder"])));
    expect("8. a person who gave no name is not taken for a founder", !says(line("write", undefined), ["Founder"]) && says(line("write", undefined), []));
    expect("8. an agent under a founder's name is not one", !says(line("write", "Founder", "agent"), ["Founder"]));
    const listed: Passage = { pieces: [{ record: "r.json", field: "names[]" }], text: "Ada, Grace", data: { built_from: [{ record: "r.json", sha256: "aa" }], only_a_person: false, taken_back: null } };
    const r = (names: unknown[]) => repeatsOnly(listed, new Map([["r.json", { sha256: "aa", body: { names } }]]), new Set(["r.json@aa"]));
    expect("8. a list is printed whole, in its order", r(["Ada", "Grace"]) === null && r(["Grace", "Ada"]) !== null && r(["Ada", "Grace", { x: 1 }]) !== null);
  }
} finally { rmSync(ws, { recursive: true, force: true }); }

console.log(failed ? `${failed} failed` : "all passed");
process.exitCode = failed ? 1 : 0;
