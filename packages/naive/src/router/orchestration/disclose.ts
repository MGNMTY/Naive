#!/usr/bin/env node
// `naive disclose` (EE-334): the log of every document snapshot sent to an outside party, so "what does this party
// know, and what changed since" has an exact answer. One disclosure is governance/disclosures/<id>.json, written
// through the router, so the disclosure kind (generated from the transitions block in
// packages/naive/src/records/disclosure.schema.json), the gate and the provenance line all apply. The design is the
// TLC-checked Disclosure.tla: only a person approves, the bytes logged are the bytes approved, nothing is delivered
// before it is logged, and nothing is delivered twice.
//
//   node packages/naive/src/router/orchestration/disclose.ts <venture dir> draft <party> <document kind> [--audience <id>] [--channel <c>] [--by <person>]
//   node packages/naive/src/router/orchestration/disclose.ts <venture dir> approve <id> --by <person>
//   node packages/naive/src/router/orchestration/disclose.ts <venture dir> sent <id> --by <person>
//   node packages/naive/src/router/orchestration/disclose.ts <venture dir> withdraw <id> --by <person>
//   node packages/naive/src/router/orchestration/disclose.ts <venture dir> known <party> [--json]
//   node packages/naive/src/router/orchestration/disclose.ts <venture dir> changed <id> [--json]
//
// draft renders the kind's reading copy as naive render does, written for the party by name and for its audience, so a
// field above that audience's clearance is withheld. It keeps the bytes in the blob store and records their sha256. The
// audience is the kind's first, unless that one is cleared for internal fields: then --audience says who the party is.
// approve is a person's. sent renders the kind again with the same date, reader and audience, logs the disclosure only
// when the bytes hash to the approved sha256, and then marks it delivered; when the records moved after approval it
// refuses, and a person withdraws it and approves a new draft. known and changed write nothing.
//
// A document whose sections read every record about a party, without being tied to the reader or saying why everyone
// may see it, is refused before any of those records is read, whoever drafts it (../../engine/document-selection.ts).

import { Effect } from "effect";
import { blobHash, hasBlobEffect, readBlobEffect, writeBlobEffect } from "../../core/blobs.ts";
import { Refused, type NaiveError } from "../../core/effect/errors.ts";
import type { VentureServices } from "../../core/effect/runtime.ts";
import { runVenture } from "../../core/effect/run.ts";
import { readIdentity } from "../../core/identity.ts";
import { actingAgent } from "../../core/provenance.ts";
import { readAudiences } from "../../engine/audiences.ts";
import { catalog, kind as kindOf } from "../../engine/documents.ts";
import { draft as draftDisclosure } from "../../engine/generators/disclosure.ts";
import { compose } from "../../engine/render-document.ts";
import { nowIso } from "../../platform/clock.ts";
import type { Disclosure, Party } from "../../records/types/records.d.ts";
import { callEffect, type CallArgs } from "../router.ts";

export const ROUTE = "governance/disclosures";
const route = (id: string) => `${ROUTE}/${id}`;
const refuse = (rule: string, message: string, hint?: string) => new Refused({ rule, message, ...(hint ? { hint } : {}) });
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);

/** One router call on this venture, as the CLI. A refused answer becomes a tagged Refused. */
const ask = Effect.fnUntraced(function* (dir: string, args: Omit<CallArgs, "venture" | "workspace" | "via">): Effect.fn.Return<unknown, NaiveError, VentureServices> {
  const answer = yield* callEffect({ venture: (yield* readIdentity(dir)).business, workspace: dir, via: "cli", ...args });
  if (!answer.ok) return yield* refuse(String((answer as { gate_rule?: string }).gate_rule ?? "disclose"), String(answer.error ?? `the router refused ${args.action} on ${args.route}`));
  return answer.result;
});

/** Every disclosure the business has. A list read answers a map by path, or the record itself when there is one. */
export const disclosures = Effect.fnUntraced(function* (dir: string): Effect.fn.Return<Disclosure[], NaiveError, VentureServices> {
  const got = yield* Effect.orElseSucceed(ask(dir, { route: ROUTE, action: "read" }), () => null);
  if (!isObj(got)) return [];
  return (typeof got["id"] === "string" && typeof got["status"] === "string" ? [got] : Object.values(got).filter(isObj)) as Disclosure[];
});

const disclosureOf = Effect.fnUntraced(function* (dir: string, id: string): Effect.fn.Return<Disclosure, NaiveError, VentureServices> {
  const got = yield* Effect.orElseSucceed(ask(dir, { route: route(id), action: "read" }), () => null);
  if (!isObj(got)) return yield* refuse("disclosure-unknown", `no disclosure ${id} in ${ROUTE}`, "naive disclose known <party> lists what a party was sent");
  return got as Disclosure;
});

const partyOf = Effect.fnUntraced(function* (dir: string, id: string): Effect.fn.Return<Party, NaiveError, VentureServices> {
  const got = yield* Effect.orElseSucceed(ask(dir, { route: `parties/${id}`, action: "read" }), () => null);
  if (!isObj(got)) return yield* refuse("party-unknown", `no party ${id}: a disclosure is sent to a party the business names at parties/<id>.json`, "write the party first, through the route parties/[id]");
  return got as Party;
});

/** Refuses a disclosure marked for the founder: a party is outside the business, and a copy for the founder shows internal fields. */
const notForFounder = Effect.fnUntraced(function* (documentKind: string, audience: string | undefined): Effect.fn.Return<void, NaiveError, VentureServices> {
  if (audience !== "founder") return;
  const k = kindOf(catalog(), documentKind);
  const title = k?.title ?? documentKind;
  const outside = (yield* readAudiences()).audiences.filter((a) => a.clearance !== "internal" && k?.audience.includes(a.id)).map((a) => a.id);
  return yield* refuse("disclosure-audience", `${title} for a party cannot be marked for the founder: a party is outside the business, and the founder's copy shows internal fields.`,
    outside.length ? `Draft it with --audience and who the party is: ${outside.join(", ")}.` : `${title} is not written for anyone outside the business.`);
});

/** The person acting: named, not an agent, and one of the business's people when it records any. */
const personActing = Effect.fnUntraced(function* (dir: string, by: string | undefined, act: string): Effect.fn.Return<string, NaiveError, VentureServices> {
  if (!by) return yield* refuse("disclose-by", `a person ${act}: name them with --by <person>`);
  const agent = actingAgent(by);
  if (agent) return yield* refuse("person-originates", `an agent (${agent}) is acting: only a person ${act}`);
  const people = (yield* readIdentity(dir)).people;
  if (people.length && !people.includes(by)) return yield* refuse("disclose-by", `${by} is not one of the business's people (${people.join(", ")})`);
  return by;
});

/**
 * The reading copy of the disclosure's kind, rendered with its own date, written for its party by name, with every field above its audience's clearance withheld. A disclosure
 * always leaves the business, and it is the record of this copy: the party it names is the document's subject, so a
 * section tied to the reader shows that party's records and a kind that ties no such section is refused.
 */
const bytesNow = Effect.fnUntraced(function* (dir: string, d: Pick<Disclosure, "id" | "party" | "document_kind" | "rendered_at" | "audience">): Effect.fn.Return<string, NaiveError, VentureServices> {
  const party = yield* partyOf(dir, d.party);
  return (yield* compose(dir, d.document_kind, { at: d.rendered_at, readers: [party.name], audience: d.audience, sent: { path: `${route(d.id)}.json`, readers: [`parties/${d.party}.json`] } })).md;
});

/** Who the party is to the business: the audience named, else the kind's first, which may not be one cleared for internal fields. */
const audienceFor = Effect.fnUntraced(function* (k: NonNullable<ReturnType<typeof kindOf>>, named: string | undefined): Effect.fn.Return<Disclosure["audience"], NaiveError, VentureServices> {
  if (named !== undefined) return named as Disclosure["audience"];
  const first = k.audience[0]!;
  if ((yield* readAudiences()).audiences.find((a) => a.id === first)?.clearance === "internal")
    return yield* refuse("disclosure-audience", `${k.title} is written for ${first} first, who reads internal fields an outside party does not: say who the party is`, `pass --audience with one of ${k.audience.join(", ")}`);
  return first;
});

const write = (dir: string, rec: Disclosure, by: string | null, note: string) =>
  ask(dir, { route: route(rec.id), action: "write", input: rec, ...(by ? { actor: "person", provenance: { note, agent: { id: by } } } : { provenance: { note, agent: { id: "naive-disclose" } } }) });

/** Renders the kind for the party, keeps the bytes in the blob store and writes the drafted disclosure. */
export const draft = Effect.fn("draft")(function* (dir: string, partyId: string, documentKind: string, o: { audience?: string; channel?: string; by?: string } = {}): Effect.fn.Return<Disclosure, NaiveError, VentureServices> {
  const k = kindOf(catalog(), documentKind);
  if (!k) return yield* refuse("unknown-document-kind", `no document kind ${documentKind}`, "naive render lists the catalog");
  yield* notForFounder(k.id, o.audience ?? k.audience[0]);
  yield* partyOf(dir, partyId);
  const audience = yield* audienceFor(k, o.audience);
  const at = nowIso();
  const taken = new Set((yield* disclosures(dir)).map((d) => d.id));
  let n = 1;
  while (taken.has(`${partyId}-${k.id}-${n}`)) n++;
  const id = `${partyId}-${k.id}-${n}`;
  const md = yield* bytesNow(dir, { id, party: partyId, document_kind: k.id, rendered_at: at, audience });
  const sha256 = yield* writeBlobEffect(dir, md);
  const made = draftDisclosure({ id, party: partyId, document_kind: k.id, sha256, rendered_at: at,
    audience, ...(o.channel ? { channel: o.channel as Disclosure["channel"] } : {}) });
  if (!made.ok || !made.draft) return yield* refuse("disclosure-schema", (made.errors ?? []).join("; ") || "the disclosure does not match its schema");
  const by = o.by && !actingAgent(o.by) ? o.by : null;
  yield* write(dir, made.draft, by, `naive disclose draft: ${k.id} for ${partyId}, bytes ${sha256}`);
  return made.draft;
});

/** A person approves the exact bytes a drafted disclosure names. */
export const approve = Effect.fn("approve")(function* (dir: string, id: string, by?: string): Effect.fn.Return<Disclosure, NaiveError, VentureServices> {
  const who = yield* personActing(dir, by, "approves what is sent to an outside party");
  const d = yield* disclosureOf(dir, id);
  if (d.status !== "drafted") return yield* refuse("no-row", `${id} is ${d.status}, and only a drafted disclosure is approved`);
  yield* notForFounder(d.document_kind, d.audience);
  if (!(yield* hasBlobEffect(dir, d.sha256))) return yield* refuse("disclosure-bytes-missing", `the bytes ${id} names (${d.sha256}) are not in the blob store, so there is nothing to approve`, "draft it again with naive disclose draft");
  const next: Disclosure = { ...d, status: "approved", approved_by: who, approved_at: nowIso() };
  yield* write(dir, next, who, `naive disclose approve: ${who} approved the bytes ${d.sha256} for ${d.party}`);
  return next;
});

/**
 * Logs a disclosure, then marks it delivered, in that order. The log is refused unless the kind rendered again with
 * the same date and reader hashes to the approved sha256. A disclosure already logged is only delivered, so a run
 * that stopped between the two writes finishes; one already delivered is refused, because it is sent once.
 */
export const sent = Effect.fn("sent")(function* (dir: string, id: string, by?: string): Effect.fn.Return<Disclosure, NaiveError, VentureServices> {
  const who = yield* personActing(dir, by, "says a disclosure was sent");
  let d = yield* disclosureOf(dir, id);
  if (d.status === "delivered") return yield* refuse("disclosure-delivered", `${id} was delivered at ${d.delivered_at} by ${d.delivered_by}, and a disclosure is delivered once`, "draft a new one to send it again");
  if (d.status === "drafted") return yield* refuse("disclosure-unapproved", `${id} is drafted: a person approves its bytes before it is sent`, `naive disclose approve ${id} --by <person>`);
  if (d.status === "withdrawn") return yield* refuse("disclosure-withdrawn", `${id} was withdrawn`);
  if (d.status === "approved") {
    yield* notForFounder(d.document_kind, d.audience);
    const now = blobHash(yield* bytesNow(dir, d));
    if (now !== d.sha256) return yield* refuse("disclosure-bytes-changed", `${id} renders to ${now} now, not the ${d.sha256} ${d.approved_by} approved: the records it reads moved after approval, so it is not logged and not sent`,
      `naive disclose changed ${id} shows what moved; withdraw it (naive disclose withdraw ${id} --by <person>), draft it again and have a person approve the new bytes`);
    d = { ...d, status: "logged", logged_at: nowIso() };
    yield* write(dir, d, who, `naive disclose sent: logged ${id}, the bytes ${d.sha256} approved by ${d.approved_by}`);
  }
  const done: Disclosure = { ...d, status: "delivered", delivered_at: nowIso(), delivered_by: who };
  yield* write(dir, done, who, `naive disclose sent: ${who} delivered ${id} to ${d.party} by ${d.channel}`);
  return done;
});

/** A person withdraws a disclosure that was not logged. */
export const withdraw = Effect.fn("withdraw")(function* (dir: string, id: string, by?: string): Effect.fn.Return<Disclosure, NaiveError, VentureServices> {
  const who = yield* personActing(dir, by, "withdraws a disclosure");
  const d = yield* disclosureOf(dir, id);
  const next: Disclosure = { ...d, status: "withdrawn" };
  yield* write(dir, next, who, `naive disclose withdraw: ${who} withdrew ${id}`);
  return next;
});

/** The latest delivered disclosure of each document kind to one party, newest first. Pure. */
export function knownOf(all: readonly Disclosure[], party: string): Disclosure[] {
  const latest = new Map<string, Disclosure>();
  for (const d of all) {
    if (d.party !== party || d.status !== "delivered") continue;
    const had = latest.get(d.document_kind);
    if (!had || (had.delivered_at ?? "") < (d.delivered_at ?? "")) latest.set(d.document_kind, d);
  }
  return [...latest.values()].sort((a, b) => ((b.delivered_at ?? "") < (a.delivered_at ?? "") ? -1 : 1));
}

export const known = Effect.fn("known")(function* (dir: string, party: string): Effect.fn.Return<Disclosure[], NaiveError, VentureServices> {
  yield* partyOf(dir, party);
  return knownOf(yield* disclosures(dir), party);
});

/** A Markdown document's sections by their `## ` heading. The title block is `(title)`, and what follows a `---` rule is `(notes)`. Pure. */
export function sectionsOf(md: string): Map<string, string> {
  const out = new Map<string, string>();
  let name = "(title)";
  for (const line of md.split("\n")) {
    if (line.startsWith("## ")) name = line.slice(3).trim();
    else if (line.trim() === "---") name = "(notes)";
    out.set(name, `${out.get(name) ?? ""}${line}\n`);
  }
  return out;
}

export type SectionChange = { section: string; change: "changed" | "added" | "removed" };

/** The sections that differ between what was sent and what renders now, in the order they appear. Pure. */
export function sectionChanges(sentMd: string, nowMd: string): SectionChange[] {
  const was = sectionsOf(sentMd);
  const is = sectionsOf(nowMd);
  const out: SectionChange[] = [];
  for (const [name, text] of is) {
    if (!was.has(name)) out.push({ section: name, change: "added" });
    else if (was.get(name) !== text) out.push({ section: name, change: "changed" });
  }
  for (const name of was.keys()) if (!is.has(name)) out.push({ section: name, change: "removed" });
  return out;
}

export type Changed = { id: string; party: string; document_kind: string; sent: string; now: string; same: boolean; sections: SectionChange[] };

/** Renders a sent disclosure's kind now, with its own date and reader, and lists the sections that differ from the bytes sent. */
export const changed = Effect.fn("changed")(function* (dir: string, id: string): Effect.fn.Return<Changed, NaiveError, VentureServices> {
  const d = yield* disclosureOf(dir, id);
  if (d.status !== "logged" && d.status !== "delivered") return yield* refuse("disclosure-not-sent", `${id} is ${d.status}: nothing was sent yet to compare with`);
  const sentBytes = (yield* Effect.mapError(readBlobEffect(dir, d.sha256), (e) => refuse("disclosure-bytes-missing", `the bytes ${id} sent (${d.sha256}) are not in the blob store: ${e.message}`))).toString("utf8");
  const md = yield* bytesNow(dir, d);
  const now = blobHash(md);
  return { id, party: d.party, document_kind: d.document_kind, sent: d.sha256, now, same: now === d.sha256, sections: now === d.sha256 ? [] : sectionChanges(sentBytes, md) };
});

const line = (d: Disclosure) => `${d.id}  ${d.status}  ${d.document_kind} for ${d.party} (${d.audience}) by ${d.channel}  ${d.sha256.slice(0, 12)}  ${d.artifact}`;

const USAGE = "usage: naive disclose draft <party> <document kind> [--audience <id>] [--channel <c>] [--by <person>] | approve <id> --by <person> | sent <id> --by <person> | withdraw <id> --by <person> | known <party> [--json] | changed <id> [--json]";

const main = Effect.fnUntraced(function* (dir: string, args: readonly string[]): Effect.fn.Return<string, NaiveError, VentureServices> {
  const opt = (n: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
  const json = args.includes("--json");
  const valued = new Set(["--audience", "--channel", "--by"]);
  const [what, a, b] = args.filter((x, i) => !x.startsWith("--") && !valued.has(args[i - 1] ?? ""));
  const show = (value: unknown, text: string) => (json ? JSON.stringify(value, null, 2) : text);
  if (what === "draft" && a && b) {
    const d = yield* draft(dir, a, b, { audience: opt("audience"), channel: opt("channel"), by: opt("by") });
    return show(d, `drafted ${line(d)}\nThe bytes are at ${d.artifact}. A person reads them, then approves: naive disclose approve ${d.id} --by <person>`);
  }
  if (what === "approve" && a) { const d = yield* approve(dir, a, opt("by")); return show(d, `approved ${line(d)} by ${d.approved_by}`); }
  if (what === "sent" && a) { const d = yield* sent(dir, a, opt("by")); return show(d, `logged at ${d.logged_at} and delivered at ${d.delivered_at}: ${line(d)}`); }
  if (what === "withdraw" && a) { const d = yield* withdraw(dir, a, opt("by")); return show(d, `withdrew ${line(d)}`); }
  if (what === "known" && a) {
    const list = yield* known(dir, a);
    return show(list, list.length ? [`${a} was sent:`, ...list.map((d) => `  ${d.document_kind}  ${d.id}  delivered ${d.delivered_at} by ${d.channel}  ${d.sha256.slice(0, 12)}`)].join("\n") : `${a} was sent nothing the log holds`);
  }
  if (what === "changed" && a) {
    const c = yield* changed(dir, a);
    return show(c, c.same ? `${c.document_kind} renders now to the bytes ${c.party} was sent (${c.sent.slice(0, 12)})`
      : [`${c.document_kind} for ${c.party} differs from what was sent (${c.sent.slice(0, 12)} then, ${c.now.slice(0, 12)} now):`, ...c.sections.map((s) => `  ${s.change.padEnd(8)} ${s.section}`)].join("\n"));
  }
  return yield* refuse("usage", USAGE);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const [dir, ...args] = process.argv.slice(2);
  if (!dir) { console.error(USAGE); process.exit(2); }
  void runVenture(dir, main(dir, args)).then((out) => { if (out !== undefined) console.log(out); });
}
