// Витинанки: у кожного дня свій візерунок, порахований із номера дня. Нічого не зберігається окремо.
// Папір складений клином, кожна відповідь щось вирізає, у кінці він розгортається.
const VYT = (() => {
  const TAU = Math.PI * 2, rng = s => () => (s = s * 16807 % 2147483647) / 2147483647, P = (d, o) => ({p: new Path2D(d), off: 0, r: 0, tilt: 0, ...o});
  // мотиви, висота h і ширина w у сотих радіуса
  const M = {
    leaf: (w, h) => `M0 ${-h / 2}Q${w} 0 0 ${h / 2}Q${-w} 0 0 ${-h / 2}Z`,
    drop: (w, h) => `M0 ${h / 2}C${w * .8} ${h * .05} ${w * .5} ${-h / 2} 0 ${-h / 2}C${-w * .5} ${-h / 2} ${-w * .8} ${h * .05} 0 ${h / 2}Z`,
    heart: (w, h) => `M0 ${h / 2}C${w * .85} 0 ${w * .5} ${-h * .72} 0 ${-h * .2}C${-w * .5} ${-h * .72} ${-w * .85} 0 0 ${h / 2}Z`,
    dia: (w, h) => `M0 ${-h / 2}L${w / 2} 0L0 ${h / 2}L${-w / 2} 0Z`,
    tulip: (w, h) => `M0 ${h / 2}C${w * .66} ${h * .3} ${w * .62} ${-h * .1} ${w * .5} ${-h / 2}L${w * .2} ${-h * .12}L0 ${-h / 2}L${-w * .2} ${-h * .12}L${-w * .5} ${-h / 2}C${-w * .62} ${-h * .1} ${-w * .66} ${h * .3} 0 ${h / 2}Z`,
    dot: w => `M${w / 2} 0A${w / 2} ${w / 2} 0 1 1 ${-w / 2} 0A${w / 2} ${w / 2} 0 1 1 ${w / 2} 0Z`
  };
  const memo = new Map();
  function plan(seed) {
    if (memo.has(seed)) return memo.get(seed);
    const r = rng(seed * 7919 % 2147483646 + 1); for (let i = 0; i < 6; i++) r();
    const pick = a => a[r() * a.length | 0], N = pick([6, 7, 8, 8, 9, 10]), rim = pick(["petal", "petal", "heart", "tulip", "scallop"]), c = rim === "scallop" ? 82 : pick([54, 60, 66]), ch = c * TAU / N, o = 100 - c;
    const body = [P(M.dot(c * 2))], cuts = [];
    if (rim === "petal") body.push(P(M.drop(ch * 1.2, o * 1.9), {r: 100 - o * .95}), P(M.leaf(ch * .5, o * 1.2), {r: c + o * .2, off: .5}));
    if (rim === "heart") body.push(P(M.heart(ch * 1.3, o * 1.75), {r: 102 - o * .86}), P(M.leaf(ch * .5, o * 1.3), {r: c + o * .3, off: .5}));
    if (rim === "tulip") body.push(P(M.tulip(ch * 1.02, o * 1.45), {r: 100 - o * .72}), P(M.drop(ch * .55, o * 1.25), {r: c + o * .25, off: .5}));
    if (rim === "scallop") for (const k of [0, .25, .5, .75]) body.push(P(M.dot(ch * .3), {r: 84 + (k % .5 ? 0 : 3), off: k}));
    // кільця від середини до краю
    let kinds = ["leaf", "drop", "heart", "dia", "tulip"]; const a = 13, b = c - (rim === "scallop" ? 12 : 3), H = (b - a) / 3;
    cuts.push([P(r() < .5 ? M.dot(5) : M.leaf(3.4, 9), {r: 7})]);
    for (let i = 0; i < 3; i++) {
      const R = a + H * (i + .5), w = R * TAU / N, off = i % 2 ? .5 : 0, k = pick(kinds); kinds = kinds.filter(x => x !== k);
      cuts.push([P(M[k](Math.min(w * (.5 + r() * .12), H * 1.5), H * .84), {r: R, off})]);
      const free = w * .4, s = Math.min(free * .7, H * .5);
      cuts.push([P(r() < .5 ? M.dot(s * .8) : M[pick(["dia", "drop"])](s * .8, s * 1.3), {r: R + H * .12, off: off + .5})]);
      if (w > 24) cuts.push([-1, 1].map(z => P(M.leaf(2.6, H * .62), {r: R, off: off + z * .29, tilt: z * .25})));
    }
    if (rim === "scallop") cuts.push([0, .25, .5, .75].map(k => P(M.dot(4.6), {r: 86, off: k})));
    else {
      cuts.push([P(M[rim === "heart" ? "heart" : "leaf"](ch * (rim === "heart" ? .42 : .2), o * .72), {r: c + o * (rim === "heart" ? .5 : .42)})]);
      cuts.push([-1, 1].map(z => P(M.leaf(3, o * .5), {r: c + o * .42, off: z * .24, tilt: z * .22})));
      cuts.push([P(M.dia(7, 11), {r: c - 1, off: .5})]);
    }
    const x = {N, body, cuts}; memo.set(seed, x); return x;
  }
  const stamp = (g, N, s, draw) => { for (let i = 0; i < N; i++) { g.save(); g.rotate((i + s.off) * TAU / N); g.translate(0, -s.r); g.rotate(s.tilt); draw(s.p); g.restore(); } };
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  let probe; const css = v => { if (!/^--/.test(v)) return v; if (!probe) { probe = document.createElement("i"); probe.hidden = true; document.body.append(probe); } probe.style.color = `var(${v})`; return getComputedStyle(probe).color; };
  const dpr = () => Math.min(3, window.devicePixelRatio || 1);
  // один шар паперу навколо середини; cuts – скільки вже вирізано
  function sheet(g, p, cuts = 99) {
    for (const s of p.body) if (s.r) stamp(g, p.N, s, q => g.fill(q)); else g.fill(s.p);
    g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000";
    p.cuts.slice(0, cuts).flat().forEach(s => stamp(g, p.N, s, q => g.fill(q)));
    g.globalCompositeOperation = "source-over";
  }
  const wedge = (g, a, b) => { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 130, a - TAU / 4, b - TAU / 4); g.closePath(); };
  const kept = new Map();
  function disc(px, seed, col, open = 1) {
    const key = [px, seed, col].join(); if (open >= 1 && kept.has(key)) return kept.get(key);
    const c = mk(px, px), g = c.getContext("2d"), p = plan(seed), st = TAU / p.N / 2; g.translate(px / 2, px / 2); g.scale(px / 208, px / 208);
    if (open >= 1) { g.fillStyle = col; sheet(g, p); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(0,0,0,.1)"; for (let i = 0; i < p.N; i++) { wedge(g, i * 2 * st, (i * 2 + 1) * st); g.fill(); } if (px > 300) { kept.set(key, c); if (kept.size > 4) kept.delete(kept.keys().next().value); } return c; }
    // розгортання: клини розходяться віялом
    const one = disc(px, seed, col);
    for (let i = p.N * 2 - 1; i >= 0; i--) { g.save(); g.rotate((i - p.N) * st * open - (i % 2) * st); wedge(g, (i % 2) * st, (i % 2 + 1) * st); g.clip(); g.drawImage(one, -104, -104, 208, 208); g.restore(); }
    return c;
  }
  // готова витинанка: до трьох шарів, по одному на завдання дня
  function full(cv, size, layers, open = 1) {
    const px = Math.round(size * dpr()); if (cv.width !== px) { cv.width = cv.height = px; cv.style.width = cv.style.height = size + "px"; }
    const g = cv.getContext("2d"); g.clearRect(0, 0, px, px);
    layers.forEach(([seed, col], i) => {
      const s = Math.round(px * [1, .6, .34][i]), last = i === layers.length - 1;
      if (i) { g.shadowColor = "rgba(40,0,10,.45)"; g.shadowBlur = px * .012; g.shadowOffsetY = px * .008; }
      g.drawImage(disc(s, seed, css(col), last ? open : 1), (px - s) / 2, (px - s) / 2); g.shadowColor = "transparent";
    });
    return cv;
  }
  // складений клин
  function fold(cv, h, seed, col, cuts, only = -1) {
    const p = plan(seed), half = Math.PI / p.N, u = h / 112, w = (2 * 104 * Math.tan(half) + 12) * u, d = dpr(), g = cv.getContext("2d");
    cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + "px"; cv.style.height = h + "px";
    const T = c => { c.translate(cv.width / 2, cv.height * .955); c.scale(u * d, u * d); }, side = mk(cv.width, cv.height), s = side.getContext("2d");
    T(s); wedge(s, -half, half); s.clip(); s.fillStyle = css(col);
    if (only >= 0) { p.cuts[only]?.forEach(q => stamp(s, p.N, q, x => s.fill(x))); g.drawImage(side, 0, 0); return cv; }
    sheet(s, p, cuts); s.globalCompositeOperation = "source-atop"; s.fillStyle = "rgba(0,0,0,.1)"; wedge(s, -half, 0); s.fill();
    s.strokeStyle = "rgba(255,255,255,.85)"; s.lineWidth = 1.1 / u; s.setLineDash([3.4 / u, 2.8 / u]);
    p.cuts.slice(cuts).flat().forEach(q => stamp(s, p.N, q, x => s.stroke(x)));
    for (const k of [3, 2, 1]) { const b = mk(cv.width, cv.height), y = b.getContext("2d"); y.drawImage(side, 0, 0); y.globalCompositeOperation = "source-atop"; y.fillStyle = `rgba(40,0,10,${.2 + k * .08})`; y.fillRect(0, 0, b.width, b.height); g.drawImage(b, -k * 1.1 * u * d, k * .8 * u * d); }
    g.drawImage(side, 0, 0); return cv;
  }
  // олівцевий контур, коли витинанки ще немає
  function outline(cv, size, seed, col) {
    full(cv, size, []); const g = cv.getContext("2d"), a = disc(cv.width, seed, "#000"), px = cv.width, t = Math.max(2, Math.round(px / 90));
    const p = plan(seed), q = mk(px, px), y = q.getContext("2d"); y.translate(px / 2, px / 2); y.scale(px / 208, px / 208); y.fillStyle = "#000"; p.body.forEach(b => b.r ? stamp(y, p.N, b, x => y.fill(x)) : y.fill(b.p));
    for (let i = 0; i < 12; i++) g.drawImage(q, Math.cos(i * TAU / 12) * t, Math.sin(i * TAU / 12) * t); g.globalCompositeOperation = "destination-out"; g.drawImage(q, 0, 0);
    g.globalCompositeOperation = "source-in"; g.fillStyle = css(col); g.fillRect(0, 0, px, px); g.globalCompositeOperation = "source-over"; return cv;
  }
  const size = seed => plan(seed).cuts.length;
  return {full, fold, outline, size, rng};
})();
