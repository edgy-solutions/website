// The "cut the link" demo on the home page. Counts are simulated in the browser.
(function () {
  var demo = document.querySelector('[data-demo]');
  if (!demo) return;
  var find = function (name) { return demo.querySelector('[data-' + name + ']'); };
  var cells = find('cells').children;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var edge = 48, hq = 48, up = true;

  function draw() {
    var waiting = edge - hq;
    find('edge').textContent = edge;
    find('hq').textContent = hq;
    find('line').style.borderTopStyle = up ? 'solid' : 'dotted';
    find('line').style.borderTopColor = up ? '#3bb9ef' : '#71828d';
    find('button').textContent = up ? 'Cut the link' : 'Restore the link';
    find('status').textContent = up
      ? (waiting ? 'Link restored. Sending ' + waiting + ' held events in order.' : 'Link up. Headquarters has every event.')
      : 'Link down. The edge keeps working and holds ' + waiting + (waiting === 1 ? ' event.' : ' events.');
    for (var i = 0; i < cells.length; i++) {
      cells[i].style.background = i < cells.length - waiting ? '#3bb9ef' : 'transparent';
    }
  }
  function tick() {
    if (still.matches || document.hidden) return;
    edge += 1;
    if (up) hq = Math.min(edge, hq + 4);
    draw();
  }
  find('button').addEventListener('click', function () {
    up = !up;
    if (still.matches) { if (up) hq = edge; else edge += 9; }
    draw();
  });
  draw();
  setInterval(tick, 900);
})();

// Starts the live examples, marks the current project in the project bar, and
// opens a closed detail when a link points at it.
(function () {
  if (window.Scenes) window.Scenes.start();
  var links = Array.prototype.slice.call(document.querySelectorAll('.jump-link'));
  if (links.length && window.IntersectionObserver) {
    var seen = new IntersectionObserver(function (items) {
      items.forEach(function (x) {
        if (!x.isIntersecting) return;
        links.forEach(function (a) {
          if (a.getAttribute('href') !== '#' + x.target.id) { a.removeAttribute('aria-current'); return; }
          a.setAttribute('aria-current', 'true');
          a.parentNode.scrollTo({ left: a.offsetLeft - a.parentNode.clientWidth / 2 + a.offsetWidth / 2, behavior: 'auto' });
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) seen.observe(s); });
  }
  var moved = false;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (n) { window.addEventListener(n, function () { moved = true; }, { passive: true, once: true }); });
  function open() {
    var el = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (el && el.tagName === 'DETAILS') el.open = true;
    return el;
  }
  window.addEventListener('hashchange', function () { var el = open(); if (el) el.scrollIntoView(); });
  // The examples and the font settle after the browser has jumped, so land again.
  if (open()) window.addEventListener('load', function () { document.fonts.ready.then(function () { var el = open(); if (el && !moved) el.scrollIntoView({ behavior: 'instant' }); }); });
})();
