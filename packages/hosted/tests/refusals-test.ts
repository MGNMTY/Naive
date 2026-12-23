// What the Naive platform refuses, each time by someone who tries it: a wrong code, an ended one, a mailbox without the
// passkey, another person's passkey, a stolen session, a sign-up cut short (D13, EE-363).
import assert from "node:assert/strict";
import { addsPasskey, boxesOf, calls, mailCount, mailRefuses, naive, newComputer, newDevice, oneWorld, openedPage, opensPage, personTest, provesMailbox, readMail, reads, saysMine, sessionOf, shownCode, shownPage, signerOf, signsUp, skipsSecond, startWorld, trouble, usesPasskey, valueIn, type Who, world } from "./person.ts";

oneWorld();
const from = { get origin() { return world().platform.origin; } };

const person = (name: string): Who => ({ address: `${name.toLowerCase()}@example.com`, name: `${name} Example`, country: "US", zone: "America/Chicago", organization: `${name}'s Works` });
const PAST = "2000-01-01T00:00:00.000Z";
const run = (sql: string, ...values: (string | number)[]) => world().platform.database().prepare(sql).bind(...values).run();
const one = <T>(sql: string, ...values: (string | number)[]) => world().platform.database().prepare(sql).bind(...values).first<T>();
const linkOf = (page: string): string => page.split("#")[1]!;
/** A wrong code of the same length as the right one. */
const wrong = (code: string): string => String((Number(code) + 1) % 1_000_000).padStart(6, "0");

/** Someone at a terminal with an address, stopped at the question for the code. */
const asksForCode = async (address: string, computer = newComputer()) => {
  const already = await mailCount(world(), address);
  const terminal = naive(world(), computer, "sign-up");
  await terminal.sees("Your email address:");
  terminal.types(address);
  await terminal.sees("The code (or press Enter for a new one):");
  return { terminal, computer, mail: await readMail(world(), address, already) };
};

personTest("a wrong code is refused and the right one still works", async () => {
  const { terminal, mail } = await asksForCode("wrong@example.com");
  terminal.types(wrong(mail.code));
  await terminal.sees("That code does not work.");
  terminal.types(mail.code);
  await terminal.sees("Waiting for your passkey.");
  await terminal.closes();
});

personTest("an ended code is refused, and a new one can be asked for with one key", async () => {
  const { terminal, mail } = await asksForCode("late@example.com");
  await run(`update "verification" set "expiresAt" = ?`, PAST);
  terminal.types(mail.code);
  await terminal.sees("That code does not work. A code is good once, for 5 minutes and 3 tries");
  await terminal.sees("The code (or press Enter for a new one):");
  terminal.types("");
  const fresh = await readMail(world(), "late@example.com", 1);
  await terminal.sees("The code (or press Enter for a new one):");
  terminal.types(fresh.code);
  await terminal.sees("Waiting for your passkey.");
  await terminal.closes();
});

personTest("a used code opens nothing a second time", async () => {
  const first = await asksForCode("twice@example.com");
  first.terminal.types(first.mail.code);
  await first.terminal.sees("Waiting for your passkey.");
  const again = await calls(world(), "/v1/sign-up/start", { body: { address: "twice@example.com", code: first.mail.code, key: `${"A".repeat(59)}=`, device: "a Mac" } });
  assert.equal(again.status, 422);
  assert.equal(again.body["why"], "wrong-code");
  await first.terminal.closes();
});

personTest("a wrong code gets one and the same answer, whether the address never asked, asked not long ago, or guessed too often", async () => {
  const guess = (address: string) => calls(world(), "/v1/sign-up/start", { body: { address, code: "000000", key: `${"A".repeat(59)}=`, device: "a Mac" } });
  const never = await guess("never@example.com");
  await calls(world(), "/v1/sign-up/code", { body: { address: "once@example.com" } });
  await run(`update "verification" set "expiresAt" = ?`, PAST);
  assert.deepEqual(await guess("once@example.com"), never);
  await calls(world(), "/v1/sign-up/code", { body: { address: "often@example.com" } });
  for (let i = 0; i < 5; i++) assert.deepEqual(await guess("often@example.com"), never);
});

personTest("three wrong tries end a code, and the right one is refused after them", async () => {
  const { terminal, mail } = await asksForCode("guess@example.com");
  for (let i = 0; i < 3; i++) { terminal.types(wrong(mail.code)); await terminal.sees("That code does not work."); }
  terminal.types(mail.code);
  await terminal.sees("That code does not work.");
  await terminal.closes();
});

personTest("a guesser cannot go on by asking for new codes: five an hour for one address", async () => {
  const ask = () => calls(world(), "/v1/sign-up/code", { body: { address: "flood@example.com" } });
  for (let i = 0; i < 5; i++) assert.equal((await ask()).status, 200);
  const sixth = await ask();
  assert.equal(sixth.status, 429);
  assert.match(String(sixth.body["message"]), /at most 5 codes an hour/);
  assert.equal(await mailCount(world(), "flood@example.com"), 5);
  assert.equal((await calls(world(), "/v1/sign-up/code", { body: { address: "FLOOD@Example.com" } })).status, 429, "another spelling is the same mailbox");
});

personTest("the mailbox alone does not open an account that has a passkey, and cannot add another passkey", async () => {
  const ada = person("Ada");
  await signsUp(world(), ada);
  // Someone who can read Ada's mail, on another computer with no passkey of hers.
  const computer = newComputer();
  const thief = await newDevice(world());
  const terminal = naive(world(), computer, "sign-in");
  await provesMailbox(world(), terminal, ada.address);
  assert.match(terminal.screen(), /a mailed code alone does not/);
  await opensPage(terminal, thief);
  assert.match(await reads(thief.page, "Let your command line in?"), /A mailed code alone does not open an account/);
  assert.equal(await thief.page.getByRole("button", { name: "Add a passkey" }).isVisible(), false);
  await thief.page.getByRole("button", { name: "Use my passkey" }).click();
  assert.match(await trouble(thief.page), /No passkey was used/);
  // Going round the page does not help either.
  const added = await calls(world(), "/passkey/add/options", { body: { link: linkOf(shownPage(terminal)), typed: shownCode(terminal) }, headers: from });
  assert.equal(added.status, 422);
  assert.equal(added.body["why"], "has-passkey");
  assert.equal(sessionOf(computer), undefined);
  await terminal.closes();
});

personTest("two pages open for a new account: two passkeys are made, both owners say yes at once, and one counts", async () => {
  const [a, b] = [newComputer(), newComputer()];
  const [phone, laptop] = [await newDevice(world(), "phone"), await newDevice(world())];
  const first = naive(world(), a, "sign-up"); await provesMailbox(world(), first, "race@example.com");
  const second = naive(world(), b, "sign-up"); await provesMailbox(world(), second, "race@example.com");
  await opensPage(first, phone); await opensPage(second, laptop);
  await reads(phone.page, "Add your passkey"); await reads(laptop.page, "Add your passkey");
  await Promise.all([phone, laptop].map((d) => d.page.getByRole("button", { name: "Add a passkey" }).click()));
  await Promise.all([phone, laptop].map(async (d) => { await reads(d.page, "Let your command line in?"); await d.page.getByRole("button", { name: "Use my passkey" }).click(); }));
  await first.sees("Did you make it yourself"); await second.sees("Did you make it yourself");
  first.types("yes"); second.types("yes");
  const said = await Promise.all([first, second].map((t) => t.sees(/You are signed in\.|Your passkeys changed in between, so nothing was done here/)));
  assert.equal(said.filter((screen) => screen.includes("You are signed in.")).length, 1);
  const row = await one<{ n: number }>(`select count(*) as n from "passkey" where "name" = 'first' and "userId" = (select "userId" from "deviceCode" order by rowid desc limit 1)`);
  assert.equal(row!.n, 1);
  await first.closes(); await second.closes();
});

personTest("another account's passkey does not finish the request, and nobody is signed in", async () => {
  const [grace, linus] = [person("Grace"), person("Linus")];
  await signsUp(world(), grace);
  const { device: linusDevice } = await signsUp(world(), linus);
  const computer = newComputer();
  const terminal = naive(world(), computer, "sign-in");
  await provesMailbox(world(), terminal, grace.address);
  await usesPasskey(terminal, linusDevice);
  assert.match(await trouble(linusDevice.page), /That passkey belongs to another account, so nothing was signed in/);
  assert.equal(sessionOf(computer), undefined);
  assert.equal((await linusDevice.context.cookies()).some((c) => c.name.endsWith("session_token")), false, "the browser is not left signed in");
  await terminal.closes();
});

personTest("a person sent someone else's page cannot open it, and is told to close it; with the code too, their passkey is another account's", async () => {
  const [ruth, eve] = [person("Ruth"), person("Eve")];
  const { device: ruthDevice } = await signsUp(world(), ruth);
  await signsUp(world(), eve);
  // Eve starts a request of her own and sends Ruth the page.
  const eveComputer = newComputer();
  const eveTerminal = naive(world(), eveComputer, "sign-in");
  await provesMailbox(world(), eveTerminal, eve.address);
  await ruthDevice.page.goto(shownPage(eveTerminal));
  assert.match(await reads(ruthDevice.page, "Type the code from your command line"), /If somebody sent you this page or a code, close the page/);
  await ruthDevice.page.getByLabel("The code").fill("ABCD-EFGH");
  await ruthDevice.page.getByRole("button", { name: "Go on" }).click();
  assert.match(await trouble(ruthDevice.page), /not the code your command line shows/);
  // She sends the code as well, and Ruth types it.
  await opensPage(eveTerminal, ruthDevice);
  await ruthDevice.page.getByRole("button", { name: "Use my passkey" }).click();
  assert.match(await trouble(ruthDevice.page), /belongs to another account/);
  assert.equal(sessionOf(eveComputer), undefined);
  // "This was not me" ends the request, and Eve's command line stops.
  await ruthDevice.page.getByRole("button", { name: "This was not me" }).click();
  await reads(ruthDevice.page, "Nothing was signed in");
  await eveTerminal.sees("You said on the page that this was not you");
  assert.equal(await eveTerminal.ends(), 1);
});

personTest("an ended page adds nothing, and the command line says how to go on", async () => {
  const computer = newComputer();
  const device = await newDevice(world(), "phone");
  const terminal = naive(world(), computer, "sign-up");
  await provesMailbox(world(), terminal, "slow@example.com");
  await opensPage(terminal, device);
  await reads(device.page, "Add your passkey");
  await run(`update "deviceCode" set "expiresAt" = ? where "status" = 'pending'`, PAST);
  await device.page.getByRole("button", { name: "Add a passkey" }).click();
  assert.match(await trouble(device.page), /That took too long, or was done already. Run naive sign-up again/);
  await terminal.sees("That took too long, or was done already. Run naive sign-up again");
  assert.equal(await terminal.ends(), 1);
  assert.equal((await device.passkeys()).length, 0);
});

personTest("a page that cannot reach Naive says that, and the same button works when the connection is back", async () => {
  const terminal = naive(world(), newComputer(), "sign-up"), { page } = await newDevice(world(), "phone");
  await provesMailbox(world(), terminal, "train@example.com");
  await page.route("**/passkey/request", (route) => route.abort());
  await page.goto(shownPage(terminal));
  await page.getByLabel("The code").fill(shownCode(terminal));
  await page.getByRole("button", { name: "Go on" }).click();
  assert.match(await trouble(page), /Naive could not be reached\. Check your connection and try again\./);
  await page.unroute("**/passkey/request");
  await page.getByRole("button", { name: "Go on" }).click();
  await reads(page, "Add your passkey");
  await terminal.closes();
});

personTest("a page whose secret was changed or guessed opens nothing", async () => {
  const terminal = naive(world(), newComputer(), "sign-up");
  await provesMailbox(world(), terminal, "forge@example.com");
  const typed = shownCode(terminal), [code, seal] = linkOf(shownPage(terminal)).split(".") as [string, string];
  for (const link of [code, `${code}.`, `${code}.${seal.slice(0, -1)}`, `${code}.${"A".repeat(seal.length)}`, "", "."]) {
    const said = await calls(world(), "/passkey/request", { body: { link, typed }, headers: from });
    assert.equal(said.status, 422, link);
    assert.equal(said.body["why"], "expired-link");
  }
  await terminal.closes();
});

// Every program on a computer can read what another was started with, and the command line starts a browser with the page.
personTest("the address a browser was started with opens nothing and adds nothing without the code", async () => {
  const computer = newComputer(), terminal = naive(world(), computer, "sign-up");
  await provesMailbox(world(), terminal, "argv@example.com");
  const seen = await openedPage(computer), link = linkOf(seen), code = shownCode(terminal);
  assert.equal(seen, shownPage(terminal), "it is the page the terminal shows");
  assert.equal(seen.includes(code) || seen.includes(code.replace("-", "")), false);
  assert.equal(Buffer.from(link.split(".")[0]!, "base64url").toString().includes(code.replace("-", "")), false, "nor is the code inside the link");
  for (const typed of ["", "AAAA-AAAA", code.slice(0, 8)]) for (const path of ["/passkey/request", "/passkey/add/options", "/passkey/touch/options", "/passkey/refuse"]) {
    const said = await calls(world(), path, { body: { link, typed }, headers: from });
    assert.deepEqual([said.status, said.body["why"]], [422, "not-typed"], `${path} with "${typed}"`);
  }
  // Typed as a person does, in small letters and with a space.
  assert.equal((await calls(world(), "/passkey/request", { body: { link, typed: code.toLowerCase().replace("-", " ") }, headers: from })).status, 200);
  await terminal.closes();
});

personTest("a passkey that somebody else made on the page counts for nothing: the terminal says which was made, and its owner says no", async () => {
  const opal = person("Opal"), computer = newComputer(), theirs = await newDevice(world()), terminal = naive(world(), computer, "sign-up");
  await provesMailbox(world(), terminal, opal.address);
  // Somebody who sees her screen is first.
  await opensPage(terminal, theirs);
  await theirs.page.getByRole("button", { name: "Add a passkey" }).click();
  await reads(theirs.page, "Let your command line in?");
  await theirs.page.getByRole("button", { name: "Use my passkey" }).click();
  await terminal.sees(/A passkey was made on the page: \S+, added [\d: -]+, kept /);
  assert.equal(sessionOf(computer), undefined, "nobody is signed in before the answer");
  await terminal.sees("Did you make it yourself"); terminal.types("maybe");
  await terminal.sees("Type yes if you made it");
  await terminal.sees("Did you make it yourself"); terminal.types("no");
  await terminal.sees("that passkey was thrown away");
  assert.equal(await terminal.ends(), 1);
  assert.equal(sessionOf(computer), undefined);
  // The account has no passkey, so its owner adds her own, and the other one opens nothing.
  const { device } = await signsUp(world(), opal, computer);
  assert.equal((await device.passkeys()).length, 1);
  const again = naive(world(), newComputer(), "sign-in");
  await provesMailbox(world(), again, opal.address);
  await usesPasskey(again, theirs);
  assert.match(await trouble(theirs.page), /./);
  await again.closes();
});

personTest("a session ends at once when its owner signs out, and a stolen copy ends with it", async () => {
  const { computer } = await signsUp(world(), person("Hedy"));
  const stolen = sessionOf(computer)!;
  assert.equal((await calls(world(), "/v1/me", { session: stolen })).status, 200, "a copy works while the session stands");
  const out = naive(world(), computer, "sign-out");
  await out.sees("Signed out here.");
  assert.equal(await out.ends(), 0);
  assert.equal(sessionOf(computer), undefined, "the file is gone");
  assert.equal((await calls(world(), "/v1/me", { session: stolen })).status, 401);
  assert.equal((await calls(world(), "/v1/me/device", { session: stolen, body: { key: "A".repeat(59) + "=", device: "a Mac" } })).status, 401);
  const who = naive(world(), computer, "whoami");
  assert.equal(await who.ends(), 1);
  assert.match(who.screen(), /you are not signed in here\. New to Naive\? Run naive sign-up\. If you have an account, run naive sign-in\./);
});

personTest("signing out everywhere ends the account's other sessions, for a laptop that is lost", async () => {
  const mary = person("Mary");
  const { computer: lost, device } = await signsUp(world(), mary);
  const kept = newComputer();
  const terminal = naive(world(), kept, "sign-in");
  await provesMailbox(world(), terminal, mary.address);
  await usesPasskey(terminal, device);
  await terminal.sees("Welcome, Mary Example.");
  await terminal.ends();
  const out = naive(world(), kept, "sign-out", "--everywhere");
  await out.sees("Signed out everywhere");
  await out.ends();
  assert.equal((await calls(world(), "/v1/me", { session: "" + sessionOf(lost) })).status, 401);
});

personTest("signing up again with the same address is the same account, and asks nothing twice", async () => {
  const joan = person("Joan");
  const { computer, device } = await signsUp(world(), joan);
  const before = await calls(world(), "/v1/me", { session: sessionOf(computer)! });
  const second = newComputer();
  const terminal = naive(world(), second, "sign-up");
  await provesMailbox(world(), terminal, "Joan@Example.com ".trim());
  await usesPasskey(terminal, device);
  await terminal.sees("Welcome, Joan Example. Joan's Works is ready.");
  await terminal.ends();
  assert.doesNotMatch(terminal.screen(), /What is your name/);
  const now = await calls(world(), "/v1/me", { session: sessionOf(second)! });
  assert.deepEqual(now.body, before.body);
  // On a computer that is signed in, the command says so and stops.
  const third = naive(world(), second, "sign-up");
  await third.sees("You are signed in here already.");
  assert.equal(await third.ends(), 0);
});

personTest("a sign-up cut short at any step goes on from there", async () => {
  const katie = person("Katie");
  const computer = newComputer();
  const device = await newDevice(world(), "phone");
  const start = () => naive(world(), computer, "sign-up");

  let terminal = start();
  await terminal.sees("Your email address:");
  await terminal.closes(); // before the address

  terminal = start();
  await terminal.sees("Your email address:");
  terminal.types(katie.address);
  await terminal.sees("The code (or press Enter for a new one):");
  await terminal.closes(); // after the mail was sent

  terminal = start();
  await provesMailbox(world(), terminal, katie.address);
  await terminal.closes(); // after the code, before the passkey

  terminal = start();
  await provesMailbox(world(), terminal, katie.address);
  await terminal.closes(); // the passkey is added after the terminal closed, so nobody says that it is theirs
  await opensPage(terminal, device);
  await device.page.getByRole("button", { name: "Add a passkey" }).click();
  await reads(device.page, "Let your command line in?"); // the page is closed between its two touches
  assert.equal(sessionOf(computer), undefined);

  terminal = start();
  await provesMailbox(world(), terminal, katie.address);
  await addsPasskey(terminal, device); // the one from before never counted, and the phone puts this one in its place
  assert.equal((await device.passkeys()).length, 1);
  await terminal.closes(); // the person said yes, and it closed perhaps before it collected

  terminal = start();
  if (sessionOf(computer) === undefined) {
    await provesMailbox(world(), terminal, katie.address);
    // Closed before the yes arrived it is added once more, and after it, it is used.
    await opensPage(terminal, device);
    await device.page.locator("#add:visible, #touch:visible").waitFor();
    if (await device.page.getByRole("button", { name: "Add a passkey" }).isVisible()) await addsPasskey(terminal, device); else await usesPasskey(terminal, device);
  }
  await terminal.sees("eu or us?");
  await terminal.closes(); // signed in, before the space is founded

  terminal = start();
  await terminal.sees("You are signed in here already.");
  await terminal.sees("eu or us?"); terminal.types("mars");
  await terminal.sees("Type eu or us.");
  await terminal.sees("eu or us?"); terminal.types("eu");
  await terminal.sees("What is your name?");
  await terminal.closes(); // founded, before the name

  terminal = start();
  await terminal.sees("You are signed in here already.");
  await terminal.sees("What is your name?"); terminal.types(katie.name);
  await terminal.sees("Which country do you live in?");
  await terminal.closes(); // after the name

  terminal = start();
  await terminal.sees("Which country do you live in?"); terminal.types(katie.country);
  await terminal.sees("Which time zone are you in?");
  await terminal.closes(); // after the country
  assert.doesNotMatch(terminal.screen(), /What is your name/);

  terminal = start();
  await terminal.sees("Which time zone are you in?"); terminal.types("");
  await terminal.sees("What is your organization called?");
  await terminal.closes(); // after the time zone

  terminal = start();
  await terminal.sees("What is your organization called?"); terminal.types(katie.organization);
  await skipsSecond(terminal);
  await terminal.sees("Welcome, Katie Example. Katie's Works is ready.");
  assert.equal(await terminal.ends(), 0);
  const { person: id, space, organizations: [org, ...more] } = await boxesOf(world(), computer), by = await signerOf(world(), computer), session = sessionOf(computer)!;
  assert.deepEqual(await valueIn(world(), space, `founder-private/${id}`, by, session), { private: true, id, name: katie.name, country: "US", time_zone: "America/Chicago" });
  assert.equal((await valueIn(world(), org!, `venture/${org}`, by, session) as Record<string, unknown>)["name"], katie.organization);
  assert.deepEqual([more, space.slice(0, 3), org!.slice(0, 3)], [[], "eu-", "eu-"]);
});

personTest("a fact that is not one is refused in plain words and asked again", async () => {
  const computer = newComputer();
  const terminal = naive(world(), computer, "sign-up");
  await terminal.sees("Your email address:"); terminal.types("not an address");
  await terminal.sees("That does not look like an email address.");
  await provesMailbox(world(), terminal, "facts@example.com");
  await addsPasskey(terminal, await newDevice(world()));
  await terminal.sees("eu or us?"); terminal.types("");
  await terminal.sees("What is your name?"); terminal.types("Fay Example");
  await terminal.sees("Which country do you live in?"); terminal.types("Texas");
  await terminal.sees("A country is its two-letter code, such as US.");
  await terminal.sees("Which country do you live in?"); terminal.types("us");
  await terminal.sees("Which time zone are you in?"); terminal.types("Chicago time");
  await terminal.sees("A time zone is an IANA name, such as America/Chicago.");
  await terminal.closes();
});

personTest("the page under another name of the platform is turned away, and the browser refuses the passkey there too", async () => {
  const { device } = await signsUp(world(), person("Tove"));
  const other = `http://127.0.0.1:${world().platform.port}`;
  const answer = await device.page.goto(`${other}/passkey`);
  assert.equal(answer!.status(), 421);
  assert.match(await answer!.text(), new RegExp(`It lives at ${world().platform.origin}`));
  // Even a page that copied ours cannot use the passkey: it belongs to the domain, and the browser checks that itself.
  const refusal = await device.page.evaluate(() => {
    const credentials = (navigator as unknown as { credentials: { get: (o: unknown) => Promise<unknown> } }).credentials;
    return credentials.get({ publicKey: { challenge: new Uint8Array(32), rpId: "localhost", userVerification: "required" } }).then(() => "used", (e: Error) => e.name);
  });
  assert.equal(refusal, "SecurityError");
});

personTest("only the page's own steps are open to a browser, and only from the page", async () => {
  const link = "A.B", typed = "AAAA-AAAA";
  assert.equal((await calls(world(), "/passkey/request", { body: { link, typed } })).status, 403, "no origin");
  assert.equal((await calls(world(), "/passkey/request", { body: { link, typed }, headers: { origin: "https://evil.example" } })).status, 403, "another site");
  for (const path of ["device/code", "device/token", "device/approve", "sign-in/email-otp", "email-otp/send-verification-otp", "passkey/generate-register-options", "passkey/verify-registration", "passkey/verify-authentication", "get-session", "list-sessions", "update-user", "token", "sign-up/email", "oauth2/create-client", "admin/oauth2/create-client"]) {
    assert.equal((await calls(world(), `/api/auth/${path}`, { body: { client_id: "naive-command-line", user_id: "x" }, headers: from })).status, 404, `POST ${path}`);
    assert.equal((await calls(world(), `/api/auth/${path}`)).status, 404, `GET ${path}`);
  }
});

personTest("a letter the mail service does not take is said to be not sent, and the person tries again", async () => {
  for (const code of ["E_RATE_LIMIT_EXCEEDED", "E_DAILY_LIMIT_EXCEEDED", "E_DELIVERY_FAILED", "something new"]) {
    await mailRefuses(world(), code);
    const terminal = naive(world(), newComputer(), "sign-up");
    await terminal.sees("Your email address:"); terminal.types("mailless@example.com");
    assert.equal(await terminal.ends(), 1);
    assert.match(terminal.screen(), /The code was not sent. Try again in a minute./);
  }
  await mailRefuses(world(), "");
  const log = world().platform.log.join("\n");
  for (const code of ["E_RATE_LIMIT_EXCEEDED", "E_DAILY_LIMIT_EXCEEDED", "E_DELIVERY_FAILED", "UNKNOWN"]) assert.ok(log.includes(code), `${code} is in the log, for whoever runs the platform`);
  assert.equal(log.includes("mailless"), false, "and nobody's address is");
  const { terminal } = await asksForCode("mailless@example.com");
  await terminal.closes();
});

personTest("one connection may ask ten times a minute, whatever addresses it types", async () => {
  const small = await startWorld(10);
  try {
    const ask = (i: number) => calls(small, "/v1/sign-up/code", { body: { address: `many${i}@example.com` }, headers: { "lab-from": "203.0.113.9" } });
    const said: number[] = [];
    for (let i = 0; i < 12; i++) said.push((await ask(i)).status);
    assert.deepEqual(said, [...Array<number>(10).fill(200), 429, 429]);
  } finally { await small.end(); }
});
