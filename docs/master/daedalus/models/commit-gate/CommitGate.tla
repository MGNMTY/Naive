---- MODULE CommitGate ----
\* One change to the code, from the first edit to main (EE-787). A rule is a build record that covers the file and names
\* its design, or says why it has none. HOOK: git asks for the rule at each commit. COUNTRAN: a test counts for a function
\* only when it ran it; loading the file is not enough. NAMED: that test says which rule it holds.
EXTENDS Naturals
CONSTANTS HOOK, COUNTRAN, NAMED, MAX
VARIABLES rule, edited, commits, bare, test, says, landed
vars == <<rule, edited, commits, bare, test, says, landed>>

Init == rule = FALSE /\ edited = FALSE /\ commits = 0 /\ bare = FALSE /\ test = "none" /\ says = FALSE /\ landed = FALSE

Open == ~landed
WriteRule == Open /\ ~rule /\ rule' = TRUE /\ UNCHANGED <<edited, commits, bare, test, says, landed>>
\* An edit adds a function no test has run yet. A test that loads the file still loads it.
Edit == Open /\ ~edited /\ edited' = TRUE /\ test' = (IF test = "runs" THEN "loads" ELSE test) /\ UNCHANGED <<rule, commits, bare, says, landed>>
WriteTest == Open /\ test' \in {"loads", "runs"} /\ says' \in BOOLEAN /\ UNCHANGED <<rule, edited, commits, bare, landed>>
Commit == /\ Open /\ edited /\ commits < MAX
          /\ (HOOK => rule)
          /\ commits' = commits + 1 /\ edited' = FALSE /\ bare' = (bare \/ ~rule)
          /\ UNCHANGED <<rule, test, says, landed>>
\* The preflight, before a push and on GitHub, reads the commit and never what is only edited.
Land == /\ Open /\ commits > 0 /\ ~edited /\ rule
        /\ (test = "runs" \/ (~COUNTRAN /\ test = "loads"))
        /\ (NAMED => says)
        /\ landed' = TRUE /\ UNCHANGED <<rule, edited, commits, bare, test, says>>
Done == landed /\ UNCHANGED vars
Next == WriteRule \/ Edit \/ WriteTest \/ Commit \/ Land \/ Done

NoCodeWithoutARule == ~bare
LandedCodeRan == landed => test = "runs"
LandedTestHoldsARule == landed => says
Spec == Init /\ [][Next]_vars
====
