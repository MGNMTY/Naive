// A founder puts a service on its feet and runs it once: tries it, puts it live, sells one session, says when it starts and
// that it was held, and is told of a customer who has to hear that a report came late. All of it is practice text.
//   node packages/daedalus/src/groundwork/run-use.ts <this file> --write
import { Effect } from "effect";

const NAIVE = ["node", new URL("../../../interfaces/cli/naive.ts", import.meta.url).pathname] as const;
/** Every naive command after the first runs inside the business the first one made. */
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
/** Writes one record down, as the person: `naive <record> write`, with what it holds typed in. */
const writeDown = (at: string, record: Readonly<Record<string, unknown>>): readonly string[] =>
  ["env", "-C", "magnanimity", "sh", "-c", 'at="$1"; what="$2"; shift 2; printf %s "$what" | "$@" "$at" write --input /dev/stdin --as person --by Founder', "sh", at, JSON.stringify(record), ...NAIVE];
const written = { exit: 0, words: ['"note": "written"', '"draft": false'] };
const YES = "naive process yes (\\S+)";

const OFFER = { id: "test-sessions", name: "TEST sessions", outcome: "TEST the customer has had a session", includes: ["TEST one session"], price_model: "fixed", product: "test-session", runbook: "TEST steps on one page", status: "offered" };
const SYSTEM = { id: "test-system", name: "TEST system", offer: "test-sessions", status: "planned", owner: "Founder", capacity: { amount: 2, unit: "sessions", per: "week" }, parts: [{ id: "guide", kind: "role", role: "TEST guide", needed_for: ["TEST one session"] }] };
const ORDER = { id: "test-order", customer: "test-customer", status: "issued", issue_date: "2026-12-21", lines: [{ id: "one", product: "test-session", description: "TEST session", quantity: 1 }] };
const JOB = { id: "test-job", client: "test-customer", title: "TEST job", status: "active", deliverables: [{ id: "report", description: "TEST report", acceptance: "TEST it was read", due: "2026-12-01", status: "delivered", delivered_on: "2026-12-03" }] };
const RUNS = "service-runs-test-order--one--1", RUN = "service-delivery/service-runs/test-order--one--1";

// The product imports nothing of the build kit (EE-420), so the runner checks this shape when it loads the file.
export const use = {
  id: "run-a-service",
  who: "a founder with one service to sell",
  wants: "A founder puts a service live, runs it for a customer and hears of a promise that was broken",
  world: (given: { readonly folder: string; readonly database?: string }) => Effect.succeed({ ...given, env: { NAIVE_NOW: "2026-12-26T09:00:00Z" } }),
  steps: [
    { _tag: "Type", says: "I start my business", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] } },
    { _tag: "Type", says: "I write down what I sell", at: ["harness", "records"], command: writeDown("service-delivery/offers/test-sessions", OFFER), sees: written },
    { _tag: "Type", says: "I write down what I deliver it on", at: ["harness", "records"], command: writeDown("service-delivery/service-systems/test-system", SYSTEM), sees: written },
    {
      _tag: "Type", says: "I start it up, and Naive asks me to try it before a customer meets it", at: ["harness", "work-catalogue", "rules"], command: inside("process", "5.3.2"),
      sees: { exit: 5, words: ["Run the offer's own procedure once on a test case", "TEST guide"], not: ["is blocked"] }, keep: { name: "trial", from: YES },
    },
    {
      _tag: "Type", says: "I tried it and say it passed, with nothing to show for it, and that is not enough", at: ["rules"], command: inside("process", "yes", "{trial}", "--by", "Founder", "--set", 'trial={"on":"2026-12-26","tried":"TEST one practice session","passed":true}'),
      sees: { exit: 5, words: ["the trial has no evidence, so say what was seen"] }, keep: { name: "again", from: YES },
    },
    {
      _tag: "Type", says: "I say what was seen, and Naive asks whether to put it live", at: ["harness", "decisions"], command: inside("process", "yes", "{again}", "--by", "Founder", "--set", 'trial={"on":"2026-12-26","tried":"TEST one practice session","passed":true,"evidence":"TEST it was held"}'),
      sees: { exit: 5, words: ["Put this system live?", "It passed"] }, keep: { name: "live", from: YES },
    },
    { _tag: "Type", says: "I put it live, and my decision is kept as a record of its own", at: ["harness", "decisions"], command: inside("process", "yes", "{live}", "--by", "Founder"), sees: { exit: 0, words: ["Should TEST system go live?"] } },
    { _tag: "Type", says: "I look at the system, and it is live since today", at: ["records", "state"], command: inside("service-delivery/service-systems/test-system", "read"), sees: { exit: 0, words: ['"status": "live"', '"live_since": "2026-12-26"'] } },
    { _tag: "Type", says: "A customer buys one session", at: ["harness", "records"], command: writeDown("sales/orders/test-order", ORDER), sees: written },
    { _tag: "Type", says: "I run the service. It says there is nothing to do, and it left me a question: when the session starts", at: ["work-catalogue", "rules"], command: inside("process", "5.3.3"), sees: { exit: 0, not: ["is blocked"] } },
    { _tag: "Type", says: "I say when it starts", at: ["decisions"], command: inside("decide", RUNS, "--by", "Founder", "--answer", "2026-12-24T09:00:00Z", "--confirm", RUNS), sees: { exit: 0, words: ['"decided"'] } },
    {
      _tag: "Type", says: "The session is planned, its day is over, and Naive asks me whether it was held", at: ["harness", "work-catalogue"], command: inside("process", "5.3.3"),
      sees: { exit: 5, words: ["The day of this run is over. Was it delivered?", "test-order"] }, keep: { name: "held", from: YES },
    },
    { _tag: "Type", says: "I say it was, by whom and from when to when", at: ["decisions"], command: inside("process", "yes", "{held}", "--by", "Founder", "--set", "started_at=2026-12-24T09:00:00Z", "--set", "ended_at=2026-12-24T10:00:00Z", "--set", 'performers=["founder"]'), sees: { words: ["Your yes is recorded, Founder."] } },
    { _tag: "Type", says: "I look at the session, and it is done", at: ["records", "state"], command: inside(RUN, "read"), sees: { exit: 0, words: ['"status": "done"', '"started_at": "2026-12-24T09:00:00Z"'] } },
    { _tag: "Type", says: "I write down a job whose report came two days late", at: ["harness", "records"], command: writeDown("service-delivery/engagements/test-job", JOB), sees: written },
    { _tag: "Type", says: "Naive holds what I delivered against what I promised, and asks for the customer to be told", at: ["work-catalogue", "rules"], command: inside("process", "5.3.4"), sees: { exit: 0, words: ["wants-interaction--service-engagement--test-job--report"] } },
    { _tag: "Type", says: "I read what is asked for", at: ["records"], command: inside("operations/requests/wants-interaction--service-engagement--test-job--report", "read"), sees: { exit: 0, words: ["was due on 2026-12-01 and came on 2026-12-03", '"status": "requested"'] } },
    { _tag: "Type", says: "I run it again, and the customer is not asked for twice", at: ["rules"], command: inside("process", "5.3.4"), sees: { exit: 0, words: ["Done"], not: ["wants-interaction"] } },
  ],
};
