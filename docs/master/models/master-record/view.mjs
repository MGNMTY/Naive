export const title = "Master record: two sections, one hosted copy";
const sec = (v, s) => v.held[s] ? `${s} held` : `${s} v${v.ver[s]}`;
export const state = (v) => `${sec(v,"mission")}, ${sec(v,"values")}${v.lost ? ", an edit was lost" : ""}`;
export const step = (a) => ({Read:null,Write:"a person saves a section",Draft:"an agent drafts a section",Accept:"the person accepts the draft",Reject:"the person rejects the draft",Done:null}[a] ?? a);
