// The two kinds of box the hosted platform keeps, what each may hold, and under whose key each record is. Pure.
//
// A person has a space of their own, apart from every organization's box: who they are, and nothing any organization
// can read. An organization's box holds the business. Both are founded, written and read by the same code.
import FounderSchema from "../../records/founder.schema.json" with { type: "json" };
import FounderPrivateSchema from "../../records/founder-private.schema.json" with { type: "json" };
import SigningKeySchema from "../../records/signing-key.schema.json" with { type: "json" };
import VentureSchema from "../../records/venture.schema.json" with { type: "json" };
import WorkspaceFounderSchema from "../../records/workspace-founder.schema.json" with { type: "json" };
import type { RecordHandle } from "../../records/record-type.ts";
import { FounderPrivate } from "../../records/types/founder-private.record.ts";
import { Founder } from "../../records/types/founder.record.ts";
import { SigningKey } from "../../records/types/signing-key.record.ts";
import { Venture } from "../../records/types/venture.record.ts";
import { WorkspaceFounder } from "../../records/types/workspace-founder.record.ts";
import type { Schema } from "../../records/validate.ts";
import { notFacts, notName } from "../sign-up/facts.ts";

export const REGIONS = ["eu", "us"] as const;
export type Region = typeof REGIONS[number];
const BOX = /^(eu|us)-[a-z0-9]{12,40}$/;
/** The region in a box's id, which was picked when it was founded and never changes, or null when this is no box's id. */
export const regionOf = (box: string): Region | null => {
  const found = BOX.exec(box)?.[1];
  return REGIONS.find((r) => r === found) ?? null;
};

/** The object that knows which boxes there are (platform.ts). It is no box, and its name is no box's id. */
export const PLATFORM = "platform";
export const PLATFORM_REGION: Region = "eu";

/** The key of a box for what is about no person. */
export const BUSINESS_KEY = "business";
export const personKey = (person: string): string => `person/${person}`;

export interface HostedType {
  readonly type: RecordHandle;
  readonly schema: Schema;
  /** The person a record of this id is about, or null when it is about none. Their key closes it when they are erased. */
  readonly about: (id: string) => string | null;
  /** Whether a record of this type is what brings its person into the box, and so has their key made. */
  readonly introduces: boolean;
  /** Why a value its schema allows is not one, in a person's words, or null when it is. */
  readonly wrong?: (value: Readonly<Record<string, unknown>>) => string | null;
}
/** A schema as the validator reads one: the type of an imported JSON file is narrower than JSON's. */
const schema = (file: object): Schema => JSON.parse(JSON.stringify(file));
/** Whose record it is: the id of each record about a person is theirs. */
const person = (id: string): string => id, nobody = (): null => null;
const SIGNING_KEY: HostedType = { type: SigningKey, schema: schema(SigningKeySchema), about: nobody, introduces: false };

export interface BoxKind {
  readonly kind: "space" | "business";
  /** The record that is the box: whoever founds it writes this one, under the id worked out here. */
  readonly root: { readonly type: RecordHandle; readonly id: (box: string, founder: string) => string };
  /** The record of each person who is in it. */
  readonly member: RecordHandle;
  readonly types: readonly HostedType[];
}
export const SPACE: BoxKind = {
  kind: "space",
  root: { type: WorkspaceFounder, id: (_box, founder) => founder },
  member: WorkspaceFounder,
  types: [
    { type: WorkspaceFounder, schema: schema(WorkspaceFounderSchema), about: person, introduces: true },
    { type: FounderPrivate, schema: schema(FounderPrivateSchema), about: person, introduces: false, wrong: notFacts },
    SIGNING_KEY,
  ],
};
export const BUSINESS: BoxKind = {
  kind: "business",
  // Ids are in the open on every line, so the business's record is under the box's made-up id and never under its name.
  root: { type: Venture, id: (box) => box },
  member: Founder,
  types: [
    { type: Venture, schema: schema(VentureSchema), about: nobody, introduces: false, wrong: notName },
    { type: Founder, schema: schema(FounderSchema), about: person, introduces: true, wrong: notName },
    SIGNING_KEY,
  ],
};
export const KINDS: readonly BoxKind[] = [SPACE, BUSINESS];
/** The schemas a type above refers to. */
export const SCHEMAS: ReadonlyMap<string, Schema> = new Map(KINDS.flatMap((k) => k.types.map((t) => [t.type.schema, t.schema] as const)));
