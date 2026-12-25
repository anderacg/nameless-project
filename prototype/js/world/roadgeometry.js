'use strict';

const ROAD_GEOMETRY = {
  wall: [1.5, 2.5],
  road: [2.3, 3.6],
  yard: 0.5,
  gate: 0.4,
  join: 2,
  lead: 0.9,
  back: 1.6,
  ramp: 9,
  deck: [5, 6]
};

// Lines use tile coordinates until emitted as [x0,y0,x1,y1,kind] in pixels.
class RoadGeometry {
  constructor(walls) {
    this.segments = [];
    this.estates = [];
    this.strays = [];
    this.boxes = typeof centreBox === 'function' ? TOWNS.map(t => ({ ...centreBox(t), gx: t.tx })) : [];
    const gates = walls ? wallGates() : [];
    this.gsig = wallSig(gates);
    const crossings = new Map();
    for (const crossing of WM.crossings) {
      crossings.set(crossing.i, [crossing, crossing.j]);
      crossings.set(crossing.j, [crossing, crossing.i]);
      for (const tile of crossing.tiles) crossings.set(tile, [crossing, -1]);
    }
    this.trace(crossings, gates);
  }
  add(x0, y0, x1, y1, kind, estate = 0, stray = 0) {
    this.segments.push(x0, y0, x1, y1, kind);
    this.estates.push(estate);
    this.strays.push(stray);
  }
  trace(crossings, gates) {
    const lines = [],
      ramped = new Set(),
      addRamp = this.add.bind(this);
    for (const road of WM.roads) {
      const kind = road.kind === 'road' ? 1 : 0;
      for (const line of road.line) {
        // A line that never leaves its first point is a stray tile, not a way: painted, it left a knob or a stub beside the
        // road. Its pieces are kept and noted (strays): the painter leaves them out, lots and speeds read them as before.
        const stray = line.every((v, i) => v === line[i & 1]) ? 1 : 0;
        for (const part of cutThrough(line, this.boxes)) {
          const path = wallLead(gateLead(part, this.boxes), gates);
          if (path.length < 4) continue;
          const aligned = straightOn(offDeck(path, crossings), crossings, kind, ramped, addRamp);
          lines.push([smoothRoadLine(aligned, 2), kind, road.est ? 1 : 0, stray]);
        }
      }
    }
    joinEnds(lines, (x, y) => this.fixedEnd(x, y, crossings));
    for (const [points, kind, estate, stray] of lines)
      for (let i = 2; i < points.length; i += 2) {
        this.add(
          points[i - 2] * TILE,
          points[i - 1] * TILE,
          points[i] * TILE,
          points[i + 1] * TILE,
          kind,
          estate,
          stray
        );
      }
  }
  // Joining a fixed endpoint to a nearby road can push a track through its own lot.
  fixedEnd(x, y, crossings) {
    const centered = v => Math.abs(v - Math.floor(v) - 0.5) < 0.02;
    const end = centered(x) && centered(y) && crossings.get(Math.floor(y) * MW + Math.floor(x));
    if (end && end[1] >= 0 && end[0].kind === 'bridge') return true;
    if (this.atDoor(x, y)) return true;
    const margin = ROAD_GEOMETRY.yard;
    return this.boxes.some(
      b => x >= b.x - margin && x <= b.x + b.n + margin && y >= b.y - margin && y <= b.y + b.n + margin
    );
  }
  atDoor(x, y) {
    if (typeof occAt !== 'function') return false;
    const aligned = v => Math.abs(v - Math.round(v)) < 0.02;
    if (aligned(x) && aligned(y)) return occAt(Math.round(x), Math.round(y) - 1) > 0;
    const cover = CASTLE_PLANS.cover;
    if (!cover?.on || !cover.roads) return false;
    if (aligned(x))
      return occAt(Math.round(x), Math.floor(y)) > 0 || occAt(Math.round(x) - 1, Math.floor(y)) > 0;
    return (
      aligned(y) && (occAt(Math.floor(x), Math.round(y)) > 0 || occAt(Math.floor(x), Math.round(y) - 1) > 0)
    );
  }
  // Keep full precision for marking and material lookup, then pack for the map and movement.
  pack() {
    const points = this.segments;
    const mat = Uint8Array.from(this.estates, (estate, index) => {
      const i = index * 5,
        kind = points[i + 4];
      return RoadBand.matOf(
        kind < 2 ? kind : (kind - 2) & 1,
        estate,
        (points[i] + points[i + 2]) / 2,
        (points[i + 1] + points[i + 3]) / 2
      );
    });
    return { segs: Float32Array.from(points), est: Uint8Array.from(this.estates), mat, stray: Uint8Array.from(this.strays) };
  }
  mark(mark) {
    const S = this.segments;
    for (let k = 0; k < S.length; k += 5) {
      const a = S[k],
        b = S[k + 1],
        c = S[k + 2],
        d = S[k + 3],
        hw = Math.ceil(segW(S[k + 4], 0) * 1.15) + 2,
        n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b)) / 3));
      for (let s = 0; s <= n; s++)
        mark(
          Math.round(a + ((c - a) * s) / n) - hw,
          Math.round(b + ((d - b) * s) / n) - hw,
          2 * hw + 1,
          2 * hw + 1
        );
    }
  }
}

function smoothRoadLine(points, passes) {
  // Chaikin subdivision keeps the first and last points on their junctions.
  for (let pass = 0; pass < passes; pass++) {
    const next = [points[0], points[1]];
    for (let i = 2; i < points.length; i += 2) {
      const x = points[i - 2],
        y = points[i - 1],
        x1 = points[i],
        y1 = points[i + 1];
      next.push(x * 0.75 + x1 * 0.25, y * 0.75 + y1 * 0.25, x * 0.25 + x1 * 0.75, y * 0.25 + y1 * 0.75);
    }
    next.push(points[points.length - 2], points[points.length - 1]);
    points = next;
  }
  return points;
}

// Ramps (kinds 2–5) taper from deck width to road width.
const segW = (k, t) => {
  const G = ROAD_GEOMETRY;
  if (k < 2) return G.road[k];
  const w0 = G.deck[(k - 2) >> 1] - 1,
    w1 = G.road[(k - 2) & 1];
  return w0 + (w1 - w0) * t;
};

const revLine = l => {
  const o = [];
  for (let j = l.length - 2; j >= 0; j -= 2) o.push(l[j], l[j + 1]);
  return o;
};
function gateLead(l, boxes) {
  const m = ROAD_GEOMETRY.yard,
    rev = revLine;
  const lead = l => {
    const n = l.length,
      ex = l[n - 2],
      ey = l[n - 1],
      b = boxes.find(b => ex >= b.x - m && ex <= b.x + b.n + m && ey >= b.y - m && ey <= b.y + b.n + m);
    if (!b || n < 4) return l;
    const x0 = b.x - m,
      y0 = b.y - m,
      x1 = b.x + b.n + m,
      y1 = b.y + b.n + m,
      gx = b.gx;
    for (let j = 2; j < n; j += 2) {
      const ax = l[j - 2],
        ay = l[j - 1],
        dx = l[j] - ax,
        dy = l[j + 1] - ay;
      let t0 = 0,
        t1 = 1,
        ok = true;

      for (const [p, q] of [
        [-dx, ax - x0],
        [dx, x1 - ax],
        [-dy, ay - y0],
        [dy, y1 - ay]
      ]) {
        if (!p) {
          if (q < 0) ok = false;
          continue;
        }
        const r = q / p;
        if (p < 0) t0 = Math.max(t0, r);
        else t1 = Math.min(t1, r);
      }
      if (!ok || t0 > t1) continue;
      if (t0 <= 0) return l[0] >= x0 && l[0] <= x1 && l[1] >= y0 && l[1] <= y1 ? [] : l;
      const cx = ax + dx * t0,
        cy = ay + dy * t0,
        o = l.slice(0, j),
        e = 1e-6,
        add = (x, y) => {
          if (Math.abs(o[o.length - 2] - x) > 0.05 || Math.abs(o[o.length - 1] - y) > 0.05) o.push(x, y);
        };
      add(cx, cy);

      if (Math.abs(cy - y1) > e) {
        const sx = Math.abs(cx - x0) < e ? x0 : Math.abs(cx - x1) < e ? x1 : cx < gx ? x0 : x1,
          sy = Math.abs(cy - y0) < e ? y0 : cy;
        if (Math.abs(sx - cx) > 0.6) add(sx + (cx > sx ? 0.5 : -0.5), sy);
        add(sx, sy);
        if (y1 - sy > 1) add(sx, sy + 0.5);
        if (y1 - sy > 0.6) add(sx, y1 - 0.5);
        add(sx, y1);
        add(sx + (gx > sx ? 0.5 : -0.5), y1);
      }
      add(gx, y1);
      add(gx, b.y + b.n - ROAD_GEOMETRY.gate);
      return o;
    }
    return l;
  };
  const a = lead(l);
  return a.length ? rev(lead(rev(a))) : a;
}

const WALL_OUT = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] };
// Gate normals are in tile space. The signature invalidates roads when a wall changes.
function wallGates() {
  const o = [];
  if (typeof TownWall === 'undefined' || typeof TOWN_WALL === 'undefined' || !TOWN_WALL.on) return o;
  for (const t of TOWNS) {
    const r = TownWall.of(t);
    if (!r) continue;
    const p = r.plan;
    for (const g of p.gates) {
      const [x, y] = p.px(g.x + g.w / 2, g.y + g.h / 2),
        [ux, uy] = WALL_OUT[g.side];
      o.push({ x: x / TILE, y: y / TILE, ux, uy, hw: (ux ? g.h : g.w) / 4 });
    }
  }
  return o;
}
const wallSig = GW => GW.map(g => g.x + ',' + g.y + ',' + g.ux + ',' + g.uy + ',' + g.hw).join(';');

function wallLead(l, GW) {
  const [Li, Lo] = ROAD_GEOMETRY.wall;
  for (const g of GW) {
    const n = l.length >> 1,
      s = j => (l[2 * j] - g.x) * g.ux + (l[2 * j + 1] - g.y) * g.uy,
      c = j => (l[2 * j + 1] - g.y) * g.ux - (l[2 * j] - g.x) * g.uy;
    let k = -1,
      c0 = 0;
    for (let j = 0; j + 1 < n; j++) {
      const a = s(j),
        b = s(j + 1);
      if (a * b > 0 || a === b) continue;
      const q = c(j) + ((c(j + 1) - c(j)) * a) / (a - b);
      if (Math.abs(q) <= g.hw + 1) {
        k = j;
        c0 = q;
        break;
      }
    }
    if (k < 0) continue;
    const a0 =
        g.hw <= 0.5 ? 0 : Math.max(-g.hw + 0.5, Math.min(g.hw - 0.5, Math.round(c0 + g.hw - 0.5) - g.hw + 0.5)),
      d = s(k + 1) > s(k) ? 1 : -1;
    const zone = j => s(j) > -Li && s(j) < Lo && Math.abs(c(j) - a0) < Li + Lo;
    let A = k,
      B = k + 1;
    while (A >= 0 && zone(A)) A--;
    while (B < n && zone(B)) B++;
    const s0 = A >= 0 ? (d > 0 ? -Li : Lo) : s(0),
      s1 = B < n ? (d > 0 ? Lo : -Li) : s(n - 1),
      m = Math.max(1, Math.round(Math.abs(s1 - s0) * 2)),
      o = l.slice(0, 2 * (A + 1));
    for (let i = 0; i <= m; i++) {
      const v = s0 + ((s1 - s0) * i) / m;
      o.push(g.x + g.ux * v - g.uy * a0, g.y + g.uy * v + g.ux * a0);
    }
    l = o.concat(l.slice(2 * B));
  }
  return l;
}

// Split at the boundary so both stretches can lead to the gate without crossing the yard.
function cutThrough(l, boxes) {
  const m = ROAD_GEOMETRY.yard,
    E = 1e-6,
    inB = (b, x, y) => x >= b.x - m - E && x <= b.x + b.n + m + E && y >= b.y - m - E && y <= b.y + b.n + m + E,
    n = l.length;
  for (const b of boxes) {
    if (inB(b, l[0], l[1]) || inB(b, l[n - 2], l[n - 1])) continue;
    const x0 = b.x - m,
      y0 = b.y - m,
      x1 = b.x + b.n + m,
      y1 = b.y + b.n + m;
    for (let j = 2; j < n; j += 2) {
      const ax = l[j - 2],
        ay = l[j - 1],
        dx = l[j] - ax,
        dy = l[j + 1] - ay;
      let t0 = 0,
        t1 = 1,
        ok = true;
      for (const [p, q] of [
        [-dx, ax - x0],
        [dx, x1 - ax],
        [-dy, ay - y0],
        [dy, y1 - ay]
      ]) {
        if (!p) {
          if (q < 0) ok = false;
          continue;
        }
        const r = q / p;
        if (p < 0) t0 = Math.max(t0, r);
        else t1 = Math.min(t1, r);
      }
      if (!ok || t0 > t1 || t0 <= 0) continue;

      let k = j,
        u1 = t1;
      while (k < n && inB(b, l[k], l[k + 1])) {
        k += 2;
        const bx = l[k - 2],
          by = l[k - 1],
          ex = l[k] - bx,
          ey = l[k + 1] - by;
        let s1 = 1;
        for (const [p, q] of [
          [ex, x1 - bx],
          [-ex, bx - x0],
          [ey, y1 - by],
          [-ey, by - y0]
        ])
          if (p > 0) s1 = Math.min(s1, q / p);
        u1 = s1;
      }
      const A = l.slice(0, j).concat([ax + dx * t0, ay + dy * t0]),
        bx = l[k - 2],
        by = l[k - 1],
        B = [bx + (l[k] - bx) * u1, by + (l[k + 1] - by) * u1].concat(l.slice(k));
      return cutThrough(A, boxes).concat(cutThrough(B, boxes));
    }
  }
  return [l];
}

function joinEnds(LS, at) {
  const J = ROAD_GEOMETRY.join,
    bb = LS.map(([l]) => {
      let a = 1e9,
        b = 1e9,
        c = -1e9,
        d = -1e9;
      for (let j = 0; j < l.length; j += 2) {
        a = Math.min(a, l[j]);
        b = Math.min(b, l[j + 1]);
        c = Math.max(c, l[j]);
        d = Math.max(d, l[j + 1]);
      }
      return [a - J, b - J, c + J, d + J];
    });
  LS.forEach(([l], n) => {
    for (const e of [0, 1]) {
      const px = e ? l[l.length - 2] : l[0],
        py = e ? l[l.length - 1] : l[1];
      let best = J * J,
        bx = 0,
        by = 0,
        hit = false;
      if (at(px, py)) continue;
      LS.forEach(([m], q) => {
        const B = bb[q];
        if (q === n || px < B[0] || py < B[1] || px > B[2] || py > B[3]) return;
        for (let j = 2; j < m.length; j += 2) {
          const ax = m[j - 2],
            ay = m[j - 1],
            vx = m[j] - ax,
            vy = m[j + 1] - ay,
            L = vx * vx + vy * vy,
            t = L ? Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / L)) : 0,
            x = ax + vx * t,
            y = ay + vy * t,
            d = (x - px) * (x - px) + (y - py) * (y - py);
          if (d < best) {
            best = d;
            bx = x;
            by = y;
            hit = true;
          }
        }
      });
      if (hit && best > 1e-4) {
        if (e) l.push(bx, by);
        else l.unshift(bx, by);
      }
    }
  });
}

// A road starting on the crossing must meet its bank before the bridge ramp is added.
function offDeck(l, XE) {
  const at = (x, y) => Math.floor(y) * MW + Math.floor(x),
    cen = t => [(t % MW) + 0.5, (t - (t % MW)) / MW + 0.5];
  const fix = l => {
    const n = l.length,
      e = n >= 4 && XE.get(at(l[0], l[1]));
    if (!e || e[1] >= 0) return l;
    const c = e[0],
      [ix, iy] = cen(c.i),
      [jx, jy] = cen(c.j),
      A = (x, y) => (x - ix) * (jx - ix) + (y - iy) * (jy - iy),
      a0 = A(l[0], l[1]);
    if (
      c.kind === 'ford' &&
      Math.abs(A(l[2], l[3]) - a0) <
        0.7071 * Math.hypot(l[2] - l[0], l[3] - l[1]) * Math.hypot(jx - ix, jy - iy)
    )
      return l;
    const [ex, ey] = A(l[2], l[3]) < a0 ? [ix, iy] : [jx, jy],
      ae = A(ex, ey);
    let q = 2;
    while (
      q < n - 2 &&
      (A(l[q], l[q + 1]) - a0) * (ae - a0) > 0 &&
      Math.abs(A(l[q], l[q + 1]) - a0) < Math.abs(ae - a0)
    )
      q += 2;
    if (q < n && Math.abs(l[q] - ex) < 0.02 && Math.abs(l[q + 1] - ey) < 0.02) q += 2;
    return [ex, ey, ...l.slice(q)];
  };
  return revLine(fix(revLine(fix(l))));
}

function straightOn(l, XE, k, ramped, seg) {
  const G = ROAD_GEOMETRY,
    o = [],
    n = l.length,
    mid = v => Math.abs(v - Math.floor(v) - 0.5) < 0.02,
    at = (x, y) => Math.floor(y) * MW + Math.floor(x);
  for (let j = 0; j < n; j += 2) {
    const x = l[j],
      y = l[j + 1],
      e = mid(x) && mid(y) ? XE.get(at(x, y)) : null;
    if (!e || e[1] < 0) {
      o.push(x, y);
      continue;
    }
    const [c, ot] = e,
      ox = (ot % MW) + 0.5,
      oy = (ot - (ot % MW)) / MW + 0.5,
      on = q => q >= 0 && q < n && Math.abs(l[q] - ox) < 0.02 && Math.abs(l[q + 1] - oy) < 0.02,
      b = on(j - 2),
      a = on(j + 2);
    if (!b && !a && j && j < n - 2) {
      o.push(x, y);
      continue;
    }
    const L = Math.hypot(x - ox, y - oy),
      ux = (x - ox) / L,
      uy = (y - oy) / L;
    let d = G.lead;
    if ((j && !b) || (j < n - 2 && !a)) {
      const q = j && !b ? j - 2 : j + 2,
        dx = l[q] - x,
        dy = l[q + 1] - y,
        h = Math.hypot(dx, dy);
      const cs = (dx * ux + dy * uy) / h;
      const bk = cs < 0 && c.kind === 'bridge';
      d = Math.min(bk ? G.back : G.lead, 0.5 * h * (bk ? 1 : Math.max(0.25, cs)));
    }
    if (j && !b) o.push(x + ux * d, y + uy * d);
    o.push(x, y);
    if (j < n - 2 && !a) o.push(x + ux * d, y + uy * d);
    const key = c.i === at(x, y) ? 'i' : 'j';
    if (c.kind !== 'bridge' || ramped.has(c[key])) continue;
    ramped.add(c[key]);
    const hor = Math.abs(uy) < 0.5,
      lo = (hor ? x - ox : y - oy) < 0,
      u = lo ? Math.floor(hor ? x : y) * TILE + TILE - 2 : Math.floor(hor ? x : y) * TILE + 2,
      u1 = u + (lo ? -1 : 1) * (Math.max(2, Math.min(G.ramp, d * TILE * 0.75)) + 2),
      m = (hor ? y : x) * TILE,
      g = 2 + k + (c.stone ? 2 : 0);
    if (hor) seg(u, m, u1, m, g);
    else seg(m, u, m, u1, g);
  }
  return o;
}

// Fields can grow beside a road that only grazes the outer two pixels of a tile.
function roadInteriorTiles() {
  const hit = new Uint8Array(MW * MH);
  const points = Float32Array.from(new RoadGeometry(false).segments);
  for (let i = 0; i < points.length; i += 5) {
    const x0 = points[i], y0 = points[i + 1];
    const dx = points[i + 2] - x0, dy = points[i + 3] - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    for (let s = 0; s <= steps; s++) {
      const x = x0 + dx * s / steps, y = y0 + dy * s / steps;
      const fx = x % TILE, fy = y % TILE;
      if (Math.min(fx, fy, TILE - fx, TILE - fy) >= 2) {
        hit[Math.floor(y / TILE) * MW + Math.floor(x / TILE)] = 1;
      }
    }
  }
  return hit;
}
