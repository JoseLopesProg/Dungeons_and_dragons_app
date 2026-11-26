const NOME_CACHE = "ficha-dnd-55e-v1";

const ARQUIVOS_CACHE = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.json",
  "./js/main.js",
  "./js/character.js",
  "./js/storage.js"
];

// Instala o Service Worker e salva os arquivos base no cache
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(NOME_CACHE).then((cache) => cache.addAll(ARQUIVOS_CACHE))
  );
  self.skipWaiting();
});

// Remove caches antigos quando a versão do app mudar
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(
        chaves
          .filter((chave) => chave !== NOME_CACHE)
          .map((chave) => caches.delete(chave))
      )
    )
  );
  self.clients.claim();
});

// Responde com o cache quando disponível; se não, busca na rede
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((respostaCache) => {
      if (respostaCache) {
        return respostaCache;
      }

      return fetch(event.request)
        .then((respostaRede) => {
          if (!respostaRede || respostaRede.status !== 200 || respostaRede.type !== "basic") {
            return respostaRede;
          }

          const copiaResposta = respostaRede.clone();
          caches.open(NOME_CACHE).then((cache) => {
            cache.put(event.request, copiaResposta);
          });

          return respostaRede;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});