/* 릴리즈 노트 */
(function () {
  'use strict';
  const LP = window.LP, C = LP.C, esc = LP.esc;
  const SECTION_ICON = { added: 'plus', improved: 'sparkles', known: 'alert' };

  function render(el) {
    el.innerHTML =
      '<div class="page-head"><div><div class="eyebrow">Changelog</div><h1>릴리즈 노트</h1><p>' + esc(C.service.name) + '의 업데이트 내역과 알려진 이슈를 안내합니다.</p></div>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="subscribe">' + icon('bell', 15) + '업데이트 구독</button></div>' +
      C.releases.map((r) =>
        '<div class="release">' +
          '<aside class="release-side"><div class="ver">' + esc(r.version) + '</div><div class="date tnum">' + esc(r.date) + '</div>' +
            (r.tag ? '<span class="badge good" style="margin-top:10px">' + esc(r.tag) + '</span>' : '') + '</aside>' +
          '<div style="min-width:0" class="grid">' +
            '<article class="card release-body">' +
              '<div class="eyebrow">Release</div><h2>' + esc(r.name) + '</h2>' +
              r.sections.map((s) =>
                '<section class="rel-section ' + s.type + '"><h4>' + icon(SECTION_ICON[s.type] || 'info', 14) + esc(s.title) + '</h4><ul>' +
                s.items.map((it) => '<li>' + icon(s.type === 'known' ? 'alert' : 'check', 15) + '<span>' + esc(it) + '</span></li>').join('') + '</ul>' +
                (s.note ? '<div class="wontfix">' + icon('info', 15) + '<span>' + esc(s.note) + '</span></div>' : '') +
                '</section>'
              ).join('') +
            '</article>' +
            (r.commits
              ? '<section class="card"><div class="card-head"><div class="card-title">' + icon('gitCommit', 16) + '포함된 커밋</div><span class="faint mono" style="font-size:12px">main · ' + r.commits.length + ' commits</span></div>' +
                '<div class="list commit-list">' + r.commits.map((c) =>
                  '<button type="button" class="list-item" data-commit="' + esc(c[0]) + '"><span class="commit-hash">' + esc(c[0]) + '</span><span class="li-body" style="color:var(--text-2)">' + esc(c[1]) + '</span><span class="li-right">' + icon('copy', 14) + '</span></button>'
                ).join('') + '</div></section>'
              : '') +
          '</div>' +
        '</div>'
      ).join('') +
      '<div class="release" style="margin-top:28px">' +
        '<aside class="release-side"><div class="ver">Next</div><div class="date">Unreleased</div></aside>' +
        '<section class="card"><div class="card-head"><div class="card-title">' + icon('calendar', 16) + '로드맵</div><span class="faint" style="font-size:12.5px">일정: 함께 협의</span></div>' +
          '<div>' + C.roadmap.map((x) => '<div class="roadmap-item"><span>' + esc(x.title) + '</span><span class="badge">' + esc(x.status) + '</span></div>').join('') + '</div>' +
        '</section>' +
      '</div>';

    LP.$('#subscribe', el).addEventListener('click', () => LP.toast('이미 평생 구독 중입니다. 해지 버튼은 제공되지 않습니다.', { tone: 'accent', icon: 'bell' }));
    LP.$$('[data-commit]', el).forEach((b) =>
      b.addEventListener('click', async () => {
        const hash = b.dataset.commit;
        try { await navigator.clipboard.writeText(hash); LP.toast('커밋 해시 ' + hash + ' 복사됨', { tone: 'good', icon: 'copy' }); }
        catch (e) { LP.toast('커밋 ' + hash + ' · 작성자 ' + C.people.girlfriend, { icon: 'gitCommit' }); }
      })
    );
  }

  LP.pages.releases = { title: '릴리즈 노트', icon: 'tag', render: render };
})();
