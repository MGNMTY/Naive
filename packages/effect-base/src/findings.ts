// What a check hands over when it is started with `--findings`: its findings one by one, as one line of JSON on standard
// output. Daedalus's dispatch reads it, so each finding becomes a result of its own in the SARIF log (EE-730).
// The exit status stays the check's verdict: 0 when nothing was found, 1 when something was.
import { Option, Schema } from "effect";

/** The argument that asks a check for its findings as data. */
export const FINDINGS_FLAG = "--findings";

/** One thing a check found: what is wrong, the file it is in as a path inside the repository, and the line. */
export const Found = Schema.Struct({
  message: Schema.String.check(Schema.isMinLength(1)),
  file: Schema.optional(Schema.String),
  line: Schema.optional(Schema.Number),
});
export type Found = typeof Found.Type;

/** The findings, and what the check says of the run as a whole, such as how much it read. */
export const Findings = Schema.Struct({ findings: Schema.Array(Found), says: Schema.optional(Schema.String) });
export type Findings = typeof Findings.Type;

const Line = Schema.fromJsonString(Findings);

/** The one line a check prints. Pure. */
export const findingsLine = (findings: readonly Found[], says?: string): string =>
  Schema.encodeSync(Line)({ findings, ...(says === undefined ? {} : { says }) });

/** Reads what a check printed, or undefined when it is not findings. Pure. */
export const readFindings = (stdout: string): Findings | undefined => Option.getOrUndefined(Schema.decodeUnknownOption(Line)(stdout.trim()));

/** A file named where a finding's words begin, after a rule's name if there is one: `docs/a.md:3: ...` or `present: src/b.ts names ...`. */
const LEADS = /^(?:[a-z][a-z-]*: )?((?:[\w@~.[\]-]+\/)*[\w@~.[\]-]*\.[A-Za-z][A-Za-z0-9]*)(?::([1-9]\d*))?(?![\w/])/;

/** One finding from the line a check says it in. The words stay whole; the file and line are taken from where they begin. Pure. */
export const foundAt = (said: string): Found => {
  const at = LEADS.exec(said);
  return { message: said, ...(at?.[1] === undefined ? {} : { file: at[1] }), ...(at?.[2] === undefined ? {} : { line: Number(at[2]) }) };
};
