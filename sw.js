/*  Service Worker — Ponto Pousada do Ouro
    Guarda o sistema no tablet para abrir instantâneo e funcionar offline.
    Para o navegador buscar uma versão nova: suba o index.html novo no GitHub
    e troque o número da versão abaixo (v1 -> v2). Nada mais precisa mudar.   */

var CACHE = 'ponto-ouro-v1';

// Instala e guarda a página principal
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.add('./').catch(function () {});
    })
  );
});

// Limpa versões antigas do cache quando trocar o número da versão
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (nomes) {
      return Promise.all(
        nomes.map(function (n) { if (n !== CACHE) return caches.delete(n); })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

// Responde do cache na hora e atualiza em segundo plano.
// Só mexe em arquivos do próprio sistema — o envio ao Google passa direto.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (cacheado) {
      var daRede = fetch(e.request).then(function (res) {
        if (res && res.status === 200) {
          var copia = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
        }
        return res;
      }).catch(function () { return cacheado; });
      return cacheado || daRede;
    })
  );
});
