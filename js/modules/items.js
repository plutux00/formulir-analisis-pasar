function addItem() {
  markDirty();
  const id = uid();
  state.items.push({ id, name: "", volume: 1, unit: "unit", dpaPrice: 0, description: "" });
  ensureItemData(id);
  renderAll();
}

function removeItem(id) {
  showConfirm('Hapus item ini beserta seluruh data penyedia, harga, dan spesifikasi pada lampirannya?', () => {
    markDirty();
    state.items = state.items.filter(x => x.id !== id);
    delete state.catalog[id];
    delete state.prices[id];
    delete state.specs[id];
    if (state.priceDecision && state.priceDecision.items) {
      delete state.priceDecision.items[id];
    }
    renderAll();
    showToast('Item berhasil dihapus.');
  });
}

function renderItems() {
  const el = document.getElementById('itemsList');
  if (!state.items.length) {
    el.innerHTML = '<div class="text-center py-8 text-xs text-slate-500 border-2 border-dashed border-slate-200 rounded-2xl">Belum ada item. Klik tombol <strong>+ Tambah Item</strong> di atas.</div>';
    return;
  }
  el.innerHTML = state.items.map((x, i) => {
    const dpaPrice = Number(x.dpaPrice) || 0;
    const jumlahAnggaran = dpaPrice * (Number(x.volume) || 0);
    return `
      <div class="avoid-break rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-lg bg-brand-600 text-white text-xs font-extrabold">ITEM ${i + 1}</span>
            <span class="text-xs font-semibold text-slate-600">Jumlah Anggaran DPA: <strong class="text-emerald-700">${rupiah(jumlahAnggaran)}</strong></span>
          </div>
          <button class="no-print inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition cursor-pointer" onclick="removeItem('${x.id}')">Hapus</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs sm:text-[13px]">
          <div class="space-y-1">
            <label class="font-semibold text-slate-700">Nama item / uraian kebutuhan</label>
            <input value="${esc(x.name)}" onchange="updateItem('${x.id}','name',this.value)" placeholder="Contoh: Laptop Pengolah Data" class="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/30" />
          </div>
          <div class="space-y-1 lg:col-span-2">
            <label class="font-semibold text-slate-700">Spesifikasi ringkas / fungsi</label>
            <input value="${esc(x.description)}" onchange="updateItem('${x.id}','description',this.value)" placeholder="Contoh: RAM 16GB, SSD 512GB, Layar 14 inci" class="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/30" />
          </div>
          <div class="space-y-1">
            <label class="font-semibold text-slate-700">Volume</label>
            <input type="number" min="0" value="${x.volume}" onchange="updateItem('${x.id}','volume',this.value)" class="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/30" />
          </div>
          <div class="space-y-1">
            <label class="font-semibold text-slate-700">Satuan</label>
            <input value="${esc(x.unit)}" onchange="updateItem('${x.id}','unit',this.value)" placeholder="unit / paket / buah" class="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/30" />
          </div>
          <div class="space-y-1">
            <label class="font-semibold text-slate-700">Harga Satuan DPA (Rp)</label>
            <input type="number" min="0" value="${dpaPrice}" onchange="updateItem('${x.id}','dpaPrice',this.value)" placeholder="0" class="w-full rounded-xl border border-amber-300 px-3 py-2 bg-amber-50/40 font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/30" />
          </div>
        </div>
      </div>
    `;
  }).join('') + `
    <div class="rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-4 py-4 flex flex-wrap items-center justify-between gap-2">
      <div>
        <div class="text-xs font-bold uppercase tracking-wide text-emerald-800">Total Anggaran DPA Seluruh Item</div>
        <div class="text-[11px] text-emerald-700">Akumulasi Volume × Harga Satuan DPA setiap item</div>
      </div>
      <div class="text-xl sm:text-2xl font-extrabold text-emerald-900">${rupiah(getTotalAnggaranDPA())}</div>
    </div>`;
}

function updateItem(id, k, v) {
  const x = state.items.find(a => a.id === id);
  if (x) {
    x[k] = (k === 'volume' || k === 'dpaPrice') ? Number(v) : v;
    markDirty();
    renderAll();
  }
}
