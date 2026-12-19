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

  NG.scene = function (kind, color, seed) {
    const r = rng(kind + (seed || ''));
    const k = 'sc' + ++uid;
    const px = 120 + r() * 400, pr = 60 + r() * 60;
    const planet = kind === 'night' || kind === 'archive' ? '' : `<circle cx="${px | 0}" cy="${(90 + r() * 60) | 0}" r="${pr | 0}" fill="${color}" opacity=".16"/>`;
    return (
      `<svg class="scene" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">` +
      `<linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#08090a"/><stop offset=".85" stop-color="${color}" stop-opacity=".42"/><stop offset="1" stop-color="${color}" stop-opacity=".2"/></linearGradient>` +
      `<path d="M0 0H640V360H0Z" fill="#08090a"/><path d="M0 0H640V360H0Z" fill="url(#${k})"/>${planet}` +
      (kind === 'archive' ? '' : ridge(r, 270, 90, 70, '#141517')) +
      SCENES[kind](color, r) +
      (kind === 'archive' ? '' : ridge(r, 325, 34, 44, '#08090a')) +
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
      `<path d="M160 214Q178 202 194 218Q178 232 160 214ZM240 214Q222 202 206 218Q222 232 240 214Z" fill="${c}"/>` +
      '<path d="M90 252H310V300H90Z" fill="#050506"/>',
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
