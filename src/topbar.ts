const picker = document.querySelector<HTMLDetailsElement>('.picker');
document.addEventListener('click', (event) => {
  if (picker && event.target instanceof Node && !picker.contains(event.target)) picker.open = false;
});
document.addEventListener('keydown', (event) => {
  if (picker && event.key === 'Escape' && picker.open) {
    picker.open = false;
    picker.querySelector('summary')?.focus();
  }
});
const language = document.querySelector<HTMLAnchorElement>('.language')!;
function syncSection() {
  const headings = Array.from(document.querySelectorAll('.slide-heading :is(h2,h3), figure#book'));
  const current = headings.filter((h) => h.getBoundingClientRect().top <= 80).pop();
  language.hash = current ? current.id : '';
}
window.addEventListener('scroll', syncSection, { passive: true });
language.addEventListener('click', syncSection);
syncSection();
