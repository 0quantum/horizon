/* Horizon — детальний перегляд активності: тап по верхній картці відкриває шит. Без залежностей. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- іконки (лінійні, в дусі SF Symbols) ---------- */
  const svg = d => `<svg class="dt-i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {
    photo: svg('<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="10" r="1.6"/><path d="m21 15.5-4.8-4.8L7.5 19"/>'),
    cal: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    pin: svg('<path d="M12 21s-6.2-5.6-6.2-11a6.2 6.2 0 0 1 12.4 0c0 5.4-6.2 11-6.2 11z"/><circle cx="12" cy="10" r="2.2"/>'),
    person: svg('<circle cx="12" cy="8" r="3.6"/><path d="M5 20.5a7 7 0 0 1 14 0"/>'),
    tag: svg('<path d="M3.5 3.5h7.8l9.2 9.2-7.8 7.8-9.2-9.2z"/><circle cx="8" cy="8" r="1.3"/>'),
    org: svg('<path d="M4 20.5V8l8-4.5L20 8v12.5M4 20.5h16M9 20.5v-5h6v5M9 11h.01M15 11h.01"/>'),
    map: svg('<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4zM9 4v14M15 6v14"/>'),
    check: svg('<path d="m5 12.5 4.5 4.5L19 7"/>'),
  };
  const hue = cat => window.HORIZON?.CATS?.[cat]?.[1] || '#8E959B';

  /* ---------- розширені описи за індексом ACTS у demo.js (k — початок назви, для запасного пошуку) ---------- */
  const MORE = [
    { k: 'Молодіжний обмін', about: 'Вісім днів з учасниками з шести країн. Розбираємо, як поширюється дезінформація, вчимося перевіряти джерела й разом створюємо інформаційну кампанію для соцмереж. Дорогу, проживання й харчування покриває програма.', bring: ['Паспорт або ID', 'Ноутбук, якщо є', 'Приклади фейків, які ти бачив(-ла)'] },
    { k: 'Молодіжна кліматична', about: 'Разом із депутатами міської ради працюємо над конкретними кліматичними пропозиціями для твого міста. Спершу розбираємось у проблемі в малих групах, потім шліфуємо ідеї й презентуємо їх. Найсильніші пропозиції потрапляють на офіційний порядок денний.', bring: ['Ноутбук або блокнот', 'Ідею, яка давно не дає спокою'] },
    { k: 'Civic-tech хакатон', about: 'Місто ставить реальні задачі — від транспорту до доступності послуг, — а команди за 48 годин роблять робочі прототипи. Поруч ментори з ІТ і муніципалітету. Найсильніші команди отримують менторство й можливість запустити пілот.', bring: ['Ноутбук і зарядку', 'Спальник, якщо лишаєшся на ніч', 'Ідею для міста'] },
    { k: 'Волонтерство в центрі', about: 'Раз на тиждень допомагаєш підліткам, які щойно переїхали: з домашніми завданнями, мовою, записом до лікаря чи бібліотеки. Перед стартом — навчальний день про безпеку й комунікацію. Координатор завжди поруч.', bring: ['Документ, що посвідчує особу', 'Пару вільних годин на тиждень'] },
    { k: 'Менторська програма', about: 'Тебе поєднують у пару з місцевим ровесником на шість місяців. Зустрічаєтесь раз на тиждень наживо або онлайн: навчання, перша робота, мова, нові знайомства. Програма дає зустрічі-тренінги й підтримку координатора.', bring: ['Годину на тиждень', 'Готовність ділитися досвідом'] },
    { k: 'Молодіжна рада', about: 'Молодіжна рада погоджує частину міського бюджету на молодіжні проєкти й дає висновки щодо рішень, які стосуються молоді. Мандат — рік. Відбір за мотиваційним листом і коротким інтервʼю.', bring: ['Мотиваційний лист', 'Ідею для свого району'] },
    { k: 'Вишкіл вожатих', about: 'Тиждень у таборі вчимося вести групу, планувати день, діяти в надзвичайних ситуаціях і безпечно поводитися біля води. Наприкінці — сертифікат першої допомоги. Найкращі учасники отримують оплачувану практику влітку.', bring: ['Спальник і каремат', 'Одяг для води', 'Ліхтарик'] },
    { k: 'Школа помічників', about: 'Шість занять з методики тренувань, безпеки й роботи з дітьми різного віку. Потім — практика в молодіжному спортклубі під наглядом тренера. Після курсу можна залишитися помічником.', bring: ['Спортивну форму', 'Пляшку для води'] },
    { k: 'Документальна фотолабораторія', about: 'Три місяці з професійними фотографами працюєш над власною історією про свою громаду: від ідеї й зйомки до відбору й підписів. Наприкінці — спільна виставка учасників.', bring: ['Камеру або смартфон', 'Тему, яка тебе зачіпає'] },
    { k: 'Молодіжна студія', about: 'Щотижневі сесії в обладнаній студії з наставником-звукорежисером. Записуєш власні треки, вчишся зводити й працювати з мікрофонами. Жанр — будь-який.', bring: ['Свої тексти чи демо', 'Навушники'] },
    { k: 'Стажування', about: 'Три місяці в продуктовій команді: реальні задачі, щотижневі зустрічі з наставником і фідбек. Стажування зі стипендією. Після завершення — рекомендаційний лист.', bring: ['Резюме', 'Портфоліо або GitHub'] },
    { k: 'Мовний інтенсив', about: 'Десять тижнів вечірніх занять місцевою мовою: розмовні клуби, лексика для навчання й роботи, підготовка до іспиту рівня A2. Невеликі групи, викладачі з досвідом роботи з новоприбулими.', bring: ['Блокнот', 'Документ для реєстрації'] },
  ];
  const moreFor = it => MORE[it.act] || MORE.find(m => it.title?.startsWith(m.k)) || { about: it.blurb, bring: [] };

  /* ---------- стилі ---------- */
  const css = `
#details{--dt-bg:var(--paper,#ECEFEE);--dt-cell:var(--surface,#FFF);--dt-label:var(--ink,#15191C);--dt-label-2:var(--ink-2,#565D63);--dt-label-3:var(--ink-3,#8E959B);
  --dt-sep:var(--line,rgba(21,25,28,.09));--dt-tint:var(--lingon,#C8344A);--dt-on-tint:#FFF;--dt-r:var(--r-lg,28px);--dt-r2:var(--r-md,16px);
  --dt-ph:color-mix(in srgb,var(--dt-label) 8%,var(--dt-bg));--dt-material:color-mix(in srgb,var(--dt-cell) 72%,transparent);
  position:fixed;inset:auto 0 0;margin:0 auto;width:100%;max-width:480px;height:calc(100dvh - max(12px,env(safe-area-inset-top)));max-height:none;
  padding:0;border:0;border-radius:var(--dt-r) var(--dt-r) 0 0;background:var(--dt-bg);color:var(--dt-label);font:400 16px/1.45 inherit;font-family:inherit;
  overflow:hidden;box-shadow:var(--shadow,0 -10px 40px rgba(0,0,0,.18))}
#details:not([open]){display:none}
#details[open]{display:flex;flex-direction:column}
#details::backdrop{background:rgba(10,12,14,.45);transition:opacity .3s}
#details.dt-in{animation:dt-up .6s var(--spring,cubic-bezier(.34,1.56,.64,1))}
#details.dt-out{transform:translateY(105%);transition:transform .3s cubic-bezier(.4,0,.8,.4)}
#details.dt-out::backdrop{opacity:0}
@keyframes dt-up{from{transform:translateY(100%)}}
.dt-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding-bottom:20px;scrollbar-width:none}
.dt-scroll::-webkit-scrollbar{display:none}
.dt-top{position:sticky;top:0;z-index:3;display:flex;justify-content:flex-end;align-items:flex-start;height:64px;margin-bottom:-64px;padding:12px 16px 0;touch-action:none;pointer-events:none}
.dt-top>*{pointer-events:auto}
.dt-grab{position:absolute;top:7px;left:50%;width:36px;height:5px;margin-left:-18px;border-radius:3px;background:color-mix(in srgb,var(--dt-label) 30%,transparent)}
.dt-done{height:36px;padding:0 15px;border-radius:999px;font-weight:600;font-size:15px;color:var(--dt-tint);
  background:var(--dt-material);-webkit-backdrop-filter:blur(20px) saturate(180%);backdrop-filter:blur(20px) saturate(180%);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.dt-i{display:block;width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.dt-ph{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;aspect-ratio:16/10;
  background:color-mix(in srgb,var(--cat,#8E959B) 16%,var(--dt-ph));color:var(--dt-label-2);font-size:13px}
.dt-ph .dt-i{width:44px;height:44px;stroke-width:1.5;color:color-mix(in srgb,var(--cat,#8E959B) 55%,var(--dt-label-2))}
.dt-map{margin:0 16px;border-radius:var(--dt-r2);aspect-ratio:16/9}
.dt-chips{position:absolute;left:16px;right:16px;bottom:14px;display:flex;gap:6px;flex-wrap:wrap}
.dt-chip{padding:6px 11px;border-radius:999px;font-size:12px;font-weight:600;letter-spacing:.01em;line-height:1.2;color:var(--dt-label);
  background:var(--dt-material);-webkit-backdrop-filter:blur(20px) saturate(180%);backdrop-filter:blur(20px) saturate(180%);font-variant-numeric:tabular-nums}
.dt-title{margin:20px 20px 18px;font-size:28px;line-height:1.12;font-weight:700;letter-spacing:-.025em;text-wrap:balance;hyphens:auto}
.dt-sec{margin:24px 32px 8px;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--dt-label-3)}
.dt-group{margin:0 16px;border-radius:var(--dt-r2);background:var(--dt-cell);overflow:hidden;list-style:none;padding:0}
.dt-row{display:flex;align-items:center;gap:14px;min-height:48px;padding-left:16px}
.dt-row .dt-i{flex:none;color:var(--dt-tint)}
.dt-row>span{display:flex;flex:1;min-width:0;justify-content:space-between;gap:12px;padding:12px 16px 12px 0}
.dt-row+.dt-row>span{box-shadow:inset 0 1px 0 var(--dt-sep)}
.dt-row b{font-weight:500}
.dt-row em{font-style:normal;color:var(--dt-label-2);text-align:right;overflow-wrap:anywhere}
.dt-text{margin:0 16px;padding:14px 16px;border-radius:var(--dt-r2);background:var(--dt-cell);color:var(--dt-label-2);line-height:1.5}
.dt-bring{padding:6px 0}
.dt-bring li{display:flex;gap:10px;padding:7px 16px;align-items:flex-start}
.dt-bring .dt-i{flex:none;width:18px;height:18px;margin-top:2px;color:var(--moss,#4E7646);stroke-width:2.4}
.dt-tags{display:flex;flex-wrap:wrap;gap:6px;margin:0 16px}
.dt-tags span{font-size:12px;font-weight:500;padding:5px 9px;border-radius:8px;background:var(--dt-cell);color:var(--dt-label-2)}
.dt-actions{display:flex;gap:10px;padding:12px 16px calc(12px + env(safe-area-inset-bottom));border-top:1px solid var(--dt-sep);
  background:var(--dt-material);-webkit-backdrop-filter:blur(20px) saturate(180%);backdrop-filter:blur(20px) saturate(180%)}
.dt-actions button{flex:1;height:52px;border-radius:999px;font-weight:600;font-size:16px;transition:transform .25s var(--spring,ease),filter .2s}
.dt-actions button:active{transform:scale(.96);filter:brightness(.92)}
.dt-pass{background:var(--dt-cell);color:var(--dt-label);box-shadow:inset 0 0 0 1px var(--dt-sep)}
.dt-want{flex:1.6!important;background:var(--dt-tint);color:var(--dt-on-tint)}
#details :focus-visible{outline:2px solid var(--dt-tint);outline-offset:2px}
.card-more{display:block;margin-top:10px;text-align:right;font-size:13px;font-weight:600;color:var(--ink-3,#8E959B);pointer-events:none}
@media (min-width:600px){#details{inset:0;margin:auto;height:min(840px,calc(100dvh - 48px));border-radius:var(--dt-r)}
  #details.dt-in{animation:dt-pop .5s var(--out,cubic-bezier(.22,1,.36,1))}#details.dt-out{transform:translateY(24px) scale(.98);opacity:0;transition:transform .22s,opacity .22s}
  @keyframes dt-pop{from{transform:translateY(40px) scale(.97);opacity:0}}}
@media (prefers-reduced-motion:reduce){#details.dt-in{animation:dt-fade .2s ease}#details.dt-out{transform:none;opacity:0;transition:opacity .2s}@keyframes dt-fade{from{opacity:0}}}
html.dt-lock,html.dt-lock body{overflow:hidden}
`;
  const style = document.createElement('style');
  style.id = 'details-css';
  style.textContent = css;
  document.head.append(style);

  /* ---------- розмітка ---------- */
  const dlg = document.createElement('dialog');
  dlg.id = 'details';
  dlg.setAttribute('aria-labelledby', 'dtTitle');
  document.body.append(dlg);
  let current = null, closing = false;

  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const row = (icon, k, v) => `<li class="dt-row">${icon}<span><b>${k}</b><em>${esc(v)}</em></span></li>`;

  function render(it) {
    const m = moreFor(it), cat = it.catLabel || window.HORIZON?.CATS?.[it.cat]?.[0] || it.cat;
    dlg.innerHTML = `
      <div class="dt-scroll">
        <div class="dt-top"><span class="dt-grab" aria-hidden="true"></span><button class="dt-done" type="button" data-dt="close">Готово</button></div>
        <div class="dt-ph" style="--cat:${hue(it.cat)}">${I.photo}<small>Тут буде фото</small>
          <div class="dt-chips"><span class="dt-chip">${esc(cat)}</span><span class="dt-chip">${esc(it.date)}</span></div></div>
        <h2 class="dt-title" id="dtTitle">${esc(it.title)}</h2>
        <ul class="dt-group">
          ${row(I.cal, 'Дата', it.date)}${row(I.pin, 'Місто', it.city)}${row(I.person, 'Вік', it.age)}${row(I.tag, 'Вартість', it.price)}${row(I.org, 'Організатор', '[Назва організації]')}
        </ul>
        <p class="dt-sec">Про активність</p>
        <p class="dt-text">${esc(m.about)}</p>
        ${m.bring.length ? `<p class="dt-sec">Що взяти з собою</p><ul class="dt-group dt-bring">${m.bring.map(b => `<li>${I.check}<span>${esc(b)}</span></li>`).join('')}</ul>` : ''}
        ${it.tags?.length ? `<p class="dt-sec">Теги</p><p class="dt-tags">${it.tags.map(t => `<span>${esc(t)}</span>`).join('')}</p>` : ''}
        <p class="dt-sec">Де це</p>
        <div class="dt-ph dt-map" style="--cat:${hue(it.cat)}">${I.pin}<small>Тут буде мапа</small></div>
      </div>
      <div class="dt-actions"><button class="dt-pass" type="button" data-dt="-1">Пас</button><button class="dt-want" type="button" data-dt="1">Хочу податися</button></div>`;
  }

  function open(id) {
    const it = window.HORIZON?.itemById?.(id);
    if (!it || dlg.open) return;
    current = id; closing = false;
    render(it);
    dlg.classList.remove('dt-out');
    dlg.classList.add('dt-in');
    document.documentElement.classList.add('dt-lock');
    dlg.showModal();
    dlg.querySelector('.dt-scroll').scrollTop = 0;
    dlg.querySelector('[data-dt="close"]').focus({ preventScroll: true });
  }

  // закриваємо з анімацією; then — після того, як шит зник
  function close(then) {
    if (!dlg.open || closing) return;
    closing = true;
    dlg.style.transform = '';
    dlg.classList.remove('dt-in');
    dlg.classList.add('dt-out');
    const ms = reduce.matches ? 200 : 300;
    setTimeout(() => {
      dlg.close();
      dlg.classList.remove('dt-out');
      document.documentElement.classList.remove('dt-lock');
      closing = false;
      const card = document.querySelector('#deck .card.is-top');
      card?.focus?.({ preventScroll: true });
      then?.();
    }, ms);
  }

  dlg.addEventListener('click', e => {
    if (e.target === dlg) return close(); // тап по затемненню (на десктопі)
    const b = e.target.closest('[data-dt]');
    if (!b) return;
    const v = b.dataset.dt;
    if (v === 'close') return close();
    close(() => window.HORIZON?.decide?.(+v));
  });
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); }); // Escape
  dlg.addEventListener('keydown', e => e.stopPropagation()); // стрілки/Escape не мають керувати колодою під шитом

  /* ---------- свайп униз за шапку, щоб закрити ---------- */
  let sy = null, pid = null;
  dlg.addEventListener('pointerdown', e => {
    const atTop = e.target.closest('.dt-top') && !e.target.closest('button');
    const scroller = dlg.querySelector('.dt-scroll');
    if (!atTop && !(e.target.closest('.dt-ph') && scroller.scrollTop <= 0 && e.pointerType !== 'mouse')) return;
    sy = e.clientY; pid = e.pointerId;
    dlg.setPointerCapture(pid);
    dlg.style.transition = 'none';
  });
  dlg.addEventListener('pointermove', e => {
    if (sy == null || e.pointerId !== pid) return;
    const dy = Math.max(0, e.clientY - sy);
    dlg.style.transform = `translateY(${dy}px)`;
  });
  const endDrag = e => {
    if (sy == null || e.pointerId !== pid) return;
    const dy = Math.max(0, e.clientY - sy);
    sy = null;
    dlg.style.transition = '';
    if (dy > 120) close();
    else if (dy > 0) {
      dlg.style.transition = reduce.matches ? 'none' : 'transform .45s cubic-bezier(.34,1.45,.64,1)';
      dlg.style.transform = '';
      setTimeout(() => { dlg.style.transition = ''; }, 460);
    }
  };
  dlg.addEventListener('pointerup', endDrag);
  dlg.addEventListener('pointercancel', endDrag);

  /* ---------- підказка «Детальніше ›» на кожній картці ---------- */
  const deck = document.getElementById('deck');
  const hint = () => deck?.querySelectorAll('.card .body').forEach(b => {
    if (!b.querySelector('.card-more')) b.insertAdjacentHTML('beforeend', '<span class="card-more" aria-hidden="true">Детальніше ›</span>');
  });
  if (deck) { hint(); new MutationObserver(hint).observe(deck, { childList: true }); }

  /* ---------- тап по верхній картці ---------- */
  let tap = null;
  document.addEventListener('pointerdown', e => {
    const card = e.target.closest?.('#deck .card.is-top');
    tap = card && e.button <= 0 && !window.HORIZON?.busy ? { x: e.clientX, y: e.clientY, t: e.timeStamp, id: card.dataset.id, p: e.pointerId } : null;
  }, true);
  document.addEventListener('pointerup', e => {
    if (!tap || e.pointerId !== tap.p) return;
    const t = tap; tap = null;
    if (Math.hypot(e.clientX - t.x, e.clientY - t.y) >= 8 || e.timeStamp - t.t >= 350 || window.HORIZON?.busy) return;
    // синтетичний click після тапу інакше влучить у щойно відкритий шит / затемнення
    const swallow = ev => { ev.preventDefault(); ev.stopPropagation(); };
    document.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => document.removeEventListener('click', swallow, true), 400);
    open(t.id);
  }, true);
  document.addEventListener('pointercancel', () => { tap = null; }, true);
})();
