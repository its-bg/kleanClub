// ---------- Booking form ----------

// `away` services are collected and returned; the others are done where the car or home is.
const SERVICES = {
  laundry: { name: 'Laundry', label: 'Which kind?', options: ['Wash and fold', 'Wash and iron', 'Dry cleaning', 'Household linen'], away: true, sooner: 'Sooner, by express (paid extra)' },
  car: { name: 'Car wash', label: 'What do you drive?', options: ['Hatchback', 'Sedan', 'SUV', 'Regular plan'], away: false },
  home: { name: 'House deep cleaning', label: 'Which part of the house?', options: ['Whole house', 'Kitchen', 'Bathrooms', 'Move-in or move-out'], away: false },
  shoe: { name: 'Shoe cleaning', label: 'What kind of shoes?', options: ['Sports shoes', 'Leather shoes', 'School shoes', 'Sandals'], away: true, sooner: 'Sooner, if possible' },
};

const form = document.getElementById('form');
const kinds = document.getElementById('kinds');
const { place, who, start, end, note } = form.elements;
const booking = { service: 'laundry', option: {}, about: '' };

// The date `n` days from today, e.g. "Sunday, 27 December".
function day(n) {
  const date = new Date();
  date.setDate(date.getDate() + n);
  return date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
}

function fillSelect(select, items, index) {
  select.replaceChildren(...items.map((item) => new Option(item)));
  select.selectedIndex = index;
}

// Delivery starts two days after pickup (48 hours); a visit can finish the same day.
function fillEndDays(index) {
  const service = SERVICES[booking.service];
  const first = start.selectedIndex + (service.away ? 3 : 1);
  const days = Array.from({ length: service.away ? 6 : 7 }, (_, i) => day(first + i));
  if (service.away) days.push(service.sooner);
  fillSelect(end, days, index);
}

function render() {
  const service = SERVICES[booking.service];
  const option = booking.option[booking.service] || service.options[0];
  const startLabel = service.away ? 'Pickup day' : 'Visit day';
  const endLabel = service.away ? 'Delivery day' : 'Finish by';

  form.querySelectorAll('button[data-svc]').forEach((button) => button.setAttribute('aria-pressed', button.dataset.svc === booking.service));
  document.getElementById('kind-label').textContent = service.label;
  document.getElementById('start-label').textContent = startLabel;
  document.getElementById('end-label').textContent = endLabel;
  [...kinds.children].forEach((button, i) => {
    button.textContent = service.options[i];
    button.setAttribute('aria-pressed', service.options[i] === option);
  });

  showMessage([
    'Hi KleanClub, I would like to book.',
    '',
    `${service.name}: ${option}`,
    booking.about !== '' && `Mainly: ${booking.about}`,
    `Community: ${place.value}`,
    `${startLabel}: ${start.value}`,
    `${endLabel}: ${end.value}`,
    note.value.trim() !== '' && `Note: ${note.value.trim()}`,
    who.value.trim() !== '' && `Name: ${who.value.trim()}`,
  ]);
}

function choose({ svc, opt, about = '' }) {
  const changed = svc !== booking.service;
  booking.service = svc;
  booking.about = about;
  if (opt) booking.option[svc] = opt;
  if (changed) fillEndDays(0);
  render();
}

// Carousel cards, service links, pills and form buttons all carry data-svc.
document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-svc]');
  if (target) choose(target.dataset);
});
kinds.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  booking.option[booking.service] = button.textContent;
  render();
});
start.addEventListener('change', () => fillEndDays(end.selectedIndex));
form.addEventListener('input', render);
form.addEventListener('change', render);
form.addEventListener('submit', (event) => event.preventDefault());

fillSelect(start, Array.from({ length: 7 }, (_, i) => day(i + 1)), 0);
fillEndDays(0);
render();

// ---------- Carousel ----------

const SPEED = 85; // pixels a second
const GAP = 12; // matches the gap in .trk
const run = document.querySelector('.run');
const track = document.querySelector('.trk');
const cards = [...track.children];
const toggle = document.querySelector('[data-run="toggle"]');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let x = 0; // how far the track has moved
let push = 0; // distance still to travel after an arrow press
let paused = false;
let hold = false;
let dragFrom = null;
let dragged = false;

// A second set of cards makes the loop seamless.
cards.forEach((card) => {
  const copy = card.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.tabIndex = -1;
  copy.querySelector('img').alt = '';
  track.append(copy);
});

const step = () => cards[0].offsetWidth + GAP;

document.querySelector('[data-run="prev"]').addEventListener('click', () => { push -= step(); });
document.querySelector('[data-run="next"]').addEventListener('click', () => { push += step(); });
toggle.addEventListener('click', () => {
  paused = !paused;
  toggle.setAttribute('aria-label', paused ? 'Play the pictures' : 'Pause the pictures');
  toggle.querySelector('path').setAttribute('d', paused ? 'M8 5.500v13l10.500-6.500Z' : 'M9 6v12M15 6v12');
});

run.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') hold = true; });
run.addEventListener('pointerleave', () => { hold = false; });
run.addEventListener('focusin', () => { hold = true; run.scrollLeft = 0; });
run.addEventListener('focusout', () => { hold = false; });
run.addEventListener('dragstart', (event) => event.preventDefault());
run.addEventListener('pointerdown', (event) => { dragFrom = event.clientX; dragged = false; });
addEventListener('pointermove', (event) => {
  if (dragFrom === null) return;
  const distance = event.clientX - dragFrom;
  if (Math.abs(distance) > 3 || dragged) {
    dragged = true;
    x -= distance;
    dragFrom = event.clientX;
  }
});
addEventListener('pointerup', () => { dragFrom = null; });
addEventListener('pointercancel', () => { dragFrom = null; });
// A drag should not count as a click on a card.
run.addEventListener('click', (event) => {
  if (!dragged) return;
  event.preventDefault();
  event.stopPropagation();
  dragged = false;
}, true);

x = step() * 0.55;
let last = performance.now();
function frame(now) {
  const seconds = Math.min(60, now - last) / 1000;
  last = now;
  if (!paused && !hold && !calm.matches && dragFrom === null) x += SPEED * seconds;
  if (push) {
    const move = calm.matches ? push : push * Math.min(1, seconds * 7);
    x += move;
    push -= move;
    if (Math.abs(push) < 0.4) push = 0;
  }
  const loop = step() * cards.length;
  x = ((x % loop) + loop) % loop;
  track.style.transform = `translate3d(${-x}px, 0, 0)`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------- How it works: play the journey when it scrolls into view ----------

const way = document.querySelector('.way');
new IntersectionObserver(([entry]) => {
  if (entry.intersectionRatio > 0.4) way.classList.add('on');
  else if (!entry.isIntersecting) way.classList.remove('on');
}, { threshold: [0, 0.41] }).observe(way);
