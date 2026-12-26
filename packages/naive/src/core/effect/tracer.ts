// NaiveTracer (EE-161, phase 5; EE-511).
import { resolve } from "node:path";
import { Cause, Exit, Option, Tracer } from "effect";
import { asKind as coreAsKind, inSession, KIND_ATTRIBUTE, SESSION_ATTRIBUTE } from "../../../../kernel/src/ports/tracer.ts";
import { currentSpan, SPAN_KINDS, span as writeSpan, type SpanKind, tracing } from "../instrumentation.ts";

export { inSession };

const isKind = (k: unknown): k is SpanKind => SPAN_KINDS.some((x) => x === k);
const iso = (ns: bigint): string => new Date(Number(ns / 1_000_000n)).toISOString();

type SpanOptions = Parameters<Tracer.Tracer["span"]>[0];

/** A NativeSpan that appends itself to the venture's trace file when it ends. */
class NaiveSpan extends Tracer.NativeSpan {
  readonly dir: string;
  readonly inherited: () => string | undefined;
  constructor(dir: string, options: SpanOptions, inherited: () => string | undefined) {
    super(options);
    this.dir = dir;
    this.inherited = inherited;
  }
  get session(): string {
    const own = this.attributes.get(SESSION_ATTRIBUTE);
    return typeof own === "string" && own ? own : this.inherited() ?? this.traceId;
  }
  override end(endTime: bigint, exit: Exit.Exit<unknown, unknown>): void {
    if (this.status._tag === "Ended") return;
    const start = this.status.startTime;
    super.end(endTime, exit);
    const attributes = Object.fromEntries([...this.attributes].filter(([k]) => k !== KIND_ATTRIBUTE && k !== SESSION_ATTRIBUTE));
    const kind = this.attributes.get(KIND_ATTRIBUTE);
    const error = Exit.isFailure(exit) ? Cause.pretty(exit.cause).split("\n")[0] || "failed" : undefined;
    const parent = Option.getOrUndefined(this.parent);
    try {
      writeSpan(this.dir, {
        name: this.name, kind: isKind(kind) ? kind : "call", trace_id: this.traceId, span_id: this.spanId,
        parent_span_id: parent?.spanId ?? null, session: this.session, start: iso(start), end: iso(endTime),
        status: error === undefined ? "ok" : "error", error, attributes,
      });
    } catch {}
  }
}

/** The tracer for one venture: every Effect span it makes is written to `dir`'s trace files when it ends. */
export const naiveTracer = (dir: string): Tracer.Tracer => Tracer.make({
  span(options) {
    const outer = Option.isNone(options.parent) && !options.root ? currentSpan() : null;
    const opts: SpanOptions = outer ? { ...options, parent: Option.some(Tracer.externalSpan({ spanId: outer.span_id, traceId: outer.trace_id })) } : options;
    const parent = Option.getOrUndefined(options.parent);
    const env = process.env.MENTURA_SESSION;
    return new NaiveSpan(dir, opts, () => parent instanceof NaiveSpan ? parent.session : outer?.session ?? env);
  },
});

/** Sets the trace kind of a span: `Effect.withSpan(name, { attributes: { ...asKind("tool") } })`. */
export const asKind = (kind: SpanKind): Record<string, string> => coreAsKind(kind);

/**
 * The trace span a provenance line should name, for an Effect span: its ids and session when it is a NaiveTracer
 * span for `dir` and that venture writes traces, so the line never names a span no trace file will hold. Else null.
 */
export const traceContextOf = (s: Tracer.AnySpan, dir: string): { trace_id: string; span_id: string; session: string } | null =>
  s instanceof NaiveSpan && resolve(s.dir) === resolve(dir) && tracing(dir).on ? { trace_id: s.traceId, span_id: s.spanId, session: s.session } : null;
