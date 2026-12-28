// Every rule of the sources check, broken on a small register, and each kind of file opened from bytes made here.
//   node packages/naive/src/checks/check-document-sources-test.ts
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { deflateRawSync } from "node:zlib";
import { Effect, Layer } from "effect";
import { runPromise } from "../core/effect/run.ts";
import type { Register, Row } from "./check-document-contents.ts";
import { newByHand, type Entry, type Opened, Opener, OpenerLive, readEntry, sourceFindings, type Sources, toOpen, unnoted, WITHOUT } from "./check-document-sources.ts";
import { kindOf, plain, sourceText } from "./source-text.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};

// One register of two rows and its sources.
const A = "https://example.org/appraisal.pdf", B = "https://example.org/offer.docx";
const row = (activity: string, source: string | null, basis = "sourced"): Row =>
  ({ activity, pcf: 1, name: "A test activity", document: "A test document", alternative: null, basis, source, writes: [], contents: [] });
const registerOf = (...rows: readonly Row[]): Register =>
  ({ version: "1.0.0", note: "", function: "test", baseline: { items: 0, held: 0, partly: 0, absent: 0, noHolder: 0, uncovered: 0 }, rows });
const entry = (activity: string, url: string, over: Partial<Entry> = {}): Entry =>
  ({ activity, url, opened: "2026-12-28", headings: ["Goals for the year", "Strengths", "Signature"], ...over });
const sourcesOf = (...entries: readonly Entry[]): Sources => ({ version: "1.0.0", note: "", function: "test", entries });
const register = registerOf(row("7.1", A), row("7.2", B), row("7.3", "A named method", "standard"));
const sources = sourcesOf(entry("7.1", A), entry("7.2", B));
const found = (s: Sources, r: Register = register) => sourceFindings(r, s, "2026-12-28");

ok("a register whose every sourced row has its headings passes, and a row that rests on a named method needs none", found(sources).length === 0, found(sources));
ok("a sourced row with no entry fails", found(sourcesOf(entry("7.1", A))).some((f) => f.includes("7.2") && f.includes("no headings")), found(sourcesOf(entry("7.1", A))));
ok("an entry for another address than its row cites fails", found(sourcesOf(entry("7.1", B), entry("7.2", B))).some((f) => f.includes("7.1") && f.includes("cites")), found(sourcesOf(entry("7.1", B), entry("7.2", B))));
ok("an entry for no row of the register fails", found(sourcesOf(...sources.entries, entry("7.9", A))).some((f) => f.includes("7.9")));
ok("a row noted twice fails", found(sourcesOf(...sources.entries, entry("7.1", A))).some((f) => f.includes("twice")));
ok("fewer than three headings fails", found(sourcesOf(entry("7.1", A, { headings: ["Strengths", "Signature"] }), entry("7.2", B))).some((f) => f.includes("three")));
ok("one heading noted three times is one heading", found(sourcesOf(entry("7.1", A, { headings: ["Strengths", "strengths", "STRENGTHS:"] }), entry("7.2", B))).some((f) => f.includes("three")));
ok("a heading with no letter or digit in it, which is found in every document, fails", found(sourcesOf(entry("7.1", A, { headings: ["Goals", "Strengths", "Signature", "***"] }), entry("7.2", B))).some((f) => f.includes("***")));
ok("a passage of the source is not a heading, so one over 120 characters fails", found(sourcesOf(entry("7.1", A, { headings: ["Goals", "Strengths", "x".repeat(121)] }), entry("7.2", B))).some((f) => f.includes("120")));
ok("a day that is no date fails", found(sourcesOf(entry("7.1", A, { opened: "last week" }), entry("7.2", B))).some((f) => f.includes("last week")));
ok("a day that has not come yet fails", found(sourcesOf(entry("7.1", A, { opened: "2027-01-05" }), entry("7.2", B))).some((f) => f.includes("2027-01-05")));
ok("a sourced row whose address is not on the public web fails", found(sourcesOf(entry("7.1", "http://localhost/a")), registerOf(row("7.1", "http://localhost/a"))).some((f) => f.includes("public")));
ok("a reason for opening by hand that is not one of the two fails", found(sourcesOf(entry("7.1", A, { by_hand: "the heading was not found" as never }), entry("7.2", B))).some((f) => f.includes("the heading was not found")));
ok("a source opened by hand still names its headings", found(sourcesOf(entry("7.1", A, { by_hand: "refuses programs", headings: [] }), entry("7.2", B))).some((f) => f.includes("7.1")));

// The list a person has to open may only shrink.
const hand = sourcesOf(entry("7.1", A, { by_hand: "refuses programs" }), entry("7.2", B));
ok("a register's first sources may bring entries by hand", newByHand(null, hand).length === 0);
ok("an entry by hand the base did not have fails", newByHand(sources, hand).some((f) => f.includes("7.1")), newByHand(sources, hand));
ok("an entry by hand the base had passes, and so does one that left the list", newByHand(hand, hand).length === 0 && newByHand(hand, sources).length === 0);
ok("an entry by hand whose address changed is a new one", newByHand(hand, sourcesOf(entry("7.1", B, { by_hand: "refuses programs" }), entry("7.2", B))).length === 1);

// Only what a change touches is opened.
const base = { register, sources };
const acts = (es: readonly Entry[]) => es.map((e) => e.activity).join(" ");
ok("a new register opens every entry a program can open", acts(toOpen(null, base)) === "7.1 7.2" && acts(toOpen(null, { register, sources: hand })) === "7.2", acts(toOpen(null, base)));
ok("a change that touches neither the register nor its sources opens nothing", toOpen(base, base).length === 0 && toOpen(null, base).length === 2);
ok("a changed heading opens its own source and no other", acts(toOpen(base, { register, sources: sourcesOf(entry("7.1", A, { headings: ["Goals", "Strengths", "Next review"] }), entry("7.2", B)) })) === "7.1");
ok("a row whose contents changed opens its source again", acts(toOpen(base, { sources, register: registerOf(row("7.1", A), { ...row("7.2", B), document: "Another document" }, row("7.3", "A named method", "standard")) })) === "7.2");
ok("an entry that left the list by hand is opened", acts(toOpen({ register, sources: hand }, base)) === "7.1");

// Files made here, one of each kind.
const enc = (s: string) => new TextEncoder().encode(s);
const pdf = (lines: readonly string[]): Uint8Array => {
  const stream = `BT /F1 12 Tf 72 700 Td ${lines.map((l) => `(${l}) Tj 0 -20 Td`).join(" ")} ET`;
  const objects = ["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>", "<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>", `<</Length ${stream.length}>>stream\n${stream}\nendstream`, "<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>"];
  let out = "%PDF-1.4\n"; const at: number[] = [];
  objects.forEach((o, i) => { at.push(out.length); out += `${i + 1} 0 obj${o}endobj\n`; });
  const xref = out.length;
  return enc(`${out}xref\n0 6\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, "0")} 00000 n \n`).join("")}trailer<</Size 6/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`);
};
const zip = (files: Readonly<Record<string, string>>): Uint8Array => {
  const parts: Buffer[] = [], dir: Buffer[] = []; let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const data = deflateRawSync(Buffer.from(text)), local = Buffer.alloc(30), entry = Buffer.alloc(46);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8); local.writeUInt32LE(data.length, 18); local.writeUInt16LE(name.length, 26);
    entry.writeUInt32LE(0x02014b50, 0); entry.writeUInt16LE(8, 10); entry.writeUInt32LE(data.length, 20); entry.writeUInt16LE(name.length, 28); entry.writeUInt32LE(at, 42);
    parts.push(local, Buffer.from(name), data); dir.push(entry, Buffer.from(name)); at += 30 + name.length + data.length;
  }
  const d = Buffer.concat(dir), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(dir.length / 2, 10); end.writeUInt32LE(d.length, 12); end.writeUInt32LE(at, 16);
  return new Uint8Array(Buffer.concat([...parts, d, end]));
};
const three = ["Goals for the year", "Strengths", "Signature"];
const word = zip({ "word/document.xml": "<w:document><w:p><w:r><w:t>Goals for </w:t></w:r><w:r><w:t>the year</w:t></w:r></w:p><w:p><w:t>Strengths</w:t></w:p><w:p><w:t>Pay &amp; benefits</w:t></w:p><w:p><w:t>Signature</w:t></w:p></w:document>", "docProps/app.xml": "<a>Secretly here</a>" });
const old = new Uint8Array(Buffer.concat([Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0x00]), Buffer.from("Goals for the year\rStrengths\r", "utf16le"), Buffer.from("Signature\r", "latin1")]));
const page = enc("<html><script>var hidden = 'Next review'</script><h1>Goals for<br>the year</h1><p>Strengths &amp; weaknesses</p><p>Signature</p></html>");
const has = (text: string, headings: readonly string[]) => headings.every((h) => plain(h) !== "" && plain(text).includes(plain(h)));
const textOf = (b: Uint8Array) => runPromise(sourceText(b));

ok("a file is known by its first bytes", kindOf(pdf(three)) === "pdf" && kindOf(word) === "office" && kindOf(old) === "old-office" && kindOf(page) === "page");
ok("text is compared by its letters and digits alone, in any script", plain("Goals – for the\n Year: 2") === "goalsfortheyear2" && plain("Évaluation") === "évaluation", plain("Goals – for the\n Year: 2"));
ok("the headings of a PDF are found", has(await textOf(pdf(three)), three));
ok("the headings of a Word file are found, also one cut in two by its formatting, and none in its properties", has(await textOf(word), [...three, "Pay & benefits"]) && !has(await textOf(word), ["Secretly here"]));
ok("the headings of an old Word file are found in both ways it keeps text", has(await textOf(old), three));
ok("the headings of a web page are found, and words only its script holds are not", has(await textOf(page), [...three, "Strengths & weaknesses"]) && !has(await textOf(page), ["Next review"]));
ok("a broken file says why it could not be read", (await runPromise(Effect.flip(sourceText(enc("%PDF-1.4 nothing here"))).pipe(Effect.map((e) => e._tag), Effect.catch(() => Effect.succeed("read"))))) === "ParseError");

// Opening one entry.
const opener = (answers: Readonly<Record<string, Opened>>) => Layer.succeed(Opener, { open: (url: string) => Effect.succeed<Opened>(answers[url] ?? { _tag: "Missing", why: "is not there (status 404)" }) });
const read = (e: Entry, answers: Readonly<Record<string, Opened>>) => runPromise(readEntry(e).pipe(Effect.provide(opener(answers))));
const all = await read(entry("7.1", A), { [A]: { _tag: "Open", bytes: pdf(three) } });
ok("a source that holds every heading passes, with how many were found", all.problem === null && all.found === 3 && all.of === 3, all);
const two = await read(entry("7.1", A), { [A]: { _tag: "Open", bytes: pdf(["Strengths", "Signature"]) } });
ok("a heading the source does not hold fails by name", two.found === 2 && two.problem !== null && two.problem.includes("Goals for the year"), two);
const refused = await read(entry("7.1", A), { [A]: { _tag: "Refuses", why: "does not let a program read it (status 403)" } });
ok("a site that refuses programs fails, and is told where such a source belongs", refused.problem !== null && refused.problem.includes("403") && refused.problem.includes("by_hand"), refused);
const gone = await read(entry("7.1", A), {});
ok("an address with nothing behind it fails", gone.problem !== null && gone.problem.includes("404"), gone);
const picture = await read(entry("7.1", A), { [A]: { _tag: "Open", bytes: pdf([]) } });
ok("a PDF with no text in it is called a picture", picture.problem !== null && picture.problem.includes("a picture"), picture);

// The real opener, against a server on this machine.
const asked = new Map<string, number>();
const server = createServer((req, res) => {
  const n = (asked.get(req.url ?? "") ?? 0) + 1; asked.set(req.url ?? "", n);
  if (req.url === "/moved") { res.writeHead(302, { location: "/page" }).end(); return; }
  if (req.url === "/refuses") { res.writeHead(403).end("no"); return; }
  if (req.url === "/slow-start" && n < 3) { res.writeHead(503).end(); return; }
  if (req.url === "/gone") { res.writeHead(404).end(); return; }
  if (req.url === "/down") { res.writeHead(503).end(); return; }
  res.end(page);
});
await new Promise<void>((done) => { server.listen(0, "127.0.0.1", done); });
const at = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
const open = (path: string) => runPromise(Opener.pipe(Effect.flatMap((o) => o.open(`${at}${path}`)), Effect.provide(OpenerLive)));
const moved = await open("/moved"), refuses = await open("/refuses"), slow = await open("/slow-start"), missing = await open("/gone"), down = await open("/down");
ok("a page is opened, also after a redirect", moved._tag === "Open" && moved.bytes.length === page.length, moved);
ok("a refusal is believed the first time", refuses._tag === "Refuses" && asked.get("/refuses") === 1, [refuses, asked.get("/refuses")]);
ok("a site that stumbles is asked again, and its answer counts", slow._tag === "Open" && asked.get("/slow-start") === 3, [slow._tag, asked.get("/slow-start")]);
ok("a page that is not there is not asked for again", missing._tag === "Missing" && asked.get("/gone") === 1, [missing, asked.get("/gone")]);
ok("a site that stays down is asked three times and then is missing", down._tag === "Missing" && asked.get("/down") === 3, [down, asked.get("/down")]);
server.close(); server.closeAllConnections();

const registers = [{ function: "strategy", sources: null }, { function: "test", sources }];
ok("a register without noted headings passes only while it is on the list", unnoted(registers, ["strategy"]).length === 0 && unnoted(registers, []).some((f) => f.includes("strategy")), unnoted(registers, []));
ok("a function on the list that has its headings by now fails, so the list shrinks", unnoted(registers, ["strategy", "test"]).some((f) => f.includes("test")), unnoted(registers, ["strategy", "test"]));
ok("the list names a function once", new Set(WITHOUT).size === WITHOUT.length, WITHOUT);

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
