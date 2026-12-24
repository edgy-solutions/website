/* arch-kit example: every architecture view of a system gathered into one
   document, then shown under three standards. Sample data. */
(function (S) {
  'use strict';
  var h = S.h, s = S.s, PLAY = 'M8 5l11 7-11 7z', FILE = 'M6 3h8l4 4v14H6zM14 3v4h4', W = 340, H = 262;

  /* id, group, small picture, UAF title, DoDAF, NAF, drawing, sources */
  var V = [
    ['St-Tx', 'st', 'tree', 'Strategic Taxonomy', ['CV-2', 'Capability Taxonomy'], ['C1', 'Capability Taxonomy'],
      { n: [['Condition monitoring', 170, 36], ['Acquire|data', 48, 134], ['Detect|state', 130, 134], ['Assess|health', 212, 134], ['Forecast', 294, 134], ['Advise', 170, 226]], e: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 5], [4, 5]] },
      [['Follows the ISO 13374 blocks', 'ADR-0038', 'Built'], ['Advice comes from rules', 'ADR-0038', 'Partial']]],
    ['St-Rm-P', 'st', 'bars', 'Strategic Roadmap: Phasing', ['CV-3', 'Capability Phasing'], ['Cr', 'Capability Roadmap'],
      { bars: [['Condition monitoring', 0, 0.42, 'm'], ['Identity at each tier', 0.18, 0.4, 'b'], ['Maintenance at each tier', 0.4, 0.38, 'd'], ['Workflow at each tier', 0.62, 0.38, 'p']] },
      [['Order and dependencies', 'Roadmap note', 'Not stated'], ['Phase of each capability', 'Capability record', 'Generated']]],
    ['Op-Tx', 'op', 'net', 'Operational Taxonomy', ['OV-1', 'High Level Operational Concept Graphic'], ['L1', 'Node Types'],
      { n: [['Sensors', 48, 40], ['Edge site', 170, 40], ['Region', 170, 130], ['Headquarters', 170, 222], ['Operators', 290, 86], ['Maintenance', 52, 176]], e: [[0, 1], [1, 2], [2, 3], [1, 4], [2, 4], [3, 5], [2, 5]] },
      [['A tier is a position, not a product', 'ADR-0033', 'Pending'], ['Three tiers run today', 'ADR-0023', 'Declared']]],
    ['Op-Sr', 'op', 'tree', 'Operational Structure', ['OV-2', 'Operational Resource Flow Description'], ['L2', 'Logical Scenario'],
      { n: [['Root', 170, 34], ['Region', 88, 124], ['Region', 236, 124], ['Edge', 34, 224], ['Edge', 112, 224], ['Edge', 194, 224], ['Edge', 290, 224]], e: [[3, 1], [4, 1], [5, 2], [6, 2], [1, 0], [2, 0], [1, 2, 'if configured', 'dash']] },
      [['Each tier adds up its own numbers', 'ADR-0022', 'Declared'], ['A site can hang off the root directly', 'ADR-0021', 'Built']]],
    ['Op-Cn', 'op', 'grid', 'Operational Connectivity', ['OV-2/3', 'Operational Resource Flow Matrix'], ['L3', 'Node Interactions'],
      { rows: ['Sensors', 'Edge', 'Region', 'Root', 'Operator'], cols: ['Edge', 'Region', 'Root', 'Operator', 'Depot'], on: [[0, 0], [1, 1], [1, 3], [2, 2], [2, 3], [3, 3], [3, 4], [4, 0], [4, 1]] },
      [['The hop can be cut, and it buffers', 'ADR-0021', 'Built'], ['Each tier has its own screen', 'ADR-0032', 'Not stated']]],
    ['Op-Pr', 'op', 'flow', 'Operational Processes', ['OV-5a/b', 'Operational Activity Model'], ['L4', 'Logical Activities'],
      { n: [['Take in|a feed', 52, 50], ['Identify|the asset', 170, 50], ['Assess|its state', 288, 50], ['Add up|the tiers', 288, 144], ['Show an|operator', 170, 144], ['Release a|record', 52, 144], ['Reconcile intent', 170, 226]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 4, '', 'dash']] },
      [['A new format needs no new code', 'ADR-0030', 'Not stated'], ['Nothing is matched by itself', 'ADR-0050', 'Proposed']]],
    ['Op-St', 'op', 'ring', 'Operational States', ['OV-6b', 'State Transition Description'], ['L5', 'Logical States'],
      { n: [['operational', 82, 54, 'r'], ['deactivated', 82, 204, 'r'], ['reporting', 262, 54, 'r'], ['silent', 262, 204, 'r']], e: [[0, 1, 'a signal', '', -28], [1, 0, 'an update', '', 28], [2, 3, 'records stop', '', -26], [3, 2, 'they return', '', 26]] },
      [['Status and reporting stay apart', 'ADR-0044', 'Built'], ['An update can bring it back', 'ADR-0026', 'Not stated']]],
    ['Op-If', 'op', 'boxes', 'Operational Information', ['DIV-2', 'Logical Data Model'], ['L7', 'Information Model'],
      { n: [['Asset', 170, 132, 'k'], ['Provenance', 58, 40], ['State', 282, 40], ['Configuration', 62, 222], ['Discrepancy', 280, 222]], e: [[0, 1, 'carries'], [0, 2, 'has'], [0, 3, 'is set up as'], [4, 0, 'concerns']] },
      [['Every record names its owner', 'ADR-0029', 'Built'], ['Asset ids mean nothing by themselves', 'ADR-0047', 'Not stated']]],
    ['Rs-Sr', 'rs', 'net', 'Resources Structure', ['SV-1/2', 'Systems Interface and Resource Flow'], ['P2', 'Resource Structure'],
      { n: [['Ingress', 46, 40], ['Broker', 170, 40, 'k'], ['Aggregator', 290, 40], ['Projector', 170, 130], ['Store', 290, 130], ['Screens', 290, 222], ['Bridge', 46, 130], ['Parent tier', 60, 222]], e: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [1, 6], [6, 7, 'can be cut', 'dash']] },
      [['One bridge for each uplink', 'ADR-0021', 'Built'], ['Most parts are optional', 'ADR-0033', 'Pending']]],
    ['Rs-Cn', 'rs', 'grid', 'Resources Connectivity', ['SV-3/6', 'Systems Matrix and Resource Flow Matrix'], ['P3', 'Resource Connectivity'],
      { rows: ['Ingress', 'Broker', 'Aggregator', 'Projector', 'Store'], cols: ['Broker', 'Aggregator', 'Projector', 'Store', 'Screens', 'Bridge'], on: [[0, 0], [1, 1], [1, 2], [1, 5], [2, 0], [3, 3], [4, 4]] },
      [['Cutting the link really stops data', 'ADR-0021', 'Built'], ['One definition file for each format', 'ADR-0030', 'Not stated']]],
    ['Rs-Pr', 'rs', 'flow', 'Resources Processes', ['SV-4', 'Systems Functionality Description'], ['P4', 'Resource Functions'],
      { n: [['Decode', 48, 44], ['Map terms', 170, 44], ['Stamp labels', 286, 44], ['Work out|the state', 286, 138], ['Send up|a tier', 170, 138], ['Decide|access', 48, 138], ['Show it', 170, 228]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 6], [5, 6]] },
      [['Labels are stamped on the way in', 'ADR-0029', 'Built'], ['Status belongs to the owning tier', 'ADR-0044', 'Built']]],
    ['Rs-If', 'rs', 'boxes', 'Resources Information', ['DIV-3', 'Physical Data Model'], ['P7', 'Data Model'],
      { t: [['Event', 8, 24, ['id', 'asset', 'time']], ['Provenance', 206, 24, ['owner', 'shared with', 'source']], ['Status', 8, 150, ['state', 'since', 'reporting']], ['Route', 206, 150, ['source', 'destination', 'kind']]], e: [[0, 1], [0, 2], [1, 3]] },
      [['Labels ride on provenance', 'ADR-0029', 'Built'], ['Routes belong to the deployment', 'ADR-0046', 'Declared']]],
    ['Rs-Tr', 'rs', 'grid', 'Resources Traceability', ['SV-5a/b', 'Activity to Systems Function Traceability'], ['L4-P4', 'Activity to Function Mapping'],
      { rows: ['Take in', 'Identify', 'Assess', 'Release', 'Reconcile'], cols: ['Decode', 'Map', 'State', 'Decide', 'Forward'], on: [[0, 0], [0, 1], [1, 1], [2, 2], [3, 3], [3, 4]], gap: 4 },
      [['Reconcile has no function yet', 'ADR-0040', 'Nothing built'], ['The matrix adds no claim of its own', 'ADR-0037', 'Not stated']]],
    ['Sc-Sr', 'sc', 'net', 'Security Structure', null, null,
      { n: [['Decision point', 170, 130, 'k'], ['Person', 52, 36], ['Read gate', 170, 36], ['Destination', 56, 222], ['Release gate', 170, 222], ['Intake gate', 290, 130]], e: [[1, 2], [2, 0], [3, 4], [4, 0], [5, 0]] },
      [['One point decides, many enforce', 'ADR-0029', 'Built'], ['Destinations are judged like people', 'ADR-0043', 'Measured']]],
    ['Sc-Cn', 'sc', 'grid', 'Security Connectivity', null, null,
      { rows: ['A read', 'A release', 'An intake'], cols: ['Identity', 'Label', 'Nations', 'Approval'], on: [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 1], [2, 3]] },
      [['The gates fail closed', 'ADR-0043', 'Measured'], ['Destinations are listed', 'ADR-0046', 'Declared']]],
    ['Sc-Pr', 'sc', 'flow', 'Security Processes', null, null,
      { n: [['Readable?', 60, 34, 'q'], ['Labeled?', 60, 106, 'q'], ['Nations|agree?', 60, 182, 'q'], ['Release', 200, 236, 'k'], ['Refuse', 270, 106, 'x']], e: [[0, 1, 'yes'], [1, 2, 'yes'], [2, 3], [0, 4, '', 'no'], [1, 4, 'no', 'no'], [2, 4, '', 'no']] },
      [['Each refusal logs one reason', 'ADR-0043', 'Measured'], ['No answer means no release', 'ADR-0046', 'Not stated']]],
    ['Sd-Tx', 'sd', 'list', 'Standards Taxonomy', ['StdV-1', 'Standards Profile'], ['A8', 'Standards'],
      { n: [['Standards', 58, 131, 'k'], ['ISO 13374', 246, 32], ['ISO 3166-1', 246, 98], ['ASD S5000F', 246, 164], ['EIA-649', 246, 230]], e: [[0, 1], [0, 2], [0, 3], [0, 4]] },
      [['A reading, not conformance', 'ADR-0038', 'Not stated'], ['Nation codes in the labels', 'ADR-0029', 'Aligned']]],
    ['Sm-Ov', 'sm', 'page', 'Summary Overview', ['AV-1', 'Overview and Summary Information'], null,
      { n: [['Sample Fleet System', 170, 131, 'k'], ['Feeds', 46, 40], ['Operators', 290, 40], ['Headquarters', 62, 222], ['Maintenance', 280, 222]], e: [[1, 0], [0, 2], [0, 3], [0, 4]] },
      [['One link for each site can be cut', 'ADR-0021', 'Built'], ['Nothing leaves without a check', 'Design note', 'Not stated']]]
  ];

  /* Where each view sits in each standard: a row name, then what fills it.
     A name with no view behind it is one the standard defines and this sample leaves unwritten. */
  var SETS = [
    { k: 'UAF 1.2', rows: ['Strategic|0 . . . . . 1 .', 'Operational|2 3 4 5 6 7 _ .', 'Services|. . . . . _ . .', 'Resources|. 8 9 10 . 11 . 12', 'Security|. 13 14 15 _ _ _ .', 'Standards|16 . _ _ _ _ . .', 'Summary|_ _ _ _ _ _ _ _ 17'] },
    { k: 'DoDAF 2.02', at: 4, rows: ['All|17 .', 'Capability|. 0 1 . . . .', 'Data|. 7 11', 'Operational|2 3 4 . 5 . 6 .', 'Systems|8 9 10 12 . . . .', 'Standards|16 .', 'Not in DoDAF|13 14 15'] },
    { k: 'NAF v4', at: 5, rows: ['Concepts|0 . . _ . _ . . 1', 'Services|. . . . . . . . .', 'Logical|2 3 4 5 12 6 . 7 .', 'Resources|. 8 9 10 . . 11 . .', 'Foundation|. . _ . . . . 16 .', '', 'Not in NAF|13 14 15 17'] }
  ];
  var NOTE = { m: 'Measured', b: 'Built', d: 'Designed', p: 'Proposed' };
  var TINY = {
    tree: 'M12 4v5M5 15V9h14v6M12 9v6M3 15h4v4H3zM10 15h4v4h-4zM17 15h4v4h-4zM10 2h4v4h-4z', bars: 'M4 6h9M8 12h9M13 18h7', net: 'M6 6l12 3M6 6l4 12M18 9l-8 9M4 4h4v4H4zM16 7h4v4h-4zM8 16h4v4H8z', grid: 'M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16',
    flow: 'M3 9h5v6H3zM16 9h5v6h-5zM8 12h8M13 9l3 3-3 3', ring: 'M5 12a7 7 0 0 1 12-5M19 12a7 7 0 0 1-12 5M17 3v4h-4M7 21v-4h4', boxes: 'M3 4h7v7H3zM14 13h7v7h-7zM3 7h7M14 16h7M10 8h7v5', list: 'M4 6h1M9 6h11M4 12h1M9 12h11M4 18h1M9 18h11', page: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3'
  };

  /* ---- Drawing one view ---- */
  function r1(n) { return Math.round(n * 10) / 10; }
  function route(a, b, off) {
    var v = Math.abs(b.y - a.y) > (a.h + b.h) / 2 + 8, x1, y1, x2, y2, c, dx = Math.abs(b.x - a.x);
    if (v && dx > 90 && Math.abs(b.y - a.y) < 60) v = false;
    if (v) { x1 = a.x + off; x2 = b.x + off; y1 = a.y + (b.y > a.y ? a.h : -a.h) / 2; y2 = b.y + (b.y > a.y ? -b.h - 5 : b.h + 5) / 2; c = (y2 - y1) / 2; return { d: ['M', x1, y1, 'C', x1, y1 + c, x2, y2 - c, x2, y2], x: (x1 + x2) / 2, y: (y1 + y2) / 2 }; }
    y1 = a.y + off; y2 = b.y + off; x1 = a.x + (b.x > a.x ? a.w : -a.w) / 2; x2 = b.x + (b.x > a.x ? -b.w - 5 : b.w + 5) / 2; c = (x2 - x1) / 2;
    return { d: ['M', x1, y1, 'C', x1 + c, y1, x2 - c, y2, x2, y2], x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
  }
  function late(sec) { return 'animation-delay:' + sec.toFixed(2) + 's'; }
  function draw(d) {
    var svg = s('svg.ak-svg', { viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' }), top = s('g');
    svg.appendChild(s('defs', {}, s('marker', { id: 'ak-tip', viewBox: '0 0 10 10', refX: 7, refY: 5, markerWidth: 6.5, markerHeight: 6.5, orient: 'auto-start-reverse' }, s('path.ak-tip', { d: 'M0 1L9 5L0 9z' }))));
    function edges(B) {
      d.e.forEach(function (e, i) {
        var p = route(B[e[0]], B[e[1]], e[4] || 0), path = p.d.map(function (n) { return typeof n === 'number' ? r1(n) : n; }).join(' '), kind = e[3] ? '.' + e[3] : '', t = 0.35 + i * 0.13;
        svg.appendChild(s('path.ak-e' + kind, { d: path, pathLength: 1, 'marker-end': 'url(#ak-tip)', style: late(t) })); svg.appendChild(s('path.ak-run' + kind, { d: path, style: late(t + 0.6) }));
        if (e[2]) top.appendChild(s('text.ak-on', { x: r1(p.x), y: r1(p.y + 4 + (e[4] ? (e[4] < 0 ? -17 : 17) : 0)), 'text-anchor': 'middle', style: late(t + 0.3) }, e[2]));
      });
    }
    if (d.n) {
      var B = d.n.map(function (n) { var L = n[0].split('|'), w = Math.max(50, Math.max.apply(null, L.map(function (x) { return x.length; })) * 7.1 + 20); return { x: n[1], y: n[2], w: w, h: L.length * 16 + 16, L: L, k: n[3] }; });
      edges(B);
      B.forEach(function (b, i) {
        svg.appendChild(s('g.ak-n' + (b.k ? '.' + b.k : ''), { style: late(i * 0.09) }, s('rect', { x: r1(b.x - b.w / 2), y: r1(b.y - b.h / 2), width: r1(b.w), height: b.h, rx: b.k === 'r' || b.k === 'q' ? b.h / 2 : 5 }),
          b.L.map(function (x, k) { return s('text', { x: b.x, y: r1(b.y + 4.6 + (k - (b.L.length - 1) / 2) * 16), 'text-anchor': 'middle' }, x); })));
      });
    } else if (d.t) {
      var T = d.t.map(function (t) { return { x: t[1] + 63, y: t[2] + 45, w: 126, h: 90 }; }); edges(T);
      d.t.forEach(function (t, i) {
        svg.appendChild(s('g.ak-n.tb', { style: late(i * 0.12) }, s('rect', { x: t[1], y: t[2], width: 126, height: 90, rx: 5 }), s('path.cap', { d: 'M' + t[1] + ' ' + (t[2] + 26) + 'v-21a5 5 0 0 1 5-5h116a5 5 0 0 1 5 5v21z' }), s('text.hd', { x: t[1] + 11, y: t[2] + 18 }, t[0]),
          t[3].map(function (f, k) { return s('text.fd', { x: t[1] + 11, y: t[2] + 43 + k * 18 }, f); })));
      });
    } else if (d.rows) {
      var x0 = 88, y0 = 66, cw = (W - x0 - 24) / d.cols.length, ch = (H - y0 - 4) / d.rows.length;
      d.cols.forEach(function (c, i) { top.appendChild(s('text.ak-hd', { transform: 'translate(' + r1(x0 + cw * (i + 0.42)) + ' ' + (y0 - 9) + ') rotate(-34)', style: late(i * 0.06) }, c)); });
      d.rows.forEach(function (c, i) {
        top.appendChild(s('text.ak-hd', { x: x0 - 10, y: r1(y0 + ch * (i + 0.5) + 4.5), 'text-anchor': 'end', style: late(i * 0.06) }, c));
        d.cols.forEach(function (_, j) { var on = d.on.some(function (o) { return o[0] === i && o[1] === j; }); svg.appendChild(s('rect.ak-c' + (on ? '.on' : d.gap === i ? '.gap' : ''), { x: r1(x0 + cw * j + 2), y: r1(y0 + ch * i + 2), width: r1(cw - 4), height: r1(ch - 4), rx: 4, style: late((on ? 0.6 : 0.1) + (i + j) * 0.09) })); });
      });
    } else {
      d.bars.forEach(function (b, i) { var y = 14 + i * 53; svg.appendChild(s('path.ak-rail', { d: 'M6 ' + (y + 29) + 'H334' })); top.appendChild(s('text.ak-hd', { x: 6, y: y + 11, style: late(i * 0.18) }, b[0])); svg.appendChild(s('rect.ak-bar-' + b[3], { x: r1(6 + b[1] * 328), y: y + 20, width: r1(b[2] * 328), height: 18, rx: 4, style: late(0.2 + i * 0.22) })); });
      Object.keys(NOTE).forEach(function (k, i) { var x = [6, 97, 162, 251][i]; svg.appendChild(s('rect.ak-bar-' + k, { x: x, y: 238, width: 13, height: 13, rx: 3 })); top.appendChild(s('text.ak-hd', { x: x + 18, y: 249 }, NOTE[k])); });
    }
    svg.appendChild(top); return svg;
  }

  S.add('archkit', function (el, ctx) {
    var auto = true, set = 0, cur = -1, thin = null, moves = [], say = h('p.sr', { role: 'status' }), num = h('b', {}, String(V.length)), board = h('div.ak-board'), under = h('div', { 'aria-hidden': 'true' }), view = h('div.ak-view');
    var tiles = V.map(function (v, i) { return h('button.ak-tile.ak-' + v[1], { type: 'button', 'aria-pressed': 'false', onclick: function () { stop(); open(i, true); } }, S.icon(TINY[v[2]], 24), h('span', {}, v[0])); });
    var sets = SETS.map(function (x, i) { return h('button', { type: 'button', 'aria-pressed': i ? 'false' : 'true', onclick: function () { stop(); use(i, true); } }, x.k); });
    board.appendChild(under); put(tiles, board);
    var page = h('div.ak-doc', {}, h('div.ak-bar', {}, S.icon(FILE, 22), h('span.ak-file', {}, 'sample-fleet.html'), h('span.ak-count', {}, num, ' views, one file'), h('span.sc-gap'), h('span.ak-sets', { role: 'group', 'aria-label': 'Standard' }, sets), h('button.ak-go', { type: 'button', onclick: function () { auto = true; gather(); } }, S.icon(PLAY, 18), 'Gather them')), h('div.ak-body', {}, board, view)), stage = h('div.sc-frame.ak', {}, page);
    el.appendChild(stage); el.appendChild(say);

    function put(list, into) { list.forEach(function (x) { into.appendChild(x); }); }
    function mark(i) { tiles.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); b.classList.remove('hit'); }); }
    function stop() { auto = false; ctx.clear('ak'); mark(cur); moves.forEach(function (m) { m.playbackRate = 5; }); num.textContent = V.length; view.classList.remove('wait'); page.classList.remove('wait'); }
    function name(i) { var v = V[i], x = set && v[3 + set]; return set ? (x ? x : [v[0], v[3]]) : [v[0], v[3]]; }
    function at(el, x, y, w, hh) { el.style.left = r1(x) + '%'; el.style.top = r1(y) + '%'; el.style.width = 'calc(' + r1(w) + '% - 8px)'; el.style.height = 'calc(' + r1(hh) + '% - 8px)'; }
    /* Puts every view where the current standard keeps it. */
    function place(move) {
      var was = move && !ctx.still && tiles[0].animate ? tiles.map(function (b) { return b.getBoundingClientRect(); }) : null, k = 0, narrow = board.clientWidth < 560;
      moves.splice(0).forEach(function (m) { m.cancel(); }); under.textContent = ''; board.classList.toggle('thin', narrow);
      SETS[set].rows.forEach(function (row, y) {
        if (!row) return; var p = row.split('|');
        if (!narrow) { var lab = h('span.ak-lab', {}, p[0]); lab.style.top = r1(y * 100 / 7) + '%'; under.appendChild(lab); }
        p[1].split(' ').forEach(function (c, x) {
          if (c === '_' || (c === '.' && narrow)) return;
          var g = c === '.' ? h('i.ak-gap') : tiles[+c]; if (c === '.') under.appendChild(g);
          if (narrow) { at(g, k % 5 * 20, Math.floor(k / 5) * 25, 20, 25); k++; } else at(g, 14 + x * 86 / 9, y * 100 / 7, 86 / 9, 100 / 7);
        });
      });
      tiles.forEach(function (b, i) { var n = name(i), out = set > 0 && !V[i][3 + set]; b.lastChild.textContent = n[0]; b.classList.toggle('out', out); b.setAttribute('aria-label', n[0] + ', ' + n[1]); });
      if (was) tiles.forEach(function (b, i) {
        var n = b.getBoundingClientRect(), dx = was[i].left - n.left, dy = was[i].top - n.top; if (Math.abs(dx) + Math.abs(dy) < 2) return;
        moves.push(b.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)', zIndex: 3 }, { transform: 'translate(' + dx * 0.4 + 'px,' + dy * 0.4 + 'px) scale(1.12)', zIndex: 3, offset: 0.45 }, { transform: 'none', zIndex: 3 }], { duration: 850, delay: i * 22, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'backwards' }));
      });
    }
    function head() { var n = name(cur), v = V[cur], out = set && !v[3 + set]; return h('div.ak-head.ak-' + v[1], {}, h('b', {}, n[0]), h('span', {}, n[1], out ? h('small', {}, 'Has no place in ' + SETS[set].k) : null)); }
    function open(i, hand) {
      cur = i; mark(i); view.textContent = ''; view.className = 'ak-view ak-' + V[i][1];
      view.appendChild(head()); view.appendChild(draw(V[i][6]));
      view.appendChild(h('ul.ak-src', {}, V[i][7].map(function (r) { return h('li', {}, h('span', {}, r[0]), h('small', {}, r[1]), h('em' + (r[2] === 'Built' || r[2] === 'Measured' || r[2] === 'Generated' || r[2] === 'Aligned' ? '.ok' : r[2] === 'Declared' ? '.say' : ''), {}, r[2])); })));
      if (hand) { say.textContent = name(i)[0] + ', ' + name(i)[1] + '. Sources: ' + V[i][7].map(function (r) { return r.join(', '); }).join('. ') + '.'; if (board.classList.contains('thin') && view.getBoundingClientRect().top > window.innerHeight * 0.72) view.scrollIntoView({ block: 'center', behavior: ctx.still ? 'auto' : 'smooth' }); }
    }
    function use(i, hand) {
      set = i; sets.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); }); place(true); if (cur >= 0) view.replaceChild(head(), view.firstChild);
      if (hand) say.textContent = 'Showing the same views as ' + SETS[i].k + '.';
    }
    /* Loose sheets fly into the document, then it plays through a few of them. */
    function gather() {
      ctx.clear('ak'); set = 0; sets.forEach(function (b, k) { b.setAttribute('aria-pressed', k ? 'false' : 'true'); }); place(false); if (cur < 0) open(3);
      if (ctx.still || !tiles[0].animate) return;
      var a = stage.getBoundingClientRect(), n = 0; num.textContent = '0'; mark(-1); view.classList.add('wait'); page.classList.add('wait'); void page.offsetWidth;
      tiles.forEach(function (b, i) {
        var o = b.getBoundingClientRect(), u = (i * 0.618034 + 0.13) % 1, w = (i + 0.5) / V.length, x = a.left + a.width * (0.03 + w * 0.88) - o.left, y = a.top + a.height * (0.05 + u * 0.78) - o.top, r = (u - 0.5) * 46, far = 'translate(' + r1(x) + 'px,' + r1(y) + 'px) rotate(' + r1(r) + 'deg) scale(1.2)', near = 'translate(' + r1(x + 14 - u * 28) + 'px,' + r1(y - 12) + 'px) rotate(' + r1(r * 0.6) + 'deg) scale(1.2)', T = 1500 + (i * 7 % V.length) * 105;
        moves.push(b.animate([{ transform: far, zIndex: 4, easing: 'ease-in-out' }, { transform: near, zIndex: 4, offset: (T - 750) / T, easing: 'cubic-bezier(.5,0,.15,1)' }, { transform: 'none', zIndex: 4 }], { duration: T }));
        ctx.after(T - 60, function () { num.textContent = ++n; b.classList.add('hit'); ctx.after(450, function () { b.classList.remove('hit'); }, 'ak'); if (n === V.length) { page.classList.remove('wait'); view.classList.remove('wait'); open(3); } }, 'ak');
      });
      [[6600, open, 6], [9400, use, 1], [11600, open, 9], [14400, use, 2], [16600, open, 1], [19800, use, 0], [21600, open, 7], [25500, gather]].forEach(function (x) { ctx.after(x[0], function () { if (auto) x[1](x[2]); }, 'ak'); });
    }
    ctx.onSize(board, function () { var now = board.clientWidth < 560; if (now !== thin) { thin = now; place(false); } });
    open(3); if (!ctx.still) ctx.onSeen(gather);
  });
})(window.Scenes);
