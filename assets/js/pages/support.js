/* SR 및 고객지원 센터 */
(function () {
  'use strict';
  const LP = window.LP, C = LP.C, S = C.support, esc = LP.esc;

  const typeOf = (id) => S.types.find((t) => t.id === id) || S.types[0];
  const prioOf = (id) => S.priorities.find((p) => p.id === id) || S.priorities[0];
  const STATUS_TONE = { received: 'info', progress: 'warn', done: 'good', withdrawn: '' };
  const statusBadge = (st) => '<span class="badge ' + STATUS_TONE[st] + '">' + (STATUS_TONE[st] ? '<span class="dot"></span>' : '') + esc(S.statuses[st]) + '</span>';

  function nextNo() {
    const today = LP.ymd(Date.now());
    const seq = LP.state.srs.filter((s) => s.no.indexOf('SR-' + today) === 0).length + 1;
    return 'SR-' + today + '-' + LP.pad(seq, 3);
  }

  function openDetail(no, refresh) {
    const sr = LP.state.srs.find((s) => s.no === no);
    if (!sr) return;
    const st = LP.srStatus(sr);
    const t = typeOf(sr.type), p = prioOf(sr.priority);
    const order = ['received', 'assigned', 'progress', 'done'];
    const level = st === 'done' ? 3 : st === 'progress' ? 2 : st === 'received' ? 1 : -1;
    const labels = ['접수', '담당자 배정', '처리 중', '처리 완료'];
    const steps = st === 'withdrawn'
      ? '<div class="badge" style="margin:14px 0 4px">' + icon('x', 12) + '요청이 철회되었습니다</div>'
      : '<div class="steps">' + order.map((o, i) => '<div class="s ' + (i <= level ? 'on' : '') + '"><div class="b">' + icon('check', 11) + '</div>' + labels[i] + '</div>').join('') + '</div>';

    const actions = [{ label: '닫기', variant: 'secondary' }];
    if (st !== 'done' && st !== 'withdrawn') {
      actions.unshift({
        label: '요청 철회', variant: 'ghost',
        onClick: (close) => {
          const blocked = S.withdrawBlocked[sr.type];
          if (blocked) { LP.toast(blocked, { tone: 'accent' }); return false; }
          close();
          setTimeout(async () => {
            const ok = await LP.confirm({ title: '요청을 철회할까요?', body: esc(sr.no) + ' 요청이 철회 처리됩니다.', confirmLabel: '철회', danger: true });
            if (!ok) return;
            LP.update((s) => { const x = s.srs.find((y) => y.no === sr.no); x.status = 'withdrawn'; LP.log('x', sr.no + ' 요청을 철회했습니다.'); });
            refresh();
            LP.toast('요청이 철회되었습니다.', {});
          }, 220);
          return false;
        },
      });
      actions.push({
        label: '처리 완료', variant: 'primary', icon: 'check',
        onClick: () => {
          if (!LP.state.devMode) { LP.toast(S.completeBlocked, { tone: 'warn', icon: 'lock' }); return false; }
          LP.update((s) => { const x = s.srs.find((y) => y.no === sr.no); x.status = 'done'; x.doneAt = Date.now(); LP.log('circleCheck', sr.no + ' 요청이 처리 완료되었습니다. (담당자 권한)'); });
          refresh();
          LP.toast('담당자 권한으로 처리 완료했습니다.', { tone: 'good' });
        },
      });
    }

    LP.modal({
      title: sr.title,
      wide: true,
      body:
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="mono faint" style="font-size:12px">' + esc(sr.no) + '</span>' + statusBadge(st) + '<span class="prio-tag ' + sr.priority + '">' + esc(p.label) + '</span></div>' +
        steps +
        '<dl class="detail-grid" style="margin-top:18px">' +
          '<dt>요청 유형</dt><dd>' + esc(t.label) + '</dd>' +
          '<dt>우선순위</dt><dd>' + esc(p.label) + (p.hint ? ' <span class="faint">(' + esc(p.hint) + ')</span>' : '') + '</dd>' +
          '<dt>요청자</dt><dd>' + esc(C.people.boyfriend) + '</dd>' +
          '<dt>담당자</dt><dd style="display:flex;align-items:center;gap:8px"><span class="avatar sm gf">' + esc(LP.initial(S.assignee)) + '</span>' + esc(S.assignee) + ' <span class="faint">(자동 배정)</span></dd>' +
          '<dt>등록 일시</dt><dd class="tnum">' + esc(LP.fmtDate(sr.at, true)) + '</dd>' +
          '<dt>예상 처리</dt><dd style="color:var(--text)">' + esc(S.eta[sr.type][sr.priority]) + '</dd>' +
          (sr.doneAt ? '<dt>처리 완료</dt><dd class="tnum">' + esc(LP.fmtDate(sr.doneAt, true)) + '</dd>' : '') +
        '</dl>' +
        (sr.body ? '<div class="user-body">' + esc(sr.body) + '</div>' : '') +
        (st !== 'withdrawn'
          ? '<div class="reply"><span class="avatar sm gf">' + esc(LP.initial(S.assignee)) + '</span><div><div class="who">' + esc(S.assignee) + ' · 담당자 회신</div><div class="bubble">' + esc(S.replies[sr.type]) + '</div></div></div>'
          : ''),
      actions: actions,
    });
  }

  function render(el) {
    const prefill = LP.srPrefill || null;
    LP.srPrefill = null;
    const form = { type: (prefill && prefill.type) || 'date', priority: (prefill && prefill.priority) || 'normal' };
    let filter = 'all';
    let lastNew = null;

    el.innerHTML =
      '<div class="page-head"><div><div class="eyebrow">Service Request · Help Desk</div><h1>' + esc(S.title) + '</h1><p>' + esc(S.desc) + '</p></div>' +
        '<span class="badge good"><span class="dot pulse"></span>담당자 온라인</span></div>' +
      '<div class="support-grid">' +
        '<section class="card"><div class="card-head"><div><div class="card-title">' + icon('plus', 16) + '새 요청 등록</div><div class="card-desc">담당자: ' + esc(S.assignee) + ' (고정 배정)</div></div></div>' +
          '<form class="sr-form" id="sr-form" novalidate>' +
            '<div class="field"><span class="label">요청 유형</span><div class="type-grid" role="radiogroup" aria-label="요청 유형">' +
              S.types.map((t) => '<button type="button" class="type-opt" role="radio" data-type="' + t.id + '" aria-checked="false">' + icon(t.icon, 16) + esc(t.label) + '</button>').join('') +
            '</div></div>' +
            '<div class="field"><span class="label">우선순위</span><div class="prio" role="radiogroup" aria-label="우선순위">' +
              S.priorities.map((p) => '<button type="button" class="prio-opt" role="radio" data-p="' + p.id + '" aria-checked="false">' + esc(p.label) + (p.hint ? '<small>' + esc(p.hint) + '</small>' : '<small>&nbsp;</small>') + '</button>').join('') +
            '</div></div>' +
            '<div class="field"><label class="label" for="sr-title">제목 <span class="faint" id="title-count">0/40</span></label><input class="input" id="sr-title" maxlength="40" autocomplete="off" placeholder="' + esc(S.placeholders.title) + '"></div>' +
            '<div class="field"><label class="label" for="sr-body">상세 내용 <span class="faint">선택</span></label><textarea class="textarea" id="sr-body" maxlength="500" placeholder="' + esc(S.placeholders.body) + '"></textarea><div class="counter" id="body-count">0/500</div></div>' +
            '<div class="eta-preview">' + icon('clock', 16) + '<div><small>예상 처리 시간</small><b id="eta"></b></div></div>' +
            '<button type="submit" class="btn btn-primary btn-lg btn-block">' + icon('send', 16) + 'SR 등록</button>' +
          '</form>' +
        '</section>' +
        '<section class="card">' +
          '<div class="sr-stats">' + S.stats.map((s) => '<div><small>' + esc(s.label) + '</small><b class="tnum">' + esc(s.value) + '</b><br><span>' + esc(s.sub) + '</span></div>').join('') + '</div>' +
          '<div class="card-head"><div class="card-title">' + icon('inbox', 16) + '내 요청 <span class="faint tnum" id="sr-count"></span></div>' +
            '<div class="segmented" role="group" aria-label="상태 필터"><button type="button" data-f="all" aria-pressed="true">전체</button><button type="button" data-f="open" aria-pressed="false">진행 중</button><button type="button" data-f="closed" aria-pressed="false">종료</button></div></div>' +
          '<div id="sr-list"></div>' +
        '</section>' +
      '</div>';

    const $ = (s) => LP.$(s, el);
    const titleEl = $('#sr-title'), bodyEl = $('#sr-body');

    function syncForm() {
      LP.$$('[data-type]', el).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.type === form.type)));
      LP.$$('[data-p]', el).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.p === form.priority)));
      $('#eta').textContent = S.eta[form.type][form.priority];
      $('#title-count').textContent = titleEl.value.length + '/40';
      $('#body-count').textContent = bodyEl.value.length + '/500';
    }
    function renderList() {
      const all = LP.state.srs.slice().sort((a, b) => b.at - a.at);
      const list = all.filter((s) => {
        const st = LP.srStatus(s);
        if (filter === 'open') return st === 'received' || st === 'progress';
        if (filter === 'closed') return st === 'done' || st === 'withdrawn';
        return true;
      });
      $('#sr-count').textContent = all.length ? '· ' + all.length + '건' : '';
      $('#sr-list').innerHTML = list.length
        ? list.map((s) => {
            const t = typeOf(s.type), p = prioOf(s.priority);
            return '<button type="button" class="sr-row' + (s.no === lastNew ? ' new' : '') + '" data-sr="' + esc(s.no) + '">' +
              '<span class="li-ico sr-ico" style="width:32px;height:32px;border-radius:9px;display:grid;place-items:center;background:var(--surface-2);border:1px solid var(--border);color:var(--text-2)">' + icon(t.icon, 15) + '</span>' +
              '<div style="min-width:0"><div class="sr-title">' + esc(s.title) + '</div><div class="sr-sub"><span class="sr-no">' + esc(s.no) + '</span><span class="prio-tag ' + s.priority + '">' + esc(p.label) + '</span><span>' + esc(LP.relTime(s.at)) + '</span></div></div>' +
              statusBadge(LP.srStatus(s)) + '</button>';
          }).join('')
        : '<div class="empty">' + icon('inbox', 24) + (all.length ? '해당 상태의 요청이 없습니다.' : '등록된 요청이 없습니다.<br>보고 싶을 땐 언제든 SR을 등록하세요.') + '</div>';
      lastNew = null;
    }

    if (prefill) { titleEl.value = prefill.title || ''; bodyEl.value = prefill.body || ''; }
    syncForm();
    renderList();

    LP.$$('[data-type]', el).forEach((b) => b.addEventListener('click', () => { form.type = b.dataset.type; syncForm(); }));
    LP.$$('[data-p]', el).forEach((b) => b.addEventListener('click', () => {
      form.priority = b.dataset.p; syncForm();
      if (form.priority === 'critical') { LP.haptic(15); LP.toast('매우 긴급: 담당자 호출 우선순위가 최상위로 지정됩니다.', { tone: 'accent' }); }
    }));
    titleEl.addEventListener('input', () => { titleEl.classList.remove('invalid'); syncForm(); });
    bodyEl.addEventListener('input', syncForm);
    LP.$$('[data-f]', el).forEach((b) => b.addEventListener('click', () => {
      filter = b.dataset.f;
      LP.$$('[data-f]', el).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      renderList();
    }));
    $('#sr-list').addEventListener('click', (e) => {
      const r = e.target.closest('[data-sr]');
      if (r) openDetail(r.dataset.sr, renderList);
    });

    $('#sr-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = titleEl.value.trim();
      if (title.length < 2) {
        titleEl.classList.add('invalid');
        titleEl.focus();
        LP.toast('제목을 2자 이상 입력해 주세요.', { tone: 'warn' });
        return;
      }
      const sr = { no: nextNo(), type: form.type, priority: form.priority, title: title, body: bodyEl.value.trim(), at: Date.now(), status: 'received' };
      LP.update((s) => {
        s.srs.push(sr);
        LP.log('lifeBuoy', sr.no + ' \'' + sr.title + '\' 요청이 접수되어 ' + S.assignee + ' 님에게 배정되었습니다.');
      });
      lastNew = sr.no;
      titleEl.value = ''; bodyEl.value = '';
      filter = 'all';
      LP.$$('[data-f]', el).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.f === 'all')));
      syncForm();
      renderList();
      if (document.activeElement) document.activeElement.blur();
      LP.haptic(20);
      LP.toast(sr.no + ' 접수 완료 · 담당자: ' + S.assignee, { tone: 'good' });
      setTimeout(() => openDetail(sr.no, renderList), 350);
    });

    // 상태 자동 갱신 (접수 → 처리 중)
    const iv = setInterval(renderList, 5000);
    return () => clearInterval(iv);
  }

  LP.pages.support = { title: 'SR 및 고객지원', icon: 'lifeBuoy', render: render };
})();
