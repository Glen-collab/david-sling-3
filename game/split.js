// Part Three: two players far apart (REGION.split: () => true while a stage allows it): half the screen each, whoever is
// farther left on the left. Together again, one picture. main.js frame() asks splitDraw first; it draws the world twice
// (drawWorldView), each half with its own camera. Alone, or on one screen, nothing here runs.
const SPLIT = { EDGE: 70, JOIN: 460 };   // it splits when Player 2 comes this near the screen's edge; joins when they're this near each other
const splitS = { on: false };
function splitDraw(shake) {
  if (!REGION_ON || !REGION.split || !REGION.split() || !p2.on || p2.hide || !region.room) { splitS.on = false; return false; }
  const sx2 = p2.x - camX;
  if (splitS.on ? Math.abs(p2.x - david.x) < SPLIT.JOIN : sx2 > SPLIT.EDGE && sx2 < W - SPLIT.EDGE) { splitS.on = false; return false; }
  splitS.on = true;
  const keep = camX, r = region.room, lo = r.c0 * T + RTUNE.CAM_TRIM, hi = (r.c0 + r.w) * T - RTUNE.CAM_TRIM - W / 2, now = performance.now();
  const [a, b] = david.x <= p2.x ? [david, p2] : [p2, david], at = o => Math.max(lo, Math.min(hi, o.x - W / 4));
  for (const [o, x0] of [[a, 0], [b, W / 2]]) {
    ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, W / 2, H); ctx.clip(); camX = at(o) - x0; drawWorldView(now, shake); ctx.restore();
  }
  camX = keep;
  ctx.fillStyle = "#2a1c10"; ctx.fillRect(W / 2 - 3, 0, 6, H); ctx.fillStyle = "#d8b04a"; ctx.fillRect(W / 2 - 1, 0, 2, H);
  return true;
}
