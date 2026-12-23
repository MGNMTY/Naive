// The one page, as plain HTML with no framework. It is served for /passkey and for /allow, and it shows one part at a
// time. Every word a person reads is here; the script only fills in a passkey's mark, the device, the time and the assistant's own words.

export const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>Naive</title>
<link rel="stylesheet" href="/passkey.css">
</head>
<body>
<header>Naive</header>
<main>
  <section id="loading"><p>One moment.</p></section>
  <section id="code" hidden>
    <h1>Type the code from your command line</h1>
    <p>Your command line shows a code of eight letters and digits. Type it here, on this computer or on your phone.</p>
    <label class="label" for="typed">The code</label>
    <input id="typed" class="code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16" autofocus>
    <p>Type it only if you started this yourself and the code is on a screen in front of you. If somebody sent you this page or a code, close the page: they would be signed in as you. Nobody from Naive asks for it.</p>
    <button id="code-go">Go on</button>
  </section>
  <section id="add" hidden>
    <h1>Add your passkey</h1>
    <p>A passkey is how you sign in to Naive. Your phone or computer keeps it, and asks for your face, your finger or its screen lock. There is no password.</p>
    <p>After that you use it once, to let your command line in.</p>
    <button id="add-go">Add a passkey</button>
    <button id="add-no" class="plain">This was not me</button>
  </section>
  <section id="touch" hidden>
    <h1>Let your command line in?</h1>
    <dl>
      <dt>Your passkey lets in</dt><dd id="touch-device"></dd>
      <dt>Until</dt><dd id="touch-until"></dd>
      <dt>It may</dt><dd>read and change what is yours on Naive, as you</dd>
    </dl>
    <p>Naive itself holds no key that signs as you. A mailed code alone does not open an account: your passkey does.</p>
    <button id="touch-go">Use my passkey</button>
    <button id="touch-no" class="plain">This was not me</button>
    <p class="small">Lost your passkey? If you added a second one, use that. There is no other way back into an account yet, not by mail and not by asking Naive.</p>
  </section>
  <section id="more" hidden>
    <h1>Add a second passkey</h1>
    <p>Use another device than the one that has your passkey now: another phone or computer, or a security key. If you lose one, the other still opens your account.</p>
    <button id="more-go">Add a passkey</button>
    <button id="more-no" class="plain">This was not me</button>
  </section>
  <section id="let" hidden>
    <h1>Is the new passkey yours?</h1>
    <dl><dt>The new passkey</dt><dd id="let-mark" class="mark"></dd></dl>
    <p>Now use a passkey you had before, to say that the new one opens your account too. If it is on another device, open the same address there and type the same code.</p>
    <button id="let-go">Use my passkey</button>
    <button id="let-no" class="plain">This was not me</button>
  </section>
  <section id="gone" hidden>
    <h1>Remove this passkey?</h1>
    <dl>
      <dt>The passkey</dt><dd id="gone-mark" class="mark"></dd>
      <dt>Added</dt><dd id="gone-added"></dd>
    </dl>
    <p>It will open nothing any more, and every sign-in it made ends: on each computer, and for each assistant. Use one of your passkeys to say so.</p>
    <button id="gone-go">Use my passkey</button>
    <button id="gone-no" class="plain">Keep it</button>
  </section>
  <section id="assistant" hidden>
    <h1>An assistant wants to connect</h1>
    <p>Use your passkey to show that it is you. On the next page you see which assistant it is, and you say yes or no.</p>
    <button id="assistant-go">Use my passkey</button>
    <p class="small">No account yet? Run <code>naive sign-up</code> in your command line first.</p>
  </section>
  <section id="allow" hidden>
    <h1>Let this assistant in?</h1>
    <dl>
      <dt>It calls itself</dt><dd id="allow-assistant"></dd>
      <dt>It sends you back to</dt><dd id="allow-sends"></dd>
      <dt>It may</dt><dd>read what is in your own space and in your organizations</dd>
      <dt>It may not</dt><dd>change anything</dd>
      <dt>Until</dt><dd id="allow-until"></dd>
    </dl>
    <p>Naive did not check its name. Say yes only if you just asked an assistant to connect. Your passkey is asked for once more, because it is what lets the assistant in. Signing out everywhere ends it sooner.</p>
    <button id="allow-yes">Let it in</button>
    <button id="allow-no" class="plain">No</button>
  </section>
  <section id="done" hidden>
    <h1>Done</h1>
    <div id="done-made" hidden>
      <dl><dt>The passkey you added</dt><dd id="done-mark" class="mark"></dd></dl>
      <p>Your command line shows the same letters and asks if it is yours. Say yes there. Until then it opens nothing.</p>
    </div>
    <p>Go back to your command line. You can close this page.</p>
  </section>
  <section id="refused" hidden>
    <h1>Nothing was signed in</h1>
    <p>The request is closed. If you did not start it, somebody else did, and got a code from your mailbox or from your screen: check who can read your mail.</p>
  </section>
  <section id="ended" hidden>
    <h1>This page has ended</h1>
  </section>
  <section id="nothing" hidden>
    <h1>Start in your command line</h1>
    <p>This page only adds or uses a passkey. Run <code>naive sign-up</code>, and open the address it prints.</p>
  </section>
  <p id="trouble" role="alert" hidden></p>
</main>
<noscript><p>This page needs JavaScript, because a browser gives passkeys to scripts only.</p></noscript>
<script src="/passkey.js"></script>
</body>
</html>
`;

export const STYLE = `
:root { color-scheme: light dark; --ink: #1c1b19; --soft: #5c5952; --paper: #fbfaf7; --rule: #d9d5cb; --act: #1f4f46; --on-act: #ffffff; --trouble: #8c2f1b; }
@media (prefers-color-scheme: dark) { :root { --ink: #efece4; --soft: #b3aea2; --paper: #191816; --rule: #3a3833; --act: #9fd0c4; --on-act: #10231f; --trouble: #f0a58f; } }
* { box-sizing: border-box; }
[hidden] { display: none !important; }
body { margin: 0; background: var(--paper); color: var(--ink); font: 1.0625rem/1.55 system-ui, sans-serif; }
header, main, noscript { display: block; max-width: 30rem; margin: 0 auto; padding: 0 1.25rem; }
header { padding-top: 1.75rem; font-weight: 600; color: var(--soft); }
main { padding-top: 2rem; padding-bottom: 3rem; }
h1 { font-size: 1.75rem; line-height: 1.2; margin: 0 0 1rem; text-wrap: balance; }
p { margin: 0 0 1rem; }
.label, dt { color: var(--soft); font-size: .9375rem; margin: 1.5rem 0 .25rem; }
.mark { font-family: ui-monospace, monospace; letter-spacing: .06em; }
input { display: block; width: 100%; min-height: 3.25rem; padding: 0 .875rem; border: 1px solid var(--soft); border-radius: .5rem; background: none; color: var(--ink); text-transform: uppercase; }
input:focus-visible { outline: 3px solid var(--act); outline-offset: 3px; }
.code { font: 600 1.875rem/1.2 ui-monospace, monospace; letter-spacing: .06em; margin: 0 0 1rem; }
dl { margin: 0 0 1.5rem; } dt { margin: 1rem 0 .125rem; } dd { margin: 0; font-weight: 600; overflow-wrap: anywhere; }
.small { color: var(--soft); font-size: .9375rem; margin-top: 1.5rem; }
code { font-family: ui-monospace, monospace; }
button { display: block; width: 100%; min-height: 3.25rem; margin: 1.5rem 0 0; border: 1px solid var(--act); border-radius: .5rem; background: var(--act); color: var(--on-act); font: inherit; font-weight: 600; cursor: pointer; }
button + button { margin-top: .75rem; }
button.plain { background: none; color: var(--ink); border-color: var(--rule); font-weight: 400; }
button:focus-visible { outline: 3px solid var(--act); outline-offset: 3px; }
button:disabled { opacity: .6; cursor: default; }
#trouble { margin-top: 1.5rem; padding-left: .875rem; border-left: 3px solid var(--trouble); color: var(--trouble); }
`;
