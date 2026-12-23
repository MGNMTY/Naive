export const title = "One part of the target and its gap";
const partName = { absent: "No part", proposed: "Proposed", accepted: "Accepted" };
const gapName = { unread: "Unread", met: "Met", open: "Open", changing_thing: "Changing the thing", target_changed: "Target changed" };
export const state = (v) => ({ Part: partName[v.part], Gap: gapName[v.gap] });
export const step = (a, from, to) => a.startsWith("Read") ? (to.gap === "met" ? "the baseline matches" : "the baseline differs or is unknown") : ({
  Add: "someone adds a part", Accept: "a person accepts the part", Withdraw: "a person withdraws the part", Amend: "a person amends the part", Remove: "a person removes the part",
  ChangeThing: "a person chooses change-the-thing",
  ChangeTarget: "a person chooses change-the-target, with a reason", Supersede: "the new part starts a fresh gap",
})[a.replace(/\(.*$/, "")] ?? a;
