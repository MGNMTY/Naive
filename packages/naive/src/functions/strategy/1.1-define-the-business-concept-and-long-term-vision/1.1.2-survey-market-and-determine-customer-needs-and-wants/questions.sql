-- What 1.1.2 asks of its data. Every column of ./tables.sql is here for one of these.
\echo '1. Who may I still ask?'
select c.id, c.customer_type from contact c where c.said_no_at is null
  and not exists (select 1 from outreach o where o.business = c.business and o.contact = c.id and o.direction = 'out' and o.status not in ('failed', 'cancelled')) order by 1;
\echo '2. Who was asked and has not answered? (one reminder is due)'
select o.contact, o.channel, o.happened_at::date as asked_on from outreach o where o.purpose = 'invite' and o.status in ('sent', 'no-answer')
  and not exists (select 1 from outreach r where r.business = o.business and r.contact = o.contact and (r.purpose = 'remind' or r.status = 'answered')) order by 1;
\echo '3. Which channel gets answers?'
select channel, count(*) filter (where purpose = 'invite') as asked, count(*) filter (where answer = 'yes') as said_yes from outreach where status not in ('waiting-for-yes', 'failed', 'cancelled') group by 1 order by 1;
\echo '4. How many interviews were held, for each customer type?'
select c.customer_type, i.held_by, count(*) as held from interview i join contact c on c.business = i.business and c.id = i.contact where i.status = 'held' and consent_since(i.business, i.came_from, false) is not null group by 1, 2 order by 1, 2;
\echo '5. Which held interviews has nobody read for needs yet?'
select i.id from interview i where i.status = 'held' and not exists (select 1 from interview_need x where x.business = i.business and x.interview = i.id) order by 1;
\echo '6. Which need did the most people raise without being asked?'
select n.wording, n.kind, count(*) filter (where x.unprompted) as unprompted, count(*) filter (where x.ranked_first) as put_it_first, count(*) filter (where x.pays_for_workaround) as already_pay
  from interview_need x join need n on n.business = x.business and n.id = x.need join interview i on i.business = x.business and i.id = x.interview
  where consent_since(i.business, i.came_from, false) is not null group by 1, 2 order by 3 desc, 4 desc;
\echo '7. What did the guest agree to, for each talk that is still to come?'
select i.id, i.starts_at::date as on_day, consent_since(i.business, i.came_from, true) is not null as may_record, consent_since(i.business, i.came_from, false) is not null as may_keep_what_they_say,
  exists (select 1 from consent c where c.business = i.business and c.outreach = i.came_from) as answered from interview i where i.status = 'booked' order by i.starts_at;
