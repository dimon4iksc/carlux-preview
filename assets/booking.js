/* CarLux redesign — спільне вікно запису (3 кроки) для всіх макетів.
   У макеті нічого не відправляє: на продакшені крок 3 шле дані в існуючий booking/api.php */
(function () {
  const PRICES = {
    himchystka: { name: 'Хімчистка салону', unit: 'грн', note: 'DELUX зі знижкою', p: [4500, 4900, 5900, 6500] },
    himchystka_p: { name: 'Хімчистка DELUX PREMIUM', unit: 'грн', note: '+ озонація, GLACO, віск GYEON', p: [6000, 7000, 8000, 9000] },
    poliruvannya: { name: 'Полірування кузова', unit: 'грн', note: 'система RUPES', p: [6900, 7900, 8900, 9900] },
    keramika: { name: 'Керамічне покриття', unit: '$', note: 'захист і блиск ЛКП', p: [150, 200, 250, 300] },
    kompleks: { name: 'Хімчистка + полірування', unit: 'грн', note: 'комплекс DELUX PREMIUM', p: [9900, 10900, 11900, 12900] }
  };
  const CLASSES = ['Mini', 'Sedan', 'Crossover', 'Jeep'];
  const fmt = (v, u) => u === '$' ? '$' + v : v.toLocaleString('uk-UA').replace(/ /g, ' ') + ' грн';

  const m = document.createElement('div');
  m.className = 'bk';
  m.setAttribute('role', 'dialog');
  m.setAttribute('aria-modal', 'true');
  m.setAttribute('aria-label', 'Запис на послугу');
  m.innerHTML = `
  <div class="bk-backdrop" data-close></div>
  <div class="bk-panel">
    <button class="bk-x" data-close aria-label="Закрити">×</button>
    <div class="bk-head">
      <div class="bk-kicker">Онлайн-запис · −10% на сайті</div>
      <div class="bk-title">Запис до CarLux</div>
      <div class="bk-steps"><i class="on"></i><i></i><i></i></div>
    </div>
    <div class="bk-body">
      <div class="bk-step" data-step="1">
        <div class="bk-label">1. Оберіть послугу</div>
        <div class="bk-grid">${Object.entries(PRICES).map(([k, v]) => `
          <button class="bk-opt" data-svc="${k}"><b>${v.name}</b><span>${v.note}</span><em>від ${fmt(v.p[0], v.unit)}</em></button>`).join('')}
        </div>
      </div>
      <div class="bk-step" data-step="2" hidden>
        <div class="bk-label">2. Клас авто</div>
        <div class="bk-cls">${CLASSES.map((c, i) => `<button class="bk-c" data-cls="${i}">${c}</button>`).join('')}</div>
        <div class="bk-price"><span>Вартість</span><strong data-price>—</strong><small>Повна мийка + озонація — у подарунок</small></div>
        <div class="bk-label">Зручний день</div>
        <div class="bk-days" data-days></div>
        <div class="bk-nav"><button class="bk-back" data-back>Назад</button><button class="bk-next" data-next disabled>Далі</button></div>
      </div>
      <div class="bk-step" data-step="3" hidden>
        <div class="bk-summary" data-summary></div>
        <label class="bk-f"><span>Ваше ім’я</span><input autocomplete="name" placeholder="Олександр"></label>
        <label class="bk-f"><span>Телефон</span><input type="tel" autocomplete="tel" placeholder="+38 0__ ___ __ __"></label>
        <div class="bk-nav"><button class="bk-back" data-back>Назад</button><button class="bk-next bk-send" data-send>Записатися</button></div>
        <p class="bk-fine">Менеджер передзвонить і підтвердить час. Або телефонуйте: <a href="tel:+380972189000">+38 097 218 9000</a></p>
      </div>
      <div class="bk-step bk-done" data-step="4" hidden>
        <div class="bk-ok">✓</div>
        <div class="bk-title">Заявку прийнято</div>
        <p>Менеджер зв’яжеться з вами найближчим часом і підтвердить запис.</p>
        <button class="bk-next" data-close>Готово</button>
      </div>
    </div>
  </div>`;
  document.body.appendChild(m);

  const st = { svc: null, cls: null, day: null };
  const $ = (s) => m.querySelector(s), $$ = (s) => [...m.querySelectorAll(s)];
  const go = (n) => {
    $$('.bk-step').forEach(s => s.hidden = +s.dataset.step !== n);
    $$('.bk-steps i').forEach((d, i) => d.classList.toggle('on', i < Math.min(n, 3)));
  };
  const upd = () => {
    const v = PRICES[st.svc];
    $('[data-price]').textContent = v && st.cls !== null ? fmt(v.p[st.cls], v.unit) : 'оберіть клас';
    $('[data-next]').disabled = !(st.cls !== null && st.day);
  };
  // дні
  const dn = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'], days = $('[data-days]');
  for (let i = 0; i < 6; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const b = document.createElement('button'); b.className = 'bk-d';
    b.innerHTML = `<small>${i === 0 ? 'Сьогодні' : i === 1 ? 'Завтра' : dn[d.getDay()]}</small><b>${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}</b>`;
    b.onclick = () => { $$('.bk-d').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); st.day = b.querySelector('small').textContent + ', ' + b.querySelector('b').textContent; upd(); };
    days.appendChild(b);
  }
  $$('.bk-opt').forEach(b => b.onclick = () => { st.svc = b.dataset.svc; $$('.bk-opt').forEach(x => x.classList.toggle('sel', x === b)); upd(); go(2); });
  $$('.bk-c').forEach(b => b.onclick = () => { st.cls = +b.dataset.cls; $$('.bk-c').forEach(x => x.classList.toggle('sel', x === b)); upd(); });
  $$('[data-back]').forEach(b => b.onclick = () => go($$('.bk-step').findIndex(s => !s.hidden)));
  $('[data-next]').onclick = () => {
    const v = PRICES[st.svc];
    $('[data-summary]').innerHTML = `<div><span>Послуга</span><b>${v.name}</b></div><div><span>Клас</span><b>${CLASSES[st.cls]}</b></div><div><span>День</span><b>${st.day}</b></div><div><span>Сума</span><b>${fmt(v.p[st.cls], v.unit)}</b></div>`;
    go(3);
  };
  $('[data-send]').onclick = () => go(4);

  const open = (svc) => {
    Object.assign(st, { svc: null, cls: null, day: null });
    $$('.sel').forEach(x => x.classList.remove('sel'));
    m.classList.add('open'); document.documentElement.style.overflow = 'hidden';
    if (svc && PRICES[svc]) { st.svc = svc; m.querySelector(`[data-svc="${svc}"]`).classList.add('sel'); upd(); go(2); } else go(1);
  };
  const close = () => { m.classList.remove('open'); document.documentElement.style.overflow = ''; };
  $$('[data-close]').forEach(b => b.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-book]');
    if (t) { e.preventDefault(); open(t.dataset.book); }
  });
  window.CarLuxBook = { open, PRICES, CLASSES, fmt };
})();
