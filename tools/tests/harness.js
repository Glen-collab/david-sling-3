// headless test harness (simgame only, never game/): wait for loading, stop the live loop, then step the game by hand.
// A case calls testRun([...steps]); a step is { keys: ["ArrowRight", ...], n: frames, fn() {...}, snap: true }.
window.readPad = () => null;
navigator.getGamepads = () => []; addEventListener("gamepadconnected", e => e.stopImmediatePropagation(), true); if (typeof setup !== "undefined") setup.active = false;   // (a real controller on this PC opened its setup screen and held a test still, 12-16)
window.TEST_ERRORS = [];
window.addEventListener("error", e => TEST_ERRORS.push(e.message + " @" + (e.filename || "").split("/").pop().split("?")[0] + ":" + e.lineno));
window.SNAP_WANT = 0;
function snapWait() { return new Promise(r => { window.SNAP_GO = r; window.SNAP_WANT++; }); }
function testRun(steps, setup) {
  const iv = setInterval(async () => {
    if (typeof loaded === "undefined" || loaded < total) return;
    clearInterval(iv);
    window.requestAnimationFrame = () => 0;   // the live loop stops after its next tick: from here on only these steps move the game
    await new Promise(r => setTimeout(r, 100));
    let t = performance.now();
    try {
      if (setup) setup();
      for (const s of steps) {
        if (s.keys) { for (const k in keys) keys[k] = false; for (const k of s.keys) keys[k] = true; }
        for (let n = 0; n < (s.n || 0); n++) frame(t += 33);
        if (s.fn) s.fn();
        if (s.snap) { frame(t += 33); await snapWait(); }
      }
    } catch (e) { TEST_ERRORS.push("TEST " + e.message + " " + (e.stack || "").split("\n")[1]); }
    window.TEST_DONE = true;
  }, 50);
}
