/* 개발자 모드 (이스터에그) — 숨겨진 시스템 로그 + 테스트 도구 */
(function () {
  'use strict';
  const LP = window.LP, C = LP.C, esc = LP.esc;

  const COMMANDS = {
    help: () => ['사용 가능한 명령: boyfriend.isCute(), love --version, whoami, status, date, clear, exit'],
    'boyfriend.isCute()': () => ['true'],
    'boyfriend.iscute()': () => ['true  // 대소문자 상관없이 true'],
    'love --version': () => [C.service.name + ' ' + C.service.version + ' (build: forever)'],
    whoami: () => [C.people.boyfriend + ' (지정 남자친구, 회원번호 ' + C.service.memberNo + ')'],
    status: () => ['service: OK · affection: 100% (overflow) · members: 1/1'],
    date: () => ['다음 데이트: 일정 협의 중 → SR 센터에 등록해 주세요'],
    'sudo rm -rf love': () => ['Permission denied: 이별 모듈은 설치되어 있지 않습니다.'],
  };

  function stateSnapshot() {
    const s = JSON.parse(JSON.stringify(LP.state));
    if (s.signature && s.signature.dataUrl) s.signature.dataUrl = s.signature.dataUrl.slice(0, 32) + '…(' + Math.round(s.signature.dataUrl.length / 1024) + 'KB)';
    return JSON.stringify(s, null, 2);
  }
  function storageSize() {
    try { return ((localStorage.getItem(LP.storageKey) || '').length / 1024).toFixed(1) + ' KB'; } catch (e) { return '사용 불가'; }
  }

  function render(el) {
    el.innerHTML =
      '<div class="page-head"><div><div class="eyebrow">Developer Mode</div><h1>개발자 콘솔</h1><p>운영자 ' + esc(C.people.girlfriend) + ' 님의 숨겨진 시스템 로그입니다. 원래는 회원님께 보이면 안 되는 화면입니다.</p></div>' +
        '<span class="badge warn">' + icon('terminal', 12) + 'DEV MODE</span></div>' +
      '<section class="term">' +
        '<div class="term-head"><span class="lights"><i></i><i></i><i></i></span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">seeun@love-portal: ~/logs — tail -f girlfriend.log</span>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="pause" style="height:26px">일시정지</button></div>' +
        '<div class="term-body" id="term" aria-live="off"></div>' +
        '<form id="repl" style="display:flex;align-items:center;gap:8px;padding:10px 14px;border-top:1px solid var(--border);background:#0b0e15">' +
          '<span style="color:var(--accent)">❯</span><input id="cmd" class="mono" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="help 를 입력해 보세요" style="flex:1;background:none;border:0;color:var(--text);font-size:16px;min-width:0" aria-label="명령 입력"></form>' +
      '</section>' +
      '<div class="dash-grid">' +
        '<section class="card"><div class="card-head"><div><div class="card-title">' + icon('sliders', 16) + '테스트 도구</div><div class="card-desc">이 기기의 브라우저에 저장된 데이터만 초기화됩니다.</div></div></div>' +
          '<div class="dev-actions">' +
            '<button type="button" class="btn btn-secondary" data-reset="signature">' + icon('pen', 15) + '서명 초기화</button>' +
            '<button type="button" class="btn btn-secondary" data-reset="couponUses">' + icon('ticket', 15) + '쿠폰 사용 내역 초기화</button>' +
            '<button type="button" class="btn btn-secondary" data-reset="srs">' + icon('lifeBuoy', 15) + 'SR 내역 초기화</button>' +
            '<button type="button" class="btn btn-secondary" data-reset="activity">' + icon('activity', 15) + '활동 로그 초기화</button>' +
            '<button type="button" class="btn btn-secondary" data-reset="readNotices,notifRead">' + icon('bell', 15) + '공지·알림 읽음 초기화</button>' +
            '<button type="button" class="btn btn-secondary" id="replay-login">' + icon('shieldCheck', 15) + '로그인 화면 다시 보기</button>' +
            '<button type="button" class="btn btn-secondary" id="dev-off">' + icon('x', 15) + '개발자 모드 끄기</button>' +
            '<button type="button" class="btn btn-danger" id="reset-all">' + icon('trash', 15) + '모든 상태 초기화</button>' +
          '</div></section>' +
        '<section class="card"><div class="card-head"><div><div class="card-title">' + icon('database', 16) + '상태 인스펙터</div><div class="card-desc">localStorage · <span class="mono">' + esc(LP.storageKey) + '</span> · <span id="size"></span></div></div>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="refresh-state">' + icon('refresh', 14) + '새로고침</button></div>' +
          '<pre class="state-json" id="state"></pre></section>' +
      '</div>';

    const term = LP.$('#term', el);
    const ts = () => { const d = new Date(); return LP.pad(d.getHours()) + ':' + LP.pad(d.getMinutes()) + ':' + LP.pad(d.getSeconds()); };
    const print = (lv, msg) => {
      const line = document.createElement('div');
      line.className = 'log-line';
      line.innerHTML = '<span class="ts">' + ts() + '</span><span class="lv ' + lv + '">' + lv + '</span><span class="msg">' + esc(msg) + '</span>';
      const cur = term.querySelector('.cursor-line');
      term.insertBefore(line, cur);
      while (term.children.length > 200) term.removeChild(term.firstChild);
      term.scrollTop = term.scrollHeight;
    };
    term.innerHTML = '<div class="cursor-line"><span class="cursor"></span></div>';
    print('INFO', 'developer mode enabled by logo tap x5');
    print('INFO', 'attaching to girlfriend.log …');

    let i = 0, paused = false;
    const tick = () => {
      if (paused) return;
      const l = C.devLogs[i % C.devLogs.length];
      print(l[0], l[1]);
      i++;
    };
    tick();
    const iv = setInterval(tick, 1400);
    const pauseBtn = LP.$('#pause', el);
    pauseBtn.addEventListener('click', () => { paused = !paused; pauseBtn.textContent = paused ? '재개' : '일시정지'; });

    LP.$('#repl', el).addEventListener('submit', (e) => {
      e.preventDefault();
      const input = LP.$('#cmd', el);
      const cmd = input.value.trim();
      input.value = '';
      if (!cmd) return;
      print('DEBUG', '❯ ' + cmd);
      if (cmd === 'clear') { term.innerHTML = '<div class="cursor-line"><span class="cursor"></span></div>'; return; }
      if (cmd === 'exit') { LP.go('dashboard'); return; }
      const fn = COMMANDS[cmd] || COMMANDS[cmd.toLowerCase()];
      (fn ? fn() : ['command not found: ' + cmd + '  (그래도 boyfriend.isCute() → true)']).forEach((m) => print('INFO', m));
    });

    const showState = () => { LP.$('#state', el).textContent = stateSnapshot(); LP.$('#size', el).textContent = storageSize(); };
    showState();
    const unsub = LP.subscribe(showState);
    LP.$('#refresh-state', el).addEventListener('click', () => { showState(); LP.toast('상태를 다시 불러왔습니다.', { icon: 'refresh' }); });

    LP.$$('[data-reset]', el).forEach((b) =>
      b.addEventListener('click', async () => {
        const keys = b.dataset.reset.split(',');
        const ok = await LP.confirm({ title: b.textContent.trim() + '할까요?', body: '이 작업은 되돌릴 수 없습니다.', confirmLabel: '초기화', danger: true });
        if (!ok) return;
        LP.resetState(keys);
        LP.refreshBadges();
        print('WARN', 'state.' + keys.join(', state.') + ' reset');
        LP.toast('초기화했습니다.', { tone: 'good' });
      })
    );
    LP.$('#replay-login', el).addEventListener('click', () => LP.logout(false));
    LP.$('#dev-off', el).addEventListener('click', () => {
      LP.update((s) => { s.devMode = false; });
      LP.renderShell();
      LP.go('dashboard');
      LP.toast('개발자 모드를 껐습니다. 로고를 5번 누르면 다시 켤 수 있어요.', {});
    });
    LP.$('#reset-all', el).addEventListener('click', LP.resetAll);

    return () => { clearInterval(iv); unsub(); };
  }

  LP.pages.developer = { title: '개발자 콘솔', icon: 'terminal', render: render };
})();
