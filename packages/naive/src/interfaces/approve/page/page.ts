/// <reference lib="dom" />
/// <reference lib="dom.iterable" />
// The approval page in the browser: sign in with a passkey, read the change, and answer it with the passkey again.
// Everything that came from a record is put in as text, never as HTML.
import { Data, Effect } from "effect";
import type { Field, Source, View } from "../change.ts";
import type { Options } from "../question.ts";

class PageError extends Data.TaggedError("PageError")<{ readonly why: string; readonly message: string }> {}
const at = <E extends HTMLElement = HTMLElement>(id: string): E => document.getElementById(id) as E;
const draft = location.pathname.split("/").pop() ?? "";
let view: View | null = null;

const ask = Effect.fnUntraced(function* <A>(path: string, body?: unknown) {
  const unreached = () => new PageError({ why: "not-reached", message: "Naive could not be reached. Check your connection and try again." });
  const r = yield* Effect.tryPromise({ try: () => fetch(path, body === undefined ? { cache: "no-store" } : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }), catch: unreached });
  const said = yield* Effect.tryPromise({ try: () => r.json() as Promise<unknown>, catch: unreached });
  if (r.ok) return said as A;
  const { why = "unavailable", message = "That did not work. Try again." } = said as { why?: string; message?: string };
  return yield* new PageError({ why, message });
});
const touch = (options: unknown) => Effect.tryPromise({
  try: () => navigator.credentials.get({ publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(options as PublicKeyCredentialRequestOptionsJSON) }),
  catch: () => new PageError({ why: "no-touch", message: "No passkey was used, so nothing was done." }),
}).pipe(Effect.map((c) => (c as PublicKeyCredential).toJSON() as { id: string; rawId: string; type: string; response: Record<string, string> }));

const made = (tag: string, text: string, name = "", ...inside: readonly HTMLElement[]): HTMLElement => { const el = document.createElement(tag); el.textContent = text; el.className = name; el.append(...inside); return el; };
const show = (id: string): void => {
  for (const s of document.querySelectorAll<HTMLElement>("main > section")) s.hidden = s.id !== id;
  const h = at(id).querySelector("h1");
  if (h) { document.title = `${h.textContent} - Naive`; h.focus({ preventScroll: true }); }
};
const trouble = (message: string | null): void => { at("trouble").textContent = message ?? ""; at("trouble").hidden = message === null; if (message !== null) scrollTo(0, 0); };
const when = (iso: string): string => new Date(iso).toLocaleString([], { dateStyle: "long", timeStyle: "short" });

const side = (tag: string, name: string, lines: readonly string[]) => made("div", "", name, made("span", tag, "tag"), ...lines.map((l) => made("p", l, "line")));
const fieldOf = (f: Field): HTMLElement => made("div", "", "", made("h3", f.field), ...(f.was ? [side(f.now ? "Before" : "Taken away", "was", f.was)] : []), ...(f.now ? [side(f.was ? "After" : "New", "now", f.now)] : []));
const sourceOf = (s: Source): string => s.is === "hidden" ? "A record you may not see, so somebody who may see it has to approve this." : s.is === "missing" ? `A record that does not exist: ${s.name}. That stops an approval.`
  : `${s.kind}: ${s.name}, version ${s.was}${s.now > s.was ? `. It has changed since, and is now version ${s.now}.` : "."}`;
const standingOf = (v: View): string | null => v.standing.is === "answered" ? `${v.standing.by} said ${v.standing.answer} on ${when(v.standing.at)}.${v.standing.why ? ` Why: ${v.standing.why}` : ""}`
  : v.standing.is === "moved" ? "The record changed after this was written, so it cannot be approved. You can turn it down, and then it can be written again." : v.notYours;

const draw = (v: View): void => {
  view = v;
  at("kind").textContent = `${v.business} · ${v.kind}`;
  at("name").textContent = v.isNew ? `Add ${v.name}` : `Change ${v.name}`;
  at("wrote").textContent = `Written by ${v.wroteBy}, ${when(v.at)}`;
  const says = standingOf(v);
  at("standing").textContent = says; at("standing").hidden = says === null;
  at("changes").replaceChildren(...(v.changes.length ? v.changes.map(fieldOf) : [made("p", "Nothing. This is the record as it already is.")]));
  const same = at("same"); same.hidden = v.same.length === 0;
  same.querySelector("summary")!.textContent = `What stays the same (${v.same.length})`;
  same.querySelector("div")!.replaceChildren(...v.same.map((f) => made("div", "", "", made("h3", f.field), ...(f.now ?? []).map((l) => made("p", l, "line")))));
  at("from").replaceChildren(...(v.from.length ? v.from.map((s) => made("li", sourceOf(s))) : [made("li", "It names no record it was written from.")]));
  at("answer").hidden = v.standing.is === "answered" || v.notYours !== null;
  at("yes").hidden = v.standing.is === "moved" || v.from.some((s) => s.is !== "seen");
  show("change");
};
const look = ask<View>(`/api/changes/${draft}`).pipe(Effect.map(draw), Effect.catch((e) => Effect.sync(() => {
  if (e.why === "signed-out") show("sign-in"); else if (e.why === "no-draft" || e.why === "bad-request") show("nothing"); else trouble(e.message);
})));

const signIn = Effect.gen(function* () {
  const options = yield* ask<unknown>("/api/auth/passkey/generate-authenticate-options");
  yield* ask("/api/auth/passkey/verify-authentication", { response: yield* touch(options) });
  yield* look;
});
const answer = Effect.fnUntraced(function* (yes: boolean) {
  if (view === null) return;
  const { question, publicKey } = yield* ask<Options>(`/api/changes/${draft}/question`, { answer: yes ? "yes" : "no", why: at<HTMLTextAreaElement>("why").value || null, seen: view.seen });
  const { id, rawId, type, response } = yield* touch(publicKey);
  draw(yield* ask<View>(`/api/changes/${draft}/answer`, { question, credential: { id, rawId, type, clientExtensionResults: {}, response: { clientDataJSON: response["clientDataJSON"], authenticatorData: response["authenticatorData"], signature: response["signature"] } } }));
  scrollTo(0, 0);
});

/** Runs one press of a button: no second press while it works, and what went wrong is said on the page. */
const onPress = (id: string, work: Effect.Effect<void, PageError>): void => at(id).addEventListener("click", () => {
  const buttons = document.querySelectorAll("button");
  trouble(null);
  for (const b of buttons) b.disabled = true;
  Effect.runFork(work.pipe(
    Effect.catch((e) => (["changed", "decided", "moved", "ended", "signed-out", "missing-source", "hidden-source"].includes(e.why) ? look : Effect.void).pipe(Effect.andThen(Effect.sync(() => trouble(e.message))))),
    Effect.ensuring(Effect.sync(() => { for (const b of buttons) b.disabled = false; })),
  ));
});
onPress("use", signIn); onPress("yes", answer(true)); onPress("no", answer(false));
Effect.runFork(look);
