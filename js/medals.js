// Медали командиров. Рисунок собирается в коде, все формы придуманы для этого проекта.
(function () {
  const NG = window.NG;
  // Светлый, основной, тёмный тон и торец
  const METAL = {
    gold: ['#fff0b8', '#d8a52e', '#6a490c', '#4a320a'],
    silver: ['#ffffff', '#a9bac6', '#4b5a66', '#38444d'],
    bronze: ['#ffd2a6', '#b36b35', '#552c12', '#3b1f0d'],
    iron: ['#a4abb3', '#4d535a', '#1d2024', '#15171a'],
    tin: ['#f1f1ea', '#9c9f98', '#565952', '#3c3e39'],
  };
  let uid = 0;
  const pt = (r, deg) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}`;
  };
  const poly = (n, f) => 'M' + Array.from({ length: n }, (_, i) => f(i)).join('L') + 'Z';
  const star = (n, R, r) => poly(n * 2, (i) => pt(i % 2 ? r : R, (i * 180) / n));
  const circle = (r) => `M100 ${100 - r}A${r} ${r} 0 1 1 99.9 ${100 - r}Z`;
  const gear = (n, R, r) => {
    const s = 360 / n;
    return 'M' + Array.from({ length: n }, (_, i) => [pt(R, i * s - s * 0.17), pt(R, i * s + s * 0.17), pt(r, i * s + s * 0.27), pt(r, i * s + s * 0.73)].join('L')).join('L') + 'Z';
  };

  const SHAPE = {
    most: star(12, 94, 70),
    krik: poly(6, (i) => pt(92, i * 60)),
    menkent: 'M36 18H164L184 52V120L100 188L16 120V52Z',
    prosperity: star(11, 95, 66),
    kiberstan: gear(12, 93, 79),
    marfark: star(6, 96, 58),
    shagi: 'M100 8L176 34V106Q172 160 100 192Q28 160 24 106V34Z',
    sapog: poly(72, (i) => pt(88 + 5 * Math.cos((i * Math.PI) / 3), i * 5)),
    angels: poly(10, (i) => pt(93, i * 36)),
    vorota: 'M28 186V88Q32 12 100 12Q168 12 172 88V186Z',
    fonar: poly(8, (i) => pt(96, i * 45 + 22.5)),
    podpis: 'M32 20H168L184 36V164L168 180H32L16 164V36Z',
    karaul: star(16, 96, 80),
    raport: poly(40, (i) => pt(86 + [0, 2, -1.5, 1][i % 4], i * 9)),
  };

  // Лицевая сторона. l светлый металл, m основной, d тёмный. Группы .fx оживают при взаимодействии
  const FACE = {
    most: () =>
      [1, 2, 4, 6, 7, 9, 11].map((i) => `<path d="M${pt(93, i * 30)}L${pt(66, i * 30 - 13)}L${pt(66, i * 30 + 13)}Z" class="d" opacity=".6"/>`).join('') +
      `<path d="${circle(62)}" class="d"/><path d="${circle(56)}" fill="#0a4f94"/>` +
      '<path d="M46 120Q72 82 100 120Q128 82 154 120Z" class="m"/><path d="M45 119H155V128H45Z" class="l"/><path d="M68 98H76V142H68ZM124 98H132V142H124Z" class="l"/>' +
      '<path d="M58 138Q66 132 74 138T90 138T106 138T122 138T138 138M68 147Q75 141 82 147T96 147T110 147T124 147T134 147" class="sl" stroke-width="2.5"/>' +
      '<path d="M98.5 54H101.5V121H98.5Z" class="l"/><g class="fx fx-flag"><path d="M101.5 55Q110 50 118 56T134 55V76Q126 82 118 77T101.5 77Z" fill="#fcf000"/><path d="M101.5 63Q110 58 118 64T134 63V69Q126 75 118 70T101.5 70Z" fill="#0060b4"/></g>',

    krik: () => {
      const tree = (x, h, w) => `<path d="M${x - w} 152L${x - w * 0.5} ${152 - h}H${x + w * 0.5}L${x + w} 152Z"/>`;
      const eyes = (x, y, i) =>
        `<g class="fx fx-eyes" style="--n:${i}"><circle cx="${x}" cy="${y + 2}" r="15" fill="#ff3b2e" opacity=".2"/><path d="M${x - 10} ${y}H${x - 2}V${y + 4}H${x - 10}ZM${x + 2} ${y}H${x + 10}V${y + 4}H${x + 2}Z" fill="#ff3b2e"/></g>`;
      return (
        `<path d="${poly(6, (i) => pt(81, i * 60))}" class="d"/><path d="${poly(6, (i) => pt(74, i * 60))}" fill="#0c1a14"/>` +
        '<path d="M36 126L60 112L84 122L112 108L140 122L164 114V137L100 174L36 137Z" fill="#14291f"/>' +
        `<g fill="#2b5440">${tree(50, 78, 7)}${tree(83, 100, 6)}${tree(118, 96, 7)}${tree(150, 76, 6)}</g>` +
        '<path d="M38 80L60 62L72 74L96 46L110 66L134 52L142 68L162 82L142 90L120 80L100 90L78 82L58 92Z" fill="#20432f"/>' +
        eyes(67, 108, 0) + eyes(101, 100, 1) + eyes(134, 111, 2) + eyes(100, 132, 3) +
        '<path d="M62 150H138M72 157H128" class="sl" stroke-width="2"/>'
      );
    },

    menkent: () =>
      '<path d="M42 28H158L174 55V115L100 175L26 115V55Z" class="d"/><path d="M46 34H154L168 57V112L100 167L32 112V57Z" fill="#1d0f0a"/>' +
      '<g class="fx fx-fire"><path d="M44 106Q40 78 56 60Q58 76 66 72Q66 50 84 40Q80 58 92 62Q98 48 112 42Q108 60 122 64Q128 54 136 50Q136 66 146 72Q160 84 156 106Z" fill="#e0521c"/><path d="M60 106Q58 88 70 78Q72 88 80 84Q82 70 94 62Q92 78 102 82Q110 72 118 70Q116 82 128 86Q140 94 138 106Z" fill="#ffb03a"/></g>' +
      '<path d="M30 102H86L94 110H106L114 102H170V113L168 114H112L104 122H96L88 114H32L30 112Z" class="l"/>' +
      '<g class="l">' + [0, 1, 2, 3, 4].map((i) => `<circle cx="${70 + i * 15}" cy="129" r="3.8"/><path d="M${65.5 + i * 15} 134h9l-1.5 13h-6Z"/>`).join('') + '</g>',

    prosperity: () =>
      `<path d="${circle(62)}" class="d"/><path d="${circle(56)}" fill="#0a4f94"/>` +
      `<clipPath id="pc"><path d="${circle(56)}"/></clipPath><g clip-path="url(#pc)"><g class="fx fx-sun">${Array.from({ length: 11 }, (_, i) => `<path d="M100 106L${pt(92, i * 32.73 - 7)}L${pt(92, i * 32.73 + 7)}Z" fill="#fcf000" opacity=".55"/>`).join('')}</g><circle cx="100" cy="106" r="25" fill="#fcf000"/>` +
      '<path d="M40 132V104H52V92H62V116H70V78H82V98H90V68L98 58L106 68V104H114V84H126V112H134V96H146V108H160V132Z" class="d"/><path d="M74 84H78V88H74ZM74 94H78V98H74ZM96 74H100V78H96ZM96 84H100V88H96ZM118 90H122V94H118ZM138 102H142V106H138Z" fill="#ffe27a"/>' +
      '<path d="M36 134L58 120L70 130L88 118L104 130L120 118L136 130L148 122L166 134V160H36Z" class="m"/><path d="M48 138L84 126L88 132L52 146ZM96 144L134 126L138 132L100 150Z" class="l"/></g>',

    kiberstan: () =>
      `<path d="${circle(68)}" class="d"/><g class="fx fx-gear"><path d="${gear(9, 56, 43)}" class="m"/><path d="${circle(22)}" class="d"/></g>` +
      '<g class="fx fx-ember"><path d="M112 14L98 56L110 78L92 102L106 124L94 150L102 186" fill="none" stroke="#ff5a2e" stroke-width="13" opacity=".45"/></g>' +
      '<path d="M112 14L98 56L110 78L92 102L106 124L94 150L102 186" fill="none" stroke="#060607" stroke-width="7"/><path d="M115 16L101 56L113 78L95 102L109 124L97 150L105 184" class="sl" stroke-width="1.4" opacity=".7"/>',

    marfark: () =>
      `<path d="${star(6, 84, 51)}" class="d"/>` +
      Array.from({ length: 6 }, (_, i) => `<path transform="rotate(${i * 60} 100 100)" d="M98 20H102V54H98ZM90 30L100 38L110 30L112 33L100 43L88 33Z" class="l"/>`).join('') +
      `<path d="${circle(50)}" fill="#0f2a3c"/><clipPath id="mc"><path d="${circle(50)}"/></clipPath><g clip-path="url(#mc)">` +
      '<path d="M50 150V112L62 104L70 112V96L80 86L90 96V118L100 72L110 118V100L120 92L130 100V114L140 108L150 118V150Z" fill="#6fb4dc" opacity=".6"/><path d="M50 150V128L74 118L100 128L126 116L150 130V150Z" class="l"/>' +
      `<g class="fx fx-snow">${[0, -100].map((y) => Array.from({ length: 15 }, (_, i) => `<circle cx="${52 + ((i * 37) % 97)}" cy="${50 + y + ((i * 53) % 100)}" r="${1.2 + (i % 3) * 0.8}" fill="#fff"/>`).join('')).join('')}</g></g><path d="${circle(50)}" class="sl" stroke-width="2"/>`,

    // Дот, три шага и боец
    shagi: () =>
      '<path d="M100 20L165 43V105Q161 149 100 179Q39 149 35 105V43Z" class="d"/><path d="M100 27L159 48V104Q155 144 100 172Q45 144 41 104V48Z" fill="#4a1023"/>' +
      '<path d="M66 84V62L80 46H120L134 62V84Z" class="l"/><path d="M78 60H122V68H78Z" class="d"/><path d="M97 62H103V66H97Z" fill="#ff7d9b"/><path d="M66 76H134V79H66Z" class="m"/>' +
      [0, 1, 2].map((i) => `<path class="fx fx-step" style="--n:${2 - i}" d="M${80 - i * 5} ${92 + i * 11}H${120 + i * 5}L${122 + i * 5} ${98 + i * 11}H${78 - i * 5}Z" fill="#ff7d9b"/>`).join('') +
      '<path d="M92 126H108V132H92Z" class="m"/><circle cx="100" cy="136" r="6.500" class="l"/><path d="M86 162L89 145H111L114 162L100 169Z" class="l"/><path d="M116 124H119V162H116Z" class="l"/>',

    // Парадный сапог отбивает шаг
    sapog: () =>
      `<path d="${circle(76)}" class="d"/><path d="${circle(70)}" fill="#20362a"/>` +
      '<path d="M34 128Q52 92 44 62Q66 88 58 128ZM166 128Q148 92 156 62Q134 88 142 128ZM52 130Q70 108 68 84Q84 108 76 130Z" fill="#33553f"/>' +
      '<g class="fx fx-boot"><path d="M78 46H114V108Q120 118 142 122Q153 125 153 136V140H78Z" class="l"/><path d="M78 46H92V140H78Z" class="m"/><path d="M76 140H155V147H98L96 151H76ZM78 54H114V59H78Z" class="d"/><path d="M96 78L112 74M96 88L113 84M96 98L114 94" class="sd" stroke-width="2.500"/></g>' +
      '<path d="M40 151H160" class="sl" stroke-width="3"/><path d="M62 160H92M104 160H140" class="sl" stroke-width="2" opacity=".6"/>',

    // Чёрная дыра на месте планеты и уходящие челноки
    angels: () =>
      `<path d="${poly(10, (i) => pt(82, i * 36))}" class="d"/><path d="${poly(10, (i) => pt(76, i * 36))}" fill="#0b0813"/>` +
      '<g class="fx fx-hole"><path d="M100 54A46 46 0 0 1 146 100M100 146A46 46 0 0 1 54 100" fill="none" stroke="#9a7be0" stroke-width="9"/><path d="M68 68A45 45 0 0 1 112 57M132 132A45 45 0 0 1 88 143" fill="none" stroke="#ffb66b" stroke-width="5"/><path d="M100 66A34 34 0 0 1 134 100M100 134A34 34 0 0 1 66 100" fill="none" stroke="#e7dcff" stroke-width="4"/><path d="M150 84L158 80L156 90ZM48 112L40 118L50 122ZM88 44L84 36L94 38Z" fill="#b9a7ea"/></g>' +
      '<circle cx="100" cy="100" r="25" fill="#000" stroke="#ffb66b" stroke-width="2"/>' +
      [[148, 58, 45], [160, 82, 62], [130, 42, 28]].map(([x, y, a], i) => `<g transform="translate(${x} ${y}) rotate(${a})"><path class="fx fx-ship" style="--n:${i}" d="M0 -9L6 7L0 3L-6 7Z" fill="#fff"/></g>`).join(''),

    // Створки ворот и свет за ними
    vorota: () =>
      '<path d="M42 174V90Q46 26 100 26Q154 26 158 90V174Z" class="d"/><clipPath id="gc"><path d="M50 168V92Q54 34 100 34Q146 34 150 92V168Z"/></clipPath><g clip-path="url(#gc)">' +
      '<path d="M50 30H150V170H50Z" fill="#ffd98a"/><path d="M50 168L64 110H74V96H84V118H92V84H108V112H118V92H128V120H140L150 168Z" fill="#c9602a"/><path d="M96 168V142H104V168ZM82 168V150H88V168ZM112 168V150H118V168Z" fill="#4a1d0c"/><circle cx="100" cy="138" r="4" fill="#4a1d0c"/><circle cx="85" cy="147" r="3" fill="#4a1d0c"/><circle cx="115" cy="147" r="3" fill="#4a1d0c"/>' +
      ['l', 'r'].map((k, i) => `<g class="fx fx-gate-${k}"><path d="M${i ? 100 : 50} 30h50v140h-50Z" class="m"/><path d="M${i ? 103 : 53} 30h3v140h-3ZM${i ? 144 : 94} 30h3v140h-3Z" class="l"/><path d="M${i ? 112 : 62} 66h26v36h-26ZM${i ? 112 : 62} 114h26v44h-26Z" class="d"/><circle cx="${i ? 109 : 91}" cy="108" r="4" class="l"/></g>`).join('') +
      '</g><path d="M38 174H162V180H38Z" class="l"/>',

    // Фонарь в тоннеле
    fonar: () =>
      `<path d="${poly(8, (i) => pt(85, i * 45 + 22.5))}" class="d"/><clipPath id="fc"><path d="${poly(8, (i) => pt(79, i * 45 + 22.5))}"/></clipPath><g clip-path="url(#fc)"><path d="M20 20H180V180H20Z" fill="#0d0e11"/>` +
      '<path d="M30 180V100A70 70 0 0 1 170 100V180M50 180V108A50 50 0 0 1 150 108V180M70 180V116A30 30 0 0 1 130 116V180" fill="none" stroke="#3a3c42" stroke-width="5"/>' +
      '<g class="fx fx-lamp"><path d="M100 84L34 190H166Z" fill="#fcf000" opacity=".28"/><path d="M98.500 20H101.500V58H98.500Z" class="l"/><path d="M88 58H112L116 66H84ZM84 92H116V98H84Z" class="l"/><path d="M87 66H113V92H87Z" fill="#fff6a0"/><path d="M93 66H95.500V92H93ZM104.500 66H107V92H104.500Z" class="d"/></g>' +
      [62, 80, 98, 116, 134].map((x, i) => `<circle cx="${x}" cy="${138 + (i % 2) * 5}" r="5.500" class="l"/><path d="M${x - 7} ${180}V${150 + (i % 2) * 5}Q${x} ${142 + (i % 2) * 5} ${x + 7} ${150 + (i % 2) * 5}V180Z" class="l"/>`).join('') +
      '</g>',

    // Лист с пятнадцатью подписями и шестнадцатая
    podpis: () =>
      '<path d="M36 30H164L174 40V160L164 170H36L26 160V40Z" class="d"/><path d="M46 38H154V162H46Z" fill="#f1efe6"/>' +
      '<path d="' + Array.from({ length: 15 }, (_, i) => `M${55 + (i % 3) * 32} ${54 + Math.floor(i / 3) * 12}q4 -7 8 0t8 0t${8 + (i % 2) * 2} -2`).join('') + '" fill="none" stroke="#7c8790" stroke-width="2"/>' +
      '<path d="M56 148H144" stroke="#b9b6aa" stroke-width="1.500"/><g class="fx fx-sign"><path d="M60 142Q66 116 74 124Q80 134 68 142Q84 140 88 128Q92 120 94 132Q96 142 104 132Q110 124 112 134Q116 142 124 130Q132 122 142 138" pathLength="100" fill="none" stroke="#d42f5b" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      '<g class="fx fx-pen"><path d="M142 138L147 122L170 88L180 95L157 129Z" class="m"/><path d="M142 138L147 122L157 129Z" class="l"/></g>',

    // Четверо бойцов держат круг у огня
    karaul: () =>
      `<path d="${circle(74)}" class="d"/><path d="${circle(68)}" fill="#6d1731"/><path d="${circle(30)}" class="d"/><path d="${circle(27)}" fill="#2a0913"/>` +
      `<g class="fx fx-watch">${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a} 100 100)"><path d="M94 37H106V43H94Z" class="m"/><circle cx="100" cy="46" r="5.500" class="l"/><path d="M88 67L91 53H109L112 67Z" class="l"/><path d="M114 36H117V67H114Z" class="l"/></g>`).join('')}</g>` +
      [45, 135, 225, 315].map((a) => `<path transform="rotate(${a} 100 100)" d="M100 40L103 47H110L104.500 51.500L106.500 58L100 54L93.500 58L95.500 51.500L90 47H97Z" class="m"/>`).join('') +
      '<g class="fx fx-flame"><path d="M100 118Q84 112 88 98Q94 100 94 90Q100 88 100 78Q114 88 111 99Q115 98 114 94Q120 112 100 118Z" fill="#fcf000"/><path d="M100 115Q92 111 96 102Q100 102 101 95Q108 104 106 109Q104 114 100 115Z" fill="#fff"/></g>',

    raport: () =>
      `<path d="${circle(76)}" class="sd" stroke-width="3"/><path d="${circle(69)}" class="sl" stroke-width="2"/><path d="${circle(62)}" class="sd" stroke-width="2"/>` +
      '<path d="M52 66Q74 50 98 56M124 142Q142 132 148 114" class="sl" stroke-width="3" opacity=".6"/>' +
      // «НЕ СОВРАЛ», выцарапано гвоздём
      '<g class="fx fx-nail" fill="none" stroke="#2c2e2a" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">' +
      [
        'M82 74V92M96 73V92M82 84L96 82', 'M118 74H106V92H119M106 83H116',
        'M56 108Q46 104 45 114Q45 125 56 121', 'M68 106Q60 108 61 115Q63 123 70 121Q77 118 75 110Q73 105 68 106',
        'M82 122V106Q92 104 90 110Q88 114 82 113Q93 113 91 119Q88 123 82 122', 'M99 124V106Q111 104 109 111Q107 116 99 115',
        'M115 122L121 105L128 122M118 116H125', 'M135 122Q140 116 141 106H151V122',
      ].map((d, i) => `<path d="${d}" pathLength="100" style="--n:${i}"/>`).join('') +
      '</g><circle cx="100" cy="28" r="4" class="d"/>',
  };

  const svg = (c, cls, body, style) =>
    `<svg class="md ${cls}" viewBox="0 0 200 200" style="--l:${c[0]};--m:${c[1]};--d:${c[2]};--e:${c[3]};${style || ''}" aria-hidden="true" focusable="false">${body}</svg>`;
  // Основа из металла, рисунок и блик, который скользит при повороте
  const side = (m, cls, face) => {
    const k = 'md' + ++uid, c = METAL[m.metal], d = SHAPE[m.id];
    return svg(
      c, cls,
      `<linearGradient id="${k}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${c[0]}"/><stop offset=".45" stop-color="${c[1]}"/><stop offset=".72" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>` +
        `<linearGradient id="${k}s"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="${k}c"><path d="${d}"/></clipPath>` +
        `<path d="${d}" fill="url(#${k})" stroke="${c[0]}" stroke-width="1.5"/>` +
        face.replace(/id="(pc|mc|gc|fc)"/g, `id="${k}$1"`).replace(/#(pc|mc|gc|fc)\)/g, `#${k}$1)`) +
        `<g clip-path="url(#${k}c)"><path class="sheen" d="M60 -40H140L90 240H10Z" fill="url(#${k}s)"/></g>`
    );
  };

  NG.medalFront = (m) => side(m, 'md--front', FACE[m.id]());
  NG.medalBack = (m) => {
    const r = m.id === 'marfark' ? 57 : 64;
    const size = Math.min(13, (r * 1.75) / (Math.max(...m.back.map((s) => s.length)) * 0.86));
    const text = m.back.map((s, i) => `<text x="100" y="${79 + i * 17}" font-size="${size.toFixed(1)}">${s}</text>`).join('');
    return side(m, 'md--back', `<path d="${circle(r)}" class="d"/><path d="${circle(r - 4)}" class="sl" opacity=".35"/><g class="engrave">${text}</g>`);
  };
  NG.medalEdge = (m, z) => svg(METAL[m.metal], 'md--edge', `<path d="${SHAPE[m.id]}" class="e"/>`, `transform:translateZ(${z}px)`);

  // Лента: полосы идут по ширине, низ сходится к ушку
  NG.ribbon = (colors) => {
    const w = 76 / colors.length, k = 'rb' + ++uid;
    return (
      `<svg class="rib" viewBox="0 0 100 120" aria-hidden="true" focusable="false"><clipPath id="${k}"><path d="M12 0H88V82L50 112L12 82Z"/></clipPath><g clip-path="url(#${k})">` +
      colors.map((c, i) => `<path d="M${12 + w * i} 0h${w + 0.5}V120h-${w + 0.5}Z" fill="${c}"/>`).join('') +
      '<path d="M12 0H88V12H12Z" opacity=".3"/><path d="M50 0H88V120H50Z" opacity=".16"/></g><circle cx="50" cy="111" r="6" fill="none" stroke="#c9cacc" stroke-width="3"/></svg>'
    );
  };
  NG.ribbonBar = (colors) =>
    `<span class="bar" style="background:linear-gradient(90deg,${colors.map((c, i) => `${c} ${(i / colors.length) * 100}% ${((i + 1) / colors.length) * 100}%`).join(',')})"></span>`;
})();
