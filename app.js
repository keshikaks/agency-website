const $ = (selector) => document.querySelector(selector);
const dialog = $('dialog');
const smooth = window.ORBiSSmooth;
const reduced = smooth ? smooth.reduced : matchMedia('(prefers-reduced-motion: reduce)');

const icons = [
  '<circle cx="19" cy="15" r="7"/><path d="M5 39v-3a14 12 0 0 1 28 0v3M31 9a7 7 0 0 1 0 13m6 4q7 3 6 13"/>',
  '<rect x="4" y="7" width="40" height="34" rx="4"/><path d="M4 15h40M16 23l-5 5 5 5m16-10 5 5-5 5m-6-12-4 14"/>',
  '<circle cx="24" cy="24" r="20"/><ellipse cx="24" cy="24" rx="9" ry="20"/><path d="M4 24h40M8 12q16 8 32 0M8 36q16-8 32 0"/>',
  '<path d="M6 6l27 9 5 14-9 9-14-5zM6 6l14 14M26 41l15-15 4 4-15 15z"/><circle cx="23" cy="23" r="4"/>'
];

function openService(i) {
  const service = services[i];
  $('#title').textContent = service.name;
  $('#print').innerHTML = '<svg viewBox="0 0 320 225">' + art[i] + '</svg>';
  $('dialog dl').replaceChildren(
    ...service.items.map((item, j) => {
      const row = document.createElement('div');
      const title = document.createElement('dt');
      const description = document.createElement('dd');
      title.textContent = item;
      description.textContent = explanations[i][j];
      row.append(title, description);
      return row;
    })
  );
  $('#ask').onclick = () => {
    $('#category').selectedIndex = i + 1;
    dialog.close();
    smooth?.start();
  };
  dialog.showModal();
  dialog.scrollTop = 0;
  smooth?.stop();
}

services.forEach(({ name }, i) => {
  $('#category').add(new Option(name));
  for (const parent of [$('#menu'), $('#panes')]) {
    const button = document.createElement('button');
    button.setAttribute('aria-haspopup', 'dialog');
    button.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' +
      icons[i] +
      '</svg><span></span>';
    button.lastChild.textContent = name;
    if (parent.id === 'panes') button.innerHTML = preview(i);
    button.onclick = () => openService(i);
    parent.append(button);
  }
});

$('#close').onclick = () => dialog.close();
dialog.addEventListener('close', () => smooth?.start());

const buttons = [...$('#menu').children];
let current = 0;
function highlight() {
  buttons.forEach((b, i) => b.classList.toggle('active', i === current));
}
highlight();
setInterval(() => {
  if (reduced.matches || document.hidden || dialog.open || $('#menu').matches(':hover,:focus-within')) return;
  current = (current + 1) % buttons.length;
  highlight();
}, 2200);

function splitWordmark(el) {
  if (!el || el.querySelector('.wordmark')) return el?.querySelector('.wordmark') || null;
  const mask = document.createElement('span');
  mask.className = 'wordmark-mask';
  const inner = document.createElement('span');
  inner.className = 'wordmark';
  inner.append(...el.childNodes);
  mask.append(inner);
  el.replaceChildren(mask);
  return inner;
}

function splitTaglineWords(el) {
  if (!el) return [];
  const existing = [...el.querySelectorAll('.word')];
  if (existing.length) return existing;

  const fragment = document.createDocumentFragment();
  for (const node of [...el.childNodes]) {
    if (node.nodeType === Node.TEXT_NODE) {
      const tokens = node.textContent.split(/(\s+)/);
      for (const token of tokens) {
        if (!token) continue;
        if (/^\s+$/.test(token)) {
          fragment.append(document.createTextNode(token));
        } else {
          const mask = document.createElement('span');
          mask.className = 'word-mask';
          const word = document.createElement('span');
          word.className = 'word';
          word.textContent = token;
          mask.append(word);
          fragment.append(mask);
        }
      }
    } else {
      fragment.append(node);
    }
  }
  el.replaceChildren(fragment);
  return [...el.querySelectorAll('.word')];
}

function initHeroEntrance() {
  const root = document.documentElement;
  if (!window.gsap || reduced.matches) {
    root.classList.remove('has-motion');
    return;
  }

  const wordmark = splitWordmark($('.mast h1'));
  const words = splitTaglineWords($('.intro h2'));
  const available = $('.available');
  const introText = $('.intro p');
  const base = $('.base');
  const lid = $('.lid');
  const stageLabels = [...document.querySelectorAll('.stage > span')];

  gsap.set(wordmark, { yPercent: 108 });
  gsap.set(available, { y: 14, opacity: 0 });
  gsap.set(words, { yPercent: 112, opacity: 0 });
  gsap.set(introText, { y: 20, opacity: 0 });
  gsap.set(base, { y: 10, opacity: 0 });
  gsap.set(lid, { rotateX: -78, opacity: 0, transformPerspective: 1100 });
  gsap.set(stageLabels, { y: 14, opacity: 0 });

  root.classList.remove('has-motion');

  const heroTl = gsap.timeline({
    defaults: { overwrite: 'auto' },
    onComplete() {
      gsap.set([wordmark, ...words, available, introText, base, lid, ...stageLabels], {
        clearProps: 'transform,opacity,willChange',
      });
    },
  });

  heroTl
    .to(wordmark, { yPercent: 0, duration: 0.7, ease: 'power3.out' }, 0)
    .to(available, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }, 0.14)
    .to(words, { yPercent: 0, opacity: 1, duration: 0.52, stagger: 0.055, ease: 'power3.out' }, 0.22)
    .to(introText, { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out' }, 0.36)
    .to(base, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' }, 0.42)
    .to(lid, { opacity: 1, duration: 0.24, ease: 'power1.out' }, 0.48)
    .to(lid, { rotateX: 0, duration: 0.88, ease: 'power3.out' }, 0.48)
    .to(stageLabels, { y: 0, opacity: 1, duration: 0.52, stagger: 0.1, ease: 'power3.out' }, 0.76);
}

const panes = $('#panes');
const section = $('#services');
const stage = $('.gallery');
const paper = $('.paper');
const contact = $('#contact');

let servicesST = null;
let blackServicesST = null;
let lightClientsST = null;
let blackContactST = null;
let clientsTween = null;
let contactTl = null;

function getServiceDistance() {
  return Math.max(1, paper.offsetTop - section.offsetTop - stage.offsetHeight);
}

function applyServiceProgress(raw) {
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const pop = reduced.matches ? 1 : clamp((raw - 0.035) / 0.135);
  const t = clamp((raw - 0.18) / 0.55);
  stage.style.setProperty('--pop', 1 - Math.pow(1 - pop, 3));
  stage.style.setProperty('--lift', 1 - pop);
  panes.style.pointerEvents = pop < 0.9 ? 'none' : 'auto';
  const fold = reduced.matches ? 0 : 1 - t * t * (3 - 2 * t);
  panes.style.setProperty('--fold', fold);
}

function syncHeaderTheme() {
  if (blackServicesST || lightClientsST || blackContactST) {
    document.body.classList.toggle('inside', Boolean(blackServicesST?.isActive || blackContactST?.isActive));
    document.body.classList.toggle('light', Boolean(lightClientsST?.isActive));
    return;
  }
  const rect = section.getBoundingClientRect();
  const black = rect.top <= 0 && rect.bottom > 0;
  const paperRect = paper.getBoundingClientRect();
  const edge = $('header').offsetHeight / 2;
  const contactRect = contact.getBoundingClientRect();
  document.body.classList.toggle(
    'inside',
    (black && paperRect.top > edge) || (contactRect.top <= edge && contactRect.bottom > edge)
  );
  document.body.classList.toggle('light', paperRect.top <= edge && paperRect.bottom > edge);
}

function setupScrollChoreography() {
  if (!window.gsap || !window.ScrollTrigger) {
    applyServiceProgress(1);
    syncHeaderTheme();
    return;
  }

  const headerEdge = () => $('header').offsetHeight / 2 + 'px';

  blackServicesST?.kill();
  lightClientsST?.kill();
  blackContactST?.kill();
  servicesST?.kill();

  blackServicesST = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    endTrigger: paper,
    end: () => 'top ' + headerEdge(),
    onToggle: syncHeaderTheme,
  });

  lightClientsST = ScrollTrigger.create({
    trigger: paper,
    start: () => 'top ' + headerEdge(),
    end: () => 'bottom ' + headerEdge(),
    onToggle: syncHeaderTheme,
  });

  blackContactST = ScrollTrigger.create({
    trigger: contact,
    start: () => 'top ' + headerEdge(),
    end: () => 'bottom ' + headerEdge(),
    onToggle: syncHeaderTheme,
  });

  servicesST = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: () => '+=' + getServiceDistance(),
    scrub: true,
    invalidateOnRefresh: true,
    onUpdate: (self) => applyServiceProgress(self.progress),
    onRefresh: (self) => applyServiceProgress(reduced.matches ? 1 : self.progress),
  });

  applyServiceProgress(reduced.matches ? 1 : servicesST.progress);
  syncHeaderTheme();

  clientsTween?.scrollTrigger?.kill();
  clientsTween?.kill();
  contactTl?.scrollTrigger?.kill();
  contactTl?.kill();

  const clientsHeading = $('#clients h2');
  const contactHeading = $('#contact h2');
  const contactItems = [...document.querySelectorAll('#contact form > label, #contact .submit')];

  if (reduced.matches) {
    gsap.set([clientsHeading, contactHeading, ...contactItems], { clearProps: 'all' });
    return;
  }

  clientsTween = gsap.fromTo(
    clientsHeading,
    { y: 30, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.75,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: '#clients',
        start: 'top 72%',
        toggleActions: 'play none none reverse',
      },
    }
  );

  contactTl = gsap.timeline({
    paused: true,
    scrollTrigger: {
      trigger: '#contact',
      start: 'top 74%',
      toggleActions: 'play none none reverse',
    },
  });

  contactTl
    .fromTo(
      contactHeading,
      { y: 26, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', clearProps: 'transform' },
      0
    )
    .fromTo(
      contactItems,
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power2.out', clearProps: 'transform' },
      0.12
    );
}

function getRevealServicesY() {
  if (servicesST) {
    return servicesST.start + 0.8 * (servicesST.end - servicesST.start);
  }
  return scrollY + section.getBoundingClientRect().top + 0.8 * getServiceDistance();
}

function revealServices() {
  const y = getRevealServicesY();
  if (smooth) {
    smooth.scrollTo(y);
  } else {
    scrollTo({ top: y, behavior: reduced.matches ? 'instant' : 'smooth' });
  }
}

initHeroEntrance();
setupScrollChoreography();

if (smooth) {
  smooth.bindAnchors({
    resolveTarget: (hash) => (hash === '#services' ? getRevealServicesY() : undefined),
  });
} else {
  const servicesLink = $('a[href="/#services"], a[href="#services"]');
  if (servicesLink) {
    servicesLink.onclick = (e) => {
      e.preventDefault();
      history.pushState({ orbisSection: '#services' }, '', '/');
      revealServices();
    };
  }
}

document.fonts.ready.then(() => {
  smooth?.resize();
});
window.addEventListener('load', () => {
  smooth?.resize();
});
window.addEventListener('orientationchange', () => {
  setTimeout(() => smooth?.resize(), 180);
});
reduced.addEventListener('change', () => {
  initHeroEntrance();
  setupScrollChoreography();
});

panes.addEventListener('focusin', (e) => {
  if (e.target.matches(':focus-visible') && Number(panes.style.getPropertyValue('--fold')) > 0.01) {
    revealServices();
  }
});

for (const button of panes.children) {
  button.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || reduced.matches) return;
    const r = button.getBoundingClientRect();
    button.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 18 + 'deg');
    button.style.setProperty('--rx', (0.5 - (e.clientY - r.top) / r.height) * 16 + 'deg');
  });
}

$('#names').textContent = clients.join('   ·   ');

const form = $('form');
const message = $('textarea');
const submit = $('#send');

form.addEventListener('focusin', () => {
  if (contactTl && contactTl.progress() < 1) {
    contactTl.play();
  }
});

message.oninput = () => message.setCustomValidity('');
form.onsubmit = (e) => {
  if (!message.value.trim()) {
    e.preventDefault();
    message.setCustomValidity('Please describe your project.');
    message.reportValidity();
    return;
  }
  if (!['http:', 'https:'].includes(location.protocol)) {
    e.preventDefault();
    $('#status').textContent = 'Local preview only. Open the site on a web server to send an enquiry.';
    return;
  }
  submit.disabled = true;
  $('#status').textContent = 'Opening FormSubmit…';
};

function restoreForm() {
  submit.disabled = false;
  $('#status').textContent = '';
}
window.addEventListener('pageshow', restoreForm);
