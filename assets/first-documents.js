'use strict';

// Версия для слабовидящих: настройка запоминается в этом браузере.
// Кнопок может быть несколько (вверху страницы и в подвале) — они работают синхронно.
const bviButtons = Array.from(document.querySelectorAll('[data-bvi]'));
if (bviButtons.length) {
  const setBvi = function (enabled) {
    document.body.classList.toggle('bvi-on', enabled);
    bviButtons.forEach((btn) => btn.setAttribute('aria-pressed', String(enabled)));
  };
  let savedBvi = false;
  try { savedBvi = localStorage.getItem('mfc-bvi') === '1'; } catch (_) { /* хранилище недоступно */ }
  setBvi(savedBvi);
  bviButtons.forEach((btn) => btn.addEventListener('click', function () {
    const enabled = !document.body.classList.contains('bvi-on');
    setBvi(enabled);
    try { localStorage.setItem('mfc-bvi', enabled ? '1' : '0'); } catch (_) { /* не критично */ }
  }));
}

// Чек-лист: отметки сохраняются локально, без отправки данных на сервер.
const checklistInputs = Array.from(document.querySelectorAll('[data-check]'));
const progressLabel = document.getElementById('check-progress');
const progressBar = document.getElementById('check-progress-bar');
const checklistKey = 'mfc-baby-documents-checklist-v1';
function readChecklist() {
  try { return JSON.parse(localStorage.getItem(checklistKey) || '{}'); }
  catch (_) { return {}; }
}
function updateChecklist(save) {
  const checked = checklistInputs.filter((input) => input.checked).length;
  if (progressLabel) progressLabel.textContent = `${checked} из ${checklistInputs.length}`;
  if (progressBar) progressBar.style.width = `${checklistInputs.length ? checked / checklistInputs.length * 100 : 0}%`;
  if (save) {
    const state = {};
    checklistInputs.forEach((input) => { state[input.dataset.check] = input.checked; });
    try { localStorage.setItem(checklistKey, JSON.stringify(state)); } catch (_) { /* чек-лист остаётся рабочим без хранилища */ }
  }
}
const checklistState = readChecklist();
checklistInputs.forEach((input) => {
  input.checked = checklistState[input.dataset.check] === true;
  input.addEventListener('change', () => updateChecklist(true));
});
updateChecklist(false);
const resetButton = document.getElementById('check-reset');
if (resetButton) resetButton.addEventListener('click', () => {
  checklistInputs.forEach((input) => { input.checked = false; });
  updateChecklist(true);
});
