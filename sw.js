// Апка без інтернету. Код беремо свіжий, а якщо мережі немає або вона повільна – збережений.
// Нові файли сюди дописувати не треба: усе, що відкривалося, зберігається саме.
const C = "polska-5", CORE = ["./", "index.html", "data.js", "zeszyt.js", "texts.js", "pics.js", "pics-zdania.js", "core.js", "vyt.js", "app.js", "manifest.webmanifest", "icon-192.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("polska-") && k !== C) await caches.delete(k);
  await self.clients.claim();
  // малюнки й шрифт дотягуємо тихо, по одному
  const c = await caches.open(C), src = await (await c.match("pics.js")).text(), html = await (await c.match("index.html")).text();
  for (const u of [...src.matchAll(/img: "([^"]+)"/g)].map(m => m[1])) if (!await c.match(u)) await c.add(u).catch(() => {});
  const css = html.match(/https:\/\/fonts\.googleapis\.com[^"]+/)?.[0].replace(/&amp;/g, "&");
  if (css) try { const r = await fetch(css); await c.put(css, r.clone()); for (const u of (await r.text()).split("/*").filter(b => /^ (latin|latin-ext|cyrillic) /.test(b)).flatMap(b => b.match(/https:[^)]+/g) || [])) await c.add(u).catch(() => {}); } catch {}
})()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), own = u.origin === location.origin;
  if (e.request.method !== "GET" || !(own || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  e.respondWith((async () => {
    const c = await caches.open(C), hit = await c.match(e.request, {ignoreSearch: own});
    const net = fetch(e.request, own && e.request.mode !== "navigate" ? {cache: "no-cache"} : undefined).then(r => { if (r.ok) c.put(own ? u.origin + u.pathname : e.request, r.clone()); return r; });
    if (hit && (!own || /\/(img|icon)/.test(u.pathname))) { net.catch(() => {}); return hit; }
    if (!hit) return net;
    net.catch(() => {});
    return Promise.race([net.catch(() => hit), new Promise(r => setTimeout(r, 2500, hit))]);
  })());
});
