// Завдання, перевірка відповідей, інтервальне повторення. Без DOM, щоб можна було тестувати.
const lines = s => s.trim().split("\n").map(l => l.split("|"));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uniq = a => [...new Set(a)];

const norm = s => s.toLowerCase().replace(/[.,!?…„”"«»;:]/g, " ").replace(/[’ʼ`]/g, "'").replace(/\s+/g, " ").trim();
const fold = s => norm(s).replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function dist(a, b) {
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
    p = c;
  }
  return p[b.length];
}

const ALLTEXTS = [...TEXTS2, ...TEXTS];
const TOPICS = [], ITEMS = new Map();
const add = it => { ITEMS.set(it.id, it); return it; };
const variants = pl => pl.split(" / ");
const glosses = ua => ua.replace(/\(.*?\)/g, "").split(/[,;/]/).map(norm).filter(Boolean);
function addWord(pl, ua, topic, group, easy, own) {
  return add({id: (own ? "c:" : "w:") + pl, kind: "word", topic, pl, ua, group, easy, own, gl: glosses(ua)});
}
{ let t = "";
  for (const [a, b, c] of [...lines(WORDS), ...lines(WORDS2)]) {
    if (a[0] === "@") { t = a.slice(1); TOPICS.push({id: t, name: b, src: c, kind: "word"}); }
    else addWord(a.replace(/^[~=]/, ""), b, t, c, a[0] === "~").cog = a[0] === "=";
  }
  for (const [id, name, src] of GTOPICS) TOPICS.push({id, name, src, kind: id === "zdania" ? "sent" : "gram"});
  TOPICS.push({id: "own", name: "Мої слова", src: "Додано в апці", kind: "word"});
}
const similar = (a, b) => (a.group && a.group === b.group) || a.gl.some(g => b.gl.includes(g));

const gram = (id, topic, name, make) => add({id: "g:" + id, kind: "gram", topic, name, make});
const opts = (right, wrong, n = 3) => shuffle([right, ...shuffle(uniq(wrong).filter(w => w !== right)).slice(0, n)]);

for (const [t, s, a, w, note] of [...lines(CLOZE), ...lines(CLOZE2)]) {
  const only = s[0] === "!", text = s.replace("!", ""), ans = a.split("/");
  gram(t + ":" + text, t, text.replace("___", "…"), () => ({
    label: "Встав пропущене слово", prompt: text, answers: ans, options: opts(ans[0], w.split(",")), note, only,
    full: text.replace("___", ans[0]).replace(/ \([^)]*\)/g, "")}));
}
for (const [ua, pl, extra] of [...lines(SENT), ...lines(SENT2)]) {
  const alts = pl.split("=");
  add({id: "s:" + ua, kind: "sent", topic: "zdania", name: ua, make: () => ({
    label: "Склади речення польською", prompt: ua, answers: alts,
    tiles: shuffle([...alts[0].split(" "), ...extra.split(",")].map((w, i) => i ? w : w[0].toLowerCase() + w.slice(1)))})});
}
const ASP = lines(ASPECT);
for (const [i, p, ui, up] of ASP) gram("asp:" + i, "gasp", i + " → " + p, () => {
  const toP = Math.random() < .6, col = toP ? 1 : 0, right = toP ? p : i;
  return {label: toP ? "Утвори доконаний вид" : "Утвори недоконаний вид", prompt: (toP ? i : p), sub: `${toP ? ui : up} → ${toP ? up : ui}`,
    answers: [right], options: opts(right, ASP.filter(r => r[0] !== i).map(r => r[col])), note: `${i} (що робити?) — ${p} (що зробити?)`};
});

const WHO = ["ja", "ty", "on / ona", "my", "wy", "oni / one"];
const PAST = [["ja (чоловік)", "łem"], ["ja (жінка)", "łam"], ["ty (чоловік)", "łeś"], ["ty (жінка)", "łaś"], ["on", "ł"], ["ona", "ła"],
  ["my (чоловіки або разом)", "liśmy", 1], ["my (жінки)", "łyśmy"], ["wy (чоловіки або разом)", "liście", 1], ["wy (жінки)", "łyście"], ["oni", "li", 1], ["one", "ły"]];
for (const [v, forms, st, st2, m] of lines(VERBS)) {
  const f = forms.split(","), sie = v.endsWith(" się") ? " się" : "", ua = ITEMS.get("w:" + v).ua;
  gram("pres:" + v, "gczas", v + (m ? ", майбутній час" : ", теперішній час"), () => {
    const k = rnd(6);
    return {label: m ? "Майбутній час: постав у форму" : "Теперішній час: постав у форму", prompt: `${WHO[k]} ___`, sub: `${v} — ${ua}`,
      answers: [f[k] + sie], options: opts(f[k] + sie, f.map(x => x + sie)), note: f.map((x, i) => `${WHO[i]} ${x}${sie}`).join(", ")};
  });
  gram("past:" + v, "gczas", v + ", минулий час", () => {
    const k = rnd(PAST.length), all = PAST.map(([, e, vir]) => (vir ? st2 : st) + e + sie);
    return {label: "Минулий час: постав у форму", prompt: `${PAST[k][0]} ___`, sub: `${v} — ${ua}`, answers: [all[k]], options: opts(all[k], all)};
  });
}
const BE = ["będę", "będziesz", "będzie", "będziemy", "będziecie", "będą"];
for (const v of FUTURE) gram("fut:" + v, "gfut", "będę + " + v, () => {
  const k = rnd(6), b = v.slice(0, -1), who = k === 2 ? pick(["on", "ona"]) : k === 5 ? pick(["oni", "one"]) : WHO[k];
  const l = {on: ["ł"], ona: ["ła"], oni: ["li"], one: ["ły"]}[who] || (k < 2 ? ["ł", "ła"] : ["li", "ły"]);
  return {label: "Майбутній складений час", prompt: `${who} ___`, sub: v, answers: [`${BE[k]} ${v}`, ...l.map(x => `${BE[k]} ${b}${x}`)],
    options: opts(`${BE[k]} ${v}`, BE.map(x => `${x} ${v}`)), note: `Можна й так: ${l.map(x => `${BE[k]} ${b}${x}`).join(" / ")}`};
});

const MON = lines(MONTHS);
for (const [n, loc, gen, uL, uG] of MON) gram("mon:" + n, "gkal", `${n}: ${loc}, ${gen}`, () => {
  const other = pick(MON.filter(x => x[0] !== n));
  if (Math.random() < .5) { const bare = loc.split(" ")[1];
    return {label: "Коли? Постав місяць у форму", prompt: uL, sub: n, answers: [loc], options: opts(loc, ["w " + n, "w " + gen, other[1]]), note: `w + місцевий відмінок: ${n} → ${bare}`}; }
  const d = 2 + rnd(26);
  return {label: "Точна дата: постав місяць у форму", prompt: `${d} ___`, sub: `${d} ${uG} (${n})`, answers: [gen], options: opts(gen, [n, loc.split(" ")[1], other[2]]), note: `У датах місяць у родовому: ${n} → ${gen}`};
});

const C1 = "zero,jeden,dwa,trzy,cztery,pięć,sześć,siedem,osiem,dziewięć,dziesięć,jedenaście,dwanaście,trzynaście,czternaście,piętnaście,szesnaście,siedemnaście,osiemnaście,dziewiętnaście".split(",");
const C10 = ",,dwadzieścia,trzydzieści,czterdzieści,pięćdziesiąt,sześćdziesiąt,siedemdziesiąt,osiemdziesiąt,dziewięćdziesiąt".split(",");
const C100 = ",sto,dwieście,trzysta,czterysta,pięćset,sześćset,siedemset,osiemset,dziewięćset".split(",");
const card = n => n >= 100 ? (C100[n / 100 | 0] + (n % 100 ? " " + card(n % 100) : "")) : n < 20 ? C1[n] : C10[n / 10 | 0] + (n % 10 ? " " + C1[n % 10] : "");
const O1 = ",pierwszy,drugi,trzeci,czwarty,piąty,szósty,siódmy,ósmy,dziewiąty,dziesiąty,jedenasty,dwunasty,trzynasty,czternasty,piętnasty,szesnasty,siedemnasty,osiemnasty,dziewiętnasty".split(",");
const O10 = ",,dwudziesty,trzydziesty,czterdziesty,pięćdziesiąty,sześćdziesiąty,siedemdziesiąty,osiemdziesiąty,dziewięćdziesiąty".split(",");
const ord = n => n < 20 ? O1[n] : O10[n / 10 | 0] + (n % 10 ? " " + O1[n % 10] : "");
const inflect = (o, c) => o.split(" ").map(w => {
  const s = w.replace(/y$/, "");
  if (c === "a") return w === "drugi" ? "druga" : w.endsWith("i") ? w + "a" : s + "a";
  return s + c; // ego, ej
}).join(" ");
const numItem = (id, name, gen) => gram("num:" + id, "gnum", name, () => {
  const n = gen(), near = uniq([n + 1, n - 1, n + 10, n - 10, n + 100].filter(x => x > 0 && x < 1000 && x !== n));
  return {label: "Напиши число словами", prompt: String(n), answers: [card(n)], options: opts(card(n), near.map(card))};
});
numItem("teen", "Числа 11–20", () => 11 + rnd(10));
numItem("tens", "Десятки", () => 10 * (2 + rnd(8)));
numItem("mix", "Числа 21–99", () => 21 + rnd(79));
numItem("hund", "Сотні", () => 100 * (1 + rnd(9)));
const ordItem = (id, name, gen) => gram("ord:" + id, "gnum", name, () => {
  const n = gen(), f = Math.random() < .4, o = ord(n), g = x => f ? inflect(ord(x), "a") : ord(x);
  return {label: "Порядковий числівник", prompt: `${n}. ${f ? "lekcja" : "dzień"}`, sub: f ? "Która? (жіночий рід)" : "Który? (чоловічий рід)",
    answers: [g(n)], options: opts(g(n), [f ? o : inflect(o, "a"), card(n), g(n + 1), n > 1 ? g(n - 1) : g(3)])};
});
ordItem("low", "Порядкові 1–10", () => 1 + rnd(10));
ordItem("teen", "Порядкові 11–20", () => 11 + rnd(10));
ordItem("tens", "Порядкові 21–99", () => 21 + rnd(78));
gram("date", "gnum", "Дати словами", () => {
  const d = 1 + rnd(28), [n, , gen] = pick(MON), o = ord(d), r = `${inflect(o, "ego")} ${gen}`;
  return {label: "Котре сьогодні? Напиши дату словами", prompt: `Dzisiaj jest ${d} ${gen}.`, answers: [r],
    options: opts(r, [`${o} ${gen}`, `${card(d)} ${gen}`, `${inflect(o, "ego")} ${n}`]), note: "У датах порядковий числівник стоїть у родовому: pierwszego, drugiego, trzeciego…"};
});
const H = h => ord((h + 11) % 12 + 1), hA = h => inflect(H(h), "a"), hEj = h => inflect(H(h), "ej");
const clock = (id, name, min, make) => gram("clk:" + id, "gnum", name, () => {
  const h = 1 + rnd(12), t = `${h}:${min}`;
  return {label: "Która godzina?", clock: [h, +min], prompt: t, ...make(h)};
});
clock("full", "Рівна година", "00", h => ({answers: [hA(h)], options: opts(hA(h), [H(h), hEj(h), hA(h + 1)]), note: `Jest ${hA(h)}. Зустріч: o ${hEj(h)}.`}));
clock("half", "Пів на…", "30", h => ({answers: [`wpół do ${hEj(h + 1)}`], options: opts(`wpół do ${hEj(h + 1)}`, [`wpół do ${hEj(h)}`, `wpół do ${hA(h + 1)}`, `kwadrans po ${hEj(h)}`]), note: "wpół do + наступна година: 2:30 = wpół do trzeciej"}));
clock("past", "Чверть по…", "15", h => ({answers: [`kwadrans po ${hEj(h)}`], options: opts(`kwadrans po ${hEj(h)}`, [`za kwadrans ${hA(h)}`, `kwadrans po ${hA(h)}`, `kwadrans po ${hEj(h + 1)}`]), note: "po + місцевий: po ósmej"}));
clock("to", "За чверть…", "45", h => ({answers: [`za kwadrans ${hA(h + 1)}`], options: opts(`za kwadrans ${hA(h + 1)}`, [`za kwadrans ${hEj(h + 1)}`, `za kwadrans ${hA(h)}`, `kwadrans po ${hEj(h)}`]), note: "za kwadrans + називний: za kwadrans dziewiąta"}));
gram("at", "gnum", "О котрій?", () => { const h = 1 + rnd(12);
  return {label: "O której jest spotkanie?", prompt: `Spotkanie jest o ___. (${h}:00)`, answers: [hEj(h)], options: opts(hEj(h), [hA(h), H(h), hEj(h + 1)]), note: "о котрій = o + місцевий: o ósmej"}; });

/* ---------- питання ---------- */
function ask(it, box, mode) {
  if (it.kind === "sent") return {...it.make(), id: it.id, type: "tiles"};
  if (it.kind === "gram") {
    const q = it.make(), typed = !q.only && (mode === "type" || (mode !== "choice" && box >= 2));
    return {...q, id: it.id, type: typed ? "type" : "choice"};
  }
  const typed = mode === "type" || (mode !== "choice" && box >= 2), words = [...ITEMS.values()].filter(w => w.kind === "word" && w !== it && !similar(w, it));
  const same = shuffle(words.filter(w => w.topic === it.topic)), dis = [...same.slice(0, 3), ...shuffle(words).slice(0, 3)].slice(0, 3);
  const toUa = !typed && (mode === "choice" ? Math.random() < .5 : box === 0 && !it.cog), base = {id: it.id, note: `${it.pl} — ${it.ua}`, say: variants(it.pl)[0]};
  if (toUa) return {...base, type: "choice", label: "Що це означає?", prompt: it.pl, answers: [it.ua], options: opts(it.ua, dis.map(d => d.ua))};
  return {...base, type: typed ? "type" : "choice", label: typed ? "Напиши польською" : "Як це польською?", prompt: it.ua, answers: variants(it.pl), options: opts(it.pl, dis.map(d => d.pl)), word: true};
}
// "ok" | "almost" | "synonym" | "no"
function check(q, val) {
  const v = norm(val), a = q.answers.map(norm);
  if (!v) return "no";
  if (q.type === "choice") return a.includes(v) || norm(q.answers.join(" / ")) === v ? "ok" : "no";
  if (a.includes(v)) return "ok";
  if (q.type === "tiles") return a.some(x => x.split(" ").sort().join() === v.split(" ").sort().join()) ? "almost" : "no";
  if (q.word) {
    const it = ITEMS.get(q.id);
    for (const w of ITEMS.values()) if (w.kind === "word" && w !== it && similar(w, it) && variants(w.pl).map(norm).includes(v)) return "synonym";
  }
  if (a.some(x => fold(x) === fold(v))) return "almost";
  if (q.word && a.some(x => x.length > 5 && dist(x, v) === 1)) return "almost";
  return "no";
}

/* ---------- повторення ---------- */
const DAYS = [0, 1, 2, 4, 8, 16, 35, 90], SOLID = 4;
const today = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
const fresh = () => ({v: 1, items: {}, off: {}, own: {}, days: {}, news: {}, log: {}, read: {}, perDay: [15, 0]});
// items: id -> [рівень, день повторення, помилки, час]; off: id -> [0|1, час]; own: pl -> [ua | "", час]
function grade(S, id, res) {
  const t = today(), o = S.items[id], [box, due, bad] = o || [0, t, 0];
  let r;
  if (res === "ok") r = o && due > t ? [box, due, bad] : [Math.min(box + 1, 7), t + DAYS[Math.min(box + 1, 7)], Math.max(0, bad - 1)];
  else if (res === "almost") r = [Math.max(1, box), t + 1, bad];
  else r = [Math.max(0, box - 2), t, bad + 2];
  S.items[id] = [...r, Date.now()];
  S.days[t] = (S.days[t] || 0) + 1;
  if (!o) S.news[t] = (S.news[t] || 0) + 1;
}
function merge(a, b) {
  const m = fresh(), last = (x = {}, y = {}) => { const r = {...x}; for (const k in y) if (!r[k] || y[k].at(-1) > r[k].at(-1)) r[k] = y[k]; return r; };
  const max = (x = {}, y = {}) => { const r = {...x}; for (const k in y) r[k] = Math.max(r[k] || 0, y[k]); return r; };
  for (const k of ["items", "off", "own", "read"]) m[k] = last(a[k], b[k]);
  for (const k of ["days", "news"]) m[k] = max(a[k], b[k]);
  for (const s of [a.log, b.log]) for (const d in s || {}) m.log[d] = uniq([...(m.log[d] || []), ...s[d]]);
  m.perDay = (b.perDay || [15, 0])[1] > (a.perDay || [15, 0])[1] ? b.perDay : a.perDay || m.perDay;
  return m;
}
const active = (S, it) => { const o = S.off[it.id]; return o ? !o[0] : !it.easy; };
const pool = S => [...ITEMS.values()].filter(it => active(S, it));

/* ---------- щоденне завдання: слова з усіх тем упереміш ---------- */
const TYPES = ["text", "cards", "type", "gram", "sent", "mix"];
// по черзі з різних тем, щоб поруч не стояли слова з одного уроку
function spread(l) {
  const g = {}; for (const i of shuffle(l)) (g[i.topic] ??= []).push(i);
  const out = []; let q = shuffle(Object.values(g));
  while (q.length) { for (const x of q) out.push(x.pop()); q = q.filter(x => x.length); }
  return out;
}
function mixPick(S, cands, n) {
  const t = today(), due = [], nw = [], rest = [];
  for (const i of cands) { const s = S.items[i.id]; (!s ? nw : s[1] <= t ? due : rest).push(i); }
  const D = spread(due), N = spread(nw), out = D.splice(0, Math.ceil(n * .65));
  out.push(...N.splice(0, n - out.length)); out.push(...D.splice(0, n - out.length)); out.push(...spread(rest).slice(0, n - out.length));
  return shuffle(out);
}
const lastDone = (S, k) => Math.max(-1, ...Object.keys(S.log).filter(d => S.log[d].includes(k)).map(Number));
const suggest = S => TYPES.map((k, i) => [lastDone(S, k), i, k]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][2];
const textWords = x => uniq([...(OLD_KEYS[x.id] || []), ...[...x.p.join(" ").matchAll(/\{[^|}]+\|([^}]+)\}/g)].map(m => m[1])]).map(w => ITEMS.get("w:" + w)).filter(Boolean);
const pickText = S => ALLTEXTS.map((x, i) => [S.read[x.id]?.[0] || 0, S.read[x.id]?.[1] || 0, i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])[0][3];
if (typeof module !== "undefined") module.exports = {ITEMS, TOPICS, ALLTEXTS, TYPES, ask, check, grade, merge, mixPick, suggest, textWords, pickText, pool, fresh, today};
