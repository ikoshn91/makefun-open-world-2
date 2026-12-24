'use strict';
/* Titik masuk: siapkan canvas, jalankan loop, gambar dunia + HUD setiap bingkai. */
(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  let G = PR.newGame();

  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) PR.applyShot(G, shot);

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    draw();
  }

  function draw() {
    const W = canvas.width, H = canvas.height;
    PR.drawWorld(ctx, G, W, H);
    if (G.screen === 'title') PR.drawTitle(ctx, G, W, H);
    else if (G.mapOpen) PR.drawBigMap(ctx, G, W, H);
    else {
      PR.drawHUD(ctx, G, W, H);
      if (G.screen === 'win') PR.drawWin(ctx, G, W, H);
    }
  }

  PR.bindInput(canvas, function () { return G; }, function () {
    G = PR.newGame();
    G.screen = 'play';
    PR.toast(G, 'Ambil Kain Tenun Pelangi di tanda seru!');
  });

  window.addEventListener('resize', resize);
  resize();
  draw();

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (G.screen === 'title') G.time += dt;
    else PR.update(G, dt);
    draw();
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
})();
