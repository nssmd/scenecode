// SceneCode page: play videos only while visible, clip strip arrows, comparison and program tabs, BibTeX copy, contents highlight.
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  // autoplay muted clips while on screen
  var vids = document.querySelectorAll('video[data-auto]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; play(v); } else v.pause();
      });
    }, { threshold: 0.3 });
    vids.forEach(function (v) { io.observe(v); });
  }

  // clip strip arrows
  var track = document.getElementById('strip');
  if (track) {
    document.querySelectorAll('.strip .arrow').forEach(function (b) {
      b.addEventListener('click', function () {
        var dir = b.classList.contains('next') ? 1 : -1;
        track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
  }

  // comparison player
  var cmpData = document.getElementById('cmp-data'), player = document.getElementById('cmp-player'), cap = document.getElementById('cmp-cap');
  if (cmpData && player) {
    var T = JSON.parse(cmpData.textContent);
    var tabs = document.querySelectorAll('#compare .pill');
    tabs.forEach(function (b) {
      b.addEventListener('click', function () {
        tabs.forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
        var t = T[b.dataset.k]; player.poster = t[1]; player.src = t[0]; cap.textContent = t[2]; play(player);
      });
    });
    if ('IntersectionObserver' in window && !reduce) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) play(player); else player.pause(); }); }, { threshold: 0.35 }).observe(player);
    }
  }

  // program tabs
  var ptabs = document.querySelectorAll('#programs .pill');
  ptabs.forEach(function (b) {
    b.addEventListener('click', function () {
      ptabs.forEach(function (x) {
        var on = x === b; x.setAttribute('aria-selected', String(on));
        var p = document.getElementById(x.dataset.pane); if (p) p.hidden = !on;
      });
    });
  });

  // copy BibTeX
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var el = document.getElementById(b.dataset.copy), text = el ? el.textContent : '';
      function done(ok) { b.textContent = ok ? 'Copied' : 'Select and copy'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      else done(false);
    });
  });

  // contents: mark the section in view
  var links = document.querySelectorAll('.masthead nav a');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {}; links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var tio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) { links.forEach(function (a) { a.classList.remove('on'); }); map[e.target.id].classList.add('on'); }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) tio.observe(s); });
  }
})();
