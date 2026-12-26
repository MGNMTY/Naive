---- MODULE Register ----
\* The shared register lifecycle of these schema-generated kinds: channel, segment, inventory-item, lot, architecture-principle, configuration-item, instruction-file, service, content-group, data-set, environmental-aspect, quality-characteristic, sustainability-topic.
\* Written from their transitions blocks, one row per move. who: person, system (code), draft (an `anyone` event that
\* writes a draft), act (an `anyone` event that commits or records something).
EXTENDS Naturals, Sequences
CONSTANT Narrowed
Rows == <<
    [e |-> "create", from |-> "absent", to |-> "proposed", who |-> "draft"],
    [e |-> "activate", from |-> "proposed", to |-> "active", who |-> "person"],
    [e |-> "retire", from |-> "active", to |-> "retired", who |-> "person"],
    [e |-> "retire-proposed", from |-> "proposed", to |-> "retired", who |-> "draft"]
  >>
Absorbing == {"retired"}
VARIABLES status, by, held
INSTANCE Acts
====
