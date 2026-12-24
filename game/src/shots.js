'use strict';
/* Adegan tangkapan layar deterministik: ?shot=cover|sail|port|map&seed=1 membekukan waktu
   dan menempatkan kamera pada adegan kaya, supaya screenshot selalu sama. */
window.PR = window.PR || {};

PR.applyShot = function (G, shot) {
  G.screen = 'play';
  G.frozen = true;
  G.time = 12.4;
  G.coins = 385;
  G.score = 5240;
  /* Sebar NPC dekat pasar dan dermaga pulau utama untuk adegan ramai. */
  const home = PR.ISLANDS[0];
  const spots = [
    [home.x - 130, home.y + 90], [home.x + 90, home.y + 150], [home.x - 40, home.y - 60],
    [home.x + 230, home.y + 40], [home.x + 330, home.y + 170], [home.x - 260, home.y + 170],
    [home.x + 40, home.y + 270], [home.x - 190, home.y - 170], [home.x + 300, home.y - 120]
  ];
  let si = 0;
  G.decor.npcs.forEach(function (n) {
    if (n.isl === 0 && si < spots.length) {
      n.x = spots[si][0]; n.y = spots[si][1]; n.phase = si * 1.3; si++;
    }
  });
  /* Perahu lalu lintas dekat jalur utama. */
  G.traffic[0].x = 2020; G.traffic[0].y = 1060; G.traffic[0].angle = -0.5;
  G.traffic[1].x = 2620; G.traffic[1].y = 2050; G.traffic[1].angle = 2.6;
  G.traffic[2].x = 1750; G.traffic[2].y = 760; G.traffic[2].angle = 0.4;

  if (shot === 'cover') {
    /* Sampul: pulau pelabuhan besar memenuhi bingkai, pemain di dermaga dekat perahu layar,
       pasar, mercusuar, papan nama raksasa, panel misi, minimap dengan rute emas. */
    G.mission = 0; G.phase = 'deliver'; G.delivered = 0;
    G.mode = 'walk';
    const dock = PR.dockPoints(home);
    G.boat.x = dock.moor.x; G.boat.y = dock.moor.y; G.boat.angle = dock.angle + Math.PI / 2;
    G.player.x = dock.base.x + 152; G.player.y = dock.base.y + 80;
    G.player.moving = true; G.player.phase = 1.2; G.player.dir = 1;
    G.cam.x = home.x + 205; G.cam.y = home.y + 17; G.cam.zoom = 0.98;
    G.showTitleBanner = true;
    PR.toast(G, 'Antar Kain Tenun Pelangi ke Pulau Cengkeh!', 999);
  } else if (shot === 'sail') {
    /* Berlayar antar pulau mengikuti rute emas, pulau tujuan di kejauhan. */
    G.mission = 0; G.phase = 'deliver';
    G.mode = 'sail';
    G.boat.x = 2340; G.boat.y = 1305; G.boat.angle = -0.42;
    G.player.x = G.boat.x; G.player.y = G.boat.y;
    G.cam.x = 2505; G.cam.y = 1175; G.cam.zoom = 1.18;
    G.traffic[0].x = 2060; G.traffic[0].y = 1160; G.traffic[0].angle = 0.5;
    G.traffic[1].x = 2860; G.traffic[1].y = 1390; G.traffic[1].angle = 2.85;
    for (let i = 0; i < 9; i++) {
      G.wake.push({ x: G.boat.x - Math.cos(-0.42) * (100 + i * 42),
        y: G.boat.y - Math.sin(-0.42) * (100 + i * 42) + (i % 2 ? 14 : -14), life: 1 - i * 0.09 });
    }
    PR.toast(G, 'Berlayar ke Pulau Cengkeh — ikuti rute emas!', 999);
  } else if (shot === 'port') {
    /* Jalan kaki di Pulau Beras: sawah terasering, rumah, kios, tanda tujuan. */
    G.mission = 2; G.phase = 'pickup'; G.delivered = 2;
    G.mode = 'walk';
    const isl = PR.ISLANDS[2];
    const dock = PR.dockPoints(isl);
    G.boat.x = dock.moor.x; G.boat.y = dock.moor.y; G.boat.angle = dock.angle + Math.PI / 2;
    G.player.x = isl.x - 30; G.player.y = isl.y + 196;
    G.player.moving = true; G.player.phase = 2.1;
    let pi = 0;
    const pspots = [[isl.x - 320, isl.y + 190], [isl.x + 60, isl.y + 210],
      [isl.x - 60, isl.y + 30], [isl.x - 350, isl.y + 30], [isl.x + 210, isl.y + 110]];
    G.decor.npcs.forEach(function (n) {
      if (n.isl === 2 && pi < pspots.length) {
        n.x = pspots[pi][0]; n.y = pspots[pi][1]; n.phase = pi * 1.7; pi++;
      }
    });
    G.cam.x = isl.x - 115; G.cam.y = isl.y + 42; G.cam.zoom = 1.22;
    PR.toast(G, 'Ambil Beras Pandan Wangi di tanda seru!', 999);
  } else if (shot === 'map') {
    /* Peta besar: tujuh pulau berlabel, rute emas, legenda, posisi pemain. */
    G.mission = 1; G.phase = 'deliver'; G.delivered = 1;
    G.mode = 'sail';
    G.boat.x = 2530; G.boat.y = 1880; G.boat.angle = 0.72;
    G.player.x = G.boat.x; G.player.y = G.boat.y;
    G.cam.x = 2530; G.cam.y = 1880; G.cam.zoom = 1.0;
    G.mapOpen = true;
  }
  return G;
};
