export const title = "A run waiting on a digital worker's queue item";
export const state = (v) => {
  const r = { "waiting": "Run waiting", "resumed": "Run resumed with the result", "timed out": "Run timed out, request raised" }[v.run];
  const i = { "queued": "item queued", "running": "worker on it", "done": "result recorded", "dead": "item dead-lettered", "ignored": "late result ignored" }[v.item];
  return `${r}, ${i}`;
};
export const step = (a) => ({ WorkerTakes: "a worker takes the item", WorkerFails: "the attempt fails", WorkerSucceeds: "the worker finishes", ResultArrives: "the result resumes the run", DeadlineFires: "the deadline passes", LateResult: "the late result is recorded and ignored", Done: "nothing more happens", DoneIgnored: "nothing more happens" }[a] ?? a);
