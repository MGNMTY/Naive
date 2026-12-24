// Tests the external-relationships function's code steps (each in the folder of the element it serves): the code body
// and the tests, each run over a business in memory (MemoryFs), once where it holds and once where it does not, and
// once more over the coaching example venture on disk, which is the business these rules will meet. It also holds
// CODE_STEPS to the functions the file exports.
//
//   node packages/naive/src/functions/external-relationships/code-steps-test.ts

import { Effect } from "effect";
import { fileURLToPath } from "node:url";
import { MemoryFs, NodeFs } from "../../core/effect/fs.ts";
import type { StepContext } from "../../engine/program/code.ts";
import { CODE_STEPS } from "./code-steps.ts";
import * as f0 from "./12.3-manage-relations-with-board-of-directors/12.3.2-report-audit-findings/reads-the-findings.ts";
import * as f1 from "./12.4-manage-legal-and-ethical-issues/12.4.3-develop-and-perform-preventive-law-programs/has-public-words.ts";
import * as f2 from "./check-holders.ts";
import * as f3 from "./owes-an-update.ts";
import * as f4 from "./what-the-rules-read.ts";

const own = { ...f0, ...f1, ...f2, ...f3, ...f4 };
import { keyOf } from "../../engine/program/code.ts";

const { checkHolders, hasPublicWords, owesAnUpdate, readsTheFindings } = own;

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };
const on = <A>(files: Record<string, unknown>, e: Effect.Effect<A, unknown, "kernel/Files">): A =>
  Effect.runSync(e.pipe(Effect.provide(MemoryFs(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]))))));
const onDisk = <A>(e: Effect.Effect<A, unknown, "kernel/Files">): A => Effect.runSync(e.pipe(Effect.provide(NodeFs)));
const ctx = (step: string, dir = "/v"): StepContext => ({ dir, workflow: "external-relationships/x", run: "r2", step });
const coaching = fileURLToPath(new URL("../../records/examples/coaching/ventures/steadfast", import.meta.url));

const venture = (phase = "beachhead") => ({ "/v/venture.json": { id: "v", name: "V", phase, departments: ["external-relationships"] } });
const cap = (over: Record<string, unknown> = {}) => ({
  "/v/governance/ownership.json": { updated: "2027-01-01", unit: "shares", classes: [{ id: "common", kind: "common" }], holders: [{ id: "p-1", name: "Founder", kind: "founder" }], grants: [], ...over },
});

// ---- monthly-investor-update: check-holders.
const founderOnly = on({ ...venture(), ...cap() }, checkHolders(ctx("check-holders")));
expect("check-holders stops the run while the founders are the only holders", founderOnly.ok === false && /nobody holds equity/.test(founderOnly.why), founderOnly);
const withInvestor = on({ ...venture(), ...cap({ holders: [{ id: "p-1", name: "Founder", kind: "founder" }, { id: "p-2", name: "Angel", kind: "investor" }] }) }, checkHolders(ctx("check-holders")));
expect("check-holders runs on with a cap table holder who is not a founder", withInvestor.ok && /p-2 holds as investor/.test(withInvestor.why), withInvestor);
const withSafe = on({ ...venture(), ...cap({ instruments: [{ id: "safe-1", holder: "p-9", kind: "safe-post-money", amount: 50000 }] }) }, checkHolders(ctx("check-holders")));
expect("check-holders runs on with a SAFE whose holder is no founder", withSafe.ok && /p-9 holds safe-post-money safe-1/.test(withSafe.why), withSafe);
const withPool = on({ ...venture(), ...cap({ holders: [{ id: "p-1", name: "Founder", kind: "founder" }, { id: "pool", name: "Option pool", kind: "pool" }] }) }, checkHolders(ctx("check-holders")));
expect("check-holders does not count the option pool as a holder", withPool.ok === false, withPool);
const withRecord = on({ ...venture(), ...cap(), "/v/investors/angel.json": { id: "angel", name: "Angel" } }, checkHolders(ctx("check-holders")));
expect("check-holders runs on with an investor record and no cap table entry", withRecord.ok && /angel is an investor record/.test(withRecord.why), withRecord);
const coachingHolders = onDisk(checkHolders(ctx("check-holders", coaching)));
expect("check-holders stops on the coaching example, whose founder is its only holder", coachingHolders.ok === false, coachingHolders);

// ---- intake: draft-first-update.
const earlyAndUnheld = on({ ...venture("discovery"), ...cap() }, owesAnUpdate(ctx("draft-first-update")));
expect("the first update is not needed in Discovery with no holder but the founder", earlyAndUnheld.holds === false && /before Scale/.test(earlyAndUnheld.why), earlyAndUnheld);
const atScale = on({ ...venture("scale"), ...cap() }, owesAnUpdate(ctx("draft-first-update")));
expect("the first update is needed from Scale on, whoever holds", atScale.holds && /scale/.test(atScale.why), atScale);
const heldEarly = on({ ...venture("discovery"), ...cap({ instruments: [{ id: "safe-1", holder: "p-9", kind: "safe-pre-money", amount: 25000 }] }) }, owesAnUpdate(ctx("draft-first-update")));
expect("the first update is needed before Scale once somebody else holds", heldEarly.holds && /p-9 holds safe-pre-money/.test(heldEarly.why), heldEarly);

// ---- 12-3-2: draft-the-report.
const noReader = on(venture(), readsTheFindings(ctx("draft-the-report")));
expect("the findings report is not needed with no board seat and no investor", noReader.holds === false && /no board seat and no investor record/.test(noReader.why), noReader);
const seated = on({ ...venture(), "/v/governance/board.json": { updated: "2027-01-01", boards: [{ id: "board", kind: "board-of-directors", seats: [{ id: "s-1", type: "common", appointed_by: "founders" }] }] } }, readsTheFindings(ctx("draft-the-report")));
expect("the findings report is needed once a board has a seat", seated.holds && /board\/s-1/.test(seated.why), seated);
const invested = on({ ...venture(), "/v/investors/angel.json": { id: "angel", name: "Angel" } }, readsTheFindings(ctx("draft-the-report")));
expect("the findings report is needed once the venture has an investor record", invested.holds && /angel/.test(invested.why), invested);
const coachingFindings = onDisk(readsTheFindings(ctx("draft-the-report", coaching)));
expect("the findings report is not needed on the coaching example, which has no board and no investor", coachingFindings.holds === false, coachingFindings);

// ---- 12-4-3: check-the-public-claims.
const silent = on({ ...venture(), "/v/governance/publications.json": { venture: "v", entries: [] } }, hasPublicWords(ctx("check-the-public-claims")));
expect("the public claims check is not needed with no message and nothing published", silent.holds === false && /no marketing message record and has published nothing/.test(silent.why), silent);
const worded = on({ ...venture(), "/v/marketing/message/home-hero.json": { id: "home-hero", words: "w" } }, hasPublicWords(ctx("check-the-public-claims")));
expect("the public claims check is needed once a marketing message exists", worded.holds && /1 marketing message record/.test(worded.why), worded);
const published = on({ ...venture(), "/v/governance/publications.json": { venture: "v", entries: [{ channel: "site", artifact: "site-copy-live" }] } }, hasPublicWords(ctx("check-the-public-claims")));
expect("the public claims check is needed once something has been published", published.holds && /site-copy-live to site/.test(published.why), published);
const coachingWords = onDisk(hasPublicWords(ctx("check-the-public-claims", coaching)));
expect("the public claims check is needed on the coaching example, which holds marketing messages", coachingWords.holds, coachingWords);

// ---- CODE_STEPS runs functions this file exports, each from an external-relationships step, and names no step and kind twice.
const exported = new Set<unknown>(Object.values(own).filter((v) => typeof v === "function"));
const keys = CODE_STEPS.map(keyOf);
expect("CODE_STEPS runs only functions external-relationships.ts exports, each from an external-relationships step, with no step and kind named twice",
  CODE_STEPS.length > 0 && CODE_STEPS.every((c) => exported.has(c.run) && c.from.startsWith("external-relationships/")) && new Set(keys).size === keys.length, keys);

console.log(failed ? `${failed} failing` : "all passing");
if (failed) process.exit(1);
