# Собирает весь сайт в один файл dist/index.html для артефакта.
# Страницы становятся видами с адресами #battalions, #battalion-efir, #vacancy-saper и так далее.
# Запуск: python tools/artifact.py
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = {'home': 'index', 'battalions': 'battalions', 'vacancies': 'vacancies',
         'enlist': 'enlist', 'battalion': 'battalion', 'general': 'general', 'vacancy': 'vacancy'}
ONCE = ['data/battalions', 'data/history', 'data/vacancies', 'data/general', 'emblems', 'art', 'components', 'layout', 'anthem']
read = lambda p: (ROOT / p).read_text(encoding='utf-8')


def swap(s, old, new):
    assert s.count(old) == 1, f'{s.count(old)} x {old}'
    return s.replace(old, new)


def links(s):
    s = re.sub(r'(battalion|vacancy)\.html\?id=(\$\{[^}]+\})#news', r'#\1-\2-news', s)
    s = re.sub(r'general\.html\?id=(\$\{[^}]+\})#medals', r'#general-\1-medals', s)
    s = re.sub(r'(battalion|vacancy|general)\.html\?id=(\$\{[^}]+\})', r'#\1-\2', s)
    s = s.replace('index.html', '#home')
    s = s.replace('general.html#medals', '#general-medals')
    s = re.sub(r'\b(battalions|vacancies|enlist|general)\.html', r'#\1', s)
    assert not re.search(r'\w\.html\b', s), re.search(r'.*\w\.html\b.*', s)[0]
    return s


def script(name):
    s = read(f'js/{name}.js')
    if name == 'components':
        s = re.sub(r'NG\.param = .*', 'NG.param = () => NG.routeId;', s)
    if name == 'anthem':  # в демонстрации звучит собственный марш
        s = swap(s, '  audio.src = SRC;\n', '')
        s = swap(s, 'await audio.play();', "throw new Error('no file');")
        s = swap(s, "march ? 'Марш гвардии' : 'Гимн Супер Земли'", "'Марш гвардии'")
        s = swap(s, "march ? 'Собственная мелодия сайта' : 'Ross Tregenza, саундтрек Helldivers 2'", "'Собственная мелодия сайта'")
    if name == 'pages/battalion':
        s = swap(s, '<a href="#${id}">', '<a data-local href="#${id}">')
        s = swap(s, "  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();\n", '')
    return links(s)


styles = ''.join(f'<style>\n{read(f"css/{n}.css")}</style>\n' for n in ('base', 'layout', 'components'))
styles += ''.join(f'<style data-for="{p + " general" if p == "battalion" else p}" media="{"all" if p == "home" else "not all"}">\n{read(f"css/pages/{p}.css")}</style>\n' for p in PAGES)
styles += '<style>body[data-page="enlist"] .fab-join { display: none; } main:focus { outline: none; }</style>\n'

views, titles, order = '', {}, {}
for page, file in PAGES.items():
    src = read(file + '.html')
    titles[page] = re.search(r'<title>(.*?)</title>', src)[1]
    main = re.search(r'<main.*?</main>', src, re.S)[0]
    views += f'<template id="view-{page}">{links(main)}</template>\n'
    order[page] = [n for n in re.findall(r'src="js/(.*?)\.js"', src) if n not in ONCE]
order['battalions'].insert(-1, 'grid')

names = list(dict.fromkeys(n for o in order.values() for n in o))
body = lambda n: "NG.battalionGrid(document.querySelector('.bat-grid'));" if n == 'grid' else script(n)
# requestAnimationFrame приходит параметром: так циклы прошлого вида останавливаются
parts = ''.join(f'PARTS[{json.dumps(n)}] = function (requestAnimationFrame) {{\n{body(n)}\n}};\n' for n in names)

ROUTER = r'''
(function () {
  const NG = window.NG;
  const proto = EventTarget.prototype;
  const listen = proto.addEventListener;
  const seen = new Map(); // где остановились на каждом виде, для кнопки «Назад»
  let life, shown, clicked = false;

  function parse() {
    if (location.hash === '#general-medals') return { page: 'general' };
    const m = location.hash.slice(1).match(/^(battalion|vacancy|general)-([a-z]+)(-news|-medals)?$/);
    if (m) return { page: m[1], id: m[2], news: m[3] === '-news' };
    const page = location.hash.slice(1);
    return { page: ['battalions', 'vacancies', 'enlist', 'general'].includes(page) ? page : 'home' };
  }

  function show() {
    const { page, id, news } = parse();
    if (life) life.abort();
    life = new AbortController();
    const { signal } = life;

    document.querySelectorAll('style[data-for]').forEach((s) => (s.media = s.dataset.for.split(' ').includes(page) ? 'all' : 'not all'));
    document.body.dataset.page = page;
    document.body.style.removeProperty('--accent');
    document.documentElement.classList.remove('flies');
    document.title = TITLES[page];
    NG.routeId = id;
    document.getElementById('main').replaceWith(document.getElementById('view-' + page).content.cloneNode(true));
    document.querySelectorAll('.menu__list a').forEach((a) => {
      if (a.hash === '#' + page) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    scrollTo({ top: 0, behavior: 'instant' });

    // Слушатели окна и документа, которые добавит этот вид, снимутся при уходе с него
    proto.addEventListener = function (type, fn, opt) {
      const self = this || window;
      const global = self === window || self === document || self === document.documentElement;
      return listen.call(self, type, fn, global ? { ...(typeof opt === 'object' ? opt : { capture: !!opt }), signal } : opt);
    };
    const raf = (fn) => window.requestAnimationFrame((t) => signal.aborted || fn(t));
    try {
      for (const n of ORDER[page]) PARTS[n](raf);
    } finally {
      proto.addEventListener = listen;
    }

    if (news) document.getElementById('news')?.scrollIntoView({ behavior: 'instant' });
    else if (!clicked && shown !== undefined) scrollTo({ top: seen.get(location.hash) || 0, behavior: 'instant' });
    if (shown !== undefined) {
      const main = document.getElementById('main');
      main.tabIndex = -1;
      main.focus({ preventScroll: true });
    }
    shown = location.hash;
    clicked = false;
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (a.matches('[data-local], .skip')) {
      const to = document.querySelector(a.getAttribute('href'));
      to.scrollIntoView();
      to.tabIndex = -1;
      to.focus({ preventScroll: true });
      return;
    }
    document.querySelector('.menu').close();
    clicked = true;
    if (a.hash === location.hash) show();
    else {
      seen.set(shown, scrollY);
      location.hash = a.hash;
    }
  });
  addEventListener('hashchange', show);
  history.scrollRestoration = 'manual';
  show();
})();
'''

js = '\n'.join(script(n) for n in ONCE)
js += f'\nconst PARTS = {{}}, TITLES = {json.dumps(titles, ensure_ascii=False)}, ORDER = {json.dumps(order)};\n{parts}{ROUTER}'
assert '</script' not in js
fonts = re.search(r'<link rel="stylesheet" href="https://fonts[^>]*>', read('index.html'))[0]
out = f'''<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titles["home"]}</title>
<meta name="claude:search" content="Фан-сайт по вселенной Helldivers: вымышленная Национальная гвардия Супер Земли. Президентская бригада и пятнадцать батальонов с гербами и историей, вакансии с фильтром и шуточная анкета, которая подбирает батальон. Тёмный военный стиль, рисованная графика, трёхмерный герб следит за курсором.">
<meta name="theme-color" content="#000000">
{fonts}
{styles}</head>
<body data-page="home">
<main id="main"></main>
<footer class="footer"></footer>
{views}<script>
{js}
</script>
</body>
</html>
'''
(ROOT / 'dist').mkdir(exist_ok=True)
(ROOT / 'dist/index.html').write_text(out, encoding='utf-8', newline='\n')
print(len(out.encode()) // 1024, 'KB', order)
