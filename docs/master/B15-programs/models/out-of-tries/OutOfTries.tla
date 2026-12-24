---- MODULE OutOfTries ----
\* A run that used up its tries waits for "retry" or "end". A person who writes by hand what the run
\* could not should not have to say "retry" as well.
\* Two runs write the same record type. Each batch of tries may write (and still fail) or write nothing.
\* `ver` is the record's version and `last` who wrote it. A stuck run keeps the version it saw when it stopped.
EXTENDS Naturals
CONSTANTS Notices,        \* a stuck run goes on when the record changed since it stopped
          CountsPrograms, \* a change made by a program's run counts too
          MaxHand, MaxBatch
Runs == {"a", "b"}
VARIABLES st, saw, batches, ver, last, hand, read
vars == <<st, saw, batches, ver, last, hand, read>>

Init == /\ st = [r \in Runs |-> "trying"] /\ saw = [r \in Runs |-> 0]
        /\ batches = [r \in Runs |-> 0]
        /\ ver = 0 /\ last = "nobody" /\ hand = 0 /\ read = [r \in Runs |-> 0]

\* One batch of tries. It reads what is there, and it is finished once it reads what a person wrote.
Try(r) == /\ st[r] = "trying" /\ batches[r] < MaxBatch
          /\ batches' = [batches EXCEPT ![r] = @ + 1]
          /\ read' = [read EXCEPT ![r] = hand]
          /\ \E w \in BOOLEAN :
               /\ ver' = IF w THEN ver + 1 ELSE ver
               /\ last' = IF w THEN "program" ELSE last
               /\ saw' = [saw EXCEPT ![r] = ver']
          /\ st' = [st EXCEPT ![r] = "stuck"]
          /\ UNCHANGED hand

\* A person writes the record by hand, or changes it.
HandWrites == /\ hand < MaxHand /\ hand' = hand + 1 /\ ver' = ver + 1 /\ last' = "person"
              /\ UNCHANGED <<st, saw, batches, read>>

\* The next tick finds a stuck run whose record changed since it stopped.
GoesOn(r) == /\ Notices /\ st[r] = "stuck" /\ ver # saw[r]
             /\ (CountsPrograms \/ last = "person")
             /\ st' = [st EXCEPT ![r] = "trying"]
             /\ UNCHANGED <<saw, batches, ver, last, hand, read>>

Next == HandWrites \/ \E r \in Runs : Try(r) \/ GoesOn(r)
Spec == Init /\ [][Next]_vars /\ \A r \in Runs : WF_vars(Try(r)) /\ WF_vars(GoesOn(r))

\* A run tries at most once for itself and once for each thing a person does, so no model is called without end.
Bounded == \A r \in Runs : batches[r] <= 1 + hand
\* What a person wrote last, and no program wrote over, is read by every run in the end.
Noticed == \A r \in Runs : <>[](last = "person" => read[r] = hand)
====
