/* 복리후생 센터 */
(function () {
  'use strict';
  const LP = window.LP, C = LP.C, B = C.benefits, esc = LP.esc;

  const byId = (id) => B.coupons.find((c) => c.id === id);
  const remainText = (c) => { const r = LP.couponRemaining(c); return r === Infinity ? '∞' : String(r); };

  function barcode(code) {
    let h = 2166136261;
    for (let i = 0; i < code.length; i++) { h ^= code.charCodeAt(i); h = Math.imul(h, 16777619); }
    const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
    let x = 0, bars = '';
    const guard = () => { bars += '<rect x="' + x + '" y="0" width="1.5" height="56"/>'; x += 3; bars += '<rect x="' + x + '" y="0" width="1.5" height="56"/>'; x += 3.5; };
    guard();
    for (let i = 0; i < 56; i++) {
      const w = 1 + Math.floor(rnd() * 3) * 0.9;
      bars += '<rect x="' + x.toFixed(1) + '" y="0" width="' + w.toFixed(1) + '" height="50"/>';
      x += w + 1 + Math.floor(rnd() * 2.4);
    }
    guard();
    return '<svg class="barcode" viewBox="0 0 ' + x.toFixed(0) + ' 56" preserveAspectRatio="none" fill="#1b1f2a" aria-hidden="true">' + bars + '</svg>';
  }

  function voucherHTML(use) {
    const c = byId(use.couponId) || { name: '알 수 없는 쿠폰' };
    return '<div class="issued">' +
      '<div class="ok">' + icon('check', 26) + '</div>' +
      '<h3 style="font-size:18px;color:var(--text);letter-spacing:-.02em">' + esc(B.usedTitle) + '</h3>' +
      '<p style="margin-top:4px">' + esc(B.usedDesc) + '</p>' +
      '<div class="voucher">' +
        '<div class="v-stamp">' + LP.seal(C.people.girlfriend) + '</div>' +
        '<div class="v-name">' + esc(c.name) + '</div>' +
        '<div class="v-row"><span>발급번호</span><span class="mono">' + esc(use.no) + '</span></div>' +
        '<div class="v-row"><span>사용 일시</span><span class="tnum">' + esc(LP.fmtDate(use.at, true)) + '</span></div>' +
        '<div class="v-row"><span>사용자</span><span>' + esc(C.people.boyfriend) + ' (회원번호 ' + esc(C.service.memberNo) + ')</span></div>' +
        '<div class="v-row"><span>담당자</span><span>' + esc(C.people.girlfriend) + '</span></div>' +
        barcode(use.no) +
        '<div class="v-code">' + esc(use.no) + '</div>' +
      '</div>' +
    '</div>';
  }

  function render(el) {
    let tab = 'mall';
    let cat = 'all';

    function paint() {
      const uses = LP.state.couponUses;
      const now = new Date();
      const monthUses = uses.filter((u) => { const d = new Date(u.at); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).length;
      const available = B.coupons.filter((c) => LP.couponRemaining(c) > 0).length;

      el.innerHTML =
        '<div class="page-head"><div><div class="eyebrow">Member Benefits</div><h1>' + esc(B.title) + '</h1><p>' + esc(B.desc) + '</p></div>' +
          '<span class="badge accent">' + icon('sparkles', 12) + esc(C.service.tier) + ' 전용</span></div>' +
        '<div class="benefit-hero">' +
          '<div><small>보유 복지 포인트</small><strong class="tnum">' + esc(B.points) + '</strong></div>' +
          '<div><small>이번 달 사용</small><strong class="tnum">' + monthUses + '건</strong></div>' +
          '<div><small>사용 가능 쿠폰</small><strong class="tnum">' + available + '종</strong></div>' +
        '</div>' +
        '<div class="benefit-tabs">' +
          '<div class="segmented" role="tablist">' +
            '<button type="button" role="tab" data-tab="mall" aria-pressed="' + (tab === 'mall') + '">쿠폰몰</button>' +
            '<button type="button" role="tab" data-tab="history" aria-pressed="' + (tab === 'history') + '">사용 내역 ' + uses.length + '</button>' +
          '</div>' +
          (tab === 'history' && uses.length ? '<button type="button" class="btn btn-ghost btn-sm" id="clear-history">' + icon('trash', 14) + '내역 초기화</button>' : '') +
        '</div>' +
        (tab === 'mall'
          ? '<div class="chips" role="group" aria-label="카테고리" style="margin-bottom:14px">' + B.categories.map((c) => '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="' + (cat === c.id) + '">' + esc(c.label) + '</button>').join('') + '</div>' +
            '<div class="coupon-grid">' + B.coupons.filter((c) => cat === 'all' || c.category === cat).map(couponHTML).join('') + '</div>'
          : historyHTML());

      LP.$$('[data-tab]', el).forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; paint(); }));
      LP.$$('[data-cat]', el).forEach((b) => b.addEventListener('click', () => { cat = b.dataset.cat; paint(); }));
      LP.$$('[data-use]', el).forEach((b) => b.addEventListener('click', () => tryUse(byId(b.dataset.use))));
      LP.$$('[data-restock]', el).forEach((b) => b.addEventListener('click', () => LP.toast(B.outOfStock, { tone: 'warn', icon: 'clock' })));
      LP.$$('[data-detail]', el).forEach((b) => b.addEventListener('click', () => showDetail(byId(b.dataset.detail))));
      LP.$$('[data-voucher]', el).forEach((b) => b.addEventListener('click', () => {
        const use = LP.state.couponUses.find((u) => u.no === b.dataset.voucher);
        if (use) LP.modal({ body: voucherHTML(use), actions: [{ label: '닫기', variant: 'secondary' }] });
      }));
      const ch = LP.$('#clear-history', el);
      if (ch) ch.addEventListener('click', async () => {
        const ok = await LP.confirm({ title: '사용 내역을 초기화할까요?', body: '모든 쿠폰의 잔여 수량이 원래대로 복구됩니다.', confirmLabel: '초기화', danger: true });
        if (!ok) return;
        LP.update((s) => { s.couponUses = []; });
        paint();
        LP.toast('쿠폰 사용 내역을 초기화했습니다.', { tone: 'good' });
      });
    }

    function couponHTML(c, i) {
      const r = LP.couponRemaining(c);
      const pct = c.stock === Infinity ? 100 : (r / c.stock) * 100;
      const sold = r <= 0;
      return '<article class="coupon' + (sold ? ' soldout' : '') + '" style="animation-delay:' + i * 40 + 'ms">' +
        (c.badge ? '<span class="ribbon badge ' + (c.badge === 'NEW' ? 'info' : 'accent') + '">' + esc(c.badge) + '</span>' : '') +
        '<div class="c-top"><span class="c-ico">' + icon(c.icon, 20) + '</span><div style="min-width:0;padding-right:48px"><h3>' + esc(c.name) + '</h3><p class="desc">' + esc(c.desc) + '</p></div></div>' +
        '<div class="perf"></div>' +
        '<div class="c-cond"><span class="eyebrow" style="font-size:10.5px">이용 조건</span><ul>' + c.conditions.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' +
        '<div class="c-foot">' +
          '<div class="stock"><b class="tnum">' + remainText(c) + '</b>' + (c.stock === Infinity ? '' : ' / ' + c.stock + '매') + ' 남음<div class="bar"><i style="width:' + pct + '%"></i></div></div>' +
          '<div style="display:flex;gap:6px">' +
            '<button type="button" class="btn btn-ghost btn-sm" data-detail="' + c.id + '" aria-label="' + esc(c.name) + ' 상세">상세</button>' +
            (sold
              ? '<button type="button" class="btn btn-secondary btn-sm" data-restock="' + c.id + '">재입고 문의</button>'
              : '<button type="button" class="btn btn-primary btn-sm" data-use="' + c.id + '">사용하기</button>') +
          '</div>' +
        '</div>' +
      '</article>';
    }

    function historyHTML() {
      const uses = LP.state.couponUses.slice().sort((a, b) => b.at - a.at);
      if (!uses.length) return '<div class="card"><div class="empty">' + icon('ticket', 24) + '아직 사용한 쿠폰이 없습니다.<br>쿠폰몰에서 첫 복리후생을 사용해 보세요.</div></div>';
      return '<div class="card"><div class="list">' + uses.map((u) => {
        const c = byId(u.couponId) || { name: '쿠폰', icon: 'ticket' };
        return '<button type="button" class="list-item" data-voucher="' + esc(u.no) + '"><span class="li-ico accent">' + icon(c.icon, 15) + '</span>' +
          '<div class="li-body"><div class="li-title">' + esc(c.name) + '</div><div class="li-meta"><span class="mono">' + esc(u.no) + '</span><span>·</span><span class="tnum">' + esc(LP.fmtDate(u.at, true)) + '</span></div></div>' +
          '<span class="li-right"><span class="badge good">사용 완료</span></span></button>';
      }).join('') + '</div></div>';
    }

    function showDetail(c) {
      LP.modal({
        title: c.name,
        body: '<p>' + esc(c.desc) + '</p><div class="eyebrow" style="margin:16px 0 8px">이용 조건</div><ul style="margin:0;padding-left:18px">' + c.conditions.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
          '<dl class="detail-grid" style="margin-top:16px"><dt>잔여 수량</dt><dd class="tnum">' + remainText(c) + (c.stock === Infinity ? ' (무제한)' : ' / ' + c.stock + '매') + '</dd><dt>제공</dt><dd>' + esc(C.people.girlfriend) + '</dd><dt>유효기간</dt><dd>무기한</dd></dl>',
        actions: LP.couponRemaining(c) > 0
          ? [{ label: '닫기', variant: 'secondary' }, { label: '사용하기', variant: 'primary', onClick: () => { setTimeout(() => tryUse(c), 220); } }]
          : [{ label: '닫기', variant: 'secondary' }],
      });
    }

    function tryUse(c) {
      if (!c || LP.couponRemaining(c) <= 0) return;
      // 과다 사용 감지
      const since = Date.now() - B.overuse.windowSec * 1000;
      const recent = LP.state.couponUses.filter((u) => u.at > since).length;
      if (recent >= B.overuse.limit) {
        LP.haptic(30);
        LP.modal({
          title: B.overuse.title,
          body: '<div style="display:flex;gap:12px;align-items:flex-start"><span class="li-ico" style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--warn-soft);color:var(--warn);flex:none">' + icon('alert', 20) + '</span>' +
            '<div><p class="pre" style="color:var(--text)">' + esc(B.overuse.body) + '</p><p class="mono faint" style="font-size:11.5px;margin-top:10px">' + esc(B.overuse.code) + '</p></div></div>',
          actions: [
            { label: '나중에', variant: 'secondary' },
            { label: '담당자와 협의 요청', variant: 'primary', onClick: () => { LP.srPrefill = { type: 'etc', priority: 'urgent', title: '복리후생 추가 사용 협의 요청', body: c.name + ' 추가 사용을 요청합니다. 협의 부탁드립니다.' }; LP.go('support'); } },
          ],
        });
        return;
      }
      const r = LP.couponRemaining(c);
      LP.modal({
        title: '쿠폰을 사용할까요?',
        body: '<div style="display:flex;gap:12px;align-items:center;padding:12px;border-radius:12px;background:var(--surface-2);border:1px solid var(--border)"><span class="c-ico" style="width:40px;height:40px;border-radius:11px;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent);flex:none">' + icon(c.icon, 18) + '</span>' +
          '<div><b style="color:var(--text)">' + esc(c.name) + '</b><div class="faint tnum" style="font-size:12.5px">잔여 ' + (r === Infinity ? '∞ → ∞' : r + '매 → ' + (r - 1) + '매') + '</div></div></div>' +
          '<ul style="margin:14px 0 0;padding-left:18px;font-size:13px">' + c.conditions.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
          '<p class="faint" style="font-size:12.5px;margin-top:12px">사용 후에는 취소할 수 없습니다. (환불 정책: 포옹으로 대체)</p>',
        actions: [
          { label: '취소', variant: 'secondary' },
          { label: '사용하기', variant: 'primary', onClick: () => { setTimeout(() => use(c), 200); } },
        ],
      });
    }

    function use(c) {
      const now = Date.now();
      const prefix = c.id.toUpperCase().slice(0, 4);
      const rec = { no: 'CPN-' + prefix + '-' + LP.ymd(now).slice(2) + '-' + LP.randCode(4), couponId: c.id, at: now };
      LP.update((s) => {
        s.couponUses.push(rec);
        LP.log('ticket', '\'' + c.name + '\'을(를) 사용했습니다. (' + rec.no + ')');
      });
      LP.haptic(25);
      paint();
      LP.modal({
        body: voucherHTML(rec),
        actions: [
          { label: '사용 내역', variant: 'secondary', onClick: () => { tab = 'history'; paint(); } },
          { label: '확인', variant: 'primary' },
        ],
      });
    }

    paint();
  }

  LP.pages.benefits = { title: '복리후생 센터', icon: 'gift', render: render };
})();
