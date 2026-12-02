(() => {
  const $ = (id) => document.getElementById(id);
  const MOCK = window.MOCK = { cases: {}, kit: {}, util: {} };

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const enter = (el) => { el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); };
  const hint = (target) => {
    document.querySelectorAll('.hint').forEach((b) => b.classList.remove('hint'));
    const el = typeof target === 'string' ? $(target) : target;
    if (el) el.classList.add('hint');
  };
  const META_CSP = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">';

  const flow = () => {
    let token = 0;
    const wait = (ms, t) => new Promise((res, rej) => setTimeout(() => (t === token ? res() : rej(new Error('cancel'))), ms));
    const setEd = (el, html, ph, caret) => { if (html) { el.classList.remove('ph'); el.innerHTML = html; el.classList.toggle('caret', !!caret); } else { el.classList.add('ph'); el.classList.remove('caret'); el.textContent = ph; } };
    const type = async (el, text, t, prefix = '') => { for (let i = 1; i <= text.length; i += 1) { setEd(el, prefix + esc(text.slice(0, i)), '', true); await wait('。、?'.includes(text[i - 1]) ? 150 : 26, t); } };
    const stream = async (el, list, t, scroll) => {
      el.classList.add('streaming'); el.innerHTML = '';
      for (const p of list) { const node = document.createElement('p'); el.appendChild(node); for (let i = 2; i <= p.length + 1; i += 2) { node.textContent = p.slice(0, i); if (scroll) scroll(); await wait(16, t); } }
      el.classList.remove('streaming');
    };
    return { bump: () => { token += 1; return token; }, wait, setEd, type, stream };
  };

  const frames = (name) => {
    const src = $(name + '-src').textContent.replace(/<\\\/script>/g, '<' + '/script>').replace('<head>', '<head>' + META_CSP);
    const key = new WeakMap();
    return (iframe, v) => { if (key.get(iframe) === v) return; key.set(iframe, v); iframe.srcdoc = src.replace(/__V__/g, String(v)); };
  };

  const mount = (id, html, className = '') => {
    const root = document.createElement('div');
    root.id = id; root.className = className; root.hidden = true; root.innerHTML = html;
    $('wrap').appendChild(root);
    if (MOCK.util.hydrate) MOCK.util.hydrate(root);
    return root;
  };

  MOCK.defineCase = ({ n: id, title, root, end, steps, people, paint, play, settle }) => {
    const F = flow();
    let step = 0;
    const vis = steps.map((s) => s.at);
    const visOf = (k) => vis.filter((v) => v <= k).length - 1;
    const whoOf = (k) => steps[visOf(k)].who;
    const go = (k, animate = true) => {
      k = Math.max(1, Math.min(end, k));
      const prev = step; step = k; const t = F.bump();
      try { history.replaceState(null, '', `#${id}-${k}`); } catch (e) {}
      const run = () => {
        const s = steps[visOf(k)];
        MOCK.persona({ ...people[s.who], think: s.think, key: `${id}-${visOf(k)}` });
        MOCK.mark(k);
        $('wrap').classList.remove('swap');
        hint(paint(k, people[s.who]) || null);
        if (animate) Promise.resolve(play ? play(k, t, F) : null).catch(() => {});
        else if (settle) settle(k);
      };
      if (animate && prev && whoOf(prev) !== whoOf(k)) { $('wrap').classList.add('swap'); F.wait(300, t).then(run).catch(() => {}); } else run();
    };
    MOCK.cases[id] = { title, steps: steps.map((s) => s.label), vis, end, go, step: () => step, stop: () => { F.bump(); $('wrap').classList.remove('swap'); }, roots: [root] };
    return { F, go, step: () => step, on: (from, to = from + 1) => { if (step === from) go(to); } };
  };

  Object.assign(MOCK.util, { esc, enter, hint, META_CSP, flow, frames, mount });
})();
