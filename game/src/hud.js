'use strict';
/* HUD besar yang terbaca di screenshot: misi, minimap+rute, kompas, peta, layar judul. */
window.PR = window.PR || {};
PR.ui = {};

PR.drawMinimap = function (ctx, G, x, y, w, h) {
  PR.roundRect(ctx, x - 6, y - 6, w + 12, h + 12, 18, 'rgba(8,47,73,0.92)', '#ffd21f', 4);
  const sx = function (wx) { return x + (wx / PR.WORLD_W) * w; };
  const sy = function (wy) { return y + (wy / PR.WORLD_H) * h; };
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#0e7fc4'); grad.addColorStop(1, '#17b8d4');
  PR.roundRect(ctx, x, y, w, h, 13, grad);
  PR.ISLANDS.forEach(function (isl) {
    PR.ellipse(ctx, sx(isl.x), sy(isl.y), Math.max(10, isl.rx / PR.WORLD_W * w),
      Math.max(8, isl.ry / PR.WORLD_H * h), isl.sand);
    PR.ellipse(ctx, sx(isl.x), sy(isl.y), Math.max(7, isl.rx / PR.WORLD_W * w * 0.76),
      Math.max(5, isl.ry / PR.WORLD_H * h * 0.76), isl.grass);
  });
  const obj = PR.objective(G);
  if (obj && G.screen === 'play') {
    ctx.strokeStyle = '#ffd21f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.setLineDash([2, 9]);
    ctx.lineDashOffset = -G.time * 26;
    ctx.beginPath();
    ctx.moveTo(sx(G.player.x), sy(G.player.y));
    ctx.lineTo(sx(obj.x), sy(obj.y));
    ctx.stroke();
    ctx.setLineDash([]);
    PR.text(ctx, '★', sx(obj.x), sy(obj.y), 26, '#ffd21f', 'center', 900, '#8a5a00');
  }
  G.traffic.forEach(function (b) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(sx(b.x), sy(b.y), 3.4, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(sx(G.player.x), sy(G.player.y), 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e63b2e';
  ctx.beginPath(); ctx.arc(sx(G.player.x), sy(G.player.y), 5, 0, Math.PI * 2); ctx.fill();
  PR.text(ctx, 'PETA · M', x + w / 2, y + h + 22, 17, '#ffffff', 'center', 900, 'rgba(8,47,73,0.9)');
};

PR.drawCompass = function (ctx, G, cx, y) {
  const obj = PR.objective(G);
  PR.roundRect(ctx, cx - 190, y - 24, 380, 48, 24, 'rgba(8,47,73,0.88)', 'rgba(255,255,255,0.65)', 3);
  const dirs = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'];
  const heading = G.mode === 'sail' ? G.boat.angle : (G.player.dir > 0 ? 0 : Math.PI);
  for (let i = 0; i < 8; i++) {
    let rel = (i * Math.PI / 4 - Math.PI / 2) - heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) > 1.25) continue;
    PR.text(ctx, dirs[i], cx + rel * 128, y, i === 0 ? 24 : 19,
      i === 0 ? '#ffd21f' : '#ffffff', 'center', 900);
  }
  ctx.fillStyle = '#ffd21f';
  ctx.beginPath();
  ctx.moveTo(cx - 9, y - 30); ctx.lineTo(cx + 9, y - 30); ctx.lineTo(cx, y - 16);
  ctx.closePath(); ctx.fill();
  if (obj && G.screen === 'play') {
    let rel = Math.atan2(obj.y - G.player.y, obj.x - G.player.x) - heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    const mx = cx + Math.max(-168, Math.min(168, rel * 128));
    PR.text(ctx, '★', mx, y - 2, 26, '#ffd21f', 'center', 900, '#8a5a00');
  }
};

PR.drawMissionPanel = function (ctx, G, x, y) {
  const w = 392, h = 138;
  PR.roundRect(ctx, x, y, w, h, 20, 'rgba(255,247,224,0.96)', '#8a5a2b', 5);
  PR.roundRect(ctx, x, y, w, 46, 20, '#e63b2e');
  ctx.fillStyle = '#e63b2e';
  ctx.fillRect(x, y + 26, w, 20);
  const obj = PR.objective(G);
  if (!obj) {
    PR.text(ctx, 'SEMUA MISI SELESAI!', x + w / 2, y + 24, 25, '#ffffff', 'center', 900);
    return;
  }
  const m = obj.mission;
  PR.text(ctx, 'MISI ' + (G.mission + 1) + ' DARI 6', x + 20, y + 24, 24, '#ffffff', 'left', 900);
  /* Enam bintang kemajuan. */
  for (let i = 0; i < 6; i++) {
    PR.text(ctx, '★', x + w - 24 - (5 - i) * 30, y + 24, 26,
      i < G.delivered ? '#ffd21f' : 'rgba(255,255,255,0.4)', 'center', 900);
  }
  const verb = G.phase === 'pickup' ? 'Ambil' : 'Antar';
  PR.text(ctx, verb + ': ' + m.item, x + 20, y + 74, 27, '#5f3a17', 'left', 900);
  const dx = obj.x - G.player.x, dy = obj.y - G.player.y;
  const dist = Math.round(Math.sqrt(dx * dx + dy * dy) / 10);
  PR.text(ctx, '★ ' + obj.isl.name + ' · ' + dist + ' m · +' + m.reward, x + 20, y + 110, 22, '#0b6fb8', 'left', 800);
  /* Petunjuk konteks besar. */
  let hint = '';
  if (G.mode === 'walk' && PR.nearBoat(G)) hint = 'Tekan E — naik perahu layar';
  else if (G.mode === 'sail' && PR.nearestDockEnd(G) >= 0) hint = 'Tekan E — turun di dermaga';
  else if (G.mode === 'sail') hint = 'Berlayar mengikuti rute emas';
  else hint = 'Jalan kaki mengikuti rute emas';
  PR.roundRect(ctx, x, y + h + 12, w, 44, 22, 'rgba(8,47,73,0.92)', '#ffd21f', 3);
  PR.text(ctx, hint, x + w / 2, y + h + 35, 21, '#ffffff', 'center', 800);
};

PR.drawScoreBar = function (ctx, G, x, y) {
  PR.roundRect(ctx, x, y, 300, 52, 26, 'rgba(8,47,73,0.92)', 'rgba(255,255,255,0.6)', 3);
  ctx.fillStyle = '#ffd21f';
  ctx.beginPath(); ctx.arc(x + 34, y + 26, 16, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c98a00'; ctx.lineWidth = 3; ctx.stroke();
  PR.text(ctx, '★', x + 34, y + 27, 19, '#c98a00');
  PR.text(ctx, String(G.coins), x + 60, y + 27, 27, '#ffffff', 'left', 900);
  PR.text(ctx, 'SKOR ' + G.score, x + 288, y + 27, 22, '#ffe9b8', 'right', 900);
};

PR.drawTitleBanner = function (ctx, W) {
  /* Papan nama kayu raksasa di atas adegan sampul. */
  const w = Math.min(860, W - 560), x = W / 2 - w / 2, y = 14;
  PR.roundRect(ctx, x, y, w, 96, 22, '#8a5a2b', '#5f3a17', 6);
  PR.roundRect(ctx, x + 9, y + 9, w - 18, 78, 16, '#a9713a');
  ctx.strokeStyle = 'rgba(90,50,20,0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 16, y + 48); ctx.lineTo(x + w - 16, y + 48); ctx.stroke();
  PR.text(ctx, 'PELABUHAN REMPAH', W / 2, y + 50, 58, '#fff7e0', 'center', 900, '#5f3a17');
  PR.text(ctx, '★', x + 40, y + 50, 36, '#ffd21f');
  PR.text(ctx, '★', x + w - 40, y + 50, 36, '#ffd21f');
};

PR.drawHUD = function (ctx, G, W, H) {
  if (G.showTitleBanner) PR.drawTitleBanner(ctx, W);
  PR.drawMissionPanel(ctx, G, 18, G.showTitleBanner ? 126 : 18);
  PR.drawScoreBar(ctx, G, 18, (G.showTitleBanner ? 126 : 18) + 206);
  const mapW = 252, mapH = 189;
  PR.drawMinimap(ctx, G, W - mapW - 24, 24, mapW, mapH);
  PR.ui.mapBtn = { x: W - mapW - 30, y: 18, w: mapW + 12, h: mapH + 46 };
  /* Di adegan sampul kompas disembunyikan supaya tidak tertutup papan judul;
     di adegan lain kompas tetap di tengah atas. */
  if (!G.showTitleBanner) PR.drawCompass(ctx, G, W / 2, 42);
  /* Bilah kendali bawah. */
  const label = 'WASD / Panah: gerak   ·   E: naik–turun perahu   ·   M: peta besar   ·   Klik: tuju titik';
  ctx.font = '800 20px "Trebuchet MS", Verdana, sans-serif';
  const tw = ctx.measureText(label).width + 52;
  PR.roundRect(ctx, W / 2 - tw / 2, H - 62, tw, 46, 23, 'rgba(8,47,73,0.90)', 'rgba(255,255,255,0.55)', 3);
  PR.text(ctx, label, W / 2, H - 38, 20, '#ffffff', 'center', 800);
  /* Toast tengah bawah. */
  if (G.toast && G.time < G.toastUntil) {
    ctx.font = '900 25px "Trebuchet MS", Verdana, sans-serif';
    const w2 = Math.min(W - 80, ctx.measureText(G.toast).width + 64);
    PR.roundRect(ctx, W / 2 - w2 / 2, H - 138, w2, 56, 28, 'rgba(230,59,46,0.96)', '#ffffff', 4);
    PR.text(ctx, G.toast, W / 2, H - 109, 25, '#ffffff', 'center', 900);
  }
};

PR.drawBigMap = function (ctx, G, W, H) {
  ctx.fillStyle = 'rgba(4,32,52,0.72)';
  ctx.fillRect(0, 0, W, H);
  const x = 56, y = 44, w = W - 112, h = H - 128;
  PR.roundRect(ctx, x - 10, y - 10, w + 20, h + 20, 26, '#8a5a2b', '#5f3a17', 6);
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#0e7fc4'); grad.addColorStop(1, '#17b8d4');
  PR.roundRect(ctx, x, y, w, h, 20, grad);
  const sx = function (wx) { return x + (wx / PR.WORLD_W) * w; };
  const sy = function (wy) { return y + (wy / PR.WORLD_H) * h; };
  const obj = PR.objective(G);
  if (obj) {
    ctx.strokeStyle = 'rgba(120,70,0,0.5)'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.setLineDash([3, 24]); ctx.lineDashOffset = -G.time * 50;
    ctx.beginPath(); ctx.moveTo(sx(G.player.x), sy(G.player.y)); ctx.lineTo(sx(obj.x), sy(obj.y)); ctx.stroke();
    ctx.strokeStyle = '#ffd21f'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(sx(G.player.x), sy(G.player.y)); ctx.lineTo(sx(obj.x), sy(obj.y)); ctx.stroke();
    ctx.setLineDash([]);
  }
  PR.ISLANDS.forEach(function (isl) {
    const rx = isl.rx / PR.WORLD_W * w, ry = isl.ry / PR.WORLD_H * h;
    PR.ellipse(ctx, sx(isl.x), sy(isl.y), rx * 1.14, ry * 1.14, 'rgba(120,240,220,0.5)');
    PR.ellipse(ctx, sx(isl.x), sy(isl.y), rx, ry, isl.sand);
    PR.ellipse(ctx, sx(isl.x), sy(isl.y), rx * 0.84, ry * 0.84, isl.grass);
    PR.ellipse(ctx, sx(isl.x) - rx * 0.2, sy(isl.y) - ry * 0.2, rx * 0.45, ry * 0.42, isl.grass2);
    const dock = PR.dockPoints(isl);
    ctx.strokeStyle = '#a06a35'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx(dock.base.x), sy(dock.base.y));
    ctx.lineTo(sx(dock.end.x), sy(dock.end.y));
    ctx.stroke();
    PR.text(ctx, isl.name.toUpperCase(), sx(isl.x), sy(isl.y) - ry - 20, 25, '#ffffff', 'center', 900, '#0b4a73');
    PR.text(ctx, isl.sub, sx(isl.x), sy(isl.y) + 4, 18, '#ffffff', 'center', 800, 'rgba(11,74,115,0.85)');
  });
  if (obj) PR.text(ctx, '★', sx(obj.x), sy(obj.y), 46, '#ffd21f', 'center', 900, '#8a5a00');
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(sx(G.player.x), sy(G.player.y), 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e63b2e';
  ctx.beginPath(); ctx.arc(sx(G.player.x), sy(G.player.y), 8, 0, Math.PI * 2); ctx.fill();
  PR.text(ctx, 'KAMU', sx(G.player.x), sy(G.player.y) - 30, 20, '#ffffff', 'center', 900, '#0b4a73');
  /* Legenda dan judul peta. */
  PR.roundRect(ctx, x + 22, y + h - 104, 430, 82, 16, 'rgba(255,247,224,0.96)', '#8a5a2b', 4);
  PR.text(ctx, '★  tujuan misi        ●  posisi kamu', x + 44, y + h - 78, 21, '#5f3a17', 'left', 800);
  PR.text(ctx, 'rute emas antar pulau', x + 98, y + h - 44, 21, '#5f3a17', 'left', 800);
  ctx.strokeStyle = '#ffd21f'; ctx.lineWidth = 6; ctx.setLineDash([3, 12]);
  ctx.beginPath(); ctx.moveTo(x + 52, y + h - 44); ctx.lineTo(x + 86, y + h - 44); ctx.stroke();
  ctx.setLineDash([]);
  PR.text(ctx, 'PETA KEPULAUAN REMPAH', W / 2, y + h + 44, 34, '#ffffff', 'center', 900, '#0b4a73');
  PR.text(ctx, 'Tekan M atau klik untuk kembali', W - 240, y + h + 44, 20, '#ffe9b8', 'center', 800);
};

PR.drawTitle = function (ctx, G, W, H) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(4,40,70,0.30)');
  grad.addColorStop(0.55, 'rgba(4,40,70,0.10)');
  grad.addColorStop(1, 'rgba(4,40,70,0.55)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  PR.text(ctx, 'PELABUHAN', W / 2, 118, 104, '#fff7e0', 'center', 900, '#5f3a17');
  PR.text(ctx, 'REMPAH', W / 2, 224, 104, '#ffd21f', 'center', 900, '#5f3a17');
  PR.roundRect(ctx, W / 2 - 430, 282, 860, 52, 26, 'rgba(230,59,46,0.96)', '#ffffff', 4);
  PR.text(ctx, 'Jelajahi 7 pulau · berlayar · antar 6 muatan rempah', W / 2, 309, 27, '#ffffff', 'center', 900);
  const bw = 340, bh = 84, bx = W / 2 - bw / 2, by = H - 218;
  const pulse = 1 + Math.sin(G.time * 3.2) * 0.02;
  ctx.save();
  ctx.translate(W / 2, by + bh / 2);
  ctx.scale(pulse, pulse);
  PR.roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 42, '#12b76a', '#ffffff', 6);
  PR.text(ctx, '▶  MULAI BERLAYAR', 0, 2, 34, '#ffffff', 'center', 900);
  ctx.restore();
  PR.ui.startBtn = { x: bx, y: by, w: bw, h: bh };
  PR.roundRect(ctx, W / 2 - 470, H - 108, 940, 62, 31, 'rgba(8,47,73,0.92)', 'rgba(255,255,255,0.6)', 3);
  PR.text(ctx, 'WASD / Panah: jalan & berlayar   ·   E: naik–turun perahu   ·   M: peta   ·   Klik: tuju titik',
    W / 2, H - 76, 22, '#ffffff', 'center', 800);
};

PR.drawWin = function (ctx, G, W, H) {
  ctx.fillStyle = 'rgba(4,40,70,0.55)';
  ctx.fillRect(0, 0, W, H);
  const w = 720, h = 460, x = W / 2 - w / 2, y = H / 2 - h / 2;
  PR.roundRect(ctx, x, y, w, h, 30, '#fff7e0', '#8a5a2b', 7);
  PR.roundRect(ctx, x, y, w, 96, 30, '#12b76a');
  ctx.fillStyle = '#12b76a'; ctx.fillRect(x, y + 60, w, 36);
  PR.text(ctx, '★ PELAYARAN SELESAI! ★', W / 2, y + 50, 42, '#ffffff', 'center', 900);
  PR.text(ctx, 'Keenam muatan rempah terkirim ke seluruh kepulauan.', W / 2, y + 146, 25, '#5f3a17', 'center', 800);
  for (let i = 0; i < 6; i++) {
    PR.text(ctx, '★', W / 2 - 150 + i * 60, y + 212, 52, '#ffd21f', 'center', 900, '#c98a00');
  }
  PR.text(ctx, 'Koin terkumpul: ' + G.coins, W / 2, y + 282, 32, '#0b6fb8', 'center', 900);
  PR.text(ctx, 'Skor akhir: ' + G.score, W / 2, y + 332, 32, '#e63b2e', 'center', 900);
  const bw = 320, bh = 72, bx = W / 2 - bw / 2, by = y + h - 104;
  PR.roundRect(ctx, bx, by, bw, bh, 36, '#e63b2e', '#ffffff', 5);
  PR.text(ctx, 'MAIN LAGI', W / 2, by + bh / 2 + 1, 30, '#ffffff', 'center', 900);
  PR.ui.againBtn = { x: bx, y: by, w: bw, h: bh };
};
