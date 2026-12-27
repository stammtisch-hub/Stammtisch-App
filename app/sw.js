/* Stammtisch-App: Die Seite selbst bleibt auf dem Gerät, damit sie auch ohne Netz (zum Beispiel am Fischteich) aufgeht.
   Mit Netz wird immer zuerst die neueste Fassung geholt; ist das Netz weg oder zu langsam (über 4 Sekunden), kommt die gemerkte Fassung.
   Daten der Datenbank gehen nicht durch diese Datei: Sie laufen wie bisher direkt zur Datenbank. */
var NAME = "stammtisch-seite-2", FAMILIE = "stammtisch-seite-";   /* nur eigene alte Speicher aufräumen (die Testfassung hat einen eigenen) */
var SEITE = new URL("./", self.registration.scope).href;
var DATEIEN = [SEITE, "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-192.png", "icon-maskable-512.png", "badge-96.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(NAME).then(function (c) {
    return Promise.all(DATEIEN.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== NAME && k.indexOf(FAMILIE) === 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin || url.href.indexOf(SEITE) !== 0) return;
  if (url.pathname.indexOf("/medien/") >= 0) return;   /* Filme lädt der Browser selbst (in Teilen), nicht über diesen Speicher */
  var seite = req.mode === "navigate" || url.href === SEITE || url.pathname.slice(-11) === "/index.html";
  var schluessel = seite ? SEITE : req.url.split("#")[0];
  var holen = fetch(req, { cache: "no-cache" }).then(function (r) {
    if (r && r.ok) { var kopie = r.clone(); caches.open(NAME).then(function (c) { c.put(schluessel, kopie); }).catch(function () {}); }
    return r;
  });
  var gemerkt = function () { return caches.open(NAME).then(function (c) { return c.match(schluessel); }); };
  var langsam = new Promise(function (ok) {
    setTimeout(function () { gemerkt().then(function (m) { if (m) ok(m); }); }, 4000);
  });
  e.respondWith(Promise.race([
    holen.catch(function () { return gemerkt().then(function (m) { if (m) return m; throw new Error("offline"); }); }),
    langsam
  ]));
  e.waitUntil(holen.catch(function () {}));   /* auch bei langsamem Netz die neue Fassung fertig laden und merken */
});
/* Benachrichtigungen: Text kommt vom Versand-Dienst des Stammtischs (nur Termine, Mitteilungen, Erinnerungen) */
self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { text: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(String(d.titel || "Stammtisch").slice(0, 60), {
    body: String(d.text || "Es gibt Neues in der Stammtisch-App.").slice(0, 200),
    tag: String(d.tag || "stammtisch").slice(0, 60),
    icon: "icon-192.png", badge: "badge-96.png", lang: "de", renotify: true,   /* badge: einfarbiges Angler-Symbol für die Statusleiste (Android nimmt nur deckende Pixel) */
    data: { url: SEITE }
  }).then(zahlAmSymbol));
});
/* Zahl am App-Symbol (iPhone, PC): so viele Benachrichtigungen, wie gerade offen sind. Die App setzt beim Öffnen die genaue Zahl. */
function zahlAmSymbol() {
  if (!self.navigator || !self.navigator.setAppBadge) return;
  return self.registration.getNotifications().then(function (l) {
    return l.length ? self.navigator.setAppBadge(l.length) : self.navigator.clearAppBadge();
  }).catch(function () {});
}
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  zahlAmSymbol();
  var chat = e.notification.tag === "chat";   /* Chat-Nachrichten: gleich den Chat öffnen */
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (fenster) {
    for (var i = 0; i < fenster.length; i++) if (fenster[i].url.indexOf(SEITE) === 0 && "focus" in fenster[i]) {
      if (chat) try { fenster[i].postMessage({ stk: "chat" }); } catch (x) {}
      return fenster[i].focus();
    }
    return self.clients.openWindow ? self.clients.openWindow(SEITE + (chat ? "#chat" : "")) : null;
  }));
});
