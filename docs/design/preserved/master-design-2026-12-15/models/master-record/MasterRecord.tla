---- MODULE MasterRecord ----
\* One master record per process group: one file, many sections (mission, values ...).
\* Two copies of the file (hosted A, a founder's machine B) sync. An agent's draft of a
\* person-only section is held at the gate until the person accepts it.
\* Mode "section": hold, lock and merge are per section (the design).
\* Mode "fileLock": a hold or conflict anywhere locks the whole file.
\* Mode "fileLWW": sync takes one copy of the whole file (last writer wins).
EXTENDS Naturals, FiniteSets
CONSTANTS Mode, Max
Sections == {"mission", "values"}
Copies == {"A", "B"}
VARIABLES val, base, held, conflict, refused, lost
vars == <<val, base, held, conflict, refused, lost>>

Init == /\ val = [c \in Copies |-> [s \in Sections |-> 0]]
        /\ base = [s \in Sections |-> 0]
        /\ held = [s \in Sections |-> FALSE]
        /\ conflict = [s \in Sections |-> FALSE]
        /\ refused = {}
        /\ lost = FALSE

Blocked(s) == IF Mode = "fileLock"
              THEN \E t \in Sections : held[t] \/ conflict[t]
              ELSE held[s] \/ conflict[s]

\* The founder writes a section on one copy (person act through the door).
PersonWrite(c, s) ==
  /\ val[c][s] < Max
  /\ IF Blocked(s)
       THEN /\ refused' = refused \cup (IF held[s] \/ conflict[s] THEN {} ELSE {s})
            /\ UNCHANGED <<val, base, held, conflict, lost>>
       ELSE /\ val' = [val EXCEPT ![c][s] = @ + 1]
            /\ UNCHANGED <<base, held, conflict, refused, lost>>

\* An agent drafts a person-only section: held, never written.
AgentDraft(s) == /\ ~held[s]
                 /\ held' = [held EXCEPT ![s] = TRUE]
                 /\ UNCHANGED <<val, base, conflict, refused, lost>>

\* The founder accepts the held draft on the hosted copy.
Accept(s) == /\ held[s] /\ val["A"][s] < Max
             /\ held' = [held EXCEPT ![s] = FALSE]
             /\ val' = [val EXCEPT !["A"][s] = @ + 1]
             /\ UNCHANGED <<base, conflict, refused, lost>>

ChangedBoth(s) == val["A"][s] # base[s] /\ val["B"][s] # base[s]

Merge(s) == IF val["A"][s] = base[s] THEN val["B"][s] ELSE val["A"][s]

Sync ==
  /\ (\E s \in Sections : val["A"][s] # val["B"][s])
  /\ IF Mode = "fileLWW"
       THEN /\ lost' = (lost \/ (\E s \in Sections : val["B"][s] # base[s] /\ val["B"][s] # val["A"][s]))
            /\ val' = [c \in Copies |-> val["A"]]
            /\ base' = val["A"]
            /\ UNCHANGED <<held, conflict, refused>>
       ELSE /\ conflict' = [s \in Sections |-> conflict[s] \/ ChangedBoth(s)]
            /\ val' = [c \in Copies |-> [s \in Sections |->
                         IF ChangedBoth(s) THEN val[c][s] ELSE Merge(s)]]
            /\ base' = [s \in Sections |-> IF ChangedBoth(s) THEN base[s] ELSE Merge(s)]
            /\ UNCHANGED <<held, refused, lost>>

\* A person settles a conflicted section by choosing one copy.
Settle(s) == /\ conflict[s]
             /\ conflict' = [conflict EXCEPT ![s] = FALSE]
             /\ val' = [c \in Copies |-> [val[c] EXCEPT ![s] = val["A"][s]]]
             /\ base' = [base EXCEPT ![s] = val["A"][s]]
             /\ UNCHANGED <<held, refused, lost>>

Next == \/ \E c \in Copies, s \in Sections : PersonWrite(c, s)
        \/ \E s \in Sections : AgentDraft(s) \/ Accept(s) \/ Settle(s)
        \/ Sync

Spec == Init /\ [][Next]_vars

\* A hold or conflict on one section never refuses a write to another section
\* (refused records only writes refused while their own section was free).
NoCrossBlock == refused = {}
\* Sync never drops a change one copy made.
NoLostUpdate == ~lost
\* A conflict names only a section both copies changed.
ConflictOnlyWhereBoth == \A s \in Sections : conflict[s] => val["A"][s] # base[s] \/ val["B"][s] # base[s]
====
