/* 직원 전용 문지기 v1.2 — 내부 도구 <head> 맨 위에 <script src="/staff/gate.js?v=1.2"></script> 한 줄로 사용.
   /staff/ 에서 로그인한 브라우저만 통과시키고, 아니면 로그인 화면으로 보냅니다.
   v1.2 (2026-12-16): 1시간 미사용 시 잠김. 클릭·키 입력·스크롤이 있으면 '마지막 사용 시각(a)'을 1분에 한 번 갱신하고,
        직원 앱들이 같은 표식을 함께 쓰므로 어느 앱에서 쓰든 사용으로 칩니다. 열어 둔 화면도 1시간 손대지 않으면
        그 자리에서 가려지고, 다른 창에서 다시 로그인하면 입력하던 내용 그대로 다시 열립니다.
        마지막 사용 시각이 없는 예전 표식(90일·24시간)은 다시 로그인.
   v1.1 (2026-12-16): 로그인 유지 24시간. */
(function () {
  var KEY = 'tmc_staff_v1', V = '04e52ae3a4c52d09151b087b8ec2e5364edc296324e7806fcf66eb7fa8947fd5', LOGIN = '/staff/', IDLE = 36e5, SKEW = 6e4;
  var h = location.hostname;
  if (h === 'localhost' || h === '127.0.0.1' || location.protocol === 'file:') { if (!window.__TMC_GATE_TEST) return; }
  if (location.protocol === 'http:' && !window.__TMC_GATE_TEST) {
    location.replace('https://' + location.host + location.pathname + location.search + location.hash); return;
  }
  var root = document.documentElement, prev = root.style.visibility;
  root.style.visibility = 'hidden';
  function here() { return location.pathname + location.search + location.hash; }
  function go() {
    var url = LOGIN + '?next=' + encodeURIComponent(here());
    try { if (window.top !== window.self) { window.top.location.replace(url); return; } } catch (e) {}
    location.replace(url);
  }
  function read() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function fresh(s, now) { return !!(s && s.k && s.a > now - IDLE && s.a < now + SKEW); }
  function check(s) {
    var bytes;
    try { bytes = Uint8Array.from(atob(s.k), function (c) { return c.charCodeAt(0); }); } catch (e) { return Promise.reject(e); }
    return crypto.subtle.digest('SHA-256', bytes).then(function (d) {
      var hex = Array.prototype.map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      if (hex !== V) throw new Error('bad');
    });
  }
  var lastWrite = 0, locked = false, cover = null;
  function touch(force) {
    var now = Date.now();
    if (locked || (!force && now - lastWrite < 6e4)) return;
    var s = read();
    if (!fresh(s, now)) { lock(); return; }
    s.a = now; s.exp = now + IDLE; lastWrite = now;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }
  function lock() {
    if (locked) return;
    locked = true;
    root.style.visibility = 'hidden';
    cover = document.createElement('div');
    cover.setAttribute('style', 'visibility:visible;position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:#eaf6ee;font-family:system-ui,-apple-system,"Malgun Gothic",sans-serif');
    cover.innerHTML = '<div style="background:#fff;border:1px solid #cfe6d6;border-radius:14px;padding:28px 30px;max-width:360px;text-align:center;color:#1f3b2b">' +
      '<div style="font-weight:700;font-size:18px;margin-bottom:8px">1시간 동안 사용하지 않아 잠겼어요</div>' +
      '<div style="font-size:14px;line-height:1.6;margin-bottom:18px">다시 로그인하면 이 화면이 입력하던 그대로 열립니다.</div>' +
      '<a href="' + LOGIN + '" target="_blank" rel="noopener" style="display:inline-block;background:#3f9a63;color:#fff;text-decoration:none;padding:10px 22px;border-radius:9px;font-weight:600">새 창에서 로그인</a>' +
      '<div style="margin-top:12px"><a href="' + LOGIN + '?next=' + encodeURIComponent(here()) + '" style="font-size:13px;color:#3f7a55">이 창에서 로그인(입력 내용 사라짐)</a></div></div>';
    (document.body || root).appendChild(cover);
  }
  function unlock() {
    var s = read();
    if (!locked || !fresh(s, Date.now())) return;
    check(s).then(function () {
      locked = false; lastWrite = 0;
      if (cover && cover.parentNode) cover.parentNode.removeChild(cover);
      cover = null; root.style.visibility = prev;
    }, function () {});
  }
  function tick() { if (locked) unlock(); else if (!fresh(read(), Date.now())) lock(); }

  var s0 = read(), now0 = Date.now();
  if (!fresh(s0, now0) || !window.crypto || !crypto.subtle) { go(); return; }
  check(s0).then(function () {
    root.style.visibility = prev;
    touch(true);
    ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll', 'input'].forEach(function (ev) {
      window.addEventListener(ev, function () { touch(false); }, { capture: true, passive: true });
    });
    window.addEventListener('storage', function (e) { if (e.key === KEY) tick(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
    window.addEventListener('focus', tick);
    setInterval(tick, 3e4);
  }, go);
})();
