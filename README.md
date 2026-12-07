# SkyDeck 737 Pro — Online 3D Flight Simulator

Fly a browser-based 3D flight simulator with interactive cockpits, aircraft and airports around the world, live weather, streamed terrain, multiplayer, and ATC.

**[Launch SkyDeck 737 Pro](https://milottc.github.io/skydeck)**

![Airliner on a lit runway at dusk in SkyDeck 737 Pro](src/assets/images/hero_skydeck_runway_1795051061701.jpg)

> SkyDeck is a simulation for entertainment and practice. It is not certified for real-world flight training, navigation, or operational use.

## What you can do

- Fly a range of aircraft from airports around the world, scenic locations, or custom coordinates.
- Choose a flight start, time of day, weather, and graphics quality. Adjust the graphics preset during flight or use Auto.
- View satellite or street-map terrain, streamed as you fly. Google imagery is available when configured with a Google Maps Platform API key.
- Use cockpit, chase, and other camera views; interact with cockpit controls and flight displays.
- Pair a second device for live PFD, navigation, and engine/system displays, shown together or one at a time.
- Practice with weather, icing, failures, emergency scenarios, AI traffic, and instant replay.
- Request airport ground services, including ground power, refueling, catering, and animated pushback; control the cabin seatbelt signs and attendant chime.
- Connect a supported Wii Remote from desktop Chrome or Edge using the **Connect Wii Remote** button. Pair it in your computer's Bluetooth settings first by holding **1 + 2**; use HTTPS or `localhost` so WebHID is available. Wii Remote support is not available in most mobile browsers, and Windows may require a compatible Wii Remote HID driver.
- Join multiplayer flights and use the ATC interface when connected to a running SkyDeck server.
- Play on desktop or touch devices. Keyboard, mouse, gamepad, and supported Wii Remote controls are available.

## Run locally

### Requirements

- Node.js 18 or newer
- npm
- A modern browser with WebGL enabled
- Internet access for live terrain, elevation, and other online resources

### Start the app

```sh
git clone https://github.com/milottc/newsky.git
cd newsky
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Set a different port with the `PORT` environment variable:

```sh
PORT=8080 npm start
```

The Node server serves the app and provides the WebSocket connection used by multiplayer and ATC. The frontend can also be hosted as static files, but online multiplayer requires a reachable server with WebSocket upgrades enabled.

## First flight

1. Select a flight mode and choose an aircraft.
2. Choose a departure airport or location, start state, time, and weather.
3. Select a graphics preset or leave it on Auto.
4. Start the flight. From **At gate**, open **Cockpit Systems**, switch on the battery, then start the APU. Fuel pumps and APU bleed come on automatically for the gate-start sequence. Wait for the APU to come online, then press **I** or **ENGINE START** to start engine 2 and again to start engine 1. Engine start plays the included `assets/STRTUP.wav` cue. Other start states begin with the engines running.
5. At a stand, use **Cockpit Systems → Ground Services** to connect ground power, refuel, dispatch catering, or request an animated pushback tug. The ATC panel also handles pushback clearance. Use **Cabin Signs & Chime** in Cockpit Systems to select seatbelt **AUTO / ON / OFF** or play the cabin chime; the included `assets/ATTEND.wav` is used for that cue.

## Keyboard controls

| Key | Action |
| --- | --- |
| `W` / `S` | Pitch |
| `A` / `D` | Roll |
| `Q` / `E` | Rudder |
| `Shift` / `Ctrl` | Increase / decrease throttle |
| `I` | Start engines |
| `F` | Cycle flaps |
| `1`–`5` | Select a flap setting |
| `G` | Toggle landing gear |
| `B` | Toggle spoilers |
| `Space` | Brakes |
| `P` | Autopilot |
| `T` | Autothrottle |
| `N` | Toggle thrust reversers while on the ground |
| `L` | Landing lights |
| `C` / `V` | Cycle camera views |
| `R` | Respawn |
| `F9` | Start or stop the instant replay |
| `J` | FMS / map |
| `K` | ATC |
| `O` | Cycle graphics quality |

Use the in-app **Controls** panel for the complete and current bindings, including touch controls and cockpit interactions. Keyboard controls can be ignored while interacting with text or selection fields.

## Graphics and environment

The simulator includes Low, Medium, High, Ultra, and Auto graphics settings. Quality scales cloud and precipitation density, shader detail, shadows, post-processing, and cockpit weather effects; Auto adjusts quality to help maintain frame rate. The sky responds to sun elevation and aircraft altitude, with aerial haze, layered weather clouds, cloud-immersion mist, and wind-angled rain or snow. High and Ultra add cloud lightning, god rays, and cockpit windshield rain/ice effects. Night lighting includes PAPI and runway-light glow, aircraft navigation and strobe lights, and landing-light beams. Procedural airport scenes include terminals, taxiway markings and A1-style direction signs, grass verge textures, and varied parked airliners including the Saab 340B. Streamed OpenStreetMap scenery adds detailed buildings, terrain-following roads, power lines, and satellite-informed tree clusters; animated wind-driven water waves also affect surface contact. Terrain and weather imagery are loaded as needed, so visual detail and startup time depend on your device and connection.

Airport scenes use procedural concrete/apron materials, taxiway and gate signs, terminals, hangars, service vehicles, and animated pushback equipment. No third-party pushback model is required. Terrain providers, browser engine libraries, elevation data, and some optional scene data are fetched from their configured online services. The app also uses browser storage for settings and optional offline caches. A Google Maps API key is optional; without one, the app uses its default imagery provider.

## Warning audio

Warning and callout audio is configured in `AVIATION_AUDIO_CONFIG` in `game.js`; filenames are relative to `assets/` by default. Choose **Match selected aircraft**, **Boeing**, **McDonnell Douglas (MD)**, or **Airbus** under Options. Some phrases intentionally share the closest available recording. If a clip is missing or playback is blocked by the browser, the simulator retries when possible.

The alert interface is available in the browser console:

```js
window.aviationAlerts.trigger('demo-alert', 'pullUp', 0, 1800);
window.aviationAlerts.resolve('demo-alert');
```

Lower priority numbers take precedence. `silence()` mutes alert playback; `resume()` re-enables it.

## Development

```sh
npm run dev      # Run the app and WebSocket server
npm start        # Alias for npm run dev
npm run build    # Check server.js syntax
npm run lint     # Check server.js syntax
```

`build` and `lint` currently run `node --check server.js`; they do not bundle or compile the browser code.

### Main files

| Path | Purpose |
| --- | --- |
| `index.html` | Simulator interface, flight setup, and browser script imports |
| `game.js` | Babylon.js scene, aircraft simulation, weather, controls, and UI logic |
| `server.js` | Static hosting, multiplayer WebSocket server, ATC, and API routes |
| `atc.html` | ATC interface |
| `cockpit-controls.js` | Cockpit and control-desk integrations |
| `gamepad.js`, `wii.js` | Additional input integrations |
| `loc.js` | Location-related data and behavior |
| `assets/` | Models, audio, and other static assets |

## Server endpoints

When running locally, `GET /health` reports whether the server is available. The server also exposes live multiplayer and ATC information at `/api/players`, `/api/centers`, `/api/atc`, and `/api/rooms`. `/api/osm-buildings` serves building, road, and power-line data when its upstream OpenStreetMap service is available.

## Contributing

Keep changes focused and follow existing patterns in the relevant files. Before opening a pull request, run:

```sh
npm run build
npm run lint
```
