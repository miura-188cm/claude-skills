(() => {
  const MOCK = window.MOCK;
  const screen = ({ org, nav, active, title, actions = '', body, extra = '' }) => { const P = MOCK.kit.product || {}; org = org || P.org || 'sample-inc'; nav = nav || P.nav || []; return `${nav.length ? `<aside class="w-side"><div class="org">${org}</div>${nav.map((n) => `<div class="w-nav${n === active ? ' on' : ''}">${n}</div>`).join('')}</aside>` : ''}<div class="w-main"><div class="w-top"><h1>${title}</h1>${actions}</div><div class="w-body">${body}</div>${extra}</div>`; };
  const lines = (n = 3) => Array.from({ length: n }, (_, i) => `<div class="w-line${i === n - 1 ? ' s' : i % 2 ? ' m' : ''}"></div>`).join('');
  const win = ({ id, title, bodyId, inputId, sendId, sendLabel = '送信' }) => `<div class="w-win" id="${id}" hidden><div class="h">${title}</div><div class="b" id="${bodyId}"></div><div class="f"><div class="w-input ph" id="${inputId}"></div><button class="w-btn primary" id="${sendId}">${sendLabel}</button></div></div>`;
  MOCK.kit.wire = { screen, lines, win };
})();
