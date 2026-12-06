// Case-file motion system: intro → gavel dock → stacking folders → typed headings.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => window.innerWidth < 768;
const $ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) => ctx.querySelector<T>(sel as string) as T | null;
const $$ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) => [...ctx.querySelectorAll<T>(sel as string)] as T[];
const headerH = () => parseFloat(getComputedStyle(root).getPropertyValue('--header-h')) || 76;

/* ------------------------------------------------------------------
   Smooth scrolling
   ------------------------------------------------------------------ */
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

const scrollToY = (y: number) => {
  if (lenis) lenis.scrollTo(y, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
};

// In-page anchors: folders are sticky, so we target the zero-height anchor
// placed before each folder (its natural document position).
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
  if (!a) return;
  const url = new URL(a.href, location.href);
  if (url.pathname !== location.pathname) return;
  const id = decodeURIComponent(url.hash.slice(1));
  const target = id && document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  const y = id === 'top' ? 0 : target.getBoundingClientRect().top + window.scrollY - headerH();
  scrollToY(Math.max(0, y));
  history.replaceState(null, '', `#${id}`);
});

/* ------------------------------------------------------------------
   Typewriter: split text into per-character spans (keeps nested markup)
   ------------------------------------------------------------------ */
function splitChars(el: HTMLElement): HTMLElement[] {
  if (el.dataset.split) return $$<HTMLElement>('.tw-c', el);
  el.dataset.split = '1';
  el.setAttribute('aria-label', (el.textContent ?? '').replace(/\s+/g, ' ').trim());
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  const chars: HTMLElement[] = [];
  nodes.forEach((node) => {
    const frag = document.createDocumentFragment();
    (node.textContent ?? '').split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) return frag.append(' ');
      const word = document.createElement('span');
      word.className = 'tw-w';
      word.style.whiteSpace = 'nowrap';
      word.setAttribute('aria-hidden', 'true');
      for (const c of part) {
        const s = document.createElement('span');
        s.className = 'tw-c';
        s.textContent = c;
        word.append(s);
        chars.push(s);
      }
      frag.append(word);
    });
    node.replaceWith(frag);
  });
  return chars;
}

function typeOut(el: HTMLElement, opts: { speed?: number; maxDuration?: number } = {}) {
  const chars = splitChars(el);
  const speed = Math.min(opts.speed ?? Number(el.dataset.typeSpeed ?? 0.03), (opts.maxDuration ?? 2.2) / Math.max(chars.length, 1));
  const caret = document.createElement('span');
  caret.className = 'tw-caret';
  caret.setAttribute('aria-hidden', 'true');
  gsap.set(chars, { opacity: 0 });
  el.style.visibility = 'visible';
  const tl = gsap.timeline();
  tl.to(chars, {
    opacity: 1,
    duration: 0.001,
    ease: 'none',
    stagger: {
      each: speed,
      onStart() {
        (this.targets()[0] as HTMLElement).after(caret);
      },
    },
  });
  // highlighter swipe once the line is typed
  $$<HTMLElement>('[data-hl]', el).forEach((hl) => tl.to(hl, { '--hl': 1, duration: 0.6, ease: 'power2.inOut' }, '>-0.1'));
  tl.call(() => {
    gsap.delayedCall(1.4, () => caret.remove());
  });
  return tl;
}

/* ------------------------------------------------------------------
   Folders: sticky offsets + "covered" effect as the next folder slides up
   ------------------------------------------------------------------ */
const folders = $$<HTMLElement>('[data-folder]');
const anchors = $$<HTMLElement>('[data-folder-anchor]');

function layoutFolders() {
  const hh = headerH();
  folders.forEach((f) => {
    const base = f.classList.contains('hero-folder') ? 0 : hh;
    const stick = Math.min(base, window.innerHeight - f.offsetHeight);
    f.style.setProperty('--stick', `${stick}px`);
    f.style.setProperty('--oy', `${-stick + window.innerHeight / 2}px`);
  });
}
layoutFolders();
ScrollTrigger.addEventListener('refreshInit', layoutFolders);

if (!reduced) {
  folders.slice(0, -1).forEach((folder, i) => {
    const next = anchors[i + 1];
    const inner = $('[data-folder-inner]', folder);
    const shade = $('[data-folder-shade]', folder);
    if (!next || !inner) return;
    gsap
      .timeline({
        scrollTrigger: { trigger: next, start: 'top bottom', end: () => `top ${headerH()}px`, scrub: true, invalidateOnRefresh: true },
      })
      .to(inner, { scale: () => (isMobile() ? 0.95 : 0.92), rotation: i % 2 ? 0.4 : -0.4, ease: 'none' }, 0)
      .to(shade, { opacity: 0.55, ease: 'none' }, 0);
  });
}

/* ------------------------------------------------------------------
   Gavel: lives in a fixed layer; docks into the corner seal on scroll
   ------------------------------------------------------------------ */
const dock = $('[data-gavel]');
const stage = $('[data-gavel-stage]');
const slot = $('[data-gavel-slot]');
const seal = $('[data-seal]');
const evidence = $('[data-evidence]');

function gavelGeometry() {
  // natural (scroll = 0) position of the slot: hero anchor is the document origin
  const heroFolder = slot!.closest<HTMLElement>('[data-folder]')!;
  const heroAnchor = anchors[0];
  const slotR = slot!.getBoundingClientRect();
  const folderR = heroFolder.getBoundingClientRect();
  const anchorTop = heroAnchor.getBoundingClientRect().top + window.scrollY;
  const w = slotR.width;
  const h = slotR.height;
  const startX = slotR.left;
  const startY = anchorTop + (slotR.top - folderR.top);
  const sealR = seal!.getBoundingClientRect();
  const sealSize = seal!.offsetWidth;
  const endScale = (sealSize * 0.84) / w;
  const cx = sealR.left + sealR.width / 2;
  const cy = sealR.top + sealR.height / 2;
  return { w, h, startX, startY, endScale, endX: cx - (w * endScale) / 2, endY: cy - (h * endScale) / 2 - sealSize * 0.03 };
}

let geo = dock && slot && seal ? gavelGeometry() : null;

if (dock && stage && slot && seal && geo) {
  const sizeDock = () => {
    geo = gavelGeometry();
    dock.style.width = `${geo.w}px`;
  };
  sizeDock();
  // geometry is measured from the slot (not the dock), so no transform reset is needed
  ScrollTrigger.addEventListener('refreshInit', sizeDock);

  gsap
    .timeline({
      scrollTrigger: { start: 0, end: () => window.innerHeight * 0.95, scrub: reduced ? true : 0.5, invalidateOnRefresh: true },
    })
    .fromTo(
      dock,
      { x: () => geo!.startX, y: () => geo!.startY, scale: 1 },
      { x: () => geo!.endX, y: () => geo!.endY, scale: () => geo!.endScale, ease: 'sine.inOut', duration: 1 },
      0,
    )
    .fromTo('.gv-shadow', { opacity: 1 }, { opacity: 0, duration: 0.4 }, 0.3)
    .fromTo(seal, { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, ease: 'back.out(1.7)', duration: 0.45 }, 0.55)
    .fromTo(evidence, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.25);

  // hammer gives a little tap when you hover the docked seal
  const hammer = $('.gv-hammer', dock);
  const cast = $('.gv-cast', dock);
  dock.addEventListener('mouseenter', () => {
    if (reduced || !hammer) return;
    gsap.timeline()
      .to(hammer, { rotation: 24, svgOrigin: '363 181', duration: 0.18, ease: 'power2.out' })
      .to(cast, { opacity: 0.3, duration: 0.18 }, 0)
      .to(hammer, { rotation: 0, svgOrigin: '363 181', duration: 0.22, ease: 'bounce.out' })
      .to(cast, { opacity: 1, duration: 0.12 }, '<');
  });
}

/* ------------------------------------------------------------------
   Hero entrance (after the intro, or immediately on repeat visits)
   ------------------------------------------------------------------ */
function heroIn() {
  const sheet = $('[data-hero-sheet]');
  const polaroid = $('[data-polaroid]');
  const title = $('.hero-folder [data-type]');
  const reveals = $$('.hero-folder [data-reveal]');
  if (reduced) return;
  const tl = gsap.timeline();
  if (sheet) tl.fromTo(sheet, { y: 60, opacity: 0, rotation: -3 }, { y: 0, opacity: 1, rotation: -0.6, duration: 0.8, ease: 'power3.out' });
  if (polaroid)
    tl.fromTo(polaroid, { y: -260, opacity: 0, rotation: -18 }, { y: 0, opacity: 1, rotation: 3, duration: 1, ease: 'back.out(1.3)' }, 0.25);
  if (title) tl.add(typeOut(title, { maxDuration: 1.8 }), 0.45);
  tl.fromTo(reveals, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.12, ease: 'power2.out' }, '>-0.4');
}

/* ------------------------------------------------------------------
   Opening sequence: closed case folder → gavel strike → stamp → cover opens
   ------------------------------------------------------------------ */
function runIntro() {
  const intro = $('[data-intro]');
  if (!intro || !dock || !stage || !geo) return finishIntro();
  window.scrollTo(0, 0);
  lenis?.stop();

  const cover = $('[data-cover]', intro)!;
  const desk = $('.intro-desk', intro)!;
  const title = $('[data-cover-title]', intro)!;
  const stamp = $('[data-cover-stamp] .stamp', intro)!;
  const rings = $$('[data-shock] i', intro);
  const hammer = $('.gv-hammer', dock)!;
  const block = $('.gv-block', dock)!;
  const cast = $('.gv-cast', dock)!;
  const skip = $('[data-skip]', intro)!;

  // place the gavel big, over the lower centre of the cover
  const g = gavelGeometry();
  const target = isMobile() ? window.innerWidth * 0.92 : Math.min(820, window.innerWidth * 0.6);
  const k = target / g.w;
  const dx = window.innerWidth / 2 - (g.startX + g.w / 2);
  const dy = window.innerHeight * (isMobile() ? 0.66 : 0.62) - (g.startY + g.h / 2);
  gsap.set(stage, { x: dx, y: dy, scale: k });
  const titleChars = splitChars(title);
  gsap.set(titleChars, { opacity: 0 });
  gsap.set(stamp, { opacity: 0 });

  const tl = gsap.timeline({ onComplete: finishIntro });
  gsap.set(dock, { visibility: 'visible' });
  tl.fromTo(cover, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' })
    .from(block, { y: -40, opacity: 0, duration: 0.45, ease: 'power2.out' }, 0.25)
    .from(hammer, { opacity: 0, duration: 0.3 }, 0.35)
    .to(titleChars, { opacity: 1, duration: 0.001, stagger: 0.07 }, 0.45)
    // lift…
    .to(hammer, { rotation: 36, svgOrigin: '363 181', duration: 0.6, ease: 'power2.out' }, 0.8)
    .to(cast, { opacity: 0.15, scale: 1.5, svgOrigin: '160 234', duration: 0.6, ease: 'power2.out' }, 0.8)
    .to(cast, { opacity: 1, scale: 1, svgOrigin: '160 234', duration: 0.15, ease: 'power4.in' }, 1.5)
    // …and strike
    .to(hammer, { rotation: -2, svgOrigin: '363 181', duration: 0.15, ease: 'power4.in' }, 1.5)
    .addLabel('impact')
    .to(block, { scaleY: 0.9, transformOrigin: '50% 100%', duration: 0.06, yoyo: true, repeat: 1 }, 'impact')
    .fromTo(rings, { scale: 0.3, opacity: 0.9 }, { scale: 3.2, opacity: 0, duration: 0.8, stagger: 0.07, ease: 'power2.out', immediateRender: false }, 'impact')
    .to(cover, { keyframes: { x: [-10, 8, -6, 4, -2, 0] }, duration: 0.4, ease: 'none' }, 'impact')
    .fromTo(stamp, { scale: 2.8, opacity: 0, rotation: -24 }, { scale: 1, opacity: 0.85, rotation: -9, duration: 0.24, ease: 'power4.in', immediateRender: false }, 'impact+=0.08')
    .to(hammer, { rotation: 9, svgOrigin: '363 181', duration: 0.18, ease: 'power2.out' }, 'impact+=0.05')
    .to(hammer, { rotation: 0, svgOrigin: '363 181', duration: 0.4, ease: 'bounce.out' }, 'impact+=0.23')
    // the folder opens and the gavel settles onto the desk beside the file
    .to(cover, { rotationY: -108, duration: 1.15, ease: 'power3.inOut' }, 'impact+=0.85')
    .to(cover, { opacity: 0, duration: 0.3 }, 'impact+=1.7')
    .to(desk, { opacity: 0, duration: 0.7, ease: 'power1.inOut' }, 'impact+=1.15')
    .to(stage, { x: 0, y: 0, scale: 1, duration: 1.15, ease: 'power3.inOut' }, 'impact+=0.85');

  const skipIt = () => tl.progress(1);
  skip.addEventListener('click', skipIt);
  window.addEventListener('keydown', (e) => e.key === 'Escape' && skipIt(), { once: true });
}

function finishIntro() {
  $('[data-intro]')?.remove();
  root.classList.remove('intro-play');
  try {
    sessionStorage.setItem('yl-intro', '1');
  } catch {}
  if (stage) gsap.set(stage, { x: 0, y: 0, scale: 1 });
  if (dock) gsap.set(dock, { visibility: 'visible' });
  lenis?.start();
  ScrollTrigger.refresh();
  heroIn();
}

/* ------------------------------------------------------------------
   Scroll reveals for every other folder
   ------------------------------------------------------------------ */
function initReveals() {
  if (reduced) {
    $$('[data-type]').forEach((el) => (el.style.visibility = 'visible'));
    return;
  }
  const inHero = (el: Element) => !!el.closest('.hero-folder');

  $$<HTMLElement>('[data-type]').filter((el) => !inHero(el)).forEach((el) => {
    ScrollTrigger.create({ trigger: el, start: 'top 82%', once: true, onEnter: () => typeOut(el) });
  });

  $$<HTMLElement>('[data-reveal]').filter((el) => !inHero(el)).forEach((el) => {
    gsap.fromTo(el, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  // cards are "dealt" onto the folder
  $$<HTMLElement>('[data-deal]').forEach((list) => {
    const items = [...list.children] as HTMLElement[];
    gsap.fromTo(
      items,
      { y: 120, opacity: 0, rotation: () => gsap.utils.random(-8, 8), transition: 'none' },
      {
        y: 0,
        opacity: 1,
        rotation: (i: number, el: HTMLElement) => parseFloat(getComputedStyle(el).getPropertyValue('--r')) || 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        clearProps: 'transform,transition',
        scrollTrigger: { trigger: list, start: 'top 85%', once: true },
      },
    );
  });

  // rubber stamps slam in
  $$<HTMLElement>('[data-stamp]')
    .filter((el) => !el.closest('[data-intro], .card-stamp, .hero-folder'))
    .forEach((el) => {
      const r = parseFloat(getComputedStyle(el).getPropertyValue('--r')) || -8;
      gsap.fromTo(
        el,
        { scale: 2.6, opacity: 0, rotation: r - 16 },
        { scale: 1, opacity: 0.82, rotation: r, duration: 0.3, ease: 'power4.in', scrollTrigger: { trigger: el, start: 'top 85%', once: true } },
      );
    });

  // FAQ answers are typed when a question is opened
  $$<HTMLDetailsElement>('[data-faq]').forEach((d) => {
    d.addEventListener('toggle', () => {
      const a = $('[data-answer]', d);
      if (d.open && a) typeOut(a, { speed: 0.012, maxDuration: 1.2 });
    });
  });
}

/* ------------------------------------------------------------------
   Boot
   ------------------------------------------------------------------ */
initReveals();
if (root.classList.contains('intro-play')) {
  // keep the page at the top and wait for fonts so nothing re-measures mid-intro
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 1500))]).then(() => {
    ScrollTrigger.refresh();
    runIntro();
  });
} else {
  heroIn();
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

// late layout changes (images, fonts) — refresh once, but never during the intro
window.addEventListener('load', () => {
  if (!root.classList.contains('intro-play')) ScrollTrigger.refresh();
});
