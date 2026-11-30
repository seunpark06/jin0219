/* 메인 대시보드 */
(function () {
  'use strict';
  const LP = window.LP, C = LP.C, D = C.dashboard, esc = LP.esc;

  function greeting() {
    const h = new Date().getHours();
    if (h < 6) return '늦은 밤이에요';
    if (h < 11) return '좋은 아침이에요';
    if (h < 17) return '좋은 오후예요';
    if (h < 22) return '좋은 저녁이에요';
    return '늦은 밤이에요';
  }
  const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

  /* ------------------------------------------------------------- chart */
  function seeded(i) {
    const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }
  function series(range) {
    const now = new Date();
    const pts = [];
    const cfg = { '7d': { n: 7, from: 97, to: 113, step: 1 }, '30d': { n: 30, from: 78, to: 113, step: 1 }, all: { n: 16, from: 34, to: 113, step: 7 } }[range];
    for (let i = 0; i < cfg.n; i++) {
      const t = i / (cfg.n - 1);
      const ease = 1 - Math.pow(1 - t, 2.2);
      let v = cfg.from + (cfg.to - cfg.from) * ease + (seeded(i + cfg.n) - 0.5) * (range === 'all' ? 6 : 3.2);
      if (i === cfg.n - 1) v = cfg.to;
      const d = new Date(now);
      d.setDate(now.getDate() - (cfg.n - 1 - i) * cfg.step);
      const label = range === 'all' ? 'W' + (i + 1) : d.getMonth() + 1 + '/' + d.getDate();
      const full = range === 'all' ? (i + 1) + '주차 (' + (d.getMonth() + 1) + '/' + d.getDate() + ' 주)' : (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + WEEK[d.getDay()] + ')';
      pts.push({ v: Math.max(0, v), label: label, full: full, note: D.chart.notes[Math.floor(seeded(i * 3 + cfg.n) * D.chart.notes.length)] });
    }
    return pts;
  }

  function drawChart(wrap, range) {
    const pts = series(range);
    const W = Math.max(280, wrap.clientWidth);
    const H = LP.isMobile() ? 210 : 240;
    const m = { l: 34, r: 14, t: 18, b: 26 };
    const maxV = 120;
    const x = (i) => m.l + (i / (pts.length - 1)) * (W - m.l - m.r);
    const y = (v) => m.t + (1 - v / maxV) * (H - m.t - m.b);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.v).toFixed(1)).join(' ');
    const area = line + ' L' + x(pts.length - 1).toFixed(1) + ' ' + y(0) + ' L' + x(0) + ' ' + y(0) + ' Z';
    const ticks = [0, 25, 50, 75];
    const every = Math.ceil(pts.length / (W < 420 ? 4 : 7));
    let svg =
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(D.chart.title) + ' 선 그래프">' +
      '<defs><linearGradient id="areaGrad" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#E8A4B8" stop-opacity=".16"/><stop offset="1" stop-color="#E8A4B8" stop-opacity="0"/></linearGradient></defs>';
    ticks.forEach((t) => {
      svg += '<line class="grid-line" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(t) + '" y2="' + y(t) + '"/>' +
        '<text class="axis-label" x="' + (m.l - 8) + '" y="' + (y(t) + 4) + '" text-anchor="end">' + t + '</text>';
    });
    svg += '<line class="cap-line" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(100) + '" y2="' + y(100) + '"/>' +
      '<text class="axis-label" x="' + (m.l - 8) + '" y="' + (y(100) + 4) + '" text-anchor="end">100</text>' +
      '<text class="cap-label" x="' + (m.l + 6) + '" y="' + (y(100) - 6) + '">' + esc(D.chart.capLabel) + '</text>';
    pts.forEach((p, i) => {
      if (i % every === 0 || i === pts.length - 1) {
        if (i !== pts.length - 1 && pts.length - 1 - i < every / 2) return;
        svg += '<text class="axis-label" x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(p.label) + '</text>';
      }
    });
    svg += '<path class="area" d="' + area + '"/>' +
      '<path class="line draw" d="' + line + '"/>' +
      '<line class="cross" id="cx" x1="0" x2="0" y1="' + m.t + '" y2="' + (H - m.b) + '" style="opacity:0"/>' +
      '<circle class="pt" id="cp" r="5" cx="' + x(pts.length - 1) + '" cy="' + y(pts[pts.length - 1].v) + '"/>' +
      '<rect id="hit" x="' + m.l + '" y="0" width="' + (W - m.l - m.r) + '" height="' + H + '" fill="transparent"/>' +
      '</svg><div class="tooltip" id="tt"></div>';
    wrap.innerHTML = svg;

    const pathEl = wrap.querySelector('.line');
    try {
      const len = pathEl.getTotalLength();
      pathEl.style.setProperty('--len', len);
    } catch (e) { pathEl.classList.remove('draw'); }

    const hit = wrap.querySelector('#hit'), cx = wrap.querySelector('#cx'), cp = wrap.querySelector('#cp'), tt = wrap.querySelector('#tt');
    const svgEl = wrap.querySelector('svg');
    const show = (clientX) => {
      const r = svgEl.getBoundingClientRect();
      const px = ((clientX - r.left) / r.width) * W;
      const i = Math.max(0, Math.min(pts.length - 1, Math.round(((px - m.l) / (W - m.l - m.r)) * (pts.length - 1))));
      const p = pts[i];
      cx.setAttribute('x1', x(i)); cx.setAttribute('x2', x(i)); cx.style.opacity = 1;
      cp.setAttribute('cx', x(i)); cp.setAttribute('cy', y(p.v));
      const over = p.v > 100;
      tt.innerHTML = '<div class="d">' + esc(p.full) + '</div><div class="v tnum">' + (over ? '100+ <span style="color:var(--accent);font-size:12px">측정 한도 초과</span>' : Math.round(p.v)) + '</div><div class="n">' + esc(p.note) + '</div>';
      const left = (x(i) / W) * r.width;
      const tw = 160;
      tt.style.left = Math.min(Math.max(left, tw / 2), r.width - tw / 2) + 'px';
      tt.style.top = Math.max(56, (y(p.v) / H) * r.height - 12) + 'px';
      tt.classList.add('show');
    };
    const hide = () => {
      tt.classList.remove('show'); cx.style.opacity = 0;
      cp.setAttribute('cx', x(pts.length - 1)); cp.setAttribute('cy', y(pts[pts.length - 1].v));
    };
    hit.addEventListener('pointermove', (e) => show(e.clientX));
    hit.addEventListener('pointerdown', (e) => show(e.clientX));
    hit.addEventListener('pointerleave', hide);
    hit.addEventListener('pointercancel', hide);
    return pts;
  }

  /* -------------------------------------------------------- components */
  function kpiHTML(k) {
    let sub = k.sub;
    if (k.id === 'contract') {
      const sig = LP.state.signature;
      sub = sig ? '전자서명 완료 · ' + LP.fmtDate(sig.signedAt) : '전자서명 대기 중 →';
    }
    return '<button type="button" class="kpi ' + (k.tone || '') + '" data-kpi="' + k.id + '">' +
      '<div class="top"><span>' + esc(k.label) + '</span>' + icon(k.icon, 16) + '</div>' +
      '<div class="val tnum" data-val>' + esc(k.value) + '</div>' +
      (k.id === 'affection' ? '<div class="meter"><i></i></div>' : '') +
      '<div class="sub">' + (k.id === 'status' ? '<span class="dot pulse" style="color:var(--good)"></span>' : '') + esc(sub) + '</div>' +
      '</button>';
  }

  function activities() {
    const now = Date.now();
    const seeded = D.activities.map((a) => ({ at: now - a.minsAgo * 60000, icon: a.icon, text: a.text, seed: true }));
    return LP.state.activity.concat(seeded).sort((a, b) => b.at - a.at);
  }
  function activityHTML(list) {
    if (!list.length) return '<div class="empty">' + icon('inbox', 22) + '활동 기록이 없습니다.</div>';
    return list.map((a) =>
      '<div class="list-item"><span class="li-ico ' + (a.seed ? '' : 'accent') + '">' + icon(a.icon, 15) + '</span>' +
      '<div class="li-body"><div class="li-title">' + esc(a.text) + '</div><div class="li-meta">' + esc(LP.relTime(a.at)) + (a.seed ? ' · SYSTEM' : ' · ' + esc(C.people.boyfriend)) + '</div></div></div>'
    ).join('');
  }

  function noticesHTML() {
    return D.notices.map((n) => {
      const unread = LP.state.readNotices.indexOf(n.id) === -1;
      return '<button type="button" class="list-item" data-notice="' + n.id + '">' +
        '<div class="li-body"><div class="li-meta" style="margin:0 0 4px"><span class="notice-tag ' + esc(n.tag) + '">' + esc(n.tag) + '</span>' + (n.pinned ? icon('pin', 12) : '') + '<span>' + esc(n.date) + '</span></div>' +
        '<div class="li-title" style="font-weight:' + (unread ? 600 : 450) + '">' + esc(n.title) + '</div></div>' +
        '<span class="li-right" style="display:flex;align-items:center;gap:8px">' + (unread ? '<span class="unread-dot" aria-label="읽지 않음"></span>' : '') + icon('chevronRight', 16) + '</span></button>';
    }).join('');
  }

  function openNotice(id, rerender) {
    const n = D.notices.find((x) => x.id === id);
    if (!n) return;
    if (LP.state.readNotices.indexOf(id) === -1) LP.update((s) => s.readNotices.push(id));
    rerender();
    const actions = [{ label: '닫기', variant: 'secondary' }];
    if (n.cta) actions.push({ label: n.cta.label, variant: 'primary', onClick: () => LP.go(n.cta.route) });
    LP.modal({
      title: n.title,
      body: '<div class="li-meta" style="display:flex;gap:8px;align-items:center;margin-bottom:14px;font-size:12.5px;color:var(--text-3)"><span class="notice-tag ' + esc(n.tag) + '">' + esc(n.tag) + '</span>' + esc(n.date) + ' · 운영팀 ' + esc(C.people.girlfriend) + '</div><p class="pre">' + esc(n.body) + '</p>',
      actions: actions,
    });
  }

  function systemStatusModal() {
    const comps = [
      ['애정 엔진', '정상', 'good'], ['연락 API (카톡 게이트웨이)', '정상', 'good'], ['데이트 스케줄러', '정상 · 주말 부하 높음', 'good'],
      ['포옹 서비스', '정상 · 무상 제공 중', 'good'], ['맛집 의사결정 모듈', '지연 가능', 'warn'], ['이별 모듈', '미설치 (설치 계획 없음)', ''],
    ];
    LP.modal({
      title: '시스템 구성요소 상태',
      body: '<div class="list" style="margin:0 -20px">' + comps.map((c) =>
        '<div class="list-item" style="align-items:center"><div class="li-body"><div class="li-title">' + esc(c[0]) + '</div></div><span class="badge ' + c[2] + '">' + (c[2] ? '<span class="dot"></span>' : '') + esc(c[1]) + '</span></div>').join('') + '</div>',
      actions: [{ label: '확인', variant: 'primary' }],
    });
  }

  /* ------------------------------------------------------------ render */
  function render(el) {
    const now = new Date();
    const bf = C.people.boyfriend;
    el.innerHTML =
      '<div class="page-head"><div>' +
        '<div class="eyebrow">' + esc(LP.fmtKoreanDate(now) + ' ' + WEEK[now.getDay()] + '요일') + '</div>' +
        '<h1>' + esc(greeting()) + ', ' + esc(bf) + ' 님</h1>' +
        '<p>' + esc(D.greetingSub) + '</p>' +
      '</div><div style="display:flex;gap:8px">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-go="support">' + icon('plus', 15) + 'SR 등록</button>' +
        '<button type="button" class="btn btn-primary btn-sm" data-go="benefits">' + icon('gift', 15) + '복리후생</button>' +
      '</div></div>' +

      '<div class="status-banner"><span class="ico">' + icon('activity', 18) + '</span><div><b>' + esc(D.statusBanner.title) + '</b><small>' + esc(D.statusBanner.desc) + '</small></div>' +
        '<button type="button" class="btn btn-ghost btn-sm right" id="sys-detail">구성요소 보기' + icon('chevronRight', 14) + '</button></div>' +

      '<div class="kpi-grid" id="kpis">' + D.kpis.map(kpiHTML).join('') + '</div>' +

      '<div class="dash-grid">' +
        '<div class="grid" style="gap:16px;align-content:start">' +
          '<section class="card">' +
            '<div class="card-head"><div><div class="card-title">' + icon('trendingUp', 16) + esc(D.chart.title) + '</div><div class="card-desc">' + esc(D.chart.desc) + '</div></div>' +
              '<div class="segmented" role="group" aria-label="기간 선택">' + D.chart.ranges.map((r, i) => '<button type="button" data-range="' + r.id + '" aria-pressed="' + (i === 1) + '">' + esc(r.label) + '</button>').join('') + '</div></div>' +
            '<div class="chart-meta"><span class="big tnum">100%</span><span class="badge accent">' + icon('trendingUp', 12) + ' 측정 상한 도달</span><span class="faint" style="font-size:12.5px" id="chart-delta"></span></div>' +
            '<div class="chart chart-wrap" id="chart"></div>' +
          '</section>' +
          '<section class="card uptime">' +
            '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><div class="card-title">' + icon('server', 16) + esc(D.uptime.title) + '</div><span class="tnum" style="font-weight:700">99.99%</span></div>' +
            '<div class="uptime-bars" id="uptime"></div>' +
            '<div class="uptime-foot"><span>30일 전</span><span>' + icon('info', 12, 'inline') + ' 막대를 눌러 상세 확인</span><span>오늘</span></div>' +
          '</section>' +
        '</div>' +
        '<div class="grid" style="gap:16px;align-content:start">' +
          '<section class="card"><div class="card-head"><div class="card-title">' + icon('megaphone', 16) + '시스템 공지사항</div><button type="button" class="btn btn-ghost btn-sm" id="read-all">모두 읽음</button></div>' +
            '<div class="list" id="notices"></div></section>' +
          '<section class="card"><div class="card-head"><div class="card-title">' + icon('activity', 16) + '최근 활동 로그</div><button type="button" class="btn btn-ghost btn-sm" id="all-activity">전체 보기</button></div>' +
            '<div class="list timeline" id="activity"></div></section>' +
        '</div>' +
      '</div>';

    // 공지 / 활동
    const renderNotices = () => { LP.$('#notices', el).innerHTML = noticesHTML(); LP.refreshBadges && LP.refreshBadges(); };
    const renderActivity = () => { LP.$('#activity', el).innerHTML = activityHTML(activities().slice(0, 6)); };
    renderNotices();
    renderActivity();
    LP.$('#notices', el).addEventListener('click', (e) => {
      const b = e.target.closest('[data-notice]');
      if (b) openNotice(b.dataset.notice, renderNotices);
    });
    LP.$('#read-all', el).addEventListener('click', () => {
      LP.update((s) => { s.readNotices = D.notices.map((n) => n.id); });
      renderNotices();
      LP.toast('모든 공지를 읽음 처리했습니다.', { tone: 'good' });
    });
    LP.$('#all-activity', el).addEventListener('click', () => {
      LP.modal({ title: '전체 활동 로그', wide: true, body: '<div class="list timeline" style="margin:0 -20px">' + activityHTML(activities()) + '</div>', actions: [{ label: '닫기', variant: 'secondary' }] });
    });
    LP.$('#sys-detail', el).addEventListener('click', systemStatusModal);
    LP.$$('[data-go]', el).forEach((b) => b.addEventListener('click', () => LP.go(b.dataset.go)));

    // KPI
    let taps = 0, tapTimer = null;
    LP.$('#kpis', el).addEventListener('click', (e) => {
      const card = e.target.closest('[data-kpi]');
      if (!card) return;
      const k = D.kpis.find((x) => x.id === card.dataset.kpi);
      if (k.id === 'affection') {
        taps++;
        clearTimeout(tapTimer);
        tapTimer = setTimeout(() => { taps = 0; }, 4000);
        card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
        LP.haptic(taps >= 5 ? 30 : 8);
        const val = LP.$('[data-val]', card);
        if (taps < 5) {
          if (taps === 2) LP.toast('재측정 결과: 100% (변동 없음)', { icon: 'refresh' });
          if (taps === 4) LP.toast('계측 장비 온도 상승 중…', { tone: 'warn' });
        } else {
          card.classList.add('overflow');
          val.textContent = D.affectionOverflow[(taps - 5) % D.affectionOverflow.length];
          LP.$('.sub', card).textContent = '측정 범위 초과 · 탭 ' + taps + '회';
          if (taps === 5) {
            LP.toast('측정 한도를 초과했습니다. 애정도가 너무 높아 측정할 수 없습니다.', { tone: 'accent', duration: 3400 });
            LP.update(() => LP.log('alert', '애정도 측정 한도 초과 이벤트가 발생했습니다.'));
            renderActivity();
          }
        }
        return;
      }
      if (k.id === 'contract') return LP.go('agreement');
      if (k.tap) LP.toast(k.tap, { icon: k.icon });
    });

    // 차트
    const chartEl = LP.$('#chart', el);
    let range = '30d';
    const drawNow = () => {
      const pts = drawChart(chartEl, range);
      const first = pts[0].v;
      LP.$('#chart-delta', el).textContent = '기간 내 +' + Math.round(((Math.min(100, pts[pts.length - 1].v) - first) / Math.max(1, first)) * 100) + '% 상승 (상한 기준)';
    };
    drawNow();
    LP.$$('[data-range]', el).forEach((b) =>
      b.addEventListener('click', () => {
        range = b.dataset.range;
        LP.$$('[data-range]', el).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        drawNow();
      })
    );
    let rt, lastW = chartEl.clientWidth;
    const onResize = () => {
      clearTimeout(rt);
      rt = setTimeout(() => { if (Math.abs(chartEl.clientWidth - lastW) > 4) { lastW = chartEl.clientWidth; drawNow(); } }, 150);
    };
    window.addEventListener('resize', onResize);

    // 가동률 막대
    const up = LP.$('#uptime', el);
    let bars = '';
    for (let i = 29; i >= 0; i--) {
      const inc = D.uptime.incidents[i];
      bars += '<button type="button" class="' + (inc ? 'warn' : '') + '" data-day="' + i + '" aria-label="' + i + '일 전 ' + (inc ? '부분 장애' : '정상') + '"></button>';
    }
    up.innerHTML = bars;
    up.addEventListener('click', (e) => {
      const b = e.target.closest('[data-day]');
      if (!b) return;
      const n = +b.dataset.day;
      const d = new Date(); d.setDate(d.getDate() - n);
      const inc = D.uptime.incidents[n];
      LP.toast((d.getMonth() + 1) + '/' + d.getDate() + ' · ' + (inc || '정상 운영 · 가동률 100%'), { tone: inc ? 'warn' : 'good', icon: inc ? 'alert' : 'check' });
    });

    // 1분마다 상대 시간 갱신
    const iv = setInterval(renderActivity, 60000);
    return () => { clearInterval(iv); clearTimeout(rt); clearTimeout(tapTimer); window.removeEventListener('resize', onResize); };
  }

  LP.pages.dashboard = { title: '대시보드', icon: 'dashboard', render: render };
})();
