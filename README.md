# Pelabuhan Rempah

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/ikoshn91/makefun-open-world-2/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/ikoshn91/makefun-open-world-2/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

Open world kepulauan 2D top-down yang cerah dan padat: jalan kaki di pelabuhan
besar yang ramai — pasar bergaris warna, rumah atap jenuh, mercusuar, NPC —
naik perahu layar raksasa di dermaga kayu, berlayar mengikuti rute emas, dan
selesaikan 6 misi antar barang antar 7 pulau bertema.

Dibuat untuk make.fun bounty `best-open-world-game-20261224-0000`.
Offline, tanpa library eksternal: canvas 2D + JavaScript modules biasa.

## Run it

```sh
node serve.ts        # lalu buka http://localhost:8080
```

Atau sajikan folder `game/` dengan server statis apa pun.

1. Klik **MULAI** di layar judul.
2. Ambil muatan misi di pasar (penanda `!`), jalan ke dermaga, tekan **E** naik perahu.
3. Berlayar mengikuti rute emas + kompas ke pulau tujuan, tekan **E** turun di dermaga.
4. Antar muatan ke penerima (penanda `?`). Selesaikan 6 misi, kumpulkan koin dan bintang.

## Kontrol

| Input | Aksi |
|---|---|
| WASD / tombol panah | Bergerak (jalan kaki / berlayar) |
| E | Naik / turun perahu di dermaga |
| M / klik minimap | Peta besar kepulauan |
| Klik mouse | Tuju titik itu |

## Dunia

7 pulau bertema dengan landmark berlabel: Pelabuhan Rempah (pasar besar +
mercusuar), Pulau Cengkeh (kebun rempah), sawah terasering, gunung api,
laguna karang, tambang emas, dan hutan pinus — lengkap dengan NPC berjalan,
perahu lalu lintas, HUD misi besar, minimap + rute emas, kompas, toast,
dan bunyi WebAudio.

## Struktur

- `game/index.html` + `game/src/` — `config.js` (dunia/pulau/misi), `world.js`
  (state & update), `render.js` (adegan padat), `hud.js`, `input.js`,
  `audio.js` (WebAudio), `shots.js` (adegan screenshot deterministik), `main.js`.
- `main.ts` — menyalin `game/` + `screenshots/` ke output dan menulis `dossier.json`.
- `screenshots/` — 4 screenshot render asli (`?shot=cover|sail|port|map&seed=1`).

Ikut make.fun juga: https://make.fun/r/5jsjgqpa
