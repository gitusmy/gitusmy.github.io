/* Localisation core. Dictionaries live in lang/<code>.js. English is the default. */
const LANGS = [
  ["en", "English", "en-US", "en"], ["uk", "Українська", "uk-UA", "uk"], ["ru", "Русский", "ru-RU", "ru"], ["es", "Español", "es-ES", "es"],
  ["fr", "Français", "fr-FR", "fr"], ["de", "Deutsch", "de-DE", "de"], ["ja", "日本語", "ja-JP", "ja"],
  ["zh", "简体中文", "zh-CN", "zh-Hans"], ["ko", "한국어", "ko-KR", "ko"], ["vi", "Tiếng Việt", "vi-VN", "vi"],
];
const LANG = (() => {
  const ok = c => LANGS.some(l => l[0] === c);
  const q = new URLSearchParams(location.search).get("lang");
  if (q && ok(q)) { try { localStorage.setItem("workout.lang", q); } catch (e) {} return q; }
  try { const s = localStorage.getItem("workout.lang"); if (s && ok(s)) return s; } catch (e) {}
  return "en";   // default
})();
const LOCALE = LANGS.find(l => l[0] === LANG)[2];

/* index into a [one, few, many] array */
const pluralIdx = n => {
  if (LANG === "uk" || LANG === "ru") {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 0;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 1;
    return 2;
  }
  if (LANG === "fr") return n < 2 ? 0 : 2;
  return n === 1 ? 0 : 2;     // en, es, de; ja/zh/ko/vi arrays repeat one form
};
const dict = () => I18N[LANG] || I18N.en;
const puWord = n => (dict().pu || I18N.en.pu)[pluralIdx(n)];

/* T("key", {n: 3}) */
function T(key, vars = {}) {
  const v = dict()[key] ?? I18N.en[key];
  if (typeof v !== "string") return v;
  return v.replace(/\{(\w+)\}/g, (_, k) => {
    if (k === "pu" || k === "w" || k === "d") return (dict()[k] || I18N.en[k])[pluralIdx(vars.n)];
    return vars[k] ?? "";
  });
}

/* apply static translations */
document.documentElement.lang = LANGS.find(l => l[0] === LANG)[3];
document.title = T(document.documentElement.dataset.titleKey || "meta.title");
document.querySelector('meta[name="description"]')?.setAttribute("content", T(document.documentElement.dataset.descKey || "meta.desc"));
document.querySelectorAll("[data-i18n]").forEach(el => { el.innerHTML = T(el.dataset.i18n); });
document.querySelectorAll("[data-i18n-attr]").forEach(el => el.dataset.i18nAttr.split(";").forEach(pair => {
  const [a, k] = pair.split(":"); el.setAttribute(a, T(k));
}));

/* language menu */
(function langMenu() {
  const box = document.querySelector(".lang"); if (!box) return;
  box.innerHTML = `<button type="button" class="lang__btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Language">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.600 2.800 3.800 5.800 3.800 9s-1.200 6.200-3.800 9c-2.600-2.800-3.800-5.800-3.800-9S9.400 5.800 12 3z"/></svg>
      <span>${LANG === "zh" ? "中文" : LANG.toUpperCase()}</span>
      <svg class="lang__chev" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.500l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>
    <ul class="lang__menu" role="listbox" hidden>${LANGS.map(l => `<li><button type="button" role="option" lang="${l[3]}" data-lang="${l[0]}" aria-selected="${l[0] === LANG}">${l[1]}</button></li>`).join("")}</ul>`;
  const btn = box.querySelector(".lang__btn"), menu = box.querySelector(".lang__menu");
  const set = open => { menu.hidden = !open; btn.setAttribute("aria-expanded", open); };
  btn.onclick = e => { e.stopPropagation(); set(menu.hidden); };
  document.addEventListener("click", () => set(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape") { set(false); btn.focus(); } });
  menu.querySelectorAll("button").forEach(b => b.onclick = () => {
    if (b.dataset.lang === LANG) return set(false);
    try { localStorage.setItem("workout.lang", b.dataset.lang); } catch (e) {}
    const u = new URL(location.href); u.searchParams.delete("lang"); history.replaceState(null, "", u); location.reload();
  });
})();
