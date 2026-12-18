---- MODULE Relationship ----
\* One party in one role (party x role), plus the role's coverage answer.
EXTENDS Naturals
CONSTANTS PersonOnlyCommit, LapseOnlyOpen, CoverageMoves, Quiet

States == {"none","proposed","dropped","prospect","contacted","engaged","committed","declined","lapsed","ended"}
Actors == {"person","agent","evidence","clock"}

VARIABLES st, roleState, align, evidence, quiet, committedBy, contactedBy, lapsedFrom
vars == <<st, roleState, align, evidence, quiet, committedBy, contactedBy, lapsedFrom>>

Init == /\ st = "none" /\ roleState = "unchecked" /\ align = "unknown" /\ evidence = 0
        /\ quiet = 0 /\ committedBy = "-" /\ contactedBy = "-" /\ lapsedFrom = "-"

Open == {"contacted","engaged"}

\* The founder answers "no one" for the role.
AnswerNone == /\ roleState = "unchecked" /\ st \in {"none","dropped"}
              /\ roleState' = "checkedNone" /\ UNCHANGED <<st, align, evidence, quiet, committedBy, contactedBy, lapsedFrom>>
\* An agent proposes a prospect matched to the stakeholder profile.
Propose == /\ st = "none" /\ st' = "proposed" /\ UNCHANGED <<roleState, align, evidence, quiet, committedBy, contactedBy, lapsedFrom>>
\* Only a person accepts or drops a proposal.
Accept == /\ st = "proposed" /\ st' = "prospect"
          /\ roleState' = IF CoverageMoves THEN "has" ELSE roleState
          /\ UNCHANGED <<align, evidence, quiet, committedBy, contactedBy, lapsedFrom>>
Drop == /\ st = "proposed" /\ st' = "dropped" /\ UNCHANGED <<roleState, align, evidence, quiet, committedBy, contactedBy, lapsedFrom>>
\* Only a person reaches out (a signed act sent through a connection).
Contact == /\ st = "prospect" /\ st' = "contacted" /\ contactedBy' = "person" /\ quiet' = 0
           /\ UNCHANGED <<roleState, align, evidence, committedBy, lapsedFrom>>
\* Evidence: a recorded next step from the meeting moves contacted to engaged.
Engage == /\ st = "contacted" /\ st' = "engaged" /\ evidence' = (IF evidence < 2 THEN evidence + 1 ELSE evidence) /\ quiet' = 0
          /\ UNCHANGED <<roleState, align, committedBy, contactedBy, lapsedFrom>>
\* Evidence sets alignment; alignment is never asserted without it.
Observe(a) == /\ st \in Open \cup {"committed"} /\ evidence < 2
              /\ align' = a /\ evidence' = evidence + 1 /\ quiet' = 0
              /\ UNCHANGED <<st, roleState, committedBy, contactedBy, lapsedFrom>>
Decline == /\ st \in Open /\ st' = "declined" /\ evidence' = evidence + (IF evidence < 2 THEN 1 ELSE 0)
           /\ UNCHANGED <<roleState, align, quiet, committedBy, contactedBy, lapsedFrom>>
Commit(who) == /\ st = "engaged" /\ (PersonOnlyCommit => who = "person")
               /\ st' = "committed" /\ committedBy' = who
               /\ UNCHANGED <<roleState, align, evidence, quiet, contactedBy, lapsedFrom>>
Tick == /\ quiet < Quiet /\ st \in Open \cup {"committed"} /\ quiet' = quiet + 1
        /\ UNCHANGED <<st, roleState, align, evidence, committedBy, contactedBy, lapsedFrom>>
Lapse == /\ quiet = Quiet /\ (IF LapseOnlyOpen THEN st \in Open ELSE st \in Open \cup {"committed"})
         /\ lapsedFrom' = st /\ st' = "lapsed"
         /\ UNCHANGED <<roleState, align, evidence, quiet, committedBy, contactedBy>>
Reengage == /\ st \in {"declined","lapsed"} /\ st' = "contacted" /\ quiet' = 0
            /\ UNCHANGED <<roleState, align, evidence, committedBy, contactedBy, lapsedFrom>>
End == /\ st = "committed" /\ st' = "ended" /\ UNCHANGED <<roleState, align, evidence, quiet, committedBy, contactedBy, lapsedFrom>>
Done == /\ st \in {"ended","dropped"} /\ UNCHANGED vars

Next == AnswerNone \/ Propose \/ Accept \/ Drop \/ Contact \/ Engage
        \/ \E a \in {"aligned","partly","not"} : Observe(a)
        \/ Decline \/ (\E w \in {"person","agent"} : Commit(w))
        \/ Tick \/ Lapse \/ Reengage \/ End \/ Done

Spec == Init /\ [][Next]_vars

OnlyPersonCommits == st \in {"committed","ended"} => committedBy = "person"
OnlyPersonContacts == contactedBy \in {"-","person"}
NoLapseAfterCommit == lapsedFrom \in {"-","contacted","engaged"}
AlignmentHasEvidence == align # "unknown" => evidence > 0
CoverageHonest == roleState = "checkedNone" => st \in {"none","proposed","dropped"}
TypeOK == st \in States
EndedStays == [][st = "ended" => st' = "ended"]_vars
====
