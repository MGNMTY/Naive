---- MODULE Extension ----
\* One box, one extension, one node of a kind the extension carries.
\* Version 1 of the kind has states a, b, c. Version 2 drops c (renamed d) and ships a migration c -> d.
\* Config Migrate = TRUE: an upgrade runs the migration in the same act. FALSE: the upgrade only swaps the code.
\* Config Gate = TRUE: the door admits an event of the kind only while the box has the extension enabled.
EXTENDS Naturals
CONSTANTS Migrate, Gate
States == [v \in {1, 2} |-> IF v = 1 THEN {"none", "a", "b", "c"} ELSE {"none", "a", "b", "d"}]
VARIABLES enabled, version, node, steppedWhileOff
vars == <<enabled, version, node, steppedWhileOff>>

Init == enabled = FALSE /\ version = 1 /\ node = "none" /\ steppedWhileOff = FALSE

Enable  == ~enabled /\ enabled' = TRUE /\ UNCHANGED <<version, node, steppedWhileOff>>
Disable == enabled /\ enabled' = FALSE /\ UNCHANGED <<version, node, steppedWhileOff>>   \* nodes stay, read-only
Moves(v) == IF v = 1 THEN {<<"none","a">>, <<"a","b">>, <<"b","c">>} ELSE {<<"none","a">>, <<"a","b">>, <<"b","d">>}
Step == /\ (enabled \/ ~Gate)
        /\ \E m \in Moves(version) : m[1] = node /\ node' = m[2]
        /\ steppedWhileOff' = (steppedWhileOff \/ ~enabled)
        /\ UNCHANGED <<enabled, version>>
Upgrade == /\ version = 1 /\ version' = 2
           /\ node' = IF Migrate /\ node = "c" THEN "d" ELSE node
           /\ UNCHANGED <<enabled, steppedWhileOff>>

Next == Enable \/ Disable \/ Step \/ Upgrade
Spec == Init /\ [][Next]_vars

\* Every node is in a state its installed kind knows.
KnownState == node \in States[version]
\* No node of the kind moves while its box has the extension switched off.
NoMoveWhileOff == ~steppedWhileOff
Safe == KnownState /\ NoMoveWhileOff
====
