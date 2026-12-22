---- MODULE SeenBySigner ----
\* A person opens a draft, reads version `read`, and signs an approval. An editor may amend the draft first. When the
\* draft moved, the door either judges the same signed act again (AGAIN) or gives it back to the person, who reads again.
EXTENDS Naturals
CONSTANTS AGAIN, Max
VARIABLES version, read, pc, approved
vars == <<version, read, pc, approved>>
Init == version = 1 /\ read = 0 /\ pc = "reading" /\ approved = 0
Read == pc = "reading" /\ read' = version /\ pc' = "signed" /\ UNCHANGED <<version, approved>>
Amend == approved = 0 /\ version < Max /\ version' = version + 1 /\ UNCHANGED <<read, pc, approved>>
Admit == pc = "signed" /\ UNCHANGED <<version, read>>
  /\ IF AGAIN \/ read = version THEN approved' = version /\ pc' = "done" ELSE pc' = "reading" /\ UNCHANGED approved
Done == pc = "done" /\ UNCHANGED vars
Next == Read \/ Amend \/ Admit \/ Done
Spec == Init /\ [][Next]_vars
ApprovedWhatWasRead == approved # 0 => approved = read
====
