/**
 * js/modules/catalog.js - Versi 3.4
 * Lampiran 1: Screening Katalog & Sumber Luar Katalog + Bukti Screenshot (MediaDB)
 */

function isOutsideCatalogStatus(status) {
  return status === 'Diluar Katalog';
}

function getMediaSlotInfo(itemId, providerIndex, status) {
  const sumberType = isOutsideCatalogStatus(status) ? 'luar' : 'katalog';
  const slot = providerIndex + 1;
  return {
    sumberType,
    slot,
    key: `item_${String(itemId)}_${sumberType}_${slot}`
  };
}
function renderCatalog() {
  const el = document.getElementById('catalogList');
  if (!el) return;

  if (!state.items.length) {
    el.innerHTML = '<div class="text-center py-8 text-xs text-slate-500 border-2 border-dashed border-slate-200 rounded-2xl">Tambahkan item pada tab <strong>Master Item</strong> terlebih dahulu.</div>';
    return;
  }

  el.innerHTML = state.items.map((it, i) => {
    ensureItemData(it.id);
    const c = state.catalog[it.id];
    c.providers ??= [];

    const outsideCount = c.providers.filter((v) => isOutsideCatalogStatus(v.status)).length;
    const outsideBadge = outsideCount > 0
      ? `<span class="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 font-extrabold text-[11px]">Memicu Asisten Pengecualian (${outsideCount} Luar Katalog)</span>`
      : '';

    return `
      <div class="avoid-break rounded-2xl border-2 border-slate-300 overflow-hidden" data-catalog-item="${esc(it.id)}">
        <div class="bg-slate-800 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px]">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2 py-0.5 rounded-md bg-brand-600 text-white font-extrabold text-[11px]">ITEM ${i + 1}</span>
            <span class="font-bold">${esc(it.name || 'Belum diberi nama')}</span>
            ${outsideBadge}
          </div>
          <span class="text-slate-300 text-xs">Vol: <strong class="text-white">${it.volume} ${esc(it.unit)}</strong></span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-xs border-collapse min-w-[1060px]">
            <thead>
              <tr class="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[11%]">Nama Penyedia</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[18%]">Produk / Tautan / Sumber Survei</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[10%]">Status katalog</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[6%]">Stok</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[6%]">Waktu</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[16%]">Lokasi / layanan</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[6%]">PDN</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[5%]">TKDN</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[5%]">SNI</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[7%]">Sesuai</th>
                <th class="px-2 py-2 border-r border-slate-300 text-left w-[11%]">Bukti & SS</th>
                <th class="no-print px-2 py-2 text-center w-8"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              ${c.providers.map((v, j) => {
                const isOutside = isOutsideCatalogStatus(v.status);
                const slotInfo = getMediaSlotInfo(it.id, j, v.status);
                const meta = state.mediaManifest?.[slotInfo.key] || null;
                const productPlaceholder = isOutside
                  ? 'Toko/Distributor/Brosur/Tgl Survei'
                  : 'Merek / ID / URL Katalog';
                const rowClass = isOutside ? 'bg-amber-50/50' : 'bg-blue-50/15';

                return `
                  <tr class="${rowClass}">
                    <td class="p-1.5 border-r border-slate-200">
                      <input class="w-full rounded-lg border border-slate-300 px-2 py-1 bg-white" value="${esc(v.name || '')}" onchange="setProvider('${it.id}',${j},'name',this.value)" placeholder="Nama penyedia" />
                    </td>
                    <td class="p-1.5 border-r border-slate-200">
                      <input class="w-full rounded-lg border ${isOutside ? 'border-amber-400' : 'border-slate-300'} px-2 py-1 bg-white" value="${esc(v.product || '')}" onchange="setProvider('${it.id}',${j},'product',this.value)" placeholder="${productPlaceholder}" />
                    </td>
                    <td class="p-1.5 border-r border-slate-200">
                      <select class="w-full rounded-lg border ${isOutside ? 'border-amber-500 font-semibold text-amber-900' : 'border-slate-300'} px-1.5 py-1 bg-white" onchange="setProvider('${it.id}',${j},'status',this.value)">
                        ${opts(['Belum diperiksa', 'Tayang / ditemukan', 'Tidak ditemukan', 'Perlu verifikasi', 'Toko Daring', 'Diluar Katalog'], v.status)}
                      </select>
                    </td>
                    <td class="p-1.5 border-r border-slate-200">
                      <input class="w-full rounded-lg border border-slate-300 px-2 py-1 bg-white" value="${esc(v.stock || '')}" onchange="setProvider('${it.id}',${j},'stock',this.value)" />
                    </td>
                    <td class="p-1.5 border-r border-slate-200">
                      <input class="w-full rounded-lg border border-slate-300 px-2 py-1 bg-white" value="${esc(v.delivery || '')}" onchange="setProvider('${it.id}',${j},'delivery',this.value)" />
                    </td>
                    <td class="p-1.5 border-r border-slate-200">
                      <input class="w-full rounded-lg border border-slate-300 px-2 py-1 bg-white" value="${esc(v.location || '')}" onchange="setProvider('${it.id}',${j},'location',this.value)" />
                    </td>
                    <td class="p-1.5 border-r border-slate-200">
                      <select class="w-full rounded-lg border border-slate-300 px-1.5 py-1 bg-white" onchange="setProvider('${it.id}',${j},'origin',this.value)">
                        ${opts(['Belum diverifikasi', 'PDN', 'Impor', 'Tidak diketahui'], v.origin)}
                      </select>
                    </td>
                    <td class="p-1.5 border-r border-slate-200">
                      <input class="w-full rounded-lg border border-slate-300 px-2 py-1 bg-white" value="${esc(v.tkdn || '')}" onchange="setProvider('${it.id}',${j},'tkdn',this.value)" placeholder="%" />
                    </td>
                    <td class="p-1.5 border-r border-slate-200">
                      <input class="w-full rounded-lg border border-slate-300 px-2 py-1 bg-white" value="${esc(v.sni || '')}" onchange="setProvider('${it.id}',${j},'sni',this.value)" />
                    </td>
                    <td class="p-1.5 border-r border-slate-200">
                      <select class="w-full rounded-lg border border-slate-300 px-1.5 py-1 bg-white" onchange="setProvider('${it.id}',${j},'fit',this.value)">
                        ${opts(['Belum dinilai', 'Memenuhi', 'Memenuhi sebagian', 'Tidak memenuhi'], v.fit)}
                      </select>
                    </td>
                    <td class="p-1.5 border-r border-slate-200 align-top">
                      <textarea rows="2" class="w-full min-w-[175px] min-h-[48px] rounded-lg border border-slate-300 px-2 py-1 bg-white resize-y" onchange="setProvider('${it.id}',${j},'evidence',this.value)" placeholder="Catatan bukti/dokumen">${esc(v.evidence || '')}</textarea>
                      <div class="no-print mt-1.5 flex flex-wrap items-center gap-1.5">
                        <label class="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 cursor-pointer">
                          <span>${meta ? 'Ganti SS' : '+ SS'}</span>
                          <input type="file" accept="image/*" class="hidden" onchange="handleProviderScreenshotUpload('${it.id}', ${j}, this)" />
                        </label>
                        ${meta ? `
                          <button type="button" class="px-2 py-1 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-pointer" onclick="previewProviderScreenshot('${slotInfo.key}')">
                            Lihat (${esc(meta.capturedAt || 'OK')})
                          </button>
                          <button type="button" class="px-1.5 py-1 rounded-md text-[11px] font-bold text-rose-600 hover:bg-rose-50 cursor-pointer" onclick="deleteProviderScreenshot('${slotInfo.key}')" title="Hapus Screenshot">×</button>
                        ` : '<span class="text-[10px] text-slate-400">Belum ada SS</span>'}
                      </div>
                    </td>
                    <td class="no-print p-1.5 text-center">
                      <button class="text-rose-600 hover:bg-rose-50 font-bold px-2 py-1 rounded-lg cursor-pointer" onclick="removeProvider('${it.id}',${j})" title="Hapus Baris">×</button>
                    </td>
                  </tr>
                `;
              }).join('') || '<tr><td colspan="12" class="text-center py-4 text-slate-400 italic">Belum ada penyedia. Klik <strong>+ Tambah Penyedia</strong> di bawah.</td></tr>'}
            </tbody>
          </table>
        </div>

        <div class="no-print bg-slate-50 border-t border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <button class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 transition cursor-pointer" onclick="addProvider('${it.id}')">+ Tambah Penyedia</button>
          <span class="text-[11px] text-slate-500">Screenshot dikompres otomatis & disimpan di IndexedDB (galeri cetak terpisah di akhir lampiran).</span>
        </div>
      </div>
    `;
  }).join('');

// ... existing code ...
  if (typeof refreshCatalogThumbnails === 'function') {
    refreshCatalogThumbnails();
  }
  if (typeof renderMediaGallery === 'function') {
    renderMediaGallery();
  }
}

async function renderMediaGallery() {
  const container = document.getElementById('lampiranGambarPerItem');
  if (!container) return;

  const keys = Object.keys(state.mediaManifest || {});
  if (!keys.length) {
    container.innerHTML = '<div class="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center text-xs text-slate-500">Belum ada bukti screenshot yang diunggah. Klik tombol <strong>+ SS</strong> pada baris penyedia di atas.</div>';
    return;
  }
  let html = '<div class="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-1 gap-3 print:gap-0">';
  let idx = 0;
  for (const k of keys) {
    idx++;
    const m = state.mediaManifest[k] || {};
    let imgHtml = '<div class="text-[11px] text-slate-400 italic py-4 text-center">Gambar belum tersedia di IndexedDB perangkat ini.</div>';
    if (window.MediaDB && typeof window.MediaDB.get === 'function') {
      try {
        const rec = await window.MediaDB.get(k);
        if (rec && rec.dataUrl) {
          imgHtml = `<img src="${rec.dataUrl}" alt="${esc(rec.caption || k)}" class="w-full max-h-60 print:max-h-[160mm] object-contain rounded-lg border border-slate-200 bg-white cursor-pointer" onclick="previewProviderScreenshot('${esc(k)}')" title="Klik untuk memperbesar" />`;
        }
      } catch (e) {}
    }
    const pageBreakStyle = idx > 1
      ? 'break-before: page; page-break-before: always; break-inside: avoid;'
      : 'break-inside: avoid;';
    html += `
      <div class="avoid-break rounded-xl border border-slate-200 bg-white p-3 space-y-2 print:border-0 print:p-0 print:space-y-3" style="${pageBreakStyle}">
        <div class="flex items-start justify-between gap-2 border-b border-slate-200 pb-1.5">
          <div>
            <div class="text-xs print:text-sm font-bold text-slate-900">Bukti ${idx} — ${esc(m.caption || k)}</div>
            <div class="text-[10px] print:text-xs text-slate-500">Kunci: ${esc(k)} · Tgl cek: ${esc(m.capturedAt || '-')}</div>
          </div>
          <button type="button" class="no-print px-1.5 py-0.5 rounded text-[11px] font-bold text-rose-600 hover:bg-rose-50 cursor-pointer" onclick="deleteProviderScreenshot('${esc(k)}')" title="Hapus Screenshot">×</button>
        </div>
        ${imgHtml}
      </div>
    `;
  }
  html += '</div>';
  container.innerHTML = html;
}

async function handleProviderScreenshotUpload(itemId, providerIndex, inputEl) {
// ... existing code ...
  const file = inputEl?.files?.[0];
  if (!file || !window.MediaDB) return;

  const prov = state.catalog[itemId]?.providers?.[providerIndex];
  if (!prov) return;

  const slotInfo = getMediaSlotInfo(itemId, providerIndex, prov.status);
  const captionDefault = `${prov.name || 'Penyedia'} - ${prov.product || 'Bukti Cek'}`;
  const caption = window.prompt('Keterangan singkat screenshot (mis. Katalog INAPROC / Survei Toko):', captionDefault) ?? captionDefault;
  const capturedAt = window.prompt('Tanggal pengecekan (YYYY-MM-DD):', new Date().toISOString().slice(0, 10)) || new Date().toISOString().slice(0, 10);

  try {
    const rec = await window.MediaDB.save({
      itemId,
      sumberType: slotInfo.sumberType,
      slot: slotInfo.slot,
      file,
      capturedAt,
      sourceUrl: prov.product || '',
      caption
    });

    state.mediaManifest ??= {};
    state.mediaManifest[rec.id] = {
      id: rec.id,
      itemId: rec.itemId,
      sumberType: rec.sumberType,
      slot: rec.slot,
      capturedAt: rec.capturedAt,
      caption: rec.caption,
      approxBytes: rec.approxBytes
    };

    markDirty();
    renderCatalog();
    if (typeof renderSummary === 'function') renderSummary();
  } catch (err) {
    alert(err?.message || 'Gagal mengunggah screenshot.');
  } finally {
    inputEl.value = '';
  }
}

async function previewProviderScreenshot(mediaKey) {
  if (!window.MediaDB) return;
  const rec = await window.MediaDB.get(mediaKey);
  if (!rec?.dataUrl) {
    alert('Data gambar tidak ditemukan di IndexedDB perangkat ini.');
    return;
  }
  const win = window.open('', '_blank');
  if (!win) {
    alert('Popup diblokir browser. Izinkan popup untuk melihat pratinjau screenshot.');
    return;
  }
  win.document.write(`
    <!doctype html><html><head><title>${esc(rec.caption || rec.id)}</title>
    <style>body{font-family:sans-serif;margin:16px;background:#0f172a;color:#fff}img{max-width:100%;height:auto;border-radius:8px;margin-top:12px}</style></head>
    <body><div><strong>${esc(rec.id)}</strong> — ${esc(rec.caption || '')} (${esc(rec.capturedAt || '')})</div>
    <img src="${rec.dataUrl}" alt="Bukti Screenshot" /></body></html>
  `);
}

async function deleteProviderScreenshot(mediaKey) {
  if (!window.MediaDB) return;
  if (!confirm('Hapus bukti screenshot ini dari IndexedDB?')) return;
  await window.MediaDB.remove(mediaKey);
  if (state.mediaManifest?.[mediaKey]) {
    delete state.mediaManifest[mediaKey];
  }
  markDirty();
  renderCatalog();
  if (typeof renderSummary === 'function') renderSummary();
}

function addProvider(id) {
  markDirty();
  ensureItemData(id);
  state.catalog[id].providers ??= [];
  state.catalog[id].providers.push({
    name: '',
    product: '',
    status: 'Belum diperiksa',
    stock: '',
    delivery: '',
    location: '',
    origin: 'Belum diverifikasi',
    tkdn: '',
    sni: '',
    fit: 'Belum dinilai',
    evidence: ''
  });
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