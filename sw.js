const CACHE = "lsk-tools-adb57e2529ac0446";
const files = [
  "./assets/bib.svg",
  "./assets/booktabs-bench-cli.zip",
  "./assets/convert.js",
  "./assets/csv.svg",
  "./assets/desk.svg",
  "./assets/flowfield-maze-guard.png",
  "./assets/godot4-flowfield-maze-guard.zip",
  "./assets/godot4-grid-inventory-craft.zip",
  "./assets/godot4-juicy-shaders-starter.zip",
  "./assets/godot4-seeded-room-dungeon.zip",
  "./assets/grid-inventory-craft.png",
  "./assets/i18nguard-lite.zip",
  "./assets/json.svg",
  "./assets/kit-1.png",
  "./assets/kit-2.png",
  "./assets/kit-3.png",
  "./assets/kit-4.png",
  "./assets/kit-5.png",
  "./assets/kit-6.png",
  "./assets/kit-7.png",
  "./assets/kits.css",
  "./assets/mark.svg",
  "./assets/seeded-room-dungeon.png",
  "./assets/shader.js",
  "./assets/shader.svg",
  "./assets/share-bib.png",
  "./assets/share-csv.png",
  "./assets/share-home.png",
  "./assets/share-json.png",
  "./assets/share-kits.png",
  "./assets/share-shader.png",
  "./assets/share-sound.png",
  "./assets/site.js",
  "./assets/sound.js",
  "./assets/sound.svg",
  "./assets/studio.css",
  "./bibtex-cleaner-online.html",
  "./csv-to-latex-booktabs.html",
  "./godot-2d-shader-gallery.html",
  "./godot-4-starter-kits.html",
  "./index.html",
  "./indie-game-sfx-tester.html",
  "./json-i18n-checker.html",
  "./robots.txt",
  "./sitemap.xml"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(files.map(key => new Request(key, {cache:"reload"}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("lsk-tools-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  const scope = new URL(self.registration.scope);
  if (event.request.method !== "GET" || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const path = url.pathname.slice(scope.pathname.length);
  const key = "./" + (path || "index.html");
  if (files.includes(key)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(key)).then(hit => hit || fetch(event.request)));
  }
});
