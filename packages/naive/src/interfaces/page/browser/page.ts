/// <reference lib="dom" />
/// <reference lib="dom.iterable" />
// The page in the browser: sign in with a passkey, read the question, and answer it.
// Everything that came from a business is put in as text, never as HTML.
import { Data, Effect } from "effect";
import type { Account, Field, GoSignIn, Joined, Look, Shown, Told, Waiting, Word } from "../statement.ts";

class PageError extends Data.TaggedError("PageError")<{ readonly why: string; readonly message: string }> {}
const at = <E extends HTMLElement = HTMLElement>(id: string): E => document.getElementById(id) as E;
const code = /^\/q\/([^/]+)$/.exec(location.pathname)?.[1] ?? null, mail = /^\/m\/([^/]+)$/.exec(location.pathname)?.[1] ?? null, here = mail !== null ? `/api/mails/${mail}` : code === null ? "/api/questions" : `/api/questions/${code}`;
let open: { readonly question: Shown; readonly seen: string } | null = null;

const ask = Effect.fnUntraced(function* <A>(path: string, body?: unknown) {
  const unreached = () => new PageError({ why: "not-reached", message: "Naive could not be reached. Check your connection and try again." });
  const r = yield* Effect.tryPromise({ try: () => fetch(path, body === undefined ? { cache: "no-store" } : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }), catch: unreached });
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
  if (h) { document.title = `${h.textContent} - Naive`; h.focus({ preventScroll: true }); }
};
const put = (id: string, text: string | null): void => { at(id).textContent = text ?? ""; at(id).hidden = text === null; };
const trouble = (message: string | null): void => { put("trouble", message); if (message !== null) scrollTo(0, 0); };
const when = (iso: string): string => new Date(iso).toLocaleString([], { dateStyle: "long", timeStyle: "short" });

const drawMore = (more: readonly Waiting[], heading: string | null): void => {
  at("more").hidden = more.length === 0;
  at("more").querySelector("h2")!.textContent = heading ?? "";
  at("more").querySelector("h2")!.hidden = heading === null;
  at("more").querySelector("ul")!.replaceChildren(...more.map((w) => { const a = made("a", w.asks, "", made("span", [w.business, w.process, ...(w.about ? [`for ${w.about}`] : [])].join(" · "))); a.href = w.at; return made("li", "", "", a); }));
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
  at("record").classList.toggle("letter", q.letter);
  at("recorded").textContent = q.letter ? "Your answer is recorded in your name, for exactly this mail. Its words stay in your Gmail." : "Your answer is recorded in your name, with the question as you see it here.";
  at("notes").replaceChildren(...q.notes.map((n) => made("p", n)));
  put("waits", q.waits.length ? `Waiting for it: ${q.waits.join("; ")}.` : null);
  at("fields").replaceChildren(...q.fields.map(fieldOf));
  at("why-part").hidden = q.why === "none";
  at("why-part").querySelector("label")!.textContent = q.why === "must" ? "If no, say why" : "If no, why? (if you want to say)";
  at("buttons").replaceChildren(...q.buttons.map((b, i) => { const x = made("button", b.label, i === 0 && b.answer !== "no" ? "act" : ""); x.type = "button"; x.addEventListener("click", () => { press(b.answer); }); return x; }));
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
/** Everything else that waits. The mails are asked for apart, so a Gmail that does not answer keeps no question away. */
const rest = Effect.gen(function* () {
  const [questions, mails] = yield* Effect.all([ask<Look>("/api/questions"), ask<Look>("/api/mails").pipe(Effect.orElseSucceed(() => ({ more: [] })))], { concurrency: 2 });
  return [...questions.more, ...mails.more].filter((w) => w.at !== location.pathname);
});
const follow = Effect.fnUntraced(function* (id: string) {
  let told: Told = { is: "working" };
  while (told.is === "working") { yield* Effect.sleep("3 seconds"); told = yield* ask<Told>(`/api/answers/${id}`); }
  drawTold(told);
  drawMore(yield* rest, "What else waits for you");
});

const all = code === null && mail === null, headed = (more: readonly Waiting[]): string => more.length === 1 ? "One more waits for you" : `${more.length} more wait for you`;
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
  else if (l.is === "answered") drawTold(l.told); else if (!all) show("nothing"); else { at("none").hidden = true; show("list"); }
  at("to-accounts").hidden = !all;
  drawMore(l.more, all ? null : headed(l.more));
  const more = yield* rest;
  drawMore(more, all ? null : headed(more));
  at("none").hidden = more.length > 0;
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
  drawMore(yield* rest, "What else waits for you");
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
  if (location.pathname === "/first") location.replace("/"); else { if (location.pathname === "/sign-up") history.replaceState(null, "", "/"); yield* begin; }
  yield* started;
});
/** A business that has just begun asks its first question in a moment, so the list of what waits looks for it. */
const started = Effect.suspend(() => at("list").hidden || at("sign-out").hidden ? Effect.void : Effect.gen(function* () {
  const { starting } = yield* ask<{ readonly starting: boolean }>("/api/sign-up/start", {});
  // The questions may have come between the page's first look and this answer.
  if (!starting) { if (at("more").hidden) drawMore(yield* rest, null); return; }
  at("none").hidden = true; at("starting").hidden = false;
  for (let more: readonly Waiting[] = [], n = 0; more.length === 0 && n < 60; n++) { yield* Effect.sleep("1 second"); more = yield* rest; drawMore(more, null); }
  at("starting").hidden = true; at("none").hidden = !at("more").hidden;
}));
/** What stands at this address, once somebody is signed in. */
const begin: Effect.Effect<void> = location.pathname === "/accounts/gmail" ? accounts.pipe(Effect.catch((e) => Effect.sync(() => { if (e.why === "signed-out") signedOut(); else trouble(e.message); }))) : look;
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
    Effect.catch((e) => (["changed", "signed-out", "nothing"].includes(e.why) ? begin : Effect.void).pipe(Effect.andThen(Effect.sync(() => { trouble(e.why === "signed-out" ? "You are signed out, so nothing was done. Sign in to go on." : e.message); })))),
    Effect.ensuring(Effect.sync(() => { for (const b of document.querySelectorAll("button")) b.disabled = false; })),
  ));
};
/** One form of signing up: Enter and its button do the same. */
const onSend = (id: string, work: () => Effect.Effect<void, PageError>): void => { at(id).querySelector("form")!.addEventListener("submit", (e) => { e.preventDefault(); run(work()); }); };
const typed = (id: string): string => at<HTMLInputElement>(id).value.trim();
const onPress = (id: string, work: () => Effect.Effect<void, PageError>): void => { at(id).addEventListener("click", () => { run(work()); }); };
onPress("use", () => signIn); onPress("use-added", () => signIn); onPress("sign-out", () => signOut); onPress("joining-back", () => accounts);
if (location.pathname === "/first") {
  // The secret leaves the address bar at once, so it is not kept in the browser's history.
  const secret = location.hash.slice(1);
  history.replaceState(null, "", "/first");
  onPress("add", () => first(secret));
  show("first");
} else if (location.pathname === "/sign-up") {
  let coming: { readonly id: string; readonly address: string } | null = null, secret = "";
  const mailed = Effect.gen(function* () {
    const address = typed("email"), { id } = yield* ask<{ readonly id: string }>("/api/sign-up/code", { address, instead: coming?.address === address ? coming.id : null });
    coming = { id, address };
    at("code-sent").textContent = `Naive sent a mail to ${address}. It can take a minute, and it may be among the spam.`;
    at<HTMLInputElement>("typed").value = "";
    show("code");
  });
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  at<HTMLSelectElement>("region").value = /^(Europe|Arctic)\//.test(zone) ? "eu" : "us";
  const passkeyNext = (): void => { show("first"); };
  onSend("address", () => mailed); onPress("new-code", () => mailed);
  onPress("other-address", () => Effect.sync(() => { show("address"); }));
  onSend("code", () => Effect.gen(function* () {
    const p = yield* ask<{ readonly secret: string; readonly known: boolean }>("/api/sign-up/prove", { id: coming?.id ?? "", code: typed("typed") });
    secret = p.secret;
    if (p.known) passkeyNext(); else show("about");
  }));
  onSend("about", () => Effect.gen(function* () {
    if (!typed("given")) return yield* new PageError({ why: "incomplete", message: "Fill in your first name." });
    yield* ask("/api/sign-up/about", { secret, name: ["given", "middle", "family"].map(typed).filter((x) => x !== "").join(" "), business: typed("business"), zone: zone || null, region: at<HTMLSelectElement>("region").value });
    passkeyNext();
  }));
  onPress("add", () => first(secret));
  show("address");
} else Effect.runFork(begin.pipe(Effect.andThen(started), Effect.catch((e) => Effect.sync(() => { trouble(e.message); }))));
