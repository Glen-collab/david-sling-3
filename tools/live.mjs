// The real page (game/index.html), in real time, with real key presses: for what the stepped tests can't see (the title,
// the land map, the crawl, missing files, the frame rate). usage: node tools/live.mjs out_prefix "<url tail>" step step ...
// a step: a key name to press (Enter, KeyZ, ArrowRight+2000 = held that many ms), wait:ms, shot, or js:expression
import { spawn } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
const [, , out, tail, ...steps] = process.argv, port = 9800 + Math.floor(Math.random() * 100), prof = fs.mkdtempSync(path.join(os.tmpdir(), "david3-live-"));
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--mute-audio", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "--window-size=1280,720", "--autoplay-policy=no-user-gesture-required", "about:blank"], { stdio: "ignore" });
const zz = ms => new Promise(r => setTimeout(r, ms)); let tab; for (let i = 0; i < 60 && !tab; i++) { await zz(250); try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === "page"); } catch (e) {} }
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener("open", r));
let id = 0; const wait = {}, bad = new Set();
ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; }
  if (m.method === "Network.responseReceived" && m.params.response.status >= 400) bad.add(m.params.response.status + " " + m.params.response.url.split("?")[0].replace(/.*8768/, ""));
  if (m.method === "Runtime.exceptionThrown") bad.add("ERROR " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split("\n").slice(0, 2).join(" ")); });
const send = (method, params = {}) => new Promise(r => { const i = ++id; wait[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await send("Network.enable"); await send("Runtime.enable"); await send("Page.enable"); await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "http://localhost:8768/game/index.html" + tail }); await zz(6000); let n = 0;
for (const s of steps) {
  if (s.startsWith("wait:")) await zz(+s.slice(5));
  else if (s === "shot") { const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(`${out}${++n}.png`, Buffer.from(r.result.data, "base64")); }
  else if (s.startsWith("js:")) console.log(s.slice(3, 60), "=>", JSON.stringify((await send("Runtime.evaluate", { expression: s.slice(3), returnByValue: true, awaitPromise: true })).result?.result?.value));
  else { const [code, ms] = s.split("+"); await send("Input.dispatchKeyEvent", { type: "keyDown", code, key: code }); await zz(+ms || 90); await send("Input.dispatchKeyEvent", { type: "keyUp", code, key: code }); await zz(250); }
}
console.log(bad.size ? "PROBLEMS\n" + [...bad].join("\n") : "no errors, nothing missing"); ws.close(); chrome.kill(); await zz(500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {} process.exit(0);
