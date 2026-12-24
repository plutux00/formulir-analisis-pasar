/**
 * js/media-db.js - Versi 3.4 (Perbaikan Lengkap)
 * Modul IndexedDB + Kompresi Gambar Client-Side untuk Aplikasi Bantu DPP V3.4
 * Kunci komposit: item_{itemId}_{sumberType}_{slot}
 * Contoh: item_1_katalog_1, item_1_katalog_2, item_1_luar_1
 */
(function (global) {
  'use strict';

  const DB_NAME = 'dpp_media_v3';
  const DB_VERSION = 1;
  const STORE_NAME = 'screenshots';
  const MAX_WIDTH = 1280;
  const DEFAULT_QUALITY = 0.75;

  let _dbPromise = null;

  /**
   * Membuka koneksi IndexedDB (singleton promise).
   */
  function openDB() {
    if (_dbPromise) return _dbPromise;
    _dbPromise = new Promise((resolve, reject) => {
      if (!global.indexedDB) {
        return reject(new Error('Browser tidak mendukung IndexedDB.'));
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('itemId', 'itemId', { unique: false });
          store.createIndex('sumberType', 'sumberType', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('Gagal membuka IndexedDB.'));
    });
    return _dbPromise;
  }

  /**
   * Membentuk kunci komposit unik per item, tipe sumber (katalog/luar), dan slot penyedia.
   */
  function makeKey(itemId, sumberType, slot) {
    return `item_${String(itemId)}_${String(sumberType || 'katalog')}_${String(slot || 1)}`;
  }

  /**
   * Mengompresi & mengubah ukuran gambar di client (maks. lebar 1280px, WebP/JPEG).
   */
  function compressImage(fileOrBlob, maxWidth = MAX_WIDTH, quality = DEFAULT_QUALITY) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('File bukan gambar yang valid.'));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxWidth) {
            h = Math.round((h * maxWidth) / w);
            w = maxWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);

          // Gunakan WebP jika didukung browser, fallback ke JPEG
          let mime = 'image/webp';
          let dataUrl = canvas.toDataURL(mime, quality);
          if (!dataUrl.startsWith('data:image/webp')) {
            mime = 'image/jpeg';
            dataUrl = canvas.toDataURL(mime, quality);
          }

          resolve({
            dataUrl,
            mime,
            width: w,
            height: h,
            approxBytes: Math.round((dataUrl.length * 3) / 4)
          });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(fileOrBlob);
    });
  }

  /**
   * Menyimpan screenshot terkompresi beserta metadata ke IndexedDB.
   * payload: { itemId, sumberType, slot, file, capturedAt, sourceUrl, caption }
   */
  async function save(payload) {
    if (!payload || !payload.file) {
      throw new Error('File gambar tidak ditemukan.');
    }
    const db = await openDB();
    const id = payload.id || makeKey(payload.itemId, payload.sumberType, payload.slot);
    const compressed = await compressImage(payload.file);

    const record = {
      id,
      itemId: String(payload.itemId),
      sumberType: String(payload.sumberType || 'katalog'),
      slot: String(payload.slot || 1),
      dataUrl: compressed.dataUrl,
      mime: compressed.mime,
      width: compressed.width,
      height: compressed.height,
      approxBytes: compressed.approxBytes,
      capturedAt: payload.capturedAt || new Date().toISOString().slice(0, 10),
      sourceUrl: (payload.sourceUrl || '').trim(),
      caption: (payload.caption || '').trim(),
      updatedAt: Date.now()
    };

    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error || new Error('Gagal menyimpan screenshot ke IndexedDB.'));
    });
  }

  /**
   * Mengambil 1 rekaman screenshot berdasarkan ID kunci komposit.
   */
  async function get(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  /**
   * Mengambil seluruh rekaman screenshot di IndexedDB.
   */
  async function getAll() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  /**
   * Mengambil seluruh screenshot milik satu itemId tertentu.
   */
  async function getByItem(itemId) {
    const all = await getAll();
    const target = String(itemId);
    return all.filter((rec) => String(rec.itemId) === target);
  }

  /**
   * Menghapus 1 rekaman screenshot berdasarkan ID.
   */
  async function remove(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  /**
   * Menghapus seluruh rekaman screenshot di IndexedDB.
   */
  async function clear() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  /**
   * Mengekspor seluruh gambar untuk fitur JSON Lengkap.
   */
  async function exportAll() {
    return await getAll();
  }

  /**
   * Mengimpor array rekaman gambar dari file JSON Lengkap ke IndexedDB.
   */
  async function importAll(records, replace = false) {
    if (!Array.isArray(records)) return 0;
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      if (replace) store.clear();
      let count = 0;
      records.forEach((rec) => {
        if (rec && rec.id && rec.dataUrl) {
          store.put(rec);
          count++;
        }
      });
      tx.oncomplete = () => resolve(count);
      tx.onerror = () => reject(tx.error);
    });
  }

  // Ekspor ke global window.MediaDB (lengkap dengan alias agar kompatibel dengan semua modul)
  global.MediaDB = {
    makeKey,
    compressImage,
    save,
    get,
    getAll,
    getByItem,
    remove,
    clear,
    exportAll,
    importAll,
    // Alias kompatibilitas
    saveScreenshot: save,
    getScreenshot: get,
    getAllScreenshots: getAll,
    getScreenshotsByItem: getByItem,
    deleteScreenshot: remove,
    clearAllScreenshots: clear
  };
})(window);