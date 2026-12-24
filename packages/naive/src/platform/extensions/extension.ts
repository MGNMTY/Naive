// The extension SDK (EE-353, A5 section 6, D14): what one extension declares, as Effect Schema, and the one way an
// extension's kinds and words reach a business's registry. An extension is reviewed code bundled into the Naive platform's build; a person
// switches it on per box (packages/naive/src/engine/kinds/extension-install.ts), and the door admits its events only
// while that install is enabled (packages/naive/src/platform/graph/admit.ts).
//
//   Extension.make({ id: "sample", version: "1.0.0", ... })   the definition decoded, or a thrown parse issue
//   qualify("sample", "ticket")                                "sample:ticket"
//   extensionOf("sample:ticket")                               "sample"; a core id gives null
//   productOf(extension)                                       what the registry of a business that enables it takes
//
// Everything an extension adds is named `<extension>:<id>`, so it can never collide with the core or another
// extension. A node id is `<kind>/<key>` and keys hold "/", so the separator is ":", which no core id holds.
// The rules a definition is held to when the platform is built, E1 to E4, are rules.ts beside this one.

import { Schema } from "effect";
import type { AnyKind, Product } from "../../../../kernel/src/registry/kind-registry.ts";
import { Word } from "../../../../kernel/src/vocabulary/word.ts";
import type {} from "../graph/naive-words.ts";

/** The separator of a namespaced id: `<extension>:<id>`. */
export const SEP = ":";
const NAME = /^[a-z][a-z0-9-]*$/;
const QUALIFIED = /^[a-z][a-z0-9-]*:[a-z][a-z0-9-]*$/;
/** Semantic Versioning 2.0.0, without build metadata. */
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9A-Za-z.-]+)?$/;
/** A platform range: a lower bound, and an upper bound when there is one, `>=0.6.0` or `>=0.6.0 <1.0.0`. */
const RANGE = /^>=\d+\.\d+\.\d+( <\d+\.\d+\.\d+)?$/;

/** Whether a value has the shape of a kind: an id, a source and a states table. The machine's rules do the rest. */
const isKind = (u: unknown): u is AnyKind => {
  if (u === null || typeof u !== "object") return false;
  const k = u as Record<string, unknown>;
  return typeof k["id"] === "string" && (k["source"] === "events" || k["source"] === "edges") && k["states"] !== null && typeof k["states"] === "object";
};

export const ExtensionId = Schema.String.check(Schema.isPattern(NAME));
export const QualifiedId = Schema.String.check(Schema.isPattern(QUALIFIED));
export const Version = Schema.String.check(Schema.isPattern(SEMVER));
export const PlatformRange = Schema.String.check(Schema.isPattern(RANGE));
export const Kind = Schema.declare<AnyKind>(isKind, { title: "Kind" });

/** How the nodes of one kind move when a version drops a state: from the version that had it, each dropped state to its new one. */
export const Migration = Schema.Struct({
  kind: QualifiedId,
  from: Version,
  states: Schema.Record(Schema.String, Schema.String),
});
export type Migration = typeof Migration.Type;

/** What an extension declares (A5 section 6). Every id it adds is `<extension>:<id>`; rule E1 holds them to it. */
export const Definition = Schema.Struct({
  id: ExtensionId,
  version: Version,
  /** The Naive platform versions it runs on. */
  platform: PlatformRange,
  /** The APQC elements whose code it carries, by PCF id. */
  realizes: Schema.Array(Schema.String),
  /** The words its kinds use that are neither the kernel's nor another product's, each `<extension>:<word>` (EE-498). */
  words: Schema.optionalKey(Schema.Array(Word)),
  kinds: Schema.Array(Kind),
  recordTypes: Schema.Array(QualifiedId),
  checks: Schema.Array(QualifiedId),
  programs: Schema.Array(QualifiedId),
  /** The connector needs it declares, as capability clusters. */
  connectors: Schema.Array(QualifiedId),
  variationPoints: Schema.Array(QualifiedId),
  migrations: Schema.Array(Migration),
});
export type Extension = typeof Definition.Type;

/** `<extension>:<id>`. */
export const qualify = (extension: string, id: string): string => `${extension}${SEP}${id}`;

/** The extension a namespaced id belongs to, or null for a core id. */
export const extensionOf = (id: string): string | null => {
  const at = id.indexOf(SEP);
  return at > 0 ? id.slice(0, at) : null;
};

/** What a namespaced id names. Ids collide only with ids that name the same sort of thing. */
export type IdOf = "kind" | "recordType" | "check" | "program" | "connector" | "variationPoint";

/** Every id an extension adds with what it names, kinds first, in declaration order. */
export const idsOf = (x: Extension): readonly { readonly of: IdOf; readonly id: string }[] => [
  ...x.kinds.map((k) => ({ of: "kind" as const, id: k.id as string })),
  ...x.recordTypes.map((id) => ({ of: "recordType" as const, id })),
  ...x.checks.map((id) => ({ of: "check" as const, id })),
  ...x.programs.map((id) => ({ of: "program" as const, id })),
  ...x.connectors.map((id) => ({ of: "connector" as const, id })),
  ...x.variationPoints.map((id) => ({ of: "variationPoint" as const, id })),
];

const decode = Schema.decodeUnknownSync(Definition);

export const Extension = {
  /** The definition decoded. A definition that does not decode is a bug in bundled code, found when it is imported. */
  make: (input: unknown): Extension => decode(input),
};

/** The extension as one product of an executable model. `KindRegistry.layer` refuses a kind or a word it cannot hold. */
export const productOf = (x: Extension): Product => ({ product: x.id, words: x.words ?? [], kinds: x.kinds });
