/* BazaarUI showcase privacy page.
   The wording below is the exact showcase privacy wording from
   docs/privacy.md, reproduced verbatim. Zero emoji, no external
   resources, no storage. */
const CSS = `
.bz-privacy{max-inline-size:72ch;color:var(--bz-text);font-family:var(--bz-font),"Noto Sans Bengali","Hind Siliguri",sans-serif;line-height:1.6}
.bz-privacy h1{font-size:1.75rem;line-height:1.25;margin:0 0 var(--bz-space-6)}
.bz-privacy p{margin:0 0 var(--bz-space-6);overflow-wrap:break-word}
.bz-privacy code{font-family:var(--bz-font-mono);font-size:.875em;unicode-bidi:isolate;overflow-wrap:anywhere}
.bz-privacy :focus-visible{outline:3px solid var(--bz-focus-ring);outline-offset:2px}
@media(prefers-contrast:more){.bz-privacy :focus-visible{outline-width:4px}}
@media(forced-colors:active){.bz-privacy{color:CanvasText}
.bz-privacy :focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}`;
export default function render(root) {
  root.innerHTML = `<style>${CSS}</style><section class="bz-privacy" lang="en">
    <h1 tabindex="-1">Privacy on this site</h1>
    <p>This showcase runs no analytics, sets no cookies, and makes no
    requests to other sites. Demo data is fictional and labelled.
    Anything you type into a demo stays in your browser's memory,
    is redacted in the event log, and is gone when you leave.</p>
    <p>The only storage used is five preference keys on your device,
    written when you change a display toggle:
    <code>bazaar-ui-theme</code>, <code>bazaar-ui-lang</code>, <code>bazaar-ui-numerals</code>,
    <code>bazaar-ui-dir</code>, <code>bazaar-ui-motion</code>. They hold display choices
    only — no identifier, no timestamp, no visit count. Clearing
    site data in your browser removes them.</p>
    <p>Documentation search keeps no recent searches. A submitted
    search puts your query in the page address (<code>#/search?q=...</code>),
    where your browser history can keep it; nothing is sent to a
    server, because there is no server.</p>
    <p>BazaarUI components themselves store nothing. In a real shop,
    the shop — not the component — decides what is stored, and its
    privacy policy is the one that governs your data.</p>
  </section>`;
  return () => {};
}
