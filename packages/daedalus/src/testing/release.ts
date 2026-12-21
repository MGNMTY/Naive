// Last-release-only CI (EE-359): our repository pins a released build kit in company/daedalus.json, and CI runs the
// kit at its tag, never the branch under test. A release is the tag daedalus-v<version of packages/daedalus>, cut by
// .github/workflows/daedalus-release.yml on the first push to main that carries a version with no tag yet.
import { Schema } from "effect";

/** Our repository's pin. */
export const PIN = "company/daedalus.json";

export const Pin = Schema.Struct({
  about: Schema.String,
  version: Schema.NullOr(Schema.String.check(Schema.isPattern(/^\d+\.\d+\.\d+$/))),
});
export type Pin = typeof Pin.Type;

/** The release tag of a kit version. Pure. */
export function tagOf(version: string): string {
  return `daedalus-v${version}`;
}

/** Canonical manifest pin path (EE-478). */
export const MANIFEST_PIN = "daedalus.manifest.json";

const SemverPattern = /^\d+\.\d+\.\d+$/;

export type ResolvedPin = {
  readonly source: typeof MANIFEST_PIN | typeof PIN | "none";
  readonly version: string | null;
  readonly tag: string | null;
};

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
