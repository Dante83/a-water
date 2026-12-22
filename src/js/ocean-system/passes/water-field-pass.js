//── WaterField ─────────────────────────────────────────────────────────────
//
//Phase 1 of the multi-water plan (WATER-TYPES.md). THE keystone: every phase
//after this one reads the field rather than assuming a plane.
//
//WHAT IT IS
//0.2.0 rendered one body of water on one global plane at y = height_offset, and
//every subsystem was built on that scalar — one submersion probe, one CSM pivot,
//one skirt Y, one clip plane. WaterField replaces the scalar with a FIELD:
//camera-following, world-anchored cascade render targets carrying, per texel:
//
//    RT0:  level    depth     shoreSDF  dryMask     "where is water"
//    RT1:  flow.x   flow.z    energy    type        "what is it doing"
//
//PHASE 2 RE-LAYOUT. Until Phase 2 RT0 carried flow and RT1 carried shoreSDF/
//dryMask. The water material cannot bind a second set of three cascade
//samplers: it already sits at ~31 texture units, which is the whole budget on
//a 32-unit GPU (three counts units per PROGRAM, both stages together). The
//surface needs level, depth, shore distance and dryness at every vertex and
//fragment; flow is for the Phase 4 ribbons, which have their own material. So
//everything the surface reads lives in RT0, and a-land's clip keeps reading
//RT0.r unchanged.
//
//`shoreNormal` is deliberately NOT stored — it is normalize(gradient(shoreSDF)),
//cheaper to derive where it is sampled than to carry two more channels.
//
//PHASE 1c — shoreSDF AND dryMask
//  shoreSDF  signed distance to the nearest wet/dry boundary, in METRES:
//            positive over water, negative over land. Derived here by a jump
//            flood over the finished (base + tile decode) depth channel — see
//            _composeShoreField. ±2·halfWidth when the cascade has no shore in it.
//  dryMask   1 = the terrain provider SAYS dry here; 0 = wet, or no provider
//            answer yet (see water-tile-decode-pass.js).
//
//PHASE 4 — THE FLOW WEIGHT RIDES IN dryMask. The compose pass packs the
//still/flowing hand-off weight w (smoothstep over |flow|) into RT0.a: −w on
//wet texels, 1 + w_nearest on known-dry texels. Every older reader of the
//channel still gets its answer; the layout and the decode-before-filter rule
//are in ARestlessOcean.FlowHandoff (ocean-wave-field.js).
//
//⚠ Each cascade only sees shores INSIDE ITS OWN FOOTPRINT. Near a cascade edge
//the SDF overestimates (the true nearest shore may be just outside), so a
//consumer must crossfade cascades exactly the way waterFieldLevelAt does rather
//than trusting one cascade to its rim.
//
//THE THREE RULES (from the architecture doc, and they are load-bearing)
//  1. The field is the ONLY source of truth about where water is. Nothing
//     samples terrain directly ever again.
//  2. `depth == 0` is the universal discard.
//  3. The ocean must not notice whether a terrain provider is present.
//     Standalone fills the same field with the 0.2.0 answers, so consumers
//     never branch on "do we have terrain data".
//
//WHY CASCADES RATHER THAN ONE BIG TEXTURE
//The clipmap philosophy applied to data. Shorelines need metre resolution; the
//horizon needs kilometres of reach; one texture cannot do both without being
//enormous. Three world-anchored rings, each texel-snapped exactly like the foam
//ortho so the field does not shimmer as the camera pans, and each re-filled only
//when its own snapped centre moves — so the coarse rings cost almost nothing.
//
//⚠️ PHASE 1a SCOPE — THIS FILE IS CURRENTLY STANDALONE-ONLY
//The fill below reproduces exactly what the ocean already believed in 0.2.0:
//level = height_offset, depth from the existing foam ortho's terrain capture,
//flow = 0, energy = 0, type = water_type. That is deliberate. It lets the seam be
//cut and every consumer rerouted with ZERO visual change, before any
//a-faraway-land data is involved. Phase 1b swaps _fillMaterial's shader for a
//real tile decode and nothing downstream has to move again.

ARestlessOcean.Passes = ARestlessOcean.Passes || {};

ARestlessOcean.Passes.WaterFieldPass = function(oceanGrid){
  this.oceanGrid = oceanGrid;
  this.renderer = oceanGrid.renderer;

  this.cascades = [];
  this._fillScene = null;
  this._fillCamera = null;
  this._fillMaterial = null;
  this._probeBuf = null;
  this._probePending = false;

  //Phase 1c shore-field machinery — see _composeShoreField.
  this._scratch = null;      //shared MRT the base fill + tile decode render into
  this._jfaTargets = null;   //ping-pong seed targets
  this._seedMaterial = null;
  this._jfaMaterial = null;
  this._composeMaterial = null;
  this._blitMaterial = null;
  this._readTarget = null;   //single-attachment copy target for RT1 readback
  this.shoreFieldEnabled = true;
  //Shore pass (2026-09-30), river MOUTHS (see _mouthField). A creek stands on its own
  //Manning level right to the coast (wtr-6 met the sea with a 0.37 m step) and the hand-off
  //blended only the weight, so the two surfaces never met. mouthRampM: over this many metres
  //of water upstream of still sea-level water, a river gives up the step it meets the sea with
  //(mouthLevel; never under its bed + MOUTH_MIN_DEPTH). mouthBandM: the hand-off band's reach at a mouth
  //(it is FlowHandoff.BAND_M elsewhere), so the sea's waves calm before they meet the river.
  //0 turns either off. Both apply at the next refill (invalidate()).
  this.mouthRampM = 25.0;
  this.mouthBandM = 16.0;
  //Width of the shelf past a terrain provider's bounds, m (see THE LAND'S EDGE). 0 turns it off;
  //applies at the next refill (invalidate()).
  this.landShelfM = ARestlessOcean.Passes.WaterFieldPass.LAND_SHELF_M;
  this._seaLevel = 0.0;
  this._mouthRead = 0;
  //Phase 4 still/flowing speed band, m/s (ARestlessOcean.FlowHandoff).
  this.flowLo = ARestlessOcean.FlowHandoff ? ARestlessOcean.FlowHandoff.FLOW_LO : 0.05;
  this.flowHi = ARestlessOcean.FlowHandoff ? ARestlessOcean.FlowHandoff.FLOW_HI : 0.25;
  //Cumulative cascade refills (debug). Each is ~12 fullscreen 512² draws with the
  //shore field on. A count rather than a timing: GL is async, and browsers clamp
  //performance.now() coarsely enough that a CPU timing of the submit reads 0.00.
  this.refillCount = 0;
  this.invalidationCount = 0;
};

//Cascade half-widths in metres, fine -> coarse. Cascade 0 carries shoreline
//detail at 1 m/texel; cascade 2 reaches past the visible horizon so the field
//never runs out from under the clipmap.
ARestlessOcean.Passes.WaterFieldPass.CASCADE_HALF_WIDTHS = [256.0, 1024.0, 4096.0];
ARestlessOcean.Passes.WaterFieldPass.RESOLUTION = 512;
//Two waters this far apart in height (m) across one dry texel are a fall's lip, not a sloping
//creek and its bank: the texel takes the lower level (see THE LIP RULE in the compose pass).
//A creek's own neighbouring texels differ by its slope times a texel, well under this.
ARestlessOcean.Passes.WaterFieldPass.LIP_STEP_M = 1.5;
//Depth used where we have no terrain information at all (outside the foam
//ortho's footprint). Open ocean: deep enough that every depth-driven term
//saturates, without being infinite.
ARestlessOcean.Passes.WaterFieldPass.OPEN_OCEAN_DEPTH = 1000.0;

//── THE LAND'S EDGE (2026-12-22) ────────────────────────────────────────────
//A terrain provider's seabed stops dead at its bounds, and past them the answer is the open
//ocean's. The wave weights read that depth, so in a high sea a 10 m bed held the waves down up to
//the bounds and one texel on they stood at full height: a sheer wall of water round the world
//(code-panda's checkerboard-islands, whitecap gale). So past the bounds the bed goes on as a
//SHELF: it starts at the depth of the nearest edge and falls away over landShelfM metres.
//√depth is what is eased, because a long wave's weight goes as √(k·h) (WaveMask.depthAmplitude),
//so the waves grow evenly across the shelf. SHELF_FOOT_M is deep (k·h ≥ 4) to the longest cascade's
//own band (326 m), so nothing steps where the shelf ends and OPEN_OCEAN_DEPTH takes over.
//
//The same jump stood at the provider's DEPTH CAP: a saturated depth means "at least this", which
//reads as deep. uncapDepth eases into that over the band the breakers already fade out in, so
//every depth in the finished field is a real one and WaveMask needs no cap test of its own.
//
//The JS helpers are the CPU mirror (OceanGrid.waterFieldSampleAt); the GLSL is in the compose pass.
ARestlessOcean.Passes.WaterFieldPass.LAND_SHELF_M = 200.0;
ARestlessOcean.Passes.WaterFieldPass.SHELF_FOOT_M = 350.0;
//Never 0: a depth of 0 with no known dry reads as a guess, i.e. as deep (WaveMask).
ARestlessOcean.Passes.WaterFieldPass.SHELF_MIN_DEPTH = 0.05;
ARestlessOcean.Passes.WaterFieldPass.CAP_EASE_LO = 0.7;    //fractions of the provider's maxDepth
ARestlessOcean.Passes.WaterFieldPass.CAP_EASE_HI = 0.98;

ARestlessOcean.Passes.WaterFieldPass.uncapDepth = function(h, cap){
  const WFP = ARestlessOcean.Passes.WaterFieldPass;
  const t = Math.min(1.0, Math.max(0.0, (h / cap - WFP.CAP_EASE_LO) / (WFP.CAP_EASE_HI - WFP.CAP_EASE_LO)));
  return Math.min(WFP.OPEN_OCEAN_DEPTH, h / Math.max(1.0 - t * t * (3.0 - 2.0 * t), 1e-6));
};
//Depth `dist` metres outside the bounds, where the nearest edge is edgeDepth deep.
ARestlessOcean.Passes.WaterFieldPass.shelfDepth = function(edgeDepth, dist, shelfM){
  const WFP = ARestlessOcean.Passes.WaterFieldPass;
  if(!(dist < shelfM)) return WFP.OPEN_OCEAN_DEPTH;
  const t = Math.max(0.0, dist / shelfM);
  const r0 = Math.sqrt(Math.max(edgeDepth, WFP.SHELF_MIN_DEPTH));
  const r = r0 + (Math.max(r0, Math.sqrt(WFP.SHELF_FOOT_M)) - r0) * t * t * (3.0 - 2.0 * t);
  return r * r;
};

//GLSL ES 1.00 field lookup for small internal passes (the CPU height bake):
//`vec4 waterFieldAt(vec2 worldXZ)` over the three RT0 cascades, finest ->
//coarse with the 10% edge crossfade. The water vertex/fragment shaders and the
//CSM caster carry hand copies (the create-shader pipeline cannot import).
//bindUniforms fills the uniforms it declares.
ARestlessOcean.Passes.WaterFieldPass.SAMPLE_GLSL = [
  'uniform sampler2D waterFieldCascade0;',
  'uniform sampler2D waterFieldCascade1;',
  'uniform sampler2D waterFieldCascade2;',
  'uniform vec2 waterFieldCascadeCenter[3];',
  'uniform float waterFieldCascadeHalfWidth[3];',
  'vec4 waterFieldCascadeSample(sampler2D tex, vec2 centre, float hw, vec2 worldXZ){',
  '  return texture2D(tex, (worldXZ - centre) / (2.0 * hw) + 0.5);',
  '}',
  'vec4 waterFieldAt(vec2 worldXZ){',
  '  vec2 d0 = abs(worldXZ - waterFieldCascadeCenter[0]);',
  '  float hw0 = waterFieldCascadeHalfWidth[0];',
  '  float m0 = max(d0.x, d0.y);',
  '  if(m0 < hw0){',
  '    vec4 f = waterFieldCascadeSample(waterFieldCascade0, waterFieldCascadeCenter[0], hw0, worldXZ);',
  '    float e = smoothstep(hw0 * 0.9, hw0, m0);',
  '    if(e > 0.0) f = mix(f, waterFieldCascadeSample(waterFieldCascade1, waterFieldCascadeCenter[1], waterFieldCascadeHalfWidth[1], worldXZ), e);',
  '    return f;',
  '  }',
  '  vec2 d1 = abs(worldXZ - waterFieldCascadeCenter[1]);',
  '  float hw1 = waterFieldCascadeHalfWidth[1];',
  '  float m1 = max(d1.x, d1.y);',
  '  if(m1 < hw1){',
  '    vec4 f = waterFieldCascadeSample(waterFieldCascade1, waterFieldCascadeCenter[1], hw1, worldXZ);',
  '    float e = smoothstep(hw1 * 0.9, hw1, m1);',
  '    if(e > 0.0) f = mix(f, waterFieldCascadeSample(waterFieldCascade2, waterFieldCascadeCenter[2], waterFieldCascadeHalfWidth[2], worldXZ), e);',
  '    return f;',
  '  }',
  '  return waterFieldCascadeSample(waterFieldCascade2, waterFieldCascadeCenter[2], waterFieldCascadeHalfWidth[2], worldXZ);',
  '}'
].join('\n');

ARestlessOcean.Passes.WaterFieldPass.createSampleUniforms = function(){
  return {
    waterFieldCascade0: {value: null},
    waterFieldCascade1: {value: null},
    waterFieldCascade2: {value: null},
    waterFieldCascadeCenter: {value: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()]},
    waterFieldCascadeHalfWidth: {value: ARestlessOcean.Passes.WaterFieldPass.CASCADE_HALF_WIDTHS.slice()}
  };
};

//Point createSampleUniforms()-shaped uniforms at this pass's live cascades.
ARestlessOcean.Passes.WaterFieldPass.prototype.bindUniforms = function(u){
  if(this.cascades.length !== 3) return false;
  for(let i = 0; i < 3; ++i){
    const c = this.cascades[i];
    u['waterFieldCascade' + i].value = c.target.textures[0];
    u.waterFieldCascadeCenter.value[i].set(c.centerX || 0, c.centerZ || 0);
    u.waterFieldCascadeHalfWidth.value[i] = c.halfWidth;
  }
  return true;
};

ARestlessOcean.Passes.WaterFieldPass.prototype.init = function(){
  const RES = ARestlessOcean.Passes.WaterFieldPass.RESOLUTION;
  const halfWidths = ARestlessOcean.Passes.WaterFieldPass.CASCADE_HALF_WIDTHS;

  //⚠ FILTERING A FLOAT TEXTURE NEEDS OES_texture_float_linear, AND THE FAILURE
  //IS SILENT AND CATASTROPHIC. Without that extension a FloatType texture with
  //LinearFilter is INCOMPLETE, and an incomplete texture samples as (0,0,0,1) —
  //so waterFieldLevelAt reads level 0 instead of the sea level, the vertex
  //shader's `level - baseHeightOffset` delta becomes +150 on a -150 m world,
  //and the entire ocean surface lifts above every hilltop and floods the map.
  //Nothing logs; readRenderTargetPixels still returns the correct -150, because
  //a readback does not go through the sampler at all, so probes disagree with
  //what the shader sees.
  //
  //So ask, and fall back to NEAREST. A cascade texel is 1 m at cascade 0, and
  //point-sampling the level is a fine trade against not rendering at all — it
  //costs the soft shoreline blend the LinearFilter note below describes.
  const canFilterFloat = !!(this.renderer && this.renderer.extensions
    && this.renderer.extensions.has('OES_texture_float_linear'));
  const fieldFilter = canFilterFloat ? THREE.LinearFilter : THREE.NearestFilter;
  this.floatLinearSupported = canFilterFloat;

  for(let i = 0; i < halfWidths.length; ++i){
    //LinearFilter is correct HERE even though the Phase 1b tile decode must use
    //NEAREST on its SOURCE tiles: by this point the values are already decoded
    //floats, so interpolating them is meaningful. Blending level across a
    //shoreline is benign (dry texels carry their nearest wet texel's level, so
    //anything reading level must honour the known-dry flag) and blending depth
    //toward 0 at the shore is exactly the soft edge we want.
    //
    //⚠️ FloatType, NOT HalfFloatType. `level` is an absolute world Y, and
    //a-land worlds span thousands of metres (simple-islands' verticalRange is
    //[-200, 4000]). Half-float carries a 10-bit mantissa, so near 4000 m its
    //step is ~4 m — it would quantise the water surface to metres. Full float
    //also lets the readback below share the Float32Array convention the rest of
    //the codebase uses; a half-float target read into a Float32Array returns
    //reinterpreted bits, which is how this was first caught.
    //Cost: 512^2 * 16 B * 2 attachments * 3 cascades ~= 25 MB.
    const target = new THREE.WebGLRenderTarget(RES, RES, {
      count: 2,
      minFilter: fieldFilter,
      magFilter: fieldFilter,
      format: THREE.RGBAFormat,
      type: THREE.FloatType,
      depthBuffer: false,
      stencilBuffer: false,
      generateMipmaps: false
    });
    this.cascades.push({
      target: target,
      halfWidth: halfWidths[i],
      texel: (2.0 * halfWidths[i]) / RES,
      centerX: undefined,   //undefined => never filled, forces the first fill
      centerZ: undefined,
      stale: false          //filled, but its sources changed: refill on the next tick
    });
  }

  this._fillMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {
      uCascadeCenter:    {value: new THREE.Vector2()},
      uCascadeHalfWidth: {value: 1.0},
      uSeaLevel:         {value: 0.0},
      uWaterType:        {value: 0.0},
      uOpenOceanDepth:   {value: ARestlessOcean.Passes.WaterFieldPass.OPEN_OCEAN_DEPTH},
      uFoamMap:          {value: null},
      uFoamCameraXZ:     {value: new THREE.Vector2()},
      uFoamHalfWidth:    {value: 2048.0},
      //(size x, size z, 1 when a terrain provider with known bounds answers for the ground)
      uLandWorld:        {value: new THREE.Vector3(0, 0, 0)}
    },
    vertexShader: [
      'out vec2 vUv;',
      'void main(){',
      '  vUv = uv;',
      '  gl_Position = vec4(position.xy, 0.0, 1.0);',
      '}'
    ].join('\n'),
    //Standalone fill. Mirrors the 0.2.0 answers exactly — see the file header
    //for why this is deliberately dumb in Phase 1a.
    fragmentShader: [
      'precision highp float;',
      'layout(location = 0) out vec4 gSurface;',
      'layout(location = 1) out vec4 gMotion;',
      'in vec2 vUv;',
      'uniform vec2 uCascadeCenter;',
      'uniform float uCascadeHalfWidth;',
      'uniform float uSeaLevel;',
      'uniform float uWaterType;',
      'uniform float uOpenOceanDepth;',
      'uniform sampler2D uFoamMap;',
      'uniform vec2 uFoamCameraXZ;',
      'uniform float uFoamHalfWidth;',
      'uniform vec3 uLandWorld;',
      'void main(){',
      '  vec2 worldXZ = uCascadeCenter + (vUv * 2.0 - 1.0) * uCascadeHalfWidth;',
      //Standalone: one global plane, everywhere.
      '  float level = uSeaLevel;',
      //Depth from the foam ortho terrain capture. That RT is written by the
      //position pass, so .g is world Y and .a is the geometry-present mask.
      //The UV mapping MUST match water-shader.glsl's foam sample exactly, which
      //is why both now read the same FOAM_ORTHO_HALF_WIDTH constant.
      '  vec2 fuv = 0.5 * (((worldXZ - uFoamCameraXZ) / vec2(uFoamHalfWidth)) + 1.0);',
      '  fuv = vec2(fuv.x, 1.0 - fuv.y);',
      '  float depth = uOpenOceanDepth;',
      '  if(fuv.x > 0.0 && fuv.x < 1.0 && fuv.y > 0.0 && fuv.y < 1.0){',
      '    vec2 terrain = texture(uFoamMap, fuv).ga;',
      //.a > 0.5 means the ortho actually captured geometry here. Where it did
      //not, we are over open water and keep the open-ocean depth.
      //...unless a terrain provider owns the ground and this is OUTSIDE its world (2026-11-10).
      //The capture is of the whole scene, not of terrain: anything drawn out there (a prop, a
      //model's own base plane, a helper mesh) read as seabed at its own height, and the sea over
      //it went shallow: calm, with a shoreline, in a block that stays put in the world while the
      //CPU side, which asks the provider, still says open ocean. a-land has no ground past its
      //bounds, so past them the answer is the open ocean's.
      '    bool offWorld = uLandWorld.z > 0.5 && (worldXZ.x < 0.0 || worldXZ.y < 0.0 || worldXZ.x > uLandWorld.x || worldXZ.y > uLandWorld.y);',
      '    if(terrain.y > 0.5 && !offWorld) depth = max(0.0, level - terrain.x);',
      '  }',
      //shoreSDF 0 (the compose pass derives it) and dryMask 0: standalone has
      //no notion of a deliberately-dry basin.
      '  gSurface = vec4(level, depth, 0.0, 0.0);',
      //Still water, no turbulence field.
      '  gMotion = vec4(0.0, 0.0, 0.0, uWaterType);',
      '}'
    ].join('\n'),
    depthTest: false,
    depthWrite: false
  });

  this._fillScene = new THREE.Scene();
  this._fillScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this._fillMaterial));
  this._fillCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  this._initShoreField();
};

//── Phase 1c: the shore field ───────────────────────────────────────────────
//
//WHY A SCRATCH TARGET
//shoreSDF is a function of the FINISHED depth channel — base fill and tile
//decode both — so it cannot be written in the same draw that produces depth,
//and a pass cannot read the target it writes. So the base fill and tile decode
//render into one shared scratch MRT (refills are sequential, so one serves all
//three cascades), the jump flood runs over its depth, and a compose pass writes
//the finished cascade. c.target keeps its identity, so every texture reference
//already handed out (water shader uniforms, a-land's setWaterField) stays valid.
//
//THE SEEDS ARE BOUNDARY POINTS, NOT TEXELS
//A texel whose wetness differs from a 4-neighbour seeds the position HALF A
//TEXEL toward that neighbour — the shoreline itself, which lies between the two
//texel centres. Seeding the texel centre instead would make every distance one
//texel short on one side or the other. Because both sides seed the SAME point,
//one flood serves both the wet and the dry half; the sign comes from the texel's
//own wetness.
//
//COST
//Seed + 10 flood steps (256 … 1, plus one extra step of 1 — "JFA+1", which
//mops up the rare wrong-seed texel) + compose = 12 fullscreen 512² draws per
//refilled cascade. Cascade 0 refills once per metre of camera travel.
ARestlessOcean.Passes.WaterFieldPass.prototype._initShoreField = function(){
  const RES = ARestlessOcean.Passes.WaterFieldPass.RESOLUTION;
  const nearestFloat = function(count){
    return new THREE.WebGLRenderTarget(RES, RES, {
      count: count,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      format: THREE.RGBAFormat,
      type: THREE.FloatType,
      depthBuffer: false,
      stencilBuffer: false,
      generateMipmaps: false
    });
  };
  this._scratch = nearestFloat(2);
  this._jfaTargets = [nearestFloat(1), nearestFloat(1)];
  //Phase 4 hand-off band: raw flow weight, blurred H then V (see _flowBand).
  this._bandTargets = [nearestFloat(1), nearestFloat(1)];
  //Shore pass: distance through water to still sea-level water (see _mouthField).
  this._mouthTargets = [nearestFloat(1), nearestFloat(1)];
  this._readTarget = nearestFloat(1);

  const vertexShader = this._fillMaterial.vertexShader;
  const resDefine = 'const int RES = ' + RES + ';';

  //Seed: boundary point (see header) in texel-index space, a = 1; else a = 0.
  this._seedMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {uDepthTex: {value: null}},
    vertexShader: vertexShader,
    fragmentShader: [
      'precision highp float;',
      resDefine,
      'layout(location = 0) out vec4 oSeed;',
      'uniform sampler2D uDepthTex;',
      'float wetAt(ivec2 q){',
      '  q = clamp(q, ivec2(0), ivec2(RES - 1));',   //the rim compares against itself: never a seed
      '  return texelFetch(uDepthTex, q, 0).g > 0.0 ? 1.0 : 0.0;',
      '}',
      'void main(){',
      '  ivec2 p = ivec2(gl_FragCoord.xy);',
      '  float w = wetAt(p);',
      '  vec2 dir = vec2(0.0);',
      '  float n = 0.0;',
      '  if(wetAt(p + ivec2(1, 0)) != w){ dir += vec2( 1.0, 0.0); n += 1.0; }',
      '  if(wetAt(p - ivec2(1, 0)) != w){ dir += vec2(-1.0, 0.0); n += 1.0; }',
      '  if(wetAt(p + ivec2(0, 1)) != w){ dir += vec2(0.0,  1.0); n += 1.0; }',
      '  if(wetAt(p - ivec2(0, 1)) != w){ dir += vec2(0.0, -1.0); n += 1.0; }',
      '  if(n < 0.5){ oSeed = vec4(0.0); return; }',
      //Opposite neighbours cancel (a one-texel strip): the boundary is the texel itself.
      '  oSeed = vec4(vec2(p) + 0.5 * dir, 0.0, 1.0);',
      '}'
    ].join('\n'),
    depthTest: false,
    depthWrite: false
  });

  this._jfaMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {uSeedTex: {value: null}, uStep: {value: 1}},
    vertexShader: vertexShader,
    fragmentShader: [
      'precision highp float;',
      resDefine,
      'layout(location = 0) out vec4 oSeed;',
      'uniform sampler2D uSeedTex;',
      'uniform int uStep;',
      'void main(){',
      '  ivec2 p = ivec2(gl_FragCoord.xy);',
      '  vec2 pf = vec2(p);',
      '  vec4 best = vec4(0.0);',
      '  float bestD = 1e20;',
      '  for(int dy = -1; dy <= 1; dy++){',
      '    for(int dx = -1; dx <= 1; dx++){',
      '      ivec2 q = p + ivec2(dx, dy) * uStep;',
      '      if(q.x < 0 || q.y < 0 || q.x >= RES || q.y >= RES) continue;',
      '      vec4 s = texelFetch(uSeedTex, q, 0);',
      '      if(s.a < 0.5) continue;',
      '      vec2 d = s.xy - pf;',
      '      float dd = dot(d, d);',
      '      if(dd < bestD){ bestD = dd; best = s; }',
      '    }',
      '  }',
      '  oSeed = best;',
      '}'
    ].join('\n'),
    depthTest: false,
    depthWrite: false
  });

  //Phase 4: the hand-off BAND. The raw weight flips from flowing to still inside one
  //texel, and the two surfaces run different models (ripples and advected foam vs FFT
  //waves and fold foam), so the seam read as a hard edge (browser round 6). Blur the raw
  //weight over FlowHandoff.BAND_M metres, then take max(raw, smoothstep(0, 0.5, blur)):
  //the creek itself stays fully flowing (its edge blurs to 0.5, which maps back to 1)
  //and the blend reaches about half the band into the still water, where the two
  //surfaces dither against each other.
  this._bandSeedMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {uFieldA: {value: null}, uFieldB: {value: null}, uFlowLo: {value: 0.05}, uFlowHi: {value: 0.25},
      uMouth: {value: null}, uMouthRampM: {value: 0.0}},
    vertexShader: vertexShader,
    fragmentShader: [
      'precision highp float;',
      'layout(location = 0) out vec4 oBand;',
      'uniform sampler2D uFieldA, uFieldB, uMouth;',
      'uniform float uFlowLo, uFlowHi, uMouthRampM;',
      'void main(){',
      '  ivec2 p = ivec2(gl_FragCoord.xy);',
      '  vec4 a = texelFetch(uFieldA, p, 0);',
      '  vec4 b = texelFetch(uFieldB, p, 0);',
      '  float w = a.g > 0.0 ? max(smoothstep(uFlowLo, uFlowHi, length(b.xy)), smoothstep(' + (ARestlessOcean.FlowHandoff ? ARestlessOcean.FlowHandoff.ENERGY_LO : 0.002).toFixed(4) + ', ' + (ARestlessOcean.FlowHandoff ? ARestlessOcean.FlowHandoff.ENERGY_HI : 0.02).toFixed(4) + ', b.z)) : 0.0;',
      //r: blurred by the next two draws, g: the raw weight carried through, b: the weight of
      //flowing water near a sea mouth, blurred wider (shore pass).
      '  float mouth = (uMouthRampM > 0.0 && texelFetch(uMouth, p, 0).r < uMouthRampM) ? 1.0 : 0.0;',
      '  oBand = vec4(w, w, w * mouth, 1.0);',
      '}'
    ].join('\n'),
    depthTest: false,
    depthWrite: false
  });
  this._bandBlurMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {uSrc: {value: null}, uStep: {value: new THREE.Vector2(1, 0)}, uRadius: {value: 8}, uRadiusB: {value: 8}},
    vertexShader: vertexShader,
    fragmentShader: [
      'precision highp float;',
      resDefine,
      'layout(location = 0) out vec4 oBand;',
      'uniform sampler2D uSrc;',
      'uniform vec2 uStep;',
      'uniform int uRadius, uRadiusB;',
      'void main(){',
      '  ivec2 p = ivec2(gl_FragCoord.xy);',
      '  vec4 c = texelFetch(uSrc, p, 0);',
      '  float sum = 0.0, wsum = 0.0, sumB = 0.0;',
      '  for(int k = -16; k <= 16; k++){',
      '    ivec2 q = clamp(p + ivec2(uStep) * k, ivec2(0), ivec2(RES - 1));',
      '    vec4 t = texelFetch(uSrc, q, 0);',
      //r: triangle-kernel blur over uRadius. b (the mouth band): a MAX of a tent over uRadiusB,
      //not a blur, so a creek of any width calms the sea round its mouth; a narrow creek is a
      //sliver of any blur kernel (a 7 m creek reached ~4 m into the sea, headless 2026-09-30).
      '    if(k >= -uRadius && k <= uRadius){ float wt = float(uRadius + 1 - abs(k)); sum += wt * t.r; wsum += wt; }',
      '    if(k >= -uRadiusB && k <= uRadiusB) sumB = max(sumB, t.b * float(uRadiusB + 1 - abs(k)) / float(uRadiusB + 1));',
      '  }',
      '  oBand = vec4(sum / wsum, c.g, sumB, 1.0);',
      '}'
    ].join('\n'),
    depthTest: false,
    depthWrite: false
  });

  //Shore pass: THE MOUTH FIELD. r = metres through wet texels to the nearest still
  //sea-level texel (0 on it), g = that texel's level, b = the river's own level where it meets
  //that sea, a = 1 wet / 0 dry. Seeded here, then
  //relaxed one texel per draw over the 8-neighbourhood (a chamfer distance, so it bends
  //round banks and never crosses land), as many draws as mouthRampM needs.
  this._mouthSeedMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {uFieldA: {value: null}, uFieldB: {value: null}, uFlowLo: {value: 0.05}, uFlowHi: {value: 0.25}, uSeaLevel: {value: 0.0}},
    vertexShader: vertexShader,
    fragmentShader: [
      'precision highp float;',
      'layout(location = 0) out vec4 oMouth;',
      'uniform sampler2D uFieldA, uFieldB;',
      'uniform float uFlowLo, uFlowHi, uSeaLevel;',
      'void main(){',
      '  ivec2 p = ivec2(gl_FragCoord.xy);',
      '  vec4 a = texelFetch(uFieldA, p, 0);',
      '  vec4 b = texelFetch(uFieldB, p, 0);',
      '  float w = a.g > 0.0 ? max(smoothstep(uFlowLo, uFlowHi, length(b.xy)), smoothstep(' + (ARestlessOcean.FlowHandoff ? ARestlessOcean.FlowHandoff.ENERGY_LO : 0.002).toFixed(4) + ', ' + (ARestlessOcean.FlowHandoff ? ARestlessOcean.FlowHandoff.ENERGY_HI : 0.02).toFixed(4) + ', b.z)) : 0.0;',
      '  bool sea = a.g > 0.0 && w < 0.02 && abs(a.r - uSeaLevel) < 0.5;',
      '  oMouth = vec4(sea ? 0.0 : 1e6, sea ? a.r : 0.0, 0.0, a.g > 0.0 ? 1.0 : 0.0);',
      '}'
    ].join('\n'),
    depthTest: false,
    depthWrite: false
  });
  this._mouthRelaxMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {uSrc: {value: null}, uFieldA: {value: null}, uTexel: {value: 1.0}},
    vertexShader: vertexShader,
    fragmentShader: [
      'precision highp float;',
      resDefine,
      'layout(location = 0) out vec4 oMouth;',
      'uniform sampler2D uSrc, uFieldA;',
      'uniform float uTexel;',
      'void main(){',
      '  ivec2 p = ivec2(gl_FragCoord.xy);',
      '  vec4 best = texelFetch(uSrc, p, 0);',
      '  if(best.a < 0.5){ oMouth = best; return; }',
      '  for(int dy = -1; dy <= 1; dy++){',
      '    for(int dx = -1; dx <= 1; dx++){',
      '      if(dx == 0 && dy == 0) continue;',
      '      ivec2 q = p + ivec2(dx, dy);',
      '      if(q.x < 0 || q.y < 0 || q.x >= RES || q.y >= RES) continue;',
      '      vec4 n = texelFetch(uSrc, q, 0);',
      '      if(n.a < 0.5) continue;',
      '      float cand = n.r + uTexel * ((dx != 0 && dy != 0) ? 1.41421356 : 1.0);',
      //b: the level the river arrives with, its own where it touches the sea, then carried upstream.
      '      if(cand < best.r){ best.r = cand; best.g = n.g; best.b = n.r <= 0.0 ? texelFetch(uFieldA, p, 0).r : n.b; }',
      '    }',
      '  }',
      '  oMouth = best;',
      '}'
    ].join('\n'),
    depthTest: false,
    depthWrite: false
  });

  this._composeMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {
      uFieldA: {value: null},
      uFieldB: {value: null},
      uSeedTex: {value: null},
      uTexel: {value: 1.0},
      uNoShore: {value: 1.0},
      uBand: {value: null},
      uFlowLo: {value: ARestlessOcean.FlowHandoff ? ARestlessOcean.FlowHandoff.FLOW_LO : 0.05},
      uFlowHi: {value: ARestlessOcean.FlowHandoff ? ARestlessOcean.FlowHandoff.FLOW_HI : 0.25},
      uMouth: {value: null},
      uMouthRampM: {value: 0.0},
      uMouthMinDepth: {value: ARestlessOcean.Passes.WaterFieldPass.MOUTH_MIN_DEPTH},
      //THE LAND'S EDGE: this cascade, the world (as the base fill's uLandWorld), and the next
      //coarser finished cascade, for an edge point outside this one's footprint.
      uCenter: {value: new THREE.Vector2()},
      uHalfWidth: {value: 1.0},
      uLandWorld: {value: new THREE.Vector3(0, 0, 0)},
      uSeaLevel: {value: 0.0},
      uShelfM: {value: 0.0},
      uDepthCap: {value: 1.0e9},
      uCoarse: {value: null},
      uCoarseCenter: {value: new THREE.Vector2()},
      uCoarseHalfWidth: {value: 0.0}
    },
    vertexShader: vertexShader,
    //DRY TEXELS TAKE THE LEVEL OF THEIR NEAREST WATER. The base fill and the
    //tile decode write a dry texel's level as sea level, and that is wrong next
    //to any water that is not the sea: around a lake at -100 on a -150 world the
    //surface dropped 50 m inside the one texel past the last wet one, so it dove
    //into the bank before reaching the shoreline and the waterline followed the
    //texel staircase (reported 2026-09-12, "jagged edges instead of the water
    //going right up to the shoreline"). The flood already found each texel's
    //nearest shore point, so read the level of the WET texel beside that point
    //and the surface continues flat past the shore, where the terrain's own
    //depth test cuts it exactly. Over land far from any lake this is still sea
    //level. Where two bodies meet, the level steps at the medial axis between
    //them, under dry ground, where the dry discard removes it anyway. Needs the
    //shore field: with it disabled the old sea-level answer stands.
    //
    //PHASE 4: THE FLOW WEIGHT (see ARestlessOcean.FlowHandoff). Packed into
    //.a — wet −w, known-dry 1 + w of the same nearest wet texel the level comes
    //from. Standalone flow is zero everywhere, so .a is unchanged there.
    fragmentShader: [
      'precision highp float;',
      resDefine,
      '#define LIP_STEP_M ' + ARestlessOcean.Passes.WaterFieldPass.LIP_STEP_M.toFixed(2),
      'layout(location = 0) out vec4 gSurface;',
      'layout(location = 1) out vec4 gMotion;',
      'uniform sampler2D uFieldA, uFieldB, uSeedTex, uBand, uMouth;',
      'uniform float uTexel, uNoShore, uFlowLo, uFlowHi, uMouthRampM, uMouthMinDepth;',
      'uniform sampler2D uCoarse;',
      'uniform vec3 uLandWorld;',
      'uniform vec2 uCenter, uCoarseCenter;',
      'uniform float uHalfWidth, uCoarseHalfWidth, uSeaLevel, uShelfM, uDepthCap;',
      //THE LAND'S EDGE: mirrors of uncapDepth and shelfDepth above.
      'const float OPEN_DEPTH = ' + ARestlessOcean.Passes.WaterFieldPass.OPEN_OCEAN_DEPTH.toFixed(1) + ';',
      'float uncapDepth(float h){',
      '  float keep = 1.0 - smoothstep(' + ARestlessOcean.Passes.WaterFieldPass.CAP_EASE_LO.toFixed(4) + ', ' + ARestlessOcean.Passes.WaterFieldPass.CAP_EASE_HI.toFixed(4) + ', h / uDepthCap);',
      '  return min(OPEN_DEPTH, h / max(keep, 0.000001));',
      '}',
      //(level, depth) of the texel nearest xz; depth -1 outside that cascade.
      'vec2 edgeTap(sampler2D tex, vec2 centre, float hw, vec2 xz){',
      '  vec2 uv = (xz - centre) / (2.0 * hw) + 0.5;',
      '  if(any(lessThan(uv, vec2(0.0))) || any(greaterThanEqual(uv, vec2(1.0)))) return vec2(0.0, -1.0);',
      '  return texelFetch(tex, ivec2(uv * float(RES)), 0).rg;',
      '}',
      'vec2 insideWorld(vec2 xz, float inset){',
      '  vec2 i = min(vec2(inset), 0.5 * uLandWorld.xy);',
      '  return clamp(xz, i, uLandWorld.xy - i);',
      '}',
      //Depth of a texel past the bounds; h unchanged inside them.
      'float landEdgeDepth(ivec2 p, float h){',
      '  if(uLandWorld.z < 0.5) return h;',
      '  vec2 xz = uCenter + ((vec2(p) + 0.5) / float(RES) - 0.5) * (2.0 * uHalfWidth);',
      '  float dist = distance(xz, clamp(xz, vec2(0.0), uLandWorld.xy));',
      '  if(dist <= 0.0) return uncapDepth(h);',
      '  if(dist >= uShelfM) return h;',
      //One texel in, so the tap is a texel the provider answered.
      '  vec2 e = edgeTap(uFieldA, uCenter, uHalfWidth, insideWorld(xz, uTexel));',
      '  if(e.y >= 0.0) e.y = uncapDepth(e.y);',
      '  else if(uCoarseHalfWidth > 0.0) e = edgeTap(uCoarse, uCoarseCenter, uCoarseHalfWidth, insideWorld(xz, 2.0 * uCoarseHalfWidth / float(RES)));',
      '  if(e.y < 0.0) return h;',
      //Depth under the SEA of that bed (a lake or creek at the edge stands above it).
      '  float r0 = sqrt(max(e.y > 0.0 ? e.y - (e.x - uSeaLevel) : 0.0, ' + ARestlessOcean.Passes.WaterFieldPass.SHELF_MIN_DEPTH.toFixed(4) + '));',
      '  float r = mix(r0, max(r0, ' + Math.sqrt(ARestlessOcean.Passes.WaterFieldPass.SHELF_FOOT_M).toFixed(6) + '), smoothstep(0.0, uShelfM, dist));',
      '  return r * r;',
      '}',
      //The banded weight at a texel (see _bandSeedMaterial): the raw weight, or the blend outside it
      //(the ordinary band, or the wider one at a sea mouth).
      'float bandWeight(ivec2 q){ vec4 bw = texelFetch(uBand, q, 0); return max(bw.g, max(smoothstep(0.0, 0.5, bw.r), smoothstep(0.0, 1.0, bw.b))); }',
      //Shore pass: (level, depth) with the mouth ramp. A river arriving a STEP above still sea-level
      //water (m.b - m.g) gives that step up over the last uMouthRampM of water, never under its bed +
      //uMouthMinDepth. Only the step: this used to ease the whole height over the sea, so on an
      //island 40 m across, where every creek is within the ramp, each one was pressed onto its bed
      //from its spring down, 25-30 cm of water drawn as 10 (the thin-water fade) and a plunge pool a
      //metre low (checkerboard-islands, 2026-12-17). Sea texels are at distance 0 with no step.
      'vec2 mouthLevel(ivec2 q, vec4 aq){',
      '  if(uMouthRampM <= 0.0 || !(aq.g > 0.0)) return aq.rg;',
      '  vec4 m = texelFetch(uMouth, q, 0);',
      '  if(m.r <= 0.0 || m.r >= uMouthRampM || aq.r <= m.g) return aq.rg;',
      '  float bed = aq.r - aq.g;',
      //Keep the creek's own depth up to uMouthMinDepth: the flowing surface does not draw water
      //under 3 cm, and ramping a creek over a beach berm down to 3 cm made its last metres
      //invisible (wet enough to splash in, nothing drawn: Dante, 2026-09-30).
      '  float want = max(m.g, aq.r - max(m.b - m.g, 0.0) * (1.0 - smoothstep(0.0, uMouthRampM, m.r)));',
      '  float lv = min(aq.r, max(want, bed + min(aq.g, uMouthMinDepth)));',
      '  return vec2(lv, lv - bed);',
      '}',
      'void main(){',
      '  ivec2 p = ivec2(gl_FragCoord.xy);',
      '  vec4 a = texelFetch(uFieldA, p, 0);',
      '  vec4 b = texelFetch(uFieldB, p, 0);',
      '  vec4 s = texelFetch(uSeedTex, p, 0);',
      '  float side = a.g > 0.0 ? 1.0 : -1.0;',
      '  float dist = s.a > 0.5 ? distance(vec2(p), s.xy) * uTexel : uNoShore;',
      '  vec2 lvDepth = mouthLevel(p, a);',
      '  float level = lvDepth.x;',
      '  float nearW = 0.0;',
      //The seed lies between a wet and a dry texel (or ON a one-texel strip), so
      //the wet texel nearest to it is always inside its 3x3.
      '  if(!(a.g > 0.0) && s.a > 0.5){',
      '    ivec2 c = ivec2(floor(s.xy + 0.5));',
      '    float bestD = 1e20;',
      '    for(int dy = -1; dy <= 1; dy++){',
      '      for(int dx = -1; dx <= 1; dx++){',
      '        ivec2 q = clamp(c + ivec2(dx, dy), ivec2(0), ivec2(RES - 1));',
      '        vec4 w = texelFetch(uFieldA, q, 0);',
      '        if(!(w.g > 0.0)) continue;',
      '        vec2 d = vec2(q) - s.xy;',
      '        float dd = dot(d, d);',
      '        if(dd < bestD){ bestD = dd; level = mouthLevel(q, w).x; nearW = bandWeight(q); }',
      '      }',
      '    }',
      '  }',
      //THE LIP RULE (2026-11-10). A dry texel standing between two waters more than LIP_STEP_M apart
      //(a fall's lip: the creek above, its pool below) takes the LOWER one, not the nearest. The
      //surface is bilinear, so a lip texel holding the creek's level raised the pool a whole drop
      //across its last texel at the foot of the face. Both surfaces refuse a level that steep, so
      //the pool was missing for a metre or more in front of the cliff: the curtain of a short fall
      //came down into bare ground, a ragged gap between its foot and the water (Dante's
      //"disconnected bottoms"). Holding the pool's level, the ramp moves to the creek's side of the
      //lip, which the waterfall sheet's lead-in already covers (WaterfallSheetPass).
      '  if(!(a.g > 0.0)){',
      '    float lo = 1e20, hi = -1e20, loW = 0.0;',
      '    for(int dy = -1; dy <= 1; dy++){',
      '      for(int dx = -1; dx <= 1; dx++){',
      '        ivec2 q = clamp(p + ivec2(dx, dy), ivec2(0), ivec2(RES - 1));',
      '        vec4 w = texelFetch(uFieldA, q, 0);',
      '        if(!(w.g > 0.0)) continue;',
      '        float lw = mouthLevel(q, w).x;',
      '        if(lw < lo){ lo = lw; loW = bandWeight(q); }',
      '        hi = max(hi, lw);',
      '      }',
      '    }',
      '    if(hi - lo > LIP_STEP_M){ level = lo; nearW = loW; }',
      '  }',
      '  float packed = a.g > 0.0 ? -bandWeight(p) : (a.a > 0.5 ? 1.0 + nearW : a.a);',
      '  gSurface = vec4(level, a.g > 0.0 ? landEdgeDepth(p, lvDepth.y) : a.g, side * dist, packed);',
      '  gMotion = b;',
      '}'
    ].join('\n'),
    depthTest: false,
    depthWrite: false
  });

  //Copies one attachment of an MRT into _readTarget. The three bundled with
  //A-Frame 1.7 has no textureIndex argument on readRenderTargetPixels — it only
  //ever reads COLOR_ATTACHMENT0 — so RT1 can only be read back through a copy.
  this._blitMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {uSrc: {value: null}},
    vertexShader: vertexShader,
    fragmentShader: [
      'precision highp float;',
      'layout(location = 0) out vec4 oColor;',
      'uniform sampler2D uSrc;',
      'void main(){ oColor = texelFetch(uSrc, ivec2(gl_FragCoord.xy), 0); }'
    ].join('\n'),
    depthTest: false,
    depthWrite: false
  });
};

//Draw the shared fullscreen quad with `material` into `target`.
ARestlessOcean.Passes.WaterFieldPass.prototype._drawQuad = function(material, target){
  const mesh = this._fillScene.children[0];
  const prevMat = mesh.material;
  mesh.material = material;
  this.renderer.setRenderTarget(target);
  this.renderer.render(this._fillScene, this._fillCamera);
  mesh.material = prevMat;
};

//Jump flood over the scratch field's depth, then write the finished cascade.
ARestlessOcean.Passes.WaterFieldPass.prototype._composeShoreField = function(c){
  //Flow band, live (see setFlowBand).
  this._composeMaterial.uniforms.uFlowLo.value = this.flowLo;
  this._composeMaterial.uniforms.uFlowHi.value = this.flowHi;
  const RES = ARestlessOcean.Passes.WaterFieldPass.RESOLUTION;
  const depthTex = this._scratch.textures[0];
  let read = 0;

  if(this.shoreFieldEnabled){
    this._seedMaterial.uniforms.uDepthTex.value = depthTex;
    this._drawQuad(this._seedMaterial, this._jfaTargets[0]);

    const steps = [];
    for(let k = RES >> 1; k >= 1; k >>= 1) steps.push(k);
    steps.push(1);   //JFA+1
    const ju = this._jfaMaterial.uniforms;
    for(let i = 0; i < steps.length; ++i){
      ju.uSeedTex.value = this._jfaTargets[read].texture;
      ju.uStep.value = steps[i];
      this._drawQuad(this._jfaMaterial, this._jfaTargets[1 - read]);
      read = 1 - read;
    }
  } else {
    //Disabled (perf A/B): an empty seed target reads as "no shore anywhere".
    const prevColor = this.renderer.getClearColor(new THREE.Color());
    const prevAlpha = this.renderer.getClearAlpha();
    this.renderer.setRenderTarget(this._jfaTargets[0]);
    this.renderer.setClearColor(0x000000, 0.0);
    this.renderer.clear(true, false, false);
    this.renderer.setClearColor(prevColor, prevAlpha);
  }

  const mouthOn = this._mouthField(c);
  this._flowBand(c, mouthOn);

  const cu = this._composeMaterial.uniforms;
  cu.uMouth.value = this._mouthTargets[this._mouthRead].texture;
  cu.uMouthRampM.value = mouthOn ? this.mouthRampM : 0.0;
  cu.uBand.value = this._bandTargets[0].texture;
  cu.uFieldA.value = this._scratch.textures[0];
  cu.uFieldB.value = this._scratch.textures[1];
  cu.uSeedTex.value = this._jfaTargets[read].texture;
  cu.uTexel.value = c.texel;
  cu.uNoShore.value = 2.0 * c.halfWidth;
  //THE LAND'S EDGE. The coarser cascade is already filled this tick (see tick's order).
  cu.uCenter.value.set(c.centerX, c.centerZ);
  cu.uHalfWidth.value = c.halfWidth;
  cu.uLandWorld.value.copy(this._fillMaterial.uniforms.uLandWorld.value);
  cu.uSeaLevel.value = this._seaLevel;
  cu.uShelfM.value = this.landShelfM;
  const og = this.oceanGrid;
  cu.uDepthCap.value = og && og._waterFieldDepthCap ? og._waterFieldDepthCap() : 1.0e9;
  const coarse = this.cascades[this.cascades.indexOf(c) + 1];
  const coarseReady = !!(coarse && coarse.centerX !== undefined);
  cu.uCoarse.value = coarseReady ? coarse.target.textures[0] : null;
  cu.uCoarseHalfWidth.value = coarseReady ? coarse.halfWidth : 0.0;
  if(coarseReady) cu.uCoarseCenter.value.set(coarse.centerX, coarse.centerZ);
  this._drawQuad(this._composeMaterial, c.target);
};

//Change the still/flowing speed band (m/s). Packed into the cascades at compose
//time, so it refills them.
ARestlessOcean.Passes.WaterFieldPass.prototype.setFlowBand = function(lo, hi){
  this.flowLo = Math.max(0.0, +lo);
  this.flowHi = Math.max(this.flowLo + 1e-3, +hi);
  this.invalidate();
};

//Shore pass: the mouth field into _mouthTargets[_mouthRead] (see _mouthSeedMaterial).
//Returns false (and leaves the ramp off) when mouthRampM is 0.
//Depth a ramped creek keeps (or all of it, if it is shallower): see mouthLevel.
ARestlessOcean.Passes.WaterFieldPass.MOUTH_MIN_DEPTH = 0.10;
ARestlessOcean.Passes.WaterFieldPass.prototype._mouthField = function(c){
  this._mouthRead = 0;
  if(!(this.mouthRampM > 0.0)) return false;
  const mu = this._mouthSeedMaterial.uniforms;
  mu.uFieldA.value = this._scratch.textures[0];
  mu.uFieldB.value = this._scratch.textures[1];
  mu.uFlowLo.value = this.flowLo;
  mu.uFlowHi.value = this.flowHi;
  mu.uSeaLevel.value = this._seaLevel;
  this._drawQuad(this._mouthSeedMaterial, this._mouthTargets[0]);
  //One texel of reach per draw; 32 caps it (cascade 0: 25 m at 1 m texels = 25 draws of
  //512², only when the cascade refills).
  const steps = Math.min(32, Math.ceil(this.mouthRampM / c.texel) + 1);
  const ru = this._mouthRelaxMaterial.uniforms;
  ru.uTexel.value = c.texel;
  ru.uFieldA.value = this._scratch.textures[0];
  let read = 0;
  for(let i = 0; i < steps; ++i){
    ru.uSrc.value = this._mouthTargets[read].texture;
    this._drawQuad(this._mouthRelaxMaterial, this._mouthTargets[1 - read]);
    read = 1 - read;
  }
  this._mouthRead = read;
  return true;
};

//Raw flow weight into _bandTargets, blurred horizontally then vertically back into
//_bandTargets[0] over FlowHandoff.BAND_M metres at this cascade's texel size.
ARestlessOcean.Passes.WaterFieldPass.prototype._flowBand = function(c, mouthOn){
  const su = this._bandSeedMaterial.uniforms;
  su.uFieldA.value = this._scratch.textures[0];
  su.uFieldB.value = this._scratch.textures[1];
  su.uFlowLo.value = this.flowLo;
  su.uFlowHi.value = this.flowHi;
  su.uMouth.value = this._mouthTargets[this._mouthRead].texture;
  su.uMouthRampM.value = mouthOn && this.mouthBandM > 0.0 ? this.mouthRampM : 0.0;
  this._drawQuad(this._bandSeedMaterial, this._bandTargets[0]);
  const bandM = ARestlessOcean.FlowHandoff ? ARestlessOcean.FlowHandoff.BAND_M : 8.0;
  const radius = Math.max(1, Math.min(16, Math.round(bandM / c.texel)));
  const bu = this._bandBlurMaterial.uniforms;
  bu.uRadius.value = radius;
  bu.uRadiusB.value = Math.max(radius, Math.min(16, Math.round(Math.max(this.mouthBandM, 0.0) / c.texel)));
  bu.uSrc.value = this._bandTargets[0].texture;
  bu.uStep.value.set(1, 0);
  this._drawQuad(this._bandBlurMaterial, this._bandTargets[1]);
  bu.uSrc.value = this._bandTargets[1].texture;
  bu.uStep.value.set(0, 1);
  this._drawQuad(this._bandBlurMaterial, this._bandTargets[0]);
};

//Fixed-resolution cascades — independent of the drawing buffer.
ARestlessOcean.Passes.WaterFieldPass.prototype.resize = function(){};

//Re-centre and re-fill any cascade whose snapped origin moved. ctx:
//{cameraX, cameraZ, seaLevel, waterType, foamMap, foamCameraXZ, foamHalfWidth}
ARestlessOcean.Passes.WaterFieldPass.prototype.tick = function(ctx){
  const u = this._fillMaterial.uniforms;
  const prevRT = this.renderer.getRenderTarget();
  let filled = 0;

  //a-faraway-land initialises asynchronously (it fetches map.json), so it is
  //normally discovered several frames AFTER the cascades have already done
  //their one and only standalone fill. Without this the tile decode would
  //deadlock: fillCascade only runs inside the refill branch below, so a static
  //camera would never build the decoder, never request a tile, and therefore
  //never get the tile-arrival invalidate that would have triggered a refill.
  //Building the decode pass the moment the director appears — and forcing one
  //refill — is what kicks the first fetches off.
  const og = this.oceanGrid;
  const terrainReady = !!(og && og._terrainProvider === 'a-faraway-land' && og._landDirector);
  if(terrainReady && !this._tileDecodePass && ARestlessOcean.Passes.WaterTileDecodePass){
    this._tileDecodePass = new ARestlessOcean.Passes.WaterTileDecodePass(og);
    this.invalidate();
  }

  //Coarse to fine: a cascade's shelf may read its edge depth from the next coarser one.
  for(let i = this.cascades.length - 1; i >= 0; --i){
    const c = this.cascades[i];
    //Snap the centre to this cascade's own texel grid so the sampled field does
    //not shimmer as the camera pans — same discipline as the foam ortho.
    const cx = Math.round(ctx.cameraX / c.texel) * c.texel;
    const cz = Math.round(ctx.cameraZ / c.texel) * c.texel;
    if(cx === c.centerX && cz === c.centerZ && !c.stale) continue;   //still valid

    c.stale = false;
    c.centerX = cx;
    c.centerZ = cz;
    u.uCascadeCenter.value.set(cx, cz);
    u.uCascadeHalfWidth.value = c.halfWidth;
    u.uSeaLevel.value = ctx.seaLevel;
    this._seaLevel = ctx.seaLevel;
    u.uWaterType.value = ctx.waterType;
    u.uFoamMap.value = ctx.foamMap;
    u.uFoamCameraXZ.value.copy(ctx.foamCameraXZ);
    u.uFoamHalfWidth.value = ctx.foamHalfWidth;
    {
      const mj = terrainReady && og._landDirector.mapJson, size = mj && mj.bounds && mj.bounds.size;
      if(size && size[0] > 0 && size[1] > 0) u.uLandWorld.value.set(size[0], size[1], 1.0);
      else u.uLandWorld.value.set(0, 0, 0);
    }

    //Into the shared scratch, not c.target — see _initShoreField's header.
    this.renderer.setRenderTarget(this._scratch);
    this.renderer.render(this._fillScene, this._fillCamera);

    //Phase 1b: layer real a-land tile data on top of the standalone base
    //fill above, still writing into the scratch. See WaterTileDecodePass's
    //header for why this must stay a *second* draw over the standalone
    //answer rather than replacing it outright — texels a-land has not
    //answered yet (still loading, or outside its world) keep the standalone
    //fallback. Since Phase 1c a DRY answer is written, not skipped.
    if(terrainReady && this._tileDecodePass){
      this._tileDecodePass.fillCascade(c, og._landDirector, ctx);
    }

    //Phase 1c: jump-flood shoreSDF, then write the finished cascade.
    this._composeShoreField(c);

    filled++;
    this.refillCount++;
  }

  if(filled > 0) this.renderer.setRenderTarget(prevRT);
};

//Force every cascade to re-fill on the next tick. Called when a-land tile data
//arrives (WaterTileDecodePass wires this to the decoder's onTileLoaded): the
//cascades are texel-snap gated, so a cascade whose centre has not moved would
//otherwise keep serving the fill it did before those tiles existed — and the
//very first fill ALWAYS runs against an empty tile cache, so without this the
//decoded water never reaches the field at all unless the camera happens to
//move afterwards. A refill is three quad renders plus a handful of tile quads,
//so running it a few dozen times while tiles stream in is cheap.
ARestlessOcean.Passes.WaterFieldPass.prototype.invalidate = function(){
  //Marked stale, NOT un-centred: the target still holds a valid fill about its old centre
  //until the refill, and invalidate() can land mid-frame (FlowSurfacePass.init →
  //setFlowBand, after this pass ticked and before the water uniform loop), where an
  //undefined centre was uploaded as (0, 0) and every material read the field at the
  //world origin for a frame.
  for(let i = 0; i < this.cascades.length; ++i) this.cascades[i].stale = true;
  //Bumped so CPU caches derived from the same sources (OceanGrid's shore
  //distance cache for the wave masks) know to drop their answers too.
  this.invalidationCount++;
};

//Pick the finest cascade that contains this world position, or -1.
ARestlessOcean.Passes.WaterFieldPass.prototype.cascadeIndexFor = function(x, z){
  for(let i = 0; i < this.cascades.length; ++i){
    const c = this.cascades[i];
    if(c.centerX === undefined) continue;
    if(Math.abs(x - c.centerX) < c.halfWidth && Math.abs(z - c.centerZ) < c.halfWidth) return i;
  }
  return -1;
};

//Single-texel readback of the field at a world position, for console probing
//and (Phase 1b) the GPU-vs-getWaterAt parity check.
//
//⚠️ SYNCHRONOUS BY DEFAULT, deliberately. This app already keeps three async
//readbacks in flight (the local height field, the submersion probe's two
//cascade texels, and the splash terrain readback). readRenderTargetPixelsAsync
//works through a PIXEL_PACK_BUFFER, and overlapping PBO reads stomp each other
//— the browser says so out loud ("readPixels: PIXEL_PACK_BUFFER must be null"),
//and the result is a buffer full of whatever was there before. A probe that
//lies is worse than no probe, so this one takes the synchronous stall. It is a
//debug/verification path called by hand, not per frame.
//
//Pass {async: true} to use the PBO path anyway — useful only for demonstrating
//the collision.
//Returns {level, depth, shoreSDF, dryMask, flowX, flowZ, energy, type, cascade,
//texelX, texelZ} or null.
ARestlessOcean.Passes.WaterFieldPass.prototype.probeAt = function(x, z, opts){
  const self = this;
  const i = this.cascadeIndexFor(x, z);
  if(i < 0) return Promise.resolve(null);
  const c = this.cascades[i];
  const RES = ARestlessOcean.Passes.WaterFieldPass.RESOLUTION;
  const u = (x - c.centerX) / (2.0 * c.halfWidth) + 0.5;
  const v = (z - c.centerZ) / (2.0 * c.halfWidth) + 0.5;
  const px = Math.min(RES - 1, Math.max(0, Math.floor(u * RES)));
  const py = Math.min(RES - 1, Math.max(0, Math.floor(v * RES)));
  //World position of the texel CENTRE — the point this texel's value was
  //actually decoded at. Up to half a texel from (x, z); see compareAgainstLandTerrain.
  const texelX = c.centerX - c.halfWidth + (px + 0.5) * c.texel;
  const texelZ = c.centerZ - c.halfWidth + (py + 0.5) * c.texel;
  const pack = function(s, m){
    const FH = ARestlessOcean.FlowHandoff;
    const out = {level: s[0], depth: s[1], shoreSDF: s[2], dryMask: s[3], cascade: i,
      texelX: texelX, texelZ: texelZ,
      flowWeight: FH ? FH.decodeWeight(s[3]) : 0.0};
    if(m){ out.flowX = m[0]; out.flowZ = m[1]; out.energy = m[2]; out.type = m[3]; }
    return out;
  };

  if(opts && opts.async){
    this._probeBuf = this._probeBuf || new Float32Array(4);
    return this.renderer.readRenderTargetPixelsAsync(c.target, px, py, 1, 1, this._probeBuf)
      .then(function(){ return pack(self._probeBuf); })
      .catch(function(){ return null; });
  }
  //⚠ Unbind any PIXEL_PACK_BUFFER first. This app keeps async readbacks in
  //flight (local height field, submersion probe, splash terrain), and those go
  //through a PBO. A synchronous readPixels while one is bound fails outright —
  //"readPixels: PIXEL_PACK_BUFFER must be null" — and leaves the buffer holding
  //whatever it held before, i.e. zeros. That makes this probe REPORT A FIELD
  //FULL OF ZEROES while the cascade is perfectly fine, which is worse than not
  //probing at all: it frames a healthy field as catastrophically broken.
  //Restore the previous binding so the in-flight read is undisturbed.
  const gl = this.renderer.getContext();
  const canPack = (typeof WebGL2RenderingContext !== 'undefined') && (gl.PIXEL_PACK_BUFFER !== undefined);
  const prevPack = canPack ? gl.getParameter(gl.PIXEL_PACK_BUFFER_BINDING) : null;
  if(prevPack) gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  const buf = new Float32Array(4);
  const cls = new Float32Array(4);
  this.renderer.readRenderTargetPixels(c.target, px, py, 1, 1, buf);
  this._copyAttachment(c, 1);
  this.renderer.readRenderTargetPixels(this._readTarget, px, py, 1, 1, cls);
  if(prevPack) gl.bindBuffer(gl.PIXEL_PACK_BUFFER, prevPack);
  return Promise.resolve(pack(buf, cls));
};

//Copy attachment `index` of cascade `c` into _readTarget (see _blitMaterial).
ARestlessOcean.Passes.WaterFieldPass.prototype._copyAttachment = function(c, index){
  const prevRT = this.renderer.getRenderTarget();
  this._blitMaterial.uniforms.uSrc.value = c.target.textures[index];
  this._drawQuad(this._blitMaterial, this._readTarget);
  this.renderer.setRenderTarget(prevRT);
};

//Synchronous full readback of one cascade, both attachments. Debug-only (the
//shore survey and overlay): two 512² float reads stall the GPU. Same
//PIXEL_PACK_BUFFER guard as probeAt, for the same reason.
//Returns {a: Float32Array (level depth shoreSDF dryMask), b: Float32Array (flowX
//flowZ energy type), res, centerX, centerZ, halfWidth, texel} or null.
//Row 0 is the cascade's min-Z edge, column 0 its min-X edge.
ARestlessOcean.Passes.WaterFieldPass.prototype.readCascade = function(index){
  const c = this.cascades[index | 0];
  if(!c || c.centerX === undefined) return null;
  const RES = ARestlessOcean.Passes.WaterFieldPass.RESOLUTION;
  const gl = this.renderer.getContext();
  const canPack = (typeof WebGL2RenderingContext !== 'undefined') && (gl.PIXEL_PACK_BUFFER !== undefined);
  const prevPack = canPack ? gl.getParameter(gl.PIXEL_PACK_BUFFER_BINDING) : null;
  if(prevPack) gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  const a = new Float32Array(RES * RES * 4);
  const b = new Float32Array(RES * RES * 4);
  this.renderer.readRenderTargetPixels(c.target, 0, 0, RES, RES, a);
  this._copyAttachment(c, 1);
  this.renderer.readRenderTargetPixels(this._readTarget, 0, 0, RES, RES, b);
  if(prevPack) gl.bindBuffer(gl.PIXEL_PACK_BUFFER, prevPack);
  return {a: a, b: b, res: RES, centerX: c.centerX, centerZ: c.centerZ,
    halfWidth: c.halfWidth, texel: c.texel};
};

//Pipeline self-test. Renders a KNOWN CONSTANT into cascade 0 and reads it
//straight back, which separates "the fill shader is wrong" from "the fill never
//ran / we are reading uninitialised memory". Returns a Promise of a report
//string. Debug-only; safe to call at any time (it refills the cascade after).
ARestlessOcean.Passes.WaterFieldPass.prototype.selfTest = function(){
  const self = this;
  const c = this.cascades[0];
  if(!c) return Promise.resolve('no cascade 0');
  const mat = this._fillMaterial;
  const prevRT = this.renderer.getRenderTarget();

  //Swap in a constant-writing shader on a throwaway material so the real fill
  //material is untouched.
  const testMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {},
    vertexShader: mat.vertexShader,
    fragmentShader: [
      'precision highp float;',
      'layout(location = 0) out vec4 gA;',
      'layout(location = 1) out vec4 gB;',
      'in vec2 vUv;',
      'void main(){',
      '  gA = vec4(11.0, 22.0, 33.0, 44.0);',
      '  gB = vec4(55.0, 66.0, 77.0, 88.0);',
      '}'
    ].join('\n'),
    depthTest: false,
    depthWrite: false
  });
  const mesh = this._fillScene.children[0];
  const realMat = mesh.material;
  mesh.material = testMat;
  this.renderer.setRenderTarget(c.target);
  this.renderer.render(this._fillScene, this._fillCamera);
  this.renderer.setRenderTarget(prevRT);
  mesh.material = realMat;

  const buf = new Float32Array(4);
  return this.renderer.readRenderTargetPixelsAsync(c.target, 10, 10, 1, 1, buf)
    .then(function(){
      testMat.dispose();
      //Force a refill of every cascade on the next tick.
      for(let i = 0; i < self.cascades.length; ++i) self.cascades[i].stale = true;
      const got = Array.prototype.slice.call(buf).join(', ');
      const pass = (buf[0] === 11 && buf[1] === 22 && buf[2] === 33 && buf[3] === 44);
      return (pass ? 'PASS' : 'FAIL') + ' — wrote [11, 22, 33, 44], read back [' + got + ']'
        + (pass ? '' : '  => the MRT write or the readback path is broken, not the fill logic');
    })
    .catch(function(e){
      testMat.dispose();
      return 'FAIL — readback threw: ' + e.message;
    });
};

//Phase 1b parity check: compares the GPU cascade's decoded answer at a world
//position against a-land's own getWaterAt (the CPU contract oracle) at the
//SAME point. WATER-TYPES.md:449-451 treats this as a byte-for-byte
//requirement, not "close enough" — any deltaLevel/deltaDepth beyond float32
//rounding (~1 cm at these magnitudes) is a decode bug in
//water-tile-decode-pass.js, not noise. Debug/console use only.
ARestlessOcean.Passes.WaterFieldPass.prototype.compareAgainstLandTerrain = function(x, z){
  const og = this.oceanGrid;
  if(!og || !og._landTerrainApi) return Promise.resolve('no landTerrainApi discovered');
  //⚠ Ask a-land about the TEXEL CENTRE, not (x, z). probeAt point-samples the
  //texel containing (x, z), whose value was decoded at its centre — up to half
  //a texel away. On this world's ~30° underwater slopes that half texel alone is
  //0.05–0.15 m of depth, which is exactly what the first run of this test
  //reported as "mismatches" (level agreed to the millimetre; depth tracked slope).
  return this.probeAt(x, z).then(function(gpu){
    const cpu = gpu ? og._landTerrainApi.getWaterAt(gpu.texelX, gpu.texelZ) : null;
    return {
      x: x, z: z,
      texelX: gpu ? gpu.texelX : null, texelZ: gpu ? gpu.texelZ : null,
      cpu: cpu,
      gpu: gpu,
      deltaLevel: (cpu && gpu) ? (gpu.level - cpu.level) : null,
      deltaDepth: (cpu && gpu) ? (gpu.depth - cpu.depth) : null,
      //Phase 4: the current and energy (RT1) against the same oracle.
      deltaVx: (cpu && gpu) ? (gpu.flowX - (cpu.vx || 0)) : null,
      deltaVz: (cpu && gpu) ? (gpu.flowZ - (cpu.vz || 0)) : null,
      deltaEnergy: (cpu && gpu) ? (gpu.energy - (cpu.energy || 0)) : null
    };
  });
};

ARestlessOcean.Passes.WaterFieldPass.prototype.dispose = function(){
  for(let i = 0; i < this.cascades.length; ++i) this.cascades[i].target.dispose();
  this.cascades.length = 0;
  if(this._fillScene){
    this._fillScene.traverse(function(o){ if(o.isMesh && o.geometry) o.geometry.dispose(); });
  }
  if(this._fillMaterial) this._fillMaterial.dispose();
  if(this._scratch) this._scratch.dispose();
  if(this._jfaTargets){ this._jfaTargets[0].dispose(); this._jfaTargets[1].dispose(); }
  if(this._bandTargets){ this._bandTargets[0].dispose(); this._bandTargets[1].dispose(); }
  [this._bandSeedMaterial, this._bandBlurMaterial].forEach(function(m){ if(m) m.dispose(); });
  if(this._readTarget) this._readTarget.dispose();
  [this._seedMaterial, this._jfaMaterial, this._composeMaterial, this._blitMaterial]
    .forEach(function(m){ if(m) m.dispose(); });
  if(this._tileDecodePass){ this._tileDecodePass.dispose(); this._tileDecodePass = null; }
};
