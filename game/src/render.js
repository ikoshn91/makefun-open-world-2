'use strict';
/* Menggambar dunia: laut, pulau padat detail, dermaga, perahu layar besar, tokoh, rute emas. */
window.PR = window.PR || {};

PR.ellipse = function (ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
};

PR.roundRect = function (ctx, x, y, w, h, r, fill, stroke, lineWidth) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth || 3; ctx.stroke(); }
};

PR.text = function (ctx, str, x, y, size, color, align, weight, outline) {
  ctx.font = (weight || 800) + ' ' + size + 'px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  if (outline) {
    ctx.lineWidth = Math.max(3, size / 7);
    ctx.strokeStyle = outline;
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
};

PR.drawSea = function (ctx, G, view) {
  const grad = ctx.createLinearGradient(0, view.y0, 0, view.y1);
  grad.addColorStop(0, '#0b6fb8');
  grad.addColorStop(0.55, '#0e94cf');
  grad.addColorStop(1, '#17b8d4');
  ctx.fillStyle = grad;
  ctx.fillRect(view.x0 - 60, view.y0 - 60, view.x1 - view.x0 + 120, view.y1 - view.y0 + 120);
  /* Petak air dangkal toska di sekitar pulau. */
  PR.ISLANDS.forEach(function (isl) {
    PR.ellipse(ctx, isl.x, isl.y, isl.rx * 1.34, isl.ry * 1.34, 'rgba(64,224,208,0.34)');
    PR.ellipse(ctx, isl.x, isl.y, isl.rx * 1.16, isl.ry * 1.16, 'rgba(120,240,220,0.40)');
  });
  /* Gelombang kecil berpola tetap, bergeser pelan mengikuti waktu. */
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const step = 150;
  const ox = Math.floor(view.x0 / step) * step, oy = Math.floor(view.y0 / step) * step;
  for (let x = ox; x < view.x1 + step; x += step) {
    for (let y = oy; y < view.y1 + step; y += step) {
      const jx = ((x * 37 + y * 17) % 61) - 30, jy = ((x * 13 + y * 41) % 53) - 26;
      const bob = Math.sin(G.time * 1.6 + (x + y) * 0.01) * 5;
      ctx.beginPath();
      ctx.arc(x + jx, y + jy + bob, 26, Math.PI * 1.12, Math.PI * 1.72);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + jx + 52, y + jy + 34 - bob, 18, Math.PI * 1.12, Math.PI * 1.72);
      ctx.stroke();
    }
  }
  /* Karang warna-warni dan batu di perairan dangkal. */
  G.decor.corals.forEach(function (c) {
    PR.ellipse(ctx, c.x, c.y, c.r, c.r * 0.62, c.c);
    PR.ellipse(ctx, c.x - c.r * 0.3, c.y - c.r * 0.18, c.r * 0.45, c.r * 0.3, 'rgba(255,255,255,0.55)');
  });
  G.decor.rocks.forEach(function (r) {
    PR.ellipse(ctx, r.x, r.y + 5, r.r, r.r * 0.55, 'rgba(0,60,90,0.28)');
    PR.ellipse(ctx, r.x, r.y, r.r, r.r * 0.66, '#8d9aa8');
    PR.ellipse(ctx, r.x - r.r * 0.28, r.y - r.r * 0.22, r.r * 0.5, r.r * 0.32, '#c3cedb');
  });
};

PR.drawIslandBase = function (ctx, G, isl) {
  /* Buih tepi pantai berdenyut. */
  const pulse = 1.045 + Math.sin(G.time * 2 + isl.x) * 0.008;
  PR.ellipse(ctx, isl.x, isl.y, isl.rx * pulse, isl.ry * pulse, 'rgba(255,255,255,0.75)');
  PR.ellipse(ctx, isl.x, isl.y, isl.rx * 1.02, isl.ry * 1.02, isl.sand);
  PR.ellipse(ctx, isl.x, isl.y, isl.rx * 0.94, isl.ry * 0.94, isl.grass);
  PR.ellipse(ctx, isl.x - isl.rx * 0.2, isl.y - isl.ry * 0.22, isl.rx * 0.62, isl.ry * 0.58, isl.grass2);
  PR.ellipse(ctx, isl.x + isl.rx * 0.34, isl.y + isl.ry * 0.3, isl.rx * 0.44, isl.ry * 0.4, 'rgba(255,255,255,0.13)');
  /* Bercak rumput dan bunga supaya tidak ada bidang kosong. */
  const rnd = PR.rng(Math.floor(isl.x + isl.y));
  for (let i = 0; i < 46; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.86;
    const x = isl.x + Math.cos(a) * isl.rx * r, y = isl.y + Math.sin(a) * isl.ry * r;
    if (i % 3 === 0) {
      ctx.fillStyle = ['#ff5d8f', '#ffd166', '#ffffff', '#c77dff'][i % 4];
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff9f1c';
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
    } else {
      PR.ellipse(ctx, x, y, 26 + rnd() * 30, 13 + rnd() * 14, 'rgba(20,120,45,0.20)');
    }
  }
  /* Jalan tanah dari dermaga ke tengah pulau dan mengelilingi pasar. */
  const dock = PR.dockPoints(isl);
  ctx.strokeStyle = '#e8c37a';
  ctx.lineCap = 'round';
  ctx.lineWidth = 46;
  ctx.beginPath();
  ctx.moveTo(dock.base.x, dock.base.y);
  ctx.quadraticCurveTo(isl.x + (dock.base.x - isl.x) * 0.45, isl.y + (dock.base.y - isl.y) * 0.2 - 40,
    isl.x, isl.y + 30);
  ctx.stroke();
  ctx.strokeStyle = '#f2d492';
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.ellipse(isl.x, isl.y + 30, isl.rx * 0.42, isl.ry * 0.4, 0, 0, Math.PI * 2);
  ctx.stroke();
  /* Tema khusus tiap pulau. */
  if (isl.theme === 'rice') {
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = i % 2 ? '#c6e83f' : '#8fd63a';
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.ellipse(isl.x, isl.y - isl.ry * 0.18, isl.rx * (0.78 - i * 0.13), isl.ry * (0.62 - i * 0.1),
        0, Math.PI * 0.95, Math.PI * 2.05);
      ctx.stroke();
    }
  } else if (isl.theme === 'volcano') {
    PR.ellipse(ctx, isl.x, isl.y - isl.ry * 0.34 + 16, 150, 66, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = '#7a5a4a';
    ctx.beginPath();
    ctx.moveTo(isl.x - 150, isl.y - isl.ry * 0.34 + 70);
    ctx.lineTo(isl.x - 42, isl.y - isl.ry * 0.34 - 118);
    ctx.lineTo(isl.x + 42, isl.y - isl.ry * 0.34 - 118);
    ctx.lineTo(isl.x + 150, isl.y - isl.ry * 0.34 + 70);
    ctx.closePath(); ctx.fill();
    PR.ellipse(ctx, isl.x, isl.y - isl.ry * 0.34 - 116, 46, 17, '#ff5a1f');
    PR.ellipse(ctx, isl.x, isl.y - isl.ry * 0.34 - 118, 28, 10, '#ffc21f');
    ctx.strokeStyle = '#ff7b1c'; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(isl.x + 8, isl.y - isl.ry * 0.34 - 108);
    ctx.quadraticCurveTo(isl.x + 66, isl.y - isl.ry * 0.34 - 20, isl.x + 96, isl.y - isl.ry * 0.34 + 62);
    ctx.stroke();
  } else if (isl.theme === 'gold') {
    const grnd = PR.rng(777);
    for (let i = 0; i < 16; i++) {
      const a = grnd() * Math.PI * 2, r = 0.25 + grnd() * 0.55;
      const x = isl.x + Math.cos(a) * isl.rx * r, y = isl.y + Math.sin(a) * isl.ry * r - 30;
      ctx.fillStyle = '#b07a45';
      ctx.beginPath();
      ctx.moveTo(x - 34, y + 22); ctx.lineTo(x, y - 34); ctx.lineTo(x + 34, y + 22);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd21f';
      ctx.beginPath(); ctx.arc(x - 8, y + 2, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 12, y + 12, 5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (isl.theme === 'coral') {
    PR.ellipse(ctx, isl.x, isl.y - isl.ry * 0.3, isl.rx * 0.4, isl.ry * 0.3, '#19c2d8');
    PR.ellipse(ctx, isl.x, isl.y - isl.ry * 0.3, isl.rx * 0.33, isl.ry * 0.23, '#5fe3f2');
    PR.ellipse(ctx, isl.x - 40, isl.y - isl.ry * 0.34, 34, 13, 'rgba(255,255,255,0.65)');
  } else if (isl.theme === 'port') {
    /* Umbul-umbul warna-warni di atas pasar besar. */
    const flagCols = ['#e63b2e', '#f4b400', '#0e9bb5', '#e91e7f', '#12b76a', '#8e44ad'];
    for (let row = 0; row < 2; row++) {
      const yBase = isl.y - isl.ry * (0.34 - row * 0.3);
      ctx.strokeStyle = 'rgba(90,50,20,0.65)'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(isl.x - isl.rx * 0.52, yBase);
      ctx.quadraticCurveTo(isl.x, yBase + 74, isl.x + isl.rx * 0.52, yBase);
      ctx.stroke();
      for (let i = 0; i < 13; i++) {
        const t = i / 12;
        const fx = isl.x - isl.rx * 0.52 + isl.rx * 1.04 * t;
        const fy = yBase + Math.sin(t * Math.PI) * 56;
        ctx.fillStyle = flagCols[(i + row * 3) % flagCols.length];
        ctx.beginPath();
        ctx.moveTo(fx - 15, fy); ctx.lineTo(fx + 15, fy); ctx.lineTo(fx, fy + 34);
        ctx.closePath(); ctx.fill();
      }
    }
  } else if (isl.theme === 'spice') {
    const srnd = PR.rng(4242);
    for (let i = 0; i < 22; i++) {
      const a = srnd() * Math.PI * 2, r = Math.sqrt(srnd()) * 0.8;
      const x = isl.x + Math.cos(a) * isl.rx * r, y = isl.y + Math.sin(a) * isl.ry * r;
      ctx.fillStyle = '#e63946';
      for (let j = 0; j < 5; j++) {
        ctx.beginPath();
        ctx.arc(x + (srnd() - 0.5) * 44, y + (srnd() - 0.5) * 30, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
};

PR.drawDock = function (ctx, isl) {
  const d = PR.dockPoints(isl);
  const dx = d.end.x - d.base.x, dy = d.end.y - d.base.y;
  const len = Math.sqrt(dx * dx + dy * dy);
  const ux = dx / len, uy = dy / len, px = -uy, py = ux;
  /* Bayangan dan papan dermaga. */
  ctx.strokeStyle = 'rgba(0,50,80,0.30)';
  ctx.lineWidth = 62; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(d.base.x + 8, d.base.y + 14); ctx.lineTo(d.end.x + 8, d.end.y + 14); ctx.stroke();
  ctx.strokeStyle = '#a06a35';
  ctx.lineWidth = 56;
  ctx.beginPath(); ctx.moveTo(d.base.x, d.base.y); ctx.lineTo(d.end.x, d.end.y); ctx.stroke();
  ctx.strokeStyle = '#c98a4b';
  ctx.lineWidth = 46;
  ctx.beginPath(); ctx.moveTo(d.base.x, d.base.y); ctx.lineTo(d.end.x, d.end.y); ctx.stroke();
  ctx.strokeStyle = 'rgba(90,50,20,0.55)';
  ctx.lineWidth = 4;
  for (let t = 12; t < len; t += 34) {
    const x = d.base.x + ux * t, y = d.base.y + uy * t;
    ctx.beginPath();
    ctx.moveTo(x - px * 24, y - py * 24);
    ctx.lineTo(x + px * 24, y + py * 24);
    ctx.stroke();
  }
  /* Tiang tambat, peti, dan tong di ujung dermaga. */
  [-1, 1].forEach(function (side) {
    [0.25, 0.6, 0.97].forEach(function (t) {
      const x = d.base.x + dx * t + px * 30 * side, y = d.base.y + dy * t + py * 30 * side;
      ctx.fillStyle = '#6e451f';
      ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#96622c';
      ctx.beginPath(); ctx.arc(x - 2, y - 3, 5, 0, Math.PI * 2); ctx.fill();
    });
  });
  const crate = function (x, y, s, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
    ctx.strokeStyle = 'rgba(90,50,20,0.7)'; ctx.lineWidth = 3;
    ctx.strokeRect(x - s / 2, y - s / 2, s, s);
    ctx.beginPath();
    ctx.moveTo(x - s / 2, y - s / 2); ctx.lineTo(x + s / 2, y + s / 2);
    ctx.moveTo(x + s / 2, y - s / 2); ctx.lineTo(x - s / 2, y + s / 2);
    ctx.stroke();
  };
  crate(d.base.x + px * 52, d.base.y + py * 52, 44, '#d9a45b');
  crate(d.base.x + px * 96 + ux * 18, d.base.y + py * 96 + uy * 18, 36, '#c98a4b');
  ctx.fillStyle = '#8e5a2b';
  ctx.beginPath(); ctx.arc(d.base.x - px * 54, d.base.y - py * 54, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5f3a17'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(d.base.x - px * 54, d.base.y - py * 54, 14, 0, Math.PI * 2); ctx.stroke();
};

PR.drawHouse = function (ctx, h) {
  const x = h.x, y = h.y, w = h.w, hh = h.h;
  PR.ellipse(ctx, x + 10, y + hh * 0.52, w * 0.58, 20, 'rgba(0,70,30,0.25)');
  ctx.fillStyle = h.wall;
  ctx.fillRect(x - w / 2, y - hh * 0.12, w, hh * 0.62);
  ctx.strokeStyle = 'rgba(90,50,20,0.45)'; ctx.lineWidth = 3;
  ctx.strokeRect(x - w / 2, y - hh * 0.12, w, hh * 0.62);
  /* Atap besar jenuh dengan bubungan dan garis genteng. */
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.62, y - hh * 0.1);
  ctx.lineTo(x, y - hh * 0.78);
  ctx.lineTo(x + w * 0.62, y - hh * 0.1);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.4, y - hh * 0.34); ctx.lineTo(x + w * 0.4, y - hh * 0.34);
  ctx.moveTo(x - w * 0.22, y - hh * 0.55); ctx.lineTo(x + w * 0.22, y - hh * 0.55);
  ctx.stroke();
  /* Pintu dan jendela bercahaya. */
  ctx.fillStyle = '#6e451f';
  ctx.fillRect(x - 13, y + hh * 0.08, 26, hh * 0.42);
  ctx.fillStyle = '#ffe27a';
  ctx.fillRect(x - w * 0.38, y + hh * 0.04, 22, 22);
  ctx.fillRect(x + w * 0.38 - 22, y + hh * 0.04, 22, 22);
  ctx.strokeStyle = '#6e451f'; ctx.lineWidth = 3;
  ctx.strokeRect(x - w * 0.38, y + hh * 0.04, 22, 22);
  ctx.strokeRect(x + w * 0.38 - 22, y + hh * 0.04, 22, 22);
};

PR.drawTree = function (ctx, t) {
  PR.ellipse(ctx, t.x + 8, t.y + t.r * 0.72, t.r * 0.9, t.r * 0.34, 'rgba(0,70,30,0.25)');
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(t.x - 6, t.y + t.r * 0.2, 12, t.r * 0.62);
  if (t.pine) {
    ctx.fillStyle = '#0f7a4d';
    for (let i = 0; i < 3; i++) {
      const w = t.r * (1.15 - i * 0.26), top = t.y - t.r * (0.5 + i * 0.62);
      ctx.beginPath();
      ctx.moveTo(t.x - w, top + t.r * 0.85);
      ctx.lineTo(t.x, top);
      ctx.lineTo(t.x + w, top + t.r * 0.85);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(t.x - t.r * 0.3, t.y - t.r * 1.35);
    ctx.lineTo(t.x, t.y - t.r * 1.74);
    ctx.lineTo(t.x + t.r * 0.3, t.y - t.r * 1.35);
    ctx.closePath(); ctx.fill();
  } else {
    const greens = ['#159947', '#22b84f', '#0e8a5f'];
    const base = greens[Math.floor(t.hue * 3) % 3];
    ctx.fillStyle = base;
    [[0, -0.35, 1], [-0.55, 0.05, 0.72], [0.55, 0.05, 0.72], [0, 0.28, 0.8]].forEach(function (o) {
      ctx.beginPath();
      ctx.arc(t.x + o[0] * t.r, t.y + o[1] * t.r, t.r * o[2] * 0.72, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.arc(t.x - t.r * 0.3, t.y - t.r * 0.62, t.r * 0.34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffcf3f';
    for (let i = 0; i < 4; i++) {
      const a = t.hue * 6.28 + i * 1.7;
      ctx.beginPath();
      ctx.arc(t.x + Math.cos(a) * t.r * 0.55, t.y + Math.sin(a) * t.r * 0.4, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
};

PR.drawStall = function (ctx, s) {
  PR.ellipse(ctx, s.x + 6, s.y + 34, 58, 16, 'rgba(0,70,30,0.25)');
  ctx.fillStyle = '#d9a45b';
  ctx.fillRect(s.x + 48, s.y + 8, 34, 34);
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3;
  ctx.strokeRect(s.x + 48, s.y + 8, 34, 34);
  ctx.fillStyle = '#8e5a2b';
  ctx.beginPath(); ctx.arc(s.x - 62, s.y + 24, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5f3a17';
  ctx.beginPath(); ctx.arc(s.x - 62, s.y + 24, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(s.x - 46, s.y + 2, 92, 34);
  /* Barang dagangan warna-warni di meja kios. */
  const goods = ['#e63b2e', '#f4b400', '#12b76a', '#e91e7f', '#f2761d', '#8e44ad'];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = goods[i];
    ctx.beginPath(); ctx.arc(s.x - 36 + i * 15, s.y + 12, 8, 0, Math.PI * 2); ctx.fill();
  }
  /* Tenda bergaris besar. */
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? s.c2 : s.c1;
    ctx.beginPath();
    ctx.moveTo(s.x - 58 + i * 19.4, s.y + 4);
    ctx.lineTo(s.x - 30 + i * 10, s.y - 52);
    ctx.lineTo(s.x - 20 + i * 10, s.y - 52);
    ctx.lineTo(s.x - 39 + i * 19.4, s.y + 4);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(90,50,20,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(s.x - 58, s.y + 4); ctx.lineTo(s.x, s.y - 56); ctx.lineTo(s.x + 58, s.y + 4);
  ctx.stroke();
};

PR.drawLighthouse = function (ctx, G) {
  const isl = PR.ISLANDS[0];
  /* Pantai barat daya: utuh terlihat di sampul, tidak di belakang panel misi. */
  const x = isl.x - isl.rx * 0.64, y = isl.y + isl.ry * 0.55;
  PR.ellipse(ctx, x + 16, y + 66, 74, 22, 'rgba(0,70,30,0.28)');
  /* Sinar lampu berputar. */
  const a = G.time * 0.7;
  ctx.fillStyle = 'rgba(255,240,150,0.30)';
  ctx.beginPath();
  ctx.moveTo(x, y - 150);
  ctx.lineTo(x + Math.cos(a) * 330, y - 150 + Math.sin(a) * 120 - 46);
  ctx.lineTo(x + Math.cos(a) * 330, y - 150 + Math.sin(a) * 120 + 46);
  ctx.closePath(); ctx.fill();
  /* Badan menara bergaris merah-putih. */
  for (let i = 0; i < 5; i++) {
    const wTop = 34 - i * 2.4, wBot = 36.4 - i * 2.4;
    const yTop = y + 62 - (i + 1) * 42, yBot = y + 62 - i * 42;
    ctx.fillStyle = i % 2 ? '#ffffff' : '#e63b2e';
    ctx.beginPath();
    ctx.moveTo(x - wBot, yBot); ctx.lineTo(x - wTop, yTop);
    ctx.lineTo(x + wTop, yTop); ctx.lineTo(x + wBot, yBot);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#264653';
  ctx.fillRect(x - 30, y - 166, 60, 20);
  ctx.fillStyle = '#ffe27a';
  ctx.beginPath(); ctx.arc(x, y - 156, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e63b2e';
  ctx.beginPath();
  ctx.moveTo(x - 38, y - 166); ctx.lineTo(x, y - 202); ctx.lineTo(x + 38, y - 166);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e451f';
  ctx.fillRect(x - 11, y + 24, 22, 38);
};

PR.drawBoat = function (ctx, x, y, angle, scale, sailColor, isPlayer, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 2 + x * 0.01) * 3);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  /* Buih dan bayangan lambung. */
  PR.ellipse(ctx, 0, 14, 118, 40, 'rgba(0,60,90,0.30)');
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(0, 8, 116, 38, 0, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
  /* Lambung kayu besar. */
  ctx.fillStyle = '#8a4b1f';
  ctx.beginPath();
  ctx.moveTo(-104, 0);
  ctx.quadraticCurveTo(-70, 40, 6, 42);
  ctx.quadraticCurveTo(84, 40, 122, 0);
  ctx.quadraticCurveTo(84, -40, 6, -42);
  ctx.quadraticCurveTo(-70, -40, -104, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c98a4b';
  ctx.beginPath();
  ctx.moveTo(-88, 0);
  ctx.quadraticCurveTo(-56, 30, 8, 31);
  ctx.quadraticCurveTo(72, 30, 104, 0);
  ctx.quadraticCurveTo(72, -30, 8, -31);
  ctx.quadraticCurveTo(-56, -30, -88, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,20,0.5)'; ctx.lineWidth = 3;
  [-16, 0, 16].forEach(function (o) {
    ctx.beginPath(); ctx.moveTo(-78, o); ctx.quadraticCurveTo(0, o * 1.5, 92, o * 0.4); ctx.stroke();
  });
  /* Peti muatan dan tong. */
  ctx.fillStyle = '#d9a45b'; ctx.fillRect(-72, -18, 36, 36);
  ctx.strokeStyle = '#8a5a2b'; ctx.strokeRect(-72, -18, 36, 36);
  ctx.fillStyle = '#e63b2e'; ctx.fillRect(-30, 8, 28, 24);
  ctx.fillStyle = '#0e9bb5';
  ctx.beginPath(); ctx.arc(58, 14, 15, 0, Math.PI * 2); ctx.fill();
  /* Tiang dan layar raksasa. */
  ctx.strokeStyle = '#5f3a17'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(6, -168); ctx.stroke();
  ctx.fillStyle = '#fff7e0';
  ctx.beginPath();
  ctx.moveTo(12, -164);
  ctx.quadraticCurveTo(96, -96, 88, -14);
  ctx.lineTo(12, -14);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(160,120,60,0.6)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = sailColor;
  ctx.beginPath();
  ctx.moveTo(12, -118);
  ctx.quadraticCurveTo(66, -84, 78, -44);
  ctx.lineTo(12, -44);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, -158);
  ctx.quadraticCurveTo(-62, -104, -58, -16);
  ctx.lineTo(0, -16);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(160,120,60,0.6)'; ctx.stroke();
  /* Bendera di puncak tiang. */
  ctx.fillStyle = isPlayer ? '#ffd21f' : sailColor;
  ctx.beginPath();
  ctx.moveTo(6, -168); ctx.lineTo(52, -156); ctx.lineTo(6, -142);
  ctx.closePath(); ctx.fill();
  ctx.restore();
};

PR.drawPerson = function (ctx, x, y, opts) {
  const s = opts.scale || 1;
  const bob = opts.moving ? Math.abs(Math.sin(opts.phase)) * 5 : Math.sin(opts.phase) * 1.5;
  PR.ellipse(ctx, x, y + 26 * s, 24 * s, 9 * s, 'rgba(0,60,40,0.30)');
  if (opts.ring) {
    ctx.strokeStyle = '#ffd21f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(x, y + 26 * s, 34 * s, 14 * s, 0, 0, Math.PI * 2); ctx.stroke();
  }
  const swing = opts.moving ? Math.sin(opts.phase) * 11 * s : 0;
  ctx.strokeStyle = '#264653'; ctx.lineWidth = 9 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 7 * s, y + 8 * s); ctx.lineTo(x - 8 * s + swing, y + 26 * s);
  ctx.moveTo(x + 7 * s, y + 8 * s); ctx.lineTo(x + 8 * s - swing, y + 26 * s);
  ctx.stroke();
  /* Badan berbaju cerah. */
  ctx.fillStyle = opts.shirt;
  PR.roundRect(ctx, x - 17 * s, y - 26 * s - bob, 34 * s, 40 * s, 12 * s, opts.shirt);
  ctx.strokeStyle = opts.skin; ctx.lineWidth = 8 * s;
  ctx.beginPath();
  ctx.moveTo(x - 16 * s, y - 16 * s - bob); ctx.lineTo(x - 26 * s, y + 4 * s - bob - swing * 0.6);
  ctx.moveTo(x + 16 * s, y - 16 * s - bob); ctx.lineTo(x + 26 * s, y + 4 * s - bob + swing * 0.6);
  ctx.stroke();
  if (opts.pack) {
    ctx.fillStyle = '#8a5a2b';
    PR.roundRect(ctx, x - 13 * s, y - 20 * s - bob, 26 * s, 28 * s, 7 * s, '#a06a35', '#6e451f', 3);
    ctx.fillStyle = '#ffd21f';
    ctx.beginPath(); ctx.arc(x, y - 6 * s - bob, 6 * s, 0, Math.PI * 2); ctx.fill();
  }
  /* Kepala dan topi jerami lebar. */
  ctx.fillStyle = opts.skin;
  ctx.beginPath(); ctx.arc(x, y - 40 * s - bob, 15 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#264653';
  ctx.beginPath(); ctx.arc(x - 5 * s, y - 40 * s - bob, 2.2 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 5 * s, y - 40 * s - bob, 2.2 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#264653'; ctx.lineWidth = 2.4 * s;
  ctx.beginPath(); ctx.arc(x, y - 35 * s - bob, 6 * s, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  if (opts.hat) {
    ctx.fillStyle = '#f4c542';
    PR.ellipse(ctx, x, y - 50 * s - bob, 27 * s, 9 * s, '#f4c542');
    ctx.beginPath(); ctx.arc(x, y - 50 * s - bob, 14 * s, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#e63b2e';
    ctx.fillRect(x - 14 * s, y - 54 * s - bob, 28 * s, 6 * s);
  } else {
    ctx.fillStyle = opts.hair || '#3a2a1a';
    ctx.beginPath(); ctx.arc(x, y - 45 * s - bob, 15 * s, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  }
};

PR.drawRoute = function (ctx, G) {
  const obj = PR.objective(G);
  if (!obj || G.screen !== 'play') return;
  const from = G.mode === 'sail' ? G.boat : G.player;
  const tx = G.mode === 'sail' ? obj.dockEnd.x : obj.x;
  const ty = G.mode === 'sail' ? obj.dockEnd.y : obj.y;
  ctx.save();
  ctx.strokeStyle = 'rgba(120,70,0,0.55)';
  ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.setLineDash([30, 22]);
  ctx.lineDashOffset = -G.time * 60;
  ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.strokeStyle = '#ffd21f';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.setLineDash([]);
  /* Panah emas di sepanjang rute. */
  const dx = tx - from.x, dy = ty - from.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  const ux = dx / d, uy = dy / d;
  ctx.fillStyle = '#ffd21f';
  for (let t = 190; t < d - 90; t += 230) {
    const x = from.x + ux * t, y = from.y + uy * t;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(uy, ux));
    ctx.beginPath();
    ctx.moveTo(26, 0); ctx.lineTo(-14, -17); ctx.lineTo(-4, 0); ctx.lineTo(-14, 17);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
};

PR.drawMarker = function (ctx, G) {
  const obj = PR.objective(G);
  if (!obj || G.screen !== 'play') return;
  const bounce = Math.sin(G.time * 4) * 9;
  /* Sinar emas penanda tujuan. */
  const grad = ctx.createLinearGradient(0, obj.y - 260, 0, obj.y);
  grad.addColorStop(0, 'rgba(255,210,31,0)');
  grad.addColorStop(1, 'rgba(255,210,31,0.5)');
  ctx.fillStyle = grad;
  ctx.fillRect(obj.x - 26, obj.y - 260, 52, 260);
  ctx.strokeStyle = '#ffd21f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(obj.x, obj.y + 16, 58, 22, 0, 0, Math.PI * 2); ctx.stroke();
  /* Balon tanda seru / tanya besar. */
  ctx.fillStyle = '#e63b2e';
  ctx.beginPath(); ctx.arc(obj.x, obj.y - 118 + bounce, 40, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(obj.x - 14, obj.y - 84 + bounce);
  ctx.lineTo(obj.x, obj.y - 52 + bounce);
  ctx.lineTo(obj.x + 14, obj.y - 84 + bounce);
  ctx.closePath(); ctx.fillStyle = '#e63b2e'; ctx.fill();
  PR.text(ctx, G.phase === 'pickup' ? '!' : '?', obj.x, obj.y - 116 + bounce, 56, '#ffffff', 'center', 900);
};

PR.drawIslandSign = function (ctx, isl) {
  const dock = PR.dockPoints(isl);
  const x = dock.base.x, y = dock.base.y - 78;
  ctx.fillStyle = '#6e451f';
  ctx.fillRect(x - 6, y + 26, 12, 62);
  const w = Math.max(216, isl.name.length * 15.5);
  PR.roundRect(ctx, x - w / 2, y - 28, w, 56, 13, '#8a5a2b', '#5f3a17', 5);
  PR.roundRect(ctx, x - w / 2 + 6, y - 22, w - 12, 44, 9, '#a9713a');
  PR.text(ctx, isl.name.toUpperCase(), x, y - 7, 22, '#fff7e0', 'center', 900);
  PR.text(ctx, isl.sub, x, y + 14, 15, '#ffe9b8', 'center', 700);
};

PR.drawWorld = function (ctx, G, W, H) {
  const zoom = G.cam.zoom;
  const view = {
    x0: G.cam.x - W / 2 / zoom, x1: G.cam.x + W / 2 / zoom,
    y0: G.cam.y - H / 2 / zoom, y1: G.cam.y + H / 2 / zoom
  };
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-G.cam.x, -G.cam.y);

  PR.drawSea(ctx, G, view);
  PR.drawRoute(ctx, G);

  PR.ISLANDS.forEach(function (isl) {
    if (isl.x + isl.rx * 1.4 < view.x0 || isl.x - isl.rx * 1.4 > view.x1 ||
        isl.y + isl.ry * 1.4 < view.y0 || isl.y - isl.ry * 1.4 > view.y1) return;
    PR.drawIslandBase(ctx, G, isl);
    PR.drawDock(ctx, isl);
  });

  /* Jejak buih perahu pemain. */
  G.wake.forEach(function (w) {
    PR.ellipse(ctx, w.x, w.y, 36 * (1.4 - w.life), 12 * (1.4 - w.life),
      'rgba(255,255,255,' + (0.34 * w.life) + ')');
  });

  /* Koin berputar. */
  G.decor.coins.forEach(function (coin) {
    if (coin.taken || coin.x < view.x0 || coin.x > view.x1 || coin.y < view.y0 || coin.y > view.y1) return;
    const squish = Math.abs(Math.cos(G.time * 3.4 + coin.x * 0.02));
    ctx.fillStyle = '#ffd21f';
    ctx.beginPath(); ctx.ellipse(coin.x, coin.y, 8 + squish * 10, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c98a00'; ctx.lineWidth = 3; ctx.stroke();
    PR.text(ctx, '★', coin.x, coin.y + 1, 17, '#c98a00');
  });

  /* Semua benda tegak digambar urut Y supaya tumpang-tindih terasa alami. */
  const sprites = [];
  G.decor.houses.forEach(function (h) { sprites.push({ y: h.y + 30, draw: function () { PR.drawHouse(ctx, h); } }); });
  G.decor.trees.forEach(function (t) { sprites.push({ y: t.y + t.r * 0.7, draw: function () { PR.drawTree(ctx, t); } }); });
  G.decor.stalls.forEach(function (s) { sprites.push({ y: s.y + 36, draw: function () { PR.drawStall(ctx, s); } }); });
  G.decor.npcs.forEach(function (n) {
    sprites.push({ y: n.y + 26, draw: function () {
      PR.drawPerson(ctx, n.x, n.y, { scale: 1.05, shirt: n.shirt, skin: n.skin,
        moving: true, phase: n.phase, hat: false });
    } });
  });
  G.traffic.forEach(function (b) {
    sprites.push({ y: b.y + 30, draw: function () {
      PR.drawBoat(ctx, b.x, b.y, b.angle, 0.82, b.sail, false, G.time);
    } });
  });
  sprites.push({ y: G.boat.y + 34, draw: function () {
    PR.drawBoat(ctx, G.boat.x, G.boat.y, G.boat.angle, 1.22, '#e63b2e', true, G.time);
    if (G.mode === 'sail') {
      PR.drawPerson(ctx, G.boat.x, G.boat.y - 6, { scale: 1.1, shirt: '#0e9bb5', skin: '#c98a5a',
        moving: false, phase: G.time * 2, hat: true, pack: G.phase === 'deliver' });
    }
  } });
  if (G.mode === 'walk') {
    sprites.push({ y: G.player.y + 28, draw: function () {
      PR.drawPerson(ctx, G.player.x, G.player.y, { scale: 1.28, shirt: '#0e9bb5', skin: '#c98a5a',
        moving: G.player.moving, phase: G.player.phase, hat: true, ring: true,
        pack: G.phase === 'deliver' });
      PR.text(ctx, 'KAMU', G.player.x, G.player.y - 92, 24, '#ffffff', 'center', 900, '#0b5a78');
    } });
  }
  sprites.push({ y: PR.ISLANDS[0].y + PR.ISLANDS[0].ry * 0.55 + 66,
    draw: function () { PR.drawLighthouse(ctx, G); } });
  sprites.sort(function (a, b) { return a.y - b.y; });
  sprites.forEach(function (s) { s.draw(); });

  PR.ISLANDS.forEach(function (isl) {
    if (isl.x < view.x0 - 400 || isl.x > view.x1 + 400 || isl.y < view.y0 - 400 || isl.y > view.y1 + 400) return;
    PR.drawIslandSign(ctx, isl);
  });
  PR.drawMarker(ctx, G);

  /* Burung camar melintas. */
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const bx = view.x0 + ((i * 337 + G.time * 46) % (view.x1 - view.x0 + 200)) - 100;
    const by = view.y0 + 70 + ((i * 173) % 300) + Math.sin(G.time * 2 + i) * 12;
    const flap = Math.sin(G.time * 7 + i * 2) * 9;
    ctx.beginPath();
    ctx.moveTo(bx - 20, by + flap);
    ctx.quadraticCurveTo(bx - 7, by - 8, bx, by);
    ctx.quadraticCurveTo(bx + 7, by - 8, bx + 20, by + flap);
    ctx.stroke();
  }
  ctx.restore();
};
