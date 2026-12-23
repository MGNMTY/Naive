---- MODULE SubjectQuestion ----
\* The loop in ask mode, for a program that runs once for each subject. A person is asked before anything starts. Many
\* subjects fall due at once, so one question names them all, and the answer acts once on each subject it names.
\*
\* One    TRUE: a program has at most one question open. FALSE: one question for each subject that is due.
\* Frozen TRUE: a question names the subjects that were due when it was filed. FALSE: one that falls due later joins it.
\* Keyed  TRUE: a question names each subject with the run it follows, so an old answer never acts on a new occurrence.
EXTENDS Naturals, FiniteSets
CONSTANTS One, Frozen, Keyed, MaxOcc
VARIABLES st, occ, qs, read, started
vars == <<st, occ, qs, read, started>>
Subjects == {"a", "b"}
\* st: idle, due, asked, running.  occ: the subject's occurrence, a new one each time it falls due.
\* qs: the questions, each with the subjects it names (with their occurrence), whether it is open, start or skip.
\* read: what the person had before them when they answered.  started: every occurrence the loop started.
Name(s) == <<s, occ[s]>>
Open == {q \in qs : q.said = "open"}
Init == /\ st = [s \in Subjects |-> "idle"] /\ occ = [s \in Subjects |-> 0] /\ qs = {} /\ read = {} /\ started = {}
FallDue(s) == /\ st[s] = "idle" /\ occ[s] < MaxOcc
              /\ occ' = [occ EXCEPT ![s] = @ + 1]
              /\ IF ~Frozen /\ Open # {}
                   THEN /\ st' = [st EXCEPT ![s] = "asked"]
                        /\ qs' = {IF q.said = "open" THEN [q EXCEPT !.names = @ \cup {<<s, occ[s] + 1>>}] ELSE q : q \in qs}
                   ELSE st' = [st EXCEPT ![s] = "due"] /\ UNCHANGED qs
              /\ UNCHANGED <<read, started>>
DueNow == {s \in Subjects : st[s] = "due"}
Groups == IF One THEN {DueNow} ELSE {{s} : s \in DueNow}
Ask == /\ (One => Open = {})
       /\ \E due \in Groups :
            /\ due # {}
            /\ qs' = qs \cup {[names |-> {Name(s) : s \in due}, shown |-> {Name(s) : s \in due}, said |-> "open"]}
            /\ st' = [s \in Subjects |-> IF s \in due THEN "asked" ELSE st[s]]
       /\ UNCHANGED <<occ, read, started>>
Answer(q, a) == /\ q.said = "open" /\ qs' = (qs \ {q}) \cup {[q EXCEPT !.said = a]}
                /\ read' = read \cup q.shown /\ UNCHANGED <<st, occ, started>>
\* the answer covers a subject when it names this occurrence of it, or any occurrence when questions are not keyed
Covers(q, s) == IF Keyed THEN Name(s) \in q.names ELSE \E n \in q.names : n[1] = s
Act(q, s) == /\ st[s] \in {"due", "asked"} /\ q.said \in {"start", "skip"} /\ Covers(q, s)
             /\ st' = [st EXCEPT ![s] = IF q.said = "start" THEN "running" ELSE "idle"]
             /\ started' = IF q.said = "start" THEN started \cup {Name(s)} ELSE started
             /\ UNCHANGED <<occ, qs, read>>
End(s) == /\ st[s] = "running" /\ st' = [st EXCEPT ![s] = "idle"] /\ UNCHANGED <<occ, qs, read, started>>
Quiet == (\A s \in Subjects : st[s] = "idle" /\ occ[s] = MaxOcc) /\ UNCHANGED vars
Next == (\E s \in Subjects : FallDue(s) \/ End(s)) \/ Ask \/ (\E q \in qs : Answer(q, "start") \/ Answer(q, "skip") \/ \E s \in Subjects : Act(q, s)) \/ Quiet
Spec == Init /\ [][Next]_vars /\ WF_vars(Ask) /\ WF_vars(\E q \in qs : \E s \in Subjects : Act(q, s)) /\ WF_vars(\E q \in qs : Answer(q, "start") \/ Answer(q, "skip"))

\* a program has one question open at most, however many subjects are due
OneQuestion == Cardinality(Open) <= 1
\* the loop starts only an occurrence a person had before them when they said start
OnlyWhatWasRead == started \subseteq read
\* a subject that is due is asked about and settled in the end
NoneForgotten == \A s \in Subjects : (st[s] = "due") ~> (st[s] \in {"running", "idle"})
====
