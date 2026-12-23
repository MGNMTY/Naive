#!/usr/bin/env node
// Signing up to the Naive platform, and signing in and out, from the command line (EE-363, D13).
//
//   naive sign-up                  your email, a mailed code, your passkey in the browser, then your name, country,
//                                  time zone and your organization's name. Stopped halfway, it goes on where it stopped
//   naive sign-in                  the same command: it asks only for what is missing
//   naive whoami                   the account this command line is signed in to
//   naive sign-out [--everywhere]  end the session here, or every session of the account, assistants' too
//
// The address typed here is sent to the platform and kept nowhere on this machine: not in the session file, a record or
// a log. The session goes to platform-session.json in the config home (session.ts).
import { Effect, Option, Redacted, Schema } from "effect";
import { CannotRun, type NaiveError, Refused } from "../../core/effect/errors.ts";
import { runMain } from "../../core/effect/run.ts";
import { systemZone } from "../../platform/clock.ts";
import { clientLayer, PlatformClient, platformUrl } from "./client.ts";
import { FACT_KEYS, FACTS, OrganizationName, SignUpRefused, TypedAddress, type FactKey, type Me, type SignOutScope } from "./contract.ts";
import { forgetSession, storedSession, storeSession } from "./session.ts";
import { NodeTerminal, PersonsTerminal } from "./terminal.ts";

type Needs = "kernel/Files" | "kernel/Process" | PersonsTerminal;

const plain = (rule: string) => (message: string) => new Refused({ rule, message });
const signUpRefusal = plain("sign-up");

/** Every failure a call can have, as the one line a person reads. A refusal keeps the platform's own words. */
const said = (e: { readonly _tag: string; readonly message: string }): NaiveError =>
  e._tag === "SignUpRefused" || e._tag === "TooMany" || e._tag === "Unavailable" || e._tag === "SignedOut" ? signUpRefusal(e.message)
    : new CannotRun({ message: "the Naive platform could not be reached. Check your connection and run the command again: it goes on where you stopped." });

/** Asks for an address and a mailed code until one is right, and gives the page to open. */
const proveMailbox = Effect.fn("naive/sign-up.proveMailbox")(function* () {
  const { ask, say } = yield* PersonsTerminal;
  const { signUp } = yield* PlatformClient;
  let address = yield* Schema.decodeUnknownEffect(TypedAddress)(yield* ask("Your email address:")).pipe(Effect.option);
  while (Option.isNone(address)) {
    yield* say("That does not look like an email address.");
    address = yield* Schema.decodeUnknownEffect(TypedAddress)(yield* ask("Your email address:")).pipe(Effect.option);
  }
  const to = address.value;
  const send = signUp.code({ payload: { address: to } }).pipe(Effect.mapError(said), Effect.tap(({ minutes }) => say(`Naive sent a code to that address. It works for ${minutes} minutes.`)));
  yield* send;
  while (true) {
    const typed = yield* ask("The code (or press Enter for a new one):", "");
    if (typed === "") { yield* send; continue; }
    const started = yield* signUp.start({ payload: { address: to, code: Redacted.make(typed) } }).pipe(
      Effect.asSome,
      Effect.catchTag("SignUpRefused", (e: SignUpRefused) => say(e.message).pipe(Effect.as(Option.none()))),
      Effect.mapError(said),
    );
    if (Option.isSome(started)) return started.value;
  }
});

/** Opens the passkey page and waits for the touch. */
const touchPasskey = Effect.fn("naive/sign-up.touchPasskey")(function* () {
  const started = yield* proveMailbox();
  const { open, say } = yield* PersonsTerminal;
  const { signUp } = yield* PlatformClient;
  yield* say("");
  yield* say(started.first ? "Now add your passkey. It is how you sign in from now on: there is no password." : "This address has an account. Use your passkey to open it: a mailed code alone does not.");
  yield* say(`The page shows this code. Go on there only if it is the same: ${started.compare}`);
  yield* say(started.page);
  if (!(yield* open(started.page))) yield* say("Open that address in your browser.");
  yield* say("Waiting for your passkey.");
  while (true) {
    yield* Effect.sleep(`${started.poll_seconds} seconds`);
    const now = yield* signUp.collect({ payload: { device: started.device } }).pipe(Effect.mapError(said));
    if (now.state === "signed-in") return now.session;
  }
});

/** The question for a fact, with the answer this machine can offer. */
const askFact = Effect.fnUntraced(function* (key: FactKey) {
  const { ask, say } = yield* PersonsTerminal;
  const { me } = yield* PlatformClient;
  while (true) {
    const typed = yield* ask(FACTS[key].ask, key === "time_zone" ? systemZone() : undefined);
    const value = key === "country" ? typed.toUpperCase() : typed;
    const stated = yield* me.fact({ params: { key }, payload: { value } }).pipe(
      Effect.asSome,
      Effect.catchTag("SignUpRefused", (e: SignUpRefused) => say(`${e.message[0]!.toUpperCase()}${e.message.slice(1)}.`).pipe(Effect.as(Option.none()))),
      Effect.mapError(said),
    );
    if (Option.isSome(stated)) return stated.value;
  }
});

/** Asks for what the platform does not have yet: the three facts, then the organization's name. */
const finishProfile = Effect.fn("naive/sign-up.finishProfile")(function* (from: Me) {
  const { ask } = yield* PersonsTerminal;
  const { me } = yield* PlatformClient;
  let now = from;
  for (const key of FACT_KEYS) if (now.facts[key] === undefined) now = yield* askFact(key);
  while (now.organization === undefined) {
    const name = yield* Schema.decodeUnknownEffect(OrganizationName)(yield* ask("What is your organization called?")).pipe(Effect.option);
    if (Option.isSome(name)) now = yield* me.organization({ payload: { name: name.value } }).pipe(Effect.mapError(said));
  }
  return now;
});

const withSession = (platform: string, session: Redacted.Redacted<string> | undefined) => Effect.provide(clientLayer(platform, session));

/** Who the stored session belongs to. None when there is no session, or it no longer stands: then it is forgotten. */
const stored = Effect.fn("naive/sign-up.stored")(function* (platform: string) {
  const session = yield* storedSession(platform);
  if (Option.isNone(session)) return Option.none();
  const me = yield* Effect.flatMap(PlatformClient, (c) => c.me.read()).pipe(
    withSession(platform, session.value),
    Effect.asSome,
    Effect.catchTag("SignedOut", () => forgetSession().pipe(Effect.as(Option.none()))),
    Effect.mapError((e) => (e._tag === "IoError" ? e : said(e))),
  );
  return Option.map(me, (value) => ({ session: session.value, me: value }));
});

export const signUp = Effect.fn("naive/sign-up")(function* (): Effect.fn.Return<Me, NaiveError, Needs> {
  const platform = yield* platformUrl();
  const { say } = yield* PersonsTerminal;
  const known = yield* stored(platform);
  let session: Redacted.Redacted<string>;
  if (Option.isSome(known)) {
    session = known.value.session;
    yield* say("You are signed in here already.");
  } else {
    session = yield* touchPasskey().pipe(withSession(platform, undefined));
    yield* storeSession(platform, session);
    yield* say("You are signed in.");
  }
  const me = yield* Effect.gen(function* () {
    const from = yield* Effect.flatMap(PlatformClient, (c) => c.me.read()).pipe(Effect.mapError(said));
    return yield* finishProfile(from);
  }).pipe(withSession(platform, session));
  yield* say("");
  yield* say(`Welcome, ${me.facts.name}. ${me.organization!.name} is ready.`);
  yield* say(`To connect an assistant, give it this address: ${platform}/mcp. Nothing is typed again: it asks for your passkey.`);
  return me;
});

export const whoami = Effect.fn("naive/whoami")(function* (): Effect.fn.Return<void, NaiveError, Needs> {
  const { say } = yield* PersonsTerminal;
  const known = yield* stored(yield* platformUrl());
  if (Option.isNone(known)) return yield* new Refused({ rule: "sign-in", message: "you are not signed in here.", hint: "Run naive sign-in." });
  const { account, facts, organization } = known.value.me;
  yield* say(`Account ${account}`);
  yield* say([facts.name, facts.country, facts.time_zone].filter(Boolean).join(", ") || "Nothing said yet: run naive sign-up to go on.");
  if (organization) yield* say(organization.name);
});

export const signOut = Effect.fn("naive/sign-out")(function* (scope: SignOutScope): Effect.fn.Return<void, NaiveError, Needs> {
  const { say } = yield* PersonsTerminal;
  const platform = yield* platformUrl();
  const session = yield* storedSession(platform);
  if (Option.isNone(session)) return yield* say("You are not signed in here.");
  // The platform is told first: a session forgotten only here would still open the account for whoever copied it.
  yield* Effect.flatMap(PlatformClient, (c) => c.me.signOut({ payload: { scope } })).pipe(withSession(platform, session.value), Effect.catchTag("SignedOut", () => Effect.void), Effect.mapError(said));
  yield* forgetSession();
  yield* say(scope === "here" ? "Signed out here." : "Signed out everywhere, assistants too.");
});

export const COMMANDS: Readonly<Record<string, (args: readonly string[]) => Effect.Effect<unknown, NaiveError, Needs>>> = {
  "sign-up": () => signUp(),
  "sign-in": () => signUp(),
  whoami: () => whoami(),
  "sign-out": (args) => signOut(args.includes("--everywhere") ? "everywhere" : "here"),
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const [command = "sign-up", ...args] = process.argv.slice(2);
  await runMain(Effect.scoped((COMMANDS[command] ?? COMMANDS["sign-up"]!)(args).pipe(Effect.provide(NodeTerminal))));
}
