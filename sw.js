// Guitarra Fácil · uso sem internet (modelo do Projeto Integrador).
// Arquivos do app: busca a versão nova primeiro e usa a guardada se estiver sem internet.
// Sons (sons/): ficam guardados depois da primeira vez que tocam.
// Bibliotecas e fontes têm versão fixa: usa a guardada.
// O cache leva a versão do app (package.json); cada app só apaga as próprias cópias antigas,
// porque os apps do projeto dividem o mesmo endereço (github.io).
const CACHE = 'guitarra-facil-0.15.0';
const APP = ['./', './index.html', './estilo.css', './base.js', './teoria.js', './formas.js', './som.js', './tocador.js', './braco.js', './exercicios.js', './biblioteca.js', './dados.js', './telas.js', './escalas.js', './tecnica.js', './playlists.js', './playlist384.js', './playlists-base.js', './treino.js', './explorar.js', './estudio.js', './ferramentas.js', './guia.js', './app.js', './comum/kit-facil.js', './comum/kit-facil.css', './comum/kit-jogo.js', './manifest.webmanifest', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/favicon-32.png', './sons/bateria/metronomo.mp3', './sons/bateria/metronomo-forte.mp3'];
const LIBS = ['cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
// As fontes ficam guardadas já na instalação (0.13.0): antes, só a partir da segunda abertura, e quem ficava sem
// internet logo depois de instalar via os títulos na fonte do sistema. O endereço é o mesmo do index.html.
const FONTES_CSS = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Mono:wght@400..700&family=Atkinson+Hyperlegible+Next:wght@400..800&family=Big+Shoulders+Display:wght@700..900&display=swap';
async function guardarFontes() {
  try {
    const c = await caches.open(CACHE), res = await fetch(FONTES_CSS, { mode: 'cors' });
    if (!res.ok) return;
    const css = await res.clone().text();
    await c.put(FONTES_CSS, res);
    // só as partes latinas (o português), não as de outros alfabetos
    const blocos = css.split('@font-face').filter(b => /U\+0000-00FF/.test(b));
    const urls = [...new Set(blocos.flatMap(b => [...b.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(m => m[1])))];
    await Promise.all(urls.map(u => fetch(u, { mode: 'cors' }).then(r => r.ok ? c.put(u, r) : null).catch(() => null)));
  } catch { /* sem internet na instalação: as fontes entram depois, na primeira vez que a página as pedir */ }
}

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(APP)).then(guardarFontes).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('guitarra-facil-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isLib = LIBS.includes(url.hostname) || (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/'));
  if (url.origin === location.origin) {
    // só responde pelo que é deste app (os outros apps do mesmo endereço têm o próprio service worker)
    const base = new URL('./', self.registration.scope).pathname;
    if (!url.pathname.startsWith(base)) return;
    if (url.pathname.startsWith(base + 'sons/')) {
      // gravações não mudam: a guardada vale; sem ela, busca e guarda
      e.respondWith(caches.match(req, { cacheName: CACHE }).then(hit => hit || fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })));
      return;
    }
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => { // confere com o servidor: nunca junta arquivo novo com antigo
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true, cacheName: CACHE }).then(r => r || caches.match('./index.html', { cacheName: CACHE }))));
  } else if (isLib) {
    e.respondWith(caches.match(req, { cacheName: CACHE, ignoreVary: true }).then(hit => (hit && hit.type !== 'opaque') ? hit : fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res;
    })));
  }
  // o resto (API do GitHub da sincronização, envio de avaliações) passa direto pela rede
});
