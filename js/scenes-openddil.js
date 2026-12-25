/* OpenDDIL examples: the vehicle console, the chain of sites, and the shared map.
   The vehicle, the units and every reading are invented for this site. */
(function (S) {
  'use strict';
  var h = S.h, clamp = S.clamp;
  var CYAN = [34, 211, 238], AMBER = [251, 191, 36], ROSE = [251, 84, 110], GREEN = [16, 185, 129], BLUE = [14, 165, 233], WHITE = [214, 248, 255];
  function rgba(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')'; }
  function mix(a, b, p) { return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p]; }
  function heat(v) { return v <= 1 ? mix(CYAN, AMBER, v) : mix(AMBER, ROSE, v - 1); }

  /* ---- Vehicle geometry. x is width, y is up, z is forward. ---- */
  function box(x0, x1, y0, y1, z0, z1) {
    var p = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
    return [[p[0], p[1], p[2], p[3]], [p[4], p[5], p[6], p[7]], [p[0], p[4], p[7], p[3]], [p[1], p[5], p[6], p[2]], [p[3], p[2], p[6], p[7]]];
  }
  function extrude(profile, x0, x1) { /* profile is [z, y] pairs */
    var a = profile.map(function (q) { return [x0, q[1], q[0]]; }), b = profile.map(function (q) { return [x1, q[1], q[0]]; }), loops = [a, b];
    profile.forEach(function (q, i) { var j = (i + 1) % profile.length; loops.push([a[i], b[i], b[j], a[j]]); });
    return loops;
  }
  function ringY(cx, y, cz, r, n) { var o = []; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; o.push([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]); } return o; }
  function ringZ(cx, cy, z, r, n) { var o = []; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); } return o; }
  var HULL = [[-4, -0.8], [4, -0.8], [4, -0.1], [2.4, 0.85], [-3.7, 0.85], [-4, 0.3]];
  function slice(z) { /* the hull's top and bottom where a flat plane cuts it at z */
    var ys = [];
    HULL.forEach(function (q, i) { var r = HULL[(i + 1) % HULL.length]; if ((q[0] - z) * (r[0] - z) <= 0 && q[0] !== r[0]) ys.push(q[1] + (r[1] - q[1]) * (z - q[0]) / (r[0] - q[0])); });
    return [Math.min.apply(null, ys), Math.max.apply(null, ys)];
  }
  function beltPoint(p) { /* a point on the track belt, p from 0 to 1, as [z, y] */
    var L = 6.6, R = 0.42, u = ((p % 1) + 1) % 1 * (2 * L + 2 * Math.PI * R), a;
    if (u < L) return [-L / 2 + u, R]; u -= L;
    if (u < Math.PI * R) { a = u / R; return [L / 2 + Math.sin(a) * R, Math.cos(a) * R]; } u -= Math.PI * R;
    if (u < L) return [L / 2 - u, -R]; u -= L;
    a = u / R; return [-L / 2 - Math.sin(a) * R, -Math.cos(a) * R];
  }

  S.add('vehicle', function (el, ctx) {
    var parts = {
      engine: { v: 94, rest: 94, bad: 121, warn: 105, crit: 115, unit: '°C', name: 'Engine', long: 'Engine temperature', fix: 'Replace the cooling fan', digits: 1, spread: 1.4 },
      track: { v: 48, rest: 48, bad: 88, warn: 75, crit: 85, unit: '%', name: 'Track wear', long: 'Track wear', fix: 'Replace the right track shoes', digits: 0, spread: 0.2 },
      fuel: { v: 62, rest: 62, bad: 19, warn: 40, crit: 25, unit: '%', name: 'Fuel', long: 'Fuel remaining', fix: 'Send a fuel resupply', digits: 1, spread: 0.3, low: true }
    };
    var keys = ['engine', 'track', 'fuel'], NAMES = ['READY', 'DEGRADED', 'CRITICAL'];
    keys.forEach(function (k) { parts[k].target = parts[k].rest; parts[k].sev = 0; parts[k].show = 0; });
    var state = { yaw: 2.55, turn: 0.2, up: true, held: 0, sev: 0, active: null, auto: true, step: 0 };

    /* ---- Console ---- */
    var pill = h('span.od-pill', {}, h('i.dot'), h('span', {}, 'UPLINK: LINK UP')), clock = h('span.od-clock', {}, S.clock());
    var badge = h('span.od-badge', {}, 'READY'), hours = h('strong.od-hours', {}, '240'), feed = h('ol.od-feed', { 'aria-hidden': 'true' }), meters = {}, say = h('p.sr', { role: 'status' });
    var toast = h('div.od-toast', { 'aria-hidden': 'true' });
    var view = h('div.od-view', { role: 'img', 'aria-label': 'A concept view: a turning wireframe of a tracked vehicle. Its engine, tracks and fuel change color as their readings change.' },
      h('div.od-title', { 'aria-hidden': 'true' }, 'DIAGNOSTICS', h('small', {}, 'SAMPLE VEHICLE 01'), h('small', {}, 'CONCEPT VIEW')), toast);
    var charts = h('div.od-charts', { 'aria-hidden': 'true' }), buttons = {};
    [['engine', 'Overheat the engine'], ['track', 'Wear the track'], ['fuel', 'Drain the fuel']].forEach(function (b) {
      buttons[b[0]] = h('button.sc-btn', { type: 'button', 'aria-pressed': 'false', onclick: function () { state.auto = false; ctx.clear('auto'); fault(state.active === b[0] ? null : b[0], true); } }, b[1]);
    });
    var cut = h('button.sc-btn', { type: 'button', 'aria-pressed': 'false', onclick: function () { state.auto = false; ctx.clear('auto'); link(!state.up); } }, 'Cut the uplink');
    var side = h('div.od-side', {},
      h('div.od-card.od-status', { 'aria-hidden': 'true' },
        h('div.od-row', {}, h('span.od-cap', {}, 'LOGISTICS STATUS'), badge),
        h('div.od-big', {}, hours, h('span', {}, 'hours until it is likely out of action')),
        keys.map(function (k) {
          var p = parts[k]; meters[k] = { fill: h('i'), val: h('b') };
          return h('div.od-meter', {}, h('span', {}, p.name), h('span.od-barbox', {}, meters[k].fill, h('em', { style: 'left:' + (k === 'engine' ? (p.warn - 80) / 0.45 : p.warn) + '%' })), meters[k].val);
        })),
      h('div.od-card.od-tele', { 'aria-hidden': 'true' }, h('span.od-cap', {}, 'PROGNOSTICS & TELEMETRY'), charts),
      h('div.od-card.od-feedcard', { 'aria-hidden': 'true' }, h('span.od-cap', {}, 'TACTICAL EVENT FEED'), feed));
    el.appendChild(h('div.sc-frame.od', {},
      h('div.od-bar', { 'aria-hidden': 'true' }, h('b.od-mark', {}, 'OpenDDIL'), h('span.od-tab.on', {}, 'MAINTAINER'), h('span.od-tab', {}, 'REGIONAL'), h('span.od-tab', {}, 'HQ'), h('span.sc-gap'), pill, clock),
      h('div.od-main', {}, view, side)));
    el.appendChild(h('div.sc-try', {}, buttons.engine, buttons.track, buttons.fuel, cut)); el.appendChild(say);

    /* ---- Events ---- */
    function event(kind, title, text) {
      feed.insertBefore(h('li.od-event.' + kind, {}, h('b', {}, title), h('time', {}, S.clock()), h('span', {}, text)), feed.firstChild);
      while (feed.children.length > 5) feed.removeChild(feed.lastChild);
      if (!state.up) state.held += 1;
    }
    function fault(k, byHand) {
      ctx.clear('fault');
      keys.forEach(function (x) { parts[x].target = x === k ? parts[x].bad : parts[x].rest; buttons[x].setAttribute('aria-pressed', x === k ? 'true' : 'false'); });
      state.active = k; if (!k) toast.classList.remove('on');
      if (ctx.still) { keys.forEach(function (x) { parts[x].v = parts[x].target; }); judge(); if (k) task(k); ctx.redraw(); }
      if (byHand) say.textContent = k ? parts[k].long + ' is getting worse. The console raises an alert and a repair task.' : 'Repaired. All readings are returning to normal.';
    }
    function task(k) {
      var p = parts[k]; event('task', 'repair task raised', p.fix + ', reason: ' + p.long.toLowerCase() + ' ' + p.v.toFixed(0) + ' ' + p.unit);
      toast.textContent = ''; toast.appendChild(h('div', {}, h('b', {}, 'Repair task raised'), h('span', {}, p.fix))); toast.classList.add('on');
      if (!ctx.still) ctx.after(4600, function () { toast.classList.remove('on'); }, 'fault');
    }
    function judge() {
      var worst = 0;
      keys.forEach(function (k) {
        var p = parts[k], sign = p.low ? -1 : 1, past = function (line) { return (p.v - line) * sign >= 0; };
        var sev = past(p.crit) ? 2 : past(p.warn) ? 1 : 0;
        if (sev < p.sev && past((p.sev === 2 ? p.crit : p.warn) - 3 * sign)) sev = p.sev; /* don't flicker at the line */
        if (sev !== p.sev) {
          if (sev > p.sev) event(sev === 2 ? 'crit' : 'warn', 'severity.transition', p.long + ' — ' + NAMES[sev]);
          else if (sev === 0) event('ok', 'severity.transition', p.long + ' — READY');
          if (sev === 2 && !ctx.still) ctx.after(900, function () { task(k); }, 'fault');
          p.sev = sev;
        }
        worst = Math.max(worst, p.sev);
      });
      state.sev = worst; badge.textContent = NAMES[worst]; badge.className = 'od-badge s' + worst;
    }
    function link(up) {
      event(up ? 'ok' : 'crit', up ? 'uplink restored' : 'uplink lost', up ? 'Sending what was held, in order' : 'Still working. Events are kept here');
      state.up = up; cut.setAttribute('aria-pressed', up ? 'false' : 'true'); cut.textContent = up ? 'Cut the uplink' : 'Restore the uplink';
      if (ctx.still) state.held = up ? 0 : 14;
      showLink(); say.textContent = up ? 'Uplink restored. The held events are being sent in order.' : 'Uplink cut. The console keeps working and holds its events.';
    }
    function showLink() {
      pill.className = 'od-pill' + (state.up ? (state.held ? ' busy' : '') : ' cut');
      pill.lastChild.textContent = state.up ? (state.held ? 'SENDING ' + state.held + ' HELD' : 'UPLINK: LINK UP') : 'UPLINK CUT · ' + state.held + ' HELD';
    }

    /* ---- Charts ---- */
    var N = 72, hist = {}, frac = 0, RANGE = { engine: [84, 126], fuel: [0, 80] };
    keys.forEach(function (k) { hist[k] = []; for (var i = 0; i < N; i++) hist[k].push(parts[k].rest + Math.sin(i * 0.31) * parts[k].spread + Math.sin(i * 0.83) * parts[k].spread * 0.5); });
    ctx.canvas(charts, function (g, W, H) {
      ['engine', 'fuel'].forEach(function (k, n) {
        var each = H / 2, p = parts[k], y0 = n * each, top = y0 + 26, bot = y0 + each - 10, R = RANGE[k], sx = (W - 2) / (N - 2), col = heat(p.show), i;
        function Y(v) { return bot - (clamp(v, R[0], R[1]) - R[0]) / (R[1] - R[0]) * (bot - top); }
        g.font = '500 13px "JetBrains Mono", monospace'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#c6d6e4'; g.fillText(p.long, 0, y0 + 10);
        g.textAlign = 'right'; g.fillStyle = rgba(mix(col, WHITE, 0.25), 1); g.font = '700 14px "JetBrains Mono", monospace'; g.fillText(p.v.toFixed(p.digits) + ' ' + p.unit, W, y0 + 10);
        g.strokeStyle = 'rgba(148,196,220,.12)'; g.lineWidth = 1;
        for (i = 0; i < 3; i++) { var yy = Math.round(top + (bot - top) * i / 2) + 0.5; g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); }
        g.save(); g.beginPath(); g.rect(0, top - 4, W, bot - top + 8); g.clip();
        g.beginPath(); hist[k].forEach(function (v, i) { var x = (i - frac) * sx, y = Y(v); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
        g.strokeStyle = rgba(col, 0.18); g.lineWidth = 7; g.stroke(); g.strokeStyle = rgba(mix(col, WHITE, 0.2), 1); g.lineWidth = 2; g.stroke();
        g.lineTo(W + sx * 2, bot); g.lineTo(-sx, bot); g.closePath(); var f = g.createLinearGradient(0, top, 0, bot); f.addColorStop(0, rgba(col, 0.42)); f.addColorStop(1, rgba(col, 0.02)); g.fillStyle = f; g.fill(); g.restore();
        var ty = Math.round(Y(p.warn)) + 0.5; g.setLineDash([5, 5]); g.strokeStyle = 'rgba(251,191,36,.7)'; g.beginPath(); g.moveTo(0, ty); g.lineTo(W, ty); g.stroke(); g.setLineDash([]);
      });
    });

    /* ---- Vehicle ---- */
    var mini = document.createElement('canvas'), mg = mini.getContext('2d'), sparks = [], i;
    for (i = 0; i < 70; i++) sparks.push([Math.random() * 12 - 6, Math.random() * 5, Math.random() * 12 - 6, 0.1 + Math.random() * 0.35]);
    var M = {
      hull: extrude(HULL, -2.5, 2.5), inner: extrude(HULL.map(function (q) { return [q[0] * 0.95, (q[1] + 0.02) * 0.88]; }), -2.32, 2.32),
      spine: box(-0.06, 0.06, 0.94, 1, -3.6, 2.9), front: box(-2.3, 2.3, 0.9, 0.96, 2.36, 2.44), engine: box(-1.75, 1.75, -0.35, 0.72, -3.65, -1.95),
      fuelL: box(-2.3, -1.35, -0.55, 0.62, 0.35, 2.15), fuelR: box(1.35, 2.3, -0.55, 0.62, 0.35, 2.15)
    };
    var fan = 0, run = 0, drag = null;
    view.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, yaw: state.yaw }; state.turn = 0; try { view.setPointerCapture(e.pointerId); } catch (x) { /* older browsers */ } });
    view.addEventListener('pointermove', function (e) { if (drag) { state.yaw = drag.yaw + (e.clientX - drag.x) * 0.008; ctx.redraw(); } });
    ['pointerup', 'pointercancel'].forEach(function (n) { view.addEventListener(n, function () { drag = null; }); });

    ctx.canvas(view, function (g, W, H, t, dt) {
      if (!drag && dt) { /* turn toward the part in trouble, otherwise keep turning slowly */
        var aim = state.active === 'engine' ? 0.62 : state.active === 'track' ? 2.05 : state.active === 'fuel' ? 2.62 : null;
        if (aim == null) state.turn += (0.2 - state.turn) * Math.min(1, dt * 2);
        else { var off = Math.atan2(Math.sin(aim + Math.sin(t * 0.4) * 0.14 - state.yaw), Math.cos(aim + Math.sin(t * 0.4) * 0.14 - state.yaw)); state.turn += (clamp(off * 1.1, -0.95, 0.95) - state.turn) * Math.min(1, dt * 2.4); }
        state.yaw += state.turn * dt;
      }
      var cy = Math.cos(state.yaw), sy = Math.sin(state.yaw), pit = 0.47, cp = Math.cos(pit), sp = Math.sin(pit), D = 15.5, F = Math.min(W * 1.2, H * 1.68), ox = W * 0.5, oy = H * 0.515, i, j, k, a, b;
      /* the camera looks down on the model, so far things sit higher on the screen */
      function P(p) { var x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, deep = D + z * cp - p[1] * sp, m = F / deep; return [ox + x * m, oy - (p[1] * cp + z * sp) * m, deep]; }
      function loop(pts, open) { pts.forEach(function (q, n) { var r = P(q); if (n) g.lineTo(r[0], r[1]); else g.moveTo(r[0], r[1]); }); if (!open) g.closePath(); }
      function rays(col, al, lw) { g.strokeStyle = rgba(col, al * 0.1); g.lineWidth = lw * 7; g.stroke(); g.strokeStyle = rgba(col, al * 0.28); g.lineWidth = lw * 2.6; g.stroke(); g.strokeStyle = rgba(mix(col, WHITE, 0.45), al); g.lineWidth = lw; g.stroke(); }
      function solid(loops, col, fill, al, lw) { loops.forEach(function (l) { g.beginPath(); loop(l); g.fillStyle = rgba(col, fill); g.fill(); }); g.beginPath(); loops.forEach(function (l) { loop(l); }); rays(col, al, lw); }

      var bg = g.createRadialGradient(ox, oy, 10, ox, oy, Math.max(W, H) * 0.62); bg.addColorStop(0, 'rgba(8,62,84,.55)'); bg.addColorStop(0.55, 'rgba(4,24,40,.35)'); bg.addColorStop(1, 'rgba(2,6,18,0)'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      /* ground grid, fading with distance */
      var bands = [[], [], [], []];
      for (i = -14; i <= 14; i += 2) for (j = -14; j < 14; j += 2) for (k = 0; k < 2; k++) {
        var r = Math.hypot(i, j + 1); if (r > 14) continue;
        a = P(k ? [j, -0.95, i] : [i, -0.95, j]); b = P(k ? [j + 2, -0.95, i] : [i, -0.95, j + 2]); if (a[2] > 3 && b[2] > 3) bands[Math.min(3, r / 3.6 | 0)].push(a, b);
      }
      bands.forEach(function (l, n) { g.strokeStyle = rgba(CYAN, [0.2, 0.16, 0.1, 0.05][n]); g.lineWidth = 1; g.beginPath(); for (var k = 0; k < l.length; k += 2) { g.moveTo(l[k][0], l[k][1]); g.lineTo(l[k + 1][0], l[k + 1][1]); } g.stroke(); });
      g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.lineCap = 'round';
      /* turntable rings and ticks */
      g.beginPath(); loop(ringY(0, -0.95, 0, 5.35, 72)); rays(CYAN, 0.55, 1.1);
      g.beginPath(); loop(ringY(0, -0.95, 0, 6.6, 72)); g.strokeStyle = rgba(CYAN, 0.35); g.lineWidth = 1; g.stroke();
      g.beginPath(); for (i = 0; i < 72; i++) { var an = i / 72 * Math.PI * 2 - state.yaw * 0.6, r1 = i % 6 ? 5.6 : 5.95; loop([[Math.cos(an) * 5.45, -0.95, Math.sin(an) * 5.45], [Math.cos(an) * r1, -0.95, Math.sin(an) * r1]], true); } g.strokeStyle = rgba(CYAN, 0.6); g.lineWidth = 1.3; g.stroke();
      for (i = 0; i < 22; i++) { var s0 = t * 0.7 - i * 0.055; g.beginPath(); loop([[Math.cos(s0) * 6.6, -0.95, Math.sin(s0) * 6.6], [Math.cos(s0 - 0.06) * 6.6, -0.95, Math.sin(s0 - 0.06) * 6.6]], true); g.strokeStyle = rgba(CYAN, 0.9 * (1 - i / 22)); g.lineWidth = 2.6; g.stroke(); }

      var e = parts.engine.show, tw = parts.track.show, fu = parts.fuel.show, beat = 0.72 + Math.sin(t * 5) * 0.28;
      run += dt * 0.055; fan += dt * (3 + e * 9);
      /* tracks: belt links roll, wheels turn */
      [-1, 1].forEach(function (sd) {
        var worn = sd === 1 ? tw : 0, c = heat(worn), al = worn > 0.3 ? 0.55 + 0.45 * beat : 0.62, xo = sd * 3.02, xi = sd * 2.56, yy = -0.48, n, q;
        g.beginPath(); [xo, xi].forEach(function (x) { var o = []; for (n = 0; n < 44; n++) { q = beltPoint(n / 44); o.push([x, yy + q[1], q[0]]); } loop(o); }); g.fillStyle = rgba(c, 0.05 + worn * 0.05); g.fill(); rays(c, al, 1.1);
        g.beginPath(); for (n = 0; n < 40; n++) { q = beltPoint(n / 40 + run); loop([[xo, yy + q[1], q[0]], [xi, yy + q[1], q[0]]], true); } g.strokeStyle = rgba(mix(c, WHITE, 0.2), al * 0.62); g.lineWidth = 1.5; g.stroke();
        g.beginPath(); for (n = 0; n < 7; n++) {
          var wz = -2.85 + n * 0.95, wh = [], ra = -run * 60 + n; for (var m = 0; m < 14; m++) { var wa = m / 14 * Math.PI * 2; wh.push([xo, yy - 0.06 + Math.sin(wa) * 0.31, wz + Math.cos(wa) * 0.31]); }
          loop(wh); loop([[xo, yy - 0.06 + Math.sin(ra) * 0.31, wz + Math.cos(ra) * 0.31], [xo, yy - 0.06 - Math.sin(ra) * 0.31, wz - Math.cos(ra) * 0.31]], true);
        } g.strokeStyle = rgba(c, 0.5); g.lineWidth = 1; g.stroke();
      });
      solid(M.hull, CYAN, 0.035, 0.85, 1.35); solid(M.inner, CYAN, 0.012, 0.16, 0.8);
      /* fuel cells fill to the reading */
      var fc = heat(fu), lvl = clamp(parts.fuel.v / 80, 0.03, 1) * 1.17 - 0.55;
      [M.fuelL, M.fuelR].forEach(function (m, n) { var x0 = n ? 1.35 : -2.3; solid(m, fc, 0.015, fu > 0.3 ? 0.35 + 0.4 * beat : 0.34, 0.9); solid(box(x0 + 0.04, x0 + 0.91, -0.53, lvl, 0.39, 2.11), fc, 0.1 + fu * 0.06, 0.12, 0.7); });
      /* engine and its fans */
      var ec = heat(e); solid(M.engine, ec, 0.03 + e * 0.09 * beat, e > 0.2 ? 0.45 + 0.5 * beat : 0.4, 1);
      g.beginPath(); [-0.85, 0.85].forEach(function (x, n) { loop(ringY(x, 0.88, -2.8, 0.62, 28)); loop(ringY(x, 0.88, -2.8, 0.16, 12)); for (var k = 0; k < 6; k++) { var fa = (n ? -1 : 1) * fan + k * Math.PI / 3; loop([[x + Math.cos(fa) * 0.16, 0.88, -2.8 + Math.sin(fa) * 0.16], [x + Math.cos(fa + 0.35) * 0.58, 0.88, -2.8 + Math.sin(fa + 0.35) * 0.58]], true); } }); rays(ec, 0.75, 1);
      solid(M.spine, CYAN, 0.03, 0.2, 0.7); solid(M.front, CYAN, 0.12, 0.6, 1);
      /* turret and gun */
      var hi = ringY(0, 1.88, -0.5, 1.5, 40), lo = ringY(0, 1.03, -0.5, 1.7, 40);
      g.beginPath(); loop(hi); g.fillStyle = rgba(CYAN, 0.07); g.fill(); g.beginPath(); loop(lo); g.fillStyle = rgba(CYAN, 0.05); g.fill();
      g.beginPath(); loop(hi); loop(lo); loop(ringY(0, 1.03, -0.5, 1.85, 40)); for (k = 0; k < 40; k += 5) loop([hi[k], lo[k]], true); rays(CYAN, 0.8, 1.2);
      g.beginPath(); loop(ringY(0.55, 1.9, -0.9, 0.4, 20)); loop(ringY(-0.6, 1.9, -0.4, 0.3, 18)); rays(CYAN, 0.5, 0.9);
      var g0 = ringZ(0, 1.45, 0.95, 0.2, 10), g1 = ringZ(0, 1.45, 4.75, 0.14, 10), gm = ringZ(0, 1.45, 3, 0.24, 10), gn = ringZ(0, 1.45, 3.5, 0.24, 10);
      g.beginPath(); for (k = 0; k < 10; k++) { loop([g0[k], g1[k]], true); loop([gm[k], gn[k]], true); } loop(g0); loop(g1); loop(gm); loop(gn); rays(CYAN, 0.95, 1.1);
      /* side lights */
      for (k = 0; k < 6; k++) [-1, 1].forEach(function (sd) {
        var z = -2.5 + k, x = sd * 3.06, lit = tw > 0.3 && k === Math.floor(t * 4) % 6, c = sd === 1 ? (tw > 0.3 ? heat(tw) : GREEN) : BLUE;
        g.beginPath(); loop([[x, 0.02, z - 0.2], [x, 0.02, z + 0.2], [x, 0.38, z + 0.2], [x, 0.38, z - 0.2]]); g.fillStyle = rgba(c, sd === 1 ? (lit ? 0.95 : 0.4 + 0.2 * Math.sin(t * 2 + k)) : 0.32); g.fill();
      });
      /* a scanning slice travels the length of the hull */
      var sz = Math.sin(t * 0.55) * 3.9, ys = slice(sz);
      g.beginPath(); loop([[-2.75, ys[0] - 0.12, sz], [2.75, ys[0] - 0.12, sz], [2.75, ys[1] + 0.12, sz], [-2.75, ys[1] + 0.12, sz]]); g.fillStyle = rgba(CYAN, 0.1); g.fill(); rays(CYAN, 0.7, 1);
      /* rising motes, and heat off the engine */
      sparks.forEach(function (q) { q[1] += q[3] * dt; if (q[1] > 5) q[1] = -0.9; var a = P(q); g.fillStyle = rgba(CYAN, 0.5 * (1 - q[1] / 5)); g.fillRect(a[0], a[1], 1.6, 1.6); });
      if (e > 0.4) for (k = 0; k < 34; k++) { var life = (t * 0.55 + k * 0.137) % 1; a = P([Math.sin(k * 12.9) * 1.5 + Math.sin(t * 2 + k) * 0.15, 0.9 + life * 2.8, -2.8 + Math.cos(k * 7.7) * 0.7]); g.fillStyle = rgba(ec, (1 - life) * 0.55 * Math.min(1, e)); g.beginPath(); g.arc(a[0], a[1], 1.5 + life * 3.4, 0, 7); g.fill(); }
      /* bloom: shrink the picture, then lay it back over itself */
      var mw = Math.max(1, W / 7 | 0), mh = Math.max(1, H / 7 | 0); if (mini.width !== mw || mini.height !== mh) { mini.width = mw; mini.height = mh; }
      mg.globalCompositeOperation = 'copy'; mg.drawImage(g.canvas, 0, 0, mw, mh); g.globalAlpha = 0.6; g.imageSmoothingQuality = 'high'; g.drawImage(mini, 0, 0, W, H); g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      /* callouts */
      var narrow = W < 520; g.font = '600 13px "JetBrains Mono", monospace'; g.textBaseline = 'middle'; g.textAlign = 'left';
      [['engine', [0, 0.9, -2.8], -0.34], ['track', [3.02, -0.4, 0.2], 0.3], ['fuel', [Math.cos(state.yaw) > 0 ? 1.8 : -1.8, 0.62, 1.2], -0.26]].forEach(function (c) {
        var p = parts[c[0]], lv = p.show; if (narrow && lv < 0.5) { p.cx = null; return; }
        var q = P(c[1]), tx = p.name + '  ' + p.v.toFixed(0) + ' ' + p.unit, bw = g.measureText(tx).width + 22, left = q[0] < W / 2;
        var x = clamp(q[0] + (left ? -1 : 1) * W * 0.13 - (left ? bw : 0), 10, W - bw - 10), y = clamp(q[1] + c[2] * H * 0.5, 84, H - 26), go = p.cx == null || !dt ? 1 : Math.min(1, dt * 4);
        p.cx = p.cx == null ? x : p.cx + (x - p.cx) * go; p.cy = p.cy == null ? y : p.cy + (y - p.cy) * go;
        var col = heat(lv), edge = q[0] < p.cx + bw / 2 ? p.cx : p.cx + bw;
        g.strokeStyle = rgba(col, 0.75); g.lineWidth = 1; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(edge, p.cy); g.stroke(); g.fillStyle = rgba(col, 1); g.beginPath(); g.arc(q[0], q[1], 3, 0, 7); g.fill();
        g.strokeStyle = rgba(col, 0.35 + 0.5 * Math.abs(Math.sin(t * 2.4))); g.beginPath(); g.arc(q[0], q[1], 7 + (lv > 0.5 ? (t * 12) % 12 : 0), 0, 7); g.stroke();
        g.fillStyle = 'rgba(2,10,20,.88)'; g.fillRect(p.cx, p.cy - 14, bw, 28); g.strokeStyle = rgba(col, 0.8); g.strokeRect(p.cx + 0.5, p.cy - 13.5, bw - 1, 27); g.fillStyle = rgba(mix(col, WHITE, 0.35), 1); g.fillText(tx, p.cx + 11, p.cy + 1);
      });
    });

    /* ---- Clockwork ---- */
    var tick = 0, sec = 0;
    function paint() {
      var left = 1;
      keys.forEach(function (k) {
        var p = parts[k], pc = k === 'engine' ? (p.v - 80) / 0.45 : p.v; left = Math.min(left, (p.crit - p.v) / (p.crit - p.rest));
        meters[k].fill.style.width = clamp(pc, 2, 100) + '%'; meters[k].fill.style.background = rgba(heat(p.show), 1); meters[k].val.textContent = p.v.toFixed(0) + ' ' + p.unit;
      });
      hours.textContent = Math.round(6 + 234 * clamp(left, 0, 1)); hours.className = 'od-hours s' + state.sev;
    }
    ctx.loop(function (t, dt) {
      keys.forEach(function (k) {
        var p = parts[k], sign = p.low ? -1 : 1;
        if (dt) p.v += (p.target - p.v) * Math.min(1, dt * 0.58) + (Math.sin(t * 2.1 + k.length) * p.spread * 0.5 + (Math.random() - 0.5) * p.spread) * dt * 2;
        var near = (p.v - p.rest) / (p.warn - p.rest), want = (p.v - p.crit) * sign >= 0 ? 1.95 : (p.v - p.warn) * sign >= 0 ? 0.95 : clamp(near - 0.35, 0, 1) * 0.8;
        p.show = dt ? p.show + (want - p.show) * Math.min(1, dt * 3) : want;
      });
      if (!dt) { paint(); return; }
      frac += dt * 6; while (frac >= 1) { frac -= 1; keys.forEach(function (k) { hist[k].push(parts[k].v); hist[k].shift(); }); }
      tick += dt; if (tick > 0.16) { tick = 0; judge(); paint(); if (state.up && state.held) state.held -= 1; showLink(); }
      sec += dt; if (sec > 1) { sec = 0; clock.textContent = S.clock(); if (!state.up) state.held += 1; }
    });
    judge(); paint(); showLink();
    event('ok', 'link up', 'Connected to the regional hub'); event('ok', 'severity.transition', 'Sample vehicle 01 — READY');
    if (ctx.still) { fault('track'); return; }
    /* Left alone, it runs through each fault in turn. */
    function auto() { if (!state.auto) return; fault(keys[state.step++ % 3]); ctx.after(8600, function () { fault(null); }, 'auto'); ctx.after(13500, auto, 'auto'); }
    ctx.onSeen(function () { ctx.after(900, auto, 'auto'); });
  });

  /* ---- A chain of sites. Cut any link and watch the data wait. ---- */
  S.add('tiers', function (el, ctx) {
    var SITES = [['hq', 'Headquarters'], ['east', 'Region East', 'hq'], ['west', 'Region West', 'hq'], ['e1', 'Edge 01', 'east'], ['e2', 'Edge 02', 'east'], ['e3', 'Edge 03', 'west']], EDGES = ['e1', 'e2', 'e3'];
    var N = {}, made = 36, auto = true, flying = [], links = [], dots = [], say = h('p.sr', { role: 'status' });
    var host = h('div.tr'), stats = { made: h('b'), hq: h('b'), wait: h('b'), lost: h('b') };
    SITES.forEach(function (x) {
      var n = N[x[0]] = { id: x[0], name: x[1], up: x[2], ok: true, buf: [], count: 0, gap: 0, rows: {}, note: h('span.tr-note'), fill: h('i'), bufn: h('span.tr-bufn') };
      n.el = h('div.tr-node.' + (x[0] === 'hq' ? 'hq' : x[2] === 'hq' ? 'region' : 'edge'), {}, h('div.tr-head', {}, h('i.dot'), h('b', {}, x[1])),
        x[0] === 'hq' ? h('div.tr-tiles', {}, EDGES.map(function (k) { var r = n.rows[k] = { c: 12, last: 0, n: h('strong'), age: h('small') }; r.el = h('div.tr-tile', {}, h('span', {}, 'Edge 0' + k[1]), r.n, r.age); return r.el; }))
          : [n.note, h('div.tr-buf', {}, n.fill), n.bufn]);
    });
    N.hq.count = 36;
    host.appendChild(h('div.tr-row', {}, N.hq.el)); host.appendChild(h('div.tr-row.two', {}, N.east.el, N.west.el)); host.appendChild(h('div.tr-row.three', {}, N.e1.el, N.e2.el, N.e3.el));
    el.appendChild(h('div.sc-frame.tr-frame', {}, host, h('div.tr-stats', { 'aria-hidden': 'true' }, h('span', {}, stats.made, 'recorded at the edge'), h('span', {}, stats.hq, 'at headquarters'), h('span', {}, stats.wait, 'on the way or held'), h('span.good', {}, stats.lost, 'lost'))));
    el.appendChild(say);
    var W = ctx.wires(host);
    SITES.slice(1).forEach(function (x) {
      var n = N[x[0]]; n.wire = W.add(n.el, N[n.up].el, { way: 'v', kind: 'link' }).set('on');
      n.btn = h('button.tr-cut', { type: 'button', onclick: function () { auto = false; ctx.clear('auto'); toggle(n, !n.ok, true); } }); face(n); host.appendChild(n.btn); links.push(n);
    });
    W.after = function () { links.forEach(function (n) { var p = n.wire.at(0.5); n.btn.style.left = p.x + 'px'; n.btn.style.top = p.y + 'px'; }); }; W.layout();
    for (var i = 0; i < 60; i++) { var c = S.s('circle.tr-dot', { r: 0 }); W.svg.appendChild(c); dots.push(c); }
    function face(n) {
      n.btn.textContent = ''; n.btn.appendChild(S.icon(n.ok ? 'M6 6l12 12M18 6L6 18' : 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5', 18));
      n.btn.classList.toggle('cut', !n.ok); n.btn.setAttribute('aria-label', (n.ok ? 'Cut' : 'Restore') + ' the link from ' + n.name + ' to ' + N[n.up].name);
    }
    function toggle(n, ok, hand) {
      n.ok = ok; n.wire.set('on', ok).set('bad', !ok); face(n);
      if (!ok) flying = flying.filter(function (f) { if (f.n !== n) return true; n.buf.unshift(f.src); return false; });
      if (ctx.still && !ok) for (var q = 0; q < 14; q++) { n.buf.push(n.id[0] === 'e' && n.id.length === 2 ? n.id : 'e1'); made++; }
      if (ctx.still && ok) { n.buf.forEach(function (k) { N.hq.rows[k].c++; N.hq.count++; }); n.buf = []; }
      if (hand) say.textContent = ok ? 'Link restored. ' + n.name + ' is sending what it held, in order.' : 'Link cut. ' + n.name + ' keeps working and holds its records.';
      paint();
    }
    function send(n, src) { if (n.ok && !n.buf.length) flying.push({ n: n, p: 0, src: src }); else n.buf.push(src); }
    function arrive(f) { var par = N[f.n.up]; if (par.id === 'hq') { par.count++; par.rows[f.src].c++; par.rows[f.src].last = ctx.t; } else send(par, f.src); }
    function paint() {
      EDGES.forEach(function (k) {
        var a = N[k], b = N[a.up], r = N.hq.rows[k], cut = !a.ok || !b.ok, busy = a.buf.length || b.buf.length, age = Math.max(0, Math.round(ctx.t - r.last));
        r.n.textContent = r.c; r.el.className = 'tr-tile' + (cut ? ' stale' : busy ? ' busy' : ''); r.age.textContent = cut ? (ctx.still ? 'link cut' : 'cut, ' + age + ' s old') : busy ? 'catching up' : 'live';
      });
      links.forEach(function (n) {
        var k = n.buf.length; n.fill.style.width = clamp(k * 4, 0, 100) + '%'; n.el.classList.toggle('alone', !n.ok); n.el.classList.toggle('busy', n.ok && k > 0);
        n.note.textContent = n.ok ? (k ? 'Sending in order' : 'Working') : 'Working alone'; n.bufn.textContent = k ? k + ' held' : 'nothing held';
      });
      stats.made.textContent = made; stats.hq.textContent = N.hq.count; stats.wait.textContent = made - N.hq.count; stats.lost.textContent = '0';
    }
    var due = { e1: 0.2, e2: 0.5, e3: 0.8 }, pt = 0;
    ctx.loop(function (t, dt) {
      if (!dt) return;
      EDGES.forEach(function (k) { due[k] -= dt; if (due[k] <= 0) { due[k] = 0.62 + Math.random() * 0.3; made++; send(N[k], k); } });
      links.forEach(function (n) { n.gap -= dt; if (n.ok && n.buf.length && n.gap <= 0) { n.gap = 0.085; flying.push({ n: n, p: 0, src: n.buf.shift(), held: true }); } });
      var here = []; flying = flying.filter(function (f) { f.p += dt * 1.05; if (f.p >= 1) { here.push(f); return false; } return true; }); here.forEach(arrive);
      dots.forEach(function (c, i) { var f = flying[i]; if (!f || !f.n.wire.len) { c.setAttribute('r', 0); return; } c.setAttribute('r', 4.5); var p = f.n.wire.at(f.p); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('class', 'tr-dot' + (f.held ? ' held' : '')); });
      pt -= dt; if (pt <= 0) { pt = 0.12; paint(); }
    });
    paint();
    if (ctx.still) { toggle(N.e1, false); return; }
    function show() {
      if (!auto) return; var g = 'auto';
      ctx.after(1800, function () { toggle(N.e1, false); }, g); ctx.after(8200, function () { toggle(N.e1, true); }, g);
      ctx.after(11500, function () { toggle(N.east, false); }, g); ctx.after(18500, function () { toggle(N.east, true); }, g); ctx.after(22500, show, g);
    }
    ctx.onSeen(show);
  });

  /* ---- One map, different readers. Drag the divider to compare. ---- */
  S.add('readers', function (el, ctx) {
    var READERS = [['north', 'North'], ['south', 'South'], ['both', 'Release officer']], U = [], who = 'north', pos = 0.5, hand = false, land = [];
    var spots = [[.14, .24], [.24, .62], [.33, .36], [.44, .74], [.56, .3], [.2, .84], [.66, .6], [.41, .14]], south = [[.78, .26], [.87, .52], [.72, .8], [.58, .88]], none = [[.52, .52], [.9, .8]];
    spots.forEach(function (p, i) { U.push({ id: 'N' + (i + 1), p: p, own: 'north', see: [2, 3, 7].indexOf(i) >= 0 ? ['north', 'south', 'both'] : ['north', 'both'] }); });
    south.forEach(function (p, i) { U.push({ id: 'S' + (i + 1), p: p, own: 'south', see: i === 1 || i === 2 ? ['south', 'north', 'both'] : ['south', 'both'] }); });
    none.forEach(function (p) { U.push({ id: '?', p: p, own: 'none', see: [] }); });
    var tag = h('b'), count = h('span.mp-count'), say = h('p.sr', { role: 'status' }), btns = {};
    var map = h('div.mp-map', { role: 'img', 'aria-label': 'A map with units from two nations. The left side shows everything the system holds. The right side shows only what the chosen reader is sent.' }, h('span.mp-tag.l', {}, 'HELD BY THE SYSTEM'), h('span.mp-tag.r', {}, 'SENT TO ', tag));
    var range = h('input.mp-range', { type: 'range', min: 0, max: 100, value: 50, 'aria-label': 'Move the divider between what is held and what is sent', oninput: function () { hand = true; pos = range.value / 100; ctx.redraw(); } });
    el.appendChild(h('div.sc-frame.mp', {}, map, range));
    el.appendChild(h('div.sc-try', {}, h('span.sc-trylabel', {}, 'Who is looking?'), READERS.map(function (r) { return btns[r[0]] = h('button.sc-btn', { type: 'button', onclick: function () { pick(r[0], true); } }, r[1]); }), count)); el.appendChild(say);
    function pick(w, byHand) {
      who = w; READERS.forEach(function (r) { btns[r[0]].setAttribute('aria-pressed', r[0] === w ? 'true' : 'false'); if (r[0] === w) tag.textContent = r[1].toUpperCase(); });
      count.textContent = U.filter(function (u) { return u.see.indexOf(w) >= 0; }).length + ' of ' + U.length + ' units sent'; if (byHand) say.textContent = count.textContent; ctx.redraw();
    }
    /* contour lines from a smooth made-up height field */
    function height(x, y) { return Math.sin(x * 5.1 + 0.6) * Math.cos(y * 4.3 - 0.4) + 0.62 * Math.sin(x * 9.3 - y * 6.1 + 1.7) + 0.34 * Math.cos(x * 15.7 + y * 12.1) + 0.7 * Math.exp(-((x - 0.72) * (x - 0.72) + (y - 0.36) * (y - 0.36)) * 14); }
    function fit(W, H) {
      var nx = Math.round(W / 9), ny = Math.round(H / 9), X = W / nx, Y = H / ny, v = [], i, j, l, k; land = [];
      for (j = 0; j <= ny; j++) { v[j] = []; for (i = 0; i <= nx; i++) v[j][i] = height(i / nx * W / 900, j / ny * H / 520); }
      for (l = 0; l < 13; l++) {
        var lev = -1.5 + l * 0.27, path = new Path2D();
        for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
          var a = v[j][i] - lev, b = v[j][i + 1] - lev, c = v[j + 1][i + 1] - lev, e = v[j + 1][i] - lev, q = [];
          if (a * b < 0) q.push([(i + a / (a - b)) * X, j * Y]); if (b * c < 0) q.push([(i + 1) * X, (j + b / (b - c)) * Y]);
          if (e * c < 0) q.push([(i + e / (e - c)) * X, (j + 1) * Y]); if (a * e < 0) q.push([i * X, (j + a / (a - e)) * Y]);
          for (k = 0; k + 1 < q.length; k += 2) { path.moveTo(q[k][0], q[k][1]); path.lineTo(q[k + 1][0], q[k + 1][1]); }
        }
        land.push(path);
      }
    }
    var COL = { north: [59, 185, 239], south: [52, 211, 153], none: AMBER };
    ctx.canvas(map, function (g, W, H, t, dt) {
      if (!hand && dt) { pos = 0.5 + Math.sin(t * 0.5) * 0.3; range.value = Math.round(pos * 100); }
      var cut = pos * W, i;
      land.forEach(function (p, i) { g.strokeStyle = 'rgba(94,176,206,' + (i % 4 === 0 ? 0.34 : 0.15) + ')'; g.lineWidth = i % 4 === 0 ? 1.3 : 1; g.stroke(p); });
      g.strokeStyle = 'rgba(148,196,220,.07)'; g.lineWidth = 1; g.beginPath(); for (i = 80; i < W; i += 80) { g.moveTo(i + .5, 0); g.lineTo(i + .5, H); } for (i = 80; i < H; i += 80) { g.moveTo(0, i + .5); g.lineTo(W, i + .5); } g.stroke();
      g.fillStyle = 'rgba(12,58,78,.34)'; g.fillRect(cut, 0, W - cut, H);
      U.forEach(function (u, i) {
        var x = (u.p[0] * 0.92 + 0.04 + Math.sin(t * 0.16 + i * 2.2) * 0.02) * W, y = (u.p[1] * 0.8 + 0.12 + Math.cos(t * 0.13 + i * 1.7) * 0.022) * H, want = x > cut && u.see.indexOf(who) < 0 ? 0 : 1, c = COL[u.own];
        u.a = u.a == null || !dt ? want : u.a + (want - u.a) * Math.min(1, dt * 9); if (u.a < 0.02) return;
        var k = 1 + (1 - u.a) * 0.8, pr = (t * 0.6 + i * 0.31) % 1; g.globalAlpha = u.a; g.save(); g.translate(x, y); g.scale(k, k);
        g.strokeStyle = rgba(c, 0.5 * (1 - pr)); g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 16 + pr * 20, 0, 7); g.stroke();
        g.strokeStyle = rgba(c, 1); g.lineWidth = 2; g.beginPath(); if (u.own === 'south') { g.moveTo(0, -17); g.lineTo(20, 0); g.lineTo(0, 17); g.lineTo(-20, 0); g.closePath(); } else if (u.own === 'none') g.arc(0, 0, 15, 0, 7); else g.rect(-18, -12, 36, 24);
        g.fillStyle = 'rgba(3,14,24,.9)'; g.fill(); g.fillStyle = rgba(c, 0.25); g.fill(); g.stroke();
        g.fillStyle = '#f0fbff'; g.font = '700 13px "JetBrains Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(u.id, 0, 1); g.restore(); g.globalAlpha = 1;
      });
      var gr = g.createLinearGradient(cut - 34, 0, cut + 34, 0); gr.addColorStop(0, 'rgba(59,185,239,0)'); gr.addColorStop(0.5, 'rgba(59,185,239,.42)'); gr.addColorStop(1, 'rgba(59,185,239,0)'); g.fillStyle = gr; g.fillRect(cut - 34, 0, 68, H);
      g.fillStyle = '#dff6ff'; g.fillRect(cut - 1, 0, 2, H); g.fillStyle = '#3bb9ef'; g.beginPath(); g.arc(cut, H / 2, 17, 0, 7); g.fill();
      g.strokeStyle = '#04141f'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); [-1, 1].forEach(function (z) { g.moveTo(cut + 5 * z, H / 2 - 5); g.lineTo(cut + 10 * z, H / 2); g.lineTo(cut + 5 * z, H / 2 + 5); }); g.stroke();
    }, fit);
    function move(e) { var b = map.getBoundingClientRect(); hand = true; pos = clamp((e.clientX - b.left) / b.width, 0, 1); range.value = Math.round(pos * 100); ctx.redraw(); }
    var down = false;
    map.addEventListener('pointerdown', function (e) { down = true; move(e); try { map.setPointerCapture(e.pointerId); } catch (x) { /* older browsers */ } });
    map.addEventListener('pointermove', function (e) { if (down) move(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) { map.addEventListener(n, function () { down = false; }); });
    pick('north');
  });
})(window.Scenes);
