// Список вакансий с фильтром по категориям
(function () {
  const NG = window.NG;
  const list = document.getElementById('list');
  const bar = document.querySelector('.filter');
  const count = document.querySelector('.filter__count');
  const total = (cat) => NG.vacancies.filter((v) => cat === 'all' || v.cat === cat).length;

  list.innerHTML = NG.vacancies.map(NG.vacancyCard).join('');
  const button = (key, icon, name) =>
    `<button class="hud" type="button" data-key="${key}" aria-pressed="${key === 'all'}">${NG.icon(icon)}${name} <b>${total(key)}</b></button>`;
  bar.innerHTML =
    button('all', 'star', 'Все') +
    Object.entries(NG.categories).map(([key, c]) => button(key, c.icon, c.name)).join('');

  const word = (n) => (n % 10 === 1 && n % 100 !== 11 ? 'вакансия' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 'вакансии' : 'вакансий');
  const report = (n) => (count.textContent = `${n % 10 === 1 && n !== 11 ? 'Открыта' : 'Открыто'} ${n} ${word(n)}`);
  report(NG.vacancies.length);

  function apply(key) {
    bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.key === key));
    [...list.children].forEach((li) => (li.hidden = key !== 'all' && li.dataset.cat !== key));
    report(total(key));
  }
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(() => apply(b.dataset.key));
    else apply(b.dataset.key);
  });
})();
