function handleKopUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast('File harus berupa gambar (PNG/JPG/WEBP).', true);
    event.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const maxWidth = 1200;
      let width = img.width;
      let height = img.height;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      state.dpp.kopImageDataUrl = canvas.toDataURL('image/jpeg', 0.8);
      markDirty();
      renderDppPreview();
      showToast('Gambar kop surat berhasil dikompresi & dipasang pada Surat DPP.');
    };
    img.onerror = () => showToast('Gagal memuat gambar kop surat.', true);
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function removeKopImage() {
  state.dpp.kopImageDataUrl = '';
  markDirty();
  renderDppPreview();
  showToast('Gambar kop surat telah dihapus.');
}

function renderDppPreview() {
  const d = state.dpp ?? (state.dpp = {
    kopImageDataUrl: "", place: "Singasana", date: "", number: "", nature: "Biasa",
    attachment: "1 (satu) gabung", subject: "Dokumen Persiapan Pengadaan Barang /Jasa",
    consolidationType: "Non-Konsolidasi", program: "", activity: "", subActivity: "",
    division: "", dpaNo: "", pagu: "", rupCode: "", disbursementMethod: "",
    paymentTerm: "", deliveryLocation: "", deliverySchedule: "", warranty: "",
    signerTitle: "", signerName: "", signerRank: "", signerNip: ""
  });

  const btnRemove = document.getElementById('btnRemoveKop');
  const statusInfo = document.getElementById('kopStatusInfo');
  if (d.kopImageDataUrl) {
    if (btnRemove) btnRemove.classList.remove('hidden');
    if (statusInfo) statusInfo.textContent = 'Kop surat gambar aktif (hanya ditampilkan pada header Surat DPP & Penetapan HPS saat dicetak).';
  } else {
    if (btnRemove) btnRemove.classList.add('hidden');
    if (statusInfo) statusInfo.textContent = 'Belum ada gambar kop surat yang diunggah.';
  }

  d.pagu = getTotalAnggaranDPA();

  const isKonsolidasi = d.consolidationType === 'Konsolidasi';
  document.querySelectorAll('.dpp-prog-field').forEach(el => {
    el.style.display = isKonsolidasi ? 'none' : '';
  });

  const methodEl = document.getElementById('dppMethodMirror');
  if (methodEl) methodEl.value = state.decision?.method || '';

  const recipientText = getRecipientText();
  const recipientMirror = document.getElementById('dppRecipientMirror');
  if (recipientMirror) recipientMirror.value = recipientText;

  const preview = document.getElementById('dppPreview');
  if (!preview) return;

  const signerNameDisplay = d.signerName?.trim() || state.package?.ppk || '................................';
  const paguDisplay = d.pagu ? rupiah(d.pagu) : 'Rp ........................';
  const methodDisplay = state.decision?.method || '........................';
  const locDisplay = d.deliveryLocation?.trim() || state.package?.location || '-';

  const kopHeaderHtml = d.kopImageDataUrl
    ? `<div class="kop-surat-print-wrapper w-full pb-3 mb-4 border-b-2 border-slate-900">
         <img src="${d.kopImageDataUrl}" alt="Kop Surat Instansi" class="w-full h-auto object-contain block mx-auto" />
       </div>`
    : '';

  const progRows = isKonsolidasi ? '' : `
          <tr><td class="py-1 w-52 align-top">Nama Program</td><td class="py-1 w-4 align-top">:</td><td class="py-1">${esc(d.program || '-')}</td></tr>
          <tr><td class="py-1 align-top">Nama Kegiatan</td><td class="py-1 align-top">:</td><td class="py-1">${esc(d.activity || '-')}</td></tr>
          <tr><td class="py-1 align-top">Nama Sub Kegiatan</td><td class="py-1 align-top">:</td><td class="py-1">${esc(d.subActivity || '-')}</td></tr>`;

  const dppItemRows = (state.items && state.items.length)
    ? state.items.map((it, idx) => `
        <tr>
          <td class="border border-slate-300 px-2.5 py-1.5 text-center">${idx + 1}</td>
          <td class="border border-slate-300 px-2.5 py-1.5">${esc(it.name || '-')}</td>
          <td class="border border-slate-300 px-2.5 py-1.5 text-center">${esc(it.volume || 0)} ${esc(it.unit || '')}</td>
          <td class="border border-slate-300 px-2.5 py-1.5">${esc(state.specs[it.id]?.quality || it.description || '-')}</td>
        </tr>`).join('')
    : `<tr><td colspan="4" class="border border-slate-300 px-2.5 py-2 text-center text-slate-400 italic">Belum ada item pada Master Item</td></tr>`;

  preview.innerHTML = `
    ${kopHeaderHtml}
    <div class="space-y-3 text-xs sm:text-[13px]">
      <p class="text-right">${esc(d.place || 'Singasana')}, ${esc(formatTanggalIndo(d.date))}</p>
      <table class="header-surat-table w-full border-collapse">
        <tbody>
          <tr><td class="w-24 align-top">Nomor</td><td class="w-4 align-top">:</td><td class="align-top">${esc(d.number || '027/ ... /Um')}</td></tr>
          <tr><td class="align-top">Sifat</td><td class="align-top">:</td><td class="align-top">${esc(d.nature || 'Biasa')}</td></tr>
          <tr><td class="align-top">Lampiran</td><td class="align-top">:</td><td class="align-top">${esc(d.attachment || '1 (satu) gabung')}</td></tr>
          <tr><td class="align-top">Hal</td><td class="align-top">:</td><td class="align-top">${esc(d.subject || 'Dokumen Persiapan Pengadaan Barang /Jasa')}</td></tr>
          <tr><td colspan="3" class="h-3"></td></tr>
          <tr><td class="align-top">Yth.</td><td class="align-top">:</td><td class="align-top"><p>${esc(recipientText)}</p><p>di-</p><p class="pl-4">Tempat</p></td></tr>
        </tbody>
      </table>
    </div>
    <div class="space-y-3 pt-2">
      <p>Sehubungan dengan pelaksanaan pengadaan barang/jasa pada <strong>${esc(state.package?.opd || '-')}</strong>, bersama ini disampaikan Dokumen Persiapan Pengadaan dengan rincian sebagai berikut:</p>
      <table class="w-full text-xs sm:text-[13px] border-collapse">
        <tbody>${progRows}
          <tr><td class="py-1 w-52 align-top">Bidang / Bagian</td><td class="py-1 w-4 align-top">:</td><td class="py-1">${esc(d.division || '-')}</td></tr>
          <tr><td class="py-1 align-top">Metode Pengadaan</td><td class="py-1 align-top">:</td><td class="py-1 font-semibold">${esc(methodDisplay)}</td></tr>
          <tr><td class="py-1 align-top">No. DPA</td><td class="py-1 align-top">:</td><td class="py-1">${esc(d.dpaNo || '-')}</td></tr>
          <tr><td class="py-1 align-top">Pagu</td><td class="py-1 align-top">:</td><td class="py-1 font-semibold">${esc(paguDisplay)}</td></tr>
          <tr><td class="py-1 align-top">Kode RUP</td><td class="py-1 align-top">:</td><td class="py-1">${esc(d.rupCode || '-')}</td></tr>
        </tbody>
      </table>
    </div>
    <div class="space-y-2 pt-2">
      <p class="font-bold">Rincian Dokumen Persiapan Pengadaan &amp; Informasi Lainnya:</p>
      <table class="w-full text-xs sm:text-[13px] border-collapse">
        <tbody>
          <tr>
            <td class="py-1.5 w-72 align-top"><strong>a.</strong> Spesifikasi Mutu/Kualitas dan Spesifikasi Jumlah</td>
            <td class="py-1.5 w-4 align-top">:</td>
            <td class="py-1.5">
              <div class="overflow-x-auto mt-1">
                <table class="w-full text-xs border border-slate-300 border-collapse">
                  <thead>
                    <tr class="bg-slate-100 font-bold text-slate-800">
                      <th class="border border-slate-300 px-2.5 py-1.5 text-center w-10">No</th>
                      <th class="border border-slate-300 px-2.5 py-1.5 text-left">Uraian</th>
                      <th class="border border-slate-300 px-2.5 py-1.5 text-center w-32">Spesifikasi Jumlah</th>
                      <th class="border border-slate-300 px-2.5 py-1.5 text-left">Spesifikasi teknis mutu/kualitas</th>
                    </tr>
                  </thead>
                  <tbody>${dppItemRows}</tbody>
                </table>
              </div>
            </td>
          </tr>
          <tr>
            <td class="py-1.5 align-top"><strong>b.</strong> Spesifikasi Waktu</td>
            <td class="py-1.5 align-top">:</td>
            <td class="py-1.5 space-y-2">
              <div><p class="font-semibold">Lokasi kedatangan barang:</p><p>${esc(locDisplay)}</p></div>
              <div><p class="font-semibold">Jadwal kedatangan barang/Jasa:</p><p>${esc(d.deliverySchedule || '-')}</p></div>
            </td>
          </tr>
          <tr><td class="py-1.5 align-top"><strong>c.</strong> Spesifikasi Layanan</td><td class="py-1.5 align-top">:</td><td class="py-1.5">${esc(d.warranty || '-')}</td></tr>
          <tr><td class="py-1.5 align-top"><strong>d.</strong> Pembayaran prestasi pekerjaan</td><td class="py-1.5 align-top">:</td><td class="py-1.5">${esc(d.paymentTerm || '-')}</td></tr>
          <tr><td class="py-1.5 align-top"><strong>e.</strong> Prioritas Penggunaan Produk Dalam Negeri, memilih dengan urutan/prioritas</td><td class="py-1.5 align-top">:</td><td class="py-1.5">Terlampir</td></tr>
          <tr><td class="py-1.5 align-top"><strong>f.</strong> Perhitungan Perkiraan Anggaran Biaya</td><td class="py-1.5 align-top">:</td><td class="py-1.5">Terlampir</td></tr>
          <tr>
            <td class="py-1.5 align-top"><strong>g.</strong> Informasi lainnya</td>
            <td class="py-1.5 align-top">:</td>
            <td class="py-1.5 space-y-2">
              <div><p class="font-semibold">1). Metode Pencairan Dana</p><p class="pl-5">${esc(d.disbursementMethod || '-')}</p></div>
              <div><p class="font-semibold">2). Reviu Pasar</p><p class="pl-5">Hasil Reviu Pasar yang dilakukan oleh PPK sebagai terlampir</p></div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div id="dppSignatureBlock" class="dpp-signature-block avoid-break">
      <p class="pt-3">Demikian kami sampaikan untuk mendapatkan proses lebih lanjut.</p>
      <div class="flex justify-end pt-8 avoid-break">
        <div class="w-full sm:w-80 text-center space-y-16">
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
    </div>
  `;
}
