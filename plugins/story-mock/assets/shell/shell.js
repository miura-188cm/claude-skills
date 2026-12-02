(() => {
  const MOCK = window.MOCK;
  const $ = (id) => document.getElementById(id);
  const ids = Object.keys(MOCK.cases).map(Number).sort((a, b) => a - b);
  let active = 0;
  const ctl = () => MOCK.cases[active];

  $('cases').insertAdjacentHTML('beforeend', ids.map((id, i) => `<button class="case" data-case="${id}"><span class="n">${i + 1}</span>${MOCK.cases[id].title}</button>`).join(''));

  MOCK.persona = ({ name, role, tone, think, key }) => {
    $('who').className = tone || '';
    $('pName').textContent = name; $('pRole').textContent = role;
    if ($('think').dataset.n !== key) { $('think').dataset.n = key; $('think').innerHTML = think; $('think').classList.remove('pop'); void $('think').offsetWidth; $('think').classList.add('pop'); }
  };
  MOCK.mark = (n) => {
    const c = ctl(); const vi = c.vis.filter((v) => v <= n).length - 1;
    document.querySelectorAll('#stepList li').forEach((li, i) => { li.classList.toggle('on', i === vi); li.classList.toggle('done', i < vi); if (i === vi) li.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); });
    $('prev').disabled = n === 1; $('next').disabled = n === c.end;
  };
  const prevOf = (n) => Math.max(...ctl().vis.filter((v) => v < n), 1);
  const nextOf = (n) => Math.min(...ctl().vis.filter((v) => v > n), ctl().end);
  const show = (c, n, animate) => {
    if (!MOCK.cases[c]) return;
    if (active) { ctl().stop(); if (active !== c) ctl().roots.forEach((id) => { $(id).hidden = true; }); }
    active = c;
    document.querySelectorAll('#cases .case').forEach((b) => b.classList.toggle('on', +b.dataset.case === c));
    $('stepList').innerHTML = ctl().steps.map((s, i) => `<li><button class="st" data-go="${ctl().vis[i]}"><span class="n">${i + 1}</span>${s}</button></li>`).join('');
    $(ctl().roots[0]).hidden = false;
    ctl().go(n, animate);
  };
  $('cases').addEventListener('click', (e) => { const b = e.target.closest('[data-case]'); if (b && +b.dataset.case !== active) show(+b.dataset.case, 1, true); });
  $('stepList').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) ctl().go(+b.dataset.go); });
  $('prev').addEventListener('click', () => ctl().go(prevOf(ctl().step())));
  $('next').addEventListener('click', () => ctl().go(nextOf(ctl().step())));
  addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input, textarea, [contenteditable=true]')) return;
    const s = ctl().step();
    if (e.key === 'ArrowRight' && s < ctl().end) ctl().go(nextOf(s));
    if (e.key === 'ArrowLeft' && s > 1) ctl().go(prevOf(s));
  });

  const fit = () => {
    const st = $('stage').getBoundingClientRect();
    const s = Math.min((st.width - 32) / 1440, (st.height - 32) / 900);
    $('wrap').style.transform = `translate(${Math.min(16, (st.width - 1440 * s) / 2)}px, ${(st.height - 900 * s) / 2}px) scale(${s})`;
  };

  const tip = document.createElement('div'); tip.id = 'tip'; tip.hidden = true; document.body.appendChild(tip);
  let changedAt = performance.now();
  new MutationObserver(() => { changedAt = performance.now(); }).observe($('wrap'), { subtree: true, childList: true, attributes: true, characterData: true });
  const visibleRect = (el) => {
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return null;
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return top && el.contains(top) ? r : null;
  };
  const placeTip = () => {
    requestAnimationFrame(placeTip);
    const h = document.querySelector('.hint');
    const settled = !h && performance.now() - changedAt > 2600 && !$('next').disabled;
    const el = h || (settled ? $('next') : null);
    const r = el && visibleRect(el);
    if (!r) { tip.hidden = true; return; }
    const label = h ? '次はここをクリック' : '次へ';
    if (tip.textContent !== label) tip.textContent = label;
    tip.hidden = false;
    const w = tip.offsetWidth; const hh = tip.offsetHeight; const cx = r.left + r.width / 2;
    const up = r.top - hh - 12 >= 4;
    const left = Math.max(8, Math.min(innerWidth - w - 8, cx - w / 2));
    tip.className = up ? 'up' : 'down';
    tip.style.left = left + 'px'; tip.style.top = (up ? r.top - hh - 12 : r.bottom + 12) + 'px';
    tip.style.setProperty('--ax', Math.max(12, Math.min(w - 12, cx - left)) + 'px');
  };
  placeTip();

  addEventListener('resize', fit); fit();
  const m = location.hash.slice(1).match(/^(?:(\d+)-)?(\d+)$/);
  const c0 = m && MOCK.cases[+m[1]] ? +m[1] : ids[0];
  const n0 = m ? +m[2] : 0;
  ids.forEach((k) => { if (k !== c0) MOCK.cases[k].roots.forEach((id) => { $(id).hidden = true; }); });
  show(c0, n0 >= 1 && n0 <= MOCK.cases[c0].end ? n0 : 1, !m);
})();
