//The 16-sampler budget, counted in the assembled GLSL without a browser. WebGL2 promises 16 texture
//units and Windows (ANGLE on Direct3D 11) has no more: a program over that does not link and the
//water is not drawn. Builds every water and waterfall program as OceanGrid and the passes do, runs
//the preprocessor over it, and counts the samplers read by a function main() can reach.
//See src/js/ocean-system/passes/packed-maps-pass.js for how to add a map without adding a sampler.
//Run: node tests/texture-units/texture-units-test.mjs   (exit code 1 on any failure)
import fs from 'fs'; import vm from 'vm';
const LIMIT = 16;
//a-starry-sky's world lighting brings two of its own (its cloud shadow and cloud sky), and this
//repo cannot see that source: they are counted as declared here.
const SKY_SAMPLERS = ['starryCloudShadowMap', 'starryCloudSkyMap'];

//Only the shapes the material templates construct; nothing here is rendered.
const Any = class { set(){ return this; } copy(){ return this; } };
globalThis.THREE = new Proxy({ShaderChunk: {}, Math: Math}, {get: (t, k) => k in t ? t[k] : Any});
const root = new URL('../../src/js/', import.meta.url);
const load = p => vm.runInThisContext(fs.readFileSync(new URL(p, root), 'utf8'), {filename: p});
load('ARestlessOcean.js');
for(const m of ['water-shader', 'waterfall-sheet', 'waterfall-mist', 'waterfall-splash', 'waterfall-cloud']) load('ocean-system/materials/ocean-material/' + m + '.js');
load('ocean-system/luts/ocean-wave-field.js');
load('ocean-system/field/land-light.js');
for(const p of ['packed-maps-pass', 'waterfall-shadow-pass', 'shore-reflection-pass', 'dynamic-waves-pass']) load('ocean-system/passes/' + p + '.js');

let fails = 0;
const check = (name, ok, info) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + '  ' + (info || '')); if(!ok) fails++; };

//Enough of a GLSL preprocessor for these shaders: nested #if / #ifdef / #else, object macros.
function preprocess(src, defines){
  const defs = new Map(Object.entries(defines || {}));
  const stack = [], out = [];
  const live = () => stack.every(s => s.on);
  const truth = e => {
    e = e.replace(/\/\/.*/, '').replace(/defined\s*\(?\s*(\w+)\s*\)?/g, (_, n) => defs.has(n) ? '1' : '0')
      .replace(/\b[A-Za-z_]\w*\b/g, n => defs.has(n) ? (defs.get(n) || '1') : '0');
    return !!vm.runInNewContext(e);
  };
  for(const line of src.split(/\r?\n/)){
    const d = line.match(/^\s*#\s*(\w+)\s*(.*)$/);
    if(!d){ if(live()) out.push(line.replace(/\/\/.*/, '')); continue; }
    const [, word, rest] = d, top = stack[stack.length - 1];
    if(word === 'if' || word === 'ifdef' || word === 'ifndef'){
      const on = !live() ? false : word === 'if' ? truth(rest) : defs.has(rest.trim().split(/\s/)[0]) === (word === 'ifdef');
      stack.push({on: on, taken: on});
    }
    else if(word === 'elif'){ const on = !top.taken && truth(rest); top.on = on; top.taken = top.taken || on; }
    else if(word === 'else'){ top.on = !top.taken; top.taken = true; }
    else if(word === 'endif') stack.pop();
    else if(word === 'define' && live()){ const m = rest.match(/^(\w+)(?:\([^)]*\))?\s*(.*)$/); defs.set(m[1], m[2]); }
  }
  if(stack.length) throw new Error('unbalanced #if');
  return out.join('\n');
}

//Sampler uniforms read by main() or by anything it calls, however far down.
function samplers(src){
  const declared = [];
  for(const m of src.matchAll(/uniform\s+(?:(?:highp|mediump|lowp)\s+)?sampler\w+\s+([^;]+);/g)){
    for(const n of m[1].split(',')) declared.push(n.trim().replace(/\[.*/, ''));
  }
  const bodies = new Map();
  const head = /\b(?:void|float|int|bool|[biu]?vec[234]|mat[234])\s+(\w+)\s*\([^)]*\)\s*\{/g;
  let m;
  while((m = head.exec(src))){
    let depth = 1, i = head.lastIndex;
    while(depth > 0 && i < src.length){ const c = src[i++]; if(c === '{') depth++; else if(c === '}') depth--; }
    bodies.set(m[1], (bodies.get(m[1]) || '') + src.slice(head.lastIndex, i));
    head.lastIndex = i;
  }
  const seen = new Set(), queue = ['main'], used = new Set();
  while(queue.length){
    const f = queue.pop();
    if(seen.has(f) || !bodies.has(f)) continue;
    seen.add(f);
    for(const w of bodies.get(f).match(/[A-Za-z_]\w*/g) || []){
      if(bodies.has(w)) queue.push(w);
      if(declared.includes(w)) used.add(w);
    }
  }
  if(!seen.has('main')) throw new Error('no main()');
  return used;
}

const O = ARestlessOcean.Materials.Ocean, A = ARestlessOcean;
const splices = s => s
  .replace('$wave_mask_functions', () => A.WaveMask.GLSL)
  .replace('$shore_breaker_functions', () => A.ShoreBreaker.GLSL)
  .replace('$flow_handoff_functions', () => A.FlowHandoff.GLSL)
  .replace('$shore_reflection_functions', () => A.ShoreReflection.consumerGLSL())
  .replace('$dynamic_waves_functions', () => '#define DW_DEPTH_CAP\n' + A.DynamicWaves.consumerGLSL());
const water = (flowing, atm) => [
  splices(A.splicePackedMaps(O.waterMaterial.vertexShader)).replace(/\$horizon_skirt/g, '0')
    .replace(/\$atmospheric_perspective_enabled/g, atm ? '1' : '0').replace(/\$flowing_water/g, flowing ? '1' : '0'),
  splices(A.spliceLandLight(O.waterMaterial.fragmentShader(true, true, atm, ''))).replace(/\$flowing_water/g, flowing ? '1' : '0')
];
const fall = (material, atm, caustics) => [
  A.splicePackedMaps(material.vertexShader), A.spliceLandLight(material.fragmentShader(atm, '', caustics))];

const programs = {};
for(const atm of [true, false]){
  const tag = atm ? ', with sky' : ', standalone';
  programs['sea' + tag] = water(false, atm);
  programs['flowing water' + tag] = water(true, atm);
  programs['waterfall sheet' + tag] = fall(O.waterfallSheetMaterial, atm, true);
  programs['waterfall mist' + tag] = fall(O.waterfallMistMaterial, atm);
  programs['waterfall splash' + tag] = fall(O.waterfallSplashMaterial, atm);
  programs['waterfall cloud' + tag] = fall(O.waterfallCloudMaterial, atm);
}
for(const name in programs){
  const sky = name.endsWith('with sky');
  for(const compare of [false, true]){
    const defines = {USE_FOG: ''};
    if(compare) defines.SUN_SHADOW_COMPARE = '';
    const used = new Set(sky ? SKY_SAMPLERS : []);
    for(const stage of programs[name]) for(const s of samplers(preprocess(stage, defines))) used.add(s);
    //The plain sun-shadow build is only spelled out when it breaks: the two count the same.
    if(compare || used.size > LIMIT) check(name + (compare ? '' : ', plain shadow map'), used.size <= LIMIT, used.size + ' of ' + LIMIT + ': ' + [...used].join(' '));
  }
}
//The packed names must stay layer numbers: a sampler2D declared again would quietly cost its unit back.
const PM = A.Passes.PackedMapsPass;
const names = Object.values(PM.LAYERS).flatMap(g => Object.keys(g));
const back = [];
for(const name in programs) for(const stage of programs[name]) for(const n of names){
  if(new RegExp('uniform\\s+sampler\\w+\\s+' + n + '\\s*;').test(preprocess(stage, {}))) back.push(name + ': ' + n);
}
check('no packed map is also declared as a sampler', back.length === 0, back.join(', '));
for(const g in PM.LAYERS){
  const layers = Object.values(PM.LAYERS[g]);
  check('layers of ' + g + ' are 0..n-1, each once', layers.slice().sort((a, b) => a - b).every((v, i) => v === i));
}
console.log(fails ? '\n' + fails + ' FAILED' : '\nall passed');
process.exit(fails ? 1 : 0);
