// What a test may do to the hosted platform: send it requests as anyone on the network does, and cut off what it stands on.
// Two labs fill it: node-lab.ts, in this process, and run-workerd.ts, in Cloudflare's own runtime.
import { newKeyPair } from "../../../core/signing.ts";
import { type Approved, type Asked, foundBusiness, foundSpace, newBoxId, newPersonId, readHeaders, signedAct, type Signer } from "../acts.ts";
import type { Envelope } from "../../../../../kernel/src/ports/timeline.ts";
import { actsStatement } from "../approval.ts";
import { type Passkey, softPasskey } from "./passkey.ts";

export interface Told { readonly id: string; readonly value: Readonly<Record<string, string>>; readonly version: string; readonly line: { readonly seq: number }; readonly seen: number }
/** Every part an answer may have. A test reads the ones it expects, and one that is not there is undefined and fails it. */
export interface Body {
  readonly refused: string; readonly message: string; readonly waits: boolean;
  readonly receipt: { readonly box: string; readonly seq: number; readonly recordedAt: string; readonly hash: string; readonly outcome: { readonly _tag: string } };
  readonly record: Told; readonly records: readonly Told[];
  readonly space: { readonly box: string; readonly person: string; readonly state: string } | null;
}
export interface Answered { readonly status: number; readonly body: Body }
export type Control =
  | { readonly end: true }
  /** End the object at the nth step of its next request: before a transaction, a call to R2 or one to the key store. */
  | { readonly endAt: number }
  | { readonly r2: "up" | "down" }
  /** `silent` answers that no key exists, as Workers KV may for a minute after one was written. */
  | { readonly kv: "up" | "down" | "silent" }
  /** The object's database is lost, its alarm too. */
  | { readonly empty: true };
/** All that is stored for one box, and how many lives and steps its object had. */
export interface Stored {
  readonly life: string;
  /** The steps left before the object ends, or null when it was not asked to or did. */
  readonly endAt: number | null;
  readonly alarm: boolean;
  readonly tables: Readonly<Record<string, readonly Readonly<Record<string, unknown>>[]>>;
  readonly objects: Readonly<Record<string, string>>;
  readonly keys: Readonly<Record<string, string>>;
}
export interface Lab {
  readonly send: (method: string, path: string, headers: Readonly<Record<string, string>>, body?: string) => Promise<Answered>;
  /** Puts a request before an object itself, as a front that lies about who asks could. */
  readonly behind: (object: string, method: string, path: string, headers: Readonly<Record<string, string>>, body?: string) => Promise<Answered>;
  readonly control: (box: string, what: Control) => Promise<void>;
  readonly stored: (box: string) => Promise<Stored>;
  /** Stops the whole runtime and starts it over what it stored. */
  readonly restart: () => Promise<void>;
}

/** A person at one of their devices: the key it made, their passkey, and the passkey's yes to that key. */
export interface Device extends Signer { readonly passkey: Passkey; readonly approved: Approved }
export const DEVICE = "Red laptop";
/** A device's key and the yes to it, for as long as asked. */
export const deviceOf = (person: string, passkey: Passkey, { label = DEVICE, from = Date.now(), millis = 12 * 3_600_000 } = {}): Device => {
  const pair = newKeyPair(), statement = { ...actsStatement(pair.publicKey, label, from), until: new Date(from + millis).toISOString() };
  return { person, ...pair, passkey, approved: { passkey: passkey.publicKey, statement, assertion: passkey.touched(statement) } };
};
export const signer = (person = newPersonId(), passkey = softPasskey()): Device => deviceOf(person, passkey);
export const now = (): string => new Date().toISOString();
export const accountOf = (person: string): string => `account-${person}`;
/** People as the platform meets them, each signed in with an account of their own unless one is given. All of it is invented. */
export const visitor = (lab: Lab, account?: string) => {
  const as = (person: string) => ({ "x-lab-account": account ?? accountOf(person) });
  return {
    found: (box: string, act: Envelope) => lab.send("POST", `/b/${box}/found`, as(act.actor), JSON.stringify(act)),
    act: (box: string, act: Envelope) => lab.send("POST", `/b/${box}/acts`, as(act.actor), JSON.stringify(act)),
    raw: (box: string, body: string) => lab.send("POST", `/b/${box}/acts`, as("anyone"), body),
    read: (box: string, path: string, by: Signer, at = now()) => lab.send("GET", `/b/${box}/${path}`, { ...as(by.person), ...readHeaders(box, path, by, at) }),
    unnamed: (box: string, path: string) => lab.send("GET", `/b/${box}/${path}`, as("anyone")),
  };
};
export type Visitor = ReturnType<typeof visitor>;

export const INES = { name: "Ines Quintela", country: "PT", time_zone: "Europe/Lisbon" };
export const LANTERN = { name: "Lantern Orchard", country: "PT", founder: "Ines Quintela" };
const spaces = new Map<string, string>();
/** Founds a person's own space, with nothing in it but them. */
export const emptySpaceOf = async (who: Visitor, by: Device) => {
  const box = newBoxId("eu"), act = foundSpace(box, by, by.approved, now()), answer = await who.found(box, act);
  spaces.set(by.person, box);
  return { box, act, answer };
};
export const facts = (box: string, by: Signer, about: Readonly<Record<string, string>> = INES, seen = 0): Envelope =>
  signedAct(box, by, [{ node: `founder-private/${by.person}`, seen, set: { private: true, id: by.person, ...about } }], now());
export const spaceOf = async (who: Visitor, by: Device, about = INES) => {
  const { box, act, answer } = await emptySpaceOf(who, by), told = await who.act(box, facts(box, by, about));
  if (told.status !== 200) throw new Error(`the facts were not taken: ${JSON.stringify(told.body)}`);
  return { box, act, answer };
};
/** Founds an organization's box, and the founder's own space before their first. */
export const businessOf = async (who: Visitor, by: Device, about = LANTERN, region: "eu" | "us" = "eu") => {
  if (!spaces.has(by.person)) await emptySpaceOf(who, by);
  const box = newBoxId(region), act = foundBusiness(box, by, by.approved, about, now()), answer = await who.found(box, act);
  return { box, act, answer };
};
/** The next change of the business's record, by the sequence it was read at. */
export const renamed = (box: string, by: Signer, name: string, seen: number): Envelope => signedAct(box, by, [{ node: `venture/${box}`, seen, set: { name } }], now());
export const change = (box: string, by: Signer, ...asked: readonly [Asked, ...Asked[]]): Envelope => signedAct(box, by, asked, now());
/** Asks until it is so, for what an alarm does on its own. */
export const until = async <A>(ask: () => Promise<A>, so: (a: A) => boolean, tries = 200): Promise<A> => {
  for (let i = 0; ; i++) {
    const a = await ask();
    if (so(a)) return a;
    if (i === tries) throw new Error(`it never became so: ${JSON.stringify(a).slice(0, 600)}`);
    await new Promise((r) => setTimeout(r, 25));
  }
};
/** How many lines the object holds, and through which it knows them to be in R2. */
export const linesIn = ({ tables }: Stored) => ({ held: tables["line"]?.length ?? 0, shipped: Number(tables["shipped"]?.[0]?.["through"] ?? 0) });
