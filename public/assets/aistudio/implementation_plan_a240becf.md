# Crease to Cup — QA Analysis, Realism Upgrades & Commentary Audio Plan

## Goal Description

This plan summarizes a full live playtest (home screen, secondary menus, Kit Studio, Fantasy Draft, Settings, Career Mode, and 1.5 overs of an India vs Pakistan Quick Play ODI match) plus a codebase audit of **Crease to Cap** (`Crease-to-Cup-Official`), and proposes a phased plan to:

1. **Fix critical UI, rendering, and gameplay bugs** discovered during playtesting and asset inspection.
2. **Make the game more realistic** across cricket logic (opening bowlers, accurate squad bowling styles, toss sequence), batting feel/desktop controls, and 3D/broadcast presentation.
3. **Add spoken audio commentary** for boundaries (**4s and 6s with exact shot direction**) and **wickets (with exact dismissal method: bowled, played on, caught, caught behind, caught at slip, caught & bowled, bat-pad, boundary catch, LBW, run out, stumped, hit wicket)** by building on the existing `FILE_SOUNDS` `.m4a` pipeline in [audio.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/audio.js#L1981-L2044), [shots.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/shots.js#L2372-L2375), and [commentary.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/commentary.js#L3104-L3151).

---

## User Review Required

> [!IMPORTANT]
> **About downloading commentary audio clips from the internet:**
> I should **not** scrape or download copyrighted broadcast commentary clips (e.g., TV/YouTube commentators) because of copyright/licensing issues, inconsistent audio quality, background crowd bleed, and missing coverage for every shot direction and dismissal combination.
>
> Instead, we have three clean, reliable options — please pick which you prefer:
> - **Option A — Original Pre-Generated `.m4a` Commentary Pack (Recommended):** Generate crisp, consistent, royalty-free `.m4a` voice clips (e.g., 2–3 variations per moment: `4` & `6` × 7 shot directions + `edge`, and 13 dismissal types ≈ ~90 short clips, ~2 MB total at 64 kbps mono AAC) using a neural TTS generator script (e.g., Edge TTS / Piper / ElevenLabs / OpenAI TTS) and drop them into `assets/audio/commentary/` wired into `src/audio.js`.
> - **Option B — Hybrid (`.m4a` Pack + Web Speech API Fallback):** Use Option A's pre-generated clips for 4s, 6s, and wickets, plus a toggleable browser `speechSynthesis` fallback for dynamic lines (batter/bowler names, chase equations, milestones).
> - **Option C — Zero-Asset Web Speech API Only:** Speak the existing 5,000+ lines in [commentary.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/commentary.js) live with zero audio files added (fastest to ship, zero download size, though voice quality depends on the user's OS/browser).

> [!NOTE]
> **No source files have been modified yet.** A temporary read-only Python HTTP server was started solely to run the live browser playtest (because `node_modules` is not installed in this environment).

---

## Open Questions

1. Which **commentary audio option** do you want (`A` pre-generated `.m4a`, `B` hybrid, or `C` Web Speech API only)?
2. What **commentator voice / accent style** do you prefer (e.g., crisp British/Commonwealth sports commentator, energetic Indian/Pakistani T20 commentator, or a dual-commentator mix)?
3. Do you want **Phase 1 (Bug Fixes)**, **Phase 2 (Realism Upgrades)**, and **Phase 3 (Audio Commentary)** implemented together in sequence, or would you like to approve a specific subset first?

---

## Complete Game Analysis — Issues Found

### Verified Good Baseline
- **Zero JS syntax errors** across all `src/*.js` files (`node --check` passed on every file).
- **Zero JS console errors, uncaught exceptions, or 404 errors** during the live browser playtest across home, menus, and 1.5 overs of active gameplay.
- **Broadcast polish**: Dynamic bowler intro cards, field change radars, LBW appeal & captain-conferral sequences, hat-trick celebration banners, rich mode depth (Quick Play, Career, Manager, Tour Maker, Kit Studio, 106 stadiums), and strong accessibility options.

### Critical & Functional Bugs Found

| # | Severity | Issue | Where / Root Cause |
| --- | --- | --- | --- |
| 1 | **High** | **Bottom-left desktop toolbar (`KEYS [?]`, `MUTE [M]`, `FULLSCREEN`) occludes buttons on nearly every screen** — covers `HOME`, blocks Quick Play Setup `Back («)` (clicking opens `KEYS` modal instead), overlaps Pause `RESUME`, Match Centre `SAVE & EXIT`, All Modes `PRACTICE NETS`, Kit Studio/Career text, and `● REPLAY` badge. | [styles-desktop.css](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/styles-desktop.css#L2-L14) (`position: fixed; bottom: 10px; left: 12px; z-index: 95;`) & [desktop-controls.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/desktop-controls.js#L81-L127) |
| 2 | **High** | **Fantasy Draft shows `NaN` for every player's rating** (`LOUREN STEENKAMP NAM NaN + DRAFT`). | [qp-studio.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/qp-studio.js#L176-L182) — `Math.round(r.batting \|\| r.timing \|\| p.bat \|\| 65)` returns `NaN` when the source field is non-numeric/object, propagating `NaN` through `Math.min`/`Math.max`. |
| 3 | **High** | **Dismissal lower-third graphic shows the wrong batter** (shows incoming striker with `(1)` instead of the dismissed batter, e.g., `S YADAV` instead of `KISHAN`, `PANDYA` instead of `VARMA`, `DUBE` instead of `SAMSON`). | [game.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/game.js#L14247-L14252) & broadcast dismissal overlay — reads updated striker slot instead of snapshotting `outIdx` / dismissed batter before striker rotation. |
| 4 | **Medium** | **Top-right `CAM` button overlaps scoreboard match clock** (`10:00`–`10:07`), clipping the minutes. | HUD layout CSS / camera toggle positioning |
| 5 | **Medium** | **`STUMP CAM · TAP TO SKIP` & `● REPLAY` overlap `[F] FOCUS` and linger after replays end** (even persisting into the DOM after returning to Home/Tips/Career). | Replay overlay teardown in [game.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/game.js) |
| 6 | **Medium** | **Pause menu Match Summary freezes on first 3 batters** (`A SHARMA`, `SAMSON`, `KISHAN`), omitting later batters even at 5 wickets down. | Pause menu scorecard rendering in `src/ui.js` / `src/broadcast.js` |

### Visual, Asset & UX Glitches Found

| # | Severity | Issue | Where / Root Cause |
| --- | --- | --- | --- |
| 7 | **Medium** | **Mirrored front chest jersey text on 3D players** (`IND` renders as `DNI`; `PAK` renders as `KAG`), while back surnames/numbers (`KHAN 78`, `PANDYA 33`) are right-way-round. | [characters.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/characters.js#L4030-L4064) — front chest canvas text is drawn unflipped onto a torso UV running right-to-left on the front face (back uses a dedicated curved back-plate mesh). |
| 8 | **Medium** | **3D clipping & grounding artifacts**: dark gap/seam at waist/belt, wicketkeeper gloved hands clipping through leg pads, blocky sunglasses/facial hair clipping in celebration close-ups, and missing ground shadows on airborne striding players. | [characters.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/characters.js) |
| 9 | **Low** | **6 newer image assets missing from offline Service Worker cache** (`bento_pass_and_play` + all 5 tournament emblems), plus mixed root-absolute `/src/assets/images/...` vs. relative `./src/assets/images/...` paths. | [sw.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/sw.js#L48-L56), [index.html](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/index.html#L113), `src/ui.js`, `src/ui-modes.js`, `src/emblems.js`, `styles-rc.css` |
| 10 | **Low** | **Empty hero `<img>` (`src=""`) on Home screen**, mixed card art styles (sketch / 3D / splatter / neon), low-contrast `BATTING TIMING` label in Settings, unlabeled `EDIT PART COLOR` buttons in Kit Studio, Home toast says `"tap TUTORIAL"` while button says `TIPS`, `AIM` mobile thumbstick defaults on desktop instead of `TAP`/`SWIPE`, and `TAP` bar omits `W / ↑ STRAIGHT`. | `src/ui.js`, `src/qp-studio.js`, `src/desktop-controls.js` |

---

## Proposed Changes

### Phase 1: Critical Bug Fixes & Asset Hygiene

#### [MODIFY] [styles-desktop.css](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/styles-desktop.css) & [desktop-controls.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/desktop-controls.js)
- Reposition `.ctc-desktop-bar` to a non-occluding top-edge utility dock (or compact collapsible corner pill) with `z-index` below modals/overlays so it never blocks `Back («)`, `HOME`, `RESUME`, `SAVE & EXIT`, or `● REPLAY`.
- Default desktop fine-pointer users to `TAP` (keyboard) batting mode instead of mobile `AIM` thumbstick when no saved preference exists, and add `W / ↑ STRAIGHT` to the `TAP` hint bar.

#### [MODIFY] [qp-studio.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/qp-studio.js)
- Guard `buildPool()` rating coercion with a strict finite-number helper:
  ```js
  function toNum(v, fallback){
    var n = Number(v);
    return (typeof v !== 'object' && isFinite(n) && n > 0) ? n : fallback;
  }
  var bat = Math.round(toNum(r.batting, toNum(r.timing, toNum(p.bat, 65))));
  var bwl = Math.round(toNum(r.bowling, toNum(r.bowlSkill, toNum(p.bowl, 40))));
  ```
- Add visible `aria-label` + tooltip/short text labels for each of the 6 `EDIT PART COLOR` swatches in Kit Studio.

#### [MODIFY] [game.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/game.js)
- Snapshot the dismissed batter (`outBat`, `outIdx`, `runs`, `balls`, `bowler`, `how`) *before* rotating the striker slot so the lower-third `OUT` graphic always matches the `OUT` modal and scorecard.
- Ensure `STUMP CAM · TAP TO SKIP` and `● REPLAY` DOM overlays are explicitly torn down in `dropReplay()` and on screen transitions (`home`, `pause`, `result`).
- Refresh the Pause menu Match Summary with all active/dismissed batters (not capped at the first 3).

#### [MODIFY] [characters.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/characters.js)
- Horizontally flip the front-chest canvas transform around `cx` (or adjust torso front UV U-direction) so team codes and crests (`IND`, `PAK`, etc.) read left-to-right on the front torso just like the back-plate reads on the back.

#### [MODIFY] [sw.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/sw.js), [index.html](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/index.html), `src/ui.js`, `src/ui-modes.js`, `src/emblems.js`, `styles-rc.css`
- Add the 6 missing image assets (`bento_pass_and_play` + 5 tournament emblems) to `CORE_ASSETS` in `sw.js` and bump `CACHE_NAME`.
- Normalize root-absolute `/src/assets/images/...` references to relative `./src/assets/images/...` (or `src/assets/images/...`) to match `sw.js` and support subpath deployments.
- Fix the Home screen empty hero `<img>` and update the `"tap TUTORIAL"` toast text to `"tap TIPS"`.

---

### Phase 2: Realism Upgrades

1. **Accurate Bowling Opening & Squad Styles** (`src/real-data.js`, `src/real-data-w.js`, `src/sim.js`):
   - Prefer frontline pace bowlers to open ODI/Test/T20 innings (only open with spin when tactically selected or no pace option exists).
   - Audit and fix bench/squad players defaulting to `STYLE: MEDIUM` (e.g., Kuldeep Yadav, Jadeja, Sundar, Bishnoi, Shami, Siraj, Haris Rauf, Naseem Shah, Shadab Khan) to accurate styles (`fast`, `fast_medium`, `legspin`, `offspin`, `left_arm_orthodox`, `left_arm_wrist`).
2. **Pre-Match Toss & Pitch Report** (`src/game.js`, `src/ui-modes.js`):
   - When `AUTO TOSS: OFF` in Quick Play, display an interactive coin toss + pitch report card before jumping to `0.0` overs.
3. **Batting Readability & 3D Grounding** (`src/game.js`, `src/characters.js`):
   - Add a brief pre-runup settle/ready delay after closing Pause/Field-Change overlays so players aren't bowled mid-transition.
   - Add subtle pitch-bounce timing ring feedback distinguishing pace vs. spin speed.
   - Tighten torso-to-trouser waist seam geometry, adjust keeper crouch hand offset vs. leg pads, and keep projected ground shadows anchored beneath celebrating players.
4. **HUD Layout Polish** (`styles-hudbar.css` / `styles-broadcast.css`):
   - Shift the `CAM` toggle left of the scoreboard match clock so neither clips the other.
   - Increase contrast on Settings → Controls card titles (`BATTING TIMING`).

---

### Phase 3: Spoken Audio Commentary Architecture

#### How Commentary Triggers Map to Existing Code

```mermaid
flowchart TD
    A["Ball Resolved in src/game.js"] --> B{"Event Type"}
    B -->|"Boundary 4 (onBoundary)"| C["Compute angle via U.fieldAngleDeg(b.x, b.z)"]
    B -->|"Boundary 6 (onBoundary)"| D["Compute angle via U.fieldAngleDeg(b.x, b.z)"]
    B -->|"Wicket (dismissal)"| E["Read br.dismissal.how + catchBy/edgeKind"]
    C --> F["Map angle -> shot zone (fine_leg / square_leg / midwicket / straight / cover / point / third_man) + edge_four"]
    D --> G["Map angle -> shot zone (fine_leg / square_leg / midwicket / straight / cover / point / third_man) + six_edge"]
    E --> H["Map dismissal -> bowled / played_on / caught / caught_behind / caught_slip / caught_and_bowled / caught_bat_pad / boundary_catch / lbw / run_out / stumped / stumped_wide / hit_wicket"]
    F --> I["TC.CommentaryAudio.play(key, opts)"]
    G --> I
    H --> I
    I --> J["audio.js commentaryBus (ducks crowdBus/ambBus smoothly)"]
    J --> K[".m4a clip in assets/audio/commentary/ (or Web Speech API fallback)"]
```

#### Shot-Direction Mapping (Reusing [shots.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/shots.js#L2372-L2375) Zones)
| Zone Key | Angle Range (deg) | Example Spoken Call (4) | Example Spoken Call (6) |
| --- | --- | --- | --- |
| `fine_leg` | `-180` to `-135` | "Glanced fine for four!" | "Hooked over fine leg — six!" |
| `square_leg` | `-135` to `-70` | "Pulled through square leg for four!" | "Massive six over square leg!" |
| `midwicket` | `-70` to `-30` | "Whipped through midwicket for four!" | "Launched into the stands over midwicket, six!" |
| `straight` | `-30` to `30` | "Cracked straight down the ground for four!" | "Straight as an arrow — six!" |
| `cover` | `30` to `70` | "Glorious drive through the covers for four!" | "Inside-out over extra cover for six!" |
| `point` | `70` to `115` | "Cut fiercely past point for four!" | "Slashed high over point, all the way for six!" |
| `third_man` | `115` to `181` | "Steered down to third man for four!" | "Ramped over third man for six!" |
| `edge` | Thick/top edge | "Thick edge and it races away for four!" | "Top edge — and it carries all the way for six!" |

#### Wicket Dismissal Audio Matrix
| Dismissal Key | Trigger Condition in [commentary.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/commentary.js#L3125-L3134) | Example Spoken Call |
| --- | --- | --- |
| `bowled` | `how === 'bowled'` | "Clean bowled! Timber! Right through the gate!" |
| `played_on` | `how === 'played_on'` | "Oh, played on! Dragged it back onto the stumps!" |
| `caught` | `how === 'caught'` | "Caught! Straight to the fielder — out!" |
| `caught_behind` | `how === 'caught_behind'` | "Edged and caught behind! The keeper makes no mistake!" |
| `caught_slip` | `catchBy.id` is `slip`/`slip2`/`gully` | "Snicked and taken in the slips! Sharp catch!" |
| `caught_and_bowled` | `catchBy.index === -2` | "Caught and bowled! A brilliant return catch!" |
| `caught_bat_pad` | `shortLeg`/`sillyPoint`/`bat_pad` | "Bat-pad — and taken close in!" |
| `boundary_catch` | `p.boundaryCatch` | "Caught right on the rope! What a grab!" |
| `lbw` | `how === 'lbw'` | "Plumb in front! LBW — up goes the finger!" |
| `run_out` | `how === 'run_out'` | "Run out! Direct hit — short of the crease!" |
| `stumped` | `how === 'stumped'` | "Beaten in the flight and stumped! Bails off in a flash!" |
| `stumped_wide` | `how === 'stumped'` + `wide` | "Stumped off a wide! Down the track and stranded!" |
| `hit_wicket` | `how === 'hit_wicket'` | "Oh no, hit wicket! Clips the stumps with the back foot!" |

#### Files to Add / Modify for Audio Commentary
- #### [NEW] `src/commentary-audio.js`
  - Thin coordinator exposing `TC.CommentaryAudio.playBoundary(runs, angleDeg, meta)`, `TC.CommentaryAudio.playWicket(how, meta)`, `setEnabled(bool)`, and `setVolume(0..1)`.
  - Deduplicates per ball (never double-fires on replays or retries), enforces cooldown so rapid events don't talk over each other, and rotates variants without repeating the last clip.
  - Optional Web Speech API (`speechSynthesis`) fallback when audio clips are missing or user selects "Dynamic Voice".
- #### [NEW] `scripts/generate-commentary.py` (or `.mjs`)
  - Repeatable build-time generator script that renders the complete script manifest (3 variations per shot direction × 4/6 + edge, 3 variations per dismissal = ~90 clips) into `assets/audio/commentary/*.m4a` normalized to `-16 LUFS` mono AAC.
- #### [MODIFY] [audio.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/audio.js)
  - Add a dedicated `commentaryBus` routed to master with automatic soft ducking (`duckParam`) on `crowdBus`/`ambBus` while a commentary clip plays.
  - Register `comm_4_*`, `comm_6_*`, `comm_out_*` in `FILE_SOUNDS` so they reuse the existing lazy fetch, decode queue, caching, and mute/volume controls.
- #### [MODIFY] [game.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/src/game.js)
  - Call `TC.CommentaryAudio.playBoundary(six ? 6 : 4, ang, { edge, groundFour, distance })` inside `onBoundary()` (skip when `rp` is true).
  - Call `TC.CommentaryAudio.playWicket(commCat, { batter, bowler, fielder })` inside the wicket resolution block (line ~14251, skip when `rp` or `G.tut`).
- #### [MODIFY] Settings UI (`src/ui.js`) & [sw.js](file:///home/antigravity/ranaumairnawaz/Crease-to-Cup-Official/sw.js)
  - Add **Commentary Voice** toggle + volume slider in Settings → Audio.
  - Register `src/commentary-audio.js` in `index.html` and add the new `.m4a` commentary clips to `sw.js` for offline playback.

---

## Verification Plan

### Automated Checks
- Run syntax check on all modified/added JS files:
  ```bash
  for f in src/*.js; do node --check "$f" || exit 1; done
  ```
- Verify `sw.js` asset list completeness (0 missing files, all images & commentary `.m4a` files present):
  ```bash
  node -e "const fs=require('fs'),sw=fs.readFileSync('sw.js','utf8');const m=[...sw.matchAll(/'\.\/([^']+)'/g)].map(x=>x[1]).filter(Boolean);console.log('Checked:',m.length,'Missing:',m.filter(p=>!fs.existsSync(p)));"
  ```
- Verify Fantasy Draft pool has zero `NaN` values across all loaded teams/leagues via Node/browser console check.
- Unit-verify angle-to-zone mapping (`-180°`..`180°`) and dismissal-to-audio-key mapping across all 13 dismissal types.

### Manual / Browser Verification
1. Re-run the browser playtest on `http://localhost:3000`:
   - Confirm `KEYS [?]`, `MUTE [M]`, `FULLSCREEN` bar no longer overlaps buttons on Home, Quick Play Setup (`Back «`), Pause (`RESUME`), or Match Centre (`SAVE & EXIT`).
   - Confirm Fantasy Draft shows valid numeric ratings (no `NaN`).
   - Confirm front chest jersey text (`IND`, `PAK`) renders left-to-right on close-up views.
   - Play through at least 2 overs, trigger a **4**, a **6**, and a **wicket**, and verify:
     - Lower-third `OUT` graphic shows the **dismissed** batter (matching modal & scorecard).
     - `CAM` button does not clip the scoreboard clock.
     - `STUMP CAM · TAP TO SKIP` and `● REPLAY` disappear cleanly after replays and when exiting to Home.
     - Pause menu scorecard displays all batters who have batted.
     - Commentary audio fires **once** per boundary/wicket with the matching shot direction or dismissal call and smoothly ducks crowd audio.
