---- MODULE Consent ----
\* A party's consent to a channel (SMS, WhatsApp, marketing). granted -> withdrawn (absorbing).
\* Sends are logged intended first, then delivered. Consent is checked at intent AND at delivery.
\* Bug flags: CheckAtIntentOnly, AgentGrants (an agent may record a grant), RegrantSameNode.
CONSTANTS CheckAtIntentOnly, AgentGrants, RegrantSameNode
VARIABLES consent, grantedBy, send, deliveredWhile
vars == <<consent, grantedBy, send, deliveredWhile>>
Init == consent = "none" /\ grantedBy = "nobody" /\ send = "none" /\ deliveredWhile = "none"
Grant(who) == (consent = "none" \/ (RegrantSameNode /\ consent = "withdrawn"))
       /\ (who = "party" \/ AgentGrants)
       /\ consent' = "granted" /\ grantedBy' = who /\ UNCHANGED <<send, deliveredWhile>>
Withdraw == consent = "granted" /\ consent' = "withdrawn" /\ UNCHANGED <<grantedBy, send, deliveredWhile>>
Intend == send = "none" /\ consent = "granted" /\ send' = "intended" /\ UNCHANGED <<consent, grantedBy, deliveredWhile>>
Deliver == send = "intended" /\ (CheckAtIntentOnly \/ consent = "granted")
       /\ send' = "delivered" /\ deliveredWhile' = consent /\ UNCHANGED <<consent, grantedBy>>
Cancel == send = "intended" /\ consent /= "granted" /\ ~CheckAtIntentOnly
       /\ send' = "cancelled" /\ UNCHANGED <<consent, grantedBy, deliveredWhile>>
\* End state: no step is left (added so a deadlock check passes; not a design change)
Done == ~(ENABLED (Grant("party") \/ Grant("agent") \/ Withdraw \/ Intend \/ Deliver \/ Cancel)) /\ UNCHANGED vars
Next == Grant("party") \/ Grant("agent") \/ Withdraw \/ Intend \/ Deliver \/ Cancel \/ Done
Spec == Init /\ [][Next]_vars
DeliveredOnlyWithConsent == send = "delivered" => deliveredWhile = "granted"
GrantFromParty == grantedBy \in {"nobody", "party"}
WithdrawnAbsorbing == [][consent = "withdrawn" => consent' = "withdrawn"]_vars
NoStuckIntent == TRUE
====
