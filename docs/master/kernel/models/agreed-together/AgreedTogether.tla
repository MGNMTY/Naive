---- MODULE AgreedTogether ----
\* Two people make a contract. Its wording has a version. Each consents to the wording they read, and it is in force
\* once both have. An offer may be reworded, which starts the consents again. The rule: the wording in force is the one
\* each party consented to.
\* MODE "design": a new wording clears the consents, a consent names the wording its signer read, and once it is in
\* force no one person changes what it says.
\* MODE "lone": once it is in force one person may change it, as a person may change what a person alone approved.
\* MODE "kept": a new wording leaves the consents that were given.
\* MODE "unread": a consent counts for the wording that stands when it lands.
EXTENDS Naturals
CONSTANTS MODE, Max
VARIABLES state, wording, read, consents, agreed
vars == <<state, wording, read, consents, agreed>>
Parties == {"ada", "ben"}
Init == state = "offered" /\ wording = 1 /\ read = [p \in Parties |-> 0] /\ consents = {} /\ agreed = [p \in Parties |-> 0]
Read(p) == state = "offered" /\ read' = [read EXCEPT ![p] = wording] /\ UNCHANGED <<state, wording, consents, agreed>>
Reword == /\ state = "offered" /\ wording < Max /\ wording' = wording + 1
          /\ consents' = (IF MODE = "kept" THEN consents ELSE {}) /\ UNCHANGED <<state, read, agreed>>
Consent(p) == /\ state = "offered" /\ read[p] > 0 /\ p \notin consents /\ (read[p] = wording \/ MODE = "unread")
              /\ consents' = consents \cup {p} /\ agreed' = [agreed EXCEPT ![p] = read[p]]
              /\ state' = (IF consents' = Parties THEN "in_force" ELSE state) /\ UNCHANGED <<wording, read>>
Revise == state = "in_force" /\ MODE = "lone" /\ wording < Max /\ wording' = wording + 1 /\ UNCHANGED <<state, read, consents, agreed>>
Next == (\E p \in Parties : Read(p) \/ Consent(p)) \/ Reword \/ Revise \/ UNCHANGED vars
InForceIsAgreed == state = "in_force" => \A p \in Parties : agreed[p] = wording
====
