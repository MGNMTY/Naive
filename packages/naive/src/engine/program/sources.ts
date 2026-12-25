// The sources a claim cites, fetched and hashed when a program reads them (B16 5.2 E8, EE-345). A citation is any
// object in a record with an http(s) `url`. The first read keeps the page's sha256 and the date as `fetched`; a later
// read that differs, or fails, writes `changed`, and the activity's exit check refuses the claim until the draft task
// writes it again with a fresh citation (docs/master/B16-plans-verbs-and-requirements/models/failure-modes-1-1-1/SourceHash.tla).
//
// The page is read by the SourceReader service: over fetch in a real run, from a saved map of pages in a test or a
// fixtures run. What changes in the record is worked out by `rehash`, which is pure.
import { createHash } from "node:crypto";
import { lookup } from "node:dns/promises";
import { Context, Effect, Layer, Stream } from "effect";
import { FetchHttpClient, HttpClient, HttpClientRequest } from "effect/http";
import { IoError, Refused } from "../../core/effect/errors.ts";

/** One read of a page: its sha256, or that it could not be read and why. */
export type PageRead = { readonly ok: true; readonly sha256: string } | { readonly ok: false; readonly why: string };

export type SourceReaderShape = {
  /** Reads one public page. Never fails: a page that cannot be read is an answer, the citation's. */
  readonly read: (url: string) => Effect.Effect<PageRead>;
};

/** The source reader service. Yield it inside Effect.gen: `const sources = yield* SourceReader`. */
export const SourceReader = Context.Service<"naive/SourceReader", SourceReaderShape>("naive/SourceReader");

export const sha256 = (bytes: Uint8Array | string): string => createHash("sha256").update(bytes).digest("hex");

/** The most of a page the reader takes, in bytes. A longer page reads as not readable. */
export const MAX_PAGE_BYTES = 5 * 1024 * 1024;

const v4 = (host: string): readonly number[] | null => {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  return m ? m.slice(1).map(Number) : null;
};

/**
 * Why an address is not a public one, or null. Pure. Refuses loopback, private, link-local, carrier-grade NAT,
 * multicast, reserved and unspecified IPv4 ranges, and IPv6 loopback, unspecified, unique-local, link-local,
 * multicast and IPv4-mapped forms of those.
 */
export const addressProblem = (address: string): string | null => {
  const a = address.replace(/^\[|\]$/g, "").toLowerCase();
  const four = v4(a);
  if (four) {
    const [p, q] = four as [number, number, number, number];
    if (p === 0 || p === 10 || p === 127 || p >= 224) return `${a} is not a public address`;
    if (p === 100 && q >= 64 && q <= 127) return `${a} is not a public address`;
    if (p === 169 && q === 254) return `${a} is not a public address`;
    if (p === 172 && q >= 16 && q <= 31) return `${a} is not a public address`;
    if (p === 192 && q === 168) return `${a} is not a public address`;
    return null;
  }
  if (!a.includes(":")) return null;
  const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/.exec(a);
  if (mapped?.[1]) return addressProblem(mapped[1]);
  if (a === "::" || a === "::1" || /^f[cd]/.test(a) || /^fe[89ab]/.test(a) || /^ff/.test(a) || a.startsWith("::ffff:")) return `${a} is not a public address`;
  return null;
};

/** Why a URL may not be read by the reader, or null. Pure: http(s) only, and no local or private host by name or literal. */
export const urlProblem = (url: string): string | null => {
  let u: URL;
  try { u = new URL(url); } catch { return `${url} is not a URL`; }
  if (u.protocol !== "http:" && u.protocol !== "https:") return `${url} is not http(s)`;
  const host = u.hostname.toLowerCase().replace(/\.$/, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) return `${host} is not a public host`;
  return addressProblem(host);
};

/** Every address a host name resolves to, or the host itself when it is an IP literal. */
const resolve = (host: string): Effect.Effect<readonly string[], IoError> =>
  v4(host) || host.includes(":")
    ? Effect.succeed([host])
    : Effect.tryPromise({
      try: () => lookup(host, { all: true }).then((rs) => rs.map((r) => r.address)),
      catch: (cause) => new IoError({ path: host, op: "look up", cause }),
    });

/** Refuses a request to a non-public URL, checked again on every redirect hop. */
const publicOnly = Effect.fn("SourceReader.publicOnly")(function* (url: string) {
  const bad = urlProblem(url);
  if (bad) return yield* Effect.fail(new Refused({ rule: "public-source", message: bad }));
  const addresses = yield* resolve(new URL(url).hostname.replace(/^\[|\]$/g, ""));
  const wrong = addresses.map(addressProblem).find((p) => p !== null);
  if (wrong) return yield* Effect.fail(new Refused({ rule: "public-source", message: wrong }));
});

/** Who the reader says it is. Some public sites, such as eia.gov, refuse a program that gives no name in the form crawlers use. */
const READER = "Mozilla/5.0 (compatible; NaivePageReader/1.0)";
/** Why an answer with this status was not read, or null when it was. A page that is there and refuses programs is not a page that is missing. Pure. */
export const notRead = (status: number): string | null =>
  status >= 200 && status < 300 ? null
    : status === 401 || status === 403 || status === 429 || status === 451 ? `is there, and the site does not let a program read it (status ${status}), so a person has to open it`
    : status === 404 || status === 410 ? `is not there (status ${status})` : `could not be read (status ${status})`;

/**
 * The reader over fetch. It reads public pages only: the URL and every redirect hop (at most 5) must name a public
 * host, whose addresses are looked up first, and a page longer than MAX_PAGE_BYTES is not read. A GET whose status is
 * not 2xx, or that fails or is refused, reads as not readable.
 */
export const SourceReaderLive: Layer.Layer<"naive/SourceReader"> = Layer.effect(SourceReader, Effect.gen(function* () {
  const client = (yield* HttpClient.HttpClient).pipe(
    HttpClient.transform((response, request) => Effect.andThen(publicOnly(request.url), response)),
    HttpClient.followRedirects(5),
    HttpClient.mapRequest(HttpClientRequest.setHeader("user-agent", READER)),
  );
  const read = Effect.fn("SourceReader.read")(function* (url: string) {
    return yield* client.get(url).pipe(
      Effect.flatMap((r) => {
        const no = notRead(r.status);
        if (no) return Effect.fail(new Refused({ rule: "public-source", message: `${url} ${no}` }));
        const declared = Number(r.headers["content-length"] ?? "0");
        if (declared > MAX_PAGE_BYTES) return Effect.fail(new Refused({ rule: "public-source", message: `${url} is longer than ${MAX_PAGE_BYTES} bytes` }));
        const hash = createHash("sha256");
        let size = 0;
        return r.stream.pipe(
          Stream.runForEach((chunk) => {
            size += chunk.byteLength;
            if (size > MAX_PAGE_BYTES) return Effect.fail(new Refused({ rule: "public-source", message: `${url} is longer than ${MAX_PAGE_BYTES} bytes` }));
            hash.update(chunk);
            return Effect.void;
          }),
          Effect.map((): PageRead => ({ ok: true, sha256: hash.digest("hex") })),
        );
      }),
      Effect.catch((e) => Effect.succeed<PageRead>({ ok: false, why: e instanceof Error ? e.message : String(e) })),
    );
  });
  return { read };
})).pipe(Layer.provide(FetchHttpClient.layer), Layer.provide(Layer.succeed(FetchHttpClient.RequestInit, { redirect: "manual" })));

/** A reader over saved pages, by URL: a URL not in the map cannot be read. For tests and fixtures runs. */
export const SourceReaderFake = (pages: Readonly<Record<string, string>>): Layer.Layer<"naive/SourceReader"> =>
  Layer.succeed(SourceReader, {
    read: (url) => Effect.succeed<PageRead>(Object.hasOwn(pages, url) ? { ok: true, sha256: sha256(pages[url] ?? "") } : { ok: false, why: `no saved page for ${url}` }),
  });

type Json = unknown;
const isObject = (v: Json): v is Record<string, Json> => typeof v === "object" && v !== null && !Array.isArray(v);
const cites = (v: Json): v is Record<string, Json> & { url: string } => isObject(v) && typeof v.url === "string" && /^https?:\/\//.test(v.url);

/** Every URL a value cites, once each, in the order met. Pure. */
export const citedUrls = (v: Json): readonly string[] => {
  const out = new Set<string>();
  const walk = (x: Json): void => {
    if (Array.isArray(x)) { x.forEach(walk); return; }
    if (!isObject(x)) return;
    if (cites(x)) out.add(x.url);
    Object.values(x).forEach(walk);
  };
  walk(v);
  return [...out];
};

/**
 * The value with each citation brought up to date against the reads, and whether anything changed. Pure. An unhashed
 * citation whose page was read takes its sha256 and `fetched`; a hashed one whose read differs or failed takes
 * `changed`, once. A citation already changed stays changed until a draft writes it again.
 */
export const rehash = (v: Json, reads: ReadonlyMap<string, PageRead>, today: string): { readonly value: Json; readonly touched: number } => {
  let touched = 0;
  const walk = (x: Json): Json => {
    if (Array.isArray(x)) return x.map(walk);
    if (!isObject(x)) return x;
    const inner = Object.fromEntries(Object.entries(x).map(([k, y]) => [k, walk(y)]));
    if (!cites(x)) return inner;
    const r = reads.get(x.url);
    if (!r || typeof x.changed === "string") return inner;
    if (typeof x.sha256 !== "string") {
      if (!r.ok) return inner;
      touched++;
      return { ...inner, sha256: r.sha256, fetched: today };
    }
    if (r.ok && r.sha256 === x.sha256) return inner;
    touched++;
    return { ...inner, changed: today };
  };
  const value = walk(v);
  return { value, touched };
};

/** What only the code that read a page knows of it. */
const READ_BY_CODE: readonly string[] = ["sha256", "fetched", "changed"];
/**
 * A model's draft with what only code knows of a cited page taken out, unless the record as it stands holds that very hash
 * for that page. With `today` each page that is left without a hash is dated today too: a model that was handed the pages does
 * not say when they were read. Pure.
 */
export const withoutForged = <V extends Readonly<Record<string, unknown>>>(v: V, stands: Json | undefined, today: string | null): V => {
  const held = new Set<string>();
  const note = (x: Json): void => { if (Array.isArray(x)) x.forEach(note); else if (isObject(x)) { if (cites(x) && typeof x["sha256"] === "string") held.add(`${x["sha256"]} ${x.url}`); Object.values(x).forEach(note); } };
  if (stands !== undefined) note(stands);
  const walk = (x: Json): Json => {
    if (Array.isArray(x)) return x.map(walk);
    if (!isObject(x)) return x;
    const known = cites(x) && typeof x["sha256"] === "string" && held.has(`${x["sha256"]} ${x.url}`);
    const kept = Object.entries(x).filter(([k]) => !cites(x) || known || !READ_BY_CODE.includes(k)).map(([k, y]) => [k, walk(y)] as const);
    return { ...Object.fromEntries(kept), ...(cites(x) && !known && today !== null && "read" in x ? { read: today } : {}) };
  };
  return walk(v) as V;
};

/** Every page a value cites that no code has read. Pure. */
export const unreadUrls = (v: Json): readonly string[] => {
  const read = new Set<string>();
  const walk = (x: Json): void => { if (Array.isArray(x)) x.forEach(walk); else if (isObject(x)) { if (cites(x) && typeof x["sha256"] === "string") read.add(x.url); Object.values(x).forEach(walk); } };
  walk(v);
  return citedUrls(v).filter((u) => !read.has(u));
};

/** What is wrong with the citations in a value, or null: one not read yet, or one whose page changed since. Pure. */
export const citationProblem = (v: Json): string | null => {
  const unread = new Set<string>(), changed = new Set<string>();
  const walk = (x: Json): void => {
    if (Array.isArray(x)) { x.forEach(walk); return; }
    if (!isObject(x)) return;
    if (cites(x)) {
      if (typeof x.changed === "string") changed.add(x.url);
      else if (typeof x.sha256 !== "string") unread.add(x.url);
    }
    Object.values(x).forEach(walk);
  };
  walk(v);
  const parts = [
    ...(changed.size ? [`a source changed since it was read (${[...changed].join(", ")})`] : []),
    ...(unread.size ? [`a source not read and hashed (${[...unread].join(", ")})`] : []),
  ];
  return parts.length ? parts.join("; ") : null;
};
