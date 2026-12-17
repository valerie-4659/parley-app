'use strict';

const contents = document.querySelector('.contents');
const toggle = contents.querySelector('button');
const chapters = [...contents.querySelectorAll('a')];
const sections = chapters.map(link => document.querySelector(link.hash));
const compact = matchMedia('(max-width:940px)');
function revealLinkedDetails() {
  const target = document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
}
window.addEventListener('hashchange', revealLinkedDetails);
revealLinkedDetails();
function closeContents() {
  toggle.hidden = !compact.matches;
  toggle.setAttribute('aria-expanded', 'false');
}
toggle.onclick = () => toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
contents.addEventListener('click', event => {
  if (event.target.closest('a')) closeContents();
});
contents.addEventListener('focusout', event => {
  if (!contents.contains(event.relatedTarget)) closeContents();
});
contents.addEventListener('keydown', event => {
  if (event.key === 'Escape' && compact.matches) {
    closeContents();
    toggle.focus();
  }
});
compact.addEventListener('change', closeContents);
closeContents();

let current;
function markSection() {
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  // On a tall screen several final chapters can share the same scroll position.
  const active = atEnd
    ? chapters.find((link, i) => link.hash === location.hash && sections[i].getBoundingClientRect().top >= -1) || chapters.at(-1)
    : chapters[sections.findLastIndex(section => section.getBoundingClientRect().top <= 98)] || chapters[0];
  if (active === current) return;
  current?.removeAttribute('aria-current');
  active.setAttribute('aria-current', 'location');
  current = active;
}
window.addEventListener('scroll', markSection, {passive:true});
window.addEventListener('hashchange', markSection);
window.addEventListener('resize', markSection);
markSection();

function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('icon');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', '#' + id);
  svg.append(use);
  return svg;
}

// On small screens each instruction sits directly above the matching screenshot.
const narrow = matchMedia('(max-width:700px)');
const steps = [...document.querySelectorAll('.walkthrough li')];
const strip = document.querySelector('.shots');
const screens = [...strip.children];
let chosen = 0;
function showStep(index) {
  chosen = index;
  steps.forEach((step, i) => {
    step.querySelector('button').setAttribute('aria-pressed', String(i === index));
    screens[i].hidden = i !== index;
  });
}
function layoutSteps() {
  steps.forEach((step, i) => {
    const label = step.querySelector('strong');
    const button = label.querySelector('button');
    if (narrow.matches) {
      if (button) label.textContent = button.textContent;
      screens[i].hidden = false;
      step.append(screens[i]);
    } else {
      const control = document.createElement('button');
      control.type = 'button';
      control.append(label.textContent, icon('arrow'));
      control.onclick = () => showStep(i);
      label.replaceChildren(control);
      strip.append(screens[i]);
    }
  });
  if (!narrow.matches) showStep(chosen);
}
narrow.addEventListener('change', layoutSteps);
layoutSteps();

const zoom = document.querySelector('.zoom');
for (const shot of document.querySelectorAll('.shot')) {
  shot.nextElementSibling.prepend(icon('expand'));
  if (!zoom.showModal) continue;
  shot.setAttribute('aria-haspopup', 'dialog');
  shot.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const image = zoom.querySelector('img');
    image.alt = shot.querySelector('img').alt;
    image.src = shot.href;
    zoom.querySelector('a').href = shot.href;
    zoom.showModal();
  });
}
zoom.onclick = event => {
  if (event.target === zoom) zoom.close();
};
