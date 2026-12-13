// loading.ts: the pending state of the report in this folder (conventions, decision 16): done, missing, and who it waits on.
// Decision 20: it also lists the process's upstream inputs, each with its need (start, seal, or pending) and the producer it waits on.
import { esc, type Loading, type PendingInput } from "@naive/engine/effect/conventions.ts"

const list = (xs: readonly string[]) => (xs.length ? "<ul>" + xs.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" : "<p>none</p>")
const input = (i: PendingInput) => i.record + " (needed to " + (i.need === "pending" ? "start or seal: label pending" : i.need) + "; from " + (i.from.length ? i.from.join(", ") : "an UNDEFINED owner") + ")"
export default {
  pending: (p) => "<aside class=\"pending\"><p>" + esc(p.report) + ": " + esc(p.state) + "</p><h3>Done</h3>" + list(p.done) + "<h3>Missing</h3>" + list(p.missing) + "<h3>Waiting on</h3>" + list(p.waitingOn)
    + "<h3>Inputs missing</h3>" + list(p.inputs.filter((i) => !i.ready).map(input)) + "<h3>Inputs ready</h3>" + list(p.inputs.filter((i) => i.ready).map(input)) + "</aside>",
} satisfies Loading
