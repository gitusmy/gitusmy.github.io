/* Store links. The App Store page opens only once the app is released; until then the link shows "not found". */
const STORE = {
  ios: "https://apps.apple.com/app/id6848032048",
  android: "https://play.google.com/store/apps/details?id=com.arms.workout.at.home",
};
document.querySelectorAll("[data-store]").forEach(a => {
  const url = STORE[a.dataset.store];
  if (url) a.href = url;
  else { a.classList.add("store--soon"); a.setAttribute("aria-disabled", "true"); a.querySelector("small").textContent = T("store.soon"); }
});

/* ---------- data (from the app source) ---------- */
// Training levels, 7 days × 7 sets (iOS TrainingLevel.swift / Android GenerateData.kt) — a representative subset of all 24.
const LEVELS = [
  { t: 1,  d: 10,  days: [[4,6,4,4,6,4,3],[6,7,6,6,7,5,4],[7,8,7,7,8,6,5],[8,9,7,7,9,6,5],[8,9,8,7,9,6,5],[9,10,8,8,10,7,6],[9,11,8,9,10,7,6]] },
  { t: 2,  d: 18,  days: [[9,11,9,9,11,8,7],[10,11,10,9,12,8,7],[10,12,9,9,13,8,7],[11,13,10,9,17,8,7],[12,13,10,10,15,9,8],[13,15,11,11,17,10,9],[14,15,12,12,18,11,10]] },
  { t: 3,  d: 25,  days: [[14,16,11,14,19,10,9],[15,20,16,16,21,15,20],[18,21,18,17,22,16,15],[11,23,19,20,23,18,17],[21,24,21,21,24,20,19],[22,23,22,23,25,21,20],[21,21,25,23,22,23,22]] },
  { t: 4,  d: 33,  days: [[20,22,19,23,25,18,17],[21,23,20,20,26,19,18],[22,24,21,20,27,19,17],[22,25,21,21,28,20,19],[21,24,21,21,24,20,19],[23,27,25,24,30,22,21],[21,23,30,24,25,27,23]] },
  { t: 5,  d: 47,  days: [[16,34,22,27,15,30,41],[27,28,24,23,28,19,25],[21,21,24,23,19,19,39],[20,25,25,23,20,20,40],[21,26,26,24,21,21,41],[40,24,21,21,24,26,26],[26,26,24,22,21,24,40]] },
  { t: 6,  d: 54,  days: [[31,15,39,11,36,36,42],[21,26,27,24,21,22,44],[23,27,27,24,23,23,45],[24,28,28,26,26,25,46],[24,29,29,27,26,26,47],[47,26,26,27,29,29,25],[26,26,47,27,25,29,29]] },
  { t: 7,  d: 70,  days: [[32,45,10,41,7,41,48],[25,29,29,27,36,26,49],[25,40,30,27,26,27,50],[26,32,32,37,26,28,51],[28,34,34,28,40,30,52],[30,38,38,31,34,34,58],[56,40,40,32,35,35,32]] },
  { t: 8,  d: 87,  days: [[38,45,43,43,7,33,40],[28,30,29,28,38,37,30],[30,42,33,28,30,31,51],[28,35,35,39,29,29,51],[30,35,34,29,42,31,51],[31,38,38,33,34,34,57],[64,41,42,33,35,35,32]] },
  { t: 10, d: 100, days: [[48,48,48,48,40,10,45],[45,42,49,38,48,48,43],[45,45,48,52,35,37,54],[50,44,38,39,55,37,55],[52,48,36,40,45,48,51],[78,48,48,45,44,44,57],[99,48,51,47,49,45,40]] },
  { t: 12, d: 115, days: [[57,58,68,45,40,20,55],[67,57,77,28,11,88,80],[60,57,63,55,48,67,34],[80,60,80,50,60,30,30],[83,74,65,62,48,80,40],[90,30,30,110,20,20,50],[30,115,80,40,55,33,20]] },
  { t: 24, d: 160, days: [[74,75,66,87,53,49,6],[85,74,86,52,42,43,64],[88,76,94,71,96,54,55],[114,83,95,86,87,88,60],[23,83,85,69,96,97,58],[126,102,52,146,64,86,87],[160,103,92,83,74,65,62]] },
];

const EX_DIFF = [1, 2, 2, 3, 2, 1, 3, 3, 3, 2];
const EX = T("ex").map(([t, s], i) => ({ t, s, d: EX_DIFF[i] }));

const BOARD = [
  { n: "Alex M.",   p: 1146, w: 211, d: 17 },
  { n: "Sam K.",    p: 982,  w: 174, d: 14 },
  { n: "Jordan R.", p: 861,  w: 160, d: 12 },
  { n: "Taylor B.", p: 640,  w: 121, d: 9 },
];

const $ = (s, r = document) => r.querySelector(s);
const sum = a => a.reduce((x, y) => x + y, 0);

/* ---------- phone screens ---------- */
const tab = (name, label, on) => `<div class="${on ? "on" : ""}">${TAB_ICONS[name]}${label}</div>`;
const tabs = active => `<div class="ui-tabs">${tab("push_ups",T("tab.pushUps"),active==0)}${tab("exercises",T("tab.exercises"),active==1)}${tab("history",T("tab.history"),active==2)}${tab("plan",T("tab.plan"),active==3)}${tab("ratings",T("tab.ratings"),active==4)}</div>`;
const status = `<div class="ui-status"><span>9:41</span><span>100%</span></div>`;
const bar = t => `<div class="ui-bar"><img src="assets/app-icon.png" width="28" height="28" alt=""><span>${t}</span><span class="more"><i></i><i></i><i></i></span></div>`;

const chartPts = [58, 40, 66, 52, 60, 49, 72];
function miniChart() {
  const w = 353, h = 130, max = 80;
  const pts = chartPts.map((v, i) => [10 + i * (w - 20) / 6, h - 14 - v / max * (h - 34)]);
  return `<svg viewBox="0 0 ${w} ${h}" fill="none"><g stroke="${"#1E3347"}"><path d="M0 ${h-14}H${w}M0 ${h-54}H${w}" stroke-dasharray="4 4"/></g>
  <polyline points="${pts.map(p => p.join(",")).join(" ")}" stroke="#5B9BD5" stroke-width="2"/>
  ${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#122738" stroke="#fff" stroke-width="2"/>`).join("")}</svg>`;
}

function setRow(arr, done, now) {
  return `<div class="sets">${arr.map((v, i) => `${i ? "<i></i>" : ""}<span class="set ${i === now ? "now" : i < done ? "" : "todo"}">${v}</span>`).join("")}</div>`;
}

const SCREENS = {
  pushups: () => {
    const vals = [12, 18, 15, 25, 22, 30, 27], W = 393, plot = 256, gt = 30, base = gt + plot, minY = base - 40, span = Math.max(minY - (gt + 28), 40), side = 26;
    const lo = Math.min(...vals), hi = Math.max(...vals), step = (W - 2 * side) / 6;
    const P = vals.map((v, i) => [side + i * step, minY - (v - lo) / (hi - lo) * span]);
    let d = `M${P[0][0]} ${P[0][1]}`;
    for (let i = 0; i < 6; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || P[i + 1];
      d += `C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
    }
    const H = 30 + plot + 34;
    const grid = [...Array(9)].map((_, n) => { const y = gt + plot * n / 8; return `<path d="M0 ${y}H${W}" stroke="rgba(255,255,255,.14)" stroke-width=".5" stroke-dasharray="4 4"/>`; }).join("");
    const dots = P.map((p, i) => { const last = i === 6; return `<circle cx="${p[0]}" cy="${p[1]}" r="${last ? 5 : 3}" fill="${last ? "#fff" : "#122738"}" stroke="#3673AB" stroke-width="2.5"/>
      <text x="${p[0]}" y="${p[1] - 12.5}" text-anchor="middle" fill="rgba(255,255,255,.8)" font-size="12" font-weight="500">${last ? `<tspan data-last>${vals[i]}</tspan>` : vals[i]}</text>
      <text x="${p[0]}" y="${base + 21}" text-anchor="middle" fill="rgba(255,255,255,.48)" font-size="10">${T("dec", { n: i + 1 })}</text>`; }).join("");
    return `${status}
    <div class="pu-bar"><span>${T("ui.title")}</span><img src="assets/ui/ic_more_vert_white_menu.svg" width="24" height="24" alt=""></div>
    <div class="pu-head">
      <img class="pu-mtn" src="assets/ui/ic_top_vector_1.svg" alt="">
      <div class="pu-stats"><div>${T("ui.sets")}<b data-sets>03</b></div><div>${T("ui.time")}<b data-time>00:00:41</b></div><div>${T("ui.today")}<b data-today>52</b></div></div>
      <span class="pu-led"></span>
      <div class="pu-n"><b data-n>0</b><span>/ 100</span></div>
      <img class="pu-plus" src="assets/ui/ic_plus_circle_outline.svg" width="32" height="32" alt="">
      <span class="pu-max">${T("ui.max", { n: 48 })}</span>
      <div class="pu-total">${T("ui.total")}<div><span data-total>04366</span><img src="assets/ui/ic_push_up_w.svg" width="21" height="21" alt=""></div></div>
    </div>
    <div class="pu-ct"><div class="pu-ctt"><p>${T("ui.sched")}</p><p><i>${T("ui.last")}</i> <b>12%</b> <img src="assets/ui/ic_trending_down_w.svg" width="16" height="16" alt=""></p></div>
      <img src="assets/ui/ic_btn_left_1.svg" width="25" height="25" alt=""><img src="assets/ui/ic_btn_right_1.svg" width="25" height="25" alt=""></div>
    <div class="pu-rule"></div>
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block"><defs><linearGradient id="pug" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3673AB" stop-opacity=".55"/><stop offset="1" stop-color="#3673AB" stop-opacity=".04"/></linearGradient></defs>
      ${grid}<path d="${d}L${P[6][0]} ${base}L${P[0][0]} ${base}Z" fill="url(#pug)"/><path d="${d}" fill="none" stroke="#3673AB" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${dots}</svg>
    <div class="pu-ctl"><span class="pu-gear"><img src="assets/ui/ic_settings_2_1.svg" width="30" height="30" alt=""></span><span class="pu-go"><img src="assets/ui/ic_boy_pushups.svg" width="24" height="24" alt="">${T("ui.finish")}</span></div>
    ${tabs(0)}`;
  },
  plan: () => `${status}${bar(T("ui.planTitle"))}
    <div class="ui-lvl"><h4>${T("level", { n: 1 })}</h4><small>${T("difficulty", { n: 10 })}</small>
    ${LEVELS[0].days.slice(0, 5).map((r, i) => `<div class="ui-day"><header>${T("day", { n: i + 1 })}<span>${sum(r)}</span></header>${setRow(r, i < 2 ? 7 : i === 2 ? 4 : 0, i === 2 ? 4 : -1)}</div>`).join("")}</div>
    ${tabs(3)}`,
};

document.querySelectorAll("[data-screen]").forEach(el => { el.innerHTML = SCREENS[el.dataset.screen](); });

/* live counter inside the hero phone: a workout in progress, counts 0 → 100 like the app */
(function live() {
  const n = $("[data-n]"); if (!n) return;
  const today = $("[data-today]"), time = $("[data-time]"), total = $("[data-total]");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { n.textContent = 12; return; }
  let c = 0, t = 0;
  const pad = v => String(v).padStart(2, "0");
  setInterval(() => {
    if (document.hidden) return;
    c = c >= 100 ? 0 : c + 1; t = c ? t + 1 : 0;
    n.textContent = c; today.textContent = 25 + c; total.textContent = String(4366 + c).padStart(5, "0");
    time.textContent = `00:${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
    n.animate([{ transform: "scale(1.1)" }, { transform: "scale(1)" }], { duration: 300, easing: "cubic-bezier(.2,.7,.2,1)" });
  }, 900);
})();

/* ---------- plan ---------- */
(function plan() {
  const wrap = $("#levels"), card = $("#levelcard"); if (!wrap) return;
  const draw = i => {
    const L = LEVELS[i];
    [...wrap.children].forEach((b, j) => b.setAttribute("aria-selected", j === i));
    card.innerHTML = `<h3>${T("level", { n: L.t })}</h3><small>${T("difficulty", { n: L.d })}</small>` +
      L.days.map((r, k) => `<div class="ui-day"><header>${T("day", { n: k + 1 })}<span>${T("dayTotal", { n: sum(r) })}</span></header>${setRow(r, 7, -1)}</div>`).join("");
    // first 2 days "done", day 3 set 5 "now" — as in the app
    card.querySelectorAll(".ui-day").forEach((d, k) => d.querySelectorAll(".set").forEach((s, j) => {
      s.classList.remove("todo", "now");
      if (k > 2 || (k === 2 && j > 4)) s.classList.add("todo");
      if (k === 2 && j === 4) s.classList.add("now");
    }));
  };
  LEVELS.forEach((L, i) => {
    const b = document.createElement("button");
    b.className = "lvl-btn"; b.role = "tab"; b.textContent = T("level", { n: L.t });
    b.onclick = () => draw(i); wrap.append(b);
  });
  draw(0);
})();

/* ---------- exercises ---------- */
(function exercises() {
  const list = $("#exlist"), v = $("#exvideo"), info = $("#exinfo"); if (!list) return;
  const dots = n => `<span class="dots" aria-label="${T("ex.dots", { n })}">${[1, 2, 3].map(k => `<i class="${k <= n ? "on" : ""}"></i>`).join("")}</span>`;
  const show = i => {
    const e = EX[i], id = i + 1;
    [...list.children].forEach((li, j) => li.firstChild.setAttribute("aria-selected", j === i));
    v.poster = `assets/poster/${id}.jpg`; v.src = `assets/video/${id}.mp4`;
    v.play().catch(() => {});
    info.innerHTML = `${dots(e.d)}<h3>${e.t}</h3><p>${e.s}</p>
      <div class="muscles"><img src="assets/muscles/front-${id}.svg" alt="${T("ex.front")}"><img src="assets/muscles/back-${id}.svg" alt="${T("ex.back")}"></div>`;
  };
  EX.forEach((e, i) => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.role = "tab"; b.innerHTML = `${e.t}${dots(e.d)}`; b.onclick = () => show(i);
    li.append(b); list.append(li);
  });
  // load the first clip only when the section is near the viewport
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { show(0); o.disconnect(); } }, { rootMargin: "300px" }).observe(v);
  list.firstChild.firstChild.setAttribute("aria-selected", true);
  info.innerHTML = "";
})();

/* Rank crown from the design ("crown 1"), ported 1:1 from CrownView.swift: 40×40, gold parts + blue badge with the place */
const crownSvg = rank => `<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="#FFC107" d="M17.32 11.99C16.07 10.33 16.7 7.92 18.56 7.03C20.49 6.1 22.77 7.21 23.25 9.29C23.46 10.27 23.27 11.18 22.69 12.0C23.22 12.65 23.75 13.3 24.29 13.95C24.68 14.43 25.07 14.93 25.48 15.4C26.79 16.84 28.94 17.19 30.63 16.21C30.75 16.15 30.86 16.08 30.97 16.01L33.51 14.4C33.1 13.11 33.46 11.79 34.45 10.89C35.71 9.75 37.64 9.75 38.9 10.9C39.6 11.55 39.95 12.33 40.0 13.28L40.0 13.44C39.96 14.34 39.66 15.06 39.03 15.71C38.46 16.28 37.77 16.6 36.97 16.69C36.7 18.29 36.43 19.89 36.16 21.49L35.06 28.07C35.05 28.19 35.03 28.3 35.01 28.42C34.93 25.92 30.85 24.8 28.94 24.36C26.18 23.74 23.36 23.49 20.55 23.45C18.09 23.42 15.64 23.58 13.22 23.95C11.75 24.18 10.3 24.49 8.89 24.99C7.41 25.5 5.07 26.55 4.99 28.41C4.98 28.3 4.96 28.19 4.94 28.07L3.98 22.32C3.67 20.44 3.36 18.56 3.04 16.69C2.33 16.61 1.71 16.36 1.17 15.9C0.43 15.25 0.04 14.42 0.0 13.44L0.0 13.27C0.05 12.32 0.4 11.54 1.1 10.9C2.32 9.78 4.2 9.74 5.47 10.81C6.52 11.7 6.92 13.08 6.5 14.39L9.18 16.09C10.39 16.86 11.83 16.98 13.15 16.4C13.42 16.28 13.66 16.13 13.9 15.96C14.24 15.71 14.5 15.45 14.77 15.12L17.19 12.15C17.24 12.09 17.29 12.05 17.32 11.99Z"/><path fill="#FFD54F" d="M5.0 28.34C4.97 26.48 7.39 25.36 8.87 24.84C10.28 24.35 11.74 24.03 13.21 23.8C15.64 23.43 18.1 23.27 20.55 23.3C23.37 23.34 26.21 23.59 28.96 24.21C30.88 24.65 35.04 25.85 35.02 28.35C34.94 29.44 34.25 30.11 33.39 30.69C32.43 31.32 31.26 31.75 30.16 32.07C28.26 32.62 26.3 32.91 24.33 33.1C22.57 33.26 20.79 33.32 19.03 33.28C18.39 33.28 17.75 33.24 17.12 33.21C14.82 33.06 12.52 32.78 10.29 32.19C9.24 31.91 8.17 31.55 7.21 31.04C6.15 30.45 5.09 29.67 5.0 28.34Z"/><path fill="#FFA000" d="M33.36 28.35C33.32 29.2 31.23 30.03 30.52 30.26C27.94 31.13 25.16 31.46 22.45 31.61C20.16 31.72 17.83 31.68 15.54 31.46C14.01 31.31 12.46 31.06 10.98 30.69C10.02 30.43 9.04 30.13 8.15 29.69C7.69 29.45 6.46 28.79 6.74 28.13C7.03 27.47 8.24 26.91 8.88 26.66C9.57 26.38 10.28 26.17 11.0 25.97C13.0 25.48 15.08 25.21 17.14 25.08C19.4 24.95 21.68 24.97 23.94 25.16C26.18 25.36 28.42 25.69 30.56 26.42C31.24 26.64 33.38 27.5 33.36 28.35Z"/><circle cx="20" cy="18.4" r="4.8" fill="#7BC0FF"/><text x="20" y="20.5" text-anchor="middle" font-size="6" font-weight="800" fill="#000" font-family="-apple-system,BlinkMacSystemFont,sans-serif">${rank}</text></svg>`;

/* ---------- chart + leaderboard ---------- */
(function progress() {
  const svg = $("#chart"); if (!svg) return;
  const data = [31, 41, 48, 51, 52, 61, 72], w = 560, h = 240, pad = 30;
  const x = i => pad + i * (w - pad * 2) / 6, y = v => h - 40 - (v - 20) / 60 * (h - 80);
  const days = T("wk");
  svg.innerHTML = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3673AB" stop-opacity=".35"/><stop offset="1" stop-color="#3673AB" stop-opacity="0"/></linearGradient></defs>
    ${[30, 50, 70].map(v => `<line x1="0" x2="${w}" y1="${y(v)}" y2="${y(v)}" stroke="#1E3347" stroke-dasharray="4 5"/><text x="0" y="${y(v) - 6}" fill="#9C9C9C" font-size="11">${v}</text>`).join("")}
    <path d="M${data.map((v, i) => `${x(i)},${y(v)}`).join("L")}L${x(6)},${h - 40}L${x(0)},${h - 40}Z" fill="url(#g)"/>
    <polyline class="ln" points="${data.map((v, i) => `${x(i)},${y(v)}`).join(" ")}" fill="none" stroke="#5B9BD5" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    ${data.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="#122738" stroke="${i === 6 ? "#FE4442" : "#fff"}" stroke-width="2.5"/>`).join("")}
    ${days.map((d, i) => `<text x="${x(i)}" y="${h - 12}" text-anchor="middle" fill="#9C9C9C" font-size="12">${d}</text>`).join("")}
    <g transform="translate(${x(6) - 86},${y(72) - 40})"><rect width="100" height="26" rx="6" fill="#3673AB"/><text x="50" y="18" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">${T("today", { n: 72 })}</text></g>`;

  const crown = r => `<span class="crown">${crownSvg(r)}</span>`;
  $("#board").innerHTML = BOARD.map((u, i) => `<li>${i < 3 ? crown(i + 1) : `<span class="crown"><b style="color:#9C9C9C;top:0;font-size:15px">${i + 1}</b></span>`}
    <div><span class="nm">${u.n}</span><small>${T("workouts", { n: u.w })} · ${T("days", { n: u.d })}</small></div><div class="tt">${u.p.toLocaleString(LOCALE)}<small>${puWord(u.p)}</small></div></li>`).join("");
})();

/* ---------- step 2 counter ---------- */
(function stepCount() {
  const el = $("[data-count]"); if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let c = 0; setInterval(() => { c = c >= 9 ? 0 : c + 1; el.textContent = c; }, 1000);
})();

/* ---------- reveal + nav ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: .15 });
document.querySelectorAll(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 3) * 80 + "ms"; io.observe(el); });
const nav = $("#nav"); const onScroll = () => nav.classList.toggle("is-stuck", scrollY > 8);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
