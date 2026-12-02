(function () {
  var canvas = document.getElementById('bgCanvas');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var w = 0, h = 0, t = 0, last = 0, visible = true, raf = null;

  var series = [
    { base: .60, amp: .09, speed: .45, phase: 0.0, alpha: .90, width: 2.2 },
    { base: .72, amp: .07, speed: .30, phase: 2.1, alpha: .45, width: 1.6 },
    { base: .46, amp: .10, speed: .22, phase: 4.2, alpha: .25, width: 1.2 }
  ];

  function rgb() {
    var hex = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim().replace('#', '');
    if (hex.length !== 6) hex = 'FF4FA3';
    return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function yAt(s, x) {
    return h * s.base + h * s.amp * (
      Math.sin(x * 0.010 + t * s.speed + s.phase) +
      0.5 * Math.sin(x * 0.027 - t * s.speed * 1.3 + s.phase * 2) +
      0.25 * Math.sin(x * 0.063 + t * s.speed * 2.1)
    );
  }

  function draw() {
    var c = rgb();
    var k = document.documentElement.getAttribute('data-theme') === 'light' ? 0.55 : 1;
    ctx.clearRect(0, 0, w, h);

    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(c, 0.07 * k);
    ctx.beginPath();
    for (var gx = 0; gx <= w; gx += 64) { ctx.moveTo(gx, 0); ctx.lineTo(gx, h); }
    for (var gy = 0; gy <= h; gy += 64) { ctx.moveTo(0, gy); ctx.lineTo(w, gy); }
    ctx.stroke();

    var bw = 14, gap = 10, n = Math.ceil(w / (bw + gap));
    for (var i = 0; i < n; i++) {
      var bh = h * (0.05 + 0.09 * (0.5 + 0.5 * Math.sin(i * 0.55 + t * 0.7)) + 0.04 * (0.5 + 0.5 * Math.sin(i * 1.3 - t * 0.4)));
      ctx.fillStyle = rgba(c, 0.10 * k);
      ctx.fillRect(i * (bw + gap), h - bh, bw, bh);
    }

    series.forEach(function (s, idx) {
      ctx.beginPath();
      for (var x = 0; x <= w; x += 8) {
        var y = yAt(s, x);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.lineWidth = s.width;
      ctx.strokeStyle = rgba(c, s.alpha * k);
      ctx.shadowColor = rgba(c, 0.9);
      ctx.shadowBlur = idx === 0 ? 14 : 6;
      ctx.stroke();
      ctx.shadowBlur = 0;
    });

    var mx = w * 0.78, my = yAt(series[0], mx);
    ctx.fillStyle = rgba(c, k);
    ctx.shadowColor = rgba(c, 1);
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(mx, my, 4 + 2 * Math.sin(t * 3), 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  function loop(ts) {
    if (!visible) { raf = null; return; }
    var dt = last ? Math.min((ts - last) / 1000, 0.05) : 0;
    last = ts; t += dt;
    draw();
    raf = requestAnimationFrame(loop);
  }
  function start() { if (!raf && !reduce) { last = 0; raf = requestAnimationFrame(loop); } }

  resize(); draw();
  window.addEventListener('resize', function () { resize(); draw(); });
  document.addEventListener('click', function () { setTimeout(draw, 60); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) start(); }).observe(canvas);
  }
  document.addEventListener('visibilitychange', function () { visible = !document.hidden; if (visible) start(); });
  start();
})();
