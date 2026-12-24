'use strict';
/* Pelabuhan Rempah — data dunia: kepulauan, misi, dekorasi deterministik. */
window.PR = window.PR || {};

PR.WORLD_W = 4400;
PR.WORLD_H = 3300;

/* RNG kecil deterministik supaya dunia sama di setiap muatan. */
PR.rng = function (seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/* Tujuh pulau. dock = arah dermaga menjorok ke laut (radian). */
PR.ISLANDS = [
  { name: 'Pelabuhan Rempah', sub: 'Mercusuar & Pasar Besar', x: 1200, y: 1750, rx: 500, ry: 385,
    theme: 'port', grass: '#35b84e', grass2: '#57d95e', sand: '#ffd97a', dock: 0.32, houses: 13, trees: 26 },
  { name: 'Pulau Cengkeh', sub: 'Kebun Rempah Merah', x: 3000, y: 920, rx: 355, ry: 272,
    theme: 'spice', grass: '#2fae57', grass2: '#6fdc62', sand: '#ffe08a', dock: 2.55, houses: 8, trees: 34 },
  { name: 'Pulau Beras', sub: 'Sawah Terasering Emas', x: 3380, y: 2380, rx: 395, ry: 295,
    theme: 'rice', grass: '#63c93e', grass2: '#a8e63f', sand: '#ffdf8e', dock: 3.55, houses: 9, trees: 18 },
  { name: 'Pulau Api', sub: 'Gunung Berapi Tua', x: 920, y: 620, rx: 335, ry: 258,
    theme: 'volcano', grass: '#3aa655', grass2: '#71c94f', sand: '#f7cf7d', dock: 0.85, houses: 7, trees: 20 },
  { name: 'Pulau Karang', sub: 'Laguna Mutiara', x: 2120, y: 2780, rx: 315, ry: 238,
    theme: 'coral', grass: '#2fbf71', grass2: '#7fe08a', sand: '#fff0b3', dock: -1.25, houses: 7, trees: 22 },
  { name: 'Pulau Emas', sub: 'Tambang Keping Emas', x: 3820, y: 1520, rx: 292, ry: 228,
    theme: 'gold', grass: '#4cb84a', grass2: '#93d84e', sand: '#ffe79a', dock: 3.35, houses: 8, trees: 16 },
  { name: 'Pulau Pinus', sub: 'Hutan Pinus Berkabut', x: 2080, y: 560, rx: 278, ry: 212,
    theme: 'pine', grass: '#1f9e5f', grass2: '#45c46a', sand: '#f9dc8f', dock: 1.45, houses: 6, trees: 38 }
];

PR.MISSIONS = [
  { item: 'Kain Tenun Pelangi', from: 0, to: 1, reward: 120 },
  { item: 'Cengkeh Kering', from: 1, to: 2, reward: 160 },
  { item: 'Beras Pandan Wangi', from: 2, to: 3, reward: 200 },
  { item: 'Batu Belerang', from: 3, to: 4, reward: 240 },
  { item: 'Mutiara Karang', from: 4, to: 5, reward: 300 },
  { item: 'Keping Emas', from: 5, to: 0, reward: 400 }
];

PR.ROOFS = ['#e63b2e', '#f2761d', '#8e44ad', '#0e9bb5', '#e91e7f', '#f4b400', '#2e7de6', '#d81b60'];
PR.WALLS = ['#fff3d6', '#ffe3ec', '#e3f6ff', '#fff8e1', '#e8ffe3', '#ffe9d6'];
PR.SHIRTS = ['#e63b2e', '#f4b400', '#0e9bb5', '#8e44ad', '#2e7de6', '#e91e7f', '#12b76a', '#f2761d'];
PR.SKINS = ['#f2c79b', '#c98a5a', '#8a5a34', '#ffd9b3'];

/* Titik dermaga: pangkal di darat, ujung di laut, tambatan perahu di samping ujung. */
PR.dockPoints = function (isl) {
  const c = Math.cos(isl.dock), s = Math.sin(isl.dock);
  const base = { x: isl.x + c * isl.rx * 0.78, y: isl.y + s * isl.ry * 0.78 };
  const end = { x: isl.x + c * (isl.rx + 205), y: isl.y + s * (isl.ry + 165) };
  const moor = { x: end.x - s * 88, y: end.y + c * 88 };
  return { base: base, end: end, moor: moor, angle: isl.dock };
};

/* Apakah titik berada di daratan pulau mana pun (skala <1 menyusutkan garis pantai). */
PR.landAt = function (x, y, scale) {
  scale = scale || 1;
  for (let i = 0; i < PR.ISLANDS.length; i++) {
    const isl = PR.ISLANDS[i];
    const dx = (x - isl.x) / (isl.rx * scale), dy = (y - isl.y) / (isl.ry * scale);
    if (dx * dx + dy * dy <= 1) return isl;
  }
  return null;
};

PR.distToSegment = function (px, py, a, b) {
  const vx = b.x - a.x, vy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / (vx * vx + vy * vy)));
  const dx = px - (a.x + vx * t), dy = py - (a.y + vy * t);
  return Math.sqrt(dx * dx + dy * dy);
};

PR.onDock = function (x, y) {
  for (let i = 0; i < PR.ISLANDS.length; i++) {
    const d = PR.dockPoints(PR.ISLANDS[i]);
    if (PR.distToSegment(x, y, d.base, d.end) < 40) return i;
  }
  return -1;
};

/* Bangun dekorasi tetap: rumah, pohon, kios pasar, koin, NPC awal. */
PR.buildDecor = function () {
  const rnd = PR.rng(20261224);
  const decor = { houses: [], trees: [], stalls: [], coins: [], npcs: [], corals: [], rocks: [] };
  PR.ISLANDS.forEach(function (isl, idx) {
    const place = function (spread) {
      for (let tries = 0; tries < 40; tries++) {
        const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * spread;
        const x = isl.x + Math.cos(a) * isl.rx * r, y = isl.y + Math.sin(a) * isl.ry * r;
        if (PR.distToSegment(x, y, PR.dockPoints(isl).base, { x: isl.x, y: isl.y }) > 95) return { x: x, y: y };
      }
      return { x: isl.x + (rnd() - 0.5) * isl.rx, y: isl.y + (rnd() - 0.5) * isl.ry };
    };
    for (let i = 0; i < isl.houses; i++) {
      let p = place(0.72);
      for (let tries = 0; tries < 24; tries++) {
        const clash = decor.houses.some(function (h) {
          return h.isl === idx && Math.abs(h.x - p.x) < 138 && Math.abs(h.y - p.y) < 108;
        });
        if (!clash) break;
        p = place(0.72);
      }
      decor.houses.push({ x: p.x, y: p.y, w: 96 + rnd() * 52, h: 74 + rnd() * 34,
        roof: PR.ROOFS[Math.floor(rnd() * PR.ROOFS.length)],
        wall: PR.WALLS[Math.floor(rnd() * PR.WALLS.length)], isl: idx });
    }
    for (let i = 0; i < isl.trees; i++) {
      const p = place(0.88);
      decor.trees.push({ x: p.x, y: p.y, r: 34 + rnd() * 26, hue: rnd(), isl: idx,
        pine: isl.theme === 'pine' || rnd() < 0.18 });
    }
    const stallCount = idx === 0 ? 9 : 3;
    for (let i = 0; i < stallCount; i++) {
      const a = (i / stallCount) * Math.PI * 2 + rnd() * 0.5;
      decor.stalls.push({ x: isl.x + Math.cos(a) * isl.rx * 0.34, y: isl.y + Math.sin(a) * isl.ry * 0.34 + 40,
        c1: PR.ROOFS[Math.floor(rnd() * PR.ROOFS.length)],
        c2: PR.WALLS[Math.floor(rnd() * PR.WALLS.length)], isl: idx });
    }
    for (let i = 0; i < 6; i++) {
      const p = place(0.85);
      decor.coins.push({ x: p.x, y: p.y, taken: false, sea: false });
    }
    const npcCount = idx === 0 ? 9 : 5;
    for (let i = 0; i < npcCount; i++) {
      const p = place(0.62);
      decor.npcs.push({ x: p.x, y: p.y, tx: p.x, ty: p.y, isl: idx, wait: rnd() * 3,
        shirt: PR.SHIRTS[Math.floor(rnd() * PR.SHIRTS.length)],
        skin: PR.SKINS[Math.floor(rnd() * PR.SKINS.length)], phase: rnd() * 6.28, dir: 1 });
    }
    for (let i = 0; i < 7; i++) {
      const a = rnd() * Math.PI * 2;
      decor.corals.push({ x: isl.x + Math.cos(a) * isl.rx * (1.12 + rnd() * 0.22),
        y: isl.y + Math.sin(a) * isl.ry * (1.12 + rnd() * 0.22), r: 16 + rnd() * 26,
        c: ['#ff7eb6', '#ff9f43', '#c56cf0', '#ff6b6b'][Math.floor(rnd() * 4)] });
    }
    for (let i = 0; i < 5; i++) {
      const a = rnd() * Math.PI * 2;
      decor.rocks.push({ x: isl.x + Math.cos(a) * isl.rx * (1.04 + rnd() * 0.16),
        y: isl.y + Math.sin(a) * isl.ry * (1.04 + rnd() * 0.16), r: 20 + rnd() * 30 });
    }
  });
  /* Koin di jalur laut antar pulau. */
  for (let i = 0; i < 26; i++) {
    const x = 350 + rnd() * (PR.WORLD_W - 700), y = 300 + rnd() * (PR.WORLD_H - 600);
    if (!PR.landAt(x, y, 1.12)) decor.coins.push({ x: x, y: y, taken: false, sea: true });
  }
  return decor;
};
