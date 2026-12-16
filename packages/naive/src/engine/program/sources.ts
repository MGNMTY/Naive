// The sources a claim cites, fetched and hashed when a program reads them (B16 5.2 E8, EE-345). A citation is any
// object in a record with an http(s) `url`. The first read keeps the page's sha256 and the date as `fetched`; a later
// read that differs, or fails, writes `changed`, and the activity's exit check refuses the claim until the draft task
// writes it again with a fresh citation (docs/master/models/failure-modes-1-1-1/SourceHash.tla).
//
// The page is read by the SourceReader service: over fetch in a real run, from a saved map of pages in a test or a
// fixtures run. What changes in the record is worked out by `rehash`, which is pure.
import { createHash } from "node:crypto";
import { Context, Effect, Layer } from "effect";
import { FetchHttpClient, HttpClient } from "effect/http";

/** One read of a page: its sha256, or that it could not be read and why. */
export type PageRead = { readonly ok: true; readonly sha256: string } | { readonly ok: false; readonly why: string };

export type SourceReaderShape = {
  /** Reads one public page. Never fails: a page that cannot be read is an answer, the citation's. */
  readonly read: (url: string) => Effect.Effect<PageRead>;
};

/** The source reader service. Yield it inside Effect.gen: `const sources = yield* SourceReader`. */
export const SourceReader = Context.Service<"naive/SourceReader", SourceReaderShape>("naive/SourceReader");

export const sha256 = (bytes: Uint8Array | string): string => createHash("sha256").update(bytes).digest("hex");

/** The reader over fetch: a GET whose status is not 2xx, or that fails, reads as not readable. */
export const SourceReaderLive: Layer.Layer<"naive/SourceReader"> = Layer.effect(SourceReader, Effect.gen(function* () {
  const client = (yield* HttpClient.HttpClient).pipe(HttpClient.filterStatusOk);
  const read = Effect.fn("SourceReader.read")(function* (url: string) {
    return yield* client.get(url).pipe(
      Effect.flatMap((r) => r.arrayBuffer),
      Effect.map((b): PageRead => ({ ok: true, sha256: sha256(new Uint8Array(b)) })),
      Effect.catch((e) => Effect.succeed<PageRead>({ ok: false, why: e instanceof Error ? e.message : String(e) })),
    );
  });
  return { read };
})).pipe(Layer.provide(FetchHttpClient.layer));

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
