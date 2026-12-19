// Гербы и иконки. Вся графика нарисована для этого проекта.
(function () {
  const NG = (window.NG = window.NG || {});
  document.documentElement.classList.add('js');

  // Палитра: ?palette=yellow возвращает прежний жёлтый, ?palette=flag включает цвета флага
  try {
    const asked = new URLSearchParams(location.search).get('palette');
    if (asked) sessionStorage.setItem('ng-palette', asked);
    if ((asked || sessionStorage.getItem('ng-palette')) === 'yellow') document.documentElement.dataset.palette = 'yellow';
  } catch {}
  NG.color = (name) => getComputedStyle(document.documentElement).getPropertyValue('--' + name).trim();

  const OUT = 'M14 3H49L60 11L71 3H106L117 14V112L98 135L60 166L22 135L3 112V14Z';
  const MID = 'M17 9H47L60 18L73 9H103L111 17V110L94 131L60 158L26 131L9 110V17Z';
  const INN = 'M19 13H46L60 22.5L74 13H101L107 19V108.5L91.5 128L60 153L28.5 128L13 108.5V19Z';
  let uid = 0;

  const r1 = (n) => Math.round(n * 10) / 10;
  const polar = (cx, cy, r, deg) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [r1(cx + r * Math.cos(a)), r1(cy + r * Math.sin(a))];
  };
  const ray = (cx, cy, a, b, deg, w) =>
    `<path class="c" d="M${polar(cx, cy, a, deg - w / 2)}L${polar(cx, cy, b, deg - w / 2)}L${polar(cx, cy, b, deg + w / 2)}L${polar(cx, cy, a, deg + w / 2)}Z"/>`;
  const rays = (cx, cy, a, b, list, w) => list.map((d) => ray(cx, cy, a, b, d, w)).join('');
  const mirror = (s) => s + `<g transform="matrix(-1 0 0 1 120 0)">${s}</g>`;

  const MOTIFS = {
    // Факел-маяк над горизонтом планеты
    guard: () =>
      rays(60, 52, 30, 120, [-112, -88, -64, -40, 40, 64, 88, 112], 8) +
      '<circle class="b" cx="60" cy="199" r="90"/><circle class="c" cx="60" cy="199" r="85"/>' +
      '<path class="bs" stroke-width="2.5" d="M8 138Q60 112 112 138M8 151Q60 125 112 151"/>' +
      '<path class="b" d="M46 78H74L80 122H40Z"/><path class="c" d="M51 82H69L74 118H46Z"/>' +
      '<path class="b" d="M57.5 88H62.5V97H57.5ZM57.5 102H62.5V111H57.5Z"/>' +
      '<path class="c" d="M40 66H80L73 78H47Z"/>' +
      '<path class="c flame" d="M61 24C73 35 79 44 75 54C73 59 69 62 65 62.5C69 55 66 49 61 44C61 51 53 53 55 62.5C48 61 43 55 45 47C47 39 59 36 61 24Z"/>',

    // Капсула на фоне рассвета
    zalp: () =>
      rays(60, 106, 34, 130, [-75, -56, -37, 37, 56, 75], 9) +
      '<path class="c" d="M32 106A28 28 0 0 1 88 106Z"/>' +
      '<path class="c" d="M22 110H98V114H22ZM30 119H90V123H30ZM40 128H80V132H40ZM50 137H70V141H50Z"/>' +
      '<path class="b" d="M60 109L42 84V46L50 27H70L78 46V84Z"/>' +
      '<path class="c" d="M60 101L47 82V48L53 33H67L73 48V82Z"/>' +
      '<path class="b" d="M51.5 52H68.5V58H51.5ZM58.5 63H61.5V90H58.5Z"/>' +
      '<path class="c" d="M42 50L34 40V66L42 74ZM78 50L86 40V66L78 74Z"/>',

    // Секатор и жук
    sadovnik: () =>
      mirror('<path class="c" d="M66 60L41 22L33 27L53 63Z"/><path class="c" d="M56 56C38 66 24 84 28 114C36 98 48 88 66 72Z"/>') +
      '<circle class="b" cx="60" cy="63" r="7.5"/><circle class="c" cx="60" cy="63" r="4"/>' +
      mirror('<path class="cs" stroke-width="2.6" d="M54 108L42 102L40 108M54 115H41L38 122M55 122L45 128V134"/>') +
      '<ellipse class="c" cx="60" cy="118" rx="10.5" ry="15"/><path class="c" d="M53 101L60 95L67 101V106H53Z"/>' +
      '<path class="bs" stroke-width="2" d="M60 108V133M51 109H69"/>',

    // Пресс и треснувшая шестерня
    press: () => {
      let teeth = '';
      for (let i = 0; i < 10; i++) teeth += ray(60, 104, 16, 30, i * 36, 17);
      return (
        '<path class="c" d="M53 29H67V42H53ZM32 45H88V60L80 67H40L32 60Z"/><path class="b" d="M38 50H82V53H38Z"/>' +
        `<circle class="c" cx="60" cy="104" r="23.5"/>${teeth}<circle class="b" cx="60" cy="104" r="8.5"/>` +
        '<path class="bs" stroke-width="3" d="M57 72L63 82L56 89L61 97M64 111L72 118L69 125L77 133"/>' +
        mirror('<path class="cs" stroke-width="3" d="M30 74L21 70M27 83L18 84"/>')
      );
    },

    // Глаз в прицеле
    vzor: () =>
      '<circle class="cs" cx="60" cy="78" r="35" stroke-width="4"/>' +
      '<path class="cs" stroke-width="4" d="M60 34V52M60 104V122M16 78H30M90 78H104"/>' +
      '<path class="c" d="M31 78Q60 47 89 78Q60 109 31 78Z"/><circle class="b" cx="60" cy="78" r="12.5"/>' +
      '<circle class="c" cx="60" cy="78" r="6"/><circle class="b" cx="63" cy="75" r="2"/>' +
      '<path class="cs" stroke-width="4" d="M46 127L60 138L74 127"/>',

    // Снаряд над конвертом
    pochta: () =>
      '<path class="c" d="M60 86L48 66V42H72V66Z"/><path class="b" d="M48 48H72V51H48ZM48 60H72V63H48Z"/>' +
      '<path class="c" d="M48 39L40 26H54V39ZM72 39L80 26H66V39ZM57 26H63V39H57Z"/>' +
      '<path class="cs" stroke-width="3.5" d="M36 48V68M84 48V68M26 58V72M94 58V72"/>' +
      '<path class="c" d="M27 86H48L60 102L72 86H93V126H27Z"/>' +
      '<path class="bs" stroke-width="3" d="M27 88L60 113L93 88M28 126L49 106M92 126L71 106"/>',

    // Восклицательный знак из гильзы
    dovod: () =>
      '<path class="c" d="M40 28H80V35H40ZM44 39H76V74L68 88V100Q60 116 52 100V88L44 74Z"/>' +
      '<path class="b" d="M44 46H76V49H44ZM50 88H70V91H50Z"/><path class="b" d="M50 53H54V71H50Z"/>' +
      '<circle class="c" cx="60" cy="130" r="9.5"/><circle class="b" cx="60" cy="130" r="3.5"/>',

    // Крылатое сердце
    nyanya: () =>
      mirror('<path class="c" d="M40 58L17 36V50L37 71ZM34 75L17 58V70L35 87ZM36 91L19 77V87L41 103Z"/>') +
      '<path class="c" d="M60 121C30 99 29 70 44 64C52 61 58 66 60 73C62 66 68 61 76 64C91 70 90 99 60 121Z"/>' +
      '<path class="bs" stroke-width="3.5" d="M36 88H50L55 77L63 100L68 88H84"/>' +
      '<path class="c" d="M60 30L64 41H75L66 48L69.5 59L60 52L50.5 59L54 48L45 41H56Z"/>',

    // Печать и бланк
    kopiya: () =>
      '<path class="cs" stroke-width="3" d="M85 78H93V126M35 78H27V126"/>' +
      '<path class="c" d="M35 72H85V136H35Z"/>' +
      '<path class="b" d="M42 84H78V88H42ZM42 94H78V98H42ZM42 104H58V108H42Z"/>' +
      '<circle class="bs" cx="69" cy="118" r="9.5" stroke-width="3"/><path class="bs" stroke-width="3" d="M65 118L68 121L74 114"/>' +
      '<path class="b" d="M34 50H86V76H34Z"/><path class="c" d="M39 60H81V71H39ZM53 47H67L71 57H49Z"/><circle class="c" cx="60" cy="38" r="10.5"/>',

    // Сова и луна
    noch: () =>
      '<path class="c" d="M67 27A15 15 0 1 0 74 48A13.5 13.5 0 0 1 67 27Z"/>' +
      '<path class="c" d="M24 58L42 70Q60 63 78 70L96 58V96Q92 124 60 142Q28 124 24 96Z"/>' +
      '<circle class="b" cx="44" cy="91" r="14.5"/><circle class="b" cx="76" cy="91" r="14.5"/>' +
      '<circle class="c" cx="44" cy="91" r="7.5"/><circle class="c" cx="76" cy="91" r="7.5"/>' +
      '<circle class="b" cx="46.5" cy="88.5" r="2.5"/><circle class="b" cx="78.5" cy="88.5" r="2.5"/>' +
      '<path class="b" d="M54 98H66L60 112Z"/><path class="bs" stroke-width="3" d="M46 116L60 125L74 116M50 125L60 131.5L70 125"/>',
  };

  // Гербы с полностью залитым полем
  const SOLID = { dovod: 1, sadovnik: 1, pochta: 1 };

  NG.emblem = function (id, cls) {
    const k = 'emb' + ++uid;
    const solid = SOLID[id];
    return (
      `<svg class="emb${id === 'guard' ? ' emb--guard' : ''} ${cls || ''}" viewBox="0 0 120 169" aria-hidden="true" focusable="false">` +
      `<clipPath id="${k}"><path d="${INN}"/></clipPath>` +
      `<path class="c" d="${OUT}"/><path class="b" d="${MID}"/>` +
      `<path class="${solid ? 'c' : 'cs'}" stroke-width="1.2" d="${INN}"/>` +
      `<g clip-path="url(#${k})"${solid ? ' class="inv"' : ''}>${MOTIFS[id]()}</g></svg>`
    );
  };

  NG.emblemFlag = function (id) {
    const k = 'flag' + ++uid;
    const solid = SOLID[id];
    return (
      '<svg class="emb" viewBox="0 0 170 169" aria-hidden="true" focusable="false">' +
      `<clipPath id="${k}"><path d="M19 22H153L135.5 64L153 106H19Z"/></clipPath>` +
      '<path d="M14 4H19V166H14Z" fill="#63666c"/><circle cx="16.5" cy="5" r="4.5" fill="#93969c"/>' +
      '<path class="c" d="M19 16H162L142 64L162 112H19Z"/>' +
      (solid ? '' : '<path class="b" d="M19 22H153L135.5 64L153 106H19Z"/>') +
      `<g clip-path="url(#${k})"><g transform="translate(34 5) scale(.7)"${solid ? ' class="inv"' : ''}>${MOTIFS[id]()}</g></g></svg>`
    );
  };

  // Объёмный герб: тёмные слои-силуэты под лицевой стороной
  NG.emblem3d = function (id) {
    let layers = '';
    for (let i = 14; i > 0; i--) {
      layers += `<svg class="emb emb3d__side" viewBox="0 0 120 169" aria-hidden="true" style="transform:translateZ(${-i * 2}px)"><path d="${OUT}"/></svg>`;
    }
    return `<div class="emb3d__in">${NG.emblem(id, 'emb3d__back')}${layers}${NG.emblem(id)}</div>`;
  };

  const I = {
    menu: '<path d="M4 6H20M4 12H20M4 18H20" stroke-width="2.6"/>',
    close: '<path d="M5 5L19 19M19 5L5 19" stroke-width="2.6"/>',
    chat: '<path d="M4 5H20V16H12L7 20V16H4Z"/><path d="M8 10.5H8.1M12 10.5H12.1M16 10.5H16.1" stroke-width="2.4"/>',
    play: '<path d="M7 4L19 12L7 20Z" fill="currentColor"/>',
    pause: '<path d="M8 5V19M16 5V19" stroke-width="4"/>',
    arrow: '<path d="M4 12H19M13 6L19 12L13 18"/>',
    radio: '<path d="M4 9H20V20H4ZM7 9L17 3"/><circle cx="9" cy="14.5" r="2.5"/><path d="M15 13H17M15 16H17"/>',
    pin: '<path d="M12 21L5 12V5L9 3H15L19 5V12Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7V12L15.5 14"/>',
    tv: '<path d="M3 6H21V17H3ZM8 21H16M10 9.5L14.5 11.5L10 13.5Z"/>',
    horn: '<path d="M4 10V14H8L18 19V5L8 10ZM7 14L8.5 20H11L10 15M21 10V14"/>',
    news: '<path d="M4 4H17V20H4ZM17 9H20V20H17M7 8H14M7 12H14M7 16H11"/>',
    target: '<circle cx="12" cy="12" r="7"/><path d="M12 2V8M12 16V22M2 12H8M16 12H22"/>',
    wrench: '<path d="M15 4A5 5 0 0 0 10 11L3.5 17.5L6.5 20.5L13 14A5 5 0 0 0 20 9L16.5 11L13 7.5Z"/>',
    heart: '<path d="M12 20C2 13 3 5 8 5C10.5 5 12 7 12 8.5C12 7 13.5 5 16 5C21 5 22 13 12 20Z"/><path d="M6 12H10L11.5 9L13.5 15L14.5 12H18"/>',
    doc: '<path d="M5 3H15L19 7V21H5ZM9 10H15M9 14H15M9 18H12"/>',
    capsule: '<path d="M12 22L7 16V7L9.5 2H14.5L17 7V16ZM9 8H15M12 12V17"/>',
    shell: '<path d="M8 21V10L12 3L16 10V21ZM8 17H16M8 12H16"/>',
    bug: '<path d="M8 9L12 5L16 9V17L12 21L8 17ZM12 9V21M8 11L4 8M8 14H3M8 17L4 20M16 11L20 8M16 14H21M16 17L20 20M10 6L8 3M14 6L16 3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M10.5 3H13.5L14 6L16.5 7L19 5.5L20.5 8L18.5 10V14L20.5 16L19 18.5L16.5 17L14 18L13.5 21H10.5L10 18L7.5 17L5 18.5L3.5 16L5.5 14V10L3.5 8L5 5.5L7.5 7L10 6Z"/>',
    moon: '<path d="M15 3A9.5 9.5 0 1 0 20.5 16A8.5 8.5 0 0 1 15 3Z"/>',
    ship: '<path d="M12 3L15 9V14L21 18V20L14 18.5L12 21L10 18.5L3 20V18L9 14V9Z"/>',
    eye: '<path d="M2 12Q12 2 22 12Q12 22 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    shield: '<path d="M4 4H20V13L12 21L4 13Z"/><path d="M8.5 11L11 13.5L15.5 8.5"/>',
    star: '<path d="M12 3L14.5 9.5H21L15.8 13.5L17.8 20L12 16L6.2 20L8.2 13.5L3 9.5H9.5Z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12H21M12 3Q4 12 12 21M12 3Q20 12 12 21"/>',
    rank1: '<path d="M5 15L12 9L19 15" stroke-width="2.4"/>',
    rank2: '<path d="M5 12L12 6L19 12M5 18L12 12L19 18" stroke-width="2.4"/>',
    rank3: '<path d="M5 10L12 4L19 10M5 15.5L12 9.5L19 15.5M5 21L12 15L19 21" stroke-width="2.2"/>',
    cup: '<path d="M5 8H17V15L14 19H8L5 15ZM17 10H21V14H17M8 2V5M11 2V5M14 2V5"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M12 6L16 11H13.5V17H10.5V11H8Z"/>',
    lock: '<path d="M5 11H19V21H5ZM8 11V7L10 4H14L16 7V11M12 15V17.5"/>',
    check: '<path d="M4 12.5L9.5 18L20 6.5" stroke-width="2.6"/>',
  };
  NG.icon = (name, cls) =>
    `<svg class="ico ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[name] || I.star}</svg>`;
})();
