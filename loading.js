/* Horizon: завантаження між вибором країни й колодою.
   Прапор летить із плитки в центр, лічильник 0 → N гальмує, міні-картки падають у стос.
   Хук: window.horizonLoading({ code, country, items, from }, done); тап/клавіша — пропустити. */
(() => {
  const css = `
.hl-picking .tile[data-code]{transition:opacity .3s var(--out),transform .45s var(--spring),box-shadow .25s}
.hl-picking .tile[data-code]:not(.hl-from){opacity:.38}
.hl-picking .tile.hl-from{transform:scale(.97);box-shadow:0 0 0 2px var(--lingon),0 10px 24px -12px rgba(22,25,29,.3)}
.hl-from .flag{visibility:hidden}
.hl{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;
  padding:max(24px,env(safe-area-inset-top,0px)) max(20px,env(safe-area-inset-right,0px)) max(24px,env(safe-area-inset-bottom,0px)) max(20px,env(safe-area-inset-left,0px));
  color:var(--ink);user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;cursor:default;touch-action:none}
.hl-bg{position:absolute;inset:0;background:var(--paper);z-index:-1}
.hl-flag{width:112px;height:80px;border-radius:18px;box-shadow:var(--shadow);transform-origin:center;will-change:transform}
.hl-name{margin-top:18px;font-size:clamp(30px,8.5vw,40px);line-height:1.05;font-weight:700;letter-spacing:-.04em}
.hl-sub{margin-top:8px;font-size:15px;color:var(--ink-2)}
.hl-pile{position:relative;width:100%;max-width:400px;height:160px;margin:22px 0 4px}
.hl-sky{display:block;width:240px;height:140px;margin:0 0 4px;overflow:visible}
.hl-sky line{stroke:var(--ink-3);stroke-width:1.1;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1}
.hl-sky line.pol{stroke:var(--lingon);stroke-opacity:.7;stroke-dasharray:1}
.hl-sky .st{fill:var(--ink);opacity:0;transform-box:fill-box;transform-origin:center}
.hl-sky .st.on{opacity:1}
.hl-sky .halo{fill:var(--ink);opacity:0;transform-box:fill-box;transform-origin:center}
.hl-sky .pol,.hl-sky .pol .st{fill:var(--lingon);stroke:var(--lingon)}
.hl-sky text{font-size:10px;font-weight:600;letter-spacing:.02em;stroke:none;opacity:0;transition:opacity .3s}
.hl.found .hl-sky text{opacity:1}
.hl-mini{position:absolute;left:50%;top:50%;width:104px;height:140px;margin:-70px 0 0 -52px;border-radius:14px;overflow:hidden;
  background:var(--c);box-shadow:var(--shadow);transform:translate(var(--x),var(--y)) rotate(var(--r))}
.hl-mini svg{display:block;width:100%;height:100%}
.hl-tally{display:flex;align-items:baseline;justify-content:center;gap:10px;font-variant-numeric:tabular-nums}
.hl-n{display:inline-block;min-width:1.2ch;font-size:56px;line-height:1;font-weight:750;letter-spacing:-.05em;transition:color .25s}
.hl-l{font-size:17px;font-weight:600;color:var(--ink-2);transition:color .25s}
.hl.found .hl-n,.hl.found .hl-l{color:var(--lingon)}
.hl-tick{display:inline-flex;align-items:center;height:34px;margin-top:16px;padding:0 16px;border-radius:999px;overflow:hidden;
  background:var(--c,var(--fjord));color:#fff;font-size:14px;font-weight:600;letter-spacing:.01em;transition:background-color .12s}
.hl-tick b{display:block;font-weight:600;white-space:nowrap}
.hl-skip{position:absolute;left:0;right:0;bottom:max(20px,env(safe-area-inset-bottom,0px));font-size:13px;color:var(--ink-3)}
@media (max-height:780px){.hl-pile{height:124px;margin:14px 0 2px}.hl-mini{transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(.72)}
  .hl-flag{width:84px;height:60px;border-radius:14px}.hl-name{margin-top:12px}.hl-sky{width:206px;height:120px}.hl-n{font-size:48px}}
@media (max-height:620px){.hl-pile{display:none}.hl-sky{margin-top:16px}}`;
  document.head.append(Object.assign(document.createElement('style'), { textContent: css }));

  const SPRING = 'cubic-bezier(.34,1.56,.64,1)', OUT = 'cubic-bezier(.22,1,.36,1)';
  const LANG = document.documentElement.lang === 'en' ? 'en' : 'uk';
  const T = LANG === 'en'
    ? { looking: 'Looking for activities', found: 'found', none: 'nothing new yet', polaris: 'Polaris', skip: 'Tap to skip' }
    : { looking: 'Шукаємо активності', found: 'знайдено', none: 'нових немає', polaris: 'Полярна', skip: 'Торкнись, щоб пропустити' };
  const word = n => { if (LANG === 'en') return n === 1 ? 'activity' : 'activities'; const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'активність' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'активності' : 'активностей'; };
  const anim = (el, kf, duration, easing = OUT, delay = 0) => el.animate(kf, { duration, easing, delay, fill: 'backwards' });
  // мініатюра як логотип: біле сонце на лінії горизонту
  const ART = '<svg viewBox="0 0 104 140" aria-hidden="true"><rect y="92" width="104" height="48" fill="#000" fill-opacity=".18"/><path d="M26 92a26 26 0 0 1 52 0z" fill="#fff" fill-opacity=".92"/><rect y="91" width="104" height="2" fill="#fff" fill-opacity=".6"/><rect x="34" y="104" width="36" height="2" rx="1" fill="#fff" fill-opacity=".3"/><rect x="42" y="114" width="20" height="2" rx="1" fill="#fff" fill-opacity=".3"/></svg>';

  // Велика Ведмедиця (Алькаїд → Міцар → Аліот → Мегрец → Фекда → Мерак → Дубге) + Полярна на продовженні Мерак→Дубге,
  // справжні координати, повернуті на −40° і стиснуті у 240×140
  const STARS = [[16, 51.6], [66.7, 46.9], [93.7, 60.2], [124.8, 77.8], [126, 106.7], [172.6, 123], [188.2, 90.9], [224, 17]];
  const sky = () => {
    const ln = (a, b, cls = '') => `<line class="${cls}" pathLength="1" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
    const [px, py] = STARS[7];
    return `<svg class="hl-sky" viewBox="0 0 240 140" aria-hidden="true">
      ${STARS.slice(1).map((p, i) => ln(STARS[i], p, i === 6 ? 'pol' : '')).join('')}${ln(STARS[6], STARS[3], 'bowl')}
      ${STARS.slice(0, 7).map(([x, y]) => `<circle class="halo" cx="${x}" cy="${y}" r="7"/><circle class="st" cx="${x}" cy="${y}" r="2.4"/>`).join('')}
      <g class="pol"><circle class="halo" cx="${px}" cy="${py}" r="9" style="fill:var(--lingon)"/>
        <g class="st"><path d="M${px - 8} ${py}h16M${px} ${py - 8}v16" stroke-width="1.2" stroke-linecap="round"/><circle cx="${px}" cy="${py}" r="3.4"/></g>
        <text x="${px - 9}" y="${py + 3.5}" text-anchor="end">${T.polaris}</text></g></svg>`;
  };

  window.horizonLoading = ({ country, items, from }, done) => {
    const CATS = window.HORIZON?.CATS || {}, n = items.length, timers = [], root = document.documentElement;
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const buzz = ms => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(ms); };
    let over = false;

    // 1. плитка втискається, решта гасне
    root.classList.add('hl-picking'); from?.classList.add('hl-from');

    const ld = document.createElement('div');
    ld.className = 'hl'; ld.setAttribute('role', 'status');
    ld.innerHTML = `<div class="hl-bg"></div>
      <span class="flag hl-flag">${country.flag}</span>
      <p class="hl-name">${country.name}</p>
      <p class="hl-sub">${T.looking} ${country.loc}</p>
      <div class="hl-pile" aria-hidden="true"></div>
      ${sky()}
      <p class="hl-tally"><span class="hl-n">0</span><span class="hl-l">${word(0)}</span></p>
      <p class="hl-tick" aria-hidden="true"><b></b></p>
      <p class="hl-skip" aria-hidden="true">${T.skip}</p>`;
    document.body.append(ld);
    const $ = s => ld.querySelector(s), flag = $('.hl-flag'), pile = $('.hl-pile'), num = $('.hl-n'), lbl = $('.hl-l'), tick = $('.hl-tick'), tickB = $('.hl-tick b'), svg = $('.hl-sky');
    const rest = [...ld.children].slice(2);

    // 2. спільний елемент: прапор із плитки летить у центр (FLIP)
    const src = from?.querySelector('.flag')?.getBoundingClientRect(), dst = flag.getBoundingClientRect();
    const bg = anim($('.hl-bg'), [{ opacity: 0 }, { opacity: 1 }], 300, OUT, 120);
    if (src && src.width) {
      const dx = src.left + src.width / 2 - (dst.left + dst.width / 2), dy = src.top + src.height / 2 - (dst.top + dst.height / 2);
      anim(flag, [{ transform: `translate(${dx}px,${dy}px) scale(${src.width / dst.width},${src.height / dst.height})`, boxShadow: 'none' }, { transform: 'none' }], 620, SPRING, 120);
    } else anim(flag, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], 500, SPRING, 120);
    rest.forEach((el, i) => anim(el, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], 380, OUT, 260 + i * 40));
    bg.onfinish = () => root.classList.remove('hl-picking'); // плитки сховані фоном — повертаємо їм вигляд

    // 3. тікер категорій + лічильник, що гальмує + роздача мініатюр
    const keys = Object.keys(CATS);
    const setCat = key => { const [label, color] = CATS[key] || [key, '']; tickB.textContent = label; tick.style.setProperty('--c', color || 'var(--fjord)'); };
    const flip = key => { setCat(key); anim(tickB, [{ transform: 'translateY(70%)', opacity: .2 }, { transform: 'none', opacity: 1 }], 110); };
    setCat(items[0]?.cat || keys[0]);
    let t = 420;
    for (let i = 1; i <= n; i++) {
      t += 55 + i * i * 2;
      const it = items[i - 1];
      at(t - 45, () => flip(keys[(keys.indexOf(it.cat) + 2 + i) % keys.length] || it.cat)); // проміжний клацок
      at(t, () => {
        flip(it.cat);
        num.textContent = i; lbl.textContent = word(i);
        anim(num, [{ transform: 'scale(1.22)' }, { transform: 'none' }], 300, SPRING);
        const m = document.createElement('div'), r = (Math.random() * 14 - 7).toFixed(1);
        m.className = 'hl-mini';
        m.style.cssText = `--c:${CATS[it.cat]?.[1] || 'var(--fjord)'};--x:${(Math.random() * 22 - 11).toFixed(0)}px;--y:${(Math.random() * 8 - 4).toFixed(0)}px;--r:${r}deg`;
        m.innerHTML = ART;
        pile.append(m);
        const end = getComputedStyle(m).transform;
        anim(m, [{ transform: `translate(0,-36px) rotate(${r * 3}deg) scale(1.4)`, opacity: 0 }, { opacity: 1, offset: .3 }, { transform: end, opacity: 1 }], 460, SPRING);
        // зірка: лінія від попередньої, потім спалах
        if (i <= STARS.length) {
          const lines = svg.querySelectorAll('line'), st = svg.querySelectorAll('.st')[i - 1], halo = svg.querySelectorAll('.halo')[i - 1];
          const draw = l => { l.style.strokeDashoffset = 0; anim(l, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 170, OUT); };
          if (i > 1) draw(lines[i - 2]);
          if (i === 7) draw(lines[7]); // замикаємо ківш Дубге → Мегрец
          const d = i > 1 ? 110 : 0;
          st.classList.add('on');
          anim(st, [{ transform: i === 8 ? 'scale(0) rotate(-90deg)' : 'scale(0)', opacity: 0 }, { transform: 'none', opacity: 1 }], i === 8 ? 520 : 380, SPRING, d);
          halo.animate([{ opacity: .35, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(1.6)' }], { duration: 480, easing: OUT, delay: d });
        }
        buzz(8);
      });
    }

    // 4. фінал: акцентний підсумок, пауза, вихід
    at(t + 140, () => {
      ld.classList.add('found');
      lbl.textContent = n ? `${word(n)} ${T.found}` : T.none;
      anim(num, [{ transform: 'scale(1.32)' }, { transform: 'none' }], 420, SPRING);
      buzz(16);
    });
    at(t + 520, () => finish(250));

    function finish(ms) {
      if (over) return; over = true;
      timers.forEach(clearTimeout);
      removeEventListener('pointerdown', skip, true); removeEventListener('keydown', skip, true);
      root.classList.remove('hl-picking'); from?.classList.remove('hl-from');
      ld.style.pointerEvents = 'none';
      done(); // колода роздається під згасаючим оверлеєм
      const a = ld.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(1.04)' }], { duration: ms, easing: OUT, fill: 'forwards' });
      a.onfinish = a.oncancel = () => ld.remove();
    }
    function skip(e) {
      if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) return;
      e.preventDefault(); e.stopPropagation();
      finish(160);
    }
    // наступний кадр: щоб той самий тап, що відкрив країну, не пропустив анімацію
    at(0, () => { addEventListener('pointerdown', skip, true); addEventListener('keydown', skip, true); });
  };
})();
