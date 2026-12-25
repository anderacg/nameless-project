'use strict';
// Sparse blocks store material in the high two bits and shoulder coverage in the low six.
// Rebuild lazily when a route, crossing or estate track changes.
// Widths are [full, shoulder] in pixels. Cell size must divide TILE evenly.
const ROAD_BAND = { great: [10, 6], track: [8, 6], cell: 4, speed: 1.1, human: 1.1, name: 0.5 };
// Paving fades near the edge of a settlement. Estate tracks always keep their worn surface.
const ROAD_MATS = {
  names: ['worn', 'dirt', 'gravel', 'stone'],
  speed: [1.05, 1.1, 1.2, 1.3],
  pave: { city: 24, town: 14, castle: 10 },
  fade: 4
};
const RoadBand = {
  ix: null,
  blk: null,
  k: 0,
  stale: true,
  at(x, y) {
    if (this.stale) this.build();
    if (!this.ix || x < 0 || y < 0) return 0;
    const tx = Math.floor(x / TILE),
      ty = Math.floor(y / TILE);
    if (tx >= MW || ty >= MH) return 0;
    const b = this.ix[ty * MW + tx],
      k = this.k;
    return b
      ? this.blk[
          (b - 1) * k * k +
            Math.floor((y - ty * TILE) / ROAD_BAND.cell) * k +
            Math.floor((x - tx * TILE) / ROAD_BAND.cell)
        ]
      : 0;
  },
  speed: (b, race) =>
    (b ? ROAD_MATS.speed[b >> 6] : ROAD_BAND.speed) * (race === 'human' ? ROAD_BAND.human : 1),
  mat: b => b >> 6,
  pave(x, y) {
    const M = ROAD_MATS;
    let s = 0;
    for (const t of TOWNS) {
      const r = M.pave[t.kind];
      if (r) s = Math.max(s, Math.min(1, (r - Math.hypot(x - t.x, y - t.y) / TILE) / M.fade));
    }
    return s;
  },
  // The holding whose paving reaches (x, y) most: its people's stone (worldways.js wayLook).
  paver(x, y) {
    const M = ROAD_MATS;
    let s = 0,
      who = null;
    for (const t of TOWNS) {
      const r = M.pave[t.kind],
        v = r ? (r - Math.hypot(x - t.x, y - t.y) / TILE) / M.fade : 0;
      if (v > s) {
        s = v;
        who = t;
      }
    }
    return who;
  },
  // Treat a road as stone when at least half of its surface is paved.
  matOf(great, est, x, y, pv) {
    return est ? 0 : (pv ?? this.pave(x, y)) >= 0.5 ? 3 : great ? 2 : 1;
  },
  share: b => (b & 63) / 63,
  // on the road at (x, y): its own tile, or far enough into a band (ROAD_BAND.name); 0 not, 1 a road, 2 an estate's track
  on(x, y) {
    const t = terrAt(x, y);
    if (t === T_FORD || !passable(t)) return 0;
    const b = this.at(x, y);
    if (t !== T_ROAD && (b & 63) < ROAD_BAND.name * 63) return 0;
    return b && !(b >> 6) ? 2 : 1;
  },
  build() {
    this.stale = false;
    this.ix = this.blk = null;
    if (typeof WM === 'undefined' || !WM || !WM.roads) return;
    const B = ROAD_BAND,
      cs = B.cell,
      k = (this.k = Math.round(TILE / cs)),
      { segs: S, mat: M } = new RoadGeometry(true).pack(),
      ix = new Uint32Array(MW * MH);
    let n = 0;
    // (each segment's reach: its cells round it, fn(cell x, cell y, how far in 1-63, its material × 64))
    const each = fn => {
      for (let q = 0, j = 0; q < S.length; q += 5, j++) {
        const [full, sh] = S[q + 4] & 1 ? B.great : B.track,
          R = full + sh,
          a = S[q],
          b = S[q + 1],
          vx = S[q + 2] - a,
          vy = S[q + 3] - b,
          L = vx * vx + vy * vy,
          tk = M[j] << 6;
        for (
          let cy = Math.max(0, Math.floor((Math.min(b, b + vy) - R) / cs)),
            y1 = Math.min(MH * k - 1, Math.floor((Math.max(b, b + vy) + R) / cs));
          cy <= y1;
          cy++
        )
          for (
            let cx = Math.max(0, Math.floor((Math.min(a, a + vx) - R) / cs)),
              x1 = Math.min(MW * k - 1, Math.floor((Math.max(a, a + vx) + R) / cs));
            cx <= x1;
            cx++
          ) {
            const ex = (cx + 0.5) * cs - a,
              ey = (cy + 0.5) * cs - b,
              u = L ? Math.max(0, Math.min(1, (ex * vx + ey * vy) / L)) : 0,
              dx = ex - vx * u,
              dy = ey - vy * u,
              d = Math.sqrt(dx * dx + dy * dy);
            if (d >= R) continue;
            const w = d <= full ? 63 : Math.round((63 * (R - d)) / sh);
            if (w) fn(cx, cy, w, tk);
          }
      }
    };
    each((cx, cy) => {
      const i = Math.floor(cy / k) * MW + Math.floor(cx / k);
      if (!ix[i]) ix[i] = ++n;
    });
    // (the farther in wins; at a tie the better material)
    const blk = new Uint8Array(n * k * k);
    each((cx, cy, w, tk) => {
      const i = (ix[Math.floor(cy / k) * MW + Math.floor(cx / k)] - 1) * k * k + (cy % k) * k + (cx % k),
        o = blk[i] & 63;
      if (w > o || (w === o && tk > (blk[i] & 192))) blk[i] = tk | w;
    });
    this.ix = n < 65535 ? Uint16Array.from(ix) : ix;
    this.blk = blk;
  },
  bytes() {
    return this.ix ? this.ix.byteLength + this.blk.byteLength : 0;
  },
  // Opening or shutting a town gate leaves the road geometry unchanged.
  touch() {
    this.stale = true;
  }
};
onWorld(() => RoadBand.touch());
