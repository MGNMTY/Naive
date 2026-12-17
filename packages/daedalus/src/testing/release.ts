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
