// The one page, as plain HTML and CSS with no framework. page.ts fills it in; the fixed words a person reads are here.
export const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Naive</title>
<link rel="stylesheet" href="/page.css">
</head>
<body>
<header><a href="/">Naive</a><button id="sign-out" class="quiet" hidden>Sign out</button></header>
<main>
  <p id="trouble" role="alert" hidden></p>
  <section id="loading"><p>One moment.</p></section>
  <section id="first" hidden>
    <h1 tabindex="-1">Add your passkey</h1>
    <p>A passkey is how Naive knows it is you. Your device keeps it, and asks for your finger, your face or your screen lock.</p>
    <button id="add" class="act">Add my passkey</button>
  </section>
  <section id="added" hidden>
    <h1 tabindex="-1">Your passkey is added</h1>
    <p>Use it now to see what waits for you.</p>
    <button id="use-added" class="act">Use my passkey</button>
  </section>
  <section id="sign-in" hidden>
    <h1 tabindex="-1">Naive needs you</h1>
    <p>Sign in with your passkey to see what is asked. You read it first, and then you answer.</p>
    <button id="use" class="act">Use my passkey</button>
    <p id="new">New to Naive? <a href="/sign-up">Sign up</a></p>
  </section>
  <section id="address" hidden>
    <h1 tabindex="-1">What is your email address?</h1>
    <p>Naive mails you a code, to know that this mailbox is yours.</p>
    <form novalidate>
      <label for="email">Your email address</label>
      <input id="email" type="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" maxlength="254">
      <button class="act">Mail me a code</button>
    </form>
    <p>You have an account? <a href="/">Sign in with your passkey</a></p>
  </section>
  <section id="code" hidden>
    <h1 tabindex="-1">Type the code from your mail</h1>
    <p id="code-sent"></p>
    <form novalidate>
      <label for="typed">The six digits</label>
      <input id="typed" type="text" autocomplete="one-time-code" inputmode="numeric" spellcheck="false" maxlength="12">
      <button class="act">Go on</button>
      <button id="new-code" type="button">Mail me a new code</button>
      <button id="other-address" type="button">Use another address</button>
    </form>
  </section>
  <section id="about" hidden>
    <h1 tabindex="-1">You and your business</h1>
    <form novalidate>
      <label for="given">First name</label><input id="given" type="text" autocomplete="given-name" maxlength="120">
      <label for="middle">Middle name or initial <span class="soft">(if you have one)</span></label><input id="middle" type="text" autocomplete="additional-name" maxlength="120">
      <label for="family">Last name <span class="soft">(empty if you have only one name)</span></label><input id="family" type="text" autocomplete="family-name" maxlength="120">
      <label for="business">What your business is called</label><p class="soft means" id="business-means">A working name will do, your own too.</p><input id="business" type="text" autocomplete="organization" maxlength="200" aria-describedby="business-means">
      <label for="region">Where its records are kept</label><p class="soft means" id="region-means">Filled in from your time zone. Moving them later means moving everything.</p><select id="region" aria-describedby="region-means"><option value="eu">The European Union</option><option value="us">The United States</option></select>
      <button class="act">Go on</button>
    </form>
  </section>
  <section id="nothing" hidden>
    <h1 tabindex="-1">Nothing here for you</h1>
    <p>No question waits for you at this address. It may be settled already, or meant for somebody else.</p>
  </section>
  <section id="list" hidden>
    <h1 tabindex="-1">What waits for you</h1>
    <p id="none">Nothing waits for you now.</p>
    <p id="starting" role="status" hidden>Your business has begun. Naive is getting its first question ready.</p>
  </section>
  <section id="accounts" hidden>
    <h1 tabindex="-1">Your Gmail</h1>
    <p>Naive can write drafts in your own mailbox, and sends one only after you say yes to it. Naive keeps no password and no address.</p>
    <div id="slots"></div>
  </section>
  <section id="joining" hidden>
    <h1 tabindex="-1">Sign in at Google</h1>
    <p id="to-google"><a id="google" class="act" target="_blank" rel="noopener noreferrer">Go on to Google</a></p>
    <p id="joining-says" role="status"></p>
    <button id="joining-back">Go back</button>
  </section>
  <section id="answered" hidden>
    <h1 tabindex="-1"></h1>
    <p id="came" role="status"></p>
    <p id="again" hidden><a href="">Read the question again</a></p>
  </section>
  <section id="question" hidden>
    <p id="where" class="soft"></p>
    <h1 id="asks" tabindex="-1"></h1>
    <p id="since" class="soft"></p>
    <p id="back" class="note" hidden></p>
    <div id="record" hidden><h2></h2><div id="lines"></div></div>
    <div id="notes"></div>
    <p id="waits" class="soft" hidden></p>
    <form id="answer" novalidate>
      <div id="fields"></div>
      <div id="why-part" hidden><label for="why"></label><textarea id="why" rows="2" maxlength="2000"></textarea></div>
      <div id="buttons" class="buttons"></div>
      <p class="soft">Each asks for your passkey, and it signs exactly this answer. If your passkey is asked for and you did not press one of these, turn it down.</p>
    </form>
  </section>
  <aside id="more" hidden><h2></h2><ul></ul></aside>
  <p id="to-accounts" hidden><a href="/accounts/gmail">Your Gmail</a></p>
</main>
<script src="/page.js"></script>
</body>
</html>`;

export const STYLE = `
:root { color-scheme: light dark; --ink: #1c1b19; --soft: #5c5952; --paper: #fbfaf7; --rule: #d9d5cb; --act: #1f4f46; --on-act: #ffffff; --trouble: #8c2f1b; }
@media (prefers-color-scheme: dark) { :root { --ink: #efece4; --soft: #b3aea2; --paper: #191816; --rule: #3a3833; --act: #9fd0c4; --on-act: #10231f; --trouble: #f0a58f; } }
*, *::before { box-sizing: border-box; }
[hidden] { display: none !important; }
body { margin: 0; background: var(--paper); color: var(--ink); font: 1.0625rem/1.55 system-ui, sans-serif; }
header, main { max-width: 42rem; margin: 0 auto; padding: 0 1.25rem; }
header { padding-top: 1.75rem; display: flex; justify-content: space-between; align-items: center; min-height: 4.5rem; } header a { font-weight: 600; color: var(--soft); text-decoration: none; }
main { padding-top: 1.5rem; padding-bottom: 4rem; }
h1 { font-size: 1.625rem; line-height: 1.25; margin: 0 0 .75rem; overflow-wrap: anywhere; } h1:focus { outline: none; }
h2 { font-size: 1.125rem; margin: 1.75rem 0 .5rem; overflow-wrap: anywhere; }
p { margin: 0 0 1rem; } .soft { color: var(--soft); font-size: .9375rem; } #where { margin: 0 0 .375rem; } #record.letter { padding: 1.25rem 1.25rem .5rem; border: 1px solid var(--rule); border-radius: .5rem; margin: 1.25rem 0 1rem; } #record.letter h2 { margin-top: 0; } #lines p { white-space: pre-wrap; overflow-wrap: anywhere; margin: 0 0 .75rem; }
.note, #trouble { padding: .75rem 1rem; border: 1px solid var(--rule); border-radius: .5rem; overflow-wrap: anywhere; } #trouble { color: var(--trouble); border-color: currentColor; }
a { color: var(--act); overflow-wrap: anywhere; } ul { padding: 0; margin: 0; list-style: none; } li { border-top: 1px solid var(--rule); } li a { display: block; padding: .75rem 0; text-decoration: none; } li span { display: block; color: var(--soft); font-size: .9375rem; }
label { display: block; margin: 1.5rem 0 .125rem; font-weight: 600; } .means { margin: 0 0 .375rem; }
input, textarea, select { display: block; width: 100%; min-height: 3rem; padding: .625rem .875rem; border: 1px solid var(--soft); border-radius: .5rem; background: var(--paper); color: var(--ink); font: inherit; } textarea { field-sizing: content; resize: vertical; }
.buttons { display: grid; grid-template-columns: 1fr 1fr; gap: .75rem; margin: 1.75rem 0 1rem; } @media (max-width: 30rem) { .buttons { grid-template-columns: 1fr; } }
button { width: 100%; min-height: 3.25rem; padding: .5rem 1rem; border: 1px solid var(--soft); border-radius: .5rem; background: none; color: var(--ink); font: inherit; font-weight: 600; cursor: pointer; }
a.act { display: block; min-height: 3.25rem; padding: .8rem 1rem; border-radius: .5rem; text-align: center; font-weight: 600; text-decoration: none; }
button.act, a.act { background: var(--act); color: var(--on-act); border-color: var(--act); } button:disabled { opacity: .55; cursor: default; }
button.quiet { width: auto; min-height: 2.75rem; border: none; color: var(--soft); font-weight: 400; font-size: .9375rem; padding: 0 .25rem; text-decoration: underline; }
aside, #to-accounts { margin-top: 2.5rem; } #slots > div { border-top: 1px solid var(--rule); padding: 0 0 1.5rem; } #slots button + button, form > button + button { margin-top: .75rem; } input + button, select + button { margin-top: 1.75rem; } #new, form + p { margin-top: 1.25rem; }
:focus-visible { outline: 3px solid var(--act); outline-offset: 2px; }
`;
