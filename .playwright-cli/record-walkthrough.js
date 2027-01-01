async (page) => {
  const OUT = '.aistudio/artifacts/computer_use/matchday-cricket-walkthrough.webm';
  const wait = (ms) => page.waitForTimeout(ms);

  const chapterStyle = `
    .pw-chapter-backdrop { background: rgba(4, 12, 22, 0.86) !important; backdrop-filter: blur(8px) !important; }
    .pw-chapter-title { color: #2CE0D4 !important; font-family: 'Barlow Condensed', system-ui, sans-serif !important; font-size: 46px !important; letter-spacing: 0.04em !important; text-transform: uppercase !important; }
    .pw-chapter-description { color: #F4F8FA !important; font-size: 20px !important; }
  `;

  let badge = null;
  async function clearBadge() {
    if (badge) { try { await badge.dispose(); } catch (e) {} badge = null; }
  }
  async function setBadge(text) {
    await clearBadge();
    badge = await page.screencast.showOverlay(`
      <div style="position:fixed;top:14px;right:16px;max-width:520px;
        padding:7px 14px;border-radius:8px;background:rgba(4,12,22,0.92);
        border:1.5px solid #2CE0D4;color:#F4F8FA;font:700 13px/1.25 system-ui,sans-serif;
        letter-spacing:0.03em;box-shadow:0 6px 20px rgba(0,0,0,0.45);z-index:99999;">
        <span style="color:#F25C19;margin-right:7px;">●</span>${text}
      </div>
    `);
  }

  async function chapter(title, description, duration = 1600) {
    await clearBadge();
    await page.screencast.showChapter(title, { description, duration, styleSheet: chapterStyle });
  }

  async function returnHome() {
    for (let i = 0; i < 6; i++) {
      const onHome = await page.evaluate(() => {
        const home = document.querySelector('.rc-home-shell.is-in');
        const pe = document.querySelector('.rcpe-ov');
        const others = Array.from(document.querySelectorAll('.tc-screen.is-in')).filter((el) => el !== home);
        const lockerOpen = Array.from(document.querySelectorAll('.lk-screen, .pui-screen, .rc-full-screen, .rc-set-screen')).some((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 100 && r.height > 100;
        });
        return !!(home && !pe && others.length === 0 && !lockerOpen);
      });
      if (onHome) return true;
      await page.evaluate(() => {
        const peX = document.querySelector('.rcpe-x');
        if (peX) { peX.click(); return; }
        const stLater = document.querySelector('.st-x, .st-later');
        const rLater = stLater && stLater.getBoundingClientRect();
        if (rLater && rLater.width > 10) { stLater.click(); return; }
        const back = document.querySelector('.rc-nav-arrow--back, .rc-back-pill, .panel-back, .lk-back');
        if (back) { back.click(); return; }
        const anyBack = Array.from(document.querySelectorAll('button[aria-label="Back"], button[aria-label="Close"]')).find((b) => {
          const r = b.getBoundingClientRect();
          return r.width > 10 && r.height > 10;
        });
        if (anyBack) { anyBack.click(); return; }
        const topLeft = Array.from(document.querySelectorAll('button')).find((b) => {
          const r = b.getBoundingClientRect();
          return r.width > 16 && r.width < 90 && r.height > 16 && r.height < 90 && r.left < 80 && r.top < 90 && b.closest('.tc-screen') !== document.querySelector('.rc-home-shell');
        });
        if (topLeft) { topLeft.click(); return; }
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      });
      await wait(650);
    }
    return false;
  }

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });

  // Wait for home screen cleanly before starting recording
  for (let i = 0; i < 50; i++) {
    const ready = await page.evaluate(() => {
      const skip = Array.from(document.querySelectorAll('button')).find((b) => /I KNOW HOW TO PLAY/i.test(b.textContent || ''));
      if (skip) { skip.click(); return false; }
      return !!document.querySelector('.rc-card--qp');
    });
    if (ready) break;
    await wait(300);
  }
  await wait(800);

  await page.screencast.start({ path: OUT, size: { width: 1280, height: 800 }, fps: 20 });

  // 1. INTRO & HOME HUB
  await chapter('Matchday Cricket', '100% browser-based · https://matchday.zedx-solutions.com/', 2200);
  await setBadge('Home Hub · New Matchday Cricket Emblem & 6 Flagship Modes');
  await wait(2400);

  // 2. QUICK PLAY
  await chapter('Quick Play', 'T10 · The Hundred · T20 · ODI · Test · Custom Pitch & Rules', 1500);
  await page.evaluate(() => document.querySelector('.rc-card--qp')?.click());
  await wait(900);
  await setBadge('Quick Play · Formats, Teams, Toss, Pitch & Stadiums');
  await wait(2300);
  await returnHome();

  // 3. TOURNAMENTS & GLOBAL LEAGUES
  await chapter('Tournaments & Leagues', 'World Cups · Champions Cup · IPL · PSL · BBL · CPL · SA20', 1500);
  await page.evaluate(() => document.querySelector('.rc-card--tou')?.click());
  await wait(900);
  await setBadge('Tournaments · World Cups, Global Leagues & Custom Maker');
  await wait(2300);
  await returnHome();

  // 4. ALL MODES (Short Games, Challenges, Gully, Nets)
  await chapter('All Modes & Practice', 'Short Games · Challenges · Gully Cricket · Practice Nets', 1500);
  await page.evaluate(() => Array.from(document.querySelectorAll('.rc-dock-b')).find((el) => /ALL MODES/i.test(el.textContent || ''))?.click());
  await wait(900);
  await setBadge('All Modes · Super Over, Six Smash, Gully & Nets');
  await wait(2300);
  await returnHome();

  // 5. PASS & PLAY
  await chapter('Pass & Play (1v1 Local)', 'Toss + Real-Time Batting & Bowling · 2 to 8 Players', 1500);
  await page.evaluate(() => document.querySelector('.rc-card--pnp')?.click());
  await wait(900);
  await setBadge('Pass & Play · Round Robin or Knockout on One Device');
  await wait(2300);
  await returnHome();

  // 6. PRO CAREER & MANAGER CAREER
  await chapter('Pro & Manager Careers', 'U19 to Legend · Captaincy · Auction Night · Dynasty', 1500);
  await page.evaluate(() => document.querySelector('.rc-card--car')?.click());
  await wait(900);
  await setBadge('Pro Player Career · Pathway, Rivalries & Trophy Room');
  await wait(2000);
  await returnHome();
  await page.evaluate(() => document.querySelector('.rc-card--mgr')?.click());
  await wait(900);
  await setBadge('Manager Career · Run a Club, Auctions & Seasons');
  await wait(2000);
  await returnHome();

  // 7. PLAYER EDITOR (with live 3D portrait + height!)
  await chapter('Player Editor & Live 3D Look', 'Face · Build · 33 Hairs · Beard · Skin · Height (160–206 cm)', 1600);
  await page.evaluate(() => {
    const SX = window.TC && window.TC.SquadXI;
    if (SX && typeof SX.openPlayerEditor === 'function') {
      const p = SX.buildPool('IND')[0];
      SX.openPlayerEditor({ player: p, teamId: 'IND', teamName: 'India' });
    }
  });
  await wait(900);
  await setBadge('Player Editor · Live 3D Portrait, Role & Bowling Style');
  await wait(1900);
  await page.evaluate(() => {
    const ht = document.querySelector('.rcpe-range--ht');
    if (ht) { ht.value = '196'; ht.dispatchEvent(new Event('input', { bubbles: true })); }
    Array.from(document.querySelectorAll('.rcpe-segbtn')).find((b) => b.textContent === 'SQUARE')?.click();
    Array.from(document.querySelectorAll('.rcpe-segbtn')).find((b) => b.textContent === 'ATHLETIC')?.click();
    const hair = document.querySelector('#rcpe-hair');
    if (hair) { hair.value = 'undercut'; hair.dispatchEvent(new Event('change', { bubbles: true })); }
    const fh = document.querySelector('#rcpe-facial');
    if (fh) { fh.value = 'boxed'; fh.dispatchEvent(new Event('change', { bubbles: true })); }
    const gl = document.querySelector('#rcpe-glasses');
    if (gl) { gl.value = 'none'; gl.dispatchEvent(new Event('change', { bubbles: true })); }
  });
  await wait(800);
  await setBadge('Live Update · 196 cm (6\'5") · Square · Undercut · Boxed Beard');
  await wait(2200);
  await page.evaluate(() => {
    const b = document.querySelector('.rcpe-body');
    if (b) b.scrollTop = 480;
  });
  await setBadge('14 Skin Tones · 10 Hair Colors · 12 Ratings & Presets');
  await wait(2100);
  await returnHome();

  // 8. LOCKER
  await chapter('The Locker & Cosmetics', '66 Unlockable Helmets · Stumps · Earned Never Sold', 1400);
  await page.evaluate(() => Array.from(document.querySelectorAll('.rc-util-link')).find((el) => /LOCKER/i.test(el.textContent || ''))?.click());
  await wait(900);
  await setBadge('Locker · Custom Helmets, Stumps & Unlockables');
  await wait(2200);
  await returnHome();

  // 9. RECORDS & LEADERBOARDS
  await chapter('Records & Scorecards', 'Record Book · Tournament Stats · Full Scorecards', 1400);
  await page.evaluate(() => Array.from(document.querySelectorAll('.rc-util-link')).find((el) => /RECORDS/i.test(el.textContent || ''))?.click());
  await wait(900);
  await setBadge('Record Book · Stats, Milestones & Match History');
  await wait(2200);
  await returnHome();

  // 10. SETTINGS, REALISTIC AUDIO & ABOUT
  await chapter('Realistic Audio & Settings', 'Stadium SFX · Custom .m4a Commentary · About & Contact', 1500);
  await page.evaluate(() => Array.from(document.querySelectorAll('.rc-dock-b')).find((el) => /SETTINGS/i.test(el.textContent || ''))?.click());
  await wait(900);
  await setBadge('Settings · Controls, Accessibility & High Contrast');
  await wait(1400);
  await page.evaluate(() => Array.from(document.querySelectorAll('button')).find((el) => /^SOUND$/i.test((el.textContent || '').trim()))?.click());
  await wait(700);
  await setBadge('Sound · Realistic Stadium SFX + Commentary Pack Toggle');
  await wait(2000);
  await page.evaluate(() => Array.from(document.querySelectorAll('button')).find((el) => /^MORE$/i.test((el.textContent || '').trim()))?.click());
  await wait(600);
  await page.evaluate(() => Array.from(document.querySelectorAll('button, [role="button"]')).find((el) => /ABOUT & CONTACT/i.test(el.textContent || ''))?.click());
  await wait(800);
  await setBadge('About & Contact · Rana Umair Nawaz · Lahore, Pakistan');
  await wait(2200);
  await returnHome();

  // 11. OUTRO
  await chapter('Play Matchday Cricket Now', 'matchday.zedx-solutions.com · iOS Safari: Share → Add to Home Screen', 2600);

  await page.screencast.stop();
  return 'RECORDED_V2_OK';
}
