{
const $ = id => document.getElementById(id), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const KEY = "polska-progress", TASK = "polska-task", DAY = 864e5;
const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; } };
const parse = s => { try { return JSON.parse(s); } catch { return null; } };
const pl3 = (n, a, b, c) => { const d = n % 10, h = n % 100; return n + " " + (d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c); };
const nWords = n => pl3(n, "слово", "слова", "слів");
const ICON = {x: '<path d="M6 6l12 12M18 6 6 18"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', say: '<path d="M4 10v4h3.5L12 18V6L7.5 10zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'};
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

let S = fresh(), sess = null, ref = null, ready = false, timer = 0, saving = false, dirty = false;
{ const raw = read(KEY), d = parse(raw); if (raw && !d) write(KEY + "-bad", raw); S = merge(S, clean(d)); }

/* ---------- збереження ---------- */
function syncOwn() {
  for (const [pl, [ua]] of Object.entries(S.own)) { if (ua) addWord(pl, ua, "own", "", false, true); else ITEMS.delete("c:" + pl); }
  sorted = null;
}
// перед записом забираємо те, що могла зберегти інша вкладка
function pull() { S = merge(S, clean(parse(read(KEY)))); }
function save() {
  pull();
  const ok = write(KEY, JSON.stringify(S)); $("warn").hidden = ok || !!ref;
  if (!ok) $("warn").innerHTML = "<b>Прогрес не зберігається:</b> у браузері немає місця. Збережи копію у файл на вкладці «Прогрес».";
  dirty = true; clearTimeout(timer); timer = setTimeout(push, 1500);
}
addEventListener("storage", e => { if (e.key === KEY) { pull(); syncOwn(); if (!sess) route(); } });
// у застосунку для Android те, чого браузер там не вміє, робить телефон (android/src)
const PHONE = window.Phone || null, phone = () => parse(PHONE.state()) || {};
let where = PHONE ? "Прогрес зберігається лише в цьому застосунку." : "Прогрес зберігається лише в цьому браузері.";
const setWhere = t => { where = t; $("store").textContent = t; };
async function push() {
  if (!ref || !ready || saving || !dirty) return;
  saving = true; dirty = false;
  try { await ref.set({json: JSON.stringify(S)}); setWhere("Прогрес збережено онлайн, він однаковий на телефоні й комп'ютері."); }
  catch { dirty = true; setWhere("Не вдалося зберегти прогрес онлайн. Поки що він є лише в цьому браузері."); }
  saving = false; if (dirty) { clearTimeout(timer); timer = setTimeout(push, 8000); }
}
async function connect() {
  const local = where;
  try {
    const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]);
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    ref = db.doc("data/users/" + id + "/progress");
    ref.onSnapshot(s => {
      if (s.exists) { S = merge(S, clean(parse(s.data().json))); syncOwn(); }
      if (!s.metadata?.fromCache && !ready) { ready = true; setWhere("Прогрес зберігається онлайн, він однаковий на телефоні й комп'ютері."); if (Object.keys(S.items).length || Object.keys(S.off).length) save(); }
      if (!sess) route();
    }, () => setWhere(local));
  } catch { setWhere(local); }
}

/* ---------- витинанки ---------- */
const words_ = () => pool(S).filter(i => i.kind === "word");
const done_ = d => S.log[d]?.length || 0, calm = matchMedia("(prefers-reduced-motion:reduce)"), cnv = () => document.createElement("canvas");
// вигляд залежить лише від дня й від того, котра це витинанка за день, тому не повторюється
const look = (d, i, k = 0) => [(d * 40 + i) * 3 + k, VYT.paper(d, i, k)];
const got = d => cutsAt(S, d).length, run = d => { let n = 0; while (done_(d - n)) n++; return n; };
// третя за день має два шари, а сьомий день поспіль дає три
const layers = (d, i = 0) => [...Array(!i && run(d) && run(d) % 7 === 0 ? 3 : i % 3 === 2 ? 2 : 1)].map((_, k) => look(d, i, k));
const allCuts = () => allDays().flatMap(d => cutsAt(S, d).map((x, i) => ({d, i, x})));
const nCuts = n => pl3(n, "витинанка", "витинанки", "витинанок");
// текст зараховано ще до слів із нього, тож далі ріжемо ту саму витинанку
const lastText = l => l.map(x => x.startsWith("text")).lastIndexOf(true);
const slot = s => { const l = cutsAt(S, today()); return Math.min(MAXCUT - 1, s?.mode === "text" && s.q && !s.then ? Math.max(0, lastText(l)) : l.length); };
const cutName = x => { const [m, id] = x.split(":"), o = id && (m === "text" ? ALLTEXTS : PICL).find(o => o.id == id); return o ? `«${o.t}»` : INFO[m][0]; };
function streak() { let d = today(), n = 0; if (!done_(d)) d--; while (done_(d)) { n++; d--; } return n; }
const allDays = () => Object.keys(S.log).map(Number).filter(done_).sort((a, b) => a - b);
function best() { let m = 0, n = 0, p = 0; for (const d of allDays()) { n = d === p + 1 ? n + 1 : 1; p = d; m = Math.max(m, n); } return m; }
const nDays = n => pl3(n, "день", "дні", "днів");
// скільки вже вирізано: розминка дає першу половину, саме завдання другу
let base = 0;
const cutsOf = s => Math.floor(VYT.size(look(today(), slot(s))[0]) * ((s.b || 0) + (s.then ? .5 : 1 - (s.b || 0)) * (s.n ? s.done / s.n : 0)) + 1e-6);
// стіна: найновіша найбільша, решта стають, де є місце
function wall() {
  const W = $("wall"), w = W.clientWidth, h = W.clientHeight; if (!w || !h) return;
  const days = allCuts().reverse().slice(0, 14), put = [], big_ = Math.min(h * .72, w * .46), key = [w, h, days.map(c => c.d + ":" + c.i + ":" + layers(c.d, c.i).length), matchMedia("(prefers-color-scheme:dark)").matches].join();
  if (W.dataset.key === key) return; W.dataset.key = key; $$("canvas", W).forEach(c => c.remove());
  const ghosts = days.length < 4 ? 4 - days.length : 0;
  [...days, ...[...Array(ghosts)].map((_, i) => -i - 1)].forEach((o, n) => {
    const d = o.d ? o.d * 40 + o.i : o;
    const r = VYT.rng(Math.abs(d) * 31 + 7), s = Math.round(big_ * [1, .84, .72, .78, .62, .7, .56][n] || big_ * (.5 + r() * .16)); r(); r();
    let at = null, m = 1e9;
    for (let k = 0; k < 260; k++) {
      const x = -s * .18 + r() * (w - s * .64), y = -s * .16 + r() * (h - s * .7), cx = x + s / 2, cy = y + s / 2;
      if (put.some(p => Math.hypot(p[0] - cx, p[1] - cy) < (p[2] + s) * .485)) continue;
      const v = Math.hypot(cx - w * .56, (cy - h * .46) * 1.2); if (v < m) { m = v; at = [cx, cy, s, x, y]; }
    }
    if (!at) return; put.push(at);
    const c = cnv(); d < 0 ? VYT.outline(c, s, [20446, 20458, 20450, 20455][-d - 1] * 120, "--edge") : VYT.full(c, s, layers(o.d, o.i)); c.style.left = at[3] + "px"; c.style.top = at[4] + "px"; W.append(c);
  });
  W.setAttribute("role", "group"); W.setAttribute("aria-label", days.length ? `Стіна: ${nCuts(allCuts().length)}` : "Стіна поки порожня");
}
// складений папір над питанням займає лише вільне місце, а з відкритою клавіатурою зникає
const PAPER = '<div class="paper" id="paper" aria-hidden="true"></div>';
function paper(max = 300, dock = 250) {
  const B = $("paper"); if (!B || !sess?.mode) return;
  if (!B.dataset.h) {
    B.hidden = true; const St = B.parentElement, D = St.nextElementSibling, vh = window.visualViewport && innerHeight - visualViewport.height > 120 ? visualViewport.height : innerHeight;
    const used = [...St.children].reduce((n, c) => n + (c.classList.contains("card") ? 260 : c.getBoundingClientRect().height) + 10, 34) + $("play").firstChild.offsetHeight + parseFloat(getComputedStyle($("play")).paddingTop) + Math.max(dock, D.offsetHeight) + parseFloat(getComputedStyle(D).marginBottom), h = Math.min(max, vh - used);
    if (h < 90) { B.dataset.h = 0; return; } B.hidden = false; B.dataset.h = Math.floor(h);
  }
  const h = +B.dataset.h; if (!h) return;
  const [seed, col] = look(today(), slot(sess)), k = cutsOf(sess), old = sess.cut ?? k; sess.cut = k;
  const c = cnv(); VYT.fold(c, h, seed, col, k); B.replaceChildren(c);
  if (k > old && !calm.matches) for (let i = old; i < k; i++) { // вирізаний шматок падає
    const f = cnv(); f.className = "off"; VYT.fold(f, h, seed, col, 0, i); B.append(f);
    f.animate([{transform: "none", opacity: 1}, {transform: "translateY(70px) rotate(7deg)", opacity: 0}], {duration: 450, easing: "cubic-bezier(.4,0,.8,.6)", fill: "forwards"}).onfinish = () => f.remove();
  }
}
let rz = 0; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (!$("home").hidden) wall(); const B = $("paper"); if (B && sess?.mode) { delete B.dataset.h; paper(...(sess.mode === "cards" ? [170, 150] : [])); } }, 80); });
matchMedia("(prefers-color-scheme:dark)").addEventListener("change", () => { if (!sess) route(); else paper(); });
const fit = t => `style="--l:${Math.max(4, ...String(t).split(/[\s-]+/).map(w => w.length))}"`;

/* ---------- головна ---------- */
const INFO = {
  text: ["Прочитати текст", "Текст", "коротка історія й питання до неї"],
  cards: ["Флешкартки", "Флешкартки", "згадати слово й перевернути картку"],
  pairs: ["Знайти пари", "Пари", "з'єднати слово з перекладом"],
  type: ["Написати переклад", "Переклад", "українською дано, польською пишеш"],
  pic: ["Описати малюнок", "Малюнок", "пишеш, що бачиш, і порівнюєш із прикладами"],
  sent: ["Скласти речення", "Речення", "переклад із готових слів"],
  gram: ["Граматика", "Граматика", "форми, відмінки, час і помилки з дз"],
  num: ["Числа", "Числа", "години, дати й форми після числа"],
  mix: ["Мікс", "Мікс", "усього потроху"],
  hard: ["Мої помилки", "Помилки", "те, що не вийшло раніше"]
};
const GROUPS = [["Читати", ["text", "cards", "pairs"]], ["Писати", ["type", "pic", "sent"]], ["Правила", ["gram", "num"]], ["Різне", ["mix", "hard"]]];
const WARMED = ["text", "pic", "num", "gram", "sent"];
const big = s => s[0].toUpperCase() + s.slice(1);
const per = () => S.perDay[0];
const lastTask = () => { const t = parse(read(TASK)); return t && t.day === today() && INFO[t.mode] ? t : null; };
function home() {
  const t = today(), k = suggest(S), did = S.log[t] || [], T = lastTask(), w = WARMED.includes(k) ? Math.min(WARM, dueWords(S).length) : 0;
  $("head").textContent = T ? INFO[T.mode][0] : did.length ? "На сьогодні зроблено" : INFO[k][0];
  const plan = (w ? `${nWords(w)} на повторення, потім ` : "") + (k === "text" ? `«${pickText(S).t}»` : INFO[k][2]);
  $("sub").textContent = T ? (T.q ? `Зупинка на ${T.done + 1} з ${T.n}.` : "Завдання не закінчене.") : did.length ? `Хочеш ще? Наступне завдання: ${INFO[k][1].toLowerCase()}.` : big(plan) + ".";
  $("go").textContent = T ? "Продовжити" : did.length ? "Зробити ще" : "Почати"; $("go").onclick = () => T ? resume(T) : practice(k);
  const n = streak(), all = allCuts().length;
  $("tag").hidden = !all; $("tag").textContent = n > 1 ? `${nDays(n)} поспіль` : nCuts(all); wall();
  VYT.fold($("lead"), 124, ...look(t, slot(T)), T ? cutsOf(T) : 0); widgetSoon();
  $("modes").innerHTML = GROUPS.map(([g, l]) => `<dt>${g}</dt><dd>${l.map(x => `<button data-m="${x}" ${did.includes(x) ? `class="done" aria-label="${INFO[x][1]}, сьогодні зроблено"` : ""}><span>${INFO[x][1]}</span>${did.includes(x) ? icon("ok") : ""}</button>`).join("")}</dd>`).join("");
}
$("modes").onclick = e => { const b = e.target.closest("[data-m]"); if (b) practice(b.dataset.m); };
function log(k) { if (!LOGGED.includes(k)) return; const t = today(); S.log[t] = uniq([...(S.log[t] || []), k]); save(); }
// нова витинанка за закінчене завдання
function grant(x) { const t = today(), l = cutsAt(S, t); if (l.length < MAXCUT) S.cuts[t] = [...l, x]; log(x.split(":")[0]); }

/* ---------- вхід і вихід із завдання ---------- */
const inPlay = () => { try { return !!history.state?.play; } catch { return false; } };
function enter(s) { sess = s; view("play"); $("play").className = ""; $("play").onclick = null; if (!inPlay()) try { history.pushState({play: 1}, ""); } catch {} }
function leave() { stopKeep(); sess = null; $("play").innerHTML = ""; push(); route(); }
function quit() { if (inPlay()) history.back(); else leave(); }
addEventListener("popstate", () => { if (inPlay()) { const t = lastTask(); if (!sess) { if (t) resume(t); else { history.replaceState(null, ""); route(); } } } else if (sess) leave(); else route(); });
// незакінчене завдання переживає закриту вкладку
function keep() { if (!sess?.mode) return; const {q, bad, mode, then, id, ...r} = sess; write(TASK, JSON.stringify({day: today(), mode, then, id, base, ...(q ? {q: q.map(x => [x.it.id, x.retry || 0, x.w || 0]), bad: bad.map(i => i.id), n: r.n, done: r.done, right: r.right, almost: r.almost, b: r.b} : {})})); }
let stopKeep = () => {};
function resume(t) {
  base = t.base || 0;
  if (t.q) {
    const q = t.q.map(([id, retry, w]) => ({it: ITEMS.get(id), retry, w})).filter(x => x.it);
    enter({...t, q, bad: (t.bad || []).map(i => ITEMS.get(i)).filter(Boolean)}); return next();
  }
  if (t.mode === "text") { const x = ALLTEXTS.find(x => x.id === t.id); if (x) return reading(x); }
  if (t.mode === "pic") { const x = PICL.find(x => x.id === t.id); if (x) return picture(x); }
  write(TASK, null); practice(t.mode, true);
}
function empty(title, msg, mode) {
  enter({}); $("play").innerHTML = top() + `<div class="stage"><h1>${title}</h1><p>${msg}</p></div><div class="dock">${mode ? `<button class="main" id="alt">${INFO[mode][0]}</button>` : `<button class="main" id="back">На головну</button>`}</div>`;
  $("quit").onclick = quit; if (mode) $("alt").onclick = () => practice(mode); else $("back").onclick = quit;
}
function practice(mode, warm, half = 0) {
  base = half;
  const n = per(), P = pool(S), of = k => P.filter(i => i.kind === k), W = !warm && WARMED.includes(mode) ? warmup(S) : [];
  if (["text", "pic", "num"].includes(mode)) {
    if (W.length > 2) return start(W, mode, W.length, true);
    if (mode === "text") return reading(pickText(S));
    if (mode === "pic") return PICL.length ? picture(pickPic(S)) : empty("Малюнків немає", "Їх можна додати за інструкцією «Як додавати».");
    return Object.values(S.log).filter(l => l.includes("num")).length < 3 ? numbers() : numTask();
  }
  if (mode === "pairs") return pairs(wordPick(S, of("word"), 30));
  if (mode === "hard") {
    const l = P.filter(i => S.items[i.id]?.[2] > 0).sort((a, b) => S.items[b.id][2] - S.items[a.id][2]).slice(0, n);
    return l.length ? start(shuffle(l), mode) : empty("Помилок немає", "Слово з'явиться тут, коли щось не вийде.");
  }
  if (mode === "type") {
    const l = wordPick(S, of("word").filter(i => S.items[i.id]), n, false);
    return l.length > 4 ? start(l, mode) : empty("Спершу флешкартки", "Тут пишеш слова, які вже траплялися. Поки що їх замало.", "cards");
  }
  if (mode === "mix") { const g = Math.round(n * .3), z = Math.max(1, Math.round(n * .15)); return start(shuffle([...wordPick(S, of("word"), n - g - z), ...mixPick(S, of("gram"), g), ...mixPick(S, of("sent"), z)]), mode); }
  if (mode === "gram") return start([...W, ...mixPick(S, of("gram").filter(i => i.topic !== "gnum"), n)], mode, W.length);
  if (mode === "sent") return start([...W, ...mixPick(S, of("sent"), Math.ceil(n * .6))], mode, W.length);
  start(wordPick(S, of("word"), n), "cards");
}
const numTask = () => start(mixPick(S, pool(S).filter(i => i.topic === "gnum"), per()), "num");
const top = (i, n, title = "") => `<div class="top"><button class="x" id="quit" aria-label="Вийти">${icon("x")}</button>${title ? `<h2>${title}</h2>` : ""}${n ? `<span class="soft">${Math.min(n, i + 1)} з ${n}</span>` : ""}</div>`;

/* ---------- вправи ---------- */
let q = null, chosen = [], locked = false;
function start(list, mode, w = 0, then = false) {
  enter({q: list.map((it, i) => ({it, w: i < w ? 1 : 0})), n: list.length, done: 0, right: 0, almost: 0, bad: [], mode, then, b: base}); next();
}
const tag = (it, x) => x.w && !x.retry ? "Розминка. " : "";
const after = (it, retry, l = "") => { const a = retry ? "ще раз" : S.items[it.id] ? "" : "нове"; return a && (/[?.]$/.test(l) ? " " + big(a) : ", " + a); };
function face([h, m]) {
  const hand = (a, l, w) => `<line x2="${l * Math.sin(a)}" y2="${-l * Math.cos(a)}" stroke="var(--ink)" stroke-width="${w}" stroke-linecap="round"/>`;
  return `<svg class="face" viewBox="-60 -60 120 120" role="img" aria-label="${h}:${String(m).padStart(2, "0")}"><circle r="55" fill="var(--tint)" stroke="var(--act)" stroke-width="5"/>${[...Array(12)].map((_, i) => `<text x="${43 * Math.sin((i + 1) * Math.PI / 6)}" y="${-43 * Math.cos((i + 1) * Math.PI / 6) + 4}" text-anchor="middle" font-size="11" fill="var(--ink)">${i + 1}</text>`).join("")}${hand((h % 12 + m / 60) * Math.PI / 6, 22, 5)}${hand(m * Math.PI / 30, 32, 3)}<circle r="4" fill="var(--act)"/></svg>`;
}
const POL = /[ąćęłńóśźż]/i;
function next() {
  keep();
  if (!sess.q.length) { if (sess.then) { const m = sess.mode; return practice(m, true, .5); } return finish(); }
  const x = sess.q[0], {it, retry} = x;
  if (sess.mode === "cards") return card2(x);
  q = ask(it, S.items[it.id]?.[0] || 0, sess.mode === "type" ? "type" : ""); q.retry = retry; chosen = []; locked = false;
  const long = q.prompt.length > 28 || q.type === "tiles" || q.prompt.includes("___"), label = `${tag(it, x)}${q.label}${after(it, retry, q.label)}`;
  $("play").innerHTML = top(sess.done, sess.n) + `<div class="stage">${PAPER}<p class="soft">${label}</p>${q.clock ? face(q.clock) : ""}<h1 class="q ${long ? "long" : ""}" ${fit(q.prompt)} id="ask" tabindex="-1">${esc(q.prompt).replace("___", '<span class="gap" id="gap"><span aria-hidden="true">____</span></span>')}</h1>${q.sub ? `<p class="soft">${esc(q.sub)}</p>` : ""}${q.type === "tiles" ? '<div class="tiles" id="line" aria-label="Твоє речення"></div>' : ""}</div><div class="dock" id="dock"></div>`;
  $("quit").onclick = quit;
  const B = $("dock");
  if (q.type === "choice") {
    B.innerHTML = `<div class="opts">${q.options.map((o, i) => `<button class="opt" data-o="${i}">${esc(o)}</button>`).join("")}</div>`;
    B.onclick = e => { const b = e.target.closest("[data-o]"); if (b && !locked) answer(q.options[b.dataset.o]); };
    $("ask").focus({preventScroll: true});
  } else if (q.type === "tiles") {
    B.innerHTML = `<div class="tiles" id="bank">${q.tiles.map((w, i) => `<button data-i="${i}">${esc(w)}</button>`).join("")}</div><div class="two"><button class="ghost" id="dunno">Не знаю</button><button class="main" id="check" disabled>Перевірити</button></div>`;
    const draw = () => { $("line").innerHTML = chosen.map((i, k) => `<button data-k="${k}">${esc(q.tiles[i])}</button>`).join(""); for (const b of $("bank").children) b.disabled = chosen.includes(+b.dataset.i); $("check").disabled = !chosen.length; };
    $("bank").onclick = e => { const b = e.target.closest("[data-i]"); if (b && !locked) { chosen.push(+b.dataset.i); draw(); } };
    $("line").onclick = e => { const b = e.target.closest("[data-k]"); if (b && !locked) { chosen.splice(+b.dataset.k, 1); draw(); } };
    $("check").onclick = () => answer(chosen.map(i => q.tiles[i]).join(" ")); $("dunno").onclick = () => answer("");
    $("ask").focus({preventScroll: true});
  } else {
    B.innerHTML = `<form id="tf" style="display:grid;gap:10px"><p id="syn" role="status" hidden></p><input id="ans" lang="pl" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Відповідь польською"><div class="keys">${[..."ąćęłńóśźż"].map(c => `<button type="button" data-c="${c}">${c}</button>`).join("")}</div><div class="two"><button type="button" class="ghost" id="dunno">Не знаю</button><button class="main" id="check" disabled>Перевірити</button></div></form>`;
    const a = $("ans"); a.focus({preventScroll: true}); a.oninput = () => $("check").disabled = !a.value.trim();
    // клавіатура телефона не ховається, коли тиснеш літеру з хвостиком
    B.querySelector(".keys").onpointerdown = e => { if (e.target.dataset.c) e.preventDefault(); };
    B.querySelector(".keys").onclick = e => { const c = e.target.dataset.c; if (c && !locked) { a.setRangeText(c, a.selectionStart, a.selectionEnd, "end"); a.focus({preventScroll: true}); a.oninput(); } };
    $("tf").onsubmit = e => { e.preventDefault(); if (!locked && a.value.trim()) answer(a.value.trim()); };
    $("dunno").onclick = () => !locked && answer("");
  }
  paper();
}
// що саме не збіглося: спільні літери лишаються, інші підкреслено
function diff(a, b, by = "") {
  const A = by ? a.split(by) : [...a], B = by ? b.split(by) : [...b], eq = (x, y) => norm(x) === norm(y) || x === y;
  const L = Array.from({length: A.length + 1}, () => Array(B.length + 1).fill(0));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) L[i][j] = eq(A[i], B[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  if (L[0][0] < Math.max(A.length, B.length) * .5) return [esc(a), esc(b)]; // зовсім різні слова літерами не порівнюємо
  const oa = [], ob = []; let i = 0, j = 0;
  while (i < A.length || j < B.length) {
    if (i < A.length && j < B.length && eq(A[i], B[j])) { oa.push(esc(A[i++])); ob.push(esc(B[j++])); }
    else if (j >= B.length || (i < A.length && L[i + 1][j] >= L[i][j + 1])) oa.push(`<u>${esc(A[i++])}</u>`); else ob.push(`<u>${esc(B[j++])}</u>`);
  }
  return [oa.join(by).replace(/<\/u>( ?)<u>/g, "$1"), ob.join(by).replace(/<\/u>( ?)<u>/g, "$1")];
}
function sheet(res, title, body, nextFn, extra = "") {
  const D = $("dock") || $("play").querySelector(".dock");
  D.onclick = null; D.className = "dock sheet " + res;
  D.innerHTML = `<div role="status" style="display:grid;gap:6px"><h2>${title}</h2>${body}</div>${extra}<button class="main" id="nx">Далі</button>`;
  $("nx").onclick = nextFn; $("nx").focus({preventScroll: true});
}
const sayBtn = t => voice(t) ? `<button class="say" data-say="${esc(t)}">${icon("say")}Послухати</button>` : "";
$("play").addEventListener("click", e => { const b = e.target.closest("[data-say]"); if (b) voice(b.dataset.say)?.(); });
function answer(val) {
  if (locked) return;
  const res = check(q, val), {it, retry} = sess.q[0];
  if (res === "synonym") { $("syn").hidden = false; $("syn").innerHTML = `<b>Це теж правильно.</b> Але тут потрібне інше слово, на «${esc(q.answers[0][0])}».`; $("ans").select(); return; }
  locked = true; settle(it, res, retry); paper();
  const right = q.answers.reduce((a, b) => val && dist(norm(b), norm(val)) < dist(norm(a), norm(val)) ? b : a), pol = q.type !== "choice" || q.answers[0] !== it.ua;
  const gap = $("gap"); if (gap) { gap.className = "gap in"; gap.textContent = res === "ok" && q.answers.map(norm).includes(norm(val)) ? val : right; }
  let body = "";
  if (res === "ok") body = q.word || q.say || gap ? "" : `<p lang="pl"><b>${esc(q.full || right)}</b></p>`;
  else {
    const [a, b] = val && q.type !== "choice" ? diff(val, right, q.type === "tiles" ? " " : "") : [esc(val), esc(right)];
    body = `<dl class="cmp">${val ? `<dt>Твоє</dt><dd ${pol ? 'lang="pl"' : ""}>${a}</dd>` : ""}<dt>${val ? "Треба" : "Відповідь"}</dt><dd ${pol ? 'lang="pl"' : ""}>${b}</dd></dl>`;
  }
  const ex = it.kind === "word" && example(it);
  body += (q.note && (res === "ok" || it.kind !== "word") ? `<p>${esc(q.note)}</p>` : "") + (ex ? `<p class="soft" lang="pl">${esc(ex[0])}</p>` : "");
  const title = {ok: "Правильно", almost: q.type === "tiles" ? "Майже, інший порядок" : "Майже", no: val ? "Ще ні" : "Запам'ятай"}[res];
  sheet(res, title, body, next, sayBtn(q.say || q.full || right) + (res === "ok" ? `<button class="link" id="easy" style="order:9">Легке, більше не питати</button>` : ""));
  if (res === "ok") $("easy").onclick = () => { drop(it); next(); };
}
function drop(it) {
  const had = sess.q.length; S.off[it.id] = [1, Date.now()]; save(); sess.q = sess.q.filter(x => x.it !== it); sess.done += had - sess.q.length;
  toast(`Більше не питаю: ${it.pl || it.name}`, "Повернути", () => { S.off[it.id] = [0, Date.now()]; save(); });
}
let tt = 0;
function toast(msg, act, fn) {
  const T = $("toast"); clearTimeout(tt); T.innerHTML = `<span>${esc(msg)}</span><button>${act}</button>`; T.hidden = false;
  T.lastChild.onclick = () => { T.hidden = true; fn(); }; tt = setTimeout(() => T.hidden = true, 7000);
}
// повтор помилки в тому самому завданні не підвищує рівень
function settle(it, res, retry) {
  if (!retry) { grade(S, it.id, res); save(); if (res === "ok") sess.right++; if (res === "almost") sess.almost++; }
  const x = sess.q.shift();
  if (res === "no" && !sess.bad.includes(it)) sess.bad.push(it);
  if (res === "no" && (retry || 0) < 2) sess.q.splice(Math.min(3, sess.q.length), 0, {it, w: x.w, retry: (retry || 0) + 1}); else sess.done++;
  keep();
}
function voice(t) {
  if (PHONE) return PHONE.canSay() ? () => PHONE.say(t) : null;
  const s = window.speechSynthesis, v = s?.getVoices().find(v => v.lang.startsWith("pl"));
  if (!v) return null;
  return () => { const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = "pl-PL"; u.rate = .9; s.cancel(); s.speak(u); };
}
window.speechSynthesis?.getVoices();

/* ---------- картки ---------- */
const inDays = d => d <= 0 ? "сьогодні" : d === 1 ? "завтра" : `через ${pl3(d, "день", "дні", "днів")}`;
function card2(x) {
  const {it, retry} = x; q = null; locked = false;
  const pl = variants(it.pl).join(" / "), flip = it.cog || (S.items[it.id]?.[0] || 0) >= 1, a = flip ? it.ua : pl, b = flip ? pl : it.ua, L = f => f ? 'lang="pl"' : "";
  $("play").innerHTML = top(sess.done, sess.n) + `<div class="stage c">${PAPER}<button class="card" id="card"><span class="soft">Згадай ${flip ? "польське слово" : "переклад"}${after(it, retry)}</span><span class="q" ${fit(a)} ${L(!flip)}>${esc(a)}</span></button></div><div class="dock" id="dock"><button class="main" id="turn">Перевернути</button></div>`;
  paper(170, 150);
  $("quit").onclick = quit; $("turn").focus({preventScroll: true});
  const go = r => { if (!locked) return; locked = false; settle(it, r, retry); next(); };
  $("turn").onclick = $("card").onclick = () => {
    if (locked) return; locked = true;
    const ex = example(it), when = r => retry ? "" : `<small>${r === "no" ? "ще раз зараз" : inDays(nextIn(S, it.id, r))}</small>`;
    $("card").outerHTML = `<div class="card" id="card" role="status"><span class="soft" ${L(!flip)}>${esc(a)}</span><span class="q" ${fit(b)} ${L(flip)}>${esc(b)}</span>${sayBtn(variants(it.pl)[0])}${ex ? `<span class="ex"><span lang="pl">${esc(ex[0])}</span><span class="soft">${esc(ex[1])}</span></span>` : ""}</div>`;
    $("dock").innerHTML = `<div class="rate"><button class="ghost" data-r="no"><b>Не знаю</b>${when("no")}</button><button class="ghost" data-r="almost"><b>Важко</b>${when("almost")}</button><button class="main" data-r="ok"><b>Знаю</b>${when("ok")}</button></div><button class="link" id="easy">Легке, більше не питати</button>`;
    $("easy").onclick = () => { drop(it); next(); };
    $("dock").querySelector(".rate").onclick = e => { const r = e.target.closest("[data-r]")?.dataset.r; if (r) go(r); };
    $("dock").querySelector("[data-r=ok]").focus({preventScroll: true});
    swipe($("card"), go);
  };
}
// картку можна кинути пальцем: ліворуч «не знаю», праворуч «знаю»
function swipe(el, go) {
  let x0 = null, y0 = 0, dx = 0, on = false, h = [];
  const hot = r => $$("[data-r]").forEach(b => b.classList.toggle("hot", b.dataset.r === r));
  el.onpointerdown = e => { if (x0 !== null || e.target.closest("button")) return; x0 = e.clientX; y0 = e.clientY; h = []; };
  el.onpointermove = e => {
    if (x0 === null) return; dx = e.clientX - x0;
    if (!on) { if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - y0)) return; on = true; el.setPointerCapture(e.pointerId); }
    h.push([e.timeStamp, e.clientX]); if (h.length > 5) h.shift();
    el.style.transition = "none"; el.style.transform = `translateX(${dx}px) rotate(${dx / 28}deg)`; hot(dx > 80 ? "ok" : dx < -80 ? "no" : "");
  };
  const end = e => {
    if (x0 === null) return; x0 = null; if (!on) return; on = false;
    const [t, x] = h[0] || [0, 0], v = h.length > 1 ? (e.clientX - x) / Math.max(1, e.timeStamp - t) : 0, r = dx + v * 120;
    if (e.type === "pointerup" && Math.abs(r) > 110 && r * dx > 0) return go(dx > 0 ? "ok" : "no");
    el.style.transition = "transform .25s var(--out)"; el.style.transform = ""; hot("");
  };
  el.onpointerup = el.onpointercancel = end;
}

/* ---------- фінал ---------- */
// зараховує завдання й розгортає папір; кожне завдання дає свою
function reward(mode, text, extra = "", more = ["Ще раз", () => practice(mode, true)], was = win(mode)) {
  const l = layers(was.d, was.i), n = streak(), fresh_ = was.add, size = Math.round(Math.min(430, $("play").clientWidth * .96 || 370, innerHeight * .46));
  sess = {};
  $("play").className = ""; $("play").innerHTML = `<div></div><div class="stage fin"><div class="new" style="--s:${size}px" aria-hidden="true"><canvas id="fb"></canvas></div><h1 id="ask" tabindex="-1">${was.first ? n > 1 ? `${nDays(n)} поспіль` : "Витинанка готова" : fresh_ ? l.length > 1 ? "Ще одна, двошарова" : "Ще одна витинанка" : "Готово"}</h1><p>${text}</p>${extra}</div>
    <div class="dock"><div class="two"><button class="ghost" id="more">${more[0]}</button><button class="main" id="back">${fresh_ ? "На стіну" : "Готово"}</button></div></div>`;
  scrollTo(0, 0); $("ask").focus({preventScroll: true}); $("more").onclick = more[1]; $("back").onclick = quit;
  const c = $("fb"), t0 = performance.now(), step = now => { const x = Math.min(1, Math.max(0, now - t0 - 250) / 1000); if (!c.isConnected) return; VYT.full(c, size, l, 1 - (1 - x) ** 3); if (x < 1) requestAnimationFrame(step); };
  if (fresh_ && !calm.matches) { VYT.full(c, size, l, 0); requestAnimationFrame(step); } else VYT.full(c, size, l);
  push(); widgetSoon();
}
function win(mode, id) {
  const d = today(), l = cutsAt(S, d), n = l.length, had = mode === "text" ? lastText(l) : -1;
  if (had >= 0) return {d, i: had, first: !had, add: true};
  grant(id ? mode + ":" + id : mode); return {d, i: Math.min(n, MAXCUT - 1), first: !n, add: n < MAXCUT};
}
function finish() {
  const {bad, mode, right, almost, n} = sess; write(TASK, null);
  const row = i => `<div class="li"><b lang="pl">${esc(i.pl || i.name)}</b><span>${esc(i.ua || "")}</span></div>`;
  reward(mode, bad.length || almost ? `З першого разу правильно ${right} з ${n}${almost ? `, майже: ${almost}` : ""}.` : "Без жодної помилки.",
    bad.length ? `<div class="miss"><h3>Скоро повторимо</h3>${bad.slice(0, 3).map(row).join("")}${bad.length > 3 ? `<div id="rest5" hidden>${bad.slice(3).map(row).join("")}</div><button class="link" id="all">Показати ще ${bad.length - 3}</button>` : ""}</div>` : "");
  if ($("all")) $("all").onclick = () => { $("rest5").hidden = false; $("all").remove(); };
}

/* ---------- пари ---------- */
function pairs(p) {
  const set = [];
  for (const w of shuffle(p)) if (set.length < 6 && !set.some(x => similar(x, w))) set.push(w);
  const L = shuffle(set), R = shuffle(set), missed = new Set(); let sel = null, left = set.length;
  const n = set.length; enter({mode: "pairs", n, done: 0}); const bar = () => { $("play").querySelector(".top .soft").textContent = `Знайдено ${n - left} з ${n}`; sess.done = n - left; paper(); };
  $("play").innerHTML = top(0, n) + `<div class="stage">${PAPER}<h1 id="ask" tabindex="-1">Знайди пари</h1></div><div class="dock"><div class="pairs">${L.map((w, i) => `<button class="opt" lang="pl" data-s="l" data-id="${esc(w.id)}">${esc(w.pl)}</button><button class="opt" data-s="r" data-id="${esc(R[i].id)}">${esc(R[i].ua)}</button>`).join("")}</div></div>`;
  $("quit").onclick = quit; bar();
  $("play").querySelector(".pairs").onclick = e => {
    const b = e.target.closest(".opt"); if (!b || b.disabled) return;
    $$(".pairs .no").forEach(x => x.classList.remove("no"));
    if (!sel || sel.dataset.s === b.dataset.s) { sel?.setAttribute("aria-pressed", false); if (sel === b) return void (sel = null); sel = b; b.setAttribute("aria-pressed", true); return; }
    sel.setAttribute("aria-pressed", false);
    if (sel.dataset.id === b.dataset.id) { for (const x of [sel, b]) { x.classList.add("ok"); x.disabled = true; } left--; bar(); if (!missed.has(b.dataset.id)) { grade(S, b.dataset.id, "ok"); save(); } }
    else { missed.add(sel.dataset.id); missed.add(b.dataset.id); sel.classList.add("no"); b.classList.add("no"); }
    sel = null;
    if (!left) reward("pairs", missed.size ? `Усі пари знайдено, сплутано ${nWords(missed.size)}.` : "Усі пари знайдено без промахів.", "", ["Ще шість пар", () => practice("pairs")]);
  };
}
addEventListener("keydown", e => { if (/^[1-4]$/.test(e.key) && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && sess) $$("#play [data-o]")[e.key - 1]?.click(); });

/* ---------- числа: спершу таблиця, потім вправи ---------- */
function numbers() {
  enter({mode: "num"}); keep();
  const V = !!voice("a"), cell = n => `<td><${V ? `button data-say="${esc(card(n))}"` : "div"}><b>${n}</b><span lang="pl">${esc(card(n))}</span></${V ? "button" : "div"}></td>`;
  $("play").innerHTML = top(0, 0, "Числа") + `<div class="stage up"><p>Ліворуч <b lang="pl">-naście</b>, це наше «-надцять». Праворуч <b lang="pl">-dzieści</b> і <b lang="pl">-dziesiąt</b>, це «-дцять» і «-десят». Прочитай рядки вголос.${V ? " Натисни на число, щоб послухати." : ""}</p>
    <table class="nums"><thead><tr><th>11–19</th><th>Десятки</th></tr></thead><tbody>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<tr>${cell(10 + d)}${cell(d === 1 ? 10 : 10 * d)}</tr>`).join("")}</tbody></table>
    <p class="soft">Ще: 100 <span lang="pl">sto</span>, 200 <span lang="pl">dwieście</span>, 300 <span lang="pl">trzysta</span>, 500 <span lang="pl">pięćset</span>, 25 <span lang="pl">dwadzieścia pięć</span>.</p>
    <div><h3>Після числа слово змінюється</h3><div class="li"><b>1</b><span lang="pl">jeden kot, jedna książka</span></div><div class="li"><b>2, 3, 4</b><span lang="pl">dwa koty, trzy książki</span></div><div class="li"><b>5 і більше, 12–14</b><span lang="pl">pięć kotów, dwanaście książek</span></div><div class="li"><b>22, 23, 24</b><span lang="pl">dwadzieścia dwa koty</span></div></div></div>
    <div class="dock"><button class="main" id="gonum">До вправ</button></div>`;
  $("quit").onclick = quit; $("gonum").onclick = numTask;
}

/* ---------- читання: текст, питання по одному, слова ---------- */
function markup(p, W) {
  return p.split(/(\{[^}]+\})/).map(s => {
    const m = s.match(/^\{([^|}]+)\|([^}]+)\}$/); if (m) return ITEMS.has("w:" + m[2]) ? `<button class="gl" data-w="${esc("w:" + m[2])}">${esc(m[1])}</button>` : esc(m[1]);
    return esc(s).replace(/&#39;|&\w+;|[\p{L}]+/gu, w => { const it = w[0] !== "&" && textMap(w); return it ? `<button class="gl" data-w="${esc(it.id)}">${w}</button>` : w; });
  }).join("");
}
function reading(x) {
  enter({mode: "text", id: x.id}); keep();
  const tapped = new Set(), F = $("play"), text = x.p.map(p => `<p>${markup(p)}</p>`).join("");
  F.innerHTML = top(0, 3) + `<div class="stage up"><h1 lang="pl">${esc(x.t)}</h1><div class="read" lang="pl">${text}</div>${x.w ? `<details><summary>Слова до тексту</summary><p class="soft">${esc(x.w)}</p></details>` : ""}</div><div class="dock dark"><div class="w" id="tip" role="status"><span>Натисни на підкреслене слово, щоб побачити переклад.</span></div><button class="big" id="nx">До питань</button></div>`;
  $("quit").onclick = quit;
  const tips = r => r.onclick = e => {
    const b = e.target.closest(".gl"); if (!b) return;
    $$(".gl.on", F).forEach(i => i.classList.remove("on")); b.classList.add("on");
    const it = ITEMS.get(b.dataset.w); tapped.add(it); $("tip").innerHTML = `<b lang="pl">${esc(it.pl)}</b><span>${esc(it.ua)}</span>`;
  };
  tips(F.querySelector(".read"));
  let i = 0, bad = 0;
  const step = () => {
    if (i >= x.q.length) return done();
    const [ask_, ...o] = x.q[i], right = o[0]; q = null; scrollTo(0, 0); sess.n = x.q.length * 2; sess.done = i;
    F.innerHTML = top(1, 3) + `<div class="stage">${PAPER}<p class="soft">Питання ${i + 1} з ${x.q.length}</p><h1 class="q long" lang="pl" id="ask" tabindex="-1">${esc(ask_)}</h1><details><summary>Показати текст</summary><div class="read" lang="pl">${x.p.map(p => `<p>${esc(p.replace(/\{([^|}]+)\|[^}]+\}/g, "$1"))}</p>`).join("")}</div></details></div><div class="dock" id="dock"><div class="opts" lang="pl">${shuffle(o).map((v, k) => `<button class="opt" data-o="${k}">${esc(v)}</button>`).join("")}</div></div>`;
    $("quit").onclick = quit; $("ask").focus({preventScroll: true}); paper();
    F.querySelector("details").ontoggle = () => { delete $("paper").dataset.h; paper(); };
    $("dock").onclick = e => {
      const b = e.target.closest("[data-o]"); if (!b) return; const v = b.textContent, ok = v === right; if (!ok) bad++; i++; sess.done = i; paper();
      sheet(ok ? "ok" : "no", ok ? "Правильно" : "Ще ні", ok ? `<p lang="pl"><b>${esc(right)}</b></p>` : `<dl class="cmp"><dt>Твоє</dt><dd lang="pl">${esc(v)}</dd><dt>Треба</dt><dd lang="pl">${esc(right)}</dd></dl>`, step);
    };
  };
  const done = () => {
    S.read[x.id] = [(S.read[x.id]?.[0] || 0) + 1, Date.now()]; grant("text:" + x.id);
    const W = textWords(x), first = shuffle([...tapped]).filter(i => active(S, i)).slice(0, 8), more = wordPick(S, W.filter(i => active(S, i) && !tapped.has(i)), 8 - first.length), l = shuffle([...first, ...more]);
    base = .5; if (l.length) start(l, "text"); else quit();
  };
  $("nx").onclick = step;
}

/* ---------- опиши малюнок ---------- */
const picLines = x => (typeof PICZ !== "undefined" && PICZ[x.id] || "").trim().split("\n").filter(Boolean).map(l => l.split("|"));
function picture(x) {
  enter({mode: "pic", id: x.id}); keep();
  const F = $("play"), draft = "polska-pic-" + x.id, L = picLines(x); let done = false, dt = 0, was = null;
  F.className = "pic";
  F.innerHTML = top(0, 0, "Опиши малюнок") + `<button class="shot" id="shot" aria-label="Відкрити малюнок на весь екран"><img src="${esc(x.img)}" alt="Малюнок «${esc(x.t)}»"></button>
    <div class="hints" id="hints" role="group" aria-label="Слова-підказки, натисни для перекладу">${x.hw.map(h => `<button data-pl="${esc(h.pl)}" data-ua="${esc(h.ua)}" aria-pressed="false" lang="pl">${esc(h.pl)}</button>`).join("")}</div>
    <div class="seg" id="seg" role="tablist" hidden><button role="tab" id="tMine" aria-controls="mine">Мій опис</button><button role="tab" id="tEx" aria-controls="exs">Приклади</button></div>
    <div class="pane" id="mine"><label for="desc" class="soft" id="dl">3–6 речень: хто там, що робить, яка погода</label><textarea id="desc" lang="pl" spellcheck="false" autocapitalize="sentences" placeholder="Na obrazku widzę…"></textarea><p class="soft" id="out" role="status" hidden></p></div>
    <div class="exs" id="exs" hidden><button class="link" id="tr" aria-pressed="false">Показати весь переклад</button><ol id="zd">${L.map(([pl, ua]) => `<li><button aria-expanded="false"><span lang="pl">${esc(pl)}</span><small hidden>${esc(ua || "")}</small></button></li>`).join("")}</ol></div>
    <div class="dock"><button class="main" id="chk">Порівняти з прикладами</button><div class="two" id="end" hidden><button class="ghost" id="copy">Скопіювати опис</button><button class="main" id="fin">Готово</button></div></div>`;
  const D = $("desc"); D.value = read(draft) || S.desc[x.id]?.[0] || "";
  const mark = () => $$("#hints button").forEach(s => s.classList.toggle("used", usedHint(D.value, s.dataset.pl)));
  const keepText = () => { clearTimeout(dt); const v = D.value.trim(); if (!v || v === S.desc[x.id]?.[0]) return void write(draft, null); if (done) { S.desc[x.id] = [v, Date.now()]; save(); write(draft, null); } else write(draft, D.value); };
  D.oninput = () => { mark(); clearTimeout(dt); dt = setTimeout(keepText, 300); }; mark(); stopKeep = () => { keepText(); stopKeep = () => {}; };
  $("quit").onclick = quit;
  $("shot").onclick = () => { const Z = $("zoom"); Z.className = ""; Z.setAttribute("aria-label", "Малюнок на весь екран"); Z.innerHTML = `<button aria-label="Закрити малюнок"><img src="${esc(x.img)}" alt=""></button>`; Z.firstChild.onclick = () => Z.close(); Z.showModal(); };
  $("hints").onclick = e => { const b = e.target.closest("button"); if (!b) return; const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", on); b.textContent = on ? `${b.dataset.pl} – ${b.dataset.ua}` : b.dataset.pl; };
  $("zd").onclick = e => { const b = e.target.closest("button"); if (b) { const s = b.querySelector("small"); s.hidden = !s.hidden; b.setAttribute("aria-expanded", !s.hidden); } };
  $("tr").onclick = () => { const on = $("tr").getAttribute("aria-pressed") !== "true"; $("tr").setAttribute("aria-pressed", on); $("tr").textContent = on ? "Сховати переклад" : "Показати весь переклад"; $$("#zd button").forEach(b => { b.querySelector("small").hidden = !on; b.setAttribute("aria-expanded", on); }); };
  const tab = ex => { $("mine").hidden = ex; $("exs").hidden = !ex; $("hints").hidden = ex; F.className = ex ? "pic ex" : "pic"; $("tMine").setAttribute("aria-selected", !ex); $("tEx").setAttribute("aria-selected", ex); keepText(); };
  $("tMine").onclick = () => tab(false); $("tEx").onclick = () => tab(true);
  $("chk").onclick = () => {
    if (D.value.trim().split(/\s+/).length < 4) { $("out").hidden = false; $("out").textContent = "Напиши хоча б одне-два речення."; D.focus(); return; }
    done = true; keepText(); if (!S.desc[x.id]) S.desc[x.id] = [D.value.trim(), Date.now()];
    S.pics[x.id] = [(S.pics[x.id]?.[0] || 0) + 1, Date.now()]; was = win("pic", x.id); write(TASK, null); sess = {}; write(draft, null);
    $("out").hidden = true; $("dl").textContent = "Збережено. Можна виправляти далі."; $("chk").hidden = true; $("end").hidden = $("seg").hidden = false; tab(true); $("tEx").focus({preventScroll: true});
  };
  $("copy").onclick = async () => { const t = `${x.t}\n${D.value.trim()}`; try { await navigator.clipboard.writeText(t); } catch { tab(false); D.select(); document.execCommand("copy"); } $("copy").textContent = "Скопійовано"; };
  $("fin").onclick = () => { stopKeep(); reward("pic", `Опис малюнка «${esc(x.t)}» збережено.`, "", ["Ще малюнок", () => practice("pic", true)], was); };
}

/* ---------- тексти й малюнки ---------- */
function texts() {
  $("tList").innerHTML = ALLTEXTS.map(x => `<button data-t="${x.id}"><span lang="pl">${esc(x.t)}</span>${S.read[x.id] ? `<span role="img" aria-label="прочитано">${icon("ok")}</span>` : ""}</button>`).join("");
  if ($("pics").children.length !== PICL.length) $("pics").innerHTML = PICL.map(x => `<button data-p="${x.id}"><img src="${esc(x.img)}" alt="${esc(x.t)}" loading="lazy" decoding="async"></button>`).join("");
  $$("#pics button").forEach(b => { b.querySelector("svg")?.remove(); if (S.desc[b.dataset.p]) b.insertAdjacentHTML("beforeend", icon("ok")); b.setAttribute("aria-label", b.firstChild.alt + (S.desc[b.dataset.p] ? ", є твій опис" : "")); });
}
$("tList").onclick = e => { const b = e.target.closest("[data-t]"); if (b) reading(ALLTEXTS.find(x => x.id === b.dataset.t)); };
$("pics").onclick = e => { const b = e.target.closest("[data-p]"); if (b) picture(PICL.find(x => x.id === b.dataset.p)); };

/* ---------- слова ---------- */
let sorted = null, filt = "all", list = [], shown = 0, openId = "";
const FILT = {all: ["Усі", i => i.kind === "word"], learn: ["Вчу", i => i.kind === "word" && active(S, i) && S.items[i.id] && S.items[i.id][0] < SOLID], solid: ["Закріплено", i => i.kind === "word" && S.items[i.id]?.[0] >= SOLID], off: ["Вимкнені", i => i.kind === "word" ? !active(S, i) : !!S.off[i.id]?.[0]], own: ["Мої", i => i.own]};
const nm = i => i.pl || i.name;
function words() {
  if (!sorted) { const C = new Intl.Collator("pl"); sorted = [...ITEMS.values()].sort((a, b) => C.compare(nm(a).replace(/^[^\p{L}]+/u, ""), nm(b).replace(/^[^\p{L}]+/u, ""))); }
  const f = norm($("find").value), ff = fold(f);
  $("chips").innerHTML = Object.entries(FILT).map(([k, [n, t]]) => [k, n, sorted.filter(t).length]).filter(([k, , c]) => c || k === "all" || k === filt).map(([k, n, c]) => `<button data-f="${k}" aria-pressed="${k === filt}">${n} ${c}</button>`).join("");
  list = sorted.filter(i => FILT[filt][1](i) && (!f || fold(nm(i)).includes(ff) || norm(i.ua || "").includes(f))); shown = 0;
  $("wList").innerHTML = list.length ? "" : `<p style="margin-top:20px">${f ? "Нічого не знайдено. Слово можна додати кнопкою вгорі." : "Тут поки порожньо."}</p>`; moreWords();
}
const letter = i => (nm(i).match(/\p{L}/u)?.[0] || "").toLocaleUpperCase("pl");
function moreWords() {
  if (shown >= list.length) return;
  const f = $("find").value.trim(); let h = "";
  for (const i of list.slice(shown, shown + 60)) {
    const n = list.indexOf(i, shown > 0 ? shown - 1 : 0), L = letter(i), on = active(S, i), b = S.items[i.id]?.[0] || 0;
    if (!f && (n === 0 || letter(list[n - 1]) !== L)) h += `<h3>${L}</h3>`;
    h += `<button class="w1 ${on ? "" : "dim"}" data-id="${esc(i.id)}" aria-expanded="false"><span><b lang="${i.kind === "sent" ? "uk" : "pl"}">${esc(nm(i))}</b>${esc(i.ua || (i.kind === "sent" ? "речення" : "граматика"))}</span>${on ? `<span class="lv" role="img" aria-label="рівень ${Math.min(4, b)} з 4">${[1, 2, 3, 4].map(k => `<i class="${b >= k ? "f" : ""}"></i>`).join("")}</span>` : "<span>вимкнено</span>"}</button>`;
  }
  shown += 60; $("wList").insertAdjacentHTML("beforeend", h);
  if ("IntersectionObserver" in window) { io.unobserve($("tail")); io.observe($("tail")); }
}
const io = "IntersectionObserver" in window && new IntersectionObserver(e => { if (e[0].isIntersecting && !$("wordsV").hidden) moreWords(); }, {rootMargin: "800px"});
function openWord(b) {
  const was = b.getAttribute("aria-expanded") === "true"; $$("#wList .w2").forEach(x => x.remove()); $$("#wList [aria-expanded=true]").forEach(x => x.setAttribute("aria-expanded", false));
  if (was) return;
  const i = ITEMS.get(b.dataset.id), s = S.items[i.id], on = active(S, i), ex = example(i), d = s ? s[1] - today() : 0;
  b.setAttribute("aria-expanded", true);
  b.insertAdjacentHTML("afterend", `<div class="w2">${ex ? `<p><span lang="pl">${esc(ex[0])}</span><br><span class="soft">${esc(ex[1])}</span></p>` : ""}<p class="soft">${!on ? "Апка це не питає." : !s ? "Ще не траплялося." : d > 0 ? `Повторимо ${inDays(d)}.` : "Пора повторити."}</p><div class="row">${i.kind === "word" && voice("a") ? `<button class="say" id="wsay">${icon("say")}Послухати</button>` : ""}<button class="link" id="wact">${i.own ? "Видалити" : on ? "Більше не питати" : "Повернути"}</button></div></div>`);
  if ($("wsay")) $("wsay").onclick = () => voice(variants(i.pl)[0])();
  $("wact").onclick = () => {
    const n = shown, y = scrollY, back = i.own ? () => { S.own[i.pl] = [i.ua, Date.now()]; } : () => { S.off[i.id] = [on ? 0 : 1, Date.now()]; };
    if (i.own) S.own[i.pl] = ["", Date.now()]; else S.off[i.id] = [on ? 1 : 0, Date.now()];
    const redraw = () => { syncOwn(); save(); words(); while (shown < n && shown < list.length) moreWords(); scrollTo(0, y); };
    redraw(); toast(i.own ? `Видалено: ${i.pl}` : on ? `Більше не питаю: ${nm(i)}` : `Знову питаю: ${nm(i)}`, "Скасувати", () => { back(); redraw(); });
    $$("#wList .w1").find(x => x.dataset.id === i.id)?.focus({preventScroll: true});
  };
}
$("wList").onclick = e => { const b = e.target.closest(".w1"); if (b) openWord(b); };
$("chips").onclick = e => { const b = e.target.closest("[data-f]"); if (b) { filt = b.dataset.f; words(); scrollTo(0, 0); $("chips").querySelector("[aria-pressed=true]").focus({preventScroll: true}); } };
$("find").oninput = words;
$("addB").onclick = () => { const on = $("addF").hidden; $("addF").hidden = !on; $("addB").setAttribute("aria-expanded", on); $("addB").textContent = on ? "Закрити" : "Додати"; $("addMsg").textContent = ""; if (on) $("addPl").focus(); };
$("addF").onsubmit = e => {
  e.preventDefault();
  const pl = $("addPl").value.trim(), ua = $("addUa").value.trim(), M = $("addMsg");
  if (!pl || !ua) return void (M.textContent = "Заповни обидва поля: слово і переклад.");
  const old = [...ITEMS.values()].find(i => i.kind === "word" && norm(i.pl) === norm(pl));
  if (old) return void (M.textContent = active(S, old) ? `Слово «${pl}» уже є в списку.` : `Слово «${pl}» є в списку, але вимкнене. Його можна повернути у «Вимкнені».`);
  S.own[pl] = [ua, Date.now()]; if (S.off["c:" + pl]) S.off["c:" + pl] = [0, Date.now()];
  syncOwn(); save(); $("addPl").value = $("addUa").value = ""; M.textContent = `Додано: ${pl} – ${ua}`; words(); $("addPl").focus();
};

/* ---------- прогрес ---------- */
let months = 2;
function progress() {
  const t = today(), W = words_(), solid = W.filter(i => S.items[i.id]?.[0] >= SOLID).length, seen = W.filter(i => S.items[i.id]).length, n = streak(), all = allCuts();
  $("pHead").textContent = n > 1 ? `${nDays(n)} поспіль` : "Стіна витинанок";
  $("pSub").textContent = !all.length ? "Закінчи завдання, і тут з'явиться перша." : `Усього ${nCuts(all.length)}, найдовше поспіль ${nDays(best())}. Третя за день має два шари, а кожен сьомий день поспіль дає тришарову.`;
  const now = new Date(t * DAY), first = all.length ? new Date(all[0].d * DAY) : now, span = (now.getUTCFullYear() - first.getUTCFullYear()) * 12 + now.getUTCMonth() - first.getUTCMonth() + 1;
  $("cal").innerHTML = [...Array(Math.min(months, span))].map((_, k) => {
    const a = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - k, 1) / DAY, z = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - k + 1, 1) / DAY, name = new Date(a * DAY).toLocaleDateString("uk", {month: "long", year: "numeric", timeZone: "UTC"}).replace(" р.", "");
    return `<div class="mon"><h3>${big(name)}</h3><div class="cal">${["пн", "вт", "ср", "чт", "пт", "сб", "нд"].map(d => `<span aria-hidden="true">${d}</span>`).join("")}${"<b></b>".repeat((a + 3) % 7)}${[...Array(z - a)].map((_, i) => { const d = a + i, c = done_(d) && got(d); return `<i role="img" ${c ? `data-d="${d}"` : ""} class="${c ? "on" : ""} ${d === t ? "now" : ""}" aria-label="${new Date(d * DAY).toLocaleDateString("uk", {day: "numeric", month: "long", timeZone: "UTC"})}${c ? `, завдань: ${c}` : ""}">${c ? "" : i + 1}</i>`; }).join("")}</div></div>`;
  }).join("");
  const s = Math.floor(($("cal").clientWidth || 340) / 7 - 4); $$("[data-d]", $("cal")).forEach(e => e.append(VYT.full(cnv(), s, layers(+e.dataset.d))));
  coll(all);
  $("older").hidden = span <= months; $("older").onclick = () => { months += 3; progress(); };
  $("wHead").textContent = `${nWords(solid)} закріплено`;
  const P = [["s1", "Закріплено", solid], ["s2", "Вчу", seen - solid], ["s3", "Ще попереду", W.length - seen]];
  $("stack").innerHTML = P.filter(p => p[2]).map(([c, , n]) => `<i class="${c}" style="flex:${n}"></i>`).join("");
  $("leg").innerHTML = P.map(([c, l, n]) => `<li><i class="${c}"></i>${l}<b>${n}</b></li>`).join("") + `<li style="margin-top:6px">Пора повторити<b>${dueWords(S).length}</b></li>`;
  if (PHONE) phoneUi(); else { $("at").value = read("polska-time") || "19:00"; remind(); }
  $("per").value = per(); $("store").textContent = where; backupHint();
}
let nColl = 16;
function coll(all) {
  const B = $("coll"), l = all.reverse(), on = d => new Date(d * DAY).toLocaleDateString("uk", {day: "numeric", month: "long", timeZone: "UTC"}); $("collS").hidden = !l.length; if (!l.length) return;
  B.innerHTML = l.slice(0, nColl).map((c, k) => `<button data-k="${k}" aria-label="${esc(cutName(c.x))}, ${on(c.d)}"></button>`).join("");
  const s = Math.floor(B.firstChild.clientWidth || 80) - 6; $$("button", B).forEach((b, k) => b.append(VYT.full(cnv(), s, layers(l[k].d, l[k].i))));
  B.onclick = e => {
    const b = e.target.closest("button"); if (!b) return; const c = l[b.dataset.k], Z = $("zoom"); Z.className = "vy"; Z.setAttribute("aria-label", "Витинанка"); Z.innerHTML = `<button aria-label="Закрити"><span></span><b>${esc(cutName(c.x))}</b><small>${on(c.d)}</small></button>`;
    Z.querySelector("span").append(VYT.full(cnv(), Math.min(innerWidth * .92, innerHeight * .66, 560), layers(c.d, c.i))); Z.firstChild.onclick = () => Z.close(); Z.showModal();
  };
  $("moreC").hidden = l.length <= nColl; $("moreC").onclick = () => { nColl += 32; coll(allCuts()); };
}
/* нагадування живе в календарі телефона: апці для цього не треба ні сервера, ні дозволів */
function remind() {
  const [h, m] = ($("at").value || "19:00").split(":").map(Number), d = new Date(), p = n => String(n).padStart(2, "0"); d.setHours(h, m, 0, 0); if (d < Date.now()) d.setDate(d.getDate() + 1);
  const f = d => `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`, a = f(d), b = f(new Date(+d + 9e5)), url = location.origin + location.pathname, title = "Польська: витинанка на сьогодні";
  $("gcal").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({action: "TEMPLATE", text: title, dates: `${a}/${b}`, ctz: Intl.DateTimeFormat().resolvedOptions().timeZone, recur: "RRULE:FREQ=DAILY", details: url});
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//polska//UK", "BEGIN:VEVENT", "UID:polska-shchodnia", `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART:${a}`, `DTEND:${b}`, "RRULE:FREQ=DAILY", `SUMMARY:${title}`, `DESCRIPTION:${url}`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${title}`, "TRIGGER:PT0S", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
}
$("at").onchange = () => { write("polska-time", $("at").value); remind(); };
function file(text, name, type) { if (PHONE) return PHONE.file(name, type, text); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], {type})); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
$("ics").onclick = () => file(remind(), "polska-nahaduvannia.ics", "text/calendar");
$("per").onchange = e => { S.perDay = [+e.target.value, Date.now()]; save(); };
$("exp").onclick = () => {
  const d = new Date().toISOString().slice(0, 10); file(JSON.stringify(S), `polska-progres-${d}.json`, "application/json");
  if (PHONE) return; // чекаємо, куди людина збереже
  write("polska-backup", Date.now()); $("bk").textContent = `Копія у файлі polska-progres-${d}.json, папка «Завантаження».`;
};
$("imp").previousElementSibling.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("imp").click(); } };
$("imp").onchange = async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  const c = clean(parse(await f.text().catch(() => ""))), n = Object.keys(c.items).length + Object.keys(c.own).length + Object.keys(c.desc).length + Object.keys(c.log).length;
  if (!n) return void ($("bk").textContent = "У цьому файлі немає прогресу. Вибери файл polska-progres-….json.");
  S = merge(S, c); syncOwn(); save(); progress(); $("bk").textContent = `Прогрес відновлено: ${nWords(Object.keys(c.items).length)} з файлу. Те, що вже було тут, лишилося.`;
};
function backupHint() {
  const t = +read("polska-backup") || 0, days = Math.floor((Date.now() - t) / DAY), any = Object.keys(S.items).length > 20;
  $("bk").textContent = !any ? "" : !t ? "Копії ще не було." : days ? `Остання копія ${pl3(days, "день", "дні", "днів")} тому.` : "Остання копія сьогодні.";
}
navigator.storage?.persist?.().catch(() => {});

/* ---------- застосунок для Android: сповіщення й віджет ---------- */
function phoneUi() {
  const s = phone(), off = s.time && !s.allowed; $("remP").hidden = false; $("remW").hidden = true; $("pinB").hidden = !s.pin; $("why").textContent = "якщо зміниш телефон або видалиш застосунок";
  if (s.time) $("at2").value = s.time;
  $("remT").textContent = off || s.denied ? "Телефон не показує сповіщення від цього застосунку. Дозволь їх у налаштуваннях." : s.time ? `Щодня о ${s.time}, якщо завдання ще не зроблено.${s.time <= "20:30" ? " О 21:30 ще раз, якщо стрік під загрозою." : ""}` : "Пацєтко покличе, якщо завдання ще не зроблено. Після твого завдання мовчить.";
  $("rem").textContent = off || s.denied ? "Налаштування" : s.time ? "Вимкнути" : "Увімкнути";
}
$("rem").onclick = () => { const s = phone(); if ((s.time && !s.allowed) || s.denied) PHONE.settings(); else PHONE.remind(s.time ? "" : $("at2").value || "19:00"); phoneUi(); };
$("at2").onchange = () => { if (phone().time) PHONE.remind($("at2").value || "19:00"); phoneUi(); };
$("pin").onclick = () => PHONE.pin();
// телефон кличе ці дві, коли людина відповіла на його запит
window.phoneBack = () => { if (!$("progV").hidden) phoneUi(); };
window.phoneSaved = ok => { if (ok) { write("polska-backup", Date.now()); backupHint(); } else $("bk").textContent = "Копію не збережено."; };

/* віджет і сповіщення малює сам телефон (android/src): ми лише кажемо, який стрік, завдання й сьогоднішня витинанка */
const INKS = ["#cb0a26", "#1d3fc4", "#ef4a12", "#0a7a4a", "#6b21b8", "#ffc400", "#8a0f2e", "#00788a", "#c4107f", "#1a2560"], ink = ([seed, c]) => [seed, INKS[c.slice(3)]];
let wKey = "", wT = 0;
function widget() {
  if (!PHONE) return; const t = today(), done = done_(t) > 0, T = lastTask(), m = T ? T.mode : suggest(S), x = m === "text" && (ALLTEXTS.find(x => x.id === T?.id) || pickText(S));
  const p = {day: t, done, n: streak(), task: INFO[m][0].toLowerCase() + (x ? ` «${x.t}»` : "")}, key = JSON.stringify([p, got(t)]); if (key === wKey) return; wKey = key;
  PHONE.widget(JSON.stringify({...p, cut: done ? VYT.full(cnv(), 200, layers(t, got(t) - 1).map(ink)).toDataURL() : ""}));
}
const widgetSoon = () => { if (PHONE) { clearTimeout(wT); wT = setTimeout(widget, 500); } };

/* ---------- навігація ---------- */
const VIEWS = {home: "#start", textsV: "#texts", wordsV: "#words", progV: "#progress"};
function view(id) {
  for (const v of [...Object.keys(VIEWS), "play"]) $(v).hidden = v !== id; $("nav").hidden = id === "play"; document.body.dataset.v = id; scrollTo(0, 0);
  document.querySelector("meta[name=theme-color]").content = getComputedStyle(document.body).backgroundColor;
  if (PHONE) PHONE.bar(...getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g).slice(0, 3).map(Number));
}
function route() {
  if (sess) return;
  const h = Object.keys(VIEWS).find(k => VIEWS[k] === location.hash) || "home", same = !$(h).hidden, y = scrollY;
  view(h); if (same) scrollTo(0, y);
  $$("nav a").forEach(a => a.hash === VIEWS[h] ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  ({home, textsV: texts, wordsV: words, progV: progress})[h]();
}
addEventListener("visibilitychange", () => { if (document.hidden) { stopKeepSoft(); push(); if (PHONE) widget(); } else if (!sess && $("wordsV").hidden) { pull(); route(); } });
const stopKeepSoft = () => { const f = stopKeep; f(); stopKeep = f; };
// iOS не зменшує сторінку під клавіатуру, тому беремо видиму висоту
{ const vv = window.visualViewport; vv?.addEventListener("resize", () => { const kb = innerHeight - vv.height > 120; document.documentElement.style.setProperty("--vh", kb ? vv.height + "px" : "100dvh"); if (kb && sess) scrollTo(0, 0); }); }

const hot = window.claude?.hot;
hot?.snapshot?.(() => ({pl: $("addPl").value, ua: $("addUa").value, find: $("find").value, play: !!sess?.mode, task: read(TASK)}));
const boot = d => {
  started = true; syncOwn();
  $("addPl").value = d?.pl || ""; $("addUa").value = d?.ua || ""; $("find").value = d?.find || "";
  if (d?.task && !read(TASK)) write(TASK, d.task);
  const t = lastTask(); route();
  if (t && (inPlay() || d?.play)) resume(t); else if (inPlay()) history.replaceState(null, "");
  if (PHONE) PHONE.ready(); else if (window.claude?.use) connect(); else if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
};
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
