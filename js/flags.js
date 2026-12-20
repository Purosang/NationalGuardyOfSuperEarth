// Хоругви и флаги: у каждого подразделения своя форма полотна, поле и узор.
// Знаки берутся из гербов (emblems.js), всё остальное рисуется здесь.
(function () {
  const NG = window.NG;
  let uid = 0;

  // Полотнища хоругвей, ширина 90. Отличаются нижним краем
  const DROP = {
    slant: 'M0 0H90V230L0 168Z',
    tail: 'M0 0H90V228L45 178L0 228Z',
    point: 'M0 0H90V180L45 230L0 180Z',
    teeth: 'M0 0H90V206L75 230L60 206L45 230L30 206L15 230L0 206Z',
    step: 'M0 0H90V196H66V228H24V196H0Z',
    round: 'M0 0H90V185A45 45 0 0 1 0 185Z',
    blunt: 'M0 0H90V196L66 228H24L0 196Z',
    torn: 'M0 0H90V214L78 204L70 222L56 208L47 230L34 210L24 220L12 202L0 216Z',
  };
  // Флаги: контур, размер, центр и масштаб знака, место надписи [x, y, ширина, кегль]
  const FLAG = {
    swallow: ['M0 0H196L164 62L196 124H0Z', 196, 124, 50, 60, 0.7, [124, 62, 66, 13]],
    pennant: ['M0 0L224 72L0 144Z', 224, 144, 46, 70, 0.62, [121, 72, 58, 11]],
    square: ['M0 0H140V160H0Z', 140, 160, 70, 66, 0.72, [70, 138, 112, 11]],
    wing: ['M0 0H128V196L0 134Z', 128, 196, 68, 100, 0.72, [64, 28, 104, 13]],
    notch: ['M0 0H196V42H160V82H196V124H0Z', 196, 124, 56, 60, 0.7, [124, 62, 58, 12]],
    cut: ['M0 0H164L190 24V124H24L0 100Z', 190, 124, 138, 60, 0.7, [57, 62, 78, 13]],
    taper: ['M0 0L204 24V112L0 136Z', 204, 136, 50, 66, 0.7, [140, 68, 92, 14]],
    wave: ['M0 10Q47 -12 94 10T188 10V130Q141 152 94 130T0 130Z', 188, 140, 48, 72, 0.64, [132, 62, 82, 13]],
    round: ['M0 0H128A62 62 0 0 1 128 124H0Z', 190, 124, 130, 60, 0.66, [53, 62, 66, 13]],
    tongues: ['M0 0H198L168 21L198 42L168 62L198 82L168 103L198 124H0Z', 198, 124, 48, 60, 0.66, [121, 62, 60, 12]],
    tall: ['M0 0H120V170L60 196L0 170Z', 120, 196, 60, 104, 0.78, [60, 28, 92, 13]],
    arrow: ['M0 0H146L202 62L146 124H0L24 62Z', 202, 124, 134, 60, 0.68, [66, 62, 60, 12]],
  };

  // Узоры поверх поля. w и h: размер полотна
  const PATTERN = {
    none: () => '',
    hoist: (w, h) => `<path class="c" d="M0 0H9V${h}H0Z"/>`,
    half: (w, h) => `<path class="c" opacity=".2" d="M0 ${h / 2}H${w}V${h}H0Z"/>`,
    band: (w, h) => `<path class="c" opacity=".24" d="M0 ${h}L${w * 0.62} 0H${w}L${w * 0.38} ${h}Z"/>`,
    lines: (w, h) => Array.from({ length: Math.ceil(h / 12) }, (_, i) => `<path class="c" opacity=".2" d="M0 ${i * 12 + 6}H${w}V${i * 12 + 9}H0Z"/>`).join(''),
    stripes: (w, h) => `<path class="c" opacity=".26" d="M0 ${h * 0.12}H${w}V${h * 0.2}H0ZM0 ${h * 0.8}H${w}V${h * 0.88}H0Z"/>`,
    sides: (w, h) => `<path class="c" opacity=".3" d="M8 0H15V${h}H8ZM${w - 15} 0H${w - 8}V${h}H${w - 15}Z"/>`,
    chevrons: (w, h) => [0, 1, 2].map((i) => `<path class="cs" opacity="${0.45 - i * 0.12}" stroke-width="7" d="M-6 ${h - 62 + i * 18}L${w / 2} ${h - 22 + i * 18}L${w + 6} ${h - 62 + i * 18}"/>`).join(''),
    burst: (w, h) => Array.from({ length: 12 }, (_, i) => `<path class="c" opacity=".18" transform="rotate(${i * 30} ${w / 2} ${h / 2})" d="M${w / 2} ${h / 2}L${w / 2 - 14} ${-h}H${w / 2 + 14}Z"/>`).join(''),
    checks: (w, h) => Array.from({ length: Math.ceil(w / 9) }, (_, i) => `<path class="c" d="M${i * 9} ${i % 2 ? h - 20 : h - 11}h9v9h-9Z"/>`).join(''),
    corner: (w, h) => `<path class="c" opacity=".26" d="M${w} 0V${h}H${w * 0.3}Z"/>`,
  };

  // Поле: dark тёмное, full цвет подразделения, deep приглушённый цвет, pale светлое
  const FIELD = {
    dark: ['', ''],
    full: ['inv', ''],
    deep: ['', '--emb-bg:color-mix(in srgb, var(--accent) 26%, #0a0b0d)'],
    white: ['', 'color:#eceee9;--emb-bg:color-mix(in srgb, var(--accent) 38%, #0a0b0d)'],
    pale: ['inv', 'color:#e4e6e0;--emb-bg:color-mix(in srgb, var(--accent) 32%, #0a0b0d)'],
  };

  // [форма, поле, узор, кант]. Кант: 1 одна линия, 2 двойная, 0 без него
  const SET = {
    prezident: { gonfalon: ['tail', 'deep', 'burst', 2], flag: ['tall', 'white', 'burst', 2] },
    zalp: { gonfalon: ['point', 'full', 'chevrons', 1], flag: ['swallow', 'dark', 'lines', 2] },
    sadovnik: { gonfalon: ['round', 'dark', 'sides', 1], flag: ['square', 'full', 'none', 2] },
    press: { gonfalon: ['step', 'deep', 'lines', 1], flag: ['notch', 'full', 'hoist', 1] },
    vzor: { gonfalon: ['tail', 'dark', 'none', 2], flag: ['arrow', 'deep', 'band', 1] },
    pochta: { gonfalon: ['blunt', 'full', 'none', 2], flag: ['pennant', 'dark', 'none', 2] },
    dovod: { gonfalon: ['torn', 'deep', 'none', 0], flag: ['cut', 'full', 'corner', 1] },
    nyanya: { gonfalon: ['round', 'pale', 'none', 1], flag: ['taper', 'deep', 'stripes', 1] },
    kopiya: { gonfalon: ['teeth', 'dark', 'lines', 1], flag: ['square', 'pale', 'corner', 2] },
    noch: { gonfalon: ['slant', 'deep', 'none', 2], flag: ['round', 'dark', 'half', 2] },
    efir: { gonfalon: ['step', 'dark', 'sides', 2], flag: ['wave', 'deep', 'none', 1] },
    most: { gonfalon: ['blunt', 'dark', 'chevrons', 1], flag: ['tongues', 'full', 'none', 2] },
    nebo: { gonfalon: ['point', 'white', 'none', 2], flag: ['wing', 'full', 'burst', 2] },
    kasha: { gonfalon: ['teeth', 'full', 'none', 1], flag: ['cut', 'deep', 'half', 2] },
    merzlota: { gonfalon: ['torn', 'full', 'none', 0], flag: ['tall', 'deep', 'sides', 1] },
    abordazh: { gonfalon: ['slant', 'full', 'band', 1], flag: ['swallow', 'deep', 'corner', 1] },
  };

  // Название в одну или две строки, размер подбирается по самому длинному слову
  const title = (name, [x, y, w, max]) => {
    const words = name.toUpperCase().split(' ');
    const size = Math.min(max, w / (Math.max(...words.map((s) => s.length)) * 0.93));
    return words.map((s, i) => `<text x="${x}" y="${(y + size * 0.36 + (i - (words.length - 1) / 2) * size * 1.15).toFixed(1)}" font-size="${size.toFixed(1)}">${s}</text>`).join('');
  };

  NG.cloth = function (b, kind) {
    const [shape, field, pattern, edge] = SET[b.id][kind];
    const tall = kind === 'gonfalon';
    const [d, w, h, cx, cy, k, label] = tall ? [DROP[shape], 90, 230, 45, 110, 0.74, [45, 25, 68, 9.5]] : FLAG[shape];
    const [cls, style] = FIELD[field];
    const id = 'cl' + ++uid;
    const rim = [
      '',
      `<path class="cs" stroke-width="5" d="${d}"/>`,
      `<path class="cs" stroke-width="15" d="${d}"/><path class="bs" stroke-width="10" d="${d}"/><path class="cs" stroke-width="5" d="${d}"/>`,
    ][edge];
    const pole = tall
      ? `<path d="M-9 -8H${w + 9}V-2H-9Z" fill="#63666c"/><circle cx="-10" cy="-5" r="4.500" fill="#93969c"/><circle cx="${w + 10}" cy="-5" r="4.500" fill="#93969c"/><path d="M${w / 2} -8V-18" stroke="#63666c" stroke-width="4"/>`
      : `<path d="M-8 -8H-2V${Math.max(h + 26, 176)}H-8Z" fill="#63666c"/><circle cx="-5" cy="-10" r="4.500" fill="#93969c"/>`;
    const box = tall ? [-16, -20, w + 32, h + 24] : [-12, -16, w + 18, Math.max(h + 26, 176) + 18];
    return (
      `<svg class="emb cloth cloth--${kind}" viewBox="${box.join(' ')}" aria-hidden="true" focusable="false">${pole}` +
      `<clipPath id="${id}"><path d="${d}"/></clipPath><clipPath id="${id}s"><path d="${NG.emblemField}"/></clipPath>` +
      `<g class="cloth__body ${cls}" style="${style}"><g clip-path="url(#${id})"><path class="b" d="${d}"/>${PATTERN[pattern](w, h)}${rim}</g>` +
      `<g transform="translate(${cx - 60 * k} ${cy - 84 * k}) scale(${k})" clip-path="url(#${id}s)">${NG.motif(b.id)}</g><g class="cloth__name">${title(b.name, label)}</g></g></svg>`
    );
  };
})();
