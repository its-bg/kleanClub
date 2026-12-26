// Quote form for the business page.
const form = document.getElementById('form');
const { biz, area, who, size } = form.elements;
const pressed = (group) => [...form.querySelectorAll(`[data-group="${group}"] [aria-pressed="true"]`)].map((button) => button.textContent);
const line = (label, value) => value.trim() !== '' && `${label}: ${value.trim()}`;

function render() {
  showMessage([
    'Hi KleanClub, I would like a quote for my business.',
    '',
    `Business: ${[...pressed('kind'), biz.value.trim()].filter(Boolean).join(', ')}`,
    line('Needs', pressed('needs').join(', ')),
    `How often: ${pressed('rate')[0]}`,
    line('Size', size.value),
    line('Area', area.value),
    line('Name', who.value),
  ]);
}

// Only one button in a group can be on.
function pickOne(group, name) {
  form.querySelectorAll(`[data-group="${group}"] button`).forEach((button) => button.setAttribute('aria-pressed', button.textContent === name));
}

form.addEventListener('click', (event) => {
  const button = event.target.closest('[data-group] button');
  if (!button) return;
  const { group } = button.closest('[data-group]').dataset;
  if (group === 'needs') button.setAttribute('aria-pressed', button.getAttribute('aria-pressed') !== 'true');
  else pickOne(group, button.textContent);
  render();
});
document.querySelectorAll('a[data-kind]').forEach((link) => link.addEventListener('click', () => {
  pickOne('kind', link.dataset.kind);
  render();
}));
form.addEventListener('input', render);
form.addEventListener('submit', (event) => event.preventDefault());
render();
