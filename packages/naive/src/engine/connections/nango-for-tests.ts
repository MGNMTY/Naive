// A stand-in for Nango and the Gmail behind it, for tests: it speaks Nango's HTTP, keeps drafts and sent mail, and can lose an
// answer. It proves what our side does, and never what Gmail does. How it says no,
// and that a draft gets Gmail's own Message-ID, which no search by ours finds, are as a real account answered on 2026-12-25.
import { Effect } from "effect";
import * as Base64Url from "effect/encoding/Base64Url";
import { HttpClient, HttpClientResponse } from "effect/http";

export const OWNER = "test-founder@example.com", GUEST = "test-guest@example.com";

/** One mail that came in, as Gmail gives it, in the conversation of one that was sent. */
export type Came = { id: string; threadId: string; labelIds: string[]; internalDate: string; payload: unknown };
/** `formatted` is the page of HTML Gmail adds beside the words once a person edits a draft there. */
type Draft = { id: string; threadId: string; raw: string; formatted?: string };
/** Gmail's own no, as Nango hands it over. */
const upstream = (status: number, reason = "other"): [number, unknown] => [424, { error: { code: "script_http_error", upstream: { status, body: { error: { code: status, errors: [{ reason }] } } } } }];
const NOT_FOUND = upstream(404);
/** Nango and one Gmail behind it. `next` is what happens to the next change: it is lost after or before it was made, or answered with a status. */
export const standIn = () => {
  const s = {
    signIns: [] as { id: string; ref: string; address: string; works: boolean }[], drafts: [] as Draft[], sent: [] as { id: string; threadId: string; raw: string }[], came: [] as Came[],
    asked: [] as { method: string; path: string; headers: Readonly<Record<string, string | undefined>>; body: unknown }[], linkFor: 1800, down: false, signedOut: false,
    next: null as null | "lost-after" | "lost-before" | "hangs" | number | [number, string], slow: 0, n: 0, moreDrafts: false,
  };
  const header = (raw: string, name: string) => new RegExp(`^${name}: (.*)$`, "mi").exec(raw)?.[1] ?? "";
  const subjectOf = (raw: string) => [...raw.matchAll(/=\?UTF-8\?B\?(.*?)\?=/g)].map((m) => Buffer.from(m[1]!, "base64").toString()).join("");
  const drafted = (d: Draft) => {
    const p = payload(d.raw), html = Buffer.from(d.formatted ?? "");
    return d.formatted === undefined ? p : { mimeType: "multipart/alternative", filename: "", headers: p.headers, body: { size: 0 }, parts: [{ mimeType: "text/plain", filename: "", body: p.body }, { mimeType: "text/html", filename: "", body: { size: html.length, data: html.toString("base64url") } }] };
  };
  const payload = (raw: string) => {
    const words = Buffer.from(raw.split("\r\n\r\n")[1] ?? "", "base64");
    return { mimeType: "text/plain", filename: "", headers: [{ name: "To", value: header(raw, "To") }, ...(header(raw, "Cc") ? [{ name: "Cc", value: header(raw, "Cc") }] : []), { name: "Subject", value: subjectOf(raw) }], body: { size: words.length, data: Base64Url.encode(new Uint8Array(words)) } };
  };
  const tool = (name: string, input: Record<string, unknown>, who: string): [number, unknown] => {
    const id = () => `t${++s.n}`;
    if (name === "list-send-as-aliases") return [200, { sendAsAliases: [{ sendAsEmail: "other-name@example.com", isPrimary: false }, { sendAsEmail: who, isPrimary: true }] }];
    if (name === "create-draft") { const d = { id: id(), threadId: id(), raw: Buffer.from(String(input["raw"]), "base64url").toString() }; s.drafts.push(d); return [200, { id: d.id, messageId: "m", threadId: d.threadId }]; }
    if (name === "list-drafts") return [200, { drafts: /rfc822msgid:/.test(String(input["q"])) ? [] : s.drafts.filter((d) => { const like = /^subject:"(.*)" after:\d+$/.exec(String(input["q"]))?.[1]; return like !== undefined && subjectOf(d.raw).replace(/[^\p{L}\p{N}]+/gu, " ").includes(like); }).map((d) => ({ id: d.id, message: { id: `m-${d.id}`, threadId: d.threadId } })), ...(s.moreDrafts ? { nextPageToken: "p2" } : {}) }];
    if (name === "get-message") { const d = s.drafts.find((x) => `m-${x.id}` === input["id"]); return d ? [200, { id: input["id"], threadId: d.threadId, payload: { headers: (input["metadataHeaders"] as string[]).flatMap((h) => header(d.raw, h) ? [{ name: h, value: header(d.raw, h) }] : []) } }] : NOT_FOUND; }
    if (name === "get-thread") {
      const at = String(Date.UTC(2026, 11, 25, 12)), own = [...s.sent.map((m) => ({ ...m, labelIds: ["SENT"] })), ...s.drafts.map((m) => ({ ...m, labelIds: ["DRAFT"] }))].filter((m) => m.threadId === input["id"]);
      const messages = [...own.map((m) => ({ id: m.id, threadId: m.threadId, labelIds: m.labelIds, internalDate: at, payload: payload(m.raw) })), ...s.came.filter((m) => m.threadId === input["id"])];
      return messages.length ? [200, { id: input["id"], messages }] : NOT_FOUND;
    }
    const d = s.drafts.find((x) => x.id === input["id"]);
    if (!d) return NOT_FOUND;
    if (name === "get-draft") return [200, { id: d.id, message: { id: "m", threadId: d.threadId, payload: drafted(d) } }];
    s.drafts = s.drafts.filter((x) => x !== d);
    if (name === "delete-draft") return [200, { success: true }];
    const m = { ...d, id: id() }; s.sent.push(m);
    return [200, { id: m.id, threadId: m.threadId, labelIds: ["SENT"] }];
  };
  const answer = (method: string, url: URL, body: Record<string, unknown>): [number, unknown] | "lost" | "hangs" => {
    if (s.down) return "lost";
    if (url.pathname.startsWith("/connect/sessions")) return [201, { data: { token: "secret-link", connect_link: "https://connect.nango.dev/?session_token=secret-link", expires_at: new Date(Date.now() + s.linkFor * 1000).toISOString() } }];
    if (method === "GET") { const ref = url.searchParams.get("tags[connection]"); return [200, { connections: s.signIns.filter((c) => c.ref === ref).map((c) => ({ connection_id: c.id, provider_config_key: "google-mail", errors: c.works ? [] : [{ type: "auth", log_id: "l" }] })) }]; }
    const [, , id, , name] = url.pathname.split("/"), c = s.signIns.find((x) => x.id === id);
    if (!c && method === "DELETE") return [400, { error: { code: "unknown_connection" } }];
    if (!c) return [404, { error: { code: "connection_not_found" } }];
    if (method === "DELETE") { s.signIns = s.signIns.filter((x) => x !== c); return [200, { success: true }]; }
    if (!c.works) return [424, { error: { code: "script_http_error", payload: { error: { code: "invalid_credentials", message: `no more for ${c.address}` } }, upstream: { status: 424, body: { error: { code: "invalid_credentials" } } } } }];
    if (s.signedOut) return upstream(401);
    const change = name === "create-draft" || name === "send-draft" || name === "delete-draft", next = change ? s.next : null;
    if (change) s.next = null;
    if (next === "lost-before") return "lost";
    if (next === "hangs") return "hangs";
    if (typeof next === "number") return [next, { error: { code: "no", message: `not to ${GUEST}` } }];
    if (Array.isArray(next)) return upstream(...next);
    const did = tool(name!, body["input"] as Record<string, unknown>, c.address);
    return next === "lost-after" ? "lost" : did;
  };
  const client = HttpClient.make((request, url) => Effect.gen(function* () {
    const body = request.body._tag === "Uint8Array" ? JSON.parse(new TextDecoder().decode(request.body.body)) as Record<string, unknown> : {};
    s.asked.push({ method: request.method, path: url.pathname, headers: { ...request.headers }, body });
    if (s.slow) yield* Effect.sleep(s.slow);
    const a = answer(request.method, url, body);
    if (a === "hangs") return yield* Effect.never;
    return a === "lost" ? HttpClientResponse.fromWeb(request, new Response(new ReadableStream({ start: (c) => { c.error(new Error("the line was cut")); } }))) : HttpClientResponse.fromWeb(request, new Response(JSON.stringify(a[1]), { status: a[0], headers: { "x-nango-invocation-id": "inv-1", ...(a[0] === 429 ? { "retry-after": "7" } : {}) } }));
  }));
  /** The person signs in on Nango's page, for the newest link they were given. */
  const signsIn = (address = OWNER) => {
    const last = s.asked.findLast((a) => a.path.startsWith("/connect/sessions"))!.body as { tags: { connection: string }; connection_id?: string };
    if (last.connection_id) { const c = s.signIns.find((x) => x.id === last.connection_id)!; c.works = true; c.address = address; s.signedOut = false; } else s.signIns.push({ id: `sign-in-${++s.n}`, ref: last.tags.connection, address, works: true });
  };
  return Object.assign(s, { client, signsIn, calls: (name: string) => s.asked.filter((a) => a.path.endsWith(`/${name}/calls`)) });
};
