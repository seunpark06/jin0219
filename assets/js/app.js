/* =========================================================================
 * LOVE PORTAL — App shell, 라우터, 계정/알림, 이스터에그
 * ========================================================================= */
(function () {
  'use strict';
  const LP = window.LP, C = LP.C, esc = LP.esc;
  const app = document.getElementById('app');

  const NAV = [
    { id: 'dashboard', label: '대시보드', short: '홈', icon: 'dashboard' },
    { id: 'agreement', label: '연애 협약서', short: '협약서', icon: 'fileText' },
    { id: 'benefits', label: '복리후생 센터', short: '복지', icon: 'gift' },
    { id: 'support', label: 'SR · 고객지원', short: 'SR', icon: 'lifeBuoy' },
    { id: 'releases', label: '릴리즈 노트', short: '릴리즈', icon: 'tag' },
  ];
  const DEV = { id: 'developer', label: '개발자 콘솔', icon: 'terminal' };

  let current = null;
  let cleanup = null;
  let shellMounted = false;

  /* ------------------------------------------------------------ router */
  const routeFromHash = () => {
    const r = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
    return LP.pages[r] && r !== 'login' ? r : 'dashboard';
  };
  LP.go = (route) => {
    if (location.hash !== '#/' + route) location.hash = '#/' + route;
    else if (current !== route) renderRoute();
  };

  function renderRoute() {
    if (!LP.state.auth.loggedIn) return renderLogin();
    if (!shellMounted) LP.renderShell();
    let route = routeFromHash();
    if (route === 'developer' && !LP.state.devMode) {
      route = 'dashboard';
      history.replaceState(null, '', '#/dashboard');
    }
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    LP.closeAllModals();
    current = route;
    const page = LP.pages[route];
    const content = LP.$('#content');
    const wrap = document.createElement('div');
    wrap.className = 'page';
    content.innerHTML = '';
    content.appendChild(wrap);
    try {
      const c = page.render(wrap);
      if (typeof c === 'function') cleanup = c;
    } catch (e) {
      console.error(e);
      wrap.innerHTML = '<div class="card"><div class="empty">' + icon('alert', 24) + '화면을 불러오지 못했습니다.<br>대화 후 정상화 예정입니다.</div></div>';
    }
    LP.$$('[data-nav]').forEach((b) => {
      if (b.dataset.nav === route) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    const crumb = LP.$('#crumb');
    if (crumb) crumb.textContent = page.title;
    document.title = page.title + ' · ' + C.service.name;
    window.scrollTo(0, 0);
    LP.refreshBadges();
  }
  window.addEventListener('hashchange', renderRoute);

  /* ------------------------------------------------------------- login */
  function renderLogin() {
    if (cleanup) { try { cleanup(); } catch (e) { /* noop */ } cleanup = null; }
    LP.closeAllModals();
    shellMounted = false;
    current = null;
    document.title = '로그인 · ' + C.service.name;
    document.body.classList.remove('dev-on');
    LP.pages.login.render(app, () => {
      LP.update((s) => {
        s.auth = { loggedIn: true, at: Date.now(), count: (s.auth.count || 0) + 1 };
        LP.log('shieldCheck', '남자친구 전용 간편 로그인으로 접속했습니다.');
      });
      app.classList.add('fade-swap');
      LP.renderShell();
      if (!location.hash || location.hash === '#/' || location.hash === '#') history.replaceState(null, '', '#/dashboard');
      renderRoute();
      setTimeout(() => LP.toast(C.people.boyfriend + ' 님, 환영합니다. 유일한 등록 회원으로 인증되었습니다.', { tone: 'good', icon: 'shieldCheck' }), 300);
    });
  }

  LP.logout = (ask) => {
    const doIt = () => {
      LP.update((s) => { s.auth.loggedIn = false; });
      history.replaceState(null, '', '#/dashboard');
      renderLogin();
      LP.toast('로그아웃되었습니다. 남자친구 자격은 그대로 유지됩니다.', {});
    };
    if (ask === false) return doIt();
    LP.confirm({ title: '로그아웃할까요?', body: '로그아웃해도 남자친구 자격은 유지됩니다.<br>언제든 간편 로그인으로 다시 접속할 수 있어요.', confirmLabel: '로그아웃' }).then((ok) => ok && doIt());
  };

  LP.resetAll = async () => {
    const ok = await LP.confirm({
      title: '모든 상태를 초기화할까요?',
      body: '서명, 쿠폰 사용 내역, SR 내역, 활동 로그, 로그인 상태가 모두 삭제되고 처음 화면으로 돌아갑니다.<br><span class="faint">이 기기 브라우저의 데이터만 삭제됩니다.</span>',
      confirmLabel: '전체 초기화', danger: true,
    });
    if (!ok) return;
    LP.resetState();
    history.replaceState(null, '', '#/dashboard');
    renderLogin();
    LP.toast('모든 상태를 초기화했습니다.', { tone: 'good' });
  };

  /* ------------------------------------------------------------- shell */
  LP.renderShell = () => {
    const dev = LP.state.devMode;
    const bf = C.people.boyfriend;
    document.body.classList.toggle('dev-on', dev);
    const navBtn = (n) =>
      '<button type="button" class="nav-item" data-nav="' + n.id + '">' + icon(n.icon, 17) + '<span>' + esc(n.label) + '</span><span class="count" data-count="' + n.id + '"></span></button>';
    app.innerHTML =
      '<div class="shell">' +
        '<aside class="sidebar" aria-label="사이드바">' +
          LP.brand(C.service.subtitle) +
          '<nav aria-label="주 메뉴"><div class="nav-section">Workspace</div>' + NAV.map(navBtn).join('') +
            (dev ? '<div class="nav-section">Developer</div>' + navBtn(DEV) : '') +
          '</nav>' +
          '<div class="sidebar-foot">' +
            '<div class="sys-card"><div style="display:flex;align-items:center;gap:8px;color:var(--good);font-weight:600"><span class="dot pulse"></span>모든 시스템 정상</div>' +
              '<div class="row"><span>버전</span><b class="mono">' + esc(C.service.version) + '</b></div><div class="row"><span>가용성</span><b>99.99%</b></div></div>' +
            '<button type="button" class="user-btn" data-account><span class="avatar">' + esc(LP.initial(bf)) + '</span><span class="meta"><b>' + esc(bf) + '</b><small>' + esc(C.people.boyfriendTitle) + ' · ' + esc(C.service.tier) + '</small></span>' + icon('more', 16) + '</button>' +
          '</div>' +
        '</aside>' +
        '<div class="main-col">' +
          '<header class="topbar">' +
            LP.brand() +
            '<div class="crumbs">' + esc(C.service.name) + icon('chevronRight', 14) + '<b id="crumb"></b></div>' +
            '<div class="spacer"></div>' +
            '<div class="actions">' +
              '<button type="button" class="badge warn dev-pill" data-nav-dev style="cursor:pointer">' + icon('terminal', 12) + 'DEV</button>' +
              '<button type="button" class="icon-btn" id="bell" aria-label="알림">' + icon('bell', 19) + '<span class="notif-dot hidden" id="bell-dot"></span></button>' +
              '<button type="button" class="icon-btn" data-account aria-label="계정 메뉴"><span class="avatar sm">' + esc(LP.initial(bf)) + '</span></button>' +
            '</div>' +
          '</header>' +
          '<main class="content" id="content"></main>' +
        '</div>' +
        '<nav class="tabbar" aria-label="하단 메뉴"><div class="tabbar-inner">' +
          NAV.map((n) => '<button type="button" class="tab" data-nav="' + n.id + '">' + icon(n.icon, 21) + '<span>' + esc(n.short) + '</span></button>').join('') +
        '</div></nav>' +
      '</div>';
    shellMounted = true;

    LP.$$('[data-nav]', app).forEach((b) => b.addEventListener('click', () => { LP.haptic(5); LP.go(b.dataset.nav); }));
    LP.$$('[data-nav-dev]', app).forEach((b) => b.addEventListener('click', () => LP.go('developer')));
    LP.$$('[data-account]', app).forEach((b) => b.addEventListener('click', openAccount));
    LP.$('#bell', app).addEventListener('click', openNotifications);
    if (current) {
      LP.$$('[data-nav="' + current + '"]', app).forEach((b) => b.setAttribute('aria-current', 'page'));
      const page = LP.pages[current];
      LP.$('#crumb', app).textContent = page ? page.title : '';
    }
    LP.refreshBadges();
  };

  LP.refreshBadges = () => {
    if (!shellMounted) return;
    const open = LP.state.srs.filter((s) => { const st = LP.srStatus(s); return st === 'received' || st === 'progress'; }).length;
    const sup = LP.$('[data-count="support"]');
    if (sup) { sup.textContent = open ? String(open) : ''; }
    const agr = LP.$('[data-count="agreement"]');
    if (agr) { agr.textContent = LP.state.signature ? '' : '서명 필요'; agr.classList.toggle('hot', !LP.state.signature); }
    const dot = LP.$('#bell-dot');
    if (dot) dot.classList.toggle('hidden', !!LP.state.notifRead);
  };

  /* ------------------------------------------------------ notifications */
  function openNotifications() {
    const unread = !LP.state.notifRead;
    LP.modal({
      title: '알림',
      body: '<div class="list" style="margin:0 -20px">' + C.notifications.map((n, i) =>
        '<button type="button" class="list-item" data-n="' + i + '"><span class="li-ico ' + (unread ? 'accent' : '') + '">' + icon(n.icon, 15) + '</span>' +
        '<div class="li-body"><div class="li-title">' + esc(n.title) + '</div><div class="li-meta">' + esc(n.desc) + '</div></div><span class="li-right">' + icon('chevronRight', 16) + '</span></button>'
      ).join('') + '</div>',
      actions: [{ label: '모두 읽음', variant: 'secondary', onClick: () => { LP.toast('모든 알림을 읽음 처리했습니다.', { tone: 'good' }); } }, { label: '닫기', variant: 'primary' }],
      onOpen: (m, close) => {
        LP.$$('[data-n]', m).forEach((b) => b.addEventListener('click', () => { close(); LP.go(C.notifications[+b.dataset.n].route); }));
      },
    });
    LP.update((s) => { s.notifRead = true; });
    LP.refreshBadges();
  }

  /* ------------------------------------------------------------ account */
  function openAccount() {
    const bf = C.people.boyfriend;
    const sig = LP.state.signature;
    LP.modal({
      body:
        '<div class="profile"><span class="avatar lg">' + esc(LP.initial(bf)) + '</span><div><b>' + esc(bf) + '</b><small>' + esc(C.people.boyfriendTitle) + ' · ' + esc(C.people.boyfriendJob) + '</small><div style="margin-top:6px"><span class="badge accent">' + esc(C.service.tier) + '</span></div></div></div>' +
        '<div class="menu-list">' +
          '<button type="button" data-a="info">' + icon('user', 18) + '<span class="grow">회원 정보</span>' + icon('chevronRight', 16) + '</button>' +
          '<button type="button" data-a="notify" role="switch" aria-checked="true">' + icon('bell', 18) + '<span class="grow">애정 알림 받기</span><span class="switch" aria-checked="true"></span></button>' +
          (LP.state.devMode ? '<button type="button" data-a="dev">' + icon('terminal', 18) + '<span class="grow">개발자 콘솔</span>' + icon('chevronRight', 16) + '</button>' : '') +
          '<button type="button" data-a="reset">' + icon('refresh', 18) + '<span class="grow">데이터 초기화</span><span class="faint" style="font-size:12px">테스트용</span></button>' +
          '<button type="button" data-a="logout" class="danger">' + icon('logOut', 18) + '<span class="grow">로그아웃</span></button>' +
        '</div>',
      actions: [],
      onOpen: (m, close) => {
        LP.$$('[data-a]', m).forEach((b) =>
          b.addEventListener('click', () => {
            const a = b.dataset.a;
            if (a === 'notify') {
              const sw = LP.$('.switch', b);
              sw.setAttribute('aria-checked', 'false');
              LP.haptic(10);
              setTimeout(() => { sw.setAttribute('aria-checked', 'true'); LP.toast('애정 알림은 끌 수 없습니다. (협약서 제4조)', { tone: 'accent', icon: 'lock' }); }, 450);
              return;
            }
            close();
            setTimeout(() => {
              if (a === 'info') {
                LP.modal({
                  title: '회원 정보',
                  body: '<dl class="detail-grid">' +
                    '<dt>이름</dt><dd>' + esc(bf) + '</dd>' +
                    '<dt>회원번호</dt><dd class="mono">' + esc(C.service.memberNo) + '</dd>' +
                    '<dt>회원 유형</dt><dd>' + esc(C.people.boyfriendTitle) + '</dd>' +
                    '<dt>등급</dt><dd>' + esc(C.service.tier) + ' <span class="faint">(' + esc(C.service.tierDesc) + ')</span></dd>' +
                    '<dt>가입 경로</dt><dd>운영자 직접 초대 (유일)</dd>' +
                    '<dt>계약 상태</dt><dd>' + (sig ? '정상 유지 · 서명 완료' : '정상 유지 · 서명 대기') + '</dd>' +
                    '<dt>담당자</dt><dd>' + esc(C.people.girlfriend) + '</dd>' +
                    '<dt>접속 횟수</dt><dd class="tnum">' + (LP.state.auth.count || 1) + '회</dd>' +
                  '</dl><p class="faint" style="font-size:12px;margin-top:16px">개인정보를 수집하지 않습니다. 모든 데이터는 이 기기의 브라우저에만 저장됩니다.</p>',
                  actions: [{ label: '확인', variant: 'primary' }],
                });
              } else if (a === 'dev') LP.go('developer');
              else if (a === 'reset') LP.resetAll();
              else if (a === 'logout') LP.logout();
            }, 220);
          })
        );
      },
    });
  }

  /* --------------------------------------------------- 로고 5번 → 개발자 모드 */
  let logoTaps = 0, logoTimer = null;
  function onLogo() {
    logoTaps++;
    clearTimeout(logoTimer);
    logoTimer = setTimeout(() => { logoTaps = 0; }, 1500);
    if (LP.state.auth.loggedIn && current && current !== 'dashboard' && logoTaps === 1) LP.go('dashboard');
    if (logoTaps >= 2 && logoTaps < 5) {
      if (LP.state.devMode) { if (logoTaps === 2) LP.toast('이미 개발자 모드입니다.', { icon: 'terminal' }); return; }
      LP.toast('개발자 모드까지 ' + (5 - logoTaps) + '번 남았습니다.', { icon: 'terminal', duration: 1200 });
    }
    if (logoTaps === 5) {
      logoTaps = 0;
      LP.haptic(40);
      if (!LP.state.devMode) {
        LP.update((s) => { s.devMode = true; LP.log('terminal', '개발자 모드가 활성화되었습니다. (로고 5회 터치)'); });
        LP.toast('개발자 모드가 활성화되었습니다.', { tone: 'warn', icon: 'terminal' });
      }
      if (LP.state.auth.loggedIn) { LP.renderShell(); LP.go('developer'); }
    }
  }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-logo]')) onLogo(); });
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-logo]')) { e.preventDefault(); onLogo(); }
  });

  /* -------------------------------------------------------------- boot */
  // ?reset 파라미터로 접속하면 모든 상태 초기화 (개발자용)
  try {
    const qs = new URLSearchParams(location.search);
    if (qs.has('reset')) {
      LP.resetState();
      history.replaceState(null, '', location.pathname + '#/dashboard');
    }
  } catch (e) { /* noop */ }

  // 다른 탭에서 상태가 바뀌면 동기화
  window.addEventListener('storage', (e) => {
    if (e.key !== LP.storageKey) return;
    try { LP.state = Object.assign(LP.state, JSON.parse(e.newValue || '{}')); } catch (err) { return; }
    renderRoute();
  });

  renderRoute();
})();
