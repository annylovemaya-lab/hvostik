import fs from "fs";
const TZ = 3 * 3600e3; // Москва, UTC+3
const dstr = ms => new Date(ms + TZ).toISOString().slice(0, 10);
const addD = (d, n) => dstr(Date.parse(d + "T12:00:00Z") + n * 864e5);
export function phase(p, d) {
  if (d < p.arrive) return null;
  if ((Date.parse(d + "T00:00:00Z") - Date.parse(p.arrive + "T00:00:00Z")) / 864e5 < 3) return "first";
  if (d < p.workStart) return "vac";
  const wd = new Date(d + "T12:00:00Z").getUTCDay();
  return wd === 0 || wd === 6 ? "wknd" : "work";
}
export function due(p, from, to) {
  const out = [];
  for (let d = dstr(from); d <= dstr(to); d = addD(d, 1)) {
    const ph = phase(p, d); if (!ph) continue;
    for (const x of p.items[ph] || []) { const ts = Date.parse(d + "T" + x.tm + ":00+03:00"); if (ts > from && ts <= to) out.push({ts, t: x.t, n: x.n}); }
  }
  for (const x of p.once || []) { const ts = Date.parse(x.at); if (ts > from && ts <= to) out.push({ts, t: x.t, n: x.n}); }
  return out.sort((a, b) => a.ts - b.ts);
}
async function main() {
  const raw = process.env.PUSH_DATA;
  if (!raw) { console.log("Секрет PUSH_DATA не задан"); return; }
  const data = JSON.parse(raw), now = Date.now();
  const st = fs.existsSync("state.json") ? JSON.parse(fs.readFileSync("state.json", "utf8")) : {};
  const test = process.env.TEST === "true";
  const from = Math.max(st.last || now - 6 * 60e3, now - 30 * 60e3);
  let list = test ? [{ts: now, t: "Хвостик", n: "Проверка: уведомления работают."}] : due(data.plan, from, now);
  if (!list.length) { console.log("Сейчас отправлять нечего"); return; }
  const webpush = (await import("web-push")).default;
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:noreply@users.noreply.github.com", process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
  let ok = true;
  for (const x of list) {
    try { const r = await webpush.sendNotification(data.sub, JSON.stringify({title: x.t, body: x.n}), {TTL: 3600, urgency: "high"}); console.log("Отправлено:", x.t, r.statusCode); }
    catch (e) { console.log("Ошибка", e.statusCode, e.body || e.message); ok = false; if (e.statusCode === 404 || e.statusCode === 410) console.log("Подписка устарела: включите уведомления в приложении заново и обновите секрет PUSH_DATA"); }
  }
  if (!test && ok) fs.writeFileSync("state.json", JSON.stringify({last: now}));
  if (!ok) process.exitCode = 1;
}
if (process.argv[1] && process.argv[1].endsWith("send.mjs")) main();
