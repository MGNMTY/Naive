----------------------------- MODULE TargetGap -----------------------------
\* One part of a target architecture (EE-266) and the gap between it and its baseline (EE-269), as the two node
\* kinds target-part and gap run them on the one machine (EE-300). A person or an agent may add a part; only a
\* person accepts, amends or removes one. A gap is read only on an accepted part: the evidence reader fires a
\* reading, and only a person chooses change-the-thing or change-the-target, the second with a reason. When the
\* target changes, the old gap is superseded and the person's new part starts a fresh gap.
\*
\* Three guards are constants so a config can drop one: PartGuard refuses an agent's accept, amend or remove;
\* ChoiceGuard refuses an agent's choice on the gap; ReasonGuard refuses change-the-target with no reason.
EXTENDS Naturals
CONSTANTS PartGuard, ChoiceGuard, ReasonGuard

Actors == {"person", "agent"}
Readings == {"matches", "differs"}   \* an unknown baseline is read as differs, because nothing evidenced equals the target

VARIABLES part, acceptedBy, gap, decidedBy, reason
vars == <<part, acceptedBy, gap, decidedBy, reason>>

Init == /\ part = "absent" /\ acceptedBy = "none"
        /\ gap = "unread" /\ decidedBy = "none" /\ reason = FALSE

\* The door: a person's act passes; an agent's passes only when the guard is off.
May(a, guard) == a = "person" \/ ~guard

\* target-part: add is anyone's, from absent.
Add(a) == /\ part = "absent" /\ part' = "proposed"
          /\ UNCHANGED <<acceptedBy, gap, decidedBy, reason>>
\* target-part: accept, from absent or proposed, a person's (door-elsewhere for an agent).
Accept(a) == /\ part \in {"absent", "proposed"} /\ May(a, PartGuard)
             /\ part' = "accepted" /\ acceptedBy' = a
             /\ UNCHANGED <<gap, decidedBy, reason>>
\* target-part: amend an accepted part, a person's. The amended value is the amender's.
Amend(a) == /\ part = "accepted" /\ May(a, PartGuard) /\ acceptedBy # a
            /\ acceptedBy' = a
            /\ UNCHANGED <<part, gap, decidedBy, reason>>
\* target-part: remove an accepted part, a person's. Its gap is read no more.
Remove(a) == /\ part = "accepted" /\ May(a, PartGuard)
             /\ part' = "absent" /\ acceptedBy' = "none"
             /\ gap' = "unread" /\ decidedBy' = "none" /\ reason' = FALSE

\* gap: the evidence reader's reading of the baseline, a reaction nobody refuses. Rows as in kinds/gap.ts.
Read(r) == /\ part = "accepted"
           /\ \/ r = "matches" /\ gap \in {"unread", "changing_thing"} /\ gap' = "met"
              \/ r = "differs" /\ gap \in {"unread", "met"} /\ gap' = "open"
           /\ UNCHANGED <<part, acceptedBy, decidedBy, reason>>
\* gap: a person chooses to bring what was made to the target.
ChangeThing(a) == /\ gap = "open" /\ May(a, ChoiceGuard)
                  /\ gap' = "changing_thing" /\ decidedBy' = a
                  /\ UNCHANGED <<part, acceptedBy, reason>>
\* gap: a person changes the target instead, with a reason (the has-reason guard).
ChangeTarget(a, why) == /\ gap = "open" /\ May(a, ChoiceGuard) /\ (why \/ ~ReasonGuard)
                        /\ gap' = "target_changed" /\ decidedBy' = a /\ reason' = why
                        /\ UNCHANGED <<part, acceptedBy>>
\* The decision's merge writes the new part, stamped accepted by the one who decided, and a fresh gap starts on it.
\* target_changed is absorbing for the old gap node; resetting the variables is the new part's new gap node.
Supersede == /\ gap = "target_changed"
             /\ acceptedBy' = decidedBy /\ gap' = "unread" /\ decidedBy' = "none" /\ reason' = FALSE
             /\ UNCHANGED part

Next == \/ \E a \in Actors : Add(a) \/ Accept(a) \/ Amend(a) \/ Remove(a) \/ ChangeThing(a)
        \/ \E a \in Actors, why \in BOOLEAN : ChangeTarget(a, why)
        \/ \E r \in Readings : Read(r)
        \/ Supersede

Spec == Init /\ [][Next]_vars

\* Rules
\* An accepted part's value is a person's choice.
AcceptedByPerson == part = "accepted" => acceptedBy = "person"
\* A gap is read only on an accepted part.
GapOnAcceptedPart == gap # "unread" => part = "accepted"
\* Only a person's decision takes a gap off open.
DecidedByPerson == gap \in {"changing_thing", "target_changed"} => decidedBy = "person"
\* A changed target always carries the reason a person gave.
TargetChangedHasReason == gap = "target_changed" => reason
=============================================================================
