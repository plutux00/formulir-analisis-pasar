function renderSpecs() {
  const body = document.getElementById('specTableBody');
  if (!state.items.length) {
    body.innerHTML = '<tr><td colspan="4" class="text-center py-6 text-slate-400 italic">Belum ada item pada Master Item.</td></tr>';
  } else {
    body.innerHTML = state.items.map((it, i) => {
      ensureItemData(it.id);
      let sp = state.specs[it.id];
      return `
        <tr>
          <td class="px-3 py-2.5 text-center font-bold border-r border-slate-300">${i + 1}</td>
          <td class="px-3 py-2.5 font-semibold border-r border-slate-300">${esc(it.name || 'Belum diberi nama')}</td>
          <td class="p-2 border-r border-slate-300"><textarea rows="2" class="w-full rounded-lg border border-slate-300 px-2.5 py-1.5" onchange="setSpec('${it.id}','quality',this.value)" placeholder="Rincian ukuran, kapasitas, material, fungsi, dan standar mutu">${esc(sp.quality || it.description || '')}</textarea></td>
          <td class="px-3 py-2.5 text-center font-semibold">${it.volume} ${esc(it.unit)}</td>
        </tr>
      `;
    }).join('');
  }
  renderSpecComparison();
}

function renderSpecComparison() {
  const el = document.getElementById('specCompareList');
  if (!el) return;
  if (!state.items.length) {
    el.innerHTML = '<div class="text-center py-6 text-xs text-slate-400 italic border-2 border-dashed border-slate-200 rounded-2xl">Belum ada item pada Master Item.</div>';
    return;
  }
  el.innerHTML = state.items.map((it, i) => {
    ensureItemData(it.id);
    const requestedSpec = (state.specs[it.id]?.quality || it.description || '').trim();
    const providers = state.catalog[it.id]?.providers || [];
    const rowsHtml = providers.length
      ? providers.map((v, j) => `
          <tr class="divide-x divide-slate-200">
            <td class="px-2.5 py-2 text-center font-semibold text-slate-700">${j + 1}</td>
            <td class="px-2.5 py-2 font-semibold text-slate-900">
              <div>${esc(v.name || '(Belum diisi di Lampiran 1)')}</div>
              ${v.product ? `<div class="text-[11px] font-normal text-slate-500 mt-0.5 break-words">${esc(v.product)}</div>` : ''}
            </td>
            <td class="px-2.5 py-2 text-slate-700 whitespace-pre-wrap">${esc(requestedSpec || '-')}</td>
            <td class="p-1.5"><textarea rows="2" class="w-full rounded-lg border border-slate-300 px-2 py-1 text-xs" onchange="setProvider('${it.id}',${j},'offeredSpec',this.value)" placeholder="Rincian spesifikasi yang ditawarkan penyedia...">${esc(v.offeredSpec || '')}</textarea></td>
            <td class="p-1.5"><select class="w-full rounded-lg border border-slate-300 px-1.5 py-1 bg-white text-xs" onchange="setProvider('${it.id}',${j},'fit',this.value);renderCatalog()">${opts(['Belum dinilai', 'Memenuhi', 'Memenuhi sebagian', 'Tidak memenuhi'], v.fit)}</select></td>
            <td class="p-1.5"><textarea rows="2" class="w-full rounded-lg border border-slate-300 px-2 py-1 text-xs" onchange="setProvider('${it.id}',${j},'specNote',this.value)" placeholder="Catatan perbandingan...">${esc(v.specNote || '')}</textarea></td>
          </tr>
        `).join('')
      : '<tr><td colspan="6" class="text-center py-4 text-slate-400 italic">Belum ada pelaku usaha yang disurvei pada Lampiran 1 untuk item ini.</td></tr>';

    return `
      <div class="avoid-break rounded-2xl border border-slate-300 overflow-hidden bg-white">
        <div class="bg-slate-800 text-white px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 font-extrabold text-[10px]">ITEM ${i + 1}</span>
            <span class="font-bold">${esc(it.name || 'Belum diberi nama')}</span>
          </div>
          <span class="text-slate-300">Vol: <strong class="text-white">${it.volume} ${esc(it.unit)}</strong></span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs border-collapse min-w-[820px]">
            <thead>
              <tr class="bg-slate-100 text-slate-800 font-bold border-b border-slate-300 divide-x divide-slate-300">
                <th class="px-2.5 py-2 text-center w-10">No</th>
                <th class="px-2.5 py-2 text-left w-[18%]">Pelaku Usaha Disurvei</th>
                <th class="px-2.5 py-2 text-left w-[22%]">Spesifikasi Diminta (A.1)</th>
                <th class="px-2.5 py-2 text-left w-[24%]">Spesifikasi Ditawarkan</th>
                <th class="px-2.5 py-2 text-left w-[13%]">Kesesuaian</th>
                <th class="px-2.5 py-2 text-left w-[18%]">Catatan / Keterangan</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  }).join('');
}

function setSpec(id, k, v) {
  state.specs[id][k] = v;
  markDirty();
  renderSpecs();
  renderHpsSection();
  renderSummary();
}
