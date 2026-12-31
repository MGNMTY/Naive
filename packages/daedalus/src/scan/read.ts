// Reads what a scanner reported. Both scanners write SARIF 2.1.0 (EE-730), and this takes from it only the rule that
// matched, the file, the line and, when asked, the words. A scanner for keys is never asked for its words, because they
// could hold the key.
import { Option, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";

const Log = Schema.fromJsonString(Schema.Struct({
  version: Schema.Literal("2.1.0"),
  runs: Schema.Array(Schema.Struct({
    results: Schema.optional(Schema.Array(Schema.Struct({
      ruleId: Schema.String,
      message: Schema.Struct({ text: Schema.String }),
      locations: Schema.Array(Schema.Struct({
        physicalLocation: Schema.Struct({
          artifactLocation: Schema.Struct({ uri: Schema.String }),
          region: Schema.optional(Schema.Struct({ startLine: Schema.optional(Schema.Number) })),
        }),
      })),
    }))),
  })),
}));

export interface Seen {
  readonly rule: string;
  /** The file, as a path inside the repository. */
  readonly file: string;
  readonly line?: number;
  readonly words: string;
}

/** A SARIF address as a path inside `root`: without a scheme, the root or a leading `./`, and decoded. Pure. */
export const pathIn = (root: string, uri: string): string => {
  const path = decodeURIComponent(uri.replace(/^file:\/\//, ""));
  const top = root.replace(/\/*$/, "/");
  return (path.startsWith(top) ? path.slice(top.length) : path).replace(/^\.\//, "");
};

/** Every result of a scanner's log, in its order, or a CannotRun when the text is not such a log. Pure. */
export const seenIn = (scanner: string, root: string, text: string): readonly Seen[] | CannotRun =>
  Option.match(Schema.decodeUnknownOption(Log)(text), {
    onNone: () => new CannotRun({ message: `${scanner} did not write a SARIF 2.1.0 log, so nothing is known of what it found` }),
    onSome: (log) => log.runs.flatMap((run) => (run.results ?? []).flatMap((r) => r.locations.slice(0, 1).map(({ physicalLocation: at }): Seen => ({
      rule: r.ruleId, file: pathIn(root, at.artifactLocation.uri), words: r.message.text,
      ...(at.region?.startLine === undefined || at.region.startLine < 1 ? {} : { line: at.region.startLine }),
    })))),
  });
