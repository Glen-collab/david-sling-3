// the title and the land map (no stage in the address)
{
localStorage.clear(); sessionStorage.clear();
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 33.4); };
testRun([{ fn() { Menu.boot(); step([], 30); }, snap: true }, { fn() { Menu.active = false; LandMap.open(); step([], 30); }, snap: true }]);
}
