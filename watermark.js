// 受験ページの透かし（スクリーンショットが出回ったときに、どの受験者の画面か分かるようにする）
// 画面全体に「No.番号・面接ID先頭・日時」を薄く斜めにくり返し重ねる。操作は邪魔しない（pointer-events:none）。
// 受験番号は URL の ?no= か、ページ内の #candidate-no の入力から取る。名前は受験ページから読めないので出さない。
(function () {
  'use strict';
  var params = new URLSearchParams(window.location.search);
  var sessionShort = String(params.get('session') || '').replace(/[^0-9a-zA-Z]/g, '').slice(0, 8);
  var layer = null;

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function currentNo() {
    var input = document.getElementById('candidate-no');
    var v = input && input.value ? input.value : (params.get('no') || '');
    return String(v).replace(/[^0-9A-Za-z-]/g, '').slice(0, 10);
  }

  function label() {
    var d = new Date();
    var parts = [];
    var no = currentNo();
    parts.push(no ? 'No.' + no : 'No.-');
    if (sessionShort) parts.push(sessionShort);
    parts.push(d.getFullYear() + '/' + pad(d.getMonth() + 1) + '/' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()));
    return parts.join('  ');
  }

  function escapeXml(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function render() {
    if (!layer) return;
    var text = escapeXml(label());
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="340" height="170">' +
      '<text x="10" y="95" transform="rotate(-24 170 85)" fill="#000" fill-opacity="0.11" ' +
      'font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="700">' + text + '</text></svg>';
    layer.style.backgroundImage = 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }

  function mount() {
    layer = document.createElement('div');
    layer.id = 'test-watermark';
    layer.setAttribute('aria-hidden', 'true');
    var s = layer.style;
    s.position = 'fixed';
    s.top = '0';
    s.left = '0';
    s.right = '0';
    s.bottom = '0';
    s.pointerEvents = 'none';
    s.zIndex = '2147483647';
    s.backgroundRepeat = 'repeat';
    document.body.appendChild(layer);
    render();
    document.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'candidate-no') render();
    }, true);
    document.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'candidate-no') render();
    }, true);
    setInterval(render, 30000);
    // アプリ側が番号欄に値を入れた後（?no= の取り込み）にも合わせる
    setTimeout(render, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
