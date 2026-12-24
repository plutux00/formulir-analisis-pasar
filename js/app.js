function renderAll() {
  renderItems();
  renderCatalog();
  renderPrices();
  renderSpecs();
  renderHpsSection();
  renderDppPreview();
  renderSummary();
  if (typeof renderProviderEvaluation === 'function') renderProviderEvaluation();
  bindValues();
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

(function init() {
  initUIListeners();
  initStorageListeners();
  initPrintListeners();

  let saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
  let restoredFromBackup = false;
  if (saved) {
    try {
      const d = JSON.parse(saved);
      Object.assign(state, d);
      normalizeStateData();
    } catch (e) {
      const backup = localStorage.getItem(BACKUP_STORAGE_KEY);
      if (backup) {
        try {
          const recovered = JSON.parse(backup);
          if (recovered.package && Array.isArray(recovered.items)) {
            Object.assign(state, recovered);
            normalizeStateData();
            restoredFromBackup = true;
          }
        } catch (backupError) { /* backup juga tidak valid */ }
      }
    }
  } else {
    const backup = localStorage.getItem(BACKUP_STORAGE_KEY);
    if (backup) {
      try {
        const recovered = JSON.parse(backup);
        if (recovered.package && Array.isArray(recovered.items)) {
          Object.assign(state, recovered);
          normalizeStateData();
          restoredFromBackup = true;
        }
      } catch (backupError) { /* tidak ada cadangan valid */ }
    }
  }

  if (!state.items.length) addItem();
  renderAll();
  hasUnsavedChanges = false;
  setSaveStatus(restoredFromBackup ? 'Dipulihkan dari cadangan' : (saved ? 'Data dimuat' : 'Belum tersimpan'), restoredFromBackup ? 'saved' : 'idle');
  if (restoredFromBackup) showToast('Data dipulihkan dari cadangan lokal. Segera periksa dan simpan kembali.');
})();
