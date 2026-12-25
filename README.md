# Happy New Year 2027 — ASCII Fireworks by ps

An interactive, zero-dependency ASCII fireworks celebration website wishing **happy new year 2027 by ps** — complete with a live `3 → 2 → 1` countdown, shimmering water reflections, optional synthesized Web Audio fireworks sound effects, and a synchronized live code & telemetry panel.

---

## Features

- **Choreographed ASCII Countdown & Finale**
  - Giant woven-ASCII **`3` → `2` → `1`** countdown with rising launch rockets and ground fountains
  - Multi-layered fireworks show featuring directional gold chrysanthemum bursts, crimson hollow ring bursts, peonies, and radiating flashes
  - Swirling ember particles converging into **`HAPPY NEW YEAR 2027`**, **`BY PS`**, and **`happy new year 2027 by ps`**
  - Continuous flanking celebration bursts during the finale (or toggle auto-loop to replay the countdown automatically)
- **Atmosphere & Physics**
  - Pure HTML5 `<canvas>` monospace cell-grid renderer with two-pass phosphor bloom
  - Animated diagonal shimmer wave across woven ASCII lettering
  - Dynamic water horizon with rippled mirror reflections of the fireworks above
  - Subtle twinkling starfield and CRT scanline sheen
- **Interactive Sky**
  - Click or tap anywhere in the sky to launch extra gold and crimson ASCII fireworks
- **Live Telemetry HUD & Scrolling Code Viewer**
  - Real-time counters for elapsed time (`t`), `rising` rockets, `bursts`, active `sparks`, and `lit cells`
  - Synchronized JavaScript choreography viewer highlighting the active scene (`countdown()`, `show()`, `finale()`, `crown()`)
- **Optional Synthesized Audio (No External Files)**
  - Pure Web Audio API rising whooshes, burst booms, and finale chimes (muted by default; toggle on with one click)
- **Zero Build Step & Fully Responsive**
  - Pure HTML, CSS, and vanilla JavaScript — adapts cleanly to desktop and mobile screens

---

## Controls & Shortcuts

| Control | Shortcut | Action |
| --- | --- | --- |
| `3` / `2` / `1` / `Show` / `2027` | — | Jump directly to any phase |
| **Replay** | `R` | Restart the full `3 → 2 → 1` countdown |
| **Pause / Play** | `Space` | Pause or resume the animation |
| **Sound** | `M` | Toggle synthesized fireworks SFX |
| **Auto-Loop** | — | Automatically loop back to the countdown after the finale |
| **Code Panel** | `C` | Show or hide the live scrolling code viewer |
| **Fullscreen** | `F` | Toggle fullscreen mode |
| Click / Tap sky | — | Launch a custom firework burst at your cursor |

---

## Getting Started

### Option 1: Open directly
Simply open `index.html` in any modern web browser. No installation or build step is required.

### Option 2: Run with a local server
```bash
# Using Node.js (npx)
npx serve .

# Or using Python
python -m http.server 4173
```
Then visit `http://localhost:4173` in your browser.

---

## Deploy on GitHub Pages

Since this is a pure static site:
1. Open your repository **Settings → Pages**.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Choose the **`main`** branch and **`/ (root)`** folder, then click **Save**.
4. Your site will be live at `https://nikola36900-debug.github.io/happy-new-year/`.

---

## Project Structure

```text
happy-new-year/
├── index.html   # Page structure, top control bar, canvas stage, HUD & code panel
├── styles.css   # Theme palette, responsive layout, CRT sheen & HUD styling
├── app.js       # ASCII grid renderer, particle physics, choreography & Web Audio SFX
└── README.md    # Documentation
```

---

## Customization

You can easily personalize the wish or visual style in `app.js` and `styles.css`:
- **Change the text or signature:** Search for `HAPPY`, `NEW YEAR`, `2027`, `BY PS`, and `happy new year 2027 by ps` in `app.js` and `index.html`.
- **Change the colors:** Edit `PALETTE` at the top of `app.js` and CSS variables under `:root` in `styles.css`.
- **Adjust the ASCII fill texture:** Edit `FILL_STREAM` in `app.js`.

---

Made with code & ASCII sparks — **happy new year 2027 by ps**.
