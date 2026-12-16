---- MODULE NoneFound ----
\* E1 of B16 5.2: activity 1.1.1.1 "Identify competitors" when the market may truly hold none.
\* The worker drafts competitor records, or a "none found" research synthesis with its searches.
\* A person confirms or rejects that synthesis. The exit check passes on cited competitors, or on
\* none found and approved by a person, which grades the run lower. Unmet sends it back to drafting.
EXTENDS Naturals

CONSTANTS NoneBranch, PersonGate

Markets == {"some", "none"}

VARIABLES market, comps, finding, act, grade

vars == <<market, comps, finding, act, grade>>

Init ==
  /\ market \in Markets
  /\ comps = 0
  /\ finding = "absent"
  /\ act = "open"
  /\ grade = "full"

\* The worker drafts. It finds competitors only where some exist; where none exist it records the search.
Draft ==
  /\ act = "open" /\ comps = 0 /\ finding = "absent"
  /\ IF market = "some"
       THEN comps' = 1 /\ UNCHANGED finding
       ELSE finding' = "drafted" /\ UNCHANGED comps
  /\ UNCHANGED <<market, act, grade>>

\* The person answers truthfully: approve when the market has none.
Confirm ==
  /\ act = "open" /\ finding = "drafted"
  /\ finding' = IF market = "none" THEN "approved" ELSE "rejected"
  /\ UNCHANGED <<market, comps, act, grade>>

CompetitorsPass == comps > 0
NonePass == NoneBranch /\ comps = 0 /\ (IF PersonGate THEN finding = "approved" ELSE finding \in {"drafted", "approved"})

Check ==
  /\ act = "open" /\ (comps > 0 \/ finding # "absent")
  /\ (PersonGate => finding # "drafted")
  /\ IF CompetitorsPass THEN act' = "met" /\ UNCHANGED grade
     ELSE IF NonePass THEN act' = "met" /\ grade' = "lower"
     ELSE act' = "unmet" /\ UNCHANGED grade
  /\ UNCHANGED <<market, comps, finding>>

\* Unmet goes back to drafting with the reason: the draft is cleared and written again.
Return ==
  /\ act = "unmet"
  /\ act' = "open" /\ comps' = 0 /\ finding' = "absent"
  /\ UNCHANGED <<market, grade>>

Stop == act = "met" /\ UNCHANGED vars

Next == Draft \/ Confirm \/ Check \/ Return \/ Stop

Spec == Init /\ [][Next]_vars /\ WF_vars(Draft) /\ WF_vars(Confirm) /\ WF_vars(Check) /\ WF_vars(Return)

\* Rules
NoneMetOnlyApproved == (act = "met" /\ comps = 0) => finding = "approved"
NoneMetGradedLower == (act = "met" /\ comps = 0) => grade = "lower"
\* A true "none" is an answer: the run reaches met instead of looping unmet until a person ends it.
EventuallyMet == <>(act = "met")
====
