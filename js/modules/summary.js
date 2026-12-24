/**
 * js/modules/summary.js - Versi 3.4
 * Ringkasan, Validasi Otomatis, Asisten Pengecualian Pasal 12 (Soft Warning),
 * & Galeri Cetak Screenshot Terpisah (IndexedDB / MediaDB).
 */

function getOutsideCatalogCount() {
  return Object.values(state.catalog || {})
    .flatMap(c => c?.providers || [])
    .filter(v => v && v.status === 'Diluar Katalog').length;
}

function isExceptionAssistantActive() {
  const outsideCount = getOutsideCatalogCount();
  const catStatus = String(state.decision?.catalogue || '').toLowerCase();
  const method = String(state.decision?.method || '').toLowerCase();
  return outsideCount > 0 || catStatus.includes('pengecualian') || method.includes('pengecualian') || !!state.exceptionAssistant?.enabled;
}

function ensureExceptionState() {
  state.exceptionAssistant ??= {
    enabled: false,
    notes: {
      aspect1: '',
      aspect2: '',
      aspect3: '',
      aspect4: '',
      aspect5: ''
    }
  };
  state.exceptionAssistant.notes ??= {};
  for (let k = 1; k <= 5; k++) {
    state.exceptionAssistant.notes['aspect' + k] ??= '';
  }
  return state.exceptionAssistant;
}

function evaluatePasal12Aspects() {
  const ex = ensureExceptionState();
  const items = Array.isArray(state.items) ? state.items : [];
  const allProviders = items.flatMap(it => state.catalog?.[it.id]?.providers || []);
  const outsideProviders = allProviders.filter(v => v && v.status === 'Diluar Katalog');
  const manifestKeys = Object.keys(state.mediaManifest || {});
  const hasOutsideEvidence = outsideProviders.some(v =>
    String(v.evidence || '').trim() || String(v.priceEvidence || '').trim()
  ) || manifestKeys.some(k => k.includes('_luar_'));

  const hasCatalogCheck = allProviders.some(v =>
    String(v.name || '').trim() && v.status && v.status !== 'Belum diperiksa'
  );
  const hasVolumeSpec = items.length > 0 && items.every(it =>
    Number(it.volume) > 0 && String(state.specs?.[it.id]?.quality || it.description || '').trim()
  );
  const hasTimeLocationService = allProviders.some(v =>
    String(v.delivery || '').trim() || String(v.location || '').trim()
  );
  const hasCategoryFit = !!(String(state.decision?.catalogue || '').trim() || allProviders.some(v => String(v.fit || '').trim() && v.fit !== 'Belum dinilai'));
  const hasPriceBenchmark = outsideProviders.length > 0 && hasOutsideEvidence;

  const aspects = [
    {
      id: 'aspect1',
      label: '1. Ketersediaan barang/penyedia di Katalog Elektronik',
      autoOk: hasCatalogCheck,
      detail: hasCatalogCheck ? 'Terdeteksi riwayat screening katalog.' : 'Belum ada penyedia dengan status screening katalog.'
    },
    {
      id: 'aspect2',
      label: '2. Volume & spesifikasi teknis',
      autoOk: hasVolumeSpec,
      detail: hasVolumeSpec ? 'Volume & spesifikasi dasar terisi.' : 'Lengkapi volume & spesifikasi mutu seluruh item.'
    },
    {
      id: 'aspect3',
      label: '3. Waktu, lokasi, dan/atau layanan purna jual',
      autoOk: hasTimeLocationService,
      detail: hasTimeLocationService ? 'Informasi waktu/lokasi/layanan tercatat.' : 'Isi waktu pengiriman atau lokasi/layanan pada Lampiran 1.'
    },
    {
      id: 'aspect4',
      label: '4. Kesesuaian kategori produk',
      autoOk: hasCategoryFit,
      detail: hasCategoryFit ? 'Status kategori/kesesuaian tercatat.' : 'Tetapkan status katalog/kesesuaian kategori.'
    },
    {
      id: 'aspect5',
      label: '5. Perbandingan harga dengan luar katalog + bukti',
      autoOk: hasPriceBenchmark,
      detail: outsideProviders.length === 0
        ? 'Belum ada baris berstatus "Diluar Katalog".'
        : (hasOutsideEvidence ? `${outsideProviders.length} baris luar katalog & bukti terdeteksi.` : 'Ada "Diluar Katalog", tetapi bukti/catatan/SS luar katalog belum lengkap.')
    }
  ];

  const missingAspects = aspects.filter(a => !a.autoOk && !String(ex.notes[a.id] || '').trim());
  return {
    outsideCount: outsideProviders.length,
    aspects,
    missingAspects,
    isComplete: missingAspects.length === 0
  };
}

function setExceptionNote(aspectId, value) {
  const ex = ensureExceptionState();
  ex.notes[aspectId] = value;
  markDirty();
  renderSummary();
}

function toggleExceptionAssistant(enabled) {
  const ex = ensureExceptionState();
  ex.enabled = !!enabled;
  markDirty();
  renderSummary();
}

function renderExceptionAssistantPanel() {
  const active = isExceptionAssistantActive();
  const ex = ensureExceptionState();
  const evalData = evaluatePasal12Aspects();

  if (!active) {
    return `
      <section class="no-print rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="font-extrabold text-sm text-slate-800">Asisten Pengecualian E-Purchasing (Pasal 12 Perlem 2/2026)</h3>
          <p class="text-[11px] text-slate-600">Otomatis aktif bila ada baris <strong>Diluar Katalog</strong> di Lampiran 1 atau paket ditandai pengecualian.</p>
        </div>
        <button type="button" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer" onclick="toggleExceptionAssistant(true)">Aktifkan Manual</button>
      </section>
    `;
  }

  const badgeClass = evalData.isComplete ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white';
  const badgeText = evalData.isComplete ? '5 Aspek Terpenuhi (Soft Check)' : `Belum Lengkap (${evalData.missingAspects.length} aspek)`;

  return `
    <section class="rounded-2xl border-2 ${evalData.isComplete ? 'border-emerald-300 bg-emerald-50/50' : 'border-amber-400 bg-amber-50/70'} p-4 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="font-extrabold text-sm text-slate-900">Asisten Pengecualian E-Purchasing — Pasal 12 Perlem 2/2026</h3>
          <p class="text-[11px] text-slate-700">Mode <strong>Soft Warning</strong>: draf tetap dapat disimpan dan dicetak dengan cap/catatan <em>Belum Lengkap</em> bila masih ada aspek kurang.</p>
        </div>
        <span class="px-3 py-1 rounded-full text-xs font-extrabold ${badgeClass}">${badgeText}</span>
      </div>
      <div class="space-y-2">
        ${evalData.aspects.map(a => `
          <div class="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <strong class="text-slate-900">${esc(a.label)}</strong>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${a.autoOk ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${a.autoOk ? 'Terdeteksi Otomatis' : 'Perlu Catatan/Bukti'}</span>
            </div>
            <p class="text-[11px] text-slate-600">${esc(a.detail)}</p>
            <input type="text" class="no-print w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs" value="${esc(ex.notes[a.id] || '')}" onchange="setExceptionNote('${a.id}', this.value)" placeholder="Catatan justifikasi PPK / rujukan dokumen pendukung (opsional bila sudah otomatis)" />
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

function renderPrintMediaGalleryPlaceholder() {
  const keys = Object.keys(state.mediaManifest || {});
  if (!keys.length) return '';
  return `
    <section id="printMediaGallery" class="rounded-2xl border border-slate-300 p-4 space-y-3" style="break-before:page">
      <div class="flex items-center justify-between border-b border-slate-200 pb-2">
        <div>
          <h3 class="font-extrabold text-sm text-slate-900">Lampiran Bukti Screenshot per Item & Penyedia</h3>
          <p class="text-[11px] text-slate-600">Galeri terpisah saat cetak PDF/A4 agar tabel utama tidak terpecah.</p>
        </div>
        <span class="text-xs font-bold text-slate-600">${keys.length} bukti tercatat</span>
      </div>
      <div id="printMediaGalleryGrid" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${keys.map(k => {
          const m = state.mediaManifest[k] || {};
          return `
            <div class="avoid-break rounded-xl border border-slate-200 p-2.5 bg-slate-50" data-media-key="${esc(k)}">
              <div class="text-[11px] font-bold text-slate-800">${esc(m.caption || k)}</div>
              <div class="text-[10px] text-slate-500 mb-1.5">Kunci: ${esc(k)} · Tgl cek: ${esc(m.capturedAt || '-')}</div>
              <div class="text-[10px] text-slate-400 italic" data-media-slot="${esc(k)}">Memuat pratinjau IndexedDB...</div>
            </div>
          `;
        }).join('')}
      </div>
    </section>
  `;
}

async function hydratePrintMediaGallery() {
  if (!window.MediaDB) return;
  const slots = document.querySelectorAll('[data-media-slot]');
  for (const slot of slots) {
    const key = slot.getAttribute('data-media-slot');
    const rec = await window.MediaDB.get(key);
    if (rec?.dataUrl) {
      slot.outerHTML = `<img src="${rec.dataUrl}" alt="${esc(rec.caption || key)}" class="w-full max-h-56 object-contain rounded-lg border border-slate-200 bg-white" />`;
    } else {
      slot.textContent = 'Gambar belum tersedia di IndexedDB perangkat ini (impor JSON lengkap untuk memulihkan).';
    }
  }
}

function renderSummary() {
  const missing = state.items.filter(x => !x.name.trim()).length;
  const priceN = Object.values(state.catalog).flatMap(c => c?.providers || []).filter(v => Number(v.price) > 0).length;
  const grandTotal = getTotalHps();
  const outsideCount = getOutsideCatalogCount();
  const exEval = evaluatePasal12Aspects();
  const softWatermark = isExceptionAssistantActive() && !exEval.isComplete
    ? `<div class="rounded-xl border border-amber-400 bg-amber-100/80 px-3 py-2 text-xs font-bold text-amber-950">STATUS CETAK/DOKUMEN: BELUM LENGKAP — ${exEval.missingAspects.length} aspek Pengecualian E-Purchasing Pasal 12 belum terpenuhi.</div>`
    : '';

  document.getElementById('summary').innerHTML = `
    ${softWatermark}
    <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <span class="text-xs font-bold uppercase text-slate-500">Jumlah Item Paket</span>
        <strong class="block font-display text-2xl font-extrabold text-slate-900 mt-1">${state.items.length}</strong>
      </div>
      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <span class="text-xs font-bold uppercase text-slate-500">Item Tanpa Nama</span>
        <strong class="block font-display text-2xl font-extrabold ${missing ? 'text-rose-600' : 'text-emerald-600'} mt-1">${missing}</strong>
      </div>
      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <span class="text-xs font-bold uppercase text-slate-500">Sumber Harga Tercatat</span>
        <strong class="block font-display text-2xl font-extrabold text-brand-700 mt-1">${priceN}</strong>
      </div>
      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <span class="text-xs font-bold uppercase text-slate-500">Baris Diluar Katalog</span>
        <strong class="block font-display text-2xl font-extrabold ${outsideCount ? 'text-amber-600' : 'text-slate-700'} mt-1">${outsideCount}</strong>
      </div>
    </div>
    <div class="rounded-2xl border border-slate-200 p-4 space-y-1 text-xs sm:text-[13px]">
      <p class="font-bold text-slate-500 uppercase tracking-wider text-[11px]">Identitas Paket</p>
      <p class="font-display font-extrabold text-base text-slate-900">${esc(state.package.name || 'Nama paket belum diisi')}</p>
      <p class="text-slate-600">${esc(state.package.opd || 'OPD belum diisi')} · Jenis: <strong>${esc(state.package.type || '-')}</strong> · Kode: <strong>${esc(state.package.code || '-')}</strong> · Tahun: <strong>${esc(state.package.year || '-')}</strong></p>
    </div>
    <div class="overflow-x-auto rounded-2xl border border-slate-300">
      <table class="w-full text-xs border-collapse">
        <thead>
          <tr class="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
            <th class="px-3 py-2 text-center w-12 border-r border-slate-300">No.</th>
            <th class="px-3 py-2 text-left border-r border-slate-300">Uraian Item</th>
            <th class="px-3 py-2 text-center w-24 border-r border-slate-300">Volume</th>
            <th class="px-3 py-2 text-center w-24 border-r border-slate-300">Satuan</th>
            <th class="px-3 py-2 text-right w-44">Harga Acuan Ditetapkan</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200">
          ${state.items.map((x, i) => `
            <tr>
              <td class="px-3 py-2 text-center font-bold border-r border-slate-300">${i + 1}</td>
              <td class="px-3 py-2 border-r border-slate-300 font-medium">${esc(x.name || '(Belum diberi nama)')}</td>
              <td class="px-3 py-2 text-center border-r border-slate-300">${x.volume}</td>
              <td class="px-3 py-2 text-center border-r border-slate-300">${esc(x.unit)}</td>
              <td class="px-3 py-2 text-right font-bold text-emerald-900">${rupiah((Number(state.priceDecision.items[x.id]?.unitPrice) || 0) * (Number(x.volume) || 0))}</td>
            </tr>
          `).join('') || '<tr><td colspan="5" class="text-center py-4 text-slate-400">Belum ada item</td></tr>'}
          <tr class="bg-emerald-50 font-extrabold text-emerald-950 border-t-2 border-slate-300">
            <td colspan="4" class="px-3 py-2.5 text-right uppercase">Total HPS / Referensi Harga Seluruh Item</td>
            <td class="px-3 py-2.5 text-right">${rupiah(grandTotal)}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs sm:text-[13px] space-y-1.5">
      <p><strong>Status Katalog:</strong> ${esc(state.decision.catalogue || '-')}  ·  <strong>Metode:</strong> ${esc(state.decision.method || '-')}  ·  <strong>Pelaksana:</strong> ${esc(state.decision.executor || '-')}</p>
      <p><strong>Dasar Pemilihan Harga:</strong> ${esc(state.priceDecision.reason || '-')}</p>
    </div>
    ${renderExceptionAssistantPanel()}
    ${renderValidationPanel()}
  `;

  hydratePrintMediaGallery();
}

function collectValidationIssues() {
  const issues = [];
  const items = Array.isArray(state.items) ? state.items : [];
  const globalPriceReason = String(state.priceDecision?.reason || '').trim();
  items.forEach((it, idx) => {
    const no = idx + 1;
    const itemName = String(it.name || '').trim();
    if (!itemName) issues.push(`Item ${no}: nama/uraian kebutuhan belum diisi.`);
    if (!(Number(it.volume) > 0)) issues.push(`Item ${no}: volume harus lebih besar dari nol.`);
    if (!String(it.unit || '').trim()) issues.push(`Item ${no}: satuan belum diisi.`);

    const providers = state.catalog?.[it.id]?.providers || [];
    if (!providers.length) {
      issues.push(`Item ${no}: belum ada penyedia/pelaku usaha yang ditelusuri pada Lampiran 1.`);
    }
    providers.forEach((v, j) => {
      const providerName = String(v.name || '').trim();
      const product = String(v.product || '').trim();
      const providerEvidence = String(v.evidence || '').trim();
      const priceEvidence = String(v.priceEvidence || '').trim();
      if (!providerName || !providerEvidence) {
        const missing = [];
        if (!providerName) missing.push('nama penyedia');
        if (!providerEvidence) missing.push('bukti penelusuran penyedia');
        issues.push(`Item ${no}, penyedia ${j + 1}: ${missing.join(' dan ')} belum diisi.`);
      }
      const hasPrice = String(v.price ?? '').trim() !== '' && Number(v.price) > 0;
      if (hasPrice && (!priceEvidence || !providerName || !product)) {
        const missing = [];
        if (!providerName) missing.push('nama penyedia');
        if (!product) missing.push('produk/tautan/sumber');
        if (!priceEvidence) missing.push('bukti/sumber harga');
        issues.push(`Item ${no}, sumber harga ${j + 1}: belum lengkap (${missing.join(', ')}).`);
      }
      const offered = String(v.offeredSpec || '').trim();
      const fit = String(v.fit || 'Belum dinilai');
      const specNote = String(v.specNote || '').trim();
      if (!offered || fit === 'Belum dinilai' || !specNote) {
        const missing = [];
        if (!offered) missing.push('spesifikasi ditawarkan');
        if (fit === 'Belum dinilai') missing.push('status kesesuaian');
        if (!specNote) missing.push('catatan reviu');
        issues.push(`Item ${no}, penyedia ${j + 1}: reviu spesifikasi belum lengkap (${missing.join(', ')}).`);
      }
    });

    const requested = String(state.specs?.[it.id]?.quality || it.description || '').trim();
    if (!requested) issues.push(`Item ${no}: spesifikasi mutu/kualitas yang diminta belum diisi.`);

    const comparablePrices = providers.filter(v => v.comparable === 'Dapat dibandingkan' && Number(v.price) > 0);
    if (!comparablePrices.length) issues.push(`Item ${no}: belum ada sumber harga positif berstatus “Dapat dibandingkan” untuk analisis HPS.`);

    const dec = state.priceDecision?.items?.[it.id] || {};
    if (!dec.type || dec.type === 'Belum ditetapkan' || !(Number(dec.unitPrice) > 0)) {
      issues.push(`Item ${no}: jenis acuan atau harga satuan HPS belum ditetapkan.`);
    }
    if (!String(dec.rationale || '').trim() && !globalPriceReason) {
      issues.push(`Item ${no}: dasar/justifikasi pemilihan harga belum diisi pada tingkat item maupun penjelasan umum.`);
    }
  });
  if (!items.length) issues.push('Belum ada item kebutuhan pada Master Item.');
  return issues;
}

function renderValidationPanel() {
  const issues = collectValidationIssues();
  const ok = issues.length === 0;
  return `
    <section class="rounded-2xl border ${ok ? 'border-emerald-300 bg-emerald-50/60' : 'border-amber-300 bg-amber-50/60'} p-4 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="font-extrabold text-sm ${ok ? 'text-emerald-900' : 'text-amber-900'}">Validasi Otomatis Kelengkapan</h3>
          <p class="text-[11px] ${ok ? 'text-emerald-800' : 'text-amber-800'}">Pemeriksaan berdasarkan data yang diinput, bukan pengganti reviu/keputusan PPK.</p>
        </div>
        <span class="px-3 py-1 rounded-full text-xs font-extrabold ${ok ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'}">${ok ? 'Tidak ada temuan kelengkapan' : issues.length + ' hal perlu ditindaklanjuti'}</span>
      </div>
      ${ok ? '<p class="text-xs text-emerald-900">Nama item, bukti penyedia, sumber harga, reviu spesifikasi, dan dasar penetapan harga telah terisi sesuai pemeriksaan otomatis.</p>' : `<ul class="list-disc pl-5 space-y-1 text-xs text-amber-950">${issues.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`}
    </section>
  `;
}

function getProviderPackageEvaluation() {
  const groups = new Map();
  (state.items || []).forEach((it) => {
    const providers = state.catalog?.[it.id]?.providers || [];
    providers.forEach((v, providerIndex) => {
      const name = String(v.name || '').trim();
      if (!name) return;
      const key = name.replace(/\s+/g, ' ').trim().toLocaleLowerCase('id-ID');
      if (!groups.has(key)) groups.set(key, { key, name, rows: new Map() });
      const group = groups.get(key);
      const existing = group.rows.get(it.id);
      const row = { v, providerIndex };
      const quality = x => [String(x.v.fit || '') === 'Memenuhi', !!String(x.v.offeredSpec || '').trim(), !!String(x.v.evidence || '').trim(), !!String(x.v.delivery || '').trim(), !!String(x.v.location || '').trim()].filter(Boolean).length;
      if (!existing || quality(row) > quality(existing)) group.rows.set(it.id, row);
    });
  });
  return [...groups.values()].map(group => {
    const itemResults = (state.items || []).map((it, idx) => {
      const found = group.rows.get(it.id);
      if (!found) return { item: it, index: idx, found: false, status: 'Tidak tercatat', reasons: ['Penyedia belum tercatat untuk item ini'], price: 0, priceOK: false };
      const v = found.v;
      const stockText = String(v.stock || '').trim();
      const stockDigits = stockText.match(/\d[\d.,]*/);
      let stockQty = NaN;
      if (stockDigits) {
        const rawQty = stockDigits[0];
        const normalizedQty = /[.,]\d{3}$/.test(rawQty) ? rawQty.replace(/[.,]/g, '') : rawQty.replace(',', '.');
        stockQty = Number(normalizedQty);
      }
      const requiredQty = Number(it.volume) || 0;
      const reasons = [];
      if (String(v.fit || '') !== 'Memenuhi') reasons.push(v.fit === 'Memenuhi sebagian' ? 'Spesifikasi hanya memenuhi sebagian' : v.fit === 'Tidak memenuhi' ? 'Spesifikasi tidak memenuhi' : 'Kesesuaian spesifikasi belum dinilai');
      if (!String(v.offeredSpec || '').trim()) reasons.push('Spesifikasi yang ditawarkan belum diuraikan');
      if (!stockText || !Number.isFinite(stockQty)) reasons.push('Kuantitas stok belum dapat diverifikasi dengan angka');
      else if (stockQty < requiredQty) reasons.push(`Stok ${stockQty} lebih kecil dari kebutuhan ${requiredQty}`);
      if (!String(v.delivery || '').trim()) reasons.push('Waktu pemenuhan belum diisi');
      if (!String(v.location || '').trim()) reasons.push('Lokasi/kemampuan pengiriman belum diisi');
      if (!String(v.evidence || '').trim()) reasons.push('Bukti ketersediaan/penelusuran belum dicantumkan');
      const priceOK = Number(v.price) > 0 && v.comparable === 'Dapat dibandingkan' && !!String(v.priceEvidence || '').trim();
      return { item: it, index: idx, found: true, v, status: reasons.length ? 'Perlu tindak lanjut' : 'Memenuhi item', reasons, price: (Number(v.price) + Number(v.adjust || 0)) * requiredQty, priceOK };
    });
    const complete = itemResults.length > 0 && itemResults.every(x => x.status === 'Memenuhi item');
    const partial = itemResults.some(x => x.found) && !complete;
    const priceComplete = complete && itemResults.every(x => x.priceOK);
    const totalPrice = priceComplete ? itemResults.reduce((a, x) => a + x.price, 0) : null;
    return { ...group, itemResults, complete, partial, priceComplete, totalPrice };
  }).sort((a, b) => {
    if (a.complete !== b.complete) return a.complete ? -1 : 1;
    if (a.priceComplete && b.priceComplete) return a.totalPrice - b.totalPrice;
    return a.name.localeCompare(b.name, 'id');
  });
}

function setProviderEvaluation(key, value) {
  state.providerEvaluation ??= { selectedProvider: '', decisionStatus: '', ppkNote: '' };
  state.providerEvaluation[key] = value;
  markDirty();
  renderProviderEvaluation();
}

function renderProviderEvaluation() {
  const host = document.getElementById('providerEvaluationSummary');
  const choice = document.getElementById('providerEvaluationChoice');
  if (!host || !choice) return;
  const evaluations = getProviderPackageEvaluation();
  const eligible = evaluations.filter(x => x.complete);
  const oldChoice = state.providerEvaluation?.selectedProvider || '';
  choice.innerHTML = '<option value="">Belum ditetapkan</option>' + evaluations.map(x => `<option value="${esc(x.name)}" ${oldChoice.toLocaleLowerCase('id-ID') === x.key ? 'selected' : ''}>${esc(x.name)}${x.complete ? ' — memenuhi seluruh item' : ' — belum memenuhi seluruh item'}</option>`).join('');
  if (!(state.items || []).length) {
    host.innerHTML = '<div class="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">Tambahkan item pada Master Item dan data penyedia pada Lampiran 1 terlebih dahulu.</div>';
    return;
  }
  if (!evaluations.length) {
    host.innerHTML = '<div class="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">Belum ada nama penyedia yang dapat dikelompokkan. Isi nama penyedia pada Lampiran 1 untuk setiap item.</div>';
    return;
  }
  const recommended = eligible.filter(x => x.priceComplete).sort((a, b) => a.totalPrice - b.totalPrice)[0];
  host.innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div class="rounded-xl border border-slate-200 p-3"><div class="text-[11px] text-slate-500">Penyedia teridentifikasi</div><div class="text-2xl font-extrabold text-slate-900">${evaluations.length}</div></div>
      <div class="rounded-xl border border-emerald-200 bg-emerald-50 p-3"><div class="text-[11px] text-emerald-700">Memenuhi seluruh item</div><div class="text-2xl font-extrabold text-emerald-900">${eligible.length}</div></div>
      <div class="rounded-xl border border-indigo-200 bg-indigo-50 p-3"><div class="text-[11px] text-indigo-700">Harga paket lengkap dan dapat dibandingkan</div><div class="text-2xl font-extrabold text-indigo-900">${eligible.filter(x => x.priceComplete).length}</div></div>
    </div>
    ${recommended ? `<div class="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-950"><strong>Kandidat harga terendah di antara penyedia yang memenuhi seluruh item:</strong> ${esc(recommended.name)} — ${rupiah(recommended.totalPrice)}. Ini hanya hasil perbandingan harga; bukan rekomendasi penetapan pemenang atau keputusan pembelian.</div>` : '<div class="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">Belum ada penyedia yang sekaligus memenuhi seluruh item dan memiliki harga pembanding lengkap untuk seluruh item.</div>'}
  `;
}