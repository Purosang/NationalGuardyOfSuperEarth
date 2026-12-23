// Анкета из четырёх шагов. Ответы живут только в этой переменной: никуда не отправляются и не сохраняются.
(function () {
  const NG = window.NG;

  // score: сколько очков ответ даёт каждой бригаде
  const STEPS = [
    {
      q: 'Чем хотите заниматься?',
      a: [
        { t: 'Наступать', icon: 'capsule', score: { zalp: 3, dovod: 2, abordazh: 1 } },
        { t: 'Стрелять издалека', icon: 'shell', score: { pochta: 3, dovod: 2, vzor: 1, nebo: 2 } },
        { t: 'Чинить и разбирать', icon: 'wrench', score: { press: 3, dovod: 1 } },
        { t: 'Спасать людей', icon: 'heart', score: { nyanya: 4 } },
        { t: 'Ходить в разведку', icon: 'moon', score: { noch: 5, vzor: 1, sadovnik: 1 } },
        { t: 'Наводить порядок в бумагах', icon: 'doc', score: { kopiya: 4 } },
        { t: 'Строить с нуля', icon: 'bridge', score: { most: 5 } },
        { t: 'Говорить на всю систему', icon: 'horn', score: { efir: 5 } },
        { t: 'Кормить голодных', icon: 'pot', score: { kasha: 5 } },
        { t: 'Защищать самое важное', icon: 'shield', score: { prezident: 6 } },
      ],
    },
    {
      q: 'Кто раздражает вас сильнее всего?',
      a: [
        { t: 'Терминиды', icon: 'bug', score: { sadovnik: 3 } },
        { t: 'Автоматоны', icon: 'gear', score: { press: 3, dovod: 1 } },
        { t: 'Иллюминаты', icon: 'eye', score: { vzor: 3 } },
        { t: 'Всё, что летает без спроса', icon: 'flak', score: { nebo: 4, abordazh: 1 } },
        { t: 'Жара', icon: 'snow', score: { merzlota: 5 } },
        { t: 'Все сразу, я не разборчив', icon: 'target', score: { zalp: 2, dovod: 3, pochta: 1 } },
      ],
    },
    {
      q: 'Ночью на посту раздался шорох. Что сделаете?',
      a: [
        { t: 'Пойду туда первым', icon: 'rank3', score: { zalp: 2, dovod: 1 } },
        { t: 'Вызову удар с орбиты', icon: 'radio', score: { pochta: 3, dovod: 1 } },
        { t: 'Замру и послушаю', icon: 'moon', score: { noch: 3, sadovnik: 1, vzor: 1 } },
        { t: 'Спрошу, не ранен ли кто', icon: 'heart', score: { nyanya: 2 } },
        { t: 'Составлю акт о шорохе', icon: 'doc', score: { kopiya: 2, press: 1 } },
        { t: 'Постучу и войду', icon: 'hook', score: { abordazh: 5 } },
      ],
    },
    {
      q: 'Вы согласны служить управляемой демократии?',
      a: [
        { t: 'Да', icon: 'check', score: {} },
        { t: 'Да, и немедленно', icon: 'star', score: { zalp: 1, pochta: 1 } },
        { t: 'Да, в трёх экземплярах', icon: 'doc', score: { kopiya: 1 } },
        { t: 'Нет', icon: 'close', trap: true, score: {} },
      ],
    },
  ];

  const stepsEl = document.querySelector('.steps');
  const resultEl = document.querySelector('.result');
  let answers = [];
  let current = 0;

  stepsEl.innerHTML = STEPS.map(
    (s, i) => `
    <li class="step hud panel">
      <div class="step__head">
        <span class="step__num">Шаг ${i + 1}/${STEPS.length}</span>
        <h2 tabindex="-1" id="q${i}">${s.q}</h2>
        <span class="step__answer"></span>
        <button class="step__edit" type="button" data-edit="${i}" aria-label="Изменить ответ на шаг ${i + 1}">Изменить</button>
      </div>
      <div class="step__body"><div>
        <div class="options" role="group" aria-labelledby="q${i}">
          ${s.a.map((a, n) => `<button class="option hud" type="button" data-step="${i}" data-n="${n}">${NG.icon(a.icon)}<span>${a.t}</span></button>`).join('')}
        </div>
      </div></div>
    </li>`
  ).join('');
  const items = [...stepsEl.children];

  function render() {
    const finished = current >= STEPS.length;
    items.forEach((li, i) => {
      li.classList.toggle('is-active', i === current);
      li.classList.toggle('is-done', i < current);
      li.classList.toggle('is-next', i > current);
      li.querySelector('.step__body').inert = i !== current;
      if (i === current) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
      li.querySelector('.step__answer').textContent = i < current ? STEPS[i].a[answers[i]].t : '';
      li.querySelectorAll('.option').forEach((b, n) => b.setAttribute('aria-pressed', answers[i] === n));
    });
    if (finished) showResult();
    else resultEl.hidden = true;
  }

  function pick() {
    const sum = {};
    answers.forEach((n, i) => {
      for (const [id, v] of Object.entries(STEPS[i].a[n].score)) sum[id] = (sum[id] || 0) + v;
    });
    const best = Math.max(...Object.values(sum));
    return [...NG.battalions, ...NG.units].find((x) => sum[x.id] === best);
  }

  function showResult() {
    const won = pick(); // бригада или часть внутри неё
    const b = won.host ? NG.battalion(won.host) : won;
    const job = NG.vacancies.find((v) => v.unit === won.id) || NG.vacancies.find((v) => v.bats[0] === b.id) || NG.vacancies.find((v) => v.bats.includes(b.id));
    resultEl.style.setProperty('--accent', b.color);
    resultEl.innerHTML = `
      <div class="result__emb emb3d" style="color:${won.color};--side:color-mix(in srgb, ${won.color} 55%, #000)">${NG.emblem3d(won.id)}</div>
      <div class="result__text">
        <p>Комиссия посовещалась и решила, что вы сами выбрали</p>
        <h2 tabindex="-1">${b.name}</h2>
        <p class="result__short">${won.host ? `${won.kind} «${won.name}»` : b.short}. Подходящая должность: <a href="vacancy.html?id=${job.id}">${job.title}</a>.</p>
        <div class="result__actions">
          <button class="btn" type="button" data-discord>${NG.icon('chat')}Явиться в Discord</button>
          <a class="btn btn--ghost" href="battalion.html?id=${won.id}">О бригаде</a>
        </div>
        <button class="result__again" type="button" data-again>Пройти заново</button>
      </div>`;
    resultEl.hidden = false;
    if (NG.wake) NG.wake();
  }

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function focusOn(el, box) {
    el.focus({ preventScroll: true });
    setTimeout(() => box.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }), calm ? 0 : 380);
  }
  function go(step) {
    current = step;
    render();
    if (current < STEPS.length) focusOn(items[current].querySelector('h2'), items[current]);
    else focusOn(resultEl.querySelector('h2'), resultEl);
  }

  stepsEl.addEventListener('click', (e) => {
    const edit = e.target.closest('[data-edit]');
    if (edit) {
      answers = answers.slice(0, +edit.dataset.edit + 1);
      go(+edit.dataset.edit);
      return;
    }
    const opt = e.target.closest('.option');
    if (!opt) return;
    const i = +opt.dataset.step, n = +opt.dataset.n;
    if (i !== current) return;
    if (STEPS[i].a[n].trap && !opt.dataset.fixed) {
      // Кнопка «Нет» исправляет опечатку
      opt.dataset.fixed = '1';
      opt.innerHTML = `${NG.icon('check')}<span>Да</span>`;
      STEPS[i].a[n].t = 'Да';
      NG.toast('Замечена опечатка. Мы её исправили.');
      return;
    }
    answers[i] = n;
    go(i + 1);
  });
  resultEl.addEventListener('click', (e) => {
    if (!e.target.closest('[data-again]')) return;
    answers = [];
    go(0);
  });

  render();
})();
