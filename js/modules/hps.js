function renderHpsSection() {
  const wsEl = document.getElementById('hpsWorksheetList');
  const docEl = document.getElementById('hpsPenetapanDoc');
  if (!wsEl || !docEl) return;

  if (!state.items.length) {
    wsEl.innerHTML = '<div class="text-center py-8 text-xs text-slate-500 border-2 border-dashed border-slate-200 rounded-2xl">Tambahkan item pada tab <strong>Master Item</strong> terlebih dahulu.</div>';
    docEl.innerHTML = '<div class="text-center py-8 text-xs text-slate-400 italic">Belum ada item untuk ditampilkan pada Dokumen Penetapan HPS.</div>';
    return;
  }

  wsEl.innerHTML = state.items.map((it, i) => {
    ensureItemData(it.id);
    const vol = Number(it.volume) || 0;
    const dpaPrice = Number(it.dpaPrice) || 0;
    const jumlahAnggaran = dpaPrice * vol;
    const providers = (state.catalog[it.id]?.providers || []).filter(v => v.comparable === 'Dapat dibandingkan' && Number(v.price) > 0);
    const stats = getItemPriceStats(it.id);
    const rekHargaSatuan = Number(state.priceDecision?.items?.[it.id]?.unitPrice) || 0;
    const totalRekHps = rekHargaSatuan * vol;

    const rowsHtml = providers.length
      ? providers.map(v => {
          const norm = (Number(v.price) || 0) + (Number(v.adjust) || 0);
          const label = `${v.name || 'Tanpa Nama Penyedia'}${v.product ? ` (${v.product})` : ''}`;
          return `
            <tr class="border-b border-slate-200">
              <td class="px-3.5 py-2 text-slate-800 break-words">${esc(label)}</td>
              <td class="px-3.5 py-2 text-right font-semibold text-slate-900 whitespace-nowrap">${formatDesimal(norm)}</td>
            </tr>
          `;
        }).join('')
      : `<tr><td colspan="2" class="px-3.5 py-3 text-center text-slate-400 italic">Belum ada sumber harga berstatus “Dapat dibandingkan” dengan harga &gt; 0 di Lampiran 2.</td></tr>`;

    return `
      <div class="avoid-break rounded-2xl border-2 border-slate-300 overflow-hidden bg-white shadow-xs">
        <div class="bg-slate-800 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px]">
          <div class="flex items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-md bg-violet-600 text-white font-extrabold text-[11px]">ITEM ${i + 1}</span>
            <span class="font-bold">${esc(it.name || 'Belum diberi nama')}</span>
          </div>
          <div class="flex flex-wrap items-center gap-3 text-slate-300 text-xs">
            <span>Vol: <strong class="text-white">${vol} ${esc(it.unit)}</strong></span>
            <span>Harga Satuan DPA: <strong class="text-amber-300">${rupiah(dpaPrice)}</strong></span>
            <span>Jumlah Anggaran: <strong class="text-emerald-300">${rupiah(jumlahAnggaran)}</strong></span>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs border-collapse">
            <thead>
              <tr class="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                <th class="px-3.5 py-2 text-left border-r border-slate-300">Sumber Harga (Dari Lampiran 2 — Termasuk Pajak &amp; Ongkir)</th>
                <th class="px-3.5 py-2 text-right w-48">Harga Normalisasi (Rp)</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <div class="bg-slate-50 border-t border-slate-200 p-3.5">
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <div class="bg-white rounded-xl border border-slate-200 px-3 py-2.5">
              <span class="block text-[10px] font-bold uppercase tracking-wide text-slate-500">Harga Pasar Terendah</span>
              <strong class="text-xs sm:text-sm font-extrabold text-emerald-700">${formatDesimal(stats.min)}</strong>
            </div>
            <div class="bg-white rounded-xl border border-slate-200 px-3 py-2.5">
              <span class="block text-[10px] font-bold uppercase tracking-wide text-slate-500">Harga Pasar Maksimal</span>
              <strong class="text-xs sm:text-sm font-extrabold text-rose-700">${formatDesimal(stats.max)}</strong>
            </div>
            <div class="bg-white rounded-xl border border-slate-200 px-3 py-2.5">
              <span class="block text-[10px] font-bold uppercase tracking-wide text-slate-500">Harga Pasar Rata-rata</span>
              <strong class="text-xs sm:text-sm font-extrabold text-brand-700">${formatDesimal(stats.avg)}</strong>
            </div>
            <div class="bg-white rounded-xl border border-slate-200 px-3 py-2.5">
              <span class="block text-[10px] font-bold uppercase tracking-wide text-slate-500">Nilai Tengah / Median</span>
              <strong class="text-xs sm:text-sm font-extrabold text-slate-800">${formatDesimal(stats.median)}</strong>
            </div>
            <div class="bg-violet-50 rounded-xl border border-violet-300 px-3 py-2.5">
              <span class="block text-[10px] font-bold uppercase tracking-wide text-violet-700">Rekomendasi Harga Satuan HPS</span>
              <strong class="text-xs sm:text-sm font-extrabold text-violet-950">${formatDesimal(rekHargaSatuan)}</strong>
            </div>
            <div class="bg-violet-50 rounded-xl border border-violet-300 px-3 py-2.5">
              <span class="block text-[10px] font-bold uppercase tracking-wide text-violet-700">Total Rekomendasi HPS</span>
              <strong class="text-xs sm:text-sm font-extrabold text-violet-950">${formatDesimal(totalRekHps)}</strong>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  const pkg = state.package || {};
  const dec = state.decision || {};
  const d = state.dpp || {};
  const totalHps = getTotalHps();
  const signerNameDisplay = d.signerName?.trim() || pkg.ppk || '................................';

  const kopHeaderHtml = d.kopImageDataUrl
    ? `<div class="kop-surat-print-wrapper w-full pb-3 mb-4 border-b-2 border-slate-900">
         <img src="${d.kopImageDataUrl}" alt="Kop Surat Instansi" class="w-full h-auto object-contain block mx-auto" />
       </div>`
    : '';

  const penetapanRows = state.items.map((it, idx) => {
    const vol = Number(it.volume) || 0;
    const unitPrice = Number(state.priceDecision?.items?.[it.id]?.unitPrice) || 0;
    const jumlahHarga = unitPrice * vol;
    const itemDec = state.priceDecision?.items?.[it.id] || {};
    const pajakPct = itemDec.pajak !== undefined && itemDec.pajak !== '' ? Number(itemDec.pajak) : 0;
    const ket = itemDec.keterangan || '';
    return `
      <tr>
        <td class="border border-slate-400 px-2.5 py-2 text-center">${idx + 1}</td>
        <td class="border border-slate-400 px-2.5 py-2 text-left">${esc(it.name || '-')}</td>
        <td class="border border-slate-400 px-2.5 py-2 text-center">${esc(it.unit || '-')}</td>
        <td class="border border-slate-400 px-2.5 py-2 text-right">${vol}</td>
        <td class="border border-slate-400 px-2.5 py-2 text-right">${formatDesimal(unitPrice)}</td>
        <td class="border border-slate-400 px-2.5 py-2 text-center">
          <input type="number" min="0" max="100" step="0.1" value="${pajakPct}" onchange="setDecision('${it.id}','pajak',this.value)" class="no-print w-16 text-center rounded border border-slate-300 px-1 py-0.5 text-xs" />
          <span class="hidden print:inline">${pajakPct}%</span>
        </td>
        <td class="border border-slate-400 px-2.5 py-2 text-right font-semibold">${formatDesimal(jumlahHarga)}</td>
        <td class="border border-slate-400 px-2.5 py-2 text-left">
          <input type="text" value="${esc(ket)}" onchange="setDecision('${it.id}','keterangan',this.value)" placeholder="Catatan..." class="no-print w-full rounded border border-slate-300 px-1.5 py-0.5 text-xs" />
          <span class="hidden print:inline">${esc(ket || '-')}</span>
        </td>
      </tr>
    `;
  }).join('');

  docEl.innerHTML = `
    ${kopHeaderHtml}
    <div class="text-center border-b-2 border-slate-900 pb-2 mb-4">
      <h3 class="font-display text-base sm:text-lg font-extrabold uppercase tracking-wide text-slate-900">HARGA PERKIRAAN SENDIRI</h3>
    </div>
    <table class="hps-meta-table w-full text-xs sm:text-[13px] border-collapse mb-4">
      <tbody>
        <tr><td class="w-48 font-semibold">Pekerjaan</td><td class="w-4">:</td><td>${esc(pkg.name || '-')}</td></tr>
        <tr><td class="font-semibold">Jenis Pengadaan</td><td>:</td><td>${esc(pkg.type || '-')}</td></tr>
        <tr><td class="font-semibold">Metode pengadaan</td><td>:</td><td>${esc(dec.method || '-')}</td></tr>
        <tr><td class="font-semibold">Pagu</td><td>:</td><td>${d.pagu ? formatDesimal(d.pagu) : '-'}</td></tr>
        <tr><td class="font-semibold">Kode RUP</td><td>:</td><td>${esc(d.rupCode || '-')}</td></tr>
      </tbody>
    </table>
    <div class="overflow-x-auto">
      <table class="w-full text-xs sm:text-[13px] border border-slate-400 border-collapse">
        <thead>
          <tr class="bg-slate-100 text-slate-900 font-bold">
            <th class="border border-slate-400 px-2.5 py-2 text-center w-10">No</th>
            <th class="border border-slate-400 px-2.5 py-2 text-left">Jenis Barang/Jasa</th>
            <th class="border border-slate-400 px-2.5 py-2 text-center w-20">Satuan</th>
            <th class="border border-slate-400 px-2.5 py-2 text-right w-16">Vol</th>
            <th class="border border-slate-400 px-2.5 py-2 text-right w-32">Harga</th>
            <th class="border border-slate-400 px-2.5 py-2 text-center w-20">Pajak (%)</th>
            <th class="border border-slate-400 px-2.5 py-2 text-right w-36">Total</th>
            <th class="border border-slate-400 px-2.5 py-2 text-left w-36">Keterangan</th>
          </tr>
        </thead>
        <tbody>
          ${penetapanRows}
          <tr class="bg-slate-50 font-extrabold text-slate-900">
            <td colspan="6" class="border border-slate-400 px-2.5 py-2 text-right">Total</td>
            <td class="border border-slate-400 px-2.5 py-2 text-right">${formatDesimal(totalHps)}</td>
            <td class="border border-slate-400 px-2.5 py-2"></td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="space-y-1 pt-2 text-xs sm:text-[13px]">
      <p class="font-semibold">Terbilang :</p>
      <p class="italic text-slate-800">${esc(formatTerbilangRupiah(totalHps))}</p>
    </div>
    <div class="pt-1 text-xs sm:text-[13px]">
      <p>Keterangan : Harga satuan sudah termasuk bea dan pajak</p>
    </div>
    <div class="flex justify-end pt-8 avoid-break">
      <div class="w-full sm:w-80 text-center space-y-16 text-xs sm:text-[13px]">
        <div>
          <p>${esc(d.place || 'Singasana')}, ${esc(formatTanggalIndo(d.date))}</p>
          <p class="font-bold">${esc(d.signerTitle || 'PA / KPA / PPK')}</p>
        </div>
        <div>
          <p class="font-bold underline">${esc(signerNameDisplay)}</p>
          <p>${esc(d.signerRank || 'Pangkat / Golongan')}</p>
          <p>NIP. ${esc(d.signerNip || '................................')}</p>
        </div>
      </div>
    </div>
  `;
}
