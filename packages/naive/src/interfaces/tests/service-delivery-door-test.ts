#!/usr/bin/env node
// A service offer and a service engagement, with its changes of scope and deliverables, through the router's own door
// on a business made with init-venture: who may move each, what an agent's write becomes, what no table row allows, two
// people at once, and a process that dies halfway. The rows themselves are held by
// engine/kinds/service-delivery-kinds-test.ts.
//
//   node packages/naive/src/interfaces/tests/service-delivery-door-test.ts

import { BEFORE_ITS_LINE, business, claims, moved, type Rec } from "./moving-records.ts";

const { expect, end } = claims();
const AGENT = "service-delivery-agent";
const offer = (status: string): Rec => ({ id: "coaching", name: "Coaching", outcome: "A plan", includes: ["Six calls"], price_model: "fixed", price: 900, currency: "USD", status });
const thing = (id: string, status: string) => ({ id, description: `The ${id}`, acceptance: "They sign it", status });
const engagement = (id: string, status: string, plan = "planned", report = "planned", changes: object[] = []): Rec => ({ id, client: "acme", title: "Coaching", deliverables: [thing("plan", plan), thing("report", report)], changes, status });
const part = (r: Rec | null, list: "deliverables" | "changes", id: string) => (r?.[list] as { id: string; status: string }[] | undefined)?.find((x) => x.id === id)?.status;

const offers = business("service-delivery/offers");
const engagements = business("service-delivery/engagements");
try {
  // The offer: its price and promise are made in public.
  await offers.write(offer("draft"));
  const agentOffers = await offers.write(offer("offered"), AGENT);
  expect("an agent putting a service on sale is held", agentOffers.ok && agentOffers.result?.draft === true && offers.stored("coaching")?.status === "draft", agentOffers);
  const offered = await offers.stopped(offer("offered"));
  await offers.write(offer("retired"));
  const late = await offered.go();
  expect("an offer somebody dropped is not put on sale by a write that came late", offers.stored("coaching")?.status === "retired" && moved(late), { late, stored: offers.stored("coaching") });

  // The engagement: starting it commits the business to a client.
  const proposed = await engagements.write(engagement("acme-1", "proposed"), AGENT);
  expect("an agent's new engagement waits as a draft", proposed.ok && proposed.result?.draft === true && engagements.stored("acme-1") === null, proposed);
  await engagements.write(engagement("acme-1", "proposed"));
  const agentStarts = await engagements.write(engagement("acme-1", "active"), AGENT);
  expect("an agent starting an engagement is held", agentStarts.ok && agentStarts.result?.draft === true && engagements.stored("acme-1")?.status === "proposed", agentStarts);
  const starts = await engagements.stopped(engagement("acme-1", "active"));
  await engagements.write(engagement("acme-1", "cancelled"));
  const startsLate = await starts.go();
  expect("an engagement the client cancelled is not started by a write that came late", engagements.stored("acme-1")?.status === "cancelled" && moved(startsLate), { startsLate, stored: engagements.stored("acme-1") });

  // Inside one engagement: each deliverable and each change of scope moves on its own.
  await engagements.write(engagement("acme-2", "proposed"));
  await engagements.write(engagement("acme-2", "active", "in-progress"));
  const skips = await engagements.write(engagement("acme-2", "active", "accepted"));
  expect("nothing is accepted before it is handed over", !skips.ok && /does not go from in-progress to accepted/.test(skips.error ?? ""), skips);
  await engagements.write(engagement("acme-2", "active", "delivered"));
  const agentAccepts = await engagements.write(engagement("acme-2", "active", "accepted"), AGENT);
  expect("an agent cannot say the client accepted", agentAccepts.ok && agentAccepts.result?.draft === true && part(engagements.stored("acme-2"), "deliverables", "plan") === "delivered", agentAccepts);

  // Two at once, each on a different deliverable of the same engagement.
  const begins = await engagements.stopped(engagement("acme-2", "active", "delivered", "in-progress"));
  await engagements.write(engagement("acme-2", "active", "accepted"));
  const beginsLate = await begins.go();
  expect("the client's acceptance is not lost under another person's edit of the next deliverable", part(engagements.stored("acme-2"), "deliverables", "plan") === "accepted" && moved(beginsLate), { beginsLate, stored: engagements.stored("acme-2") });

  const asked = [{ id: "more-calls", change: "Two more calls", status: "requested" }];
  await engagements.write(engagement("acme-2", "active", "accepted", "planned", asked));
  await engagements.write(engagement("acme-2", "active", "accepted", "planned", [{ ...asked[0], status: "rejected" }]));
  const revived = await engagements.write(engagement("acme-2", "active", "accepted", "planned", [{ ...asked[0], status: "approved" }]));
  expect("a change of scope turned down is asked for again, not approved", !revived.ok && part(engagements.stored("acme-2"), "changes", "more-calls") === "rejected", revived);

  // Dying halfway: the engagement started and the process died before the line that says so.
  await engagements.write(engagement("acme-3", "proposed"));
  const before = engagements.lines("acme-3");
  await (await engagements.stopped(engagement("acme-3", "active"), BEFORE_ITS_LINE)).kill();
  expect("killed halfway, the engagement says active and no line claims more than it holds", engagements.stored("acme-3")?.status === "active" && engagements.lines("acme-3") === before, { stored: engagements.stored("acme-3"), lines: engagements.lines("acme-3"), before });
  const pauses = await engagements.write(engagement("acme-3", "paused"));
  expect("and it goes on from where it stands", pauses.ok && engagements.stored("acme-3")?.status === "paused", pauses);
} finally {
  offers.end();
  engagements.end();
}
end();
