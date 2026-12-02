((opts) => {
  const o = Object.assign({ maxIcons: 60, maxNav: 40 }, opts);
  const cs = (el) => getComputedStyle(el);
  const visible = (el) => { const r = el.getBoundingClientRect(); const s = cs(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  const all = [...document.querySelectorAll('body *')].filter(visible);

  const count = (pick) => {
    const m = new Map();
    all.forEach((el) => { const v = pick(el); if (v) m.set(v, (m.get(v) || 0) + 1); });
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };
  const isColor = (v) => v && v !== 'rgba(0, 0, 0, 0)' && v !== 'transparent';

  const sidebar = all.find((el) => {
    const r = el.getBoundingClientRect();
    return (el.matches('aside, nav, [class*="side" i], [class*="Side"]')) && r.left <= 4 && r.height >= innerHeight * 0.6 && r.width >= 48 && r.width <= 420;
  });
  const header = all.find((el) => {
    const r = el.getBoundingClientRect();
    return (el.matches('header, [class*="header" i], [role="banner"]')) && r.top <= 4 && r.width >= innerWidth * 0.4 && r.height >= 32 && r.height <= 120;
  });
  const navRoot = sidebar || document.querySelector('nav') || document.body;
  const nav = [...navRoot.querySelectorAll('a, button, [role="menuitem"], [role="tab"], li')]
    .filter(visible)
    .map((el) => ({ text: (el.innerText || '').split('\n').map((t) => t.trim()).sort((x, y) => y.length - x.length)[0] || '', current: el.matches('[aria-current], [aria-selected="true"], .active, .selected, .is-active') }))
    .filter((n, i, a) => n.text && n.text.length <= 30 && a.findIndex((m) => m.text === n.text) === i)
    .slice(0, o.maxNav);

  const sample = (sel) => {
    const el = [...document.querySelectorAll(sel)].find(visible);
    if (!el) return null;
    const s = cs(el);
    return {
      tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 120), text: (el.innerText || '').trim().slice(0, 40),
      color: s.color, bg: s.backgroundColor, border: s.border, radius: s.borderRadius, font: `${s.fontWeight} ${s.fontSize}/${s.lineHeight}`,
      padding: s.padding, height: Math.round(el.getBoundingClientRect().height), shadow: s.boxShadow === 'none' ? null : s.boxShadow,
    };
  };

  const icons = [];
  const seen = new Set();
  document.querySelectorAll('svg').forEach((svg) => {
    if (icons.length >= o.maxIcons || !visible(svg)) return;
    const r = svg.getBoundingClientRect();
    if (r.width > 48 || r.height > 48) return;
    const paths = [...svg.querySelectorAll('path')].map((p) => p.getAttribute('d')).filter(Boolean);
    const key = paths.join('|');
    if (!paths.length || seen.has(key)) return;
    seen.add(key);
    const near = svg.closest('a, button, [aria-label], [title]');
    icons.push({
      name: (svg.getAttribute('aria-label') || (near && (near.getAttribute('aria-label') || near.getAttribute('title') || (near.innerText || '').trim().split('\n')[0])) || '').slice(0, 30),
      viewBox: svg.getAttribute('viewBox'), paths, evenodd: [...svg.querySelectorAll('[fill-rule="evenodd"]')].length > 0,
    });
  });

  const body = cs(document.body);
  return JSON.stringify({
    url: location.pathname, viewport: { w: innerWidth, h: innerHeight },
    font: { family: body.fontFamily, size: body.fontSize, color: body.color },
    colors: {
      text: count((el) => cs(el).color).slice(0, 8),
      background: count((el) => (isColor(cs(el).backgroundColor) ? cs(el).backgroundColor : null)).slice(0, 10),
      border: count((el) => (parseFloat(cs(el).borderTopWidth) > 0 ? cs(el).borderTopColor : null)).slice(0, 6),
    },
    fontSizes: count((el) => cs(el).fontSize).slice(0, 8),
    radii: count((el) => (cs(el).borderRadius !== '0px' ? cs(el).borderRadius : null)).slice(0, 6),
    frame: { sidebar: box(sidebar), header: box(header), sidebarBg: sidebar && cs(sidebar).backgroundColor, headerBg: header && cs(header).backgroundColor },
    nav,
    components: {
      primaryButton: sample('button[class*="primary" i], .btn-primary, button[type="submit"]'),
      button: sample('button'),
      input: sample('input[type="text"], input:not([type]), textarea'),
      tag: sample('[class*="tag" i], [class*="badge" i], [class*="chip" i]'),
      card: sample('[class*="card" i]'),
      avatar: sample('[class*="avatar" i]'),
    },
    icons,
  });
})({});
