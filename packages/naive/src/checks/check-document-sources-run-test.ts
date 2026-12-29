// The sources check run whole, over a small repository made here: what it opens, and what it leaves alone.
//   node packages/naive/src/checks/check-document-sources-run-test.ts
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer, type Server } from "node:http";
import { connect } from "node:net";
import { Effect, Layer } from "effect";
import { runPromise } from "../core/effect/run.ts";
import { checkDocumentSources, type Entry, type Mode, type Opened, openWhere, Opener, OpenerLive, readEntries, wayOut } from "./check-document-sources.ts";
import { plain, sourceText } from "./source-text.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};
const NOW = "2026-12-28", A = "https://example.org/a", B = "https://example.org/b";
const HEADINGS = ["Goals", "Strengths", "Signature"];
const page = (...headings: readonly string[]): Opened => ({ _tag: "Open", bytes: new TextEncoder().encode(headings.map((h) => `<p>${h}</p>`).join("")) });
const silent: Opened = { _tag: "Missing", why: "does not answer", silent: true };

/** Answers from a script, in turn, and keeps what it was asked for. */
const scripted = (answers: Readonly<Record<string, readonly Opened[]>>) => {
  const asked: string[] = [];
  const layer = Layer.succeed(Opener, { open: (url: string) => Effect.sync((): Opened => {
    const n = asked.filter((u) => u === url).length, all = answers[url] ?? [];
    asked.push(url);
    return all[Math.min(n, all.length - 1)] ?? { _tag: "Missing", why: "is not there" };
  }) });
  return { asked, layer };
};

const dir = mkdtempSync(join(tmpdir(), "document-sources-"));
const git = (...args: readonly string[]) => spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.org", ...args], { cwd: dir, encoding: "utf8" });
const write = (name: string, file: string, value: unknown) => {
  const at = join(dir, "packages/naive/src/functions", name);
  mkdirSync(at, { recursive: true });
  writeFileSync(join(at, file), JSON.stringify(value));
};
const register = (name: string, rows: Readonly<Record<string, string>>) => write(name, "document-contents.json", { version: "1.0.0", note: "", function: name, baseline: {}, rows: Object.entries(rows).map(([activity, source]) => ({ activity, basis: "sourced", source, contents: [] })) });
const entry = (activity: string, url: string, over: Partial<Entry> = {}): Entry => ({ activity, url, opened: NOW, headings: HEADINGS, ...over });
const noted = (name: string, ...entries: readonly Entry[]) => write(name, "document-sources.json", { version: "1.0.0", note: "", function: name, entries });
const run = async (mode: Mode, answers: Readonly<Record<string, readonly Opened[]>>, only?: string) => {
  const s = scripted(answers);
  const r = await runPromise(checkDocumentSources(dir, mode, NOW, only).pipe(Effect.provide(s.layer)));
  return { ...r, asked: s.asked };
};
const both = { [A]: [page(...HEADINGS)], [B]: [page(...HEADINGS)] };

try {
  register("strategy", { "1.1": A });
  register("products", { "2.1": A });
  register("people", { "7.1": A });
  noted("people", entry("7.1", A));
  git("init", "-q"); git("add", "-A"); git("commit", "-qm", "main"); git("update-ref", "refs/remotes/origin/main", "HEAD");

  const still = await run("changed", both);
  ok("a branch that touches no register opens nothing and passes", still.asked.length === 0 && still.findings.length === 0, still);

  register("people", { "7.1": A, "7.2": B });
  noted("people", entry("7.1", A), entry("7.2", B));
  const added = await run("changed", both);
  ok("a new row opens its own source and not the ones on main", added.asked.join() === B && added.reads[0]?.found === 3, added);
  const none = await run("none", both);
  ok("in the merge queue and on main nothing is opened, and the lists are still held", none.asked.length === 0 && none.entries === 2, none);
  const all = await run("all", both, "people");
  ok("all of one function's sources are opened when asked", all.asked.length === 2, all.asked);

  noted("people", entry("7.1", A, { by_hand: "refuses programs" }), entry("7.2", B));
  const left = await run("changed", both);
  ok("a source that was opened on main can't be left to a person now", left.findings.some((f) => f.includes("7.1") && f.includes("left to a person")), left.findings);

  register("assets", { "10.1": A });
  const bare = await run("none", both);
  ok("a new register without noted headings fails by the function's name", bare.findings.some((f) => f.startsWith("assets has a register")), bare.findings);

  noted("assets", entry("10.1", A, { by_hand: "refuses programs" }));
  noted("people", entry("7.1", A), entry("7.2", B));
  const refuses: Opened = { _tag: "Refuses", why: "does not let a program read it (status 403)" };
  const lacks = await run("changed", { ...both, [A]: [page("Goals")] });
  ok("the mark excuses a refusal and no missing heading: a marked source that opens has to hold them", lacks.reads.some((r) => r.activity === "10.1" && r.problem?.includes("Strengths")), lacks.reads);
  const opens = await run("changed", both);
  ok("a marked source that opens on this machine and holds its headings passes", opens.reads.every((r) => r.problem === null) && opens.reads.some((r) => r.activity === "10.1" && r.found === 3), opens.reads);
  const fresh = await run("changed", { ...both, [A]: [refuses] });
  ok("a new register may leave a source that refuses programs to a person, and says so in its count", fresh.findings.length === 0 && fresh.byHand === 1 && fresh.reads.every((r) => r.problem === null) && fresh.asked.filter((u) => u === A).length === 1, fresh);

  // The list of registers with no headings, as main has it with one name fewer than here.
  const list = "packages/naive/src/checks/registers-without-sources.json";
  mkdirSync(join(dir, "packages/naive/src/checks"), { recursive: true });
  writeFileSync(join(dir, list), JSON.stringify({ says: "", functions: ["strategy"] }));
  git("add", list); git("commit", "-qm", "main keeps the list"); git("update-ref", "refs/remotes/origin/main", "HEAD");
  const grown = await run("none", both);
  ok("a register that joins the list of those without headings fails by name, and the ones on main do not", grown.findings.filter((f) => f.includes("may only shrink")).join().startsWith("products") && !grown.findings.some((f) => f.startsWith("strategy")), grown.findings);
} finally { rmSync(dir, { recursive: true, force: true }); }

// A site that gives no answer is asked for once more, after a pause.
const wakes = scripted({ [A]: [silent, page(...HEADINGS)], [B]: [page(...HEADINGS)] });
const came = await runPromise(readEntries([entry("7.1", A), entry("7.2", B)], 1).pipe(Effect.provide(wakes.layer)));
ok("a site that answers the second time passes, and no other is asked twice", came.every((r) => r.problem === null) && wakes.asked.join() === [A, B, A].join(), [came, wakes.asked]);
const never = scripted({ [A]: [silent] });
const lost = await runPromise(readEntries([entry("7.1", A)], 1).pipe(Effect.provide(never.layer)));
ok("a site that never answers fails", lost[0]?.problem !== null && never.asked.length === 2, [lost, never.asked]);
const lacking = scripted({ [A]: [page("Goals")] });
const short = await runPromise(readEntries([entry("7.1", A)], 1).pipe(Effect.provide(lacking.layer)));
ok("a source that lacks a heading is not asked again in the hope of a better answer", short[0]?.found === 1 && lacking.asked.length === 1, [short, lacking.asked]);
// A guard may answer with status 200 and a page of its own. That page holds none of the headings.
const notice: Opened = { _tag: "Open", bytes: new TextEncoder().encode("<html><title>Request rejected</title>The requested address was rejected. Your number is 4711.</html>") };
const guarded = scripted({ [A]: [notice, page(...HEADINGS)] });
const through = await runPromise(readEntries([entry("7.1", A)], 1).pipe(Effect.provide(guarded.layer)));
ok("an answer that holds none of the headings is asked for once more, because a site may send something else once", through[0]?.problem === null && guarded.asked.length === 2, [through, guarded.asked]);
const other = scripted({ [A]: [notice] });
const wrong = await runPromise(readEntries([entry("7.1", A)], 1).pipe(Effect.provide(other.layer)));
ok("one that holds none of them twice fails, and the failure says how what came begins", other.asked.length === 2 && wrong[0]?.found === 0 && wrong[0].problem?.includes("Goals") === true && wrong[0].problem.includes("Request rejected"), [wrong, other.asked]);

// A site that stops programs with a challenge answers with status 202 and no document.
const server = createServer((q, r) => { r.writeHead(202, q.url === "/amazon" ? { "x-amzn-waf-action": "challenge" } : q.url === "/cloudflare" ? { "cf-mitigated": "challenge" } : {}); r.end(q.url === "/words" ? "<p>Goals</p>" : ""); });
await new Promise<void>((done) => { server.listen(0, "127.0.0.1", done); });
const at = server.address(), site = `http://127.0.0.1:${typeof at === "object" && at ? at.port : 0}`;
const answers = await runPromise(Effect.forEach(["/amazon", "/cloudflare", "/words", "/empty"], (path) => Effect.flatMap(Opener, (o) => o.open(site + path))).pipe(Effect.provide(OpenerLive)));
server.close();
ok("a site that answers a program with a challenge refuses programs", answers[0]?._tag === "Refuses" && answers[1]?._tag === "Refuses", answers);
ok("status 202 with nothing in it refuses programs too", answers[3]?._tag === "Refuses", answers[3]);
ok("status 202 with a document and no challenge is a document", answers[2]?._tag === "Open", answers[2]);

// An OpenDocument file, and a publisher's zip with Office files in it.
/** A zip with its files stored as they are. */
const zip = (files: Readonly<Record<string, string | Uint8Array>>): Uint8Array => {
  const parts: Buffer[] = [], dir: Buffer[] = []; let from = 0;
  for (const [name, body] of Object.entries(files)) {
    const data = Buffer.from(body), local = Buffer.alloc(30), listed = Buffer.alloc(46);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt32LE(data.length, 18); local.writeUInt16LE(name.length, 26);
    listed.writeUInt32LE(0x02014b50, 0); listed.writeUInt32LE(data.length, 20); listed.writeUInt16LE(name.length, 28); listed.writeUInt32LE(from, 42);
    parts.push(local, Buffer.from(name), data); dir.push(listed, Buffer.from(name)); from += 30 + name.length + data.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(dir.length / 2, 10); end.writeUInt32LE(from, 16);
  return new Uint8Array(Buffer.concat([...parts, ...dir, end]));
};
const words = (bytes: Uint8Array) => runPromise(sourceText(bytes).pipe(Effect.catch((e) => Effect.succeed(`failed: ${String(e.cause)}`))));
const odt = zip({ "mimetype": "application/vnd.oasis.opendocument.text", "content.xml": "<office:text><text:h>Goals for the year</text:h></office:text>", "meta.xml": "<a>Secretly here</a>" });
const opened = await words(odt);
ok("an OpenDocument file is read by its content, and not by its properties", plain(opened).includes("goalsfortheyear") && !plain(opened).includes("secretlyhere"), opened);
const docx = zip({ "word/document.xml": "<w:t>Signature</w:t>" }), table = zip({ "content.xml": "<text:p>Strengths</text:p>" });
const packed = await words(zip({ "templates/form.docx": docx, "templates/table.ods": table, "readme.txt": "Not a document" }));
const older = new Uint8Array(Buffer.concat([Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), Buffer.from("Goals\r", "utf16le")]));
const packedOld = await words(zip({ "manual/part 1.doc": older }));
ok("an old Word file in a publisher's zip is read too", plain(packedOld).includes("goals"), packedOld);
ok("a zip of Office files is read file by file", plain(packed).includes("signature") && plain(packed).includes("strengths") && !plain(packed).includes("notadocument"), packed);
/** A PDF whose page is empty: its labels are the values of its form fields. */
const form = (labels: readonly string[]): Uint8Array => {
  const fields = labels.map((l, i) => `<</Type/Annot/Subtype/Widget/FT/Tx/T(f${i})/V(${l})/Rect[0 0 100 20]>>`).join("");
  const objects = ["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>", `<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Annots[${fields}]>>`];
  let out = "%PDF-1.4\n"; const at: number[] = [];
  objects.forEach((o, i) => { at.push(out.length); out += `${i + 1} 0 obj${o}endobj\n`; });
  return new TextEncoder().encode(`${out}xref\n0 4\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, "0")} 00000 n \n`).join("")}trailer<</Size 4/Root 1 0 R>>\nstartxref\n${out.length}\n%%EOF`);
};
const filled = await words(form(HEADINGS));
ok("the labels a PDF keeps in its form fields are found", HEADINGS.every((h) => plain(filled).includes(plain(h))), filled);
const deep = await words(zip({ "inner.zip": zip({ "form.docx": docx }) }));
ok("a zip inside a zip is left closed", !plain(deep).includes("signature"), deep);

// The reviewer's evidence job runs the same steps as the required `test`. The sources are opened in one of the two.
const pull = { GITHUB_EVENT_NAME: "pull_request" };
const evidence = openWhere({ ...pull, GITHUB_JOB: "evidence" }, []);
ok("the reviewer's evidence job opens nothing, and says that the required `test` opens them", evidence.mode === "none" && evidence.says?.includes("`test`") === true, evidence);
const elsewhere = [{ ...pull, GITHUB_JOB: "test" }, pull, {}, { GITHUB_JOB: "evidence" }].map((env) => openWhere(env, []));
ok("`test`, a person's machine and the command before a push still open what the change touches, and say nothing", elsewhere.every((w) => w.mode === "changed" && w.says === null), elsewhere);
ok("the merge queue and main open nothing, as before", [{ GITHUB_EVENT_NAME: "merge_group" }, { GITHUB_EVENT_NAME: "push" }].every((env) => openWhere(env, []).mode === "none"));
ok("a person who asks for all or for none is given that anywhere", openWhere({ ...pull, GITHUB_JOB: "evidence" }, ["--all"]).mode === "all" && openWhere({}, ["--none"]).mode === "none");

// Where the machine has a proxy, the check goes through it. The site's name is known to the proxy alone.
const kept = createServer((_, r) => { r.end("<p>Goals</p>"); });
await new Promise<void>((done) => { kept.listen(0, "127.0.0.1", done); });
const portOf = (s: Server): number => { const a = s.address(); return typeof a === "object" && a ? a.port : 0; };
const tunnels: string[] = [];
const proxy = createServer((q, r) => { tunnels.push(q.url ?? ""); r.end("<p>Goals</p>"); });
proxy.on("connect", (q, socket) => {
  tunnels.push(q.url ?? "");
  const to = connect(portOf(kept), "127.0.0.1", () => { socket.write("HTTP/1.1 200 Connection Established\r\n\r\n"); to.pipe(socket); socket.pipe(to); });
  to.on("error", () => { socket.destroy(); }); socket.on("error", () => { to.destroy(); });
});
await new Promise<void>((done) => { proxy.listen(0, "127.0.0.1", done); });
const CHECK = new URL("./check-document-sources.ts", import.meta.url).pathname;
const cli = (url: string, env: Readonly<Record<string, string>>) => new Promise<{ readonly status: number | null; readonly out: string }>((done) => {
  const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(https?_proxy|no_proxy|all_proxy|node_use_env_proxy)$/i.test(k)));
  const child = spawn(process.execPath, [CHECK, "--open", url], { env: { ...clean, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  let out = "";
  child.stdout.on("data", (x: Buffer) => { out += x.toString(); }); child.stderr.on("data", (x: Buffer) => { out += x.toString(); });
  child.on("close", (status) => { done({ status, out }); });
});
const by = `http://127.0.0.1:${portOf(proxy)}`;
/** Node 22.21 is the first 22 that can use the proxy. An older one has to refuse, and to open nothing. */
const knows = process.allowedNodeEnvironmentFlags.has("--use-env-proxy");
for (const name of ["http_proxy", "HTTP_PROXY"]) {
  tunnels.length = 0;
  const through = await cli("http://source.test/a", { [name]: by });
  if (knows) ok(`with ${name} set, a source is opened through the proxy and nothing has to be remembered`, through.status === 0 && through.out.includes("opens") && tunnels.some((t) => t.includes("source.test")), [through, tunnels]);
  else ok(`with ${name} set, this Node can't use the proxy, so the check refuses to run`, through.status === 2 && through.out.includes("goes past it") && tunnels.length === 0, [through, tunnels]);
}
tunnels.length = 0;
const direct = await cli(`http://127.0.0.1:${portOf(kept)}/a`, {});
ok("with no proxy set, a source is opened directly", direct.status === 0 && direct.out.includes("opens") && tunnels.length === 0, [direct, tunnels]);
ok("a Node that cannot use the proxy is refused, and never goes past it", wayOut({ https_proxy: by }, false) === "cannot" && wayOut({ https_proxy: by }, true) === "restart" && wayOut({ https_proxy: by, NODE_USE_ENV_PROXY: "1" }, true) === "go" && wayOut({}, false) === "go");
kept.close(); proxy.close();

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
