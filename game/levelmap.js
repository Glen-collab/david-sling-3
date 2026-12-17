// The map of a level (Select), Glen 2026-12-17: "a map where to go and what we have covered so far". In place of region.js's plain
// boxes: each street or field as a long strip drawn small from its own art, blank paper where he hasn't walked yet, a gold
// marker for where to go next, and what he's found and who he's met.
//   A region gives it: mapGoal() -> { room, x, text } (no room: only the words), mini(g, r, k) to draw its houses (g: the strip's
//   canvas, already scaled, its left at the room's left; k: the scale). Everything else comes from the region's own lists.
const LMAP = { TOP: 168, END: 548, W: 910, CX: 735, STRIP: 720 * 0.235, GAP: 40, CHUNK: 6, SEE: 5, SHEET: "../maps/king_sheet.png", LINES: "../maps/king_ink.png", INK: "#3b2a18", GOLD: "#d99a1c", BLUE: "#1f5fa8", GREEN: "#5d7d1f", RED: "#b03a2e" };
const lmap = { strips: {}, t: 0 };
const lmapSeen = (r, i) => regionHas("seen", "@w:" + r.id + ":" + i);
const lmapMet = o => regionHas("seen", "@met:" + region.talkers.indexOf(o));
const lmapPeople = () => region.talkers.filter(o => o.lines && typeof o.lines !== "function");   // (those who are always there)
function lmapWalk(r) {   // region.js, each frame: the stretch he's in is his
  const c = Math.floor(david.x / T) - r.c0;
  for (const k of [c - LMAP.SEE, c, c + LMAP.SEE]) { const i = Math.floor(k / LMAP.CHUNK); if (k >= 0 && k < r.w && !lmapSeen(r, i)) regionAdd("seen", "@w:" + r.id + ":" + i); }
}
const lmapChunks = r => Math.ceil(r.w / LMAP.CHUNK);
function lmapShare() { let n = 0, all = 0; for (const r of REGION.rooms) for (let i = 0; i < lmapChunks(r); i++) { all++; if (lmapSeen(r, i)) n++; } return Math.round(100 * n / all); }
// one room, small, from its own pictures; blank where he hasn't been
function lmapStrip(r, k) {
  const w = Math.round(r.w * T * k), h = Math.round(LMAP.STRIP * k / 0.235); let s = lmap.strips[r.id];
  if (s && s.w === w && performance.now() - s.at < 500) return s.c;
  if (!s || s.w !== w) { s = lmap.strips[r.id] = { c: document.createElement("canvas"), m: document.createElement("canvas"), w }; for (const q of [s.c, s.m]) { q.width = w; q.height = h; } }
  s.at = performance.now(); const g = s.c.getContext("2d"), wide = r.w * T; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, w, h);
  g.save(); g.scale(k, k); g.fillStyle = "#d9c08c"; g.fillRect(0, 0, wide, H);
  const across = (im, y, hh, p = 0) => { if (!im || !im.naturalWidth) return; const ww = im.naturalWidth * hh / im.naturalHeight; for (let x = p; x < wide; x += ww) g.drawImage(im, x, y, ww + 1, hh); };
  across(roomImg(r.strip || r.far), 0, H);
  if (REGION.mini) REGION.mini(g, r, k, across);
  const fl = roomImg(r.floor); if (fl && fl.naturalWidth) across(fl, GR * T - 6, H - GR * T + 6); else { g.fillStyle = "#a8783f"; g.fillRect(0, GR * T - 6, wide, H); g.fillStyle = "#c99b58"; g.fillRect(0, GR * T - 6, wide, 22); }
  const X = x => x - r.c0 * T;
  for (const l of region.ledges) if (l.room === r.id) { g.fillStyle = "#8a5f30"; g.fillRect(X(l.c * T), l.y, l.w * T, 26); g.fillStyle = "#dcb36c"; g.fillRect(X(l.c * T), l.y, l.w * T, 9); }
  for (const o of region.walls) if (o.room === r.id) { g.fillStyle = "#8a6a44"; g.fillRect(X(o.x0), o.top, o.x1 - o.x0, GR * T - o.top); g.strokeStyle = LMAP.INK; g.lineWidth = 8; g.strokeRect(X(o.x0), o.top, o.x1 - o.x0, GR * T - o.top); }
  g.restore();
  g.globalCompositeOperation = "color"; g.fillStyle = "rgba(176,128,66,0.5)"; g.fillRect(0, 0, w, h);   // (an old map's browns)
  const m = s.m.getContext("2d"), cw = LMAP.CHUNK * T * k; m.clearRect(0, 0, w, h); m.fillStyle = "#000"; m.filter = "blur(7px)";
  for (let i = 0; i < lmapChunks(r); i++) if (lmapSeen(r, i)) m.fillRect(i * cw - 5 - (i ? 0 : 20), -20, cw + 10 + (i === lmapChunks(r) - 1 ? 20 : 0) + (i ? 0 : 20), h + 40);
  m.filter = "none"; g.globalCompositeOperation = "destination-in"; g.drawImage(s.m, 0, 0); g.globalCompositeOperation = "source-over";
  return s.c;
}
function drawLevelMap() {
  const L = LMAP, sheet = roomImg(LMAP.SHEET), now = performance.now() / 1000, cur = region.room || roomAt(david.x), rooms = REGION.rooms, goal = REGION.mapGoal ? REGION.mapGoal() : null;
  const hand = px => typeof caveatReady !== "undefined" && caveatReady ? `${px}px Caveat, Georgia, serif` : `italic ${Math.round(px * 0.75)}px Georgia, serif`;
  const gap = L.GAP, k = Math.min(0.235, L.W / (Math.max(...rooms.map(r => r.w)) * T), (L.END - L.TOP - gap * (rooms.length - 1)) / rooms.length / H), sh = Math.round(L.STRIP * k / 0.235);
  ctx.fillStyle = "#1c140d"; ctx.fillRect(0, 0, W, H);
  if (sheet) ctx.drawImage(sheet, 0, 0, W, H);
  else { ctx.fillStyle = "#e2d0a8"; ctx.fillRect(35, 12, 1210, 660); }
  ctx.textAlign = "center"; ctx.fillStyle = L.INK; ctx.font = hand(50); ctx.fillText(REGION.name, W / 2, 92);
  if (goal) { ctx.font = hand(28); const tw = ctx.measureText(goal.text).width; const gx = Math.max(W / 2, 440 + tw / 2); ctx.fillStyle = "rgba(217,154,28,0.22)"; ctx.beginPath(); ctx.roundRect(gx - tw / 2 - 40, 102, tw + 64, 36, 12); ctx.fill(); lmapStar(gx - tw / 2 - 18, 120, 10); ctx.fillStyle = L.INK; ctx.fillText(goal.text, gx + 8, 128); }   // (a long one moves right, clear of the seal and the leaves)
  const span = rooms.length * sh + (rooms.length - 1) * gap, y0 = L.TOP + Math.max(0, (L.END - L.TOP - span) / 2), later = [];
  rooms.forEach((r, n) => {
    const w = r.w * T * k, x0 = L.CX - w / 2, y = y0 + n * (sh + gap), been = regionHas("explored", r.id), fx = x => x0 + (x - r.c0 * T) * k, fy = yy => y + yy * k;
    ctx.fillStyle = "rgba(120,85,45,0.10)"; ctx.fillRect(x0, y, w, sh);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y, w, sh); ctx.clip();
    if (been) ctx.drawImage(lmapStrip(r, k), x0, y);
    ctx.font = hand(30); ctx.fillStyle = "rgba(59,42,24,0.35)"; ctx.textAlign = "center";   // the parts he hasn't walked
    for (let i = 0; i < lmapChunks(r); i++) { let j = i; while (j < lmapChunks(r) && !lmapSeen(r, j)) j++; if (j > i) { const a = x0 + i * L.CHUNK * T * k, b = Math.min(x0 + w, x0 + j * L.CHUNK * T * k); for (let q = 0, m = Math.max(1, Math.round((b - a) / 130)); q < m; q++) ctx.fillText("?", a + (b - a) * (q + 0.5) / m, y + sh / 2 + 10); i = j; } }
    ctx.restore();
    ctx.strokeStyle = been ? L.INK : "rgba(59,42,24,0.45)"; ctx.lineWidth = been ? 2.5 : 2; ctx.setLineDash(been ? [] : [7, 7]); ctx.strokeRect(x0, y, w, sh); ctx.setLineDash([]);
    ctx.textAlign = "left"; ctx.font = hand(25); ctx.fillStyle = L.INK; ctx.fillText(been ? r.name : "Not found yet", x0 + 4, y - 7);
    // ways out: to the next place at its edges, and the alleys, lettered alike at both ends
    ctx.fillStyle = L.INK; ctx.textAlign = "center";
    for (const [side, to] of [[1, r.right], [-1, r.left]]) if (to && been && lmapSeen(r, side > 0 ? lmapChunks(r) - 1 : 0)) { const ex = side > 0 ? x0 + w + 8 : x0 - 8, ey = fy(GR * T) - 14; ctx.beginPath(); ctx.moveTo(ex, ey - 9); ctx.lineTo(ex + side * 14, ey); ctx.lineTo(ex, ey + 9); ctx.fill(); }
    const ways = []; for (const p of region.paths) { const b = p.at == null ? null : (roomById(p.to).c0 + p.at) * T; if (!ways.some(q => q.includes(p))) ways.push([p, ...region.paths.filter(q => q !== p && q.room === p.to && b != null && Math.abs(q.x - b) < 5 * T)]); }
    for (const p of region.paths) if (p.room === r.id && lmapSeen(r, Math.floor((p.x / T - r.c0) / L.CHUNK))) { const i = ways.findIndex(q => q.includes(p)), px = fx(p.x), py = y + sh + 2; ctx.fillStyle = "#e2d0a8"; ctx.strokeStyle = L.INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 12, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = L.INK; ctx.font = "bold 15px Georgia, serif"; ctx.fillText("ABCDEFGH"[i], px, py + 5); }
    const dot = (x, yy, col, rr = 6) => { ctx.fillStyle = col; ctx.strokeStyle = "#f3e6c8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, yy, rr, 0, 7); ctx.fill(); ctx.stroke(); };
    const shown = x => lmapSeen(r, Math.floor((x / T - r.c0) / L.CHUNK));
    for (const f of fires) if (roomAt(f.x) === r && shown(f.x)) dot(fx(f.x), fy(GR * T) - 8, L.GREEN);
    for (const f of region.relics) if (roomAt(f.x) === r) { if (regionHas("taken", f.id)) lmapCheck(fx(f.x), fy(f.y) - 8); else if (regionHas("seen", f.id)) dot(fx(f.x), fy(f.y) - 8, L.RED); }
    for (const o of lmapPeople()) if (o.p.room === r.id && shown(o.p.x) && !(o.p.show && !o.p.show())) { if (lmapMet(o)) lmapCheck(fx(o.p.x), fy(GR * T) - 40); else dot(fx(o.p.x), fy(GR * T) - 40, "#7a4a8c"); }
    if (goal && goal.room === r.id) { const gx = fx(goal.x), gy = y + sh * 0.3 + Math.sin(now * 4) * 4; later.push(() => { ctx.fillStyle = "rgba(255,214,90,0.35)"; ctx.beginPath(); ctx.arc(gx, gy, 22 + Math.sin(now * 4) * 3, 0, 7); ctx.fill(); lmapStar(gx, gy, 14); ctx.fillStyle = L.GOLD; ctx.strokeStyle = L.INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(gx - 8, gy + 17); ctx.lineTo(gx + 8, gy + 17); ctx.lineTo(gx, gy + 29); ctx.closePath(); ctx.fill(); ctx.stroke(); }); }
    if (r === cur) later.push(() => { const px = fx(david.x), py = fy(Math.min(david.y, GR * T)) - 22, R = 17; ctx.save(); ctx.beginPath(); ctx.arc(px, py, R, 0, 7); ctx.fillStyle = "#e9dcc0"; ctx.fill(); ctx.clip();
      if (REGION.mapFace) REGION.mapFace(px - R, py - R, R * 2); else if (REGION.cardFace) REGION.cardFace(px - R, py - R, R * 2); ctx.restore(); ctx.strokeStyle = Math.floor(now * 3) % 2 ? L.BLUE : "#8fc0f0"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(px, py, R, 0, 7); ctx.stroke(); });
  });
  for (const f of later) f();
  // the key (only what this level has), and how much is done
  const ppl = lmapPeople(), key = [[L.BLUE, "You"], ...(goal && goal.room ? [["star", "Go here next"]] : []), ...(fires.length ? [[L.GREEN, "Campfire (save)"]] : []), ...(ppl.length ? [["#7a4a8c", "Someone to meet"]] : []), ...(region.relics.length ? [[L.RED, "Seen, not picked up"]] : []), ["check", "Done"]];
  ctx.font = "16px Georgia, serif"; let kw = 0; for (const q of key) kw += ctx.measureText(q[1]).width + 46; let kx = W / 2 - kw / 2 + 12; const ky = 585; ctx.textAlign = "left";
  for (const [c, t] of key) { if (c === "star") lmapStar(kx, ky - 5, 8); else if (c === "check") lmapCheck(kx, ky - 5); else { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(kx, ky - 5, 6, 0, 7); ctx.fill(); } ctx.fillStyle = L.INK; ctx.fillText(t, kx + 14, ky); kx += ctx.measureText(t).width + 46; }
  const tr = region.relics.filter(f => f.kind === "truth"), bits = [`Walked: ${lmapShare()}%`]; if (ppl.length) bits.push(`People met: ${ppl.filter(lmapMet).length} of ${ppl.length}`); if (tr.length) bits.push(`Truths: ${tr.filter(f => regionHas("taken", f.id)).length} of ${tr.length}`);
  ctx.textAlign = "center"; ctx.font = hand(27); const tally = bits.join("          "), bw = ctx.measureText(tally).width + 50; ctx.fillStyle = "rgba(236,222,190,0.88)"; ctx.beginPath(); ctx.roundRect(W / 2 - bw / 2, 594, bw, 31, 12); ctx.fill(); ctx.fillStyle = L.INK; ctx.fillText(tally, W / 2, 616);   // (over the stains)
  ctx.font = "16px Georgia, serif"; ctx.fillStyle = "#e9dcc0"; ctx.fillText(`${REGION.area ? "Up / Down: the whole area      " : ""}Left / Right: the card and Journal      Select, A or B: back to the game`, W / 2, H - 8);
}
function lmapStar(x, y, r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = LMAP.GOLD; ctx.fill(); ctx.strokeStyle = LMAP.INK; ctx.lineWidth = 1.5; ctx.stroke(); }
function lmapCheck(x, y) { for (const [c, w] of [["#f3e6c8", 7], [LMAP.GREEN, 3.5]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x - 1, y + 5); ctx.lineTo(x + 7, y - 6); ctx.stroke(); } ctx.lineCap = "butt"; }

// ---- the area (Glen 2026-12-17: "a blown up map of the specific area ... like David 1 did ... but we can make it all disappeared and
// then reveal it as we clear some"): one painting of the place under blank parchment. Each stretch he walks lifts the parchment
// there; finishing the place lifts it all. Up / Down turns to the streets' own map above.
//   REGION.area: { src, R: how far round him it clears (px), rooms: { id: { trail: [[x, y]...] on the 1280x720 painting, from the
//   room's left end to its right, label: [x, y] } }, ways: { "room>room": [[[x, y]...] for each alley] } (the alleys' bends between) }. mapDone(): it's finished.
const AREA = { FADE: 1.1, STAGGER: 0.12, K: 0.9, X: 64, Y: 60 };   // (K, X, Y: the painting's size and place on the sheet)
const areaPut = ([x, y]) => [AREA.X + x * AREA.K, AREA.Y + y * AREA.K];
const areaS = { key: null, a: {}, all: 0, c: null, sig: "" };
function areaAt(t, f) {   // a point this far (0 to 1) along a trail
  const L = []; let sum = 0; for (let i = 1; i < t.length; i++) { const l = Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); L.push(l); sum += l; }
  let d = Math.max(0, Math.min(1, f)) * sum, i = 0; while (i < L.length - 1 && d > L[i]) d -= L[i++]; const k = L[i] ? d / L[i] : 0;
  return [t[i][0] + (t[i + 1][0] - t[i][0]) * k, t[i][1] + (t[i + 1][1] - t[i][1]) * k];
}
const areaPos = (r, x) => areaPut(areaAt(REGION.area.rooms[r.id].trail, (x / T - r.c0) / r.w));
function areaPlate(text, x, y, px, o = {}) {
  ctx.font = typeof caveatReady !== "undefined" && caveatReady ? `${px}px Caveat, Georgia, serif` : `italic ${Math.round(px * 0.75)}px Georgia, serif`; const w = ctx.measureText(text).width + px * 0.9 + (o.star ? px : 0), h = px * 1.25;
  x = Math.max(w / 2 + 12, Math.min(W - w / 2 - 12, x)); ctx.fillStyle = "rgba(240,226,192,0.93)"; ctx.strokeStyle = LMAP.INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 9); ctx.fill(); ctx.stroke();
  ctx.textAlign = "center"; ctx.fillStyle = LMAP.INK; ctx.fillText(text, x + (o.star ? px * 0.45 : 0), y + px * 0.3); if (o.star) lmapStar(x - w / 2 + px * 0.75, y, px * 0.34);
}
function drawAreaMap(dt) {
  const A = REGION.area, S = areaS, now = performance.now() / 1000, im = roomImg(A.src), sheet = roomImg(LMAP.SHEET), lines = roomImg(LMAP.LINES), cur = region.room || roomAt(david.x), goal = REGION.mapGoal ? REGION.mapGoal() : null, done = !!(REGION.mapDone && REGION.mapDone());
  if (S.key !== REGION.key) Object.assign(S, { key: REGION.key, a: {}, all: 0 });
  ctx.fillStyle = "#1c140d"; ctx.fillRect(0, 0, W, H); if (sheet) ctx.drawImage(sheet, 0, 0, W, H);
  // what's newly walked clears a stretch at a time, along the way he went
  const spots = []; let wait = false;
  for (const r of REGION.rooms) for (let i = 0; i < lmapChunks(r); i++) if (lmapSeen(r, i)) { const id = r.id + i, a = S.a[id] || 0; if (!wait) S.a[id] = Math.min(1, a + dt / AREA.FADE); if ((S.a[id] || 0) < AREA.STAGGER) wait = true; spots.push([areaPos(r, (r.c0 + (i + 0.5) * LMAP.CHUNK) * T), S.a[id] || 0]); }
  if (done && !wait) S.all = Math.min(1, S.all + dt / 2);
  if (!S.c) { S.c = document.createElement("canvas"); S.c.width = W; S.c.height = H; }
  const sig = REGION.key + (im && im.naturalWidth ? 1 : 0) + S.all.toFixed(2) + spots.map(q => q[1].toFixed(2)).join();   // (drawn again only when something's changed)
  if (sig !== S.sig) {
    S.sig = sig; const g = S.c.getContext("2d"); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
    for (const [[x, y], a] of spots) if (a > 0) { const R = A.R * (0.5 + 0.5 * a), q = g.createRadialGradient(x, y, R * 0.5, x, y, R); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
    if (S.all) { g.globalAlpha = S.all; g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    g.globalCompositeOperation = "source-in"; if (im && im.naturalWidth) g.drawImage(im, AREA.X, AREA.Y, W * AREA.K, H * AREA.K); else g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = "destination-in"; g.filter = "blur(9px)"; g.beginPath(); g.roundRect(80, 72, W - 160, H - 146, 40); g.fillStyle = "#000"; g.fill(); g.filter = "none";   // (the sheet's border stays)
  }
  ctx.drawImage(S.c, 0, 0); if (lines) ctx.drawImage(lines, 0, 0, W, H);
  // the dotted trail, as far as he's been; and the alleys between
  const dotAt = (p, col = "#fff3cf", rr = 5) => { ctx.fillStyle = col; ctx.strokeStyle = LMAP.INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], rr, 0, 7); ctx.fill(); ctx.stroke(); };
  for (const r of REGION.rooms) { const t = A.rooms[r.id].trail.map(areaPut); let len = 0; for (let i = 1; i < t.length; i++) len += Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); const n = Math.round(len / 24); for (let i = 0; i <= n; i++) if (lmapSeen(r, Math.min(lmapChunks(r) - 1, Math.floor(i / n * r.w / LMAP.CHUNK)))) dotAt(areaAt(t, i / n), "#fff3cf", 4); }
  const shown = (r, x) => lmapSeen(r, Math.floor((x / T - r.c0) / LMAP.CHUNK));
  for (const p of region.paths) if (A.ways && A.ways[p.room + ">" + p.to]) { const r = roomById(p.room), r2 = roomById(p.to), x2 = (r2.c0 + p.at) * T, i = region.paths.filter(q => q.room === p.room).indexOf(p), mid = A.ways[p.room + ">" + p.to][i]; if (!mid || !(shown(r, p.x) && shown(r2, x2))) continue;
    const t = [areaPos(r, p.x), ...mid.map(areaPut), areaPos(r2, x2)]; for (let k = 1; k < 12; k++) dotAt(areaAt(t, k / 12), "#e8c88a", 3); }
  for (const f of fires) { const r = roomAt(f.x); if (shown(r, f.x)) dotAt(areaPos(r, f.x), LMAP.GREEN, 8); }
  for (const f of region.relics) { const r = roomAt(f.x), p = areaPos(r, f.x); if (regionHas("taken", f.id)) lmapCheck(p[0], p[1] - 22); else if (regionHas("seen", f.id)) dotAt([p[0], p[1] - 22], LMAP.RED, 8); }
  for (const o of lmapPeople()) if (shown(o.p.room ? roomById(o.p.room) : cur, o.p.x) && !(o.p.show && !o.p.show())) { const p = areaPos(roomById(o.p.room), o.p.x); if (lmapMet(o)) lmapCheck(p[0], p[1] - 20); else dotAt([p[0], p[1] - 20], "#7a4a8c", 8); }
  for (const r of REGION.rooms) if (regionHas("explored", r.id)) { const l = areaPut(A.rooms[r.id].label); areaPlate(r.name, l[0], l[1], 25); }
  if (goal && goal.room) { const [x, y0] = areaPos(roomById(goal.room), goal.x), y = y0 - 44 + Math.sin(now * 4) * 5; ctx.fillStyle = "rgba(255,214,90,0.4)"; ctx.beginPath(); ctx.arc(x, y, 27 + Math.sin(now * 4) * 3, 0, 7); ctx.fill(); lmapStar(x, y, 19); }
  { const [x, y] = areaPos(cur, david.x), R = 22; ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fillStyle = "#e9dcc0"; ctx.fill(); ctx.clip(); if (REGION.mapFace) REGION.mapFace(x - R, y - R, R * 2); ctx.restore(); ctx.strokeStyle = Math.floor(now * 3) % 2 ? LMAP.BLUE : "#8fc0f0"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke(); }
  areaPlate(REGION.name, W / 2 + 60, 50, 42); if (goal) areaPlate(goal.text, W / 2 - 180, H - 102, 27, { star: true });
  const ppl = lmapPeople(), tr = region.relics.filter(f => f.kind === "truth"), bits = [`Walked: ${lmapShare()}%`]; if (ppl.length) bits.push(`People met: ${ppl.filter(lmapMet).length} of ${ppl.length}`); if (tr.length) bits.push(`Truths: ${tr.filter(f => regionHas("taken", f.id)).length} of ${tr.length}`);
  areaPlate(bits.join("        "), W / 2 - 180, H - 62, 25);
  ctx.font = "16px Georgia, serif"; ctx.textAlign = "center"; ctx.fillStyle = "#e9dcc0"; ctx.fillText("Up / Down: street by street      Left / Right: the card and Journal      Select, A or B: back to the game", W / 2, H - 9);
}
