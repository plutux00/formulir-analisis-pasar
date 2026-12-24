function preparePrintView() {
  cleanupPrintView();
  const panels = document.querySelectorAll('section.panel:not(.skip-print)');
  panels.forEach(panel => {
    if (panel.id === 'dpp' || panel.id === 'hps') return;
    panel.querySelectorAll('input, select, textarea').forEach(el => {
      if (el.type === 'checkbox' || el.type === 'radio' || el.type === 'file' || el.type === 'hidden') return;
      if (el.closest('.no-print')) return;

      let text = '';
      if (el.tagName === 'SELECT') {
        const opt = el.options[el.selectedIndex];
        text = (opt && opt.value !== '') ? opt.text : '-';
      } else if (el.type === 'number') {
        const val = el.value;
        if (val === '' || val === null) {
          text = '-';
        } else {
          const num = Number(val);
          const isPrice = el.closest('td')?.classList.contains('text-right') || el.placeholder === '0' || (el.dataset.bind && el.dataset.bind.toLowerCase().includes('value'));
          text = (isPrice && Number.isFinite(num)) ? num.toLocaleString('id-ID') : String(val);
        }
      } else if (el.type === 'date') {
        text = el.value ? formatTanggalIndo(el.value) : '-';
      } else {
        text = el.value && el.value.trim() ? el.value : '-';
      }

      const mirror = document.createElement('div');
      mirror.className = 'print-mirror';
      mirror.textContent = text;
      el.classList.add('has-print-mirror');
      el.parentNode.insertBefore(mirror, el.nextSibling);
    });
  });
}

function cleanupPrintView() {
  document.querySelectorAll('.print-mirror').forEach(el => el.remove());
  document.querySelectorAll('.has-print-mirror').forEach(el => el.classList.remove('has-print-mirror'));
  document.body.classList.remove(
    'print-mode-all',
    'print-mode-portrait',
    'print-mode-landscape',
    'print-mode-hps-portrait',
    'print-separate-dpp-signature'
  );
  const dynStyle = document.getElementById('dynamic-page-orientation');
  if (dynStyle) dynStyle.remove();
  if (window._originalDocTitle) {
    document.title = window._originalDocTitle;
    delete window._originalDocTitle;
  }
}

function printMode(mode = 'all') {
  cleanupPrintView();
  preparePrintView();

  window._originalDocTitle = document.title;
  const rawNoDpp = (state.dpp?.number || state.package?.code || 'DPP').trim();
  const safeNoDpp = rawNoDpp.replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, '_');

  const style = document.createElement('style');
  style.id = 'dynamic-page-orientation';

  if (mode === 'all') {
    document.body.classList.add('print-mode-all');
    if (document.getElementById('separateDppSignature')?.checked) {
      document.body.classList.add('print-separate-dpp-signature');
    }
    document.title = `${safeNoDpp}_lengkap`;
    style.textContent = `
      @page { size: A4 portrait; margin: 10mm 20mm 20mm 30mm; }
      @page portrait-page { size: A4 portrait; margin: 10mm 20mm 20mm 30mm; }
      @page landscape-page { size: A4 landscape; margin: 12mm; }
      @page hps-portrait-page { size: A4 portrait; margin: 10mm 20mm 20mm 30mm; }
    `;
  } else if (mode === 'landscape') {
    document.body.classList.add('print-mode-landscape');
    document.title = `${safeNoDpp}_lampiran`;
    style.textContent = '@page { size: A4 landscape; margin: 12mm; } @page hps-portrait-page { size: A4 portrait; margin: 10mm 20mm 20mm 30mm; }';
  } else if (mode === 'hps-portrait') {
    document.body.classList.add('print-mode-hps-portrait');
    document.title = `${safeNoDpp}_hps`;
    style.textContent = '@page { size: A4 portrait; margin: 10mm 20mm 20mm 30mm; }';
  } else {
    document.body.classList.add('print-mode-portrait');
    if (document.getElementById('separateDppSignature')?.checked) {
      document.body.classList.add('print-separate-dpp-signature');
    }
    document.title = `${safeNoDpp}_utama`;
    style.textContent = '@page { size: A4 portrait; margin: 10mm 20mm 20mm 30mm; }';
  }
  document.head.appendChild(style);

  setTimeout(() => {
    window.print();
  }, 150);
}

function printDocument() {
  printMode('all');
}

function initPrintListeners() {
  window.addEventListener('beforeprint', () => {
    if (
      !document.body.classList.contains('print-mode-all') &&
      !document.body.classList.contains('print-mode-portrait') &&
      !document.body.classList.contains('print-mode-landscape') &&
      !document.body.classList.contains('print-mode-hps-portrait')
    ) {
      preparePrintView();
      document.body.classList.add('print-mode-all');
    }
  });
  window.addEventListener('afterprint', cleanupPrintView);
}
