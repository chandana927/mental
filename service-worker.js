/* ========================================
   MINDFULSPACE AI - SERVICE WORKER
   ======================================== */

const CACHE_NAME = 'mindfulspace-v1';
const API_CACHE = 'mindfulspace-api-v1';
const ASSET_CACHE = 'mindfulspace-assets-v1';

// Assets to cache on install
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/dashboard.html',
    '/pages/mood-tracker.html',
    '/pages/journal.html',
    '/pages/resources.html',
    '/pages/community.html',
    '/pages/therapist-connect.html',
    '/assets/css/style.css',
    '/assets/css/animations.css',
    '/assets/js/main.js',
    '/assets/js/auth.js',
    '/assets/js/charts.js',
    '/assets/js/ai-suggestions.js',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css',
    'https://cdn.jsdelivr.net/npm/chart.js',
    'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs',
    'https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css'
];

// Install event - cache static assets
self.addEventListener('install', event => {
    console.log('Service Worker installing...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => self.skipWaiting())
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
    console.log('Service Worker activating...');
    
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME && 
                        cacheName !== API_CACHE && 
                        cacheName !== ASSET_CACHE) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch event - serve from cache or network
self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);
    
    // Handle different types of requests
    if (event.request.url.includes('/api/')) {
        // API requests - network first, then cache
        event.respondWith(handleAPIRequest(event.request));
    } else if (event.request.url.match(/\.(jpg|jpeg|png|gif|svg|ico)$/)) {
        // Images - cache first
        event.respondWith(handleImageRequest(event.request));
    } else if (event.request.url.match(/\.(css|js)$/)) {
        // Assets - stale while revalidate
        event.respondWith(handleAssetRequest(event.request));
    } else {
        // Pages - network first, fallback to cache
        event.respondWith(handlePageRequest(event.request));
    }
});

// Handle API requests
async function handleAPIRequest(request) {
    try {
        // Try network first
        const response = await fetch(request);
        
        // Cache successful responses
        if (response.ok) {
            const cache = await caches.open(API_CACHE);
            cache.put(request, response.clone());
        }
        
        return response;
    } catch (error) {
        // Offline - return cached response
        const cached = await caches.match(request);
        if (cached) {
            return cached;
        }
        
        // Return offline JSON response
        return new Response(
            JSON.stringify({ 
                error: 'offline', 
                message: 'You are offline. Please check your connection.' 
            }),
            {
                status: 503,
                headers: { 'Content-Type': 'application/json' }
            }
        );
    }
}

// Handle image requests
async function handleImageRequest(request) {
    const cached = await caches.match(request);
    if (cached) return cached;
    
    try {
        const response = await fetch(request);
        const cache = await caches.open(ASSET_CACHE);
        cache.put(request, response.clone());
        return response;
    } catch (error) {
        // Return placeholder image
        return new Response(
            '<svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="45" fill="#f0f0f0"/><text x="50" y="50" text-anchor="middle" dy=".3em" fill="#999">Image</text></svg>',
            { headers: { 'Content-Type': 'image/svg+xml' } }
        );
    }
}

// Handle asset requests (CSS/JS)
async function handleAssetRequest(request) {
    const cached = await caches.match(request);
    
    if (cached) {
        // Update cache in background
        fetch(request).then(response => {
            if (response.ok) {
                caches.open(ASSET_CACHE).then(cache => {
                    cache.put(request, response);
                });
            }
        }).catch(() => {});
        
        return cached;
    }
    
    try {
        const response = await fetch(request);
        const cache = await caches.open(ASSET_CACHE);
        cache.put(request, response.clone());
        return response;
    } catch (error) {
        return new Response('', { status: 404 });
    }
}

// Handle page requests
async function handlePageRequest(request) {
    try {
        const response = await fetch(request);
        
        // Cache successful responses
        if (response.ok) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, response.clone());
        }
        
        return response;
    } catch (error) {
        // Try cache
        const cached = await caches.match(request);
        if (cached) {
            return cached;
        }
        
        // Return offline page
        return caches.match('/offline.html');
    }
}

// Background sync for offline data
self.addEventListener('sync', event => {
    if (event.tag === 'sync-mood-entries') {
        event.waitUntil(syncMoodEntries());
    } else if (event.tag === 'sync-journal-entries') {
        event.waitUntil(syncJournalEntries());
    }
});

// Sync mood entries
async function syncMoodEntries() {
    const db = await openDB();
    const tx = db.transaction('moodEntries', 'readonly');
    const store = tx.objectStore('moodEntries');
    const entries = await store.getAll();
    
    for (const entry of entries) {
        if (!entry.synced) {
            try {
                await fetch('/api/mood', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(entry)
                });
                
                // Mark as synced
                const updateTx = db.transaction('moodEntries', 'readwrite');
                const updateStore = updateTx.objectStore('moodEntries');
                entry.synced = true;
                await updateStore.put(entry);
            } catch (error) {
                console.error('Failed to sync entry:', error);
            }
        }
    }
}

// Sync journal entries
async function syncJournalEntries() {
    const db = await openDB();
    const tx = db.transaction('journalEntries', 'readonly');
    const store = tx.objectStore('journalEntries');
    const entries = await store.getAll();
    
    for (const entry of entries) {
        if (!entry.synced) {
            try {
                await fetch('/api/journal', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(entry)
                });
                
                // Mark as synced
                const updateTx = db.transaction('journalEntries', 'readwrite');
                const updateStore = updateTx.objectStore('journalEntries');
                entry.synced = true;
                await updateStore.put(entry);
            } catch (error) {
                console.error('Failed to sync entry:', error);
            }
        }
    }
}

// Push notifications
self.addEventListener('push', event => {
    const data = event.data.json();
    
    const options = {
        body: data.body,
        icon: '/assets/icons/icon-192.png',
        badge: '/assets/icons/badge.png',
        vibrate: [200, 100, 200],
        data: data.data,
        actions: data.actions || [],
        requireInteraction: data.requireInteraction || false
    };
    
    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

// Notification click
self.addEventListener('notificationclick', event => {
    event.notification.close();
    
    if (event.action) {
        // Handle action buttons
        switch(event.action) {
            case 'track':
                event.waitUntil(clients.openWindow('/pages/mood-tracker.html'));
                break;
            case 'journal':
                event.waitUntil(clients.openWindow('/pages/journal.html'));
                break;
            case 'community':
                event.waitUntil(clients.openWindow('/pages/community.html'));
                break;
        }
    } else {
        // Default click - open app
        event.waitUntil(clients.openWindow('/'));
    }
});

// IndexedDB for offline storage
function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('MindfulSpaceDB', 1);
        
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
        
        request.onupgradeneeded = event => {
            const db = event.target.result;
            
            // Create stores
            if (!db.objectStoreNames.contains('moodEntries')) {
                const moodStore = db.createObjectStore('moodEntries', { keyPath: 'id' });
                moodStore.createIndex('date', 'date');
                moodStore.createIndex('synced', 'synced');
            }
            
            if (!db.objectStoreNames.contains('journalEntries')) {
                const journalStore = db.createObjectStore('journalEntries', { keyPath: 'id' });
                journalStore.createIndex('date', 'date');
                journalStore.createIndex('synced', 'synced');
            }
            
            if (!db.objectStoreNames.contains('settings')) {
                db.createObjectStore('settings', { keyPath: 'key' });
            }
        };
    });
}

// Periodically clean old caches
self.addEventListener('periodicsync', event => {
    if (event.tag === 'clean-caches') {
        event.waitUntil(cleanOldCaches());
    }
});

async function cleanOldCaches() {
    const cacheNames = await caches.keys();
    const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    
    for (const cacheName of cacheNames) {
        const cache = await caches.open(cacheName);
        const requests = await cache.keys();
        
        for (const request of requests) {
            const response = await cache.match(request);
            const date = response.headers.get('date');
            
            if (date && new Date(date).getTime() < oneWeekAgo) {
                await cache.delete(request);
            }
        }
    }
}