/* Invincible Agent and Cortex examples: ask a question, trace the answer back,
   and watch the access gate. Program figures are sample data. */
(function (S) {
  'use strict';
  var h = S.h, clamp = S.clamp, ease = S.ease, MONO = '"JetBrains Mono", monospace';
  var I = {
    brain: 'M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V6a2 2 0 0 0-3-2zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1',
    ok: 'M5 12.5l4.5 4.5L19 7.5', no: 'M7 7l10 10M17 7L7 17', doc: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0', back: 'M4 12a8 8 0 1 1 2.5 5.8M4 12V7M4 12h5'
  };
  function head(extra) {
    return h('div.cx-bar', { 'aria-hidden': 'true' }, h('span.cx-brain', {}, S.icon(I.brain, 24)), h('div', {}, h('b.cx-name', {}, 'THE CORTEX'), h('small', {}, 'AGENT MESH INTERFACE')), h('span.sc-gap'), extra, h('span.cx-pill', {}, h('i.dot'), 'MESH ONLINE'));
  }

  /* ---- Ask a question, get the card that fits it ---- */
  var ASK = [
    { q: 'Are we spending faster than planned?', card: 'burn', say: ['Yes. ', '1.41 M', ' a month against a plan of ', '1.15 M', '.'], subj: [['Program', .95], ['Funding line', .20], ['Performance measure', .10]], act: [['Burn rate', .86], ['Final cost', .64], ['Program brief', .50], ['Variance analysis', .42]], src: ['Monthly spend report', 'Program baseline'] },
    { q: 'Where are we short on money?', card: 'grid', say: ['', '11 of 18', ' funding periods are short.'], subj: [['Funding line', .93], ['Program', .41], ['Contract', .12]], act: [['Funding shortfall', .91], ['Funding status', .66], ['Burn rate', .38], ['Program brief', .29]], src: ['Funding ledger', 'Spend plan by period'] },
    { q: 'What is behind the overrun?', card: 'bars', say: ['', 'Integration and test', ' accounts for nearly all of it.'], subj: [['Program', .94], ['Work package', .47], ['Supplier', .15]], act: [['Variance drivers', .89], ['Variance analysis', .71], ['Burn rate', .33], ['Program brief', .26]], src: ['Cost report', 'Work breakdown'] },
    { q: 'Can we accept the late test stand?', card: 'task', say: ['That one is ', 'yours to decide', '. The agent will not.'], subj: [['Risk', .92], ['Schedule', .52], ['Supplier', .21]], act: [['Risk acceptance', .90], ['Schedule impact', .58], ['Risk summary', .44], ['Program brief', .18]], src: ['Risk register', 'Test schedule'] }
  ];
  var STAGES = ['Understanding your question', 'Locating the subject', 'Choosing how to answer', 'Retrieving evidence', 'Composing the answer'];

  S.add('ask', function (el, ctx) {
    var at = 0, auto = true, tab = 'answer', chart = null, say = h('p.sr', { role: 'status' });
    var list = h('div.cx-asks', { role: 'group', 'aria-label': 'Questions to try' }), qs = ASK.map(function (a, i) {
      var b = h('button.cx-ask', { type: 'button', onclick: function () { auto = false; ask(i, true); } }, h('i'), h('span', {}, a.q)); list.appendChild(b); return b;
    });
    var qline = h('div.cx-q', { 'aria-hidden': 'true' }), cap = h('div.cx-cap', { 'aria-hidden': 'true' }), capText = h('span'), capTime = h('em'), pips = STAGES.map(function () { return h('i'); });
    cap.appendChild(h('span.cx-pips', {}, pips)); cap.appendChild(capText); cap.appendChild(capTime);
    var tA = h('button.cx-tab', { type: 'button', 'aria-pressed': 'true', onclick: function () { auto = false; ctx.clear('auto'); show('answer'); } }, 'Answer'), tM = h('button.cx-tab', { type: 'button', 'aria-pressed': 'false', onclick: function () { auto = false; ctx.clear('auto'); show('map'); } }, 'Decision map');
    var answer = h('div.cx-answer'), map = h('div.cx-map'), stage = h('div.cx-stage', {}, cap, answer, map), read = h('div.cx-read'), srcs = h('div.cx-srcs');
    el.appendChild(h('div.sc-frame.cx', {}, head(h('span.cx-tasks', {}, 'TASKS ', h('b', {}, '1'))), h('div.cx-main', {},
      h('div.cx-left', {}, h('span.cx-capn', {}, 'ASK ONE'), list),
      h('div.cx-mid', {}, h('div.cx-top', {}, qline, h('div.cx-tabs', {}, tA, tM)), stage),
      h('div.cx-right', {}, h('span.cx-capn', {}, 'HOW THIS WAS READ'), read, h('span.cx-capn', {}, 'SOURCES'), srcs))));
    el.appendChild(say);
    var wires = ctx.wires(map), t0 = 0, running = false;

    function show(which) { tab = which; stage.classList.toggle('map', which === 'map'); tA.setAttribute('aria-pressed', which === 'answer'); tM.setAttribute('aria-pressed', which === 'map'); if (which === 'map') wires.layout(); }
    function bar(label, pair) { var i = h('i'); var r = h('div.cx-conf', {}, h('small', {}, label), h('b', {}, pair[0]), h('span', {}, i), h('em', {}, Math.round(pair[1] * 100) + '%')); ctx.after(40, function () { i.style.width = pair[1] * 100 + '%'; }, 'run'); return r; }
    function ask(i, hand) {
      var a = ASK[i], n = 0; at = i; ctx.clear('run'); ctx.clear('auto'); show('answer'); if (chart) { chart.stop(); chart = null; }
      qs.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      answer.textContent = ''; read.textContent = ''; srcs.textContent = ''; qline.textContent = ''; drawMap(a);
      cap.classList.add('on'); stage.classList.add('busy'); running = true; t0 = ctx.t;
      if (ctx.still) qline.textContent = a.q; else (function type() { qline.textContent = a.q.slice(0, ++n); if (n < a.q.length) ctx.after(18, type, 'run'); })();
      var each = 720;
      STAGES.forEach(function (s, k) {
        ctx.after(300 + k * each, function () {
          capText.textContent = s; pips.forEach(function (p, j) { p.className = j < k ? 'done' : j === k ? 'now' : ''; });
          if (k === 1) read.appendChild(bar('Subject', a.subj[0]));
          if (k === 2) read.appendChild(bar('Action', a.act[0]));
          if (k === 3) a.src.forEach(function (x, j) { srcs.appendChild(h('div.cx-src', { style: 'animation-delay:' + j * 0.18 + 's' }, S.icon(I.doc, 18), h('span', {}, x), h('u', {}, S.icon(I.ok, 15)))); });
        }, 'run');
      });
      ctx.after(300 + STAGES.length * each, function () {
        running = false; cap.classList.remove('on'); stage.classList.remove('busy');
        answer.appendChild(h('p.cx-say', {}, a.say.map(function (x, k) { return k % 2 ? h('mark', {}, x) : x; }))); answer.appendChild(CARDS[a.card](ctx, function (c) { chart = c; }));
        if (hand) say.textContent = a.say.join('');
      }, 'run');
      if (auto && !ctx.still) {
        ctx.after(9800, function () { show('map'); }, 'auto');
        ctx.after(14800, function () { ask((at + 1) % ASK.length); }, 'auto');
      }
    }
    function drawMap(a) {
      wires.reset(); Array.prototype.slice.call(map.children, 1).forEach(function (x) { map.removeChild(x); });
      var q = h('div.cx-node.cx-you', {}, S.icon(I.user, 22)), col = function (cap, rows) { return h('div.cx-col', {}, h('span.cx-capn', {}, cap), rows.map(function (r) { return r.el; })); };
      function nodes(l) { return l.map(function (x, k) { return { el: h('div.cx-node' + (k ? '' : '.win'), {}, h('span', {}, x[0]), h('b', {}, x[1].toFixed(2))) }; }); }
      var A = nodes(a.subj), B = nodes(a.act);
      map.appendChild(q); map.appendChild(col('WHAT IT IS ABOUT', A)); map.appendChild(col('WHAT TO DO', B));
      A.forEach(function (x, k) { wires.add(q, x.el, { way: 'h' }).set('on', !k); }); B.forEach(function (x, k) { wires.add(A[0].el, x.el, { way: 'h' }).set('on', !k); }); wires.layout();
    }
    ctx.loop(function (t) { if (running) capTime.textContent = (t - t0).toFixed(1) + ' s'; });
    if (ctx.still) { auto = false; ask(0); return; }
    drawMap(ASK[0]); qs[0].setAttribute('aria-pressed', 'true'); ctx.onSeen(function () { if (auto) ask(0); });
  });

  var CARDS = {
    burn: function (ctx, keep) {
      var V = [1.01, 1.01, 1.26, 1.36, 1.41, 1.41], plan = 1.15, p = ctx.still ? 1 : 0, over = -1;
      var plot = h('div.cx-plot', { role: 'img', 'aria-label': 'Monthly spending over six periods: 1.01, 1.01, 1.26, 1.36, 1.41 and 1.41 million, against a plan of 1.15 million.' }), card = h('div.cx-card', {}, h('div.cx-cardhead', {}, h('b', {}, 'Burn rate'), h('span.key.act', {}, 'Actual'), h('span.key.goal', {}, 'Plan')), plot);
      plot.addEventListener('pointermove', function (e) { var b = plot.getBoundingClientRect(); over = clamp(Math.round((e.clientX - b.left - 46) / (b.width - 76) * 5), 0, 5); ctx.redraw(); }); plot.addEventListener('pointerleave', function () { over = -1; ctx.redraw(); });
      keep(ctx.canvas(plot, function (g, W, H, t, dt) {
        p = Math.min(1, p + dt * 0.62); var q = ease(p), x0 = 46, x1 = W - 30, y0 = H - 34, y1 = 26, X = function (i) { return x0 + (x1 - x0) * i / 5; }, Y = function (v) { return y0 - (v - 0.9) / 0.6 * (y0 - y1); }, i, k;
        g.font = '500 13px ' + MONO; g.textBaseline = 'middle'; g.lineWidth = 1; g.textAlign = 'right';
        [0.9, 1.1, 1.3, 1.5].forEach(function (v) { g.strokeStyle = 'rgba(0,212,255,.12)'; g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(x1, Y(v)); g.stroke(); g.fillStyle = '#8fb0c4'; g.fillText(v.toFixed(1), x0 - 10, Y(v)); });
        g.textAlign = 'center'; for (i = 0; i < 6; i++) g.fillText('P' + (i + 1), X(i), H - 14);
        var end = q * 5, pts = []; for (i = 0; i <= Math.floor(end); i++) pts.push([X(i), Y(V[i])]); k = Math.floor(end); if (k < 5) { var f = end - k; pts.push([X(end), Y(V[k] + (V[k + 1] - V[k]) * f)]); }
        g.beginPath(); pts.forEach(function (a, i) { if (i) g.lineTo(a[0], a[1]); else g.moveTo(a[0], a[1]); }); var last = pts[pts.length - 1];
        g.save(); g.lineTo(last[0], y0); g.lineTo(x0, y0); g.closePath(); var gr = g.createLinearGradient(0, y1, 0, y0); gr.addColorStop(0, 'rgba(236,72,153,.5)'); gr.addColorStop(0.55, 'rgba(0,212,255,.22)'); gr.addColorStop(1, 'rgba(0,212,255,0)'); g.fillStyle = gr; g.fill(); g.restore();
        var st = g.createLinearGradient(0, Y(1.36), 0, Y(1.06)); st.addColorStop(0, '#ff6fb5'); st.addColorStop(1, '#00d4ff');
        [[13, 0.14], [6, 0.3], [3, 1]].forEach(function (w) { g.beginPath(); pts.forEach(function (a, i) { if (i) g.lineTo(a[0], a[1]); else g.moveTo(a[0], a[1]); }); g.globalAlpha = w[1]; g.lineWidth = w[0]; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = st; g.stroke(); }); g.globalAlpha = 1;
        g.setLineDash([7, 7]); g.lineWidth = 2; g.strokeStyle = '#c9d9e6'; g.beginPath(); g.moveTo(x0, Y(plan)); g.lineTo(x0 + (x1 - x0) * Math.min(1, q * 1.6), Y(plan)); g.stroke(); g.setLineDash([]);
        for (i = 0; i <= Math.floor(end); i++) { g.fillStyle = '#04101f'; g.beginPath(); g.arc(X(i), Y(V[i]), 5.5, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = V[i] > plan ? '#ff6fb5' : '#00d4ff'; g.stroke(); }
        g.strokeStyle = 'rgba(255,111,181,' + (0.7 - (t % 1.4) / 2) + ')'; g.beginPath(); g.arc(last[0], last[1], 7 + (t % 1.4) * 14, 0, 7); g.stroke();
        var hot = over >= 0 ? over : p >= 1 ? 5 : -1; if (hot >= 0) { var tx = V[hot].toFixed(2) + ' M', hx = clamp(X(hot), x0 + 38, W - 40), hy = Y(V[hot]) - 26; g.fillStyle = '#ff6fb5'; g.beginPath(); if (g.roundRect) g.roundRect(hx - 36, hy - 14, 72, 27, 7); else g.rect(hx - 36, hy - 14, 72, 27); g.fill(); g.fillStyle = '#1d0412'; g.font = '700 14px ' + MONO; g.fillText(tx, hx, hy); }
      }));
      return card;
    },
    grid: function () {
      var ROWS = [['Operations', [1, 1, 1, 1, 1, 1], 1, 'soft'], ['Procurement', [.5, 1, 1.5, 2, 2.5, 3], 3], ['Research and test', [2, 3, 4, 5, 6, 7], 8]], n = 0;
      return h('div.cx-card', {}, h('div.cx-cardhead', {}, h('b', {}, 'Funding by period'), h('span.key.short', {}, 'Short'), h('span.key.soft', {}, 'Not firm'), h('span.key.firm', {}, 'Funded')), h('div.cx-grid', {}, ROWS.map(function (r) {
        return h('div.cx-gridrow', {}, h('span', {}, r[0]), r[1].map(function (v) { var kind = v < r[2] ? 'short' : r[3] || 'firm'; return h('div.cx-cell.' + kind, { style: 'animation-delay:' + (n++ * 0.05).toFixed(2) + 's' }, h('i', { style: 'height:' + v / r[2] * 100 + '%;animation-delay:' + (n * 0.05 + 0.2).toFixed(2) + 's' }), h('b', {}, v < 1 ? v * 1000 + 'K' : v + 'M'), h('small', {}, 'of ' + r[2] + 'M')); }));
      })));
    },
    bars: function () {
      var B = [['Integration and test', -1100, '−1.1 M'], ['Logistics support', -150, '−150 K'], ['Systems engineering', 120, '+120 K']];
      return h('div.cx-card', {}, h('div.cx-cardhead', {}, h('b', {}, 'What drove the variance'), h('span.key.short', {}, 'Over'), h('span.key.firm', {}, 'Under')), h('div.cx-bars', {}, B.map(function (b, i) {
        return h('div.cx-barrow', {}, h('span', {}, b[0]), h('div', {}, h('i' + (b[1] < 0 ? '.over' : '.under'), { style: 'width:' + Math.abs(b[1]) / 11 + '%;animation-delay:' + i * 0.16 + 's' })), h('b', {}, b[2]));
      })));
    },
    task: function (ctx) {
      var trail = h('div.cx-trail', {}, h('span.done', {}, 'Raised'), h('i'), h('span.now', {}, 'Your decision'), h('i'), h('span', {}, 'Recorded')), out = h('p.cx-wait', {}, h('i.dot'), 'Waiting for a person'), acts = h('div.cx-acts');
      [['Accept', 'ok', 'Accepted'], ['Reject', 'no', 'Rejected'], ['Send back', 'back', 'Sent back']].forEach(function (b) {
        acts.appendChild(h('button.cx-act.' + b[1], { type: 'button', onclick: function () {
          Array.prototype.forEach.call(acts.children, function (x) { x.setAttribute('aria-pressed', x === this ? 'true' : 'false'); }, this);
          trail.className = 'cx-trail end'; out.textContent = ''; out.appendChild(h('b', {}, b[2])); out.appendChild(document.createTextNode(' by you at ' + S.clock() + '. Kept with the reason and the evidence.')); out.className = 'cx-wait done'; ctx.clear('auto');
        } }, S.icon(I[b[1]], 22), b[0]));
      });
      return h('div.cx-card.cx-taskcard', {}, h('div.cx-cardhead', {}, h('b', {}, 'Test stand arrives six weeks late'), h('span.cx-risk', {}, 'RISK: HIGH')), trail, acts, out);
    }
  };

  /* ---- Trace an answer back to where it came from ---- */
  S.add('trace', function (el, ctx) {
    var auto = true, picked = -1, say = h('p.sr', { role: 'status' }), host = h('div.tc'), W = ctx.wires(host);
    var SRC = [
      { n: 'Monthly spend report', k: 'page 4', q: ['Period 6 actual: ', '1.41 M'], ok: true }, { n: 'Program baseline', k: 'section 2', q: ['Planned rate: ', '1.15 M', ' a month'], ok: true },
      { n: 'Spend by period', k: 'row 3', q: ['Period 3: ', '1.26 M'], ok: true }, { n: 'Contractor rates', k: 'restricted', q: ['████ ██ ██████'], ok: false }];
    var w1 = h('mark', {}, 'we'), w2 = h('mark', {}, 'spending faster than planned'), q = h('div.tc-card.tc-q', {}, h('span.tc-who', {}, S.icon(I.user, 18), 'Program analyst'), h('p', {}, 'Are ', w1, ' ', w2, '?'));
    function got(cap, name, score, not) { var i = h('i', { style: 'width:' + score * 100 + '%' }); return h('div.tc-card.tc-got', {}, h('small', {}, cap), h('b', {}, name), h('span.tc-score', {}, i), h('em', {}, score.toFixed(2)), h('p', {}, 'over ' + not)); }
    var subj = got('Subject', 'Program', .95, 'Funding line 0.20'), act = got('Action', 'Burn rate', .86, 'Final cost 0.64');
    SRC.forEach(function (s) {
      s.el = h('div.tc-card.tc-src' + (s.ok ? '' : '.no'), {}, h('small', {}, S.icon(I.doc, 16), s.n, h('em', {}, s.k)), h('p', {}, s.q.map(function (x, k) { return k % 2 ? h('mark', {}, x) : x; })));
      s.gate = h('div.tc-gate' + (s.ok ? '' : '.no'), {}, S.icon(s.ok ? I.ok : I.no, 18));
    });
    var nums = [['1.41 M', 0], ['1.15 M', 1], ['period 3', 2]].map(function (x, i) { return h('button.tc-num', { type: 'button', 'aria-pressed': 'false', onclick: function () { auto = false; ctx.clear('auto'); pick(picked === i ? -1 : i, true); } }, x[0]); });
    var ans = h('div.tc-card.tc-ans', {}, h('small', {}, 'Answer'), h('p', {}, 'Yes. Spending is ', nums[0], ' a month against a plan of ', nums[1], '. It first went over in ', nums[2], '.'), h('span.tc-hint', {}, 'Choose a number to see where it came from'));
    var refused = h('div.tc-refused', {}, h('b', {}, 'Refused'), 'Not cleared for this reader. The model never saw it.');
    host.appendChild(h('div.tc-col', {}, h('span.cx-capn', {}, 'QUESTION'), q)); host.appendChild(h('div.tc-col', {}, h('span.cx-capn', {}, 'UNDERSTOOD AS'), subj, act));
    host.appendChild(h('div.tc-col.tc-srccol', {}, h('div.tc-two', {}, h('span.cx-capn', {}, 'SOURCES'), h('span.cx-capn', {}, 'ACCESS')), SRC.map(function (s) { return h('div.tc-two', {}, s.el, s.gate); })));
    host.appendChild(h('div.tc-col.tc-last', {}, h('span.cx-capn', {}, 'ANSWER'), ans, refused));
    var KEEP = ['The question', 'Who asked', 'How it was routed', 'Agent and version', 'Every quote', 'Access decisions'].map(function (x) { return h('li', {}, S.icon(I.ok, 16), x); });
    el.appendChild(h('div.sc-frame.cx', {}, head(), host, h('div.tc-saved', {}, h('b', {}, 'Saved with every answer'), h('ul', {}, KEEP)))); el.appendChild(say);
    var wq = [W.add(q, subj), W.add(q, act)], wa = [], wg = [], wo = [];
    SRC.forEach(function (s, i) { wa.push(W.add(act, s.el)); wg.push(W.add(s.el, s.gate, { way: 'h', kind: s.ok ? '' : 'refuse' })); if (s.ok) wo.push(W.add(s.gate, i < 3 ? nums[i] : ans, { kind: 'out' })); });
    W.layout();
    function lit(list, on) { list.forEach(function (x) { if (x.set) x.set('on', on); else x.classList.toggle('lit', on); }); }
    function everything(on) { lit(wq.concat(wa, wo, [q, subj, act, ans]), on); lit(SRC.map(function (s) { return s.el; }).concat(SRC.map(function (s) { return s.gate; })), on); wg.forEach(function (x, i) { x.set(SRC[i].ok ? 'on' : 'bad', on); }); refused.classList.toggle('lit', on); }
    function pick(i, hand) {
      picked = i; host.classList.toggle('one', i >= 0); nums.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      if (i < 0) { everything(true); return; }
      everything(false); lit([q, subj, act, ans, SRC[i].el, SRC[i].gate, wq[0], wq[1], wa[i], wg[i], wo[i]], true);
      if (hand) say.textContent = nums[i].textContent + ' came from ' + SRC[i].n + ', ' + SRC[i].k + '. The reader was cleared to see it.';
    }
    if (ctx.still) { everything(true); KEEP.forEach(function (x) { x.classList.add('lit'); }); pick(0); return; }
    /* First run: the question travels forward. Then each number is traced back. */
    ctx.onSeen(function () {
      var T = function (ms, f) { ctx.after(ms, function () { if (auto) f(); }, 'auto'); };
      host.classList.add('wait'); T(200, function () { lit([q], true); KEEP[0].classList.add('lit'); KEEP[1].classList.add('lit'); }); T(1000, function () { lit(wq, true); }); T(1500, function () { lit([subj, act], true); KEEP[2].classList.add('lit'); KEEP[3].classList.add('lit'); });
      SRC.forEach(function (s, i) { T(2300 + i * 260, function () { lit([wa[i]], true); }); T(2700 + i * 260, function () { lit([s.el], true); }); T(4000 + i * 420, function () { wg[i].set(s.ok ? 'on' : 'bad'); lit([s.gate], true); if (!s.ok) refused.classList.add('lit'); }); });
      T(3600, function () { KEEP[4].classList.add('lit'); }); T(5400, function () { KEEP[5].classList.add('lit'); }); T(6000, function () { lit(wo.concat([ans]), true); }); T(6300, function () { host.classList.remove('wait'); });
      (function round(at) { [0, 1, 2, -1].forEach(function (k, j) { T(at + j * 3400, function () { pick(k); }); }); T(at + 4 * 3400, function () { round(0); }); })(8600);
    });
    host.addEventListener('click', function () { host.classList.remove('wait'); KEEP.forEach(function (x) { x.classList.add('lit'); }); });
  });

  /* ---- The gate: what one person may see is all the model gets ---- */
  S.add('gate', function (el, ctx) {
    var KINDS = [['Budget', [0, 212, 255]], ['Schedule', [94, 234, 212]], ['Contract', [168, 85, 247]], ['Personnel', [251, 191, 36]]];
    var WHO = [['Program analyst', [1, 1, 0, 0]], ['Contract officer', [1, 1, 1, 0]], ['New contractor', [0, 1, 0, 0]]], who = 0, tiles = [], bits = [], next = 0, count = { f: 0, a: 0, s: 0 }, n = 0, pulse = 0, say = h('p.sr', { role: 'status' });
    var F = h('b', {}, '0'), A = h('b', {}, '0'), B = h('b', {}, '0'), btns = [];
    var view = h('div.gt-view', { role: 'img', 'aria-label': 'Documents fly toward a glowing gate. Those the person asking may see pass through to the model. The rest are stopped at the gate.' });
    el.appendChild(h('div.sc-frame.cx', {}, head(), view, h('div.gt-stats', { 'aria-hidden': 'true' }, h('span', {}, F, 'found'), h('span.stop', {}, B, 'stopped at the gate'), h('span.pass', {}, A, 'reached the model'))));
    el.appendChild(h('div.sc-try', {}, h('span.sc-trylabel', {}, 'Who is asking?'), WHO.map(function (w, i) { return btns[i] = h('button.sc-btn', { type: 'button', onclick: function () { pick(i, true); } }, w[0]); }))); el.appendChild(say);
    function pick(i, hand) { who = i; btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); }); count = { f: 0, a: 0, s: 0 }; tiles.forEach(function (x) { count.f++; if (x.met) x.ok = x.ok && w(x.k); }); if (ctx.still) still(); if (hand) say.textContent = WHO[i][0] + ' may see: ' + KINDS.filter(function (k, j) { return WHO[i][1][j]; }).map(function (k) { return k[0].toLowerCase(); }).join(', ') + '.'; paint(); ctx.redraw(); }
    function w(k) { return WHO[who][1][k]; }
    function paint() { F.textContent = count.f; A.textContent = count.a; B.textContent = count.s; }
    function still() { tiles = []; for (var i = 0; i < 12; i++) { var k = i % 4, ok = WHO[who][1][k]; if (i > 7 && !ok) continue; tiles.push({ k: k, x: i < 8 ? i / 8 * 0.42 : 0.6 + (i - 8) * 0.06, lane: (i * 3) % 5, ok: ok, s: i }); } count.f = 24; count.a = 6 * WHO[who][1].reduce(function (a, b) { return a + b; }, 0); count.s = 24 - count.a; }
    function col(c, a) { return 'rgba(' + c.join(',') + ',' + a + ')'; }
    ctx.canvas(view, function (g, W, H, t, dt) {
      var small = W < 620, gx = W * 0.52, mx = W * 0.86, my = H * 0.5, i, tw = small ? 44 : 84, th = small ? 54 : 100;
      /* lanes converge on the model */
      function at(tl) { var x = tl.x * W * 1.02 - tw * 0.5, spread = (tl.lane - 2) * H * 0.175, y = my + spread; if (x > gx) { var p = ease((x - gx) / (mx - gx)); y = my + spread * (1 - p); } return [x, y + Math.sin(t * 1.6 + tl.s) * 5, x > gx ? 1 - 0.65 * ease((x - gx) / (mx - gx)) : 1]; }
      var bg = g.createRadialGradient(mx, my, 10, mx, my, W * 0.5); bg.addColorStop(0, 'rgba(0,140,190,.36)'); bg.addColorStop(1, 'rgba(2,6,23,0)'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.lineWidth = 1; for (i = 0; i < 5; i++) { g.strokeStyle = 'rgba(0,212,255,.13)'; g.beginPath(); for (var u = 0; u <= 1; u += 0.04) { var q = at({ x: u * 0.86, lane: i, s: 0 }), yy = q[1] - Math.sin(t * 1.6) * 5; if (u) g.lineTo(q[0], yy); else g.moveTo(q[0], yy); } g.stroke(); }
      if (dt) { next -= dt; if (next <= 0) { next = small ? 0.62 : 0.44; n++; var k = [0, 2, 1, 3, 0, 1, 2, 0, 3, 1][n % 10]; tiles.push({ k: k, x: 0, lane: (n * 2) % 5, s: n }); } }
      /* model */
      pulse = Math.max(0, pulse - dt * 1.6); var R = Math.min(W * 0.1, H * 0.2) * (1 + pulse * 0.06); g.globalCompositeOperation = 'lighter';
      var mg = g.createRadialGradient(mx, my, 0, mx, my, R * 1.7); mg.addColorStop(0, 'rgba(190,245,255,' + (0.5 + pulse * 0.4) + ')'); mg.addColorStop(0.35, 'rgba(0,212,255,.34)'); mg.addColorStop(1, 'rgba(0,212,255,0)'); g.fillStyle = mg; g.fillRect(mx - R * 2, my - R * 2, R * 4, R * 4);
      for (i = 0; i < 6; i++) { g.strokeStyle = 'rgba(94,231,255,' + (0.2 + 0.09 * i) + ')'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(mx, my, R, R * Math.abs(Math.cos(t * 0.5 + i * Math.PI / 6)) + 1, i * 0.52 + t * 0.1, 0, 7); g.stroke(); }
      for (i = 0; i < 40; i++) { var a1 = i * 2.399 + t * 0.3, r1 = R * (0.3 + (i % 7) / 9); g.fillStyle = 'rgba(200,248,255,' + (0.4 + 0.4 * Math.sin(t * 3 + i)) + ')'; g.beginPath(); g.arc(mx + Math.cos(a1) * r1, my + Math.sin(a1) * r1 * 0.9, 1.7, 0, 7); g.fill(); }
      /* gate */
      var gw = small ? 9 : 14, gg = g.createLinearGradient(gx - 60, 0, gx + 60, 0); gg.addColorStop(0, 'rgba(0,212,255,0)'); gg.addColorStop(0.5, 'rgba(0,212,255,.42)'); gg.addColorStop(1, 'rgba(0,212,255,0)'); g.fillStyle = gg; g.fillRect(gx - 60, 0, 120, H);
      g.fillStyle = 'rgba(160,240,255,.85)'; g.fillRect(gx - 1.5, 0, 3, H); g.strokeStyle = 'rgba(0,212,255,.55)'; g.lineWidth = 1.2; g.beginPath(); for (i = -1; i < H / 26 + 1; i++) { var hy = i * 26 + (t * 34) % 26; g.moveTo(gx - gw, hy); g.lineTo(gx, hy + 9); g.lineTo(gx + gw, hy); } g.stroke();
      g.globalCompositeOperation = 'source-over';
      tiles = tiles.filter(function (tl) {
        if (tl.x === 0 && dt) { count.f++; paint(); }
        tl.x += dt * (small ? 0.17 : 0.15); var q = at(tl), c = KINDS[tl.k][1], ok = WHO[who][1][tl.k];
        if (dt && !tl.met && q[0] + tw * 0.5 > gx) { tl.met = true; tl.ok = ok; if (!ok) count.s++; paint(); if (!ok) { for (var z = 0; z < 26; z++) bits.push({ x: gx - Math.random() * tw * 0.8, y: q[1] + (Math.random() - 0.5) * th, vx: -30 - Math.random() * 120, vy: (Math.random() - 0.6) * 130, a: 1, c: z % 3 ? [251, 113, 133] : c, r: 2 + Math.random() * 4 }); bits.push({ ring: true, x: gx, y: q[1], a: 1 }); return false; } }
        if (tl.ok && q[0] > mx - R * 0.5) { if (dt) { pulse = 1; count.a++; paint(); } return false; }
        var s = q[2], w2 = tw * s, h2 = th * s, x = q[0] - w2 / 2, y = q[1] - h2 / 2; g.save(); g.globalAlpha = Math.min(1, tl.x * 12 + (dt ? 0 : 1)); if (tl.ok) { g.shadowColor = col(c, 0.9); g.shadowBlur = 22; }
        g.fillStyle = '#071629'; g.strokeStyle = col(c, 0.95); g.lineWidth = tl.ok ? 2.4 : 1.6; g.beginPath(); if (g.roundRect) g.roundRect(x, y, w2, h2, 7 * s); else g.rect(x, y, w2, h2); g.fill(); g.stroke(); g.shadowBlur = 0; g.fillStyle = col(c, 0.2); g.fill();
        g.fillStyle = col(c, 1); if (!small && s > 0.7) { g.font = '600 13px ' + MONO; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(KINDS[tl.k][0], q[0], y + 17 * s); } else g.fillRect(x + 7 * s, y + 9 * s, w2 - 14 * s, 5 * s);
        g.fillStyle = col(c, 0.5); for (var l = 0; l < 4; l++) g.fillRect(x + 11 * s, y + (small ? 21 : 34) * s + l * (small ? 8 : 14) * s, (w2 - 22 * s) * [1, 0.8, 0.92, 0.55][l], 4 * s); g.restore(); return true;
      });
      bits = bits.filter(function (b) { b.a -= dt * (b.ring ? 1.8 : 0.85); if (b.a <= 0) return false; if (b.ring) { g.strokeStyle = 'rgba(251,113,133,' + b.a + ')'; g.lineWidth = 4 * b.a; g.beginPath(); g.arc(b.x, b.y, 12 + (1 - b.a) * 62, 0, 7); g.stroke(); return true; } b.vy += dt * 260; b.x += b.vx * dt; b.y += b.vy * dt; g.fillStyle = col(b.c, b.a); g.fillRect(b.x, b.y, b.r, b.r); return true; });
      g.font = '600 13px ' + MONO; g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.fillStyle = '#04203a'; g.fillRect(gx - 62, H - 40, 124, 28); g.strokeStyle = 'rgba(94,231,255,.7)'; g.lineWidth = 1; g.strokeRect(gx - 62, H - 40, 124, 28); g.fillStyle = '#c9f2ff'; g.fillText('ACCESS GATE', gx, H - 21); g.fillText('MODEL', mx, my + R + 34);
    });
    pick(0);
  });
})(window.Scenes);
