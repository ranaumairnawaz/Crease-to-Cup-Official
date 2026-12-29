/* Matchday Cricket — Custom .m4a Commentary Player (strictly recorded clips, no TTS/Web Speech fallback) */
(function (root) {
  'use strict';
  var TC = root.TC = root.TC || {};

  var MANIFEST_URL = 'assets/audio/commentary/manifest.json';
  var state = {
    enabled: true,
    volume: 0.9,
    loaded: false,
    loading: false,
    clips: {},
    bags: {},
    playingPriority: -1,
    playingUntil: 0,
    lastClipTime: 0,
    lastCategory: '',
    totalPlayed: 0
  };

  var PRIORITY = {
    res: 4,
    mile: 3,
    wkt: 2,
    six: 2,
    four: 2,
    extra: 1,
    toss: 1,
    last_over: 1,
    run: 0,
    dot: 0,
    over_end: 0
  };

  function nowMs() {
    return (root.performance && typeof root.performance.now === 'function')
      ? root.performance.now()
      : Date.now();
  }

  function priorityOf(cat) {
    if (!cat) return 0;
    if (cat === 'last_over') return PRIORITY.last_over;
    if (cat === 'over_end') return PRIORITY.over_end;
    var p = cat.split('_')[0];
    return PRIORITY[p] !== undefined ? PRIORITY[p] : 0;
  }

  function loadManifest(cb) {
    if (state.loaded) {
      if (cb) cb(true);
      return;
    }
    if (state.loading) return;
    state.loading = true;
    var X = root.XMLHttpRequest;
    if (!X) {
      state.loading = false;
      if (cb) cb(false);
      return;
    }
    try {
      var xhr = new X();
      xhr.open('GET', MANIFEST_URL, true);
      xhr.onload = function () {
        state.loading = false;
        if (xhr.status === 200 || xhr.status === 0) {
          try {
            var data = JSON.parse(xhr.responseText);
            if (data && data.clips && typeof data.clips === 'object') {
              state.clips = data.clips;
              state.loaded = true;
              if (cb) cb(true);
              return;
            }
          } catch (e) {}
        }
        if (cb) cb(false);
      };
      xhr.onerror = function () {
        state.loading = false;
        if (cb) cb(false);
      };
      xhr.send();
    } catch (e) {
      state.loading = false;
      if (cb) cb(false);
    }
  }

  function shuffle(arr) {
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function pickFrom(cat) {
    var list = state.clips[cat];
    if (!list || !list.length) return null;
    if (list.length === 1) return list[0];
    var bag = state.bags[cat];
    if (!bag || !bag.length) {
      bag = shuffle(list);
      // Avoid immediate repeat across bag boundary
      if (state.lastClipUrl && bag[bag.length - 1] === state.lastClipUrl && bag.length > 1) {
        var t = bag[0];
        bag[0] = bag[bag.length - 1];
        bag[bag.length - 1] = t;
      }
      state.bags[cat] = bag;
    }
    var url = bag.pop();
    state.lastClipUrl = url;
    return url;
  }

  function isMuted() {
    var A = TC.Audio;
    if (!state.enabled || state.volume <= 0.005) return true;
    if (A && typeof A.isMuted === 'function' && A.isMuted()) return true;
    return false;
  }

  function stop() {
    state.playingPriority = -1;
    state.playingUntil = 0;
    try {
      var A = TC.Audio;
      if (A && typeof A.stopCommentary === 'function') A.stopCommentary();
    } catch (e) {}
  }

  function play(category, opts) {
    var o = opts || {};
    if (!category || isMuted()) return false;
    if (!state.loaded) {
      loadManifest(function (ok) {
        if (ok && o.retryOnLoad !== false) play(category, { priority: o.priority, force: o.force, retryOnLoad: false });
      });
      return false;
    }
    var url = pickFrom(category);
    if (!url) return false;

    var t = nowMs();
    var prio = typeof o.priority === 'number' ? o.priority : priorityOf(category);
    var busy = t < state.playingUntil;
    if (busy && !o.force && prio <= state.playingPriority) return false;

    // Gentle pacing between low-priority lines so commentary breathes naturally
    if (!o.force && prio === 0 && (t - state.lastClipTime) < 1600) return false;

    var A = TC.Audio;
    if (!A || typeof A.playCommentary !== 'function') return false;

    // Stop previous clip cleanly if we are overriding with higher priority
    if (busy && typeof A.stopCommentary === 'function') {
      try { A.stopCommentary(); } catch (e) {}
    }

    var vol = state.volume * (typeof o.gain === 'number' ? o.gain : 1);
    var ok = false;
    try {
      ok = !!A.playCommentary(url, {
        volume: Math.max(0, Math.min(1, vol)),
        interrupt: true,
        onDuration: function (durSec) {
          var durMs = Math.max(400, Math.min(9000, Math.round((durSec || 3.0) * 1000)));
          state.playingUntil = nowMs() + durMs;
        },
        onEnd: function () {
          state.playingUntil = 0;
          state.playingPriority = -1;
        }
      });
    } catch (e) {
      ok = false;
    }
    if (ok) {
      state.playingPriority = prio;
      state.playingUntil = t + 3200; // safe fallback until decoded duration arrives
      state.lastClipTime = t;
      state.lastCategory = category;
      state.totalPlayed++;
    }
    return ok;
  }

  function norm(s) {
    return String(s || '').toLowerCase();
  }

  function categoryForFour(shotName, isEdge) {
    var s = norm(shotName);
    if (isEdge || s.indexOf('edge') >= 0 || s.indexOf('nick') >= 0 || s.indexOf('thick') >= 0 || s.indexOf('third') >= 0) {
      return 'four_edge';
    }
    if (s.indexOf('pull') >= 0 || s.indexOf('hook') >= 0) return 'four_pull';
    if (s.indexOf('cut') >= 0 || s.indexOf('glide') >= 0 || s.indexOf('steer') >= 0 || s.indexOf('dab') >= 0 || s.indexOf('slash') >= 0) return 'four_cut';
    if (s.indexOf('sweep') >= 0 || s.indexOf('slog') >= 0 || s.indexOf('flick') >= 0 || s.indexOf('leg glance') >= 0) return 'four_sweep';
    if (s.indexOf('straight') >= 0 || s.indexOf('on drive') >= 0 || s.indexOf('on-drive') >= 0 || s.indexOf('punch') >= 0 || s.indexOf('lofted straight') >= 0 || s.indexOf('down the ground') >= 0) {
      return 'four_straight';
    }
    if (s.indexOf('cover') >= 0 || s.indexOf('drive') >= 0 || s.indexOf('extra') >= 0 || s.indexOf('off') >= 0) return 'four_cover';
    var pool = ['four_cover', 'four_pull', 'four_cut', 'four_straight', 'four_sweep'];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function categoryForSix(shotName, distance) {
    var s = norm(shotName);
    var d = Number(distance) || 0;
    if (d >= 95 && Math.random() < 0.72) return 'six_huge';
    if (s.indexOf('scoop') >= 0 || s.indexOf('ramp') >= 0 || s.indexOf('paddle') >= 0 || s.indexOf('dilscoop') >= 0 || s.indexOf('upper') >= 0) return 'six_scoop';
    if (s.indexOf('pull') >= 0 || s.indexOf('hook') >= 0) return 'six_pull';
    if (s.indexOf('sweep') >= 0 || s.indexOf('slog') >= 0 || s.indexOf('flick') >= 0) return 'six_sweep';
    if (s.indexOf('cover') >= 0 || s.indexOf('drive') >= 0 || s.indexOf('loft') >= 0 || s.indexOf('straight') >= 0 || s.indexOf('inside') >= 0) return 'six_lofted';
    if (d >= 86) return 'six_huge';
    var pool = ['six_lofted', 'six_pull', 'six_sweep', 'six_huge'];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function categoryForWicket(how, distance, rope) {
    var h = norm(how);
    if (h.indexOf('lbw') >= 0) return 'wkt_lbw';
    if (h.indexOf('run out') >= 0 || h.indexOf('runout') >= 0 || h.indexOf('run_out') >= 0) return 'wkt_runout';
    if (h.indexOf('stump') >= 0) return 'wkt_stumped';
    if (h.indexOf('played on') >= 0 || h.indexOf('dragged') >= 0 || h.indexOf('hit wicket') >= 0 || h.indexOf('hit_wicket') >= 0 || h.indexOf('inside edge') >= 0) {
      return 'wkt_playedon';
    }
    if (h.indexOf('bowled') >= 0) return 'wkt_bowled';
    if (h.indexOf('behind') >= 0 || h.indexOf('keeper') >= 0 || h.indexOf('wk') >= 0 || h.indexOf('edged') >= 0) return 'wkt_ctbehind';
    if (h.indexOf('deep') >= 0 || h.indexOf('rope') >= 0 || h.indexOf('boundary') >= 0 || rope || (Number(distance) || 0) >= 42) {
      return 'wkt_ctdeep';
    }
    return 'wkt_caught';
  }

  function onBoundary(six, shotName, distance, isEdge) {
    var cat = six ? categoryForSix(shotName, distance) : categoryForFour(shotName, isEdge);
    return play(cat, { priority: PRIORITY.four });
  }

  function onWicket(how, opts) {
    var o = opts || {};
    var cat = categoryForWicket(how, o.distance, o.rope);
    return play(cat, { priority: PRIORITY.wkt, force: true });
  }

  function onExtra(kind) {
    var k = norm(kind);
    if (k === 'wide') return play('extra_wide');
    if (k === 'noball' || k === 'no_ball' || k === 'no ball') return play('extra_noball');
    if (k === 'freehit' || k === 'free_hit' || k === 'free hit') return play('extra_freehit');
    if (k === 'bye' || k === 'byes') return play('extra_bye');
    if (k === 'legbye' || k === 'leg_bye' || k === 'leg_byes' || k === 'leg bye') return play('extra_legbye');
    return false;
  }

  function onRuns(runs) {
    var r = Number(runs) | 0;
    if (r === 1) return play('run_1');
    if (r === 2) return play('run_2');
    if (r >= 3) return play('run_3');
    // Let dots breathe naturally so it feels like a real TV broadcast
    if (Math.random() > 0.65) return false;
    return play('dot');
  }

  function onMilestone(kind) {
    var k = norm(kind);
    if (k === '100' || k === 'hundred' || k === 'century') return play('mile_100', { force: true });
    if (k === '50' || k === 'fifty') return play('mile_50', { force: true });
    if (k === 'hattrick' || k === 'hat_trick' || k === 'hat-trick') return play('mile_hattrick', { force: true });
    if (k === '5w' || k === 'five_for' || k === 'fivefor' || k === '5for') return play('mile_5w', { force: true });
    return false;
  }

  function onToss(decision) {
    return play(norm(decision) === 'bowl' ? 'toss_bowl' : 'toss_bat', { force: true });
  }

  function onOverEnd(isLastOver) {
    if (isLastOver) return play('last_over', { priority: PRIORITY.last_over, force: false });
    if (Math.random() > 0.45) return false;
    return play('over_end', { priority: PRIORITY.over_end });
  }

  function onMatchResult(status, opts) {
    var o = opts || {};
    if (o.superOver) return play('res_super', { force: true });
    var s = norm(status);
    if (s === 'won' || s === 'win') return play('res_win', { force: true });
    if (s === 'lost' || s === 'loss') return play('res_loss', { force: true });
    if (s === 'tied' || s === 'tie') return play(o.toSuperOver ? 'res_super' : 'res_tie', { force: true });
    return false;
  }

  function setEnabled(on) {
    state.enabled = on !== false;
    if (!state.enabled) stop();
    return state.enabled;
  }

  function setVolume(v) {
    var n = Number(v);
    if (isFinite(n)) state.volume = Math.max(0, Math.min(1, n));
    if (state.volume <= 0.005) stop();
    return state.volume;
  }

  function info() {
    var cats = Object.keys(state.clips);
    var totalClips = 0;
    for (var i = 0; i < cats.length; i++) totalClips += state.clips[cats[i]].length;
    return {
      loaded: state.loaded,
      enabled: state.enabled,
      volume: state.volume,
      categories: cats.length,
      clips: totalClips,
      totalPlayed: state.totalPlayed,
      lastCategory: state.lastCategory
    };
  }

  // Warm manifest lazily once DOM is ready
  if (root.document) {
    if (root.document.readyState === 'complete' || root.document.readyState === 'interactive') {
      setTimeout(function () { loadManifest(); }, 400);
    } else if (root.addEventListener) {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(function () { loadManifest(); }, 400);
      });
    }
  }

  TC.CommentaryAudio = {
    load: loadManifest,
    play: play,
    stop: stop,
    onBoundary: onBoundary,
    onWicket: onWicket,
    onExtra: onExtra,
    onRuns: onRuns,
    onMilestone: onMilestone,
    onToss: onToss,
    onOverEnd: onOverEnd,
    onMatchResult: onMatchResult,
    setEnabled: setEnabled,
    isEnabled: function () { return state.enabled; },
    setVolume: setVolume,
    getVolume: function () { return state.volume; },
    info: info
  };
})(typeof window !== 'undefined' ? window : globalThis);
