const { performance } = require('node:perf_hooks');

const url = process.env.BENCH_URL ||
  'http://localhost:4000/products/search/slow?q=Bench';
const runs = Number(process.env.BENCH_RUNS) || 100;

async function main() {
  await fetch(url);
  const started = performance.now();
  for (let i = 0; i < runs; i += 1) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await res.arrayBuffer();
  }
  const elapsed = performance.now() - started;
  console.log(`url: ${url}`);
  console.log(`requests: ${runs}`);
  console.log(`total: ${elapsed.toFixed(0)} ms`);
  console.log(`avg: ${(elapsed / runs).toFixed(1)} ms`);
}
main().catch((err) => { console.error(err.message); process.exit(1); });
