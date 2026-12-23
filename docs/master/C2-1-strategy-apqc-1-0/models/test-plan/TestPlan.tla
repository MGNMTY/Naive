------------------------------ MODULE TestPlan ------------------------------
(* One bet and two plans that may test it. A plan is a standard of proof fixed before the evidence; a bet is the
   claim it was written against. The rules: nothing is read before the standard is fixed, a claim stays what it was
   while a plan that was registered against it stands, and what replaces a plan was not replaced by it. *)
EXTENDS Naturals

CONSTANTS LooseBet, BringBackAnyway, ReadEarly, AnySuccessor

VARIABLES bet, claim, plan, standard, fixed, results, next
vars == <<bet, claim, plan, standard, fixed, results, next>>
Plans == {1, 2}
Other(p) == 3 - p
\* A plan whose claim and standard still count, a replaced one included: its verdict stays readable.
Stands(p) == plan[p] \in {"registered", "judged", "superseded"}

TypeOK == /\ bet \in {"absent", "proposed", "registered", "withdrawn"}
          /\ claim \in {1, 2}
          /\ plan \in [Plans -> {"absent", "draft", "registered", "judged", "superseded", "withdrawn"}]
          /\ standard \in [Plans -> {1, 2}]
          /\ fixed \in [Plans -> {<<0, 0>>} \cup ({1, 2} \X {1, 2})]
          /\ results \in [Plans -> BOOLEAN]
          /\ next \in [Plans -> BOOLEAN]

Init == /\ bet = "absent" /\ claim = 1
        /\ plan = [p \in Plans |-> "absent"] /\ standard = [p \in Plans |-> 1]
        /\ fixed = [p \in Plans |-> <<0, 0>>] /\ results = [p \in Plans |-> FALSE] /\ next = [p \in Plans |-> FALSE]

BetMove(from, to) == bet = from /\ bet' = to /\ UNCHANGED <<claim, plan, standard, fixed, results, next>>
BringBack == (BringBackAnyway \/ \A p \in Plans : ~Stands(p)) /\ BetMove("withdrawn", "proposed")
Reword == bet = "proposed" /\ claim' = 3 - claim /\ UNCHANGED <<bet, plan, standard, fixed, results, next>>

PlanMove(p, to) == plan' = [plan EXCEPT ![p] = to] /\ UNCHANGED <<bet, claim, standard, results>>
\* A draft says whether it replaces the other plan, and what passes.
Draft(p) == /\ plan[p] = "absent" /\ PlanMove(p, "draft") /\ UNCHANGED fixed
            /\ \E r \in BOOLEAN : next' = [next EXCEPT ![p] = r]
Rewrite(p) == /\ plan[p] = "draft" /\ standard' = [standard EXCEPT ![p] = 3 - @]
              /\ UNCHANGED <<bet, claim, plan, fixed, results, next>>
Register(p) == /\ plan[p] = "draft" /\ (bet = "registered" \/ (LooseBet /\ bet = "proposed"))
               /\ PlanMove(p, "registered") /\ fixed' = [fixed EXCEPT ![p] = <<claim, standard[p]>>] /\ UNCHANGED next
Observe(p) == /\ plan[p] = "registered" \/ (ReadEarly /\ plan[p] = "draft")
              /\ results' = [results EXCEPT ![p] = TRUE] /\ UNCHANGED <<bet, claim, plan, standard, fixed, next>>
Judge(p) == plan[p] = "registered" /\ results[p] /\ PlanMove(p, "judged") /\ UNCHANGED <<fixed, next>>
Supersede(p) == /\ plan[p] \in {"registered", "judged"} /\ next[Other(p)]
                /\ (AnySuccessor \/ plan[Other(p)] \in {"registered", "judged"})
                /\ PlanMove(p, "superseded") /\ UNCHANGED <<fixed, next>>
Withdraw(p) == plan[p] \in {"draft", "registered"} /\ PlanMove(p, "withdrawn") /\ UNCHANGED <<fixed, next>>

Next == \/ BetMove("absent", "proposed") \/ BetMove("proposed", "registered") \/ BetMove("registered", "withdrawn")
        \/ BetMove("proposed", "withdrawn") \/ BringBack \/ Reword
        \/ \E p \in Plans : Draft(p) \/ Rewrite(p) \/ Register(p) \/ Observe(p) \/ Judge(p) \/ Supersede(p) \/ Withdraw(p)
        \/ UNCHANGED vars
Spec == Init /\ [][Next]_vars

\* The claim and the standard are the ones the plan was registered with, as long as it counts.
FixedAsRegistered == \A p \in Plans : Stands(p) => fixed[p] = <<claim, standard[p]>>
\* Nothing was read while the standard could still be written.
StandardFirst == \A p \in Plans : plan[p] = "draft" => ~results[p]
\* Two plans never replace each other.
NeverEachOther == ~(plan[1] = "superseded" /\ plan[2] = "superseded")
=============================================================================
