// Menu behaviour. Without JavaScript the page is a normal scrolling page.
(() => {
  // Cut-out lettering: the real text stays in the page for search engines and screen readers.
  const LOOKS = [0, 2, 1, 3, 0, 4, 2, 0, 3, 1, 4, 0, 2];
  document.querySelectorAll('[data-cut]').forEach((el, n) => {
    const text = el.textContent.trim();
    const real = document.createElement('span');
    real.className = 'sr';
    real.textContent = text;
    const art = document.createElement('span');
    art.className = 'cut';
    art.setAttribute('aria-hidden', 'true');
    let i = n;
    text.split(' ').forEach(word => {
      const w = document.createElement('span');
      w.className = 'word';
      [...word].forEach(ch => {
        const l = document.createElement('span');
        l.className = 'l l' + LOOKS[i++ % LOOKS.length];
        l.dataset.c = ch; // drawn by CSS, so the text isn't duplicated in the page
        w.append(l);
      });
      art.append(w, ' ');
    });
    el.replaceChildren(real, art);
  });

  const home = document.getElementById('home');
  const screens = [...document.querySelectorAll('.screen')];
  const items = [...document.querySelectorAll('.menu li a')];
  const wipe = document.querySelector('.wipe');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0;
  let timer;

  const select = i => {
    selected = (i + items.length) % items.length;
    items.forEach((a, n) => a.classList.toggle('sel', n === selected));
  };

  const show = moveFocus => {
    const screen = screens.find(s => '#' + s.id === location.hash);
    home.hidden = !!screen;
    screens.forEach(s => { s.hidden = s !== screen; });
    scrollTo(0, 0);
    if (screen) select(items.findIndex(a => a.hash === location.hash));
    if (moveFocus) {
      (screen ? screen.querySelector('h2') : items[selected]).focus({ preventScroll: true });
    }
  };

  items.forEach((a, i) => {
    a.addEventListener('mouseenter', () => select(i));
    a.addEventListener('focus', () => select(i));
  });

  addEventListener('hashchange', () => {
    clearTimeout(timer);
    if (calm.matches) return show(true);
    wipe.classList.remove('go');
    void wipe.offsetWidth; // restart the animation
    wipe.classList.add('go');
    timer = setTimeout(() => show(true), 250);
  });

  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (home.hidden) {
      if (e.key === 'Escape') location.hash = '#home';
      return;
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      select(selected + step);
      items[selected].focus();
    }
  });

  // Mouse wheel steps through the menu, unless the page itself needs to scroll.
  let turned = 0, lastWheel = 0;
  home.addEventListener('wheel', e => {
    if (e.ctrlKey || document.documentElement.scrollHeight > innerHeight + 1) return;
    e.preventDefault();
    const now = performance.now();
    if (now - lastWheel > 250) turned = 0;
    lastWheel = now;
    turned += e.deltaMode ? e.deltaY * 33 : e.deltaY;
    if (Math.abs(turned) < 60) return;
    const step = Math.sign(turned);
    turned = 0;
    select(selected + step);
    if (items.includes(document.activeElement)) items[selected].focus();
  }, { passive: false });

  select(0);
  show(false);
})();
