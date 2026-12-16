export const title = "One slot of an element (level 3)";
const name = { absent: "Hole", proposed: "Proposed", declared: "Declared", verified: "Verified" };
export const state = (v) => { const s = v.st.s1; return s === "verified" ? (v.method.s1 === "person" ? "Verified by a person" : "Verified by a proof") : name[s]; };
export const step = (a) => ({ Propose: "the judge proposes, with a source", PersonDeclares: "a person declares (pull request)", AgentDeclares: "an agent declares", Prove: "a structural proof holds", Confirm: "a person confirms", ProofFails: "the proof stops holding", PersonClears: "a person opens the slot again" })[a.replace(/\(.*$/, "")] ?? a;
