/* TALON 4.0 site: header, navigation, video, drawing sheets, lightbox and the valve-lift chart. No dependencies. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- header state, menu, active section ---------- */
  var header = $('.site-header');
  var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 24); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var nav = $('#nav'), menuBtn = $('.menu-btn');
  var setMenu = function (open) {
    nav.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

  if ('IntersectionObserver' in window) {
    var links = {};
    $$('a', nav).forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        $$('a', nav).forEach(function (a) { a.classList.remove('active'); a.removeAttribute('aria-current'); });
        var l = links[en.target.id];
        if (l) { l.classList.add('active'); l.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- video: click to play, one at a time ---------- */
  var videos = $$('.video video');
  var startVideo = function (fig, v) {
    videos.forEach(function (o) { if (o !== v) o.pause(); });
    v.controls = true;
    var p = v.play();
    fig.classList.add('playing');
    if (p && p.catch) p.catch(function () { fig.classList.remove('playing'); v.controls = false; });
  };
  $$('.video').forEach(function (fig) {
    var v = $('video', fig), btn = $('.play', fig);
    btn.addEventListener('click', function () { v.dataset.userPlay = '1'; startVideo(fig, v); });
  });

  /* The main animation plays muted while in view on wide screens, unless the visitor prefers
     reduced motion or has asked to save data. Phones keep tap-to-play (each video is ~15 MB). */
  var mainFig = $('.video-main');
  var conn = navigator.connection || {};
  if (mainFig && 'IntersectionObserver' in window &&
      window.matchMedia('(min-width: 901px)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !conn.saveData) {
    var mainV = $('video', mainFig), userPaused = false, auto = false;
    mainV.addEventListener('pause', function () { if (!auto && !document.hidden) userPaused = true; auto = false; });
    mainV.addEventListener('play', function () { userPaused = false; });
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          if (!userPaused && mainV.paused && !videos.some(function (o) { return o !== mainV && !o.paused; })) startVideo(mainFig, mainV);
        } else if (!mainV.paused) { auto = true; mainV.pause(); }
      });
    }, { threshold: 0.5 }).observe(mainFig);
  }

  /* ---------- drawing sheets: five shown, the rest on request ---------- */
  var sheets = $('#sheets'), sheetsBtn = $('.sheets-toggle');
  if (sheets && sheetsBtn) {
    sheetsBtn.hidden = false;
    sheetsBtn.addEventListener('click', function () {
      var open = sheets.classList.toggle('show-all');
      sheetsBtn.setAttribute('aria-expanded', String(open));
      sheetsBtn.textContent = open ? 'Show fewer sheets' : 'Show all 13 sheets';
      if (!open) sheets.scrollIntoView({ block: 'start' });
    });
    /* fetch the hidden thumbnails once the visitor nears the drawings, so "Show all" opens with no blank sheets */
    if ('IntersectionObserver' in window) {
      var warm = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        $$('.sheet-extra img', sheets).forEach(function (i) { i.loading = 'eager'; });
        warm.disconnect();
      }, { rootMargin: '800px 0px' });
      warm.observe(sheets);
    }
  }

  /* ---------- lightbox ---------- */
  var lb = $('#lightbox');
  if (lb && typeof lb.showModal === 'function') {
    var lbImg = $('#lb-img'), lbCap = $('#lb-caption'), lbPdf = $('#lb-pdf'), lbFull = $('#lb-full');
    var group = [], index = 0;
    var show = function (i) {
      index = (i + group.length) % group.length;
      var a = group[index], img = $('img', a);
      lbImg.src = a.getAttribute('href');
      lbImg.alt = img ? img.alt : '';
      lbCap.textContent = a.getAttribute('data-caption') || (img ? img.alt : '');
      lbFull.href = a.getAttribute('href');
      var pdf = a.getAttribute('data-pdf');
      lbPdf.hidden = !pdf;
      if (pdf) lbPdf.href = pdf;
      var nxt = group[(index + 1) % group.length];
      if (nxt) { var pre = new Image(); pre.src = nxt.getAttribute('href'); }
    };
    $$('[data-gallery]').forEach(function (list) {
      var items = $$('a', list);
      items.forEach(function (a, i) {
        a.addEventListener('click', function (e) {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          group = items; show(i); lb.showModal();
        });
      });
    });
    $('#lb-close').addEventListener('click', function () { lb.close(); });
    $('#lb-prev').addEventListener('click', function () { show(index - 1); });
    $('#lb-next').addEventListener('click', function () { show(index + 1); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') show(index + 1);
      if (e.key === 'ArrowLeft') show(index - 1);
    });
    $('.lb-stage', lb).addEventListener('click', function (e) { if (e.target === e.currentTarget) lb.close(); });
    lb.addEventListener('close', function () { lbImg.removeAttribute('src'); });
    var tx = null;
    lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------- valve lift chart ---------- */
  var fig = $('#lift-chart'), data = window.VALVE_LIFT;
  if (!fig || !data) return;
  var svg = $('svg', fig), tip = $('.chart-tip', fig);
  var NS = 'http://www.w3.org/2000/svg';
  /* overlap TDC (CrankAngle) per cylinder, measured in the 720° sweep; firing TDC is 360° later */
  var OVERLAP = { 1: 315, 2: 135, 3: 495, 4: 675, 5: 405, 6: 225, 7: 585, 8: 45 };
  var cyl = 1, W = 0, H = 0, M = { l: 44, r: 14, t: 34, b: 34 };
  var hoverIdx = null;
  var el = function (name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  /* periodic data: append 720° = 0° so the curve closes the cycle */
  var ang = data.angle.concat([720]);
  var series = function (key) { var a = data[key]; return a.concat([a[0]]); };
  var x = function (deg) { return M.l + (W - M.l - M.r) * deg / 720; };
  var y = function (mm) { return H - M.b - (H - M.t - M.b) * mm / 12; };

  var render = function () {
    W = Math.max(300, Math.round(fig.clientWidth));
    H = Math.round(Math.min(400, Math.max(250, W * 0.36)));
    M.l = W < 520 ? 34 : 44;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('width', W); svg.setAttribute('height', H);
    $$('g', svg).forEach(function (g) { g.remove(); });

    var grid = el('g', { 'class': 'grid' }, svg);
    [0, 3, 6, 9, 12].forEach(function (v) {
      el('line', { x1: M.l, x2: W - M.r, y1: y(v), y2: y(v) }, grid);
      var t = el('text', { x: M.l - 10, y: y(v) + 4, 'text-anchor': 'end' }, grid); t.textContent = v;
    });
    var unit = el('text', { x: M.l - 10, y: M.t - 16, 'text-anchor': 'end' }, grid); unit.textContent = 'mm';
    var step = W < 560 ? 180 : 90;
    for (var d = 0; d <= 720; d += step) {
      var t2 = el('text', { x: x(d), y: H - M.b + 20, 'text-anchor': d === 0 ? 'start' : (d === 720 ? 'end' : 'middle') }, grid);
      t2.textContent = d + '°';
    }
    el('line', { 'class': 'axis', x1: M.l, x2: W - M.r, y1: y(0), y2: y(0) }, svg.appendChild(el('g', {})));

    /* TDC markers */
    var ov = OVERLAP[cyl], fire = (ov + 360) % 720;
    var tdc = el('g', { 'class': 'tdc' }, svg);
    [[ov, 'Overlap TDC'], [fire, 'Firing TDC']].forEach(function (m) {
      el('line', { x1: x(m[0]), x2: x(m[0]), y1: M.t - 6, y2: y(0) }, tdc);
      var anchor = m[0] < 60 ? 'start' : (m[0] > 660 ? 'end' : 'middle');
      var tt = el('text', { x: x(m[0]), y: M.t - 14, 'text-anchor': anchor }, tdc); tt.textContent = (W < 620 ? m[1].split(' ')[0] : m[1]) + ' ' + m[0] + '°';
    });

    /* series */
    var lines = el('g', {}, svg);
    [['E', 's-ex'], ['I', 's-in']].forEach(function (s) {
      var v = series(s[0] + cyl), dstr = '';
      for (var i = 0; i < ang.length; i++) dstr += (i ? 'L' : 'M') + x(ang[i]).toFixed(1) + ' ' + y(v[i]).toFixed(1);
      el('path', { 'class': 'series ' + s[1], d: dstr }, lines);
    });
    /* direct labels at the lobe centres (110° either side of overlap TDC) */
    var labels = el('g', {}, svg);
    [['Intake', (ov + 110) % 720], ['Exhaust', (ov - 110 + 720) % 720]].forEach(function (l) {
      var deg = l[1], anchor = deg < 50 ? 'start' : (deg > 670 ? 'end' : 'middle');
      var tl = el('text', { 'class': 'lbl', x: x(deg), y: y(11) - 8, 'text-anchor': anchor }, labels); tl.textContent = l[0];
    });

    /* hover layer */
    var hov = el('g', { 'class': 'hover', style: 'display:none' }, svg);
    el('line', { 'class': 'cross', y1: M.t - 6, y2: y(0) }, hov);
    el('circle', { 'class': 'dot dot-ex', r: 4.5, fill: 'var(--orange)' }, hov);
    el('circle', { 'class': 'dot dot-in', r: 4.5, fill: 'var(--blue)' }, hov);
    el('rect', { 'class': 'hit', x: M.l, y: M.t - 10, width: W - M.l - M.r, height: H - M.t - M.b + 10, fill: 'transparent' }, el('g', {}, svg));
    if (hoverIdx !== null) showHover(hoverIdx);
  };

  var showHover = function (i) {
    hoverIdx = i;
    var hov = $('.hover', svg); if (!hov) return;
    var deg = data.angle[i], vi = data['I' + cyl][i], ve = data['E' + cyl][i];
    hov.style.display = '';
    var cx = x(deg);
    $('.cross', hov).setAttribute('x1', cx); $('.cross', hov).setAttribute('x2', cx);
    var di = $('.dot-in', hov), de = $('.dot-ex', hov);
    di.setAttribute('cx', cx); di.setAttribute('cy', y(vi));
    de.setAttribute('cx', cx); de.setAttribute('cy', y(ve));
    tip.innerHTML = 'Crank ' + deg + '°<br><span class="k" style="background:var(--blue)"></span>Intake ' + vi.toFixed(2) + ' mm<br><span class="k" style="background:var(--orange)"></span>Exhaust ' + ve.toFixed(2) + ' mm';
    var r = svg.getBoundingClientRect(), f = fig.getBoundingClientRect(), scale = r.width / W;
    var px = r.left - f.left + cx * scale, tw = tip.offsetWidth || 150;
    var left = px + 14 + tw > f.width ? px - 14 - tw : px + 14;
    tip.style.left = Math.max(0, left) + 'px';
    tip.style.top = (r.top - f.top + y(9) * scale) + 'px';
    tip.classList.add('on');
  };
  var hideHover = function () { hoverIdx = null; var h = $('.hover', svg); if (h) h.style.display = 'none'; tip.classList.remove('on'); };
  var idxFromEvent = function (e) {
    var r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * (W / r.width);
    var deg = (px - M.l) / (W - M.l - M.r) * 720;
    return Math.max(0, Math.min(data.angle.length - 1, Math.round(deg / 5)));
  };
  svg.addEventListener('pointermove', function (e) { showHover(idxFromEvent(e)); });
  svg.addEventListener('pointerdown', function (e) { showHover(idxFromEvent(e)); });
  svg.addEventListener('pointerleave', hideHover);
  svg.setAttribute('tabindex', '0');
  svg.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    var i = hoverIdx === null ? OVERLAP[cyl] / 5 : hoverIdx + (e.key === 'ArrowRight' ? 1 : -1);
    showHover((i + data.angle.length) % data.angle.length);
  });
  svg.addEventListener('blur', hideHover);

  $$('.seg button').forEach(function (b) {
    b.addEventListener('click', function () {
      cyl = +b.getAttribute('data-cyl');
      $$('.seg button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      render();
    });
  });

  render();
  if ('ResizeObserver' in window) {
    var lastW = 0;
    new ResizeObserver(function () { var w = Math.round(fig.clientWidth); if (w !== lastW) { lastW = w; render(); } }).observe(fig);
  } else {
    window.addEventListener('resize', render);
  }
})();
