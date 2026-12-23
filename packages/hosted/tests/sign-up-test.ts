// A founder signs up to the Naive platform, end to end: the command line, the mail, the passkey page and the profile
// (D13, EE-363). Each test is a person doing something, against the real Worker in Cloudflare's runtime.
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { ADA, calls, naive, oneWorld, personTest, sessionOf, sessionPath, signsUp, world } from "./person.ts";

oneWorld();

personTest("a founder signs up: email, mailed code, passkey, name, country, time zone, organization", async () => {
  const { computer, terminal } = await signsUp(world(), ADA);
  assert.match(terminal.screen(), /Kettle Works is ready/);
  assert.equal(statSync(sessionPath(computer)).mode & 0o777, 0o600, "the session is readable by its owner only");

  const sessions = await world().platform.database.prepare(`select count(*) as n from "session"`).bind().first<{ n: number }>();
  assert.equal(sessions!.n, 1, "the only session is the command line's: none is left of the mailed code or of the browser");

  const me = await calls(world(), "/v1/me", { session: sessionOf(computer)! });
  assert.deepEqual(me.body["facts"], { name: ADA.name, country: ADA.country, time_zone: ADA.zone });
  assert.equal((me.body["organization"] as { name: string }).name, ADA.organization);

  const who = naive(world(), computer, "whoami");
  assert.equal(await who.ends(), 0);
  assert.match(who.screen(), new RegExp(`Account ${String(me.body["account"])}`));
});
