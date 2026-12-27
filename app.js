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
let clientsMM = null;
let clientsView = null;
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

function renderClientsShowcase() {
  const container = $('#clients-showcase');
  if (!container || !clients.length) return null;
  const client = clients[0];

  const layout = document.createElement('div');
  layout.className = 'clients-layout';

  const copy = document.createElement('div');
  copy.className = 'clients-copy';

  const kicker = document.createElement('p');
  kicker.className = 'clients-kicker';
  kicker.textContent = 'WHO WE’VE WORKED WITH';

  const nameHeading = document.createElement('h3');
  nameHeading.className = 'clients-name';
  const lines = [];
  for (const word of client.name) {
    const mask = document.createElement('span');
    mask.className = 'clients-line-mask';
    const line = document.createElement('span');
    line.className = 'clients-line';
    line.textContent = word;
    mask.append(line);
    nameHeading.append(mask);
    lines.push(line);
  }

  const service = document.createElement('p');
  service.className = 'clients-service';
  service.textContent = client.service;

  const cta = document.createElement('a');
  cta.className = 'cta clients-cta';
  cta.href = client.url;
  cta.target = '_blank';
  cta.rel = 'noopener noreferrer';
  cta.innerHTML = 'Visit Website <span aria-hidden="true">↗</span>';

  copy.append(kicker, nameHeading, service, cta);

  const preview = document.createElement('div');
  preview.className = 'clients-preview';

  const frame = document.createElement('a');
  frame.className = 'browser-frame';
  frame.href = client.url;
  frame.target = '_blank';
  frame.rel = 'noopener noreferrer';
  frame.setAttribute('aria-label', `Visit ${client.name.join(' ')} website (opens in a new tab)`);

  const tilt = document.createElement('div');
  tilt.className = 'browser-tilt';

  const bar = document.createElement('div');
  bar.className = 'browser-bar';
  bar.innerHTML =
    '<div class="browser-dots" aria-hidden="true"><i></i><i></i><i></i></div>' +
    `<div class="browser-url">${client.domain}</div>` +
    '<div class="browser-spacer" aria-hidden="true"></div>';

  const viewport = document.createElement('div');
  viewport.className = 'browser-viewport';

  const shot = document.createElement('img');
  shot.className = 'browser-shot';
  shot.src = client.desktopShot;
  shot.width = 1920;
  shot.height = 1200;
  shot.alt = `${client.name.join(' ')} website hero preview`;
  shot.decoding = 'async';
  shot.addEventListener('load', () => {
    if (smooth) smooth.resize();
    else if (window.ScrollTrigger) ScrollTrigger.refresh();
  });

  viewport.append(shot);
  tilt.append(bar, viewport);
  frame.append(tilt);
  preview.append(frame);
  layout.append(copy, preview);

  const footer = document.createElement('div');
  footer.className = 'clients-footer';
  const leftMeta = document.createElement('span');
  leftMeta.textContent = client.label;
  const rightMeta = document.createElement('span');
  rightMeta.textContent = `${client.name.join(' ').toUpperCase()} • ${client.location.toUpperCase()}`;
  footer.append(leftMeta, rightMeta);

  container.replaceChildren(layout, footer);
  return {
    stage: $('.clients-stage'),
    introWrap: $('.clients-intro-wrap'),
    introEl: $('.clients-intro'),
    kicker,
    lines,
    service,
    cta,
    frame,
    tilt,
    footer,
  };
}

function setupBrowserTilt(frame, tilt) {
  if (!window.gsap || !frame || !tilt || frame.dataset.tiltBound) return;
  frame.dataset.tiltBound = '1';

  const canHover = matchMedia('(hover: hover) and (pointer: fine)');
  gsap.set(tilt, { transformPerspective: 1200 });

  const toRotateX = gsap.quickTo(tilt, 'rotationX', { duration: 0.45, ease: 'power3.out' });
  const toRotateY = gsap.quickTo(tilt, 'rotationY', { duration: 0.45, ease: 'power3.out' });
  const toScaleX = gsap.quickTo(tilt, 'scaleX', { duration: 0.45, ease: 'power3.out' });
  const toScaleY = gsap.quickTo(tilt, 'scaleY', { duration: 0.45, ease: 'power3.out' });

  const resetTilt = () => {
    toRotateX(0);
    toRotateY(0);
    toScaleX(1);
    toScaleY(1);
  };

  frame.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || reduced.matches || !canHover.matches) return;
    const r = frame.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
    const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
    toRotateX(-ny * 8);
    toRotateY(nx * 8);
    toScaleX(1.025);
    toScaleY(1.025);
  });

  frame.addEventListener('pointerleave', resetTilt);
  frame.addEventListener('blur', resetTilt);
  reduced.addEventListener('change', () => {
    if (reduced.matches) gsap.set(tilt, { clearProps: 'transform' });
  });
}

function setupClientsChoreography() {
  if (!clientsView) clientsView = renderClientsShowcase();
  if (!clientsView || !window.gsap || !window.ScrollTrigger) return;

  clientsMM?.revert();
  const { stage: cStage, introWrap, introEl, kicker, lines, service, cta, frame, tilt, footer } = clientsView;
  setupBrowserTilt(frame, tilt);

  const getIntroMetrics = () => {
    const wrapRect = introWrap.getBoundingClientRect();
    const iw = introEl.offsetWidth || 1;
    const ih = introEl.offsetHeight || 1;
    const kr = kicker.getBoundingClientRect();
    const scale = Math.max(0.14, kr.height / ih);
    const cx = wrapRect.left + wrapRect.width / 2;
    const cy = wrapRect.top + wrapRect.height / 2;
    return {
      x: kr.left + (iw * scale) / 2 - cx,
      y: kr.top + kr.height / 2 - cy,
      scale,
    };
  };

  const buildPinTimeline = (mobile) => {
    gsap.fromTo(
      introWrap,
      { autoAlpha: 0, y: 24 },
      {
        autoAlpha: 1,
        y: 0,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: paper,
          start: 'top 80%',
          end: 'top 22%',
          scrub: true,
        },
      }
    );

    gsap.set(kicker, { autoAlpha: 0 });
    gsap.set(lines, { yPercent: 112 });
    gsap.set([service, cta], { autoAlpha: 0, y: mobile ? 14 : 18 });
    gsap.set(footer, { autoAlpha: 0, y: 12 });
    gsap.set(
      frame,
      mobile
        ? { autoAlpha: 0, y: 26, scale: 0.96, rotation: -2 }
        : { autoAlpha: 0, x: 72, scale: 0.94, rotation: -6 }
    );

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: paper,
        start: 'top top',
        end: () => '+=' + Math.round(mobile ? Math.max(620, window.innerHeight * 0.9) : Math.max(850, window.innerHeight * 1.1)),
        pin: cStage,
        pinSpacing: true,
        scrub: true,
        invalidateOnRefresh: true,
      },
    });

    // Scene 1 (0-25%): Centered heading transitions into small uppercase label
    tl.to(
      introEl,
      {
        x: () => getIntroMetrics().x,
        y: () => getIntroMetrics().y,
        scale: () => getIntroMetrics().scale,
        duration: 0.2,
        ease: 'power2.inOut',
      },
      0
    )
      .to(introEl, { autoAlpha: 0, duration: 0.08, ease: 'power1.out' }, 0.16)
      .to(kicker, { autoAlpha: 1, duration: 0.08, ease: 'power1.out' }, 0.17)

      // Scene 2 (25-65%): Client name lines, service, CTA, browser mockup, and bottom metadata
      .to(lines, { yPercent: 0, duration: 0.16, stagger: 0.04, ease: 'power3.out' }, 0.25)
      .to(service, { autoAlpha: 1, y: 0, duration: 0.15, ease: 'power2.out' }, 0.33)
      .to(cta, { autoAlpha: 1, y: 0, duration: 0.15, ease: 'power2.out' }, 0.39)
      .to(
        frame,
        mobile
          ? { autoAlpha: 1, y: 0, scale: 1, rotation: -2, duration: 0.34, ease: 'power3.out' }
          : { autoAlpha: 1, x: 0, scale: 1, rotation: -4, duration: 0.36, ease: 'power3.out' },
        0.28
      )
      .to(footer, { autoAlpha: 1, y: 0, duration: 0.14, ease: 'power2.out' }, 0.44)

      // Scene 3 (64-90%): Smoothly straighten browser to resting position
      .to(
        frame,
        {
          rotation: 0,
          scale: mobile ? 1.01 : 1.02,
          duration: 0.26,
          ease: 'power2.inOut',
        },
        0.64
      )

      // Scene 4 (90-100%): Brief settle before releasing naturally into Work With Us
      .to({}, { duration: 0.1 }, 0.9);
  };

  clientsMM = gsap.matchMedia();
  clientsMM.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
    buildPinTimeline(false);
  });
  clientsMM.add('(prefers-reduced-motion: no-preference) and (max-width: 767px)', () => {
    buildPinTimeline(true);
  });
  clientsMM.add('(prefers-reduced-motion: reduce)', () => {
    gsap.set([introWrap, introEl, kicker, ...lines, service, cta, frame, tilt, footer], { clearProps: 'all' });
  });
}

function setupScrollChoreography() {
  if (!window.gsap || !window.ScrollTrigger) {
    renderClientsShowcase();
    applyServiceProgress(1);
    syncHeaderTheme();
    return;
  }

  const headerEdge = () => $('header').offsetHeight / 2 + 'px';

  blackServicesST?.kill();
  lightClientsST?.kill();
  blackContactST?.kill();
  servicesST?.kill();

  setupClientsChoreography();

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

  contactTl?.scrollTrigger?.kill();
  contactTl?.kill();

  const contactHeading = $('#contact h2');
  const contactItems = [...document.querySelectorAll('#contact form > label, #contact .submit')];

  if (reduced.matches) {
    gsap.set([contactHeading, ...contactItems], { clearProps: 'all' });
    return;
  }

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

  ScrollTrigger.refresh();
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

const form = $('form');
const nameInput = $('input[name="name"]');
const message = $('textarea');
const submit = $('#send');
const statusEl = $('#status');
let submitting = false;

form.addEventListener('focusin', () => {
  if (contactTl && contactTl.progress() < 1) {
    contactTl.play();
  }
});

nameInput.oninput = () => nameInput.setCustomValidity('');
message.oninput = () => message.setCustomValidity('');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (submitting) return;

  if (!nameInput.value.trim()) {
    nameInput.setCustomValidity('Please enter your full name.');
  }
  if (!message.value.trim()) {
    message.setCustomValidity('Please describe your project.');
  }
  if (!form.reportValidity()) return;

  const data = new FormData(form);
  const payload = {
    name: String(data.get('name') || '').trim(),
    business: String(data.get('business') || '').trim(),
    email: String(data.get('email') || '').trim(),
    whatsapp: String(data.get('whatsapp') || '').trim(),
    service: String(data.get('service') || '').trim(),
    budget: String(data.get('budget') || '').trim(),
    details: String(data.get('message') || '').trim(),
    website: String(data.get('website') || '').trim(),
  };

  submitting = true;
  submit.disabled = true;
  statusEl.textContent = 'Sending...';

  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result || result.success !== true) {
      throw new Error('Submission failed');
    }
    form.reset();
    statusEl.textContent = "Thanks for reaching out! We'll get back to you soon.";
  } catch {
    statusEl.textContent = 'Something went wrong. Please try again.';
  } finally {
    submitting = false;
    submit.disabled = false;
  }
});

function restoreForm() {
  if (!submitting) {
    submit.disabled = false;
    statusEl.textContent = '';
  }
}
window.addEventListener('pageshow', restoreForm);
