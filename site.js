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
  const delay = track.id === 'quote-track' ? 8500 : 3100;
  let visible = false;
  let hovered = false;
  let timer;

  function advance() {
    const lastPosition = track.scrollWidth - track.clientWidth;
    if (lastPosition <= 2) return;
    if (track.scrollLeft >= lastPosition - 2) {
      track.scrollTo({ left: 0, behavior: 'smooth' });
      return;
    }

    const itemWidth = track.firstElementChild.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: itemWidth + gap, behavior: 'smooth' });
  }

  function schedule() {
    clearTimeout(timer);
    if (!visible || hovered || reducedMotion.matches || document.hidden ||
        carousel.contains(document.activeElement)) return;

    timer = setTimeout(() => {
      advance();
      schedule();
    }, delay);
  }

  carousel.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    schedule();
  });
  carousel.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  carousel.addEventListener('focusin', schedule);
  carousel.addEventListener('focusout', () => requestAnimationFrame(schedule));
  track.addEventListener('pointerdown', schedule, { passive: true });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', schedule);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, { threshold: 0.25 });
    observer.observe(track);
  }
}

const header = document.querySelector('.header');
function updateHeader() {
  header.classList.toggle('is-scrolled', window.scrollY > 24);
}

window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('pageshow', updateHeader);
updateHeader();
