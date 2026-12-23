---- MODULE MailDay ----
\* The sign-in codes one day's mail is spent on (D13; packages/hosted/src/accounts/limits.ts). The numbers are small ones that
\* stand to each other as the live ones do. Every asker here but the account holders is a flood: addresses nobody has an account
\* for, one after another, from FLOODS networks. Late in any hour a founder comes from a network that was not there yet.
\* Each .cfg but design.cfg leaves one rule out, and manynetworks.cfg says what the rules do not stop.
EXTENDS Naturals
CONSTANTS
  FLOODS,      \* from how many networks the flood comes
  KEEPS,       \* a share of the day is kept for people with an account
  OPENS,       \* the share of new addresses opens hour by hour, and not at once
  FIRSTAHEAD,  \* at most half of what is open goes to networks that asked already
  FREE         \* a refused request is not counted
Day == 14 Hours == 3 FirstShare == 4 EachHour == 2 OfOnePlace == 6
ForAccounts == 6                       \* Day - FirstShare - (Hours - 1) * EachHour
Nets == 1..FLOODS
VARIABLES hour, all, new, again, place, accounts
vars == <<hour, all, new, again, place, accounts>>
Init == hour = 0 /\ all = 0 /\ new = 0 /\ again = 0 /\ place = [n \in Nets |-> 0] /\ accounts = 0

Open == IF ~KEEPS THEN Day ELSE IF OPENS THEN FirstShare + EachHour * hour ELSE FirstShare + EachHour * (Hours - 1)
Half == Open \div 2
\* Whether a network that asked before (or not) gets a code now.
Room(before) == all < Day /\ new < Open /\ (FIRSTAHEAD /\ before => again < Half)

Flood(n) == LET before == place[n] > 0  mails == place[n] < OfOnePlace /\ Room(before) IN
  /\ mails \/ (~FREE /\ all < Day)     \* a request that is refused is a step only when it is counted
  /\ all' = all + 1 /\ new' = IF mails \/ ~FREE THEN new + 1 ELSE new
  /\ again' = IF before THEN again + 1 ELSE again
  /\ place' = [place EXCEPT ![n] = IF @ < OfOnePlace THEN @ + 1 ELSE @]
  /\ UNCHANGED <<hour, accounts>>
AccountAsks == accounts < ForAccounts /\ all < Day /\ all' = all + 1 /\ accounts' = accounts + 1 /\ UNCHANGED <<hour, new, again, place>>
Hour == hour < Hours - 1 /\ hour' = hour + 1 /\ UNCHANGED <<all, new, again, place, accounts>>
Next == (\E n \in Nets : Flood(n)) \/ AccountAsks \/ Hour
Spec == Init /\ [][Next]_vars

\* Rules
WithinTheDay == all <= Day
AccountsAreServed == accounts < ForAccounts => all < Day   \* whoever has an account gets a code, whatever the flood does
FoundersAreServed == Room(FALSE)                            \* and so does a founder who comes from a network of their own
\* When a flood did take all that was open, the next hour opens some again.
MoreOpens == hour < Hours - 1 /\ new >= Open => new < Open + EachHour /\ all < Day
====
