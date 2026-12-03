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
