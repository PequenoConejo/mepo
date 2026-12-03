(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Год в подвале
  $('#year').textContent = new Date().getFullYear();

  // Мобильное меню
  const burger = $('.burger'), nav = $('#nav');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  nav.addEventListener('click', e => { if (e.target.tagName === 'A') { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); } });

  // Фоновое видео: не запускаем при reduce-motion
  const hv = $('.hero-video video');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) hv.removeAttribute('autoplay'), hv.pause();

  // Фильтрация
  const cards = $$('.card');
  $$('.chip').forEach(chip => chip.addEventListener('click', () => {
    $$('.chip').forEach(c => { c.classList.toggle('active', c === chip); c.setAttribute('aria-pressed', c === chip); });
    const f = chip.dataset.filter;
    cards.forEach(card => {
      const show = f === 'all' || card.dataset.category === f;
      if (show) { card.hidden = false; requestAnimationFrame(() => card.classList.remove('hiding')); }
      else { card.classList.add('hiding'); setTimeout(() => { if (card.classList.contains('hiding')) card.hidden = true; }, 300); }
    });
  }));

  // Модальное окно (<dialog>: Esc и фокус работают нативно)
  const modal = $('#modal'), media = $('#m-media');
  let opener = null;
  const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

  function openCase(card) {
    const d = card.dataset;
    opener = card;
    $('#m-title').textContent = d.caseTitle || '';
    $('#m-goal').textContent = d.goal ? 'Цель: ' + d.goal : '';
    media.replaceChildren(); media.className = 'm-media';
    if (d.mediaType === 'video') {
      media.append(el('video', { src: d.mediaSrc, controls: true, preload: 'metadata', poster: d.thumb || '' }));
    } else {
      media.classList.add('gallery');
      (d.mediaPhotos || '').split(',').map(s => s.trim()).filter(Boolean)
        .forEach((src, i) => media.append(el('img', { src, alt: `${d.caseTitle}, фото ${i + 1}`, loading: 'lazy' })));
    }
    const tags = $('#m-tags'); tags.replaceChildren();
    (d.tags || '').split(',').map(s => s.trim()).filter(Boolean).forEach(t => tags.append(el('li', { textContent: t })));
    modal.showModal();
  }
  cards.forEach(c => c.addEventListener('click', () => openCase(c)));
  $('.close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); }); // клик по фону
  modal.addEventListener('close', () => { $$('video', media).forEach(v => v.pause()); media.replaceChildren(); opener && opener.focus(); });

  // Форма через внешний сервис (AJAX, без перезагрузки)
  const form = $('#contact-form'), status = $('#form-status');
  form.addEventListener('submit', async e => {
    if (form.action.includes('YOUR_FORM_ID')) { e.preventDefault(); status.textContent = 'Укажите реальный endpoint формы в index.html.'; return; }
    e.preventDefault();
    status.textContent = 'Отправляем…';
    try {
      const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw 0;
      form.reset(); status.textContent = 'Спасибо! Сообщение отправлено.';
    } catch { status.textContent = 'Не удалось отправить. Напишите на почту из подвала.'; }
  });
})();

// ===== Заголовки, предзаполнение формы, калькулятор =====
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rub = n => n.toLocaleString('ru-RU') + ' ₽';
  document.documentElement.classList.add('js');

  // Анимация подчёркивания заголовков при появлении
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .6 });
  $$('h2').forEach(h => io.observe(h));

  // Закрытие диалогов калькулятора
  const calc = $('#calc');
  $('.close', calc).addEventListener('click', () => calc.close());
  calc.addEventListener('click', e => { if (e.target === calc) calc.close(); });

  // Предзаполнение формы
  const TPL = { reel: 'Привет! Хочу заказать рилс на тему: ', event: 'Привет! Хочу заказать съёмку мероприятия: ', brand: 'Привет! Хочу заказать имиджевый ролик для: ' };
  const form = $('#contact-form'), msg = $('#f-msg');
  function prefill(key, text) {
    $$('input[name=topic]').forEach(r => r.checked = r.dataset.key === key);
    msg.value = text || TPL[key] || '';
    $('#contact').scrollIntoView({ behavior: 'smooth' });
    form.classList.remove('pulse'); void form.offsetWidth; form.classList.add('pulse');
    setTimeout(() => { msg.focus({ preventScroll: true }); msg.setSelectionRange(msg.value.length, msg.value.length); }, 500);
  }
  $$('[data-order]').forEach(b => b.addEventListener('click', () => prefill(b.dataset.order)));
  $$('input[name=topic]').forEach(r => r.addEventListener('change', () => {
    const isTpl = Object.values(TPL).includes(msg.value) || !msg.value.trim();
    if (isTpl) msg.value = TPL[r.dataset.key];
  }));

  // Калькулятор: добавляйте позиции в ITEMS
  const ITEMS = [
    { id: 'lead', name: 'Оператор-постановщик', note: 'всегда включён', type: 'fixed', price: 20000 },
    { id: 'extra', name: 'Дополнительный оператор', note: '0–3 человека', type: 'step', max: 3, price: 16000 },
    { id: 'remote', name: 'Удалённая локация (в пределах СПб)', note: '2 000 ₽ за каждого оператора', type: 'toggle', price: 2000, perOp: true },
    { id: 'edit', name: 'Монтаж', type: 'toggle', price: 10000 },
    { id: 'color', name: 'Цветокоррекция', type: 'toggle', price: 6000 },
    { id: 'drone', name: 'Съёмка с дрона', type: 'toggle', price: 8000 }
  ];
  let state = {};
  try { state = JSON.parse(localStorage.getItem('calc') || '{}'); } catch {}
  const qty = (it) => {
    const ops = 1 + (state.extra || 0);
    if (it.type === 'fixed') return 1;
    if (it.type === 'step') return state[it.id] || 0;
    return state[it.id] ? (it.perOp ? ops : 1) : 0;
  };
  const total = () => ITEMS.reduce((s, it) => s + it.price * qty(it), 0);

  function render() {
    $('#calc-rows').innerHTML = ITEMS.map(it => {
      const q = qty(it);
      let ctl = '';
      if (it.type === 'fixed') ctl = `<span>× 1</span>`;
      if (it.type === 'step') ctl = `<span class="step"><button type="button" data-step="-1" aria-label="Убрать: ${it.name}" ${q <= 0 ? 'disabled' : ''}>−</button><output>${q}</output><button type="button" data-step="1" aria-label="Добавить: ${it.name}" ${q >= it.max ? 'disabled' : ''}>+</button></span>`;
      if (it.type === 'toggle') ctl = `<input type="checkbox" data-toggle="${it.id}" aria-label="${it.name}" ${state[it.id] ? 'checked' : ''}>`;
      const note = it.note ? `<small>${it.note}</small>` : '';
      return `<div class="crow" data-id="${it.id}"><div>${it.name}${note}</div>${ctl}<span class="cprice">${rub(it.price * q)}</span></div>`;
    }).join('');
    $('#calc-sum').textContent = rub(total());
    try { localStorage.setItem('calc', JSON.stringify(state)); } catch {}
  }
  $('#calc-rows').addEventListener('click', e => {
    const b = e.target.closest('[data-step]'); if (!b) return;
    const it = ITEMS.find(i => i.id === b.closest('.crow').dataset.id);
    state[it.id] = Math.min(it.max, Math.max(0, (state[it.id] || 0) + +b.dataset.step));
    const keep = b.dataset.step; render();
    const nb = $(`.crow[data-id=${it.id}] [data-step="${keep}"]:not(:disabled)`) || $(`.crow[data-id=${it.id}] [data-step]:not(:disabled)`); nb && nb.focus();
  });
  $('#calc-rows').addEventListener('change', e => {
    const t = e.target.dataset.toggle; if (!t) return;
    state[t] = e.target.checked; render(); $(`[data-toggle=${t}]`).focus();
  });
  const summary = () => 'Расчёт съёмки:\n' + ITEMS.filter(it => qty(it)).map(it => `— ${it.name}: ${qty(it)} × ${rub(it.price)} = ${rub(it.price * qty(it))}`).join('\n') + `\nИтого: ${rub(total())}`;
  $('#calc-open').addEventListener('click', () => { render(); calc.showModal(); });
  $('#calc-order').addEventListener('click', () => { calc.close(); prefill(null, 'Привет! Хочу заказать съёмку.\n' + summary().replace('Расчёт съёмки:\n', 'Мой расчёт:\n') + '\n\nДетали: '); });
  $('#calc-save').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([summary()], { type: 'text/plain;charset=utf-8' }));
    a.download = 'tz-syomka.txt'; a.click(); URL.revokeObjectURL(a.href);
    $('#calc-status').textContent = 'ТЗ сохранено в файл и запомнено в браузере.';
  });
})();
