// What the port does when a tool has too many calls and says how long to wait, on a real Postgres with the stand-in for
// Nango and Gmail. None of it reaches the real Gmail. Every person and address in it is a test one.
//   node packages/naive/src/engine/connections/too-many-calls-test.ts
import assert from "node:assert/strict";
import { Effect, Result } from "effect";
import { on, sendMail } from "./business-for-tests.ts";

const SEND = "invite/one/send";

on("a short wait is waited out and one mail leaves, and each try is a call of its own", async (m) => {
  const c = await m.ready(), before = Date.now();
  Object.assign(m.nango, { busy: 1, wait: 1 });
  await m.ok(sendMail(m.who, c, "invite/one"));
  assert.ok(Date.now() - before >= 1000, "it waited as long as it was told");
  assert.equal(m.nango.sent.length, 1);
  assert.equal(await m.state(SEND), "failed done");
});

on("a tool that keeps saying so is tried three times in all and then told, and nothing left", async (m) => {
  const c = await m.ready(), before = Date.now();
  Object.assign(m.nango, { busy: 9, wait: 2 });
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "NotTaken");
  assert.ok(Date.now() - before < 5900, "it does not wait once more after the last try");
  assert.equal(m.nango.calls("send-draft").length, 3);
  assert.equal(m.nango.sent.length, 0);
  assert.equal(await m.state(SEND), "failed failed failed");
});

on("a long wait is told at once, and the same mail goes when it is asked for again", async (m) => {
  const c = await m.ready(), before = Date.now();
  Object.assign(m.nango, { busy: 1, wait: 60 });
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "NotTaken");
  assert.ok(Date.now() - before < 20_000, "nobody waited a minute for it");
  assert.equal(m.nango.calls("send-draft").length, 1);
  await m.ok(sendMail(m.who, c, "invite/one"));
  assert.equal(m.nango.sent.length, 1);
  assert.equal(await m.state(SEND), "failed done");
});

on("a connection that is ended during the wait is not reached again", async (m) => {
  const c = await m.ready();
  Object.assign(m.nango, { busy: 1, wait: 2 });
  const answer = m.no(sendMail(m.who, c, "invite/one"));
  while (await m.state(SEND) !== "failed") await new Promise((r) => setTimeout(r, 50));
  await m.ok(m.port.end(m.who, c));
  await answer;
  assert.equal(m.nango.calls("send-draft").length, 1);
  assert.equal(m.nango.sent.length, 0);
});

on("two who ask for the same mail at once: one mail leaves, and nobody is told that it was turned down", async (m) => {
  const c = await m.ready();
  Object.assign(m.nango, { busy: 1, wait: 1 });
  m.nango.slow = 200;
  const send = Effect.result(sendMail(m.who, c, "invite/one"));
  const got = await m.ok(Effect.all([send, send], { concurrency: "unbounded" })), mail = await m.ok(sendMail(m.who, c, "invite/one"));
  assert.ok(got.some(Result.isSuccess), "the one who waited has the mail");
  for (const r of got) if (Result.isSuccess(r)) assert.deepEqual(r.success, mail); else assert.equal(r.failure._tag, "NotTaken");
  assert.equal(m.nango.sent.length, 1);
});

on("somebody else who asks for the same mail while a try is under way does not reach the tool in the pause", async (m) => {
  const c = await m.ready();
  Object.assign(m.nango, { busy: 1, wait: 2, slow: 200 });
  const first = m.ok(sendMail(m.who, c, "invite/one"));
  while (await m.state(SEND) !== "calling") await new Promise((r) => setTimeout(r, 10));
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "NotTaken");
  assert.equal(m.nango.calls("send-draft").length, 1);
  const mail = await first;
  assert.deepEqual(await m.ok(sendMail(m.who, c, "invite/one")), mail, "asked again, it is told of the one mail");
  assert.equal(m.nango.sent.length, 1);
});

on("somebody else who asks while the tool turns the change down is given the tool's reason", async (m) => {
  const c = await m.ready();
  Object.assign(m.nango, { next: 400, slow: 200 });
  const send = Effect.flip(sendMail(m.who, c, "invite/one")), first = m.ok(send);
  while (await m.state(SEND) !== "calling") await new Promise((r) => setTimeout(r, 10));
  const theirs = await m.ok(send), own = await first;
  assert.deepEqual([theirs._tag, theirs.message], ["TurnedDown", own.message]);
  assert.equal(m.nango.calls("send-draft").length, 1);
});

on("too many calls at what is read before the mail leaves: the change waits for that too, and one mail leaves", async (m) => {
  const c = await m.ready(), before = Date.now();
  Object.assign(m.nango, { busyReads: 1, wait: 2 });
  await m.ok(sendMail(m.who, c, "invite/one"));
  assert.ok(Date.now() - before >= 2000, "it waited as long as it was told");
  assert.equal(m.nango.sent.length, 1);
  assert.equal(await m.state(SEND), "done");
});
