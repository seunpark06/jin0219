/* 연애 협약서 + 전자서명 */
(function () {
  'use strict';
  const LP = window.LP, C = LP.C, A = C.agreement, esc = LP.esc;
  const P = C.people;

  /* -------------------------------------------------------- 서명 패드 */
  function SignaturePad(canvas, onChange) {
    const ctx = canvas.getContext('2d');
    let strokes = []; // [[{x,y}] ...] (0~1 정규화 좌표)
    let current = null;
    let w = 0, h = 0;
    const INK = '#1b2340';

    function setup() {
      const r = canvas.getBoundingClientRect();
      if (!r.width) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw();
    }
    function drawStroke(c, s, W, H, lw) {
      c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.fillStyle = INK;
      if (s.length === 1) { c.beginPath(); c.arc(s[0].x * W, s[0].y * H, lw / 2, 0, Math.PI * 2); c.fill(); return; }
      c.beginPath();
      c.moveTo(s[0].x * W, s[0].y * H);
      for (let i = 1; i < s.length - 1; i++) {
        const mx = ((s[i].x + s[i + 1].x) / 2) * W, my = ((s[i].y + s[i + 1].y) / 2) * H;
        c.quadraticCurveTo(s[i].x * W, s[i].y * H, mx, my);
      }
      const last = s[s.length - 1];
      c.lineTo(last.x * W, last.y * H);
      c.stroke();
    }
    function redraw() {
      ctx.clearRect(0, 0, w, h);
      strokes.forEach((s) => drawStroke(ctx, s, w, h, 2.6));
    }
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    };
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      current = [pos(e)];
      strokes.push(current);
      redraw();
      onChange();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!current) return;
      e.preventDefault();
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      (evs.length ? evs : [e]).forEach((ev) => current.push(pos(ev)));
      redraw();
    });
    const end = () => { if (current) { current = null; onChange(); } };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    // iOS Safari 스크롤 방지
    canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

    const ro = 'ResizeObserver' in window ? new ResizeObserver(setup) : null;
    if (ro) ro.observe(canvas); else window.addEventListener('resize', setup);
    setup();

    return {
      clear() { strokes = []; redraw(); onChange(); },
      inkLength() { let len = 0; strokes.forEach((s) => { for (let i = 1; i < s.length; i++) len += Math.hypot((s[i].x - s[i - 1].x) * w, (s[i].y - s[i - 1].y) * h); }); return len; },
      isEmpty() { return strokes.length === 0; },
      toDataURL() {
        // 서명 영역만 잘라서 투명 PNG로 출력
        const scale = 2, W = w * scale, H = h * scale;
        let minX = 1, minY = 1, maxX = 0, maxY = 0;
        strokes.forEach((s) => s.forEach((p) => { minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); }));
        const padPx = 12 * scale;
        const sx = Math.max(0, minX * W - padPx), sy = Math.max(0, minY * H - padPx);
        const ex = Math.min(W, maxX * W + padPx), ey = Math.min(H, maxY * H + padPx);
        const full = document.createElement('canvas');
        full.width = W; full.height = H;
        const fc = full.getContext('2d');
        strokes.forEach((s) => drawStroke(fc, s, W, H, 2.6 * scale));
        const out = document.createElement('canvas');
        out.width = Math.max(1, ex - sx); out.height = Math.max(1, ey - sy);
        out.getContext('2d').drawImage(full, sx, sy, out.width, out.height, 0, 0, out.width, out.height);
        return out.toDataURL('image/png');
      },
      destroy() { if (ro) ro.disconnect(); else window.removeEventListener('resize', setup); },
    };
  }

  /* ------------------------------------------------------- 증명서 */
  function certHTML(sig) {
    return '<div class="cert">' +
      '<div class="c-head"><small>' + esc(A.certTitleEn) + '</small><h3>' + esc(A.certTitle) + '</h3></div>' +
      '<div class="c-no">No. ' + esc(sig.certNo) + '</div>' +
      '<dl>' +
        '<dt>협약명</dt><dd>' + esc(A.title) + ' (' + esc(A.docNo) + ')</dd>' +
        '<dt>운영자</dt><dd>' + esc(P.girlfriend) + ' · ' + esc(P.girlfriendJob) + '</dd>' +
        '<dt>회원</dt><dd>' + esc(P.boyfriend) + ' · ' + esc(P.boyfriendJob) + '</dd>' +
        '<dt>체결 일시</dt><dd class="tnum">' + esc(LP.fmtDate(sig.signedAt, true)) + '</dd>' +
        '<dt>유효 기간</dt><dd>' + esc(A.certValidity) + '</dd>' +
      '</dl>' +
      '<p class="c-body">' + esc(A.certBody) + '</p>' +
      '<div class="c-sigs">' +
        '<div class="c-sig"><div class="img">' + LP.seal(P.girlfriend) + '</div>운영자 ' + esc(P.girlfriend) + '</div>' +
        '<div class="c-sig"><div class="img"><img src="' + sig.dataUrl + '" alt="' + esc(P.boyfriend) + ' 서명"></div>회원 ' + esc(P.boyfriend) + '</div>' +
      '</div>' +
      '<p class="c-foot">' + esc(C.service.name) + ' · 재미로 발급된 증명서이며 법적 효력이 없습니다.</p>' +
    '</div>';
  }
  function openCert() {
    const sig = LP.state.signature;
    if (!sig) return;
    LP.modal({
      title: '체결 완료 증명서',
      wide: true,
      body: certHTML(sig),
      actions: [
        { label: '닫기', variant: 'secondary' },
        {
          label: '인쇄 / PDF 저장', variant: 'primary', icon: 'printer',
          onClick: () => {
            document.body.classList.add('printing');
            const done = () => { document.body.classList.remove('printing'); window.removeEventListener('afterprint', done); };
            window.addEventListener('afterprint', done);
            setTimeout(() => { window.print(); setTimeout(done, 1000); }, 50);
            return false;
          },
        },
      ],
    });
  }
  LP.openCert = openCert;

  /* ------------------------------------------------------- 렌더링 */
  function render(el) {
    let pad = null;
    let io = null;

    function paint(justSigned) {
      if (pad) { pad.destroy(); pad = null; }
      if (io) { io.disconnect(); io = null; }
      const sig = LP.state.signature;
      const dateStr = sig ? LP.fmtKoreanDate(sig.signedAt) : '2026년 　월 　일';

      el.innerHTML =
        '<div class="page-head"><div>' +
          '<div class="eyebrow">Relationship Agreement · v1.0</div>' +
          '<h1>' + esc(A.title) + '</h1>' +
          '<p>' + esc(P.boyfriendJob) + ' 회원님의 전문적인 검토를 환영합니다.</p>' +
        '</div>' +
        (sig ? '<span class="badge good">' + icon('check', 13) + '체결 완료</span>' : '<span class="badge warn"><span class="dot"></span>서명 대기</span>') +
        '</div>' +

        '<div class="agreement-layout">' +
          '<nav class="toc" aria-label="조항 목차"><div class="eyebrow" style="padding:0 10px 8px">목차</div>' +
            A.articles.map((a) => '<a href="javascript:void 0" data-to="art-' + a.no + '">제' + a.no + '조 ' + esc(a.title) + '</a>').join('') +
            '<a href="javascript:void 0" data-to="sign-section">' + (sig ? '체결 정보' : '전자서명') + '</a>' +
          '</nav>' +
          '<div style="min-width:0">' +
            '<div class="doc-viewer">' +
              '<div class="doc-toolbar">' + icon('fileText', 16) + '<span class="doc-id">' + esc(A.docNo) + '.pdf</span>' +
                '<span class="spacer"></span>' +
                '<button type="button" class="btn btn-ghost btn-sm" id="tldr">' + icon('sparkles', 14) + '3줄 요약</button>' +
                (sig ? '<button type="button" class="btn btn-secondary btn-sm" id="cert-btn">' + icon('shieldCheck', 14) + '증명서</button>' : '') +
              '</div>' +
              '<div class="doc-canvas"><article class="paper" id="paper">' +
                '<span class="doc-no">' + esc(A.docNo) + '</span>' +
                '<h2 class="doc-title">' + esc(A.title) + '</h2>' +
                '<p class="doc-title-en">' + esc(A.titleEn) + '</p>' +
                '<div class="doc-rule"></div>' +
                (sig ? '<div class="contract-stamp' + (justSigned ? ' slam' : '') + '"><div class="in"><span><b>체결</b>LOVE PORTAL<br>' + esc(LP.fmtDate(sig.signedAt)) + '</span></div></div>' : '') +
                '<p class="preamble">' + esc(A.preamble) + '</p>' +
                A.articles.map((a) =>
                  '<section class="article" id="art-' + a.no + '"><h3>제' + a.no + '조 (' + esc(a.title) + ')</h3><ol>' +
                  a.clauses.map((c) => '<li>' + esc(c) + '</li>').join('') + '</ol></section>'
                ).join('') +
                '<p class="addendum">' + esc(A.addendum) + '</p>' +
                '<p class="date-line tnum">' + esc(dateStr) + '</p>' +
                '<div class="parties">' +
                  '<div class="party"><div class="role">운영자 (' + esc(P.girlfriendJob) + ')</div><div class="nm">' + esc(P.girlfriend) + '</div><div class="sig-area"><span class="sig-placeholder" style="color:#6a6f7c">전자서명 완료</span></div><div class="sig-label">(서명 또는 인)</div>' + LP.seal(P.girlfriend) + '</div>' +
                  '<div class="party"><div class="role">회원 (' + esc(P.boyfriendJob) + ')</div><div class="nm">' + esc(P.boyfriend) + '</div><div class="sig-area">' +
                    (sig ? '<img src="' + sig.dataUrl + '" alt="' + esc(P.boyfriend) + ' 서명">' : '<span class="sig-placeholder">아래 서명 패드에서 서명해 주세요</span>') +
                  '</div><div class="sig-label">(서명 또는 인)</div></div>' +
                '</div>' +
              '</article></div>' +
              '<p class="doc-disclaimer">' + esc(A.disclaimer) + '</p>' +
            '</div>' +

            (sig
              ? '<section class="card sign-card" id="sign-section"><div class="card-head"><div><div class="card-title">' + icon('shieldCheck', 16) + '체결 정보</div><div class="card-desc">협약이 정상적으로 체결되어 매일 자동 갱신 중입니다.</div></div></div>' +
                '<div class="card-pad"><dl class="detail-grid">' +
                  '<dt>증명서 번호</dt><dd class="mono">' + esc(sig.certNo) + '</dd>' +
                  '<dt>체결 일시</dt><dd class="tnum">' + esc(LP.fmtDate(sig.signedAt, true)) + '</dd>' +
                  '<dt>계약 상태</dt><dd><span class="badge good"><span class="dot"></span>정상 유지</span></dd>' +
                '</dl>' +
                '<div class="sign-actions"><button type="button" class="btn btn-secondary" id="resign">' + icon('refresh', 15) + '다시 서명하기</button><button type="button" class="btn btn-primary" id="cert-btn2">' + icon('shieldCheck', 16) + '체결 증명서 보기</button></div></div></section>'
              : '<section class="card sign-card" id="sign-section"><div class="card-head"><div><div class="card-title">' + icon('pen', 16) + '회원 전자서명</div><div class="card-desc">손가락 또는 마우스로 아래 칸에 직접 서명해 주세요.</div></div></div>' +
                '<div class="card-pad">' +
                  '<label class="checkbox"><input type="checkbox" id="agree"><span class="box">' + icon('check', 13) + '</span><span>' + esc(A.agreeLabel) + '</span></label>' +
                  '<div class="sigpad-wrap"><span class="sigpad-x">✕</span><div class="sigpad-guide"></div><div class="sigpad-hint" id="hint">여기에 서명하세요</div><canvas class="sigpad" id="sigpad" aria-label="서명 패드"></canvas></div>' +
                  '<div class="sign-actions"><button type="button" class="btn btn-secondary" id="clear">' + icon('eraser', 15) + '지우기</button>' +
                  '<button type="button" class="btn btn-primary is-disabled" id="submit" aria-disabled="true">' + icon('pen', 16) + '서명 완료 및 협약 체결</button></div>' +
                '</div></section>') +
          '</div>' +
        '</div>';

      // 목차
      LP.$$('[data-to]', el).forEach((a) =>
        a.addEventListener('click', (e) => {
          e.preventDefault();
          const t = document.getElementById(a.dataset.to);
          if (t) t.scrollIntoView({ behavior: LP.reducedMotion() ? 'auto' : 'smooth', block: 'start' });
        })
      );
      if ('IntersectionObserver' in window) {
        io = new IntersectionObserver((entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) LP.$$('.toc a', el).forEach((a) => a.classList.toggle('active', a.dataset.to === en.target.id));
          });
        }, { rootMargin: '-30% 0px -60% 0px' });
        LP.$$('.article, #sign-section', el).forEach((s) => io.observe(s));
      }

      LP.$('#tldr', el).addEventListener('click', () =>
        LP.modal({
          title: '3줄 요약',
          body: '<ol style="margin:0;padding-left:20px;color:var(--text)"><li>서로의 시간과 일을 존중한다.</li><li>애정 표현과 칭찬은 무제한, 비과세.</li><li>싸우면 맛있는 거 먹으면서 대화로 푼다.</li></ol><p class="faint" style="margin-top:14px;font-size:12.5px">요약 엔진 버전 1.0 · 노무사 검토 대기 중</p>',
          actions: [{ label: '확인', variant: 'primary' }],
        })
      );

      if (sig) {
        LP.$$('#cert-btn, #cert-btn2', el).forEach((b) => b.addEventListener('click', openCert));
        LP.$('#resign', el).addEventListener('click', async () => {
          const ok = await LP.confirm({ title: '다시 서명할까요?', body: '기존 서명 이미지를 폐기하고 새로 서명합니다.<br>협약 자체는 계속 유효하게 유지됩니다.', confirmLabel: '다시 서명' });
          if (!ok) return;
          LP.update((s) => { s.signature = null; LP.log('pen', '협약서 서명을 다시 진행하기 위해 기존 서명을 폐기했습니다.'); });
          paint();
          LP.$('#sign-section', el).scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
        return;
      }

      // 서명 패드
      const submit = LP.$('#submit', el), agree = LP.$('#agree', el), hint = LP.$('#hint', el);
      const sync = () => {
        hint.classList.toggle('gone', !pad.isEmpty());
        const ready = agree.checked && pad.inkLength() >= 60;
        submit.classList.toggle('is-disabled', !ready);
        submit.setAttribute('aria-disabled', String(!ready));
      };
      pad = SignaturePad(LP.$('#sigpad', el), () => sync());
      agree.addEventListener('change', sync);
      LP.$('#clear', el).addEventListener('click', () => pad.clear());
      submit.addEventListener('click', async () => {
        if (submit.getAttribute('aria-disabled') === 'true') {
          LP.toast(!agree.checked ? '조항 동의 체크가 필요합니다.' : '서명란에 서명을 조금 더 해 주세요.', { tone: 'warn' });
          return;
        }
        submit.setAttribute('aria-disabled', 'true');
        const dataUrl = pad.toDataURL();
        await signingSequence();
        const now = Date.now();
        LP.update((s) => {
          s.signature = { dataUrl: dataUrl, signedAt: now, certNo: 'LP-CERT-' + LP.ymd(now) + '-' + LP.randCode(6) };
          LP.log('fileText', '연애 협약서 전자서명이 완료되어 협약이 체결되었습니다.');
        });
        paint(true);
        window.scrollTo({ top: 0, behavior: LP.reducedMotion() ? 'auto' : 'smooth' });
        LP.haptic(40);
        LP.toast('협약이 체결되었습니다. 매일 아침 자동 갱신됩니다.', { tone: 'good', duration: 3200 });
        setTimeout(openCert, LP.reducedMotion() ? 100 : 1100);
      });
    }

    async function signingSequence() {
      const ov = document.createElement('div');
      ov.className = 'signing-overlay';
      ov.innerHTML = '<div class="signing-box" role="status" aria-live="polite"><h3>협약 체결 처리 중</h3><div class="auth-progress"><i></i></div><div class="auth-steps" style="margin-top:12px">' +
        A.signingSteps.map((s) => '<div class="auth-step"><span class="ind">' + icon('check', 13) + '</span><span class="t">' + esc(s) + '</span></div>').join('') + '</div></div>';
      document.body.appendChild(ov);
      document.documentElement.classList.add('scroll-locked');
      const steps = LP.$$('.auth-step', ov), bar = LP.$('.auth-progress i', ov);
      const fast = LP.reducedMotion();
      for (let i = 0; i < steps.length; i++) {
        steps[i].classList.add('active');
        await LP.sleep(fast ? 30 : 520);
        steps[i].classList.remove('active'); steps[i].classList.add('done');
        bar.style.width = ((i + 1) / steps.length) * 100 + '%';
      }
      await LP.sleep(fast ? 30 : 300);
      ov.remove();
      document.documentElement.classList.remove('scroll-locked');
    }

    paint();
    return () => { if (pad) pad.destroy(); if (io) io.disconnect(); };
  }

  LP.pages.agreement = { title: '연애 협약서', icon: 'fileText', render: render };
})();
