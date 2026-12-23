#!/usr/bin/env node
// Signing up to the Naive platform, and signing in and out, from the command line (EE-363, D13).
//
//   naive sign-up                  your email, a mailed code, your passkey in the browser, then your name, country,
//                                  time zone and your organization's name. Stopped halfway, it goes on where it stopped
//   naive sign-in                  the same command: it asks only for what is missing
//   naive whoami                   who you are and what you run, read from your own space and your organizations
//   naive records <type> [<id>] [--in <box>]
//                                  what one of your boxes holds, your own space unless you name another
//   naive organization rename "<name>" [--in <box>]
//                                  another name for your organization
//   naive passkey list | add | remove <mark>
//                                  the passkeys that open your account. Each change takes a touch of one you have
//   naive sign-out [--everywhere]  end this device's key and session, or those of all your devices, assistants' too
//
// Each of them says what it does with --help, and then does nothing else.
//
// The address typed here is sent to the platform and kept nowhere on this machine: not in the session file, a record or
// a log. The person's answers are not the platform's either: each is an act this device signs, and it goes into the person's
// own space, or their organization's box, where it is encrypted under a key of its own (EE-344).
import { Console, Effect, Option, Redacted, Schema } from "effect";
import { FetchHttpClient, type HttpClient } from "effect/http";
import { CannotRun, type NaiveError, Refused } from "../../core/effect/errors.ts";
import { runMain } from "../../core/effect/run.ts";
import { newKeyPair } from "../../core/signing.ts";
import { localDateTime, nowIso, nowMs, systemZone } from "../../platform/clock.ts";
import { foundBusiness, foundSpace, newBoxId, newPersonId } from "../hosted/acts.ts";
import { type Region, REGIONS, regionOf } from "../hosted/boxes.ts";
import { clientLayer, PlatformClient, platformUrl } from "./client.ts";
import { CODE_TRIES, type Held, markOf, type Me, type Opened, type SignOutScope, SignUpRefused, type Space, type Started, TypedAddress } from "./contract.ts";
import { FACT_KEYS, FACTS, type FactKey, NAME_REFUSAL, OrganizationName } from "./facts.ts";
import { changes, endsKeys, type Hand, handOf, reads, recordOf, sends, tellsPasskeys } from "./in-boxes.ts";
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
  let tries = 0;
  while (true) {
    const typed = yield* ask("The code (or press Enter for a new one):", "");
    if (typed === "") { yield* send; tries = 0; continue; }
    const started = yield* signUp.start({ payload: { address: to, code: Redacted.make(typed), ...made } }).pipe(
      Effect.asSome,
      Effect.catchTag("SignUpRefused", (e: SignUpRefused) => say(++tries % CODE_TRIES === 0 ? `${e.message} That was the third try, so press Enter for a new code.` : e.message).pipe(Effect.as(Option.none()))),
      Effect.mapError(said),
    );
    if (Option.isSome(started)) return started.value;
  }
});

/** A passkey in a person's words. */
const words = ({ added_at, synced }: Held): string => `added ${localDateTime(added_at).slice(0, 16).replace("T", " ")}, kept ${synced ? "in an account that syncs it to your devices" : "on one device or security key"}`;

/** Opens a page, says the code to type there, and waits for what comes of it. A passkey that was made there counts for nothing
 *  until the person at this terminal says that it is theirs. */
const waitsFor = Effect.fn("naive/sign-up.waitsFor")(function* (opened: Opened) {
  const { ask, open, say } = yield* PersonsTerminal, { signUp } = yield* PlatformClient;
  yield* say("The page, for this computer or for your phone:");
  yield* say(opened.page);
  yield* say(`The page asks for this code: ${opened.code}`);
  yield* say("Give the address and the code to nobody. With both, somebody else could answer in your place, and nobody from Naive asks for them.");
  if (!(yield* open(opened.page))) yield* say("No browser opened here, so open that address yourself.");
  yield* say("Waiting for your passkey.");
  while (true) {
    yield* Effect.sleep(`${opened.poll_seconds} seconds`);
    const now = yield* signUp.collect({ payload: { device: opened.device } }).pipe(Effect.mapError(said));
    if (now.state === "waiting") continue;
    if (now.state !== "confirm") return now;
    yield* say("");
    yield* say(`A passkey was made on the page: ${now.passkey.mark}, ${words(now.passkey)}. The page shows the same letters.`);
    const yes = yield* asksUntil("Did you make it yourself, just now? (yes or no)", undefined, (typed) => (/^(y|yes)$/i.test(typed) ? "yes" : /^(n|no)$/i.test(typed) ? "no" : null), "type yes if you made it, or no if you did not, and then it is thrown away");
    yield* signUp.confirm({ payload: { device: opened.device, yes: yes === "yes" } }).pipe(Effect.mapError(said));
    if (yes === "no") return yield* refusal("passkey", "that passkey was thrown away and opens nothing. Somebody else had the address and the code of the page.", "Look at who can see your screen, and run the command again.");
  }
});

/** Makes this device a key, opens the page where the passkey lets it in, waits for the touch, and keeps what comes back. */
const letIn = Effect.fn("naive/sign-up.letIn")(function* <R>(platform: string, starts: (made: NewKey) => Effect.Effect<Started, NaiveError, R>) {
  const { say } = yield* PersonsTerminal, pair = newKeyPair(), started = yield* starts({ key: pair.publicKey, device: deviceLabel() });
  // The passkey is about to approve this. It must be the key made here, and nobody else's.
  if (started.statement.key !== pair.publicKey) return yield* refusal("sign-up", "the platform asked your passkey to approve a key this computer did not make, so nothing was done.");
  yield* say("");
  yield* say(started.first ? "Now add your passkey. It is how you sign in from now on: there is no password." : "This address has an account. Use your passkey to open it: a mailed code alone does not. If you lost it, use your second one if you added one. There is no other way back yet.");
  yield* say(`It lets in ${started.statement.device}, this one, until ${localDateTime(started.statement.until).slice(0, 16).replace("T", " ")}.`);
  const now = yield* waitsFor(started);
  if (now.state !== "signed-in") return yield* refusal("sign-up", "the Naive platform gave an answer this command line does not read, so nothing was kept.");
  const device: Device = { platform, session: now.session, public_key: pair.publicKey, private_key: Redacted.make(pair.privateKeyPem), approved: { statement: started.statement, ...now.approved } };
  yield* storeDevice(device);
  return device;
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
  return Option.some({ device, me: yield* me(device).pipe(Effect.mapError(said)) });
});
const mustBeSignedIn = Effect.fnUntraced(function* () {
  const known = yield* signedIn(yield* platformUrl());
  if (Option.isNone(known)) return yield* refusal("sign-in", "you are not signed in here.", "New to Naive? Run naive sign-up. If you have an account, run naive sign-in.");
  return known.value;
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
  if (known.space?.state === "active") return { hand: handOf(device, known.space.person, known.changes), box: known.space.box };
  const { say } = yield* PersonsTerminal;
  const { box, person }: Pick<Space, "box" | "person"> = known.space ?? { box: newBoxId(yield* askRegion()), person: newPersonId() }, hand = handOf(device, person, known.changes);
  // "stale" says that the box is there: an earlier try founded it, and only the platform's list was behind.
  yield* sends(hand, box, foundSpace(box, hand.by, device.approved, nowIso(), hand.changes), "found").pipe(Effect.catchTag("Refused", (e) => (e.rule === "stale" ? Effect.void : Effect.fail(e))));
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
  return { founded: found.flatMap((o): Organization[] => (Option.isSome(o.name) ? [{ box: o.box, name: o.name.value }] : [])), unfinished: found.filter((o) => Option.isNone(o.name)).map((o) => o.box), boxes: ventures.map((v) => v.venture) };
});

/** Every box of the person hears of the passkeys that were added or removed while it was away. Gives the boxes that did not answer. */
const tellsBoxes = Effect.fn("naive/sign-up.tellsBoxes")(function* (hand: Hand, space: string) {
  if (hand.changes.length === 0) return;
  const { say } = yield* PersonsTerminal, tells = (box: string) => tellsPasskeys(hand, box).pipe(
    Effect.tap((strange) => Effect.forEach(strange, (id) => say(`${box} knows a passkey that is not on your list: ${markOf(id)}. Somebody who had one of your passkeys put it there, and Naive cannot take it out yet. Trust nothing new in that part of your records.`))),
    Effect.as<readonly string[]>([]), Effect.catch(() => Effect.succeed([box])));
  // The person's own space first: it is what says which organizations there are.
  const own = yield* tells(space), { boxes } = yield* organizations(hand, space).pipe(Effect.catch(() => Effect.succeed({ boxes: [] as readonly string[] })));
  const late = [...own, ...(yield* Effect.forEach(boxes, tells)).flat()];
  if (late.length > 0) yield* say(`Not told of your passkeys yet: ${late.join(", ")}. Each naive command you run tries again. Until then that part of your records goes by the passkeys it knew.`);
});

const LATER = "later";
/** Asks for what the person's boxes do not have yet, and writes each answer before the next question. `asked` is whether anything was. */
const finishProfile = Effect.fn("naive/sign-up.finishProfile")(function* (device: Device, known: Me) {
  const { hand, box } = yield* ownSpace(device, known), { person } = hand.by;
  let asked = known.space?.state !== "active";
  const facts: Record<string, unknown> = { ...Option.getOrUndefined(yield* recordOf(hand, box, "founder-private", person))?.value };
  yield* tellsBoxes(hand, box);
  for (const key of FACT_KEYS) {
    if (facts[key] !== undefined) continue;
    facts[key] = yield* askFact(key);
    asked = true;
    yield* changes(hand, box, "founder-private", person, () => ({ private: true, id: person, [key]: facts[key] }));
  }
  const { founded: [first], unfinished: [begun] } = yield* organizations(hand, box);
  if (first !== undefined) return { hand, box, facts, organization: first, asked };
  const name = yield* asksUntil("What is your organization called? (a working name will do, or type later)", undefined, (typed) => (typed.toLowerCase() === LATER ? LATER : Schema.is(OrganizationName)(typed) ? typed : null),
    `${NAME_REFUSAL}. Any name will do for now, your own too: naive organization rename changes it. Or type later: you have your own space and no organization, until you run naive sign-up again`);
  if (name === LATER) return { hand, box, facts, organization: null, asked: true };
  // Its id goes into the person's own list first, so one that is founded is never lost to them.
  const at = nowIso(), organization = begun ?? newBoxId(regionOf(box) ?? "eu");
  if (begun === undefined) yield* changes(hand, box, "workspace-founder", person, (own) => ({ ventures: [...venturesOf(own), { venture: organization, role: "founder", since: at.slice(0, 10) }] }));
  yield* sends(hand, organization, foundBusiness(organization, hand.by, device.approved, { name, country: String(facts["country"]), founder: String(facts["name"]) }, at, hand.changes), "found");
  return { hand, box, facts, organization: { box: organization, name }, asked: true };
});

/** A change of the person's passkeys: the page, the touch, and then every box they are in. */
const changesPasskeys = Effect.fn("naive/sign-up.changesPasskeys")(function* (device: Device, wanted: { readonly does: "adds" } | { readonly does: "removes"; readonly mark: string }) {
  const { say } = yield* PersonsTerminal;
  yield* Effect.gen(function* () {
    const client = yield* PlatformClient, opened = yield* client.me.passkeys({ payload: wanted }).pipe(Effect.mapError(said));
    yield* say("");
    if ((yield* waitsFor(opened)).state !== "changed") return yield* refusal("passkey", "the Naive platform gave an answer this command line does not read. Look at your passkeys with naive passkey list.");
  }).pipe(withSession(device));
  yield* say(wanted.does === "adds" ? "Your new passkey opens your account from now on." : "That passkey is removed. What it let in has ended.");
  const { space, changes: all } = yield* me(device).pipe(Effect.mapError(said));
  if (space?.state === "active") yield* tellsBoxes(handOf(device, space.person, all), space.box);
});

export const signUp = Effect.fn("naive/sign-up")(function* (): Effect.fn.Return<void, NaiveError, Needs> {
  const platform = yield* platformUrl(), { ask, say } = yield* PersonsTerminal, known = yield* signedIn(platform);
  let device: Device;
  if (Option.isSome(known)) {
    device = known.value.device;
    yield* say("You are signed in here already.");
  } else {
    device = yield* letIn(platform, proveMailbox).pipe(Effect.provide(clientLayer(platform, undefined)));
    yield* say("You are signed in.");
  }
  const who = yield* me(device).pipe(Effect.mapError(said)), { facts, organization, asked } = yield* finishProfile(device, who);
  if (asked && who.passkeys.length === 1) {
    yield* say("");
    const typed = yield* ask("Add a second passkey now, on another phone, computer or security key? If you lose the only one you have, you lose this account, because there is no other way back yet. (yes, or Enter to skip)", "");
    // A second passkey that did not come about takes nothing from the sign-up.
    if (/^y(es)?$/i.test(typed)) yield* changesPasskeys(device, { does: "adds" }).pipe(Effect.catchTag("Refused", (e) => say(`${e.message} Your sign-up is done all the same.`)));
    else yield* say("You can add one at any time: naive passkey add.");
  }
  yield* say("");
  yield* say(`Welcome, ${String(facts["name"])}. ${organization === null ? "Your own space is ready. You have no organization yet: run naive sign-up again when you want one." : `${organization.name} is ready.`}`);
  yield* say(`To connect an assistant, give it this address: ${platform}/mcp. Nothing is typed again: it asks for your passkey.`);
});

export const whoami = Effect.fn("naive/whoami")(function* (): Effect.fn.Return<void, NaiveError, Needs> {
  const { say } = yield* PersonsTerminal, { device, me: { account, space, changes: all } } = yield* mustBeSignedIn();
  yield* say(`Account ${account}`);
  const goOn = "Your sign-up is not finished: run naive sign-up to go on.";
  if (space === null) return yield* say(goOn);
  const hand = handOf(device, space.person, all), facts = Option.getOrUndefined(yield* recordOf(hand, space.box, "founder-private", space.person))?.value ?? {};
  yield* tellsBoxes(hand, space.box);
  const { founded, unfinished } = yield* organizations(hand, space.box), told = FACT_KEYS.flatMap((key) => (facts[key] === undefined ? [] : [String(facts[key])]));
  if (told.length > 0) yield* say(`${told.join(", ")} (your own space, ${space.box})`);
  for (const { name, box } of founded) yield* say(`${name} (${box})`);
  if (told.length < FACT_KEYS.length || unfinished.length > 0) yield* say(goOn);
  else if (founded.length === 0) yield* say("You have no organization yet. Run naive sign-up when you know what to call it: a working name will do.");
});

export const records = Effect.fn("naive/records")(function* (args: readonly string[]): Effect.fn.Return<void, NaiveError, Needs> {
  const { named, rest: [type, id] } = inBox(args);
  if (type === undefined || named === null) return yield* refusal("usage", "say which records.", "naive records <type> [<id>] [--in <box>], such as naive records founder-private");
  const { say } = yield* PersonsTerminal, { device, me: { space, changes: all } } = yield* mustBeSignedIn();
  if (space === null) return yield* refusal("sign-up", "you have no space yet.", "Run naive sign-up to go on.");
  yield* say(JSON.stringify(yield* reads(handOf(device, space.person, all), named ?? space.box, type, id), null, 2));
});

/** The box named with --in, null when --in names none, and what else was typed. */
const inBox = (args: readonly string[]): { readonly named: string | null | undefined; readonly rest: readonly string[] } => {
  const at = args.indexOf("--in");
  return at === -1 ? { named: undefined, rest: args } : { named: args[at + 1] ?? null, rest: args.filter((_, i) => i !== at && i !== at + 1) };
};

export const organization = Effect.fn("naive/organization")(function* (args: readonly string[]): Effect.fn.Return<void, NaiveError, Needs> {
  const { named, rest: [does, name, ...more] } = inBox(args);
  if (does !== "rename" || name === undefined || named === null || more.length > 0) return yield* refusal("usage", "say the new name, in quotes when it has spaces.", 'naive organization rename "<name>" [--in <box>]');
  if (!Schema.is(OrganizationName)(name)) return yield* refusal("name", `${NAME_REFUSAL}.`);
  const { say } = yield* PersonsTerminal, { device, me: { space, changes: all } } = yield* mustBeSignedIn();
  if (space === null) return yield* refusal("sign-up", "you have no space yet.", "Run naive sign-up to go on.");
  const hand = handOf(device, space.person, all), { founded } = yield* organizations(hand, space.box), one = named === undefined ? founded.length === 1 ? founded[0] : undefined : founded.find((o) => o.box === named);
  if (one === undefined) return yield* refusal("organization", founded.length === 0 ? "you have no organization yet." : "say which organization.", founded.length === 0 ? "Run naive sign-up to name one." : `Add --in and one of: ${founded.map((o) => `${o.box} (${o.name})`).join(", ")}`);
  yield* changes(hand, one.box, "venture", one.box, () => ({ name }));
  yield* say(`${one.name} is called ${name} now.`);
});

export const passkey = Effect.fn("naive/passkey")(function* (args: readonly string[]): Effect.fn.Return<void, NaiveError, Needs> {
  const [does = "list", mark, ...more] = args, { say } = yield* PersonsTerminal;
  if (more.length > 0 || !["list", "add", "remove"].includes(does) || (does !== "remove" && mark !== undefined)) return yield* refusal("usage", "say list, add, or remove and a mark.", "naive passkey list | add | remove <mark>");
  const { device, me: { passkeys } } = yield* mustBeSignedIn();
  if (does === "add") return yield* changesPasskeys(device, { does: "adds" });
  if (does === "remove" && mark !== undefined) return yield* changesPasskeys(device, { does: "removes", mark });
  for (const p of passkeys) yield* say(`${p.mark}  ${words(p)}${p.here ? " (it let this computer in)" : ""}`);
  if (passkeys.length === 1) yield* say("This is your only one. If you lose it you lose this account, because there is no other way back yet: naive passkey add adds another.");
  if (does === "remove") return yield* refusal("usage", "say which one, by its mark.", "naive passkey remove <mark>");
});

export const signOut = Effect.fn("naive/sign-out")(function* (scope: SignOutScope): Effect.fn.Return<void, NaiveError, Needs> {
  const { say } = yield* PersonsTerminal, known = yield* stored(yield* platformUrl());
  if (Option.isNone(known)) return yield* say("You are not signed in here.");
  const { device, me: { space, changes: all } } = known.value, { until } = device.approved.statement;
  // The keys go first, because ending them takes a session. A key no box could be told of still ends by its own date.
  if (space?.state === "active" && Date.parse(until) > nowMs()) {
    const hand = handOf(device, space.person, all);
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

type Command = { readonly help: string; readonly does: (args: readonly string[]) => Effect.Effect<unknown, NaiveError, Needs> };
/** A command that takes nothing after its name. */
const bare = (name: string, does: () => Effect.Effect<unknown, NaiveError, Needs>) => (args: readonly string[]) => (args.length === 0 ? does() : Effect.fail(refusal("usage", `naive ${name} takes nothing more, and "${args.join(" ")}" was typed. Nothing was done.`, `naive ${name} --help says what it does.`)));
const SIGNS = "Type your email address and the code Naive mails you, and use your passkey in the browser. The first time you add that passkey, and then say your name, your country, your time zone and what your organization is called. A working name will do, or type later. Stopped halfway, it goes on where it stopped.";
export const COMMANDS: Readonly<Record<string, Command>> = {
  "sign-up": { help: `naive sign-up\n\nMakes your account on Naive, or goes on with it. ${SIGNS}`, does: bare("sign-up", signUp) },
  "sign-in": { help: `naive sign-in\n\nOpens your account on this computer. It is the same as naive sign-up, and asks only for what is missing. ${SIGNS}`, does: bare("sign-in", signUp) },
  whoami: { help: "naive whoami\n\nSays who you are and what you run, read from your own space and your organizations.", does: bare("whoami", whoami) },
  records: { help: "naive records <type> [<id>] [--in <box>]\n\nShows what one of your boxes holds: your own space, unless you name another with --in. Such as naive records founder-private.", does: records },
  organization: { help: 'naive organization rename "<name>" [--in <box>]\n\nGives your organization another name. With more than one organization, --in says which.', does: organization },
  passkey: { help: "naive passkey list\nnaive passkey add\nnaive passkey remove <mark>\n\nThe passkeys that open your account. Two are better than one: whoever loses their only one loses the account, because there is no other way back yet. Adding or removing one takes a touch of one you have.", does: passkey },
  "sign-out": { help: "naive sign-out [--everywhere]\n\nSigns you out on this computer, or on every computer and for every assistant.", does: (args) => (args.every((a) => a === "--everywhere") ? signOut(args.length > 0 ? "everywhere" : "here") : bare("sign-out", () => signOut("here"))(args)) },
};
const asksHelp = (args: readonly string[]): boolean => args.some((a) => a === "--help" || a === "-h" || a === "help");

if (import.meta.url === `file://${process.argv[1]}`) {
  const [name = "sign-up", ...args] = process.argv.slice(2), command = COMMANDS[name] ?? COMMANDS["sign-up"]!;
  // Help reads nothing and starts nothing, so it needs no terminal and no platform.
  await runMain(asksHelp(args) || COMMANDS[name] === undefined ? Console.log(command.help) : Effect.scoped(command.does(args).pipe(Effect.provide(NodeTerminal), Effect.provide(FetchHttpClient.layer))));
}
