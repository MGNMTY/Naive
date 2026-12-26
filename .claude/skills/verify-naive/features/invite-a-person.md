# Invite a person to an interview

A founder invites one person they know, says yes to the mail, and one invitation is kept, also when the computer dies while it is sent. It is not built: the play fails today, and passes when it is there.

## Sub-features

- `asked`: process 1.1.2 asks whom to invite.
- `sent-once`: the founder says yes, the program dies halfway, and the mail still goes out once.
- `kept`: one row says who was invited, how, and that it was sent.
- `guest-page`: the invited person opens the link.

## How to get to it (user POV)

- Type `naive process 1.1.2`.
- The invited person opens the link in the mail.

## Driving it with run-use.ts

Preconditions: none. No mail is sent, because nothing on main sends one from a play.

- **Play it.** The use and its recording are in `packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/`. Run `run-use.ts` on `invite-a-person.use.ts` there. Exit 1 today.
- **End state, once built.** The last two steps show one row with the status `sent`, and the guest's page.

## Gotchas

- On an empty business 1.1.2 is blocked: it waits for process 1.1.1 and a pre-registration.
- The words in `sees` are what a founder should read. When the real words differ, change the use in the same pull request that builds the feature, and play it again.
