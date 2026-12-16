// the king's hall, line by line: pictures of the king listening, talking, rising, standing
{
localStorage.clear(); sessionStorage.clear(); region.save.taken.length = 0; regionAdd("taken", "crawl");
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 33.4); };
const next = n => { const was = region.script.length; for (let i = 0; i < 40 && region.script.length === was; i++) { step(["KeyZ"]); step([]); } step([], n); TEST_ERRORS.push("INFO " + dialog.who + ": " + tf.king.spr); };
const film = new URLSearchParams(location.search).get("film");   // ?film=1: the whole scene, a picture every third step, for a GIF
const go = film ? [{ fn() { region.crawl = null; step([], 3); region.script.length = 0; dialog.t = 0; region.wait = 0; region.save.taken.length = 0; regionAdd("taken", "crawl"); regionGo((roomById("court").c0 + 12.5) * T, 1); helpT = 0; step([], 45); } }, ...Array.from({ length: 96 }, (_, i) => ({ fn() { if ([14, 48, 60].includes(i)) next(0); step([], 3); }, snap: true }))] : null;
testRun(go || [{ fn() { region.crawl = null; step([], 3); region.script.length = 0; dialog.t = 0; region.wait = 0; region.save.taken.length = 0; regionAdd("taken", "crawl"); regionGo((roomById("court").c0 + 3) * T, 1); tf.king.spr = "king_throne_rest"; step([], 45); for (let i = 0; i < 200 && !(dialog.t > 0); i++) step(["ArrowRight"]); step([], 30); }, snap: true },
  { fn() { next(50); }, snap: true }, { fn() { next(20); }, snap: true }, { fn() { next(36); }, snap: true }, { fn() { next(80); }, snap: true },
  { fn() { next(5); step(["ArrowRight"], 150); TEST_ERRORS.push("INFO room " + region.room.id); }, snap: true }]);
}
