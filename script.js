document.addEventListener('DOMContentLoaded', function(){
  // Фильтрация портфолио
  const filterButtons = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('.portfolio-item');
  filterButtons.forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.querySelector('.filter-btn.active')?.classList.remove('active');
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');
      items.forEach(it=>{
        const cat = it.getAttribute('data-category');
        if(filter === 'all' || cat === filter){ it.style.display = 'block'; } else { it.style.display = 'none'; }
      });
    });
  });

  // Лайтбокс для элементов (показать крупнее заглушку)
  const lightbox = document.getElementById('lightbox');
  const lightboxMedia = document.getElementById('lightbox-media');
  const lightboxClose = document.querySelector('.lightbox-close');

  document.querySelectorAll('.portfolio-item').forEach(item=>{
    item.addEventListener('click', ()=>{
      const img = item.querySelector('img')?.src;
      const title = item.querySelector('h3')?.innerText;
      lightboxMedia.innerHTML = `<div style='color:#fff; padding:6px 0 12px'><strong>${title}</strong></div><img src="${img}" style='width:100%; height:auto; border-radius:6px;'>`;
      lightbox.setAttribute('aria-hidden','false');
    });
  });

  lightboxClose.addEventListener('click', ()=>{ lightbox.setAttribute('aria-hidden','true'); lightboxMedia.innerHTML = ''; });
  lightbox.addEventListener('click', (e)=>{ if(e.target === lightbox){ lightbox.setAttribute('aria-hidden','true'); lightboxMedia.innerHTML=''; }});

  // Плавный скролл
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href').substring(1);
      const target = document.getElementById(targetId);
      if(target){ e.preventDefault(); target.scrollIntoView({behavior:'smooth'}); }
    });
  });
});
