// The port to the founder's own space. A person's name, country and time zone and an organization's name are never in
// the accounts database (D13): the Worker hands them to the space of that person, which is apart from every
// organization's. The object that will stand behind this port is not built here; the layer below keeps the facts in
// memory, for the platform on one machine.
import { Context, Data, Effect, Layer } from "effect";
import type { AccountId, FactKey, Facts, Organization } from "../../../naive/src/interfaces/sign-up/contract.ts";

/** The space did not answer. */
export class SpaceUnavailable extends Data.TaggedError("SpaceUnavailable")<{ readonly message: string }> {}

export type Founder = { readonly facts: Facts; readonly organization?: Organization };
export type FounderSpaceShape = {
  /** What this person has said so far. Empty for a person who has said nothing. */
  readonly read: (account: AccountId) => Effect.Effect<Founder, SpaceUnavailable>;
  /** The person states a fact. Stating it again replaces it. */
  readonly state: (account: AccountId, key: FactKey, value: string) => Effect.Effect<void, SpaceUnavailable>;
  /** The person names their first organization. A second call renames it, so a step done twice never makes two. */
  readonly name: (account: AccountId, name: string) => Effect.Effect<void, SpaceUnavailable>;
};
export class FounderSpace extends Context.Service<FounderSpace, FounderSpaceShape>()("hosted/FounderSpace") {}

export type FounderSpaces = Map<AccountId, Founder>;

/** The spaces in memory. They are gone when the process stops. */
export const FounderSpaceInMemory = (spaces: FounderSpaces): Layer.Layer<FounderSpace> => {
  const of = (account: AccountId): Founder => spaces.get(account) ?? { facts: {} };
  return Layer.succeed(FounderSpace, {
    read: (account) => Effect.sync(() => of(account)),
    state: (account, key, value) => Effect.sync(() => void spaces.set(account, { ...of(account), facts: { ...of(account).facts, [key]: value } })),
    name: (account, name) => Effect.sync(() => void spaces.set(account, { ...of(account), organization: { id: of(account).organization?.id ?? crypto.randomUUID(), name } })),
  });
};
