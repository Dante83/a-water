//Node checks for the sea at the edge of the LAND (2026-12-22): the wave weights are continuous
//across a terrain provider's bounds and its depth cap, and survive a windless sea.
//Run: node tests/water-tiles/land-edge-test.mjs   (exit code 1 on any failure)
import fs from 'fs'; import vm from 'vm';
globalThis.ARestlessOcean = {};
globalThis.THREE = {Vector2: class { constructor(x, y){ this.x = x; this.y = y; } }, Vector3: class {}};
const load = p => vm.runInThisContext(fs.readFileSync(new URL('../../src/js/ocean-system/' + p, import.meta.url), 'utf8'));
load('luts/ocean-wave-field.js'); load('passes/water-field-pass.js');
const WM = ARestlessOcean.WaveMask, WFP = ARestlessOcean.Passes.WaterFieldPass;
let fails = 0;
const check = (name, ok, info) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + '  ' + (info || '')); if(!ok) fails++; };

const L = [4096, 1024, 256, 64, 16, 4];
const params = U => { const k = WM.peakK(U, 1e5); return {enabled: true, peakK: k, windSpeed: U, oceanFetch: 1e5, seaLevel: 0,
  bandKLo: L.map((l, c) => 2 * Math.PI * (c ? 2 : 1) / l), bandKHi: L.map((l, c) => 2 * Math.PI * (c === 5 ? 128 : 8) / l)}; };
const weights = (h, U) => WM.compute([], 0, h, 1e3, 0, params(U));
//largest change of any cascade's weight between neighbours along a line of depths
const worstStep = (hs, U) => { let w = 0, prev = null; for(const h of hs){ const m = weights(h, U); if(prev) m.forEach((v, i) => w = Math.max(w, Math.abs(v - prev[i]))); prev = m; } return w; };

const line = shelf => { const hs = []; for(let d = -20; d <= 260; d++) hs.push(d <= 0 ? 10 : WFP.shelfDepth(10, d, shelf)); return hs; };
for(const U of [10, 30]){
  const off = worstStep(line(0), U), on = worstStep(line(WFP.LAND_SHELF_M), U);
  check('edge, ' + U + ' m/s: (control) no shelf is a cliff', off > 0.3, off.toFixed(3) + ' in 1 m');
  check('edge, ' + U + ' m/s: the shelf grows the waves evenly', on < 0.02, on.toFixed(4) + ' in 1 m');
}
check('edge: the shelf starts at the edge depth', Math.abs(WFP.shelfDepth(10, 0, 200) - 10) < 1e-9);
check('edge: dry land at the edge still leaves water', WFP.shelfDepth(0, 0, 200) > 0);
check('edge: open ocean past the shelf', WFP.shelfDepth(10, 200, 200) === WFP.OPEN_OCEAN_DEPTH);
check('cap: shallow depths untouched', WFP.uncapDepth(14, 20) === 14);
check('cap: a saturated depth is deep', WFP.uncapDepth(20, 20) === WFP.OPEN_OCEAN_DEPTH);
check('cap: standalone has none', WFP.uncapDepth(1000, 1e9) === 1000);
{ const hs = []; for(let h = 10; h <= 20; h += 0.05) hs.push(WFP.uncapDepth(h, 20));
  check('cap: continuous up to the cap', worstStep(hs, 30) < 0.03, worstStep(hs, 30).toFixed(4) + ' per 5 cm'); }

//A windless sea: ω_p is ~600 rad/s. The GPU form must be exact at kpL == kpO (no fused kpL² − kpO²).
check('calm: finite weights', weights(10, 0.0141).every(Number.isFinite), weights(10, 0.0141).map(v => v.toFixed(2)).join(' '));
check('calm: the GLSL takes the difference before the product', /max\(kpL - kpO, 0\.0\) \* \(kpL \+ kpO\)/.test(WM.GLSL) && !/kpL \* kpL - kpO \* kpO/.test(WM.GLSL));
process.exit(fails ? 1 : 0);
