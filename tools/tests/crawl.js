// the crawl before the first play
{
const step = (ks, n = 1) => { for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true; for (let i = 0; i < n; i++) frame(last + 33.4); };
testRun([{ fn() { step([], 5); regionCrawlStart(); step([], 420); }, snap: true }, { fn() { step([], 560); }, snap: true }]);
}
