/* 직원 전용 문지기 v1.0 — 내부 도구 <head> 맨 위에 <script src="/staff/gate.js"></script> 한 줄로 사용.
   /staff/ 에서 로그인한 브라우저만 통과시키고, 아니면 로그인 화면으로 보냅니다. */
(function () {
  var KEY = 'tmc_staff_v1', V = '859b019dc96d911d1b02785ff8b82967621e80d53df93dd45aee319e61260136', LOGIN = '/staff/';
  var h = location.hostname;
  if (h === 'localhost' || h === '127.0.0.1' || location.protocol === 'file:') { if (!window.__TMC_GATE_TEST) return; }
  if (location.protocol === 'http:' && !window.__TMC_GATE_TEST) {
    location.replace('https://' + location.host + location.pathname + location.search + location.hash); return;
  }
  var root = document.documentElement, prev = root.style.visibility;
  root.style.visibility = 'hidden';
  function go() {
    var url = LOGIN + '?next=' + encodeURIComponent(location.pathname + location.search + location.hash);
    try { if (window.top !== window.self) { window.top.location.replace(url); return; } } catch (e) {}
    location.replace(url);
  }
  var s = null;
  try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (!s || !s.k || !(s.exp > Date.now()) || !window.crypto || !crypto.subtle) { go(); return; }
  var bytes;
  try { bytes = Uint8Array.from(atob(s.k), function (c) { return c.charCodeAt(0); }); } catch (e) { go(); return; }
  crypto.subtle.digest('SHA-256', bytes).then(function (d) {
    var hex = Array.prototype.map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    if (hex === V) root.style.visibility = prev; else go();
  }, go);
})();
