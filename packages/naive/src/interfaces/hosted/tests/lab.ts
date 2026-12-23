// What a test may do to the hosted platform: send it requests as anyone on the network does, and cut off what it stands on.
// Two labs fill it: node-lab.ts, in this process, and run-workerd.ts, in Cloudflare's own runtime.
import { newKeyPair } from "../../../core/signing.ts";
import { type Asked, foundBusiness, foundSpace, newBoxId, newPersonId, readHeaders, signedAct, type Signer } from "../acts.ts";
import type { Envelope } from "../../../../../kernel/src/ports/timeline.ts";

export interface Told { readonly id: string; readonly value: Readonly<Record<string, string>>; readonly version: string; readonly line: { readonly seq: number }; readonly seen: number }
/** Every part an answer may have. A test reads the ones it expects, and one that is not there is undefined and fails it. */
export interface Body {
  readonly refused: string; readonly message: string; readonly waits: boolean;
  readonly receipt: { readonly box: string; readonly seq: number; readonly recordedAt: string; readonly hash: string; readonly outcome: { readonly _tag: string } };
  readonly record: Told; readonly records: readonly Told[];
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
  readonly control: (box: string, what: Control) => Promise<void>;
  readonly stored: (box: string) => Promise<Stored>;
  /** Stops the whole runtime and starts it over what it stored. */
  readonly restart: () => Promise<void>;
}

export const signer = (person = newPersonId()): Signer => ({ person, ...newKeyPair() });
export const now = (): string => new Date().toISOString();
/** A person as the platform meets them: the account their browser is signed in with, and what they send. All of it is invented. */
export const visitor = (lab: Lab, account = "account-1") => {
  const headers = { "x-lab-account": account };
  return {
    act: (box: string, act: Envelope) => lab.send("POST", `/b/${box}/acts`, headers, JSON.stringify(act)),
    raw: (box: string, body: string) => lab.send("POST", `/b/${box}/acts`, headers, body),
    read: (box: string, path: string, by: Signer, at = now()) => lab.send("GET", `/b/${box}/${path}`, { ...headers, ...readHeaders(box, path, by, at) }),
    unnamed: (box: string, path: string) => lab.send("GET", `/b/${box}/${path}`, headers),
  };
};
export type Visitor = ReturnType<typeof visitor>;

export const INES = { handle: "ines", name: "Ines Quintela", country: "PT", time_zone: "Europe/Lisbon" };
export const LANTERN = { name: "Lantern Orchard", country: "PT", founder: "Ines Quintela" };
export const spaceOf = async (who: Visitor, by: Signer, about = INES) => {
  const box = newBoxId("eu"), act = foundSpace(box, by, about, now()), answer = await who.act(box, act);
  return { box, act, answer };
};
export const businessOf = async (who: Visitor, by: Signer, about = LANTERN, region: "eu" | "us" = "eu") => {
  const box = newBoxId(region), act = foundBusiness(box, by, about, now()), answer = await who.act(box, act);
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
