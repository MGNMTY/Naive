---- MODULE ArchGraph ----
\* The architecture graph: desired state (what the master design declares) vs actual state (folders on main).
\* Two places P (where the design says the module lives) and Q (anywhere else).
\* A module node's state is derived from the two. The placement check must fail whenever the repo and the
\* design disagree. Config TreeWalk = TRUE: the check walks every folder on main. FALSE: it reads only
\* folders a hand-kept registry lists (today's packages/daedalus/scripts/layers.json, which covers only source files).
EXTENDS Naturals
CONSTANTS TreeWalk
Places == {"P", "Q"}
VARIABLES declared, folders, listed, code
vars == <<declared, folders, listed, code>>

Init == declared = FALSE /\ folders = {} /\ listed = {} /\ code = FALSE

\* Design moves: a view declares the module at P, or the declaration is deleted (five-step delete).
Declare  == ~declared /\ declared' = TRUE /\ UNCHANGED <<folders, listed, code>>
Retire   == declared /\ declared' = FALSE /\ UNCHANGED <<folders, listed, code>>
\* Repo moves: create a folder (an agent may forget the registry), move it, delete it, merge code into it.
Create(p)  == p \notin folders /\ folders' = folders \cup {p}
              /\ (listed' = listed \cup {p} \/ listed' = listed) /\ UNCHANGED <<declared, code>>
Move(p, q) == p \in folders /\ q \notin folders /\ folders' = (folders \ {p}) \cup {q}
              /\ listed' = listed /\ UNCHANGED <<declared, code>>     \* git mv: a hand-kept registry does not follow
Remove(p)  == p \in folders /\ folders' = folders \ {p} /\ listed' = listed \ {p} /\ code' = FALSE /\ UNCHANGED declared
Build      == "P" \in folders /\ code' = TRUE /\ UNCHANGED <<declared, folders, listed>>

Next == Declare \/ Retire \/ \E p \in Places : Create(p) \/ Remove(p) \/ \E q \in Places : (p # q /\ Move(p, q))
     \/ Build
Spec == Init /\ [][Next]_vars

\* The module node's state, derived on every read, never stored.
State == IF ~declared /\ folders = {} THEN "absent"
         ELSE IF ~declared THEN "orphan"                       \* a folder no view asks for (agents/ today)
         ELSE IF "Q" \in folders THEN "misplaced"               \* a folder away from where its view says
         ELSE IF folders = {} THEN "declared"
         ELSE IF code THEN "built" ELSE "scaffolded"

\* What the placement check sees.
Seen == IF TreeWalk THEN folders ELSE folders \cap listed
CheckFails == (~declared /\ Seen # {}) \/ (declared /\ "Q" \in Seen)

\* The rule: the check fails exactly when the module is orphan or misplaced.
Truthful == CheckFails <=> State \in {"orphan", "misplaced"}
====
