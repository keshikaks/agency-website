const get = (s) => document.querySelector(s);
const scene = get('.scene');
const photo = get('.photo');
const nameText = get('h1');
const info = get('.info');
const story = get('#story');
const role = get('.role');
const links = get('.links');
const reveal = get('#reveal');
const smooth = window.ORBiSSmooth;

story.textContent = founderBio;
const small = matchMedia('(max-width:760px),(max-aspect-ratio:9/10)');
const reduced = smooth ? smooth.reduced : matchMedia('(prefers-reduced-motion:reduce)');
let timeline;
let resizeTimer;

function lines() {
  story.replaceChildren();
  const rows = [];
  for (const word of founderBio.split(' ')) {
    const part = document.createElement('span');
    part.style.display = 'inline';
    part.textContent = word + ' ';
    story.append(part);
  }
  let last = -1;
  for (const part of story.children) {
    if (last !== part.offsetTop) {
      rows.push([]);
      last = part.offsetTop;
    }
    rows.at(-1).push(part.textContent.trim());
  }
  story.replaceChildren(
    ...rows.map((row) => {
      const span = document.createElement('span');
      span.textContent = row.join(' ');
      return span;
    })
  );
}

function layout() {
  timeline?.scrollTrigger?.kill();
  timeline?.kill();
  timeline = null;
  document.body.classList.remove('moving');
  gsap.set([photo, nameText, info, role, links, reveal], { clearProps: 'all' });
  story.textContent = founderBio;
  links.inert = false;
  reveal.inert = false;

  const mobile = small.matches;
  if (reduced.matches || innerHeight < (mobile ? 610 : 500)) {
    smooth?.resize();
    return;
  }

  document.body.classList.add('moving');
  const w = scene.clientWidth;
  const h = scene.clientHeight;
  const top = get('header').offsetHeight + 8;
  const iw = mobile ? Math.min(0.89 * w, 510) : Math.min(0.4 * w, 530);
  info.style.width = iw + 'px';
  lines();
  const ih = info.offsetHeight;
  const base = nameText.offsetWidth;
  const target = Math.min((mobile ? 0.6 : 0.36) * w, h * (mobile ? 0.31 : 0.65), 530);
  const th = (target * nameText.offsetHeight) / base;
  const size = mobile ? Math.min(h - top - ih - th - 40, w * 0.84) : Math.min(w * 0.47, h - top - 36);

  if (size < 135 || ih + th > h - top - 20) {
    document.body.classList.remove('moving');
    story.textContent = founderBio;
    info.style.width = '';
    smooth?.resize();
    return;
  }

  const first = Math.min(h - top, w * 1.46);
  const wide = Math.min(w * 0.84, h * 0.93);
  const x = mobile ? (w - iw) / 2 : w * 0.535;
  const y = top + (h - top - ih - th - (mobile ? size + 16 : 0)) / 2;
  const ty = mobile ? y + size + 16 : y;

  gsap.set(photo, { width: first, x: (w - first) / 2, y: top + (h - top - first) * 0.53 });
  gsap.set(nameText, { x: (w - wide) / 2, y: h * 0.89 - (wide * 0.86 * 100) / base, scale: wide / base });
  gsap.set(info, { x, y: ty + th });
  gsap.set([role, ...story.children, links], { autoAlpha: 0, y: 15 });
  links.inert = true;

  timeline = gsap.timeline({
    scrollTrigger: {
      trigger: 'main',
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: ({ progress }) => {
        links.inert = progress < 0.68;
        reveal.inert = progress > 0.14;
      },
    },
  });

  timeline
    .to(reveal, { autoAlpha: 0, duration: 0.14 }, 0)
    .to(
      photo,
      {
        x: mobile ? (w - size) / 2 : w * 0.265 - size / 2,
        y: mobile ? y : top + (h - top - size) / 2,
        scale: size / first,
        duration: 0.64,
        ease: 'power2.inOut',
      },
      0
    )
    .to(
      nameText,
      {
        x: mobile ? (w - target) / 2 : x,
        y: ty,
        scale: target / base,
        duration: 0.6,
        ease: 'power2.inOut',
      },
      0.04
    )
    .to(role, { y: 0, autoAlpha: 1, duration: 0.14 }, 0.55)
    .to(story.children, { y: 0, autoAlpha: 1, duration: 0.11, stagger: { amount: 0.18 } }, 0.6)
    .to(links, { y: 0, autoAlpha: 1, duration: 0.12 }, 0.84)
    .to({}, { duration: 0.04 }, 0.96);

  if (smooth) {
    smooth.resize();
  } else {
    ScrollTrigger.refresh();
  }
}

reveal.onclick = () => {
  if (smooth) {
    smooth.scrollTo('bottom', { duration: 1.35 });
  } else {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: reduced.matches ? 'instant' : 'smooth',
    });
  }
};

smooth?.bindAnchors();

if (window.gsap && window.ScrollTrigger) {
  if (!smooth) gsap.registerPlugin(ScrollTrigger);
  document.fonts
    .load('100px Bebas')
    .then(() => document.fonts.ready)
    .then(layout);
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 150);
  });
  reduced.addEventListener('change', layout);
}
