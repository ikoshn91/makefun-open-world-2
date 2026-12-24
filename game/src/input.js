'use strict';
/* Kendali keyboard + mouse: WASD/panah, E naik-turun perahu, M peta, klik untuk menuju titik. */
window.PR = window.PR || {};

PR.hit = function (rect, x, y) {
  return rect && x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
};

PR.bindInput = function (canvas, getGame, resetGame) {
  const keyMap = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down'
  };
  window.addEventListener('keydown', function (ev) {
    const G = getGame();
    if (keyMap[ev.code]) { G.keys[keyMap[ev.code]] = true; ev.preventDefault(); }
    if (ev.code === 'KeyE' && !ev.repeat) { PR.initAudio(); PR.interact(G); }
    if (ev.code === 'KeyM' && !ev.repeat && G.screen === 'play') {
      G.mapOpen = !G.mapOpen; PR.sfx('click');
    }
    if ((ev.code === 'Enter' || ev.code === 'Space') && G.screen === 'title') {
      PR.initAudio(); G.screen = 'play';
      PR.toast(G, 'Ambil Kain Tenun Pelangi di tanda seru!');
    }
    if (ev.code === 'Escape') G.mapOpen = false;
  });
  window.addEventListener('keyup', function (ev) {
    if (keyMap[ev.code]) getGame().keys[keyMap[ev.code]] = false;
  });
  canvas.addEventListener('pointerdown', function (ev) {
    const G = getGame();
    PR.initAudio();
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
    const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
    if (G.screen === 'title') {
      if (PR.hit(PR.ui.startBtn, x, y)) {
        G.screen = 'play';
        PR.toast(G, 'Ambil Kain Tenun Pelangi di tanda seru!');
        PR.sfx('bell');
      }
      return;
    }
    if (G.screen === 'win') {
      if (PR.hit(PR.ui.againBtn, x, y)) resetGame();
      return;
    }
    if (G.mapOpen) { G.mapOpen = false; return; }
    if (PR.hit(PR.ui.mapBtn, x, y)) { G.mapOpen = true; PR.sfx('click'); return; }
    /* Klik di dunia: ubah ke koordinat dunia lalu jadikan tujuan gerak. */
    const wx = G.cam.x + (x - canvas.width / 2) / G.cam.zoom;
    const wy = G.cam.y + (y - canvas.height / 2) / G.cam.zoom;
    if (G.mode === 'walk') {
      const dx = wx - G.boat.x, dy = wy - G.boat.y;
      if (Math.sqrt(dx * dx + dy * dy) < 150) {
        if (PR.nearBoat(G)) { PR.interact(G); return; }
        const dock = PR.dockPoints(PR.ISLANDS[G.boat.dockedAt]);
        G.moveTarget = { x: dock.end.x, y: dock.end.y };
        return;
      }
      if (PR.canWalk(wx, wy)) G.moveTarget = { x: wx, y: wy };
    } else {
      const idx = PR.nearestDockEnd(G);
      if (idx >= 0) {
        const dock = PR.dockPoints(PR.ISLANDS[idx]);
        const dx = wx - dock.end.x, dy = wy - dock.end.y;
        if (Math.sqrt(dx * dx + dy * dy) < 170) { PR.interact(G); return; }
      }
      if (PR.canSail(wx, wy)) G.moveTarget = { x: wx, y: wy };
    }
  });
};
