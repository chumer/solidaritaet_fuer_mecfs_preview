// Local review only. Shared by mouse, keyboard and touch, with no layout changes.
(() => {
  let anchor, tip, hideTimer, touchLink;
  function close() {
    clearTimeout(hideTimer);
    if (tip) tip.hidden = true;
    anchor = tip = touchLink = null;
  }
  function place() {
    if (!tip) return;
    const rect = anchor.getBoundingClientRect();
    const w = document.documentElement.clientWidth, h = innerHeight;
    const box = tip.getBoundingClientRect();
    tip.style.left = `${Math.max(8, Math.min(rect.left, w - box.width - 8))}px`;
    tip.style.top = `${Math.max(8, Math.min(rect.bottom + box.height + 8 <= h ? rect.bottom + 5 : rect.top - box.height - 5, h - box.height - 8))}px`;
  }
  function show(mark) {
    clearTimeout(hideTimer);
    if (mark !== anchor) {
      close(); anchor = mark; tip = document.getElementById(mark.getAttribute('aria-describedby'));
      tip.hidden = false;
    }
    place();
  }
  const marker = el => el instanceof Element ? el.closest('[data-review]') : null;
  document.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return;
    const mark = marker(e.target);
    if (mark) show(mark);
    else if (tip?.contains(e.target)) clearTimeout(hideTimer);
  });
  document.addEventListener('pointerout', e => {
    if (e.pointerType !== 'touch' && tip && (anchor.contains(e.target) || tip.contains(e.target))) {
      clearTimeout(hideTimer); hideTimer = setTimeout(close, 200);
    }
  });
  document.addEventListener('focusin', e => { const mark = marker(e.target); if (mark) show(mark); else close(); });
  document.addEventListener('focusout', e => { if (anchor && anchor.contains(e.target)) close(); });
  document.addEventListener('pointerdown', e => {
    const mark = marker(e.target);
    if (mark && e.pointerType === 'touch') {
      const again = touchLink === mark;
      show(mark); touchLink = again ? null : mark;
    } else if (!mark && !tip?.contains(e.target)) close();
  });
  document.addEventListener('click', e => {
    const mark = marker(e.target);
    if (mark) { if (touchLink === mark && mark.closest('a')) e.preventDefault(); show(mark); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  window.addEventListener('resize', place);
  document.addEventListener('scroll', e => { if (!tip?.contains(e.target)) close(); }, true);
})();
