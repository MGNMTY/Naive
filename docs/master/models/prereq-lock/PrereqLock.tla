---- MODULE PrereqLock ----
\* The prerequisite lock (EE-217) with declared writes (section 7).
\* A route is refused when every workflow that declares writing it is blocked.
\* Intake drafts the telos and closes only once the telos exists; 1.1.4 requires intake closed.
CONSTANT IntakeDeclares   \* TRUE: intake declares its telos write
VARIABLES telos, intakeClosed
Writers == IF IntakeDeclares THEN {"intake", "p114"} ELSE {"p114"}
Blocked(w) == w = "p114" /\ ~intakeClosed
Open == \E w \in Writers : ~Blocked(w)
Init == telos = FALSE /\ intakeClosed = FALSE
WriteTelos == Open /\ ~telos /\ telos' = TRUE /\ UNCHANGED intakeClosed
CloseIntake == telos /\ ~intakeClosed /\ intakeClosed' = TRUE /\ UNCHANGED telos
Next == WriteTelos \/ CloseIntake
Done == telos /\ intakeClosed
NoDeadlock == ENABLED Next \/ Done
Spec == Init /\ [][Next]_<<telos, intakeClosed>>
====
