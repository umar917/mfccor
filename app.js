'use strict';

// Персонажи разговаривают только пока соответствующий экран находится в поле зрения.
// Каждая реплика получает паузу по длине текста, чтобы посетитель успевал прочитать её.
const scenes = [...document.querySelectorAll('.hero-scene, .about-scene, .topics-scene')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const timers = new Map();

const splitMessages = (node, key = 'messages') => (node?.dataset[key] || '').split('|').map(s => s.trim()).filter(Boolean);
const readDuration = text => {
  const words = text.trim().split(/\s+/).length;
  return Math.min(8500, Math.max(5200, 2800 + words * 310));
};
const speakDuration = text => Math.min(2800, Math.max(1300, 650 + text.trim().split(/\s+/).length * 115));

function changeText(node, value) {
  if (!node || !value) return;
  if (reducedMotion) {
    node.textContent = value;
    return;
  }
  node.classList.add('is-changing');
  window.setTimeout(() => {
    node.textContent = value;
    node.classList.remove('is-changing');
  }, 360);
}

function startSpeech(scene) {
  if (timers.has(scene)) return;

  const textNodes = [...scene.querySelectorAll('.speech-text[data-messages]')];
  const titleNodes = [...scene.querySelectorAll('.speech-title[data-titles]')];
  if (!textNodes.length && !titleNodes.length) return;

  const messageSets = textNodes.map(splitMessages);
  const titleSets = titleNodes.map(node => splitMessages(node, 'titles'));
  // Первая реплика уже показана в HTML; следующей будет вторая.
  let index = 1;
  let timeoutId = null;
  let speakTimeoutId = null;
  let active = true;

  const say = () => {
    if (!active || !scene.classList.contains('is-active')) return;

    const currentMessages = messageSets.map(set => set[index % Math.max(set.length, 1)] || '');
    const currentTitles = titleSets.map(set => set[index % Math.max(set.length, 1)] || '');

    textNodes.forEach((node, i) => changeText(node, currentMessages[i]));
    titleNodes.forEach((node, i) => changeText(node, currentTitles[i]));

    const longest = [...currentMessages, ...currentTitles].join(' ');
    const duration = readDuration(longest);
    const speechDuration = speakDuration(longest);

    if (!reducedMotion) {
      scene.classList.add('has-speaking');
      const character = scene.querySelector('.stork-welcome-head, .stork-info, .stork-swaddles');
      if (character) character.classList.add('is-speaking');
      speakTimeoutId = window.setTimeout(() => {
        scene.classList.remove('has-speaking');
        if (character) character.classList.remove('is-speaking');
      }, speechDuration);
    }

    index += 1;
    timeoutId = window.setTimeout(say, duration);
  };

  // Дать посетителю рассмотреть экран до первой смены сообщения.
  timeoutId = window.setTimeout(say, 6200);
  timers.set(scene, () => {
    active = false;
    window.clearTimeout(timeoutId);
    window.clearTimeout(speakTimeoutId);
    scene.classList.remove('has-speaking');
    scene.querySelectorAll('.is-speaking, .is-changing').forEach(node => {
      node.classList.remove('is-speaking', 'is-changing');
    });
  });
}

function stopSpeech(scene) {
  const stop = timers.get(scene);
  if (stop) stop();
  timers.delete(scene);
}

// Первое приветствие запускается сразу после загрузки: посетитель не должен ждать,
 // пока браузер сообщит IntersectionObserver о видимости первого экрана.
const heroScene = document.querySelector('.hero-scene');
if (heroScene) {
  const heroRect = heroScene.getBoundingClientRect();
  if (heroRect.bottom > 0 && heroRect.top < window.innerHeight) {
    heroScene.classList.add('is-active');
    startSpeech(heroScene);
  }
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const scene = entry.target;
      if (entry.isIntersecting) {
        scene.classList.add('is-active');
        startSpeech(scene);
      } else {
        stopSpeech(scene);
        scene.classList.remove('is-active');
      }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
  scenes.forEach(scene => observer.observe(scene));
} else {
  scenes.forEach(scene => {
    scene.classList.add('is-active');
    startSpeech(scene);
  });
}

// Появление прочих блоков страницы.
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('is-visible'));
}
