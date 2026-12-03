/* Horizon — детальний перегляд активності: тап по верхній картці відкриває шит. Без залежностей. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const LANG = document.documentElement.lang === 'en' ? 'en' : 'uk';
  const T = {
    uk: { done: 'Готово', photo: 'Тут буде фото', map: 'Тут буде мапа', date: 'Дата', city: 'Місто', age: 'Вік', price: 'Вартість', org: 'Організатор',
      orgName: '[Назва організації]', about: 'Про активність', bring: 'Що взяти з собою', tags: 'Теги', where: 'Де це', pass: 'Пас', want: 'Хочу податися', more: 'Детальніше ›' },
    en: { done: 'Done', photo: 'Photo coming soon', map: 'Map coming soon', date: 'Date', city: 'City', age: 'Age', price: 'Cost', org: 'Organiser',
      orgName: '[Organisation name]', about: 'About', bring: 'What to bring', tags: 'Tags', where: 'Where', pass: 'Pass', want: 'I want to apply', more: 'Details ›' },
  }[LANG];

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
  const MORE_EN = [
    { k: 'Youth exchange', about: 'Eight days with participants from six countries. We look at how disinformation spreads, learn to check sources and build a social media awareness campaign together. Travel, accommodation and meals are covered by the programme.', bring: ['Passport or ID', 'A laptop, if you have one', 'Examples of fake news you have come across'] },
    { k: 'Youth climate', about: 'Together with city council members, you work on concrete climate proposals for your city. First we dig into the problem in small groups, then refine the ideas and present them. The strongest proposals go onto the official agenda.', bring: ['A laptop or notebook', 'An idea that has been on your mind for a while'] },
    { k: 'Civic-tech hackathon', about: 'The city sets real challenges, from transport to access to services, and teams have 48 hours to build working prototypes. Mentors from tech and the municipality are on hand. The strongest teams get mentoring and a chance to run a pilot.', bring: ['Laptop and charger', 'A sleeping bag if you stay overnight', 'An idea for the city'] },
    { k: 'Volunteering', about: 'Once a week you help teenagers who have just moved here: with homework, the language, booking a doctor or getting a library card. Before you start there is a training day on safety and communication. A coordinator is always nearby.', bring: ['Photo ID', 'A couple of free hours a week'] },
    { k: 'Mentoring programme', about: 'You are paired with a local peer for six months. You meet once a week in person or online to talk about studies, first jobs, the language and making new friends. The programme provides training sessions and coordinator support.', bring: ['An hour a week', 'Willingness to share your experience'] },
    { k: 'City youth council', about: 'The youth council decides on part of the city budget for youth projects and gives its opinion on decisions that affect young people. The term is one year. Selection is based on a motivation letter and a short interview.', bring: ['A motivation letter', 'An idea for your neighbourhood'] },
    { k: 'Summer camp leader', about: 'A week at camp learning to lead a group, plan the day, handle emergencies and stay safe around water. At the end you get a first aid certificate. The best participants are offered a paid placement in the summer.', bring: ['Sleeping bag and mat', 'Clothes for the water', 'A torch'] },
    { k: 'Assistant coach', about: 'Six sessions on coaching methods, safety and working with children of different ages. Then a placement at a youth sports club under a coach\u2019s supervision. After the course you can stay on as an assistant.', bring: ['Sportswear', 'A water bottle'] },
    { k: 'Documentary photo', about: 'For three months you work with professional photographers on your own story about your community, from the idea and shooting to editing and captions. It ends with a joint exhibition of participants\u2019 work.', bring: ['A camera or smartphone', 'A topic that matters to you'] },
    { k: 'Youth recording studio', about: 'Weekly sessions in an equipped studio with a sound engineer as your mentor. You record your own tracks and learn to mix and work with microphones. Any genre is welcome.', bring: ['Your lyrics or demos', 'Headphones'] },
    { k: 'Internship', about: 'Three months in a product team: real tasks, weekly sessions with a mentor and regular feedback. The internship comes with a stipend. When it ends you get a reference letter.', bring: ['Your CV', 'A portfolio or GitHub'] },
    { k: 'Language intensive', about: 'Ten weeks of evening classes in the local language: conversation clubs, vocabulary for study and work, and preparation for the A2 exam. Small groups and teachers experienced in working with newcomers.', bring: ['A notebook', 'ID for registration'] },
  ];
  const DATA = LANG === 'en' ? MORE_EN : MORE;
  const moreFor = it => DATA[it.act] || DATA.find(m => it.title?.startsWith(m.k)) || { about: it.blurb, bring: [] };

  /* ---------- стилі ---------- */
  const css = `
#details{--dt-bg:var(--paper,#ECEFEE);--dt-cell:var(--surface,#FFF);--dt-label:var(--ink,#15191C);--dt-label-2:var(--ink-2,#565D63);--dt-label-3:var(--ink-3,#8E959B);
  --dt-sep:var(--line,rgba(21,25,28,.09));--dt-tint:var(--lingon,#C8344A);--dt-on-tint:#FFF;--dt-r:var(--r-lg,28px);--dt-r2:var(--r-md,16px);
  --dt-ph:color-mix(in srgb,var(--dt-label) 8%,var(--dt-bg));--dt-material:color-mix(in srgb,var(--dt-cell) 72%,transparent);
  position:fixed;inset:calc(var(--dt-vt,0px) + max(12px,env(safe-area-inset-top))) 0 auto;margin:0 auto;width:100%;max-width:480px;height:calc(var(--dt-vh,100dvh) - max(12px,env(safe-area-inset-top)));max-height:none;
  padding:0;border:0;border-radius:var(--dt-r) var(--dt-r) 0 0;background:var(--dt-bg);color:var(--dt-label);font:400 16px/1.45 inherit;font-family:inherit;
  overflow:hidden;box-shadow:var(--shadow,0 -10px 40px rgba(0,0,0,.18))}
#details:not([open]){display:none}
#details[open]{display:flex;flex-direction:column}
#details::backdrop{background:rgba(10,12,14,.45);transition:opacity .3s}
#details.dt-in::backdrop{animation:dt-dim .5s ease}
@keyframes dt-dim{from{opacity:0}}
#details.dt-in{animation:dt-up .5s cubic-bezier(.32,.72,0,1)}

#details.dt-out::backdrop{opacity:0}
@keyframes dt-up{from{transform:translateY(100%)}}
.dt-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:none;-webkit-overflow-scrolling:touch;padding-bottom:20px;scrollbar-width:none}
.dt-scroll::-webkit-scrollbar{display:none}
#details .dt-ph{touch-action:none}
.dt-top{position:sticky;top:0;z-index:3;display:flex;justify-content:flex-end;align-items:flex-start;height:64px;margin-bottom:-64px;padding:12px 16px 0;touch-action:none;pointer-events:none}
.dt-top>*{pointer-events:auto}
.dt-done::after{content:"";position:absolute;inset:-10px -16px -10px -10px}
.dt-done:focus-visible{box-shadow:0 0 0 2px var(--dt-tint)}
.dt-grab{position:absolute;top:7px;left:50%;width:36px;height:5px;margin-left:-18px;border-radius:3px;background:color-mix(in srgb,var(--dt-label) 30%,transparent)}
.dt-done{position:relative;height:36px;padding:0 15px;outline:none;border-radius:999px;font-weight:600;font-size:15px;color:var(--dt-tint);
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
#details:focus,#details:focus-visible{outline:none}
#details :focus-visible{outline:2px solid var(--dt-tint);outline-offset:2px}
.card-more{display:block;margin-top:10px;text-align:right;font-size:13px;font-weight:600;color:var(--ink-3,#8E959B);pointer-events:none}
@media (min-width:600px){#details{inset:0;margin:auto;height:min(840px,calc(100dvh - 48px));border-radius:var(--dt-r)}
  #details.dt-in{animation:dt-pop .5s var(--out,cubic-bezier(.22,1,.36,1))}
  @keyframes dt-pop{from{transform:translateY(40px) scale(.97);opacity:0}}}
@media (prefers-reduced-motion:reduce){#details.dt-in{animation:dt-fade .2s ease}@keyframes dt-fade{from{opacity:0}}}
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
        <div class="dt-top"><span class="dt-grab" aria-hidden="true"></span><button class="dt-done" type="button" data-dt="close">${T.done}</button></div>
        <div class="dt-ph" style="--cat:${hue(it.cat)}">${I.photo}<small>${T.photo}</small>
          <div class="dt-chips"><span class="dt-chip">${esc(cat)}</span><span class="dt-chip">${esc(it.date)}</span></div></div>
        <h2 class="dt-title" id="dtTitle">${esc(it.title)}</h2>
        <ul class="dt-group">
          ${row(I.cal, T.date, it.date)}${row(I.pin, T.city, it.city)}${row(I.person, T.age, it.age)}${row(I.tag, T.price, it.price)}${row(I.org, T.org, T.orgName)}
        </ul>
        <p class="dt-sec">${T.about}</p>
        <p class="dt-text">${esc(m.about)}</p>
        ${m.bring.length ? `<p class="dt-sec">${T.bring}</p><ul class="dt-group dt-bring">${m.bring.map(b => `<li>${I.check}<span>${esc(b)}</span></li>`).join('')}</ul>` : ''}
        ${it.tags?.length ? `<p class="dt-sec">${T.tags}</p><p class="dt-tags">${it.tags.map(t => `<span>${esc(t)}</span>`).join('')}</p>` : ''}
        <p class="dt-sec">${T.where}</p>
        <div class="dt-ph dt-map" style="--cat:${hue(it.cat)}">${I.pin}<small>${T.map}</small></div>
      </div>
      <div class="dt-actions"><button class="dt-pass" type="button" data-dt="-1">${T.pass}</button><button class="dt-want" type="button" data-dt="1">${T.want}</button></div>`;
  }

  // dvh на iOS не враховує панель браузера поверх сторінки — міряємо видимий в'юпорт напряму
  const vv = window.visualViewport;
  const fit = () => {
    dlg.style.setProperty('--dt-vh', (vv ? vv.height : innerHeight) + 'px');
    dlg.style.setProperty('--dt-vt', (vv ? vv.offsetTop : 0) + 'px');
  };
  const watch = on => {
    const m = on ? 'addEventListener' : 'removeEventListener';
    vv?.[m]('resize', fit); vv?.[m]('scroll', fit); window[m]('resize', fit);
  };

  function open(id) {
    const it = window.HORIZON?.itemById?.(id);
    if (!it || dlg.open) return;
    current = id; closing = false;
    render(it);
    fit(); watch(true);
    dlg.classList.remove('dt-out');
    dlg.classList.add('dt-in');
    document.documentElement.classList.add('dt-lock');
    dlg.autofocus = true; // showModal фокусує сам шит, а не «Готово»
    dlg.showModal();
    dlg.querySelector('.dt-scroll').scrollTop = 0;
    dlg.tabIndex = -1; dlg.focus({ preventScroll: true }); // без кільця фокуса на «Готово» при відкритті
  }

  // закриваємо з анімацією; then — після того, як шит зник
  function close(then) {
    if (!dlg.open || closing) return;
    closing = true;
    // WAAPI замість CSS-переходу: на iOS перехід у top layer інколи не стартував — шит стояв і різко зникав
    const from = dlg.style.transform || 'translateY(0)';
    const desk = matchMedia('(min-width:600px)').matches;
    const to = reduce.matches ? [{ opacity: 1 }, { opacity: 0 }]
      : desk ? [{ transform: from, opacity: 1 }, { transform: 'translateY(24px) scale(.98)', opacity: 0 }]
      : [{ transform: from }, { transform: 'translateY(105%)' }];
    dlg.classList.remove('dt-in');
    dlg.style.transition = 'none';
    const anim = dlg.animate(to, { duration: reduce.matches ? 200 : desk ? 220 : 320, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
    dlg.classList.add('dt-out'); // лише для ::backdrop
    anim.finished.catch(() => {}).then(() => {
      anim.cancel(); dlg.style.transform = ''; dlg.style.transition = '';
      dlg.close();
      watch(false);
      dlg.classList.remove('dt-out');
      document.documentElement.classList.remove('dt-lock');
      closing = false;
      const card = document.querySelector('#deck .card.is-top');
      card?.focus?.({ preventScroll: true });
      then?.();
    });
  }

  dlg.addEventListener('click', e => {
    if (e.target === dlg) return close(); // тап по затемненню (на десктопі)
    const b = e.target.closest('[data-dt]');
    if (!b) return;
    const v = b.dataset.dt;
    if (v === 'close') return close();
    close(() => window.HORIZON?.decide?.(+v));
  });
  // «Готово» закриває одразу на відпусканні пальця, не чекаючи click (на iOS click інколи губиться)
  dlg.addEventListener('pointerup', e => { if (e.target.closest('[data-dt="close"]')) close(); });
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
    const raw = e.clientY - sy, dy = Math.max(0, raw);
    if (raw < 0) dlg.querySelector('.dt-scroll').scrollTop = -raw; // фото має touch-action:none — свайп угору гортаємо вручну
    dlg.style.transform = `translateY(${dy}px)`;
  });
  const endDrag = e => {
    if (sy == null || e.pointerId !== pid) return;
    const dy = Math.max(0, e.clientY - sy);
    sy = null;
    dlg.style.transition = '';
    if (dy > 120) close();
    else if (dy > 0) {
      dlg.style.transition = reduce.matches ? 'none' : 'transform .4s cubic-bezier(.32,.72,0,1)';
      dlg.style.transform = '';
      setTimeout(() => { dlg.style.transition = ''; }, 460);
    }
  };
  dlg.addEventListener('pointerup', endDrag);
  dlg.addEventListener('pointercancel', endDrag);

  /* ---------- підказка «Детальніше ›» на кожній картці ---------- */
  const deck = document.getElementById('deck');
  const hint = () => deck?.querySelectorAll('.card .body').forEach(b => {
    if (!b.querySelector('.card-more')) b.insertAdjacentHTML('beforeend', `<span class="card-more" aria-hidden="true">${T.more}</span>`);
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
