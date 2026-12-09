// The only script on the page: the demo button cycles through the real button states.
(function () {
  var btn = document.getElementById('demo-btn');
  var say = document.getElementById('demo-say');
  if (!btn || !say) return;
  var order = ['send', 'sending', 'pending', 'on', 'rejected'];
  var texts = JSON.parse(btn.getAttribute('data-texts'));
  var labels = JSON.parse(btn.getAttribute('data-labels'));
  var label = btn.querySelector('span');
  var timer = null;
  var motion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(state) {
    btn.setAttribute('data-s', state);
    label.textContent = labels[state];
    say.innerHTML = texts[state];
  }
  function next(state) {
    var i = order.indexOf(state);
    return order[(i + 1) % order.length];
  }
  btn.addEventListener('click', function () {
    var now = btn.getAttribute('data-s');
    if (now === 'sending') return;
    if (now === 'send') {
      show('sending');
      timer = setTimeout(function () { show('pending'); }, motion ? 900 : 0);
      return;
    }
    clearTimeout(timer);
    show(next(now));
  });
})();
