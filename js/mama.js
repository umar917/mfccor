'use strict';
// Общий скрипт: версия для слабовидящих, чек-листы (отметки хранятся только на устройстве), прогресс на главной.
(function () {
  var page = document.body.dataset.page || '';
  var bvi = document.querySelector('[data-bvi]');
  function setBvi(on) { document.body.classList.toggle('bvi-on', on); if (bvi) bvi.setAttribute('aria-pressed', String(on)); }
  try { setBvi(localStorage.getItem('mfc-bvi') === '1'); } catch (_) {}
  if (bvi) bvi.addEventListener('click', function () {
    var on = !document.body.classList.contains('bvi-on'); setBvi(on);
    try { localStorage.setItem('mfc-bvi', on ? '1' : '0'); } catch (_) {}
  });

  var boxes = Array.prototype.slice.call(document.querySelectorAll('[data-check]'));
  if (boxes.length && page) {
    var key = 'mama-check-' + page, label = document.getElementById('cl-count'),
        bar = document.getElementById('cl-bar'), msg = document.getElementById('cl-done');
    var state = {};
    try { state = JSON.parse(localStorage.getItem(key) || '{}'); } catch (_) {}
    var update = function (save) {
      var n = boxes.filter(function (b) { return b.checked; }).length;
      if (label) label.textContent = n + ' из ' + boxes.length;
      if (bar) bar.style.width = (n / boxes.length * 100) + '%';
      if (msg) msg.classList.toggle('show', n === boxes.length);
      if (!save) return;
      var s = {}; boxes.forEach(function (b) { s[b.dataset.check] = b.checked; });
      try {
        localStorage.setItem(key, JSON.stringify(s));
        localStorage.setItem('mama-progress-' + page, JSON.stringify({ done: n, total: boxes.length }));
      } catch (_) {}
    };
    boxes.forEach(function (b) { b.checked = state[b.dataset.check] === true; b.addEventListener('change', function () { update(true); }); });
    update(false);
    var r = document.getElementById('cl-reset');
    if (r) r.addEventListener('click', function () { boxes.forEach(function (b) { b.checked = false; }); update(true); });
  }

  // Прогресс на плитках главной страницы
  Array.prototype.forEach.call(document.querySelectorAll('[data-progress]'), function (el) {
    try {
      var p = JSON.parse(localStorage.getItem('mama-progress-' + el.dataset.progress) || 'null');
      if (p && p.done > 0) el.textContent = '✓ Собрано ' + p.done + ' из ' + p.total;
    } catch (_) {}
  });
})();

// Mobile navigation matching the main portal.
(function(){
  var toggle=document.querySelector('.menu-toggle');
  var nav=document.querySelector('.topic-header .nav');
  if(!toggle||!nav)return;
  toggle.addEventListener('click',function(){
    var open=nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
    toggle.textContent=open?'×':'☰';
  });
  nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.textContent='☰';});});
})();

// Кнопка «Назад»: если пришли с этого же сайта — возвращаемся туда, где были (сохраняется прокрутка);
// если страницу открыли напрямую — ссылка ведёт на экран с пелёнками.
(function(){
  var back=document.querySelector('[data-back]');
  if(!back) return;
  back.addEventListener('click',function(e){
    var ref=document.referrer||'';
    var sameSite=false;
    try{ sameSite=!!ref && new URL(ref).origin===location.origin && location.origin!=='null'; }catch(_){}
    if(sameSite && history.length>1){ e.preventDefault(); history.back(); }
  });
})();
