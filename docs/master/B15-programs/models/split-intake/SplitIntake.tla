---- MODULE SplitIntake ----
\* A program that runs once for each record of one type, where the activity that creates the record is also the one in
\* which a person accepts it, such as process 4.1.8 for each quality standard. Two products. The person answers about "b",
\* maybe with a no and why first, and never about "a", the silent one. An accepted standard is told to whoever makes the
\* product, and each new order may name another maker.
\*
\* Split  TRUE: the intake runs the tasks up to the last one that creates the record, and closes. The rest of the activity,
\*        the person included, is in the record's own run. FALSE: the whole activity is in the intake.
\* Again  who writes the next draft after a no. "intake": a record that ends starts the intake. "run": the run that heard
\*        the no writes it. "nobody": a record that ends starts nothing.
\* Half   TRUE: the intake does not count its part as the activity met. FALSE: it does, so what follows opens there.
\* Last   TRUE: the split falls right after the last create. FALSE: right before the person, so the intake also runs the
\*        tasks between the two, which rewrite every draft there is.
\* Near   TRUE: a record both runs read starts the run of the standard that is for the same product as well as the intake.
\*        FALSE: it starts the intake alone, as rule 3 says for a program that is not split.
EXTENDS Naturals
CONSTANTS Split, Again, Half, Last, Near, MaxNo, MaxOrder
VARIABLES known, st, nos, orders, told, intake, dueI, open, dueR, step, early, moved
vars == <<known, st, nos, orders, told, intake, dueI, open, dueR, step, early, moved>>

Products == {"a", "b"}
Silent == {"a"}
\* known: the product is on record.  st: its newest standard: none, draft, accepted, no.  nos: how often a person said no.
\* orders: how many orders name it.  told: the orders its standard was told for.  intake: none, working, waiting.
\* open: how many runs ask or work for its standard.  step: what the run does: none, working, waiting.  dueI, dueR: due.
\* early: something was told that nobody accepted.  moved: a program changed a draft a person was being asked about.
Init == /\ known = [p \in Products |-> FALSE] /\ st = [p \in Products |-> "none"] /\ nos = [p \in Products |-> 0]
        /\ orders = [p \in Products |-> 0] /\ told = orders /\ intake = "none" /\ dueI = FALSE
        /\ open = [p \in Products |-> 0] /\ dueR = [p \in Products |-> FALSE] /\ step = [p \in Products |-> "none"]
        /\ early = FALSE /\ moved = FALSE

Live(p) == st[p] \in {"draft", "accepted"}
Owed(p) == known[p] /\ st[p] \in {"none", "no"}

NewProduct(p) == /\ ~known[p] /\ known' = [known EXCEPT ![p] = TRUE] /\ dueI' = TRUE
                 /\ UNCHANGED <<st, nos, orders, told, intake, open, dueR, step, early, moved>>
NewOrder(p) == /\ known[p] /\ orders[p] < MaxOrder /\ orders' = [orders EXCEPT ![p] = @ + 1] /\ dueI' = TRUE
               /\ dueR' = [dueR EXCEPT ![p] = @ \/ (Split /\ Near /\ Live(p))]
               /\ UNCHANGED <<known, st, nos, told, intake, open, step, early, moved>>

IntakeStarts == /\ dueI /\ intake = "none" /\ intake' = "working" /\ dueI' = FALSE
                /\ UNCHANGED <<known, st, nos, orders, told, open, dueR, step, early, moved>>
IntakeDrafts == /\ intake = "working"
                /\ st' = [p \in Products |-> IF Owed(p) THEN "draft" ELSE st[p]]
                /\ dueR' = [p \in Products |-> dueR[p] \/ (Split /\ Owed(p))]
                /\ moved' = (moved \/ (~Last /\ \E p \in Products : st[p] = "draft" /\ step[p] = "waiting"))
                /\ early' = (early \/ (~Half /\ \E p \in Products : Owed(p)))
                /\ intake' = IF Split THEN "none" ELSE IF \E p \in Products : st'[p] = "draft" THEN "waiting" ELSE "none"
                /\ told' = IF Split THEN told ELSE [p \in Products |-> IF st'[p] = "accepted" /\ intake' = "none" THEN orders[p] ELSE told[p]]
                /\ UNCHANGED <<known, nos, orders, dueI, open, step>>

\* A record has one run. A draft the run itself wrote after a no is another record, so it is due a run of its own.
RunStarts(p) == /\ dueR[p] /\ Live(p) /\ (open[p] = 0 \/ (Again = "run" /\ nos[p] > 0 /\ open[p] < 2))
                /\ open' = [open EXCEPT ![p] = @ + 1] /\ step' = [step EXCEPT ![p] = "working"] /\ dueR' = [dueR EXCEPT ![p] = FALSE]
                /\ UNCHANGED <<known, st, nos, orders, told, intake, dueI, early, moved>>
RunWorks(p) == /\ step[p] = "working"
               /\ IF st[p] = "draft" THEN step' = [step EXCEPT ![p] = "waiting"] /\ UNCHANGED <<open, told>>
                  ELSE /\ step' = [step EXCEPT ![p] = "none"] /\ open' = [open EXCEPT ![p] = 0]
                       /\ told' = [told EXCEPT ![p] = orders[p]]
               /\ UNCHANGED <<known, st, nos, orders, intake, dueI, dueR, early, moved>>

Asked(p) == st[p] = "draft" /\ (IF Split THEN step[p] = "waiting" ELSE intake = "waiting")
PersonSaysYes(p) == /\ p \notin Silent /\ Asked(p) /\ st' = [st EXCEPT ![p] = "accepted"]
                    /\ step' = IF Split THEN [step EXCEPT ![p] = "working"] ELSE step
                    /\ intake' = IF Split THEN intake ELSE "working"
                    /\ UNCHANGED <<known, nos, orders, told, dueI, open, dueR, early, moved>>
\* A no with a reason ends the record. Its run finds nothing left to do and ends.
PersonSaysNo(p) == /\ p \notin Silent /\ Asked(p) /\ nos[p] < MaxNo /\ nos' = [nos EXCEPT ![p] = @ + 1]
                   /\ IF ~Split THEN /\ st' = [st EXCEPT ![p] = "no"] /\ intake' = "working" /\ UNCHANGED <<step, open, dueI, dueR>>
                      ELSE IF Again = "run" THEN /\ dueR' = [dueR EXCEPT ![p] = TRUE] /\ UNCHANGED <<st, step, open, intake, dueI>>
                      ELSE /\ st' = [st EXCEPT ![p] = "no"] /\ step' = [step EXCEPT ![p] = "none"] /\ open' = [open EXCEPT ![p] = 0]
                           /\ dueR' = [dueR EXCEPT ![p] = FALSE] /\ dueI' = (dueI \/ Again = "intake") /\ UNCHANGED intake
                   /\ UNCHANGED <<known, orders, told, early, moved>>
Quiet == /\ \A p \in Products : known[p] /\ orders[p] = MaxOrder /\ step[p] # "working" /\ (dueR[p] => open[p] > 0 \/ ~Live(p))
         /\ intake # "working" /\ (dueI => intake = "waiting") /\ UNCHANGED vars

Next == IntakeStarts \/ IntakeDrafts \/ Quiet
        \/ \E p \in Products : NewProduct(p) \/ NewOrder(p) \/ RunStarts(p) \/ RunWorks(p) \/ PersonSaysYes(p) \/ PersonSaysNo(p)
Spec == Init /\ [][Next]_vars /\ WF_vars(IntakeStarts) /\ WF_vars(IntakeDrafts)
        /\ \A p \in Products : WF_vars(RunStarts(p)) /\ WF_vars(RunWorks(p)) /\ WF_vars(PersonSaysYes(p) \/ PersonSaysNo(p))

\* a draft is asked about in one run
OneQuestion == \A p \in Products : open[p] <= 1
\* nothing is told that no person accepted
AcceptedOnly == ~early
\* what a person is asked about is not rewritten by a program meanwhile
AskedStands == ~moved
\* once nothing works, waits or is due for a product, its standard is accepted and told for every order
NothingForgotten == \A p \in Products : (known[p] /\ intake = "none" /\ ~dueI /\ open[p] = 0 /\ ~dueR[p]) => st[p] = "accepted" /\ told[p] = orders[p]
\* the product a person does answer about is served, whatever the silent one waits for
NoneHeldUp == <>[](known["b"] => st["b"] = "accepted" /\ told["b"] = orders["b"])
====
