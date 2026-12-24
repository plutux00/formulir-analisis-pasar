function renderPrices() {
  const el = document.getElementById('priceList');
  const decisions = document.getElementById('priceDecisionList');
  if (!state.items.length) {
    el.innerHTML = '<div class="text-center py-8 text-xs text-slate-500 border-2 border-dashed border-slate-200 rounded-2xl">Tambahkan item pada tab <strong>Master Item</strong> terlebih dahulu.</div>';
    decisions.innerHTML = '';
    updatePriceStats();
    return;
  }

  el.innerHTML = state.items.map((it, i) => {
    ensureItemData(it.id);
    let providers = state.catalog[it.id].providers || [];
    const dpaPrice = Number(it.dpaPrice) || 0;
    const jumlahAnggaran = dpaPrice * (Number(it.volume) || 0);
    return `
      <div class="avoid-break rounded-2xl border-2 border-slate-300 overflow-hidden">
        <div class="bg-slate-800 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px]">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded-md bg-emerald-500 text-slate-950 font-extrabold text-[11px]">ITEM ${i + 1}</span>
            <span class="font-bold">${esc(it.name || 'Belum diberi nama')}</span>
          </div>
          <div class="flex flex-wrap items-center gap-3 text-slate-300 text-xs">
            <span>Vol: <strong class="text-white">${it.volume} ${esc(it.unit)}</strong></span>
            <span>Harga Satuan DPA: <strong class="text-amber-300">${rupiah(dpaPrice)}</strong></span>
            <span>Jumlah Anggaran: <strong class="text-emerald-300">${rupiah(jumlahAnggaran)}</strong></span>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs border-collapse min-w-[850px]">
            <thead>
              <tr class="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                <th class="px-2.5 py-2 border-r border-slate-300 text-left w-[15%]">Nama Penyedia</th>
                <th class="px-2.5 py-2 border-r border-slate-300 text-left w-[24%]">Produk / sumber</th>
                <th class="px-2.5 py-2 border-r border-slate-300 text-left w-[10%]">Tanggal</th>
                <th class="px-2.5 py-2 border-r border-slate-300 text-right w-[10%]">Harga awal (Rp)</th>
                <th class="px-2.5 py-2 border-r border-slate-300 text-right w-[8%]">Adjust (+/-)</th>
                <th class="px-2.5 py-2 border-r border-slate-300 text-right w-[11%] bg-emerald-50">Normalisasi</th>
                <th class="px-2.5 py-2 border-r border-slate-300 text-left w-[12%]">Status pembanding</th>
                <th class="px-2.5 py-2 text-left w-[10%]">Bukti / catatan</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              ${providers.map((v, j) => {
                v.price ??= 0; v.adjust ??= 0; v.priceDate ??= ''; v.comparable ??= 'Dapat dibandingkan'; v.priceEvidence ??= '';
                const norm = (Number(v.price) || 0) + (Number(v.adjust) || 0);
                return `
                  <tr>
                    <td class="px-2.5 py-2 border-r border-slate-200 font-semibold text-slate-900">${esc(v.name || '(Belum diisi di Lampiran 1)')}</td>
                    <td class="px-2.5 py-2 border-r border-slate-200 text-slate-600">${esc(v.product || '-')}</td>
                    <td class="p-1.5 border-r border-slate-200"><input type="date" class="w-full rounded-lg border border-slate-300 px-2 py-1" value="${esc(v.priceDate)}" onchange="setProvider('${it.id}',${j},'priceDate',this.value);renderPrices()" /></td>
                    <td class="p-1.5 border-r border-slate-200 text-right"><input type="number" min="0" class="w-full text-right rounded-lg border border-slate-300 px-2 py-1" value="${v.price}" onchange="setProvider('${it.id}',${j},'price',this.value);renderPrices()" /></td>
                    <td class="p-1.5 border-r border-slate-200 text-right"><input type="number" class="w-full text-right rounded-lg border border-slate-300 px-2 py-1" value="${v.adjust}" onchange="setProvider('${it.id}',${j},'adjust',this.value);renderPrices()" /></td>
                    <td class="px-2.5 py-2 border-r border-slate-200 text-right font-bold text-emerald-900 bg-emerald-50/40">${rupiah(norm)}</td>
                    <td class="p-1.5 border-r border-slate-200"><select class="w-full rounded-lg border border-slate-300 px-1.5 py-1 bg-white" onchange="setProvider('${it.id}',${j},'comparable',this.value);renderPrices()">${opts(['Dapat dibandingkan', 'Tidak dapat dibandingkan', 'Perlu verifikasi'], v.comparable)}</select></td>
                    <td class="p-1.5"><textarea rows="2" class="w-full min-w-[180px] min-h-[56px] rounded-lg border border-slate-300 px-2 py-1 resize both overflow-auto" style="resize:both;min-width:180px;min-height:56px;max-width:520px" onchange="setProvider('${it.id}',${j},'priceEvidence',this.value)" placeholder="Ketik bukti/sumber harga/tautan">${esc(v.priceEvidence || '')}</textarea></td>
                  </tr>
                `;
              }).join('') || '<tr><td colspan="8" class="text-center py-4 text-slate-400 italic">Belum ada penyedia pada Lampiran 1. Tambahkan penyedia terlebih dahulu.</td></tr>'}
            </tbody>
          </table>
        </div>
        <div class="bg-slate-50 border-t border-slate-200 p-3">
          <div class="grid grid-cols-2 sm:grid-cols-5 gap-2" id="priceStats_${it.id}"></div>
        </div>
      </div>
    `;
  }).join('');

  decisions.innerHTML = state.items.map((it, i) => {
    let d = state.priceDecision.items[it.id] ?? (state.priceDecision.items[it.id] = { type: '', unitPrice: 0, rationale: '' });
    d.rationale ??= '';
    let total = (Number(d.unitPrice) || 0) * (Number(it.volume) || 0);
    return `
      <div class="avoid-break rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
        <div class="flex items-center gap-2 text-xs font-bold text-slate-900">
          <span class="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px]">ITEM ${i + 1}</span>
          <span>${esc(it.name || 'Belum diberi nama')}</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <div class="space-y-1">
            <label class="font-semibold text-slate-700">Jenis acuan harga</label>
            <select class="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white" onchange="setDecision('${it.id}','type',this.value)">${opts(['HPS', 'Referensi Harga', 'Belum ditetapkan'], d.type)}</select>
          </div>
          <div class="space-y-1">
            <label class="font-semibold text-slate-700">Harga satuan ditetapkan (Rp)</label>
            <input type="number" min="0" class="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white font-semibold" value="${d.unitPrice || 0}" onchange="setDecision('${it.id}','unitPrice',this.value)" />
          </div>
          <div class="space-y-1">
            <label class="font-semibold text-slate-700">Volume</label>
            <input class="w-full rounded-xl border border-slate-200 px-3 py-2 bg-slate-100 text-slate-600" value="${it.volume} ${esc(it.unit)}" disabled />
          </div>
          <div class="space-y-1">
            <label class="font-semibold text-slate-700">Jumlah harga item</label>
            <input class="w-full rounded-xl border border-emerald-200 px-3 py-2 bg-emerald-50 text-emerald-950 font-extrabold" value="${rupiah(total)}" disabled />
          </div>
          <div class="space-y-1 sm:col-span-2 lg:col-span-5">
            <label class="font-semibold text-slate-700">Dasar pemilihan harga item</label>
            <textarea rows="2" class="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white" onchange="setDecision('${it.id}','rationale',this.value)" placeholder="Jelaskan sumber yang dipilih, keterbandingan spesifikasi, penyesuaian harga, dan alasan kewajaran harga item ini.">${esc(d.rationale || '')}</textarea>
          </div>
        </div>
      </div>
    `;
  }).join('');

  updatePriceStats();
  const grand = getTotalHps();
  state.decision.packageValue = grand;
  const packageValueInput = document.querySelector('[data-bind="decision.packageValue"]');
  if (packageValueInput) packageValueInput.value = grand;
  document.getElementById('packageHpsTotal').textContent = rupiah(grand);
  updatePaguWarning();
  renderHpsSection();
}

function updatePaguWarning() {
  const pagu = Number(state.dpp?.pagu) || 0;
  const totalHps = getTotalHps();
  const banner = document.getElementById('paguWarningBanner');
  const txt = document.getElementById('paguWarningText');
  if (!banner || !txt) return;

  if (pagu > 0 && totalHps > pagu) {
    const selisih = totalHps - pagu;
    txt.textContent = `PERINGATAN: Total HPS (${rupiah(totalHps)}) melebihi Pagu Anggaran (${rupiah(pagu)}) sebesar ${rupiah(selisih)}. Harap sesuaikan volume/spesifikasi atau harga satuan!`;
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

function setDecision(id, k, v) {
  state.priceDecision.items[id] ??= { type: '', unitPrice: 0 };
  state.priceDecision.items[id][k] = (k === 'unitPrice' || k === 'pajak') ? Number(v) : v;
  markDirty();
  renderPrices();
  renderDppPreview();
  renderSummary();
}

function updatePriceStats() {
  state.items.forEach(it => {
    const el = document.getElementById(`priceStats_${it.id}`);
    if (!el) return;
    const s = getItemPriceStats(it.id);
    el.innerHTML = `
      <div class="bg-white rounded-xl border border-slate-200 px-3 py-2">
        <span class="block text-[10px] font-bold uppercase text-slate-500">Jumlah Sumber</span>
        <strong class="text-sm font-extrabold text-slate-900">${s.count}</strong>
      </div>
      <div class="bg-white rounded-xl border border-slate-200 px-3 py-2">
        <span class="block text-[10px] font-bold uppercase text-slate-500">Harga Minimal</span>
        <strong class="text-sm font-extrabold text-emerald-700">${rupiah(s.min)}</strong>
      </div>
      <div class="bg-white rounded-xl border border-slate-200 px-3 py-2">
        <span class="block text-[10px] font-bold uppercase text-slate-500">Harga Maksimal</span>
        <strong class="text-sm font-extrabold text-rose-700">${rupiah(s.max)}</strong>
      </div>
      <div class="bg-white rounded-xl border border-slate-200 px-3 py-2">
        <span class="block text-[10px] font-bold uppercase text-slate-500">Rata-rata Norm.</span>
        <strong class="text-sm font-extrabold text-brand-700">${rupiah(s.avg)}</strong>
      </div>
      <div class="bg-white rounded-xl border border-slate-200 px-3 py-2 col-span-2 sm:col-span-1">
        <span class="block text-[10px] font-bold uppercase text-slate-500">Median Norm.</span>
        <strong class="text-sm font-extrabold text-slate-900">${rupiah(s.median)}</strong>
      </div>
    `;
  });
}
