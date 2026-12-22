// The chart of RecordDraft.tla in the reader's words, for pstack's statechart script.
const words = { absent: "Absent", draft: "Draft", live: "Live", ended: "Ended" };
export const title = "One record: draft, live, ended";
export const state = (v) => words[v.state];
export const group = (v) => v.state;
export const colors = { absent: "blue", draft: "yellow", live: "teal", ended: "tan" };
export const step = (action, from, to) => ({
  SomeoneDrafts: "anyone drafts it (identity and type, the rest may be empty)",
  SomeoneFillsAField: "anyone fills a field",
  SomeoneEmptiesAField: "anyone empties a field",
  PersonAccepts: "a person accepts it [nothing still to fill, checked when the act lands]",
  AgentAccepts: "an agent accepts it",
  WriteEmptiesALiveField: "a write empties a required field",
  SomeoneRevises: "anyone takes it back to draft",
  PersonEndsTheDraft: "a person ends the draft",
  FounderUploads: from.state === to.state ? null : "the upload enters it as live",
}[action] ?? null);
