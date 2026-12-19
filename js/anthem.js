// Гимн: плеер с громкостью, которую можно только прибавить.
// Играет audio/anthem.mp3. Если файла нет (в репозиторий он не входит), звучит собственный марш сайта.
(function () {
  const NG = window.NG;
  const SRC = 'audio/anthem.mp3';
  const KEY = 'ng-anthem';
  const LOUD = 0.7; // реальная громкость при 100 %

  const REFUSALS = [
    'Убавить гимн нельзя. Можно полюбить его сильнее.',
    'Попытка сделать тише записана в личное дело.',
    'Ползунок исправен. Исправить придётся отношение.',
    'Министерство Правды уверено, что вы хотели громче.',
    'Тише этого бывает только измена.',
  ];

  let state = { on: false, time: 0, vol: 50 };
  try {
    state = { ...state, ...JSON.parse(sessionStorage.getItem(KEY) || '{}') };
  } catch {}

  const bars = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
  document.querySelector('.rail').insertAdjacentHTML(
    'beforeend',
    `<button class="rail__sound square square--dark hud" type="button" aria-expanded="false" aria-controls="anthem" aria-label="Гимн">${bars}</button>`
  );
  document.body.insertAdjacentHTML(
    'beforeend',
    `<section class="anthem hud panel" id="anthem" aria-label="Гимн" hidden>
      <div class="anthem__top">
        <button class="anthem__play square square--main" type="button"></button>
        <div><strong></strong><small></small></div>
      </div>
      <label class="anthem__vol"><span>Громкость <output></output></span><input type="range" min="0" max="100" step="1"></label>
      <p class="anthem__note" role="status">Громкость можно только прибавить. Выключить гимн можно кнопкой.</p>
    </section>`
  );

  const toggle = document.querySelector('.rail__sound');
  const box = document.getElementById('anthem');
  const playBtn = box.querySelector('.anthem__play');
  const slider = box.querySelector('input');
  const out = box.querySelector('output');
  const note = box.querySelector('.anthem__note');

  const audio = new Audio();
  audio.preload = 'none';
  audio.loop = true;
  audio.src = SRC;
  let march = null; // запасной марш, если файла нет

  /* ---------- Марш гвардии: собственная мелодия, синтез в браузере ---------- */
  function createMarch() {
    const ctx = new AudioContext();
    const out = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    out.connect(comp).connect(ctx.destination);

    const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const hz = (n) => 440 * 2 ** ((NOTE[n[0]] + (+n[1] + 1) * 12 - 69) / 12);
    // [нота, длительность в долях]
    const LEAD = [
      'C4 1.5,D4 .5,E4 1,G4 1', 'F4 1.5,E4 .5,D4 2', 'E4 1.5,F4 .5,G4 1,C5 1', 'B4 2,G4 2',
      'A4 1.5,G4 .5,F4 1,A4 1', 'G4 1.5,F4 .5,E4 2', 'D4 1,E4 1,F4 1,A4 1', 'G4 4',
      'C5 1.5,B4 .5,A4 1,C5 1', 'G4 1.5,A4 .5,G4 2', 'F4 1,A4 1,G4 1,B4 1', 'C5 4',
    ].map((bar) => bar.split(',').map((s) => s.split(' ')));
    const CHORDS = ['C3 E3 G3', 'G2 D3 B3', 'C3 E3 G3', 'G2 D3 B3', 'F2 C3 A3', 'C3 G3 E3', 'D3 F3 A3', 'G2 D3 B3', 'F2 C3 A3', 'C3 E3 G3', 'G2 D3 F3', 'C3 E3 G3'].map((c) => c.split(' '));
    const beat = 60 / 88;

    const noise = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    function brass(f, t, d, v) {
      const g = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(f * 1.5, t);
      lp.frequency.linearRampToValueAtTime(f * 5, t + 0.08);
      lp.frequency.linearRampToValueAtTime(f * 2.6, t + d);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + 0.04);
      g.gain.setValueAtTime(v * 0.85, t + d * 0.75);
      g.gain.linearRampToValueAtTime(0, t + d);
      for (const det of [-6, 5]) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = f;
        o.detune.value = det;
        o.connect(lp);
        o.start(t);
        o.stop(t + d + 0.05);
      }
      lp.connect(g).connect(out);
    }
    function snare(t, v) {
      const s = ctx.createBufferSource(), g = ctx.createGain(), hp = ctx.createBiquadFilter();
      s.buffer = noise;
      hp.type = 'highpass';
      hp.frequency.value = 1400;
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      s.connect(hp).connect(g).connect(out);
      s.start(t);
    }
    function drum(t) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(110, t);
      o.frequency.exponentialRampToValueAtTime(45, t + 0.18);
      g.gain.setValueAtTime(0.7, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.32);
    }

    let bar = 0, next = 0, timer;
    function schedule() {
      while (next < ctx.currentTime + 0.6) {
        let t = next;
        for (const [n, d] of LEAD[bar % 12]) {
          brass(hz(n), t, d * beat * 0.96, 0.17);
          brass(hz(n) / 2, t, d * beat * 0.96, 0.08);
          t += d * beat;
        }
        for (const n of CHORDS[bar % 12]) brass(hz(n), next, beat * 3.9, 0.05);
        drum(next);
        drum(next + 2 * beat);
        for (const [b, v] of [[1, 0.3], [2.5, 0.12], [2.75, 0.12], [3, 0.3], [3.5, 0.16]]) snare(next + b * beat, v);
        next += 4 * beat;
        bar++;
      }
    }
    return {
      out,
      async play() {
        await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 400))]);
        if (ctx.state !== 'running') throw new DOMException('blocked', 'NotAllowedError');
        if (next < ctx.currentTime) next = ctx.currentTime + 0.06;
        clearInterval(timer);
        schedule();
        timer = setInterval(schedule, 200);
      },
      pause() {
        clearInterval(timer);
        ctx.suspend();
      },
    };
  }

  /* ---------- Управление ---------- */
  function save() {
    if (!march && audio.currentTime) state.time = audio.currentTime;
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }
  function applyVolume() {
    const v = (state.vol / 100) * LOUD;
    audio.volume = v;
    if (march) march.out.gain.value = v;
    out.textContent = state.vol + ' %';
  }
  function paintSlider(v) {
    slider.value = v;
    slider.style.setProperty('--v', v + '%');
  }
  function render() {
    document.documentElement.classList.toggle('anthem-on', state.on);
    playBtn.innerHTML = NG.icon(state.on ? 'pause' : 'play');
    playBtn.setAttribute('aria-label', state.on ? 'Пауза' : 'Включить гимн');
    box.querySelector('strong').textContent = march ? 'Марш гвардии' : 'Гимн Супер Земли';
    box.querySelector('small').textContent = march ? 'Собственная мелодия сайта' : 'Ross Tregenza, саундтрек Helldivers 2';
  }

  async function start() {
    state.on = true; // сразу, чтобы пауза сработала и во время загрузки
    render();
    try {
      if (!march) {
        if (state.time && audio.readyState === 0) audio.addEventListener('loadedmetadata', () => (audio.currentTime = state.time), { once: true });
        try {
          await audio.play();
        } catch (e) {
          if (e.name === 'NotAllowedError' || e.name === 'AbortError') throw e;
          march = createMarch();
          applyVolume();
        }
      }
      if (march && state.on) await march.play();
      if (!state.on) {
        audio.pause();
        if (march) march.pause();
      }
    } catch {
      state.on = false;
    }
    render();
    save();
    return state.on;
  }
  function stop() {
    if (march) march.pause();
    audio.pause();
    state.on = false;
    render();
    save();
  }

  function open(yes) {
    box.hidden = !yes;
    toggle.setAttribute('aria-expanded', yes);
  }
  toggle.addEventListener('click', () => {
    const yes = box.hidden;
    open(yes);
    if (yes && !state.on) start();
  });
  playBtn.addEventListener('click', () => (state.on ? stop() : start()));
  document.addEventListener('click', (e) => {
    if (!box.hidden && !e.target.closest('.anthem, .rail__sound')) open(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || box.hidden) return;
    open(false);
    toggle.focus();
  });

  // Вправо громкость растёт. Влево ползунок едет, но звук не меняется, а при отпускании он возвращается.
  let refused = 0, spring;
  slider.addEventListener('input', () => {
    cancelAnimationFrame(spring);
    const v = +slider.value;
    paintSlider(v);
    if (v > state.vol) {
      state.vol = v;
      applyVolume();
      note.textContent = v === 100 ? 'Вот это по-нашему.' : 'Так держать. Соседи тоже граждане.';
    }
  });
  slider.addEventListener('change', () => {
    const from = +slider.value;
    if (from < state.vol) {
      note.textContent = REFUSALS[refused++ % REFUSALS.length];
      const t0 = performance.now();
      (function back(now) {
        const k = Math.min(1, (now - t0) / 420);
        paintSlider(Math.round(from + (state.vol - from) * (1 - (1 - k) ** 3)));
        if (k < 1) spring = requestAnimationFrame(back);
      })(t0);
    }
    save();
  });

  addEventListener('pagehide', save);
  paintSlider(state.vol);
  applyVolume();
  const resume = state.on;
  state.on = false;
  render();
  // После перехода на другую страницу продолжаем с того же места
  if (resume)
    start().then((ok) => {
      if (!ok) addEventListener('pointerup', (e) => e.target.closest('.anthem, .rail__sound') || start(), { once: true });
    });
})();
