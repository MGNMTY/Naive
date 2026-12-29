#!/usr/bin/env node
// An obligation through the router's own door, on a business made with init-venture: who may say what about a duty, what
// an agent's write becomes, what no table row allows, two people at once, and a process that dies halfway. The rows
// themselves are held by engine/kinds/obligations-kinds-test.ts.
//
//   node packages/naive/src/interfaces/tests/obligations-door-test.ts

import { BEFORE_ITS_LINE, business, claims, moved, type Rec } from "./moving-records.ts";

const { expect, end } = claims();
const AGENT = "risk-and-compliance-agent";
const duty = (id: string, status: string, over: object = {}): Rec => ({ id, title: "Annual report", kind: "report", authority: "The state", basis: "The state's code", recurrence: "annual", due_date: "2027-03-01", prep_days: 5, owner: "founder", status, ...over });

const duties = business("legal/obligations");
try {
  const listed = await duties.write(duty("report", "upcoming"), AGENT);
  expect("an agent's new duty waits as a draft", listed.ok && listed.result?.draft === true && duties.stored("report") === null, listed);
  await duties.write(duty("report", "upcoming"));
  const claimed = await duties.write(duty("report", "met", { evidence: "receipt-1" }), AGENT);
  expect("an agent saying a duty was met is held", claimed.ok && claimed.result?.draft === true && duties.stored("report")?.status === "upcoming", claimed);
  const dismissed = await duties.write(duty("report", "not-applicable"), AGENT);
  expect("an agent saying a duty does not apply is held", dismissed.ok && dismissed.result?.draft === true && duties.stored("report")?.status === "upcoming", dismissed);

  // Two at once: one person says it was met while another says it never applied.
  const met = await duties.stopped(duty("report", "met", { evidence: "receipt-1" }));
  await duties.write(duty("report", "not-applicable"));
  const late = await met.go();
  expect("a duty somebody ruled out is not marked met by a write that came late", duties.stored("report")?.status === "not-applicable" && moved(late), { late, stored: duties.stored("report") });
  const straight = await duties.write(duty("report", "met"));
  expect("a duty ruled out has to apply again before it can be met", !straight.ok && /Write it as upcoming, then as met/.test(straight.error ?? ""), straight);
  const again = await duties.write(duty("report", "upcoming"));
  expect("a person may say it applies after all", again.ok && duties.stored("report")?.status === "upcoming", again);

  // Dying halfway: the date was missed and the process died before the line that says so.
  await duties.write(duty("tax", "upcoming"));
  const before = duties.lines("tax");
  await (await duties.stopped(duty("tax", "missed"), BEFORE_ITS_LINE)).kill();
  expect("killed halfway, the duty says missed and no line claims more than it holds", duties.stored("tax")?.status === "missed" && duties.lines("tax") === before, { stored: duties.stored("tax"), lines: duties.lines("tax"), before });
  const caughtUp = await duties.write(duty("tax", "met", { evidence: "receipt-2" }));
  expect("a missed duty can still be met, from where it stands", caughtUp.ok && duties.stored("tax")?.status === "met", caughtUp);
  const changed = await duties.write(duty("tax", "met", { evidence: "receipt-3" }), AGENT);
  expect("an agent cannot swap the proof a person gave", changed.ok && changed.result?.draft === true && duties.stored("tax")?.evidence === "receipt-2", changed);
  const round = await duties.write(duty("tax", "upcoming", { due_date: "2028-03-01", last_met: "2027-03-01" }));
  expect("a duty that was met comes round again", round.ok && duties.stored("tax")?.status === "upcoming", round);
} finally {
  duties.end();
}
end();
