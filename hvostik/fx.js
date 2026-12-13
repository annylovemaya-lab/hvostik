/* Хвостик ver. 1.7: анимации (частицы, конфетти, виляние хвоста) */
(function () {
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const COL = ["#879e82", "#d9d0b4", "#c98a48", "#b88aa0", "#e6c76a", "#7d6b57", "#2f6b57", "#a8505c"];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const mk = (cls, css) => { const e = document.createElement("div"); e.className = cls; e.style.cssText = css; document.body.appendChild(e); return e; };

  /* всплывающие эмодзи от нажатой кнопки */
  function floaters(btn) {
    const em = btn.querySelector(".em"); if (!em || RM.matches) return;
    const r = btn.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, txt = em.textContent.trim();
    const n = txt.length > 4 ? 0 : 5;
    for (let i = 0; i < n; i++) {
      const e = mk("fxp", "font-size:" + rnd(14, 22) + "px;line-height:1"); e.textContent = txt;
      const dx = rnd(-46, 46), dy = rnd(-110, -60), rot = rnd(-40, 40);
      e.animate([{ transform: `translate(${x0}px,${y0}px) scale(.4)`, opacity: 0 }, { transform: `translate(${x0 + dx * .5}px,${y0 + dy * .5}px) scale(1.1) rotate(${rot / 2}deg)`, opacity: 1, offset: .3 }, { transform: `translate(${x0 + dx}px,${y0 + dy}px) scale(.8) rotate(${rot}deg)`, opacity: 0 }], { duration: rnd(800, 1200), delay: i * 60, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" }).onfinish = () => e.remove();
    }
  }
  /* конфетти */
  function confetti(x, y) {
    if (RM.matches) return; x = x == null ? innerWidth / 2 : x; y = y == null ? innerHeight * .35 : y;
    for (let i = 0; i < 34; i++) {
      const w = rnd(6, 11), h = Math.random() > .5 ? w : w * 1.8, c = COL[i % COL.length];
      const e = mk("fxc", `width:${w}px;height:${h}px;background:${c};border-radius:${Math.random() > .5 ? "50%" : "3px"}`);
      const a = rnd(-Math.PI * .95, -Math.PI * .05), v = rnd(110, 260), dx = Math.cos(a) * v, up = Math.sin(a) * v, fall = rnd(160, 320), rot = rnd(-540, 540);
      e.animate([{ transform: `translate(${x}px,${y}px) rotate(0)`, opacity: 1 }, { transform: `translate(${x + dx * .6}px,${y + up}px) rotate(${rot * .5}deg)`, opacity: 1, offset: .42 }, { transform: `translate(${x + dx}px,${y + up + fall}px) rotate(${rot}deg)`, opacity: 0 }], { duration: rnd(1300, 2000), easing: "cubic-bezier(.2,.6,.4,1)", fill: "both" }).onfinish = () => e.remove();
    }
  }
  window.hvConfetti = confetti;

  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest(".qb");
    if (b) {
      b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
      const rp = document.createElement("span"); rp.className = "rip"; b.appendChild(rp); setTimeout(() => rp.remove(), 650);
      floaters(b);
    }
    const lg = e.target.closest && e.target.closest(".hdr svg");
    if (lg) { lg.classList.remove("wag"); void lg.getBoundingClientRect(); lg.classList.add("wag"); setTimeout(() => lg.classList.remove("wag"), 800); }
    const na = e.target.closest && e.target.closest("#nav a");
    if (na) { na.classList.remove("bump"); void na.offsetWidth; na.classList.add("bump"); setTimeout(() => na.classList.remove("bump"), 500); }
  }, true);

  /* достижения и радостные тосты: конфетти */
  const t = document.getElementById("toast");
  if (t) new MutationObserver(() => { const s = t.textContent || ""; if (/Достижение/.test(s)) confetti(); }).observe(t, { childList: true, subtree: true });
})();
