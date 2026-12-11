import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin);

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PHONE = '+46735671697';

/* theme */
const themeBtn = $('.theme');
const metaTheme = $('meta[name="theme-color"]');
const applyTheme = (t) => {
  document.documentElement.dataset.theme = t;
  localStorage.setItem('theme', t);
  metaTheme.content = t === 'light' ? '#f5f1e8' : '#07070a';
  themeBtn.setAttribute('aria-label', t === 'light' ? 'Byt till mörkt tema' : 'Byt till ljust tema');
};
applyTheme(document.documentElement.dataset.theme || 'dark');
themeBtn.addEventListener('click', (e) => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  if (!document.startViewTransition || reduced) return applyTheme(next);
  const x = e.clientX || innerWidth - 60, y = e.clientY || 40;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => applyTheme(next)).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 700, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
    );
  });
});

/* clock + year */
const clock = $('[data-clock]');
const tick = () => {
  if (clock) clock.textContent = new Intl.DateTimeFormat('sv-SE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Stockholm' }).format(new Date());
};
tick();
setInterval(tick, 15000);
$$('[data-year]').forEach((e) => (e.textContent = new Date().getFullYear()));

/* smooth scroll */
let lenis;
if (!reduced) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollTo = (target) => (lenis ? lenis.scrollTo(target, { offset: -60 }) : target.scrollIntoView({ behavior: 'smooth' }));

/* anchors + mobile nav */
const burger = $('.burger');
const mnav = $('.mnav');
const toggleNav = (open) => {
  burger.setAttribute('aria-expanded', open);
  mnav.classList.toggle('is-open', open);
  mnav.setAttribute('aria-hidden', !open);
  open ? lenis?.stop() : lenis?.start();
};
burger.addEventListener('click', () => toggleNav(burger.getAttribute('aria-expanded') !== 'true'));
$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const t = id === '#top' ? document.body : $(id);
    if (!t) return;
    e.preventDefault();
    toggleNav(false);
    scrollTo(id === '#top' ? 0 : t);
  })
);

/* nav state */
const nav = $('.nav');
const callbar = $('.callbar');
let lastY = 0;
ScrollTrigger.create({
  start: 0,
  end: 'max',
  onUpdate: (self) => {
    const y = self.scroll();
    nav.classList.toggle('is-scrolled', y > 40);
    nav.classList.toggle('is-hidden', y > 600 && y > lastY && !mnav.classList.contains('is-open'));
    callbar.classList.toggle('is-visible', y > window.innerHeight * 0.6);
    lastY = y;
  },
});

/* cursor */
const cursor = $('.cursor');
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const dot = $('.cursor__dot'), ring = $('.cursor__ring');
  const dx = gsap.quickTo(dot, 'x', { duration: 0.08 }), dy = gsap.quickTo(dot, 'y', { duration: 0.08 });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
  addEventListener('mousemove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
  $$('a, button, summary, .routes__list li, .chip').forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add(el.dataset.cursor === 'call' ? 'is-call' : 'is-hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-call', 'is-hover'));
  });

  /* magnetic */
  $$('.magnetic').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, .4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, .4)' });
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.3);
      yTo((e.clientY - r.top - r.height / 2) * 0.4);
    });
    el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
  });

  /* tilt cards */
  $$('.tilt').forEach((card) => {
    const rX = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' });
    const rY = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' });
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', `${px * 100}%`);
      card.style.setProperty('--my', `${py * 100}%`);
      rY((px - 0.5) * 14);
      rX((0.5 - py) * 14);
    });
    card.addEventListener('mouseleave', () => { rX(0); rY(0); });
  });
}

/* booking form -> SMS */
const form = $('#bookForm');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const note = $('.form__note');
  let ok = true;
  $$('[required]', form).forEach((i) => {
    const bad = !i.value.trim();
    i.closest('.field').classList.toggle('is-error', bad);
    if (bad) ok = false;
  });
  if (!ok) {
    note.textContent = 'Fyll i de markerade fälten.';
    gsap.fromTo(form, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, .3)' });
    return;
  }
  const d = Object.fromEntries(new FormData(form));
  const extras = new FormData(form).getAll('extra');
  const msg = [
    'Hej Älvsjö Taxi! Jag vill boka en resa:',
    `Från: ${d.from}`,
    `Till: ${d.to}`,
    `När: ${d.date} kl ${d.time}`,
    `Resenärer: ${d.pax}`,
    d.phone && `Telefon: ${d.phone}`,
    extras.length && `Önskemål: ${extras.join(', ')}`,
    `Namn: ${d.name}`,
  ].filter(Boolean).join('\n');
  const sep = /iPhone|iPad|iPod|Mac/.test(navigator.userAgent) ? '&' : '?';
  location.href = `sms:${PHONE}${sep}body=${encodeURIComponent(msg)}`;
  note.textContent = 'Din SMS-app öppnas med bokningen ifylld. Inget hände? Ring 073-567 16 97.';
});

/* routes */
const routeItems = $$('.routes__list li');
const mapCar = $('#mapCar');
let routeTween, routeIdx = 0, routeTimer;
const showRoute = (i) => {
  routeIdx = i;
  routeItems.forEach((li, j) => li.classList.toggle('is-active', j === i));
  const id = routeItems[i].dataset.route;
  $$('.route').forEach((p) => p.classList.remove('is-draw'));
  const path = $('#' + id);
  const len = path.getTotalLength();
  path.classList.add('is-draw');
  routeTween?.kill();
  routeTween = gsap.timeline()
    .fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, 0)
    .to(mapCar, { duration: 1.6, ease: 'power2.inOut', motionPath: { path, align: path, alignOrigin: [0.5, 0.5] } }, 0);
};
routeItems.forEach((li, i) => {
  li.addEventListener('click', () => { showRoute(i); clearInterval(routeTimer); });
  li.addEventListener('mouseenter', () => { if (routeIdx !== i) showRoute(i); clearInterval(routeTimer); });
});
ScrollTrigger.create({
  trigger: '.routes',
  start: 'top 60%',
  once: true,
  onEnter: () => {
    showRoute(0);
    routeTimer = setInterval(() => showRoute((routeIdx + 1) % routeItems.length), 4200);
  },
});

/* counters */
const counters = () =>
  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count;
    const o = { v: end > 1000 ? end - 40 : 0 };
    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter: () => gsap.to(o, { v: end, duration: 2, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(o.v)) }),
    });
  });

/* ---------- ANIMATIONS ---------- */
function intro() {
  const tl = gsap.timeline();
  const split = SplitText.create('.hero__title', { type: 'lines,words', mask: 'lines' });
  tl.from(split.words, { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.06 })
    .from('.hero .reveal-up', { y: 30, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.1 }, '-=.9')
    .from('.nav > *', { y: -30, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, '-=1')
    .from('.skyline--far', { yPercent: 30, opacity: 0, duration: 1.6, ease: 'power3.out' }, 0)
    .from('.skyline--near', { yPercent: 40, opacity: 0, duration: 1.6, ease: 'power3.out' }, 0.1)
    .from('.moon', { y: 60, opacity: 0, duration: 2, ease: 'power3.out' }, 0)
    .from('.carwrap', { x: () => window.innerWidth, duration: 2.2, ease: 'expo.out' }, 0.2)
    .from('.beam', { autoAlpha: 0, scaleX: 0.3, duration: 1.2, ease: 'power2.out' }, 1.2)
    .from('.hero__scroll', { opacity: 0, duration: 1 }, 1.4);
  return tl;
}

function scrollAnimations() {
  // hero: car drives away + parallax
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } })
    .to('.carwrap', { x: () => -window.innerWidth * 1.1, ease: 'power1.in' }, 0)
    .to('.hero__content', { yPercent: -25, opacity: 0, ease: 'none' }, 0)
    .to('.skyline--far', { yPercent: 18, ease: 'none' }, 0)
    .to('.moon', { yPercent: 80, ease: 'none' }, 0);

  // section headings
  $$('[data-split]').forEach((el) => {
    if (el.closest('.hero')) return;
    const s = SplitText.create(el, { type: 'lines,words', mask: 'lines' });
    gsap.from(s.words, {
      yPercent: 115, duration: 1.2, ease: 'expo.out', stagger: 0.05,
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });

  // eyebrows
  $$('.eyebrow').forEach((el) => {
    if (el.closest('.hero')) return;
    gsap.from(el, { opacity: 0, x: -20, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  // manifest word scrub
  const mt = $('[data-words]');
  const ms = SplitText.create(mt, { type: 'words', wordsClass: 'w' });
  gsap.to(ms.words, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: mt, start: 'top 80%', end: 'bottom 45%', scrub: true } });

  // stats & cards
  gsap.from('.stat', { y: 50, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.stats', start: 'top 85%' } });
  gsap.from('.card', { y: 90, opacity: 0, rotateX: -12, duration: 1.2, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: '.cards', start: 'top 80%' } });
  gsap.from('.steps__list li', { y: 60, opacity: 0, duration: 1.1, stagger: 0.15, ease: 'expo.out', scrollTrigger: { trigger: '.steps__list', start: 'top 80%' } });
  gsap.from('.routes__list li', { x: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.routes__list', start: 'top 80%' } });
  gsap.from('.map', { scale: 0.92, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.map', start: 'top 85%' } });
  gsap.from('.form', { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.form', start: 'top 85%' } });
  gsap.from('.faq details', { y: 30, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.faq__list', start: 'top 85%' } });
  gsap.from('.final .btn', { scale: 0.8, opacity: 0, duration: 1.2, ease: 'elastic.out(1, .5)', scrollTrigger: { trigger: '.final .btn', start: 'top 90%' } });
  gsap.fromTo('.final__glow', { scale: 0.4, opacity: 0 }, { scale: 1.1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'center center', scrub: true } });
  gsap.from('.foot__big', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  gsap.to('.marquee__track', { skewX: -8, ease: 'none', scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: true } });

  const mm = gsap.matchMedia();

  // fleet showcase (pinned on desktop)
  mm.add('(min-width: 761px)', () => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.fleet', start: 'top top', end: '+=180%', pin: true, scrub: 1 } });
    tl.from('.carimg--fleet', { scale: 0.45, yPercent: 25, opacity: 0, filter: 'blur(12px)', ease: 'power3.out', duration: 1 }, 0)
      .from('.fleet__bgword', { xPercent: -30, opacity: 0, duration: 1 }, 0)
      .from('.spot', { opacity: 0, scale: 0.5, duration: 0.8 }, 0.3)
      .from('.specs li', { y: 40, opacity: 0, stagger: 0.1, duration: 0.5 }, 0.5)
      .to('.fleet__bgword', { xPercent: -60, duration: 1 }, 1)
      .to('.carimg--fleet', { scale: 1.12, duration: 1 }, 1);
  });
  mm.add('(max-width: 760px)', () => {
    gsap.from('.carimg--fleet', { scale: 0.6, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.fleet__stage', start: 'top 80%' } });
    gsap.from('.specs li', { y: 30, opacity: 0, stagger: 0.1, duration: 1, scrollTrigger: { trigger: '.specs', start: 'top 90%' } });
  });

  // perks horizontal scroll
  mm.add('(min-width: 761px)', () => {
    const track = $('.perks__track');
    gsap.to(track, {
      x: () => -(track.scrollWidth - window.innerWidth),
      ease: 'none',
      scrollTrigger: { trigger: '.perks', start: 'top top', end: () => '+=' + (track.scrollWidth - window.innerWidth), pin: true, scrub: 1, invalidateOnRefresh: true },
    });
  });
  mm.add('(max-width: 760px)', () => {
    $('.perks').style.overflowX = 'auto';
    gsap.from('.perk', { y: 40, opacity: 0, stagger: 0.08, duration: 1, scrollTrigger: { trigger: '.perks', start: 'top 80%' } });
  });

  counters();
}

/* preloader */
function loader() {
  return new Promise((resolve) => {
    if (reduced || sessionStorage.getItem('at-seen')) {
      $('.loader').remove();
      return resolve();
    }
    document.body.classList.add('is-loading');
    const count = $('.loader__count');
    const o = { v: 0 };
    gsap.timeline({
      onComplete: () => {
        sessionStorage.setItem('at-seen', '1');
        document.body.classList.remove('is-loading');
        $('.loader').remove();
      },
    })
      .to('.loader__word span', { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05 }, 0)
      .to('.loader__road i', { scaleX: 1, duration: 1.4, ease: 'power2.inOut' }, 0.1)
      .to(o, { v: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => (count.textContent = Math.round(o.v)) }, 0.1)
      .to('.loader__word span', { yPercent: -110, duration: 0.7, ease: 'expo.in', stagger: 0.03 }, 1.6)
      .add(resolve, 2.0)
      .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, 2.0);
  });
}

document.fonts.ready.then(async () => {
  if (reduced) {
    $('.loader')?.remove();
    counters();
    return;
  }
  gsap.set('.loader__word span', { yPercent: 110 });
  await loader();
  intro();
  scrollAnimations();
  ScrollTrigger.refresh();
});
