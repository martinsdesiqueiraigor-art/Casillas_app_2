// service-worker.js — Cache offline-first do Casillas App
// Estratégia: cache-first para assets estáticos, network-first para navegação.

const CACHE_VERSION = 'casillas-v22-calc-pwa-01';
const CACHE_ASSETS = [
  './js/core/eventBus.js',
  './js/core/outboxStore.js',
  './js/core/router.js',
  './js/core/supabaseClient.js',
  './js/core/syncQueue.js',
  './js/modules/consultor/constants.js',
  './js/modules/consultor/ConsultorAgent.js',
  './js/modules/consultor/index.js',
  './js/modules/consultor/localId.js',
  './js/modules/consultor/resolver.js',
  './js/modules/consultor/resultCard.js',
  './js/modules/consultor/slotExtractor.js',
  './js/modules/consultor/telemetry.js',
  './js/modules/guia/adapter.js',
  './js/modules/guia/bancoCiclosCNC.js',
  './js/modules/guia/deepFreeze.js',
  './js/modules/guia/GuiaManager.js',
  './js/modules/guia/renderers/blocks.js',
  './js/modules/guia/conteudo2.js',
  './js/modules/guia/trajetoria.js',
  './js/modules/guia/ui/cycleView.js',
  './js/modules/guia/ui/dom.js',
  './js/modules/guia/ui/figuras.js',
  './js/modules/ui/calcKit.js',
  './js/plataforma.js',
  './js/plataforma-regras.js',
  './',
  './index.html',
  './offline.html',
  './auth.html',
  './manifest.json',
  './css/reset.css',
  './css/variables.css',
  './css/layout.css',
  './css/components.css',
  './css/modules.css',
  './css/consultor-22-local.css',
  './css/guia-header-22-local.css',
  './css/home-22-local.css',
  './css/settings-22-local.css',
  './js/app.js',
  './js/auth.js',
  './js/supabase.js',
  './js/supabase.bundle.js',
  './js/state.js',
  './js/trial.js',
  './js/utils.js',
  './js/db.js',
  './js/keyboard.js',
  './js/menu.js',
  './js/icons.js',
  './js/data/materiais.js',
  './js/data/tolerancias.js',
  './js/data/chavetas.js',
  './js/data/conicidades.js',
  './js/calc/trig.js',
  './js/calc/coni.js',
  './js/calc/poly.js',
  './js/calc/furos.js',
  './js/calc/rosca.js',
  './js/calc/tol.js',
  './js/calc/potencia.js',
  './js/calc/chaveta.js',
  './js/calc/gcode.js',
  './js/modules/trig.js',
  './js/modules/coni.js',
  './js/modules/poly.js',
  './js/modules/furos.js',
  './js/modules/rosca.js',
  './js/modules/tol.js',
  './js/modules/potencia.js',
  './js/modules/chaveta.js',
  './js/modules/conicpad.js',
  './js/modules/prog.js',
  './js/modules/guia.js',
  './js/modules/consult.js',
  './js/modules/biblioteca/index.js',
  './js/modules/biblioteca/consultorBridge.js',
  './js/modules/biblioteca/relatedActions.js',
  './js/modules/biblioteca/data.js',
  './js/modules/biblioteca/dom.js',
  './js/modules/biblioteca/routes.js',
  './js/modules/biblioteca/search.js',
  './js/modules/biblioteca/views.js',
  './js/modules/biblioteca/biblioteca.css',
  './js/modules/biblioteca/aprender/index.js',
  './js/modules/biblioteca/aprender/aprender.css',
  './js/modules/biblioteca/aprender/aula-g71.js',
  './js/modules/biblioteca/aprender/catalogo.js',
  './js/modules/biblioteca/aprender/desenho.js',
  './js/modules/biblioteca/aprender/quiz-g71.js',
  './js/modules/biblioteca/aprender/quiz.js',
  './js/modules/biblioteca/aprender/routes.js',
  './js/modules/biblioteca/aprender/trajetoria.js',
  './js/modules/mapas/dados.js',
  './js/modules/mapas/mapa.js',
  './js/modules/mapas/mapas.css',
  './js/modules/home.js',
  './js/modules/settings.js',
  './js/modules/calculadoras.js',
  './js/bottom-nav.js',
  './dados/guia_cnc.json',
  './dados/ciclos-cnc.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(CACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
        return res;
      }).catch(() => caches.match(req).then((c) => c || caches.match('./offline.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
        return res;
      });
    })
  );
});
