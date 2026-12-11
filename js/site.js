/* FLWSPORT · flwsport.com launch preview */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const CFG = window.FLW_CONFIG || {};

  /* garment silhouette icons */
  const ICONS = [['bra', 'Halter bras'], ['vbra', 'Deep V bras'], ['tank', 'Tanks'], ['tee', 'Tees'], ['wrap', 'Wraps'], ['legging', 'Leggings'], ['capri', 'Capris'], ['short', 'Shorts'], ['set', 'Sets']];
  $$('[data-icons]').forEach(el => {
    el.innerHTML = ICONS.map(([k, l]) => `<button class="ic" data-soon><svg aria-hidden="true"><use href="#i-${k}"/></svg><span><b>${l}</b><i>Coming soon</i></span></button>`).join('');
  });

  /* shop list: swap the image on hover / focus */
  const shImg = $('[data-shimg]'), shCap = $('[data-shcap]');
  $$('[data-shlist] button').forEach(b => {
    new Image().src = b.dataset.img;
    const go = () => { $$('[data-shlist] button').forEach(x => x.classList.toggle('on', x === b)); shImg.src = b.dataset.img; shCap.textContent = b.dataset.cap; };
    b.addEventListener('mouseenter', go); b.addEventListener('focus', go);
  });

  /* fit the oversized wordmarks edge to edge */
  const fit = () => $$('.hero__wm, .ft__wm').forEach(el => {
    el.style.fontSize = '100px';
    const r = document.createRange(); r.selectNodeContents(el);
    const w = r.getBoundingClientRect().width, cs = getComputedStyle(el.parentElement);
    const box = el.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    el.style.fontSize = (100 * box / w * 0.99) + 'px';
  });
  fit(); addEventListener('resize', fit); document.fonts && document.fonts.ready.then(fit);

  /* toast for anything that isn't open yet */
  const toast = $('#toast'); let tt;
  const say = (html) => { toast.innerHTML = html; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 3200); };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-soon]');
    if (!b) return;
    e.preventDefault();
    say(`<span>Not yet released.</span><a href="#access" data-close>Get early access</a>`);
  });
  toast.addEventListener('click', e => { if (e.target.closest('[data-close]')) { toast.classList.remove('on'); closePanel(); } });

  /* shop preview panel */
  const panel = $('#panel'), hd = $('#hd'), openers = $$('[data-panel], #menuBtn');
  const setTop = () => panel.style.top = Math.max(0, hd.getBoundingClientRect().bottom) + 'px';
  function openPanel() { setTop(); panel.hidden = false; openers.forEach(o => o.setAttribute('aria-expanded', 'true')); }
  function closePanel() { panel.hidden = true; openers.forEach(o => o.setAttribute('aria-expanded', 'false')); }
  openers.forEach(o => o.addEventListener('click', () => panel.hidden ? openPanel() : closePanel()));
  const navShop = $('[data-panel]');
  if (matchMedia('(hover: hover)').matches) {
    let ht;
    [navShop, panel].forEach(el => { el.addEventListener('mouseenter', () => { clearTimeout(ht); openPanel(); }); el.addEventListener('mouseleave', () => { ht = setTimeout(closePanel, 220); }); });
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', closePanel));
  addEventListener('scroll', () => { if (!panel.hidden) setTop(); }, { passive: true });

  /* reveal on scroll */
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => io.observe(el));

  /* looks carousel: arrows, drag, counter */
  const tr = $('[data-track]'), cards = $$('.lc', tr), cur = $('[data-cur]');
  const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : 300);
  $('[data-next]').addEventListener('click', () => tr.scrollBy({ left: step(), behavior: 'smooth' }));
  $('[data-prev]').addEventListener('click', () => tr.scrollBy({ left: -step(), behavior: 'smooth' }));
  tr.addEventListener('scroll', () => { const i = Math.min(5, Math.round(tr.scrollLeft / step()) + 1); cur.textContent = String(i).padStart(2, '0'); }, { passive: true });
  let down = false, sx = 0, sl = 0, moved = false;
  tr.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = tr.scrollLeft; });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; tr.classList.add('drag'); } tr.scrollLeft = sl - dx; });
  addEventListener('pointerup', () => { if (!down) return; down = false; tr.classList.remove('drag'); });
  tr.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  tr.addEventListener('keydown', e => { if (e.key === 'ArrowRight') tr.scrollBy({ left: step(), behavior: 'smooth' }); if (e.key === 'ArrowLeft') tr.scrollBy({ left: -step(), behavior: 'smooth' }); });

  /* early access form */
  const form = $('#form'), ok = $('#ok');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const em = form.email.value.trim(), row = $('.form__row', form);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { row.classList.add('err'); form.email.focus(); say('<span>Please enter a valid email.</span>'); return; }
    row.classList.remove('err');
    if (form._gotcha.value) { form.hidden = true; ok.hidden = false; return; }
    const btn = $('button[type=submit]', form); btn.disabled = true;
    const fd = new FormData();
    fd.append('email', em); fd.append('_replyto', em); fd.append('signup', 'Early access');
    fd.append('flowhouse_member', form.member.checked ? 'Yes' : 'No');
    fd.append('source', 'FLWSPORT launch page (flwsport.com)'); fd.append('_subject', 'New FLWSPORT early access signup');
    try {
      if (CFG.formEndpoint) {
        const r = await fetch(CFG.formEndpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
        if (!r.ok) throw new Error(r.status);
      }
      form.hidden = true; ok.hidden = false;
    } catch (err) {
      btn.disabled = false; say('<span>That didn’t go through. Please try again.</span>');
    }
  });
})();
