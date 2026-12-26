---- MODULE Rerun ----
\* A person runs a process again from one of its steps. The old run is over. Its steps are Look, Plan, Price and Write, in
\* the order of the program, and the person names Write. Look is listed first and reads what Write makes, as "Identify
\* competitors" reads a later activity of process 1.1.1. Price is worked out from what Plan makes. The records of a step may stop passing its check at any time
\* before the new run looks, somebody else may start the same process, and the process that drives the run may die once.
EXTENDS Naturals
CONSTANTS Together, Recheck, Follow, Chain, Claim, PersonOnly, NewRun
VARIABLES old, passes, asked, opens, mark, up, decided, carried, unproven, ran, crashed
vars == <<old, passes, asked, opens, mark, up, decided, carried, unproven, ran, crashed>>

Steps == {"look", "plan", "price", "write"}
Before == {"look", "plan", "price"}
Follows == {"look"}

\* old: how the first run stands.  passes: whose records pass their check now.  asked: who asked for the rerun.
\* opens: how many runs of the process are open.  mark: whether the open run says which run and step it runs again from.
\* decided: whether the new run has worked out what it carries.  unproven: what it carried that did not pass then.
Init == /\ old = "over" /\ passes = Steps /\ asked = "nobody" /\ opens = 0 /\ mark = FALSE /\ up = TRUE
        /\ decided = FALSE /\ carried = {} /\ unproven = {} /\ ran = {} /\ crashed = FALSE

Free == opens = 0 \/ ~Claim
APersonAsks == /\ asked = "nobody" /\ Free /\ asked' = "person" /\ opens' = opens + 1 /\ mark' = Together
               /\ old' = IF NewRun THEN old ELSE "changed"
               /\ UNCHANGED <<passes, up, decided, carried, unproven, ran, crashed>>
AnAgentAsks == /\ ~PersonOnly /\ asked = "nobody" /\ Free /\ asked' = "agent" /\ opens' = opens + 1 /\ mark' = Together
               /\ UNCHANGED <<old, passes, up, decided, carried, unproven, ran, crashed>>
\* somebody else starts the process in the ordinary way
SomebodyStarts == /\ asked = "nobody" /\ opens = 0 /\ opens' = 1
                  /\ UNCHANGED <<old, passes, asked, mark, up, decided, carried, unproven, ran, crashed>>
TheirRunEnds == /\ asked = "nobody" /\ opens = 1 /\ opens' = 0
                /\ UNCHANGED <<old, passes, asked, mark, up, decided, carried, unproven, ran, crashed>>
TheMarkIsWritten == /\ asked # "nobody" /\ up /\ ~mark /\ ~decided /\ ~crashed /\ mark' = TRUE
                    /\ UNCHANGED <<old, passes, asked, opens, up, decided, carried, unproven, ran, crashed>>
ARecordChanges == /\ ~decided /\ \E s \in Before : s \in passes /\ passes' = passes \ {s}
                  /\ UNCHANGED <<old, asked, opens, mark, up, decided, carried, unproven, ran, crashed>>
TheProcessDies == /\ asked # "nobody" /\ up /\ ~crashed /\ ran # Steps /\ up' = FALSE /\ crashed' = TRUE
                  /\ UNCHANGED <<old, passes, asked, opens, mark, decided, carried, unproven, ran>>
SomebodyPicksItUp == /\ ~up /\ up' = TRUE
                     /\ UNCHANGED <<old, passes, asked, opens, mark, decided, carried, unproven, ran, crashed>>
\* an open run with no mark is an ordinary run, so it carries nothing
ItDecidesWhatToCarry ==
  /\ asked # "nobody" /\ up /\ ~decided /\ (mark \/ crashed) /\ decided' = TRUE
  /\ carried' = IF mark THEN {s \in Before : (Recheck => s \in passes) /\ (Follow => s \notin Follows)
                                         /\ (Chain /\ s = "price" => "plan" \in passes)} ELSE {}
  /\ unproven' = carried' \ passes /\ ran' = carried'
  /\ UNCHANGED <<old, passes, asked, opens, mark, up, crashed>>
AStepRuns == /\ up /\ decided /\ \E s \in Steps \ ran : ran' = ran \cup {s}
             /\ UNCHANGED <<old, passes, asked, opens, mark, up, decided, carried, unproven, crashed>>
Over == ran = Steps /\ UNCHANGED vars

Next == APersonAsks \/ AnAgentAsks \/ SomebodyStarts \/ TheirRunEnds \/ TheMarkIsWritten \/ ARecordChanges \/ TheProcessDies
        \/ SomebodyPicksItUp \/ ItDecidesWhatToCarry \/ AStepRuns \/ Over
Spec == Init /\ [][Next]_vars /\ WF_vars(SomebodyPicksItUp) /\ WF_vars(TheMarkIsWritten) /\ WF_vars(ItDecidesWhatToCarry) /\ WF_vars(AStepRuns)

\* the new run knows it is a rerun when it decides, whoever picks it up
StaysARerun == decided => mark
\* it carries only what passes its check at that moment
CarriesOnlyProven == unproven = {}
\* it carries nothing that was worked out from what is made again
CarriesNothingBuiltOnIt == carried \cap Follows = {}
\* nor from a step before it that runs again because its records no longer pass
CarriesNothingBuiltOnRedone == "price" \in carried => "plan" \in carried
\* the step the person named always runs
TheNamedStepRuns == "write" \notin carried
\* one run of a process at a time
OneRunOpen == opens <= 1
\* the run it runs again from stays as it was
TheOldRunStands == old = "over"
\* only a person runs a run again
APersonAsked == asked # "agent"
\* once asked, it is finished
Finishes == (asked # "nobody") ~> (ran = Steps)
====
