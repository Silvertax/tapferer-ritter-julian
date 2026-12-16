{
  // mobile menu
  const top = document.querySelector('.top');
  const btn = document.querySelector('.menu-btn');
  if (btn) btn.addEventListener('click', () => {
    const open = top.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
  // close dropdowns on outside click / Escape
  const drops = [...document.querySelectorAll('.nav details')];
  document.addEventListener('click', e => drops.forEach(d => { if (!d.contains(e.target)) d.open = false; }));
  drops.forEach(d => d.addEventListener('toggle', () => { if (d.open) drops.forEach(o => { if (o !== d) o.open = false; }); }));

  // gentle fade-in of photos
  document.querySelectorAll('img.fade').forEach(im => {
    if (im.complete) im.classList.add('in');
    else { im.addEventListener('load', () => im.classList.add('in')); im.addEventListener('error', () => im.classList.add('in')); }
  });

  // "show all photos"
  document.querySelectorAll('.gallery .more').forEach(b => b.addEventListener('click', () => {
    b.closest('.gallery').querySelectorAll('.hidden').forEach(x => x.classList.remove('hidden'));
    b.remove();
  }));

  // lightbox
  const links = [...document.querySelectorAll('a[data-lb]')];
  if (links.length) {
    const box = document.createElement('div');
    box.className = 'lb';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Bildansicht');
    box.innerHTML = '<span class="n"></span><button class="x" aria-label="Schließen">×</button><button class="pv" aria-label="Vorheriges Bild">‹</button><img alt=""><p></p><button class="nx" aria-label="Nächstes Bild">›</button>';
    document.body.append(box);
    const img = box.querySelector('img'), cap = box.querySelector('p'), num = box.querySelector('.n');
    let group = [], i = 0, last = null;
    const show = k => {
      i = (k + group.length) % group.length;
      const a = group[i];
      img.src = a.getAttribute('href');
      img.alt = a.dataset.cap || a.querySelector('img')?.alt || '';
      cap.textContent = a.dataset.cap || '';
      num.textContent = group.length > 1 ? (i + 1) + ' / ' + group.length : '';
      box.querySelector('.pv').hidden = box.querySelector('.nx').hidden = group.length < 2;
    };
    const close = () => { box.classList.remove('on'); img.removeAttribute('src'); document.body.style.overflow = ''; last?.focus(); };
    links.forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      last = a;
      group = links.filter(x => x.dataset.lb === a.dataset.lb);
      show(group.indexOf(a));
      box.classList.add('on');
      document.body.style.overflow = 'hidden';
      box.querySelector('.x').focus();
    }));
    box.querySelector('.x').addEventListener('click', close);
    box.querySelector('.pv').addEventListener('click', () => show(i - 1));
    box.querySelector('.nx').addEventListener('click', () => show(i + 1));
    box.addEventListener('click', e => { if (e.target === box) close(); });
    document.addEventListener('keydown', e => {
      if (!box.classList.contains('on')) {
        if (e.key === 'Escape') drops.forEach(d => d.open = false);
        return;
      }
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(i - 1);
      if (e.key === 'ArrowRight') show(i + 1);
    });
    let x0 = null;
    box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }
}
