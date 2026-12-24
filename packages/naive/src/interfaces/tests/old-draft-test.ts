// Tests that a person's yes to an old draft never replaces what changed after the draft was made, through the router and
// the CLI in a temporary business: a JSON record, and a text one.
//
//   node packages/naive/src/interfaces/tests/old-draft-test.ts

import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { call } from "../../router/router.ts";
import { ventureFile } from "../../core/venture-paths.ts";

const repo = new URL("../../../../../", import.meta.url).pathname;
let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${typeof detail === "string" ? detail : JSON.stringify(detail)}`}`); if (!ok) failed++; };

const ws = mkdtempSync(join(tmpdir(), "old-draft-test-"));
const env: NodeJS.ProcessEnv = { ...process.env };
for (const k of ["MENTURA_READS_AS_OF", "MENTURA_ACTOR_ID", "MENTURA_ACTOR", "MENTURA_MODEL"]) { delete process.env[k]; delete env[k]; }

type Reply = { ok: boolean; error?: string; result?: { written?: string; draft?: boolean } };
type Who = { actor: "agent" | "person"; actor_id?: string };
const agent: Who = { actor: "agent", actor_id: "marketing-and-sales-agent" }, sam: Who = { actor: "person", actor_id: "p-sam" };

/** A page Sam approved, as the text an agent or a person sends. */
const page = (words: string): string => `---\nvariant_of: venture.json\naudience: customer\npublish: true\napproved_by: p-sam\n---\n${words}\n`;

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
    accept: (route: string, ...more: string[]) => cli(workspace, "accept", route, "--venture", "lab", "--by", "p-sam", ...more),
  };
};

try {
  const made = spawnSync(process.execPath, [join(repo, "packages/naive/src/engine/init-venture.ts"), join(ws, "first/ventures/lab"), "lab", "--type", "side-project", "--phase", "validation"], { encoding: "utf8", env: { ...env, MENTURA_WORKSPACE: join(ws, "first") } });
  if (made.status !== 0) throw new Error(made.stderr || made.stdout);

  {
    const b = business("old-draft-page"), route = "marketing/content/home/what";
    const live = () => readFileSync(ventureFile(b.dir, `${route}.mdx`), "utf8");
    await b.write(route, { text: page("First words.") }, sam);
    const d = await b.write(route, { text: page("An agent's draft, made from the first words.") }, agent);
    await b.write(route, { text: page("Newer words from Sam.") }, sam);
    const a = b.accept(route);
    expect("a yes to an old draft of a page is refused, because the live words changed since", d.result?.draft === true && a.status !== 0 && /changed/.test(a.said), { d, a });
    expect("the newer approved words stay", live() === page("Newer words from Sam."), live());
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
