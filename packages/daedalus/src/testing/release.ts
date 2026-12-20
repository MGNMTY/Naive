// Last-release-only CI (EE-359, EE-478): the canonical Daedalus release pin of every managed repository is
// daedalusVersion in daedalus.manifest.json at the repository root. company/daedalus.json stays as Naive's legacy
// alias until an upgrade pull request migrates it. A release is the tag daedalus-v<version of packages/daedalus>.
import { Schema } from "effect";

/** Canonical manifest pin path (EE-478). */
export const MANIFEST_PIN = "daedalus.manifest.json";
/** Legacy Naive alias pin path (EE-359, EE-478). */
export const PIN = "company/daedalus.json";

const SemverPattern = /^\d+\.\d+\.\d+$/;

export const Pin = Schema.Struct({
  about: Schema.String,
  version: Schema.NullOr(Schema.String.check(Schema.isPattern(SemverPattern))),
});
export type Pin = typeof Pin.Type;

export type ResolvedPin = {
  readonly source: typeof MANIFEST_PIN | typeof PIN | "none";
  readonly version: string | null;
  readonly tag: string | null;
};

/** The release tag of a kit version. Pure. */
export function tagOf(version: string): string {
  return `daedalus-v${version}`;
}

const isRecord = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === "object" && !Array.isArray(v);
const validSemver = (v: unknown): v is string => typeof v === "string" && SemverPattern.test(v);

/**
 * Resolves the Daedalus release pin preferring daedalusVersion in daedalus.manifest.json, falling back to
 * company/daedalus.json only when the manifest omits or nulls daedalusVersion (EE-478). Pure.
 */
export function resolvePinFromObjects(manifestObj: unknown, legacyPinObj: unknown): ResolvedPin {
  if (isRecord(manifestObj) && validSemver(manifestObj.daedalusVersion)) {
    return {
      source: MANIFEST_PIN,
      version: manifestObj.daedalusVersion,
      tag: tagOf(manifestObj.daedalusVersion),
    };
  }
  if (isRecord(legacyPinObj) && validSemver(legacyPinObj.version)) {
    return {
      source: PIN,
      version: legacyPinObj.version,
      tag: tagOf(legacyPinObj.version),
    };
  }
  return { source: "none", version: null, tag: null };
}
