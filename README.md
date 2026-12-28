# Crease to Cap

**Time your shots, build your career, and earn your national cap.**

Crease to Cap is a browser-based 3D cricket game built with Three.js, vanilla JavaScript, and a lightweight Express server. It combines responsive batting, bowling, and fielding gameplay with deep career, manager, tournament, and customization modes—packaged as an installable Progressive Web App (PWA).

---

## Features

### 3D Gameplay & Broadcast Presentation
- **Batting, Bowling & Fielding**: Play with keyboard controls, click-and-drag swipe batting, lofted/cheeky shots, focus slow-motion, manual running, bowling modes, and keeper/catching drills.
- **Multiple Camera Angles**: Switch between `classic`, `tv`, `pro_low`, `wide`, `bowler_close`, and `side_on` camera presets.
- **Realistic 3D Players & Kits**:
  - Procedural 3D player models with textured jersey atlases, knit weave shading, helmet comfort liners/stem-guards/front crests, cap seams, pad buckles, and waist hardware.
  - Curved rear jersey **back-plates** displaying player surnames and bold `0–99` numbers with automatic contrast-solved ink and separate **Test whites** vs. **Limited-Overs (LOI)** styling.
  - **Verified Jersey Numbers (`TC.JerseyNumbers`)**: Includes real-world numbers for international players (339/573 men's and 82/374 women's rosters) plus iconic legends, with deterministic collision-free fallback numbering for unlisted or domestic players.
- **Stadiums & Atmosphere**: Dozens of international, domestic, iconic, gully, garden, and terrace grounds with crowd audio beds, weather/rain effects, and dynamic lighting.

### Game Modes
- **Quick Play**: Jump straight into a match with customizable sides, kits, and formats.
- **Pro Career**: Rise from U19 pathway and domestic leagues through international caps, milestones, seasons, records, and legacy tracking.
- **Manager Mode**: Run a club across auctions, drafts, tactics, rivalries, tours, challenges, and multi-season dynasties.
- **Tour Maker & Custom Tours**: Build bilateral series and tournaments with full squad pools, pre-match Playing XI selection, and real-time leaderboards (top run scorers, top wicket takers, fastest 50s, fastest 100s).

### Customization & Tools
- **Kit Studio (`src/qp-studio.js`)**: Customize jersey patterns (`yoke`, `chevron`, `fade`, `sides`, `sash`, `hoop`, `stripes`, `halves`, `panels`, `classic`), part colors, and presets with a live **FRONT / BACK** jersey preview.
- **Standalone Fantasy Draft**: Draft custom squads directly from the Studio.
- **Player Editor & Squad Manager (`src/squad-xi.js`)**: Add new players or edit existing default and custom players—including name, batting/bowling hand, bowling style, wicketkeeper status, ratings, jersey number (`0–99`), and shirt name—saved locally in the browser.
- **Accessibility & Localization**: High-contrast options, reduced-motion support, keyboard shortcuts modal, and multi-language packs.

---

## Tech Stack

- **3D Engine**: [Three.js](https://threejs.org/) (bundled locally in `vendor/three.min.js`)
- **Frontend**: Vanilla JavaScript (`TC.*` modular namespace), HTML5, modular CSS
- **Server**: Node.js (`>=22`) + Express 5 (`server.js`)
- **PWA / Offline Shell**: Web App Manifest (`manifest.webmanifest`) and Service Worker (`sw.js`)
- **Persistence**: Client-side browser storage (`localStorage`) for custom kits, players, and saves

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) **22 or higher**

### Installation & Local Development

```bash
# Clone the repository
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>

# Install dependencies
npm install

# Start the local server
npm start
```

The app will be available at:

```text
http://localhost:3000
```

You can also customize the port with the `PORT` environment variable:

```bash
PORT=8080 npm start
```

---

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Starts the Express static/SPA server (`node server.js`) |
| `npm run dev` | Alias for `npm start` |
| `npm run build` | Build check placeholder (no bundler required; static files served directly) |
| `npm run lint` | Runs syntax validation on `server.js` (`node --check server.js`) |

---

## Desktop Controls

| Action | Keys |
| --- | --- |
| Leg / Pull / Flick | `A` or `←` |
| Off / Drive / Cut | `D` or `→` |
| Straight Drive | `W` or `↑` |
| Block / Defend | `S` or `↓` |
| Swipe Batting | `Click + Drag` |
| Loft (Hold / Toggle) | `Shift` / `L` |
| Cheeky Shot (Swipe mode) | `C` |
| Focus (Slow-mo) | `F` |
| Run / Send Back | `R` / `B` |
| Skip Replay / Bowl | `Space` / `Enter` |
| Mute / Pause | `M` / `P` or `Esc` |
| Controls Help | `?` (or `KEYS [?]` button) |

---

## Project Structure

```text
.
├── assets/                 # Audio beds (crowd, ambience) and app icons
├── public/                 # Additional static public assets
├── src/                    # Modular game scripts (TC.* namespace)
│   ├── characters.js       # 3D player models, kits, PBR materials & back-plates
│   ├── camera.js           # Camera director and broadcast presets
│   ├── game.js             # Core match engine & rendering loop
│   ├── jersey-numbers.js   # Verified jersey number registry & contrast solver
│   ├── qp-studio.js        # Kit Studio (FRONT/BACK preview) & Fantasy Draft
│   ├── squad-xi.js         # Squad picker, Playing XI & Player Editor
│   ├── tour-maker.js       # Tour Maker engine and match statistics
│   ├── ui-tour-maker.js    # Tour Maker UI
│   ├── desktop-controls.js # Desktop toolbar, fullscreen, mute & key legend
│   └── ...                 # Career, manager, venues, physics, audio & UI modules
├── vendor/                 # Bundled Three.js and local fonts
├── index.html              # Application entry point
├── manifest.webmanifest    # PWA manifest
├── server.js               # Express 5 static/SPA server
├── styles*.css             # Core and feature-specific stylesheets
├── sw.js                   # Service Worker for offline asset caching
└── package.json            # Dependencies and scripts
```

---

## Progressive Web App (PWA)

Crease to Cap includes `manifest.webmanifest` and `sw.js` for installability and asset caching in supported browsers. When serving locally or in production over HTTPS, players can install the app directly from the browser or the in-app **INSTALL APP** button.

---

## Notes on Server Security

`server.js` disables `x-powered-by`, blocks direct HTTP access to dotfiles, `node_modules/`, `server.js`, `package.json`, `package-lock.json`, and `metadata.json`, and serves `.js`, `.css`, `index.html`, and `sw.js` with `Cache-Control: no-cache` so updates propagate cleanly.

---

## License

Add your preferred license (e.g., MIT) here before publishing publicly.
