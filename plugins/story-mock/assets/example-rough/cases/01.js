(() => {
  const MOCK = window.MOCK;
  const { esc, enter, hint, mount, frames } = MOCK.util;
  const W = MOCK.kit.wire;
  const $ = (id) => document.getElementById(id);

  const NAME = '月末締めチェックリスト.html';
  const Q = '担当で絞り込めるようにして。';
  const A = ['担当で絞り込むタブを足す変更案です。', '適用すると、開いているチェックリストが新しい内容になります。'];
  const PH = 'メッセージを入力';

  const END = 5;
  const PEOPLE = { tanaka: { name: '田中', role: 'PM' } };
  const STEPS = [
    { at: 1, label: '一覧から開く', who: 'tanaka', think: 'チェックリストはドライブにある。開けばそのまま動くはず。' },
    { at: 2, label: '開いたまま頼む', who: 'tanaka', think: '開いている HTML のことだと伝わるので、説明しなくていい。' },
    { at: 5, label: '直った HTML', who: 'tanaka', think: '頼んだ直しが、開いている画面にそのまま反映された。' },
  ];

  mount('r1', W.screen({
    nav: ['タスクボード', 'ドライブ', 'ノート', '設定'], active: 'ドライブ', title: 'ドライブ',
    body: `
      <div class="w-card" id="r1list"><h2>ファイル</h2>
        <div class="w-row"><span>請求書の一括ダウンロード 機能仕様</span><span class="sp"></span><span class="w-tag">ノート</span></div>
        <div class="w-row" id="r1row"><span>${NAME}</span><span class="sp"></span><span class="w-tag">HTML</span></div>
      </div>
      <div class="w-card" id="r1file" hidden><h2>${NAME}</h2><div class="w-frame" id="r1fw"><iframe id="r1f" sandbox="allow-scripts" title="${NAME}"></iframe></div></div>`,
    extra: `<button class="w-btn primary" id="r1open" style="position:absolute;right:24px;bottom:24px" hidden>AI と話す</button>${W.win({ id: 'r1win', title: 'AI アシスタント', bodyId: 'r1msgs', inputId: 'r1ed', sendId: 'r1send' })}`,
  }), 'w');
  const setFrame = frames('checklist');
  const proposal = (state) => `<div class="w-card" id="r1card"><h2>変更案 1 件 <span class="w-tag ${state === 'applied' ? 'ok' : 'warn'}">${state === 'applied' ? '適用済み' : '承認待ち'}</span></h2><p>ファイル「${NAME}」に担当で絞り込むタブを追加</p>${state === 'applied' ? '' : '<button class="w-btn primary sm" id="r1apply">1 件を適用</button>'}</div>`;

  const paint = (n) => {
    $('r1list').hidden = n >= 2; $('r1file').hidden = n < 2;
    $('r1open').hidden = n !== 2; $('r1win').hidden = n < 3;
    setFrame($('r1f'), n >= 5 ? 2 : 1); $('r1fw').classList.remove('flash');
    C.F.setEd($('r1ed'), n === 3 ? esc(Q) : '', PH, n === 3);
    $('r1msgs').innerHTML = n >= 4 ? `<div class="w-msg me">${esc(Q)}</div><div class="w-msg">${A.map((p) => `<p>${esc(p)}</p>`).join('')}</div>${proposal(n >= 5 ? 'applied' : 'proposed')}` : '';
    return n === 1 ? 'r1row' : n === 2 ? 'r1open' : n === 3 ? 'r1send' : n === 4 ? 'r1apply' : null;
  };

  const play = async (n, t, F) => {
    if (n === 2) { enter($('r1file')); }
    else if (n === 3) { hint(null); enter($('r1win')); F.setEd($('r1ed'), '', PH); await F.wait(500, t); await F.type($('r1ed'), Q, t); hint('r1send'); }
    else if (n === 4) {
      hint(null); $('r1msgs').innerHTML = `<div class="w-msg me">${esc(Q)}</div><div class="w-msg" id="r1a"></div>`; await F.wait(900, t);
      await F.stream($('r1a'), A, t); $('r1msgs').insertAdjacentHTML('beforeend', proposal('proposed')); enter($('r1card')); hint('r1apply');
    } else if (n === 5) { setFrame($('r1f'), 1); await F.wait(900, t); $('r1win').hidden = true; setFrame($('r1f'), 2); await F.wait(300, t); $('r1fw').classList.add('flash'); }
  };

  const C = MOCK.defineCase({ n: 1, title: '開いている HTML を直す', root: 'r1', end: END, steps: STEPS, people: PEOPLE, paint, play });

  $('r1').addEventListener('click', (e) => {
    if (e.target.closest('#r1row')) C.on(1);
    else if (e.target.closest('#r1open')) C.on(2);
    else if (e.target.closest('#r1send')) C.on(3);
    else if (e.target.closest('#r1apply')) C.on(4);
  });
})();
