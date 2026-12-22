{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const KEY = "polska-progress";
let S = fresh(), sess = null, ref = null, ready = false, timer = 0, saving = false, dirty = false;
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) S = merge(fresh(), s); } catch {}

/* ---------- збереження ---------- */
function syncOwn() {
  for (const [pl, [ua]] of Object.entries(S.own)) { if (ua) addWord(pl, ua, "own", "", false, true); else ITEMS.delete("c:" + pl); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
  dirty = true; clearTimeout(timer); timer = setTimeout(push, 1500);
}
async function push() {
  if (!ref || !ready || saving || !dirty) return;
  saving = true; dirty = false;
  try { await ref.set({json: JSON.stringify(S)}); $("store").textContent = "Прогрес збережено. Він однаковий на телефоні й комп'ютері."; }
  catch { dirty = true; $("store").textContent = "Не вдалося зберегти прогрес онлайн. Поки що він є лише в цьому браузері."; }
  saving = false; if (dirty) { clearTimeout(timer); timer = setTimeout(push, 8000); }
}
async function connect() {
  const local = "Прогрес зберігається лише в цьому браузері.";
  $("store").textContent = local;
  try {
    const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]);
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    ref = db.doc("data/users/" + id + "/progress");
    ref.onSnapshot(s => {
      if (s.exists) try { S = merge(S, JSON.parse(s.data().json)); syncOwn(); } catch {}
      if (!s.metadata?.fromCache && !ready) { ready = true; $("store").textContent = "Прогрес зберігається онлайн: на телефоні й комп'ютері він однаковий."; if (Object.keys(S.items).length || Object.keys(S.off).length) save(); }
      if (!sess) route();
    }, () => { $("store").textContent = local; });
  } catch { $("store").textContent = local; }
}

/* ---------- головна ---------- */
const INFO = {
  text: ["Прочитати текст", "Коротка історія, питання до неї і слова з неї", "Читання"],
  pic: ["Опиши малюнок", "Пишеш польською, що бачиш, і порівнюєш з прикладами", "Малюнок"],
  cards: ["Флешкартки", "Згадати слово й перевернути картку", "Флешкартки"],
  type: ["Написати переклад", "Українською дано, польською пишеш", "Переклад"],
  num: ["Числа", "Таблиця, щоб не плутати 13 і 30, потім години, дати й форми", "Числа"],
  gram: ["Граматика", "Форми, відмінки, час, твої помилки з дз", "Граматика"],
  sent: ["Скласти речення", "Переклад речень з готових слів", "Речення"],
  mix: ["Мікс", "Усього потроху в одному завданні", "Мікс"]
};
function home() {
  const t = today(), k = suggest(S), did = S.log[t] || [], y = S.log[t - 1] || [], P = pool(S), due = P.filter(i => S.items[i.id]?.[1] <= t).length;
  $("head").textContent = did.length ? "На сьогодні зроблено" : INFO[k][0];
  $("sub").textContent = did.length ? `Сьогодні: ${did.map(x => INFO[x][2].toLowerCase()).join(", ")}. Завтра буде інше завдання, а якщо хочеться ще, ось наступне: ${INFO[k][2].toLowerCase()}.`
    : (k === "text" ? `«${pickText(S).t}». ` : "") + INFO[k][1] + "." + (y.length ? ` Вчора: ${y.map(x => INFO[x][2].toLowerCase()).join(", ")}.` : "");
  $("go").textContent = did.length ? "Зробити ще" : "Почати"; $("go").onclick = () => practice(k);
  $("week").innerHTML = [6, 5, 4, 3, 2, 1, 0].map(d => { const n = (S.log[t - d] || []).length, wd = ["чт", "пт", "сб", "нд", "пн", "вт", "ср"][(t - d) % 7]; return `<div class="${n ? "on" : ""} ${d ? "" : "now"}"><i>${n || ""}</i>${wd}</div>`; }).join("");
  $("modes").innerHTML = TYPES.map(x => `<button data-m="${x}" class="${did.includes(x) ? "done" : ""}"><b>${INFO[x][0]}</b><span>${INFO[x][1]}</span></button>`).join("");
  $("per").value = S.perDay[0]; if ($("per").selectedIndex < 0) $("per").value = 15;
  const W = P.filter(i => i.kind === "word"), solid = W.filter(i => S.items[i.id]?.[0] >= SOLID).length, seen = W.filter(i => S.items[i.id]).length;
  backupHint();
  $("known").textContent = `Слів закріплено: ${solid}, у роботі: ${seen - solid}, ще не траплялися: ${W.length - seen}.` + (due ? ` Пора повторити: ${due}.` : "");
}
$("home").addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (b) practice(b.dataset.m); });
$("per").onchange = e => { S.perDay = [+e.target.value, Date.now()]; save(); home(); };
function log(k) { if (!TYPES.includes(k)) return; const t = today(); S.log[t] = uniq([...(S.log[t] || []), k]); save(); }

/* ---------- завдання ---------- */
function practice(mode) {
  if (mode === "text") return reading(pickText(S));
  if (mode === "num") return numbers();
  if (mode === "pic") return PICL.length ? picture(pickPic(S)) : empty("Малюнків поки немає.");
  const n = +$("per").value || 15, P = pool(S), of = k => P.filter(i => i.kind === k);
  if (mode === "pairs") return pairs(mixPick(S, of("word"), 30));
  if (mode === "hard") {
    const l = P.filter(i => S.items[i.id]?.[2] > 0).sort((a, b) => S.items[b.id][2] - S.items[a.id][2]).slice(0, n);
    return l.length ? start(shuffle(l), "hard") : empty("Помилок поки немає. Вони з'являться тут, коли щось не вийде.");
  }
  if (mode === "mix") { const g = Math.round(n * .3), z = Math.max(1, Math.round(n * .15)); return start(shuffle([...mixPick(S, of("word"), n - g - z), ...mixPick(S, of("gram"), g), ...mixPick(S, of("sent"), z)]), "mix"); }
  if (mode === "gram") return start(mixPick(S, of("gram").filter(i => i.topic !== "gnum"), n), mode);
  start(mixPick(S, of(mode === "gram" ? "gram" : mode === "sent" ? "sent" : "word"), mode === "sent" ? Math.ceil(n * .6) : n), mode);
}
/* ---------- числа: спершу таблиця, потім вправи ---------- */
const TEEN = [1, 2, 3, 4, 5, 6, 7, 8, 9];
function numbers() {
  sess = {}; view("play");
  const sp = w => voice(w) ? `<button class="ghost say" data-say="${esc(w)}" aria-label="Послухати ${esc(w)}">🔊</button>` : "";
  const cell = n => `<td><b>${n}</b><span lang="pl">${esc(card(n))}</span>${sp(card(n))}</td>`;
  $("play").innerHTML = `<div class="top"><button class="ghost" id="quit">Вийти</button></div>
    <h2>Числа: спершу прочитай</h2>
    <p>Зліва числа 11–19, вони закінчуються на <b lang="pl">-naście</b> (як «-надцять»). Справа десятки на <b lang="pl">-dzieści</b> або <b lang="pl">-dziesiąt</b> (як «-десят»). В одному рядку ті, що легко сплутати. Прочитай уголос кожен рядок.</p>
    <div class="tw"><table class="nums"><thead><tr><th>11–19</th><th>десятки</th></tr></thead><tbody>
    ${TEEN.map(d => `<tr>${cell(10 + d)}${cell(d === 1 ? 10 : 10 * d)}</tr>`).join("")}</tbody></table></div>
    <p class="soft">Ще: 100 <span lang="pl">sto</span>, 200 <span lang="pl">dwieście</span>, 300 <span lang="pl">trzysta</span>, 500 <span lang="pl">pięćset</span>. 25 = <span lang="pl">dwadzieścia pięć</span>, 31 = <span lang="pl">trzydzieści jeden</span>.</p>
    <h3>Після числа слово змінюється</h3>
    <ul class="soft"><li><span lang="pl">jeden kot, jedna książka</span></li><li>2, 3, 4: <span lang="pl">dwa koty, trzy książki, cztery lata</span></li><li>5 і більше, а також 12, 13, 14: <span lang="pl">pięć kotów, dwanaście książek, dwadzieścia lat</span></li><li>22, 23, 24 знову як 2–4: <span lang="pl">dwadzieścia dwa lata</span></li></ul>
    <div><button class="main" id="gonum">Прочитав(-ла), до вправ</button></div>`;
  $("play").onclick = e => { const b = e.target.closest("[data-say]"); if (b) voice(b.dataset.say)?.(); };
  $("quit").onclick = quit;
  $("gonum").onclick = () => { $("play").onclick = null; const n = +$("per").value || 15; start(mixPick(S, pool(S).filter(i => i.topic === "gnum"), n), "num"); };
}
/* ---------- опиши малюнок ---------- */
const picLines = x => (typeof PICZ !== "undefined" && PICZ[x.id] || "").trim().split("\n").filter(Boolean).map(l => l.split("|"));
const ago = t => { const d = Math.floor((Date.now() - t) / 864e5); return d ? `${d} дн. тому` : "сьогодні"; };
function picture(x) {
  sess = {pic: x.id}; view("play");
  const F = $("play"), draft = "polska-pic-" + x.id, saved = S.desc[x.id], L = picLines(x);
  F.innerHTML = `<div class="top"><button class="ghost" id="quit">Вийти</button></div>
    <h2>Опиши, що бачиш</h2><p class="soft">Напиши польською 3–6 речень: хто там, що робить, де що стоїть, яка погода. Потім порівняй з прикладами, виправ, що хочеш, і збережи ще раз.</p>
    <img class="pic" src="${esc(x.img)}" alt="Малюнок «${esc(x.t)}»">
    <div class="hints" id="hints">${x.hw.map(h => `<span data-pl="${esc(h.pl)}"><b lang="pl">${esc(h.pl)}</b> – ${esc(h.ua)}${h.isNew ? "<i>нове</i>" : ""}</span>`).join("")}</div>
    <label for="desc" class="soft">Твій опис${saved ? ` (збережено ${ago(saved[1])})` : ""}</label><textarea id="desc" lang="pl" spellcheck="false" placeholder="Na obrazku widzę…"></textarea>
    <div class="row"><button class="main" id="chk">Зберегти й порівняти</button></div>
    <p id="out" role="status"></p><div id="sample"></div>
    <div><button class="main" id="fin">Готово</button></div>`;
  const D = $("desc"); let d0 = ""; try { d0 = sessionStorage.getItem(draft) || ""; } catch {}
  D.value = d0 || saved?.[0] || "";
  const mark = () => F.querySelectorAll("#hints span").forEach(s => s.classList.toggle("used", usedHint(D.value, s.dataset.pl)));
  D.oninput = () => { mark(); try { sessionStorage.setItem(draft, D.value); } catch {} }; mark();
  const sample = () => {
    if ($("sample").innerHTML) return;
    $("sample").innerHTML = `<div class="row" style="justify-content:space-between;align-items:center"><h3>Приклади речень (${L.length})</h3><button class="ghost" id="tr" aria-pressed="false">Показати переклад</button></div>
      <p class="soft" style="margin:6px 0 10px">Так можна сказати про цей малюнок. Твій опис не мусить бути таким самим: візьми звідси слова й побудову речень. Натисни на речення, щоб побачити переклад.</p>
      <ol class="zd" id="zd">${L.map(([pl, ua]) => `<li><button><span lang="pl">${esc(pl)}</span><small hidden>${esc(ua || "")}</small></button></li>`).join("")}</ol>`;
    $("zd").onclick = e => { const b = e.target.closest("button"); if (b) b.querySelector("small").hidden ^= 1; };
    $("tr").onclick = () => { const on = $("tr").getAttribute("aria-pressed") !== "true"; $("tr").setAttribute("aria-pressed", on); $("tr").textContent = on ? "Сховати переклад" : "Показати переклад"; F.querySelectorAll("#zd small").forEach(s => s.hidden = !on); };
  };
  if (saved) sample();
  $("quit").onclick = quit;
  $("chk").onclick = () => {
    const text = D.value.trim();
    if (text.split(/\s+/).length < 4) return void ($("out").textContent = "Спочатку напиши хоча б одне-два речення.");
    S.desc[x.id] = [text, Date.now()]; save(); try { sessionStorage.removeItem(draft); } catch {}
    const used = x.hw.filter(h => usedHint(text, h.pl)).length;
    $("out").textContent = `Збережено. Підказок використано приблизно ${used} з ${x.hw.length}. Порівняй з прикладами нижче: якщо щось хочеш виправити, зміни текст і натисни «Зберегти й порівняти» ще раз.`;
    sample(); $("sample").scrollIntoView({behavior: "smooth", block: "start"});
  };
  $("fin").onclick = () => {
    const text = D.value.trim();
    if (text && text !== S.desc[x.id]?.[0]) S.desc[x.id] = [text, Date.now()];
    if (S.desc[x.id]) { S.pics[x.id] = [(S.pics[x.id]?.[0] || 0) + 1, Date.now()]; log("pic"); } else save();
    try { sessionStorage.removeItem(draft); } catch {} quit();
  };
}

function reading(x) {
  sess = {}; view("play");
  const tapped = new Set(), F = $("play");
  const html = s => esc(s).replace(/\{([^|}]+)\|([^}]+)\}/g, (_, f, w) => `<button class="gl" data-w="${w}">${f}</button>`);
  F.innerHTML = `<div class="top"><button class="ghost" id="quit">Вийти</button></div><h2 lang="pl">${x.t}</h2><p class="soft">${x.w ? x.w : "Підкреслені слова можна натиснути, щоб побачити переклад."}</p><div class="read" lang="pl" style="display:grid;gap:14px">${x.p.map(p => `<p>${html(p)}</p>`).join("")}</div><p id="tip" role="status" hidden></p>
    <h2>Питання</h2>${x.q.map(([q, ...o], i) => `<fieldset><legend lang="pl">${q}</legend><div class="opts">${shuffle(o).map(v => `<button class="opt" data-q="${i}">${v}</button>`).join("")}</div></fieldset>`).join("")}<p id="res" role="status"></p><div><button class="main" id="nx">Далі до слів з тексту</button></div>`;
  $("quit").onclick = quit; let bad = 0;
  F.querySelector(".read").onclick = e => {
    const b = e.target.closest(".gl"); if (!b) return;
    F.querySelectorAll(".gl.on").forEach(i => i.classList.remove("on")); b.classList.add("on");
    const it = ITEMS.get("w:" + b.dataset.w); tapped.add(it); $("tip").hidden = false; $("tip").textContent = `${it.pl} — ${it.ua}`;
  };
  F.querySelectorAll("fieldset").forEach(f => f.onclick = e => {
    const b = e.target.closest(".opt"); if (!b || b.disabled) return;
    const right = x.q[b.dataset.q][1]; $("tip").hidden = true;
    for (const o of f.querySelectorAll(".opt")) { o.disabled = true; if (o.textContent === right) o.classList.add("ok"); }
    if (b.textContent !== right) { b.classList.add("no"); bad++; }
    if (!F.querySelector(".opt:not(:disabled)")) $("res").textContent = `Правильно: ${x.q.length - bad} з ${x.q.length}.`;
  });
  $("nx").onclick = () => {
    S.read[x.id] = [(S.read[x.id]?.[0] || 0) + 1, Date.now()]; log("text");
    const W = textWords(x), first = shuffle([...tapped]).slice(0, 8), more = mixPick(S, W.filter(i => active(S, i) && !tapped.has(i)), 8 - first.length);
    start(shuffle([...first, ...more]), "text");
  };
}
function view(id) { for (const v of ["home", "play", "textsV", "wordsV"]) $(v).hidden = v !== id; $("nav").hidden = id === "play"; scrollTo(0, 0); }
function empty(msg) { sess = {}; view("play"); $("play").innerHTML = `<h2>Тут порожньо</h2><p>${msg}</p><div><button class="main" id="back">На головну</button></div>`; $("back").onclick = quit; }
function quit() { sess = null; push(); route(); }
function start(list, mode) {
  sess = {q: list.map(it => ({it})), n: list.length, done: 0, right: 0, bad: [], mode};
  view("play"); next();
}
const head = () => `<div class="top"><button class="ghost" id="quit">Вийти</button><span class="bar"><i style="width:${100 * sess.done / sess.n}%"></i></span><span class="soft">${sess.done} / ${sess.n}</span></div>`;
function face([h, m]) {
  const hand = (a, l, w) => `<line x2="${l * Math.sin(a)}" y2="${-l * Math.cos(a)}" stroke="var(--ink)" stroke-width="${w}" stroke-linecap="round"/>`;
  return `<svg class="face" viewBox="-60 -60 120 120" role="img" aria-label="${h}:${String(m).padStart(2, "0")}"><circle r="55" fill="var(--tint)" stroke="var(--act)" stroke-width="5"/>${[...Array(12)].map((_, i) => `<text x="${43 * Math.sin((i + 1) * Math.PI / 6)}" y="${-43 * Math.cos((i + 1) * Math.PI / 6) + 4}" text-anchor="middle" font-size="11" fill="var(--ink)">${i + 1}</text>`).join("")}${hand((h % 12 + m / 60) * Math.PI / 6, 22, 5)}${hand(m * Math.PI / 30, 32, 3)}<circle r="4" fill="var(--act)"/></svg>`;
}
let q = null, chosen = [], locked = false;
function next() {
  if (!sess.q.length) return finish();
  const {it, retry} = sess.q[0];
  if (sess.mode === "cards") return card2(it, retry);
  q = ask(it, S.items[it.id]?.[0] || 0, sess.mode === "type" ? "type" : ""); q.retry = retry; chosen = []; locked = false;
  const isNew = !S.items[it.id];
  $("play").innerHTML = head() + `<p class="soft">${q.label}${isNew ? " · нове" : retry ? " · ще раз" : ""}</p>${q.clock ? face(q.clock) : ""}<p class="q">${esc(q.prompt).replace("___", "<span aria-label='пропуск'>____</span>")}</p>${q.sub ? `<p class="soft">${esc(q.sub)}</p>` : ""}<div id="body"></div><div id="fb" role="status"></div>`;
  $("quit").onclick = quit;
  const B = $("body");
  if (q.type === "choice") {
    B.className = "opts"; B.innerHTML = q.options.map((o, i) => `<button class="opt" data-o="${i}">${esc(o)}</button>`).join("");
    B.onclick = e => { const b = e.target.closest("[data-o]"); if (b && !locked) answer(q.options[b.dataset.o], b); };
  } else if (q.type === "tiles") {
    B.innerHTML = `<div class="tiles" id="line" aria-label="Твоє речення"></div><div class="tiles" id="bank" style="margin-block:14px">${q.tiles.map((w, i) => `<button data-i="${i}">${esc(w)}</button>`).join("")}</div><div class="row"><button class="main" id="check">Перевірити</button><button class="ghost" id="dunno">Не знаю</button></div>`;
    const draw = () => { $("line").innerHTML = chosen.map((i, k) => `<button data-k="${k}">${esc(q.tiles[i])}</button>`).join(""); for (const b of $("bank").children) b.disabled = chosen.includes(+b.dataset.i); };
    $("bank").onclick = e => { const b = e.target.closest("[data-i]"); if (b && !locked) { chosen.push(+b.dataset.i); draw(); } };
    $("line").onclick = e => { const b = e.target.closest("[data-k]"); if (b && !locked) { chosen.splice(+b.dataset.k, 1); draw(); } };
    $("check").onclick = () => chosen.length && answer(chosen.map(i => q.tiles[i]).join(" "));
    $("dunno").onclick = () => answer("");
  } else {
    B.innerHTML = `<form id="tf" style="display:grid;gap:12px"><input id="ans" lang="pl" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Відповідь польською"><div class="keys">${[..."ąćęłńóśźż"].map(c => `<button type="button" data-c="${c}">${c}</button>`).join("")}</div><div class="row"><button class="main">Перевірити</button><button type="button" class="ghost" id="dunno">Не знаю</button></div></form>`;
    const a = $("ans"); a.focus({preventScroll: true});
    B.querySelector(".keys").onclick = e => { const c = e.target.dataset.c; if (c && !locked) { a.setRangeText(c, a.selectionStart, a.selectionEnd, "end"); a.focus(); } };
    $("tf").onsubmit = e => { e.preventDefault(); if (!locked && a.value.trim()) answer(a.value); };
    $("dunno").onclick = () => !locked && answer("");
  }
}
function card2(it, retry) {
  q = null; locked = false;
  const pl = variants(it.pl).join(" / "), flip = it.cog || (S.items[it.id]?.[0] || 0) >= 1, a = flip ? it.ua : pl, b = flip ? pl : it.ua, speak = voice(variants(it.pl)[0]);
  $("play").innerHTML = head() + `<p class="soft">Згадай ${flip ? "польське слово" : "переклад"}${S.items[it.id] ? retry ? " · ще раз" : "" : " · нове"}</p><button class="card" id="card"><span class="q">${esc(a)}</span><span class="soft">Натисни, щоб перевернути</span></button><div id="fb" role="status"></div>`;
  $("quit").onclick = quit; $("card").focus({preventScroll: true});
  $("card").onclick = () => {
    if (locked) return; locked = true;
    $("card").innerHTML = `<span class="soft">${esc(a)}</span><span class="q">${esc(b)}</span>`;
    $("fb").innerHTML = `<div style="display:grid;gap:12px"><div class="rate"><button class="ghost" data-r="no">Не знаю</button><button class="ghost" data-r="almost">Важко</button><button class="main" data-r="ok">Знаю</button></div><div class="row">${speak ? `<button class="ghost" id="say">Послухати</button>` : ""}<button class="ghost" id="easy">Легке, не питати</button></div></div>`;
    if (speak) $("say").onclick = speak;
    $("easy").onclick = () => { S.off[it.id] = [1, Date.now()]; save(); sess.q = sess.q.filter(x => x.it !== it); sess.done++; next(); };
    $("fb").querySelector(".rate").onclick = e => { const r = e.target.dataset.r; if (r) { settle(it, r, retry); next(); } };
    $("fb").querySelector("[data-r=ok]").focus({preventScroll: true});
  };
}
// повтор помилки в тому самому завданні не підвищує рівень
function settle(it, res, retry) {
  if (!retry) { grade(S, it.id, res); save(); if (res !== "no") sess.right++; }
  sess.q.shift();
  if (res === "no" && !sess.bad.includes(it)) sess.bad.push(it);
  if (res === "no" && (retry || 0) < 2) sess.q.splice(Math.min(3, sess.q.length), 0, {it, retry: (retry || 0) + 1}); else sess.done++;
}
function voice(t) {
  const s = window.speechSynthesis, v = s?.getVoices().find(v => v.lang.startsWith("pl"));
  if (!v) return null;
  return () => { const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = "pl-PL"; u.rate = .9; s.cancel(); s.speak(u); };
}
function answer(val, btn) {
  if (locked) return;
  const res = check(q, val), {it} = sess.q[0];
  if (res === "synonym") { $("fb").innerHTML = `<div class="fb almost"><b>Це теж правильно</b><span>Але тут потрібне інше слово, на «${esc(q.answers[0][0])}». Спробуй ще раз.</span></div>`; $("ans").select(); return; }
  locked = true;
  settle(it, res, q.retry);
  if (q.type === "choice") for (const b of $("body").children) { b.disabled = true; if (check(q, q.options[b.dataset.o]) === "ok") b.classList.add("ok"); else if (b === btn) b.classList.add("no"); }
  else { $("body").querySelectorAll("button,input").forEach(b => b.disabled = true); }
  const right = q.answers[0], title = {ok: "Правильно", almost: "Майже", no: "Правильна відповідь"}[res];
  const show = q.word || q.say || (res === "ok" && q.type === "choice") ? "" : q.full || right;
  const speak = voice(q.say || q.full || right);
  $("fb").innerHTML = `<div class="fb ${res}"><b>${title}</b>${show ? `<span>${esc(show)}</span>` : ""}${res === "almost" ? `<span class="soft">Перевір ${q.type === "tiles" ? "порядок слів" : "літери та хвостики"}: ${esc(val)}</span>` : ""}${q.note ? `<span>${esc(q.note)}</span>` : ""}<div class="row" style="margin-top:8px"><button class="main" id="nx">Далі</button>${speak ? `<button class="ghost" id="say">Послухати</button>` : ""}<button class="ghost" id="easy">Вже знаю, не питати</button></div></div>`;
  $("nx").onclick = next; $("nx").focus({preventScroll: true}); $("fb").scrollIntoView({block: "nearest"});
  if (speak) $("say").onclick = speak;
  $("easy").onclick = () => { const had = sess.q.length; S.off[it.id] = [1, Date.now()]; save(); sess.q = sess.q.filter(x => x.it !== it); if (sess.q.length < had) sess.done++; next(); };
}
function finish() {
  const {bad, mode} = sess; log(mode);
  $("play").innerHTML = `<h1>${sess.right} з ${sess.n} з першого разу</h1>${bad.length ? `<p>Це апка скоро покаже знову, вже в інших завданнях:</p><table>${bad.map(i => `<tr><td><b>${esc(i.pl || i.name)}</b></td><td style="width:50%;text-align:start">${esc(i.ua || "")}</td></tr>`).join("")}</table>` : "<p>Без жодної помилки.</p>"}<div class="row"><button class="main" id="back">Готово</button><button class="ghost" id="more">Ще таке саме, з іншими словами</button></div>`;
  $("more").onclick = () => practice(mode); $("back").onclick = quit; push();
}
function pairs(p) {
  const set = [];
  for (const w of shuffle(p)) if (set.length < 6 && !set.some(x => similar(x, w))) set.push(w);
  const L = shuffle(set), R = shuffle(set); let sel = null, left = set.length, miss = 0;
  sess = {}; view("play");
  $("play").innerHTML = `<div class="top"><button class="ghost" id="quit">Вийти</button></div><h2>Знайди пари</h2><div class="pairs">${L.map((w, i) => `<button class="opt" data-s="l" data-id="${esc(w.id)}">${esc(w.pl)}</button><button class="opt" data-s="r" data-id="${esc(R[i].id)}">${esc(R[i].ua)}</button>`).join("")}</div><div id="fb" role="status"></div>`;
  $("quit").onclick = quit;
  $("play").querySelector(".pairs").onclick = e => {
    const b = e.target.closest(".opt"); if (!b || b.disabled) return;
    $("play").querySelectorAll(".no").forEach(x => x.classList.remove("no"));
    if (!sel || sel.dataset.s === b.dataset.s) { sel?.setAttribute("aria-pressed", false); sel = b; b.setAttribute("aria-pressed", true); return; }
    sel.setAttribute("aria-pressed", false);
    if (sel.dataset.id === b.dataset.id) { for (const x of [sel, b]) { x.classList.add("ok"); x.disabled = true; } left--; } else { miss++; sel.classList.add("no"); b.classList.add("no"); }
    sel = null;
    if (!left) { $("fb").innerHTML = `<div class="fb ok"><b>Усі пари знайдено</b><span>Промахів: ${miss}</span><div class="row" style="margin-top:8px"><button class="main" id="nx">Ще раз</button><button class="ghost" id="back">На головну</button></div></div>`; $("nx").onclick = () => practice("pairs"); $("back").onclick = quit; $("nx").focus(); }
  };
}
addEventListener("keydown", e => { if (!$("play").hidden && q?.type === "choice" && !locked && /^[1-4]$/.test(e.key)) $("body").children[e.key - 1]?.click(); });

/* ---------- тексти ---------- */
function texts() {
  $("pics").innerHTML = PICL.map(x => `<button data-p="${x.id}"><span lang="pl">${esc(x.t)}</span><span class="soft">${S.desc[x.id] ? "є твій опис" : "новий"}</span></button>`).join("");
  $("texts").innerHTML = ALLTEXTS.map(x => `<button data-t="${x.id}"><span lang="pl">${x.t}</span><span class="soft">${S.read[x.id] ? "прочитано" : "новий"}</span></button>`).join(""); }
$("texts").onclick = e => { const b = e.target.closest("[data-t]"); if (b) reading(ALLTEXTS.find(x => x.id === b.dataset.t)); };
$("pics").onclick = e => { const b = e.target.closest("[data-p]"); if (b) picture(PICL.find(x => x.id === b.dataset.p)); };

/* ---------- слова ---------- */
function words() {
  const f = norm($("find").value), ff = fold(f), W = [...ITEMS.values()].filter(i => i.kind === "word" && (!f || fold(i.pl).includes(ff) || norm(i.ua).includes(f)));
  W.sort((a, b) => a.pl.localeCompare(b.pl, "pl"));
  $("words").innerHTML = W.length ? `<table>${W.map(i => { const on = active(S, i); return `<tr class="${on ? "" : "dim"}"><td><b lang="pl">${esc(i.pl)}</b></td><td>${esc(i.ua)}</td><td><button class="ghost" data-id="${esc(i.id)}">${i.own ? "Видалити" : on ? "Вимкнути" : "Повернути"}</button></td></tr>`; }).join("")}</table>` : `<p style="margin-top:20px">Нічого не знайдено. Це слово можна додати вище.</p>`;
}
$("words").onclick = e => {
  const id = e.target.dataset.id; if (!id) return;
  const it = ITEMS.get(id), y = scrollY;
  if (it.own) { S.own[it.pl] = ["", Date.now()]; syncOwn(); $("addMsg").textContent = `Видалено: ${it.pl}`; } else S.off[id] = [active(S, it) ? 1 : 0, Date.now()];
  save(); words(); scrollTo(0, y); [...$("words").querySelectorAll("[data-id]")].find(b => b.dataset.id === id)?.focus({preventScroll: true});
};
$("find").oninput = words;
$("addF").onsubmit = e => {
  e.preventDefault();
  const pl = $("addPl").value.trim(), ua = $("addUa").value.trim(), M = $("addMsg");
  if (!pl || !ua) return void (M.textContent = "Заповни обидва поля: слово і переклад.");
  if ([...ITEMS.values()].some(i => i.kind === "word" && norm(i.pl) === norm(pl))) return void (M.textContent = `Слово «${pl}» уже є в списку.`);
  S.own[pl] = [ua, Date.now()]; syncOwn(); save(); $("addPl").value = $("addUa").value = ""; M.textContent = `Додано: ${pl} — ${ua}`; words(); $("addPl").focus();
};

/* ---------- копія прогресу ---------- */
$("exp").onclick = () => {
  const d = new Date().toISOString().slice(0, 10), a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], {type: "application/json"})); a.download = `polska-progres-${d}.json`;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  try { localStorage.setItem("polska-backup", Date.now()); } catch {}
  $("bk").textContent = `Копію збережено у файл polska-progres-${d}.json (папка «Завантаження»).`;
};
$("imp").onchange = async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { const d = JSON.parse(await f.text()); if (!d || typeof d.items !== "object") throw 0; S = merge(S, d); syncOwn(); save(); home(); $("bk").textContent = "Прогрес відновлено з файлу й об'єднано з тим, що вже був."; }
  catch { $("bk").textContent = "Це не файл з копією прогресу цієї апки. Вибери файл polska-progres-….json."; }
};
function backupHint() {
  let t = 0; try { t = +localStorage.getItem("polska-backup") || 0; } catch {}
  const days = Math.floor((Date.now() - t) / 864e5), any = Object.keys(S.items).length > 20;
  $("bk").textContent = !any ? "" : !t ? "Копії ще не було. Варто зберегти." : days >= 14 ? `Остання копія ${days} дн. тому. Варто зберегти нову.` : `Остання копія: ${days ? days + " дн. тому" : "сьогодні"}.`;
}
navigator.storage?.persist?.().catch(() => {});

/* ---------- витинанка ---------- */
{ const ring = (n, r, w, l, c, off = 0) => [...Array(n)].map((_, i) => `<path transform="rotate(${(i + off) * 360 / n}) translate(0 ${-r})" fill="${c}" d="M0 ${l * .5}C${-w} ${l * .2} ${-w} ${-l * .45} ${-w * .35} ${-l * .5}Q0 ${-l * .36} ${w * .35} ${-l * .5}C${w} ${-l * .45} ${w} ${l * .2} 0 ${l * .5}Z"/>`).join("");
  const dots = (n, r, s, c, off = 0) => [...Array(n)].map((_, i) => { const a = (i + off) * 2 * Math.PI / n; return `<circle cx="${r * Math.sin(a)}" cy="${-r * Math.cos(a)}" r="${s}" fill="${c}"/>`; }).join("");
  $("cut").innerHTML = `<circle r="192" fill="#1c0b12"/>` + dots(32, 190, 11, "#1c0b12") + dots(32, 188, 4, "#fff") + ring(16, 142, 27, 74, "#138a4b") + ring(16, 146, 13, 46, "#8fd14f") + ring(16, 128, 19, 56, "#ffc629", .5) + ring(8, 98, 44, 88, "#fff") + ring(8, 98, 33, 70, "#ef2f6b") + ring(8, 94, 18, 46, "#ffd0dd") + ring(8, 78, 20, 60, "#1f6fd6", .5) + ring(8, 74, 9, 36, "#9fd0ff", .5) + `<circle r="50" fill="#fff"/>` + ring(12, 34, 12, 32, "#ff7a1a") + `<circle r="22" fill="#1c0b12"/>` + dots(8, 14, 3.5, "#ffc629") + `<circle r="6" fill="#ef2f6b"/>`; }

/* ---------- навігація ---------- */
function route() {
  if (sess) return;
  const h = {"#texts": "textsV", "#words": "wordsV"}[location.hash] || "home", same = !$(h).hidden, y = scrollY;
  view(h); if (same) scrollTo(0, y);
  document.querySelectorAll("nav a").forEach(a => a.toggleAttribute("aria-current", a.hash === ({textsV: "#texts", wordsV: "#words"}[h] || "#start")));
  h === "wordsV" ? words() : h === "textsV" ? texts() : h === "home" && home();
}
addEventListener("hashchange", () => { sess = null; route(); });
addEventListener("visibilitychange", () => document.hidden && push());
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({pl: $("addPl").value, ua: $("addUa").value, find: $("find").value, sess: sess?.q && {q: sess.q.map(x => [x.it.id, x.retry]), n: sess.n, done: sess.done, right: sess.right, bad: sess.bad.map(i => i.id), mode: sess.mode}}));
const boot = d => {
  syncOwn(); route();
  $("addPl").value = d?.pl || ""; $("addUa").value = d?.ua || ""; $("find").value = d?.find || "";
  if (d?.sess) { sess = {...d.sess, q: d.sess.q.map(([id, retry]) => ({it: ITEMS.get(id), retry})).filter(x => x.it), bad: d.sess.bad.map(i => ITEMS.get(i)).filter(Boolean)}; view("play"); next(); }
  else route();
  if (window.claude?.use) connect(); else $("store").textContent = "Прогрес зберігається лише в цьому браузері.";
};
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
