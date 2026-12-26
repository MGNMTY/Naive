// The hosted worker's sandbox rules (Worker.tla: EveryLiveSandboxIsLogged, AtMostOneRunning, EndedLeavesNoSandbox) with
// real `naive workers sandbox sync` processes: one killed halfway, or two started at once. A stand-in plays the OpenShell
// host (openshell-stand-in.ts), so this proves the bridge and not a real OpenShell.
// Run: node packages/naive/src/interfaces/tests/openshell-sync-test.ts
import { setTimeout as wait } from "node:timers/promises";
import { done, expect, standIn } from "./openshell-stand-in.ts";

{
  const { boxes, logged, nextSyncDies, started, sync } = standIn();
  started("Log what you make");
  await sync();
  expect("EveryLiveSandboxIsLogged: a sync that finishes logs the sandbox it made (a stand-in plays the OpenShell host)", Object.keys(boxes()).length === 1 && Object.keys(boxes()).every((b) => logged().includes(b)), { boxes: boxes(), logged: logged() });
  started("Die before the log");
  nextSyncDies();
  const first = await sync(), second = await sync();
  expect("EveryLiveSandboxIsLogged: after a sync dies between making a sandbox and logging it, the next sync leaves no sandbox the log does not name (a stand-in plays the OpenShell host)",
    first !== 0 && second === 0 && Object.keys(boxes()).every((b) => logged().includes(b)), { first, second, boxes: boxes(), logged: logged() });
}

{
  const { boxes, logged, nextSyncDies, started, step, sync, twoSyncs } = standIn();
  const plain = started("End in the ordinary way");
  await sync();
  const during = boxes();
  step(plain, "end"); await sync();
  expect("EndedLeavesNoSandbox: a worker's one sandbox is deleted once it ends (a stand-in plays the OpenShell host)", Object.keys(during).length === 1 && Object.keys(boxes()).length === 0, { during, after: boxes() });
  const twice = started("Start twice, then end");
  await twoSyncs();
  step(twice, "end"); await sync(); await sync();
  expect("EndedLeavesNoSandbox: a worker two syncs started at once leaves no sandbox after it ends (a stand-in plays the OpenShell host)", Object.keys(boxes()).length === 0, { boxes: boxes(), logged: logged() });
  const before = Object.keys(boxes());
  const died = started("Die halfway, then end");
  nextSyncDies();
  await sync(); await sync();
  step(died, "end"); await sync(); await sync();
  expect("EndedLeavesNoSandbox: a worker whose sync died halfway leaves no sandbox after it ends (a stand-in plays the OpenShell host)", Object.keys(boxes()).every((b) => before.includes(b)), { boxes: boxes(), before, logged: logged() });
}

{
  const { boxes, logged, started, step, sync, twoSyncs } = standIn();
  const running = (): number => Object.values(boxes()).filter((s) => s === "running").length;
  const id = started("Run in one sandbox");
  await sync();
  step(id, "suspend"); await sync();
  const rested = boxes();
  step(id, "resume"); await sync();
  expect("AtMostOneRunning: suspend and resume, one sync at a time, leave the one new sandbox running (a stand-in plays the OpenShell host)", Object.values(rested).join() === "stopped" && running() === 1 && Object.keys(boxes()).length === 1, { rested, now: boxes() });
  step(id, "end"); await sync();
  started("Start twice at once");
  const codes = await twoSyncs();
  expect("AtMostOneRunning: two syncs started at once make one sandbox for one worker (a stand-in plays the OpenShell host)", running() === 1, { codes, boxes: boxes(), logged: logged() });
}

{
  const { boxes, logged, nextDeleteDies, started, step, sync } = standIn();
  const cut = started("Die while deleting");
  await sync();
  step(cut, "end");
  nextDeleteDies();
  const first = await sync(), second = await sync();
  expect("EndedLeavesNoSandbox: a sync that dies after the delete and before its log line is finished by the next (a stand-in plays the OpenShell host)",
    first !== 0 && second === 0 && Object.keys(boxes()).length === 0, { first, second, boxes: boxes(), logged: logged() });
}

{
  const { approvesByItself, boxes, logged, started, step, sync } = standIn();
  const stuck = started("Suspend, resume where nothing may start, then end");
  await sync();
  step(stuck, "suspend"); await sync();
  approvesByItself(true);
  step(stuck, "resume");
  const refused = await sync();
  step(stuck, "end");
  const ended = await sync();
  approvesByItself(false);
  const later = await sync();
  expect("EndedLeavesNoSandbox: a worker whose resume was refused leaves no stopped sandbox after it ends, and gets no new one later (a stand-in plays the OpenShell host)",
    refused !== 0 && ended === 0 && later === 0 && Object.keys(boxes()).length === 0, { refused, ended, later, boxes: boxes(), logged: logged() });
}

{
  const { boxes, logged, nextSyncDiesAsking, started, step, sync } = standIn();
  const late = started("Be killed before OpenShell asks");
  nextSyncDiesAsking();
  const first = await sync(), second = await sync();
  await wait(2500);
  const now = boxes();
  expect("AtMostOneRunning: a sandbox OpenShell makes after its sync was killed is deleted too, and one is left (a stand-in plays the OpenShell host)",
    first !== 0 && second === 0 && Object.values(now).join() === "running" && Object.keys(now).every((b) => logged().includes(b)), { first, second, now, logged: logged() });
  step(late, "end"); await sync();
  expect("EndedLeavesNoSandbox: and none is left once that worker ends (a stand-in plays the OpenShell host)", Object.keys(boxes()).length === 0, boxes());
}
done();
