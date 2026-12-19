// Блоки, которые встречаются на нескольких страницах
(function () {
  const NG = window.NG;

  NG.battalionCell = (b, i) => `
    <li class="bat-cell" style="--accent:${b.color};--i:${i % 3}" data-reveal="fade">
      <a href="battalion.html?id=${b.id}">
        <span class="bat-cell__emb">${NG.emblem(b.id)}</span>
        <strong>${b.name}</strong>
        <span class="bat-cell__text">${b.short}</span>
        <span class="bat-cell__num">${b.num}</span>
      </a>
    </li>`;

  NG.battalionGrid = (el) => {
    el.innerHTML = NG.battalions.map(NG.battalionCell).join('');
  };
})();
