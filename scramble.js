// Títulos que se "decodifican" letra por letra al aparecer en pantalla (y otra vez al pasar el mouse).
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const G = "#%&*+=-_/\\<>[]{}?!$@0123456789";
  const rnd = a => Math.random() * a;
  const run = el => {
    if (el._busy) return; el._busy = true;
    const txt = el._txt, n = txt.length, now = performance.now();
    const T = [...txt].map((_, i) => { const s = now + i * 28 + rnd(120); return [s, s + 180 + rnd(420)]; });
    const g = new Array(n).fill(""), last = new Array(n).fill(0);
    const frame = t => {
      const f = document.createDocumentFragment(); let done = true;
      for (let i = 0; i < n; i++) {
        const c = txt[i];
        if (c === " " || t >= T[i][1]) { f.append(c); continue; }
        done = false;
        if (t < T[i][0]) { f.append(c); continue; }
        if (t - last[i] > 50 || !g[i]) { g[i] = G[Math.floor(rnd(G.length))]; last[i] = t; }
        const s = document.createElement("span"); s.className = "dud"; s.textContent = g[i]; f.append(s);
      }
      el._vis.replaceChildren(f);
      if (done) el._busy = false; else requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: .6 });
  document.querySelectorAll(".h2s, .contact h2").forEach(h => {
    if (h.closest(".hero")) return;
    h._txt = h.textContent.replace(/\s+/g, " ").trim();
    const sr = document.createElement("span"); sr.className = "sr"; sr.textContent = h._txt;
    h._vis = document.createElement("span"); h._vis.setAttribute("aria-hidden", "true"); h._vis.textContent = h._txt;
    h.replaceChildren(sr, h._vis);
    io.observe(h);
    h.addEventListener("mouseenter", () => run(h));
  });
})();
