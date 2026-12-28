// Where a SARIF log departs from the JSON schema OASIS publishes for SARIF 2.1.0 (EE-747, EE-734).
// The schema is OASIS's own file, kept unmodified beside this module with its notice. It states the shape of a log
// only. The rules of the standard that a schema cannot state keep their own tests.
import { Ajv } from "ajv";
import addFormats from "ajv-formats";
import schema from "./sarif-schema-2.1.0.json" with { type: "json" };

// The schema is draft-07 and carries keywords Ajv's strict mode does not know, and its patterns are not written for
// the unicode flag, so both are off. Every error is kept, so one run names every place.
const ajv = new Ajv({ strict: false, unicodeRegExp: false, allErrors: true });
addFormats.default(ajv);
const holds = ajv.compile(schema);

/** The places where a value is not a SARIF 2.1.0 log by the schema, each as `<JSON pointer> <what is wrong>`, sorted. Empty when it has the schema's shape. */
export const schemaProblems = (log: unknown): readonly string[] => {
  if (holds(log)) return [];
  return [...new Set((holds.errors ?? []).map((e) => `${e.instancePath} ${e.message ?? e.keyword}`))].sort();
};
