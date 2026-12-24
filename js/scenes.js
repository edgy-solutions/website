/* Scene runner. Each moving example on the site is a function registered with
   Scenes.add(name, fn) and drawn into an element with data-scene="name".
   A scene only runs while it is on screen, and holds still when the visitor
   has asked for reduced motion. */
(function (w, d) {
  'use strict';
  var reg = {}, live = [], NS = 'http://www.w3.org/2000/svg';
  var motion = w.matchMedia ? w.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  function put(el, kids) {
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k == null || k === false) continue;
      if (Array.isArray(k)) put(el, k);
      else el.appendChild(typeof k === 'object' ? k : d.createTextNode(String(k)));
    }
    return el;
  }
  function make(ns) {
    return function (spec, attrs) {
      var bits = spec.split('.'), el = ns ? d.createElementNS(ns, bits[0]) : d.createElement(bits[0]);
      if (bits.length > 1) el.setAttribute('class', bits.slice(1).join(' '));
      for (var a in attrs || {}) {
        var v = attrs[a];
        if (v == null || v === false) continue;
        if (a.slice(0, 2) === 'on') el.addEventListener(a.slice(2), v);
        else el.setAttribute(a, v === true ? '' : v);
      }
      return put(el, Array.prototype.slice.call(arguments, 2));
    };
  }
  var h = make(null), s = make(NS);

  function Ctx(el) {
    this.el = el; this.still = motion.matches; this.t = 0; this.on = false; this.seen = false;
    this.loops = []; this.timers = []; this.seenFns = []; this.ends = [];
  }
  Ctx.prototype = {
    /* fn(t, dt) on every frame while visible. t and dt are in seconds. */
    loop: function (fn) { this.loops.push(fn); if (this.still) fn(this.t, 0); },
    redraw: function () { if (this.still) for (var i = 0; i < this.loops.length; i++) this.loops[i](this.t, 0); },
    /* Timers run on the scene's own clock, so they pause off screen. */
    after: function (ms, fn, group) {
      if (this.still) { fn(); return; }
      this.timers.push({ at: this.t + ms / 1000, fn: fn, group: group });
    },
    clear: function (group) { this.timers = this.timers.filter(function (x) { return x.group !== group; }); },
    /* Once enough of the scene is on screen to be worth playing. */
    onSeen: function (fn) { if (this.seen || this.still) fn(); else this.seenFns.push(fn); },
    onSize: function (el, fn) {
      if (w.ResizeObserver) { var ro = new ResizeObserver(function () { fn(); }); ro.observe(el); this.ends.push(function () { ro.disconnect(); }); }
      else { w.addEventListener('resize', fn); this.ends.push(function () { w.removeEventListener('resize', fn); }); }
      if (d.fonts && d.fonts.ready) d.fonts.ready.then(fn);
      fn();
    },
    /* A canvas that fills its parent at screen resolution. */
    canvas: function (parent, draw, fit) {
      var me = this, c = h('canvas.sc-canvas', { 'aria-hidden': 'true' }), g = c.getContext('2d'), size = { w: 0, h: 0, r: 1 };
      parent.insertBefore(c, parent.firstChild);
      function step(t, dt) {
        if (!size.w) return;
        g.setTransform(size.r, 0, 0, size.r, 0, 0); g.clearRect(0, 0, size.w, size.h);
        draw(g, size.w, size.h, t, dt);
      }
      me.loop(step);
      me.onSize(parent, function () {
        var W = parent.clientWidth, H = parent.clientHeight, r = Math.min(w.devicePixelRatio || 1, 2);
        if (!W || !H || (W === size.w && H === size.h && r === size.r)) return;
        size.w = W; size.h = H; size.r = r; c.width = Math.round(W * r); c.height = Math.round(H * r);
        if (fit) fit(W, H);
        me.redraw();
      });
      return { el: c, size: size, stop: function () { me.loops = me.loops.filter(function (f) { return f !== step; }); } };
    },
    /* Curved lines between elements inside host, redrawn when anything moves. */
    wires: function (host) {
      var svg = s('svg.sc-wires', { 'aria-hidden': 'true' }), list = [];
      host.insertBefore(svg, host.firstChild);
      function box(el, o) { var b = el.getBoundingClientRect(); return { l: b.left - o.left, r: b.right - o.left, t: b.top - o.top, b: b.bottom - o.top, x: (b.left + b.right) / 2 - o.left, y: (b.top + b.bottom) / 2 - o.top }; }
      function route(a, b, o) {
        var c;
        if (o.way !== 'v' && b.l >= a.r - 6) { c = Math.max(14, (b.l - a.r) * 0.5); return ['M', a.r, a.y, 'C', a.r + c, a.y, b.l - c, b.y, b.l, b.y]; }
        if (o.way !== 'v' && b.r <= a.l + 6) { c = Math.max(14, (a.l - b.r) * 0.5); return ['M', a.l, a.y, 'C', a.l - c, a.y, b.r + c, b.y, b.r, b.y]; }
        if (b.t >= a.b - 6) { c = Math.max(10, (b.t - a.b) * 0.5); return ['M', a.x, a.b, 'C', a.x, a.b + c, b.x, b.t - c, b.x, b.t]; }
        c = Math.max(10, (a.t - b.b) * 0.5); return ['M', a.x, a.t, 'C', a.x, a.t - c, b.x, b.b + c, b.x, b.b];
      }
      var api = {
        svg: svg, list: list,
        reset: function () { list.splice(0).forEach(function (it) { svg.removeChild(it.g); }); },
        add: function (from, to, o) {
          o = o || {};
          var base = s('path.wire-base'), glow = s('path.wire-glow'), flow = s('path.wire-flow'), wg = s('g.wire' + (o.kind ? '.' + o.kind : ''), {}, base, glow, flow);
          svg.appendChild(wg);
          var it = { g: wg, from: from, to: to, o: o, paths: [base, glow, flow], base: base, len: 0,
            set: function (cls, on) { wg.classList.toggle(cls, on !== false); return it; },
            at: function (p) { return base.getPointAtLength(it.len * p); } };
          list.push(it); return it;
        },
        layout: function () {
          var o = host.getBoundingClientRect(); if (!o.width) return;
          svg.setAttribute('viewBox', '0 0 ' + o.width + ' ' + o.height);
          list.forEach(function (it) {
            var p = route(box(it.from, o), box(it.to, o), it.o).map(function (n) { return typeof n === 'number' ? Math.round(n * 10) / 10 : n; }).join(' ');
            it.paths.forEach(function (x) { x.setAttribute('d', p); });
            it.len = it.base.getTotalLength();
          });
          if (api.after) api.after();
        }
      };
      this.onSize(host, api.layout);
      return api;
    }
  };

  /* One shared frame loop for every visible scene. */
  var last = 0, running = false;
  function frame(now) {
    var any = false, dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
    live.forEach(function (c) {
      if (!c.on || c.still) return;
      any = true; c.t += dt;
      for (var i = 0; i < c.loops.length; i++) c.loops[i](c.t, dt);
      var due = c.timers.filter(function (x) { return x.at <= c.t; });
      if (due.length) { c.timers = c.timers.filter(function (x) { return x.at > c.t; }); due.forEach(function (x) { x.fn(); }); }
    });
    if (any) w.requestAnimationFrame(frame); else { running = false; last = 0; }
  }
  function kick() { if (!running) { running = true; w.requestAnimationFrame(frame); } }
  function show(c, on, enough) {
    c.on = on; c.el.classList.toggle('is-live', on && !c.still);
    if (on && enough && !c.seen) { c.seen = true; c.seenFns.splice(0).forEach(function (f) { f(); }); }
    if (on) kick();
  }
  var io = w.IntersectionObserver ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var c = live.filter(function (x) { return x.el === e.target; })[0]; if (!c) return;
      show(c, e.isIntersecting, e.intersectionRatio >= 0.3 || e.intersectionRect.height > w.innerHeight * 0.45);
    });
  }, { threshold: [0, 0.1, 0.2, 0.3, 0.5, 0.75] }) : null;

  function mount(el) {
    var fn = reg[el.getAttribute('data-scene')];
    if (!fn || el.scene) return;
    el.textContent = '';
    var c = new Ctx(el); el.scene = c; live.push(c);
    el.classList.add('sc'); fn(el, c);
    if (io) io.observe(el); else show(c, true, true);
  }
  function unmount(el) {
    var c = el.scene; if (!c) return;
    c.ends.forEach(function (f) { f(); }); if (io) io.unobserve(el);
    live = live.filter(function (x) { return x !== c; }); el.scene = null; el.textContent = '';
  }

  /* Tabs: buttons that swap the panel below them. A scene in a closed panel is
     not drawn until its tab is opened. */
  function tabs(box) {
    var bs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    function open(b, focus) {
      bs.forEach(function (x) {
        var on = x === b, p = d.getElementById(x.getAttribute('aria-controls'));
        x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1;
        if (p) { p.hidden = !on; if (on) all(p); }
      });
      if (focus) b.focus();
    }
    bs.forEach(function (b, i) {
      b.addEventListener('click', function () { open(b); });
      b.addEventListener('keydown', function (e) {
        var to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: -1 }[e.key]; if (to === undefined) return;
        e.preventDefault(); open(bs[(to + bs.length) % bs.length], true);
      });
    });
    open(bs[0]);
  }
  function all(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-scene]'), function (el) { if (!el.closest('[hidden]')) mount(el); });
  }
  function start(root) {
    root = root || d;
    Array.prototype.forEach.call(root.querySelectorAll('[data-tabs]'), tabs);
    all(root);
  }
  if (motion.addEventListener) motion.addEventListener('change', function () {
    live.slice().forEach(function (c) { var el = c.el; unmount(el); mount(el); });
  });

  var two = function (n) { return (n < 10 ? '0' : '') + n; };
  w.Scenes = {
    add: function (name, fn) { reg[name] = fn; }, start: start, mount: mount, unmount: unmount, h: h, s: s,
    clock: function () { var n = new Date(); return two(n.getHours()) + ':' + two(n.getMinutes()) + ':' + two(n.getSeconds()); },
    clamp: function (v, a, b) { return v < a ? a : v > b ? b : v; },
    ease: function (p) { p = p < 0 ? 0 : p > 1 ? 1 : p; return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; },
    icon: function (path, size) { return s('svg.sc-icon', { viewBox: '0 0 24 24', width: size || 18, height: size || 18, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, s('path', { d: path })); }
  };
})(window, document);
