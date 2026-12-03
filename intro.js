/* Horizon — launch intro «крізь горизонт».
   Червоне тло іконки → біле сонце сходить на лінію горизонту → лінія тягнеться до країв,
   під нею «Horizon» → екран розкривається вздовж горизонту (верх угору, низ униз).
   ~1.8 с. Тап/клік/будь-яка клавіша — одразу до розкриття. prefers-reduced-motion — без інтро. */
(() => {
  // перемикання мови перезавантажує сторінку — інтро вдруге не показуємо
  if (sessionStorage.getItem('horizon-skip-intro') === '1') { sessionStorage.removeItem('horizon-skip-intro'); return; }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) return;

  const root = document.documentElement;
  const dark = getComputedStyle(root).colorScheme.includes('dark');
  const RED = dark ? '#BF3246' : '#D93A4F';

  const css = document.createElement('style');
  css.textContent = `
#hz-intro{position:fixed;inset:0;z-index:2147483000;pointer-events:auto;-webkit-tap-highlight-color:transparent;
  -webkit-user-select:none;user-select:none;contain:layout style}
#hz-intro .hz-half{position:absolute;left:0;right:0;height:200vh;background:${RED};will-change:transform}
#hz-intro .hz-top{bottom:50%;overflow:hidden}
#hz-intro .hz-bot{top:50%;overflow:hidden}
#hz-intro .hz-sun{position:absolute;left:50%;bottom:0;width:var(--d);height:var(--d);margin-left:calc(var(--d) / -2);
  border-radius:50%;background:#fff;transform:translateY(100%)}
#hz-intro .hz-line{position:absolute;left:0;right:0;bottom:0;height:1px;background:#fff;opacity:0;transform-origin:50% 50%}
#hz-intro .hz-word{position:absolute;left:0;right:0;top:20px;text-align:center;color:#fff;opacity:0;
  font:600 22px/1.2 ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI Variable Text","Segoe UI",Inter,Roboto,sans-serif;
  letter-spacing:-.01em}`;
  document.head.appendChild(css);

  const el = document.createElement('div');
  el.id = 'hz-intro';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="hz-half hz-top"><i class="hz-sun"></i><i class="hz-line"></i></div>'
               + '<div class="hz-half hz-bot"><div class="hz-word">Horizon</div></div>';
  document.body.appendChild(el);

  const [top, bot] = el.querySelectorAll('.hz-half');
  const sun = el.querySelector('.hz-sun'), line = el.querySelector('.hz-line'), word = el.querySelector('.hz-word');
  const D = Math.round(Math.min(Math.max(Math.min(innerWidth, innerHeight) * .24, 88), 128));
  el.style.setProperty('--d', D + 'px');

  const meta = document.querySelector('meta[name="theme-color"]');
  const prevTc = meta && meta.content;
  if (meta) meta.content = RED;

  // Пружина (недодемпфована) як linear() — м'який перескок сонця над горизонтом і осідання.
  const spring = (() => {
    if (!CSS.supports('animation-timing-function', 'linear(0, 1)')) return 'cubic-bezier(.34,1.4,.64,1)';
    const z = .62, w = 13, wd = w * Math.sqrt(1 - z * z), pts = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40 * .7; // 700 мс
      pts.push((1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t))).toFixed(4));
    }
    pts[40] = '1';
    return `linear(${pts.join(',')})`;
  })();
  const EXPO = 'cubic-bezier(.16,1,.3,1)';

  const intro = [
    sun.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(50%)' }],
      { duration: 700, delay: 120, easing: spring, fill: 'both' }),
    line.animate([
      { transform: `scaleX(${D / innerWidth})`, opacity: 0 },
      { opacity: 1, offset: .12 },
      { transform: 'scaleX(1)', opacity: .9 }],
      { duration: 700, delay: 480, easing: EXPO, fill: 'both' }),
    word.animate([{ transform: 'translateY(8px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 600, delay: 640, easing: EXPO, fill: 'both' }),
  ];

  let done = false;
  const timer = setTimeout(reveal, 1200);

  function reveal() {
    if (done) return;
    done = true;
    clearTimeout(timer);
    removeEventListener('keydown', reveal, true);
    intro.forEach(a => { try { a.finish(); } catch (e) {} });
    // Пропускаємо кліки в застосунок лише коли половинки вже розійшлися — щоб тап «пропустити» не влучив у плитку.
    setTimeout(() => { el.style.pointerEvents = 'none'; }, 250);
    const dy = innerHeight / 2 + 4;
    const opt = { duration: 620, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' };
    top.animate([{ transform: 'none' }, { transform: `translateY(${-dy}px)` }], opt);
    bot.animate([{ transform: 'none' }, { transform: `translateY(${dy}px)` }], opt)
      .finished.catch(() => {}).then(cleanup);
    // Плитки вибору піднімаються саме в момент розкриття, а не під заслоною.
    try {
      document.getAnimations().forEach(a => { if (a.animationName === 'rise') { a.currentTime = 0; a.play(); } });
    } catch (e) {}
    if (meta) setTimeout(() => { meta.content = prevTc; }, 300);
  }

  function cleanup() {
    el.remove();
    css.remove();
  }

  el.addEventListener('pointerdown', reveal);
  addEventListener('keydown', reveal, true);
})();
