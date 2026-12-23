// A founder signs up to the Naive platform, end to end: the command line, the mail, the passkey page, and the answers as
// records in their own boxes, read back after everything stopped and started (D13, EE-363, EE-344). Each test is a person
// doing something, against the real Worker and its boxes in Cloudflare's runtime.
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { Effect } from "effect";
import { ADA, boxesOf, type Computer, keptOn, meOf, naive, oneWorld, personTest, sessionPath, signerOf, signsUp, valueIn, world } from "./person.ts";

oneWorld();
const run = Effect.runPromise;

const says = async (computer: Computer, ...args: string[]): Promise<string> => { const t = naive(world(), computer, ...args); assert.equal(await t.ends(), 0, t.screen()); return t.screen(); };

personTest("a founder signs up, and their name and organization are records in their own boxes, read back after a restart", async () => {
  const { computer, terminal } = await signsUp(world(), ADA);
  assert.match(terminal.screen(), /Kettle Works is ready/);
  assert.equal(statSync(sessionPath(computer)).mode & 0o777, 0o600, "the key and the session are readable by their owner only");
  const sessions = await world().platform.database().prepare(`select count(*) as n from "session"`).bind().first<{ n: number }>();
  assert.equal(sessions!.n, 1, "the only session is the command line's: none is left of the mailed code or of the browser");

  await world().platform.restart.pipe(run);

  const { session } = keptOn(computer), by = await signerOf(world(), computer), { person, space, organizations: [org] } = await boxesOf(world(), computer);
  assert.deepEqual(await valueIn(world(), space, `founder-private/${person}`, by, session), { private: true, id: person, name: ADA.name, country: ADA.country, time_zone: ADA.zone });
  const venture = await valueIn(world(), org!, `venture/${org}`, by, session) as Record<string, unknown>;
  assert.deepEqual([venture["name"], venture["location"], venture["phase"]], [ADA.organization, { country: ADA.country }, "discovery"]);
  assert.equal((await valueIn(world(), org!, `founder/${person}`, by, session) as Record<string, unknown>)["name"], ADA.name);
  assert.ok(space.startsWith("us-") && org!.startsWith("us-"), "they are where Ada's time zone suggested, in the United States");

  const who = await says(computer, "whoami");
  for (const words of [`Account ${(await meOf(world(), session)).account}`, `${ADA.name}, US, America/Chicago (your own space, ${space})`, `${ADA.organization} (${org})`]) assert.ok(who.includes(words), `${words} in:\n${who}`);
  assert.match(await says(computer, "records", "founder-private", person), /"name": "Ada Example"/);
  assert.match(await says(computer, "records", "venture", "--in", org!), /"name": "Kettle Works"/);
  const none = naive(world(), computer, "records", "goal");
  assert.equal(await none.ends(), 1);
  assert.match(none.screen(), /keeps no goal/);
});
