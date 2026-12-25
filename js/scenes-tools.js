/* Training Workbench, Golden Chain, Goat Yard Archive, doc-tools, dag-tools and
   pub-tools examples, plus the small pictures on the home page. Sample data. */
(function (S) {
  'use strict';
  var h = S.h, s = S.s, clamp = S.clamp, ease = S.ease, TAU = Math.PI * 2, MONO = '"JetBrains Mono", monospace', SANS = 'Archivo, Arial, sans-serif';
  var OK = 'M5 12.5l4.5 4.5L19 7.5', PLAY = 'M8 5l11 7-11 7z';
  function box(g, x, y, w, hh, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, hh, r); else g.rect(x, y, w, hh); }
  function mix(a, b, p) { return a + (b - a) * p; }

  /* ---- Small line drawings used on slides and in the parts catalog ---- */
  var DRAW = {
    pump: function (g) { g.arc(-3, 0, 9, 0, TAU); g.moveTo(4, -8); g.lineTo(15, -8); g.moveTo(6, -3); g.lineTo(15, -3); g.moveTo(-3, 0); g.lineTo(-9, -5); g.moveTo(-3, 0); g.lineTo(4, -4); g.moveTo(-3, 0); g.lineTo(-3, 8); },
    valve: function (g) { g.moveTo(-13, -7); g.lineTo(13, 7); g.lineTo(13, -7); g.lineTo(-13, 7); g.closePath(); g.moveTo(0, 0); g.lineTo(0, -12); g.moveTo(-6, -12); g.lineTo(6, -12); },
    warn: function (g) { g.moveTo(0, -11); g.lineTo(13, 10); g.lineTo(-13, 10); g.closePath(); g.moveTo(0, -4); g.lineTo(0, 3); g.moveTo(0, 6.5); g.lineTo(0, 7); },
    gauge: function (g) { g.arc(0, 4, 12, Math.PI, TAU); g.closePath(); g.moveTo(0, 4); g.lineTo(6, -5); g.moveTo(-7, 1); g.lineTo(-5, 1); g.moveTo(0, -5); g.lineTo(0, -3); },
    drop: function (g) { g.moveTo(0, -12); g.bezierCurveTo(12, 2, 9, 11, 0, 11); g.bezierCurveTo(-9, 11, -12, 2, 0, -12); g.moveTo(-4, 4); g.quadraticCurveTo(-3, 7, 1, 7); },
    check: function (g) { g.rect(-11, -11, 22, 22); g.moveTo(-6, 0); g.lineTo(-1, 5); g.lineTo(7, -5); },
    title: function (g) { g.moveTo(-13, -5); g.lineTo(13, -5); g.moveTo(-9, 2); g.lineTo(9, 2); g.moveTo(-5, 8); g.lineTo(5, 8); },
    gear: function (g) { for (var i = 0; i <= 32; i++) { var a = i / 32 * TAU, r = i % 4 < 2 ? 13 : 9.6; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.moveTo(4, 0); g.arc(0, 0, 4, 0, TAU); },
    bolt: function (g) { for (var i = 0; i <= 6; i++) g.lineTo(-7 + Math.cos(i * TAU / 6) * 7, Math.sin(i * TAU / 6) * 8); g.moveTo(0, -4); g.lineTo(13, -4); g.lineTo(13, 4); g.lineTo(0, 4); for (i = 2; i < 13; i += 3) { g.moveTo(i, -4); g.lineTo(i + 2, 4); } },
    bearing: function (g) { g.arc(0, 0, 13, 0, TAU); g.moveTo(5, 0); g.arc(0, 0, 5, 0, TAU); for (var i = 0; i < 8; i++) { var a = i / 8 * TAU, x = Math.cos(a) * 9, y = Math.sin(a) * 9; g.moveTo(x + 2.6, y); g.arc(x, y, 2.6, 0, TAU); } },
    seal: function (g) { g.arc(0, 0, 13, 0, TAU); g.moveTo(9, 0); g.arc(0, 0, 9, 0, TAU); },
    plug: function (g) { g.arc(0, 0, 13, 0, TAU); [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6]].forEach(function (p) { g.moveTo(p[0] + 1.8, p[1]); g.arc(p[0], p[1], 1.8, 0, TAU); }); g.moveTo(-3, -13); g.lineTo(-3, -10); g.lineTo(3, -10); g.lineTo(3, -13); },
    spring: function (g) { g.moveTo(-14, 0); for (var i = 0; i < 7; i++) g.lineTo(-10 + i * 3.4, i % 2 ? 9 : -9); g.lineTo(14, 0); }
  };
  function glyph(g, k, x, y, size, turn) { g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(size / 30, size / 30); g.beginPath(); DRAW[k](g); g.lineWidth = 1.7 * 30 / size * Math.max(1, size / 30); g.lineJoin = g.lineCap = 'round'; g.stroke(); g.restore(); }

  /* ---- Training Workbench: two decks become one outline ---- */
  var SECT = ['Course introduction', 'Safety and compliance', 'Hydraulic principles', 'Reservoirs and pumps', 'Valves and actuators', 'Fluid cleanliness', 'Inspection and upkeep'], PIC = ['title', 'warn', 'gauge', 'pump', 'valve', 'drop', 'check'];
  function deck(per, c) { var o = []; per.forEach(function (n, k) { while (n--) o.push({ k: k, c: c, i: o.length }); }); return o; }
  var TEAL = '#0d9488', ORANGE = '#d9480f', SL = deck([1, 2, 2, 2, 2, 0, 2], TEAL).concat(deck([1, 2, 1, 1, 1, 2, 2], ORANGE));
  (function () { var n = {}; SL.forEach(function (x) { x.slot = n[x.k] = (n[x.k] || 0) + 1; }); })();
  function slide(g, x, y, w, c, k, tilt, lift) {
    var hh = w * 0.62; g.save(); g.translate(x, y); g.rotate(tilt); if (lift > 0.02) { g.shadowColor = 'rgba(3,40,66,.45)'; g.shadowBlur = 20 * lift; g.shadowOffsetY = 10 * lift; }
    g.fillStyle = '#ffffff'; box(g, -w / 2, -hh / 2, w, hh, w * 0.05); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = c; box(g, -w / 2, -hh / 2, w, hh * 0.2, w * 0.05); g.fill();
    g.strokeStyle = c; glyph(g, PIC[k], w * 0.22, hh * 0.13, w * 0.31); g.fillStyle = 'rgba(11,16,20,.28)'; for (var i = 0; i < 3; i++) g.fillRect(-w * 0.41, -hh * 0.12 + i * hh * 0.17, w * [0.34, 0.27, 0.31][i], Math.max(2, hh * 0.06)); g.restore();
  }
  S.add('workbench', function (el, ctx) {
    var p = ctx.still ? 1 : 0, auto = !ctx.still, t0 = null;
    var view = h('div.wb-view', { role: 'img', 'aria-label': 'Twenty-one slides from two hydraulics courses move into one outline of seven sections. Slides on the same topic end up side by side.' });
    var range = h('input.wb-range', { type: 'range', min: 0, max: 100, value: p * 100, 'aria-label': 'Combine the two courses', oninput: function () { auto = false; p = range.value / 100; ctx.redraw(); } });
    el.appendChild(view); el.appendChild(h('div.wb-ctl', {}, h('span', {}, 'Two courses'), range, h('span', {}, 'One course')));
    ctx.canvas(view, function (g, W, H, t, dt) {
      var small = W < 720, i;
      if (auto && dt) { if (t0 == null) t0 = t; var u = (t - t0) % 13; p = u < 1.2 ? 0 : u < 5.6 ? (u - 1.2) / 4.4 : u < 11 ? 1 : 1 - (u - 11) / 2; range.value = p * 100; }
      var ow = small ? W * 0.96 : Math.min(560, W * 0.42), oh = small ? H * 0.6 : H * 0.94, ox = (W - ow) / 2, oy = small ? H * 0.385 : H * 0.03, rowH = (oh - 54) / 7, sw = small ? W * 0.145 : Math.min(108, W * 0.077), tw = Math.min(rowH * 1.18, small ? W * 0.1 : 72);
      /* the outline */
      g.fillStyle = '#ffffff'; g.shadowColor = 'rgba(3,60,96,.35)'; g.shadowBlur = 40; g.shadowOffsetY = 16; box(g, ox, oy, ow, oh, 18); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#0b1014'; g.font = '700 ' + (small ? 18 : 21) + 'px ' + SANS; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('One course', ox + 18, oy + 30); g.textAlign = 'right'; g.font = '500 15px ' + SANS; g.fillStyle = '#41515c'; g.fillText('7 sections', ox + ow - 18, oy + 30);
      var fill = SECT.map(function () { return 0; });
      SL.forEach(function (x, n) { x.p = ease(clamp(p * 1.75 - (x.k * 0.09 + x.slot * 0.045), 0, 1)); fill[x.k] = Math.max(fill[x.k], x.p); });
      SECT.forEach(function (nm, k) { var y = oy + 54 + k * rowH; g.fillStyle = 'rgba(59,185,239,' + 0.17 * fill[k] + ')'; box(g, ox + 10, y + 2, ow - 20, rowH - 5, 9); g.fill(); g.strokeStyle = 'rgba(11,16,20,.12)'; g.lineWidth = 1; g.stroke(); g.fillStyle = fill[k] > 0.5 ? '#0b1014' : '#62727d'; g.font = (fill[k] > 0.5 ? 700 : 500) + ' ' + (small ? 14 : 16) + 'px ' + SANS; g.textAlign = 'left'; g.fillText(nm, ox + 20, y + rowH / 2); });
      /* deck names */
      g.font = '700 ' + (small ? 14 : 18) + 'px ' + SANS; g.fillStyle = '#062234'; g.textAlign = 'left'; g.fillText('Industrial pumps', small ? 4 : 6, small ? 14 : H * 0.075); g.textAlign = 'right'; g.fillText('Field technicians', W - (small ? 4 : 6), small ? 14 : H * 0.075);
      SL.slice().sort(function (a, b) { return a.p * (1 - a.p) - b.p * (1 - b.p); }).forEach(function (x) {
        var left = x.c === TEAL, c = left ? x.i % 3 : 2 - x.i % 3, r = Math.floor(x.i / 3), gap = sw * 1.12, x0 = small ? c * gap + sw / 2 + 2 : c * gap + sw / 2 + 6, y0 = small ? 34 + r * sw * 0.72 + sw * 0.31 : H * 0.17 + r * H * 0.2 + sw * 0.31; if (!left) x0 = W - x0;
        var x1 = ox + ow - 18 - tw / 2 - (x.slot - 1) * (tw * 0.86), y1 = oy + 54 + (x.k + 0.5) * rowH, q = x.p, arc = Math.sin(q * Math.PI), bob = dt || t ? Math.sin(t * 1.3 + x.i * 1.7 + (left ? 0 : 2)) * 2.4 * (1 - q) : 0;
        slide(g, mix(x0, x1, q) + arc * (left ? 1 : -1) * W * 0.03, mix(y0, y1, q) - arc * H * 0.07 + bob, mix(sw, tw, q) * (1 + arc * 0.4), x.c, x.k, (left ? -1 : 1) * 0.03 * (1 - q) + arc * (left ? 0.16 : -0.16), 0.25 + arc);
      });
    });
  });

  /* ---- Golden Chain: the same verse, cited for opposite answers ---- */
  S.add('golden', function (el, ctx) {
    var V = ['Mark 16:16', 'Acts 2:38', 'Acts 8:36–38', 'Matthew 28:19', 'Genesis 17:7', 'Matthew 3:6'], A = ['Believers and their infants', 'Infants', 'Professing believers only'];
    var W = [{ n: 'Westminster', y: 'Confession', v: [0, 1, 2, 3, 4], t: 0, r: [2] }, { n: 'Augsburg', y: 'Confession, 1530', v: [], t: 1, r: [2] }, { n: 'Augsburg', y: 'Apology, 1531', v: [3], t: 1, r: [2] }, { n: 'London Baptist', y: 'Confession, 1689', v: [0, 2], t: 2, r: [] }, { n: 'John Gill', y: 'Body of Divinity', v: [0, 1, 2, 5], t: 2, r: [0, 1] }];
    var auto = true, host = h('div.gc'), w = ctx.wires(host), note = h('p.gc-note', { role: 'status' });
    function col(cap, items) { return h('div.gc-col', {}, h('span.gc-cap', {}, cap), items); }
    function item(kind, i, kids) { return h('button.gc-item.' + kind, { type: 'button', 'aria-pressed': 'false', onclick: function () { auto = false; ctx.clear('auto'); pick(kind, i); } }, kids); }
    var ev = V.map(function (v, i) { return item('verse', i, v); }), ew = W.map(function (x, i) { return item('who', i, [h('b', {}, x.n), h('small', {}, x.y)]); }), ea = A.map(function (a, i) { return item('ans', i, a); });
    host.appendChild(col('Verse', ev)); host.appendChild(col('Who cites it', ew)); host.appendChild(col('What they conclude', ea));
    el.appendChild(h('div.sc-frame.gold', {}, h('div.gc-head', {}, h('b', {}, 'Who may be baptized?'), h('span.gc-key.t', {}, 'teaches'), h('span.gc-key.r', {}, 'rejects')), host, note, h('p.gc-early', {}, 'Early data. Most of these entries are proposed, not yet signed off.')));
    var L = []; W.forEach(function (x, i) { x.v.forEach(function (k) { L.push({ v: k, w: i, it: w.add(ev[k], ew[i]) }); }); L.push({ w: i, a: x.t, it: w.add(ew[i], ea[x.t]) }); x.r.forEach(function (k) { L.push({ w: i, a: k, no: true, it: w.add(ew[i], ea[k], { kind: 'refuse' }) }); }); }); w.layout();
    function count(test, verb) { var n = W.filter(test).length; return n + ' ' + verb + (n === 1 ? (verb === 'teach' ? 'es' : 's') : '') + ' it.'; }
    function pick(kind, i) {
      var who = W.map(function (x, k) { return kind === 'verse' ? x.v.indexOf(i) >= 0 : kind === 'who' ? k === i : x.t === i || x.r.indexOf(i) >= 0; });
      var lit = { v: V.map(function (v, k) { return kind === 'verse' && k === i; }), a: A.map(function (v, k) { return kind === 'ans' && k === i; }) };
      L.forEach(function (l) { var on = who[l.w] && (l.v != null ? kind !== 'verse' || l.v === i : (kind === 'ans' ? l.a === i : kind === 'verse' ? !l.no : true)); l.it.set('on', on && !l.no); l.it.set('bad', on && l.no); if (on && l.v != null) lit.v[l.v] = true; if (on && l.a != null && !(l.no && kind === 'who')) lit.a[l.a] = true; });
      [[ev, lit.v], [ew, who], [ea, lit.a]].forEach(function (z) { z[0].forEach(function (b, k) { b.classList.toggle('lit', !!z[1][k]); b.setAttribute('aria-pressed', 'false'); }); });
      (kind === 'verse' ? ev : kind === 'who' ? ew : ea)[i].setAttribute('aria-pressed', 'true');
      var ends = {}, n = 0; W.forEach(function (x, k) { if (who[k]) { n++; ends[x.t === 2 ? 'b' : 'i'] = 1; } });
      note.textContent = kind === 'verse' ? (ends.b && ends.i ? V[i] + ' is cited on both sides.' : V[i] + (n > 1 ? ' is cited on one side only.' : ' is cited here by one writer.')) : kind === 'who' ? W[i].n + (W[i].v.length ? ' rests this on ' + W[i].v.length + ' of the verses shown.' : ' gives no verse for this in the article.') : count(function (x) { return x.t === i; }, 'teach') + ' ' + count(function (x) { return x.r.indexOf(i) >= 0; }, 'reject');
    }
    pick('verse', 0); if (ctx.still) return;
    ctx.onSeen(function () { var seq = [['verse', 0], ['verse', 3], ['who', 4], ['ans', 2], ['verse', 1], ['who', 0]], n = 0; (function go() { if (!auto) return; pick(seq[n][0], seq[n][1]); n = (n + 1) % seq.length; ctx.after(3600, go, 'auto'); })(); });
  });

  /* ---- Goat Yard Archive: fly to the line that answers ---- */
  S.add('goatyard', function (el, ctx) {
    var Q = [
      { q: 'What did God do when the work was finished?', at: [345, 402], z: 1.75, say: 'He looked it all over again, as a workman does.', quote: 'he took a survey of them, looked over them again, as workmen do when they have finished their work, to see if any thing is amiss or wanting', m: [[274, 353, 364], [54, 379, 584], [54, 404, 584], [54, 430, 36]] },
      { q: 'Why “very good,” and not just “good”?', at: [345, 838], z: 1.75, say: 'Because man was the chief work of all.', quote: 'here the expression is stronger upon the creation of man, the chief and principal work of God', m: [[560, 808, 82], [54, 834, 588], [54, 859, 366]] }];
    var auto = true, page = h('div.gy-page', {}, h('img', { src: 'assets/images/work/gill-page.webp', alt: 'A scanned page of John Gill’s commentary on Genesis 1:31', width: 1280, height: 920, loading: 'lazy' })), marks = h('div.gy-marks'); page.appendChild(marks);
    var view = h('div.gy-view', {}, page, h('div.gy-shade')), out = h('div.gy-out', { role: 'status' }), btns = [], size = { w: 0, h: 0 }, cur = -1;
    el.appendChild(h('div.sc-frame.gy', {}, view, h('div.gy-side', {}, h('div.gy-asks', {}, Q.map(function (x, i) { return btns[i] = h('button.gy-ask', { type: 'button', onclick: function () { auto = false; go(i); } }, x.q); })), out)));
    function cam(x, y, z, tilt) { if (!size.w) return; var k = size.w / 1280 * z; if (size.w < 560) k *= 1.25; k = Math.max(k, size.h / 920 * 1.02); var tx = clamp(size.w / 2 - x * k, size.w - 1280 * k, 0), ty = clamp(size.h / 2 - y * k, size.h - 920 * k, 0); page.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + k + ')' + (tilt ? ' rotate(' + tilt + 'deg)' : ''); }
    ctx.onSize(view, function (w, hh) { size.w = view.clientWidth; size.h = view.clientHeight; if (cur < 0) cam(640, 460, 1); else cam(Q[cur].at[0], Q[cur].at[1], Q[cur].z); });
    function go(i) {
      var x = Q[i]; cur = i; ctx.clear('gy'); marks.textContent = ''; out.textContent = ''; out.className = 'gy-out'; btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); }); cam(640, 460, 1);
      ctx.after(700, function () { cam(x.at[0], x.at[1], x.z); }, 'gy');
      ctx.after(2300, function () { x.m.forEach(function (m, k) { marks.appendChild(h('i', { style: 'left:' + m[0] + 'px;top:' + m[1] + 'px;width:' + m[2] + 'px;animation-delay:' + k * 0.42 + 's' })); }); }, 'gy');
      ctx.after(4100, function () { out.className = 'gy-out on'; out.appendChild(h('p', {}, x.say)); out.appendChild(h('blockquote', {}, '“' + x.quote + '”')); out.appendChild(h('span.gy-cite', {}, S.icon(OK, 18), 'John Gill on Genesis 1:31')); }, 'gy');
      if (auto && !ctx.still) ctx.after(11500, function () { if (auto) go((i + 1) % Q.length); }, 'gy');
    }
    if (ctx.still) go(0); else ctx.onSeen(function () { go(0); });
  });

  /* ---- doc-tools: read a page, keep what it means ---- */
  S.add('doctools', function (el, ctx) {
    var auto = true, host = h('div.dt'), w = ctx.wires(host), beam = h('i.dt-beam');
    var fl = s('svg.dt-fl', { viewBox: '-70 -70 140 140', 'aria-hidden': 'true' }), bolts = [], star = [0, 4, 2, 6, 1, 5, 3, 7]; fl.appendChild(s('circle', { r: 62 })); fl.appendChild(s('circle', { r: 24 }));
    for (var i = 0; i < 8; i++) { var a = i / 8 * TAU - Math.PI / 2, b = s('g', {}, s('circle.b', { cx: Math.cos(a) * 44, cy: Math.sin(a) * 44, r: 10 }), s('text', { x: Math.cos(a) * 44, y: Math.sin(a) * 44 + 4.6, 'text-anchor': 'middle' }, String(star.indexOf(i) + 1))); bolts.push(b); fl.appendChild(b); }
    var R = [h('div.dt-r', { 'data-tag': 'Heading' }, h('b', {}, 'Torque sequence')), h('div.dt-r.fig', { 'data-tag': 'Figure' }, fl), h('div.dt-r', { 'data-tag': 'Steps' }, h('ol', {}, h('li', {}, 'Seat the gasket on the flange.'), h('li', {}, 'Torque the bolts in a star sequence to 45 N·m.'), h('li', {}, 'Inspect the witness marks.')))];
    var page = h('div.dt-page', {}, R, beam);
    function node(cls, cap, txt, score) { return h('div.dt-node.' + cls, {}, h('small', {}, cap), h('b', {}, txt), score ? h('em', {}, score) : null); }
    var step = node('main', 'Step 2', 'Torque the bolts'), N = [node('n', 'Value', '45 N·m', '0.98'), node('n', 'Tool', 'Torque wrench', '0.95'), node('n', 'Order', 'Star sequence', '0.93'), node('n', 'Flag', 'Safety critical', '0.91'), node('ask', 'Tool', 'Inspection lamp?', '0.71')];
    var yes = h('button.dt-yes', { type: 'button', onclick: function () { auto = false; approve(true); } }, S.icon(OK, 18), h('span', {}, 'Approve')); N[4].appendChild(yes);
    host.appendChild(page); host.appendChild(h('div.dt-mid', {}, step)); host.appendChild(h('div.dt-out', {}, N));
    el.appendChild(h('div.sc-frame.dg', {}, h('div.dg-bar', {}, h('b', {}, 'doc-tools'), h('span', {}, 'work instruction'), h('i.dg-to', { 'aria-hidden': 'true' }), h('span', {}, 'knowledge graph'), h('span.sc-gap'), h('button.dg-run', { type: 'button', onclick: function () { auto = false; run(); } }, S.icon(PLAY, 18), 'Read it again')), host));
    var w0 = w.add(R[2], step), W = N.map(function (n) { return w.add(step, n); }); w.layout();
    function approve(on) { N[4].classList.toggle('ok', on); yes.lastChild.textContent = on ? 'Approved' : 'Approve'; yes.disabled = on; W[4].set('on', on); W[4].set('bad', false); }
    function run() {
      ctx.clear('dt'); approve(false); [w0].concat(W).forEach(function (x) { x.set('on', false); }); [step].concat(N, R).forEach(function (x) { x.classList.remove('lit'); }); bolts.forEach(function (b) { b.setAttribute('class', ''); }); beam.className = 'dt-beam'; void beam.offsetWidth; beam.className = 'dt-beam go';
      [500, 1000, 1900].forEach(function (t, k) { ctx.after(t, function () { R[k].classList.add('lit'); }, 'dt'); });
      star.forEach(function (b, k) { ctx.after(1100 + k * 210, function () { bolts[b].setAttribute('class', 'on'); }, 'dt'); });
      ctx.after(2900, function () { w0.set('on', true); step.classList.add('lit'); }, 'dt');
      N.forEach(function (n, k) { ctx.after(3400 + k * 320, function () { n.classList.add('lit'); W[k].set(k < 4 ? 'on' : 'bad', true); }, 'dt'); });
      if (auto && !ctx.still) { ctx.after(7600, function () { approve(true); }, 'dt'); ctx.after(12500, function () { if (auto) run(); }, 'dt'); }
    }
    if (ctx.still) { run(); approve(false); W[4].set('bad', true); } else ctx.onSeen(run);
  });

  /* ---- dag-tools: a pipeline that proves its data before it publishes ---- */
  S.add('dagtools', function (el, ctx) {
    var auto = true, host = h('div.dag'), w = ctx.wires(host), say = h('p.sr', { role: 'status' });
    function asset(n, sub) { var parts = []; n.split('_').forEach(function (w, i, all) { parts.push(w + (i < all.length - 1 ? '_' : ''), h('wbr')); }); return h('div.dag-a', {}, h.apply(null, ['span', {}].concat(parts)), h('small', {}, sub)); }
    var c = [[asset('customers', 'source'), asset('orders', 'source'), asset('order_lines', 'source')], [asset('dim_customer', 'cleaned'), asset('stg_orders', 'cleaned'), asset('stg_order_lines', 'cleaned')], [asset('fct_order_revenue', 'joined')]];
    var checks = ['Columns match', 'Currency allowed', 'Order number present', 'Order number unique'].map(function (x) { return h('li', {}, h('i', {}, S.icon(OK, 15)), x); }), con = h('div.dag-a.con', {}, h('span', {}, 'order_summary'), h('small', {}, 'data contract'), h('ul', {}, checks)), pub = asset('published', 'ready to use'); c.push([con]); c.push([pub]);
    var hide = h('span.dag-tag', {}, 'email: sensitive'); c[0][0].appendChild(hide);
    c.forEach(function (k, i) { host.appendChild(h('div.dag-col', {}, k)); });
    var follow = h('button.sc-btn', { type: 'button', 'aria-pressed': 'false', onclick: function () { auto = false; trail(follow.getAttribute('aria-pressed') !== 'true', true); } }, 'Follow the sensitive column');
    el.appendChild(h('div.sc-frame.dg', {}, h('div.dg-bar', {}, h('b', {}, 'dag-tools'), h('span', {}, 'orders pipeline'), h('span.sc-gap'), h('button.dg-run', { type: 'button', onclick: function () { auto = false; run(); } }, S.icon(PLAY, 18), 'Run it')), host)); el.appendChild(h('div.sc-try', {}, follow)); el.appendChild(say);
    var E = [[0, 0, 0], [0, 1, 1], [0, 2, 2], [1, 0, 0], [1, 1, 0], [1, 2, 0], [2, 0, 0], [3, 0, 0]].map(function (e) { return { c: e[0], it: w.add(c[e[0]][e[1]], c[e[0] + 1][e[2]]), hot: e[1] === 0 && (e[0] < 3 || true) && !(e[0] === 0 && e[1]) }; }); w.layout();
    function trail(on, hand) { follow.setAttribute('aria-pressed', on ? 'true' : 'false'); host.classList.toggle('hot', on);[c[0][0], c[1][0], c[2][0], con, pub].forEach(function (x) { x.classList.toggle('amber', on); }); E.forEach(function (e) { e.it.g.classList.toggle('amber', on && e.hot); }); if (hand) say.textContent = on ? 'The sensitive label follows the email column through every table to the published one.' : ''; }
    function run() {
      ctx.clear('dag'); trail(false); c.forEach(function (k) { k.forEach(function (a) { a.classList.remove('ok', 'now'); }); }); checks.forEach(function (x) { x.classList.remove('ok'); }); E.forEach(function (e) { e.it.set('on', false); });
      var T = [0, 1100, 2300, 3500, 6000];
      c.forEach(function (k, i) { ctx.after(T[i] + 200, function () { k.forEach(function (a) { a.classList.add('now'); }); E.forEach(function (e) { if (e.c === i - 1) e.it.set('on', true); }); }, 'dag'); ctx.after(T[i] + (i === 3 ? 2300 : 950), function () { k.forEach(function (a) { a.classList.remove('now'); a.classList.add('ok'); }); }, 'dag'); });
      checks.forEach(function (x, i) { ctx.after(4000 + i * 430, function () { x.classList.add('ok'); }, 'dag'); });
      if (auto && !ctx.still) { ctx.after(8400, function () { trail(true); }, 'dag'); ctx.after(13500, function () { if (auto) run(); }, 'dag'); }
    }
    if (ctx.still) run(); else ctx.onSeen(run);
  });

  /* ---- pub-tools: a wall of parts, one question away ---- */
  var PARTS = [['bearing', 'Bearings'], ['bolt', 'Bolts'], ['gear', 'Gears'], ['seal', 'Seals'], ['plug', 'Connectors'], ['spring', 'Springs'], ['valve', 'Valves']];
  S.add('pubtools', function (el, ctx) {
    var auto = true, cur = 0, lit = 0, typed = 99, btns = [], line = h('code.pt-q', { 'aria-live': 'polite' }), num = h('b'), view = h('div.pt-view', { role: 'img', 'aria-label': 'A wall of line-drawn parts. The kind you choose lights up.' });
    el.appendChild(h('div.sc-frame.pt', {}, view, h('div.pt-foot', {}, line, h('span', {}, num, ' parts found in this sample'))));
    el.appendChild(h('div.sc-try', {}, h('span.sc-trylabel', {}, 'Find'), PARTS.map(function (x, i) { return btns[i] = h('button.sc-btn', { type: 'button', onclick: function () { auto = false; pick(i); } }, x[1]); })));
    function pick(i) { cur = i; lit = ctx.still ? 1 : 0; typed = 0; ctx.clear('pt'); btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); }); var q = 'select * from parts where item_name like \'' + PARTS[i][1].slice(0, -1).toUpperCase() + '%\''; if (ctx.still) line.textContent = q; else (function type() { typed += 2; line.textContent = q.slice(0, typed); if (typed < q.length) ctx.after(22, type, 'pt'); })(); if (auto && !ctx.still) ctx.after(5200, function () { pick((cur + 1) % PARTS.length); }, 'pt'); ctx.redraw(); }
    ctx.canvas(view, function (g, W, H, t, dt) {
      lit = Math.min(1, lit + dt * 0.7); var cell = W < 640 ? 48 : 64, nx = Math.ceil(W / cell), ny = Math.ceil(H / cell), n = 0, cx = W / 2, cy = H / 2, far = Math.hypot(cx, cy), wave = lit * (far + 160);
      g.strokeStyle = 'rgba(125,205,255,.1)'; g.lineWidth = 1; g.beginPath(); for (var i = 0; i <= nx; i++) { g.moveTo(i * cell, 0); g.lineTo(i * cell, H); } for (i = 0; i <= ny; i++) { g.moveTo(0, i * cell); g.lineTo(W, i * cell); } g.stroke();
      for (var y = 0; y < ny; y++) for (var x = 0; x < nx; x++) {
        var k = Math.abs(Math.sin((x + 1) * 12.9898 + (y + 1) * 78.233) * 43758.5453); k = Math.floor((k - Math.floor(k)) * PARTS.length); var px = (x + 0.5) * cell, py = (y + 0.5) * cell, d = Math.hypot(px - cx, py - cy), on = k === cur && d < wave, edge = Math.max(0, 1 - Math.abs(d - wave) / 90) * (lit < 1 ? 1 : 0);
        if (k === cur) n++;
        if (on) { var gl = g.createRadialGradient(px, py, 2, px, py, cell * 0.75); gl.addColorStop(0, 'rgba(110,215,255,.5)'); gl.addColorStop(1, 'rgba(110,215,255,0)'); g.fillStyle = gl; g.fillRect(px - cell, py - cell, cell * 2, cell * 2); }
        g.strokeStyle = on ? '#f2fcff' : 'rgba(140,208,245,' + (0.3 + edge * 0.6) + ')'; glyph(g, PARTS[k][0], px, py, cell * (on ? 0.72 + Math.sin(t * 2.4 + x + y) * 0.03 : 0.55), on && (PARTS[k][0] === 'gear' || PARTS[k][0] === 'bearing') ? t * 0.8 : on ? Math.sin(t * 1.4 + x) * 0.12 : 0);
      }
      num.textContent = Math.round(n * ease(lit));
    });
    pick(0);
  });

  /* ---- Small moving pictures for the home page ---- */
  var MINI = {
    workbench: function (g, W, H, t) { var p = ease(clamp(((t % 7) < 5 ? (t % 7) - 0.6 : 7 - (t % 7)) / 2, 0, 1)), w = Math.min(W * 0.2, 92); for (var i = 0; i < 10; i++) { var a = i % 2, r = Math.floor(i / 2), q = ease(clamp(p * 1.6 - r * 0.12, 0, 1)), x0 = a ? W * 0.86 : W * 0.14, y0 = H * (0.16 + r * 0.17), x1 = W * 0.5 + (a ? 0.56 : -0.56) * w, y1 = H * (0.14 + r * 0.18), arc = Math.sin(q * Math.PI); slide(g, mix(x0, x1, q), mix(y0, y1, q) + Math.sin(t * 1.4 + i) * 2 * (1 - q), w * (1 + arc * 0.3), a ? ORANGE : TEAL, [0, 1, 3, 4, 6][r], (a ? 0.07 : -0.07) * (1 - q), 0.4 + arc); } },
    golden: function (g, W, H, t) { var L = [[.16, [.14, .32, .5, .68, .86]], [.5, [.2, .4, .6, .8]], [.84, [.28, .72]]], E = [[0, 0, 0], [0, 0, 2], [0, 0, 3], [0, 1, 0], [0, 1, 3], [0, 2, 1], [0, 2, 2], [0, 3, 0], [0, 3, 1], [0, 4, 3], [1, 0, 0], [1, 1, 0], [1, 2, 1], [1, 3, 1]], hot = Math.floor(t / 2.2) % 5, f = (t % 2.2) / 2.2, who = E.filter(function (e) { return !e[0] && e[1] === hot; }).map(function (e) { return e[2]; }); E.forEach(function (e) { var a = [L[e[0]][0] * W, L[e[0]][1][e[1]] * H], b = [L[e[0] + 1][0] * W, L[e[0] + 1][1][e[2]] * H], on = e[0] ? who.indexOf(e[1]) >= 0 : e[1] === hot, m = (a[0] + b[0]) / 2; g.strokeStyle = on ? '#ffd35e' : 'rgba(231,184,75,.28)'; g.lineWidth = on ? 2.6 : 1.2; g.beginPath(); g.moveTo(a[0], a[1]); g.bezierCurveTo(m, a[1], m, b[1], b[0], b[1]); g.stroke(); var q = f * 2.2 - e[0]; if (on && q > 0 && q < 1) { var u = 1 - q, x = u * u * u * a[0] + 3 * u * u * q * m + 3 * u * q * q * m + q * q * q * b[0], y = u * u * u * a[1] + 3 * u * u * q * a[1] + 3 * u * q * q * b[1] + q * q * q * b[1]; g.fillStyle = '#fff6da'; g.beginPath(); g.arc(x, y, 4.5, 0, TAU); g.fill(); } }); L.forEach(function (l, c) { l[1].forEach(function (y, i) { var on = c === 0 ? i === hot : c === 1 ? who.indexOf(i) >= 0 : who.some(function (k) { return (k < 2 ? 0 : 1) === i; }); var x = l[0] * W; y *= H; if (on) { g.fillStyle = 'rgba(255,200,80,.25)'; g.beginPath(); g.arc(x, y, 22, 0, TAU); g.fill(); } g.fillStyle = on ? '#ffd35e' : '#8a6d2a'; g.beginPath(); g.arc(x, y, c === 2 ? 12 : 9, 0, TAU); g.fill(); }); }); },
    doc: function (g, W, H, t) { var pw = Math.min(W * 0.32, H * 0.66), ph = pw * 1.28, x = W * 0.08, y = (H - ph) / 2, f = (t % 5) / 5, by = y + clamp(f * 2.2, 0, 1) * ph, N = [[.55, .5], [.72, .2], [.88, .42], [.86, .74], [.68, .84]]; g.fillStyle = '#eef6f3'; box(g, x, y, pw, ph, 5); g.fill(); g.fillStyle = '#5b6f77'; g.fillRect(x + pw * .1, y + ph * .08, pw * .55, 6); for (var i = 0; i < 5; i++) g.fillRect(x + pw * .1, y + ph * (.62 + i * .065), pw * [.8, .72, .78, .6, .4][i], 3); g.strokeStyle = '#33454d'; glyph(g, 'bearing', x + pw / 2, y + ph * .37, pw * .46); if (f < .5) { var gr = g.createLinearGradient(0, by - 34, 0, by); gr.addColorStop(0, 'rgba(52,211,153,0)'); gr.addColorStop(1, 'rgba(52,211,153,.55)'); g.fillStyle = gr; g.fillRect(x, Math.max(y, by - 34), pw, Math.min(34, by - y)); g.fillStyle = '#34d399'; g.fillRect(x - 6, by - 1.5, pw + 12, 3); } N.forEach(function (n, i) { var a = clamp((f - .2 - i * .09) * 9, 0, 1) * clamp((1 - f) * 12, 0, 1), px = n[0] * W, py = n[1] * H, o = i ? [N[0][0] * W, N[0][1] * H] : [x + pw, py]; g.strokeStyle = 'rgba(52,211,153,' + a + ')'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(o[0], o[1]); g.lineTo(mix(o[0], px, a), mix(o[1], py, a)); g.stroke(); }); N.forEach(function (n, i) { var a = clamp((f - .2 - i * .09) * 9, 0, 1) * clamp((1 - f) * 12, 0, 1), px = n[0] * W, py = n[1] * H; g.fillStyle = '#04150f'; g.strokeStyle = 'rgba(52,211,153,' + (.3 + a * .7) + ')'; g.lineWidth = 2.4; g.beginPath(); g.arc(px, py, i ? 13 : 20, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(52,211,153,' + a + ')'; g.beginPath(); g.arc(px, py, i ? 6 : 10, 0, TAU); g.fill(); }); },
    dag: function (g, W, H, t) { var C = [[.13, [.22, .5, .78]], [.38, [.36, .68]], [.63, [.5]], [.87, [.5]]], E = [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 2, 1], [1, 0, 0], [1, 1, 0], [2, 0, 0]], u = (t % 6.4), bw = Math.min(W * .17, 92), bh = 34; E.forEach(function (e) { var a = C[e[0]], b = C[e[0] + 1], x1 = a[0] * W + bw / 2, y1 = a[1][e[1]] * H, x2 = b[0] * W - bw / 2, y2 = b[1][e[2]] * H, on = u > e[0] + 1, m = (x1 + x2) / 2; g.strokeStyle = on ? '#34d399' : 'rgba(120,160,170,.4)'; g.lineWidth = on ? 2.6 : 1.5; g.beginPath(); g.moveTo(x1, y1); g.bezierCurveTo(m, y1, m, y2, x2, y2); g.stroke(); }); C.forEach(function (c, i) { c[1].forEach(function (y) { var a = clamp((u - i - .1) * 2.4, 0, 1), x = c[0] * W - bw / 2, yy = y * H - bh / 2; g.fillStyle = '#081b22'; box(g, x, yy, bw, bh, 7); g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(28,140,96,.75)'; g.fillRect(x, yy, bw * a, bh); g.restore(); g.strokeStyle = a >= 1 ? '#5eeab2' : 'rgba(120,170,180,.6)'; g.lineWidth = 1.8; box(g, x, yy, bw, bh, 7); g.stroke(); if (a >= 1) { g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + bw / 2 - 7, yy + bh / 2); g.lineTo(x + bw / 2 - 2, yy + bh / 2 + 5); g.lineTo(x + bw / 2 + 8, yy + bh / 2 - 6); g.stroke(); } }); }); },
    pub: function (g, W, H, t) { var cell = 46, nx = Math.ceil(W / cell), ny = Math.ceil(H / cell), cur = Math.floor(t / 2.6) % 7, f = (t % 2.6) / 2.6; for (var y = 0; y < ny; y++) for (var x = 0; x < nx; x++) { var k = (((x + 3) * 7 + (y + 1) * 11 + x * y) >>> 0) % 7, on = k === cur && x / nx < f * 1.7; g.strokeStyle = on ? '#ffffff' : 'rgba(170,224,255,.34)'; glyph(g, PARTS[k][0], (x + .5) * cell, (y + .5) * cell, cell * (on ? .78 : .56), on ? Math.sin(t * 3 + x) * .15 : 0); } }
  };
  /* Loose sheets settle into one page, then trade places as the standard changes. */
  var AK = [['#e58a1f', 2], ['#4d7dff', 6], ['#16a394', 5], ['#e23a63', 3], ['#8b5cf6', 1], ['#101d47', 1]], AKN = [];
  AK.forEach(function (a, r) { for (var c = 0; c < a[1]; c++) AKN.push([a[0], r, c]); });
  MINI.arch = function (g, W, H, t) {
    var u = t % 10, pw = Math.min(W * 0.66, 380), ph = Math.min(H * 0.84, 214), px = (W - pw) / 2, py = (H - ph) / 2, cw = (pw - 26) / 6, ch = (ph - 42) / 3, back = ease(clamp((u - 9) / 1, 0, 1)), full = clamp((u - 2.2) / 0.5, 0, 1) * (1 - back);
    g.shadowColor = 'rgba(190,210,255,' + 0.75 * full + ')'; g.shadowBlur = 34; g.fillStyle = 'rgba(255,255,255,' + mix(0.72, 1, full) + ')'; box(g, px, py, pw, ph, 9); g.fill(); g.shadowBlur = 0;
    g.fillStyle = '#101d47'; box(g, px, py, pw, 24, [9, 9, 0, 0]); g.fill(); [0, 1, 2].forEach(function (i) { var on = i === (u > 6.4 && u < 9 ? 2 : u > 4 && u < 9 ? 1 : 0); g.fillStyle = on ? '#ffd84d' : 'rgba(255,255,255,.4)'; box(g, px + pw - 88 + i * 27, py + 8, 21, 8, 4); g.fill(); });
    AKN.forEach(function (n, i) {
      var spin = function (k, m) { return (k * m) % 18; }, A = i, B = spin(i, 5), C = spin(i, 7), q = ease(clamp((u - 0.3 - (i * 7 % 18) * 0.07) / 0.8, 0, 1)) * (1 - back), b = ease(clamp((u - 4 - i * 0.02) / 0.8, 0, 1)) * (1 - back), c = ease(clamp((u - 6.4 - i * 0.02) / 0.8, 0, 1)) * (1 - back);
      function X(k) { return px + 13 + (k % 6 + 0.5) * cw; } function Y(k) { return py + 33 + (Math.floor(k / 6) + 0.5) * ch; }
      var hx = mix(mix(X(A), X(B), b), X(C), c), hy = mix(mix(Y(A), Y(B), b), Y(C), c), fx = W * (0.04 + 0.92 * ((i + 0.5) / 18)), fy = H * (0.12 + 0.76 * ((i * 0.618034 + 0.2) % 1)) + Math.sin(t * 1.4 + i) * 5, x = mix(fx, hx, q), y = mix(fy, hy, q), w = cw - 7, hh = ch - 7;
      g.save(); g.translate(x, y); g.rotate((1 - q) * (((i * 0.618034) % 1) - 0.5) * 0.9); g.fillStyle = n[0]; box(g, -w / 2, -hh / 2, w, hh, 5); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); var z = Math.min(w, hh) * 0.27;
      if (i % 4 === 0) { g.rect(-z * 0.5, -z, z, z * 0.6); g.moveTo(0, -z * 0.4); g.lineTo(0, z * 0.2); g.moveTo(-z, z); g.lineTo(-z, z * 0.2); g.lineTo(z, z * 0.2); g.lineTo(z, z); } else if (i % 4 === 1) { g.moveTo(-z, -z * 0.8); g.lineTo(z * 0.2, -z * 0.8); g.moveTo(-z * 0.4, 0); g.lineTo(z * 0.7, 0); g.moveTo(z * 0.1, z * 0.8); g.lineTo(z, z * 0.8); } else if (i % 4 === 2) { g.rect(-z, -z, z * 2, z * 2); g.moveTo(-z, 0); g.lineTo(z, 0); g.moveTo(0, -z); g.lineTo(0, z); } else { g.arc(-z * 0.8, 0, z * 0.4, 0, TAU); g.moveTo(-z * 0.4, 0); g.lineTo(z * 0.5, 0); g.moveTo(z * 1.3, 0); g.arc(z * 0.9, 0, z * 0.4, 0, TAU); }
      g.stroke(); g.restore();
    });
  };
  var gillPage = null, gillReady = null;
  MINI.gill = function (g, W, H, t) {
    if (!gillPage) { gillPage = new Image(); gillPage.onload = function () { if (gillReady) gillReady(); }; gillPage.src = 'assets/images/work/gill-page.webp'; }
    var u = t % 9, z = ease(clamp((u - 0.6) / 1.8, 0, 1)) * (1 - ease(clamp((u - 7.6) / 1.2, 0, 1))), k = mix(W / 1280, W / 700, z) * 1.02, x = mix(0, 20, z), y = mix(120, 400 - H / k / 2, z);
    if (!gillPage.complete || !gillPage.naturalWidth) return;
    g.fillStyle = '#ecd9ab'; g.fillRect(0, 0, W, H); g.save(); g.scale(k, k); g.translate(-x, -y); g.globalCompositeOperation = 'multiply'; g.drawImage(gillPage, 0, 0, 1280, 920);
    [[274, 353, 364], [54, 379, 584], [54, 404, 584], [54, 430, 36]].forEach(function (m, i) { var p = clamp((u - 2.4 - i * 0.45) / 0.45, 0, 1) * (1 - clamp((u - 7.6) / 0.6, 0, 1)); g.fillStyle = 'rgba(255,186,0,.85)'; g.fillRect(m[0], m[1], m[2] * p, 26); }); g.restore();
  };
  /* Three pictures for the About page */
  function dot(g, x, y, r, c, glow) { if (glow) { g.shadowColor = c; g.shadowBlur = glow; } g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.shadowBlur = 0; }
  function say(g, s, x, y, c, al) { g.font = '600 16px ' + SANS; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); }
  function there(t, d) { var p = (t % d) / d * 2; return p < 1 ? p : 2 - p; }
  MINI.speed = function (g, W, H, t) {
    [['On site', 0.32, 0.55, '#22d3ee'], ['Distant data center', 0.74, 4.4, '#8fa1ac']].forEach(function (r, i) {
      var y = H * r[1], a = 34, b = i ? W - 34 : W * 0.36, p = there(t, r[2]), n = Math.floor((t % 8.8) / r[2]); say(g, r[0], a - 10, y - 34, i ? '#c3d2da' : '#8ff0ff');
      g.strokeStyle = i ? 'rgba(143,161,172,.5)' : 'rgba(34,211,238,.6)'; g.lineWidth = 3; g.setLineDash(i ? [3, 8] : []); g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.stroke(); g.setLineDash([]);
      dot(g, a, y, 9, i ? '#8fa1ac' : '#22d3ee'); g.fillStyle = '#0a2233'; g.strokeStyle = r[3]; g.lineWidth = 3; box(g, b - 11, y - 11, 22, 22, 5); g.fill(); g.stroke(); dot(g, mix(a, b, p), y, 7, '#ffffff', 16);
      for (var k = 0; k < Math.min(n, 16); k++) { g.fillStyle = r[3]; g.fillRect(a - 8 + k * 15, y + 24, 9, 9); }
    });
  };
  MINI.keep = function (g, W, H, t) {
    var cx = W / 2, cy = H / 2, R = Math.min(W * 0.36, H * 0.4), i; g.fillStyle = 'rgba(34,211,238,.09)'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(34,211,238,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
    for (i = 0; i < 16; i++) {
      var a = i * 2.4, sp = 0.5 + (i % 5) * 0.13, q = there(t * sp + i * 0.7, 2) * 2 - 1, side = Math.sin(i * 5.1) * R * 0.5, lim = Math.sqrt(Math.max(0, (R - 10) * (R - 10) - side * side)), x = q * lim, ca = Math.cos(a), sa = Math.sin(a), X = cx + x * ca - side * sa, Y = cy + x * sa + side * ca;
      if (Math.abs(q) > 0.9) { var an = Math.atan2(Y - cy, X - cx); g.strokeStyle = '#8ff0ff'; g.lineWidth = 60 * (Math.abs(q) - 0.9); g.beginPath(); g.arc(cx, cy, R, an - 0.22, an + 0.22); g.stroke(); }
      dot(g, X, Y, 4.5, i % 3 ? '#22d3ee' : '#ffffff', 10);
    }
  };
  MINI.cost = function (g, W, H, t) {
    var mx = W * 0.56, cy = H / 2, i; g.lineWidth = 3;
    for (i = 0; i < 42; i++) { var s = (t * 0.22 + i * 0.6180339) % 1, y0 = H * (0.12 + ((i * 7) % 19) / 25), x = mix(-10, mx - 24, s), y = mix(y0, cy + (y0 - cy) * 0.25, s * s); dot(g, x, y, 3.6, 'rgba(143,200,222,' + (0.35 + 0.5 * s) + ')'); }
    for (i = 0; i < 3; i++) { var u = (t * 0.22 + i / 3) % 1; dot(g, mix(mx + 24, W - 48, u), cy, 6, '#ffffff', 16); }
    g.strokeStyle = '#22d3ee'; g.fillStyle = '#0a2a3c'; box(g, mx - 26, cy - 46, 52, 92, 10); g.fill(); g.stroke(); for (i = 0; i < 3; i++) dot(g, mx, cy - 24 + i * 24, 5, Math.sin(t * 5 + i * 2) > 0 ? '#5eeab2' : '#1c5a6e');
    g.strokeStyle = '#b7c6cf'; g.beginPath(); g.arc(W - 38, cy + 4, 13, Math.PI * 0.5, Math.PI * 1.5); g.arc(W - 30, cy - 9, 13, Math.PI, TAU); g.arc(W - 16, cy + 3, 14, Math.PI * 1.5, Math.PI * 0.5); g.closePath(); g.fillStyle = '#0a2233'; g.fill(); g.stroke();
  };
  S.add('mini', function (el, ctx) {
    var kind = el.getAttribute('data-kind'), hold = { workbench: 4, golden: 1.6, doc: 3.9, dag: 5, pub: 2, gill: 6, arch: 3.4, speed: 8.2, keep: 1, cost: 2 }[kind];
    el.setAttribute('aria-hidden', 'true');
    ctx.canvas(el, function (g, W, H, t, dt) { MINI[kind](g, W, H, dt || t ? t : hold); });
    if (kind === 'gill') gillReady = function () { ctx.redraw(); };
  });
})(window.Scenes);
