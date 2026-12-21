---- MODULE Inherit ----
\* Naive inherits the complete-architecture standard from a pinned Daedalus release.
\* Release v adds rule v. Naive's main may break rules; a shrink-only baseline lists the ones it breaks today.
EXTENDS Naturals, FiniteSets
CONSTANTS MaxV, CheckLatest, GateUpgrade, GrowAnywhere
Rules(v) == 1..v
VARIABLES released, pin, fails, baseline, admitted, last
Checker == IF CheckLatest THEN released ELSE pin
vars == <<released, pin, fails, baseline, admitted, last>>

Init == /\ released = 1 /\ pin = 1
        /\ fails = {1} /\ baseline = {1} /\ admitted = {1}
        /\ last = "start"

\* Daedalus cuts a release that adds one rule; the rule may already fail on Naive's main.
Release == /\ released < MaxV
           /\ released' = released + 1
           /\ \E hit \in BOOLEAN : fails' = IF hit THEN fails \cup {released + 1} ELSE fails
           /\ last' = "daedalus"
           /\ UNCHANGED <<pin, baseline, admitted>>

\* A Naive pull request that breaks rule r merges only when its CI passes.
NaiveMerge == \E r \in 1..MaxV :
           /\ r \notin fails
           /\ fails' = fails \cup {r}
           /\ baseline' = IF GrowAnywhere THEN baseline \cup {r} ELSE baseline
           /\ (fails' \cap Rules(Checker)) \subseteq baseline'
           /\ last' = "naive"
           /\ UNCHANGED <<released, pin, admitted>>

\* A Naive pull request fixes a rule and lowers the list in the same change.
NaiveFix == \E r \in fails :
           /\ fails' = fails \ {r}
           /\ baseline' = baseline \ {r}
           /\ last' = "naive"
           /\ UNCHANGED <<released, pin, admitted>>

\* The upgrade pull request moves the pin to the newest release.
\* Gated: its CI runs the new release, so the new rules' failures are found and admitted to the list in that PR.
Upgrade == /\ pin < released
           /\ pin' = released
           /\ LET new == fails \cap (Rules(released) \ Rules(pin)) IN
                /\ baseline' = IF GateUpgrade THEN baseline \cup new ELSE baseline
                /\ admitted' = IF GateUpgrade THEN admitted \cup new ELSE admitted
           /\ last' = "naive"
           /\ UNCHANGED <<released, fails>>

Done == released = MaxV /\ pin = MaxV /\ UNCHANGED vars

Next == Release \/ NaiveMerge \/ NaiveFix \/ Upgrade \/ Done

\* Rules
PinIsReleased == pin <= released
MainGreenAtPin == (fails \cap Rules(pin)) \subseteq baseline
CIGreen == (fails \cap Rules(Checker)) \subseteq baseline
OnlyUpgradeGrowsList == baseline \subseteq admitted
====
