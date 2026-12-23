// Самоперевірка даних. Запуск: node check.js
const fs = require("fs"), vm = require("vm"), path = require("path"), bad = [], files = ["data.js", "zeszyt.js", "texts.js", "pics.js", "pics-zdania.js", "core.js"], c = {console, bad, has: f => fs.existsSync(path.join(__dirname, f))};
vm.createContext(c);
try { for (const f of files) vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), c, {filename: f}); for (const f of ["vyt.js", "app.js"]) new vm.Script(fs.readFileSync(path.join(__dirname, f), "utf8"), {filename: f}); }
catch (e) { console.log("Помилка в коді, апка не відкриється:\n" + e.stack.split("\n").slice(0, 5).join("\n")); process.exit(1); }
vm.runInContext(`
const say = (ok, t) => { if (!ok) bad.push(t); }, seen = new Set();
for (const l of [...lines(WORDS), ...lines(WORDS2)]) {
  if (l[0][0] === "@") { say(l.length >= 2, "Тема без назви: " + l.join("|")); continue; }
  const w = l[0].replace(/^[~=]/, ""); say(l[0] && l[1], "Слово без перекладу: " + l.join("|")); say(!seen.has(w), "Слово двічі: " + w); seen.add(w);
}
for (const l of [...lines(CLOZE), ...lines(CLOZE2)]) { say(l.length >= 4 && l[1].includes("___"), "Вправа без ___ або без полів: " + l.join("|")); say(TOPICS.some(t => t.id === l[0]), "Невідома тема вправи: " + l[0]); }
for (const l of [...lines(SENT), ...lines(SENT2)]) say(l.length >= 3, "Речення без зайвих слів: " + l.join("|"));
for (const x of ALLTEXTS) { for (const m of x.p.join(" ").matchAll(/\\{([^}]*)\\}/g)) say(ITEMS.has("w:" + m[1].split("|")[1]), "Текст " + x.id + ": немає слова " + m[1]); for (const q of x.q) say(q.length >= 3 && new Set(q).size === q.length, "Текст " + x.id + ": питання " + q[0]); }
for (const p of PICS) { say(has(p.img), "Немає картинки " + p.img); say(PICZ[p.id], "Немає прикладів до малюнка " + p.id); for (const l of (PICZ[p.id] || "").trim().split("\\n")) say(l.split("|").length === 2, "Малюнок " + p.id + ": " + l); }
for (const i of ITEMS.values()) for (let n = 0; n < (i.kind === "gram" ? 40 : 2); n++) for (const mode of ["choice", "type"]) { const q = ask(i, 0, mode);
  say(q.answers.every(a => check(q, a) === "ok" || q.type === "choice"), "Правильну відповідь не прийнято: " + (i.pl || i.name));
  if (q.type === "choice") say(q.options.filter(o => check(q, o) === "ok").length === 1, "Не один правильний варіант: " + q.prompt + " [" + q.options.join("; ") + "]"); }
`, c);
const u = [...new Set(bad)]; console.log(u.length ? `Знайдено ${u.length}:\n` + u.slice(0, 40).join("\n") : "Усе гаразд"); process.exit(u.length ? 1 : 0);
