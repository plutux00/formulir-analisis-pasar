function renderCatalog() {
  const el = document.getElementById('catalogList');
  if (!state.items.length) {
    el.innerHTML = '<div class="text-center py-8 text-xs text-slate-500 border-2 border-dashed border-slate-200 rounded-2xl">Tambahkan item pada tab <strong>Master Item</strong> terlebih dahulu.</div>';
    return;
  }
  el.innerHTML = state.items.map((it, i) => {
    ensureItemData(it.id);
    let c = state.catalog[it.id];
    c.providers ??= [];
    return `
      <div class="avoid-break rounded-2xl border-2 border-slate-300 overflow-hidden">
        <div class="bg-slate-800 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px]">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded-md bg-brand-600 text-white font-extrabold text-[11px]">ITEM ${i + 1}</span>
            <span class="font-bold">${esc(it.name || 'Belum diberi nama')}</span>
          </div>
          <span class="text-slate-300 text-xs">Vol: <strong class="text-white">${it.volume} ${esc(it.unit)}</strong></span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs border-collapse min-w-[1000px]">
            <thead>
              <tr class="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[11%]">Nama Penyedia</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[18%]">Produk / tautan katalog</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[9%]">Status katalog</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[6%]">Stok</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[6%]">Waktu</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[20%]">Lokasi / layanan</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[6%]">PDN</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[5%]">TKDN</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[5%]">SNI</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[7%]">Sesuai</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[7%]">Bukti</th>
                <th class="no-print px-2 py-2 text-center w-8"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              ${c.providers.map((v, j) => `
                <tr class="bg-blue-50/15">
                  <td class="p-1.5 border-r border-slate-200"><input class="w-full rounded-lg border border-slate-300 px-2 py-1" value="${esc(v.name || '')}" onchange="setProvider('${it.id}',${j},'name',this.value)" placeholder="Nama penyedia" /></td>
                  <td class="p-1.5 border-r border-slate-200"><input class="w-full rounded-lg border border-slate-300 px-2 py-1" value="${esc(v.product || '')}" onchange="setProvider('${it.id}',${j},'product',this.value)" placeholder="Merek / URL" /></td>
                  <td class="p-1.5 border-r border-slate-200"><select class="w-full rounded-lg border border-slate-300 px-1.5 py-1 bg-white" onchange="setProvider('${it.id}',${j},'status',this.value)">${opts(['Belum diperiksa', 'Tayang / ditemukan', 'Tidak ditemukan', 'Perlu verifikasi'], v.status)}</select></td>
                  <td class="p-1.5 border-r border-slate-200"><input class="w-full rounded-lg border border-slate-300 px-2 py-1" value="${esc(v.stock || '')}" onchange="setProvider('${it.id}',${j},'stock',this.value)" /></td>
                  <td class="p-1.5 border-r border-slate-200"><input class="w-full rounded-lg border border-slate-300 px-2 py-1" value="${esc(v.delivery || '')}" onchange="setProvider('${it.id}',${j},'delivery',this.value)" /></td>
                  <td class="p-1.5 border-r border-slate-200"><input class="w-full rounded-lg border border-slate-300 px-2 py-1" value="${esc(v.location || '')}" onchange="setProvider('${it.id}',${j},'location',this.value)" /></td>
                  <td class="p-1.5 border-r border-slate-200"><select class="w-full rounded-lg border border-slate-300 px-1.5 py-1 bg-white" onchange="setProvider('${it.id}',${j},'origin',this.value)">${opts(['Belum diverifikasi', 'PDN', 'Impor', 'Tidak diketahui'], v.origin)}</select></td>
                  <td class="p-1.5 border-r border-slate-200"><input class="w-full rounded-lg border border-slate-300 px-2 py-1" value="${esc(v.tkdn || '')}" onchange="setProvider('${it.id}',${j},'tkdn',this.value)" placeholder="%" /></td>
                  <td class="p-1.5 border-r border-slate-200"><input class="w-full rounded-lg border border-slate-300 px-2 py-1" value="${esc(v.sni || '')}" onchange="setProvider('${it.id}',${j},'sni',this.value)" /></td>
                  <td class="p-1.5 border-r border-slate-200"><select class="w-full rounded-lg border border-slate-300 px-1.5 py-1 bg-white" onchange="setProvider('${it.id}',${j},'fit',this.value)">${opts(['Belum dinilai', 'Memenuhi', 'Memenuhi sebagian', 'Tidak memenuhi'], v.fit)}</select></td>
                  <td class="p-1.5 border-r border-slate-200"><textarea rows="2" class="w-full min-w-[180px] min-h-[56px] rounded-lg border border-slate-300 px-2 py-1 resize both overflow-auto" style="resize:both;min-width:180px;min-height:56px;max-width:520px" onchange="setProvider('${it.id}',${j},'evidence',this.value)" placeholder="Ketik bukti/tautan/dokumen pendukung">${esc(v.evidence || '')}</textarea></td>
                  <td class="no-print p-1.5 text-center"><button class="text-rose-600 hover:bg-rose-50 font-bold px-2 py-1 rounded-lg cursor-pointer" onclick="removeProvider('${it.id}',${j})" title="Hapus Baris">×</button></td>
                </tr>
              `).join('') || '<tr><td colspan="12" class="text-center py-4 text-slate-400 italic">Belum ada penyedia. Klik <strong>+ Tambah Penyedia</strong> di bawah.</td></tr>'}
            </tbody>
          </table>
        </div>
        <div class="no-print bg-slate-50 border-t border-slate-200 px-4 py-2.5">
          <button class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 transition cursor-pointer" onclick="addProvider('${it.id}')">+ Tambah Penyedia</button>
        </div>
      </div>
    `;
  }).join('');
}

function addProvider(id) {
  markDirty();
  ensureItemData(id);
  state.catalog[id].providers ??= [];
  state.catalog[id].providers.push({ name: '', product: '', status: 'Belum diperiksa', stock: '', delivery: '', location: '', origin: 'Belum diverifikasi', tkdn: '', sni: '', fit: 'Belum dinilai', evidence: '' });
  renderAll();
}

function setProvider(id, j, k, v) {
  if (!state.catalog[id]?.providers?.[j]) return;
  state.catalog[id].providers[j][k] = v;
  markDirty();
  renderCatalog();
  renderPrices();
  renderSpecComparison();
  renderHpsSection();
  renderSummary();
  if (typeof renderProviderEvaluation === 'function') renderProviderEvaluation();
}

function removeProvider(id, j) {
  markDirty();
  state.catalog[id].providers.splice(j, 1);
  renderAll();
}
