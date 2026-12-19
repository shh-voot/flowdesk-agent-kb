/* ============================================================
 * Login theme toggle — Uiverse chase2k25/fluffy-dog-18 paddle,
 * reworked with iOS 26 liquid-glass material.
 * SINGLE source of truth for the visible switch. Do not add a
 * second implementation; edit this block in place.
 * Structure: button.login-theme-switch.login-theme-paddle
 *   > .paddle-track > .paddle-icon--sun / --moon / .paddle-thumb > .paddle-grip
 * ============================================================ */
.login-theme-switch {
  --paddle-scale: .82;
  --paddle-w: 112px;
  --paddle-h: 54px;
  --paddle-pad: 6px;
  --thumb-w: 48px;
  --thumb-h: 42px;
  --travel: calc(var(--paddle-w) - var(--paddle-pad) * 2 - var(--thumb-w));
  --paddle-ink: #6b7280;
  position: absolute;
  left: 16px;
  top: 14px;
  width: var(--paddle-w);
  height: var(--paddle-h);
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  isolation: isolate;
  -webkit-tap-highlight-color: transparent;
  transform: scale(var(--paddle-scale));
  transform-origin: left top;
}
.login-theme-switch:focus-visible { outline: none; }
.login-theme-switch:focus-visible .paddle-track {
  outline: 3px solid color-mix(in srgb, #2563eb 62%, transparent);
  outline-offset: 4px;
}
.paddle-track {
  position: absolute;
  inset: 0;
  display: block;
  border-radius: 999px;
  background: linear-gradient(155deg, rgba(255,255,255,.78), rgba(233,236,243,.6));
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  backdrop-filter: blur(18px) saturate(160%);
  border: 1px solid rgba(255,255,255,.6);
  box-shadow:
    inset 0 1px 1px rgba(255,255,255,.7),
    inset 0 -2px 6px rgba(17,19,26,.14),
    inset 0 2px 6px rgba(17,19,26,.1),
    0 6px 18px rgba(17,19,26,.16);
  transition: background 300ms ease, box-shadow 300ms ease, border-color 300ms ease, transform 420ms cubic-bezier(.2,.9,.24,1.18);
  will-change: transform;
}
.paddle-icon {
  position: absolute;
  top: 50%;
  width: 18px;
  height: 18px;
  z-index: 1;
  color: var(--paddle-ink);
  transform: translateY(-50%);
  transition: opacity 260ms ease, color 260ms ease;
  pointer-events: none;
}
.paddle-icon--sun { left: 13px; opacity: 1; }
.paddle-icon--sun::before {
  content: "";
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  border: 2px solid currentColor;
  box-shadow:
    0 -7px 0 -5px currentColor, 0 7px 0 -5px currentColor,
    -7px 0 0 -5px currentColor, 7px 0 0 -5px currentColor,
    5px 5px 0 -5px currentColor, -5px -5px 0 -5px currentColor,
    5px -5px 0 -5px currentColor, -5px 5px 0 -5px currentColor;
}
.paddle-icon--moon { right: 13px; opacity: .35; }
.paddle-icon--moon::before {
  content: "";
  position: absolute;
  inset: 2px;
  border-radius: 50%;
  box-shadow: inset -5px 2px 0 0 currentColor;
  transform: rotate(-18deg);
}
.paddle-thumb {
  position: absolute;
  top: 50%;
  left: var(--paddle-pad);
  width: var(--thumb-w);
  height: var(--thumb-h);
  z-index: 2;
  border-radius: 999px;
  background: linear-gradient(160deg, #ffffff 0%, #f4f5f9 60%, #e7e9f0 100%);
  border: 1px solid rgba(255,255,255,.85);
  box-shadow:
    inset 0 1px 1px rgba(255,255,255,.95),
    inset 0 -3px 6px rgba(17,19,26,.12),
    0 6px 12px rgba(17,19,26,.22),
    0 2px 4px rgba(17,19,26,.16);
  transform: translate3d(0, -50%, 0);
  transition: transform 460ms cubic-bezier(.2,.9,.24,1.18), background 300ms ease, box-shadow 300ms ease;
  will-change: transform;
}
.paddle-grip {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--paddle-ink) 55%, transparent);
  box-shadow: inset 0 1px 1px rgba(255,255,255,.6);
  transform: translate(-50%, -50%);
  transition: background 260ms ease;
}
/* checked = dark theme */
.login-theme-switch[aria-checked="true"] .paddle-track {
  background: linear-gradient(155deg, rgba(58,51,71,.72), rgba(34,36,43,.58));
  border-color: rgba(255,255,255,.14);
  box-shadow:
    inset 0 1px 1px rgba(255,255,255,.16),
    inset 0 -2px 6px rgba(0,0,0,.4),
    inset 0 2px 6px rgba(0,0,0,.34),
    0 6px 18px rgba(0,0,0,.4);
}
.login-theme-switch[aria-checked="true"] .paddle-thumb {
  transform: translate3d(var(--travel), -50%, 0);
  background: linear-gradient(160deg, #3d4658 0%, #2b3140 60%, #222732 100%);
  border-color: rgba(255,255,255,.16);
  box-shadow:
    inset 0 1px 1px rgba(255,255,255,.22),
    inset 0 -3px 6px rgba(0,0,0,.42),
    0 6px 12px rgba(0,0,0,.46);
}
.login-theme-switch[aria-checked="true"] .paddle-icon--sun { opacity: .3; }
.login-theme-switch[aria-checked="true"] .paddle-icon--moon { opacity: 1; color: #dbe4ff; }
.login-theme-switch[aria-checked="true"] .paddle-grip { background: rgba(219,228,255,.5); }
.login-theme-switch:hover .paddle-thumb {
  box-shadow:
    inset 0 1px 1px rgba(255,255,255,.95),
    inset 0 -3px 6px rgba(17,19,26,.12),
    0 8px 16px rgba(17,19,26,.26),
    0 2px 4px rgba(17,19,26,.18);
}
.login-theme-switch:active .paddle-thumb { --thumb-w: 54px; }
/* wave: springy squash on the track when toggled */
.login-theme-switch.is-waving .paddle-track {
  animation: paddle-wave 520ms cubic-bezier(.2,.9,.24,1.18);
}
@keyframes paddle-wave {
  0%   { transform: scale(1, 1); }
  30%  { transform: scale(1.05, .9); }
  55%  { transform: scale(.97, 1.06); }
  78%  { transform: scale(1.02, .98); }
  100% { transform: scale(1, 1); }
}
/* Fallbacks: no backdrop-filter / reduced transparency -> solid fills */
@supports not ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))) {
  .paddle-track { background: #e9ecf3; }
  .login-theme-switch[aria-checked="true"] .paddle-track { background: #33363f; }
}
@media (prefers-reduced-transparency: reduce) {
  .paddle-track { -webkit-backdrop-filter: none; backdrop-filter: none; background: #e9ecf3; }
  .login-theme-switch[aria-checked="true"] .paddle-track { background: #33363f; }
}
