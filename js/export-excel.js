async function exportExcel() {
  if (typeof ExcelJS === 'undefined') {
    showToast('Komponen ExcelJS belum dimuat. Periksa koneksi internet Anda.', true);
    return;
  }
  try {
    showToast('Menyusun file Excel sesuai tata letak cetak PDF...');
    const wb = new ExcelJS.Workbook();
    wb.creator = 'Aplikasi Bantu V3.3';
    wb.created = new Date();
    wb.properties.date1904 = false;
    wb.calcProperties = { fullCalcOnLoad: true, forceFullCalc: true };

    const pkg = state.package || {};
    const d = state.dpp || {};
    const analysis = state.analysis || {};
    const decision = state.decision || {};
    const totalHps = getTotalHps();
    const isKonsolidasi = d.consolidationType === 'Konsolidasi';
    const recipientText = getRecipientText();
    const signerNameDisplay = d.signerName?.trim() || pkg.ppk || '................................';
    const locDisplay = d.deliveryLocation?.trim() || pkg.location || '-';

    const thinBorder = {
      top: { style: 'thin', color: { argb: 'FF475569' } },
      left: { style: 'thin', color: { argb: 'FF475569' } },
      bottom: { style: 'thin', color: { argb: 'FF475569' } },
      right: { style: 'thin', color: { argb: 'FF475569' } }
    };
    const headerFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
    const subHeaderFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
    const accentFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
    const greenFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFECFDF5' } };
    const numFmtRp = '#,##0';
    const numFmtDec = '#,##0.00';

    const setupSheetPrint = (ws, orientation = 'portrait') => {
      const isPortrait = orientation === 'portrait';
      ws.pageSetup = {
        paperSize: 9, orientation, fitToPage: true, fitToWidth: 1, fitToHeight: 0,
        margins: isPortrait
          ? { left: 1.18, right: 0.79, top: 0.39, bottom: 0.79, header: 0.2, footer: 0.2 }
          : { left: 0.47, right: 0.47, top: 0.47, bottom: 0.47, header: 0.25, footer: 0.25 },
        horizontalCentered: true
      };
      ws.views = [{ showGridLines: false }];
    };

    // 1. Surat DPP
    const ws1 = wb.addWorksheet('1. Surat DPP');
    ws1.columns = [{ width: 6 }, { width: 30 }, { width: 4 }, { width: 18 }, { width: 34 }];
    setupSheetPrint(ws1, 'portrait');
    let r = 1;
    ws1.mergeCells(r, 1, r, 5);
    ws1.getCell(r, 1).value = `${d.place || 'Singasana'}, ${formatTanggalIndo(d.date)}`;
    ws1.getCell(r, 1).alignment = { horizontal: 'right' };
    r += 2;
    [['Nomor', d.number || '027/ ... /Um'], ['Sifat', d.nature || 'Biasa'], ['Lampiran', d.attachment || '1 (satu) gabung'], ['Hal', d.subject || 'Dokumen Persiapan Pengadaan Barang /Jasa']].forEach(([k, v]) => {
      ws1.mergeCells(r, 1, r, 2); ws1.getCell(r, 1).value = k;
      ws1.getCell(r, 3).value = ':';
      ws1.mergeCells(r, 4, r, 5); ws1.getCell(r, 4).value = v;
      r++;
    });
    r++;
    ws1.mergeCells(r, 1, r, 2); ws1.getCell(r, 1).value = 'Yth.';
    ws1.getCell(r, 3).value = ':';
    ws1.mergeCells(r, 4, r, 5); ws1.getCell(r, 4).value = `${recipientText}\ndi-\n   Tempat`;
    ws1.getCell(r, 4).alignment = { wrapText: true, vertical: 'top' };
    ws1.getRow(r).height = 46;
    r += 2;

    const dppDetails = [
      ...(!isKonsolidasi ? [['Nama Program', d.program || '-'], ['Nama Kegiatan', d.activity || '-'], ['Nama Sub Kegiatan', d.subActivity || '-']] : []),
      ['Bidang / Bagian', d.division || '-'], ['Metode Pengadaan', decision.method || '-'],
      ['No. DPA', d.dpaNo || '-'], ['Pagu', Number(d.pagu) || 0], ['Kode RUP', d.rupCode || '-']
    ];
    dppDetails.forEach(([k, v]) => {
      ws1.mergeCells(r, 1, r, 2); ws1.getCell(r, 1).value = k;
      ws1.getCell(r, 3).value = ':';
      ws1.mergeCells(r, 4, r, 5); ws1.getCell(r, 4).value = v;
      if (k === 'Pagu') ws1.getCell(r, 4).numFmt = '"Rp"#,##0';
      r++;
    });

    // 2. Penetapan HPS
    const ws7 = wb.addWorksheet('Penetapan HPS');
    ws7.columns = [{ width: 6 }, { width: 32 }, { width: 10 }, { width: 8 }, { width: 16 }, { width: 10 }, { width: 18 }, { width: 18 }];
    setupSheetPrint(ws7, 'portrait');
    r = 1;
    ws7.mergeCells(r, 1, r, 8);
    ws7.getCell(r, 1).value = 'HARGA PERKIRAAN SENDIRI';
    ws7.getCell(r, 1).font = { bold: true, size: 14 };
    ws7.getCell(r, 1).alignment = { horizontal: 'center' };
    r += 2;
    [['Pekerjaan', pkg.name || '-'], ['Jenis Pengadaan', pkg.type || '-'], ['Metode pengadaan', decision.method || '-'], ['Pagu', d.pagu ? Number(d.pagu) : '-'], ['Kode RUP', d.rupCode || '-']].forEach(([k, v]) => {
      ws7.mergeCells(r, 1, r, 2); ws7.getCell(r, 1).value = k;
      ws7.getCell(r, 3).value = ':';
      ws7.mergeCells(r, 4, r, 8); ws7.getCell(r, 4).value = v;
      r++;
    });
    r++;
    ['No', 'Jenis Barang/Jasa', 'Satuan', 'Vol', 'Harga', 'Pajak (%)', 'Total', 'Keterangan'].forEach((h, i) => {
      const c = ws7.getCell(r, i + 1);
      c.value = h; c.font = { bold: true }; c.fill = subHeaderFill; c.border = thinBorder; c.alignment = { horizontal: 'center' };
    });
    r++;
    const startHps = r;
    (state.items || []).forEach((it, idx) => {
      const itemDec = state.priceDecision?.items?.[it.id] || {};
      const vol = Number(it.volume) || 0;
      const up = Number(itemDec.unitPrice) || 0;
      ws7.getCell(r, 1).value = idx + 1;
      ws7.getCell(r, 2).value = it.name || '-';
      ws7.getCell(r, 3).value = it.unit || '-';
      ws7.getCell(r, 4).value = vol;
      ws7.getCell(r, 5).value = up; ws7.getCell(r, 5).numFmt = numFmtDec;
      ws7.getCell(r, 6).value = Number(itemDec.pajak) || 0;
      ws7.getCell(r, 7).value = { formula: `D${r}*E${r}`, result: vol * up }; ws7.getCell(r, 7).numFmt = numFmtDec;
      ws7.getCell(r, 8).value = itemDec.keterangan || '-';
      for (let c = 1; c <= 8; c++) ws7.getCell(r, c).border = thinBorder;
      r++;
    });
    ws7.mergeCells(r, 1, r, 6); ws7.getCell(r, 1).value = 'Total'; ws7.getCell(r, 1).alignment = { horizontal: 'right' };
    ws7.getCell(r, 7).value = state.items.length ? { formula: `SUM(G${startHps}:G${r - 1})`, result: totalHps } : 0;
    ws7.getCell(r, 7).numFmt = numFmtDec;
    for (let c = 1; c <= 8; c++) { ws7.getCell(r, c).font = { bold: true }; ws7.getCell(r, c).fill = greenFill; ws7.getCell(r, c).border = thinBorder; }

    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safe = (pkg.code || d.number || 'DPP_Analisis_Pasar').toString().replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 60);
    a.href = url;
    a.download = `${safe}_V3.3.xlsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast('File Excel (.xlsx) V3.3 berhasil diekspor.');
  } catch (err) {
    console.error(err);
    showToast('Gagal mengekspor Excel: ' + (err.message || 'Kesalahan tidak diketahui'), true);
  }
}

async function exportExcelWithTemplate(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (typeof ExcelJS === 'undefined') {
    showToast('Library ExcelJS belum dimuat. Periksa koneksi internet Anda.', true);
    event.target.value = '';
    return;
  }
  try {
    showToast('Memproses template Excel...');
    const arrayBuffer = await file.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(arrayBuffer);

    const pkg = state.package || {};
    const analysis = state.analysis || {};
    const decision = state.decision || {};
    const wsUtama = workbook.getWorksheet('Form Utama') || workbook.worksheets[0];
    if (wsUtama) {
      wsUtama.getCell('C4').value = pkg.code || '';
      wsUtama.getCell('C5').value = pkg.name || '';
      wsUtama.getCell('C6').value = pkg.opd || '';
      wsUtama.getCell('C7').value = pkg.ppk || '';
      wsUtama.getCell('C8').value = pkg.fund || '';
      wsUtama.getCell('C9').value = pkg.year || '';
      wsUtama.getCell('C10').value = pkg.location || '';
      wsUtama.getCell('C11').value = pkg.date || '';
      wsUtama.getCell('C12').value = pkg.need || '';
      wsUtama.getCell('C15').value = analysis.availability || '';
      wsUtama.getCell('C16').value = analysis.volume || '';
      wsUtama.getCell('C17').value = analysis.capability || '';
      wsUtama.getCell('C18').value = analysis.category || '';
      wsUtama.getCell('C19').value = analysis.priceComparison || '';
      wsUtama.getCell('C20').value = analysis.conclusion || '';
      wsUtama.getCell('C23').value = decision.catalogue || '';
      wsUtama.getCell('C24').value = decision.method || '';
      wsUtama.getCell('C25').value = decision.executor || '';
      wsUtama.getCell('C26').value = Number(decision.packageValue) || 0;
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safe = (pkg.code || 'DPP_Analisis_Pasar').toString().replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 60);
    a.href = url;
    a.download = `${safe}_Dari_Template_V3.3.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Berhasil ekspor Excel dari template V3.3!');
  } catch (err) {
    console.error(err);
    showToast('Gagal memproses template Excel. Pastikan file berformat .xlsx valid.', true);
  } finally {
    event.target.value = '';
  }
}
