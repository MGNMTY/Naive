---- MODULE MasterRecord ----
\* One master record with two sections, held only on the hosted Naive platform (07:33Z card).
\* Two writers reach it through the door: a person and an agent. An agent's draft is held for a person.
\* Lock = "section" (the design): holds and base checks are per section.
\* Lock = "file": a held draft locks the whole record.
\* Base = TRUE (the design): a write names the version it was based on and is refused if the section moved.
EXTENDS Naturals
CONSTANTS Lock, Base, Max
Sections == {"mission", "values"}
VARIABLES ver, held, seen, refused, lost
vars == <<ver, held, seen, refused, lost>>
Init == ver = [s \in Sections |-> 0] /\ held = [s \in Sections |-> FALSE]
        /\ seen = [s \in Sections |-> 0] /\ refused = {} /\ lost = FALSE
Blocked(s) == IF Lock = "file" THEN \E t \in Sections : held[t] ELSE held[s]
\* a writer opens a section and reads its current version
Read(s) == seen' = [seen EXCEPT ![s] = ver[s]] /\ UNCHANGED <<ver, held, refused, lost>>
\* the person writes a section, based on what they read
Write(s) == ver[s] < Max /\ ~held[s]
   /\ IF Blocked(s) THEN refused' = refused \cup {s} /\ UNCHANGED <<ver, held, seen, lost>>
      ELSE IF Base /\ seen[s] # ver[s] THEN UNCHANGED vars   \* stale base: refused, shown both versions
      ELSE /\ lost' = (lost \/ seen[s] # ver[s])
           /\ ver' = [ver EXCEPT ![s] = @ + 1] /\ UNCHANGED <<held, seen, refused>>
\* an agent drafts a section: held for a person
Draft(s) == ~held[s] /\ held' = [held EXCEPT ![s] = TRUE] /\ UNCHANGED <<ver, seen, refused, lost>>
Accept(s) == held[s] /\ ver[s] < Max /\ held' = [held EXCEPT ![s] = FALSE] /\ ver' = [ver EXCEPT ![s] = @ + 1]
   /\ UNCHANGED <<seen, refused, lost>>
Reject(s) == held[s] /\ held' = [held EXCEPT ![s] = FALSE] /\ UNCHANGED <<ver, seen, refused, lost>>
Done == \A s \in Sections : ver[s] = Max /\ ~held[s] /\ UNCHANGED vars
Next == \E s \in Sections : Read(s) \/ Write(s) \/ Draft(s) \/ Accept(s) \/ Reject(s)
Spec == Init /\ [][Next]_vars /\ WF_vars(Done)
\* a held draft on one section never refuses a write to another section
NoCrossBlock == \A s \in refused : held[s]
\* no write silently overwrites a version its writer did not see
NoLostUpdate == ~lost
====
