'use strict';

const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = one('.menu');
const menuLinks = one('nav');
const views = all('[data-view]');
const photo = one('.preview img');
const dialog = one('.zoom');
const letter = one('.letter');
const stepButtons = all('[data-step]');
const steps = [one('#read-msg'), one('#tone-msg'), one('#insert-msg')];
const toneButtons = all('[data-tone]');
const sample = one('#example');

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function turnPage(node) {
  if (reducedMotion.matches || !node.animate) return;
  node.animate([
    {opacity: .3, transform: 'translateY(10px) rotate(-1deg)', clipPath: 'inset(0 0 14% 0)'},
    {opacity: 1, transform: 'translateY(0) rotate(0)', clipPath: 'inset(0)'}
  ], {duration: 370, easing: 'cubic-bezier(.18,.78,.25,1)'});
}

const select = (buttons, selected) => buttons.forEach((button, i) => {
  button.setAttribute('aria-pressed', String(i === selected));
});

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menuLinks.classList.toggle('open', open);
  if (open) menuLinks.querySelector('a').focus({preventScroll:true});
}
matchMedia('(max-width:820px)').addEventListener('change', () => toggleMenu(false));
menu.onclick = () => toggleMenu(!menuLinks.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuLinks.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!menuLinks.contains(event.target) && event.target !== menu) toggleMenu(false);
});

// These examples are fixed. Nothing typed in the draft leaves the page.
const replies = [
  ['Sure, three works for me!', 'Certo, le tre mi vanno bene!'],
  ['I’d love to! Three is perfect. See you tomorrow!', 'Volentieri! Le tre mi vanno benissimo. A domani!'],
  ['Yes, see you at three!', 'Sì, a domani alle tre!']
];
let step = 0;
let tone = 0;

function chooseTone(index) {
  tone = index;
  select(toneButtons, index);
  const [en, it] = replies[tone];
  one('.draft').textContent = en;
  one('.result').textContent = it;
  sample.value = it;
  if (step === 1) turnPage(one('.result'));
}

function showStep(index, moveFocus = false) {
  step = index;
  select(stepButtons, step);
  steps.forEach((panel, i) => {
    panel.hidden = i !== step;
    panel.classList.toggle('reveal', i === step);
  });
  one('#next span').textContent = ['Reply', 'Insert reply', 'Start over'][step];
  one('#back').hidden = !step;
  if (moveFocus) [one('#next'), toneButtons[tone], sample][step].focus({preventScroll:true});
}

stepButtons.forEach((button, i) => button.onclick = () => showStep(i));
toneButtons.forEach((button, i) => button.onclick = () => chooseTone(i));
one('#next').onclick = event => {
  if (step === 2) chooseTone(0);
  showStep((step + 1) % 3, event.detail === 0);
};
one('#back').onclick = () => showStep(step - 1, true);

const previews = [
  ['reply.webp', 'Parley on Mac showing an Italian reply',
    'Stay in the conversation.',
    'Keep the translation in sight as you write your reply. Parley remembers the language for a recognized chat.',
    'Hold ⌘ and press C twice to read.'],
  ['big-read.webp', 'An Italian letter and its English translation side by side',
    'Room for a longer thought.',
    'Open the original and the translation side by side. Increase the text size or scroll both texts together to keep paragraphs aligned.',
    'On Mac, press ⇧⌘B to switch views.'],
  ['writer.webp', 'The writing assistant shortening an email in English',
    'Find the right words.',
    'Turn notes into an email, shorten a paragraph or compare three versions. Check the changes and translate the version you like.',
    'Use :casual: for a more relaxed tone.'],
  ['windows-read.png', 'Parley on Windows translating an Italian coffee invitation into English',
    'An invitation in Italian.',
    'Select a message to read it in English. Choose Reply to write back in Italian, keeping the invitation in sight.',
    'On Windows, hold Ctrl and press C twice.']
];
function showView(index) {
  select(views, index);
  const [file, alt, title, body, tip] = previews[index];
  if (photo.getAttribute('src') !== 'assets/images/' + file) {
    photo.onload = () => turnPage(photo);
    photo.src = 'assets/images/' + file;
    turnPage(one('#view-copy'));
  }
  photo.alt = alt;
  one('#view-copy small').textContent = file === 'windows-read.png' ? 'Windows screenshot with sample data' : 'Mac screenshot with sample data';
  one('#view-copy h3').textContent = title;
  one('#view-copy p').textContent = body;
  one('.keytip').textContent = tip;
}
views.forEach((button, i) => button.onclick = () => showView(i));
one('.preview').onclick = () => {
  const expanded = one('.zoom img');
  expanded.src = photo.src;
  expanded.alt = photo.alt;
  dialog.showModal();
};
const envelope = one('.envelope');
envelope.onclick = () => {
  const seal = one('.wax').getBoundingClientRect();
  letter.style.setProperty('--dx', (seal.left + seal.width / 2 - innerWidth / 2) + 'px');
  letter.style.setProperty('--dy', (seal.top + seal.height / 2 - innerHeight / 2) + 'px');
  letter.showModal();
};
one('.letter a').onclick = () => {
  letter.close();
  showStep(1);
  one('[data-step="1"]').focus({preventScroll:true});
};
const film = one('.film');
const watch = one('.learn');
const video = film.querySelector('video');
if (film.showModal) {
  watch.setAttribute('aria-haspopup', 'dialog');
  watch.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    film.showModal();
    if (!video.src || video.error) video.src = watch.href;
    film.querySelector('p').hidden = true;
    // Keep the native controls available if the browser requires another tap.
    video.play().catch(() => {});
  };
  video.onerror = () => { film.querySelector('p').hidden = false; };
  film.onclose = () => {
    video.pause();
    video.currentTime = 0;
  };
}
for (const panel of [dialog, letter, film]) {
  panel.onclick = event => {
    if (event.target !== panel) return;
    const frame = panel.getBoundingClientRect();
    if (event.clientX < frame.left || event.clientX > frame.right ||
        event.clientY < frame.top || event.clientY > frame.bottom) panel.close();
  };
}

chooseTone(0);
showStep(0);
showView(0);

// Measure the live type and the seal so the route stays on the printed sky.
function fly() {
  const layer = one('.flight');
  if (reducedMotion.matches || !layer.hasAttribute('hidden') || scrollY > 40 || innerWidth <= 820) return;
  const word = one('#headline em').getBoundingClientRect();
  const seal = one('.wax').getBoundingClientRect();
  const hero = one('.hero').getBoundingClientRect();
  const x = word.right + 20 - hero.left;
  const y = word.top + word.height * .6 - hero.top;
  const w = seal.left + seal.width / 2 - hero.left - x;
  const h = seal.top + seal.height / 2 - hero.top - y;
  const path = layer.querySelector('path');
  const plane = layer.querySelector('use');
  path.setAttribute('d', `M${x},${y} c${w*.24},${h*.14} ${w*.62},${h*.12} ${w*.5},${-h*.1}
    s${-w*.27},${h*.19} 0,${h*.24} q${w*.47},${h*.06} ${w*.5},${h*.86}`);
  layer.removeAttribute('hidden');
  const length = path.getTotalLength();
  const start = performance.now();
  function draw(now) {
    const t = Math.max(0, (now - start) / 1850);
    if (t >= 1 || reducedMotion.matches || scrollY > hero.height || Math.abs(hero.width - layer.clientWidth) > 1) {
      layer.setAttribute('hidden', '');
      return;
    }
    const distance = length * t;
    const a = path.getPointAtLength(distance);
    const b = path.getPointAtLength(distance + 1);
    const angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 42;
    plane.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${angle})`);
    path.style.strokeDasharray = '4 8 '.repeat(Math.floor(distance / 12)) + '0 ' + (length + 1);
    layer.style.opacity = Math.min(1, t * 7, (1 - t) * 4);
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
if (!reducedMotion.matches) {
  document.fonts.ready.then(() => setTimeout(fly, 950));
  if ('IntersectionObserver' in window) {
    const stamp = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        one('.conversation').classList.add('stamped');
        stamp.disconnect();
      }
    }, {threshold: .25});
    stamp.observe(one('.conversation'));
  }
}
