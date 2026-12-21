# Nouns, definitions and metrics: the 6.0 worked example

Companion to [the nouns view](README.md), moved here word for word on 2026-12-21. Section numbers in the text are the README's.

APQC: "Managing interactions with current customers after the delivery of products and services."

| Slot | Value |
|---|---|
| verb | manage (coordinate: the object is a process noun) |
| object | customer interaction (one interaction on the timeline, [C5](../C5-channels-activities-conversations-identity-and-con/README.md)) |
| restriction | about a delivered product or service (a delivery record exists), in any relationship state |
| trigger | the customer raises an inquiry, complaint or warranty claim, or a recall reaches them |
| purpose | resolve it and keep the customer able to use what was delivered |

Authored: "Manage customer interactions about delivered products and services."

The restriction is on the delivery, not on the customer. A former customer still claims warranty and still receives recalls. Restricting 6.0 to current customers leaves those with no owner (section 7).

Customer states are not a new statechart. A customer is a role on the [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md) relationship (party x role):

- C3's "lapsed" is a prospect gone quiet. A committed customer never lapses.
- A customer who stopped buying stays committed, with an inactive cause.
- A missed payment is a state of the receivable, owned by 9.2.4. The customer stays a customer.
- Ended stays ended (C3 `EndedStays`), so a win-back opens a new relationship that cites the ended one.

| Interaction | Owner |
|---|---|
| presale inquiry (prospect) | 3.5.1 Manage leads/opportunities |
| support, warranty, recall (delivered) | 6.0 |
| collection (overdue receivable) | 9.2.4 Manage and process collections |
| win back (inactive or ended) | 3.5.2.N1 Re-engage inactive and former customers (new) |

APQC has no element that re-engages former customers. 3.5.2.N1 is added under 3.5.2 Manage customers and accounts, because winning a customer back is a sale. The authored 6.0 definition and 3.5.2.N1 are not built.

Agreed 2026-12-16 03:10Z (message cmsg_01TRojivaFzywKqAKrsycdv8X88C8yZe3Jfqf2C1ZJ2BiJ).
