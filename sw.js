//taken from https://googlechrome.github.io/samples/service-worker/basic/
const PRECACHE = 'precache-v1';
const RUNTIME = 'runtime';

// A list of local resources we always want to be cached.
const PRECACHE_URLS = [
    '/',
    'mvp.php',
    'mvp.css',
    'mvp.js',
    'bilder/stars1.gif',
    'bilder/icon128.png',
    'quizzes/quiz_webprog.json',
    'quizzes/quiz_math.json',
    'quizzes/quiz_notes.json',
    'quizzes/quiz_ids.json',
    'scripts/katex/katex.min.js',
    'scripts/katex/katex.css',
    'scripts/katex/contrib/auto-render.min.js',
    'scripts/abcjs/abc-basic-min.js'
];

// The install handler takes care of precaching the resources we always need.
self.addEventListener('install', event => {
    event.waitUntil(
        async () => {
            cache = await caches.open(PRECACHE);
            console.log('Service Worker: Caching Files', cache);
            await cache.addAll(PRECACHE_URLS);
            await self.skipWaiting(); //without it service worker just doesnt work
        }
    );
});

// The activate handler should* take care of cleaning up old caches.
self.addEventListener('activate', event => {
    const currentCaches = [PRECACHE, RUNTIME];
    event.waitUntil(
        caches.keys().then(cacheNames => {
        return cacheNames.filter(cacheName => !currentCaches.includes(cacheName));
        }).then(cachesToDelete => {
        return Promise.all(cachesToDelete.map(cacheToDelete => {
            return caches.delete(cacheToDelete);
        }));
        }).then(() => self.clients.claim())
    );
});

// Changed
self.addEventListener('fetch', event => {
    if(event.request.method === "POST"){ //service worker cant cache post requests, so simply responding
        event.respondWith(
            fetch(event.request.clone()).then(response => {return response;})
        );
    } else {
    event.respondWith(
        caches.match(event.request).then(response => {
            if (response) return response;
            return fetch(event.request).then(networkResponse=>{
                return caches.open(RUNTIME).then(cache=>{
                    cache.put(event.request, networkResponse.clone());
                    return networkResponse;
                });
            });
        })
    );
    }
});
