(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const modal = $('dualFlightDeckModal');
  const openBtn = $('dualFlightDeckBtn');
  if (!modal || !openBtn) return;
  const status = $('dualPairStatus');
  const result = $('dualPairResult');
  const createBtn = $('dualCreateBtn');
  let pairUrl = '';

  function open() {
    modal.hidden = false;
    createBtn.focus();
  }
  function close() { modal.hidden = true; }
  openBtn.addEventListener('click', open);
  $('dualFlightDeckClose').addEventListener('click', close);
  modal.addEventListener('click', (event) => { if (event.target === modal) close(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !modal.hidden) close(); });

  createBtn.addEventListener('click', () => {
    if (!window.crypto || !window.crypto.getRandomValues) {
      status.textContent = 'Secure random code generation is unavailable in this browser.';
      return;
    }
    if (!window.SkyMP || !window.SkyMP.startDualPfd) {
      status.textContent = 'The simulator relay is not ready. Refresh and try again.';
      return;
    }
    createBtn.disabled = true;
    result.hidden = true;
    status.textContent = 'Starting the global relay and generating a pairing code…';
    try {
      const bytes = new Uint8Array(6);
      window.crypto.getRandomValues(bytes);
      const code = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
      window.SkyMP.startDualPfd(code);
      pairUrl = new URL('dual.html?code=' + code, window.location.href).href;
      $('dualPairCode').textContent = code;
      $('dualPairLink').href = pairUrl;
      $('dualPairLink').textContent = 'Open dedicated PFD display ↗';
      result.hidden = false;
      status.textContent = 'Pairing code active for 2 hours. Keep this simulator running and online.';
    } catch (error) {
      status.textContent = error.message || 'Pairing failed. Try again.';
    } finally {
      createBtn.disabled = false;
    }
  });
  $('dualCopyLink').addEventListener('click', async () => {
    if (!pairUrl) return;
    try {
      await navigator.clipboard.writeText(pairUrl);
      $('dualCopyLink').textContent = 'COPIED';
    } catch (_) {
      status.textContent = 'Copy was blocked by this browser. Use the link above or enter the code manually.';
    }
  });
})();
