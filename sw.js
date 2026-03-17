/**
 * STOCK PRO v18.5 - SERVICE WORKER (URGENT NOTE EDITION)
 * จัดการ Cache เพื่อรองรับระบบโน้ตแจ้งเตือนด่วนบนหน้าจอ
 */

const CACHE_NAME = 'stock-pro-v18-5-urgent-note'; // เปลี่ยนชื่อเพื่อล้าง Cache เก่า
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  'https://cdn.jsdelivr.net/npm/chart.js',
  'https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;600;800&display=swap'
];

// 1. ติดตั้งและเก็บไฟล์ UI (หน้าตาแอป) ลง Cache
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('v18.5 Urgent Note UI Cached');
      return cache.addAll(ASSETS);
    })
  );
});

// 2. จัดการดึงข้อมูล (Fetch Strategy)
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // ⚠️ สำคัญมาก: ข้อมูลจาก Google Sheets (API) ต้องดึงสดเท่านั้น!
  // ห้ามใช้ Cache เพื่อให้ "โน้ตแจ้งเตือนด่วน" แสดงยอดที่แท้จริงเสมอ
  if (url.hostname.includes('script.google.com') || url.hostname.includes('script.googleusercontent.com')) {
    event.respondWith(fetch(event.request));
    return;
  }

  // สำหรับไฟล์ระบบ (HTML/JS): ใช้ Network First (ดึงใหม่ถ้ามีเน็ต)
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

// 3. ล้าง Cache เวอร์ชันเก่าทิ้งทันทีเมื่อมีการอัปเดต
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});