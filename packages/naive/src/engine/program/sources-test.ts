// The source reader's limits (B16 5.2 E8, EE-345): it reads public pages only, so a cited URL a model wrote can never
// reach this machine, a private network or a cloud metadata address, and it hashes at most MAX_PAGE_BYTES of a page.
// The address rules are pure and broken on each range; the live reader is checked to refuse a local URL before any
// request leaves.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import { addressProblem, MOST_WORDS, notRead, SourceReader, SourceReaderFake, SourceReaderLive, urlProblem, wordsOf } from "./sources.ts";

test("public addresses pass, and every non-public range is refused", () => {
  for (const a of ["93.184.216.34", "8.8.8.8", "172.32.0.1", "100.128.0.1", "2606:4700::1111"]) assert.equal(addressProblem(a), null, a);
  for (const a of [
    "127.0.0.1", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0",
    "224.0.0.1", "255.255.255.255", "::1", "::", "fc00::1", "fd12::1", "fe80::1", "ff02::1", "::ffff:127.0.0.1", "[::1]",
  ]) assert.match(addressProblem(a) ?? "", /not a public address/, a);
});

test("only http(s) URLs to public hosts may be read", () => {
  assert.equal(urlProblem("https://example.com/pricing"), null);
  assert.match(urlProblem("file:///etc/passwd") ?? "", /not http\(s\)/);
  assert.match(urlProblem("not a url") ?? "", /not a URL/);
  for (const u of ["http://localhost:8080/", "http://app.localhost/", "http://printer.local/", "http://metadata.google.internal/", "http://169.254.169.254/latest/meta-data/", "http://[::1]/"]) {
    assert.notEqual(urlProblem(u), null, u);
  }
});

test("the live reader refuses a local URL without fetching it", async () => {
  const read = (url: string) => Effect.runPromise(Effect.gen(function* () {
    return yield* (yield* SourceReader).read(url);
  }).pipe(Effect.provide(SourceReaderLive)));
  for (const u of ["http://127.0.0.1:9/", "http://localhost:9/", "http://169.254.169.254/latest/meta-data/"]) {
    const r = await read(u);
    assert.equal(r.ok, false, u);
    if (!r.ok) assert.match(r.why, /not a public/, u);
  }
});

test("a page that is there and refuses programs is said to be there, and one that is gone to be gone", () => {
  assert.equal(notRead(200), null);
  for (const s of [401, 403, 429, 451]) assert.match(notRead(s) ?? "", /is there, and the site does not let a program read it.*a person has to open it/, String(s));
  for (const s of [404, 410]) assert.match(notRead(s) ?? "", /is not there/, String(s));
  assert.match(notRead(503) ?? "", /could not be read \(status 503\)/);
});

test("a page's words are what somebody reads on it: no markup, script or comment, cut at a length, and an unclosed page ends", () => {
  assert.equal(wordsOf('<html><head><title>Acme</title><style>p{x}</style><script>var a = "<p>no</p>"</script></head><body><!-- <b>no</b> --><p>Rents&nbsp;kilns &amp; more</p>\n<p>$9 &#38; up</p></body></html>'), "Acme Rents kilns & more $9 & up");
  assert.equal(wordsOf("<p>said</p><script>never closed"), "said");
  assert.equal(wordsOf(`<p>${"word ".repeat(MOST_WORDS)}</p>`).length <= MOST_WORDS, true);
  const from = performance.now(); wordsOf("<script".repeat(400_000)); wordsOf("<script><".repeat(200_000));
  assert.ok(performance.now() - from < 2_000, "a hostile page does not hold the run up");
});

test("a page is known by its words, so markup that differs on every read is no change, and a page that shows none is not read (WS-18)", async () => {
  const read = (page: string) => Effect.runPromise(Effect.gen(function* () { return yield* (yield* SourceReader).read("https://a.example"); }).pipe(Effect.provide(SourceReaderFake({ "https://a.example": page }))));
  const [one, two] = [await read('<p nonce="1">Rents kilns</p><script>1</script>'), await read('<p nonce="2">Rents kilns</p><script>2</script>')];
  assert.ok(one.ok && two.ok); assert.equal(one.sha256, two.sha256);
  const none = await read('<div id="app"></div><script src="/a.js"></script>');
  assert.match("why" in none ? none.why : "read", /shows no words/);
});
