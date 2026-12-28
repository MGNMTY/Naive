/// <reference lib="dom" />
/// <reference lib="dom.iterable" />
// The page in the browser: sign in with a passkey, read the question, and answer it.
// Everything that came from a business is put in as text, never as HTML.
import { Data, Effect } from "effect";
import type { Agreement } from "../../../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/consent.ts";
import type { Account, Field, GoSignIn, Joined, Look, Shown, Told, Waiting, Word } from "../statement.ts";

class PageError extends Data.TaggedError("PageError")<{ readonly why: string; readonly message: string }> {}
const at = <E extends HTMLElement = HTMLElement>(id: string): E => document.getElementById(id) as E;
const code = /^\/q\/([^/]+)$/.exec(location.pathname)?.[1] ?? null, here = code === null ? "/api/questions" : `/api/questions/${code}`;
let open: { readonly question: Shown; readonly seen: string } | null = null;

const ask = Effect.fnUntraced(function* <A>(path: string, body?: unknown) {
  const unreached = () => new PageError({ why: "not-reached", message: "This page could not be reached. Check your connection and try again." });
  const r = yield* Effect.tryPromise({ try: (signal) => fetch(path, body === undefined ? { cache: "no-store", signal } : { method: "POST", signal, headers: { "content-type": "application/json" }, body: JSON.stringify(body) }), catch: unreached });
  const said = yield* Effect.tryPromise({ try: () => r.json() as Promise<unknown>, catch: unreached });
  if (r.ok) return said as A;
  const { why = "unavailable", message } = said as { why?: string; message?: string };
  return yield* new PageError({ why, message: why === "unavailable" || message === undefined ? "That did not work. Try again." : message });
});
const passkey = (use: () => Promise<Credential | null>, message: string) => Effect.tryPromise({ try: use, catch: () => new PageError({ why: "no-touch", message }) }).pipe(
  Effect.map((c) => (c as PublicKeyCredential).toJSON() as { id: string; rawId: string; type: string; response: Record<string, string> }));
const touch = (options: unknown) => passkey(() => navigator.credentials.get({ publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(options as PublicKeyCredentialRequestOptionsJSON) }), "No passkey was used, so nothing was done.");

const made = <K extends keyof HTMLElementTagNameMap>(tag: K, text = "", name = "", ...inside: readonly HTMLElement[]): HTMLElementTagNameMap[K] => { const el = document.createElement(tag); el.textContent = text; el.className = name; el.append(...inside); return el; };
const show = (id: string): void => {
  for (const s of document.querySelectorAll<HTMLElement>("main > section")) s.hidden = s.id !== id;
  const h = at(id).querySelector("h1");
  if (h) { document.title = location.pathname === "/agree" ? h.textContent : `${h.textContent} - Naive`; h.focus({ preventScroll: true }); }
};
const put = (id: string, text: string | null): void => { at(id).textContent = text ?? ""; at(id).hidden = text === null; };
const trouble = (message: string | null): void => { put("trouble", message); if (message !== null) scrollTo(0, 0); };
const when = (iso: string): string => new Date(iso).toLocaleString([], { dateStyle: "long", timeStyle: "short" });

const drawMore = (more: readonly Waiting[], heading: string | null): void => {
  at("more").hidden = more.length === 0;
  at("more").querySelector("h2")!.textContent = heading ?? "";
  at("more").querySelector("h2")!.hidden = heading === null;
  at("more").querySelector("ul")!.replaceChildren(...more.map((w) => { const a = made("a", w.asks, "", made("span", [w.business, w.process, ...(w.about ? [`for ${w.about}`] : [])].join(" · "))); a.href = `/q/${w.code}`; return made("li", "", "", a); }));
};
const fieldOf = (f: Field, i: number): HTMLElement => {
  const id = `field-${i}`, label = made("label", f.needed ? f.label : `${f.label} `, "", ...(f.needed ? [] : [made("span", "(if you want to change it)", "soft")])), box = f.options ? made("select") : made("textarea");
  label.htmlFor = id; box.id = id; box.dataset["at"] = f.at; box.required = f.needed;
  if (box instanceof HTMLTextAreaElement) { box.rows = f.many ? 3 : 1; box.maxLength = 10_000; }
  else for (const o of ["", ...f.options!]) { const x = made("option", o === "" ? "Choose one" : o); x.value = o; box.add(x); }
  box.value = f.now;
  const means = [f.means, f.many ? "One on each line." : null].filter((x) => x !== null).join(" ");
  if (means) box.setAttribute("aria-describedby", `${id}-means`);
  const says = made("p", means, "soft means"); says.id = `${id}-means`;
  return made("div", "", "", label, ...(means ? [says] : []), box);
};
/** Each part that says something else than when it was opened. One with several lines is given once for each. */
const changes = (question: Shown): readonly (readonly [string, string])[] => question.fields.flatMap((f, i) => {
  const now = at<HTMLTextAreaElement | HTMLSelectElement>(`field-${i}`).value.replaceAll("\r", "");
  if (now === f.now) return [];
  const lines = f.many ? now.split("\n").map((l) => l.trim()).filter((l) => l !== "") : [now.trim()];
  return (lines.length ? lines : [""]).map((l) => [f.at, l] as const);
});

const drawQuestion = (q: Shown, press: (_word: Word) => void): void => {
  at("where").textContent = [q.business, q.process, ...(q.about ? [`for ${q.about}`] : [])].join(" · ");
  at("asks").textContent = q.text;
  at("since").textContent = `Asked on ${when(q.since)}.${q.later ? ` You said not yet on ${when(q.later)}.` : ""}`;
  put("back", q.back === null ? null : `Your last answer was not taken: ${q.back}`);
  at("record").hidden = q.name === null && !q.lines.length;
  at("record").querySelector("h2")!.textContent = q.name ?? "What happened";
  at("lines").replaceChildren(...q.lines.map((l) => made("p", l)));
  put("waits", q.waits.length ? `Waiting for it: ${q.waits.join("; ")}.` : null);
  at("fields").replaceChildren(...q.fields.map(fieldOf));
  at("why-part").hidden = q.why === "none";
  at("why-part").querySelector("label")!.textContent = q.why === "must" ? "If no, say why" : "If no, why? (if you want to say)";
  at("buttons").replaceChildren(...q.buttons.map((b, i) => { const x = made("button", b.label, i === 0 ? "act" : ""); x.type = "button"; x.addEventListener("click", () => { press(b.answer); }); return x; }));
  at("answer").hidden = q.buttons.length === 0;
  show("question");
};
const drawTold = (told: Told): void => {
  at("answered").querySelector("h1")!.textContent = told.is === "working" ? "Naive has your answer" : told.is === "taken" ? "Your answer is in" : "Your answer was not used";
  at("came").textContent = told.is === "working" ? "It is working on it now. You can close this page, and the work goes on." : told.says;
  at("again").hidden = told.is !== "not-taken";
  at("again").querySelector("a")!.href = location.pathname;
  show("answered");
};
const follow = Effect.fnUntraced(function* (id: string) {
  let told: Told = { is: "working" };
  while (told.is === "working") { yield* Effect.sleep("3 seconds"); told = yield* ask<Told>(`/api/answers/${id}`); }
  drawTold(told);
  drawMore((yield* ask<Look>("/api/questions")).more, "What else waits for you");
});

/** The screens that show something of a business, as they were before anything was drawn on them. */
const blank = ["question", "answered", "more"].map((id) => [at(id), at(id).cloneNode(true)] as const);
/** Whoever is not signed in finds nothing of a business on the page, also when it was there a moment ago. */
const signedOut = (): void => {
  open = null;
  for (const [el, was] of blank) el.replaceChildren(...was.cloneNode(true).childNodes);
  at("more").hidden = true; at("sign-out").hidden = true;
  at("to-accounts").hidden = true; at("slots").replaceChildren(); at("to-google").hidden = true; at("google").removeAttribute("href"); at("joining-says").textContent = "";
  show("sign-in");
};
const look: Effect.Effect<void> = ask<Look>(here).pipe(Effect.flatMap((l) => Effect.gen(function* () {
  at("sign-out").hidden = false;
  open = l.is === "open" ? l : null;
  if (l.is === "open") drawQuestion(l.question, (word) => { run(answer(word)); });
  else if (l.is === "answered") drawTold(l.told); else if (code !== null) show("nothing"); else { at("none").hidden = l.more.length > 0; show("list"); }
  at("to-accounts").hidden = code !== null;
  drawMore(l.more, code === null ? null : l.more.length === 1 ? "One more waits for you" : `${l.more.length} more wait for you`);
  if (l.is === "answered" && l.told.is === "working") yield* follow(l.id);
})), Effect.catch((e) => Effect.sync(() => {
  if (e.why === "signed-out") signedOut(); else if (e.why === "bad-request") show("nothing"); else trouble(e.message);
})));
const answer = Effect.fnUntraced(function* (word: Word) {
  if (open === null) return;
  const why = at<HTMLTextAreaElement>("why").value.trim();
  const pressed = { id: crypto.randomUUID(), answer: word, changes: word === "yes" ? changes(open.question) : [], why: word === "no" && open.question.why !== "none" && why ? why : null, seen: open.seen };
  drawTold({ is: "working" }); at("more").hidden = true; scrollTo(0, 0);
  // An answer that was not taken in brings the question back, with what they wrote still in it.
  const got = yield* ask<{ readonly id: string; readonly told: Told }>(`${here}/answer`, pressed).pipe(Effect.tapError(() => Effect.sync(() => { show("question"); at("more").hidden = at("more").querySelector("li") === null; })));
  if (got.told.is === "working") return yield* follow(got.id);
  drawTold(got.told);
  drawMore((yield* ask<Look>("/api/questions")).more, "What else waits for you");
});
const GMAIL = "/api/accounts/gmail", SAYS: Readonly<Record<Account["is"], string>> = { none: "No Gmail is connected.", connected: "Connected as", broken: "Google does not take this sign-in any more. Sign in again, to the same account.", unknown: "A Gmail is connected, and Google could not be asked just now." };
const wish = (does: "connect" | "disconnect", a: Pick<Account, "business" | "connection">) => ask<GoSignIn | null>(GMAIL, { does, business: a.business, connection: a.connection });
const connect = Effect.fnUntraced(function* (a: Account) {
  const go = yield* wish("connect", a);
  if (go === null) return;
  at<HTMLAnchorElement>("google").href = go.url;
  at("to-google").hidden = false;
  at("joining-says").textContent = `Sign in to the mailbox that ${a.called} may use, and then come back here. Naive looks every few seconds.`;
  show("joining");
  Effect.runFork(watch(a, go.connection).pipe(Effect.catch((e) => Effect.sync(() => { at("to-google").hidden = true; at("joining-says").textContent = ""; trouble(e.message); }))));
});
const watch = Effect.fnUntraced(function* (a: Account, connection: string) {
  const here = `${GMAIL}/${encodeURIComponent(a.business)}/${encodeURIComponent(connection)}`;
  let now: Joined = { is: "waiting" };
  while (now.is === "waiting" && !at("joining").hidden) { yield* Effect.sleep("3 seconds"); now = yield* ask<Joined>(here); }
  if (at("joining").hidden) return;
  at("to-google").hidden = true;
  if (now.is === "connected") yield* accounts;
  else at("joining-says").textContent = "The half hour to sign in is over, and nothing was connected. Go back to start again.";
});
const slotOf = (a: Account): HTMLElement => {
  const buttons = [...(a.is === "none" || a.is === "broken" ? [["Connect my Gmail", () => connect(a), "act"] as const] : []), ...(a.is !== "none" ? [[a.is === "connected" ? "Not this one, disconnect it" : "Disconnect it", () => Effect.andThen(wish("disconnect", a), accounts), ""] as const] : [])];
  return made("div", "", "", made("h2", a.called), made("p", a.account === null ? SAYS[a.is] : `${SAYS[a.is]} ${a.account}.`), ...buttons.map(([label, does, name]) => { const b = made("button", label, name); b.addEventListener("click", () => { run(does()); }); return b; }));
};
const accounts: Effect.Effect<void, PageError> = ask<readonly Account[]>(GMAIL).pipe(Effect.map((all) => {
  at("sign-out").hidden = false;
  at("slots").replaceChildren(...(all.length ? all.map(slotOf) : [made("p", "None of your businesses lets you connect an account.")]));
  show("accounts");
}));
const signIn = Effect.gen(function* () {
  yield* ask("/api/auth/passkey/verify-authentication", { response: yield* touch(yield* ask("/api/auth/passkey/generate-authenticate-options")) });
  if (location.pathname === "/first") location.replace("/"); else yield* begin;
});
/** The box is always drawn empty, also for a guest who ticked it before. Once the talk began it cannot be ticked. */
const drawAgreement = (a: Agreement, asks: boolean): void => {
  const { says, answer: last } = a, box = at<HTMLInputElement>("agree-box");
  at("agree-title").textContent = says.title; at("agree-opens").textContent = says.opens;
  put("agree-when", a.starts === null ? null : a.began ? "The talk has begun, so you can no longer agree to it." : `The talk is on ${when(a.starts)}.`);
  put("agree-now", last === null ? null : `Your answer from ${when(last.at)}: ${last.agreed ? "I agree. The talk is recorded, and the recording and transcript are kept." : "I don't agree. Nothing is recorded."}`);
  at("agree-says").textContent = says.agree; at("agree-free").textContent = says.free; box.checked = false; box.disabled = a.began;
  at("agree-policy").textContent = says.policy.title; at("agree-parts").replaceChildren(...says.policy.parts.flatMap((p) => [made("h2", p.title), made("p", p.text)]));
  at("agree-form").hidden = !asks; at("agree-change").hidden = asks || (a.began && !last?.agreed);
  show("agree");
};
/** A guest is told when no answer comes. Asking again is safe: the same answer twice says the same as once. */
const askForGuest = (path: string, body: unknown) => ask<Agreement>(path, body).pipe(Effect.timeoutOrElse({ duration: "10 seconds", orElse: () => Effect.fail(new PageError({ why: "not-reached", message: "No answer came back. Check your connection and try again." })) }));
const agreeing = (secret: string): Effect.Effect<void> => askForGuest("/api/agree/look", { secret }).pipe(Effect.map((a) => {
  let now = a;
  drawAgreement(now, now.answer === null);
  at("agree-change").onclick = () => { trouble(null); drawAgreement(now, true); };
  at("agree-form").onsubmit = (e) => {
    e.preventDefault();
    run(askForGuest("/api/agree", { secret, agreed: at<HTMLInputElement>("agree-box").checked }).pipe(Effect.map((next) => { now = next; drawAgreement(now, false); scrollTo(0, 0); })));
  };
}), Effect.catch((e) => Effect.sync(() => { at("loading").hidden = true; at("agree").hidden = true; trouble(e.message); })));
/** What stands at this address, once somebody is signed in. */
const begin: Effect.Effect<void> = location.pathname === "/agree" ? agreeing(location.hash.slice(1)) : location.pathname === "/accounts/gmail" ? accounts.pipe(Effect.catch((e) => Effect.sync(() => { if (e.why === "signed-out") signedOut(); else trouble(e.message); }))) : look;
const first = Effect.fnUntraced(function* (secret: string) {
  const options = yield* ask<PublicKeyCredentialCreationOptionsJSON>("/api/first", { secret });
  const response = yield* passkey(() => navigator.credentials.create({ publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(options) }), "No passkey was made, so nothing was added.");
  yield* ask("/api/auth/passkey/verify-registration", { response });
  show("added");
});
const signOut = Effect.andThen(ask("/api/auth/sign-out", {}), Effect.sync(() => { location.assign("/"); }));

/** Runs one press of a button: no second press while it works, and what went wrong is said on the page. */
const run = (work: Effect.Effect<void, PageError>): void => {
  trouble(null);
  for (const b of document.querySelectorAll("button")) b.disabled = true;
  Effect.runFork(work.pipe(
    Effect.catch((e) => (["changed", "signed-out", "nothing", "too-late"].includes(e.why) ? begin : Effect.void).pipe(Effect.andThen(Effect.sync(() => { trouble(e.why === "signed-out" ? "You are signed out, so nothing was done. Sign in to go on." : e.message); })))),
    Effect.ensuring(Effect.sync(() => { for (const b of document.querySelectorAll("button")) b.disabled = false; })),
  ));
};
const onPress = (id: string, work: () => Effect.Effect<void, PageError>): void => { at(id).addEventListener("click", () => { run(work()); }); };
onPress("use", () => signIn); onPress("use-added", () => signIn); onPress("sign-out", () => signOut); onPress("joining-back", () => accounts);
if (location.pathname === "/first") {
  // The secret leaves the address bar at once, so it is not kept in the browser's history.
  const secret = location.hash.slice(1);
  history.replaceState(null, "", "/first");
  onPress("add", () => first(secret));
  show("first");
} else Effect.runFork(begin);
