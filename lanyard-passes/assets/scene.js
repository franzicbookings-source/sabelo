/* ============ Geometry helpers ============ */
function qb(p0, p1, p2, t) { const u = 1 - t; return [u*u*p0[0] + 2*u*t*p1[0] + t*t*p2[0], u*u*p0[1] + 2*u*t*p1[1] + t*t*p2[1]]; }
function qd(p0, p1, p2, t) { return [2*(1-t)*(p1[0]-p0[0]) + 2*t*(p2[0]-p1[0]), 2*(1-t)*(p1[1]-p0[1]) + 2*t*(p2[1]-p1[1])]; }
function norm(v) { const l = Math.hypot(v[0], v[1]) || 1; return [v[0]/l, v[1]/l]; }
function rot(v, a) { const c = Math.cos(a), s = Math.sin(a); return [v[0]*c - v[1]*s, v[0]*s + v[1]*c]; }
function wave(y0, amp, k, ph, x0 = X0, x1 = X1) {
  let d = `M${x0},${f(y0 + amp*Math.sin(x0/k + ph))}`;
  for (let x = x0; x <= x1 + 3; x += 2.5) d += `L${f(x)},${f(y0 + amp*Math.sin(x/k + ph) + amp*0.5*Math.sin(x/(k*0.43) + ph*2))}`;
  return d;
}
const toBottom = d => `${d}L${X1+3},${Y1}L${X0},${Y1}Z`;

/* ============ Drawing elements ============ */
function frond(C, angDeg, L, o = {}) {
  const a = angDeg * Math.PI / 180, dir = [Math.cos(a), Math.sin(a)];
  const arch = o.arch ?? L * 0.22, droop = o.droop ?? L * 0.28;
  const K = [C[0] + dir[0]*L*0.5, C[1] + dir[1]*L*0.5 - arch];
  const T = [C[0] + dir[0]*L, C[1] + dir[1]*L + droop];
  const n = o.n ?? 24, leafMax = L * (o.leaf ?? 0.36);
  let d = '';
  for (let i = 1; i <= n; i++) {
    const t = 0.05 + 0.95 * i / n;
    const P = qb(C, K, T, t), tg = norm(qd(C, K, T, t));
    let len = leafMax * Math.max(0.18, Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.1)) ** 0.8);
    if (t > 0.85) len *= 1 - (t - 0.85) * 3;
    for (const s of [-1, 1]) {
      const ang = (60 - 35 * t + (rnd() - 0.5) * 10) * Math.PI / 180;
      let ld = rot(tg, s * ang);
      ld = norm([ld[0], ld[1] + 0.55]);
      const ll = len * (0.85 + rnd() * 0.25), pp = [-ld[1], ld[0]];
      const w = Math.max(0.35, 1.1 * (1 - t * 0.6)) * (L / 40);
      const M = [P[0] + ld[0]*ll*0.5, P[1] + ld[1]*ll*0.5];
      const E = [P[0] + ld[0]*ll, P[1] + ld[1]*ll + ll*0.18];
      d += `M${f(P[0]+pp[0]*w/2)},${f(P[1]+pp[1]*w/2)}Q${f(M[0]+pp[0]*w*0.55)},${f(M[1]+pp[1]*w*0.55)} ${f(E[0])},${f(E[1])}Q${f(M[0]-pp[0]*w*0.55)},${f(M[1]-pp[1]*w*0.55)} ${f(P[0]-pp[0]*w/2)},${f(P[1]-pp[1]*w/2)}Z`;
    }
  }
  const spine = `M${f(C[0])},${f(C[1])}Q${f(K[0])},${f(K[1])} ${f(T[0])},${f(T[1])}`;
  return `<path d="${d}" fill="${o.fill}"/><path d="${spine}" fill="none" stroke="${o.stroke || o.fill}" stroke-width="${f(0.5*L/40)}" stroke-linecap="round"/>`;
}

function palmCrown(C, fronds, pal) {
  let s = '';
  fronds.forEach((fr, i) => {
    const fill = fr.back ? pal.back[i % pal.back.length] : pal.front[i % pal.front.length];
    s += frond(C, fr.a, fr.L, { fill, stroke: fr.back ? pal.backStroke : pal.frontStroke, arch: fr.arch, droop: fr.droop });
  });
  return s;
}

function trunk(p0, c1, c2, p3, w0, w1, fill, ringColor) {
  const P = t => { const u = 1-t; return [u*u*u*p0[0] + 3*u*u*t*c1[0] + 3*u*t*t*c2[0] + t*t*t*p3[0], u*u*u*p0[1] + 3*u*u*t*c1[1] + 3*u*t*t*c2[1] + t*t*t*p3[1]]; };
  const L = [], R = [], rings = [], N = 40;
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = P(t), q = P(Math.min(1, t + 0.01)), r = P(Math.max(0, t - 0.01));
    const tg = norm([q[0]-r[0], q[1]-r[1]]), nn = [-tg[1], tg[0]];
    const w = (w0 + (w1 - w0) * t) / 2 * (1 + 0.06 * Math.sin(t * 60));
    L.push([p[0] + nn[0]*w, p[1] + nn[1]*w]); R.push([p[0] - nn[0]*w, p[1] - nn[1]*w]);
    if (i % 2 === 0 && i > 0 && i < N) rings.push(`M${f(p[0]+nn[0]*w)},${f(p[1]+nn[1]*w)}Q${f(p[0]+tg[0]*0.9)},${f(p[1]+tg[1]*0.9)} ${f(p[0]-nn[0]*w)},${f(p[1]-nn[1]*w)}`);
  }
  const body = 'M' + L.map(p => `${f(p[0])},${f(p[1])}`).join('L') + 'L' + R.reverse().map(p => `${f(p[0])},${f(p[1])}`).join('L') + 'Z';
  return `<path d="${body}" fill="${fill}"/>` + (ringColor ? `<path d="${rings.join('')}" fill="none" stroke="${ringColor}" stroke-width="0.32" stroke-opacity="0.55"/>` : '');
}

function cloud(cx, cy, s, op, fill = 'url(#cloud)') {
  const blobs = [[0,0,9],[-9,2,7],[9,1.5,7.5],[-16,4,5],[16,4,5.5],[-4,-4,7],[5,-5,6.5]];
  return `<g opacity="${op}">` + blobs.map(([x,y,r]) => `<ellipse cx="${f(cx+x*s)}" cy="${f(cy+y*s)}" rx="${f(r*s*1.25)}" ry="${f(r*s)}" fill="${fill}"/>`).join('') + '</g>';
}

function streak(cx, cy, w, h, op, color) {
  const id = 'st' + Math.round(cx) + Math.round(cy);
  return `<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${color}" stop-opacity="1"/><stop offset="0.55" stop-color="${color}" stop-opacity="0.6"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
    <ellipse cx="${cx}" cy="${cy}" rx="${w}" ry="${h}" fill="url(#${id})" opacity="${op}"/>`;
}

function starfish(cx, cy, R, rotDeg, fill = 'url(#starfish)', stroke = '#a8662c') {
  const r = R * 0.42; let d = '';
  for (let i = 0; i < 5; i++) {
    const a0 = (rotDeg + i * 72 - 90) * Math.PI / 180, a1 = a0 + 36 * Math.PI / 180, a2 = a0 + 72 * Math.PI / 180;
    const tip = [cx + Math.cos(a0)*R, cy + Math.sin(a0)*R], valley = [cx + Math.cos(a1)*r, cy + Math.sin(a1)*r], next = [cx + Math.cos(a2)*R, cy + Math.sin(a2)*R];
    if (i === 0) d += `M${f(tip[0])},${f(tip[1])}`;
    const c1 = [cx + Math.cos(a0 + 0.30)*R*0.55, cy + Math.sin(a0 + 0.30)*R*0.55], c2 = [cx + Math.cos(a2 - 0.30)*R*0.55, cy + Math.sin(a2 - 0.30)*R*0.55];
    d += `Q${f(c1[0])},${f(c1[1])} ${f(valley[0])},${f(valley[1])}Q${f(c2[0])},${f(c2[1])} ${f(next[0])},${f(next[1])}`;
  }
  let dots = '';
  for (let i = 0; i < 5; i++) {
    const a = (rotDeg + i * 72 - 90) * Math.PI / 180;
    for (const k of [0.3, 0.5, 0.7]) dots += `<circle cx="${f(cx + Math.cos(a)*R*k)}" cy="${f(cy + Math.sin(a)*R*k)}" r="${f(R*0.05)}" fill="#fff1dc" opacity="0.8"/>`;
  }
  return `<path d="${d}Z" fill="${fill}" stroke="${stroke}" stroke-width="0.22" stroke-linejoin="round"/>${dots}`;
}

function scallop(cx, cy, R, rotDeg, fill = 'url(#shell)', stroke = '#8a6230') {
  let edge = '', ribs = '';
  const n = 9, a0 = -150, a1 = -30;
  for (let i = 0; i <= n; i++) {
    const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180, p = [Math.cos(a)*R, Math.sin(a)*R];
    if (i === 0) edge += `M0,0L${f(p[0])},${f(p[1])}`;
    else { const am = (a0 + (a1 - a0) * (i - 0.5) / n) * Math.PI / 180; edge += `Q${f(Math.cos(am)*R*1.12)},${f(Math.sin(am)*R*1.12)} ${f(p[0])},${f(p[1])}`; }
    if (i > 0 && i < n) ribs += `M0,0L${f(Math.cos(a)*R*0.98)},${f(Math.sin(a)*R*0.98)}`;
  }
  const ears = `M${f(-R*0.28)},${f(R*0.05)}L${f(R*0.28)},${f(R*0.05)}L${f(R*0.2)},${f(-R*0.22)}L${f(-R*0.2)},${f(-R*0.22)}Z`;
  return `<g transform="translate(${cx},${cy}) rotate(${rotDeg})"><path d="${ears}" fill="${fill}" stroke="${stroke}" stroke-width="0.18"/><path d="${edge}Z" fill="${fill}" stroke="${stroke}" stroke-width="0.22" stroke-linejoin="round"/><path d="${ribs}" stroke="${stroke}" stroke-width="0.18" stroke-opacity="0.6" fill="none"/></g>`;
}

function conch(cx, cy, s, rotDeg) {
  return `<g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
    <path d="M-5,0 C-4,-2.4 0,-3 3.6,-1.4 C5.2,-0.6 5.6,0.6 4.8,1.4 C2.6,2.6 -2,2.2 -5,0Z" fill="url(#shell)" stroke="#8a6230" stroke-width="0.2"/>
    <path d="M-2.6,-1.9 C-2.2,-0.6 -2.2,0.8 -2.8,1.8 M0,-2.3 C0.4,-0.8 0.3,0.9 -0.2,2.2 M2.4,-1.8 C2.8,-0.6 2.7,0.8 2.3,1.9" stroke="#a87b3c" stroke-width="0.18" fill="none"/></g>`;
}

function butterfly(cx, cy, s, rotDeg, stroke = '#16314f') {
  return `<g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
    <path d="M0,0 C-1.2,-3.6 -4.6,-5.2 -5.6,-3.8 C-6.4,-2.4 -4.4,-0.4 0,0Z M0,0 C1.2,-3.6 4.6,-5.2 5.6,-3.8 C6.4,-2.4 4.4,-0.4 0,0Z" fill="url(#wing)" stroke="${stroke}" stroke-width="0.14"/>
    <path d="M0,0 C-1.6,1 -3.8,3.4 -2.6,4.2 C-1.6,4.8 -0.6,2.4 0,0Z M0,0 C1.6,1 3.8,3.4 2.6,4.2 C1.6,4.8 0.6,2.4 0,0Z" fill="url(#wing)" stroke="${stroke}" stroke-width="0.14"/>
    <path d="M0,-1.3 L0,2.6" stroke="${stroke}" stroke-width="0.45" stroke-linecap="round"/>
    <path d="M0,-1.2 C-0.3,-2.2 -0.8,-2.8 -1.3,-3 M0,-1.2 C0.3,-2.2 0.8,-2.8 1.3,-3" stroke="${stroke}" stroke-width="0.14" fill="none"/></g>`;
}

function gull(cx, cy, s, color = '#2c4a63', op = 0.7) {
  return `<path d="M${f(cx-2.2*s)},${f(cy-0.4*s)}Q${f(cx-1.1*s)},${f(cy-1.3*s)} ${cx},${cy}Q${f(cx+1.1*s)},${f(cy-1.3*s)} ${f(cx+2.2*s)},${f(cy-0.4*s)}" fill="none" stroke="${color}" stroke-width="${f(0.28*s)}" stroke-linecap="round" opacity="${op}"/>`;
}

function umbrella(x, y, rotDeg, c) {
  const Rw = 15, n = 8, hem = 7.2;
  let hemPath = '';
  for (let i = n; i > 0; i--) { const xa = -Rw + 2*Rw*i/n, xb = -Rw + 2*Rw*(i-1)/n; hemPath += `Q${f((xa+xb)/2)},${f(hem + 1.7)} ${f(xb)},${hem}`; }
  const dome = `M${-Rw},${hem} C${-Rw+1.5},1.4 -5,-0.7 0,-0.7 C5,-0.7 ${Rw-1.5},1.4 ${Rw},${hem} ${hemPath}Z`;
  let stripes = '';
  for (let i = 0; i < n; i++) { const xa = -Rw + 2*Rw*i/n, xb = -Rw + 2*Rw*(i+1)/n; stripes += `<path d="M0,-0.7 L${f(xa*1.4)},${f(hem+3)} L${f(xb*1.4)},${f(hem+3)}Z" fill="${i % 2 ? c.b : c.a}"/>`; }
  const id = 'dome' + V + Math.round(x*10);
  return `<g transform="translate(${x},${y}) rotate(${rotDeg})">
    <path d="M0,0 L0,30" stroke="${c.pole}" stroke-width="0.7" stroke-linecap="round"/>
    <clipPath id="${id}"><path d="${dome}"/></clipPath>
    <g clip-path="url(#${id})">${stripes}</g>
    <path d="${dome}" fill="none" stroke="${c.edge}" stroke-width="0.25" stroke-linejoin="round"/>
    <circle cx="0" cy="-1" r="0.75" fill="${c.edge}"/></g>`;
}

