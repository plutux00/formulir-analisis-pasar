function showToast(msg, isError = false) {
  const el = document.getElementById('toast');
  const txt = document.getElementById('toast-msg');
  const icon = el.querySelector('i');
  txt.textContent = msg;
  el.classList.remove('hidden');
  el.classList.add('flex');
  if (icon && typeof lucide !== 'undefined') {
    icon.setAttribute('data-lucide', isError ? 'alert-circle' : 'check-circle-2');
    icon.className = isError ? 'w-4 h-4 text-rose-400 shrink-0' : 'w-4 h-4 text-emerald-400 shrink-0';
    lucide.createIcons();
  }
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    el.classList.add('hidden');
    el.classList.remove('flex');
  }, 3200);
}

function showConfirm(msg, onConfirm) {
  const modal = document.getElementById('confirm-modal');
  document.getElementById('confirm-msg').textContent = msg;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  const okBtn = document.getElementById('confirm-ok');
  const cancelBtn = document.getElementById('confirm-cancel');
  const cleanup = () => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    okBtn.onclick = null;
    cancelBtn.onclick = null;
  };
  okBtn.onclick = () => { cleanup(); onConfirm(); };
  cancelBtn.onclick = cleanup;
}

function bindValues() {
  document.querySelectorAll('[data-bind]').forEach(el => {
    let path = el.dataset.bind.split('.'), obj = state;
    path.forEach((p, i) => {
      if (i === path.length - 1) {
        if (document.activeElement !== el) el.value = obj[p] ?? '';
      } else obj = obj[p] ?? (obj[p] = {});
    });
  });
  document.querySelectorAll('[data-check]').forEach(el => el.checked = !!state.checks[el.dataset.check]);
}

function setPath(path, value) {
  let p = path.split('.'), obj = state;
  for (let i = 0; i < p.length - 1; i++) obj = obj[p[i]] ?? (obj[p[i]] = {});
  obj[p.at(-1)] = value;
}

function initUIListeners() {
  document.addEventListener('input', e => {
    if (e.target.matches('[data-bind]') || e.target.matches('[data-check]')) {
      markDirty();
    }
    if (e.target.matches('[data-bind]')) {
      setPath(e.target.dataset.bind, e.target.value);
      if (e.target.dataset.bind.startsWith('dpp.') || e.target.dataset.bind === 'decision.method' || e.target.dataset.bind.startsWith('package.')) {
        renderDppPreview();
        renderHpsSection();
        updatePaguWarning();
      }
    }
    if (e.target.matches('[data-check]')) state.checks[e.target.dataset.check] = e.target.checked;
  });

  document.addEventListener('change', e => {
    if (e.target.matches('[data-bind]') || e.target.matches('[data-check]')) {
      markDirty();
    }
    if (e.target.matches('[data-bind]')) {
      setPath(e.target.dataset.bind, e.target.value);
      if (e.target.dataset.bind.startsWith('dpp.') || e.target.dataset.bind === 'decision.method' || e.target.dataset.bind.startsWith('package.')) {
        renderDppPreview();
        renderHpsSection();
        updatePaguWarning();
      }
    }
    if (e.target.matches('[data-check]')) state.checks[e.target.dataset.check] = e.target.checked;
  });

  document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.tabs button').forEach(x => x.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    document.getElementById(b.dataset.tab).classList.add('active');
    renderHpsSection();
    renderSummary();
    if (typeof renderProviderEvaluation === 'function') renderProviderEvaluation();
  }));
}
