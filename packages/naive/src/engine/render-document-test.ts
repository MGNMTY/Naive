// Tests naive render for one audience (EE-303) on a copy of the coaching example: a field a person set as partner is
// shown to an investor, an internal one is withheld with its footnote, a record confidential as a whole is withheld
// whole, the full reading copy is left as it was, and an unknown audience or one the kind is not written for is refused.
//
//   node packages/naive/src/engine/render-document-test.ts

import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect } from "effect";
import { runPromise } from "../core/effect/run.ts";
import { render } from "./render-document.ts";

const repo = new URL("../../../../", import.meta.url).pathname;
let failed = 0;
const t = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "ok  " : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };
const tmp = mkdtempSync(join(tmpdir(), "render-document-test-"));
const v = join(tmp, "steadfast");
cpSync(join(repo, "packages/naive/src/records/examples/coaching/ventures/steadfast"), v, { recursive: true });
const AT = "2026-12-14T00:00:00Z";
const read = (rel: string) => (existsSync(join(v, rel)) ? readFileSync(join(v, rel), "utf8") : "");
const refusal = async (audience: string) => runPromise(Effect.flip(render(v, "one-pager", "md", { now: AT, audience })));

try {
  // A person set the problem's statement as partner; every other field is internal, the default.
  writeFileSync(join(v, "foundation/problem.visibility.json"), JSON.stringify({ fields: { statement: { visibility: "partner", approved_by: "Maya Okafor" } } }));
  await runPromise(render(v, "one-pager", "md", { now: AT }));
  const full = read("artifacts/one-pager-reading-copy.md");
  await runPromise(render(v, "one-pager", "md", { now: AT, audience: "investor" }));
  const copy = read("artifacts/one-pager-reading-copy-for-investor.md");
  const record = JSON.parse(read("artifacts/one-pager-reading-copy-for-investor.json")) as { audience?: string[]; id?: string };

  t("with no audience nothing is withheld", full.includes("Lost strength and energy") && !full.includes("Withheld"), full);
  t("the copy for one audience is its own artifact, written for that audience only", record.id === "one-pager-reading-copy-for-investor" && JSON.stringify(record.audience) === '["investor"]', record);
  t("the title block names the audience", copy.includes("\nWritten for Investor.\n"), copy.slice(0, 200));
  t("a partner field is shown to an investor", copy.includes("I stopped training after the kids"), copy);
  const mark = /## What it costs them today\n\n_Withheld for Investor\._ \[\^(\d+)\]/.exec(copy);
  t("an internal field is withheld from an investor, the marker keeping its footnote",
    mark !== null && copy.includes(`[^${mark[1]}]: Source: \`foundation/problem.json\` (\`cost\`)`) && !copy.includes("Lost strength and energy"), copy);
  t("a partner level a role set, not a person, reads as internal and is withheld", await (async () => {
    writeFileSync(join(v, "foundation/problem.visibility.json"), JSON.stringify({ fields: { statement: { visibility: "partner", approved_by: "marketing-lead" } } }));
    await runPromise(render(v, "one-pager", "md", { now: AT, audience: "investor" }));
    return !read("artifacts/one-pager-reading-copy-for-investor.md").includes("I stopped training");
  })());

  writeFileSync(join(v, "foundation/problem.visibility.json"), JSON.stringify({ fields: { statement: { visibility: "partner", approved_by: "Maya Okafor" } }, record: { visibility: "confidential", level: "C2", access: ["Maya Okafor"] } }));
  await runPromise(render(v, "one-pager", "md", { now: AT, audience: "investor" }));
  const secret = read("artifacts/one-pager-reading-copy-for-investor.md");
  t("a record confidential as a whole is withheld whole, its partner field too",
    !secret.includes("I stopped training") && !secret.includes("Lost strength") && /## The problem\n\n_Withheld for Investor\._ \[\^\d+\]/.test(secret), secret);

  const unknown = await refusal("nobody");
  t("an unknown audience is refused, naming every valid id",
    unknown._tag === "Refused" && unknown.rule === "unknown-audience" && /founder, team, employee, board, investor, lender, advisor, counsel, customer, partner, supplier, regulator, public/.test(unknown.hint ?? ""), unknown);
  const board = await refusal("board");
  t("an audience the kind is not written for is refused, naming the kind's", board._tag === "Refused" && board.rule === "audience-not-for-kind" && /investor, partner/.test(board.hint ?? ""), board);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

console.log(failed ? `${failed} failed` : "all passed");
process.exitCode = failed ? 1 : 0;
