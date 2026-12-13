/* Хвостик ver. 1.5 — логика приложения */
"use strict";
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const pad = n => String(n).padStart(2, "0");
const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const parseD = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addD = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ymd(d); };
const diffD = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5);
const today = () => ymd(new Date());
const hm = ts => { const d = new Date(ts); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
const nowHM = () => hm(Date.now());
const fmtDur = m => { m = Math.round(m); if (m < 60) return m + " мин"; const h = Math.floor(m / 60), r = m % 60; return h + " ч" + (r ? " " + r + " мин" : ""); };
const ru = (n, a, b, c) => { const x = Math.abs(n) % 100, y = x % 10; return x > 10 && x < 20 ? c : y > 1 && y < 5 ? b : y === 1 ? a : c; };
const MONTHS = ["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"];
const WD = ["воскресенье","понедельник","вторник","среда","четверг","пятница","суббота"];
const dLabel = s => { const d = parseD(s); return d.getDate() + " " + MONTHS[d.getMonth()] + ", " + WD[d.getDay()]; };
const uid = () => Math.random().toString(36).slice(2, 10);

/* ---------- Схемы ---------- */
const SCH = {
loop:`<svg viewBox="0 0 560 150" role="img" aria-label="Цикл обучения"><g font-family="Manrope,sans-serif" text-anchor="middle"><rect x="10" y="30" width="160" height="64" rx="20" fill="#d9d0b4"/><text x="90" y="58" font-size="16" font-weight="700" fill="#4E4235">Действие</text><text x="90" y="80" font-size="12" fill="#7d6b57">Сэм делает</text><rect x="200" y="30" width="160" height="64" rx="20" fill="#879e82"/><text x="280" y="58" font-size="16" font-weight="700" fill="#1F2A1D">Маркер</text><text x="280" y="80" font-size="12" fill="#26331F">«Да!» в момент</text><rect x="390" y="30" width="160" height="64" rx="20" fill="#666b5e"/><text x="470" y="58" font-size="16" font-weight="700" fill="#fff">Награда</text><text x="470" y="80" font-size="12" fill="#F3EFE3">за 1–2 секунды</text></g><g stroke="#7d6b57" stroke-width="3" fill="none" stroke-linecap="round"><path d="M172 62h24M362 62h24"/><path d="M470 100 C470 140 90 140 90 100"/></g></svg>`,
d3:`<svg viewBox="0 0 520 210" role="img" aria-label="Правило трёх D"><g font-family="Manrope,sans-serif" text-anchor="middle"><circle cx="260" cy="105" r="44" fill="#879e82"/><text x="260" y="101" font-size="15" font-weight="700" fill="#1F2A1D">Навык</text><text x="260" y="120" font-size="12" fill="#26331F">одно за раз</text><rect x="16" y="16" width="170" height="60" rx="18" fill="#d9d0b4"/><text x="101" y="42" font-size="15" font-weight="700" fill="#4E4235">Длительность</text><text x="101" y="62" font-size="12" fill="#7d6b57">1 → 5 → 30 секунд</text><rect x="334" y="16" width="170" height="60" rx="18" fill="#d9d0b4"/><text x="419" y="42" font-size="15" font-weight="700" fill="#4E4235">Дистанция</text><text x="419" y="62" font-size="12" fill="#7d6b57">рядом → шаг → комната</text><rect x="175" y="144" width="170" height="60" rx="18" fill="#d9d0b4"/><text x="260" y="170" font-size="15" font-weight="700" fill="#4E4235">Отвлечения</text><text x="260" y="190" font-size="12" fill="#7d6b57">дом → двор → поле</text></g><g stroke="#7d6b57" stroke-width="3" stroke-linecap="round"><path d="M186 62L224 86M334 62L296 86M260 144V150"/></g></svg>`,
leash:`<svg viewBox="0 0 520 160" role="img" aria-label="Свободный и натянутый поводок"><g font-family="Manrope,sans-serif" text-anchor="middle"><rect x="6" y="6" width="248" height="148" rx="20" fill="#E3EADF"/><rect x="266" y="6" width="248" height="148" rx="20" fill="#F1DCD4"/><circle cx="46" cy="76" r="14" fill="#666b5e"/><rect x="36" y="90" width="20" height="40" rx="8" fill="#666b5e"/><path d="M56 98 Q126 148 188 106" stroke="#879e82" stroke-width="4" fill="none"/><ellipse cx="205" cy="110" rx="24" ry="13" fill="#7d6b57"/><circle cx="228" cy="98" r="9" fill="#7d6b57"/><text x="130" y="32" font-size="15" font-weight="700" fill="#3F513C">Поводок буквой U</text><text x="130" y="52" font-size="12" fill="#3F513C">идём и награждаем</text><circle cx="306" cy="76" r="14" fill="#666b5e"/><rect x="296" y="90" width="20" height="40" rx="8" fill="#666b5e"/><path d="M316 98 L470 98" stroke="#8A3B2A" stroke-width="4"/><ellipse cx="486" cy="106" rx="22" ry="12" fill="#7d6b57" transform="rotate(-12 486 106)"/><text x="390" y="32" font-size="15" font-weight="700" fill="#8A3B2A">Натянут</text><text x="390" y="52" font-size="12" fill="#8A3B2A">стоп или разворот</text></g></svg>`,
alone:`<svg viewBox="0 0 520 150" role="img" aria-label="Время одиночества растёт волнами"><g font-family="Manrope,sans-serif"><path d="M30 120H500M30 120V20" stroke="#7d6b57" stroke-width="2"/><g fill="#879e82">${[10,16,8,24,34,14,46,58,24,72,86].map((h,i)=>`<rect x="${50+i*40}" y="${120-h}" width="26" height="${h}" rx="5"/>`).join("")}</g><text x="40" y="16" font-size="12" fill="#7d6b57">время без тебя</text><text x="500" y="142" text-anchor="end" font-size="12" fill="#7d6b57">дни: растём волнами, иногда короче</text></g></svg>`
};

/* ---------- Состояние ---------- */
const LK = "hvostik-app-v1";
function initState() {
  const sched = {};
  for (const k in SCHED) sched[k] = SCHED[k].items.map((x, i) => Object.assign({id: k + i}, x));
  return {main:{u:0, settings:{arrive:DOG.arrive, workStart:DOG.workStart, font:1, sessLen:5, perDay:5, sound:1, remind:1, sched},
    skills:{}, plan:{}, first:{}, kit:{}, health:HEALTH_DEF.map(h => Object.assign({id:uid()}, h)), groom:{}, clinics:[], ach:{}, active:{}}, days:{}};
}
let ST;
try { ST = JSON.parse(localStorage.getItem(LK)); } catch (e) {}
if (!ST || !ST.main) ST = initState();
const M = () => ST.main, SET = () => ST.main.settings;
function day(dk) { if (!ST.days[dk]) ST.days[dk] = {u:0, ev:[], ses:[], done:{}, mood:0, note:"", exp:[]}; return ST.days[dk]; }
function saveLocal() { try { localStorage.setItem(LK, JSON.stringify(ST)); } catch (e) {} }
const DIRTY = new Set();
function touch(doc) { // doc: "main" or "day-YYYY-MM-DD"
  const o = doc === "main" ? ST.main : day(doc.slice(4)); o.u = Date.now();
  DIRTY.add(doc); saveLocal(); queueSync();
}
const touchDay = dk => touch("day-" + dk);
function applyFont() { document.documentElement.className = "fs" + SET().font; }

/* ---------- Синхронизация ---------- */
let DB = null, READY = false, REM = {}, syncT = null, flushing = false, PENDING_RENDER = false;
function setSync(state) {
  const ic = $("#syncIc"); if (!ic) return;
  ic.className = "ti " + ({ok:"ti-cloud-check", busy:"ti-cloud-upload", off:"ti-cloud-off"}[state]);
  $("#syncBtn").dataset.s = state;
}
function queueSync() { if (!DB) return; clearTimeout(syncT); syncT = setTimeout(flush, 900); }
async function flush() {
  if (!DB || !READY || flushing) return; flushing = true; setSync("busy");
  try {
    for (const doc of [...DIRTY]) {
      const data = doc === "main" ? ST.main : ST.days[doc.slice(4)];
      if (!data) { DIRTY.delete(doc); continue; }
      await DB.db.doc(DB.base + "/" + doc).set(clone(data));
      REM[doc] = data.u; DIRTY.delete(doc);
    }
    setSync("ok");
  } catch (e) { setSync("off"); }
  flushing = false;
  if (DIRTY.size) queueSync();
}
async function initSync() {
  try {
    if (!window.claude || !window.claude.use) return;
    const user = await window.claude.use("user"); const db = await window.claude.use("db");
    if (!user || !db) return;
    const id = await user.id(); if (!id) return;
    DB = {db, base:"data/users/" + id};
    const timer = setTimeout(() => { if (!READY) setSync("off"); }, 10000);
    db.collection(DB.base).onSnapshot(snap => {
      let changed = false;
      for (const d of snap.docs) {
        const id = d.id; const data = clone(d.data() || {}); REM[id] = data.u || 0;
        if (id === "main") { if ((data.u || 0) > (ST.main.u || 0) && data.settings) { ST.main = data; changed = true; } }
        else if (id.startsWith("day-")) { const dk = id.slice(4); const loc = ST.days[dk]; if (!loc || (data.u || 0) > (loc.u || 0)) { ST.days[dk] = data; changed = true; } }
      }
      const fromCache = snap.metadata && snap.metadata.fromCache;
      if (!READY && !fromCache) {
        READY = true; clearTimeout(timer);
        if ((ST.main.u || 0) > (REM.main || 0)) DIRTY.add("main");
        for (const dk in ST.days) if ((ST.days[dk].u || 0) > (REM["day-" + dk] || 0)) DIRTY.add("day-" + dk);
        setSync("ok"); queueSync();
      }
      if (changed) { saveLocal(); applyFont(); if ($("#ses").hidden && !$("#sheet").innerHTML) render(); else PENDING_RENDER = true; }
    }, () => setSync("off"));
  } catch (e) { setSync("off"); }
}

/* ---------- Звук ---------- */
let AC = null;
function ac() { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); } if (AC && AC.state === "suspended") AC.resume(); return AC; }
function clickSnd() { try { const a = ac(); if (!a) return; const t = a.currentTime; [2900, 1900].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.type = "square"; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + i * .045); g.gain.exponentialRampToValueAtTime(.35, t + i * .045 + .003); g.gain.exponentialRampToValueAtTime(.0001, t + i * .045 + .035); o.connect(g).connect(a.destination); o.start(t + i * .045); o.stop(t + i * .045 + .04); }); } catch (e) {} }
function beep(n = 3) { if (!SET().sound) return; try { const a = ac(); if (!a) return; for (let i = 0; i < n; i++) { const t = a.currentTime + i * .35, o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.3, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .25); o.connect(g).connect(a.destination); o.start(t); o.stop(t + .3); } } catch (e) {} }
const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

/* ---------- Тост и шторка ---------- */
let toastT;
function toast(msg, act, fn) {
  const el = $("#toast"); el.innerHTML = `<div class="toast"><span>${esc(msg)}</span>${act ? `<button id="tAct">${esc(act)}</button>` : ""}</div>`;
  if (act) $("#tAct").onclick = () => { el.innerHTML = ""; fn && fn(); };
  clearTimeout(toastT); toastT = setTimeout(() => el.innerHTML = "", act ? 6000 : 3000);
}
function sheet(html, onMount) {
  $("#sheet").innerHTML = `<div class="sheet-bg" id="shBg"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
  $("#shBg").addEventListener("click", e => { if (e.target.id === "shBg") closeSheet(); });
  onMount && onMount($("#sheet .sheet"));
}
function closeSheet() { $("#sheet").innerHTML = ""; if (PENDING_RENDER) { PENDING_RENDER = false; render(); } }

/* ---------- Этапы ---------- */
function phase(dk) {
  const s = SET(); if (dk < s.arrive) return "prep";
  if (diffD(s.arrive, dk) < 3) return "first";
  if (dk < s.workStart) return "vac";
  const wd = parseD(dk).getDay(); return wd === 0 || wd === 6 ? "wknd" : "work";
}
const PHN = {prep:"Подготовка", first:"Первые 3 дня", vac:"Отпуск: адаптация", work:"Будни", wknd:"Выходные"};
function week(dk = today()) { const d = diffD(SET().arrive, dk); return d < 0 ? 0 : Math.floor(d / 7) + 1; }
function items(tpl) { return (SET().sched[tpl] || []).slice().sort((a, b) => a.tm.localeCompare(b.tm)); }
function sk(id) { const s = M().skills; if (!s[id]) s[id] = {step:0, m:0, n:0, ok:0, ses:0}; return s[id]; }
const SK = id => SKILLS.find(s => s.id === id);

function todayPlan(dk = today()) {
  const ph = phase(dk); if (ph === "prep") return [];
  const wk = Math.max(1, week(dk)); const n = SET().perDay;
  const act = SKILLS.filter(s => s.w <= wk && !sk(s.id).m);
  if (ph === "first") { const d = diffD(SET().arrive, dk); return ["marker", "zone", "handling", "relax"].concat(d >= 2 ? ["name"] : []).filter(id => act.some(s => s.id === id)); }
  const list = [];
  if (ph !== "work" && act.some(s => s.id === "alone")) list.push("alone");
  if (act.some(s => s.id === "leash")) list.push("leash");
  const rest = act.filter(s => !list.includes(s.id)).sort((a, b) => a.pr - b.pr || a.w - b.w);
  const k1 = rest.filter(s => s.pr === 1), k2 = rest.filter(s => s.pr !== 1);
  const off = diffD(SET().arrive, dk);
  const rot = arr => arr.length ? arr.map((_, i) => arr[(i + off) % arr.length]) : [];
  for (const s of [...rot(k1), ...rot(k2)]) { if (list.length >= n) break; list.push(s.id); }
  return list;
}

/* ---------- События ---------- */
const EV = {pee:["💦","Пописал"], poo:["💩","Покакал"], food:["🍽","Поел"], sleep:["😴","Спал"], walk:["🚶","Прогулка"], alone:["🏠","Один дома"], weight:["⚖️","Вес"], note:["📝","Заметка"], care:["<svg class=\"comb\" viewBox=\"0 0 32 32\" aria-hidden=\"true\"><g transform=\"rotate(-28 16 16)\"><rect x=\"2\" y=\"8\" width=\"28\" height=\"6\" rx=\"3\" fill=\"#9C6B44\"/><g fill=\"#C98F5E\"><rect x=\"5.0\" y=\"12\" width=\"1.9\" height=\"14\" rx=\"0.95\"/><rect x=\"8.3\" y=\"12\" width=\"1.9\" height=\"11\" rx=\"0.95\"/><rect x=\"11.6\" y=\"12\" width=\"1.9\" height=\"14\" rx=\"0.95\"/><rect x=\"14.9\" y=\"12\" width=\"1.9\" height=\"11\" rx=\"0.95\"/><rect x=\"18.2\" y=\"12\" width=\"1.9\" height=\"14\" rx=\"0.95\"/><rect x=\"21.5\" y=\"12\" width=\"1.9\" height=\"11\" rx=\"0.95\"/><rect x=\"24.8\" y=\"12\" width=\"1.9\" height=\"14\" rx=\"0.95\"/></g></g></svg>","Уход"]};
const REACT = {calm:"Спокоен", pee:"Лужа", poo:"Кучка дома", chew:"Погрыз вещи", howl:"Выл или лаял", unk:"Не знаю"};
function addEv(e, dk) { dk = dk || ymd(new Date(e.t)); day(dk).ev.push(Object.assign({id:uid()}, e)); touchDay(dk); checkAch(); }

/* ---------- Рендер ---------- */
let VIEW = "home", SUB = "", SCHED_TPL = "", SCHED_MODE = "list", LOGDAY = "", LOGTAB = "day", DFILTER = "", DQ = "";
function route() {
  const h = (location.hash || "#home").slice(1);
  const [v, ...r] = h.split("-"); const views = ["home", "sched", "train", "log", "more", "skill", "health", "problems", "skills", "plan", "first", "basics", "danger", "cards", "guide", "settings", "calendar", "feed"];
  VIEW = views.includes(v) ? v : "home"; SUB = r.join("-");
  render(); window.scrollTo(0, 0);
}
function render() {
  applyFont();
  const dk = today(), ph = phase(dk), s = SET();
  const d = diffD(s.arrive, dk);
  $("#sub").textContent = d < 0 ? `До приезда Сэма: ${-d} ${ru(-d, "день", "дня", "дней")}` : `Сэм дома ${d + 1}-й день · неделя ${week()} · ${PHN[ph]}`;
  const top = {skill:"train", health:"more", problems:"more", skills:"more", plan:"more", first:"more", basics:"more", danger:"more", cards:"more", guide:"more", settings:"more", feed:"more", calendar:"sched"}[VIEW] || VIEW;
  $$("#nav a").forEach(a => a.classList.toggle("on", a.dataset.v === top));
  const fn = {home:vHome, sched:vSched, train:vTrain, log:vLog, more:vMore, skill:vSkill, health:vHealth, problems:vProblems, skills:vSkills, plan:vPlan, first:vFirst, basics:vBasics, danger:vDanger, cards:vCards, guide:vGuide, settings:vSettings, calendar:vCalendar, feed:vFeed}[VIEW];
  $("#view").innerHTML = fn();
  (BIND[VIEW] || (() => {}))();
}
const BIND = {};
const back = (href, t) => `<a class="btn sm" href="${href}" style="margin-bottom:12px"><i class="ti ti-arrow-left"></i>${t}</a>`;

/* ---------- Главная ---------- */
function vHome() {
  const dk = today(), ph = phase(dk), a = M().active || {}, D = day(dk), s = SET();
  const ago = k => { let last = null; for (const dd of Object.keys(ST.days).sort().reverse().slice(0, 3)) { const e = ST.days[dd].ev.filter(x => x.k === k).sort((x, y) => y.t - x.t)[0]; if (e) { last = e; break; } } return last ? fmtDur((Date.now() - last.t) / 6e4) + " назад" : "пока нет"; };
  const run = k => a[k] ? "идёт " + fmtDur((Date.now() - a[k]) / 6e4) : "";
  const qb = (q, on, label) => `<button class="qb ${on ? "on" : ""}" data-q="${q}" aria-label="${label}" title="${label}"><span class="em">${EV[q][0]}</span>${on ? '<i class="dot"></i>' : ""}</button>`;
  let h = `<div class="quick">${qb("pee", 0, "Пописал")}${qb("poo", 0, "Покакал")}${qb("food", 0, "Поел")}${qb("sleep", a.sleep, a.sleep ? "Проснулся" : "Спит")}${qb("walk", a.walk, a.walk ? "Вернулись с прогулки" : "Вышли гулять")}${qb("alone", a.alone, a.alone ? "Вернулась домой" : "Ушла из дома")}${qb("weight", 0, "Вес")}${qb("note", 0, "Заметка")}${qb("care", 0, "Уход")}</div>`;
  const runs = [["walk", "🚶 Прогулка"], ["alone", "🏠 Сэм один"], ["sleep", "😴 Сон"]].filter(([k]) => a[k]);
  if (runs.length) h += `<div class="row wrap" style="margin:-4px 0 14px">${runs.map(([k, t]) => `<span class="tag">${t}: ${fmtDur((Date.now() - a[k]) / 6e4)}</span>`).join("")}</div>`;
  if (ph === "prep") {
    const left = diffD(dk, s.arrive);
    h += `<div class="card"><h3>До приезда Сэма ${left} ${ru(left, "день", "дня", "дней")}</h3><p class="muted sm" style="margin-top:0">Пока собаки нет, подготовься: чек-лист «До приезда», основы обучения и расписание первых дней.</p><div class="row wrap"><a class="btn p" href="#first">Подготовка</a><a class="btn" href="#basics">Основы</a><a class="btn" href="https://claude.ai/artifact/GZpSw9RCRJWy25P2rA8rCi">Список покупок</a></div></div>`;
  } else {
    const it = items(ph), nm = nowHM();
    const nxt = it.filter(x => !D.done[x.id]).find(x => x.tm >= nm) || null;
    const cur = it.filter(x => x.tm <= nm && !D.done[x.id]).slice(-1)[0];
    const show = cur || nxt;
    if (show) h += `<div class="card"><div class="sec-t" style="margin:0 0 8px">${show === cur ? "Сейчас по расписанию" : "Дальше по расписанию"}</div><div class="now"><div class="tm">${show.tm}</div><div class="grow"><b>${esc(show.t)}</b><div class="muted sm">${esc(show.n || CAT[show.c][1])}</div></div><button class="ck" data-done="${show.id}" aria-label="Отметить выполненным"></button></div><a class="btn sm" href="#sched" style="margin-top:10px">Всё расписание</a></div>`;
    const pl = todayPlan(), dn = new Set(D.ses.map(x => x.id)); const k = pl.filter(id => dn.has(id)).length;
    h += `<div class="card"><div class="row"><div class="ic"><i class="ti ti-target"></i></div><div class="grow"><b>Тренировка на сегодня</b><div class="muted sm">${k} из ${pl.length} сессий</div></div><a class="btn p sm" href="#train">Открыть</a></div><div class="bar" style="margin-top:10px"><i style="width:${pl.length ? k / pl.length * 100 : 0}%"></i></div></div>`;
  }
  h += alerts();
  const ev = D.ev.slice().sort((x, y) => y.t - x.t).slice(0, 8);
  h += `<div class="card"><div class="row"><h3 class="grow" style="margin:0">Сегодня</h3><a class="btn sm" href="#log">Журнал</a></div>${ev.length ? `<div class="list">${ev.map(evRow).join("")}</div>` : `<p class="muted sm">Записей пока нет. Нажимай кнопки вверху — всё попадёт в журнал.</p>`}</div>`;
  return h;
}
function evRow(e) {
  const [em, t] = EV[e.k] || ["•", e.k]; let det = [];
  if (e.p) det.push(e.p === "home" ? "дома" : "на улице");
  if (e.dur) det.push(fmtDur(e.dur));
  if (e.r && e.r.length) det.push(e.r.map(r => REACT[r]).join(", "));
  if (e.w) det.push(e.w + " кг");
  if (e.n) det.push(e.n);
  const bad = (e.p === "home") || (e.r || []).some(r => r !== "calm" && r !== "unk");
  return `<div class="ev"><span class="em">${em}</span><div class="grow"><b>${t}</b> <span class="muted sm">${hm(e.t)}</span>${bad ? ' <span class="tag r">авария</span>' : ""}<div class="muted sm">${esc(det.join(" · "))}</div></div><button class="ib" data-del="${e.id}" aria-label="Удалить запись"><i class="ti ti-trash"></i></button></div>`;
}
function alerts() {
  const dk = today(), ph = phase(dk); let n = [];
  const up = M().health.filter(h => !h.done && h.d >= dk && diffD(dk, h.d) <= 7).sort((a, b) => a.d.localeCompare(b.d));
  up.forEach(h => n.push(`<div class="note"><b>${esc(h.t)}</b> — ${dLabel(h.d)}. ${esc(h.n || "")}</div>`));
  const lastVac = M().health.filter(h => h.k === "vac" && h.done).map(h => h.d).sort().pop();
  if (lastVac && diffD(lastVac, dk) >= 0 && diffD(lastVac, dk) < 14 && lastVac > "2026-12-10") n.push(`<div class="note">Карантин после прививки: без чужих собак и площадок до ${dLabel(addD(lastVac, 14))}. Точный срок скажет врач.</div>`);
  if (ph === "work") n.push(`<div class="note bad">Сэм один 9 ч 20 мин. Если в журнале появляются лужи или вой — найди дневной выгул хотя бы на первые месяцы.</div>`);
  if (dk >= "2026-12-30" && dk <= "2027-01-02") n.push(`<div class="note bad">Новогодние салюты: гуляй днём, на двойной страховке (шлейка плюс ошейник), окна закрыты. Мишура и дождик — опасны.</div>`);
  const due = GROOM.filter(g => { const l = M().groom[g.t]; return g.days > 1 && (!l || diffD(l, dk) >= g.days); }).map(g => g.t.toLowerCase());
  if (ph !== "prep" && ph !== "first" && due.length) n.push(`<div class="note ok">Уход: пора — ${esc(due.join(", "))}. <a href="#health" style="color:inherit">Отметить</a></div>`);
  return n.join("");
}
BIND.home = () => {
  $$("[data-q]").forEach(b => b.onclick = () => quick(b.dataset.q));
  $$("[data-done]").forEach(b => b.onclick = () => { day(today()).done[b.dataset.done] = 1; touchDay(today()); toast("Отмечено"); render(); });
  bindDel(today());
};
function bindDel(dk) { $$("[data-del]").forEach(b => b.onclick = () => { const D = day(dk); const e = D.ev.find(x => x.id === b.dataset.del); D.ev = D.ev.filter(x => x.id !== b.dataset.del); touchDay(dk); render(); toast("Запись удалена", "Вернуть", () => { day(dk).ev.push(e); touchDay(dk); render(); }); }); }

function quick(q) {
  const a = M().active || (M().active = {}); const now = Date.now();
  if (q === "pee" || q === "poo") {
    sheet(`<h3>${EV[q][0]} ${EV[q][1]}</h3><p class="muted sm">Где это случилось?</p><div class="grid2"><button class="btn p" data-p="out">На улице</button><button class="btn" data-p="home">Дома</button></div><label class="f">Время</label><input type="time" id="qt" value="${nowHM()}">`, el => {
      el.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { const t = timeToTs($("#qt").value); addEv({k:q, t, p:b.dataset.p}); closeSheet(); toast(b.dataset.p === "out" ? "Записано. Не забудь наградить!" : "Записано. Без ругани: убери ферментным средством."); render(); });
    }); return;
  }
  if (q === "food") { addEv({k:"food", t:now}); toast("Кормление записано", "Отменить", () => { const D = day(today()); D.ev.pop(); touchDay(today()); render(); }); render(); return; }
  if (q === "sleep" || q === "walk") {
    if (!a[q]) { a[q] = now; touch("main"); toast(q === "walk" ? "Прогулка началась. Хорошей прогулки!" : "Сон отмечен"); render(); return; }
    const st = a[q]; delete a[q]; touch("main");
    addEv({k:q, t:st, dur:Math.max(1, Math.round((now - st) / 6e4))});
    toast(q === "walk" ? "Прогулка " + fmtDur((now - st) / 6e4) + ". Вытри лапы!" : "Сон " + fmtDur((now - st) / 6e4)); render(); return;
  }
  if (q === "alone") {
    if (!a.alone) { a.alone = now; touch("main"); toast("Ушла. Спокойно, без прощаний."); render(); return; }
    const st = a.alone; const dur = Math.max(1, Math.round((now - st) / 6e4));
    sheet(`<h3>🏠 Сэм был один ${fmtDur(dur)}</h3><p class="muted sm">Как прошло? Можно выбрать несколько.</p><div class="row wrap" id="rr">${Object.entries(REACT).map(([k, v]) => `<button class="chip" data-r="${k}">${v}</button>`).join("")}</div><label class="f">Заметка</label><textarea id="rn" placeholder="По видео начал скулить на 15-й минуте"></textarea><button class="btn p w" id="rs" style="margin-top:12px">Сохранить</button>`, el => {
      el.querySelectorAll("[data-r]").forEach(b => b.onclick = () => b.classList.toggle("on"));
      $("#rs").onclick = () => { const r = $$("#rr .on").map(b => b.dataset.r); delete M().active.alone; touch("main"); addEv({k:"alone", t:st, dur, r:r.length ? r : ["unk"], n:$("#rn").value.trim()}); closeSheet(); toast(r.every(x => x === "calm") && r.length ? "Отлично, Сэм справился!" : "Записано"); render(); };
    }); return;
  }
  if (q === "weight") {
    sheet(`<h3>⚖️ Вес Сэма</h3><p class="muted sm">Взвесься с Сэмом на руках, потом без него — разница и есть его вес.</p><input type="number" id="wv" step="0.1" min="1" max="80" inputmode="decimal" placeholder="12.5"><p class="err" id="we"></p><button class="btn p w" id="ws">Сохранить</button>`, () => {
      $("#wv").oninput = () => $("#we").textContent = "";
      $("#ws").onclick = () => { const w = parseFloat(String($("#wv").value).replace(",", ".")); if (!(w > 0 && w < 80)) { $("#we").textContent = "Введи вес от 1 до 80 кг"; return; } addEv({k:"weight", t:Date.now(), w}); closeSheet(); toast("Вес записан"); render(); };
    }); return;
  }
  if (q === "note" || q === "care") {
    const opts = q === "care" ? GROOM.map(g => g.t) : [];
    sheet(`<h3>${EV[q][0]} ${q === "care" ? "Уход" : "Заметка"}</h3>${opts.length ? `<div class="row wrap" id="co">${opts.map(o => `<button class="chip" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>` : ""}<label class="f">${q === "care" ? "Комментарий" : "Что произошло"}</label><textarea id="nt" placeholder="${q === "care" ? "Срезали 2 когтя, спокойно" : "Испугался мусоровоза, через минуту успокоился"}"></textarea><p class="err" id="ne"></p><button class="btn p w" id="ns">Сохранить</button>`, el => {
      el.querySelectorAll("[data-o]").forEach(b => b.onclick = () => b.classList.toggle("on"));
      $("#nt").oninput = () => $("#ne").textContent = "";
      $("#ns").onclick = () => { const sel = $$("#co .on").map(b => b.dataset.o); const n = $("#nt").value.trim(); if (!n && !sel.length) { $("#ne").textContent = "Выбери вид ухода или напиши заметку"; return; } if (q === "care") sel.forEach(t => M().groom[t] = today()); if (sel.length) touch("main"); addEv({k:q, t:Date.now(), n:[sel.join(", "), n].filter(Boolean).join(". ")}); closeSheet(); toast("Сохранено"); render(); };
    });
  }
}
const timeToTs = (v, dk = today()) => { const d = parseD(dk); const [h, m] = (v || nowHM()).split(":").map(Number); d.setHours(h, m, 0, 0); return d.getTime(); };

/* ---------- Расписание ---------- */
function vSched() {
  const dk = today(), ph = phase(dk); const auto = ph === "prep" ? "first" : ph;
  const tpl = SCHED_TPL || auto; const isToday = tpl === ph; const D = day(dk); const nm = nowHM();
  let h = `<div class="row" style="margin-bottom:10px"><h2 class="grow" style="margin:0">Расписание</h2><a class="btn sm" href="#calendar"><i class="ti ti-bell"></i>Напоминания</a></div>`;
  h += `<div class="chips" style="margin-bottom:8px">${Object.keys(SCHED).map(k => `<button class="chip ${k === tpl ? "on" : ""}" data-tpl="${k}">${SCHED[k].t}${k === ph ? " · сегодня" : ""}</button>`).join("")}</div>`;
  h += `<p class="muted sm" style="margin:4px 4px 10px">${esc(SCHED[tpl].d)}${isToday ? "" : " Это шаблон: галочки ставятся только в расписании на сегодня."}</p>`;
  h += `<div class="chips" style="margin-bottom:12px"><button class="chip ${SCHED_MODE === "list" ? "on" : ""}" data-sm="list">Весь день</button><button class="chip ${SCHED_MODE === "now" ? "on" : ""}" data-sm="now">Только ближайшее</button></div>`;
  let it = items(tpl);
  if (SCHED_MODE === "now" && isToday) {
    const rest = it.filter(x => !D.done[x.id] && x.tm >= addMin(nm, -30));
    const x = rest[0];
    h += x ? `<div class="card" style="text-align:center;padding:28px 18px"><div class="muted sm">${x.tm <= nm ? "Сейчас" : "В " + x.tm}</div><div style="font:600 2.6rem 'Playfair Display',serif;color:var(--brown)">${x.tm}</div><h2>${esc(x.t)}</h2><p class="muted">${esc(x.n)}</p><button class="btn p w" data-done="${x.id}" style="min-height:60px;font-size:1.1rem"><i class="ti ti-check"></i>Сделано</button>${rest[1] ? `<p class="muted sm" style="margin-top:14px">Потом: ${rest[1].tm} — ${esc(rest[1].t)}</p>` : ""}</div>` : `<div class="card">На сегодня всё сделано. Отдыхайте!</div>`;
  } else {
    h += `<div class="card sched list">${it.map(x => { const done = isToday && D.done[x.id]; const past = isToday && x.tm < nm && !done; return `<div class="it ${done ? "done" : ""} ${past ? "past" : ""}"><div class="tm">${x.tm}</div><div class="ic ${x.c === "alone" || x.c === "me" ? "b" : ""}" style="width:36px;height:36px;font-size:1.1rem;margin-top:3px"><i class="ti ${CAT[x.c][0]}"></i></div><div class="grow"><b>${esc(x.t)}</b>${x.r ? ' <i class="ti ti-bell muted" title="Напоминание"></i>' : ""}${x.n ? `<div class="nt">${esc(x.n)}</div>` : ""}</div>${isToday ? `<button class="ck ${done ? "on" : ""}" data-tog="${x.id}" aria-label="Выполнено">${done ? '<i class="ti ti-check"></i>' : ""}</button>` : ""}<button class="ib" data-ed="${x.id}" aria-label="Изменить"><i class="ti ti-pencil"></i></button></div>`; }).join("")}</div>`;
    h += `<div class="row wrap"><button class="btn" id="addIt"><i class="ti ti-plus"></i>Добавить пункт</button><button class="btn" id="rstT"><i class="ti ti-refresh"></i>Вернуть исходное</button></div>`;
  }
  return h;
}
const addMin = (t, m) => { let [h, mm] = t.split(":").map(Number); let x = h * 60 + mm + m; x = Math.max(0, x); return pad(Math.floor(x / 60)) + ":" + pad(x % 60); };
BIND.sched = () => {
  const dk = today(); const ph = phase(dk); const tpl = SCHED_TPL || (ph === "prep" ? "first" : ph);
  $$("[data-tpl]").forEach(b => b.onclick = () => { SCHED_TPL = b.dataset.tpl === ph ? "" : b.dataset.tpl; render(); });
  $$("[data-sm]").forEach(b => b.onclick = () => { SCHED_MODE = b.dataset.sm; render(); });
  $$("[data-tog]").forEach(b => b.onclick = () => { const D = day(dk); if (D.done[b.dataset.tog]) delete D.done[b.dataset.tog]; else D.done[b.dataset.tog] = 1; touchDay(dk); render(); });
  $$("[data-done]").forEach(b => b.onclick = () => { day(dk).done[b.dataset.done] = 1; touchDay(dk); render(); });
  $$("[data-ed]").forEach(b => b.onclick = () => editItem(tpl, b.dataset.ed));
  const a = $("#addIt"); if (a) a.onclick = () => editItem(tpl, null);
  const r = $("#rstT"); if (r) r.onclick = () => sheet(`<h3>Вернуть исходное расписание «${SCHED[tpl].t}»?</h3><p class="muted">Твои правки в этом шаблоне пропадут.</p><div class="grid2"><button class="btn" id="no">Отмена</button><button class="btn p" id="yes">Вернуть</button></div>`, () => { $("#no").onclick = closeSheet; $("#yes").onclick = () => { SET().sched[tpl] = SCHED[tpl].items.map((x, i) => Object.assign({id:tpl + i}, x)); touch("main"); closeSheet(); render(); }; });
};
function editItem(tpl, id) {
  const arr = SET().sched[tpl]; const x = id ? arr.find(i => i.id === id) : {tm:"12:00", t:"", n:"", c:"walk", r:0};
  sheet(`<h3>${id ? "Изменить пункт" : "Новый пункт"}</h3><label class="f">Время</label><input type="time" id="et" value="${x.tm}"><label class="f">Что делать</label><input type="text" id="en" value="${esc(x.t)}" placeholder="Прогулка в поле"><label class="f">Подробности</label><textarea id="ed" placeholder="Цель прогулки, что взять">${esc(x.n)}</textarea><label class="f">Тип</label><select id="ec">${Object.entries(CAT).map(([k, v]) => `<option value="${k}" ${k === x.c ? "selected" : ""}>${v[1]}</option>`).join("")}</select><label class="row" style="margin:12px 0"><input type="checkbox" id="er" ${x.r ? "checked" : ""} style="width:22px;height:22px;accent-color:var(--pri)"> Напоминание в календаре</label><p class="err" id="ee"></p><div class="grid2">${id ? '<button class="btn" id="eDel"><i class="ti ti-trash"></i>Удалить</button>' : ""}<button class="btn p" id="eSave">Сохранить</button></div>`, () => {
    $("#en").oninput = () => $("#ee").textContent = "";
    $("#eSave").onclick = () => { const t = $("#en").value.trim(); if (!t) { $("#ee").textContent = "Напиши, что делать"; return; } if (!$("#et").value) { $("#ee").textContent = "Укажи время"; return; }
      const v = {tm:$("#et").value, t, n:$("#ed").value.trim(), c:$("#ec").value, r:$("#er").checked ? 1 : 0};
      if (id) Object.assign(x, v); else arr.push(Object.assign({id:tpl + "-" + uid()}, v)); touch("main"); closeSheet(); render(); };
    const d = $("#eDel"); if (d) d.onclick = () => { SET().sched[tpl] = arr.filter(i => i.id !== id); touch("main"); closeSheet(); render(); };
  });
}

/* ---------- Напоминания в календаре ---------- */
function vCalendar() {
  return back("#sched", "Расписание") + `<h2>Напоминания</h2>
  <div class="card"><h3>Как это работает</h3><p class="sm" style="margin-top:0">Страница-приложение не может присылать уведомления, когда закрыта. Поэтому Хвостик создаёт файл календаря: ты добавляешь его в Календарь iPhone, и напоминания приходят от него, как обычные уведомления.</p>
  <ol class="sm" style="padding-left:20px;margin:0"><li>Выбери этапы и нажми «Скачать файл календаря».</li><li>Подтверди сохранение. На iPhone откроется меню «Поделиться» — выбери «Календарь».</li><li>Нажми «Добавить все». Совет: выбери новый календарь «Хвостик» — так его легко удалить или скрыть.</li><li>Проверь: Настройки → Календарь → Уведомления включены.</li><li>Поменяла расписание? Удали календарь «Хвостик» и добавь новый файл.</li></ol></div>
  <div class="card"><h3>Что добавить</h3><div id="calT">${["first", "vac", "work", "wknd"].map(k => `<label class="row" style="padding:8px 0"><input type="checkbox" data-c="${k}" checked style="width:22px;height:22px;accent-color:var(--pri)"><span class="grow">${SCHED[k].t}<br><span class="muted sm">${calRange(k)}</span></span></label>`).join("")}<label class="row" style="padding:8px 0"><input type="checkbox" id="calH" checked style="width:22px;height:22px;accent-color:var(--pri)"><span class="grow">Здоровье: прививки, обработки, визиты<br><span class="muted sm">с напоминанием накануне</span></span></label></div>
  <div class="chips" style="margin:10px 0"><button class="chip on" data-cm="r">Только пункты с колокольчиком</button><button class="chip" data-cm="all">Все пункты</button></div>
  <button class="btn p w" id="calDl"><i class="ti ti-calendar-down"></i>Скачать файл календаря</button><p class="muted sm" id="calMsg"></p><textarea id="calTxt" hidden readonly style="min-height:120px;font-size:.75rem"></textarea></div>

  <div class="card"><h3>Уведомления как в «Моём ритме»</h3><p class="sm" style="margin-top:0">Приходят на экран блокировки, даже когда Хвостик закрыт. Нужен iPhone с iOS 16.4 или новее и Хвостик, добавленный на экран «Домой». Настройка один раз, подробно в инструкции <b>Ещё → Как пользоваться</b>.</p>
  <button class="btn p w" id="pushOn"><i class="ti ti-bell-ringing"></i>1. Включить уведомления на этом телефоне</button>
  <button class="btn w" id="pushCp" style="margin-top:8px"><i class="ti ti-copy"></i>2. Скопировать данные для GitHub</button>
  <p class="muted sm" id="pushMsg"></p><textarea id="pushTxt" hidden readonly style="min-height:120px;font-size:.7rem"></textarea></div>
  <div class="card"><h3>Звук в открытом приложении</h3><p class="sm muted" style="margin-top:0">Пока Хвостик открыт, он подаёт сигнал в момент пункта расписания с колокольчиком. На iPhone звук не слышен в беззвучном режиме.</p><label class="row"><input type="checkbox" id="remIn" ${SET().remind ? "checked" : ""} style="width:22px;height:22px;accent-color:var(--pri)"> Сигнал в открытом приложении</label></div>`;
}
function calRange(k) { const s = SET(); if (k === "first") return dLabel(s.arrive) + " и ещё 2 дня"; if (k === "vac") return "с " + dLabel(addD(s.arrive, 3)) + " до " + dLabel(addD(s.workStart, -1)); if (k === "work") return "Пн–Пт с " + dLabel(s.workStart); return "Сб–Вс с " + dLabel(s.workStart); }
let CALMODE = "r";
BIND.calendar = () => {
  $$("[data-cm]").forEach(b => b.onclick = () => { CALMODE = b.dataset.cm; $$("[data-cm]").forEach(x => x.classList.toggle("on", x === b)); });
  $("#pushOn").onclick = async () => { const m = $("#pushMsg"); try { const sub = await pushSub(true); m.textContent = "Уведомления на этом телефоне включены. Теперь нажми «Скопировать данные для GitHub»."; if (Notification.permission === "granted") await (await navigator.serviceWorker.ready).showNotification("Хвостик", {body:"Проверка: так будут приходить напоминания.", icon:"icon-180.png"}); } catch (e) { m.textContent = e.message || String(e); } };
  $("#pushCp").onclick = async () => { const m = $("#pushMsg"), t = $("#pushTxt"); try { const sub = await pushSub(false); if (!sub) { m.textContent = "Сначала нажми кнопку 1."; return; } const txt = JSON.stringify({sub:sub.toJSON(), plan:pushPlan()}); t.hidden = false; t.value = txt; t.select(); try { await navigator.clipboard.writeText(txt); m.textContent = "Скопировано. Вставь в секрет PUSH_DATA на GitHub (шаг 4 инструкции)."; } catch (e) { m.textContent = "Скопируй текст из поля вручную и вставь в секрет PUSH_DATA."; } } catch (e) { m.textContent = e.message || String(e); } };
  $("#remIn").onchange = e => { SET().remind = e.target.checked ? 1 : 0; touch("main"); };
  $("#calDl").onclick = async () => {
    const tp = $$("[data-c]").filter(c => c.checked).map(c => c.dataset.c);
    if (!tp.length && !$("#calH").checked) { $("#calMsg").textContent = "Выбери хотя бы один пункт"; return; }
    const txt = buildICS(tp, CALMODE === "all", $("#calH").checked);
    await saveFile("hvostik-raspisanie.ics", txt, "#calMsg", "#calTxt");
  };
};

const VAPID_PUB = "BJ592uX7YUEgWPlSXQoehEnF_I2V7Ivx4ahvV1aQnYKYojpsglaGH90ZtXbFaQcr3LtSimEluGyjD3C2d8iWgVQ";
function b64u(s) { const p = "=".repeat((4 - s.length % 4) % 4); const r = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(r, c => c.charCodeAt(0)); }
function pushPlan() {
  const s = SET(), o = {tz:"+03:00", arrive:s.arrive, workStart:s.workStart, items:{}, once:[]};
  ["first", "vac", "work", "wknd"].forEach(k => o.items[k] = items(k).filter(x => x.r).map(x => ({tm:x.tm, t:"Сэм: " + x.t, n:x.n})));
  M().health.filter(h => !h.done && h.d >= today()).forEach(h => { o.once.push({at:h.d + "T10:00:00+03:00", t:"Сэм: " + h.t, n:h.n || ""}); o.once.push({at:addD(h.d, -1) + "T20:00:00+03:00", t:"Завтра: " + h.t, n:h.n || ""}); });
  return o;
}
async function pushSub(create) {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) throw new Error("Откройте Хвостик с экрана «Домой» (iOS 16.4+): в обычном Safari уведомления недоступны.");
  const reg = await navigator.serviceWorker.ready; let sub = await reg.pushManager.getSubscription();
  if (!sub && create) { const perm = await Notification.requestPermission(); if (perm !== "granted") throw new Error("Уведомления не разрешены. Включите их: Настройки iPhone → Уведомления → Хвостик."); sub = await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:b64u(VAPID_PUB)}); }
  return sub;
}
function icsEsc(s) { return String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }
function fold(l) { const enc = new TextEncoder(); const out = []; let cur = "", n = 0, lim = 73; for (const ch of l) { const b = enc.encode(ch).length; if (n + b > lim) { out.push(cur); cur = " "; n = 1; lim = 73; } cur += ch; n += b; } out.push(cur); return out.join("\r\n"); }
function buildICS(tpls, all, health) {
  const s = SET(), L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Hvostik//RU", "CALSCALE:GREGORIAN", "X-WR-CALNAME:Хвостик"];
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const dt = (dk, tm) => dk.replace(/-/g, "") + "T" + tm.replace(":", "") + "00";
  const firstDow = (from, dows) => { let d = from; for (let i = 0; i < 7; i++) { if (dows.includes(parseD(d).getDay())) return d; d = addD(d, 1); } return from; };
  for (const k of tpls) {
    let start, rule;
    if (k === "first") { start = s.arrive; rule = "FREQ=DAILY;COUNT=3"; }
    if (k === "vac") { start = addD(s.arrive, 3); const end = addD(s.workStart, -1); if (end < start) continue; rule = "FREQ=DAILY;UNTIL=" + end.replace(/-/g, "") + "T235959"; }
    if (k === "work") { start = firstDow(s.workStart, [1, 2, 3, 4, 5]); rule = "FREQ=WEEKLY;BYDAY=" + ICS_DAYS.work; }
    if (k === "wknd") { start = firstDow(s.workStart, [0, 6]); rule = "FREQ=WEEKLY;BYDAY=" + ICS_DAYS.wknd; }
    for (const x of items(k).filter(x => all || x.r)) {
      L.push("BEGIN:VEVENT", "UID:" + k + "-" + x.id + "-" + uid() + "@hvostik", "DTSTAMP:" + stamp, "DTSTART:" + dt(start, x.tm), "DURATION:PT10M", "RRULE:" + rule, fold("SUMMARY:Сэм · " + icsEsc(x.t)), fold("DESCRIPTION:" + icsEsc(x.n)), "BEGIN:VALARM", "ACTION:DISPLAY", fold("DESCRIPTION:" + icsEsc(x.t)), "TRIGGER:PT0M", "END:VALARM", "END:VEVENT");
    }
  }
  if (health) for (const h of M().health.filter(h => !h.done && h.d >= today())) L.push("BEGIN:VEVENT", "UID:h-" + h.id + "@hvostik", "DTSTAMP:" + stamp, "DTSTART:" + dt(h.d, "10:00"), "DURATION:PT1H", fold("SUMMARY:Сэм · " + icsEsc(h.t)), fold("DESCRIPTION:" + icsEsc(h.n)), "BEGIN:VALARM", "ACTION:DISPLAY", fold("DESCRIPTION:Завтра: " + icsEsc(h.t)), "TRIGGER:-PT14H", "END:VALARM", "END:VEVENT");
  L.push("END:VCALENDAR"); return L.join("\r\n");
}
async function saveFile(name, data, msgSel, txtSel) {
  const msg = $(msgSel); let dl = null;
  try { dl = window.claude && window.claude.use ? await window.claude.use("downloads") : null; } catch (e) {}
  if (dl) {
    try { await dl.save({filename:name, data}); msg.textContent = "Файл передан. На iPhone выбери, куда его открыть."; return; }
    catch (e) { if (e && e.code === "declined") { msg.textContent = "Сохранение отменено."; return; } }
  }
  try { const u = URL.createObjectURL(new Blob([data], {type:name.endsWith(".ics") ? "text/calendar" : "application/json"})); const a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); msg.textContent = "Файл скачан: " + name; return; } catch (e) {}
  const t = $(txtSel); t.hidden = false; t.value = data; t.select();
  try { await navigator.clipboard.writeText(data); msg.textContent = "Скачать здесь не получилось — текст скопирован. Вставь его в заметку и сохрани как файл " + name + " на компьютере."; }
  catch (e) { msg.textContent = "Скачать здесь не получилось. Скопируй текст из поля вручную."; }
}

/* ---------- Тренировка ---------- */
function vTrain() {
  const dk = today(), ph = phase(dk), D = day(dk), wk = week();
  let h = `<h2>Тренировка</h2>`;
  if (ph === "prep") h += `<div class="note">Программа начнётся с приезда Сэма ${dLabel(SET().arrive)}. Пока можно прочитать «Основы» и посмотреть навыки.</div>`;
  else h += `<p class="muted sm" style="margin-top:-4px">Неделя ${wk} программы · ${PHN[ph]} · сессия ${SET().sessLen} мин</p>`;
  const pl = todayPlan(); const dn = {}; D.ses.forEach(s => dn[s.id] = (dn[s.id] || 0) + 1);
  if (pl.length) {
    h += `<div class="card"><h3>На сегодня</h3><div class="list">${pl.map(id => { const s = SK(id), st = sk(id), step = s.steps[Math.min(st.step, s.steps.length - 1)]; return `<button class="li" data-start="${id}"><div class="ic ${dn[id] ? "" : "b"}"><i class="ti ${dn[id] ? "ti-check" : s.ic}"></i></div><div class="grow"><b>${s.t}</b><small>Шаг ${Math.min(st.step, s.steps.length - 1) + 1} из ${s.steps.length}: ${esc(step.t)}</small></div><i class="ti ti-player-play" style="font-size:1.4rem;color:var(--sage-t)"></i></button>`; }).join("")}</div></div>`;
  }
  h += `<button class="btn p w" id="walkMode" style="min-height:64px;font-size:1.1rem;margin-bottom:14px"><i class="ti ti-walk"></i>Тренировка на прогулке</button>`;
  h += `<div class="sec-t">ВСЕ НАВЫКИ · ВЫБЕРИ САМА</div><div class="card list">${SKILLS.map(skillRow).join("")}</div>`;
  const ses = D.ses.slice().reverse();
  if (ses.length) h += `<div class="card"><h3>Сегодня сделано</h3>${ses.map(sesRow).join("")}</div>`;
  return h;
}
function skillRow(s) { const st = sk(s.id), n = s.steps.length, done = st.m ? n : st.step; return `<a class="li" href="#skill-${s.id}"><div class="ic ${st.m ? "" : "b"}"><i class="ti ${st.m ? "ti-award" : s.ic}"></i></div><div class="grow"><b>${s.t}</b><small>${st.m ? "Освоен" : `Шаг ${st.step + 1} из ${n}`} · с недели ${s.w}${s.pr === 1 ? " · главное" : ""}</small><div class="bar" style="margin-top:6px"><i style="width:${done / n * 100}%"></i></div></div><i class="ti ti-chevron-right muted"></i></a>`; }
function sesRow(x) { const s = SK(x.id); const t = s ? s.t : (WALK_EX.find(w => w.id === x.id) || {t:x.id}).t; return `<div class="ev"><span class="em"><i class="ti ti-target" style="color:var(--sage-t)"></i></span><div class="grow"><b>${esc(t)}</b> <span class="muted sm">${hm(x.t)}</span><div class="muted sm">${x.ok} из ${x.n} · ${x.dur} мин${x.rate ? " · оценка " + x.rate : ""}${x.note ? " · " + esc(x.note) : ""}</div></div></div>`; }
BIND.train = () => {
  $$("[data-start]").forEach(b => b.onclick = () => startSes(b.dataset.start));
  $("#walkMode").onclick = () => startWalk();
};
function vSkill() {
  const s = SK(SUB); if (!s) return back("#train", "Тренировка") + "<p>Навык не найден</p>";
  const st = sk(s.id);
  return back("#train", "Тренировка") + `<div class="row" style="margin-bottom:8px"><div class="ic"><i class="ti ${s.ic}"></i></div><div class="grow"><h2 style="margin:0">${s.t}</h2><span class="muted sm">${s.cat} · сигнал: ${esc(s.cue)}</span></div></div>
  <div class="card"><p style="margin-top:0">${esc(s.why)}</p>${s.scheme ? `<div class="scheme">${SCH[s.scheme]}</div>` : ""}<button class="btn p w" id="go" style="min-height:56px"><i class="ti ti-player-play"></i>${st.m ? "Повторить навык" : "Начать: шаг " + (st.step + 1)}</button></div>
  <div class="card"><h3>Шаги</h3>${s.steps.map((p, i) => `<details class="x" ${i === st.step && !st.m ? "open" : ""}><summary><span class="tag ${i < st.step || st.m ? "" : i === st.step ? "w" : "b"}">${i < st.step || st.m ? "✓" : i + 1}</span><b class="grow">${esc(p.t)}</b><i class="ti ti-chevron-down chev"></i></summary><p style="margin-top:0">${esc(p.how)}</p><div class="note ok"><b>Цель:</b> ${esc(p.goal)}</div>${p.help ? `<div class="note"><b>Не получается:</b> ${esc(p.help)}</div>` : ""}<button class="btn sm" data-setstep="${i}">Сделать текущим</button></details>`).join("")}</div>
  <div class="card"><h3>Частые ошибки</h3><ul class="c">${s.errors.map(e => `<li>${esc(e)}</li>`).join("")}</ul>${s.tip ? `<div class="note ok">${esc(s.tip)}</div>` : ""}</div>
  <div class="card"><div class="grid2"><div class="stat"><span>Сессий</span><b>${st.ses}</b></div><div class="stat"><span>Повторов</span><b>${st.n}</b></div><div class="stat"><span>Удачных</span><b>${st.n ? Math.round(st.ok / st.n * 100) : 0} %</b></div></div>${st.m ? `<button class="btn sm" id="unm" style="margin-top:10px">Вернуть в работу</button>` : `<button class="btn sm" id="mst" style="margin-top:10px">Отметить освоенным</button>`}</div>`;
}
BIND.skill = () => {
  const s = SK(SUB); if (!s) return;
  $("#go").onclick = () => startSes(s.id);
  $$("[data-setstep]").forEach(b => b.onclick = () => { const st = sk(s.id); st.step = +b.dataset.setstep; st.m = 0; touch("main"); render(); });
  const m = $("#mst"); if (m) m.onclick = () => { sk(s.id).m = 1; touch("main"); checkAch(); render(); };
  const u = $("#unm"); if (u) u.onclick = () => { sk(s.id).m = 0; touch("main"); render(); };
};

/* ---------- Сессия ---------- */
let SES = null, SES_T = null;
function startSes(id) {
  const s = SK(id), st = sk(id);
  SES = {id, step:Math.min(st.step, s.steps.length - 1), n:0, ok:0, sec:0, run:false, len:SET().sessLen, mode:"step", help:false, start:Date.now(), hist:[], warned:false};
  openSes();
}
function startWalk() {
  SES = {walk:true, ex:"leash", c:{}, sec:0, run:true, len:30, help:false, start:Date.now(), hist:[], warned:false};
  WALK_EX.forEach(w => SES.c[w.id] = {n:0, ok:0}); openSes(); tickStart();
}
function openSes() { $("#ses").hidden = false; document.body.style.overflow = "hidden"; drawSes(); }
function closeSes() { clearInterval(SES_T); SES_T = null; SES = null; $("#ses").hidden = true; $("#ses").innerHTML = ""; document.body.style.overflow = ""; render(); }
function tickStart() { clearInterval(SES_T); SES_T = setInterval(() => { if (!SES || !SES.run) return; SES.sec++; const el = $("#tmr"); if (el) el.textContent = mmss(SES.sec); if (!SES.warned && SES.sec >= SES.len * 60) { SES.warned = true; beep(3); vib([300, 150, 300]); const n = $("#tmMsg"); if (n) n.innerHTML = `<div class="note">Время! Закончи на лёгком удачном повторе и награде.</div>`; } }, 1000); }
const mmss = s => pad(Math.floor(s / 60)) + ":" + pad(s % 60);
function cur() { return SES.walk ? SES.c[SES.ex] : SES; }
function drawSes() {
  const W = SES.walk; let s, step, title;
  if (W) { const e = WALK_EX.find(x => x.id === SES.ex); s = SK(e.id); title = "На прогулке"; step = s ? s.steps[Math.min(Math.max(sk(s.id).step, {leash:2, recall:3, name:3, leave:4}[s.id] || 0), s.steps.length - 1)] : {t:e.t, how:e.how, goal:"Спокойно смотрит и возвращает взгляд к тебе.", reps:10, help:"Слишком близко — отойди дальше от раздражителя."}; }
  else { s = SK(SES.id); step = s.steps[SES.step]; title = s.t; }
  const c = cur(), pct = c.n ? Math.round(c.ok / c.n * 100) : 0, target = step.reps || 10;
  let adv = "";
  if (c.n >= Math.min(target, 10)) {
    if (pct >= 80) adv = `<div class="note ok"><b>${pct} % — пора усложнять.</b> ${W ? "Отличная работа на этом упражнении." : `Переходи к следующему шагу${SES.step < s.steps.length - 1 ? `: «${esc(s.steps[SES.step + 1].t)}»` : " — навык почти освоен"}.`}${!W && SES.step < s.steps.length - 1 ? ` <button class="btn sm" id="nextStep" style="margin-top:6px">Следующий шаг</button>` : ""}</div>`;
    else if (pct >= 50) adv = `<div class="note"><b>${pct} % — повторяй этот шаг.</b> Ещё одна-две сессии — и будет 80 %.</div>`;
    else adv = `<div class="note bad"><b>${pct} % — упрости.</b> ${esc(step.help || "Вернись на шаг назад, сократи расстояние или убери отвлечения.")}${!W && SES.step > 0 ? ` <button class="btn sm" id="prevStep" style="margin-top:6px">Шаг назад</button>` : ""}</div>`;
  }
  let h = `<div class="ses-in"><div class="row"><button class="ib" id="sx" aria-label="Закрыть"><i class="ti ti-x"></i></button><div class="grow" style="text-align:center"><b>${esc(title)}</b>${W ? "" : `<div class="muted sm">Шаг ${SES.step + 1} из ${s.steps.length}</div>`}</div><button class="ib" id="sMode" aria-label="Режим показа"><i class="ti ${SES.mode === "list" ? "ti-layout-list" : "ti-square"}"></i></button></div>
  <div class="row" style="justify-content:center;gap:14px;margin:6px 0"><button class="ib" id="tRun" aria-label="Таймер">${SES.run ? '<i class="ti ti-player-pause"></i>' : '<i class="ti ti-player-play"></i>'}</button><div class="timer" id="tmr">${mmss(SES.sec)}</div><button class="ib" id="tLen" aria-label="Длина сессии"><span class="sm" style="font-weight:700">${SES.len} мин</span></button></div><div id="tmMsg"></div>`;
  if (W) h += `<div class="chips" style="margin:6px 0 10px">${WALK_EX.map(e => `<button class="chip ${e.id === SES.ex ? "on" : ""}" data-ex="${e.id}">${e.t}${SES.c[e.id].n ? " · " + SES.c[e.id].ok + "/" + SES.c[e.id].n : ""}</button>`).join("")}</div>`;
  else if (SES.mode !== "list") h += `<div class="stepnav">${s.steps.map((p, i) => `<button class="${i === SES.step ? "on" : i < sk(s.id).step ? "ok" : ""}" data-st="${i}">${i + 1}</button>`).join("")}</div>`;
  if (!W && SES.mode === "list") h += `<div class="card">${s.steps.map((p, i) => `<details class="x" ${i === SES.step ? "open" : ""}><summary><span class="tag ${i === SES.step ? "w" : "b"}">${i + 1}</span><b class="grow">${esc(p.t)}</b><i class="ti ti-chevron-down chev"></i></summary><p style="margin-top:0">${esc(p.how)}</p><p class="muted sm">Цель: ${esc(p.goal)}</p><button class="btn sm" data-st="${i}">Работать над этим шагом</button></details>`).join("")}</div>`;
  else h += `<div class="card"><h3>${esc(step.t)}</h3><p style="margin-top:0">${esc(step.how)}</p><div class="note ok"><b>Цель:</b> ${esc(step.goal)} · ${target} повторов</div>${s && s.scheme && SES.step === 0 ? `<div class="scheme">${SCH[s.scheme]}</div>` : ""}<button class="btn sm" id="hlp"><i class="ti ti-help"></i>Не получается?</button>${SES.help ? `<div class="note">${esc(step.help || "Сделай задачу проще: ближе, короче, тише, вкуснее награда.")}<ul class="c" style="margin-top:6px"><li>Награда вкуснее: курица или сыр</li><li>Место тише, отвлечений меньше</li><li>Сессия короче: 2 минуты и стоп на успехе</li><li>Сэм устал, голоден или перевозбуждён? Сначала отдых или туалет</li><li>Признаки стресса — прекрати и поиграй в «Ищи»</li></ul></div>` : ""}</div>`;
  h += `<div class="cnt"><div><b>${c.n}</b><span>попыток</span></div><div><b>${c.ok}</b><span>удачно</span></div><div><b>${pct}%</b><span>успех</span></div></div>${adv}
  <button class="clk" id="clk"><i class="ti ti-click" style="font-size:1.6rem"></i>Клик</button>
  <div class="big"><button class="no" id="bNo"><i class="ti ti-x"></i>Не вышло</button><button class="yes" id="bYes"><i class="ti ti-check"></i>Получилось</button></div>
  <div class="row"><button class="btn grow" id="bUndo"><i class="ti ti-arrow-back-up"></i>Отменить</button><button class="btn p grow" id="bFin"><i class="ti ti-flag"></i>Завершить</button></div></div>`;
  $("#ses").innerHTML = h; bindSes();
}
function bindSes() {
  $("#sx").onclick = () => { const c = cur(); if ((SES.walk ? Object.values(SES.c).some(x => x.n) : c.n)) { sheet(`<h3>Выйти без сохранения?</h3><div class="grid2"><button class="btn" id="no">Остаться</button><button class="btn p" id="yes">Выйти</button></div>`, () => { $("#no").onclick = closeSheet; $("#yes").onclick = () => { closeSheet(); closeSes(); }; }); } else closeSes(); };
  $("#sMode").onclick = () => { SES.mode = SES.mode === "list" ? "step" : "list"; drawSes(); };
  $("#tRun").onclick = () => { ac(); SES.run = !SES.run; if (SES.run && !SES_T) tickStart(); drawSes(); };
  $("#tLen").onclick = () => { const o = [3, 5, 7, 10, 15, 30]; SES.len = o[(o.indexOf(SES.len) + 1) % o.length]; SES.warned = SES.sec >= SES.len * 60; drawSes(); };
  $$("[data-ex]").forEach(b => b.onclick = () => { SES.ex = b.dataset.ex; drawSes(); });
  $$("[data-st]").forEach(b => b.onclick = () => { SES.step = +b.dataset.st; SES.n = 0; SES.ok = 0; SES.mode = "step"; drawSes(); });
  const hl = $("#hlp"); if (hl) hl.onclick = () => { SES.help = !SES.help; drawSes(); };
  $("#clk").onclick = () => { ac(); clickSnd(); vib(20); };
  const mark = ok => { ac(); if (!SES.run) { SES.run = true; tickStart(); } const c = cur(); c.n++; if (ok) { c.ok++; clickSnd(); vib(25); } SES.hist.push({ex:SES.ex, ok}); drawSes(); };
  $("#bYes").onclick = () => mark(true); $("#bNo").onclick = () => mark(false);
  $("#bUndo").onclick = () => { const l = SES.hist.pop(); if (!l) return; const c = SES.walk ? SES.c[l.ex] : SES; c.n--; if (l.ok) c.ok--; drawSes(); };
  const ns = $("#nextStep"); if (ns) ns.onclick = () => { const st = sk(SES.id); st.step = Math.max(st.step, SES.step + 1); touch("main"); SES.step++; SES.n = 0; SES.ok = 0; SES.hist = []; toast("Новый шаг!"); drawSes(); };
  const ps = $("#prevStep"); if (ps) ps.onclick = () => { SES.step--; SES.n = 0; SES.ok = 0; SES.hist = []; drawSes(); };
  $("#bFin").onclick = finishSes;
}
function finishSes() {
  const W = SES.walk; const c = cur(); const total = W ? Object.values(SES.c).reduce((a, x) => a + x.n, 0) : c.n;
  if (!total) { closeSes(); return; }
  const pct = W ? 0 : Math.round(c.ok / c.n * 100);
  const s = W ? null : SK(SES.id); const canAdv = !W && c.n >= 8 && pct >= 80;
  sheet(`<h3>Итог сессии</h3><p class="muted">${W ? Object.entries(SES.c).filter(([, x]) => x.n).map(([k, x]) => WALK_EX.find(w => w.id === k).t + ": " + x.ok + " из " + x.n).join(" · ") : `${s.t}, шаг ${SES.step + 1}: ${c.ok} из ${c.n} (${pct} %)`} · ${Math.max(1, Math.ceil(SES.sec / 60))} мин</p>
  <label class="f">Как прошло?</label><div class="stars" id="rt">${[1, 2, 3, 4, 5].map(i => `<button data-rt="${i}">${i}</button>`).join("")}</div>
  <label class="f">Заметка</label><textarea id="fn" placeholder="Во дворе отвлекался на голубей"></textarea>
  ${!W ? (SES.step < s.steps.length - 1 ? `<label class="row" style="margin:12px 0"><input type="checkbox" id="adv" ${canAdv ? "checked" : ""} style="width:22px;height:22px;accent-color:var(--pri)"> Следующая сессия — со шага ${SES.step + 2}</label>` : `<label class="row" style="margin:12px 0"><input type="checkbox" id="mst" ${canAdv ? "checked" : ""} style="width:22px;height:22px;accent-color:var(--pri)"> Навык освоен</label>`) : ""}
  ${!W && canAdv ? `<div class="note ok">80 % и больше — приложение предлагает идти дальше.</div>` : ""}<button class="btn p w" id="fs" style="margin-top:8px">Сохранить</button>`, () => {
    let rate = 0; $$("[data-rt]").forEach(b => b.onclick = () => { rate = +b.dataset.rt; $$("[data-rt]").forEach(x => x.classList.toggle("on", +x.dataset.rt <= rate)); });
    $("#fs").onclick = () => {
      const dk = today(), D = day(dk), note = $("#fn").value.trim(), dur = Math.max(1, Math.ceil(SES.sec / 60));
      if (W) { const parts = Object.entries(SES.c).filter(([, x]) => x.n); parts.forEach(([k, x]) => { D.ses.push({id:k, n:x.n, ok:x.ok, dur:Math.max(1, Math.round(dur / parts.length)), rate, note, t:Date.now(), walk:1}); if (SK(k)) { const st = sk(k); st.n += x.n; st.ok += x.ok; st.ses++; } }); }
      else { D.ses.push({id:SES.id, step:SES.step, n:c.n, ok:c.ok, dur, rate, note, t:Date.now()}); const st = sk(SES.id); st.n += c.n; st.ok += c.ok; st.ses++; st.step = Math.max(st.step, SES.step); const a = $("#adv"), m = $("#mst"); if (a && a.checked) st.step = Math.max(st.step, SES.step + 1); if (m && m.checked) st.m = 1; }
      touch("main"); touchDay(dk); closeSheet(); closeSes(); checkAch(); toast("Сессия сохранена. Сэм — молодец!");
    };
  });
}

/* ---------- Журнал и статистика ---------- */
function vLog() {
  const dk = LOGDAY || today();
  let h = `<h2>Журнал</h2><div class="chips" style="margin-bottom:12px"><button class="chip ${LOGTAB === "day" ? "on" : ""}" data-lt="day">День</button><button class="chip ${LOGTAB === "stat" ? "on" : ""}" data-lt="stat">Статистика</button><button class="chip ${LOGTAB === "ach" ? "on" : ""}" data-lt="ach">Достижения</button><button class="chip ${LOGTAB === "exp" ? "on" : ""}" data-lt="exp">Расходы</button></div>`;
  if (LOGTAB === "stat") return h + vStats();
  if (LOGTAB === "ach") return h + vAch();
  if (LOGTAB === "exp") return h + vExp();
  const D = day(dk);
  h += `<div class="row" style="margin-bottom:12px"><button class="ib" id="dPrev" aria-label="Предыдущий день"><i class="ti ti-chevron-left"></i></button><b class="grow" style="text-align:center">${dLabel(dk)}</b><button class="ib" id="dNext" aria-label="Следующий день" ${dk >= today() ? "disabled" : ""}><i class="ti ti-chevron-right"></i></button></div>`;
  const ev = D.ev.slice().sort((a, b) => a.t - b.t);
  h += `<div class="card"><div class="row"><h3 class="grow" style="margin:0">События</h3><button class="btn sm" id="addEv"><i class="ti ti-plus"></i>Добавить</button></div>${ev.length ? `<div class="list">${ev.map(evRow).join("")}</div>` : '<p class="muted sm">Пусто</p>'}</div>`;
  h += `<div class="card"><h3>Тренировки</h3>${D.ses.length ? D.ses.map(sesRow).join("") : '<p class="muted sm">Сессий нет</p>'}</div>`;
  h += `<div class="card"><h3>Настроение и поведение</h3><div class="stars" id="md">${["Тревожный", "Беспокойный", "Обычный", "Хороший", "Отличный"].map((t, i) => `<button data-md="${i + 1}" class="${D.mood === i + 1 ? "on" : ""}" title="${t}" style="font-size:.78rem;padding:4px">${t}</button>`).join("")}</div><label class="f">Как прошёл день</label><textarea id="dNote" placeholder="Спокойно остался на час, вечером грыз ножку стула">${esc(D.note)}</textarea></div>`;
  return h;
}
BIND.log = () => {
  $$("[data-lt]").forEach(b => b.onclick = () => { LOGTAB = b.dataset.lt; render(); });
  if (LOGTAB === "exp") return bindExp();
  if (LOGTAB !== "day") return;
  const dk = LOGDAY || today();
  $("#dPrev").onclick = () => { LOGDAY = addD(dk, -1); render(); };
  $("#dNext").onclick = () => { const n = addD(dk, 1); LOGDAY = n >= today() ? "" : n; render(); };
  bindDel(dk);
  $$("[data-md]").forEach(b => b.onclick = () => { day(dk).mood = +b.dataset.md; touchDay(dk); render(); });
  $("#dNote").onchange = e => { day(dk).note = e.target.value; touchDay(dk); toast("Сохранено"); };
  $("#addEv").onclick = () => sheet(`<h3>Новая запись</h3><label class="f">Что</label><select id="ak">${Object.entries(EV).map(([k, v]) => `<option value="${k}">${v[0]} ${v[1]}</option>`).join("")}</select><label class="f">Время</label><input type="time" id="at" value="${dk === today() ? nowHM() : "12:00"}"><div id="ax"></div><label class="f">Заметка</label><input type="text" id="an" placeholder="Необязательно"><p class="err" id="ae"></p><button class="btn p w" id="as" style="margin-top:10px">Сохранить</button>`, () => {
    const ex = () => { const k = $("#ak").value; $("#ax").innerHTML = (k === "pee" || k === "poo") ? `<label class="f">Где</label><select id="ap"><option value="out">На улице</option><option value="home">Дома</option></select>` : (k === "walk" || k === "sleep" || k === "alone") ? `<label class="f">Длительность, минут</label><input type="number" id="ad" min="1" max="1440" value="30">${k === "alone" ? `<label class="f">Как прошло</label><select id="ar">${Object.entries(REACT).map(([a, b]) => `<option value="${a}">${b}</option>`).join("")}</select>` : ""}` : k === "weight" ? `<label class="f">Вес, кг</label><input type="number" id="aw" step="0.1" min="1" max="80">` : ""; };
    ex(); $("#ak").onchange = ex;
    $("#as").onclick = () => { const k = $("#ak").value, e = {k, t:timeToTs($("#at").value, dk), n:$("#an").value.trim()};
      if ($("#ap")) e.p = $("#ap").value;
      if ($("#ad")) { const d = parseInt($("#ad").value, 10); if (!(d > 0 && d <= 1440)) { $("#ae").textContent = "Длительность от 1 до 1440 минут"; return; } e.dur = d; }
      if ($("#ar")) e.r = [$("#ar").value];
      if ($("#aw")) { const w = parseFloat($("#aw").value); if (!(w > 0 && w < 80)) { $("#ae").textContent = "Введи вес от 1 до 80 кг"; return; } e.w = w; }
      addEv(e, dk); closeSheet(); render(); };
  });
};
function lastDays(n) { const out = []; for (let i = n - 1; i >= 0; i--) out.push(addD(today(), -i)); return out; }
function dayStats(dk) { const D = ST.days[dk] || {ev:[], ses:[]}; const s = {walk:0, train:0, ses:D.ses.length, acc:0, alone:0, ok:0};
  D.ev.forEach(e => { if (e.k === "walk") s.walk += e.dur || 0; if (e.k === "alone") { s.alone += e.dur || 0; if ((e.r || []).some(r => ["pee", "poo"].includes(r))) s.acc++; } if ((e.k === "pee" || e.k === "poo") && e.p === "home") s.acc++; });
  D.ses.forEach(x => { s.train += x.dur || 0; s.ok += x.ok || 0; }); return s; }
function bars(vals, labels, unit, color) {
  const W = 340, H = 130, mx = Math.max(1, ...vals), bw = W / vals.length;
  return `<svg viewBox="0 0 ${W} ${H + 22}" style="width:100%;height:auto" role="img" aria-label="${esc(unit)}">${vals.map((v, i) => { const h = v / mx * H; return `<rect x="${i * bw + 3}" y="${H - h}" width="${bw - 6}" height="${Math.max(h, 1.5)}" rx="4" fill="${color || "#879e82"}"><title>${labels[i]}: ${v} ${unit}</title></rect>${v ? `<text x="${i * bw + bw / 2}" y="${H - h - 4}" font-size="9" text-anchor="middle" fill="currentColor" opacity=".7">${Math.round(v)}</text>` : ""}<text x="${i * bw + bw / 2}" y="${H + 15}" font-size="9" text-anchor="middle" fill="currentColor" opacity=".6">${labels[i]}</text>`; }).join("")}</svg>`;
}
function streak() { let n = 0, d = today(); if (!(ST.days[d] && ST.days[d].ses.length)) d = addD(d, -1); while (ST.days[d] && ST.days[d].ses.length) { n++; d = addD(d, -1); } return n; }
function maxStreak() { const ks = Object.keys(ST.days).filter(k => ST.days[k].ses.length).sort(); let best = 0, c = 0, prev = null; ks.forEach(k => { c = prev && diffD(prev, k) === 1 ? c + 1 : 1; best = Math.max(best, c); prev = k; }); return best; }
function vStats() {
  const ds = lastDays(14), st = ds.map(dayStats), lab = ds.map(d => parseD(d).getDate());
  const wk = lastDays(7).map(dayStats); const sum = k => wk.reduce((a, x) => a + x[k], 0);
  const ws = Object.keys(ST.days).sort().flatMap(k => ST.days[k].ev.filter(e => e.k === "weight").map(e => ({d:k, w:e.w})));
  let h = `<div class="grid2" style="margin-bottom:14px"><div class="stat"><span>Серия дней с тренировкой</span><b>${streak()}</b></div><div class="stat"><span>Прогулки за 7 дней</span><b>${fmtDur(sum("walk"))}</b></div><div class="stat"><span>Тренировок за 7 дней</span><b>${sum("ses")}</b></div><div class="stat"><span>Минут тренировок</span><b>${sum("train")}</b></div><div class="stat"><span>Аварий за 7 дней</span><b>${sum("acc")}</b></div><div class="stat"><span>Один за 7 дней</span><b>${fmtDur(sum("alone"))}</b></div></div>`;
  h += `<div class="card"><h3>Прогулки, минут</h3>${bars(st.map(x => x.walk), lab, "мин")}</div>`;
  h += `<div class="card"><h3>Тренировки, минут</h3>${bars(st.map(x => x.train), lab, "мин", "#7d6b57")}</div>`;
  h += `<div class="card"><h3>Аварии дома</h3>${bars(st.map(x => x.acc), lab, "раз", "#C98A72")}</div>`;
  h += `<div class="card"><h3>Время в одиночестве, минут</h3>${bars(st.map(x => x.alone), lab, "мин", "#666b5e")}</div>`;
  h += `<div class="card"><h3>Вес</h3>${ws.length ? bars(ws.slice(-10).map(x => x.w), ws.slice(-10).map(x => parseD(x.d).getDate() + "." + pad(parseD(x.d).getMonth() + 1)), "кг", "#d9d0b4") + `<p class="muted sm">Последний: ${ws[ws.length - 1].w} кг. Взвешивай раз в 2 недели: собаки ретриверного типа легко набирают лишнее.</p>` : '<p class="muted sm">Нет записей. Кнопка «Вес» на главной.</p>'}</div>`;
  const al = Object.keys(ST.days).sort().flatMap(k => ST.days[k].ev.filter(e => e.k === "alone")).slice(-6).reverse();
  h += `<div class="card"><h3>Последние уходы из дома</h3>${al.length ? al.map(evRow).join("") : '<p class="muted sm">Записей нет</p>'}</div>`;
  return h;
}
function achState() {
  let ses = 0, ok = 0, walk = 0, aloneMax2 = false, aloneWork = false;
  for (const k in ST.days) { const D = ST.days[k]; ses += D.ses.length; D.ses.forEach(x => ok += x.ok || 0); D.ev.forEach(e => { if (e.k === "walk") walk += e.dur || 0; if (e.k === "alone" && (e.r || []).length && e.r.every(r => r === "calm")) { if (e.dur >= 120) aloneMax2 = true; if (e.dur >= 480) aloneWork = true; } }); }
  const ms = maxStreak(), mst = SKILLS.filter(s => sk(s.id).m).length;
  let clean = 0; const since = diffD(SET().arrive, today()); if (since >= 6) { clean = 1; for (const d of lastDays(7)) if (dayStats(d).acc) clean = 0; }
  return {first:ses >= 1, s3:ms >= 3, s7:ms >= 7, s30:ms >= 30, r100:ok >= 100, r500:ok >= 500, m1:mst >= 1, m5:mst >= 5, clean7:!!clean, alone2:aloneMax2, alonework:aloneWork, walk100:walk >= 6000};
}
function checkAch() { const a = achState(); let nw = []; for (const k in a) if (a[k] && !M().ach[k]) { M().ach[k] = today(); nw.push(ACH.find(x => x.id === k).t); } if (nw.length) { touch("main"); setTimeout(() => toast("Достижение: " + nw.join(", ")), 600); } }
function vAch() { return `<div class="card"><h3>Достижения</h3><div class="ach">${ACH.map(a => { const d = M().ach[a.id]; return `<div class="${d ? "on" : ""}"><i class="ti ${a.ic}"></i>${a.t}${d ? `<br><span style="font-weight:500;font-size:.7rem">${parseD(d).getDate()} ${MONTHS[parseD(d).getMonth()]}</span>` : ""}</div>`; }).join("")}</div></div>`; }
const EXPC = ["Корм", "Лакомства", "Ветеринар", "Амуниция", "Игрушки", "Уход", "Выгул", "Другое"];
function vExp() {
  const all = Object.keys(ST.days).sort().reverse().flatMap(k => (ST.days[k].exp || []).map(e => Object.assign({d:k}, e)));
  const mon = today().slice(0, 7); const m = all.filter(e => e.d.startsWith(mon)); const tot = m.reduce((a, e) => a + e.a, 0);
  const byC = {}; m.forEach(e => byC[e.c] = (byC[e.c] || 0) + e.a);
  return `<div class="card"><div class="row"><div class="grow"><span class="muted sm">За ${["январь","февраль","март","апрель","май","июнь","июль","август","сентябрь","октябрь","ноябрь","декабрь"][new Date().getMonth()]}</span><div style="font:600 1.8rem 'Playfair Display',serif">${tot.toLocaleString("ru-RU")} ₽</div></div><button class="btn p sm" id="addExp"><i class="ti ti-plus"></i>Расход</button></div>${Object.keys(byC).length ? `<div class="row wrap" style="margin-top:8px">${Object.entries(byC).map(([c, a]) => `<span class="tag b">${esc(c)}: ${a.toLocaleString("ru-RU")} ₽</span>`).join("")}</div>` : ""}</div>
  <div class="card list">${all.length ? all.slice(0, 40).map(e => `<div class="ev"><span class="em"><i class="ti ti-receipt" style="color:var(--brown)"></i></span><div class="grow"><b>${e.a.toLocaleString("ru-RU")} ₽</b> <span class="tag b">${esc(e.c)}</span><div class="muted sm">${dLabel(e.d)}${e.n ? " · " + esc(e.n) : ""}</div></div><button class="ib" data-dx="${e.d}|${e.id}" aria-label="Удалить расход"><i class="ti ti-trash"></i></button></div>`).join("") : '<p class="muted sm">Расходов нет</p>'}</div>`;
}
function bindExp() {
  $("#addExp").onclick = () => sheet(`<h3>Новый расход</h3><label class="f">Сумма, ₽</label><input type="number" id="xa" min="1" inputmode="numeric" placeholder="1500"><label class="f">Категория</label><select id="xc">${EXPC.map(c => `<option>${c}</option>`).join("")}</select><label class="f">Дата</label><input type="date" id="xd" value="${today()}"><label class="f">Заметка</label><input type="text" id="xn" placeholder="Мешок корма 12 кг"><p class="err" id="xe"></p><button class="btn p w" id="xs">Сохранить</button>`, () => {
    $("#xs").onclick = () => { const a = parseFloat($("#xa").value), d = $("#xd").value; if (!(a > 0)) { $("#xe").textContent = "Введи сумму больше нуля"; return; } if (!d) { $("#xe").textContent = "Укажи дату"; return; } const D = day(d); (D.exp = D.exp || []).push({id:uid(), a, c:$("#xc").value, n:$("#xn").value.trim()}); touchDay(d); closeSheet(); render(); };
  });
  $$("[data-dx]").forEach(b => b.onclick = () => { const [d, id] = b.dataset.dx.split("|"); const D = day(d); D.exp = (D.exp || []).filter(e => e.id !== id); touchDay(d); render(); });
}

/* ---------- Ещё ---------- */
function vMore() {
  const L = [["guide", "ti-info-circle", "Как пользоваться", "Пошаговая инструкция, значок на экран"], ["feed", "ti-bowl-spoon", "Питание", "Норма корма и рацион по весу"], ["health", "ti-heart-plus", "Здоровье и уход", "Прививки, обработки, уход, аптечка, клиники"], ["problems", "ti-first-aid-kit", "Решение проблем", "Что делать и чего не делать"], ["skills", "ti-award", "Все навыки", "Подробные инструкции"], ["plan", "ti-calendar", "План на 8 недель", "Цели по неделям"], ["first", "ti-home-heart", "Первые 3 дня", "Подготовка и приезд"], ["basics", "ti-bulb", "Основы обучения", "Маркер, награды, правило 80 %"], ["danger", "ti-alert-triangle", "Опасное для собаки", "Еда, растения, лекарства, праздники"], ["cards", "ti-cards", "Карточки команд", "Шпаргалки"], ["calendar", "ti-bell", "Напоминания", "Календарь iPhone"], ["settings", "ti-settings", "Настройки", "Текст, даты, копия данных"]];
  return `<h2>Ещё</h2><div class="card list">${L.map(([h, i, t, s]) => `<a class="li" href="#${h}"><div class="ic ${h === "danger" ? "b" : ""}"><i class="ti ${i}"></i></div><div class="grow"><b>${t}</b><small>${s}</small></div><i class="ti ti-chevron-right muted"></i></a>`).join("")}</div>`;
}
function vSkills() { return back("#more", "Ещё") + `<h2>Все навыки</h2><p class="muted sm">Порядок — от фундамента к сложному, как ведёт программу кинолог. Неделя — когда навык вводится.</p><div class="card list">${SKILLS.map(skillRow).join("")}</div>`; }
function vProblems() {
  return back("#more", "Ещё") + `<h2>Решение проблем</h2><p class="muted sm">«У Сэма» — то, что ты уже заметила или чего опасаешься.</p>` + PROBLEMS.map(p => `<div class="card"><details class="x"><summary><div class="ic ${p.mine ? "" : "b"}"><i class="ti ${p.ic}"></i></div><div class="grow"><b>${p.t}</b>${p.mine ? ' <span class="tag w">У Сэма</span>' : ""}</div><i class="ti ti-chevron-down chev"></i></summary>
  <p style="margin-top:0">${esc(p.why)}</p><h3>Сделай сегодня</h3><ul class="c">${p.today.map(x => `<li>${esc(x)}</li>`).join("")}</ul><h3>План</h3><ol style="padding-left:20px">${p.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol><div class="note bad"><b>Нельзя:</b> ${p.dont.map(esc).join("; ")}</div>${p.vet ? `<div class="note"><b>К специалисту:</b> ${esc(p.vet)}</div>` : ""}<div class="row wrap">${p.skills.map(id => `<a class="btn sm s" href="#skill-${id}">${SK(id).t}</a>`).join("")}</div></details></div>`).join("");
}
function vPlan() {
  const wk = week();
  return back("#more", "Ещё") + `<h2>План на 8 недель</h2><p class="muted sm">Ориентир, а не жёсткий график. Подросток иногда откатывается — это нормально.</p>` + PLAN.map((w, i) => `<div class="card" style="${i === wk ? "border-color:var(--sage)" : ""}"><h3>${w.w}${i === wk ? ' <span class="tag">сейчас</span>' : ""}</h3>${w.g.map((g, j) => { const k = i + "-" + j, on = M().plan[k]; return `<label class="row" style="padding:7px 0"><input type="checkbox" data-pl="${k}" ${on ? "checked" : ""} style="width:22px;height:22px;accent-color:var(--pri);flex:none"><span style="${on ? "text-decoration:line-through;opacity:.6" : ""}">${esc(g)}</span></label>`; }).join("")}</div>`).join("");
}
BIND.plan = () => $$("[data-pl]").forEach(c => c.onchange = () => { M().plan[c.dataset.pl] = c.checked ? 1 : 0; touch("main"); render(); });
function vFirst() {
  return back("#more", "Ещё") + `<h2>Первые 3 дня</h2>` + FIRST.map((f, i) => `<div class="card"><h3>${f.t}</h3>${f.l.map((g, j) => { const k = i + "-" + j, on = M().first[k]; return i === 4 ? `<p style="margin:6px 0">• ${esc(g)}</p>` : `<label class="row" style="padding:7px 0"><input type="checkbox" data-fi="${k}" ${on ? "checked" : ""} style="width:22px;height:22px;accent-color:var(--pri);flex:none"><span style="${on ? "text-decoration:line-through;opacity:.6" : ""}">${esc(g)}</span></label>`; }).join("")}</div>`).join("");
}
BIND.first = () => $$("[data-fi]").forEach(c => c.onchange = () => { M().first[c.dataset.fi] = c.checked ? 1 : 0; touch("main"); render(); });
function vBasics() { return back("#more", "Ещё") + `<h2>Основы обучения</h2>` + BASICS.map(b => `<div class="card"><div class="row" style="margin-bottom:6px"><div class="ic"><i class="ti ${b.ic}"></i></div><h3 class="grow" style="margin:0">${b.t}</h3></div>${b.scheme ? `<div class="scheme">${SCH[b.scheme]}</div>` : ""}<p style="margin:0">${esc(b.h)}</p></div>`).join(""); }
function vDanger() {
  const cats = Object.keys(DANGER); const q = DQ.toLowerCase();
  let h = back("#more", "Ещё") + `<h2>Опасное для собаки</h2><div class="note bad"><b>Если Сэм что-то съел:</b> сразу звони ветеринару, возьми упаковку или кусочек с собой. Не вызывай рвоту сама без указания врача.</div>
  <input type="text" id="dq" placeholder="Поиск: виноград, монстера, ибупрофен…" value="${esc(DQ)}" style="margin-bottom:10px"><div class="chips" style="margin-bottom:8px"><button class="chip ${!DFILTER ? "on" : ""}" data-df="">Всё</button>${cats.map(c => `<button class="chip ${DFILTER === c ? "on" : ""}" data-df="${esc(c)}">${esc(c)}</button>`).join("")}</div>
  <p class="sm"><span class="sev3"><i class="ti ti-skull"></i> смертельно опасно</span> · <span class="sev2"><i class="ti ti-alert-triangle"></i> опасно</span> · <span class="sev1"><i class="ti ti-info-circle"></i> плохо переносится</span></p>`;
  let any = 0;
  for (const c of cats) { if (DFILTER && c !== DFILTER) continue; const L = DANGER[c].filter(x => !q || (x[0] + " " + x[2]).toLowerCase().includes(q)).sort((a, b) => b[1] - a[1]); if (!L.length) continue; any++;
    h += `<div class="card"><h3>${esc(c)}</h3><div class="list">${L.map(x => `<div class="ev" style="align-items:flex-start"><span class="em sev${x[1]}"><i class="ti ${["", "ti-info-circle", "ti-alert-triangle", "ti-skull"][x[1]]}"></i></span><div class="grow"><b>${esc(x[0])}</b>${x[2] ? `<div class="muted sm">${esc(x[2])}</div>` : ""}</div></div>`).join("")}</div></div>`; }
  if (!any) h += `<div class="card muted">Ничего не нашлось. Если сомневаешься — не давай и спроси ветеринара.</div>`;
  return h;
}
BIND.danger = () => { $$("[data-df]").forEach(b => b.onclick = () => { DFILTER = b.dataset.df; render(); }); const i = $("#dq"); i.oninput = () => { DQ = i.value; const pos = i.selectionStart; render(); const n = $("#dq"); n.focus(); n.setSelectionRange(pos, pos); }; };
function vCards() { return back("#more", "Ещё") + `<h2>Карточки команд</h2><button class="btn" id="cpC" style="margin-bottom:12px"><i class="ti ti-copy"></i>Скопировать все</button>` + SKILLS.map(s => `<div class="card" style="border-style:dashed;border-color:var(--sage)"><h3>${s.t}</h3><p style="margin:0"><b>Сигнал:</b> ${esc(s.cue)}</p><ol style="padding-left:20px;margin:6px 0">${s.steps.slice(0, 3).map(p => `<li>${esc(p.t)}</li>`).join("")}</ol><p class="muted sm" style="margin:0"><b>Итог:</b> ${esc(s.steps[s.steps.length - 1].goal)}</p></div>`).join(""); }
BIND.cards = () => $("#cpC").onclick = async () => { const t = SKILLS.map(s => s.t.toUpperCase() + "\nСигнал: " + s.cue + "\n" + s.steps.map((p, i) => (i + 1) + ". " + p.t).join("\n")).join("\n\n"); try { await navigator.clipboard.writeText(t); toast("Скопировано"); } catch (e) { toast("Не удалось скопировать"); } };

/* ---------- Питание ---------- */
function lastWeight() { const ws = Object.keys(ST.days).sort().flatMap(k => ST.days[k].ev.filter(e => e.k === "weight").map(e => ({t:e.t, w:e.w}))).sort((a, b) => a.t - b.t); return ws.length ? ws[ws.length - 1] : null; }
function feedCalc() {
  const F = M().feed || (M().feed = {}), lw = lastWeight();
  const w = lw ? lw.w : (F.w || 10), months = 7 + Math.max(0, Math.floor(diffD("2026-12-12", today()) / 30.4));
  const rer = 70 * Math.pow(w, .75);
  const k = months < 4 ? 3 : months < 7 ? 2.5 : months < 12 ? 2 : 1.6;
  const adj = {thin:1.15, ok:1, fat:.8}[F.bcs || "ok"] * ({calm:.9, mid:1, act:1.15}[F.act || "mid"]);
  const kcal = Math.round(rer * k * adj / 10) * 10;
  const dens = {dry:F.dens || 3800, wet:1000}[F.type || "dry"];
  const treats = Math.round(kcal * .1 / 10) * 10;
  const g = Math.round((kcal - treats) / dens * 1000 / 5) * 5;
  const meals = months < 6 ? 3 : months < 12 ? (F.m2 ? 2 : 3) : 2;
  return {F, lw, w, months, rer, k, kcal, dens, treats, g, meals, water:Math.round(w * 55 / 10) * 10};
}
function vFeed() {
  const c = feedCalc(), F = c.F;
  const chips = (key, arr) => `<div class="chips">${arr.map(([v, t]) => `<button class="chip ${(F[key] || arr[arguments[2] || 0][0]) === v ? "on" : ""}" data-fk="${key}" data-fv="${v}">${t}</button>`).join("")}</div>`;
  const sel = (key, def, arr) => `<div class="chips" style="flex-wrap:wrap;overflow:visible">${arr.map(([v, t]) => `<button class="chip ${(F[key] || def) === v ? "on" : ""}" data-fk="${key}" data-fv="${v}">${t}</button>`).join("")}</div>`;
  const per = Math.round(c.g / c.meals / 5) * 5;
  const tbl = [5, 8, 10, 12, 15, 20, 25].map(w => { const kc = Math.round(70 * Math.pow(w, .75) * c.k / 10) * 10; return `<tr ${Math.abs(w - c.w) < 1.3 ? 'style="font-weight:700"' : ""}><td>${w} кг</td><td>${kc}</td><td>${Math.round(kc * .9 / c.dens * 1000 / 5) * 5} г</td></tr>`; }).join("");
  let h = back("#more", "Ещё") + `<h2>Питание</h2><p class="muted sm">Расчёт ориентировочный: проверь его по весу и по тому, как выглядит Сэм, а с ветеринаром согласуй конкретный корм.</p>`;
  h += `<div class="card"><h3>Вес Сэма</h3><div class="row"><div class="grow"><b style="font-size:1.6rem">${String(c.w).replace(".", ",")} кг</b><br><span class="muted sm">${c.lw ? "из последнего взвешивания" : "пока не взвешивали: введи вес ниже"}</span></div></div>
  <label class="f">Новый вес, кг</label><div class="row"><input type="number" id="fw" step="0.1" min="1" max="80" placeholder="${c.w}" style="flex:1"><button class="btn" id="fws">Записать</button></div></div>`;
  h += `<div class="card"><h3>Что дать сегодня</h3><div class="grid2"><div class="stat"><span>Корма в день</span><b>${c.g} г</b></div><div class="stat"><span>Приёмов в день</span><b>${c.meals}</b></div><div class="stat"><span>За один приём</span><b>${per} г</b></div><div class="stat"><span>Вкусняшки для обучения</span><b>до ${c.treats} ккал</b></div></div>
  <p class="sm">Всего около <b>${c.kcal} ккал</b> в день, воды около <b>${c.water} мл</b>. Кусочки для тренировок входят в эти калории: если за день ушло много лакомств, уменьши порцию в миске.</p></div>`;
  h += `<div class="card"><h3>Настройки расчёта</h3><label class="f">Тип корма</label>${sel("type", "dry", [["dry", "Сухой"], ["wet", "Влажный"]])}
  <label class="f">Калорийность сухого корма, ккал на 1 кг (на упаковке)</label><input type="number" id="fd" min="2500" max="5000" step="50" value="${F.dens || 3800}" ${F.type === "wet" ? "disabled" : ""}>
  <label class="f">Телосложение</label>${sel("bcs", "ok", [["thin", "Худоват: рёбра видны"], ["ok", "В норме"], ["fat", "Полнеет"]])}
  <label class="f">Активность</label>${sel("act", "mid", [["calm", "Спокойный"], ["mid", "Обычный"], ["act", "Очень активный"]])}
  <label class="f">Питание после 6 месяцев</label>${sel("m2", "", [["", "3 раза в день"], ["1", "2 раза в день"]])}</div>`;
  h += `<div class="card"><h3>Ориентир по весу</h3><table style="width:100%;border-collapse:collapse;font-size:.9rem"><tr class="muted"><td>Вес</td><td>Ккал/день</td><td>Сухой корм</td></tr>${tbl}</table><p class="muted sm">Для твоего возраста (${c.months} мес.) коэффициент ${String(c.k).replace(".", ",")} от базовой потребности. Подросток растёт, поэтому калорий на кг ему нужно больше, чем взрослому.</p></div>`;
  h += `<div class="card"><h3>Рацион</h3><ul class="sm">
  <li><b>Основа:</b> готовый полнорационный корм для щенков или молодых собак средних пород. Не переходи на «взрослый» до 12 месяцев без совета врача.</li>
  <li><b>Первые 7–10 дней дома:</b> оставь тот корм, что был в приюте, и меняй на новый постепенно: 25 % нового, потом 50 %, 75 %, 100 %. Резкая смена даёт расстройство.</li>
  <li><b>Лакомства:</b> не больше 10 % калорий. Для тренировок режь на кусочки с горошину: варёная курица, сыр в малом количестве, часть дневной нормы корма.</li>
  <li><b>Миска:</b> ставь на 15–20 минут и убирай. Свежая вода всегда в наличии.</li>
  <li><b>Режим:</b> кормить в одно время. После еды не гулять активно 1–2 часа: у собак с глубокой грудной клеткой есть риск заворота желудка.</li>
  <li><b>Если он был голодным в приюте:</b> может глотать быстро, охранять миску. Не отбирай еду, используй миску для медленной еды или коврик для поиска.</li>
  <li><b>Нельзя:</b> шоколад, виноград, лук, ксилит и всё из раздела «Опасное для собаки».</li></ul></div>`;
  h += `<div class="card"><h3>Как понять, что порция верная</h3><ul class="sm"><li>Рёбра прощупываются под тонким слоем жира, но не торчат.</li><li>Сверху видна талия, живот сбоку подтянут.</li><li>Стул оформленный: жидкий или очень объёмный значит, что корм или порция не подходят.</li><li>Вес растёт плавно. Взвешивай раз в 2 недели и записывай.</li></ul>
  <div class="note bad"><b>Позвони ветеринару</b>, если Сэм отказывается от еды больше суток, есть рвота или понос дольше 24 часов, резко похудел или набирает вес быстрее нормы.</div></div>`;
  return h;
}
BIND.feed = () => {
  $$("[data-fk]").forEach(b => b.onclick = () => { const F = M().feed || (M().feed = {}); F[b.dataset.fk] = b.dataset.fv; touch("main"); render(); });
  const fd = $("#fd"); if (fd) fd.onchange = () => { const v = parseInt(fd.value); if (v >= 2500 && v <= 5000) { (M().feed || (M().feed = {})).dens = v; touch("main"); render(); } };
  $("#fws").onclick = () => { const w = parseFloat(String($("#fw").value).replace(",", ".")); if (!(w > 0 && w < 80)) { toast("Введи вес от 1 до 80 кг"); return; } addEv({k:"weight", t:Date.now(), w}); toast("Вес записан"); render(); };
};

function vHealth() {
  const dk = today(); const H = M().health.slice().sort((a, b) => a.d.localeCompare(b.d));
  const up = H.filter(h => !h.done), past = H.filter(h => h.done).reverse();
  const row = h => `<div class="ev"><span class="em"><i class="ti ${HKIND[h.k][0]}" style="color:${h.done ? "var(--muted)" : "var(--brown)"}"></i></span><div class="grow"><b>${esc(h.t)}</b> ${!h.done && h.d < dk ? '<span class="tag r">просрочено</span>' : ""}<div class="muted sm">${dLabel(h.d)}${h.n ? " · " + esc(h.n) : ""}</div></div><button class="ck ${h.done ? "on" : ""}" data-hd="${h.id}" aria-label="Сделано">${h.done ? '<i class="ti ti-check"></i>' : ""}</button><button class="ib" data-he="${h.id}" aria-label="Изменить"><i class="ti ti-pencil"></i></button></div>`;
  let h = back("#more", "Ещё") + `<h2>Здоровье и уход</h2><div class="card"><div class="row"><h3 class="grow" style="margin:0">Календарь</h3><button class="btn sm" id="hAdd"><i class="ti ti-plus"></i>Запись</button></div><div class="list">${up.map(row).join("") || '<p class="muted sm">Ничего не запланировано</p>'}</div>${past.length ? `<details class="x"><summary><b class="grow">Сделано (${past.length})</b><i class="ti ti-chevron-down chev"></i></summary><div class="list">${past.map(row).join("")}</div></details>` : ""}</div>`;
  h += `<div class="card"><h3>График ухода</h3><div class="list">${GROOM.map(g => { const l = M().groom[g.t]; const due = g.days > 1 && (!l || diffD(l, dk) >= g.days); return `<div class="ev" style="align-items:flex-start"><div class="grow"><b>${g.t}</b> ${due ? '<span class="tag w">пора</span>' : ""}<div class="muted sm">${g.f}. ${esc(g.n)}</div><div class="sm" style="color:var(--sage-t)">${l ? "Последний раз: " + dLabel(l) : "Ещё не отмечено"}</div></div><button class="btn sm s" data-gr="${esc(g.t)}">Сделано</button></div>`; }).join("")}</div></div>`;
  h += `<div class="card"><h3>Тревожные признаки</h3>${ALARM.map(([t, l], i) => `<div class="note ${i ? "" : "bad"}"><b>${t}:</b><ul class="c">${l.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}</div>`;
  h += `<div class="card"><h3>Аптечка</h3>${KIT.map((k, i) => `<label class="row" style="padding:6px 0"><input type="checkbox" data-kit="${i}" ${M().kit[i] ? "checked" : ""} style="width:22px;height:22px;accent-color:var(--pri);flex:none"><span>${esc(k)}</span></label>`).join("")}</div>`;
  h += `<div class="card"><div class="row"><h3 class="grow" style="margin:0">Клиники и контакты</h3><button class="btn sm" id="cAdd"><i class="ti ti-plus"></i>Добавить</button></div>${M().clinics.length ? M().clinics.map((c, i) => `<div class="ev"><span class="em"><i class="ti ti-building-hospital" style="color:var(--brown)"></i></span><div class="grow"><b>${esc(c.name)}</b><div class="sm">${c.phone ? `<a href="tel:${esc(c.phone.replace(/[^\d+]/g, ""))}">${esc(c.phone)}</a>` : ""}${c.addr ? " · " + esc(c.addr) : ""}</div>${c.note ? `<div class="muted sm">${esc(c.note)}</div>` : ""}</div><button class="ib" data-ce="${i}" aria-label="Изменить"><i class="ti ti-pencil"></i></button></div>`).join("") : '<p class="muted sm">Добавь ближайшую клинику, круглосуточную, приют и выгульщика.</p>'}</div>`;
  return h;
}
BIND.health = () => {
  $$("[data-hd]").forEach(b => b.onclick = () => { const x = M().health.find(h => h.id === b.dataset.hd); x.done = x.done ? 0 : 1; touch("main"); render(); });
  $$("[data-he]").forEach(b => b.onclick = () => editHealth(b.dataset.he));
  $("#hAdd").onclick = () => editHealth(null);
  $$("[data-gr]").forEach(b => b.onclick = () => { M().groom[b.dataset.gr] = today(); touch("main"); toast("Отмечено: " + b.dataset.gr); render(); });
  $$("[data-kit]").forEach(c => c.onchange = () => { M().kit[c.dataset.kit] = c.checked ? 1 : 0; touch("main"); });
  $("#cAdd").onclick = () => editClinic(-1);
  $$("[data-ce]").forEach(b => b.onclick = () => editClinic(+b.dataset.ce));
};
function editHealth(id) {
  const x = id ? M().health.find(h => h.id === id) : {d:today(), k:"vet", t:"", n:"", done:0};
  sheet(`<h3>${id ? "Изменить запись" : "Новая запись"}</h3><label class="f">Тип</label><select id="hk">${Object.entries(HKIND).map(([k, v]) => `<option value="${k}" ${k === x.k ? "selected" : ""}>${v[1]}</option>`).join("")}</select><label class="f">Дата</label><input type="date" id="hd" value="${x.d}"><label class="f">Название</label><input type="text" id="ht" value="${esc(x.t)}" placeholder="Вакцинация 2"><label class="f">Заметка</label><textarea id="hn" placeholder="Препарат, дозировка от врача, симптомы">${esc(x.n)}</textarea><label class="row" style="margin:12px 0"><input type="checkbox" id="hdn" ${x.done ? "checked" : ""} style="width:22px;height:22px;accent-color:var(--pri)"> Сделано</label><p class="err" id="he"></p><div class="grid2">${id ? '<button class="btn" id="hDel"><i class="ti ti-trash"></i>Удалить</button>' : ""}<button class="btn p" id="hS">Сохранить</button></div>`, () => {
    $("#hS").onclick = () => { const t = $("#ht").value.trim(); if (!t) { $("#he").textContent = "Напиши название"; return; } if (!$("#hd").value) { $("#he").textContent = "Укажи дату"; return; } const v = {k:$("#hk").value, d:$("#hd").value, t, n:$("#hn").value.trim(), done:$("#hdn").checked ? 1 : 0}; if (id) Object.assign(x, v); else M().health.push(Object.assign({id:uid()}, v)); touch("main"); closeSheet(); render(); };
    const d = $("#hDel"); if (d) d.onclick = () => { M().health = M().health.filter(h => h.id !== id); touch("main"); closeSheet(); render(); };
  });
}
function editClinic(i) {
  const x = i >= 0 ? M().clinics[i] : {name:"", phone:"", addr:"", note:""};
  sheet(`<h3>${i >= 0 ? "Изменить" : "Новый контакт"}</h3><label class="f">Название</label><input type="text" id="cn" value="${esc(x.name)}" placeholder="Ветклиника у дома"><label class="f">Телефон</label><input type="tel" id="cp" value="${esc(x.phone)}" placeholder="+7 900 000-00-00"><label class="f">Адрес</label><input type="text" id="ca" value="${esc(x.addr)}"><label class="f">Заметка</label><input type="text" id="cno" value="${esc(x.note)}" placeholder="Круглосуточно"><p class="err" id="cer"></p><div class="grid2">${i >= 0 ? '<button class="btn" id="cDel">Удалить</button>' : ""}<button class="btn p" id="cS">Сохранить</button></div>`, () => {
    $("#cS").onclick = () => { const name = $("#cn").value.trim(); if (!name) { $("#cer").textContent = "Напиши название"; return; } const v = {name, phone:$("#cp").value.trim(), addr:$("#ca").value.trim(), note:$("#cno").value.trim()}; if (i >= 0) M().clinics[i] = v; else M().clinics.push(v); touch("main"); closeSheet(); render(); };
    const d = $("#cDel"); if (d) d.onclick = () => { M().clinics.splice(i, 1); touch("main"); closeSheet(); render(); };
  });
}

function vGuide() {
  return back("#more", "Ещё") + `<h2>Как пользоваться</h2>
  <div class="card"><h3>Значок на экране iPhone</h3><ol style="padding-left:20px;margin:0"><li>Открой ссылку на Хвостик в Safari.</li><li>Нажми «Поделиться» (квадрат со стрелкой вверх).</li><li>Выбери «На экран „Домой“» и нажми «Добавить».</li><li>Теперь Хвостик открывается значком, как приложение.</li></ol><p class="muted sm">Если ссылка открывается внутри приложения Claude, выбери в меню «Открыть в Safari».</p></div>
  <div class="card"><h3>Каждый день</h3><ol style="padding-left:20px;margin:0">
  <li><b>Главная.</b> Нажимай 💧 и 💩 после туалета, 🍽 после еды. «Вышли гулять» и «Ушла из дома» — кнопки-переключатели: второе нажатие заканчивает и записывает длительность.</li>
  <li><b>Вернулась домой</b> — отметь, как Сэм провёл время один. Так видно, как растёт навык одиночества.</li>
  <li><b>Расписание</b> само переключается: первые 3 дня, отпуск, будни, выходные. Ставь галочки. Любой пункт можно изменить карандашом.</li>
  <li><b>Тренировка</b> — план на сегодня из 5 сессий по 5 минут. Нажми навык, читай шаг, нажимай «Получилось» или «Не вышло». После 10 попыток приложение подскажет: усложнять, повторять или упростить.</li>
  <li><b>На прогулке</b> — отдельный режим с крупными кнопками и переключением упражнений одним пальцем.</li>
  <li><b>Журнал</b> — история по дням, графики, достижения, расходы.</li></ol></div>
  <div class="card"><h3>Напоминания</h3><p style="margin:0">Страница не умеет присылать уведомления, когда закрыта. Поэтому в разделе «Напоминания» Хвостик создаёт файл для Календаря iPhone — и уведомления приходят от календаря. Пока приложение открыто, оно ещё и подаёт звук.</p></div>
  <div class="card"><h3>Данные и синхронизация</h3><p style="margin:0">Если ты вошла в аккаунт Claude, данные сохраняются в облаке и одинаковы на телефоне и компьютере. Значок облака вверху: <i class="ti ti-cloud-check"></i> — синхронизировано, <i class="ti ti-cloud-off"></i> — только на этом устройстве. Без интернета приложение не откроется, но если оно уже открыто, кнопки работают и данные отправятся, когда появится связь.</p><p class="muted sm">Раз в неделю сохраняй резервную копию в «Настройках».</p></div>
  <div class="card"><h3>Маркер: слово или кликер</h3><p style="margin:0">${esc(SKILLS[0].tip)}</p></div>`;
}
function vSettings() {
  const s = SET();
  return back("#more", "Ещё") + `<h2>Настройки</h2>
  <div class="card"><h3>Размер текста</h3><div class="chips">${["Мелкий", "Обычный", "Крупный", "Очень крупный"].map((t, i) => `<button class="chip ${s.font === i ? "on" : ""}" data-fs="${i}">${t}</button>`).join("")}</div></div>
  <div class="card"><h3>Даты</h3><label class="f">Приезд Сэма</label><input type="date" id="sA" value="${s.arrive}"><label class="f">Первый рабочий день после отпуска</label><input type="date" id="sW" value="${s.workStart}"><p class="err" id="sE"></p></div>
  <div class="card"><h3>Тренировки</h3><label class="f">Длина сессии</label><div class="chips">${[3, 5, 7, 10].map(m => `<button class="chip ${s.sessLen === m ? "on" : ""}" data-sl="${m}">${m} мин</button>`).join("")}</div><label class="f">Сессий в плане на день</label><div class="chips">${[3, 4, 5, 6, 7].map(m => `<button class="chip ${s.perDay === m ? "on" : ""}" data-pd="${m}">${m}</button>`).join("")}</div><label class="row" style="margin-top:12px"><input type="checkbox" id="sSnd" ${s.sound ? "checked" : ""} style="width:22px;height:22px;accent-color:var(--pri)"> Звук таймера и напоминаний</label></div>
  <div class="card"><h3>Синхронизация</h3><p class="sm" id="syncTxt" style="margin-top:0"></p></div>
  <div class="card"><h3>Резервная копия</h3><p class="muted sm" style="margin-top:0">Файл со всеми записями, расписанием и прогрессом.</p><div class="row wrap"><button class="btn p" id="bkS"><i class="ti ti-download"></i>Сохранить копию</button><label class="btn"><i class="ti ti-upload"></i>Восстановить<input type="file" id="bkL" accept=".json,application/json" hidden></label></div><p class="muted sm" id="bkM"></p><textarea id="bkT" hidden readonly style="min-height:100px;font-size:.7rem"></textarea></div>
  <div class="card"><h3>Сброс</h3><button class="btn" id="rAll" style="color:var(--bad-t)"><i class="ti ti-trash"></i>Удалить все данные</button></div>
  <p class="muted sm" style="text-align:center">Хвостик · ver. 1.5 · для Сэма</p>`;
}
BIND.settings = () => {
  const s = SET();
  $$("[data-fs]").forEach(b => b.onclick = () => { s.font = +b.dataset.fs; touch("main"); render(); });
  $$("[data-sl]").forEach(b => b.onclick = () => { s.sessLen = +b.dataset.sl; touch("main"); render(); });
  $$("[data-pd]").forEach(b => b.onclick = () => { s.perDay = +b.dataset.pd; touch("main"); render(); });
  $("#sSnd").onchange = e => { s.sound = e.target.checked ? 1 : 0; touch("main"); };
  const dt = () => { const a = $("#sA").value, w = $("#sW").value; if (!a || !w) { $("#sE").textContent = "Укажи обе даты"; return; } if (w <= a) { $("#sE").textContent = "Работа должна начинаться после приезда"; return; } $("#sE").textContent = ""; s.arrive = a; s.workStart = w; touch("main"); toast("Даты сохранены"); render(); };
  $("#sA").onchange = dt; $("#sW").onchange = dt;
  const st = $("#syncBtn").dataset.s;
  $("#syncTxt").textContent = st === "ok" ? "Включена: данные одинаковы на всех устройствах, где ты вошла в Claude." : st === "busy" ? "Сохраняю изменения…" : "Сейчас данные хранятся только на этом устройстве. Войди в аккаунт Claude, чтобы видеть их на компьютере и телефоне, и сохраняй резервную копию.";
  $("#bkS").onclick = () => saveFile("hvostik-kopiya-" + today() + ".json", JSON.stringify(ST), "#bkM", "#bkT");
  $("#bkL").onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { let d; try { d = JSON.parse(r.result); } catch (x) { $("#bkM").textContent = "Файл не читается. Нужна копия, сохранённая Хвостиком."; return; } if (!d || !d.main || !d.main.settings || !d.days) { $("#bkM").textContent = "Это не резервная копия Хвостика."; return; }
    sheet(`<h3>Восстановить копию?</h3><p class="muted">Текущие данные заменятся данными из файла.</p><div class="grid2"><button class="btn" id="no">Отмена</button><button class="btn p" id="yes">Восстановить</button></div>`, () => { $("#no").onclick = closeSheet; $("#yes").onclick = () => { ST = d; touch("main"); Object.keys(ST.days).forEach(k => touchDay(k)); closeSheet(); toast("Копия восстановлена"); render(); }; }); }; r.readAsText(f); };
  $("#rAll").onclick = () => sheet(`<h3>Удалить все данные?</h3><p class="muted">Журнал, прогресс навыков, расписание и здоровье будут стёрты на всех устройствах. Сначала сохрани резервную копию.</p><div class="grid2"><button class="btn" id="no">Отмена</button><button class="btn p" id="yes" style="background:var(--bad-t);border-color:var(--bad-t)">Удалить</button></div>`, () => { $("#no").onclick = closeSheet; $("#yes").onclick = () => { const keepDays = Object.keys(ST.days); ST = initState(); keepDays.forEach(k => touchDay(k)); touch("main"); closeSheet(); toast("Данные удалены"); render(); }; });
};

/* ---------- Напоминания в открытом приложении ---------- */
const ALERTED = new Set();
setInterval(() => {
  if (!SET().remind) return; const dk = today(), ph = phase(dk); if (ph === "prep") return;
  const nm = nowHM(); const D = day(dk);
  items(ph).filter(x => x.r && x.tm === nm && !D.done[x.id]).forEach(x => { const k = dk + x.id; if (ALERTED.has(k)) return; ALERTED.add(k); beep(2); vib([200, 100, 200]); toast("Сейчас: " + x.t, "Сделано", () => { day(dk).done[x.id] = 1; touchDay(dk); render(); }); });
}, 15000);
setInterval(() => { if (VIEW === "home" && $("#ses").hidden && !$("#sheet").innerHTML) render(); }, 60000);

/* ---------- Запуск ---------- */
$("#syncBtn").onclick = () => { const s = $("#syncBtn").dataset.s; toast(s === "ok" ? "Синхронизировано" : s === "busy" ? "Сохраняю…" : "Данные пока только на этом устройстве"); };
window.addEventListener("hashchange", route);
try { const svg = $("#logo").outerHTML.replace('id="logo"', 'xmlns="http://www.w3.org/2000/svg"'); const l = document.createElement("link"); l.rel = "icon"; l.href = "data:image/svg+xml," + encodeURIComponent(svg); document.head.appendChild(l); const a = document.createElement("link"); a.rel = "apple-touch-icon"; a.href = l.href; document.head.appendChild(a); } catch (e) {}
setSync("off");
route();
initSync();
