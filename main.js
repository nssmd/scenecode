// SceneCode page: play videos only while visible, code tabs, BibTeX copy.
(function () {
  var vids = document.querySelectorAll('video[data-auto]');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && e.intersectionRatio >= 0.25) {
          if (!reduce || v.dataset.userPlay) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        } else if (!v.paused) { v.pause(); }
      });
    }, { threshold: [0, 0.25] });
    vids.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); io.observe(v); });
  }

  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = list.querySelectorAll('[role="tab"]');
    function select(t) {
      tabs.forEach(function (o) {
        var on = o === t;
        o.setAttribute('aria-selected', on ? 'true' : 'false');
        o.tabIndex = on ? 0 : -1;
        document.getElementById(o.getAttribute('aria-controls')).hidden = !on;
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (ev) {
        var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        var n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus();
      });
    });
  });

  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var src = document.getElementById(b.getAttribute('data-copy'));
      var txt = src ? src.textContent : '';
      function done(ok) { b.textContent = ok ? 'Copied' : 'Copy failed'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); });
      } else {
        var ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { done(document.execCommand('copy')); } catch (e) { done(false); }
        document.body.removeChild(ta);
      }
    });
  });

  document.querySelectorAll('a.soon').forEach(function (a) {
    a.addEventListener('click', function (ev) { ev.preventDefault(); });
  });
})();

// Motion layer: reveal on scroll, count-up numbers, growing bars, SceneCode lines, scroll progress, hero video.
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  // hero montage: plays on its own, pauses when off screen or with reduced motion
  var hero = document.querySelector('.hero-bg');
  if (hero) {
    if (reduce) { hero.removeAttribute('autoplay'); hero.pause(); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { var p = hero.play(); if (p && p.catch) p.catch(function () {}); } else hero.pause(); });
      }).observe(hero);
    }
  }

  // scroll progress in the header
  var bar = document.querySelector('.progress span');
  if (bar) {
    var tick = false;
    var upd = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')'; tick = false;
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  // SceneCode: wrap each line so it can light up in turn
  document.querySelectorAll('.codeblock:not(.bib) pre code').forEach(function (c) {
    var lines = c.innerHTML.split('\n');
    c.innerHTML = lines.map(function (l, i) {
      return '<span class="ln" style="animation-delay:' + Math.min(i * 0.07, 2.2).toFixed(2) + 's">' + l + '</span>';
    }).join('\n');
  });

  if (reduce || !('IntersectionObserver' in window)) return;
  root.classList.add('anim');

  // reveal targets
  var sel = ['.shead', '.prose', '.demo', '.highlights figure', '.stats li', 'figure.wide', '.steps li', '.baselines li', '.rblock',
             '.task', '.codeblock', '.notes-wrap', '.chart'].join(',');
  var els = Array.prototype.slice.call(document.querySelectorAll(sel)).filter(function (el) { return !el.closest('.hero-band'); });
  // stagger siblings in grids
  els.forEach(function (el) {
    el.classList.add('rv');
    var p = el.parentElement, idx = p ? Array.prototype.indexOf.call(p.children, el) : 0;
    if (el.matches('.highlights figure, .stats li, .steps li, .baselines li')) el.style.transitionDelay = (idx * 0.08) + 's';
  });

  function countUp(el) {
    var to = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || '0', 10);
    var from = el.dataset.from ? parseFloat(el.dataset.from) : 0, t0 = null, dur = 1400;
    function step(ts) {
      if (!t0) t0 = ts;
      var u = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - u, 3);
      el.textContent = (from + (to - from) * e).toFixed(dec);
      if (u < 1) requestAnimationFrame(step); else el.textContent = to.toFixed(dec);
    }
    requestAnimationFrame(step);
    setTimeout(function () { el.textContent = to.toFixed(dec); }, dur + 400);
  }

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; el.classList.add('in'); io.unobserve(el);
      el.querySelectorAll('[data-count]').forEach(countUp);
      if (el.matches('[data-count]')) countUp(el);
      if (el.classList.contains('codeblock')) el.classList.add('play');
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  els.forEach(function (el) { io.observe(el); });
  document.querySelectorAll('.bars').forEach(function (b) { io.observe(b); });

  // replay the line animation when a program tab is opened
  document.querySelectorAll('[role="tab"]').forEach(function (t) {
    t.addEventListener('click', function () {
      var pane = document.getElementById(t.getAttribute('aria-controls'));
      if (!pane) return;
      pane.querySelectorAll('.codeblock').forEach(function (cb) { cb.classList.remove('play'); void cb.offsetWidth; cb.classList.add('play'); });
    });
  });
})();
