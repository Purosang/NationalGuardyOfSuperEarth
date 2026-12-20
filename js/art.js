// Иллюстрации: пейзажи, портреты и силуэты. Рисуются кодом, без фотографий.
(function () {
  const NG = window.NG;
  let uid = 0;

  // Предсказуемый генератор случайных чисел: картинка одинакова при каждой загрузке
  function rng(seed) {
    let a = 0;
    for (const ch of String(seed)) a = (a * 31 + ch.charCodeAt(0)) | 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function ridge(r, y, amp, step, fill) {
    let d = `M0 ${y}`;
    for (let x = step * (0.4 + r() * 0.6); x < 640; x += step * (0.5 + r())) d += `L${x | 0} ${(y - r() * amp) | 0}`;
    return `<path d="${d}L640 ${y}V360H0Z" fill="${fill}"/>`;
  }

  const SCENES = {
    drop: (c, r) => {
      let s = '';
      for (let i = 0; i < 6; i++) {
        const x = 90 + i * 92 + r() * 40, y = 50 + r() * 120, k = 0.5 + r() * 0.8;
        s += `<g transform="translate(${x | 0} ${y | 0}) rotate(18) scale(${k.toFixed(2)})"><path d="M-4 -190H4L9 -10H-9Z" fill="${c}" opacity=".35"/><path d="M0 26L-11 8V-18L-6 -28H6L11 -18V8Z" fill="#0a0a0b"/><path d="M0 26L-11 8V0L0 14L11 0V8Z" fill="${c}"/></g>`;
      }
      return s;
    },
    swarm: (c, r) => {
      let s = '';
      for (const [x, w, h] of [[150, 190, 110], [470, 240, 150]])
        s += `<path d="M${x - w / 2} 290Q${x - w / 4} ${290 - h} ${x} ${290 - h}Q${x + w / 4} ${290 - h} ${x + w / 2} 290Z" fill="#131510"/><ellipse cx="${x}" cy="${290 - h * 0.45}" rx="${w * 0.11}" ry="${h * 0.2}" fill="${c}" opacity=".85"/><path d="M${x - 8} ${290 - h}l-6 -26l12 20l6 -34l6 34l10 -18l-4 24Z" fill="#131510"/>`;
      for (let i = 0; i < 7; i++) {
        const x = 50 + i * 90 + r() * 30, y = 288 + r() * 26, k = 0.7 + r() * 0.6;
        s += `<g transform="translate(${x | 0} ${y | 0}) scale(${k.toFixed(2)})" stroke="#050506" stroke-width="4" fill="none"><path d="M-14 0L-30 -22L-40 10M14 0L30 -22L40 10M-6 0L-18 -14L-22 12M6 0L18 -14L22 12"/><ellipse rx="19" ry="11" fill="#050506"/><circle cx="-13" cy="-4" r="2" fill="${c}" stroke="none"/></g>`;
      }
      return s;
    },
    factory: (c, r) => {
      let s = '';
      for (let i = 0; i < 9; i++) {
        const x = i * 74 - 6, w = 46 + r() * 34, h = 70 + r() * 130;
        s += `<path d="M${x | 0} 310V${(310 - h) | 0}h${(w * 0.3) | 0}v-${(r() * 46) | 0}h${(w * 0.3) | 0}v46h${(w * 0.4) | 0}V310Z" fill="${i % 2 ? '#0c0d0f' : '#121417'}"/>`;
        for (let k = 0; k < 3; k++) s += `<path d="M${(x + 8 + k * 13) | 0} ${(310 - h * (0.3 + r() * 0.5)) | 0}h7v4h-7Z" fill="${c}" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`;
      }
      return s;
    },
    beam: (c) => {
      let s = `<path d="M318 -10H330L386 310H262Z" fill="${c}" opacity=".22"/><path d="M321 -10H327L338 310H310Z" fill="${c}" opacity=".6"/>`;
      for (const [x, h, w] of [[110, 130, 30], [205, 190, 38], [445, 210, 40], [550, 120, 28]])
        s += `<path d="M${x} ${300 - h}L${x + w / 2} ${318 - h}L${x + w / 2 - 5} 310H${x - w / 2 + 5}L${x - w / 2} ${318 - h}Z" fill="#0d1012"/><path d="M${x} ${300 - h}L${x + w / 2} ${318 - h}L${x} ${334 - h}L${x - w / 2} ${318 - h}Z" fill="${c}" opacity=".75"/>`;
      return s;
    },
    shells: (c, r) => {
      let s = '';
      for (let i = 0; i < 5; i++) {
        const x = 70 + i * 120 + r() * 40, y = 285 - r() * 20;
        s += `<path d="M${(x + 170) | 0} -20Q${(x + 60) | 0} 90 ${x | 0} ${y | 0}" stroke="${c}" stroke-width="${(1 + r() * 2).toFixed(1)}" opacity=".7" fill="none"/>`;
        let star = '';
        for (let k = 0; k < 16; k++) {
          const a = (k * Math.PI) / 8, q = (k % 2 ? 12 : 26 + r() * 26);
          star += `${k ? 'L' : 'M'}${(x + Math.cos(a) * q) | 0} ${(y + Math.sin(a) * q) | 0}`;
        }
        s += `<path d="${star}Z" fill="${c}" opacity=".9"/>`;
      }
      return s;
    },
    convoy: (c) => {
      const tank = (x, y, k) =>
        `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-62 0L-54 -20H52L64 -2L54 18H-50Z" fill="#08090a"/><path d="M-28 -20L-20 -40H22L32 -20ZM-20 -34L-92 -42V-47L-18 -41Z" fill="#08090a"/><path d="M-12 -33H6V-29H-12Z" fill="${c}"/><circle cx="-38" cy="6" r="8" fill="#1d1c19"/><circle cx="-14" cy="6" r="8" fill="#1d1c19"/><circle cx="10" cy="6" r="8" fill="#1d1c19"/><circle cx="34" cy="6" r="8" fill="#1d1c19"/></g>`;
      return tank(505, 246, 0.8) + tank(350, 268, 1.1) + tank(150, 294, 1.6);
    },
    medevac: (c) =>
      `<path d="M290 150L180 320H480L360 150Z" fill="${c}" opacity=".26"/><path d="M180 120L250 92H390L470 116L440 142L380 156H250Z" fill="#0a0b0c"/><path d="M250 92L262 66H300L306 92ZM118 108H210V116H118ZM430 106H540V114H430Z" fill="#0a0b0c"/><path d="M388 100H420L444 114H392Z" fill="${c}"/><path d="M290 108H300V118H310V128H300V138H290V128H280V118H290Z" fill="${c}"/><path d="M300 316v-26l-8 -6v-12h10l4 -8h8l4 8h10v12l-8 6v26Z" fill="#050506"/>`,
    archive: (c, r) => {
      let s = '';
      for (let i = 0; i < 8; i++) {
        const x = i * 82, top = 60 + Math.abs(i - 3.5) * -14 + 40;
        s += `<path d="M${x} ${top | 0}H${x + 72}V340H${x}Z" fill="#121114"/>`;
        for (let y = top + 8; y < 330; y += 26) {
          s += `<path d="M${x + 6} ${y | 0}H${x + 66}V${(y + 20) | 0}H${x + 6}Z" fill="#1b191d"/><path d="M${x + 28} ${(y + 8) | 0}h16v4h-16Z" fill="${c}" opacity="${r() > 0.6 ? 0.95 : 0.25}"/>`;
        }
      }
      for (let i = 0; i < 9; i++) s += `<path d="M0 0L26 4L22 36L-4 32Z" transform="translate(${(60 + r() * 520) | 0} ${(30 + r() * 220) | 0}) rotate(${(r() * 180) | 0})" fill="#d8d3d6" opacity=".85"/>`;
      return s;
    },
    night: (c, r) => {
      let s = '';
      for (let i = 0; i < 46; i++) s += `<circle cx="${(r() * 640) | 0}" cy="${(r() * 200) | 0}" r="${(0.6 + r() * 1.4).toFixed(1)}" fill="#fff" opacity="${(0.3 + r() * 0.6).toFixed(2)}"/>`;
      return (
        s +
        `<path d="M470 40A62 62 0 1 0 520 128A54 54 0 0 1 470 40Z" fill="${c}"/>` +
        `<path d="M140 310L156 170H144V130H204V170H192L208 310ZM138 130L174 108L210 130Z" fill="#08080b"/><path d="M152 140H196V156H152Z" fill="${c}"/><path d="M196 142L520 210V250L196 154Z" fill="${c}" opacity=".13"/>`
      );
    },
  };

  Object.assign(SCENES, {
    antenna: (c) => {
      const mast = (x, k) => {
        let s = `<g transform="translate(${x} 300) scale(${k})"><path d="M0 -170L-30 0M0 -170L30 0M-9 -120H9M-18 -70H18M-25 -30H25M-9 -120L18 -70L-25 -30M9 -120L-18 -70L25 -30" stroke="#060607" stroke-width="6" fill="none"/><circle cy="-174" r="8" fill="${c}"/>`;
        for (let i = 1; i < 5; i++) s += `<path d="M${-i * 19} ${-174 - i * 15}Q${-i * 32} -174 ${-i * 19} ${-174 + i * 15}M${i * 19} ${-174 - i * 15}Q${i * 32} -174 ${i * 19} ${-174 + i * 15}" stroke="${c}" stroke-width="5" fill="none" opacity="${1 - i * 0.2}"/>`;
        return s + '</g>';
      };
      return mast(120, 0.75) + mast(540, 0.85) + mast(330, 1.25);
    },
    // Резиденция с куполом, прожекторы и флаги
    residence: (c) => {
      let s = '';
      for (const [x, a] of [[110, -26], [236, -9], [404, 9], [530, 26]]) s += `<path transform="rotate(${a} ${x} 300)" d="M${x} 300L${x - 30} -60H${x + 30}Z" fill="${c}" opacity=".16"/>`;
      s += '<path d="M262 142Q266 84 320 80Q374 84 378 142ZM314 56H326V84H314ZM246 142H394V158H246ZM214 158L320 118L426 158V172H214ZM120 188H520V204H120ZM204 172H436V290H204ZM128 204H512V300H128ZM96 290H544V306H96ZM76 304H564V322H76Z" fill="#060607"/>';
      s += '<path d="M318 26H322V58H318Z" fill="#060607"/><path d="M322 27Q336 21 348 28T366 27V44Q356 50 346 44T322 44Z" fill="' + c + '"/>';
      for (let x = 228; x < 420; x += 32) s += `<path d="M${x} 184H${x + 14}V284H${x}Z" fill="${c}" opacity=".5"/>`;
      for (const x of [142, 166, 190, 440, 464, 488]) s += `<path d="M${x} 222h10v24h-10ZM${x} 258h10v20h-10Z" fill="${c}" opacity=".75"/>`;
      for (const x of [48, 592]) s += `<path d="M${x - 2} 150H${x + 2}V322H${x - 2}Z" fill="#060607"/><path d="M${x + 2} 152Q${x + 14} 146 ${x + 24} 153T${x + 42} 152V176Q${x + 32} 183 ${x + 22} 176T${x + 2} 176Z" fill="${c}" opacity=".8"/>`;
      return s;
    },
    bridge: (c) => {
      let s = `<path d="M-10 238H650V254H-10Z" fill="#060607"/>`;
      for (const x of [170, 470]) s += `<path d="M${x - 11} 70H${x + 11}V340H${x - 11}ZM${x - 18} 62H${x + 18}V74H${x - 18}Z" fill="#060607"/><circle cx="${x}" cy="54" r="5" fill="${c}"/>`;
      s += '<path d="M-10 180L170 74Q320 330 470 74L650 180" stroke="#060607" stroke-width="7" fill="none"/>';
      for (let x = 200; x < 450; x += 25) {
        const t = (x - 170) / 300;
        s += `<path d="M${x} ${(74 + 512 * t * (1 - t)) | 0}V240" stroke="#060607" stroke-width="3"/>`;
      }
      for (let x = 10; x < 640; x += 42) s += `<path d="M${x} 243h16v5h-16Z" fill="${c}"/>`;
      return s + '<path d="M250 238V212H296V222H312V238ZM350 238V212H396V222H412V238Z" fill="#060607"/>';
    },
    flak: (c, r) => {
      let s = '';
      for (let i = 0; i < 4; i++) {
        const x = 90 + i * 155, dx = (r() * 160 - 80) | 0;
        s += `<path d="M${x} 285L${x + dx} 20" stroke="${c}" stroke-width="4" stroke-dasharray="20 16"/><path d="M${x + 12} 285L${x + dx + 26} 20" stroke="${c}" stroke-width="4" stroke-dasharray="20 16" stroke-dashoffset="18"/>`;
        s += `<path d="M${x - 34} 306L${x - 20} 282H${x + 32}L${x + 46} 306Z" fill="#060607"/>`;
      }
      for (let i = 0; i < 6; i++) {
        const x = (50 + i * 105 + r() * 30) | 0, y = (40 + r() * 90) | 0, k = 12 + r() * 14;
        s += `<circle cx="${x}" cy="${y}" r="${k * 1.7 | 0}" fill="${c}" opacity=".25"/><circle cx="${x}" cy="${y}" r="${k * 0.7 | 0}" fill="${c}"/>`;
      }
      return s + '<path d="M390 90L440 70L500 84L470 96L490 116L450 104L420 112Z" fill="#060607"/><path d="M150 60L185 46L228 56L206 64L220 80L192 70L170 76Z" fill="#060607"/>';
    },
    supply: (c, r) => {
      let s = '';
      for (let i = 0; i < 5; i++) {
        const x = 70 + i * 122 + r() * 30, y = 70 + r() * 110, k = 0.6 + r() * 0.6;
        s += `<g transform="translate(${x | 0} ${y | 0}) scale(${k.toFixed(2)}) rotate(${(r() * 14 - 7) | 0})"><path d="M-58 0Q-52 -56 0 -58Q52 -56 58 0Q44 -12 29 0Q14 -12 0 0Q-14 -12 -29 0Q-44 -12 -58 0Z" fill="${c}"/><path d="M0 -58Q52 -56 58 0Q44 -12 29 0Q26 -40 0 -58Z" fill="#000" opacity=".3"/><path d="M-57 0L-18 62M57 0L18 62M-28 0L-8 62M28 0L8 62" stroke="#060607" stroke-width="3"/><path d="M-26 60H26V104H-26Z" fill="#060607"/><path d="M-5 66H5V77H16V87H5V98H-5V87H-16V77H-5Z" fill="${c}"/></g>`;
      }
      return s;
    },
    snow: (c, r) => {
      let s = '';
      for (const [x, y, w] of [[130, 120, 170], [520, 100, 190], [320, 150, 180]])
        s += `<path d="M${x} ${y}L${x + w} 320H${x - w}Z" fill="#101316"/><path d="M${x} ${y}L${x + w * 0.36} ${y + (320 - y) * 0.36}L${x + w * 0.16} ${y + (320 - y) * 0.3}L${x} ${y + (320 - y) * 0.46}L${x - w * 0.14} ${y + (320 - y) * 0.3}L${x - w * 0.36} ${y + (320 - y) * 0.36}Z" fill="${c}" opacity=".85"/>`;
      for (let i = 0; i < 80; i++) s += `<circle cx="${(r() * 640) | 0}" cy="${(r() * 330) | 0}" r="${(1 + r() * 2.6).toFixed(1)}" fill="#fff" opacity="${(0.3 + r() * 0.6).toFixed(2)}"/>`;
      return s;
    },
    orbit: (c, r) => {
      let s = '';
      for (let i = 0; i < 60; i++) s += `<circle cx="${(r() * 640) | 0}" cy="${(r() * 260) | 0}" r="${(0.6 + r() * 1.4).toFixed(1)}" fill="#fff" opacity="${(0.3 + r() * 0.6).toFixed(2)}"/>`;
      const x = (r() * 60) | 0;
      return (
        s + `<circle cx="320" cy="860" r="590" fill="#0b0f0c"/><circle cx="320" cy="860" r="590" fill="${c}" opacity=".28"/><circle cx="320" cy="860" r="590" fill="none" stroke="${c}" stroke-width="4"/>` +
        `<g transform="translate(${x} 0)"><path d="M300 110L360 84H500L560 100L580 128L540 150H380L310 138Z" fill="#17201a"/><path d="M400 84L412 56H456L466 84ZM330 138L350 168H470L500 150Z" fill="#0d120e"/><path d="M380 108H396V114H380ZM410 108H426V114H410ZM440 108H456V114H440ZM470 108H486V114H470Z" fill="${c}"/></g>` +
        `<path d="M${170 + x} 190Q${240 + x} 120 ${312 + x} 128" stroke="${c}" stroke-width="3" fill="none"/><g transform="translate(${140 + x} 200) rotate(-28)"><path d="M-52 -14H20L48 0L20 14H-52L-40 0Z" fill="#17201a"/><path d="M-20 -14L-44 -36H-28L4 -14ZM-20 14L-44 36H-28L4 14Z" fill="#0d120e"/><path d="M14 -6H28L38 0H14Z" fill="${c}"/><path d="M-54 -7L-84 0L-54 7Z" fill="${c}" opacity=".8"/></g>`
      );
    },
  });
  const NO_PLANET = { residence: 1, night: 1, archive: 1, orbit: 1, bridge: 1 };
  const NO_GROUND = { archive: 1, orbit: 1 };

  NG.scene = function (kind, color, seed) {
    const r = rng(kind + (seed || ''));
    const k = 'sc' + ++uid;
    const px = 120 + r() * 400, pr = 60 + r() * 60;
    const planet = NO_PLANET[kind] ? '' : `<circle cx="${px | 0}" cy="${(90 + r() * 60) | 0}" r="${pr | 0}" fill="${color}" opacity=".16"/>`;
    return (
      `<svg class="scene" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">` +
      `<linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#08090a"/><stop offset=".85" stop-color="${color}" stop-opacity=".42"/><stop offset="1" stop-color="${color}" stop-opacity=".2"/></linearGradient>` +
      `<path d="M0 0H640V360H0Z" fill="#08090a"/><path d="M0 0H640V360H0Z" fill="url(#${k})"/>${planet}` +
      (NO_GROUND[kind] ? '' : ridge(r, 270, 90, 70, '#141517')) +
      SCENES[kind](color, r) +
      (NO_GROUND[kind] ? '' : ridge(r, 325, 34, 44, '#08090a')) +
      '</svg>'
    );
  };

  NG.sceneUrl = (kind, color, seed) =>
    'data:image/svg+xml,' + encodeURIComponent(NG.scene(kind, color, seed).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" '));

  // Портреты: общий бюст и разные головные уборы
  const FACE = '<path d="M158 186H242V262Q240 300 200 320Q160 300 158 262Z" fill="#17191c"/><path d="M158 186H188L180 306Q160 292 158 262Z" fill="#2b2e33"/>';
  const HEADS = {
    cap: (c) =>
      FACE +
      `<path d="M164 226H236V236H164Z" fill="#050506"/><path d="M170 229H190V233H170ZM210 229H230V233H210Z" fill="${c}"/>` +
      `<path d="M184 284H216" stroke="#050506" stroke-width="4"/>` +
      `<path d="M112 152Q200 84 288 152L262 192H138Z" fill="#22252a"/><path d="M112 152Q156 116 190 114L176 192H138Z" fill="#34383e"/>` +
      `<path d="M138 190H262V208H138Z" fill="${c}"/><path d="M130 208H270L262 222Q200 244 138 222Z" fill="#050506"/><path d="M188 136H212V156L200 168L188 156Z" fill="${c}"/>`,
    // Штурмовой шлем, очки ночного видения подняты
    assault: (c) =>
      FACE +
      `<path d="M166 214H194V224H166ZM206 214H234V224H206Z" fill="#050506"/><path d="M172 217H189V222H172ZM211 217H228V222H211Z" fill="${c}"/><path d="M188 284H214" stroke="#050506" stroke-width="4"/><path d="M222 238L234 262" stroke="${c}" stroke-width="3" opacity=".6"/>` +
      '<path d="M138 206V172Q144 106 200 102Q256 106 262 172V206L246 198H154Z" fill="#22262b"/><path d="M138 206V172Q144 106 200 102L184 198H154Z" fill="#383e45"/>' +
      `<path d="M154 190H246V200H154Z" fill="#050506"/><path d="M142 160H160V176H141ZM240 160H258L259 176H240Z" fill="${c}"/>` +
      '<path d="M184 112H216V146H184Z" fill="#0d0f11"/><path d="M162 66H194V120H162ZM206 66H238V120H206Z" fill="#14171a"/><path d="M162 66H172V120H162ZM206 66H216V120H206Z" fill="#2b3036"/><path d="M190 92H210V104H190Z" fill="#0d0f11"/>' +
      `<ellipse cx="178" cy="66" rx="16" ry="6" fill="${c}"/><ellipse cx="222" cy="66" rx="16" ry="6" fill="${c}"/>` +
      `<path d="M128 198H158V250H128ZM242 198H272V250H242Z" fill="#1a1d21"/><path d="M128 198H136V250H128ZM264 198H272V250H264Z" fill="${c}"/><path d="M144 250Q150 286 180 290" stroke="#3d4147" stroke-width="5" fill="none"/><path d="M178 283H198V296H178Z" fill="#3d4147"/>` +
      '<path d="M160 250Q166 300 200 326Q234 300 240 250" stroke="#0b0c0e" stroke-width="5" fill="none"/>',
    helmet: (c) =>
      `<path d="M140 250V176Q146 112 200 108Q254 112 260 176V250L238 306L200 326L162 306Z" fill="#1d2024"/><path d="M140 250V176Q146 112 200 108L182 320L162 306Z" fill="#33373d"/>` +
      `<path d="M150 196H250V226L234 240H166L150 226Z" fill="#050506"/><path d="M160 206H240V218H160Z" fill="${c}"/><path d="M188 108H212V190H188Z" fill="${c}" opacity=".85"/>` +
      '<path d="M176 268H224M180 282H220M186 296H214" stroke="#050506" stroke-width="5"/><path d="M128 190H140V250H128ZM260 190H272V250H260Z" fill="#26292e"/>',
    hood: (c) =>
      `<path d="M200 92Q116 110 122 230L140 330H260L278 230Q284 110 200 92Z" fill="#1c1f1a"/><path d="M200 92Q116 110 122 230L140 330H168Q136 190 200 92Z" fill="#32362c"/>` +
      `<path d="M200 138Q152 152 154 232Q160 298 200 318Q240 298 246 232Q248 152 200 138Z" fill="#070807"/>` +
      `<path d="M168 222L192 228L190 236L170 232ZM232 222L208 228L210 236L230 232Z" fill="${c}"/><path d="M164 256Q200 244 236 256L228 296L200 314L172 296Z" fill="#24281f"/>`,
    welder: (c) =>
      `<path d="M134 176Q140 112 200 108Q260 112 266 176V214H134Z" fill="#2c3035"/><path d="M134 176Q140 112 200 108L186 214H134Z" fill="#43484f"/>` +
      `<path d="M138 180H262L256 296L228 328H172L144 296Z" fill="#1a1d20"/><path d="M138 180H184L176 328H172L144 296Z" fill="#2c3035"/>` +
      `<path d="M156 206H244V246H156Z" fill="#050506"/><path d="M163 213H237V239H163Z" fill="${c}" opacity=".9"/><path d="M163 213H200L180 239H163Z" fill="#fff" opacity=".45"/>` +
      '<circle cx="138" cy="192" r="9" fill="#5a6068"/><circle cx="262" cy="192" r="9" fill="#5a6068"/><path d="M180 276H220M184 290H216" stroke="#050506" stroke-width="5"/>',
    goggles: (c) =>
      FACE +
      `<path d="M150 220V172Q156 120 206 118Q254 122 250 190L234 166Q190 178 166 164L158 220Z" fill="#26292d"/><path d="M146 206H254V216H146Z" fill="#050506"/>` +
      `<circle cx="178" cy="214" r="22" fill="#0a0c0d"/><circle cx="222" cy="214" r="22" fill="#0a0c0d"/><circle cx="178" cy="214" r="15" fill="${c}"/><circle cx="222" cy="214" r="15" fill="${c}"/><path d="M170 210L182 202M214 210L226 202" stroke="#fff" stroke-width="4" opacity=".8"/>` +
      '<path d="M184 284H214" stroke="#050506" stroke-width="4"/>',
    beret: (c) =>
      FACE +
      `<path d="M166 224H236V236H166Z" fill="#050506"/><path d="M172 227H192V232H172ZM210 227H230V232H210Z" fill="${c}"/><path d="M186 286H218" stroke="#050506" stroke-width="5"/>` +
      `<path d="M148 188Q120 150 168 126Q230 106 284 150Q292 170 252 190Z" fill="#2c2a25"/><path d="M148 188Q120 150 168 126Q190 118 210 120L190 188Z" fill="#403c34"/><path d="M146 184H256V200H146Z" fill="#050506"/><path d="M162 150H184V168L173 178L162 168Z" fill="${c}"/><path d="M224 240L236 276" stroke="${c}" stroke-width="3" opacity=".7"/>`,
    medic: (c) =>
      FACE +
      `<path d="M140 204Q136 110 200 106Q264 110 260 204L244 180Q200 160 156 180Z" fill="#dfe6e2"/><path d="M140 204Q136 110 200 106L184 170L156 180Z" fill="#fff"/><path d="M200 152C180 138 186 122 200 132C214 122 220 138 200 152Z" fill="${c}"/>` +
      `<path d="M166 222H192V232H166ZM208 222H234V232H208Z" fill="#050506"/><path d="M172 225H186V229H172ZM214 225H228V229H214Z" fill="${c}"/><path d="M160 254Q200 240 240 254L236 290L200 318L164 290Z" fill="#dfe6e2"/><path d="M168 268H232M172 282H228" stroke="#9fb0a8" stroke-width="2"/>`,
    clerk: (c) =>
      FACE +
      `<path d="M154 226V176Q170 130 214 132Q250 138 246 200L238 176Q200 182 178 160L162 226Z" fill="#2b272c"/>` +
      `<path d="M166 212H194V236H166ZM206 212H234V236H206Z" fill="#050506" stroke="${c}" stroke-width="3.5"/><path d="M194 222H206M166 220L154 216M234 220L246 216" stroke="${c}" stroke-width="3.5"/><path d="M170 216H184L174 232H170ZM210 216H224L214 232H210Z" fill="#fff" opacity=".5"/>` +
      '<path d="M176 268Q188 258 200 266Q212 258 224 268Q212 278 200 273Q188 278 176 268Z" fill="#2b272c"/><path d="M188 290H212" stroke="#050506" stroke-width="4"/>' +
      `<path d="M248 196L282 168L288 175L254 203Z" fill="${c}"/>`,
    mask: (c) =>
      `<path d="M142 240Q134 112 200 108Q266 112 258 240L240 308L200 328L160 308Z" fill="#141318"/><path d="M142 240Q134 112 200 108L180 318L160 308Z" fill="#262430"/>` +
      `<path d="M156 206H244V232Q200 244 156 232Z" fill="#3a3542"/><path d="M164 213H192V223H164ZM208 213H236V223H208Z" fill="#08070a"/><path d="M171 216H187V221H171ZM213 216H229V221H213Z" fill="${c}"/>` +
      `<path d="M142 262Q200 244 258 262L252 320Q200 348 148 320Z" fill="${c}" opacity=".42"/><path d="M146 282Q200 264 254 282M148 302Q200 284 252 302" stroke="#0b0a0f" stroke-width="4" fill="none"/>` +
      `<path d="M136 168Q200 144 264 168V184Q200 160 136 184Z" fill="#0b0a0f"/><path d="M180 112H220V158H180Z" fill="#1c1a22"/><circle cx="200" cy="130" r="16" fill="#0b0a0f"/><circle cx="200" cy="130" r="11" fill="${c}"/><path d="M194 126L204 121" stroke="#fff" stroke-width="3" opacity=".7"/>`,
    headset: (c) =>
      FACE +
      `<path d="M154 222V176Q166 124 204 124Q250 130 246 222L236 180Q200 186 178 166L163 222Z" fill="#2b272c"/>` +
      `<path d="M168 218H192V228H168ZM208 218H232V228H208Z" fill="#050506"/><path d="M174 221H187V226H174ZM214 221H227V226H214Z" fill="${c}"/>` +
      `<path d="M150 214Q142 108 200 106Q258 108 250 214" stroke="#3d4147" stroke-width="10" fill="none"/><path d="M132 202H162V254H132ZM238 202H268V254H238Z" fill="#1d2024"/><path d="M132 202H141V254H132ZM259 202H268V254H259Z" fill="${c}"/>` +
      `<path d="M146 254Q150 290 184 290" stroke="#3d4147" stroke-width="5" fill="none"/><path d="M180 282H202V297H180Z" fill="${c}"/>`,
    hardhat: (c) =>
      FACE +
      `<path d="M166 212H234V222H166Z" fill="#050506"/><path d="M172 214H190V219H172ZM210 214H228V219H210Z" fill="#f3f2ee"/>` +
      '<path d="M168 262Q184 248 200 256Q216 248 232 262Q222 278 200 268Q178 278 168 262Z" fill="#3a352f"/><path d="M186 290H214" stroke="#050506" stroke-width="4"/>' +
      `<path d="M140 182Q142 108 200 104Q258 108 260 182Z" fill="${c}"/><path d="M200 104Q258 108 260 182H214Z" fill="#000" opacity=".28"/><path d="M190 98H210V182H190Z" fill="${c}"/><path d="M190 98H194V182H190ZM206 98H210V182H206Z" fill="#000" opacity=".35"/>` +
      `<path d="M126 180H274L262 198H138Z" fill="${c}"/><path d="M138 192H262L258 200H142Z" fill="#050506"/>`,
    visor: (c) =>
      `<path d="M138 262V180Q142 106 200 102Q258 106 262 180V262L236 314L200 328L164 314Z" fill="#1d2126"/><path d="M138 262V180Q142 106 200 102L178 320L164 314Z" fill="#363c44"/>` +
      `<path d="M146 178H254V236Q254 256 234 256H166Q146 256 146 236Z" fill="#050506"/><path d="M154 186H246V234Q246 248 232 248H168Q154 248 154 234Z" fill="${c}" opacity=".85"/><path d="M154 186H206L172 248H168Q154 248 154 234Z" fill="#fff" opacity=".4"/>` +
      `<circle cx="218" cy="216" r="15" fill="none" stroke="#050506" stroke-width="3"/><path d="M218 194V206M218 226V238M196 216H208M228 216H240" stroke="#050506" stroke-width="3"/>` +
      '<path d="M178 276H222M184 290H216" stroke="#050506" stroke-width="5"/><path d="M124 186H140V256H124ZM260 186H276V256H260Z" fill="#26292e"/>' +
      `<path d="M266 186L274 92" stroke="#3d4147" stroke-width="4"/><circle cx="274" cy="90" r="5" fill="${c}"/>`,
    chef: (c) =>
      FACE +
      `<path d="M150 190V160Q112 150 120 116Q132 84 166 94Q184 64 214 80Q250 70 264 100Q290 124 250 160V190Z" fill="#e9e6e0"/><path d="M150 190V160Q112 150 120 116Q132 84 166 94Q160 130 176 190Z" fill="#fff"/><path d="M200 96V150M228 100V150" stroke="#b8b3aa" stroke-width="4"/>` +
      `<path d="M148 180H252V198H148Z" fill="${c}"/><path d="M168 216H192V226H168ZM208 216H232V226H208Z" fill="#050506"/><path d="M173 219H187V224H173ZM213 219H227V224H213Z" fill="#f3f2ee"/><path d="M180 276Q200 290 220 276" stroke="#050506" stroke-width="5" fill="none"/>` +
      `<path d="M150 316L200 344L250 316L240 352L200 366L160 352Z" fill="${c}"/>`,
    ushanka: (c) =>
      FACE +
      `<path d="M166 212H192V222H166ZM208 212H234V222H208Z" fill="#050506"/><path d="M172 215H187V220H172ZM213 215H228V220H213Z" fill="${c}"/>` +
      '<path d="M134 190Q128 104 200 100Q272 104 266 190Z" fill="#23262a"/><path d="M134 190Q128 104 200 100L184 190Z" fill="#33383d"/>' +
      '<path d="M126 170L138 162L148 172L158 164V268L146 286L130 274L122 250ZM274 170L262 162L252 172L242 164V268L254 286L270 274L278 250Z" fill="#8f9598"/>' +
      '<path d="M140 148L152 142L164 150L176 142L188 150L200 142L212 150L224 142L236 150L248 142L260 148V196L248 202L236 194L224 202L212 194L200 202L188 194L176 202L164 194L152 202L140 196Z" fill="#b4babd"/>' +
      `<path d="M200 152L205 166H220L208 175L212 189L200 180L188 189L192 175L180 166H195Z" fill="#22252a"/><path d="M148 276Q200 300 252 276L256 318Q200 346 144 318Z" fill="${c}"/><path d="M146 296Q200 320 254 296" stroke="#000" stroke-width="5" fill="none" opacity=".3"/>`,
    space: (c) =>
      `<circle cx="200" cy="216" r="106" fill="#22272b"/><path d="M200 110A106 106 0 0 0 150 310L178 130Z" fill="#3b4248"/>` +
      `<path d="M126 206Q128 146 200 144Q272 146 274 206V230Q272 286 200 290Q128 286 126 230Z" fill="#050506"/><path d="M136 208Q138 156 200 154Q262 156 264 208V228Q262 276 200 280Q138 276 136 228Z" fill="${c}" opacity=".3"/>` +
      `<path d="M146 206Q150 164 196 162L162 262Q144 250 146 206Z" fill="${c}" opacity=".75"/><path d="M234 178Q252 190 252 214" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/>` +
      `<path d="M86 200H104V246H86ZM296 200H314V246H296Z" fill="${c}"/><path d="M142 314H258V340H142Z" fill="#3b4248"/><path d="M142 322H258V328H142Z" fill="#050506"/><path d="M110 270Q96 330 130 372M290 270Q304 330 270 372" stroke="#3b4248" stroke-width="10" fill="none"/>`,
  };

  NG.portrait = function (look, color, emblemId) {
    const k = 'pt' + ++uid;
    return (
      `<svg class="portrait" viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">` +
      `<linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".05"/><stop offset="1" stop-color="${color}" stop-opacity=".5"/></linearGradient>` +
      `<linearGradient id="${k}b" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#060607" stop-opacity="0"/><stop offset="1" stop-color="#060607"/></linearGradient>` +
      `<path d="M0 0H400V500H0Z" fill="#0c0d0f"/><path d="M0 0H400V500H0Z" fill="url(#${k})"/>` +
      `<g style="color:${color};--emb-bg:#0e0f11" opacity=".5"><svg x="60" y="14" width="280" height="394" viewBox="0 0 120 169">${NG.emblem(emblemId)}</svg></g>` +
      // бюст
      '<path d="M166 290H234V372H166Z" fill="#101214"/>' +
      '<path d="M14 500C20 412 62 380 144 356L168 336H232L256 356C338 380 380 412 386 500Z" fill="#1a1d20"/>' +
      '<path d="M14 500C20 412 62 380 144 356L168 336L196 500Z" fill="#2a2e33"/>' +
      '<path d="M144 358L160 318L200 366L240 318L256 358L200 424Z" fill="#101214"/><path d="M160 318L200 366L186 396L144 358Z" fill="#23272b"/>' +
      `<path d="M46 420L60 396L132 372L138 384Z" fill="${color}"/><path d="M354 420L340 396L268 372L262 384Z" fill="${color}" opacity=".75"/>` +
      `<path d="M256 432H282V442H256ZM288 432H314V442H288ZM256 447H282V457H256Z" fill="${color}" opacity=".85"/><path d="M288 447H314V457H288Z" fill="#f3f2ee" opacity=".8"/>` +
      '<path d="M96 388L214 500H190L80 394Z" fill="#0b0c0e"/>' +
      HEADS[look](color) +
      `<path d="M0 0H400V500H0Z" fill="url(#${k}b)"/></svg>`
    );
  };

  // Боец со светящимся глазом для страницы вакансии
  NG.trooper = function (color, sceneKind) {
    const k = 'tr' + ++uid;
    return (
      `<svg class="trooper" viewBox="0 0 900 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">` +
      `<radialGradient id="${k}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${color}" stop-opacity=".75"/><stop offset=".35" stop-color="${color}" stop-opacity=".22"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>` +
      // плечи и ворот
      '<path d="M150 620C180 520 260 470 372 440L420 400H590L640 446C750 480 820 540 850 620Z" fill="#191a1d"/>' +
      '<path d="M150 620C180 520 260 470 372 440L420 400L400 620Z" fill="#25282d"/>' +
      '<path d="M380 452L410 380H606L646 458L520 520Z" fill="#111314"/><path d="M380 452L410 380L470 500Z" fill="#2b3035"/>' +
      '<path d="M170 560L230 500L330 468L320 500L240 540L190 600Z" fill="#363b41"/><path d="M830 560L772 506L690 474L704 506L770 546L812 600Z" fill="#24272b"/>' +
      // шлем
      '<path d="M356 250C352 130 420 62 520 60C624 60 686 136 680 246L668 350L600 424H440L372 350Z" fill="#1d2124"/>' +
      '<path d="M356 250C352 130 420 62 520 60C470 90 430 150 436 260L452 424H440L372 350Z" fill="#383e44"/>' +
      '<path d="M506 60H548L560 196H500Z" fill="#2e3339"/><path d="M372 238L420 226V330L386 338Z" fill="#474f57"/><path d="M668 238L634 228V330L658 338Z" fill="#2b3035"/>' +
      // лицевая пластина
      '<path d="M428 214L520 196L628 214L618 318L576 392H470L434 318Z" fill="#0c0e10"/>' +
      '<path d="M440 224L520 208L616 224L612 256L520 244L442 258Z" fill="#282b30"/>' +
      '<path d="M470 338H574M478 356H566M488 374H556" stroke="#353b41" stroke-width="6"/>' +
      '<path d="M440 270L500 262V316L446 310Z" fill="#191c1f"/>' +
      // глаз
      `<circle cx="566" cy="288" r="210" fill="url(#${k})" class="trooper__glow"/>` +
      `<circle cx="566" cy="288" r="34" fill="#080809"/><circle cx="566" cy="288" r="27" fill="none" stroke="${color}" stroke-width="3" opacity=".6"/><circle cx="566" cy="288" r="17" fill="${color}" class="trooper__eye"/><circle cx="561" cy="282" r="5" fill="#fff"/>` +
      `<path d="M600 288H860" stroke="${color}" stroke-width="2" opacity=".35"/>` +
      '</svg>'
    );
  };
})();
