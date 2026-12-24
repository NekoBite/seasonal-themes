/*!
 * festive.js: holiday decoration for any website. One file, no dependencies, no build step.
 *
 *   <script src="festive.js" defer
 *           data-config="https://alliapp.io/api/public/season"
 *           data-intensity="playful"></script>
 *
 * Attributes (all optional):
 *   data-config      URL of the switch (JSON: {"mode":"auto","skip":[],"dates":{},"messages":{}}). Fails or times out: the calendar decides.
 *   data-intensity   playful (default) | elegant (sparse, gold lights) | minimal (lights if the theme has them, else a few particles)
 *   data-target      CSS selector of the box the particles fall in (default: [data-festive-hero], else the page's viewport)
 *   data-countdown   "false" turns off the New Year countdown strip
 *   data-scenes      URL of festive-scenes.json, for the full pictures (playful only): it is loaded only while a theme is on
 *
 * With data-scenes, put data-festive-scene on an empty box to have the theme's animated picture drawn in it; the particles
 * become the picture's own (crystals, blossoms, maple leaves…), and --festive-text, --festive-glow-1, -2 and -3 are set on
 * <html> for the page's own styles. Put data-festive-message and `hidden` on an empty element to show the greeting and
 * message (an admin's own words from the switch, else the ones below). Both stay hidden and empty when no theme is on.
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
  var IDS = ['newyear', 'christmas', 'valentines', 'lunarnewyear', 'easter', 'mothersday', 'fathersday', 'halloween', 'thanksgiving', 'summer', 'fall', 'spring', 'winter'];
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
      fall: [utc(y, 9, 1), utc(y, 11, 30)],
      spring: [utc(y, 3, 1), utc(y, 5, 31)],
      winter: [utc(y, 12, 1), utc(y + 1, 3, 1) - DAY]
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
    christmas: { shape: ['snow'], colors: [WHITE], size: [2, 6], lights: ['#E5484D', '#F5C451', '#3FBE7A', WHITE], accent: '#E5484D', greeting: 'Merry Christmas', message: 'May your days be merry, bright and full of happy steps.' },
    newyear: { shape: ['confetti', 'sparkle'], colors: ['#F5C451', '#E2E8F0', '#A78BFA', '#F472B6', '#38BDF8'], spin: true, size: [6, 12], lights: ['#F5C451', '#E2E8F0'], accent: '#F5C451', greeting: 'Happy New Year', message: 'New year, fresh laces. Here is to twelve months of good miles.' },
    lunarnewyear: { shape: ['envelope', 'sparkle'], colors: ['#DC2626', '#F5C451'], spin: true, size: [9, 15], lights: ['#DC2626', '#F5C451'], accent: '#DC2626', greeting: 'Happy Lunar New Year', message: 'Wishing you health, happiness and a lucky path all year long.' },
    valentines: { shape: ['heart'], colors: ['#F43F5E', '#FB7185', '#F9A8D4'], rise: true, size: [8, 16], lights: ['#F43F5E', '#F9A8D4'], accent: '#F43F5E', greeting: "Happy Valentine's Day", message: 'Every step is sweeter side by side. Take someone you love for a walk.' },
    easter: { shape: ['egg', 'petal'], colors: ['#F9A8D4', '#A7F3D0', '#FDE68A', '#C4B5FD', '#BAE6FD'], spin: true, size: [9, 15], lights: null, accent: '#A78BFA', greeting: 'Happy Easter', message: 'Hop outside, breathe in and enjoy a bright, colourful day.' },
    mothersday: { shape: ['petal'], colors: ['#F9A8D4', '#FBCFE8', '#F472B6'], spin: true, size: [7, 12], lights: null, accent: '#EC4899', greeting: "Happy Mother's Day", message: 'To the one who walked beside us first: thank you, Mom.' },
    fathersday: { shape: ['sparkle'], colors: ['#60A5FA', '#F5C451'], rise: true, size: [7, 12], lights: null, accent: '#3B82F6', greeting: "Happy Father's Day", message: 'To the one who taught us to keep going: thank you, Dad.' },
    summer: { shape: ['sparkle'], colors: ['#FCD34D', '#5EEAD4', '#FDBA74'], rise: true, size: [6, 11], lights: null, accent: '#F59E0B', greeting: 'Hello Summer', message: 'Sun up, shades on. Drink some water and chase the sea breeze.' },
    fall: { shape: ['leaf'], colors: ['#EA580C', '#D97706', '#B91C1C', '#CA8A04'], spin: true, size: [9, 16], lights: null, accent: '#EA580C', greeting: 'Hello Autumn', message: 'Golden leaves, cool air and a path that crunches underfoot.' },
    halloween: { shape: ['bat', 'bat', 'sparkle'], colors: ['#8B5CF6', '#F97316', '#7C3AED'], size: [16, 28], lights: ['#F97316', '#8B5CF6', '#84CC16'], accent: '#F97316', greeting: 'Happy Halloween', message: 'Something is following you. Do not worry, it is only your shadow.' },
    thanksgiving: { shape: ['leaf'], colors: ['#B45309', '#D97706', '#92400E', '#CA8A04'], spin: true, size: [9, 16], lights: null, accent: '#D97706', greeting: 'Happy Thanksgiving', message: 'Grateful for every step, and for everyone who takes them with us.' },
    spring: { shape: ['petal', 'petal', 'sparkle'], colors: ['#F9A8D4', '#FBCFE8', '#86EFAC'], spin: true, size: [7, 13], lights: null, accent: '#EC4899', greeting: 'Hello Spring', message: 'The flowers are out. Step outside and bloom along with them.' },
    winter: { shape: ['snow', 'snow', 'sparkle'], colors: [WHITE, '#BAE6FD'], size: [2, 7], lights: ['#7DD3FC', WHITE, '#A78BFA'], accent: '#38BDF8', greeting: 'Hello Winter', message: 'Wrap up warm, step into the frost and leave the first footprints.' }
  };

  /** The greeting and message to show: the admin's own from the switch, else the theme's. */
  function words(id, config) {
    var own = (config && config.messages && config.messages[id]) || {};
    function pick(name) { return typeof own[name] === 'string' && own[name].trim() ? own[name].trim() : THEMES[id][name]; }
    return { greeting: pick('greeting'), message: pick('message') };
  }

  var api = { SEASON_IDS: IDS, THEMES: THEMES, seasonOn: seasonOn, resolve: resolve, words: words };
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
      '.festive-scene{position:relative;overflow:hidden;pointer-events:none}' +
      '.festive-scene>*{position:absolute}' +
      '.festive-scene>svg{left:0;top:0;width:100%;height:100%}' +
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

  /** One of the scene file's drawings as a complete svg. */
  function svgOf(sprite) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + sprite.w + ' ' + sprite.h + '" width="' + sprite.w + '" height="' + sprite.h + '" style="display:block;width:100%;height:100%;overflow:visible">' + sprite.svg + '</svg>';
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
        img: theme.images && theme.images[i % theme.images.length],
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
        if (p.img) {
          var big = p.size / Math.max(p.img.width, p.img.height);
          if (p.img.complete && p.img.naturalWidth) ctx.drawImage(p.img, -p.img.width * big / 2, -p.img.height * big / 2, p.img.width * big, p.img.height * big);
        } else drawShape(ctx, p.shape, p.size, p.color);
        ctx.restore();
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

  /**
   * Starts one character of a scene moving. `box` is the character's own element (left, top, w, h in a W x H scene) and
   * `body` the drawing inside it. The motions are listed in the framework's art/scenes.js; ALLI APP has the same ones.
   */
  function move(box, body, a, left, w, h, W, H) {
    var ms = a.t * 1000, delay = -(a.d || 0) * 1000, list = [];
    function go(el, frames, o) {
      var opts = { duration: ms, iterations: Infinity, delay: delay, easing: 'linear' };
      for (var k in o) opts[k] = o[k];
      list.push(el.animate(frames, opts));
    }
    function turn(deg, origin) {
      body.style.transformOrigin = origin;
      go(body, [{ transform: 'rotate(' + -deg + 'deg)' }, { transform: 'rotate(' + deg + 'deg)' }], { direction: 'alternate', easing: 'ease-in-out', duration: ms / 2 });
    }
    if (a.m === 'cross' || a.m === 'run') {
      var from = -left - w * 1.1, to = W - left + w * 0.1, part = -from / (to - from);
      if (a.rev) { var x = from; from = to; to = x; part = 1 - part; }
      go(box, [{ transform: 'translateX(' + from + 'px)' }, { transform: 'translateX(' + to + 'px)' }], { delay: delay - part * ms });
      if (a.m === 'run') go(body, [{ transform: 'translateY(0) rotate(3deg)' }, { transform: 'translateY(' + -h * 0.24 + 'px) rotate(-7deg)' }], { duration: 270, direction: 'alternate', easing: 'ease-out' });
      else go(body, [{ transform: 'translateY(' + -H * 0.02 + 'px)' }, { transform: 'translateY(' + H * 0.02 + 'px)' }], { duration: 1500, direction: 'alternate', easing: 'ease-in-out' });
    } else if (a.m === 'bob') go(box, [{ transform: 'translateY(' + H * 0.015 + 'px)' }, { transform: 'translateY(' + -H * 0.03 + 'px)' }], { duration: ms / 2, direction: 'alternate', easing: 'ease-in-out' });
    else if (a.m === 'sway') turn(7, '50% 0');
    else if (a.m === 'lean') turn(4, '50% 100%');
    else if (a.m === 'spin') go(body, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }]);
    else if (a.m === 'pulse') go(body, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.06)', opacity: 0.86 }], { duration: ms / 2, direction: 'alternate', easing: 'ease-in-out' });
    else if (a.m === 'twinkle') go(body, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.6)', opacity: 0.2 }], { duration: ms / 2, direction: 'alternate', easing: 'ease-in-out' });
    else if (a.m === 'rise') go(box, [{ transform: 'translateY(' + H * 0.3 + 'px)', opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { transform: 'translateY(' + -H * 0.8 + 'px)', opacity: 0 }]);
    else if (a.m === 'burst') go(body, [{ transform: 'scale(.05)', opacity: 0 }, { transform: 'scale(.3)', opacity: 1, offset: 0.08 }, { transform: 'scale(1)', opacity: 1, offset: 0.4 }, { transform: 'scale(1.1)', opacity: 0, offset: 0.75 }, { transform: 'scale(1.1)', opacity: 0 }]);
    else if (a.m === 'flutter') {
      go(box, [[0, 0], [0.05, -0.1], [0.11, 0.02], [0.06, 0.12], [-0.03, 0.06], [-0.07, -0.05], [0, 0]].map(function (q) { return { transform: 'translate(' + q[0] * W + 'px,' + q[1] * H + 'px)', easing: 'ease-in-out' }; }));
      go(body, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.55)' }], { duration: 220, direction: 'alternate', easing: 'ease-in-out' });
    }
    return list;
  }

  /** Draws the theme's animated picture in `host`, again when its size changes, and pauses it out of view. */
  function scene(host, data, picture) {
    var running = [], shown = true, size = '';
    host.hidden = false;
    host.classList.add('festive-scene');
    host.setAttribute('aria-hidden', 'true');
    host.style.background = 'linear-gradient(' + picture.sky.join(',') + ')';
    function build() {
      var W = host.clientWidth, H = host.clientHeight;
      if (!W || !H || size === W + 'x' + H) return;
      size = W + 'x' + H;
      running.forEach(function (x) { x.cancel(); });
      running = [];
      host.textContent = '';
      function cast(back) {
        picture.actors.forEach(function (a) {
          if (!!a.back !== back || (a.wide && W / H < 2.2)) return;
          var s = data.sprites[a.s], h = (H * a.h) / 100, w = (h * s.w) / s.h, left = (W * a.x) / 100 - w / 2;
          var box = document.createElement('div'), body = document.createElement('div'), art = document.createElement('div');
          box.style.cssText = 'left:' + left + 'px;top:' + ((H * a.y) / 100 - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px';
          body.style.height = art.style.height = '100%';
          if (a.flip) art.style.transform = 'scaleX(-1)';
          art.innerHTML = svgOf(s);
          body.appendChild(art); box.appendChild(body); host.appendChild(box);
          if (!reduced && box.animate && a.m !== 'still') running = running.concat(move(box, body, a, left, w, h, W, H));
        });
      }
      cast(true);
      host.insertAdjacentHTML('beforeend', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice">' + picture.ground + '</svg>');
      cast(false);
      if (!shown) running.forEach(function (x) { x.pause(); });
    }
    build();
    if (root.ResizeObserver) new root.ResizeObserver(build).observe(host); else root.addEventListener('resize', build);
    if (root.IntersectionObserver) new root.IntersectionObserver(function (e) {
      shown = e[e.length - 1].isIntersecting;
      running.forEach(function (x) { if (shown) x.play(); else x.pause(); });
    }).observe(host);
  }

  /** The words and colours, at once. */
  function dress(id, config) {
    var html = document.documentElement, i;
    html.classList.add('season-' + id); html.setAttribute('data-season', id);
    html.style.setProperty('--festive-accent', THEMES[id].accent);
    injectCss();
    var swap = document.querySelectorAll('[data-festive-' + id + ']');
    for (i = 0; i < swap.length; i++) swap[i].textContent = swap[i].getAttribute('data-festive-' + id);
    var say = words(id, config), slots = document.querySelectorAll('[data-festive-message]');
    for (i = 0; i < slots.length; i++) {
      var strong = document.createElement('strong'), span = document.createElement('span');
      strong.textContent = say.greeting; span.textContent = say.message;
      slots[i].textContent = '';
      slots[i].appendChild(strong); slots[i].appendChild(document.createTextNode(' ')); slots[i].appendChild(span);
      slots[i].hidden = false;
    }
    if (id === 'newyear' && opt('countdown', 'true') !== 'false') countdown();
  }

  /** The decoration: `data` is the scene file, or null for the simple shapes above. */
  function decorate(id, data) {
    var theme = THEMES[id], picture = data && data.themes && data.themes[id], html = document.documentElement;
    if (picture) {
      html.style.setProperty('--festive-text', picture.accent.dark);
      for (var g = 0; g < 3; g++) html.style.setProperty('--festive-glow-' + (g + 1), picture.glow[g]);
      theme = {
        size: picture.particles.size, rise: picture.particles.rise, spin: picture.particles.spin, lights: picture.lights, colors: theme.colors, shape: theme.shape,
        images: picture.particles.sprites.map(function (name) {
          var s = data.sprites[name], img = new Image(s.w, s.h);
          img.src = 'data:image/svg+xml,' + encodeURIComponent(svgOf(s));
          return img;
        })
      };
      var hosts = document.querySelectorAll('[data-festive-scene]');
      for (var i = 0; i < hosts.length; i++) scene(hosts[i], data, picture);
    }
    var lightColors = theme.lights && (intensity === 'elegant' ? [theme.lights[0]] : theme.lights);
    if (lightColors) lights(lightColors);
    if (reduced) return; // still decoration only: no moving particles
    var count = intensity === 'minimal' ? (lightColors ? 0 : 10) : Math.round((root.innerWidth >= 700 ? 40 : 22) * (intensity === 'elegant' ? 0.35 : 1));
    if (count) particles(theme, count);
  }

  function apply(id, config) {
    dress(id, config);
    var url = intensity === 'playful' && root.fetch ? opt('scenes', '') : '';
    if (!url) { decorate(id, null); return; }
    root.fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(function () { return null; }).then(function (data) { decorate(id, data); });
  }

  var done = false;
  function start(config) {
    if (done) return;
    done = true;
    var id = resolve(root.location.search, config);
    if (id !== 'none') apply(id, config);
  }
  var url = opt('config', '');
  if (url && root.fetch) {
    setTimeout(function () { start(null); }, 2500); // a slow or dead switch must not hold the page: the calendar decides
    root.fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(start, function () { start(null); });
  } else start(null);
})(typeof window !== 'undefined' ? window : globalThis);
