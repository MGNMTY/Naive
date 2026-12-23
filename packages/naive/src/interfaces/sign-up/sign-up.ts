#!/usr/bin/env node
// Signing up to the Naive platform, and signing in and out, from the command line (EE-363, D13).
//
//   naive sign-up                  your email, a mailed code, your passkey in the browser, then your name, country,
//                                  time zone and your organization's name. Stopped halfway, it goes on where it stopped
//   naive sign-in                  the same command: it asks only for what is missing
//   naive whoami                   who you are and what you run, read from your own space and your organizations
//   naive records <type> [<id>] [--in <box>]
//                                  what one of your boxes holds, your own space unless you name another
//   naive sign-out [--everywhere]  end this device's key and session, or those of all your devices, assistants' too
//
// The address typed here is sent to the platform and kept nowhere on this machine: not in the session file, a record or
// a log. The person's answers are not the platform's either: each is an act this device signs, and it goes into the person's
// own space, or their organization's box, where it is encrypted under a key of its own (EE-344).
import { Effect, Option, Redacted, Schema } from "effect";
import { FetchHttpClient, type HttpClient } from "effect/http";
import { CannotRun, type NaiveError, Refused } from "../../core/effect/errors.ts";
import { runMain } from "../../core/effect/run.ts";
import { newKeyPair } from "../../core/signing.ts";
import { localDateTime, nowIso, nowMs, systemZone } from "../../platform/clock.ts";
import { foundBusiness, foundSpace, newBoxId, newPersonId } from "../hosted/acts.ts";
import { type Region, REGIONS, regionOf } from "../hosted/boxes.ts";
import { clientLayer, PlatformClient, platformUrl } from "./client.ts";
import { SignUpRefused, TypedAddress, type Me, type SignOutScope, type Space, type Started } from "./contract.ts";
import { FACT_KEYS, FACTS, type FactKey, OrganizationName } from "./facts.ts";
import { changes, endsKeys, type Hand, handOf, reads, recordOf, sends } from "./in-boxes.ts";
import { type Device, forgetDevice, storedDevice, storeDevice } from "./session.ts";
import { NodeTerminal, PersonsTerminal } from "./terminal.ts";

type Needs = "kernel/Files" | "kernel/Process" | PersonsTerminal | HttpClient.HttpClient;

const refusal = (rule: string, message: string, hint?: string) => new Refused({ rule, message, ...(hint === undefined ? {} : { hint }) });

/** Every failure a call can have, as the one line a person reads. A refusal keeps the platform's own words. */
const said = (e: { readonly _tag: string; readonly message: string }): NaiveError =>
  e._tag === "SignUpRefused" || e._tag === "TooMany" || e._tag === "Unavailable" || e._tag === "SignedOut" ? refusal("sign-up", e.message)
    : new CannotRun({ message: "the Naive platform could not be reached. Check your connection and run the command again: it goes on where you stopped." });

/** What this device calls itself on the page where the passkey lets it in. It names the machine's kind and nobody. */
const deviceLabel = (): string => ({ darwin: "a Mac", win32: "a Windows computer", linux: "a Linux computer" } as Readonly<Record<string, string>>)[process.platform] ?? "a computer";

type NewKey = { readonly key: string; readonly device: string };
/** Asks for an address and a mailed code until one is right, and gives the page to open. */
const proveMailbox = Effect.fn("naive/sign-up.proveMailbox")(function* (made: NewKey) {
  const { ask, say } = yield* PersonsTerminal;
  const { signUp } = yield* PlatformClient;
  let address = yield* Schema.decodeUnknownEffect(TypedAddress)(yield* ask("Your email address:")).pipe(Effect.option);
  while (Option.isNone(address)) {
    yield* say("That does not look like an email address.");
    address = yield* Schema.decodeUnknownEffect(TypedAddress)(yield* ask("Your email address:")).pipe(Effect.option);
  }
  const to = address.value;
  const send = signUp.code({ payload: { address: to } }).pipe(Effect.mapError(said), Effect.tap(({ minutes, opens }) => say(opens === undefined ? `Naive sent a code to that address. It works for ${minutes} minutes.`
    : `Naive has sent what it sends to new addresses for now. If this address has an account, a code is on its way, and it works for ${minutes} minutes. If it does not, nothing was sent: run naive sign-up again after ${localDateTime(opens).slice(11, 16)}.`)));
  yield* send;
  while (true) {
    const typed = yield* ask("The code (or press Enter for a new one):", "");
    if (typed === "") { yield* send; continue; }
    const started = yield* signUp.start({ payload: { address: to, code: Redacted.make(typed), ...made } }).pipe(
      Effect.asSome,
      Effect.catchTag("SignUpRefused", (e: SignUpRefused) => say(e.message).pipe(Effect.as(Option.none()))),
      Effect.mapError(said),
    );
    if (Option.isSome(started)) return started.value;
  }
});

/** Makes this device a key, opens the page where the passkey lets it in, waits for the touch, and keeps what comes back. */
const letIn = Effect.fn("naive/sign-up.letIn")(function* <R>(platform: string, starts: (made: NewKey) => Effect.Effect<Started, NaiveError, R>) {
  const { open, say } = yield* PersonsTerminal, pair = newKeyPair(), started = yield* starts({ key: pair.publicKey, device: deviceLabel() });
  // The passkey is about to approve this. It must be the key made here, and nobody else's.
  if (started.statement.key !== pair.publicKey) return yield* refusal("sign-up", "the platform asked your passkey to approve a key this computer did not make, so nothing was done.");
  yield* say("");
  yield* say(started.first ? "Now add your passkey. It is how you sign in from now on: there is no password." : "This address has an account. Use your passkey to open it: a mailed code alone does not.");
  yield* say(`It lets in ${started.statement.device}, this one, until ${localDateTime(started.statement.until).slice(0, 16).replace("T", " ")}.`);
  yield* say(`The page shows this code. Go on there only if it is the same: ${started.compare}`);
  yield* say(started.page);
  if (!(yield* open(started.page))) yield* say("Open that address in your browser.");
  yield* say("Waiting for your passkey.");
  while (true) {
    yield* Effect.sleep(`${started.poll_seconds} seconds`);
    const now = yield* Effect.flatMap(PlatformClient, (c) => c.signUp.collect({ payload: { device: started.device } })).pipe(Effect.mapError(said));
    if (now.state === "waiting") continue;
    const device: Device = { platform, session: now.session, public_key: pair.publicKey, private_key: Redacted.make(pair.privateKeyPem), approved: { statement: started.statement, ...now.approved } };
    yield* storeDevice(device);
    return device;
  }
});

const withSession = (device: Device) => Effect.provide(clientLayer(device.platform, device.session));
const me = (device: Device) => Effect.flatMap(PlatformClient, (c) => c.me.read()).pipe(withSession(device));

/** The stored sign-in, with who the platform says it is. None when there is none, or it no longer stands: then it is forgotten. */
const stored = Effect.fn("naive/sign-up.stored")(function* (platform: string) {
  const device = yield* storedDevice(platform);
  if (Option.isNone(device)) return Option.none();
  const known = yield* me(device.value).pipe(
    Effect.asSome,
    Effect.catchTag("SignedOut", () => forgetDevice().pipe(Effect.as(Option.none()))),
    Effect.mapError((e) => (e._tag === "IoError" ? e : said(e))),
  );
  return Option.map(known, (value) => ({ device: device.value, me: value }));
});
/** The same, with a key that still counts. After 12 hours the passkey is asked again, and nothing is typed. */
const signedIn = Effect.fn("naive/sign-up.signedIn")(function* (platform: string) {
  const known = yield* stored(platform);
  if (Option.isNone(known) || Date.parse(known.value.device.approved.statement.until) > nowMs() + 60_000) return known;
  const old = known.value.device, { say } = yield* PersonsTerminal;
  yield* say("Your passkey let this computer in for 12 hours, and they are over.");
  const device = yield* letIn(platform, (made) => Effect.flatMap(PlatformClient, (c) => c.me.device({ payload: made })).pipe(Effect.mapError(said))).pipe(withSession(old));
  // The new sign-in stands by itself. One that could not be ended now ends by its own date.
  yield* Effect.flatMap(PlatformClient, (c) => c.me.signOut({ payload: { scope: "here" } })).pipe(withSession(old), Effect.ignore);
  return Option.some({ device, me: known.value.me });
});
const mustBeSignedIn = Effect.fnUntraced(function* () {
  const known = yield* signedIn(yield* platformUrl());
  if (Option.isNone(known)) return yield* refusal("sign-in", "you are not signed in here.", "Run naive sign-in.");
  const { device, me: { account, space } } = known.value;
  return { device, account, space };
});

/** Asks until an answer holds, and says what is wrong with one that does not. */
const asksUntil = Effect.fnUntraced(function* <A>(question: string, otherwise: string | undefined, read: (typed: string) => A | null, wrong: string) {
  const { ask, say } = yield* PersonsTerminal;
  while (true) {
    const value = read(yield* ask(question, otherwise));
    if (value !== null) return value;
    yield* say(`${wrong[0]!.toUpperCase()}${wrong.slice(1)}.`);
  }
});
const askFact = (key: FactKey) => asksUntil(FACTS[key].ask, key === "time_zone" ? systemZone() : undefined, (typed) => {
  const value = key === "country" ? typed.toUpperCase() : typed;
  return Schema.is(FACTS[key].value)(value) ? value : null;
}, FACTS[key].refusal);
/** Where a person's records are kept. It is asked once, because a box never moves. */
const askRegion = () => asksUntil<Region>("Where should Naive keep your records, eu or us? This cannot be changed later.", /^(America|US|Canada)\//.test(systemZone()) ? "us" : "eu", (typed) => REGIONS.find((r) => r === typed.toLowerCase()) ?? null, "type eu or us");

/** The person's own space, founded by an act this device signs. A founding that was cut short goes on under the same id. */
const ownSpace = Effect.fn("naive/sign-up.ownSpace")(function* (device: Device, known: Me) {
  if (known.space?.state === "active") return { hand: handOf(device, known.space.person), box: known.space.box };
  const { say } = yield* PersonsTerminal;
  const { box, person }: Pick<Space, "box" | "person"> = known.space ?? { box: newBoxId(yield* askRegion()), person: newPersonId() }, hand = handOf(device, person);
  // "stale" says that the box is there: an earlier try founded it, and only the platform's list was behind.
  yield* sends(hand, box, foundSpace(box, hand.by, device.approved, nowIso()), "found").pipe(Effect.catchTag("Refused", (e) => (e.rule === "stale" ? Effect.void : Effect.fail(e))));
  yield* say("Your own space on Naive is made.");
  return { hand, box };
});

type Organization = { readonly box: string; readonly name: string };
const Ventures = Schema.Struct({ ventures: Schema.optionalKey(Schema.Array(Schema.Struct({ venture: Schema.String, role: Schema.String, since: Schema.String }))) });
const venturesOf = (own: Readonly<Record<string, unknown>>) => Option.getOrElse(Schema.decodeUnknownOption(Ventures)(own), () => ({ ventures: undefined })).ventures ?? [];
/** The person's organizations, as their own space lists them. No organization's box names another, or this list. */
const organizations = Effect.fn("naive/sign-up.organizations")(function* (hand: Hand, box: string) {
  const own = yield* recordOf(hand, box, "workspace-founder", hand.by.person), ventures = venturesOf(Option.getOrUndefined(own)?.value ?? {});
  const found = yield* Effect.forEach(ventures, ({ venture }) => recordOf(hand, venture, "venture", venture).pipe(Effect.map((r) => ({ box: venture, name: Option.map(r, ({ value }) => String(value["name"])) }))));
  return { founded: found.flatMap((o): Organization[] => (Option.isSome(o.name) ? [{ box: o.box, name: o.name.value }] : [])), unfinished: found.filter((o) => Option.isNone(o.name)).map((o) => o.box) };
});

/** Asks for what the person's boxes do not have yet, and writes each answer before the next question. */
const finishProfile = Effect.fn("naive/sign-up.finishProfile")(function* (device: Device, known: Me) {
  const { hand, box } = yield* ownSpace(device, known), { person } = hand.by;
  const facts: Record<string, unknown> = { ...Option.getOrUndefined(yield* recordOf(hand, box, "founder-private", person))?.value };
  for (const key of FACT_KEYS) {
    if (facts[key] !== undefined) continue;
    facts[key] = yield* askFact(key);
    yield* changes(hand, box, "founder-private", person, () => ({ private: true, id: person, [key]: facts[key] }));
  }
  const { founded: [first], unfinished: [begun] } = yield* organizations(hand, box);
  if (first !== undefined) return { hand, box, facts, organization: first };
  const name = yield* asksUntil("What is your organization called?", undefined, (typed) => (Schema.is(OrganizationName)(typed) ? typed : null), "a name is not empty, and at most 200 letters");
  // Its id goes into the person's own list first, so one that is founded is never lost to them.
  const at = nowIso(), organization = begun ?? newBoxId(regionOf(box) ?? "eu");
  if (begun === undefined) yield* changes(hand, box, "workspace-founder", person, (own) => ({ ventures: [...venturesOf(own), { venture: organization, role: "founder", since: at.slice(0, 10) }] }));
  yield* sends(hand, organization, foundBusiness(organization, hand.by, device.approved, { name, country: String(facts["country"]), founder: String(facts["name"]) }, at), "found");
  return { hand, box, facts, organization: { box: organization, name } };
});

export const signUp = Effect.fn("naive/sign-up")(function* (): Effect.fn.Return<void, NaiveError, Needs> {
  const platform = yield* platformUrl(), { say } = yield* PersonsTerminal, known = yield* signedIn(platform);
  let device: Device;
  if (Option.isSome(known)) {
    device = known.value.device;
    yield* say("You are signed in here already.");
  } else {
    device = yield* letIn(platform, proveMailbox).pipe(Effect.provide(clientLayer(platform, undefined)));
    yield* say("You are signed in.");
  }
  const { facts, organization } = yield* finishProfile(device, yield* me(device).pipe(Effect.mapError(said)));
  yield* say("");
  yield* say(`Welcome, ${String(facts["name"])}. ${organization.name} is ready.`);
  yield* say(`To connect an assistant, give it this address: ${platform}/mcp. Nothing is typed again: it asks for your passkey.`);
});

export const whoami = Effect.fn("naive/whoami")(function* (): Effect.fn.Return<void, NaiveError, Needs> {
  const { say } = yield* PersonsTerminal, { device, account, space } = yield* mustBeSignedIn();
  yield* say(`Account ${account}`);
  const goOn = "Your sign-up is not finished: run naive sign-up to go on.";
  if (space === null) return yield* say(goOn);
  const hand = handOf(device, space.person), facts = Option.getOrUndefined(yield* recordOf(hand, space.box, "founder-private", space.person))?.value ?? {}, { founded } = yield* organizations(hand, space.box);
  const told = FACT_KEYS.flatMap((key) => (facts[key] === undefined ? [] : [String(facts[key])]));
  if (told.length > 0) yield* say(`${told.join(", ")} (your own space, ${space.box})`);
  for (const { name, box } of founded) yield* say(`${name} (${box})`);
  if (told.length < FACT_KEYS.length || founded.length === 0) yield* say(goOn);
});

export const records = Effect.fn("naive/records")(function* (args: readonly string[]): Effect.fn.Return<void, NaiveError, Needs> {
  const at = args.indexOf("--in"), named = at === -1 ? undefined : args[at + 1], [type, id] = args.filter((_, i) => at === -1 || (i !== at && i !== at + 1));
  if (type === undefined || (at !== -1 && named === undefined)) return yield* refusal("usage", "say which records.", "naive records <type> [<id>] [--in <box>], such as naive records founder-private");
  const { say } = yield* PersonsTerminal, { device, space } = yield* mustBeSignedIn();
  if (space === null) return yield* refusal("sign-up", "you have no space yet.", "Run naive sign-up to go on.");
  yield* say(JSON.stringify(yield* reads(handOf(device, space.person), named ?? space.box, type, id), null, 2));
});

export const signOut = Effect.fn("naive/sign-out")(function* (scope: SignOutScope): Effect.fn.Return<void, NaiveError, Needs> {
  const { say } = yield* PersonsTerminal, known = yield* stored(yield* platformUrl());
  if (Option.isNone(known)) return yield* say("You are not signed in here.");
  const { device, me: { space } } = known.value, { until } = device.approved.statement;
  // The keys go first, because ending them takes a session. A key no box could be told of still ends by its own date.
  if (space?.state === "active" && Date.parse(until) > nowMs()) {
    const hand = handOf(device, space.person);
    yield* Effect.gen(function* () {
      const { founded } = yield* organizations(hand, space.box);
      yield* Effect.forEach([...founded.map((o) => o.box), space.box], (box) => endsKeys(hand, box, scope), { discard: true });
    }).pipe(Effect.catch(() => say(`Not every box could be told. A key it was not told of ends by itself, within 12 hours of its touch${scope === "here" ? `: this one at ${localDateTime(until).slice(11, 16)}` : ""}.`)));
  }
  // The platform is told before the file goes: a session forgotten only here would still open the account for whoever copied it.
  yield* Effect.flatMap(PlatformClient, (c) => c.me.signOut({ payload: { scope } })).pipe(withSession(device), Effect.catchTag("SignedOut", () => Effect.void), Effect.mapError(said));
  yield* forgetDevice();
  yield* say(scope === "here" ? "Signed out here." : "Signed out everywhere, assistants too.");
});

export const COMMANDS: Readonly<Record<string, (args: readonly string[]) => Effect.Effect<unknown, NaiveError, Needs>>> = {
  "sign-up": () => signUp(),
  "sign-in": () => signUp(),
  whoami: () => whoami(),
  records,
  "sign-out": (args) => signOut(args.includes("--everywhere") ? "everywhere" : "here"),
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const [command = "sign-up", ...args] = process.argv.slice(2);
  await runMain(Effect.scoped((COMMANDS[command] ?? COMMANDS["sign-up"]!)(args).pipe(Effect.provide(NodeTerminal), Effect.provide(FetchHttpClient.layer))));
}
