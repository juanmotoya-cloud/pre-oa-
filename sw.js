// Guarda o site já na primeira visita, para abrir com internet fraca.
self.addEventListener('install', e => e.waitUntil(caches.open('precoai-v7').then(c => c.addAll(['./','index.html','css/styles.css','css/icones.css','js/dados.js','js/marca.js','js/firebase.js','js/openfoodfacts.js','js/anuncios.js','js/paginas.js','js/apoio.js','js/imagens.js','js/app.js']))));
// Rede primeiro; sem internet, usa a cópia guardada.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open('precoai-v7').then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
