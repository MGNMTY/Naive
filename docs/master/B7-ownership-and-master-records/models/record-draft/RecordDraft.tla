---- MODULE RecordDraft ----
\* One record with two required fields, first in a business folder and then in a box. It is absent, in draft, live or
\* ended. Anyone fills a field of a draft or empties one; a person accepts it; a program reads it; the folder is
\* uploaded once. Each constant is one rule of the design; FALSE leaves the rule out.
\* COMPLETE_GUARD: a record leaves draft only when no required field is empty.
\* CHECK_AT_LAND: the guard reads the record when the act lands, not when the person opened it.
\* LIVE_ONLY: a program takes a live record and never a draft.
\* PERSON_ONLY: only a person accepts a record that is a person's.
\* SAY_DRAFT: a record that is not in draft is held to every required field on every write.
\* REPLAY_KEEPS: an upload enters a draft as a draft.
EXTENDS Naturals
CONSTANTS COMPLETE_GUARD, CHECK_AT_LAND, LIVE_ONLY, PERSON_ONLY, SAY_DRAFT, REPLAY_KEEPS
VARIABLES place, state, empty, opened, by, read
vars == <<place, state, empty, opened, by, read>>

Init == place = "folder" /\ state = "absent" /\ empty = 2 /\ opened = FALSE /\ by = "nobody" /\ read = "nothing"

\* Someone writes a first draft: it has its identity and its type, and may have nothing else.
SomeoneDrafts == state = "absent" /\ state' = "draft" /\ UNCHANGED <<place, empty, opened, by, read>>
SomeoneFillsAField == state = "draft" /\ empty > 0 /\ empty' = empty - 1 /\ UNCHANGED <<place, state, opened, by, read>>
SomeoneEmptiesAField == state = "draft" /\ empty < 2 /\ empty' = empty + 1 /\ UNCHANGED <<place, state, opened, by, read>>
\* A person opens the draft to accept it and sees what is still to fill.
PersonOpensTheDraft == state = "draft" /\ ~opened /\ (COMPLETE_GUARD => empty = 0) /\ opened' = TRUE /\ UNCHANGED <<place, state, empty, by, read>>
PersonAccepts == state = "draft" /\ opened /\ (COMPLETE_GUARD /\ CHECK_AT_LAND => empty = 0)
  /\ state' = "live" /\ by' = "person" /\ opened' = FALSE /\ UNCHANGED <<place, empty, read>>
AgentAccepts == ~PERSON_ONLY /\ state = "draft" /\ empty = 0 /\ state' = "live" /\ by' = "agent" /\ opened' = FALSE /\ UNCHANGED <<place, empty, read>>
\* A write that empties a field of a live record is refused, unless it says the record is back in draft.
WriteEmptiesALiveField == ~SAY_DRAFT /\ state = "live" /\ empty = 0 /\ empty' = 1 /\ UNCHANGED <<place, state, opened, by, read>>
SomeoneRevises == state = "live" /\ state' = "draft" /\ by' = "nobody" /\ UNCHANGED <<place, empty, opened, read>>
\* A person drops the draft. It is kept as it was, and nothing reads it as live.
PersonEndsTheDraft == state = "draft" /\ state' = "ended" /\ opened' = FALSE /\ UNCHANGED <<place, empty, by, read>>
ProgramReads == read = "nothing" /\ (IF LIVE_ONLY THEN state = "live" ELSE state \in {"draft", "live"}) /\ read' = state /\ UNCHANGED <<place, state, empty, opened, by>>
FounderUploads == place = "folder" /\ place' = "box" /\ opened' = FALSE
  /\ state' = (IF ~REPLAY_KEEPS /\ state = "draft" THEN "live" ELSE state) /\ UNCHANGED <<empty, by, read>>
Done == state = "ended" /\ UNCHANGED vars

Next == SomeoneDrafts \/ SomeoneFillsAField \/ SomeoneEmptiesAField \/ PersonOpensTheDraft \/ PersonAccepts \/ AgentAccepts
  \/ WriteEmptiesALiveField \/ SomeoneRevises \/ PersonEndsTheDraft \/ ProgramReads \/ FounderUploads \/ Done

\* A live record has every required field.
LiveIsComplete == state = "live" => empty = 0
\* Nothing starts from a draft.
ReadIsLive == read # "draft"
\* A live record that is a person's was accepted by a person.
LiveIsAccepted == state = "live" => by = "person"
TypeOK == place \in {"folder", "box"} /\ state \in {"absent", "draft", "live", "ended"} /\ empty \in 0..2
  /\ opened \in BOOLEAN /\ by \in {"nobody", "person", "agent"} /\ read \in {"nothing", "draft", "live"}
====
