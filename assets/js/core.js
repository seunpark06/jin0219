/* =========================================================================
 * LOVE PORTAL — Core (상태 저장소, UI 유틸, 모달, 토스트)
 * ========================================================================= */
(function () {
  'use strict';
  const C = window.LP_CONTENT;
  const LP = (window.LP = { C: C, pages: {} });

  /* ------------------------------------------------------------ helpers */
  LP.$ = (sel, root) => (root || document).querySelector(sel);
  LP.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  LP.esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  LP.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  LP.reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  LP.isMobile = () => window.matchMedia('(max-width: 860px)').matches;
  LP.haptic = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms || 10); } catch (e) { /* noop */ } };

  const pad = (n, l) => String(n).padStart(l || 2, '0');
  LP.pad = pad;
  LP.fmtDate = (t, withTime) => {
    const d = new Date(t);
    const s = d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate());
    return withTime ? s + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) : s;
  };
  LP.fmtKoreanDate = (t) => {
    const d = new Date(t);
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
  };
  LP.relTime = (t) => {
    const diff = Math.max(0, Date.now() - t) / 1000;
    if (diff < 45) return '방금 전';
    if (diff < 3600) return Math.round(diff / 60) + '분 전';
    if (diff < 86400) return Math.round(diff / 3600) + '시간 전';
    if (diff < 86400 * 2) return '어제';
    return Math.floor(diff / 86400) + '일 전';
  };
  LP.ymd = (t) => {
    const d = new Date(t);
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
  };
  LP.randCode = (len) => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const arr = new Uint8Array(len || 4);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(arr);
    else for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    return Array.from(arr, (b) => chars[b % chars.length]).join('');
  };
  LP.initial = (name) => (name || '').slice(-2);

  /* ------------------------------------------------------------- store */
  const KEY = 'loveportal.v1';
  const defaults = () => ({
    v: 1,
    auth: { loggedIn: false, at: null, count: 0 },
    signature: null, // { dataUrl, signedAt, certNo }
    couponUses: [], // { no, couponId, at }
    srs: [], // { no, type, priority, title, body, at, status, doneAt }
    activity: [], // { at, icon, text }
    readNotices: [],
    notifRead: false,
    devMode: false,
  });

  let memoryFallback = null;
  function readRaw() {
    try { return localStorage.getItem(KEY); } catch (e) { return memoryFallback; }
  }
  function writeRaw(v) {
    try { localStorage.setItem(KEY, v); } catch (e) { memoryFallback = v; }
  }
  function load() {
    const base = defaults();
    try {
      const raw = readRaw();
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      const out = Object.assign(base, parsed);
      ['couponUses', 'srs', 'activity', 'readNotices'].forEach((k) => { if (!Array.isArray(out[k])) out[k] = []; });
      if (!out.auth || typeof out.auth !== 'object') out.auth = defaults().auth;
      return out;
    } catch (e) {
      return base;
    }
  }

  const listeners = new Set();
  LP.state = load();
  LP.save = () => {
    writeRaw(JSON.stringify(LP.state));
    listeners.forEach((fn) => { try { fn(LP.state); } catch (e) { console.error(e); } });
  };
  LP.update = (fn) => { fn(LP.state); LP.save(); };
  LP.subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
  LP.resetState = (keys) => {
    const d = defaults();
    if (!keys) { LP.state = d; }
    else keys.forEach((k) => { LP.state[k] = d[k]; });
    LP.save();
  };
  LP.storageKey = KEY;

  /** 활동 로그 기록 (대시보드 '최근 활동'에 표시) */
  LP.log = (icon, text) => {
    LP.state.activity.unshift({ at: Date.now(), icon: icon, text: text });
    LP.state.activity = LP.state.activity.slice(0, 30);
  };

  /* ------------------------------------------------------------- toast */
  const toastRoot = () => document.getElementById('toast-root');
  const TONE_ICON = { good: 'check', accent: 'heart', warn: 'alert', bad: 'x', '': 'info' };
  LP.toast = (msg, opts) => {
    const o = opts || {};
    const tone = o.tone || '';
    const el = document.createElement('div');
    el.className = 'toast ' + tone;
    el.setAttribute('role', 'status');
    el.innerHTML = '<span class="t-ico">' + icon(o.icon || TONE_ICON[tone] || 'info', 15) + '</span><span>' + LP.esc(msg) + '</span>';
    const root = toastRoot();
    root.appendChild(el);
    while (root.children.length > 3) root.removeChild(root.firstChild);
    const remove = () => {
      if (!el.isConnected) return;
      el.classList.add('out');
      setTimeout(() => el.remove(), 220);
    };
    el.addEventListener('click', remove);
    setTimeout(remove, o.duration || 2600);
  };

  /* ------------------------------------------------------------- modal */
  const stack = [];
  let lastFocus = null;
  function lockScroll(lock) {
    document.documentElement.classList.toggle('scroll-locked', lock);
  }

  /**
   * LP.modal({ title, body, actions, wide, onOpen, onClose, dismissible, icon })
   * actions: [{ label, variant, onClick(close) → false 반환 시 열린 상태 유지 }]
   */
  LP.modal = (opts) => {
    const o = Object.assign({ dismissible: true, actions: [{ label: '확인', variant: 'primary' }] }, opts);
    if (!stack.length) lastFocus = document.activeElement;
    const back = document.createElement('div');
    back.className = 'modal-backdrop';
    const titleId = 'm' + Math.random().toString(36).slice(2, 8);
    back.innerHTML =
      '<div class="modal ' + (o.wide ? 'wide' : '') + '" role="dialog" aria-modal="true" ' + (o.title ? 'aria-labelledby="' + titleId + '"' : 'aria-label="대화상자"') + '>' +
      '<div class="sheet-handle"></div>' +
      (o.title || o.dismissible
        ? '<div class="modal-head">' + (o.title ? '<h2 id="' + titleId + '">' + LP.esc(o.title) + '</h2>' : '<div style="flex:1"></div>') +
          (o.dismissible ? '<button class="icon-btn" data-close aria-label="닫기">' + icon('x', 18) + '</button>' : '') + '</div>'
        : '') +
      '<div class="modal-body"></div>' +
      (o.actions && o.actions.length ? '<div class="modal-foot"></div>' : '') +
      '</div>';
    const modal = back.firstElementChild;
    const body = modal.querySelector('.modal-body');
    if (typeof o.body === 'string') body.innerHTML = o.body;
    else if (o.body) body.appendChild(o.body);

    let closed = false;
    const close = (result) => {
      if (closed) return;
      closed = true;
      back.classList.add('closing');
      modal.classList.add('closing');
      const idx = stack.indexOf(entry);
      if (idx > -1) stack.splice(idx, 1);
      setTimeout(() => {
        back.remove();
        if (!stack.length) {
          lockScroll(false);
          if (lastFocus && lastFocus.focus && lastFocus.isConnected) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* noop */ } }
        }
      }, LP.reducedMotion() ? 0 : 200);
      if (o.onClose) o.onClose(result);
    };
    const entry = { el: modal, close: close, dismissible: o.dismissible };

    const foot = modal.querySelector('.modal-foot');
    (o.actions || []).forEach((a) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-' + (a.variant || 'secondary');
      b.innerHTML = (a.icon ? icon(a.icon, 16) : '') + '<span>' + LP.esc(a.label) + '</span>';
      b.addEventListener('click', () => {
        const r = a.onClick ? a.onClick(close, modal) : undefined;
        if (r !== false) close(a.value !== undefined ? a.value : a.label);
      });
      foot.appendChild(b);
    });

    back.addEventListener('click', (e) => {
      if (e.target === back && o.dismissible) close();
    });
    modal.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) close();
    });

    document.getElementById('modal-root').appendChild(back);
    stack.push(entry);
    lockScroll(true);
    if (o.onOpen) o.onOpen(modal, close);
    // 첫 포커스: 기본 버튼 → 닫기 버튼
    requestAnimationFrame(() => {
      const target = modal.querySelector('[autofocus]') || (foot && foot.lastElementChild) || modal.querySelector('[data-close]');
      if (target && !LP.isMobile()) { try { target.focus({ preventScroll: true }); } catch (e) { /* noop */ } }
      else { modal.setAttribute('tabindex', '-1'); try { modal.focus({ preventScroll: true }); } catch (e) { /* noop */ } }
    });
    return entry;
  };

  LP.closeAllModals = () => { stack.slice().forEach((m) => m.close()); };

  /** 확인 대화상자 → Promise<boolean> */
  LP.confirm = (o) =>
    new Promise((resolve) => {
      let ok = false;
      LP.modal({
        title: o.title,
        body: o.body,
        onClose: () => resolve(ok),
        actions: [
          { label: o.cancelLabel || '취소', variant: 'secondary' },
          { label: o.confirmLabel || '확인', variant: o.danger ? 'danger' : 'primary', onClick: () => { ok = true; } },
        ],
      });
    });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && stack.length) {
      const top = stack[stack.length - 1];
      if (top.dismissible) top.close();
    }
    // 간단한 포커스 트랩
    if (e.key === 'Tab' && stack.length) {
      const m = stack[stack.length - 1].el;
      const f = LP.$$('button:not([disabled]), [href], input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])', m).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
    }
  });

  /* ------------------------------------------------------------- brand */
  LP.brandMark = (size) =>
    '<svg width="' + (size || 18) + '" height="' + (size || 18) + '" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<circle cx="9.5" cy="12" r="5.5" stroke="#E8A4B8" stroke-width="2"/><circle cx="14.5" cy="12" r="5.5" stroke="#E8EAF0" stroke-width="2"/></svg>';

  LP.brand = (sub) =>
    '<div class="brand" data-logo role="button" tabindex="0" aria-label="LOVE PORTAL 로고">' +
    '<span class="brand-mark">' + LP.brandMark(18) + '</span>' +
    '<span><span class="brand-name">' + LP.esc(C.service.name) + '</span>' + (sub ? '<span class="brand-sub" style="display:block">' + LP.esc(sub) + '</span>' : '') + '</span></div>';

  /** 도장 (인감) */
  LP.seal = (name, cls) => {
    const n = LP.esc(name);
    const inner = n.length === 3 ? n.slice(0, 2) + '<br>' + n.slice(2) + '인' : n.length === 2 ? n + '<br>인' : n;
    return '<span class="seal ' + (cls || '') + '">' + inner + '</span>';
  };

  /** 쿠폰 잔여 수량 계산 */
  LP.couponRemaining = (c) => {
    if (c.stock === Infinity) return Infinity;
    const used = LP.state.couponUses.filter((u) => u.couponId === c.id).length;
    return Math.max(0, c.stock - used);
  };

  /** SR 표시 상태 (접수 후 일정 시간이 지나면 '처리 중'으로 자동 전환) */
  LP.srStatus = (sr) => {
    if (sr.status === 'done' || sr.status === 'withdrawn') return sr.status;
    return Date.now() - sr.at > 15000 ? 'progress' : 'received';
  };
})();
