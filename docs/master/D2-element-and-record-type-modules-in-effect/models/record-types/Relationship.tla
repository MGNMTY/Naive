---- MODULE Relationship ----
\* The relationship lifecycle of the schema-generated kind relationship, from the design in the relationships view (C3, models/relationship).
\* Written from its transitions block, one row per move. who: person, system (code), draft (an `anyone` event that
\* writes a draft), act (an `anyone` event that commits or records something).
EXTENDS Naturals, Sequences
CONSTANT Narrowed
Rows == <<
    [e |-> "create", from |-> "absent", to |-> "proposed", who |-> "draft"],
    [e |-> "accept", from |-> "proposed", to |-> "prospect", who |-> "person"],
    [e |-> "drop", from |-> "proposed", to |-> "dropped", who |-> "person"],
    [e |-> "contact", from |-> "prospect", to |-> "contacted", who |-> "person"],
    [e |-> "engage", from |-> "contacted", to |-> "engaged", who |-> "system"],
    [e |-> "decline", from |-> "contacted", to |-> "declined", who |-> "system"],
    [e |-> "decline", from |-> "engaged", to |-> "declined", who |-> "system"],
    [e |-> "lapse", from |-> "contacted", to |-> "lapsed", who |-> "system"],
    [e |-> "lapse", from |-> "engaged", to |-> "lapsed", who |-> "system"],
    [e |-> "re-engage", from |-> "declined", to |-> "contacted", who |-> "person"],
    [e |-> "re-engage", from |-> "lapsed", to |-> "contacted", who |-> "person"],
    [e |-> "commit", from |-> "engaged", to |-> "committed", who |-> "person"],
    [e |-> "end", from |-> "committed", to |-> "ended", who |-> "person"]
  >>
Absorbing == {"dropped", "ended"}
VARIABLES status, by, held
INSTANCE Acts
====
