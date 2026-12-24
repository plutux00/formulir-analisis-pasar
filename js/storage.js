/**
 * js/storage.js - Versi 3.4
 * Penyimpanan localStorage + sinkronisasi manifest IndexedDB (MediaDB)
 */
let hasUnsavedChanges = false;
let autosaveTimer = null;

function setSaveStatus(label, mode = 'idle') {
  const textEl = document.getElementById('saveStatusText');
  const dotEl = document.getElementById('saveStatusDot');
  const wrap = document.getElementById('saveStatus');
  if (!textEl || !dotEl || !wrap) return;
  textEl.textContent = label;
  dotEl.className = 'w-2 h-2 rounded-full ' + (mode === 'saved' ? 'bg-emerald-500' : mode === 'saving' ? 'bg-amber-500 animate-pulse' : mode === 'error' ? 'bg-rose-500' : mode === 'dirty' ? 'bg-amber-500' : 'bg-slate-400');
  wrap.className = 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold ' + (mode === 'error' ? 'bg-rose-50 text-rose-700' : mode === 'saved' ? 'bg-emerald-50 text-emerald-700' : mode === 'dirty' || mode === 'saving' ? 'bg-amber-50 text-amber-800' : 'bg-slate-100 text-slate-600');
}

function markDirty() {
  hasUnsavedChanges = true;
  setSaveStatus('Perubahan belum disimpan', 'dirty');
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(() => saveLocal(true), 800);
}

function saveLocal(silent = false) {
  try {
    setSaveStatus('Menyimpan...', 'saving');
    const current = localStorage.getItem(STORAGE_KEY);
    if (current) {
      try {
        const parsedCurrent = JSON.parse(current);
        if (parsedCurrent && Array.isArray(parsedCurrent.items)) {
          localStorage.setItem(BACKUP_STORAGE_KEY, current);
        }
      } catch (backupErr) { /* pertahankan cadangan valid */ }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    hasUnsavedChanges = false;
    const savedAt = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setSaveStatus(`Tersimpan • ${savedAt}`, 'saved');
    if (!silent) showToast('Data berhasil tersimpan di browser ini.');
  } catch (err) {
    setSaveStatus('Gagal menyimpan', 'error');
    if (!silent) showToast('Penyimpanan gagal. Ekspor JSON (Data Saja/Ringan) sebagai cadangan atau kurangi ukuran gambar kop.', true);
  }
}

function normalizeStateData() {
  state.package ??= {};
  state.dpp ??= {};
  state.analysis ??= {};
  state.decision ??= {};
  state.items = Array.isArray(state.items) ? state.items : [];
  state.catalog = state.catalog && typeof state.catalog === 'object' ? state.catalog : {};
  state.prices = state.prices && typeof state.prices === 'object' ? state.prices : {};
  state.specs = state.specs && typeof state.specs === 'object' ? state.specs : {};
  state.priceDecision = state.priceDecision && typeof state.priceDecision === 'object' ? state.priceDecision : { reason: '', items: {} };
  state.priceDecision.items = state.priceDecision.items && typeof state.priceDecision.items === 'object' ? state.priceDecision.items : {};
  state.priceDecision.reason ??= '';
  state.specGeneral ??= { time: '', location: '' };
  state.affirmation ??= {};
  state.checks ??= {};
  state.mediaManifest = state.mediaManifest && typeof state.mediaManifest === 'object' ? state.mediaManifest : {};
  state.providerEvaluation ??= { selectedProvider: '', decisionStatus: '', ppkNote: '' };
  state.providerEvaluation.selectedProvider ??= '';
  state.providerEvaluation.decisionStatus ??= '';
  state.providerEvaluation.ppkNote ??= '';
  state.items = state.items.filter(it => it && typeof it === 'object');
  state.items.forEach(it => {
    it.id ??= uid(); it.name ??= ''; it.volume ??= 1; it.unit ??= 'unit'; it.dpaPrice ??= 0; it.description ??= '';
    state.catalog[it.id] ??= {};
    const legacyCatalog = state.catalog[it.id];
    if (!Array.isArray(legacyCatalog.providers)) {
      const migratedProviders = [];
      if (legacyCatalog.product || legacyCatalog.source || legacyCatalog.provider) {
        migratedProviders.push({
          name: legacyCatalog.provider || '', product: legacyCatalog.product || legacyCatalog.source || '',
          status: legacyCatalog.status || 'Belum diperiksa', stock: legacyCatalog.stock || '',
          delivery: legacyCatalog.delivery || '', location: legacyCatalog.location || '',
          origin: legacyCatalog.origin || 'Belum diverifikasi', tkdn: legacyCatalog.tkdn || '',
          sni: legacyCatalog.sni || '', fit: legacyCatalog.fit || 'Belum dinilai', evidence: legacyCatalog.evidence || ''
        });
      }
      (state.prices[it.id] || []).forEach(pr => migratedProviders.push({
        name: pr.source || '', product: pr.product || '', status: 'Perlu verifikasi',
        price: pr.base || 0, adjust: pr.adjust || 0, priceDate: pr.date || '',
        comparable: pr.comparable || 'Perlu verifikasi', priceEvidence: pr.evidence || ''
      }));
      legacyCatalog.providers = migratedProviders;
    }
    state.specs[it.id] ??= {};
    state.priceDecision.items[it.id] ??= { type: '', unitPrice: 0, rationale: '' };
    state.priceDecision.items[it.id].rationale ??= '';
    state.catalog[it.id].providers.forEach(v => {
      v.name ??= ''; v.product ??= ''; v.evidence ??= ''; v.price ??= 0; v.adjust ??= 0;
      v.priceEvidence ??= ''; v.offeredSpec ??= ''; v.specNote ??= ''; v.fit ??= 'Belum dinilai';
      v.comparable ??= 'Perlu verifikasi';
    });
  });
  return state;
}

function _downloadJSONPayload(payload, suffix) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (state.package.code || 'dpp-analisis-pasar-v3.4') + suffix + '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

function exportJSONLite() {
  _downloadJSONPayload(state, '-ringan');
  showToast('File JSON (Data Saja / Ringan) berhasil diekspor.');
}

async function exportJSON(includeMedia = true) {
  if (!includeMedia || !window.MediaDB) {
    return exportJSONLite();
  }
  try {
    const records = await window.MediaDB.exportAll();
    const payload = Object.assign({}, state, {
      mediaAttachment: {
        exportedAt: new Date().toISOString(),
        count: records.length,
        records
      }
    });
    _downloadJSONPayload(payload, '-lengkap');
    showToast(`File JSON lengkap (${records.length} lampiran gambar) berhasil diekspor.`);
  } catch (err) {
    exportJSONLite();
    showToast('Lampiran gambar gagal dibaca; JSON ringan tetap diekspor.', true);
  }
}

function importJSON(e) {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = async () => {
    try {
      const d = JSON.parse(r.result);
      if (!d.package || !Array.isArray(d.items)) throw Error();
      const attachedMedia = Array.isArray(d.mediaAttachment?.records) ? d.mediaAttachment.records : [];
      delete d.mediaAttachment;

      Object.keys(state).forEach(k => delete state[k]);
      Object.assign(state, d);
      normalizeStateData();
      state.package.type ??= "";
      state.items.forEach(it => { it.dpaPrice ??= 0; });
      state.dpp ??= {};
      state.dpp.kopImageDataUrl ??= "";
      state.dpp.number ??= "";
      state.dpp.nature ??= "Biasa";
      state.dpp.attachment ??= "1 (satu) gabung";

      if (attachedMedia.length && window.MediaDB) {
        await window.MediaDB.importAll(attachedMedia, false);
        attachedMedia.forEach(rec => {
          state.mediaManifest[rec.id] = {
            id: rec.id,
            itemId: rec.itemId,
            sumberType: rec.sumberType,
            slot: rec.slot,
            capturedAt: rec.capturedAt,
            caption: rec.caption,
            approxBytes: rec.approxBytes
          };
        });
      }

      renderAll();
      markDirty();
      saveLocal(true);
      showToast(attachedMedia.length
        ? `Data JSON & ${attachedMedia.length} lampiran gambar berhasil diimpor.`
        : 'Data JSON berhasil diimpor dan disimpan.');
    } catch (err) {
      showToast('File JSON tidak sesuai format formulir.', true);
    }
  };
  r.readAsText(f);
  e.target.value = '';
}

function clearAll() {
  showConfirm('Hapus seluruh data formulir dari halaman dan penyimpanan browser?', async () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(BACKUP_STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    if (window.MediaDB && typeof window.MediaDB.importAll === 'function') {
      try { await window.MediaDB.importAll([], true); } catch (e) {}
    }
    hasUnsavedChanges = false;
    location.reload();
  });
}

function initStorageListeners() {
  window.addEventListener('beforeunload', (e) => {
    if (hasUnsavedChanges) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && hasUnsavedChanges) {
      clearTimeout(autosaveTimer);
      saveLocal(true);
    }
  });
  window.addEventListener('pagehide', () => {
    if (hasUnsavedChanges) {
      clearTimeout(autosaveTimer);
      saveLocal(true);
    }
  });
}