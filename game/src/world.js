'use strict';
/* Keadaan permainan dan pembaruan dunia: jalan kaki, berlayar, misi, NPC, lalu lintas. */
window.PR = window.PR || {};

PR.newGame = function () {
  const decor = PR.buildDecor();
  const home = PR.dockPoints(PR.ISLANDS[0]);
  const G = {
    decor: decor,
    screen: 'title',            // title | play | win
    mode: 'walk',               // walk | sail
    time: 0,
    player: { x: home.base.x - 60, y: home.base.y - 30, dir: 1, moving: false, phase: 0 },
    boat: { x: home.moor.x, y: home.moor.y, angle: home.angle + Math.PI / 2, dockedAt: 0 },
    cam: { x: PR.ISLANDS[0].x + 90, y: PR.ISLANDS[0].y + 30, zoom: 1.28 },
    mission: 0, phase: 'pickup', // pickup | deliver
    coins: 0, score: 0, delivered: 0,
    toast: '', toastUntil: 0,
    mapOpen: false,
    moveTarget: null,
    keys: {},
    wake: [],
    traffic: [],
    frozen: false,
    showTitleBanner: false
  };
  const routes = [
    [{ x: 1900, y: 1250 }, { x: 2550, y: 780 }, { x: 3300, y: 1150 }, { x: 2600, y: 1700 }],
    [{ x: 2400, y: 2100 }, { x: 3100, y: 2650 }, { x: 3600, y: 1950 }, { x: 2900, y: 1600 }],
    [{ x: 1500, y: 950 }, { x: 2150, y: 420 }, { x: 2750, y: 900 }, { x: 2050, y: 1350 }],
    [{ x: 1250, y: 2450 }, { x: 1850, y: 3050 }, { x: 2650, y: 2900 }, { x: 2050, y: 2250 }],
    [{ x: 3550, y: 700 }, { x: 4050, y: 1300 }, { x: 3850, y: 2050 }, { x: 3300, y: 1500 }]
  ];
  const sailCols = ['#e63b2e', '#0e9bb5', '#f4b400', '#8e44ad', '#12b76a'];
  routes.forEach(function (pts, i) {
    G.traffic.push({ pts: pts, seg: 0, t: i * 0.23, speed: 0.016 + i * 0.0022,
      x: pts[0].x, y: pts[0].y, angle: 0, sail: sailCols[i] });
  });
  return G;
};

PR.objective = function (G) {
  if (G.mission >= PR.MISSIONS.length) return null;
  const m = PR.MISSIONS[G.mission];
  const islIdx = G.phase === 'pickup' ? m.from : m.to;
  const isl = PR.ISLANDS[islIdx];
  const dock = PR.dockPoints(isl);
  return { mission: m, islIdx: islIdx, isl: isl,
    x: dock.base.x, y: dock.base.y, dockEnd: dock.end, moor: dock.moor };
};

PR.toast = function (G, text, secs) {
  G.toast = text;
  G.toastUntil = G.time + (secs || 3.2);
};

PR.canWalk = function (x, y) {
  return !!PR.landAt(x, y, 0.99) || PR.onDock(x, y) >= 0;
};
PR.canSail = function (x, y) {
  return !PR.landAt(x, y, 1.015) && x > 60 && y > 60 && x < PR.WORLD_W - 60 && y < PR.WORLD_H - 60;
};

PR.nearBoat = function (G) {
  const dx = G.player.x - G.boat.x, dy = G.player.y - G.boat.y;
  return Math.sqrt(dx * dx + dy * dy) < 210;
};

PR.nearestDockEnd = function (G) {
  let best = -1, bestD = 260;
  PR.ISLANDS.forEach(function (isl, i) {
    const d = PR.dockPoints(isl);
    const dx = G.boat.x - d.end.x, dy = G.boat.y - d.end.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < bestD) { bestD = dist; best = i; }
  });
  return best;
};

/* E / klik perahu: naik perahu di dermaga, atau turun dan tambat perahu. */
PR.interact = function (G) {
  if (G.screen !== 'play') return;
  if (G.mode === 'walk') {
    if (PR.nearBoat(G)) {
      G.mode = 'sail';
      G.player.x = G.boat.x; G.player.y = G.boat.y;
      G.moveTarget = null;
      PR.toast(G, 'Berlayar! Ikuti rute emas ke tujuan.');
      PR.sfx('splash'); PR.sfx('bell');
    } else {
      PR.toast(G, 'Dekati perahu layar di dermaga, lalu tekan E.');
    }
  } else {
    const idx = PR.nearestDockEnd(G);
    if (idx >= 0) {
      const d = PR.dockPoints(PR.ISLANDS[idx]);
      G.boat.x = d.moor.x; G.boat.y = d.moor.y; G.boat.dockedAt = idx;
      G.boat.angle = d.angle + Math.PI / 2;
      G.mode = 'walk';
      G.player.x = d.end.x; G.player.y = d.end.y;
      G.moveTarget = null;
      PR.toast(G, 'Tiba di ' + PR.ISLANDS[idx].name + '. Jalan ke tanda tujuan!');
      PR.sfx('splash');
    } else {
      PR.toast(G, 'Dekati ujung dermaga pulau, lalu tekan E untuk turun.');
    }
  }
};

PR.checkObjective = function (G) {
  const obj = PR.objective(G);
  if (!obj || G.mode !== 'walk') return;
  const dx = G.player.x - obj.x, dy = G.player.y - obj.y;
  if (Math.sqrt(dx * dx + dy * dy) > 105) return;
  const m = obj.mission;
  if (G.phase === 'pickup') {
    G.phase = 'deliver';
    PR.toast(G, 'Diambil: ' + m.item + '. Antar ke ' + PR.ISLANDS[m.to].name + '!', 4);
    PR.sfx('pickup');
  } else {
    G.coins += m.reward;
    G.score += m.reward * 10;
    G.delivered += 1;
    G.mission += 1;
    G.phase = 'pickup';
    if (G.mission >= PR.MISSIONS.length) {
      G.screen = 'win';
      PR.sfx('win');
    } else {
      const next = PR.MISSIONS[G.mission];
      PR.toast(G, 'Terkirim! +' + m.reward + ' koin. Berikutnya: ambil ' + next.item +
        ' di ' + PR.ISLANDS[next.from].name + '.', 4.5);
      PR.sfx('deliver');
    }
  }
};

PR.update = function (G, dt) {
  if (G.frozen) return;
  G.time += dt;
  /* NPC berjalan santai di pulaunya. */
  G.decor.npcs.forEach(function (n) {
    const dx = n.tx - n.x, dy = n.ty - n.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < 12) {
      n.wait -= dt;
      if (n.wait <= 0) {
        const isl = PR.ISLANDS[n.isl];
        const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.66;
        n.tx = isl.x + Math.cos(a) * isl.rx * r;
        n.ty = isl.y + Math.sin(a) * isl.ry * r;
        n.wait = 1 + Math.random() * 3;
      }
    } else {
      n.x += (dx / d) * 52 * dt;
      n.y += (dy / d) * 52 * dt;
      n.dir = dx >= 0 ? 1 : -1;
      n.phase += dt * 7;
    }
  });
  /* Perahu lalu lintas mengelilingi jalur tetap. */
  G.traffic.forEach(function (b) {
    b.t += b.speed * dt;
    while (b.t >= 1) { b.t -= 1; b.seg = (b.seg + 1) % b.pts.length; }
    const a = b.pts[b.seg], c = b.pts[(b.seg + 1) % b.pts.length];
    const nx = a.x + (c.x - a.x) * b.t, ny = a.y + (c.y - a.y) * b.t;
    b.angle = Math.atan2(ny - b.y, nx - b.x);
    b.x = nx; b.y = ny;
  });
  if (G.screen !== 'play' || G.mapOpen) return;

  /* Gerak pemain: tombol WASD/panah atau klik tujuan. */
  let vx = 0, vy = 0;
  const k = G.keys;
  if (k.left) vx -= 1;
  if (k.right) vx += 1;
  if (k.up) vy -= 1;
  if (k.down) vy += 1;
  if (vx || vy) G.moveTarget = null;
  else if (G.moveTarget) {
    const dx = G.moveTarget.x - G.player.x, dy = G.moveTarget.y - G.player.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < 18) G.moveTarget = null;
    else { vx = dx / d; vy = dy / d; }
  }
  const len = Math.sqrt(vx * vx + vy * vy);
  G.player.moving = len > 0;
  if (len > 0) {
    vx /= len; vy /= len;
    const speed = G.mode === 'sail' ? 355 : 275;
    const nx = G.player.x + vx * speed * dt;
    const ny = G.player.y + vy * speed * dt;
    const ok = G.mode === 'sail' ? PR.canSail : PR.canWalk;
    if (ok(nx, ny)) { G.player.x = nx; G.player.y = ny; }
    else if (ok(nx, G.player.y)) G.player.x = nx;
    else if (ok(G.player.x, ny)) G.player.y = ny;
    else G.moveTarget = null;
    if (vx) G.player.dir = vx > 0 ? 1 : -1;
    G.player.phase += dt * (G.mode === 'sail' ? 3 : 10);
    if (G.mode === 'sail') {
      const target = Math.atan2(vy, vx);
      let diff = target - G.boat.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      G.boat.angle += diff * Math.min(1, dt * 4.5);
      G.boat.x = G.player.x; G.boat.y = G.player.y;
      G.wake.push({ x: G.player.x - Math.cos(G.boat.angle) * 95,
        y: G.player.y - Math.sin(G.boat.angle) * 95, life: 1 });
    }
  }
  G.wake = G.wake.filter(function (w) { w.life -= dt * 0.55; return w.life > 0; });

  /* Koin terkumpul bila dilewati. */
  G.decor.coins.forEach(function (coin) {
    if (coin.taken) return;
    if (coin.sea !== (G.mode === 'sail')) return;
    const dx = G.player.x - coin.x, dy = G.player.y - coin.y;
    if (dx * dx + dy * dy < 52 * 52) {
      coin.taken = true;
      G.coins += 5; G.score += 50;
      PR.sfx('coin');
    }
  });

  PR.checkObjective(G);

  /* Kamera mengikuti dengan lembut, zoom lebih jauh saat berlayar. */
  const targetZoom = G.mode === 'sail' ? 1.02 : 1.28;
  G.cam.zoom += (targetZoom - G.cam.zoom) * Math.min(1, dt * 2);
  G.cam.x += (G.player.x - G.cam.x) * Math.min(1, dt * 4);
  G.cam.y += (G.player.y - G.cam.y) * Math.min(1, dt * 4);
};
