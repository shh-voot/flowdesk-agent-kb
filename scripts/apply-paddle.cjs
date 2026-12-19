const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const cssPath = path.join(root, 'style.css');
const htmlPath = path.join(root, 'index.html');
const fragPath = path.join(__dirname, 'paddle.css.frag');

let css = fs.readFileSync(cssPath, 'utf8');
const frag = fs.readFileSync(fragPath, 'utf8').trim() + '\n';

// Locate the single visible switch block. Prefer the Uiverse comment; fall back to selector.
let start = css.indexOf('/* Uiverse m1her / odd-fireant-56 geometry');
if (start < 0) start = css.indexOf('.login-theme-switch {\n  --rocker-scale');
if (start < 0) start = css.indexOf('.login-theme-switch {\n  --paddle-scale');
if (start < 0) throw new Error('cannot find login-theme-switch block start');

const endMarker = '\n.login-screen.is-login-dark .login-scene';
const end = css.indexOf(endMarker, start);
if (end < 0) throw new Error('cannot find end marker after switch block');

css = css.slice(0, start) + frag + css.slice(end);

// Normalize mobile override to paddle tokens only
css = css.replace(
  /  \.login-theme-switch \{ --(?:toggle|rocker|paddle)-scale: [^;]+; \}(?:\n  \.login-theme-switch:[^{]+\{[^}]+\})*/g,
  '  .login-theme-switch { --paddle-scale: .72; }'
);

// Ensure reduced-motion names paddle parts
css = css.replace(
  /  \.login-theme-switch,\n(?:  \.login-theme-switch__[^\n]+,\n)*(?:  \.paddle-[^\n]+,\n)*  \.paddle-thumb \{\n    transition: none !important;\n    animation: none !important;\n  \}/,
  `  .login-theme-switch,
  .paddle-track,
  .paddle-thumb {
    transition: none !important;
    animation: none !important;
  }`
);

// Strip any leftover rocker rules if they somehow remain outside the main block
if (css.includes('login-theme-rocker')) {
  // Remove orphan rocker selector blocks that are not nested comments
  css = css.replace(/\.login-theme-rocker[^{]*\{[^}]*\}/g, '');
  css = css.replace(/\.login-theme-rocker[^{]*\{[^}]*\{[^}]*\}[^}]*\}/g, '');
}

// Final stale-class check for the rocker family that should be gone
const leftovers = [];
for (const dead of [
  'login-theme-rocker__',
  'login-theme-switch__handle',
  'login-theme-switch__cube',
  '--rocker-scale',
]) {
  if (css.includes(dead)) leftovers.push(dead);
}
if (leftovers.length) {
  console.warn('warning: leftover tokens still present:', leftovers.join(', '));
}

fs.writeFileSync(cssPath, css);
console.log('style.css written, length', css.length);

// Update index.html toggle markup
let html = fs.readFileSync(htmlPath, 'utf8');
const btnRe = /<button\s+class="login-theme-switch[^"]*"[\s\S]*?<\/button>/;
const nextBtn = `<button
        class="login-theme-switch login-theme-paddle"
        id="login-theme-toggle"
        type="button"
        role="switch"
        aria-checked="false"
        aria-label="切换到深色登录背景"
        title="切换登录背景明暗模式"
      >
        <span class="paddle-track" aria-hidden="true">
          <span class="paddle-icon paddle-icon--sun"></span>
          <span class="paddle-icon paddle-icon--moon"></span>
          <span class="paddle-thumb"><span class="paddle-grip"></span></span>
        </span>
      </button>`;
if (!btnRe.test(html)) throw new Error('login theme button not found in index.html');
html = html.replace(btnRe, nextBtn);
fs.writeFileSync(htmlPath, html);
console.log('index.html button replaced');

// Report hashes for AGENT readme
const crypto = require('crypto');
const h = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase();
console.log('style.css  SHA256', h(cssPath));
console.log('index.html SHA256', h(htmlPath));
