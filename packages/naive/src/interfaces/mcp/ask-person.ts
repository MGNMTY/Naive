// Puts one open question of a business in front of the person who sits at a harness, as a link to Naive's own page
// (docs/master/A4-how-people-reach-the-box-channels-and-harnesses/talking-with-a-harness.md, EE-554). MCP calls it elicitation.
//
//   abilitiesOf(capabilities)      what the harness said it can show, at initialize
//   windowOver(abilities, send)    the harness's window, and `heard`, which takes the lines that answer what it was asked
//   putFirst(window, page, qs)     puts the first question that was not put here before, and says what to tell the harness
//   putOpen(dir, window, process)  the same for what a business asks now, and tells the harness when it is settled
//
// A harness's answer is never taken as a person's. Claude Code says "accept" to a link before anything was done, and a
// setting can say it with nobody there. So an answer changes no record here. The question stays open in the business until
// a person settled it on the page (AP-2, AP-8).
//
// The page is ../page/. Not built: the email after 15 minutes (AP-4), the form for a choice Naive may make itself, and the
// newest version of MCP, where a question can only be the answer to a call.
import { Effect, Fiber, Option } from "effect";
import { openQuestions } from "../../engine/program/questions.ts";

/** What a harness can put to a person. */
export type Abilities = { readonly form: boolean; readonly link: boolean };
const isObject = (v: unknown): v is Readonly<Record<string, unknown>> => typeof v === "object" && v !== null && !Array.isArray(v);
/** From the capabilities a client declares. One that names no mode means a form, as before links existed. Pure. */
export const abilitiesOf = (capabilities: unknown): Abilities => {
  const e = isObject(capabilities) ? capabilities["elicitation"] : undefined;
  return isObject(e) ? { form: isObject(e["form"]) || !isObject(e["url"]), link: isObject(e["url"]) } : { form: false, link: false };
};

/** What a harness said of a link. `nothing` is a cancel, no answer in time, or an answer that cannot be read. */
export type Heard = "opened" | "not-now" | "nothing";
export type Link = { readonly id: string; readonly message: string; readonly url: string };
export type Window = {
  readonly abilities: Abilities;
  readonly put: (link: Link) => Effect.Effect<Heard>;
  /** Tells the harness that a link's question is settled, so it stops waiting for it. */
  readonly over: (id: string) => Effect.Effect<void>;
  readonly wasPut: (id: string) => boolean;
};

/** How long a link is left in the window. */
export const PATIENCE = "4 minutes";

export const windowOver = (abilities: Abilities, send: (message: unknown) => void, patience: typeof PATIENCE | `${number} millis` = PATIENCE): { readonly window: Window; readonly heard: (message: unknown) => boolean } => {
  const waiting = new Map<string, (h: Heard) => void>(), before = new Set<string>();
  let n = 0;
  const put = (link: Link): Effect.Effect<Heard> => Effect.suspend(() => {
    const id = `naive-${++n}`;
    before.add(link.id);
    return Effect.callback<Heard>((resume) => {
      waiting.set(id, (h) => { resume(Effect.succeed(h)); });
      send({ jsonrpc: "2.0", id, method: "elicitation/create", params: { mode: "url", message: link.message, elicitationId: link.id, url: link.url } });
    }).pipe(
      Effect.timeoutOption(patience),
      Effect.map(Option.getOrElse((): Heard => { send({ jsonrpc: "2.0", method: "notifications/cancelled", params: { requestId: id, reason: "nobody answered in time" } }); return "nothing"; })),
      Effect.ensuring(Effect.sync(() => { waiting.delete(id); })),
    );
  });
  const heard = (message: unknown): boolean => {
    if (!isObject(message) || "method" in message || typeof message["id"] !== "string") return false;
    const settle = waiting.get(message["id"]), result = message["result"], action = isObject(result) ? result["action"] : undefined;
    settle?.(action === "accept" ? "opened" : action === "decline" ? "not-now" : "nothing");
    // A late answer to a question that is over is taken off the line and changes nothing (AP-5).
    return settle !== undefined || message["id"].startsWith("naive-");
  };
  const over = (id: string): Effect.Effect<void> => Effect.sync(() => { send({ jsonrpc: "2.0", method: "notifications/elicitation/complete", params: { elicitationId: id } }); });
  return { window: { abilities, put, over, wasPut: (id) => before.has(id) }, heard };
};

/** A question as far as the window needs it: its code, and the process that asks. */
export type Asking = { readonly code: string; readonly process: string };

const SAYS: Readonly<Record<Heard, string>> = {
  opened: "The harness says the link was opened. That is not an answer: the question is open until the person settles it on the page.",
  "not-now": "The person did not open the page. The question stays open, and it is not put to them again in this window.",
  nothing: "Nobody answered in the harness. The question stays open, and this is not a no.",
};

/** How long a call waits to hear what became of the link it put. */
const HELD = "3 seconds";
const LEFT = "The link is in the person's window, and nobody has opened it yet. The question is open until the person settles it on the page. Ask again later what waits.";

/**
 * Puts the first question that was not put in this window before, and one only: the page shows them all (AP-9). Answers
 * with what the harness's model is told, or null when nothing was put. `page` is where Naive's page is.
 */
export const putFirst = Effect.fn("putFirst")(function* (window: Window, page: string, questions: readonly Asking[]) {
  const q = questions.find((x) => !window.wasPut(x.code));
  if (q === undefined) return null;
  const url = new URL(`/q/${q.code}`, page).href;
  if (!window.abilities.link) return `The person answers on Naive's page: ${url}`;
  const more = questions.length - 1;
  // No word of the business goes into the link's message, because a harness may keep it (AP-7).
  const asked = yield* Effect.forkDetach(window.put({ id: q.code, url, message: `"${q.process}" needs you. Open Naive's page to answer.${more ? ` ${more === 1 ? "One more question waits" : `${more} more questions wait`} there.` : ""}` }));
  // The link stays in the window for as long as it may. The call that put it does not wait for the person, because no
  // other call in that window is answered until it ends (H-17).
  const heard = yield* Fiber.join(asked).pipe(Effect.timeoutOption(HELD));
  return `${Option.match(heard, { onNone: () => LEFT, onSome: (h) => SAYS[h] })} The page: ${url}`;
});

/** Where Naive's page is, or null while there is none, and then questions are text as they were. An address with a scheme a harness would not open counts as none. */
export const pageAt = (said: string | undefined): string | null => { const u = said ? URL.parse(said) : null; return u && (u.protocol === "https:" || (u.protocol === "http:" && u.hostname === "localhost")) ? u.origin : null; };

const LOOK = "2 seconds";
/** Waits until a question no longer stands, and says so to the harness, whichever door it was settled at. */
const tellWhenOver = Effect.fnUntraced(function* (dir: string, window: Window, code: string) {
  while ((yield* openQuestions(dir)).some((q) => q.code === code && !q.lacks?.later)) yield* Effect.sleep(LOOK);
  yield* window.over(code);
});

/** Puts what one business asks, or one of its processes, in front of the person at this harness. */
export const putOpen = Effect.fn("putOpen")(function* (dir: string, window: Window, process?: string) {
  const page = pageAt(globalThis.process.env["NAIVE_PAGE_URL"]);
  if (page === null) return null;
  const open = (yield* openQuestions(dir, { process })).filter((q) => !q.lacks?.later && !q.lacks?.told && !q.freed);
  const first = open.find((q) => !window.wasPut(q.code));
  if (first !== undefined && window.abilities.link) yield* Effect.forkDetach(tellWhenOver(dir, window, first.code));
  return yield* putFirst(window, page, open.map((q) => ({ code: q.code, process: q.program.title })));
});
