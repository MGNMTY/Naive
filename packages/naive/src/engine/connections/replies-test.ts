// What comes back to a mail that Naive sent, and deleting a draft that never left, on a real Postgres with the stand-in for
// Nango and Gmail. None of it reaches the real Gmail. Every person and address in it is a test one.
//   node packages/naive/src/engine/connections/replies-test.ts
import assert from "node:assert/strict";
import { Effect } from "effect";
import type { Session } from "../../store/postgres/records.ts";
import { type Business, HELLO, on, sendMail } from "./business-for-tests.ts";
import { draftMail, dropMail as dropIt, repliesTo } from "./gmail.ts";
import { GUEST, OWNER } from "./nango-for-tests.ts";

/** Deletes a draft, with the subject the business has for it. */
const dropMail = (who: Session, connection: string, name: string) => dropIt(who, connection, name, Effect.succeed(HELLO.subject));
const b64 = (s: string | Buffer) => Buffer.from(s).toString("base64url");
const says = (words: string | Buffer, mimeType = "text/plain") => ({ mimeType, filename: "", body: { size: words.length, data: b64(words) } });
const AT = Date.UTC(2026, 11, 26, 9, 30);
type Head = Readonly<Record<string, string>>;
const mailOf = (threadId: string, id: string, head: Head, body: Record<string, unknown>, labelIds = ["INBOX"]) => ({ id, threadId, labelIds, internalDate: String(AT), payload: { ...body, headers: Object.entries({ From: `"Guest, Test" <${GUEST}>`, ...head }).map(([name, value]) => ({ name, value })) } });
const sentOne = async (m: Business) => { const c = await m.ready(); await m.ok(sendMail(m.who, c, "invite/one")); return { c, thread: m.nango.sent[0]!.threadId, read: () => m.ok(repliesTo(m.who, c, "invite/one")) }; };

on("replies: each once with its id, its time and its words, without the founder's own, and only of a mail Naive sent", async (m) => {
  const none = await m.ready("invite/two");
  assert.equal(await m.no(repliesTo(m.who, none, "invite/two")), "not-made");
  await m.ok(m.port.end(m.who, none));
  const { thread, read } = await sentOne(m);
  assert.deepEqual(await read(), { replies: [], whole: true });
  m.nango.came.push(mailOf(thread, "r1", {}, says("Yes, gladly – Thursday?")), mailOf(thread, "own", { From: OWNER }, says("Great"), ["SENT"]), mailOf(thread, "writing", { From: OWNER }, says("Hm"), ["DRAFT"]), mailOf("another", "r2", {}, says("not ours")));
  const calls = (await m.sql("select * from outside_call")).length, got = await read();
  assert.deepEqual(got.replies.map((r) => ({ ...r, at: r.at?.epochMilliseconds })), [{ mail: "r1", at: AT, kind: "person", sameAddress: true, words: "Yes, gladly – Thursday?", files: 0, whole: true }]);
  assert.equal(got.whole, true);
  assert.deepEqual(await read(), got, "read twice is the same");
  assert.equal((await m.sql("select * from outside_call")).length, calls, "a read writes nothing");
});

on("replies: a machine's answer and a returned mail are told apart from a person's", async (m) => {
  const { thread, read } = await sentOne(m), daemon = { From: "Mail Delivery Subsystem <mailer-daemon@googlemail.com>" };
  const report = (action: string) => ({ mimeType: "multipart/report", filename: "", body: { size: 0 }, parts: [says("about your mail"), says(`Reporting-MTA: dns; x\r\n\r\nAction: ${action}\r\nStatus: 5.1.1`, "message/delivery-status")] });
  const cases: [string, Head, Record<string, unknown>, string][] = [
    ["plain", {}, says("no thanks"), "person"], ["says no to auto", { "Auto-Submitted": "no" }, says("hi"), "person"], ["through a list", { Precedence: "list" }, says("hi"), "person"],
    ["words like a bounce", { Subject: "Re: delivery failed" }, says("I am away and this failed"), "person"],
    ["away", { "Auto-Submitted": "auto-replied" }, says("I am away"), "automatic"], ["away, with more", { "auto-submitted": "auto-generated; x=y" }, says("I am away"), "automatic"], ["older away", { Precedence: "auto_reply" }, says("away"), "automatic"],
    ["failed", { ...daemon, "Auto-Submitted": "auto-replied" }, report("failed"), "returned"], ["failed, header only", { From: "x@example.com", "X-Failed-Recipients": GUEST }, says("no such user"), "returned"], ["from the daemon", daemon, says("no such user"), "returned"],
    ["late, not failed", daemon, report("delayed"), "automatic"], ["read receipt", {}, { ...says(""), mimeType: "multipart/report", parts: [says("it was read")] }, "automatic"],
  ];
  m.nango.came.push(...cases.map(([id, head, body]) => mailOf(thread, id, head, body)));
  assert.deepEqual((await read()).replies.map((r) => [r.mail, r.kind]), cases.map(([id, , , kind]) => [id, kind]));
});

on("replies: what could not be read to the end says so", async (m) => {
  const { thread, read } = await sentOne(m), one = async (body: Record<string, unknown>, head: Head = {}) => { m.nango.came = [mailOf(thread, "r", head, body)]; const got = await read(); assert.equal(got.replies.length, 1); assert.equal(got.whole, got.replies[0]!.whole); return got.replies[0]!; };
  const page = await one(says("<style>p{}</style><p>Yes &amp; no&#33;</p><div>Test<br>guest</div>", "text/html"));
  assert.deepEqual([page.words, page.whole], ["Yes & no!\nTest\nguest", true]);
  const both = await one({ mimeType: "multipart/mixed", filename: "", body: { size: 0 }, parts: [{ mimeType: "multipart/alternative", filename: "", parts: [says("yes"), says("<p>yes</p>", "text/html")] }, { mimeType: "application/pdf", filename: "a.pdf", body: { size: 9, attachmentId: "big" } }] });
  assert.deepEqual([both.words, both.files, both.whole], ["yes", 1, true], "a file stays in the mailbox and is counted");
  const empty = await one({ mimeType: "multipart/alternative", filename: "", body: { size: 0 }, parts: [{ mimeType: "text/plain", filename: "", body: { size: 0 } }, says("<p>only here</p>", "text/html")] });
  assert.deepEqual([empty.words, empty.whole], ["only here", true], "a plain text with nothing in it does not hide the page");
  for (const [name, body] of [["kept apart", { mimeType: "text/plain", filename: "", body: { size: 9000, attachmentId: "big" } }], ["not text", says(Buffer.from([0x68, 0xe9, 0x6c]))], ["only a picture", { mimeType: "image/png", filename: "p.png", body: { size: 9, attachmentId: "p" } }]] as const) assert.equal((await one(body)).whole, false, name);
  assert.equal((await one(says("hi"), { From: "test-assistant@example.com" })).sameAddress, false);
  m.nango.came = Array.from({ length: 99 }, (_, n) => mailOf(thread, `r${n}`, {}, says("hi")));
  assert.equal((await read()).whole, false, "a conversation of a hundred counts as full");
  m.nango.came = [mailOf(thread, "r", {}, says("hi"))]; m.nango.sent = [];
  assert.equal((await read()).whole, false, "the mail itself is not in it any more");
});

on("a draft that never left is deleted once, and asking again says the same", async (m) => {
  const c = await m.ready();
  assert.equal(await m.ok(dropMail(m.who, c, "invite/none")), "never-made");
  assert.equal(await m.ok(dropMail(await m.as("test-founder-ai"), c, "invite/one")), "deleted");
  assert.equal(m.nango.drafts.length, 0);
  assert.equal(await m.ok(dropMail(m.who, c, "invite/one")), "deleted");
  assert.equal(m.nango.calls("delete-draft").length, 1);
  await m.no(sendMail(m.who, c, "invite/one"));
  assert.equal(m.nango.sent.length + m.nango.calls("send-draft").length, 0);
});

on("a draft that is not there any more: gone, or sent by Naive or by hand", async (m) => {
  const c = await m.ready();
  await m.ok(sendMail(m.who, c, "invite/one"));
  await m.ok(draftMail(m.who, c, "invite/two", HELLO)); await m.ok(draftMail(m.who, c, "invite/three", HELLO));
  const [two] = m.nango.drafts; m.nango.drafts = []; m.nango.sent.push({ ...two!, id: "by-hand" });
  assert.deepEqual([await m.ok(dropMail(m.who, c, "invite/one")), await m.ok(dropMail(m.who, c, "invite/two")), await m.ok(dropMail(m.who, c, "invite/three"))], ["sent", "sent", "gone"]);
  assert.equal(m.nango.calls("delete-draft").length, 0);
});

on("a draft is not deleted while its mail may be on its way, and one whose own answer was lost is found and deleted", async (m) => {
  const c = await m.ready();
  m.nango.next = "lost-before";
  await m.no(sendMail(m.who, c, "invite/one"));
  assert.equal(await m.no(dropMail(m.who, c, "invite/one")), "Unclear");
  assert.equal(m.nango.drafts.length, 1);
  await m.later("4 minutes");
  assert.equal(await m.ok(dropMail(m.who, c, "invite/one")), "deleted");
  m.nango.next = "lost-after";
  await m.no(draftMail(m.who, c, "invite/two", HELLO));
  assert.equal(await m.no(dropMail(m.who, c, "invite/two")), "Unclear");
  await m.later("4 minutes");
  m.nango.next = "lost-after";
  assert.equal(await m.no(dropMail(m.who, c, "invite/two")), "Unclear", "the answer to deleting it was lost too");
  assert.equal(m.nango.drafts.length, 0);
  await m.later("4 minutes");
  assert.equal(await m.ok(dropMail(m.who, c, "invite/two")), "deleted");
  assert.equal(m.nango.calls("delete-draft").length, 2);
});

on("a draft whose mail a person saw leave counts as sent, and nothing is deleted", async (m) => {
  const c = await m.ready();
  m.nango.next = "lost-after";
  await m.no(sendMail(m.who, c, "invite/one"));
  m.nango.sent = [];
  await m.later("4 minutes");
  assert.equal(await m.no(dropMail(m.who, c, "invite/one")), "a person looks");
  const [{ call }] = await m.sql<{ call: string }>("select call from outside_call where state = 'unclear'") as [{ call: string }];
  await m.ok(m.port.looked(m.who, call, true));
  assert.equal(await m.ok(dropMail(m.who, c, "invite/one")), "sent");
  assert.equal(m.nango.calls("delete-draft").length, 0);
});

on("a lost draft that has lost its mark is not deleted either, because nothing says it is ours", async (m) => {
  const c = await m.connect();
  m.nango.next = "lost-after";
  await m.no(draftMail(m.who, c, "invite/one", HELLO));
  m.nango.drafts[0]!.raw = m.nango.drafts[0]!.raw.replace(/^X-Draft-Mark: .*\r\n/m, "");
  await m.later("4 minutes");
  assert.equal(await m.no(dropMail(m.who, c, "invite/one")), "a person looks");
  assert.equal(m.nango.drafts.length, 1);
});
