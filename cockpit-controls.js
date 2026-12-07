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
    '.cdBtn:disabled{opacity:.42;cursor:not-allowed}',
    '.cdBtn[aria-pressed="true"]{border-color:#69dca2;background:linear-gradient(180deg,#174b3b,#102d28);color:#d8ffe9}',
    '.cdBtn.start{border-color:#d18b45;background:linear-gradient(180deg,#71421c,#3a2415);color:#ffe4b4}',
    '.cdBtn.start:disabled{opacity:.4;cursor:not-allowed}',
    '.cdBtn small{display:block;margin-top:4px;font-size:8px;font-weight:600;letter-spacing:.25px;color:#9fb2c3}',
    '#cdStatus,#cdServiceStatus{margin-top:11px;padding:9px 10px;border-radius:8px;border:1px solid #293e50;background:#081522;color:#9fb6c7;font-size:10px;line-height:1.45;min-height:34px}',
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
    '<p class="cdSub">At the gate, switch on the battery, start the APU, wait for it to come online, then start each engine. Fuel pumps and APU bleed come on automatically for this sequence.</p>',
    '<div class="cdSection"><div class="cdLabel">ELECTRICAL & FUEL</div><div class="cdGrid">',
    '<button class="cdBtn" data-control="battery" aria-pressed="false">BATTERY<small>MASTER BUS</small></button>',
    '<button class="cdBtn" data-control="pumps" aria-pressed="false">FUEL PUMPS<small>ALL PUMPS</small></button>',
    '<button class="cdBtn" data-control="apu" aria-pressed="false">APU<small>MASTER START / STOP</small></button>',
    '<button class="cdBtn" data-control="apuBleed" aria-pressed="false">APU BLEED<small>START AIR</small></button>',
    '<button class="cdBtn" data-control="crossBleed" aria-pressed="false">CROSS-BLEED<small>ENGINE START AIR</small></button>',
    '</div><div id="cdChecklist"><span class="cdPill" data-pill="battery">BATTERY OFF</span><span class="cdPill" data-pill="pumps">FUEL OFF</span><span class="cdPill" data-pill="apu">APU OFF</span><span class="cdPill" data-pill="engines">ENGINES OFF</span></div></div>',
    '<div class="cdSection"><div class="cdLabel">ENGINE CONTROLS</div><div class="cdGrid">',
    '<button class="cdBtn start" id="cdEngineStart" type="button">ENGINE START<small>START SEQUENCE</small></button>',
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
    '<button class="cdBtn" data-action="brakes">WHEEL BRAKES<small>PRESS · SPACE</small></button>',
    '</div></div>',
    '<div class="cdSection"><div class="cdLabel">CABIN SIGNS & CHIME</div><div class="cdGrid">',
    '<button class="cdBtn" data-seatbelt-mode="AUTO" aria-pressed="false">BELTS AUTO<small>FOLLOW AIRCRAFT STATE</small></button>',
    '<button class="cdBtn" data-seatbelt-mode="ON" aria-pressed="false">BELTS ON<small>FORCE SIGN ON</small></button>',
    '<button class="cdBtn" data-seatbelt-mode="OFF" aria-pressed="false">BELTS OFF<small>FORCE SIGN OFF</small></button>',
    '<button class="cdBtn" data-cabin-chime type="button">ATTENDANT CHIME<small>PLAY CABIN CHIME</small></button>',
    '</div><div id="cdCabinStatus" role="status" aria-live="polite">Seatbelt sign mode: AUTO.</div></div>',
    '<div class="cdSection"><div class="cdLabel">GROUND SERVICES · AT GATE</div><div class="cdGrid">',
    '<button class="cdBtn" data-service="gpu" aria-pressed="false">GPU POWER<small>CONNECT / DISCONNECT</small></button>',
    '<button class="cdBtn" data-service="fuel">REFUEL<small>ADD FUEL</small></button>',
    '<button class="cdBtn" data-service="catering">CATERING<small>DISPATCH TRUCK</small></button>',
    '<button class="cdBtn" data-service="pushback">PUSHBACK<small>REQUEST TUG</small></button>',
    '</div><div id="cdServiceStatus" role="status" aria-live="polite">Stop at a gate to request ground services.</div></div>',
    '<div class="cdSection"><div class="cdLabel">FIRE SUPPRESSION</div><p class="cdSub">Pull the matching handle to isolate fuel and bleed air. With an active FIRE warning, press either discharge button to use a bottle.</p><div class="cdGrid">',
    '<button class="cdBtn" data-fire="L" aria-pressed="false">ENG 1 FIRE<small>PULL HANDLE</small></button>',
    '<button class="cdBtn" data-fire="R" aria-pressed="false">ENG 2 FIRE<small>PULL HANDLE</small></button>',
    '<button class="cdBtn" data-fire="A" aria-pressed="false">APU FIRE<small>PULL HANDLE</small></button>',
    '<button class="cdBtn" data-discharge="1" type="button">DISCH 1<small>FIRE BOTTLE</small></button>',
    '<button class="cdBtn" data-discharge="2" type="button">DISCH 2<small>FIRE BOTTLE</small></button>',
    '</div><div id="cdFireStatus" role="status" aria-live="polite">No active fire. Pulling a handle isolates its system.</div></div>',
    '<div id="cdStatus" role="status" aria-live="polite">Switch on the battery, then start the APU.</div>'
  ].join('');

  document.body.append(toggle, panel);

  const controls = window._skyCockpitControls;
  const status = panel.querySelector('#cdStatus');
  const serviceStatus = panel.querySelector('#cdServiceStatus');
  const start = panel.querySelector('#cdEngineStart');

  function say(message, kind) {
    if (status.textContent !== message) status.textContent = message;
    const className = kind || '';
    if (status.className !== className) status.className = className;
  }

  function renderControls() {
    if (!controls) {
      say('Aircraft controls are not available. Reload the simulator and try again.', 'warn');
      return;
    }
    const aircraft = controls.getState();
    const pills = {
      battery: ['BATTERY ', aircraft.battery],
      pumps: ['FUEL ', aircraft.fuelPumps],
      apu: ['APU ', aircraft.apuRunning || aircraft.apuSpooling],
      engines: ['ENGINES ', aircraft.leftEngine === 'RUNNING' && aircraft.rightEngine === 'RUNNING']
    };
    Object.keys(pills).forEach(function (key) {
      const on = pills[key][1];
      const pill = panel.querySelector('[data-pill="' + key + '"]');
      const button = panel.querySelector('[data-control="' + key + '"]');
      pill.classList.toggle('on', on);
      pill.textContent = pills[key][0] + (on ? 'ON' : 'OFF');
      if (button) button.setAttribute('aria-pressed', String(on));
    });
    panel.querySelector('[data-control="apu"]').setAttribute('aria-pressed', String(aircraft.apuRunning || aircraft.apuSpooling));
    panel.querySelectorAll('[data-seatbelt-mode]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-seatbelt-mode') === aircraft.seatbeltMode));
    });
    panel.querySelector('#cdCabinStatus').textContent = 'Seatbelt sign ' + (aircraft.seatbeltSignOn ? 'ON' : 'OFF') + ' · mode ' + aircraft.seatbeltMode + '.';
    const fireLeft = panel.querySelector('[data-fire="L"]');
    const fireRight = panel.querySelector('[data-fire="R"]');
    const fireApu = panel.querySelector('[data-fire="A"]');
    const setFireHandle = function (button, pulled, fire) {
      button.setAttribute('aria-pressed', String(pulled));
      button.classList.toggle('start', fire);
      button.querySelector('small').textContent = pulled
        ? 'PULLED · PRESS TO RESET'
        : fire ? 'FIRE · PULL HANDLE' : 'PULL HANDLE';
    };
    setFireHandle(fireLeft, aircraft.fireHandleLeft, aircraft.fireLeft);
    setFireHandle(fireRight, aircraft.fireHandleRight, aircraft.fireRight);
    setFireHandle(fireApu, aircraft.fireHandleApu, aircraft.fireApu);
    panel.querySelector('[data-control="apuBleed"]').setAttribute('aria-pressed', String(aircraft.apuBleed));
    panel.querySelector('[data-control="crossBleed"]').setAttribute('aria-pressed', String(aircraft.crossBleed));
    panel.querySelector('[data-service="gpu"]').setAttribute('aria-pressed', String(aircraft.externalPower));
    panel.querySelectorAll('[data-service]').forEach(function (button) {
      button.disabled = !aircraft.atGate || aircraft.pushingBack;
    });
    panel.querySelector('[data-service="pushback"]').querySelector('small').textContent =
      aircraft.pushingBack ? 'IN PROGRESS' : 'REQUEST TUG';
    panel.querySelector('[data-discharge="1"]').disabled=!aircraft.fireTarget||!aircraft.fireActive||!aircraft.bottle1;
    panel.querySelector('[data-discharge="2"]').disabled=!aircraft.fireTarget||!aircraft.fireActive||!aircraft.bottle2;
    const fireStatus = panel.querySelector('#cdFireStatus');
    const fireName = aircraft.fireTarget === 'A' ? 'APU' : aircraft.fireTarget === 'L' ? 'ENG 1' : aircraft.fireTarget === 'R' ? 'ENG 2' : '';
    const fireHandlePulled = aircraft.fireTarget === 'A' ? aircraft.fireHandleApu
      : aircraft.fireTarget === 'L' ? aircraft.fireHandleLeft
        : aircraft.fireTarget === 'R' ? aircraft.fireHandleRight : false;
    const activeFire = aircraft.fireLeft ? 'ENG 1' : aircraft.fireRight ? 'ENG 2' : aircraft.fireApu ? 'APU' : '';
    if (fireName && aircraft.fireActive) {
      fireStatus.textContent = fireName + ' FIRE · system isolated. Press an enabled DISCH button to extinguish.';
    } else if (fireName && fireHandlePulled) {
      fireStatus.textContent = fireName + (aircraft.bottle1 === false || aircraft.bottle2 === false
        ? ' fire extinguished. Reset the handle when ready.'
        : ' handle pulled; no active fire detected.');
    } else if (activeFire) {
      fireStatus.textContent = activeFire + ' FIRE WARNING · pull its handle, then discharge a bottle.';
    } else {
      fireStatus.textContent = 'No active fire. Pulling a handle isolates its system.';
    }

    const gate = aircraft.start === 'gate';
    const gateComplete = gate && aircraft.gateStartStep === 'COMPLETE';
    const bothRunning = aircraft.leftEngine === 'RUNNING' && aircraft.rightEngine === 'RUNNING';
    const gateReady = aircraft.powered && aircraft.apuRunning && aircraft.apuBleed;
    start.disabled = aircraft.starting || gateComplete || (gate && !gateReady) || (!gate && bothRunning);
    const startLabel = gate
      ? aircraft.gateStartStep === 'WAIT_L' ? 'START ENGINE 1'
        : gateComplete ? 'ENGINES RUNNING' : 'START ENGINE 2'
      : bothRunning ? 'ENGINES RUNNING' : 'ENGINE START';
    if (start.firstChild.nodeValue !== startLabel) start.firstChild.nodeValue = startLabel;
    const startNote = start.querySelector('small');
    const noteText = aircraft.starting ? 'STARTING…' : gate ? 'ONE ENGINE AT A TIME' : 'START SEQUENCE';
    if (startNote.textContent !== noteText) startNote.textContent = noteText;

    if (gate && !aircraft.powered) say('Gate is cold and dark. Switch on the battery to power the aircraft.', 'warn');
    else if (gate && !aircraft.fuelPumps) say('Fuel pumps will switch on automatically when you start the APU.', 'warn');
    else if (gate && aircraft.apuSpooling) say('APU starting. Wait for it to come online before starting an engine.', 'warn');
    else if (gate && !aircraft.apuRunning) say('Start the APU. The engine start button will unlock when it is ready.', 'warn');
    else if (gate && !aircraft.apuBleed) say('APU online. APU bleed is coming on; wait before starting an engine.', 'warn');
    else if (gate && aircraft.gateStartStep === 'WAIT_L') say('Engine 2 is stable. Start engine 1 when ready.', 'good');
    else if (gateComplete) say('Both engines are running. APU is off.', 'good');
    else if (gate) say('APU online. Start engine 2, then engine 1.', 'good');
    else if (aircraft.apuSpooling) say('APU starting.', 'good');
    else if (bothRunning) say('Both engines are running.', 'good');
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
    const beltButton = event.target.closest('[data-seatbelt-mode]');
    if (beltButton) {
      controls.setSeatbeltMode(beltButton.getAttribute('data-seatbelt-mode'));
      renderControls();
      return;
    }

    if (event.target.closest('[data-cabin-chime]')) {
      controls.playCabinChime();
      return;
    }

    const serviceButton = event.target.closest('[data-service]');
    if (serviceButton) {
      const result = controls.requestGroundService(serviceButton.getAttribute('data-service'));
      serviceStatus.textContent = result;
      return;
    }

    const controlButton = event.target.closest('[data-control]');
    if (controlButton) {
      const control = controlButton.getAttribute('data-control');
      if (control === 'battery') controls.toggleBattery();
      else if (control === 'pumps') controls.toggleFuelPumps();
      else if (control === 'apu') controls.toggleAPU();
      else if (control === 'apuBleed') controls.toggleAPUBleed();
      else if (control === 'crossBleed') controls.toggleCrossBleed();
      renderControls();
      return;
    }

    const fireButton = event.target.closest('[data-fire]');
    if (fireButton) {
      controls.pullFireHandle(fireButton.getAttribute('data-fire'));
      renderControls();
      return;
    }
    const dischargeButton = event.target.closest('[data-discharge]');
    if (dischargeButton) {
      controls.dischargeFireBottle(dischargeButton.getAttribute('data-discharge'));
      renderControls();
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
      controls.startEngines();
      renderControls();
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

  renderControls();
  window.setInterval(renderControls, 500);
})();