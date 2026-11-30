/* 로그인 화면 */
(function () {
  'use strict';
  const LP = window.LP, C = LP.C, L = C.login, esc = LP.esc;

  function render(root, onSuccess) {
    const bf = C.people.boyfriend;
    root.innerHTML =
      '<div class="login">' +
        '<section class="login-hero" aria-hidden="false">' +
          '<div>' + LP.brand() + '</div>' +
          '<div>' +
            '<span class="badge good"><span class="dot pulse"></span>정상 운영 중</span>' +
            '<h1>' + esc(L.heroTitle) + '</h1>' +
            '<p>' + esc(L.heroDesc) + '</p>' +
          '</div>' +
          '<div>' +
            '<div class="login-stats">' + L.heroStats.map((s) => '<div><small>' + esc(s.label) + '</small><strong class="tnum">' + esc(s.value) + '</strong></div>').join('') + '</div>' +
            '<p class="faint" style="margin-top:20px;font-size:12px">© 2026 ' + esc(C.service.name) + ' · Built by ' + esc(C.people.girlfriend) + ' for ' + esc(bf) + '</p>' +
          '</div>' +
        '</section>' +
        '<main class="login-main">' +
          '<div class="login-card">' +
            '<div class="login-brand-m">' + LP.brand(C.service.subtitle) + '</div>' +
            '<h2>로그인</h2>' +
            '<p class="sub">등록된 회원만 접속할 수 있는 전용 서비스입니다.</p>' +
            '<div id="login-body">' +
              '<div class="login-form">' +
                '<div class="field">' +
                  '<span class="label">' + esc(L.memberTypeLabel) + '</span>' +
                  '<div class="dropdown">' +
                    '<button type="button" class="select-like" id="type-btn" aria-haspopup="listbox" aria-expanded="false">' +
                      '<span>' + esc(L.memberType) + '</span>' + icon('chevronDown', 16) +
                    '</button>' +
                  '</div>' +
                  '<span class="faint" style="font-size:12px">' + esc(L.memberTypeHint) + '</span>' +
                '</div>' +
                '<div class="field">' +
                  '<span class="label">' + esc(L.memberLabel) + '</span>' +
                  '<div class="member-row">' +
                    '<span class="avatar">' + esc(LP.initial(bf)) + '</span>' +
                    '<div style="flex:1;min-width:0;line-height:1.35"><b>' + esc(bf) + ' 님</b><br><small class="faint">회원번호 ' + esc(C.service.memberNo) + ' · 등록 회원 1/1</small></div>' +
                    '<span class="badge accent">' + esc(L.memberType) + '</span>' +
                  '</div>' +
                '</div>' +
                '<button type="button" class="btn btn-primary btn-lg btn-block" id="login-btn">' + icon('shieldCheck', 18) + '<span>' + esc(L.loginButton) + '</span></button>' +
                '<div class="login-links">' +
                  '<button type="button" class="link-btn" data-link="otherAccount">' + esc(L.links.otherAccount.label) + '</button><span class="sep"></span>' +
                  '<button type="button" class="link-btn" data-link="signup">' + esc(L.links.signup.label) + '</button><span class="sep"></span>' +
                  '<button type="button" class="link-btn" data-link="findPw">' + esc(L.links.findPw.label) + '</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<p class="login-foot">' + icon('info', 13, 'inline') + ' ' + esc(L.disclaimer) + '<span class="copy" style="display:block">© 2026 ' + esc(C.service.name) + ' · ' + esc(C.service.version) + '</span></p>' +
          '</div>' +
        '</main>' +
      '</div>';

    // 회원 유형 드롭다운
    const typeBtn = LP.$('#type-btn', root);
    let menu = null;
    const closeMenu = () => { if (menu) { menu.remove(); menu = null; typeBtn.setAttribute('aria-expanded', 'false'); } };
    typeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (menu) return closeMenu();
      menu = document.createElement('div');
      menu.className = 'dropdown-menu';
      menu.setAttribute('role', 'listbox');
      menu.innerHTML =
        '<button type="button" class="dropdown-item" role="option" aria-selected="true" data-opt="bf"><span>' + esc(L.memberType) + '</span>' + icon('check', 16) + '</button>' +
        '<button type="button" class="dropdown-item disabled" role="option" aria-disabled="true" data-opt="normal"><span>일반 회원</span><span class="faint">모집 영구 마감</span></button>' +
        '<button type="button" class="dropdown-item disabled" role="option" aria-disabled="true" data-opt="admin"><span>운영자</span><span class="faint">' + esc(C.people.girlfriend) + ' 전용</span></button>';
      typeBtn.parentElement.appendChild(menu);
      typeBtn.setAttribute('aria-expanded', 'true');
      menu.addEventListener('click', (ev) => {
        const opt = ev.target.closest('[data-opt]');
        if (!opt) return;
        ev.stopPropagation();
        if (opt.dataset.opt === 'normal') LP.toast('일반 회원 모집은 영구 마감되었습니다.', { tone: 'warn', icon: 'lock' });
        else if (opt.dataset.opt === 'admin') LP.toast('운영자 계정은 ' + C.people.girlfriend + ' 님만 사용할 수 있습니다.', { tone: 'warn', icon: 'lock' });
        closeMenu();
      });
    });
    const outside = () => closeMenu();
    document.addEventListener('click', outside);

    // 보조 링크
    LP.$$('[data-link]', root).forEach((b) =>
      b.addEventListener('click', () => LP.toast(L.links[b.dataset.link].toast, { icon: 'info' }))
    );

    // 로그인
    LP.$('#login-btn', root).addEventListener('click', () => {
      document.removeEventListener('click', outside);
      runAuth(LP.$('#login-body', root), onSuccess);
    });
  }

  async function runAuth(box, onSuccess) {
    LP.haptic(8);
    const fast = LP.reducedMotion();
    box.innerHTML =
      '<div class="auth" aria-live="polite">' +
        '<div class="auth-progress"><i id="auth-prog"></i></div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px"><b style="font-size:15px">사용자 인증 중</b><span class="faint mono" style="font-size:12px" id="auth-pct">0%</span></div>' +
        '<div class="auth-steps">' +
          L.steps.map((s, i) =>
            '<div class="auth-step" data-i="' + i + '"><span class="ind">' + icon('check', 13) + '</span><span class="t">' + esc(s.label) + '</span><span class="r">' + esc(s.result) + '</span></div>' +
            (s.gauge ? '<div class="gauge"><i id="auth-gauge"></i></div>' : '')
          ).join('') +
        '</div>' +
      '</div>';
    const steps = LP.$$('.auth-step', box);
    const prog = LP.$('#auth-prog', box);
    const pct = LP.$('#auth-pct', box);
    const setPct = (p) => { prog.style.width = p + '%'; pct.textContent = Math.round(p) + '%'; };

    for (let i = 0; i < steps.length; i++) {
      steps[i].classList.add('active');
      if (L.steps[i].gauge) {
        const g = LP.$('#auth-gauge', box);
        requestAnimationFrame(() => { g.style.width = '100%'; });
        await LP.sleep(fast ? 50 : 1000);
      } else {
        await LP.sleep(fast ? 50 : 620);
      }
      steps[i].classList.remove('active');
      steps[i].classList.add('done');
      setPct(((i + 1) / steps.length) * 100);
      LP.haptic(5);
    }
    await LP.sleep(fast ? 50 : 350);
    box.innerHTML =
      '<div class="auth-success" role="status">' +
        '<div class="seal-ok">' + icon('shieldCheck', 30) + '</div>' +
        '<h3>' + esc(L.successTitle) + '</h3>' +
        '<p>' + esc(L.successMessage) + '</p>' +
        '<p class="faint" style="font-size:12.5px;margin-top:14px">' + esc(L.successSub) + '</p>' +
      '</div>';
    LP.haptic(20);
    await LP.sleep(fast ? 200 : 1500);
    onSuccess();
  }

  LP.pages.login = { render: render };
})();
