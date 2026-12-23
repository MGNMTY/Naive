// 6.1.6 "Identify and define customer service strategy integrations".
// Says not needed only when no connection is connected, because the connection record does not say which tool is a
// helpdesk, an inbox or a chat.

import { Effect } from "effect";
import type { Connection } from "../../../../records/types/records.d.ts";
import type { CodeStep, StepContext } from "../../../../engine/program/code.ts";
import { recordsUnder } from "../../../../engine/workflow-facts.ts";

/** Whether any outside tool is connected, so one of them may be the helpdesk, inbox or chat that carries cases. */
export const anyToolConnected = {
  element: "6.1.6",
  from: "customer-service/6-1-6-identify-and-define-customer-service-strategy",
  step: "check-the-tools",
  kind: "test",
  run: Effect.fn("anyToolConnected")(function* (ctx: StepContext) {
    const all = (yield* recordsUnder<Connection>(ctx.dir, "it/connections")).map((c) => c.record);
    const connected = all.filter((c) => (c.status ?? "declared") === "connected");
    if (!connected.length) {
      return { holds: false, why: all.length ? `none of the ${all.length} connection records is connected, so no helpdesk, inbox or chat tool is` : "the business records no connection, so no helpdesk, inbox or chat tool is connected" };
    }
    return { holds: true, why: `${connected.length} connected tool${connected.length === 1 ? "" : "s"} (${connected.map((c) => c.id).toSorted().join(", ")}); the connection record does not say which is a helpdesk, an inbox or a chat, so read them` };
  }),
} satisfies CodeStep;
