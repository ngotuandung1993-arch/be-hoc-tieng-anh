// Giữ cả ứng dụng trên máy để mở được khi mất mạng.
// Mỗi lần sửa ứng dụng thì đổi số BAN, máy của bé sẽ tự lấy bản mới.
"use strict";
const BAN = "bhta-2";
const TEP = ["./", "app.webmanifest", "cai-dat.js", "icon-180.png", "icon-192.png", "icon-512.png"];
const CHU = "https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&display=swap";

// Phông chữ: thiếu thì dùng chữ của máy, không làm hỏng việc cài
async function layChu(kho) {
  const r = await fetch(CHU); if (!r.ok) return;
  const css = await r.clone().text(); await kho.put(CHU, r);
  const can = css.split("/*").filter(x => /^ (vietnamese|latin|latin-ext) \*/.test(x)).flatMap(x => x.match(/https:[^)]+/g) || []);
  await Promise.all([...new Set(can)].map(u => kho.add(u)));
}
self.addEventListener("install", e => e.waitUntil((async () => {
  const kho = await caches.open(BAN);
  await kho.addAll(TEP.map(x => new Request(x, { cache: "no-cache" })));
  await layChu(kho).catch(() => {});
  await self.skipWaiting();
})()));
// Chỉ xóa kho cũ của chính ứng dụng này: các ứng dụng khác cùng địa chỉ có kho riêng
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("bhta-") && k !== BAN) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  e.respondWith((async () => {
    const kho = await caches.open(BAN), trang = r.mode === "navigate";
    return await kho.match(trang ? "./" : r.url, { ignoreSearch: trang, ignoreVary: true }) || fetch(r);
  })());
});