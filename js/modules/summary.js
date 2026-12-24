function renderSummary() {
  const missing = state.items.filter(x => !x.name.trim()).length;
  const priceN = Object.values(state.catalog).flatMap(c => c?.providers || []).filter(v => Number(v.price) > 0).length;
  const grandTotal = getTotalHps();

  document.getElementById('summary').innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
      <p><strong>Status Katalog:</strong> ${esc(state.decision.catalogue || '-')} &nbsp;·&nbsp; <strong>Metode:</strong> ${esc(state.decision.method || '-')} &nbsp;·&nbsp; <strong>Pelaksana:</strong> ${esc(state.decision.executor || '-')}</p>
      <p><strong>Dasar Pemilihan Harga:</strong> ${esc(state.priceDecision.reason || '-')}</p>
    </div>
    ${renderValidationPanel()}
  `;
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
  const statusPill = x => x.complete ? '<span class="inline-flex rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-1 font-bold">Memenuhi seluruh paket</span>' : x.partial ? '<span class="inline-flex rounded-full bg-amber-100 text-amber-800 px-2.5 py-1 font-bold">Memenuhi sebagian / perlu tindak lanjut</span>' : '<span class="inline-flex rounded-full bg-slate-100 text-slate-700 px-2.5 py-1 font-bold">Belum dapat dinilai</span>';
  if (!(state.items || []).length) {
    host.innerHTML = '<div class="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">Tambahkan item pada Master Item dan data penyedia pada Lampiran 1 terlebih dahulu.</div>';
    return;
  }
  if (!evaluations.length) {
    host.innerHTML = '<div class="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">Belum ada nama penyedia yang dapat dikelompokkan. Isi nama penyedia pada Lampiran 1 untuk setiap item.</div>';
    return;
  }
  const recommended = eligible.filter(x => x.priceComplete).sort((a,b) => a.totalPrice-b.totalPrice)[0];
  host.innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div class="rounded-xl border border-slate-200 p-3"><div class="text-[11px] text-slate-500">Penyedia teridentifikasi</div><div class="text-2xl font-extrabold text-slate-900">${evaluations.length}</div></div>
      <div class="rounded-xl border border-emerald-200 bg-emerald-50 p-3"><div class="text-[11px] text-emerald-700">Memenuhi seluruh item</div><div class="text-2xl font-extrabold text-emerald-900">${eligible.length}</div></div>
      <div class="rounded-xl border border-indigo-200 bg-indigo-50 p-3"><div class="text-[11px] text-indigo-700">Harga paket lengkap dan dapat dibandingkan</div><div class="text-2xl font-extrabold text-indigo-900">${eligible.filter(x=>x.priceComplete).length}</div></div>
    </div>
    ${recommended ? `<div class="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-950"><strong>Kandidat harga terendah di antara penyedia yang memenuhi seluruh item:</strong> ${esc(recommended.name)} — ${rupiah(recommended.totalPrice)}. Ini hanya hasil perbandingan harga; bukan rekomendasi penetapan pemenang atau keputusan pembelian.</div>` : '<div class="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">Belum ada penyedia yang sekaligus memenuhi seluruh item dan memiliki harga pembanding lengkap untuk seluruh item.</div>'}
  `;
}
