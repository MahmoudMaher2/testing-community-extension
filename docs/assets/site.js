// The only script on the page. Five small jobs, none of them needed to read the page:
// 1) the hero demo button plays through the real button states, and you can take over;
// 2) the screens showcase switches popups, by itself until you touch it;
// 3) sections fade in as they come into view;
// 4) the install steps light up as you reach them;
// 5) the back-to-top button appears after you scroll and returns you smoothly.
(function () {
  var motion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* 1. hero demo */
  (function () {
    var btn = $('#demo-btn'), say = $('#demo-say');
    if (!btn || !say) return;
    var order = ['send', 'sending', 'pending', 'on', 'rejected'];
    var texts = JSON.parse(btn.getAttribute('data-texts'));
    var labels = JSON.parse(btn.getAttribute('data-labels'));
    var label = $('span', btn);
    var sayLabel = $('.demo-say-label', say) || say;
    var sayText = $('.demo-say-text', say);
    var cur = 'send', auto = motion, timer = null;

    function show(s) {
      cur = s;
      btn.setAttribute('data-s', s);
      label.textContent = labels[s];
      if (sayText) {
        sayLabel.textContent = labels[s];
        sayText.textContent = texts[s];
      } else {
        say.innerHTML = '<b class="demo-say-label" dir="ltr" lang="en"></b><span class="demo-say-text"></span>';
        say.querySelector('.demo-say-label').textContent = labels[s];
        say.querySelector('.demo-say-text').textContent = texts[s];
      }
    }
    function next(s) { return order[(order.indexOf(s) + 1) % order.length]; }
    function schedule() {
      clearTimeout(timer);
      timer = setTimeout(function () { show(next(cur)); if (auto) schedule(); }, cur === 'sending' ? 900 : 2500);
    }
    btn.addEventListener('click', function () {
      auto = false; clearTimeout(timer); btn.classList.remove('call');
      if (cur === 'sending') return;
      if (cur === 'send') { show('sending'); timer = setTimeout(function () { show('pending'); }, motion ? 900 : 0); return; }
      show(next(cur));
    });
    btn.addEventListener('pointerenter', function () { if (auto) clearTimeout(timer); });
    btn.addEventListener('pointerleave', function () { if (auto) schedule(); });
    if (auto) { btn.classList.add('call'); setTimeout(function () { if (auto) schedule(); }, 2600); }
  })();

  /* 2. screens showcase(s) — each .showcase is independent */
  $$('.showcase').forEach(function (box) {
    var tabs = $$('.tabs button', box), pops = $$('.pop', box), strip = $('.tabs', box);
    if (!tabs.length || !strip || tabs.length !== pops.length) return;
    var idx = 0;
    function go(i, byUser) {
      idx = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, k) {
        var on = k === idx;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        pops[k].classList.toggle('on', on);
        pops[k].setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      if (byUser) { strip.removeAttribute('data-auto'); }
      else { strip.removeAttribute('data-auto'); void strip.offsetWidth; strip.setAttribute('data-auto', '1'); }
    }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { go(k, true); });
      t.addEventListener('keydown', function (e) {
        var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        if (document.documentElement.dir === 'rtl' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) d = -d;
        e.preventDefault(); go(k + d, true); tabs[idx].focus();
      });
    });
    strip.addEventListener('animationend', function (e) { if (e.animationName === 'fill' && strip.getAttribute('data-auto')) go(idx + 1, false); });
    go(0, true);
    if (motion && 'IntersectionObserver' in window) {
      var stopped = false;
      tabs.forEach(function (t) { t.addEventListener('click', function () { stopped = true; }); });
      new IntersectionObserver(function (en) {
        if (stopped) return;
        if (en[0].isIntersecting) { strip.setAttribute('data-auto', '1'); }
        else { strip.removeAttribute('data-auto'); }
      }, { threshold: 0.4 }).observe(box);
    }
  });

  /* 3. reveal on scroll */
  (function () {
    var els = $$('[data-r]');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || !motion) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var groups = new Map();
    els.forEach(function (e) {
      var p = e.parentNode, n = groups.get(p) || 0;
      e.style.setProperty('--d', Math.min(n, 5) * 70 + 'ms');
      groups.set(p, n + 1);
    });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  })();

  /* 4. install steps light up as you reach them */
  (function () {
    var items = $$('.steps > li');
    if (!items.length) return;
    var queued = false;
    function update() {
      queued = false;
      var line = window.innerHeight * 0.62;
      items.forEach(function (li) { li.classList.toggle('reached', li.getBoundingClientRect().top < line); });
    }
    function ask() { if (!queued) { queued = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    update();
  })();

  /* 5. back to top */
  (function () {
    var btn = $('#to-top');
    if (!btn) return;
    var queued = false;
    function sync() {
      queued = false;
      var on = window.scrollY > 400;
      btn.hidden = !on;
      btn.classList.toggle('is-on', on);
    }
    function ask() { if (!queued) { queued = true; requestAnimationFrame(sync); } }
    window.addEventListener('scroll', ask, { passive: true });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: motion ? 'smooth' : 'auto' });
    });
    sync();
  })();
})();
