/*!
 * festive.js: holiday decoration for any website. One file, no dependencies, no build step.
 *
 *   <script src="festive.js" defer
 *           data-config="https://alliapp.io/api/public/season"
 *           data-intensity="playful"></script>
 *
 * Attributes (all optional):
 *   data-config      URL of the switch (JSON: {"mode":"auto","skip":[],"dates":{}}). Fails or times out: the calendar decides.
 *   data-intensity   playful (default) | elegant (sparse, gold lights) | minimal (lights if the theme has them, else a few particles)
 *   data-target      CSS selector of the box the particles fall in (default: [data-festive-hero], else the page's viewport)
 *   data-countdown   "false" turns off the New Year countdown strip
 *
 * Headline text per theme: put data-festive-<theme id>="New text" on any element, e.g.
 *   <h1 data-festive-christmas="Run Through the Snow.">Run The Future.</h1>
 *
 * Preview any theme with ?season=<id> in the address, or ?season=none for the plain page.
 * The calendar below is the same as src/season.js in this repository; test/festive.test.js fails if they differ.
 */
(function (root) {
  'use strict';

  var DAY = 86400000;
  var IDS = ['newyear', 'christmas', 'valentines', 'lunarnewyear', 'easter', 'mothersday', 'fathersday', 'halloween', 'thanksgiving', 'summer', 'fall'];
  var LNY = {
    2025: [1, 29], 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3],
    2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8], 2036: [1, 28]
  };

  function utc(y, m, d) { return Date.UTC(y, m - 1, d); }

  function easter(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    var f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    return [Math.floor((h + l - 7 * m + 114) / 31), ((h + l - 7 * m + 114) % 31) + 1];
  }

  function nth(y, m, weekday, n) {
    var first = new Date(utc(y, m, 1)).getUTCDay();
    return utc(y, m, 1 + ((weekday - first + 7) % 7) + (n - 1) * 7);
  }

  /** A real 'YYYY-MM-DD' as a UTC timestamp, else null. */
  function parseDay(text) {
    if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
    var ts = Date.parse(text + 'T00:00:00Z');
    return isNaN(ts) || new Date(ts).toISOString().slice(0, 10) !== text ? null : ts;
  }

  /** An admin-picked range for the occurrence of `year`, or null if it is missing or not usable. */
  function picked(range, year) {
    var from = parseDay(range && range.from), to = parseDay(range && range.to);
    if (from === null || to === null || to < from || to - from > 365 * DAY) return null;
    function near(ts) { return Math.abs(new Date(ts).getUTCFullYear() - year) <= 1; }
    return near(from) && near(to) ? [from, to] : null;
  }

  /** The year's dates, with the admin's picked ranges (`dates`) in place of the calendar's. */
  function windows(y, dates) {
    var w = preset(y);
    for (var i = 0; i < IDS.length; i++) {
      var id = IDS[i];
      w[id] = picked(dates && dates[id] && dates[id][y], y) || w[id];
    }
    return w;
  }

  function preset(y) {
    var em = easter(y), es = utc(y, em[0], em[1]);
    var mothers = nth(y, 5, 0, 2), fathers = nth(y, 6, 0, 3), thanks = nth(y, 11, 4, 4);
    var l = LNY[y] ? utc(y, LNY[y][0], LNY[y][1]) : null;
    return {
      newyear: [utc(y, 12, 27), utc(y + 1, 1, 5)],
      christmas: [utc(y, 12, 1), utc(y, 12, 26)],
      lunarnewyear: l ? [l - 3 * DAY, l + 14 * DAY] : [0, -1],
      valentines: [utc(y, 2, 7), utc(y, 2, 14)],
      easter: [es - 7 * DAY, es + DAY],
      mothersday: [mothers - 6 * DAY, mothers],
      fathersday: [fathers - 6 * DAY, fathers],
      halloween: [utc(y, 10, 17), utc(y, 10, 31)],
      thanksgiving: [thanks - 6 * DAY, thanks + 3 * DAY],
      summer: [utc(y, 6, 1), utc(y, 8, 31)],
      fall: [utc(y, 9, 1), utc(y, 11, 30)]
    };
  }

  /** The theme a calendar day falls in, skipping `skip`, or 'none'. */
  function seasonOn(y, m, d, skip, dates) {
    skip = skip || [];
    var t = utc(y, m, d), years = [windows(y - 1, dates), windows(y, dates), windows(y + 1, dates)];
    function inside(w) { return t >= w[0] && t <= w[1]; }
    function on(id) { return years.some(function (w) { return inside(w[id]); }); }
    var day = LNY[y] ? utc(y, LNY[y][0], LNY[y][1]) : null;
    if (skip.indexOf('lunarnewyear') < 0 && day !== null && inside([day, day + 7 * DAY]) && on('lunarnewyear')) return 'lunarnewyear';
    for (var i = 0; i < IDS.length; i++) {
      var id = IDS[i];
      if (skip.indexOf(id) >= 0) continue;
      if (on(id)) return id;
    }
    return 'none';
  }

  /**
   * Which theme to show. Order: ?season= in the address, the switch (config), the calendar on the visitor's own date.
   * config is {mode, skip, dates} or null; mode is 'auto', 'off' or a theme id.
   */
  function resolve(search, config, date) {
    var q = search ? new URLSearchParams(search).get('season') : null;
    q = q && q.trim().toLowerCase();
    if (q === 'none' || q === 'off') return 'none';
    if (q && IDS.indexOf(q) >= 0) return q;
    var mode = config && config.mode;
    if (mode === 'off') return 'none';
    if (mode && IDS.indexOf(mode) >= 0) return mode;
    date = date || new Date();
    return seasonOn(date.getFullYear(), date.getMonth() + 1, date.getDate(), (config && config.skip) || [], config && config.dates);
  }

  var WHITE = '#F4F7FB';
  /** shape(s), colours, rise (float up), spin, size range, bulb colours (or null), accent, greeting */
  var THEMES = {
    christmas: { shape: ['snow'], colors: [WHITE], size: [2, 6], lights: ['#E5484D', '#F5C451', '#3FBE7A', WHITE], accent: '#E5484D', greeting: 'Merry Christmas' },
    newyear: { shape: ['confetti', 'sparkle'], colors: ['#F5C451', '#E2E8F0', '#A78BFA', '#F472B6', '#38BDF8'], spin: true, size: [6, 12], lights: ['#F5C451', '#E2E8F0'], accent: '#F5C451', greeting: 'Happy New Year' },
    lunarnewyear: { shape: ['envelope', 'sparkle'], colors: ['#DC2626', '#F5C451'], spin: true, size: [9, 15], lights: ['#DC2626', '#F5C451'], accent: '#DC2626', greeting: 'Happy Lunar New Year' },
    valentines: { shape: ['heart'], colors: ['#F43F5E', '#FB7185', '#F9A8D4'], rise: true, size: [8, 16], lights: ['#F43F5E', '#F9A8D4'], accent: '#F43F5E', greeting: "Happy Valentine's Day" },
    easter: { shape: ['egg', 'petal'], colors: ['#F9A8D4', '#A7F3D0', '#FDE68A', '#C4B5FD', '#BAE6FD'], spin: true, size: [9, 15], lights: null, accent: '#A78BFA', greeting: 'Happy Easter' },
    mothersday: { shape: ['petal'], colors: ['#F9A8D4', '#FBCFE8', '#F472B6'], spin: true, size: [7, 12], lights: null, accent: '#EC4899', greeting: "Happy Mother's Day" },
    fathersday: { shape: ['sparkle'], colors: ['#60A5FA', '#F5C451'], rise: true, size: [7, 12], lights: null, accent: '#3B82F6', greeting: "Happy Father's Day" },
    summer: { shape: ['sparkle'], colors: ['#FCD34D', '#5EEAD4', '#FDBA74'], rise: true, size: [6, 11], lights: null, accent: '#F59E0B', greeting: 'Happy Summer' },
    fall: { shape: ['leaf'], colors: ['#EA580C', '#D97706', '#B91C1C', '#CA8A04'], spin: true, size: [9, 16], lights: null, accent: '#EA580C', greeting: 'Happy Autumn' },
    halloween: { shape: ['bat', 'bat', 'sparkle'], colors: ['#8B5CF6', '#F97316', '#7C3AED'], size: [16, 28], lights: ['#F97316', '#8B5CF6', '#84CC16'], accent: '#F97316', greeting: 'Happy Halloween' },
    thanksgiving: { shape: ['leaf'], colors: ['#B45309', '#D97706', '#92400E', '#CA8A04'], spin: true, size: [9, 16], lights: null, accent: '#D97706', greeting: 'Happy Thanksgiving' }
  };

  var api = { SEASON_IDS: IDS, THEMES: THEMES, seasonOn: seasonOn, resolve: resolve };
  root.Festive = api;
  if (typeof document === 'undefined') return;

  // ---------------------------------------------------------------- the page
  var script = document.currentScript;
  var opt = function (name, dflt) { return (script && script.getAttribute('data-' + name)) || dflt; };
  var intensity = opt('intensity', 'playful');
  var reduced = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function injectCss() {
    var s = document.createElement('style');
    s.setAttribute('data-festive', '');
    s.textContent =
      '.festive-lights{position:absolute;top:0;left:0;right:0;height:22px;display:flex;justify-content:space-around;pointer-events:none;z-index:9998}' +
      '.festive-lights:before{content:"";position:absolute;left:0;right:0;top:2px;border-top:1px solid rgba(128,128,128,.45)}' +
      '.festive-lights i{position:relative;top:5px;width:7px;height:11px;border-radius:4px;background:var(--c);box-shadow:0 0 8px var(--c);animation:festive-twinkle 1.8s ease-in-out infinite alternate}' +
      '@keyframes festive-twinkle{from{opacity:1}to{opacity:.35}}' +
      '.festive-countdown{position:relative;z-index:9998;text-align:center;font:600 13px/1.2 system-ui,sans-serif;padding:7px 12px;background:var(--festive-accent);color:#111}' +
      '.festive-canvas{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9997}' +
      '.festive-canvas.festive-fixed{position:fixed;height:100vh}' +
      '@media (prefers-reduced-motion:reduce){.festive-lights i{animation:none}}';
    document.head.appendChild(s);
  }

  function seeded(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  function drawShape(ctx, shape, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    if (shape === 'snow') { ctx.arc(0, 0, s / 2, 0, 6.2832); ctx.fill(); }
    else if (shape === 'confetti') { ctx.fillRect(-s / 2, -s * 0.22, s, s * 0.44); }
    else if (shape === 'heart') {
      ctx.moveTo(0, s * 0.4); ctx.bezierCurveTo(-s * 0.95, -s * 0.1, -s * 0.4, -s * 0.7, 0, -s * 0.2);
      ctx.bezierCurveTo(s * 0.4, -s * 0.7, s * 0.95, -s * 0.1, 0, s * 0.4); ctx.fill();
    } else if (shape === 'leaf') {
      ctx.moveTo(0, -s / 2); ctx.quadraticCurveTo(s * 0.55, 0, 0, s / 2); ctx.quadraticCurveTo(-s * 0.55, 0, 0, -s / 2); ctx.fill();
    } else if (shape === 'petal') { ctx.ellipse(0, 0, s * 0.28, s * 0.5, 0, 0, 6.2832); ctx.fill(); }
    else if (shape === 'egg') {
      ctx.ellipse(0, 0, s * 0.4, s * 0.5, 0, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = Math.max(1, s * 0.1);
      ctx.beginPath(); ctx.moveTo(-s * 0.36, 0); ctx.quadraticCurveTo(0, -s * 0.2, s * 0.36, 0); ctx.stroke();
    } else if (shape === 'bat') {
      ctx.moveTo(0, -s * 0.1); ctx.quadraticCurveTo(-s * 0.2, -s * 0.35, -s * 0.55, -s * 0.2); ctx.quadraticCurveTo(-s * 0.4, 0, -s * 0.5, s * 0.15);
      ctx.quadraticCurveTo(-s * 0.2, 0, 0, s * 0.2); ctx.quadraticCurveTo(s * 0.2, 0, s * 0.5, s * 0.15);
      ctx.quadraticCurveTo(s * 0.4, 0, s * 0.55, -s * 0.2); ctx.quadraticCurveTo(s * 0.2, -s * 0.35, 0, -s * 0.1); ctx.fill();
    } else if (shape === 'envelope') {
      ctx.fillRect(-s * 0.3, -s * 0.5, s * 0.6, s);
      ctx.fillStyle = '#F5C451'; ctx.beginPath(); ctx.arc(0, 0, s * 0.11, 0, 6.2832); ctx.fill();
    } else { // sparkle: a four-point star
      var r = s / 2, q = r * 0.22;
      ctx.moveTo(0, -r); ctx.lineTo(q, -q); ctx.lineTo(r, 0); ctx.lineTo(q, q); ctx.lineTo(0, r); ctx.lineTo(-q, q); ctx.lineTo(-r, 0); ctx.lineTo(-q, -q); ctx.fill();
    }
  }

  function particles(theme, count) {
    var target = document.querySelector(opt('target', '') || '[data-festive-hero]');
    var canvas = document.createElement('canvas');
    canvas.className = 'festive-canvas' + (target ? '' : ' festive-fixed');
    canvas.setAttribute('aria-hidden', 'true');
    if (target) {
      if (root.getComputedStyle(target).position === 'static') target.style.position = 'relative';
      target.appendChild(canvas);
    } else document.body.appendChild(canvas);

    var ctx = canvas.getContext('2d'), w = 0, h = 0, dpr = Math.min(root.devicePixelRatio || 1, 2);
    var r = seeded(11), items = [];
    for (var i = 0; i < count; i++) {
      items.push({
        x: r(), size: theme.size[0] + r() * (theme.size[1] - theme.size[0]), dur: 8000 + r() * 8000, start: r(),
        sway: 8 + r() * 22, waves: 1 + r() * 2, turns: (r() > 0.5 ? 1 : -1) * (0.5 + r() * 1.5), alpha: 0.55 + r() * 0.45,
        color: theme.colors[i % theme.colors.length], shape: theme.shape[i % theme.shape.length]
      });
    }
    function size() {
      var b = canvas.getBoundingClientRect(); w = b.width; h = b.height;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    root.addEventListener('resize', size);
    var visible = true;
    if (root.IntersectionObserver) new root.IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(canvas);

    var t0 = Date.now(), last = 0;
    (function frame(ts) {
      root.requestAnimationFrame(frame);
      if (!visible || document.hidden || ts - last < 33) return; // 30 frames a second at most
      last = ts;
      var now = Date.now() - t0;
      ctx.clearRect(0, 0, w, h);
      for (var k = 0; k < items.length; k++) {
        var p = items[k], f = ((now / p.dur) + p.start) % 1, travel = h + p.size * 2;
        var y = theme.rise ? h + p.size - f * travel : -p.size + f * travel;
        var x = p.x * w + Math.sin(f * 6.2832 * p.waves) * p.sway;
        ctx.save(); ctx.globalAlpha = p.alpha; ctx.translate(x, y);
        if (theme.spin) ctx.rotate(f * 6.2832 * p.turns);
        drawShape(ctx, p.shape, p.size, p.color); ctx.restore();
      }
    })(0);
  }

  function lights(colors) {
    var box = document.createElement('div');
    box.className = 'festive-lights'; box.setAttribute('aria-hidden', 'true');
    var n = Math.max(8, Math.floor(root.innerWidth / 34));
    for (var i = 0; i < n; i++) {
      var b = document.createElement('i');
      b.style.setProperty('--c', colors[i % colors.length]);
      b.style.animationDelay = ((i * 370) % 1500) + 'ms';
      box.appendChild(b);
    }
    var strip = document.querySelector('.festive-countdown'); // hang the lights under the countdown strip, not over it
    if (strip) box.style.top = strip.offsetHeight + 'px';
    document.body.insertBefore(box, document.body.firstChild);
    if (root.getComputedStyle(document.body).position === 'static') document.body.style.position = 'relative';
  }

  function countdown() {
    var el = document.createElement('div');
    el.className = 'festive-countdown'; el.setAttribute('role', 'timer');
    document.body.insertBefore(el, document.body.firstChild);
    (function tick() {
      var d = new Date(), year = d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear();
      var left = new Date(year, 0, 1).getTime() - d.getTime();
      function pad(v) { return (v < 10 ? '0' : '') + v; }
      el.textContent = left > 0
        ? Math.floor(left / DAY) + 'd ' + pad(Math.floor(left / 3600000) % 24) + 'h ' + pad(Math.floor(left / 60000) % 60) + 'm ' + pad(Math.floor(left / 1000) % 60) + 's to ' + year
        : 'Happy New Year ' + year + '!';
      setTimeout(tick, 1000);
    })();
  }

  function apply(id) {
    var theme = THEMES[id];
    var html = document.documentElement;
    html.classList.add('season-' + id); html.setAttribute('data-season', id);
    html.style.setProperty('--festive-accent', theme.accent);
    injectCss();
    var swap = document.querySelectorAll('[data-festive-' + id + ']');
    for (var i = 0; i < swap.length; i++) swap[i].textContent = swap[i].getAttribute('data-festive-' + id);
    var lightColors = theme.lights && (intensity === 'elegant' ? [theme.lights[0]] : theme.lights);
    if (id === 'newyear' && opt('countdown', 'true') !== 'false') countdown();
    if (lightColors) lights(lightColors);
    if (reduced) return; // still decoration only: no moving particles
    var count = intensity === 'minimal' ? (lightColors ? 0 : 10) : Math.round((root.innerWidth >= 700 ? 40 : 22) * (intensity === 'elegant' ? 0.35 : 1));
    if (count) particles(theme, count);
  }

  var done = false;
  function start(config) {
    if (done) return;
    done = true;
    var id = resolve(root.location.search, config);
    if (id !== 'none') apply(id);
  }
  var url = opt('config', '');
  if (url && root.fetch) {
    setTimeout(function () { start(null); }, 2500); // a slow or dead switch must not hold the page: the calendar decides
    root.fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(start, function () { start(null); });
  } else start(null);
})(typeof window !== 'undefined' ? window : globalThis);
