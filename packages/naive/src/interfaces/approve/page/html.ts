// The one page, as plain HTML and CSS with no framework. page.ts fills it in; every fixed word a person reads is here.
export const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Naive</title>
<link rel="stylesheet" href="/approve.css">
</head>
<body>
<header>Naive</header>
<main>
  <p id="trouble" role="alert" hidden></p>
  <section id="loading"><p>One moment.</p></section>
  <section id="sign-in" hidden>
    <h1 tabindex="-1">A change waits for an answer</h1>
    <p>Use your passkey to see it. You read it first, and then you say yes or no.</p>
    <button id="use" class="yes">Use my passkey</button>
  </section>
  <section id="nothing" hidden>
    <h1 tabindex="-1">Nothing here for you</h1>
    <p>There is no change at this address that you may see. The person who sent the link may have meant somebody else.</p>
  </section>
  <section id="change" hidden>
    <p id="kind" class="soft"></p>
    <h1 id="name" tabindex="-1"></h1>
    <p id="wrote" class="soft"></p>
    <p id="standing" class="note" hidden></p>
    <h2>What changes</h2>
    <div id="changes"></div>
    <details id="same" hidden><summary></summary><div></div></details>
    <h2>Written from</h2>
    <ul id="from"></ul>
    <div id="answer" hidden>
      <h2>Your answer</h2>
      <label for="why">Why <span class="soft">(if you want to say)</span></label>
      <textarea id="why" rows="2" maxlength="2000"></textarea>
      <div class="buttons">
        <button id="yes" class="yes">Yes, approve it</button>
        <button id="no">No, turn it down</button>
      </div>
      <p class="soft">Each asks for your passkey. If your passkey is asked for and you did not press one of these, say no to it.</p>
    </div>
  </section>
</main>
<script src="/approve.js"></script>
</body>
</html>`;

export const STYLE = `
:root { color-scheme: light dark; --ink: #1c1b19; --soft: #5c5952; --paper: #fbfaf7; --rule: #d9d5cb; --act: #1f4f46; --on-act: #ffffff; --trouble: #8c2f1b; --new: #e3efe9; }
@media (prefers-color-scheme: dark) { :root { --ink: #efece4; --soft: #b3aea2; --paper: #191816; --rule: #3a3833; --act: #9fd0c4; --on-act: #10231f; --trouble: #f0a58f; --new: #22352f; } }
*, *::before { box-sizing: border-box; }
[hidden] { display: none !important; }
body { margin: 0; background: var(--paper); color: var(--ink); font: 1.0625rem/1.55 system-ui, sans-serif; }
header, main { max-width: 42rem; margin: 0 auto; padding: 0 1.25rem; }
header { padding-top: 1.75rem; font-weight: 600; color: var(--soft); }
main { padding-top: 2rem; padding-bottom: 4rem; }
h1 { font-size: 1.75rem; line-height: 1.2; margin: 0 0 .5rem; overflow-wrap: anywhere; } h1:focus { outline: none; }
h2 { font-size: 1.125rem; margin: 2.25rem 0 0; padding-top: 1.25rem; border-top: 1px solid var(--rule); }
h3 { font-size: 1rem; margin: 1.25rem 0 .375rem; }
p { margin: 0 0 1rem; } .soft { color: var(--soft); font-size: .9375rem; } #kind { margin: 0; }
.note, #trouble { padding: .75rem 1rem; border: 1px solid var(--rule); border-radius: .5rem; } #trouble { color: var(--trouble); border-color: currentColor; }
.was, .now { padding: .625rem .875rem; border-radius: .5rem; margin: 0 0 .375rem; } .was { border: 1px solid var(--rule); color: var(--soft); } .now { background: var(--new); }
.tag { display: block; font-size: .8125rem; font-weight: 600; } .line { white-space: pre-wrap; overflow-wrap: anywhere; margin: .125rem 0 0; }
ul { padding-left: 1.25rem; margin: .75rem 0 0; } li { overflow-wrap: anywhere; }
summary { margin-top: 1.25rem; min-height: 2.75rem; display: flex; align-items: center; color: var(--soft); cursor: pointer; text-decoration: underline; }
label { display: block; margin: 1.25rem 0 .375rem; font-weight: 600; } label .soft { font-weight: 400; }
textarea { display: block; width: 100%; padding: .625rem .875rem; border: 1px solid var(--soft); border-radius: .5rem; background: var(--paper); color: var(--ink); font: inherit; }
.buttons { display: grid; grid-template-columns: 1fr 1fr; gap: .75rem; margin: 1.25rem 0; } @media (max-width: 30rem) { .buttons { grid-template-columns: 1fr; } }
button { width: 100%; min-height: 3.25rem; border: 1px solid var(--soft); border-radius: .5rem; background: none; color: var(--ink); font: inherit; font-weight: 600; cursor: pointer; }
button.yes { background: var(--act); color: var(--on-act); border-color: var(--act); } button:disabled { opacity: .55; cursor: default; }
:focus-visible { outline: 3px solid var(--act); outline-offset: 2px; }
`;
