---- MODULE Approve ----
\* One draft, two people who may approve it, one button press each at a time, and an AI that can do all but touch a passkey.
EXTENDS Naturals, FiniteSets
CONSTANTS People, MaxQuestions, PasskeyNeeded, SightSigned, OnceOnly
VARIABLES verdict, by, saved, sight, right, qs, touched
vars == <<verdict, by, saved, sight, right, qs, touched>>
\* sight: what the change and all beneath it look like now. A question signs the sight its person had.
Init == verdict = "none" /\ by = "none" /\ saved = 0 /\ sight = 0 /\ right = People /\ qs = {} /\ touched = {}
Ask(p, a) == /\ Cardinality(qs) < MaxQuestions /\ verdict = "none" /\ p \in right
             /\ qs' = qs \cup {[id |-> Cardinality(qs) + 1, p |-> p, a |-> a, sight |-> sight, st |-> "asked"]}
             /\ UNCHANGED <<verdict, by, saved, sight, right, touched>>
\* The person touches their passkey for one question. The signed answer may arrive later, or many times.
Touch(q) == q.st = "asked" /\ touched' = touched \cup {[id |-> q.id, p |-> q.p, a |-> q.a, sight |-> q.sight]} /\ UNCHANGED <<verdict, by, saved, sight, right, qs>>
Expire(q) == q.st = "asked" /\ qs' = (qs \ {q}) \cup {[q EXCEPT !.st = "ended"]} /\ UNCHANGED <<verdict, by, saved, sight, right, touched>>
Signed(q) == \E t \in touched : t.id = q.id
Arrive(q) == /\ (q.st = "asked" \/ (~OnceOnly /\ q.st = "ended")) /\ (OnceOnly => verdict = "none") /\ q.p \in right
             /\ (PasskeyNeeded => Signed(q)) /\ (SightSigned => q.sight = sight)
             /\ verdict' = q.a /\ by' = q.p /\ saved' = IF q.a = "yes" THEN saved + 1 ELSE saved
             /\ qs' = (qs \ {q}) \cup {[q EXCEPT !.st = "ended"]} /\ UNCHANGED <<sight, right, touched>>
SomethingChanges == sight < 1 /\ verdict = "none" /\ sight' = sight + 1 /\ UNCHANGED <<verdict, by, saved, right, qs, touched>>
LosesRight(p) == p \in right /\ right' = right \ {p} /\ verdict = "none" /\ UNCHANGED <<verdict, by, saved, sight, qs, touched>>
Rest == UNCHANGED vars
Next == \/ \E p \in People, a \in {"yes", "no"} : Ask(p, a)
        \/ \E q \in qs : Touch(q) \/ Expire(q) \/ Arrive(q)
        \/ SomethingChanges \/ \E p \in People : LosesRight(p)
        \/ Rest
Spec == Init /\ [][Next]_vars
\* The rules.
OnlyAPasskeyDecides == verdict # "none" => \E t \in touched : t.p = by /\ t.a = verdict
ApprovedIsWhatWasSeen == verdict = "yes" => \E t \in touched : t.p = by /\ t.a = "yes" /\ t.sight = sight
SavedOnce == saved <= 1 /\ (saved = 1 <=> verdict = "yes")
OnlyWithTheRight == verdict # "none" => by \in right
====
