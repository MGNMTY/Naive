export const title = "One slot of an idea profile";
const name = { empty: "Empty", unconfirmed: "Unconfirmed", confirmed: "Confirmed" };
export const state = (v) => name[v.st.s1];
export const step = (a) => ({ Read: "a reading lands, quoted and sure enough", PersonSets: "the person sets a value", PersonConfirms: "the person confirms", AgentConfirms: "an agent confirms", PersonClears: "the person clears it" })[a.replace(/\(.*$/, "")] ?? a;
