// Proyectos como mazo de tarjetas: la del frente se destaca y las laterales quedan detrás.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".grid[data-g]").forEach(grid => {
    const cards = [...grid.querySelectorAll(".card")];
    if (cards.length < 2) return;
    grid.classList.add("deck");
    cards.forEach(c => c.classList.remove("big", "reveal"));
    let cur = 0, timer;
    const ui = document.createElement("div"); ui.className = "deck-ui";
    ui.innerHTML = `<button type="button" aria-label="Proyecto anterior">←</button><div class="dots" aria-hidden="true">${cards.map(() => "<i></i>").join("")}</div><button type="button" aria-label="Proyecto siguiente">→</button>`;
    const hint = document.createElement("p"); hint.className = "deck-hint"; hint.textContent = "Tocá una tarjeta del costado para traerla al frente.";
    grid.after(ui, hint);
    const dots = [...ui.querySelectorAll(".dots i")];
    const layout = () => {
      const n = cards.length, w = grid.clientWidth, step = Math.min(w * .26, 230);
      cards.forEach((c, i) => {
        let o = i - cur; if (o > n / 2) o -= n; if (o < -n / 2) o += n;
        const a = Math.abs(o);
        const tf = `translateX(calc(-50% + ${o * step}px)) translateY(${a * 18}px) scale(${1 - a * .12})`;
        c.style.setProperty("--tf", tf); c.style.transform = tf;
        c.style.zIndex = 10 - a; c.style.opacity = a > 1 ? 0 : 1;
        c.style.pointerEvents = a > 1 ? "none" : "auto";
        c.classList.toggle("side", a > 0);
        c.tabIndex = a === 0 ? 0 : -1; c.setAttribute("aria-hidden", a === 0 ? "false" : "true");
      });
      dots.forEach((d, i) => d.classList.toggle("on", i === cur));
      grid.style.height = cards[cur].offsetHeight + 40 + "px";
      cards.forEach((c, i) => { const v = c.querySelector("video"); if (!v) return; if (i === cur && !reduce) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause(); });
    };
    const go = i => { cur = (i + cards.length) % cards.length; layout(); };
    cards.forEach((c, i) => c.addEventListener("click", e => { if (i !== cur) { e.preventDefault(); go(i); restart(); } }));
    ui.children[0].onclick = () => { go(cur - 1); restart(); };
    ui.children[2].onclick = () => { go(cur + 1); restart(); };
    const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(cur + 1), 4500); };
    grid.addEventListener("mouseenter", () => clearInterval(timer));
    grid.addEventListener("mouseleave", restart);
    addEventListener("resize", layout);
    cards.forEach(c => { const m = c.querySelector("img,video"); m && m.addEventListener(m.tagName === "IMG" ? "load" : "loadedmetadata", layout); });
    layout(); restart();
  });
})();
