const H = { proposed: "Proposed", held: "Held", suspended: "Suspended", ended: "Ended" };
const W = { none: "No worker", held: "Acting", suspended: "Suspended", ended: "Ended" };
const cfo = (v) => v.hs.P === "none" ? (v.need ? "Not held, need found" : "Not held") : H[v.hs.P];
const D = (v) => v.dec === "none" ? "No decision" : v.dec === "decided" ? "Decided"
  : v.decRole === "CEO" ? "Open, with the CEO (founder)" : "Open, with the CFO role";
export const title = "Operators: founder-only start, a CFO added on need, a delegated worker, a decision addressed to a role";
export const state = (v) => ({ "CFO holding": cfo(v), "Digital worker": W[v.hs.W], Decision: D(v) });
export const step = (a, from, to) => {
  const n = a.replace(/\(.*$/, "");
  const keeps = from.hs.W === "held" && to.hs.W === "held";
  return ({
    Detect: "a detector finds a need for a CFO",
    ProposeP: "code proposes P as CFO",
    AppointP: "the founder signs the appointment",
    Delegate: "P delegates part of the holding to a worker",
    SuspendP: keeps ? "P's holding is suspended, but its worker keeps acting" : "P's holding is suspended, and its worker with it",
    EndP: keeps ? "P's holding ends, but its worker keeps acting" : "P's holding ends, and its worker with it",
    ResumeP: "P's holding is resumed",
    SuspendW: "the worker is suspended",
    ResumeW: "the worker is resumed [while P holds]",
    EndW: "the worker is ended",
    Tighten: "the business narrows the CFO role's limits",
    Publish: "the Naive platform publishes template v2",
    Adopt: "a person adopts v2 for a holding",
    Retire: "the Naive platform retires template v1",
    Pay: "a payment is admitted",
    Refuse: null,
    Raise: to.decRole === "CEO" ? "a decision is raised with no person holding CFO, so it goes to the CEO" : "a decision is raised to the CFO role",
    Climb: "the CFO is not holding or does not answer in time, so it climbs to the CEO",
    Decide: to.decidedBy === "F" ? "the founder decides" : to.decidedBy === "W" ? "the worker decides" : "P decides as CFO",
  })[n] ?? n;
};
