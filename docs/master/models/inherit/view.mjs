export const title = "Naive's pin on the Daedalus standard";
export const state = (v) => {
  const red = v.fails.some((r) => r <= v.pin && !v.baseline.includes(r));
  if (red) return "Main red at its pin";
  if (v.pin < v.released) return "Pinned behind the newest release";
  return "On the newest release, green";
};
export const step = (a, f, t) => ({
  Release: "Daedalus cuts a release with a new rule",
  NaiveMerge: "a Naive PR merges, CI green at the pin",
  NaiveFix: "a Naive PR fixes a rule and lowers the list",
  Upgrade: "the upgrade PR moves the pin and lists new failures",
  Done: null,
}[a]);
