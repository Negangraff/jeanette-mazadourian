// Un haz de luz que recorre el borde de cada columna a velocidad constante.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  document.querySelectorAll(".col, .card").forEach((col, i) => {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "beam"); svg.setAttribute("aria-hidden", "true");
    svg.style.setProperty("--d", `${-i * 2}s`);
    const id = "bl" + i;
    svg.innerHTML = `<defs><filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter></defs>`;
    const ps = ["b", "t", "n", "h"].map(c => { const p = document.createElementNS(NS, "path"); p.setAttribute("class", c); p.setAttribute("pathLength", "100"); if (c === "b") p.setAttribute("filter", `url(#${id})`); svg.appendChild(p); return p; });
    col.prepend(svg);
    const draw = () => {
      const w = col.offsetWidth + 2 - 1, h = col.offsetHeight + 2 - 1, x = .5, y = .5;
      const r = Math.min(parseFloat(getComputedStyle(col).borderRadius) + .5 || 18.5, w / 2, h / 2);
      const d = `M${x + r},${y} H${x + w - r} A${r},${r} 0 0 1 ${x + w},${y + r} V${y + h - r} A${r},${r} 0 0 1 ${x + w - r},${y + h} H${x + r} A${r},${r} 0 0 1 ${x},${y + h - r} V${y + r} A${r},${r} 0 0 1 ${x + r},${y} Z`;
      ps.forEach(p => p.setAttribute("d", d));
    };
    draw();
    "ResizeObserver" in window ? new ResizeObserver(draw).observe(col) : addEventListener("resize", draw);
  });
})();
