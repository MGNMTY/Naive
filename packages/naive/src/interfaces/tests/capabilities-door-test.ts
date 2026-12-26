#!/usr/bin/env node
// A business process and a postmortem through the router's own door, on a business made with init-venture: who may move
// each, what an agent's write becomes, what no table row allows, two people at once, and a process that dies halfway.
// The rows themselves are held by engine/kinds/capabilities-kinds-test.ts.
//
//   node packages/naive/src/interfaces/tests/capabilities-door-test.ts

import { BEFORE_ITS_LINE, business, claims, moved, type Rec } from "./moving-records.ts";

const { expect, end } = claims();
const AGENT = "capabilities-agent";
const process_ = (status: string, over: object = {}): Rec => ({ id: "onboard", name: "Onboard a client", purpose: "A client starts well", owner: "founder", trigger: "a signed order", steps: [{ id: "1", do: "Call them" }], status, ...over });
const postmortem = (id: string, status: string, over: object = {}): Rec => ({ id, title: "Lost mail", date: "2026-12-20", trigger: "customer-visible-failure", summary: "A mail was lost", contributing_causes: ["No retry"], actions: [], status, ...over });

const processes = business("capabilities/processes");
const postmortems = business("capabilities/postmortems");
try {
  // The process: people work by it once a person adopts it.
  const drafted = await processes.write(process_("draft"), AGENT);
  expect("an agent's new process waits as a draft", drafted.ok && drafted.result?.draft === true && processes.stored("onboard") === null, drafted);
  await processes.write(process_("draft"));
  const agentAdopts = await processes.write(process_("active"), AGENT);
  expect("an agent adopting a process is held", agentAdopts.ok && agentAdopts.result?.draft === true && processes.stored("onboard")?.status === "draft", agentAdopts);
  await processes.write(process_("active"));
  const rewritten = await processes.write(process_("active", { steps: [{ id: "1", do: "Skip the call" }] }), AGENT);
  expect("an agent cannot rewrite the steps people work by", rewritten.ok && rewritten.result?.draft === true && (processes.stored("onboard")?.steps as { do: string }[])[0]?.do === "Call them", rewritten);
  const edited = await processes.stopped(process_("active", { owner: "co-founder" }));
  await processes.write(process_("retired"));
  const late = await edited.go();
  expect("a process somebody retired is not brought back by an edit that came late", processes.stored("onboard")?.status === "retired" && moved(late), { late, stored: processes.stored("onboard") });
  const back = await processes.write(process_("active"));
  expect("a retired process stays retired for a person too", !back.ok && /does not go from retired to active/.test(back.error ?? ""), back);

  // The postmortem: the agent writes it, a person reviews it before it closes.
  await postmortems.write(postmortem("lost-mail", "draft"));
  const agentReviews = await postmortems.write(postmortem("lost-mail", "reviewed", { reviewed_by: "founder" }), AGENT);
  expect("an agent cannot say a person reviewed it", agentReviews.ok && agentReviews.result?.draft === true && postmortems.stored("lost-mail")?.status === "draft", agentReviews);
  const skips = await postmortems.write(postmortem("lost-mail", "closed"));
  expect("nobody closes one that nobody reviewed", !skips.ok && /Write it as reviewed, then as closed/.test(skips.error ?? ""), skips);
  await postmortems.write(postmortem("lost-mail", "reviewed", { reviewed_by: "founder" }));

  // Two at once: one person sends it back while another closes it.
  const sentBack = await postmortems.stopped(postmortem("lost-mail", "draft"));
  await postmortems.write(postmortem("lost-mail", "closed", { reviewed_by: "founder" }));
  const backLate = await sentBack.go();
  expect("a postmortem somebody closed is not reopened by a write that came late", postmortems.stored("lost-mail")?.status === "closed" && moved(backLate), { backLate, stored: postmortems.stored("lost-mail") });

  // Dying halfway: it was reviewed and the process died before the line that says so.
  await postmortems.write(postmortem("outage", "draft"));
  const before = postmortems.lines("outage");
  await (await postmortems.stopped(postmortem("outage", "reviewed", { reviewed_by: "founder" }), BEFORE_ITS_LINE)).kill();
  expect("killed halfway, it says reviewed and no line claims more than it holds", postmortems.stored("outage")?.status === "reviewed" && postmortems.lines("outage") === before, { stored: postmortems.stored("outage"), lines: postmortems.lines("outage"), before });
  const closes = await postmortems.write(postmortem("outage", "closed", { reviewed_by: "founder" }));
  expect("it closes from where it stands", closes.ok && postmortems.stored("outage")?.status === "closed", closes);
} finally {
  processes.end();
  postmortems.end();
}
end();
