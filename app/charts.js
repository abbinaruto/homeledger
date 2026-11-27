// Tiny canvas charts, no libraries, no network. All charts are drawn from
// the household's own data at render time, so every control that changes the
// data redraws its chart.

export function drawDonut(canvas, slices, opts = {}) {
  const dpr = window.devicePixelRatio || 1;
  const size = opts.size || 220;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = size + "px";
  canvas.style.height = size + "px";
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  const cx = size / 2, cy = size / 2;
  const r = size / 2 - 8;
  const inner = r * 0.62;
  const total = slices.reduce((s, x) => s + x.value, 0);
  let a = -Math.PI / 2;
  for (const s of slices) {
    if (s.value <= 0) continue;
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a, a + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    a += sweep;
  }
  // Donut hole.
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  // Centre label.
  ctx.fillStyle = "#22302a";
  ctx.font = "800 22px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(opts.centerTop || "", cx, cy - 11);
  ctx.font = "600 12px system-ui, sans-serif";
  ctx.fillStyle = "#6b7a72";
  ctx.fillText(opts.centerBottom || "", cx, cy + 12);
}

export function drawBars(canvas, rows, opts = {}) {
  const dpr = window.devicePixelRatio || 1;
  const w = opts.width || 560;
  const rowH = 30;
  const h = rows.length * rowH + 34;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = "100%";
  canvas.style.maxWidth = w + "px";
  canvas.style.height = h + "px";
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  const max = Math.max(...rows.map((r) => Math.max(r.a, r.b)), 1);
  const labelW = 92;
  const barW = w - labelW - 70;
  ctx.font = "12px system-ui, sans-serif";
  rows.forEach((row, i) => {
    const y = 8 + i * rowH;
    ctx.fillStyle = "#22302a";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(row.label, 0, y + 9);
    // October (grey) behind, November (green) in front.
    const wa = (row.a / max) * barW;
    const wb = (row.b / max) * barW;
    ctx.fillStyle = "#d8d2c4";
    ctx.beginPath();
    ctx.roundRect(labelW, y, wa, 9, 4);
    ctx.fill();
    ctx.fillStyle = row.color || "#1f5c46";
    ctx.beginPath();
    ctx.roundRect(labelW, y + 11, wb, 9, 4);
    ctx.fill();
    ctx.fillStyle = "#6b7a72";
    ctx.textAlign = "left";
    ctx.fillText("$" + Math.round(row.b).toLocaleString("en-US"), labelW + wb + 6, y + 15);
  });
  ctx.fillStyle = "#6b7a72";
  ctx.textAlign = "left";
  ctx.fillText("— October (grey) vs November (green), $ spent per category", 0, h - 8);
}
