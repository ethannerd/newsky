(function () {
  'use strict';

  const style = document.createElement('style');
  style.textContent = [
    '#cockpitDeckToggle{position:fixed;right:16px;bottom:18px;z-index:100201;display:none;padding:11px 15px;border:1px solid #4aa9bc;border-radius:9px;background:rgba(7,17,29,.94);color:#dffaff;font:800 11px/1.2 system-ui;letter-spacing:1.2px;box-shadow:0 8px 26px #0009;cursor:pointer;pointer-events:auto}',
    'body.cockpit #cockpitDeckToggle{display:block}',
    '#cockpitDeckPanel{position:fixed;right:16px;bottom:64px;z-index:100202;width:min(360px,calc(100vw - 24px));max-height:min(76vh,620px);overflow:auto;padding:14px;border:1px solid #42647b;border-radius:14px;background:linear-gradient(155deg,rgba(13,27,43,.98),rgba(3,9,17,.98));box-shadow:0 20px 60px #000b;color:#e6f4ff;font-family:system-ui,-apple-system,Segoe UI,sans-serif;pointer-events:auto}',
    '#cockpitDeckPanel[hidden]{display:none}',
    '.cdHead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px}',
    '.cdHead strong{font-size:12px;letter-spacing:1.6px;color:#a5f3fc}',
    '.cdClose{border:0;background:transparent;color:#a8bbcc;font-size:22px;line-height:1;cursor:pointer;padding:2px 6px}',
    '.cdSub{font-size:10px;line-height:1.5;color:#93a9bb;margin:0 0 12px}',
    '.cdSection{margin-top:12px;padding-top:10px;border-top:1px solid #263b4e}',
    '.cdLabel{font-size:9px;font-weight:900;letter-spacing:1.5px;color:#72c9d8;margin-bottom:7px}',
    '.cdGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}',
    '.cdBtn{min-height:54px;padding:8px 5px;border:1px solid #385166;border-radius:9px;background:linear-gradient(180deg,#203247,#111e2d);color:#dbe8f2;font:800 10px/1.25 system-ui;letter-spacing:.55px;cursor:pointer;touch-action:manipulation;transition:transform .08s,border-color .12s,background .12s}',
    '.cdBtn:active{transform:translateY(1px);background:#29465b}',
    '.cdBtn[aria-pressed="true"]{border-color:#69dca2;background:linear-gradient(180deg,#174b3b,#102d28);color:#d8ffe9}',
    '.cdBtn.start{border-color:#d18b45;background:linear-gradient(180deg,#71421c,#3a2415);color:#ffe4b4}',
    '.cdBtn.start:disabled{opacity:.4;cursor:not-allowed}',
    '.cdBtn small{display:block;margin-top:4px;font-size:8px;font-weight:600;letter-spacing:.25px;color:#9fb2c3}',
    '#cdStatus{margin-top:11px;padding:9px 10px;border-radius:8px;border:1px solid #293e50;background:#081522;color:#9fb6c7;font-size:10px;line-height:1.45;min-height:34px}',
    '#cdStatus.good{color:#9af0c0;border-color:#2a634a}',
    '#cdStatus.warn{color:#ffd18b;border-color:#765323}',
    '#cdChecklist{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '.cdPill{padding:4px 7px;border:1px solid #34495b;border-radius:20px;color:#9fb2c3;font:700 8px system-ui;letter-spacing:.5px}',
    '.cdPill.on{color:#9af0c0;border-color:#347a59;background:#0b2b20}',
    '@media(max-width:520px){#cockpitDeckPanel{right:8px;bottom:58px;width:calc(100vw - 16px);padding:11px}.cdBtn{min-height:50px}}'
  ].join('');
  document.head.appendChild(style);

  const toggle = document.createElement('button');
  toggle.id = 'cockpitDeckToggle';
  toggle.type = 'button';
  toggle.textContent = '✈ COCKPIT SYSTEMS';
  toggle.setAttribute('aria-expanded', 'false');

  const panel = document.createElement('section');
  panel.id = 'cockpitDeckPanel';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Interactive cockpit controls');
  panel.innerHTML = [
    '<div class="cdHead"><strong>FLIGHT DECK · CONTROL STAND</strong><button class="cdClose" type="button" aria-label="Close cockpit controls">×</button></div>',
    '<p class="cdSub">Tap a control to operate the simulator. Battery and fuel switches are training interlocks for the engine-start command.</p>',
    '<div class="cdSection"><div class="cdLabel">ELECTRICAL & FUEL</div><div class="cdGrid">',
    '<button class="cdBtn" data-switch="bat1" aria-pressed="false">BATTERY 1<small>DC BUS</small></button>',
    '<button class="cdBtn" data-switch="bat2" aria-pressed="false">BATTERY 2<small>DC BUS</small></button>',
    '<button class="cdBtn" data-switch="fuel" aria-pressed="false">FUEL PUMPS<small>FUEL SUPPLY</small></button>',
    '</div><div id="cdChecklist"><span class="cdPill" data-pill="bat1">BAT 1 OFF</span><span class="cdPill" data-pill="bat2">BAT 2 OFF</span><span class="cdPill" data-pill="fuel">FUEL OFF</span></div></div>',
    '<div class="cdSection"><div class="cdLabel">ENGINE CONTROLS</div><div class="cdGrid">',
    '<button class="cdBtn start" id="cdEngineStart" type="button" disabled>ENGINE START<small>BOTH · I KEY</small></button>',
    '<button class="cdBtn" data-action="throttleUp">THROTTLE +<small>INCREASE</small></button>',
    '<button class="cdBtn" data-action="throttleDown">THROTTLE −<small>REDUCE</small></button>',
    '</div></div>',
    '<div class="cdSection"><div class="cdLabel">AIRCRAFT CONTROLS</div><div class="cdGrid">',
    '<button class="cdBtn" data-action="gear">GEAR<small>TOGGLE · G</small></button>',
    '<button class="cdBtn" data-action="spoilers">SPOILERS<small>TOGGLE · B</small></button>',
    '<button class="cdBtn" data-action="reversers">REVERSERS<small>TOGGLE · N</small></button>',
    '<button class="cdBtn" data-action="flapsUp">FLAPS UP<small>DETENT 1</small></button>',
    '<button class="cdBtn" data-action="flapsDown">FLAPS DOWN<small>DETENT 5</small></button>',
    '<button class="cdBtn" data-action="autopilot">AUTOPILOT<small>TOGGLE · P</small></button>',
    '<button class="cdBtn" data-action="camera">CAMERA<small>CHANGE VIEW · C</small></button>',
    '<button class="cdBtn" data-action="brakes">WHEEL BRAKES<small>HOLD / RELEASE</small></button>',
    '</div></div>',
    '<div id="cdStatus" role="status" aria-live="polite">Switch on both batteries and fuel pumps before requesting engine start.</div>'
  ].join('');

  document.body.append(toggle, panel);

  const state = { bat1: false, bat2: false, fuel: false, throttleTimer: null };
  const status = panel.querySelector('#cdStatus');
  const start = panel.querySelector('#cdEngineStart');

  function say(message, kind) {
    status.textContent = message;
    status.className = kind || '';
  }

  function ready() {
    return state.bat1 && state.bat2 && state.fuel;
  }

  function renderSwitches() {
    ['bat1', 'bat2', 'fuel'].forEach(function (key) {
      const on = state[key];
      const button = panel.querySelector('[data-switch="' + key + '"]');
      const pill = panel.querySelector('[data-pill="' + key + '"]');
      button.setAttribute('aria-pressed', String(on));
      pill.classList.toggle('on', on);
      pill.textContent = (key === 'bat1' ? 'BAT 1 ' : key === 'bat2' ? 'BAT 2 ' : 'FUEL ') + (on ? 'ON' : 'OFF');
    });
    start.disabled = !ready();
    if (ready()) say('Electrical buses and fuel pumps ready. Engine start is enabled.', 'good');
    else say('Engine start locked: turn on BAT 1, BAT 2 and FUEL PUMPS.', 'warn');
  }

  function sendKey(key, code) {
    const down = new KeyboardEvent('keydown', { key: key, code: code, bubbles: true, cancelable: true });
    const up = new KeyboardEvent('keyup', { key: key, code: code, bubbles: true, cancelable: true });
    document.dispatchEvent(down);
    document.dispatchEvent(up);
  }

  function pulseKey(key, code, duration) {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: key, code: code, bubbles: true, cancelable: true }));
    window.setTimeout(function () {
      document.dispatchEvent(new KeyboardEvent('keyup', { key: key, code: code, bubbles: true, cancelable: true }));
    }, duration);
  }

  // Keep the simulator's documented I-key start sequence behind the panel interlocks.
  document.addEventListener('keydown', function (event) {
    if (String(event.key).toLowerCase() !== 'i' || !document.body.classList.contains('cockpit')) return;
    if (!ready()) {
      event.preventDefault();
      event.stopImmediatePropagation();
      say('Start inhibited. Turn on BAT 1, BAT 2 and FUEL PUMPS first.', 'warn');
    }
  }, true);

  toggle.addEventListener('click', function () {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
    toggle.textContent = panel.hidden ? '✈ COCKPIT SYSTEMS' : '✈ HIDE SYSTEMS';
  });
  panel.querySelector('.cdClose').addEventListener('click', function () {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = '✈ COCKPIT SYSTEMS';
  });

  panel.addEventListener('click', function (event) {
    const switchButton = event.target.closest('[data-switch]');
    if (switchButton) {
      const key = switchButton.getAttribute('data-switch');
      state[key] = !state[key];
      renderSwitches();
      return;
    }

    const action = event.target.closest('[data-action]');
    if (action) {
      const map = {
        gear: ['g', 'KeyG', 'Gear toggle sent to the simulator.'],
        spoilers: ['b', 'KeyB', 'Spoiler toggle sent to the simulator.'],
        reversers: ['n', 'KeyN', 'Thrust reverser command sent.'],
        flapsUp: ['1', 'Digit1', 'Flaps set to detent 1.'],
        flapsDown: ['5', 'Digit5', 'Flaps set to detent 5.'],
        autopilot: ['p', 'KeyP', 'Autopilot toggle sent to the simulator.'],
        camera: ['c', 'KeyC', 'Camera change requested.'],
        throttleUp: ['Shift', 'ShiftLeft', 'Throttle increase requested.'],
        throttleDown: ['Control', 'ControlLeft', 'Throttle decrease requested.'],
        brakes: [' ', 'Space', 'Wheel brake command sent.']
      };
      const actionName = action.getAttribute('data-action');
      const keyData = map[actionName];
      if (keyData) {
        if (actionName === 'throttleUp' || actionName === 'throttleDown') pulseKey(keyData[0], keyData[1], 180);
        else if (actionName === 'brakes') pulseKey(keyData[0], keyData[1], 320);
        else sendKey(keyData[0], keyData[1]);
        say(keyData[2], 'good');
      }
      return;
    }

    const engineStartButton = event.target.closest('#cdEngineStart');
    if (engineStartButton) {
      if (!ready()) {
        say('Start inhibited. Enable both batteries and fuel pumps.', 'warn');
        return;
      }
      sendKey('i', 'KeyI');
      start.disabled = true;
      start.replaceChildren(document.createTextNode('START SENT'));
      const startNote = document.createElement('small');
      startNote.textContent = 'BOTH ENGINES';
      start.appendChild(startNote);
      say('Engine-start command sent to the simulator (I). Watch the main flight display for aircraft response.', 'good');
    }
  });

  const observer = new MutationObserver(function () {
    if (!document.body.classList.contains('cockpit')) {
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.textContent = '✈ COCKPIT SYSTEMS';
    }
  });
  observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  renderSwitches();
})();