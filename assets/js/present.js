/* Full-screen slideshow for the defense deck. Keys: arrows, space, PageUp/PageDown, Home/End, Esc. Click or swipe to move. */
(function () {
  var figs = Array.prototype.slice.call(document.querySelectorAll('.att-slide'));
  if (!figs.length) return;
  var srcs = figs.map(function (f) { return f.querySelector('img').getAttribute('src'); });
  var alts = figs.map(function (f) { return f.querySelector('img').getAttribute('alt'); });
  var n = srcs.length, i = 0, opener = null, idle = null, sx = null, sy = null;

  var ov = document.createElement('div');
  ov.className = 'pres'; ov.hidden = true;
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Slideshow');
  ov.innerHTML =
    '<img class="pres-img" alt="">' +
    '<button type="button" class="pres-zone pres-prev" aria-label="Previous slide"><span aria-hidden="true">&lsaquo;</span></button>' +
    '<button type="button" class="pres-zone pres-next" aria-label="Next slide"><span aria-hidden="true">&rsaquo;</span></button>' +
    '<div class="pres-bar"><span class="pres-count" aria-live="polite"></span>' +
    '<span class="pres-hint">Arrow keys or swipe to move &middot; Esc to exit</span>' +
    '<button type="button" class="pres-close">Exit</button></div>' +
    '<div class="pres-progress"><span></span></div>';
  document.body.appendChild(ov);
  var img = ov.querySelector('.pres-img'), count = ov.querySelector('.pres-count'),
      bar = ov.querySelector('.pres-progress span');

  function preload(k) { if (k >= 0 && k < n) { var p = new Image(); p.src = srcs[k]; } }
  function show(k) {
    i = Math.max(0, Math.min(n - 1, k));
    img.src = srcs[i]; img.alt = alts[i];
    count.textContent = (i + 1) + ' / ' + n;
    bar.style.width = ((i + 1) / n * 100) + '%';
    ov.querySelector('.pres-prev').disabled = i === 0;
    ov.querySelector('.pres-next').disabled = i === n - 1;
    preload(i + 1); preload(i - 1);
  }
  function wake() {
    ov.classList.remove('pres-idle'); clearTimeout(idle);
    idle = setTimeout(function () { ov.classList.add('pres-idle'); }, 2500);
  }
  function open(k) {
    opener = document.activeElement;
    ov.hidden = false; document.documentElement.classList.add('pres-on');
    show(k || 0); wake();
    if (ov.requestFullscreen) { ov.requestFullscreen().catch(function () {}); }
    else if (ov.webkitRequestFullscreen) { ov.webkitRequestFullscreen(); }
    ov.querySelector('.pres-close').focus();
  }
  function close() {
    if (ov.hidden) return;
    ov.hidden = true; document.documentElement.classList.remove('pres-on'); clearTimeout(idle);
    var fe = document.fullscreenElement || document.webkitFullscreenElement;
    if (fe) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
    var f = figs[i]; if (f) f.scrollIntoView({ block: 'center' });
    if (opener && opener.focus) opener.focus();
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-present]');
    if (b) { e.preventDefault(); open(parseInt(b.getAttribute('data-present'), 10) || 0); return; }
    var fi = e.target.closest('.att-slide img');
    if (fi) { open(figs.indexOf(fi.closest('.att-slide'))); }
  });
  ov.querySelector('.pres-prev').addEventListener('click', function () { show(i - 1); wake(); });
  ov.querySelector('.pres-next').addEventListener('click', function () { show(i + 1); wake(); });
  ov.querySelector('.pres-close').addEventListener('click', close);
  ov.addEventListener('mousemove', wake);
  document.addEventListener('keydown', function (e) {
    if (ov.hidden) return;
    var k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' ') { e.preventDefault(); show(i + 1); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); show(i - 1); }
    else if (k === 'Home') { e.preventDefault(); show(0); }
    else if (k === 'End') { e.preventDefault(); show(n - 1); }
    else if (k === 'Escape') { e.preventDefault(); close(); }
    else if (k === 'Tab') { e.preventDefault(); ov.querySelector('.pres-close').focus(); }
    wake();
  });
  function fsChange() { if (!(document.fullscreenElement || document.webkitFullscreenElement) && !ov.hidden && ov.dataset.fs === '1') close(); ov.dataset.fs = (document.fullscreenElement || document.webkitFullscreenElement) ? '1' : '0'; }
  document.addEventListener('fullscreenchange', fsChange);
  document.addEventListener('webkitfullscreenchange', fsChange);
  ov.addEventListener('touchstart', function (e) { var t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
  ov.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { show(dx < 0 ? i + 1 : i - 1); wake(); }
  });
})();
