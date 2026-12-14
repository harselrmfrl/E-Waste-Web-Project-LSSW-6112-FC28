/* ===== menu.css: floating glass menu. Load LAST ===== */
header { background: transparent; border: 0; box-shadow: none; backdrop-filter: none; padding: 10px 12px; }
header .bar {
  background: color-mix(in srgb, var(--surface) 75%, transparent);
  backdrop-filter: blur(18px) saturate(1.6);
  border: 1px solid var(--line); border-radius: 26px; padding: 8px 10px 8px 20px;
  box-shadow: 0 14px 34px -20px #000a;
}
header nav { position: relative; gap: 2px; padding: 0; background: none; }
header nav a { position: relative; z-index: 1; padding: 8px 18px; border-radius: 99px; color: var(--muted); background: none; transition: color .25s; }
header nav a::before, header nav a::after { content: none; }
header nav a:hover { color: var(--ink); background: none; }
header nav a[aria-current="page"] { color: var(--bg); background: none; }
/* the pill that slides to the current page */
.pill {
  position: absolute; top: 0; left: 0; height: 100%; width: 0;
  border-radius: 99px; background: var(--ink);
  transition: transform .35s cubic-bezier(.3, 1.3, .5, 1), width .35s;
}
@media (max-width: 560px) {
  header .bar { padding: 8px; justify-content: center; }
  header nav a { padding: 7px 10px; font-size: .85rem; }
}
@media (prefers-reduced-motion: reduce) { .pill { transition: none; } }
