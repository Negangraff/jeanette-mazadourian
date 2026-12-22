// Columnas de herramientas cableadas hacia arriba, al orbe de la portada. Sin librerías.
(() => {
  const box = document.getElementById("circ"), svg = document.getElementById("wires"), hero = document.querySelector(".hero");
  if (!box || !svg || !hero) return;
  const pill = document.querySelector(".status"), cap = document.getElementById("cap"), capDefault = cap.textContent;
  const cols = [...box.querySelectorAll(".col")], NS = "http://www.w3.org/2000/svg";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let paths = [], packets = [], focus = -1;
  const next = () => 1300 + Math.random() * 1600;
  const timers = cols.map(() => performance.now() + 800 + Math.random() * 1500);

  const route = () => {
    svg.style.height = "0px"; const docH = document.querySelector("footer").getBoundingClientRect().bottom + scrollY, docW = document.documentElement.clientWidth;
    svg.setAttribute("viewBox", `0 0 ${docW} ${docH}`); svg.style.height = docH + "px";
    packets.forEach(k => k.g.remove()); packets = [];
    svg.innerHTML = ""; paths = [];
    const hr = hero.getBoundingClientRect(), hy = hr.top + scrollY;
    const g = window.orbGeom ? window.orbGeom() : { x: hr.width / 2, y: hr.height * .42, R: 160 };
    const ox = hr.left + g.x, n = cols.length;
    const tops = cols.map(c => c.getBoundingClientRect().top + scrollY);
    const top = Math.min(...tops);
    cols.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const off = (i - (n - 1) / 2) * 44;
      const pr = pill.getBoundingClientRect(); const ex = pr.left + pr.width / 2 + off, ey = pr.bottom + scrollY + 2; // salen de la etiqueta de estado
      const sx = r.left + r.width / 2, sy = tops[i] - 2;
      const lvl = top - 40 - (n - 1 - Math.abs(i - (n - 1) / 2) * 2) * 13; // el del medio baja recto
      const dx = sx - ex, dir = Math.sign(dx), rad = Math.min(14, Math.abs(dx) / 2);
      const d = Math.abs(dx) < 1 ? `M${ex},${ey} V${sy}` :
        `M${ex},${ey} V${lvl - rad} Q${ex},${lvl} ${ex + dir * rad},${lvl} H${sx - dir * rad} Q${sx},${lvl} ${sx},${lvl + rad} V${sy}`;
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d); p.style.setProperty("--c", c.style.getPropertyValue("--c"));
      svg.appendChild(p); paths.push(p);
    });
  };

  const setFocus = i => {
    focus = i; document.body.classList.toggle("wf", i >= 0); box.classList.toggle("f", i >= 0);
    cols.forEach((c, j) => c.classList.toggle("on", j === i));
    paths.forEach((p, j) => p.classList.toggle("on", j === i));
    cap.textContent = i >= 0 ? cols[i].dataset.cap : capDefault;
  };
  cols.forEach((c, i) => {
    c.addEventListener("pointerenter", () => setFocus(i)); c.addEventListener("pointerleave", () => setFocus(-1));
    c.addEventListener("focus", () => setFocus(i)); c.addEventListener("blur", () => setFocus(-1));
  });

  const spawn = i => {
    const gEl = document.createElementNS(NS, "g"), color = cols[i].style.getPropertyValue("--c");
    gEl.style.color = color;
    for (let k = 0; k < 4; k++) { const c = document.createElementNS(NS, "circle"); c.setAttribute("r", 2.6 - k * .5); c.setAttribute("fill", color); c.setAttribute("opacity", 1 - k * .22); gEl.appendChild(c); }
    svg.appendChild(gEl);
    const len = paths[i].getTotalLength();
    packets.push({ g: gEl, i, pos: len, v: 110 + Math.random() * 50 }); // suben desde la columna al orbe
  };

  let raf = 0;
  const reroute = () => { cancelAnimationFrame(raf); route(); run(); };
  addEventListener("resize", reroute); addEventListener("load", reroute);
  document.fonts && document.fonts.ready.then(reroute);
  new ResizeObserver(() => reroute()).observe(document.body);
  route();
  if (reduce) return;

  let last = 0; const vis = new Set();
  const frame = now => {
    const dt = Math.min((now - (last || now)) / 1000, .1); last = now;
    cols.forEach((_, i) => { if (now > timers[i]) { spawn(i); timers[i] = now + next() / (i === focus ? 2 : 1); } });
    packets = packets.filter(k => {
      k.pos -= dt * k.v * (k.i === focus ? 1.5 : 1);
      [...k.g.children].forEach((c, j) => { const pt = paths[k.i].getPointAtLength(Math.max(0, k.pos + j * 6)); c.setAttribute("cx", pt.x); c.setAttribute("cy", pt.y); });
      if (k.pos <= 0) { k.g.remove(); window.orbKick && window.orbKick(.35); return false; }
      return true;
    });
    raf = requestAnimationFrame(frame);
  };
  function run() { cancelAnimationFrame(raf); if (vis.size && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
  const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); run(); });
  io.observe(hero); io.observe(box);
  document.addEventListener("visibilitychange", run);
})();
