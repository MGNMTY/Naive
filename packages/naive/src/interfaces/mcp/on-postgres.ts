// The MCP server's tools when a business's records are on Postgres. The other tools read a business folder, and there is none
// here, so they are not offered.
//
//   offered(all, http)            the tools a harness is told of
//   starts(http)                the first message a harness gets
//   answers(name, given, http)    what one of them says, or null for a tool that needs no business and runs as it always did
//
// Every read and write goes through the one door to the records (../../store/postgres/records.ts) with the caller's key, so
// the tables decide what is seen, and what waits for a person. Whatever comes in here was written by an AI. It is therefore
// never kept as a person's own, not even when the harness was given a person's key.
//
// Not built: a harness that signs in over HTTP. Until then such a caller gets no tool that opens a business, because the only
// key here is the server's own.
import { Effect, Schema } from "effect";
import { CannotRun, Refused } from "../../core/effect/errors.ts";
import { namedBy, told } from "../../engine/program/postgres-keeper.ts";
import { onlyIdOf, routeOf, typeAt } from "../../engine/program/records.ts";
import { readDataModel } from "../../records/index.ts";
import { routes } from "../../records/routes/routes.ts";
import { type Draft, type Kept, type Read, Records, type Session } from "../../store/postgres/records.ts";
import { signedIn } from "../signed-in.ts";

type Tool = { readonly name: string };
/** The tools that need no business, and the one that starts a process, which reads Postgres itself. */
const AS_EVER: ReadonlySet<string> = new Set(["mentura_routes", "mentura_template", "mentura_library_search", "mentura_library_facts", "mentura_library_person"]);
const PROCESS = "mentura_process", MOST = 50;

const STARTS = "Start with mentura_process to see what waits on the person, and show them each question: only they answer. mentura_decisions lists the changes that wait for a yes. Read a record with mentura_read before you write it with mentura_write, and name the versions you read. A change that needs a person's yes waits until they give it.";
/** The first message, which names only what `offered` gives the same caller. */
export const starts = (http: boolean): string => http
  ? "This business keeps its records on Postgres, and signing in over HTTP is not built, so no business can be opened here. Run Naive's MCP server beside the harness, with a key of its own. The tools offered here need no business."
  : STARTS;

const venture = { type: "string", description: "The business's id. Leave it out: your key opens one business" };
const route = { type: "string", description: "A record's route, such as strategy/problem, or a list's, such as strategy/icp. One of a list is <route>/<id>" };
const HERE = [
  { name: "mentura_ventures", description: "The business your key opens.", inputSchema: { type: "object", properties: {} } },
  { name: "mentura_read", description: `Read one record, or up to ${MOST} of a list. Each comes with its version, such as strategy/problem@3, which you name when you write from it; with who wrote it and whether a person approved it; with what changed beneath it since; and with the draft of it that waits, if one does. The record is null when there is none yet.`, inputSchema: { type: "object", properties: { venture, route }, required: ["route"] } },
  { name: "mentura_write", description: "Write one whole record. To change one that exists, read it first and name its version in derived_from, so that nobody's newer change is lost. The answer says whether it was saved or waits for a person's yes.", inputSchema: { type: "object", properties: { venture, route, record: { type: "object", description: "The whole record" },
    derived_from: { type: "array", items: { type: "string" }, description: "The versions this was worked out from, as mentura_read gave them, such as strategy/problem@3" } }, required: ["route", "record"] } },
  { name: "mentura_decisions", description: "The changes that wait for a person's yes: which record, what it would say, who wrote it and from which versions. You cannot say yes to one.", inputSchema: { type: "object", properties: { venture } } },
] as const;

const answered = <A extends Tool>(all: readonly A[], names: (_name: string) => boolean): readonly A[] => all.filter((t) => names(t.name));
export const offered = (all: readonly Tool[], http: boolean): readonly Tool[] => http
  ? answered(all, (n) => AS_EVER.has(n))
  : [...HERE, ...answered(all, (n) => n === PROCESS || AS_EVER.has(n))];

const Asked = Schema.Struct({ route: Schema.NonEmptyString });
const Written = Schema.Struct({ route: Schema.NonEmptyString, record: Schema.Record(Schema.String, Schema.Unknown), derived_from: Schema.optional(Schema.Array(Schema.String)) });
/** What the harness sent, in the shape the tool takes. */
const given = <A, I>(shape: Schema.Codec<A, I>, a: unknown) => Schema.decodeUnknownEffect(shape)(a).pipe(Effect.mapError((e) => new CannotRun({ message: `this call is not in the form the tool takes: ${e.message}` })));

/** The route of one record, `strategy/problem` or `strategy/icp/acme`. A type with no route goes by its own name. */
const routeTo = (type: string, id: string): string => routeOf(routes().find((r) => r.record === type && !r.route.includes("["))?.route ?? type, id);
const version = (r: Read): string => `${routeTo(r.type, r.id)}@${r.n}`;
/** A version a harness names, `strategy/problem@3`. Pure. */
const versionNamed = (said: string): Read | null => { const m = /^(.+)@([1-9]\d{0,8})$/.exec(said); return m ? { ...namedBy(m[1]!), n: Number(m[2]) } : null; };
const isType = (type: string): boolean => readDataModel().records.some((r) => r.id === type);
/** The record a route names, or the list, which has no id. */
const at = Effect.fnUntraced(function* (said: string) {
  const type = typeAt(said), only = onlyIdOf(said), one = namedBy(said);
  if (!isType(type)) return yield* new CannotRun({ message: `${said} is no route of a record. mentura_routes lists them` });
  return only === null && one.type === type ? one : { type, id: only };
});

const draftOf = (d: Draft) => ({ draft: d.draft, route: routeTo(d.type, d.id), record: d.value, changes: d.base === 0 ? null : version({ type: d.type, id: d.id, n: d.base }), from: d.reads.map(version), by: d.via ?? d.person, for: d.person });
const keptOf = (k: Kept, waits: readonly Draft[]) => ({
  version: version(k), record: k.value, by: k.via ?? k.person, for: k.person, approved: k.approved, at: k.at,
  changed_beneath: k.shaken.map((x) => ({ read: version({ type: x.type, id: x.id, n: x.was }), now: version({ type: x.type, id: x.id, n: x.now }) })),
  waits: waits.filter((d) => d.type === k.type && d.id === k.id).map((d) => d.draft),
});

const read = Effect.fnUntraced(function* (who: Session, a: unknown) {
  const records = yield* Records, { type, id } = yield* at((yield* given(Asked, a)).route);
  const all = yield* records.list(who, type), waits = yield* records.waiting(who);
  if (id === null) return { records: all.slice(0, MOST).map((k) => keptOf(k, waits)), of: all.length };
  const k = all.find((x) => x.id === id);
  return k ? keptOf(k, waits) : { record: null, waits: waits.filter((d) => d.type === type && d.id === id).map((d) => d.draft) };
});

const write = Effect.fnUntraced(function* (who: Session, a: unknown) {
  const records = yield* Records, w = yield* given(Written, a), place = yield* at(w.route);
  const id = place.id ?? (typeof w.record["id"] === "string" ? w.record["id"] : null);
  if (id === null) return yield* new CannotRun({ message: `${w.route} is a list. Write one of it at ${w.route}/<id>` });
  if (typeof w.record["id"] === "string" && place.id !== null && onlyIdOf(w.route) === null && w.record["id"] !== id) return yield* new CannotRun({ message: `the record calls itself ${w.record["id"]}, and the route says ${id}` });
  const reads: Read[] = [];
  for (const said of new Set(w.derived_from ?? [])) {
    const v = versionNamed(said);
    if (v === null) return yield* new CannotRun({ message: `${said} is no version of a record. Name versions as mentura_read gave them, such as strategy/problem@3, and put a web page or a file in the record itself` });
    reads.push(v);
  }
  const base = reads.find((r) => r.type === place.type && r.id === id)?.n ?? 0;
  if (base === 0 && (yield* records.list(who, place.type)).some((k) => k.id === id)) return yield* new Refused({ rule: "not-read", message: `${w.route} is there already. Read it, and name its version in derived_from, so that nobody's change is lost` });
  const did = yield* records.change(who, { type: place.type, id, base, value: w.record, reads });
  return "waits" in did ? { waits: did.waits, note: "It was kept as a draft and changes nothing until a person says yes." } : "unchanged" in did ? { unchanged: version(did.unchanged) } : { saved: version(did.saved) };
});

/** Does one tool's work as the assistant of whoever the key names. */
const work = Effect.fnUntraced(function* (name: string, a: unknown, who: Session) {
  const records = yield* Records;
  if (name === "mentura_read") return yield* read(who, a);
  if (name === "mentura_write") return yield* write(who, a);
  if (name === "mentura_decisions") return { waiting: (yield* records.waiting(who)).map(draftOf) };
  return [{ id: who.business, name: yield* records.called(who) }];
});

export type Said = { readonly ok: boolean; readonly text: string };
const no = (error: string): Said => ({ ok: false, text: JSON.stringify({ error }, null, 2) });

/** What a tool says on Postgres. Null when it needs no business, or is `mentura_process`, which finds Postgres itself. */
export const answers = Effect.fn("answers")(function* (name: string, a: { readonly venture?: string }, http: boolean) {
  if (AS_EVER.has(name)) return null;
  if (http) return no("signing in over HTTP is not built, so no business can be opened here. Run Naive's MCP server beside the harness, with a key of its own");
  if (name === PROCESS) return null;
  if (!HERE.some((t) => t.name === name)) return no(`${name} works on a business folder, and this business keeps its records on Postgres. Here there are ${HERE.map((t) => t.name).join(", ")} and ${PROCESS}`);
  return yield* signedIn((_dir, me) => a.venture !== undefined && a.venture !== me.business
    ? Effect.fail(new CannotRun({ message: `your key opens ${me.business}, not ${a.venture}` }))
    : work(name, a, { ...me, via: me.via ?? "an assistant in a harness" }).pipe(Effect.mapError(told))).pipe(
    Effect.match({ onSuccess: (r): Said => ({ ok: true, text: JSON.stringify(r, null, 2) }), onFailure: (e) => no(e.message) }));
});
