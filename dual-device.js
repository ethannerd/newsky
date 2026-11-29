(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const modal = $('dualFlightDeckModal');
  const openBtn = $('dualFlightDeckBtn');
  if (!modal || !openBtn) return;
  const callsign = $('dualCallsign');
  const status = $('dualPairStatus');
  const result = $('dualPairResult');
  const createBtn = $('dualCreateBtn');
  let pairUrl = '';

  function open() {
    const source = $('mpHomeCallsign') || $('radioMyCallInp');
    if (source && source.value && !callsign.value) callsign.value = source.value.trim().toUpperCase();
    modal.hidden = false;
    callsign.focus();
  }
  function close() { modal.hidden = true; }
  openBtn.addEventListener('click', open);
  $('dualFlightDeckClose').addEventListener('click', close);
  modal.addEventListener('click', (event) => { if (event.target === modal) close(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !modal.hidden) close(); });

  createBtn.addEventListener('click', async () => {
    const pilot = callsign.value.trim().toUpperCase();
    if (!pilot) { status.textContent = 'Enter your exact multiplayer callsign.'; callsign.focus(); return; }
    createBtn.disabled = true;
    result.hidden = true;
    status.textContent = 'Creating a secure pairing code…';
    try {
      const response = await fetch('/api/dual/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callsign: pilot }),
        cache: 'no-store'
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not create pairing code.');
      pairUrl = new URL(data.url, window.location.href).href;
      $('dualPairCode').textContent = data.code;
      $('dualPairLink').href = pairUrl;
      $('dualPairLink').textContent = 'Open dedicated PFD display ↗';
      result.hidden = false;
      status.textContent = 'Paired to ' + pilot + '. Leave this simulator running.';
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
