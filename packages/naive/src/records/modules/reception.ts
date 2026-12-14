// The reception record type (reception.schema.json): every signal a recipe heard for one record, as of one render.
import { Schema } from "effect";
import { address, nonEmpty, nonNeg, pat, sha, time, when } from "./lib.ts";

const validTime = pat("^[0-9]{4}-[0-9]{2}-[0-9]{2}(T[0-9]{2}:[0-9]{2}:[0-9]{2}(\\.[0-9]+)?Z)?$").annotate({
  identifier: "valid_time",
  description: "Valid time: when the thing happened, a date or a UTC timestamp. Projections fold signals in (time, id) order",
});
const transactionTime = pat("^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\\.[0-9]+)?Z$").annotate({
  identifier: "transaction_time",
  description: "Transaction time: when the producer recorded it, a UTC timestamp",
});
const share = (description: string) => Schema.NullOr(Schema.Finite.check(Schema.isBetween({ minimum: 0, maximum: 1 }))).annotate({ description });

const Reception = Schema.Struct({
  signal: address,
  kind: Schema.Literals(["salient", "noise"]).annotate({ description: "salient: the record depends on the signal. noise: the recipe makes a byte-identical record without it" }),
  fields: Schema.optionalKey(Schema.Array(Schema.String).annotate({ description: "On a salient reception, the record fields the signal fed" })),
  failed: Schema.optionalKey(Schema.Array(Schema.Struct({
    predicate: Schema.optionalKey(Schema.String.annotate({ description: "The test that failed, when the recipe names one (a listener predicate's id, a knob)" })),
    why: nonEmpty,
  })).check(Schema.isMinLength(1)).annotate({ description: "On a noise reception, every reason the recipe gave" })),
  probe: Schema.optionalKey(Schema.Struct({
    rate: Schema.Finite.check(Schema.isBetween({ minimum: 0, maximum: 1, exclusiveMinimum: true })).annotate({
      description: "The probe rate it was drawn at (research.probe_rate in naive.config.json), which is the chance it was surfaced",
    }),
  }).annotate({
    description: "On a noise reception only: the signal was surfaced to a person anyway, drawn deterministically from the record's path and the signal's id below the probe rate, so its outcome can score a recipe that would surface it, weighted by one over the rate (packages/naive/src/engine/recipes/probes.ts)",
  })),
  time: validTime.annotateKey({ description: "The signal's valid time" }),
  observed: transactionTime.annotateKey({ description: "The signal's transaction time" }),
  withdrawn_at: Schema.NullOr(time).annotate({ description: "When a later signal retracting or superseding it was observed, as known at the render; null while it stands" }),
  factors: Schema.Struct({
    lag: Schema.Finite.annotate({ description: "Seconds from valid time to transaction time" }),
    age: nonNeg.annotate({ description: "Seconds from the signal's transaction time to the render" }),
    producer_confirmed: share("The share of the producer's earlier signals a second producer or a person confirmed, or null with none settled yet"),
    producer_withdrawn: share("The share of the producer's earlier signals later retracted or superseded, or null with none settled yet"),
    uptake: share("How often a person acted on what this record surfaced: of the record's versions written before the render, the share a person acted on before the next version, read from the provenance log (a person's line on another file whose derived_from names the record), or null with no earlier version. The traces of the runs behind a decision are not read (not built)"),
  }).annotate({ description: "Bitemporal factors the engine computes as of the render. Recipes read them and cannot define them" }),
  hindsight: Schema.optionalKey(Schema.Struct({
    label: Schema.Literals(["helpful", "inert", "harmful"]),
    recipe: sha.annotateKey({ description: "The recipe the comparison ran with" }),
    at: time,
    loss_with: Schema.optionalKey(nonNeg),
    loss_without: Schema.optionalKey(nonNeg),
  }).annotate({ description: "Set by a signal pull once the render's as-of point plus the record type's horizon has passed: the loss without the signal against the loss with it, each against the settled record at that point" })),
}).check(
  when({ eq: { kind: "noise" } }, { require: ["failed"], forbid: ["fields"] }, "A noise reception says why it failed and fed no field; a salient one has no failure and no probe", { forbid: ["failed", "probe"] }),
).annotate({ identifier: "reception" });

export const ReceptionFile = Schema.Struct({
  $schema: Schema.optionalKey(Schema.String),
  record: pat("^(?!/)(?!.*\\.\\./)[^#]+\\.json$").annotate({ description: "The record these receptions are for, as a logical path in the venture" }),
  recipe: sha.annotateKey({ description: "sha256 of the recipe source that rendered the record" }),
  as_of: time.annotateKey({ description: "The transaction time of the render: every signal observed at or before it was heard" }),
  receptions: Schema.Array(Reception).annotate({ description: "One per heard signal, in (time, id) order, none twice" }),
}).annotate({
  title: "Receptions",
  description: "Every signal a recipe heard for one record, at <record>.reception.json beside it (competitors/acme/signals.reception.json beside competitors/acme/signals.json), as of one render. Only the projector writes it. Each heard signal is salient or noise for this record (a noise reception the venture probed is marked with its rate), with its bitemporal stamps and the factors the engine computed, and later a hindsight label. Noise has a checked meaning: the recipe makes a byte-identical record without the signal. A signal heard by two recipes has a reception in each one's file, so it can be salient for one record and noise for another. The signal pull writes it beside each record a live recipe renders (build plan item 9).",
});
export type ReceptionFile = typeof ReceptionFile.Type;
