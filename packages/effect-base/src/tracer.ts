// Neutral shared Effect tracer primitives (EE-511).
// Holds the shared span attribute keys and an in-memory tracer for Daedalus ports and unit tests.
import { Exit, Option, Tracer } from "effect";

export const KIND_ATTRIBUTE = "naive.kind";
export const SESSION_ATTRIBUTE = "naive.session";

/** Sets the session of a root span opened with these options. */
export const inSession = (session: string): Record<string, string> => ({ [SESSION_ATTRIBUTE]: session });

/** Sets the trace kind of a span. */
export const asKind = <K extends string>(kind: K): Record<string, string> => ({ [KIND_ATTRIBUTE]: kind });

export type RecordedSpan = {
  readonly name: string;
  readonly traceId: string;
  readonly spanId: string;
  readonly parentSpanId: string | null;
  readonly status: "ok" | "error";
  readonly attributes: Readonly<Record<string, unknown>>;
};

type SpanOptions = Parameters<Tracer.Tracer["span"]>[0];

class RecordingSpan extends Tracer.NativeSpan {
  readonly sink: RecordedSpan[];
  constructor(sink: RecordedSpan[], options: SpanOptions) {
    super(options);
    this.sink = sink;
  }
  override end(endTime: bigint, exit: Exit.Exit<unknown, unknown>): void {
    if (this.status._tag === "Ended") return;
    super.end(endTime, exit);
    const parent = Option.getOrUndefined(this.parent);
    this.sink.push({
      name: this.name,
      traceId: this.traceId,
      spanId: this.spanId,
      parentSpanId: parent?.spanId ?? null,
      status: Exit.isFailure(exit) ? "error" : "ok",
      attributes: Object.fromEntries(this.attributes),
    });
  }
}

/** An in-memory Effect tracer that records every ended span into `spans`. */
export const memoryTracer = (): { readonly tracer: Tracer.Tracer; readonly spans: RecordedSpan[] } => {
  const spans: RecordedSpan[] = [];
  const tracer = Tracer.make({
    span(options) {
      return new RecordingSpan(spans, options);
    },
  });
  return { tracer, spans };
};
