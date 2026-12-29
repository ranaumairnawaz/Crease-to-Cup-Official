(function (root) {
  'use strict';
  var TC = (root.TC = root.TC || {});

  // High-res generated tournament crest images (with inline SVG fallbacks)
  var TOURN_IMG = {
    odiwc2027: './src/assets/images/emblem_odi_wc_2027_1797711668900.jpg',
    t20wc2028: './src/assets/images/emblem_t20_wc_2028_1797711669210.jpg',
    ipl: './src/assets/images/emblem_ipl_2026_1797711669648.jpg',
    psl: './src/assets/images/emblem_psl_2026_1797711671340.jpg',
    hundred: './src/assets/images/emblem_the_hundred_1797711671170.jpg'
  };

  var _uid = 0;
  function nid(p) { _uid += 1; return (p || 'em') + _uid; }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---- Outer Heraldic Frame Shapes (viewBox 0 0 100 100) ----
  var SHAPES = {
    shield: {
      outer: 'M50 4 L89 15 L85 57 Q82 79 50 96 Q18 79 15 57 L11 15 Z',
      inner: 'M50 9.5 L83.5 19.2 L80 56 Q77.3 74.5 50 89.5 Q22.7 74.5 20 56 L16.5 19.2 Z',
      gloss: 'M50 10 L82 19 L79 44 Q50 56 21 44 L18 19 Z'
    },
    hex: {
      outer: 'M50 4 L90 26 L90 74 L50 96 L10 74 L10 26 Z',
      inner: 'M50 10 L84 29 L84 71 L50 90 L16 71 L16 29 Z',
      gloss: 'M50 10 L83 29 L83 48 Q50 56 17 48 L17 29 Z'
    },
    round: {
      outer: 'M50 4 A46 46 0 1 1 49.99 4 Z',
      inner: 'M50 10 A40 40 0 1 1 49.99 10 Z',
      gloss: 'M14 44 A37 37 0 0 1 86 44 Q50 58 14 44 Z'
    },
    diamond: {
      outer: 'M50 3 L93 50 L50 97 L7 50 Z',
      inner: 'M50 11 L85 50 L50 89 L15 50 Z',
      gloss: 'M50 11 L84 49 Q50 56 16 49 Z'
    },
    arch: {
      outer: 'M14 90 L14 44 Q14 8 50 5 Q86 8 86 44 L86 90 Q50 98 14 90 Z',
      inner: 'M20 85 L20 45 Q20 14 50 11.5 Q80 14 80 45 L80 85 Q50 92 20 85 Z',
      gloss: 'M20 45 Q20 14 50 11.5 Q80 14 80 45 Q50 54 20 45 Z'
    },
    crest: {
      outer: 'M50 4 L80 12 L92 26 L84 62 Q74 84 50 96 Q26 84 16 62 L8 26 L20 12 Z',
      inner: 'M50 10 L76 17 L86 29 L79 60 Q70 79 50 90 Q30 79 21 60 L14 29 L24 17 Z',
      gloss: 'M50 10 L76 17 L85 29 L81 46 Q50 56 19 46 L15 29 L24 17 Z'
    }
  };

  // ---- Distinct Iconic Motifs (centered around x=50, y=42..46) ----
  function motifSvg(m, c, r) {
    // c = accent/secondary, r = highlight/gold
    switch (m) {
      case 'lion':
        return (
          '<path d="M35 28 L41 21 L46 27 L50 19 L54 27 L59 21 L65 28 L63 32 L37 32 Z" fill="' + r + '" stroke="#0a0e12" stroke-width="1.2"/>' +
          '<path d="M50 32 C61 32 69 39 67 51 C66 57 62 61 57 63 L50 67 L43 63 C38 61 34 57 33 51 C31 39 39 32 50 32 Z" fill="' + c + '" stroke="' + r + '" stroke-width="1.8"/>' +
          '<path d="M38 42 Q43 38 47 42 Q43 45 38 42 Z M62 42 Q57 38 53 42 Q57 45 62 42 Z" fill="#0d1117"/>' +
          '<circle cx="43.5" cy="41.8" r="1.6" fill="' + r + '"/><circle cx="56.5" cy="41.8" r="1.6" fill="' + r + '"/>' +
          '<path d="M46 50 L50 54 L54 50 L52 47 H48 Z" fill="#0d1117"/>' +
          '<path d="M42 56 Q50 63 58 56 L55 59 H45 Z" fill="#ffffff"/>'
        );
      case 'chakra':
        var spokes = '';
        for (var i = 0; i < 12; i++) {
          var a = (i * Math.PI) / 6;
          spokes += '<line x1="50" y1="45" x2="' + (50 + Math.cos(a) * 19).toFixed(1) + '" y2="' + (45 + Math.sin(a) * 19).toFixed(1) + '" stroke="' + r + '" stroke-width="1.6"/>';
        }
        return (
          '<path d="M50 20 L55 29 L65 25 L64 35 L74 37 L68 45 L74 53 L64 55 L65 65 L55 61 L50 70 L45 61 L35 65 L36 55 L26 53 L32 45 L26 37 L36 35 L35 25 L45 29 Z" fill="' + c + '" opacity="0.9"/>' +
          '<circle cx="50" cy="45" r="19" fill="none" stroke="' + r + '" stroke-width="2.6"/>' +
          spokes +
          '<circle cx="50" cy="45" r="7" fill="' + r + '" stroke="#0d1117" stroke-width="1.4"/>' +
          '<circle cx="50" cy="45" r="2.8" fill="#0d1117"/>'
        );
      case 'crescent':
        return (
          '<path d="M57 22 A21 21 0 1 0 57 65 A16.5 16.5 0 1 1 57 22 Z" fill="' + r + '" stroke="rgba(0,0,0,0.28)" stroke-width="1"/>' +
          '<polygon points="62,28 64.4,35 71.8,35 65.8,39.4 68.1,46.4 62,42 55.9,46.4 58.2,39.4 52.2,35 59.6,35" fill="' + c + '" stroke="#fff" stroke-width="0.8"/>' +
          '<path d="M27 61 Q50 70 73 61" fill="none" stroke="' + r + '" stroke-width="2" stroke-linecap="round"/>'
        );
      case 'knight':
        return (
          '<path d="M36 22 L44 30 L50 18 L56 30 L64 22 L62 34 L38 34 Z" fill="' + r + '"/>' +
          '<path d="M33 34 H67 L64 52 Q61 63 50 67 Q39 63 36 52 Z" fill="#181224" stroke="' + r + '" stroke-width="2.2"/>' +
          '<path d="M38 43 L48 46 L48 50 L38 48 Z M62 43 L52 46 L52 50 L62 48 Z" fill="' + r + '"/>' +
          '<path d="M49 34 H51 V66 H49 Z" fill="' + c + '"/>' +
          '<path d="M29 36 L34 48 L28 54 L25 41 Z M71 36 L66 48 L72 54 L75 41 Z" fill="' + c + '" stroke="' + r + '" stroke-width="1"/>'
        );
      case 'phoenix':
        return (
          '<circle cx="50" cy="40" r="11" fill="' + r + '" opacity="0.92"/>' +
          '<path d="M50 56 Q34 50 22 33 Q33 36 42 44 Q28 32 25 22 Q38 29 46 39 L50 26 L54 39 Q62 29 75 22 Q72 32 58 44 Q67 36 78 33 Q66 50 50 56 Z" fill="' + c + '" stroke="' + r + '" stroke-width="1.3"/>' +
          '<path d="M47 45 L50 52 L53 45 Z" fill="#0d1117"/>' +
          '<path d="M36 60 Q50 66 64 60" fill="none" stroke="' + r + '" stroke-width="2.2" stroke-linecap="round"/>'
        );
      case 'crown':
        return (
          '<path d="M27 56 L22 30 L38 42 L50 21 L62 42 L78 30 L73 56 Z" fill="' + r + '" stroke="#0d1117" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<rect x="27" y="56" width="46" height="7.5" rx="2" fill="' + c + '" stroke="' + r + '" stroke-width="1.5"/>' +
          '<circle cx="22" cy="28" r="3" fill="#fff"/><circle cx="50" cy="19" r="3.4" fill="#fff"/><circle cx="78" cy="28" r="3" fill="#fff"/>' +
          '<circle cx="38" cy="51" r="2.6" fill="#0d1117"/><circle cx="50" cy="49" r="3" fill="#0d1117"/><circle cx="62" cy="51" r="2.6" fill="#0d1117"/>'
        );
      case 'tiger':
        return (
          '<path d="M31 31 L36 21 L44 29 H56 L64 21 L69 31 L71 46 Q68 61 50 67 Q32 61 29 46 Z" fill="' + c + '" stroke="' + r + '" stroke-width="1.8"/>' +
          '<path d="M35 35 L42 39 L34 42 Z M65 35 L58 39 L66 42 Z M47 29 L50 37 L53 29 Z M34 49 L41 51 L35 55 Z M66 49 L59 51 L65 55 Z" fill="#10151b"/>' +
          '<path d="M39 43 L46 45 L40 47 Z M61 43 L54 45 L60 47 Z" fill="' + r + '"/>' +
          '<path d="M47 52 H53 L50 56 Z" fill="#10151b"/>' +
          '<path d="M44 59 Q50 63 56 59" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>'
        );
      case 'bolt':
        return (
          '<path d="M56 17 L29 49 H48 L43 70 L71 38 H52 Z" fill="' + r + '" stroke="#0d1117" stroke-width="1.8" stroke-linejoin="round"/>' +
          '<path d="M53 23 L35 46 H49 L46 61 L64 40 H50 Z" fill="' + c + '" opacity="0.55"/>'
        );
      case 'wings':
        return (
          '<path d="M50 32 L18 24 L26 36 L20 40 L34 46 L28 52 L44 56 L50 65 L56 56 L72 52 L66 46 L80 40 L74 36 L82 24 Z" fill="' + c + '" stroke="' + r + '" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<rect x="47" y="21" width="6" height="36" rx="2.5" fill="' + r + '" stroke="#0d1117" stroke-width="1.2"/>' +
          '<circle cx="50" cy="40" r="8" fill="#b81e2a" stroke="#ffffff" stroke-width="1.4"/>' +
          '<path d="M44 36 Q50 40 56 44" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-dasharray="1.8 1.5"/>'
        );
      case 'fern':
        return (
          '<path d="M29 63 Q46 47 71 22" fill="none" stroke="' + r + '" stroke-width="2.8" stroke-linecap="round"/>' +
          '<path d="M36 56 L29 49 M41 51 L33 43 M46 46 L38 38 M52 40 L44 32 M57 35 L50 28 M63 29 L57 24" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>' +
          '<path d="M36 56 L45 60 M41 51 L51 56 M46 46 L57 51 M52 40 L63 45 M57 35 L68 39 M63 29 L72 32" stroke="#dce3ea" stroke-width="2.6" stroke-linecap="round"/>' +
          '<circle cx="50" cy="44" r="24" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>'
        );
      case 'trident':
        return (
          '<path d="M50 20 V65" stroke="' + r + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<path d="M32 25 V37 Q32 48 50 48 Q68 48 68 37 V25" fill="none" stroke="' + r + '" stroke-width="4" stroke-linecap="round"/>' +
          '<polygon points="50,15 44,27 56,27" fill="' + r + '"/>' +
          '<polygon points="32,20 27,31 37,31" fill="' + r + '"/>' +
          '<polygon points="68,20 63,31 73,31" fill="' + r + '"/>' +
          '<circle cx="50" cy="48" r="4.5" fill="' + c + '" stroke="' + r + '" stroke-width="1.5"/>'
        );
      case 'palm':
        return (
          '<path d="M47 64 Q48 48 50 38 Q52 48 53 64 Z" fill="' + r + '"/>' +
          '<path d="M50 38 Q35 28 24 34 Q36 36 47 41 Z M50 38 Q38 19 29 22 Q41 28 48 39 Z M50 38 Q65 28 76 34 Q64 36 53 41 Z M50 38 Q62 19 71 22 Q59 28 52 39 Z M50 38 Q50 16 50 18 Q44 26 48 37 Z" fill="' + c + '" stroke="' + r + '" stroke-width="1"/>' +
          '<rect x="37" y="47" width="3.6" height="19" rx="1" fill="' + r + '"/><rect x="48.2" y="47" width="3.6" height="19" rx="1" fill="' + r + '"/><rect x="59.4" y="47" width="3.6" height="19" rx="1" fill="' + r + '"/>' +
          '<rect x="36" y="45" width="28" height="3.2" rx="1.2" fill="#fff"/>'
        );
      case 'southerncross':
        return (
          '<path d="M31 58 H69" stroke="' + r + '" stroke-width="2" opacity="0.6"/>' +
          '<polygon points="50,18 52.8,26 61,26.8 54.6,31.8 56.6,40 50,35.4 43.4,40 45.4,31.8 39,26.8 47.2,26" fill="' + r + '"/>' +
          '<polygon points="34,37 36,42 41,42.5 37,45.5 38.2,50.5 34,47.8 29.8,50.5 31,45.5 27,42.5 32,42" fill="' + r + '"/>' +
          '<polygon points="66,35 68,40 73,40.5 69,43.5 70.2,48.5 66,45.8 61.8,48.5 63,43.5 59,40.5 64,40" fill="' + r + '"/>' +
          '<polygon points="50,48 52,53 57,53.5 53,56.5 54.2,61.5 50,58.8 45.8,61.5 47,56.5 43,53.5 48,53" fill="' + r + '"/>' +
          '<circle cx="59" cy="49" r="3" fill="#ffffff"/>'
        );
      case 'protea':
        return (
          '<path d="M50 20 L57 38 L74 30 L61 46 L76 55 L57 54 L50 67 L43 54 L24 55 L39 46 L26 30 L43 38 Z" fill="' + r + '" stroke="#0d1117" stroke-width="1.2"/>' +
          '<path d="M50 28 L55 43 L67 43 L56 50 L50 61 L44 50 L33 43 L45 43 Z" fill="' + c + '" stroke="#ffffff" stroke-width="1"/>' +
          '<circle cx="50" cy="45" r="5" fill="#fff"/>'
        );
      case 'eagle':
        return (
          '<path d="M50 30 Q35 20 18 26 Q28 34 38 38 Q26 42 22 49 Q37 46 46 45 L50 63 L54 45 Q63 46 78 49 Q74 42 62 38 Q72 34 82 26 Q65 20 50 30 Z" fill="' + r + '" stroke="#0d1117" stroke-width="1.3"/>' +
          '<path d="M44 26 L50 20 L56 26 L53 33 H47 Z" fill="' + c + '"/>' +
          '<circle cx="47.5" cy="26" r="1.4" fill="#fff"/><circle cx="52.5" cy="26" r="1.4" fill="#fff"/>'
        );
      case 'shamrock':
        return (
          '<path d="M50 45 C40 45 36 24 50 24 C64 24 60 45 50 45 Z" fill="' + r + '" stroke="#0a291a" stroke-width="1.4"/>' +
          '<path d="M50 45 C50 34 27 33 27 46 C27 59 46 54 50 45 Z" fill="' + r + '" stroke="#0a291a" stroke-width="1.4"/>' +
          '<path d="M50 45 C50 34 73 33 73 46 C73 59 54 54 50 45 Z" fill="' + r + '" stroke="#0a291a" stroke-width="1.4"/>' +
          '<path d="M50 46 Q49 58 43 65" fill="none" stroke="' + r + '" stroke-width="3.6" stroke-linecap="round"/>'
        );
      case 'maple':
        return (
          '<path d="M50 18 L54 31 L63 27 L59 38 L72 37 L65 44 L70 49 L58 51 L59 56 H52 V66 H48 V56 H41 L42 51 L30 49 L35 44 L28 37 L41 38 L37 27 L46 31 Z" fill="' + r + '" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round"/>'
        );
      case 'star':
        return (
          '<polygon points="50,17 58.6,35 78,37.8 64,51.4 67.3,70.6 50,61.5 32.7,70.6 36,51.4 22,37.8 41.4,35" fill="' + r + '" stroke="#0d1117" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<circle cx="50" cy="46" r="8" fill="' + c + '" stroke="#fff" stroke-width="1.4"/>'
        );
      case 'flame':
        return (
          '<path d="M50 16 Q63 30 61 42 Q69 38 69 29 Q78 44 69 57 Q62 67 50 67 Q36 67 30 56 Q22 43 32 29 Q33 38 39 40 Q39 27 50 16 Z" fill="' + r + '" stroke="#0d1117" stroke-width="1.5"/>' +
          '<path d="M50 32 Q58 41 55 51 Q59 49 60 44 Q64 53 58 60 Q54 64 50 64 Q44 64 40 58 Q36 51 43 44 Q43 49 46 50 Q45 40 50 32 Z" fill="' + c + '"/>'
        );
      case 'vortex':
        return (
          '<circle cx="50" cy="44" r="10" fill="' + r + '" stroke="#0d1117" stroke-width="1.5"/>' +
          '<path d="M50 22 A22 22 0 0 1 72 44 M50 66 A22 22 0 0 1 28 44" fill="none" stroke="' + r + '" stroke-width="4.5" stroke-linecap="round"/>' +
          '<path d="M29 31 Q44 19 64 25 M71 57 Q56 69 36 63" fill="none" stroke="' + c + '" stroke-width="3.6" stroke-linecap="round"/>'
        );
      case 'mountain':
        return (
          '<path d="M18 62 L40 26 L53 45 L62 31 L82 62 Z" fill="' + c + '" stroke="' + r + '" stroke-width="1.8" stroke-linejoin="round"/>' +
          '<path d="M40 26 L46 36 L40 34 L34 36 Z M62 31 L67 40 L62 38 L57 40 Z" fill="#ffffff"/>' +
          '<circle cx="50" cy="24" r="5" fill="' + r + '"/>'
        );
      case 'viper':
        return (
          '<path d="M35 63 Q26 53 40 46 Q57 38 42 29 Q35 24 50 20 Q65 21 63 32 Q61 42 46 49 Q34 55 48 61 H67" fill="none" stroke="' + r + '" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M57 20 L69 24 L61 31 Z" fill="' + r + '"/>' +
          '<circle cx="60" cy="24" r="1.8" fill="#0d1117"/>'
        );
      case 'rocket':
        return (
          '<path d="M50 16 Q64 31 61 52 L50 61 L39 52 Q36 31 50 16 Z" fill="' + r + '" stroke="#0d1117" stroke-width="1.6"/>' +
          '<path d="M39 46 L29 57 L40 56 Z M61 46 L71 57 L60 56 Z" fill="' + c + '"/>' +
          '<circle cx="50" cy="36" r="5.5" fill="' + c + '" stroke="#ffffff" stroke-width="1.5"/>' +
          '<path d="M46 61 L50 70 L54 61 Z" fill="#ff702c"/>'
        );
      case 'swords':
        return (
          '<path d="M27 61 L69 21 M73 61 L31 21" stroke="' + r + '" stroke-width="4.4" stroke-linecap="round"/>' +
          '<path d="M33 50 L43 60 M67 50 L57 60" stroke="' + c + '" stroke-width="3.6" stroke-linecap="round"/>' +
          '<circle cx="50" cy="41" r="10.5" fill="' + c + '" stroke="' + r + '" stroke-width="2.2"/>' +
          '<path d="M44 36 Q50 41 56 46" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="2 1.6"/>'
        );
      case 'saltire':
        return (
          '<path d="M24 23 L76 63 M76 23 L24 63" stroke="' + r + '" stroke-width="8" stroke-linecap="round"/>' +
          '<path d="M24 23 L76 63 M76 23 L24 63" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>' +
          '<circle cx="50" cy="43" r="9.5" fill="' + c + '" stroke="' + r + '" stroke-width="2"/>'
        );
      case 'six':
        return (
          '<circle cx="50" cy="43" r="22" fill="' + c + '" stroke="' + r + '" stroke-width="2.8"/>' +
          '<text x="50" y="54" text-anchor="middle" font-family="Barlow Condensed,Impact,Arial Black,sans-serif" font-weight="900" font-style="italic" font-size="34" fill="' + r + '">6</text>'
        );
      case 'stumps':
      default:
        return (
          '<rect x="37" y="29" width="4.8" height="33" rx="1.8" fill="' + r + '"/>' +
          '<rect x="47.6" y="29" width="4.8" height="33" rx="1.8" fill="' + r + '"/>' +
          '<rect x="58.2" y="29" width="4.8" height="33" rx="1.8" fill="' + r + '"/>' +
          '<rect x="35" y="25" width="30" height="4.2" rx="1.6" fill="#ffffff"/>' +
          '<circle cx="65" cy="52" r="9" fill="' + c + '" stroke="#ffffff" stroke-width="1.8"/>' +
          '<path d="M59 48 Q65 52 71 56" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-dasharray="2 1.6"/>'
        );
    }
  }

  // ---- Complete Team Emblem Registry (75+ real-inspired bespoke crests) ----
  // { p: primary, s: secondary, r: rim/gold/highlight, sh: shape, m: motif, t: label }
  var TEAMS = {
    // 22 International Nations
    IND: { p: '#1147B8', s: '#FF8A1D', r: '#FFD04D', sh: 'shield', m: 'chakra', t: 'IND' },
    PAK: { p: '#0E6B38', s: '#139A50', r: '#F2C94C', sh: 'hex', m: 'crescent', t: 'PAK' },
    AUS: { p: '#0F5C35', s: '#F7CE1E', r: '#F7CE1E', sh: 'crest', m: 'southerncross', t: 'AUS' },
    ENG: { p: '#163578', s: '#C8102E', r: '#F2C94C', sh: 'shield', m: 'lion', t: 'ENG' },
    RSA: { p: '#0A5E35', s: '#F2C230', r: '#F2C230', sh: 'diamond', m: 'protea', t: 'RSA' },
    NZL: { p: '#11161C', s: '#34404A', r: '#E5EBF0', sh: 'shield', m: 'fern', t: 'NZ' },
    SRI: { p: '#0E3386', s: '#F5BD1F', r: '#F5BD1F', sh: 'crest', m: 'lion', t: 'SL' },
    WIN: { p: '#6F1426', s: '#18864B', r: '#F5C430', sh: 'arch', m: 'palm', t: 'WI' },
    BAN: { p: '#0A5B3E', s: '#D62839', r: '#F2C94C', sh: 'round', m: 'tiger', t: 'BAN' },
    AFG: { p: '#11489E', s: '#C8102E', r: '#F2C94C', sh: 'shield', m: 'eagle', t: 'AFG' },
    IRE: { p: '#137A4B', s: '#17305A', r: '#9CEB9B', sh: 'shield', m: 'shamrock', t: 'IRE' },
    ZIM: { p: '#A81C26', s: '#1E6E3B', r: '#FCD116', sh: 'crest', m: 'eagle', t: 'ZIM' },
    NED: { p: '#EA6315', s: '#16284F', r: '#FFE08A', sh: 'shield', m: 'lion', t: 'NED' },
    SCO: { p: '#2E1F63', s: '#1B3A7A', r: '#C9C0F2', sh: 'shield', m: 'saltire', t: 'SCO' },
    USA: { p: '#132852', s: '#C8102E', r: '#FFFFFF', sh: 'shield', m: 'star', t: 'USA' },
    NEP: { p: '#183C8A', s: '#DC143C', r: '#F2C94C', sh: 'crest', m: 'mountain', t: 'NEP' },
    CAN: { p: '#BA1D1D', s: '#7A0D12', r: '#FFFFFF', sh: 'shield', m: 'maple', t: 'CAN' },
    UAE: { p: '#222A33', s: '#B81E2A', r: '#E8C15A', sh: 'hex', m: 'eagle', t: 'UAE' },
    OMA: { p: '#A81826', s: '#1B7A3B', r: '#F5C430', sh: 'arch', m: 'swords', t: 'OMA' },
    ITA: { p: '#1754B3', s: '#147A3C', r: '#FFFFFF', sh: 'shield', m: 'crown', t: 'ITA' },
    PNG: { p: '#9E1424', s: '#14171A', r: '#F7C927', sh: 'crest', m: 'phoenix', t: 'PNG' },
    NAM: { p: '#152C68', s: '#2C7BE5', r: '#F2C230', sh: 'shield', m: 'eagle', t: 'NAM' },

    // 10 IPL Franchises
    CSK: { p: '#EAB308', s: '#14327A', r: '#1B3E8A', sh: 'crest', m: 'lion', t: 'CSK' },
    MI:  { p: '#084182', s: '#0D63C9', r: '#F7C927', sh: 'round', m: 'chakra', t: 'MI' },
    RCB: { p: '#9B0D22', s: '#161618', r: '#E0B243', sh: 'crest', m: 'lion', t: 'RCB' },
    KKR: { p: '#331D57', s: '#522C8C', r: '#E8B83A', sh: 'shield', m: 'knight', t: 'KKR' },
    SRH: { p: '#E85D1A', s: '#161618', r: '#FFD04D', sh: 'crest', m: 'phoenix', t: 'SRH' },
    RR:  { p: '#D91A7A', s: '#1C3F8F', r: '#F5C94C', sh: 'arch', m: 'crown', t: 'RR' },
    DC:  { p: '#113E91', s: '#D71920', r: '#F5C94C', sh: 'shield', m: 'tiger', t: 'DC' },
    LSG: { p: '#0095D6', s: '#F26522', r: '#FFE066', sh: 'crest', m: 'wings', t: 'LSG' },
    GT:  { p: '#0F1A36', s: '#1C3566', r: '#E5B432', sh: 'diamond', m: 'bolt', t: 'GT' },
    PBKS:{ p: '#9E1729', s: '#C91D32', r: '#E0E5EB', sh: 'shield', m: 'lion', t: 'PBKS' },

    // 8 PSL Franchises
    PZ:  { p: '#F2BE1A', s: '#181A1D', r: '#181A1D', sh: 'shield', m: 'bolt', t: 'PZ' },
    HK:  { p: '#181A1E', s: '#2F3640', r: '#D9AE3A', sh: 'arch', m: 'crown', t: 'HK' },
    IU:  { p: '#B51722', s: '#001E4D', r: '#F5C94C', sh: 'shield', m: 'lion', t: 'IU' },
    KK:  { p: '#0D2DB8', s: '#C8102E', r: '#F5C94C', sh: 'crest', m: 'lion', t: 'KK' },
    LQ:  { p: '#0A6E33', s: '#B81E2A', r: '#F2C94C', sh: 'hex', m: 'flame', t: 'LQ' },
    MS:  { p: '#0A5E42', s: '#083E2B', r: '#E8B83A', sh: 'arch', m: 'crown', t: 'MS' },
    QG:  { p: '#4A1B96', s: '#270D54', r: '#E8B83A', sh: 'shield', m: 'knight', t: 'QG' },
    RDZ: { p: '#163278', s: '#0E204E', r: '#E8B83A', sh: 'crest', m: 'eagle', t: 'RDZ' },

    // 8 The Hundred Teams
    BP:  { p: '#333F4B', s: '#FF6B00', r: '#FFA83D', sh: 'round', m: 'phoenix', t: 'BP' },
    LS:  { p: '#08266E', s: '#C8102E', r: '#E8ECF2', sh: 'round', m: 'star', t: 'LS' },
    MSG: { p: '#004A98', s: '#082A5C', r: '#F2C230', sh: 'crest', m: 'wings', t: 'MSG' },
    MIL: { p: '#003E8A', s: '#0A62C4', r: '#E8C15A', sh: 'round', m: 'chakra', t: 'MIL' },
    SB:  { p: '#008E4B', s: '#0E2447', r: '#6EE8B8', sh: 'diamond', m: 'bolt', t: 'SB' },
    SRL: { p: '#E85A17', s: '#1D2228', r: '#FFC947', sh: 'hex', m: 'phoenix', t: 'SRL' },
    TR:  { p: '#F0D800', s: '#B81822', r: '#181C20', sh: 'shield', m: 'rocket', t: 'TR' },
    WF:  { p: '#C4121A', s: '#1D7530', r: '#FFD04D', sh: 'crest', m: 'flame', t: 'WF' },

    // 8 BBL Franchises
    SCO: { p: '#EB6E00', s: '#181A1D', r: '#FFD04D', sh: 'round', m: 'flame', t: 'SCO' },
    SIX: { p: '#D9007E', s: '#1A1C20', r: '#FFFFFF', sh: 'round', m: 'six', t: 'SIX' },
    STR: { p: '#008AC7', s: '#004E78', r: '#F2E7CF', sh: 'diamond', m: 'bolt', t: 'STR' },
    HEA: { p: '#009FB0', s: '#E3672A', r: '#FFF3D1', sh: 'shield', m: 'flame', t: 'HEA' },
    HUR: { p: '#5A2D8C', s: '#2E144D', r: '#9AD4F5', sh: 'round', m: 'vortex', t: 'HUR' },
    REN: { p: '#A81725', s: '#17191C', r: '#FF5A5F', sh: 'shield', m: 'bolt', t: 'REN' },
    STA: { p: '#009636', s: '#0A5E25', r: '#A6FFCB', sh: 'crest', m: 'star', t: 'STA' },
    THU: { p: '#73B800', s: '#14171A', r: '#D9FF59', sh: 'hex', m: 'bolt', t: 'THU' },

    // 6 SA20 Franchises
    SEC: { p: '#F25F0A', s: '#14161A', r: '#FFD04D', sh: 'crest', m: 'phoenix', t: 'SEC' },
    PC:  { p: '#2A1864', s: '#00A3C4', r: '#6EE8FF', sh: 'shield', m: 'tiger', t: 'PC' },
    DSG: { p: '#008ECA', s: '#C81E32', r: '#E8F7FF', sh: 'crest', m: 'wings', t: 'DSG' },
    MICT:{ p: '#003F9C', s: '#0C5FC4', r: '#E6BD42', sh: 'round', m: 'chakra', t: 'MICT' },
    PR:  { p: '#DC0A6E', s: '#1C3F8F', r: '#F5C94C', sh: 'arch', m: 'crown', t: 'PR' },
    JSK: { p: '#EAB308', s: '#163578', r: '#163578', sh: 'crest', m: 'lion', t: 'JSK' },

    // 7 CPL Franchises
    ABF: { p: '#D9A70E', s: '#B81422', r: '#181A1E', sh: 'crest', m: 'eagle', t: 'ABF' },
    JK:  { p: '#16191D', s: '#0E4E2B', r: '#F4C430', sh: 'arch', m: 'crown', t: 'JK' },
    TKR: { p: '#A80F24', s: '#18181A', r: '#E8B83A', sh: 'shield', m: 'knight', t: 'TKR' },
    GAW: { p: '#006E2E', s: '#00421B', r: '#FFC20E', sh: 'hex', m: 'swords', t: 'GAW' },
    SLK: { p: '#2E9BD8', s: '#0F4E8C', r: '#FCD116', sh: 'arch', m: 'crown', t: 'SLK' },
    BT:  { p: '#154B9E', s: '#0A275A', r: '#F7CE1E', sh: 'shield', m: 'trident', t: 'BT' },
    SNP: { p: '#B51226', s: '#11254A', r: '#F5C94C', sh: 'shield', m: 'star', t: 'SNP' },

    // 6 ILT20 Franchises
    ADKR:{ p: '#331D57', s: '#1C0D36', r: '#E8B83A', sh: 'shield', m: 'knight', t: 'ADKR' },
    DV:  { p: '#1E6E46', s: '#123D27', r: '#E8D5A8', sh: 'hex', m: 'viper', t: 'DV' },
    DC2: { p: '#1231B5', s: '#0B1D6E', r: '#E5B93A', sh: 'shield', m: 'eagle', t: 'DC' },
    GG:  { p: '#E35B17', s: '#7A2A08', r: '#F2C94C', sh: 'crest', m: 'wings', t: 'GG' },
    MIE: { p: '#003F9C', s: '#0A2352', r: '#E6BD42', sh: 'round', m: 'chakra', t: 'MIE' },
    SW:  { p: '#E5B814', s: '#14264A', r: '#14264A', sh: 'shield', m: 'swords', t: 'SW' },

    // 8 Classic Club Sides
    WST: { p: '#8E2331', s: '#52101A', r: '#E8B83A', sh: 'shield', m: 'stumps', t: 'WST' },
    SCX: { p: '#1D2F5E', s: '#0F1A38', r: '#E8E8E8', sh: 'arch', m: 'star', t: 'SCX' },
    DOC: { p: '#E86115', s: '#252B33', r: '#E5EBF0', sh: 'hex', m: 'swords', t: 'DOC' },
    NTN: { p: '#5A6830', s: '#2D3518', r: '#D9C7A3', sh: 'shield', m: 'stumps', t: 'NTN' },
    UPT: { p: '#C46880', s: '#1E2B4F', r: '#F5D0D8', sh: 'diamond', m: 'crown', t: 'UPT' },
    SHS: { p: '#3A8AC4', s: '#19507A', r: '#F2A93B', sh: 'round', m: 'phoenix', t: 'SHS' },
    LSR: { p: '#264F43', s: '#152E27', r: '#F2C230', sh: 'crest', m: 'bolt', t: 'LSR' },
    GCM: { p: '#18753F', s: '#0F4425', r: '#F2EFE4', sh: 'arch', m: 'crescent', t: 'GCM' }
  };

  // Alias normalizer for every ID format used across Matchday Cricket
  var ALIAS = {
    SA: 'RSA', ZAF: 'RSA',
    SL: 'SRI', LKA: 'SRI',
    WI: 'WIN',
    NZ: 'NZL',
    OMN: 'OMA',
    GB: 'ENG',
    IE: 'IRE',
    BD: 'BAN',
    AF: 'AFG',
    NL: 'NED',
    PK: 'PAK',
    IN: 'IND',
    AU: 'AUS',
    ZW: 'ZIM',
    NP: 'NEP',
    CA: 'CAN',
    US: 'USA',
    AE: 'UAE',
    IT: 'ITA',
    PG: 'PNG',
    NA: 'NAM',
    // TPL aliases
    'tpl:mmn': 'MI', 'tpl:cfc': 'CSK', 'tpl:rrr': 'RCB', 'tpl:kno': 'KKR', 'tpl:hlr': 'SRH',
    mmn: 'MI', cfc: 'CSK', rrr: 'RCB', kno: 'KKR', hlr: 'SRH'
  };

  function resolveKey(codeOrObj) {
    if (!codeOrObj) return null;
    var candidates = [];
    if (typeof codeOrObj === 'string') {
      candidates.push(codeOrObj);
    } else {
      if (codeOrObj.ref) candidates.push(String(codeOrObj.ref));
      if (codeOrObj.id) candidates.push(String(codeOrObj.id));
      if (codeOrObj.code) candidates.push(String(codeOrObj.code));
      if (codeOrObj.abbr) candidates.push(String(codeOrObj.abbr));
      if (codeOrObj.nation) candidates.push(String(codeOrObj.nation));
      if (codeOrObj.short) candidates.push(String(codeOrObj.short));
    }
    for (var i = 0; i < candidates.length; i++) {
      var raw = String(candidates[i]).trim();
      if (!raw) continue;
      if (raw.indexOf('LG-ILT20-DC') === 0) return 'DC2';
      if (raw.indexOf('w:') === 0) raw = raw.slice(2);
      raw = raw.replace(/\s+W$/i, '');
      if (ALIAS[raw]) return ALIAS[raw];
      var up = raw.toUpperCase();
      if (ALIAS[up]) return ALIAS[up];
      if (TEAMS[up]) return up;
      // Strip league prefixes: LG-IPL-CSK -> CSK, H100-BP -> BP
      var m = /^(?:LG-[A-Z0-9]+-|H100-)([A-Z0-9]+)$/.exec(up);
      if (m) {
        var tail = m[1];
        if (up.indexOf('LG-ILT20-DC') === 0) return 'DC2';
        if (TEAMS[tail]) return tail;
      }
    }
    // Special case: Dubai Capitals by name
    if (codeOrObj && typeof codeOrObj === 'object' && /dubai/i.test(String(codeOrObj.name || ''))) {
      return 'DC2';
    }
    return null;
  }

  function renderShieldSvg(spec, label, size) {
    var gid = nid('eg');
    var sh = SHAPES[spec.sh] || SHAPES.shield;
    var p = spec.p || '#182438';
    var s = spec.s || '#0d1522';
    var r = spec.r || '#F2C94C';
    var txt = esc(String(label || spec.t || '').slice(0, 5).toUpperCase());
    var fs = txt.length >= 5 ? 12 : txt.length === 4 ? 14 : txt.length === 3 ? 16 : 18;
    var px = size || 64;
    var labelFill = (r === '#181A1D' || r === '#181C20' || r === '#163578' || r === '#14264A' || r === '#1B3E8A') ? '#FFFFFF' : r;
    var ribbonBg = '#0D131A';
    return (
      '<svg class="rc-emb-svg" viewBox="0 0 100 100" width="' + px + '" height="' + px + '" aria-hidden="true" focusable="false">' +
      '<defs>' +
      '<linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + p + '"/>' +
      '<stop offset="100%" stop-color="' + s + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + gid + 'g" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.3"/>' +
      '<stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<path d="' + sh.outer + '" fill="' + r + '" stroke="rgba(0,0,0,0.45)" stroke-width="2"/>' +
      '<path d="' + sh.inner + '" fill="url(#' + gid + ')"/>' +
      '<path d="' + sh.gloss + '" fill="url(#' + gid + 'g)"/>' +
      motifSvg(spec.m, s, r) +
      (txt
        ? '<rect x="20" y="67" width="60" height="20" rx="3" fill="' + ribbonBg + '" fill-opacity="0.92" stroke="' + r + '" stroke-width="1.8"/>' +
          '<text x="50" y="82.5" text-anchor="middle" font-family="Barlow Condensed,Impact,Arial Black,sans-serif" font-weight="900" font-style="italic" font-size="' + fs + '" letter-spacing="1.2" fill="' + labelFill + '">' + txt + '</text>'
        : '') +
      '</svg>'
    );
  }

  function fallbackSpecFor(obj) {
    var k = (obj && obj.kit) || {};
    var p = k.shirt || '#1B3358';
    var r = k.accent || '#F2C94C';
    var s = k.trousers || '#0E1A2D';
    var name = String((obj && (obj.abbr || obj.short || obj.code || obj.name)) || 'XI');
    var t = name.replace(/ W$/i, '').split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 3);
    if (name.length <= 4) t = name.replace(/ W$/i, '');
    return { p: p, s: s, r: r, sh: 'shield', m: 'stumps', t: t.toUpperCase() };
  }

  function teamNode(codeOrObj, size) {
    size = size || 56;
    var key = resolveKey(codeOrObj);
    var spec = key && TEAMS[key] ? TEAMS[key] : fallbackSpecFor(typeof codeOrObj === 'object' ? codeOrObj : { code: codeOrObj });
    var label = spec.t || (typeof codeOrObj === 'object' ? (codeOrObj.abbr || codeOrObj.code || '') : String(codeOrObj || ''));
    if (typeof label === 'string') label = label.replace(/\s+W$/i, '');
    var wrap = document.createElement('span');
    wrap.className = 'rc-emb rc-emb--team';
    wrap.style.width = size + 'px';
    wrap.style.height = size + 'px';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = renderShieldSvg(spec, label, size);
    return wrap;
  }

  function teamSvg(codeOrObj, size) {
    var key = resolveKey(codeOrObj);
    var spec = key && TEAMS[key] ? TEAMS[key] : fallbackSpecFor(typeof codeOrObj === 'object' ? codeOrObj : { code: codeOrObj });
    return renderShieldSvg(spec, spec.t, size || 64);
  }

  // ---- Bespoke SVG Emblems for ALL 11 Tournaments (including fallbacks for image crests) ----
  var TOURN_SPEC = {
    odiwc2027: { p: '#0E3366', s: '#0A6E3E', r: '#F5C430', sh: 'round', m: 'stumps', t: 'WC27' },
    t20wc2028: { p: '#0E5B73', s: '#7A1FA2', r: '#5EEAD4', sh: 'crest', m: 'flame', t: 'T20' },
    ipl:       { p: '#0E3A8A', s: '#071E4A', r: '#F5C430', sh: 'arch', m: 'crown', t: 'IPL' },
    psl:       { p: '#0B6636', s: '#073B1F', r: '#F2C94C', sh: 'hex', m: 'crescent', t: 'PSL' },
    hundred:   { p: '#181D24', s: '#0B5C78', r: '#38F0D8', sh: 'round', m: 'vortex', t: '100' },
    bbl:       { p: '#F26500', s: '#16191D', r: '#FFD04D', sh: 'diamond', m: 'flame', t: 'BBL' },
    sa20:      { p: '#0A6E38', s: '#101820', r: '#F5C430', sh: 'crest', m: 'bolt', t: 'SA20' },
    cpl:       { p: '#0C356A', s: '#D95D10', r: '#FFD04D', sh: 'arch', m: 'palm', t: 'CPL' },
    ilt20:     { p: '#8C1120', s: '#1A1114', r: '#F0C04A', sh: 'hex', m: 'eagle', t: 'ILT20' },
    champions: { p: '#0E4D64', s: '#082430', r: '#F5C430', sh: 'shield', m: 'crown', t: 'CUP' },
    triseries: { p: '#8A3B08', s: '#2A1205', r: '#FFD04D', sh: 'crest', m: 'swords', t: 'TRI' }
  };

  function tournNode(id, size) {
    size = size || 82;
    var k = String(id || '').toLowerCase();
    var spec = TOURN_SPEC[k] || TOURN_SPEC.champions;
    var imgUrl = TOURN_IMG[k];
    var wrap = document.createElement('div');
    wrap.className = 'rc-temb' + (imgUrl ? ' rc-temb--img' : ' rc-temb--svg');
    wrap.style.width = size + 'px';
    wrap.style.height = size + 'px';
    wrap.setAttribute('aria-hidden', 'true');

    if (imgUrl) {
      var img = document.createElement('img');
      img.className = 'rc-temb-img';
      img.src = imgUrl;
      img.alt = '';
      img.setAttribute('referrerpolicy', 'no-referrer');
      img.decoding = 'async';
      img.loading = 'eager';
      img.addEventListener('error', function () {
        wrap.classList.remove('rc-temb--img');
        wrap.classList.add('rc-temb--svg');
        wrap.innerHTML = renderShieldSvg(spec, spec.t, size);
      });
      wrap.appendChild(img);
    } else {
      wrap.innerHTML = renderShieldSvg(spec, spec.t, size);
    }
    return wrap;
  }

  TC.Emblems = {
    team: teamNode,
    teamSvg: teamSvg,
    tournament: tournNode,
    hasTeam: function (codeOrObj) { return !!resolveKey(codeOrObj); },
    resolveKey: resolveKey,
    TOURN_IMG: TOURN_IMG,
    TEAMS: TEAMS,
    TOURN_SPEC: TOURN_SPEC
  };
})(window);
