const menuButton = document.querySelector('.toggle');
const menu = document.querySelector('#menu');

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
}

menuButton.addEventListener('click', () => {
  setMenu(menuButton.getAttribute('aria-expanded') === 'false');
});

menu.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const formatNumber = new Intl.NumberFormat('pt-BR');

function animateCounters() {
  const counters = [...document.querySelectorAll('.count')];
  const start = performance.now();

  function frame(now) {
    const progress = reducedMotion.matches ? 1 : Math.min((now - start) / 1250, 1);
    const eased = 1 - (1 - progress) ** 3;
    for (const counter of counters) {
      const number = Math.floor(Number(counter.dataset.target) * eased);
      counter.textContent = formatNumber.format(number) + counter.dataset.suffix;
    }
    if (progress < 1) requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

if (!reducedMotion.matches && 'IntersectionObserver' in window && document.querySelector('.metrics')) {
  const metrics = document.querySelector('.metrics');
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    animateCounters();
  }, { threshold: 0.35 });
  observer.observe(metrics);
}

for (const carousel of document.querySelectorAll('[data-carousel]')) {
  const track = carousel.querySelector('[data-track]');
  const previous = carousel.querySelector('[data-prev]');
  const next = carousel.querySelector('[data-next]');
  const play = carousel.querySelector('[data-play]');
  const delay = track.id === 'quote-track' ? 8500 : 3100;
  let visible = false;
  let hovered = false;
  let paused = false;
  let timer;

  function updateControls() {
    previous.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
  }

  function step(direction) {
    const item = track.firstElementChild;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const distance = item.getBoundingClientRect().width + gap;
    track.scrollBy({ left: distance * direction, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }

  function schedule() {
    clearTimeout(timer);
    if (paused || hovered || !visible || reducedMotion.matches || document.hidden ||
        carousel.contains(document.activeElement)) return;

    timer = setTimeout(() => {
      if (next.disabled) track.scrollTo({ left: 0, behavior: 'smooth' });
      else step(1);
      schedule();
    }, delay);
  }

  previous.addEventListener('click', () => { step(-1); schedule(); });
  next.addEventListener('click', () => { step(1); schedule(); });
  play.addEventListener('click', () => {
    paused = !paused;
    play.textContent = paused ? '▶' : 'Ⅱ';
    play.setAttribute('aria-label', paused ? 'Retomar rotação automática' : 'Pausar rotação automática');
    schedule();
  });
  carousel.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    schedule();
  });
  carousel.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  carousel.addEventListener('focusin', schedule);
  carousel.addEventListener('focusout', () => requestAnimationFrame(schedule));
  track.addEventListener('scroll', updateControls, { passive: true });
  track.addEventListener('pointerdown', schedule, { passive: true });
  window.addEventListener('resize', updateControls);
  document.addEventListener('visibilitychange', schedule);
  function applyMotionPreference() {
    play.hidden = reducedMotion.matches;
    schedule();
  }
  reducedMotion.addEventListener('change', applyMotionPreference);

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, { threshold: 0.25 });
  observer.observe(track);
  updateControls();
  applyMotionPreference();
}
