// Tests the door's rules for marketing content, through the router and the CLI in a temporary business: an agent never
// replaces words a person approved, text that is not a page is refused, nobody approves in another person's name, a
// person can accept a waiting page, a program writes the record as fields, and a yes to an old draft never replaces
// words that changed after the draft was made. The last rule holds for every record type, so it is tested on a JSON
// record as well.
//
//   node packages/naive/src/interfaces/tests/marketing-content-door-test.ts

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { call } from "../../router/router.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { check } from "../../engine/check-public.ts";
import { decodeText, encodeText } from "../../records/text-record.ts";
import type { TextRecord } from "../../records/text-record.ts";

const repo = new URL("../../../../../", import.meta.url).pathname;
let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${typeof detail === "string" ? detail : JSON.stringify(detail)}`}`); if (!ok) failed++; };

const ws = mkdtempSync(join(tmpdir(), "marketing-content-door-test-"));
const env: NodeJS.ProcessEnv = { ...process.env };
for (const k of ["MENTURA_READS_AS_OF", "MENTURA_ACTOR_ID", "MENTURA_ACTOR", "MENTURA_MODEL"]) { delete process.env[k]; delete env[k]; }

type Reply = { ok: boolean; error?: string; result?: { written?: string; draft?: boolean } };
type Who = { actor: "agent" | "person"; actor_id?: string };
const agent: Who = { actor: "agent", actor_id: "marketing-and-sales-agent" }, sam: Who = { actor: "person", actor_id: "p-sam" };

const page = (id: string, body: string, extra: Partial<TextRecord> = {}): TextRecord => ({ id, variant_of: "venture.json", audience: "customer", publish: false, ...extra, body });
const approvedBySam = { publish: true, approved_by: "p-sam", approved_at: "2026-12-01T09:00:00Z" };

const cli = (workspace: string, ...args: string[]) => {
  const r = spawnSync(process.execPath, [join(repo, "packages/naive/src/interfaces/cli/mentura.ts"), ...args], { encoding: "utf8", env: { ...env, MENTURA_WORKSPACE: workspace } });
  return { status: r.status, said: (r.stdout + r.stderr).trim().slice(0, 400), all: r.stdout + r.stderr };
};

/** A workspace for each scenario, copied from one made once, so no scenario sees another's records. */
const business = (name: string) => {
  const workspace = join(ws, name), dir = join(workspace, "ventures/lab");
  cpSync(join(ws, "first"), workspace, { recursive: true });
  const write = async (route: string, input: unknown, who: Who) => await call({ venture: "lab", workspace, route, action: "write", input, ...who }) as Reply;
  return {
    dir,
    write,
    save: (r: TextRecord, who: Who) => write(`marketing/content/${r.id}`, { text: encodeText(r) }, who),
    live: (id: string) => { const f = ventureFile(dir, `marketing/content/${id}.mdx`); return existsSync(f) ? decodeText(readFileSync(f, "utf8"), id).record : null; },
    accept: (route: string, ...more: string[]) => cli(workspace, "accept", route, "--venture", "lab", "--by", "p-sam", ...more),
  };
};

try {
  const made = spawnSync(process.execPath, [join(repo, "packages/naive/src/engine/init-venture.ts"), join(ws, "first/ventures/lab"), "lab", "--type", "side-project", "--phase", "validation"], { encoding: "utf8", env: { ...env, MENTURA_WORKSPACE: join(ws, "first") } });
  if (made.status !== 0) throw new Error(made.stderr || made.stdout);

  {
    const b = business("over-approved");
    await b.save(page("home/what", "Words Sam approved.", approvedBySam), sam);
    const w = await b.save(page("home/what", "Words an agent wrote later."), agent);
    expect("an agent's new words over approved words wait as a draft", w.ok && w.result?.draft === true, w);
    expect("the approved words stay on the page, still approved", b.live("home/what")?.body === "Words Sam approved." && b.live("home/what")?.publish === true, b.live("home/what"));
    expect("the page stays published at the public gate", check(b.dir).results.some((r) => r.file.endsWith("home/what.mdx") && r.publish === true), check(b.dir).results);
  }
  {
    const b = business("no-header");
    for (const who of [agent, sam]) {
      const w = await b.write("marketing/content/home/what", { text: "Just words, with no header at all." }, who);
      expect(`text with no header is refused from ${who.actor === "agent" ? "an agent" : "a person"}, and says why`, !w.ok && /header/.test(w.error ?? ""), w);
    }
    const w = await b.write("marketing/content/home/what", { text: "---\nvariant_of: venture.json\naudience: everyone\npublish: false\n---\n\nWords.\n" }, agent);
    expect("a header that does not match the record type is refused", !w.ok && /audience/.test(w.error ?? ""), w);
    expect("nothing refused is saved", b.live("home/what") === null, b.live("home/what"));
  }
  {
    const b = business("another-name");
    const forged = await b.save(page("home/what", "Words.", { ...approvedBySam, approved_by: "p-ana" }), sam);
    expect("a person cannot approve in another person's name", !forged.ok && /p-ana/.test(forged.error ?? "") && b.live("home/what") === null, forged);
    const own = await b.save(page("home/what", "Words.", { publish: true }), sam);
    expect("a person's own yes carries their name and the time, which the door adds", own.ok && own.result?.draft === false && b.live("home/what")?.approved_by === "p-sam" && !Number.isNaN(Date.parse(String(b.live("home/what")?.approved_at))), { own, live: b.live("home/what") });
  }
  {
    const b = business("accept");
    const asked = await b.save(page("home/how", "Words.", { publish: true }), agent);
    expect("an agent's page that asks to be published waits as a draft", asked.ok && asked.result?.draft === true && b.live("home/how") === null, asked);
    const held = await b.save(page("home/what", "Words for Sam to read.", approvedBySam), agent);
    expect("an agent's page that names who approved it waits as a draft", held.ok && held.result?.draft === true && b.live("home/what") === null, held);
    const a = b.accept("marketing/content/home/what");
    expect("a person accepts a waiting page, and it is live with their name on it", a.status === 0 && b.live("home/what")?.body === "Words for Sam to read." && b.live("home/what")?.approved_by === "p-sam", { a, live: b.live("home/what") });
  }
  {
    const b = business("as-fields");
    const { id: _, ...fields } = page("home/what", "Words a program wrote.");
    const w = await b.write("marketing/content/home/what", fields, agent);
    expect("a program writes the record as fields, and the file reads back as that record", w.ok && JSON.stringify(b.live("home/what")) === JSON.stringify({ variant_of: "venture.json", audience: "customer", publish: false, id: "home/what", body: "Words a program wrote." }), { w, live: b.live("home/what") });
  }
  {
    const b = business("program-publishes");
    const w = await call({ venture: "lab", workspace: join(ws, "program-publishes"), route: "marketing/content/home/what", action: "write", input: { text: encodeText(page("home/what", "Words a program wants published.", { publish: true })) }, ...agent, via: "program" }) as Reply;
    expect("a program's page that asks to be published waits as a draft", w.ok && w.result?.draft === true && b.live("home/what") === null, w);
  }
  {
    const b = business("old-draft-page");
    await b.save(page("home/what", "First words.", approvedBySam), sam);
    const d = await b.save(page("home/what", "An agent's draft, made from the first words.", approvedBySam), agent);
    await b.save(page("home/what", "Newer words from Sam.", approvedBySam), sam);
    const a = b.accept("marketing/content/home/what");
    expect("a yes to an old draft of a page is refused, because the live words changed since", d.result?.draft === true && a.status !== 0 && /changed/.test(a.said), { d, a });
    expect("the newer approved words stay", b.live("home/what")?.body === "Newer words from Sam.", b.live("home/what"));
  }
  {
    const b = business("old-draft-json");
    const problem = (statement: string) => ({ venture: "lab", statement, segment: "Independent cafes", evidence: [] });
    const live = () => (JSON.parse(readFileSync(ventureFile(b.dir, "strategy/problem.json"), "utf8")) as { statement: string }).statement;
    await b.write("strategy/problem", problem("The first problem."), sam);
    const d = await b.write("strategy/problem", problem("An agent's draft, made from the first."), { actor: "agent", actor_id: "strategy-agent" });
    await b.write("strategy/problem", problem("Sam's newer problem."), sam);
    const a = b.accept("strategy/problem", "--confirm", "strategy/problem");
    expect("a yes to an old draft of a JSON record is refused the same way", d.result?.draft === true && a.status !== 0 && /changed/.test(a.said), { d, a });
    expect("the person's newer record stays", live() === "Sam's newer problem.", live());
    const version = /--over ([0-9a-f]{40})/.exec(a.all)?.[1] ?? "";
    expect("the refusal shows both texts and the command that names the version read", a.all.includes("An agent's draft, made from the first.") && a.all.includes("Sam's newer problem.") && version !== "", a.all);
    const wrong = b.accept("strategy/problem", "--confirm", "strategy/problem", "--over", "0".repeat(40));
    expect("a yes over a version that is not the live one is refused", wrong.status !== 0 && live() === "Sam's newer problem.", wrong);
    const over = b.accept("strategy/problem", "--confirm", "strategy/problem", "--over", version);
    expect("a yes that names the version the person read puts the draft live", over.status === 0 && live() === "An agent's draft, made from the first.", over);
  }
} finally {
  rmSync(ws, { recursive: true, force: true });
}

if (failed) { console.log(`\n${failed} failing`); process.exit(1); }
console.log("\nall passing");
