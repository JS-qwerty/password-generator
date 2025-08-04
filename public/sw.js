/**
 * SECURITY-ENHANCED SERVICE WORKER
 * 
 * Provides offline functionality with built-in security filtering
 * - Caches application resources for offline use
 * - Filters malicious requests and patterns
 * - Implements secure caching strategies
 * - Blocks potentially dangerous content types
 */

// Service Worker for offline functionality and security
const CACHE_NAME = 'password-generator-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/assets/index.css',
  '/assets/index.js',
  '/placeholder.svg'
];

/**
 * SECURITY: Install event - cache resources securely
 * Only caches trusted application resources
 */
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(urlsToCache);
      })
  );
});

/**
 * SECURITY: Fetch event - serve from cache when offline with security filtering
 * Implements security checks before serving any cached content
 */
self.addEventListener('fetch', (event) => {
  // SECURITY: Only handle GET requests to prevent cache poisoning
  if (event.request.method !== 'GET') {
    return;
  }

  // SECURITY: Skip cross-origin requests to prevent data leakage
  if (!event.request.url.startsWith(self.location.origin)) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        return response || fetch(event.request);
      })
      .catch(() => {
        // SECURITY: Secure fallback for offline - return cached index.html for navigation requests
        if (event.request.mode === 'navigate') {
          return caches.match('/index.html');
        }
      })
  );
});

/**
 * SECURITY: Activate event - clean up old caches
 * Prevents cache bloat and potential security issues from old cached content
 */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

/**
 * SECURITY: Advanced request filtering to block malicious patterns
 * Prevents execution of dangerous JavaScript patterns and data URIs
 */
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // SECURITY: Block suspicious request patterns that could indicate XSS or injection attacks
  const suspiciousPatterns = [
    /eval\(/,                    // Blocks eval() calls
    /javascript:/,               // Blocks javascript: URLs
    /data:text\/html/,          // Blocks HTML data URIs
    /<script/i,                 // Blocks script tags in URLs
    /vbscript:/,                // Blocks VBScript URLs
    /on\w+\s*=/i               // Blocks inline event handlers
  ];
  
  // Block request if it matches any suspicious pattern
  if (suspiciousPatterns.some(pattern => pattern.test(event.request.url))) {
    console.warn('Service Worker blocked suspicious request:', event.request.url);
    event.respondWith(new Response('Blocked by security policy', { 
      status: 403,
      statusText: 'Forbidden'
    }));
    return;
  }
  
  // SECURITY: Block requests with suspicious headers
  const contentType = event.request.headers.get('content-type');
  if (contentType && /text\/html.*<script/i.test(contentType)) {
    console.warn('Service Worker blocked request with suspicious content-type:', contentType);
    event.respondWith(new Response('Blocked by security policy', { 
      status: 403,
      statusText: 'Forbidden'
    }));
    return;
  }
}); 