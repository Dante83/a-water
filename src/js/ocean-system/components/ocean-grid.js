//Jerlov ocean water type presets (Jerlov 1968, 1976). Each row is
//{ absorption, scattering } in m^-1 at RGB sampling wavelengths (~615/540/465 nm).
//Index 0 is null — selects "custom" mode (use explicit water_absorption /
//water_scattering attributes). Indices 1..7 walk the Jerlov classification
//from clearest open ocean to turbid coastal water; resulting body-color
//albedo (b/(a+b)) shifts saturated-blue → blue-green → teal → green-grey
//as the type number rises, matching real ocean photography.
//
//   1 — Jerlov I:     open ocean, clearest, deep indigo/cobalt
//   2 — Jerlov IB:    clear open ocean, slightly less saturated
//   3 — Jerlov II:    typical open ocean, blue with hint of green
//   4 — Jerlov III:   Mediterranean-style blue-teal
//   5 — Coastal 1C:   clear coastal, turquoise/teal
//   6 — Coastal 3C:   green coastal
//   7 — Coastal 5C:   turbid green-grey
//
//Pope & Fry 1997 pure-water absorption sits just under Type 1. If the rendered
//water reads "too cobalt," step up the type number — higher types add CDOM /
//particulate scattering that lifts the green channel and desaturates the blue.
ARestlessOcean.JERLOV_PRESETS = [
  null,
  { absorption: {x: 0.279, y: 0.061, z: 0.015}, scattering: {x: 0.001, y: 0.002, z: 0.003} }, // I
  { absorption: {x: 0.284, y: 0.074, z: 0.025}, scattering: {x: 0.003, y: 0.004, z: 0.005} }, // IB
  { absorption: {x: 0.286, y: 0.078, z: 0.050}, scattering: {x: 0.005, y: 0.006, z: 0.008} }, // II
  { absorption: {x: 0.291, y: 0.099, z: 0.090}, scattering: {x: 0.010, y: 0.012, z: 0.015} }, // III
  { absorption: {x: 0.330, y: 0.135, z: 0.155}, scattering: {x: 0.030, y: 0.035, z: 0.040} }, // 1C
  { absorption: {x: 0.370, y: 0.190, z: 0.275}, scattering: {x: 0.050, y: 0.060, z: 0.060} }, // 3C
  { absorption: {x: 0.520, y: 0.330, z: 0.530}, scattering: {x: 0.080, y: 0.090, z: 0.090} }, // 5C
];

//Pixel budget for the refraction G-buffer when OceanGrid.refractionScale is unset: a little over
//1920x1080, so 1080p and smaller keep a full-size G-buffer and only bigger buffers are scaled.
ARestlessOcean.REFRACTION_AUTO_MAX_PIXELS = 2200000;

//Dedicated layer for ocean geometry (water patches + horizon skirt).
//
//Water meshes are taken OFF the default layer 0 and placed on this layer
//instead so that:
//  - the foam ortho camera (default layer 0) does not capture the water
//    surface itself — its position-pass output is meant to be terrain Y for
//    shore-foam height comparison, and capturing water mesh baseline Y
//    instead produced false shore-foam across the entire open ocean.
//  - the per-cascade ocean-CSM light cameras already use their own layers
//    (7..10, set by ocean-shadow-csm.js:addCaster) and are unaffected.
//  - any future cameras (or third-party scene cameras) that want to see the
//    ocean must `camera.layers.enable(ARestlessOcean.OCEAN_LAYER)` —
//    likewise any future ocean-class meshes (extra water bodies, foam
//    decals, etc.) should call `mesh.layers.set(ARestlessOcean.OCEAN_LAYER)`.
//  - cameras that should NOT see water (foam capture, exclusion capture)
//    intentionally do nothing — staying on layer 0 keeps them ignorant of
//    ocean geometry by design.
//
//Picked 29 because the exclusion camera already uses 30; keeping them
//adjacent makes the "ocean-system reserved layers" cluster obvious.
ARestlessOcean.OCEAN_LAYER = 29;

//Shore pass (2026-09-30): passes added after a page's <script> list was written. The
//bundle carries them; loose-file pages (the dev demos) may not list them yet, and then the
//feature silently never ran (Dante's first check of the plume). This file's own URL gives
//the source tree, so a missing pass is fetched once and picked up the frame it lands.
//Bundled builds have them defined already and never touch this.
ARestlessOcean._sourceRoot = (function(){
  const cs = (typeof document !== 'undefined') ? document.currentScript : null;
  const src = cs && cs.src ? cs.src : '';
  const at = src.indexOf('/ocean-system/components/ocean-grid.js');
  return at >= 0 ? src.slice(0, at) + '/ocean-system/' : null;
})();
ARestlessOcean._ensurePass = function(name, file){
  if(ARestlessOcean.Passes && ARestlessOcean.Passes[name]) return true;
  const root = ARestlessOcean._sourceRoot;
  ARestlessOcean._passLoads = ARestlessOcean._passLoads || {};
  if(!root || ARestlessOcean._passLoads[name] || typeof document === 'undefined') return false;
  ARestlessOcean._passLoads[name] = true;
  const el = document.createElement('script');
  el.src = root + 'passes/' + file;
  el.onload = function(){ console.info('[a-restless-ocean] loaded ' + file + ' (add it to this page\'s script list)'); };
  el.onerror = function(){ console.warn('[a-restless-ocean] ' + file + ' is missing: that feature stays off'); };
  document.head.appendChild(el);
  return false;
};

ARestlessOcean.OceanGrid = function(scene, renderer, camera, parentComponent){
  //Variable for holding all of our patches
  //For now, just create 1 plane
  this.scene = scene;
  const data = parentComponent.data;
  this.parentComponent = parentComponent;
  this.renderer = renderer;
  this.camera = camera;
  //Main scene camera needs to see the ocean even though water meshes have
  //been moved off layer 0 — see OCEAN_LAYER comment above.
  this.camera.layers.enable(ARestlessOcean.OCEAN_LAYER);
  this.oceanPatches = [];
  this.drawDistance = data.draw_distance;
  this.patchSize = data.patch_size;
  this.heightOffset = data.height_offset;
  this.causticsEnabled = data.caustics_enabled;
  this.causticsStrength = data.caustics_strength;
  this.causticsProjector = data.caustics_projector || 'auto';   //'auto' | 'on' | 'off', see ocean-state
  this.reflectionScale = data.reflection_scale;
  this.reflectionDistanceFalloff = data.reflection_distance_falloff;
  //SSR march step cap (live-tunable via window.setSsrMaxSteps). 48 = original
  //full reach. The SSR ray-march is the dominant per-pixel water cost; lower
  //trades reflection reach for fill rate, 0 = sky-only (bottleneck A/B test).
  this.ssrMaxSteps = 48;
  //Foam look (shore pass, 2026-09-30), live:
  //  foamWhite         albedo of foam where the bubble texture is transparent. The
  //                    Foam002 colour map is near black (0.03) in its gaps by design,
  //                    and blending that in drew dark rings round every fading patch.
  //  foamGrainFloor    coverage a gap texel still gets inside field-shaped sea foam.
  //  foamOceanShadowK  how much of the blurred ocean self-shadow (CSM) foam takes
  //                    (0 in the surf zone). At 1 its 60 m blotches landed on foam
  //                    alone, and over thin swash they read as shadows on the sand.
  //  shoreLaceDrift    m/s the surf-zone foam grain drifts shoreward with the bores.
  //  foamHueKeep       0..1: how much foam keeps its lit colour through the tone curve (water-shader.glsl
  //                    aroFoamToneMap; the waterfall sheet shares the uniform). 0 = per-channel AES, which
  //                    turned sunset-lit foam white (2026-10-02).
  this.foamHueKeep = 0.7;
  //  ambientPiFix      1: our sky irradiance (skyAmbientColor: a-land's metered lux x exposure, or a-starry-sky's
  //                    hemisphere, both calibrated against three's stock Lambert) gets the albedo/PI response
  //                    a-land's terrain gives it, on foam, the waterfall curtain and mist, and reflected terrain.
  //                    0: the old bare albedo x E, PI x too bright (white water glowed at night). A/B 2026-10-02.
  this.ambientPiFix = 1.0;
  this.foamWhite = 0.8;
  this.foamGrainFloor = 0.15;
  this.foamOceanShadowK = 0.25;
  this.shoreLaceDrift = 0.8;
  //Share of the direct sun a shadowed water body keeps (terrain, objects, the hero map).
  //Its sky light stays whole, so 0 is still blue, not black.
  this.bodyShadowFloor = 0.25;
  //a-land's WaterLightField (1 m, baked only while the viewer is above water, objects' shadows
  //in it) is read at this mip everywhere on the water: 3 = 8 m, so island and cliff shadows
  //stay and Liam's blob and the camera-following patches go. landShadowEnabled: A/B.
  this.landShadowLod = 3.0;
  this.landShadowEnabled = true;
  //How much ripple detail the SKY half of the SSR follows (live-tunable via
  //window.setSsrSkyNormalBlend). 0 reproduces the original macroNormal-only
  //behaviour — a reflection that tracks only the long swell and reads as a
  //mirror while the surface under it ripples. 1 = full detail. The geometry
  //raymarch is unaffected either way; it needs the smooth normal or it marches
  //into a different depth footprint per pixel and breaks up into noise.
  this.ssrSkyNormalBlend = 1.0;
  //...and the same for the geometry raymarch (window.setSsrMarchNormalBlend).
  //Separate knob because the two fail in opposite directions: detail here can
  //scatter the march into noise, while too little is the flat-mirror look. Set
  //BOTH to 0 to get the pre-2026-09-11 reflection back exactly.
  this.ssrMarchNormalBlend = 1.0;
  this.fresnelDistanceRoughness = data.fresnel_distance_roughness;
  this.surfaceRoughness = 0.08;
  //Crest-style sun-glint controls (see water-shader.glsl). Defaults reproduce
  //the legacy ungated additive glint: gate 0, far falloff == near (275) so the
  //distance ramp is a no-op, boost 7.0. Dial via the window.setSpec* helpers.
  this.specFresnelGate = 0.0;
  this.specBoost = 7.0;
  this.specFalloffFar = 275.0;
  this.specFalloffFarDist = 200.0;
  this.foamEnabled = data.foam_enabled;
  this.foamStart = data.foam_start;
  this.data = data;
  this.time = 0.0;
  this.causticMap;
  this.foamColorMap;
  this.foamNormalMap;
  this.foamRenderMap;
  this.exclusionMap;
  this.windVelocity = data.wind_velocity;
  this.atmosphericPerspectiveEnabled = data.atmospheric_perspective_enabled;
  this.atmosphericPerspectiveDistanceScale = data.atmospheric_perspective_distance_scale;
  this.skyDirector = null;
  this.atmosphereFunctionsGLSL = null;
  //Foam-texture scroll velocity: wind-relative, ~20° off wind axis at 4% of
  //wind speed. Slow drift so the foam-bubble texture doesn't read as racing
  //across the surface.
  const windAngle = Math.atan2(this.windVelocity.y, this.windVelocity.x);
  const windSpeed = Math.sqrt(this.windVelocity.x ** 2 + this.windVelocity.y ** 2);
  const foamScrollSpeed = windSpeed * 0.04;
  this.foamScrollVelocityVec = [
    foamScrollSpeed * Math.cos(windAngle + 0.34),
    foamScrollSpeed * Math.sin(windAngle + 0.34),
  ];
  //Wind-driven foam bias ("dip the Jacobian", Sea-of-Thieves style): as the sea
  //roughens we lift the fold signal in the water shader so progressively gentler
  //folds, and eventually the open surface itself, turn to foam/streaks. Ramps
  //linearly from foamWindStart (no extra bias, just real folds) to foamWindFull
  //(saturated), scaled to foamWindBiasMax added to the shader's `turbulence`.
  //With FOAM_TURB_THRESHOLD=0.5 the open surface starts foaming once the bias
  //passes ~0.5 and is fully white by ~0.75. Plain-JS, live-tunable per frame.
  this.foamWindStart = 10.0;    //m/s: whitecap-extra onset.
  this.foamWindFull = 50.0;     //m/s: bias saturates here (storm).
  this.foamWindBiasMax = 0.6;   //max value added to turbulence (FUDGE / art).
  this._foamWindBias = 0.0;     //computed each frame from current wind.

  this.brightestDirectionalLight = false;
  this.directionalLights = [];

  let self = this;

  //Make sure the magnitude of the wind velocity is greater then 0.01, otherwise
  //set it to this to avoid data errors.
  this.windVelocity.x = Math.abs(this.data.wind_velocity.x) < 0.01 ? 0.01 : this.windVelocity.x;
  this.windVelocity.y = Math.abs(this.data.wind_velocity.y) < 0.01 ? 0.01 : this.windVelocity.y;

  const textureLoader = new THREE.TextureLoader();

  //Load our caustics texture
  let causticMapTexturePromise = new Promise(function(resolve, reject){
    textureLoader.load(data.caustics_map, function(texture){resolve(texture);});
  });
  causticMapTexturePromise.then(function(texture){
    //Fill in the details of our texture
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    //The caustic map is LINEAR intensity data, not a color image: it is a
    //photon-splat density render (see src/python/make-caustic-map.py), so no
    //sRGB decode applies. The consumer smoothstep thresholds (water-shader
    //CAUSTIC_THRESHOLD_LO/HI and the projection pass below) are solved by that
    //script against this texture — regenerate them together.
    texture.colorSpace = THREE.LinearSRGBColorSpace;
    texture.anisotropy = 8;
    texture.format = THREE.RGBAFormat;
    self.causticMap = texture;
  }, function(err){
    console.error(err);
  });

  //Pull in each of our foam textures
  let foamColorPromise = new Promise(function(resolve, reject){
    textureLoader.load(data.foam_color_map, function(texture){resolve(texture);});
  });
  foamColorPromise.then(function(texture){
    //Fill in the details of our texture
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    //sRGB-authored photo used as linear albedo in the shader — must be decoded
    //on sample or the final linearTosRGB() double-encodes it (washed-out foam).
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.format = THREE.RGBAFormat;
    //Not published as foamColorMap: the water reads the PACKED map below, whose
    //alpha is the foam mask. This one's alpha is 1, which reads as foam everywhere.
  }, function(err){
    console.error(err);
  });

  let foamOpacityPromise = new Promise(function(resolve, reject){
    textureLoader.load(data.foam_opacity_map, function(texture){resolve(texture);});
  });
  foamOpacityPromise.then(function(texture){
    //Fill in the details of our texture
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    //Mask data, not color — stays linear (no sRGB decode).
    texture.colorSpace = THREE.LinearSRGBColorSpace;
    texture.anisotropy = 8;
    texture.format = THREE.RGBAFormat;
  }, function(err){
    console.error(err);
  });

  //THE FOAM MASK RIDES IN THE COLOUR MAP'S ALPHA. The colour map is RGB and the mask is one
  //channel at the same size, so they pack with nothing lost, and the water and the waterfall
  //sheet sample one map where they sampled two (water-shader.glsl foamDiffuseMap). Alpha is never
  //sRGB-decoded, so the mask stays linear in an sRGB texture. Packed through
  //getImageData into a DataTexture, never by drawing alpha into a canvas: a canvas
  //stores premultiplied colour and would darken the foam where the mask is thin.
  Promise.all([foamColorPromise, foamOpacityPromise]).then(function(textures){
    const colorImage = textures[0].image;
    const maskImage = textures[1].image;
    const width = colorImage.width;
    const height = colorImage.height;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', {willReadFrequently: true});
    context.drawImage(colorImage, 0, 0);
    const colorPixels = context.getImageData(0, 0, width, height).data;
    context.clearRect(0, 0, width, height);
    context.drawImage(maskImage, 0, 0, width, height);
    const maskPixels = context.getImageData(0, 0, width, height).data;
    //getImageData runs top row first; the loaded images were uploaded flipY, so the
    //rows are flipped here and the packed map lies exactly where the two did.
    const packed = new Uint8Array(width * height * 4);
    const rowLength = width * 4;
    for(let y = 0; y < height; ++y){
      const src = y * rowLength;
      const dst = (height - 1 - y) * rowLength;
      for(let x = 0; x < rowLength; x += 4){
        packed[dst + x] = colorPixels[src + x];
        packed[dst + x + 1] = colorPixels[src + x + 1];
        packed[dst + x + 2] = colorPixels[src + x + 2];
        packed[dst + x + 3] = maskPixels[src + x];
      }
    }
    const texture = new THREE.DataTexture(packed, width, height, THREE.RGBAFormat, THREE.UnsignedByteType);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
    self.foamColorMap = texture;
  }, function(err){
    console.error(err);
  });

  let foamNormalMapPromise = new Promise(function(resolve, reject){
    textureLoader.load(data.foam_normal_map, function(texture){resolve(texture);});
  });
  foamNormalMapPromise.then(function(texture){
    //Fill in the details of our texture
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    //Vector data, not color — stays linear (no sRGB decode).
    texture.colorSpace = THREE.LinearSRGBColorSpace;
    texture.anisotropy = 8;
    texture.format = THREE.RGBAFormat;
    self.foamNormalMap = texture;
  }, function(err){
    console.error(err);
  });

  let rendererSize = new THREE.Vector2();
  this.renderer.getDrawingBufferSize(rendererSize);


  //Screen-space G-buffer for the refraction pass (albedo / world-normal /
  //linear-depth MRT). Lives in ARestlessOcean.Passes.RefractionGBufferPass;
  //read its header for the per-mesh material-swap rationale. Guarded like the
  //other passes so a missing script tag degrades rather than throws.
  if(ARestlessOcean.Passes && ARestlessOcean.Passes.RefractionGBufferPass){
    this.refractionGBufferPass = new ARestlessOcean.Passes.RefractionGBufferPass(this);
    this.refractionGBufferPass.init(rendererSize.x, rendererSize.y);
    //Back-compat alias — the target was `oceanGrid.refractionGBufferTarget` in
    //0.2.0 and is still read by the uniform upload loop and ocean-splash.js.
    this.refractionGBufferTarget = this.refractionGBufferPass.target;
  } else {
    this.refractionGBufferPass = null;
    this.refractionGBufferTarget = null;
  }
  //Off-screen land for the SSR's misses: a G-buffer cube of the land around the camera,
  //rendered THROUGH the pass above (passes/land-reflection-pass.js). Idle without a-land.
  if(this.refractionGBufferPass && ARestlessOcean.Passes.LandReflectionPass){
    this.landReflectionPass = new ARestlessOcean.Passes.LandReflectionPass(this);
    this.landReflectionPass.init();
  } else {
    this.landReflectionPass = null;
  }

  //── Underwater planar reflection + above-water transmission ──────────────
  //Both submerged-only render targets, the mirror camera, the clip plane and
  //the one-shot clipping-shader warm live in
  //ARestlessOcean.Passes.ReflectionPass. Read its header before touching the
  //tick ordering — the one-frame lag on the underwater murk values and the
  //fogFar > 0 rule are both load-bearing.
  if(ARestlessOcean.Passes && ARestlessOcean.Passes.ReflectionPass){
    this.reflectionPass = new ARestlessOcean.Passes.ReflectionPass(this);
    this.reflectionPass.init(rendererSize.x, rendererSize.y);
    //Back-compat aliases — read by the per-instance uniform upload loop.
    this.reflectionResolutionScale = this.reflectionPass.resolutionScale;
    this._reflectionTarget = this.reflectionPass.target;
    this._aboveWaterTransmissionTarget = this.reflectionPass.transmissionTarget;
    this._reflectionTextureMatrix = this.reflectionPass._reflectionTextureMatrix;
  } else {
    this.reflectionPass = null;
    this.reflectionResolutionScale = 0.5;
    this._reflectionTarget = null;
    this._aboveWaterTransmissionTarget = null;
    this._reflectionTextureMatrix = new THREE.Matrix4();
  }

  //── Underwater caustic projection — KNOBS ────────────────────────────────
  //The projector itself (slide RT, SpotLight, per-frame update) lives in
  //ARestlessOcean.Passes.CausticProjectionPass; read its header for why a
  //SpotLight cookie is the mechanism. These knobs stay on the grid so the
  //existing window.oceanGrid.causticLight* console tuning keeps working, and
  //because causticsStrength is also consumed by the water shader uniforms.
  //4096 over the 25 m-radius cone = 82 px/m: the texture web's filaments
  //are ~2.6 cm at the 3.33 m period (the 8 px blur of the 1024 px texture),
  //so they need >~75 px/m to stay above a pixel in the slide. Shrinking the
  //cone radius (not raising this) is the cheap lever if they ever alias.
  this.causticProjectionResolution = 4096;
  //World-space caustic texture period — MUST match the above-water web:
  //water-shader.glsl samples causticUV = 0.3 * pSurfaceHit.xz → 1/0.3 ≈ 3.3 m
  //period (kept as the expression below so the derivation is visible).
  //Matching the period also matches the drift SPEED for free — both shaders
  //scroll at the same vec2(0.8,0.1)/8 UV/s, and world speed is UV speed ÷
  //UV-per-metre. (Drift DIRECTION can differ slightly while the projector is
  //tilted: the slide evaluates the pattern at the surface plane and the cone
  //carries it down-ray, exactly like the water shader's pSurfaceHit sample.)
  //If the water shader's 0.3 multiplier changes, re-derive (period = 1/mult).
  this.causticTexturePeriod = 1.0 / 0.3;
  this.causticLightHeight = 400.0;        //metres the projector sits above the surface
  //Ground radius the cone covers. Sized by RESOLUTION as well as visibility:
  //the slide RT spreads its 4096 px across the cone diameter, and the web's
  //filaments are ~2.6 cm at the 3.33 m period (the 8 px blur of the 1024 px
  //texture), so they need >~75 px/m to resolve. 25 m radius → 82 px/m ≈ 2 px
  //per filament; the old 60 m radius (34 px/m) left filaments SUB-PIXEL in
  //the slide and the contrast smoothstep turned the mip average into
  //pixelated speckle. Visibility (~13 m in Jerlov 1C) + sun-tilt swing of
  //the lit disc still fit comfortably inside 25 m.
  this.causticLightConeRadius = 25.0;
  this.causticLightIntensity = 6.0;       //MAIN KNOB — caustic brightness on the seabed

  //The projector pass itself. Guarded like OceanShadowCSM / OceanSplash so a
  //missing script tag degrades to "no underwater caustics" rather than throwing.
  if(ARestlessOcean.Passes && ARestlessOcean.Passes.CausticProjectionPass){
    this.causticProjectionPass = new ARestlessOcean.Passes.CausticProjectionPass(this);
    this.causticProjectionPass.init();
    //Back-compat alias — the projector was `oceanGrid.causticSpotLight` in 0.2.0.
    this.causticSpotLight = this.causticProjectionPass.light;
  } else {
    this.causticProjectionPass = null;
    this.causticSpotLight = null;
  }

  //── Underwater fog (via A-Starry-Sky's fog reservation hook) ──────────────
  //Geometry seen DIRECTLY underwater (the seabed) is drawn by its own
  //materials and never touches the water shader. A-Starry-Sky's `advanced`
  //atmospheric perspective globally patches THREE.ShaderChunk.fog_* and leaves
  //an empty reserved branch keyed on `fogNear < 0.0`; _injectUnderwaterFogChunk()
  //below fills that slot with a Beer-Lambert absorption fog whose colour is
  //derived from the SAME waterAlbedo/downwelling/depthDarken stack the water
  //shader uses for its ceiling fog — so the seabed murk and the ceiling murk
  //read as the same medium. THREE.Fog only carries one Color + two floats, so
  //the smuggle puts the murk colour itself in fog.color (rather than
  //extinction, which the pre-2026-05-23 chunk did and which produced a navy
  //seabed against a teal ceiling). Monochrome distance falloff in exchange.
  //  fog.color = inscatter murk colour (linear) — matches water shader
  //  fog.near  = -waterSurfaceY (selects ocean branch + world-Y gate)
  //  fog.far   = scalar transmittance density (1/m), avg of extinction
  this.underwaterFogColor = new THREE.Color(0.12, 0.24, 0.27);   //sky-dome bg swap colour fallback
  this._oceanFog = new THREE.Fog(0x1a2d33, -1.0, 1.0);  //near<0 + far>0 => ocean branch
  this._capturedSkyFog = undefined;            //A-Starry-Sky's fog, tracked while above water
  this._fogChunkInjected = false;
  this._uwMurkScratch = new THREE.Vector3();   //per-frame murk scratch (avoid alloc)
  //Camera-depth-darkened murk for the curtain/background. Normally recomputed
  //each frame in the underwater inscatter block — but that block is gated on
  //`_fogChunkInjected`, which is false when a-starry-sky (whose reserved fog
  //slot we hook) is absent. Seed a default dark-teal so the curtain/background
  //consumers never dereference undefined and underwater degrades gracefully
  //instead of crashing when running without a-starry-sky.
  this._uwMurkCamDepthScratch = new THREE.Vector3(0.02, 0.06, 0.08);
  this._uwSunDirScratch = new THREE.Vector3();
  //Ambient (downwelling) hemisphere light discovered standalone — fills the
  //inscatter ambient term that normally comes from a-starry-sky's y-axis
  //hemispherical. Found in the per-frame light scan; null until then.
  this._fallbackHemiLight = null;

  //Sky downwelling ambient, shared by the underwater murk, the body-colour
  //blend, and splash lighting. a-starry-sky drives THREE oriented
  //HemisphereLights as a cheap SH-ambient probe (see A-Starry-Sky
  //LightingManager.js tick): xAxis points along the sun azimuth, yAxis straight
  //up (zenith), zAxis the perpendicular horizontal; each `.color` is that axis's
  //sky-side irradiance, `.groundColor` the seabed/ground bounce side.
  //
  //We USED to read only yAxis.color as "the downwelling sky" — but that axis
  //routinely clamps to ~black. Its value is the order-2 SH irradiance evaluated
  //straight up, then max-normalised against all 18 hemi channels; at most sun
  //elevations the zenith lobe rings slightly negative and evalSHHemi clamps it to
  //0, while the two HORIZONTAL axes carry the real sky colour. So reading the
  //zenith alone gave a black ambient and the whole underwater murk collapsed to
  //the sun-only term.
  //
  //The physically-correct "downwelling sky onto a horizontal surface" is exactly
  //what THREE computes when it lights an up-facing (+Y normal) receiver with
  //these three lights: each HemisphereLight contributes
  //mix(groundColor, color, 0.5 + 0.5*dot(N, axisDir)). For N = +Y the two
  //horizontal axes land at dot=0 -> 0.5*color, and the zenith axis at dot=1 ->
  //1.0*color. We take the SKY side only (drop groundColor — the murk inscatter is
  //driven by light entering the water from the sky, not by the floor bounce):
  //    skyAmbient = 0.5*xColor + 1.0*yColor + 0.5*zColor   (each * its intensity)
  //This is robust to the zenith clamping to 0 (the horizontals still sum to the
  //full horizon sky) and stays consistent with how the rest of the scene is lit.
  //Result lands in _skyAmbientScratch (linear RGB); returns true if a source was
  //found. NOT view/camera dependent — these are global scene lights shared by
  //every render pass (main and the reflection mirror alike), so this same value
  //fogs the directly-viewed seabed and the reflected ceiling identically.
  //THREE applies LinearToSRGB to a Fog's `.color` when it uploads it as the
  //`fogColor` uniform, so a color set with raw LINEAR values arrives ~brightened
  //in the shader. The underwater fog chunk reads `fogColor` directly as a linear
  //radiance (the murk baseline `albedo·(E_sun+E_sky)/4π`), so we must pre-apply
  //the inverse (SRGBToLinear) when writing _oceanFog.color — exactly as
  //a-starry-sky's FogRenderer does for its own fog (toFogUniform). Without this
  //the chunk-fogged seabed/curtain murk renders ~3× too bright (e.g. a 0.09 sRGB
  //murk reads as 0.57) while the water-shader ceiling — which reads plain Vector3
  //uniforms, not color-managed — stays correct. That mismatch was the glowing
  //seabed. Per-channel SRGBToLinear, matching THREE's sRGB transfer function.
  this._toFogUniform = function(v){
    return v < 0.04045 ? v * 0.0773993808 : Math.pow(v * 0.9478672986 + 0.0521327014, 2.4);
  };

  //── A SIBLING'S PHOTOMETRIC BUDGET ────────────────────────────────────────
  //WHAT BREAKS WITHOUT THIS. a-faraway-land meters the world in SI: it substitutes the sun's
  //real illuminance (~124,000 lux at noon) into its OWN shaders and buys that back by driving
  //renderer.toneMappingExposure to ~1.8e-5. Our ocean material is a ShaderMaterial that never
  //includes <tonemapping_fragment> (verified: no tone-map call in its source), so the exposure
  //never reaches us and the uplift never reaches us either. We keep reading the sibling sun's
  //RAW intensity — measured at 1.0 — while the land beside us renders at 124000 x 1.8e-5.
  //Two scales in one frame, and we are the small one: the water goes dark against correctly
  //lit ground, and the shore foam with it. Measured 2026-09-19 on island-sholes-sky.html,
  //which is island-sholes and its sky-less twin built to differ in nothing else.
  //
  //WHAT THIS IS NOT. It does not make a-water physically based and does not touch our units
  //or our own tone curve. It changes WHICH NUMBER we read for the sun and the sky: the
  //sibling's metered value brought back through its own exposure, which is the scale it is
  //actually drawing at. Everything downstream is unchanged.
  //
  //THE SANITY CHECK THAT SOLD IT: 124000 lux x 1.8e-5 = ~2.2, against the 3.0 hand-tuned for
  //island-sholes-ocean.html before any of this existed. Two independent routes to the same
  //ballpark; a wrong reconciliation would miss by orders of magnitude, not by 30%.
  //
  //WHO WE ASK, IN ORDER. a-starry-sky owns the sun and is the right authority, and its
  //unmerged `lighting-adjustments` branch already publishes exactly this — its README says a
  //sibling that grades its own surfaces should read `exposure` from there rather than
  //re-deriving it. The shipped v1.2.0 has no such method, so we fall back to a-faraway-land,
  //which publishes the SAME FIELD NAMES deliberately (land-terrain.js:977 says so) so a
  //consumer can read either source without knowing which one it got. When the sky branch
  //lands, this starts preferring it with no change here.
  //
  //⚠ RETURNS DISPLAY-REFERRED VALUES, already multiplied by the exposure. Callers must not
  //apply it a second time.
  this._siblingPhotometryScratch = {sun: new THREE.Vector3(), sky: new THREE.Vector3(), exposure: 1};
  this.siblingPhotometryEnabled = true;   //A/B lever: false restores the raw-light read
  this._readSiblingPhotometry = function(){
    if(!self.siblingPhotometryEnabled) return null;
    var b = null;
    try {
      if(typeof StarrySky !== 'undefined' && StarrySky.Methods &&
         typeof StarrySky.Methods.getLightingBudget === 'function'){
        b = StarrySky.Methods.getLightingBudget();
      }
    } catch(e){ b = null; }
    if(!b){
      try {
        var el = document.querySelector('[land-terrain]');
        var comp = el && el.components && el.components['land-terrain'];
        if(comp && typeof comp.lightingBudget === 'function') b = comp.lightingBudget();
      } catch(e){ b = null; }
    }
    if(!b) return null;
    //Both spellings: a-starry-sky's README documents directLux/skyLux, a-land publishes
    //directLuxRGB/skyLuxRGB. Take whichever is there rather than guessing which sibling won.
    var d = b.directLuxRGB || b.directLux, k = b.skyLuxRGB || b.skyLux, e = b.exposure;
    if(!d || !isFinite(e) || e <= 0) return null;
    //A budget whose exposure is 1 is a sibling that is not metering anything. Standing down
    //there leaves every scene that looks right today exactly as it is.
    if(Math.abs(e - 1) < 1e-6) return null;
    var out = self._siblingPhotometryScratch;
    var dx = (d.x !== undefined ? d.x : d[0]);
    var dy = (d.y !== undefined ? d.y : d[1]);
    var dz = (d.z !== undefined ? d.z : d[2]);
    if(!isFinite(dx) || !isFinite(dy) || !isFinite(dz)) return null;
    out.sun.set(dx * e, dy * e, dz * e);
    if(k){
      var kx = (k.x !== undefined ? k.x : k[0]);
      var ky = (k.y !== undefined ? k.y : k[1]);
      var kz = (k.z !== undefined ? k.z : k[2]);
      out.sky.set(isFinite(kx) ? kx * e : 0, isFinite(ky) ? ky * e : 0, isFinite(kz) ? kz * e : 0);
    } else {
      out.sky.set(0, 0, 0);
    }
    out.exposure = e;
    return out;
  };

  this._skyAmbientScratch = new THREE.Vector3();
  this._readSkyAmbient = function(){
    const out = self._skyAmbientScratch;
    //A metered sibling wins over the hemisphere sum below. It is the same quantity from a
    //better source, and it sidesteps a known a-starry-sky defect on the way: its +Y zenith
    //hemisphere reads #000000, which starves the dominant term of that sum (measured again
    //2026-09-19 — three hemispheres at 0.3, one with sky colour literally black).
    const budget = self._readSiblingPhotometry();
    if(budget && (budget.sky.x > 0 || budget.sky.y > 0 || budget.sky.z > 0)){
      out.copy(budget.sky);
      return true;
    }
    if(self.skyDirector && self.skyDirector.lightingManager){
      const lm = self.skyDirector.lightingManager;
      const xL = lm.xAxisHemisphericalLight;
      const yL = lm.yAxisHemisphericalLight;
      const zL = lm.zAxisHemisphericalLight;
      const xI = xL.intensity * 0.5, yI = yL.intensity, zI = zL.intensity * 0.5;
      out.set(
        xL.color.r * xI + yL.color.r * yI + zL.color.r * zI,
        xL.color.g * xI + yL.color.g * yI + zL.color.g * zI,
        xL.color.b * xI + yL.color.b * yI + zL.color.b * zI
      );
      return true;
    } else if(self._fallbackHemiLight){
      //Single scene HemisphereLight: an up-facing receiver gets the full sky side.
      const hL = self._fallbackHemiLight;
      out.set(hL.color.r * hL.intensity, hL.color.g * hL.intensity, hL.color.b * hL.intensity);
      return true;
    }
    return false;
  };

  //── Sky provider resolution + standalone underwater-fog scaffold ──────────
  //The underwater seabed/curtain murk (see the UnderwaterFogChunk pass) hooks a
  //reservation slot in THREE.ShaderChunk.fog_* that a-starry-sky installs as
  //part of its atmospheric-perspective fog. Without a-starry-sky that slot
  //never exists, so the seabed renders un-fogged (flat). Detection by sniffing
  //for the token can't tell "a-starry-sky not initialised yet" from "no
  //a-starry-sky at all" (both look token-absent at frame 1), so we resolve the
  //provider up front off the DOM/markup instead.
  this._resolveSkyProvider = function(){
    const declared = (self.data && typeof self.data.sky_provider === 'string')
      ? self.data.sky_provider.toLowerCase() : 'auto';
    if(declared === 'standalone' || declared === 'a-starry-sky'){
      return declared;
    }
    //auto: the element's PRESENCE in the page is a deterministic signal
    //available before a-starry-sky has initialised — unlike its patched
    //ShaderChunk, which only appears a tick or two later.
    const hasGlobal = (typeof StarrySky !== 'undefined');
    const hasElement = (typeof document !== 'undefined') &&
      !!document.querySelector('a-starry-sky');
    return (hasGlobal || hasElement) ? 'a-starry-sky' : 'standalone';
  };


  //Resolve now (constructor time, before any material compiles) and, if we own
  //the sky, lay down the scaffold so the curtain/seabed fog materials built
  //below pick it up on first compile.
  //Underwater fog chunk. Not a render pass — a one-shot installer for the
  //THREE.ShaderChunk.fog_* ocean branch that fogs directly-viewed seabed. It
  //also writes the standalone fog scaffold when no a-starry-sky is present to
  //provide the reservation slot. See its header for the THREE.Fog smuggle.
  this._skyProvider = this._resolveSkyProvider();

  //── Terrain provider resolution (WATER-TYPES.md Phase 1b) ──────────────────
  //Same posture as _resolveSkyProvider above: resolve off DOM/markup presence,
  //not off some a-faraway-land-owned flag, because <a-land-terrain>'s map.json
  //fetch is async and we need an answer before it has necessarily resolved.
  this._resolveTerrainProvider = function(){
    const declared = (self.data && typeof self.data.terrain_provider === 'string')
      ? self.data.terrain_provider.toLowerCase() : 'auto';
    if(declared === 'standalone' || declared === 'a-faraway-land'){
      return declared;
    }
    const hasGlobal = (typeof ALand !== 'undefined');
    const hasElement = (typeof document !== 'undefined') &&
      !!document.querySelector('a-land-terrain');
    return (hasGlobal || hasElement) ? 'a-faraway-land' : 'standalone';
  };
  this._terrainProvider = this._resolveTerrainProvider();
  this._landTerrainApi = null;
  this._landDirector = null;
  //Scene-graph root of a-land's geometry. The refraction G-buffer uses it to
  //tell a sibling system's terrain (which it must capture with a geometry-only
  //twin) from our own ShaderMaterials (which it must keep skipping).
  this._landTerrainRoot = null;

  //Discover a-faraway-land's land-terrain component for the water-field seam.
  //Retried from tick() exactly like _discoverSkyDirector below, for the same
  //reason: DOM order between <a-land-terrain> and <a-restless-ocean> isn't
  //guaranteed, and <a-land-terrain>'s own map.json fetch is async, so the
  //component can exist in the DOM well before its director/api are ready.
  this._discoverTerrainDirector = function(){
    if(self._landTerrainApi) return true;
    const el = document.querySelector('a-land-terrain');
    const comp = el && el.components && el.components['land-terrain'];
    //⚠ mapJson IS PART OF THE READINESS TEST, not a detail. a-land builds its
    //director as soon as the component initialises and only THEN fetches
    //map.json ("director initialized" logs before "map.json loaded"), so
    //accepting a bare director hands the tile decoder a mapJson of undefined.
    //It then latches available=false for the life of the session and silently
    //never requests a single tile.
    if(comp && comp.api && comp.director && comp.director.mapJson){
      self._landTerrainApi = comp.api;
      self._landDirector = comp.director;
      self._landTerrainRoot = el.object3D || null;
      self._subscribeTerrainEdits(comp.director);
      return true;
    }
    return false;
  };

  //── Terrain edit invalidation (Phase 1c) ─────────────────────────────────
  //a-land routes every world mutation through its WorldAuthority
  //(core/world-authority.js) — brush strokes and layer replays both end in
  //invalidateTile. That IS the tile-event source a-land-water-contract.md §3
  //promised, so no polling and no a-land change.
  //
  //An edit changes the GROUND, which moves two things we cache: the foam ortho
  //capture (the standalone depth) and every cascade's depth + shoreSDF. The
  //baked water tiles on disk do NOT change with a brush stroke, so the
  //decoder's tile cache is left alone — if a-land ever re-solves water live,
  //that is the moment to drop it too.
  //
  //Throttled, because a stroke emits events every frame: at most one forced
  //refresh per TERRAIN_EDIT_THROTTLE_MS while events arrive, plus one trailing
  //refresh TERRAIN_EDIT_SETTLE_MS after the last, since a-land re-composites
  //the edited height tiles over the next few frames and the first capture can
  //land before they have.
  this._terrainEditLastEventMs = 0;
  this._terrainEditLastForceMs = 0;
  this._terrainEditTrailingPending = false;
  this._terrainEditUnsubscribe = null;
  this._subscribeTerrainEdits = function(director){
    if(self._terrainEditUnsubscribe) return;
    const authority = director && director.worldAuthority;
    if(!authority || typeof authority.subscribe !== 'function') return;
    self._terrainEditUnsubscribe = authority.subscribe(function(event){
      if(!event || (event.type !== 'tileInvalidate' && event.type !== 'heightChange')) return;
      self._terrainEditLastEventMs = performance.now();
      self._terrainEditTrailingPending = true;
    });
  };
  this._consumeTerrainEdits = function(){
    if(!self._terrainEditTrailingPending) return;
    const now = performance.now();
    const force = function(){
      self._terrainEditLastForceMs = now;
      if(self.terrainOrthoPass) self.terrainOrthoPass.invalidate();
      if(self.waterFieldPass) self.waterFieldPass.invalidate();
      if(self.waterfallSheetPass) self.waterfallSheetPass.invalidate();
    };
    if(now - self._terrainEditLastEventMs >= ARestlessOcean.OceanGrid.TERRAIN_EDIT_SETTLE_MS){
      self._terrainEditTrailingPending = false;   //the trailing refresh
      force();
    } else if(now - self._terrainEditLastForceMs >= ARestlessOcean.OceanGrid.TERRAIN_EDIT_THROTTLE_MS){
      force();                                     //mid-stroke, throttled
    }
  };
  if(this._terrainProvider === 'a-faraway-land'){
    this._discoverTerrainDirector();
  }
  //The underwater light volume (UNDERWATER-VOLUME.md). Built before the fog chunk,
  //which hands its shared uniforms to every fog material it patches.
  if(ARestlessOcean.Passes && ARestlessOcean.Passes.UnderwaterVolumePass){
    this.underwaterVolumePass = new ARestlessOcean.Passes.UnderwaterVolumePass(this);
    this.underwaterVolumePass.init();
  } else {
    this.underwaterVolumePass = null;
  }
  if(ARestlessOcean.Passes && ARestlessOcean.Passes.UnderwaterFogChunk){
    this.underwaterFogChunk = new ARestlessOcean.Passes.UnderwaterFogChunk(this);
    this.underwaterFogChunk.init(this._skyProvider);
  } else {
    this.underwaterFogChunk = null;
  }



  //Terrain ortho atlases: the foam terrain-height capture and the layer-30
  //boat-hull exclusion capture. Both live in
  //ARestlessOcean.Passes.TerrainOrthoPass — read its header for why they are
  //one module rather than two. Guarded like the other passes.
  this.foamCameraHeight = data.foam_camera_height;
  if(ARestlessOcean.Passes && ARestlessOcean.Passes.TerrainOrthoPass){
    this.terrainOrthoPass = new ARestlessOcean.Passes.TerrainOrthoPass(this);
    this.terrainOrthoPass.init();
    //Back-compat aliases — all of these were OceanGrid fields in 0.2.0 and are
    //still read by the per-instance uniform upload loop and the debug hooks.
    this.foamRenderTarget = this.terrainOrthoPass.foamRenderTarget;
    this.exclusionRenderTarget = this.terrainOrthoPass.exclusionRenderTarget;
    this.foamCamera = this.terrainOrthoPass.foamCamera;
    this.exclusionCamera = this.terrainOrthoPass.exclusionCamera;
    this.positionPassMaterial = this.terrainOrthoPass.positionPassMaterial;
    this._foamCameraXZ = this.terrainOrthoPass.foamCameraXZ;
    this._exclusionCameraXZ = this.terrainOrthoPass.exclusionCameraXZ;
  } else {
    this.terrainOrthoPass = null;
    this.foamRenderTarget = null;
    this.exclusionRenderTarget = null;
    this.foamCamera = null;
    this.exclusionCamera = null;
    this.positionPassMaterial = null;
    this._foamCameraXZ = new THREE.Vector2();
    this._exclusionCameraXZ = new THREE.Vector2();
  }

  //Initialize all shader LUTs for future ocean viewing
  //Initialize our ocean variables and all associated shaders.
  //WaterField — the per-texel water field every later phase reads. In Phase 1a
  //it is filled with the same answers 0.2.0 assumed (global plane + foam-ortho
  //depth), so nothing changes visually; Phase 1b swaps the fill for a real
  //a-faraway-land tile decode. See the pass header.
  if(ARestlessOcean.Passes && ARestlessOcean.Passes.WaterFieldPass){
    this.waterFieldPass = new ARestlessOcean.Passes.WaterFieldPass(this);
    this.waterFieldPass.init();
  } else {
    this.waterFieldPass = null;
  }
  //Where the shore breakers' crests come from: the swell's travel time from open deep water,
  //through water only, on the field's cascade 1 (see the pass header).
  if(this.waterFieldPass && ARestlessOcean.Passes.SwellArrivalPass){
    this.swellArrivalPass = new ARestlessOcean.Passes.SwellArrivalPass(this);
    this.swellArrivalPass.init();
  } else {
    this.swellArrivalPass = null;
  }

  //═══════════════════════════════════════════════════════════════════════════
  // THE WATER-LEVEL SEAM
  //═══════════════════════════════════════════════════════════════════════════
  //Every consumer that used to read `heightOffset` directly asks these instead.
  //
  //In Phase 1a they return exactly what those consumers computed before, so
  //routing everything through them is provably a no-op — that is the whole
  //point. Phase 1b replaces the BODIES with a real field lookup (a cached
  //readback of waterFieldPass's cascades, or a-land's getWaterAt) and not one
  //call site has to move again.
  //
  //Keep them cheap and synchronous: they are called per patch, per emitter and
  //per frame. Phase 1b routes through a-land's own getWaterAt, which is a
  //synchronous JS cache read (WaterReader's LRU) — NOT a GPU readback. Do not
  //route this through WaterFieldPass.probeAt/readRenderTargetPixels; that is
  //a debug/console path and stalls the GPU, which this comment has always
  //forbidden at this call frequency.
  this.waterLevelAt = function(x, z){
    if(self._terrainProvider === 'a-faraway-land' && self._landTerrainApi){
      const w = self._landTerrainApi.getWaterAt(x, z);
      //null: dry, or the tile hasn't warmed yet (a-land loads it in the
      //background) — fall through to the standalone answer, never "nothing".
      if(w) return w.level;
    }
    return self.heightOffset;
  };
  //The eye's medium, as the submersion probe found it on the last tick (no new probe):
  //  valid       false until the first tick has run
  //  overDry     the camera is over ground a-land KNOWS is dry (then never underwater)
  //  submersion  eye height above the drawn, wave-displaced surface, m (<0: under;
  //              1e6 over dry)
  //  surfaceY    that surface's height under the eye, m
  //  factor      0..1 smooth blend over the 1 m band the fog and caustics fade across
  //  underwater  the hard air/water flip (hysteresis ±1 cm, ±5 cm while the lens
  //              straddles the surface), the one the whole scene state swaps on
  //  band        the surface is within 0.3 m of the near plane
  //  straddle    the surface actually cuts the near plane (the lens is half under)
  //  x, y, z     the camera position it was measured at
  //  flips       counts every air/water flip, so a poller cannot miss a quick in-out
  //  frame       counts ticks that filled it
  //Copies into `out` when given (else returns a fresh copy), so a caller can keep it.
  this.getCameraWaterState = function(out){
    out = out || {};
    const c = self._cameraWaterState;
    for(const k in c) out[k] = c[k];
    return out;
  };
  //Water column depth (metres) at a world position; 0 means dry.
  this.waterDepthAt = function(x, z){
    if(self._terrainProvider === 'a-faraway-land' && self._landTerrainApi){
      const w = self._landTerrainApi.getWaterAt(x, z);
      if(w) return w.depth;
    }
    return ARestlessOcean.Passes.WaterFieldPass
      ? ARestlessOcean.Passes.WaterFieldPass.OPEN_OCEAN_DEPTH : 1000.0;
  };
  //Phase 4: the current at a world position, for debris, splash ballistics and
  //a-avatar. `out` is {vx, vz, energy, flowWeight} (m/s, m/s, 0-1, 0-1); returns
  //it. flowWeight is the still/flowing hand-off weight of ARestlessOcean.FlowHandoff
  //(where the flowing surface draws the water), from the same speed band the GPU
  //field packs. Standalone and dry: all zero. Like waterLevelAt this is a
  //synchronous read of a-land's tile cache, never a GPU readback.
  this.waterFlowAt = function(x, z, out){
    out = out || {vx: 0, vz: 0, energy: 0, flowWeight: 0};
    out.vx = 0.0; out.vz = 0.0; out.energy = 0.0; out.flowWeight = 0.0;
    if(self._terrainProvider === 'a-faraway-land' && self._landTerrainApi){
      const w = self._landTerrainApi.getWaterAt(x, z);
      if(w){
        out.vx = w.vx || 0.0;
        out.vz = w.vz || 0.0;
        out.energy = w.energy || 0.0;
        out.flowWeight = ARestlessOcean.FlowHandoff.weightFromVelocity(out.vx, out.vz, self.waterFieldPass, out.energy);
      }
    }
    return out;
  };
  //The square the flowing surface covers this frame ({enabled, centerX, centerZ,
  //halfWidth}), or null when nothing draws flowing water — then the clipmap keeps
  //every creek (see FlowHandoff).
  //Sanctioned global, in the spirit of Crest's QueryFlow (last grid wins, like
  //the sampleWater* globals). Phase 8: WaterState.install replaces it with a shim over getWaterStateAt.
  ARestlessOcean.queryFlow = function(x, z, out){ return self.waterFlowAt(x, z, out); };
  this.flowHandoffState = function(){
    const pass = self.flowSurfacePass;
    return pass && pass.handoffState ? pass.handoffState() : null;
  };
  this._flowHandoffState = null;
  //The current per point for a-land's caustics (setCaustics flowField): FlowFoamPass's window,
  //whose gb is the current the flowing surface's ripples ride, or null when nothing flows here.
  //Texture and centre are read together, so a hand-over before or after this frame's foam step
  //is a consistent pair (the step writes the OTHER ping-pong target). Reused object, per frame.
  this._causticFlowFieldOut = null;
  this._causticFlowField = function(CM){
    const surf = self.flowSurfacePass;
    const fp = surf && surf.enabled ? surf.foamPass : null;
    const tex = fp && fp.enabled ? fp.texture() : null;
    if(!tex) return null;
    const wf = self.waterFieldPass;
    const out = self._causticFlowFieldOut || (self._causticFlowFieldOut = {});
    out.map = tex;
    out.centerX = fp.centerX;
    out.centerZ = fp.centerZ;
    out.halfWidth = ARestlessOcean.Passes.FlowFoamPass.HALF_WIDTH;
    out.period = CM.advectPeriodS;
    out.flowLo = wf ? wf.flowLo : ARestlessOcean.FlowHandoff.FLOW_LO;
    out.flowHi = wf ? wf.flowHi : ARestlessOcean.FlowHandoff.FLOW_HI;
    out.minTileM = CM.minTileM;
    out.minTileFlowingM = CM.minTileFlowingM;
    return out;
  };
  //The analytic Gerstner twin is pointed at this same seam too — see
  //_syncWaveFieldSeam below. It cannot be done here: ARestlessOcean.waveField
  //does not exist until the band library is constructed a few lines down.
  //
  //Keeping the twin on the seam matters: if the CPU surface and the rendered
  //surface disagree about the rest level, buoyancy floats objects at a
  //different height than the water you can see.
  this._syncWaveFieldSeam = function(){
    const wf = ARestlessOcean.waveField;
    //Self-healing rather than one-shot: regenerateH0() builds a NEW
    //OceanWaveField on every wind change, which would silently drop the
    //provider and send the twin back to a flat plane.
    if(wf && wf.levelProvider !== self.waterLevelAt){
      wf.levelProvider = self.waterLevelAt;
    }
    if(wf && wf.maskProvider !== self.waveMasksAt){
      wf.maskProvider = self.waveMasksAt;
    }
  };

  //═══════════════════════════════════════════════════════════════════════════
  // THE WAVE-MASK SEAM (Phase 2)
  //═══════════════════════════════════════════════════════════════════════════
  //Per-cascade wave weights from the water field — see ARestlessOcean.WaveMask
  //(ocean-wave-field.js) for the physics. The GPU evaluates it per vertex from
  //WaterFieldPass's RT0; this is the CPU mirror for the analytic twin, the
  //submersion probe and the debug readback, fed from the same sources the GPU
  //field is filled from rather than from a readback of it:
  //  a-faraway-land: getWaterAt (the contract oracle the GPU decode is verified
  //    byte-exact against), with shoreSDF from a cached 8-ray search.
  //  standalone:     the splash system's CPU copy of the foam ortho, which is
  //    the texture the GPU base fill reads its depth from.
  this.waveMaskEnabled = true;
  this._waveMaskParams = null;
  this.waveMaskParams = function(){
    const lib = self.oceanHeightBandLibrary;
    if(!lib) return null;
    self._waveMaskParams = ARestlessOcean.WaveMask.paramsFrom(
      lib, self.heightOffset, self._waterFieldDepthCap(), self.waveMaskEnabled, self._waveMaskParams);
    return self._waveMaskParams;
  };
  //a-land saturates its depth encoding at simulation.maxDepth; standalone has
  //no cap. WaveMask treats depth at the cap as deep (see its header).
  this._waterFieldDepthCap = function(){
    if(self._terrainProvider === 'a-faraway-land' && self._landDirector){
      const mj = self._landDirector.mapJson;
      const md = mj && mj.simulation && mj.simulation.maxDepth;
      if(md > 0) return md;
    }
    return 1.0e9;
  };

  //True only when the terrain provider has ANSWERED "no water here" — the CPU
  //half of the field's dryMask. Loading tiles and standalone are never dry.
  this.waterKnownDryAt = function(x, z){
    if(self._terrainProvider !== 'a-faraway-land') return false;
    const tdp = self.waterFieldPass && self.waterFieldPass._tileDecodePass;
    const decoder = tdp && tdp.decoder;
    return !!(decoder && decoder.answerAt(x, z) === 'dry');
  };

  //CPU mirror of the GPU field texel (level, depth, shoreSDF, dryMask).
  //`out` is {level, depth, shoreSDF, dryMask}; returns it.
  //Phase 4 adds flowWeight (the still/flowing hand-off weight, window NOT applied).
  this._fieldScratch = {level: 0, depth: 0, shoreSDF: 0, dryMask: 0, flowWeight: 0};
  this.waterFieldSampleAt = function(x, z, out){
    out = out || {level: 0, depth: 0, shoreSDF: 0, dryMask: 0, flowWeight: 0};
    out.flowWeight = 0.0;
    const OPEN = ARestlessOcean.Passes.WaterFieldPass
      ? ARestlessOcean.Passes.WaterFieldPass.OPEN_OCEAN_DEPTH : 1000.0;
    out.level = self.heightOffset;
    out.depth = OPEN;
    out.shoreSDF = 1.0e6;
    out.dryMask = 0.0;
    if(self._terrainProvider === 'a-faraway-land' && self._landTerrainApi){
      const WFP = ARestlessOcean.Passes.WaterFieldPass;
      //Past the land's bounds: the shelf (WaterFieldPass, THE LAND'S EDGE), never the scene capture.
      const mj = self._landDirector && self._landDirector.mapJson, size = mj && mj.bounds && mj.bounds.size;
      if(WFP && size && size[0] > 0 && size[1] > 0 && (x < 0.0 || z < 0.0 || x > size[0] || z > size[1])){
        const shelfM = self.waterFieldPass ? self.waterFieldPass.landShelfM : 0.0;
        const dist = Math.hypot(x - Math.min(size[0], Math.max(0.0, x)), z - Math.min(size[1], Math.max(0.0, z)));
        if(dist < shelfM){
          const ex = Math.min(size[0] - 1.0, Math.max(1.0, x)), ez = Math.min(size[1] - 1.0, Math.max(1.0, z));
          const e = self._landTerrainApi.getWaterAt(ex, ez);
          //Still loading: open ocean, until it answers.
          if(e || self.waterKnownDryAt(ex, ez)){
            const edge = e ? WFP.uncapDepth(e.depth, self._waterFieldDepthCap()) - (e.level - self.heightOffset) : 0.0;
            out.depth = WFP.shelfDepth(edge, dist, shelfM);
          }
        }
        return out;
      }
      const w = self._landTerrainApi.getWaterAt(x, z);
      if(w){
        out.level = w.level;
        out.depth = WFP ? WFP.uncapDepth(w.depth, self._waterFieldDepthCap()) : w.depth;
        out.flowWeight = ARestlessOcean.FlowHandoff.weightFromVelocity(w.vx || 0.0, w.vz || 0.0, self.waterFieldPass, w.energy || 0.0);
        //shoreSDF only matters to WaveMask for INLAND water; skip the search
        //over the ocean, where the GPU's value is ignored too.
        if(Math.abs(w.level - self.heightOffset) > ARestlessOcean.WaveMask.INLAND_START){
          out.shoreSDF = self._cpuShoreDistance(x, z);
        }
        return out;
      }
      //null = dry OR not loaded. A known dry mirrors the GPU's authoritative
      //dry (waves weigh 0); a loading tile falls through to the standalone
      //answer, like the GPU's base fill does.
      if(self.waterKnownDryAt(x, z)){
        out.depth = 0.0;
        out.dryMask = 1.0;
        return out;
      }
    }
    const splash = self.oceanSplash;
    if(splash && typeof splash.sampleTerrainHeight === 'function'){
      const ground = splash.sampleTerrainHeight(x, z);
      if(ground !== null) out.depth = Math.max(0.0, out.level - ground);
    }
    return out;
  };

  //Distance to the nearest dry point (metres), for the inland fetch proxy.
  //The GPU uses an exact jump-flood SDF; this marches 8 rays (doubling step,
  //then a bisection) and takes the shortest, which overestimates by at most
  //1/cos(22.5°) ≈ 8% between rays. The fetch proxy's k_p goes as F^(-2/3),
  //so that is a ~5% shift in the local peak — below anything visible.
  //Cached on a 2 m grid; cleared whenever the GPU field is invalidated (tile
  //arrival, terrain edit), which is also when the answer can change.
  this._shoreCache = new Map();
  this._shoreCacheInvalidation = -1;
  const SHORE_RAY_DIRS = [];
  for(let r = 0; r < 8; r++){
    SHORE_RAY_DIRS.push([Math.cos(r * Math.PI / 4), Math.sin(r * Math.PI / 4)]);
  }
  this._cpuShoreDistance = function(x, z){
    const wfp = self.waterFieldPass;
    const inval = wfp ? wfp.invalidationCount : 0;
    if(inval !== self._shoreCacheInvalidation || self._shoreCache.size > 8192){
      self._shoreCache.clear();
      self._shoreCacheInvalidation = inval;
    }
    const CELL = 2.0;
    const cx = Math.round(x / CELL), cz = Math.round(z / CELL);
    const key = cx + ',' + cz;
    const hit = self._shoreCache.get(key);
    if(hit !== undefined) return hit;
    const api = self._landTerrainApi;
    const px = cx * CELL, pz = cz * CELL;
    const MAX = 512.0;   //= cascade 0's "no shore in footprint" value (2·halfWidth)
    let best = MAX;
    for(let r = 0; r < 8; r++){
      const dx = SHORE_RAY_DIRS[r][0], dz = SHORE_RAY_DIRS[r][1];
      let wet = 0.0;
      let s = 1.0;
      while(s < best && !(api.getWaterAt(px + dx * s, pz + dz * s) === null)){
        wet = s;
        s *= 2.0;
      }
      if(s >= best) continue;
      let dry = s;
      for(let b = 0; b < 6; b++){
        const mid = 0.5 * (wet + dry);
        if(api.getWaterAt(px + dx * mid, pz + dz * mid) === null) dry = mid; else wet = mid;
      }
      best = Math.min(best, 0.5 * (wet + dry));
    }
    self._shoreCache.set(key, best);
    return best;
  };

  //Per-cascade wave weights at (x, z) into out6. Installed on the analytic twin
  //as its maskProvider (_syncWaveFieldSeam), and read by the submersion probe.
  //═══════════════════════════════════════════════════════════════════════════
  // SHORE BREAKERS (Phase 3a)
  //═══════════════════════════════════════════════════════════════════════════
  //Sea state for ARestlessOcean.ShoreBreaker, rebuilt once per frame and pushed
  //to the water material, the CSM caster and the height bake alike.
  //
  //On only with a-faraway-land by default. Standalone, the field's shore
  //distance is jump-flooded from the foam ortho's depth, and that capture sees
  //boats, docks and anything else on the water as land: a hull would grow its
  //own ring of breakers. `shoreBreakersStandalone = true` overrides it for
  //scenes with no floating geometry.
  this.shoreBreakersEnabled = true;
  this.shoreBreakersStandalone = false;
  this.shoreBreakerFoamGain = 1.0;
  this.shoreBreakerHeightScale = 1.0;
  this._shoreBreakerTime = 0.0;
  this._shoreBreakerParams = null;
  this.shoreBreakerParams = function(){
    const lib = self.oceanHeightBandLibrary;
    if(!lib) return null;
    const cam = self.globalCameraPosition;
    const composer = self.oceanHeightComposer;
    self._shoreBreakerParams = ARestlessOcean.ShoreBreaker.paramsFrom(lib, {
      enabled: self.shoreBreakersEnabled && (self._terrainProvider === 'a-faraway-land' || self.shoreBreakersStandalone),
      windX: self.windVelocity.x, windZ: self.windVelocity.y,
      time: self._shoreBreakerTime,
      heightMultiplier: composer ? composer.waveHeightMultiplier : 1.0,
      seaLevel: self.heightOffset,
      depthCap: self._waterFieldDepthCap(),
      cameraX: cam.x, cameraY: cam.y, cameraZ: cam.z,
      foamGain: self.shoreBreakerFoamGain,
      heightScale: self.shoreBreakerHeightScale
    }, self._shoreBreakerParams);
    if(self.swellArrivalPass) self.swellArrivalPass.writeParams(self._shoreBreakerParams);
    return self._shoreBreakerParams;
  };

  this.waveMasksAt = function(x, z, out6){
    out6 = out6 || [1, 1, 1, 1, 1, 1];
    const p = self._waveMaskParams || self.waveMaskParams();
    const s = self.waterFieldSampleAt(x, z, self._fieldScratch);
    ARestlessOcean.WaveMask.compute(out6, s.level, s.depth, s.shoreSDF, s.dryMask, p);
    //Phase 4: the still surface lets go of flowing water (water-vertex.glsl's stillKeep).
    const fw = s.flowWeight * ARestlessOcean.FlowHandoff.windowFade(x, z, self._flowHandoffState);
    if(fw > 0.0){
      for(let c = 0; c < 6; c++) out6[c] *= (1.0 - fw);
    }
    return out6;
  };

  this.oceanHeightBandLibrary = new ARestlessOcean.LUTlibraries.OceanHeightBandLibrary(this);
  this.oceanHeightComposer = new ARestlessOcean.LUTlibraries.OceanHeightComposer(this);
  this._syncWaveFieldSeam();

  //Discover a-starry-sky's SkyDirector for atmospheric perspective LUTs.
  //Also retried from tick: a-starry-sky may initialize AFTER this component
  //(DOM order or dynamic insertion), in which case both lookups miss here and
  //atmospheric perspective would otherwise silently stay off all session.
  this._discoverSkyDirector = function(){
    //Try the global reference first, then fall back to DOM query
    if(typeof StarrySky !== 'undefined' && StarrySky.skyDirectorRef){
      self.skyDirector = StarrySky.skyDirectorRef;
    }
    else{
      const skyEl = document.querySelector('a-starry-sky');
      if(skyEl && skyEl.components && skyEl.components.starryskywrapper){
        self.skyDirector = skyEl.components.starryskywrapper.skyDirector || null;
      }
    }
    return !!self.skyDirector;
  };
  if(this.atmosphericPerspectiveEnabled){
    if(this._discoverSkyDirector()){
      const luts = this.skyDirector.getAtmosphericLUTs();
      if(luts){
        this.atmosphereFunctionsGLSL = luts.atmosphereFunctionsString || null;
      }
    }
  }

  //Set up our ocean material that is used for all of our ocean patches
  //If atmospheric perspective is requested but sky isn't ready yet, start with it disabled
  //and recompile when the sky becomes available
  const atmosphereReady = this.atmosphericPerspectiveEnabled && this.atmosphereFunctionsGLSL;
  //Ocean material participates in scene.fog. NOTE: water-shader.glsl gates its
  //`#include <fog_fragment>` behind `#if(!$atmospheric_perspective_enabled)`, so
  //while AP is on the chunk does not yet fog the water surface — the bespoke
  //applyUnderwaterFog / applyAtmosphericPerspective still own that. Flag is true
  //regardless (was `!atmosphereReady`) so the fog varyings/uniforms exist and the
  //water is ready to route through the unified chunk once that gate is lifted.
  const useFog = true;
  //Vertex shader takes two template flags: $atmospheric_perspective_enabled
  //and $horizon_skirt. Ocean tiles use the {AP, no-skirt} variant; the
  //horizon skirt clones the material and uses the {AP, skirt} variant
  //which pins gl_Position.z just inside the far plane.
  //Phase 4: `flowing` builds the flowing-water variant ($flowing_water) that
  //FlowSurfacePass draws creeks with — FFT, ocean CSM and cascade debug compiled
  //out. Substituted here rather than in the template, like $horizon_skirt.
  function buildVertexShader(atmEnabled, skirt, flowing){
    return ARestlessOcean.splicePackedMaps(ARestlessOcean.Materials.Ocean.waterMaterial.vertexShader)
      .replace(/\$atmospheric_perspective_enabled/g, atmEnabled ? '1' : '0')
      .replace(/\$horizon_skirt/g, skirt ? '1' : '0')
      .replace(/\$flowing_water/g, flowing ? '1' : '0')
      //Phase 2: the shared WaveMask GLSL (ocean-wave-field.js). A function
      //replacement, so a `$` in the GLSL could never be read as a pattern.
      .replace('$wave_mask_functions', function(){ return ARestlessOcean.WaveMask.GLSL; })
      //Phase 3a: the shared ShoreBreaker GLSL (ocean-wave-field.js).
      .replace('$shore_breaker_functions', function(){ return ARestlessOcean.ShoreBreaker.GLSL; })
      //Phase 4: the still/flowing hand-off (ocean-wave-field.js).
      .replace('$flow_handoff_functions', function(){ return ARestlessOcean.FlowHandoff.GLSL; })
      //Phase 3b: the shore-reflection sampler (shore-reflection-pass.js).
      .replace('$shore_reflection_functions', shoreReflectionGLSL)
      //Phase 8e: the dynamic-waves height, for geometry (dynamic-waves-pass.js).
      .replace('$dynamic_waves_functions', dynamicWavesGLSL);
  }
  //A stub when shore-reflection-pass.js is not loaded, so the token never
  //reaches the compiler.
  function shoreReflectionGLSL(){
    return ARestlessOcean.ShoreReflection ? ARestlessOcean.ShoreReflection.consumerGLSL()
      : 'uniform float shoreReflectionEnabled;\nuniform vec2 shoreReflectionCenter;\nuniform float shoreReflectionHalfWidth;\n'
        + 'float shoreReflectionHeightAt(vec2 xz){ return 0.0; }\nvec2 shoreReflectionSlopeAt(vec2 xz){ return vec2(0.0); }';
  }
  //The fragment carries the same ShoreBreaker splice (normals, foam, debug).
  function buildFragmentShader(atmEnabled, atmFunctions, flowing){
    //Caustics are ON for the flowing variant too (round 7, 2026-09-15). Round 6 turned
    //them off after blaming "the projector", but that is the SpotLight that lights the
    //terrain, and this flag controls the in-shader seabed caustic, which is world-space
    //(the caustic texture is sampled along the refracted ray at pSurfaceHit.xz) and so
    //works on a creek bed 20 m up as well as on the seabed. With it off a lake and the
    //creek running into it lit their beds differently. Its foam path still reads
    //FlowFoamPass instead of the ocean's fold and shore terms (see $flowing_water).
    //The land's light occlusion (field/land-light.js) at its marker, a stub without it.
    return ARestlessOcean.spliceLandLight(ARestlessOcean.Materials.Ocean.waterMaterial.fragmentShader(
        self.causticsEnabled, self.foamEnabled, atmEnabled, atmFunctions))
      .replace(/\$flowing_water/g, flowing ? '1' : '0')
      //Phase 4 step 4: the ripple profile period (m), owned by FlowSurfacePass.
      .replace(/\$flow_wave_period/g, (ARestlessOcean.Passes.FlowSurfacePass
        ? ARestlessOcean.Passes.FlowSurfacePass.WAVE_PERIOD : 8.0).toFixed(1))
      .replace('$shore_breaker_functions', function(){ return ARestlessOcean.ShoreBreaker.GLSL; })
      .replace('$flow_handoff_functions', function(){ return ARestlessOcean.FlowHandoff.GLSL; })
      .replace('$shore_reflection_functions', shoreReflectionGLSL)
      //Phase 8b: the dynamic-waves sampler (dynamic-waves-pass.js). Phase 8e: the
      //vertex splices it too.
      .replace('$dynamic_waves_functions', dynamicWavesGLSL)
      //a-starry-sky's clouds on the water, once the sky has published them.
      .replace('//STARRY_WORLD_LIGHTING_INJECTION_POINT', starryWorldLightingGLSL);
  }
  //a-starry-sky's world lighting (WorldLightingRenderer.js in that repo): its clouds' shadow
  //on the ground and the sea, as a GLSL chunk and a set of live uniforms. Picked up from tick
  //(_adoptWorldLighting), which recompiles the water with the chunk and attaches the uniforms
  //BY REFERENCE every frame -- every tile has its own cloned uniforms, and a clone of the
  //sky's would freeze on the frame it was taken.
  this.worldLighting = null;
  function starryWorldLightingGLSL(){
    return self.worldLighting ? '#define STARRY_WORLD_LIGHTING\n#include <starry_world_lighting_pars>' : '';
  }
  function dynamicWavesGLSL(){
    //Both water stages define waterFieldAt above the splice: the pool waves take their depth cap from it.
    return ARestlessOcean.DynamicWaves ? '#define DW_DEPTH_CAP\n' + ARestlessOcean.DynamicWaves.consumerGLSL()
      : 'float dwSurfaceLevel = -1.0e9;\nuniform float dynamicWavesEnabled;\nuniform vec2 dynamicWavesCenter;\nuniform float dynamicWavesHalfWidth;\n'
        + 'float dynamicWavesHeightAt(vec2 xz){ return 0.0; }\nvec2 dynamicWavesSlopeAt(vec2 xz){ return vec2(0.0); }\n'
        + 'float dynamicWavesMeshCellAt(vec2 xz, vec2 camXZ){ return 0.0; }\nfloat dynamicWavesVertexHeightAt(vec2 xz, float cell){ return 0.0; }\n'
        + 'float dynamicWavesFoamAt(vec2 xz){ return 0.0; }';
  }
  //The maps the water and waterfall shaders sample, packed into array textures: 16 texture units is all
  //WebGL2 promises and all Windows has. Every water material shares its uniform objects BY REFERENCE,
  //so each clone below re-attaches them.
  if(!ARestlessOcean.Passes || !ARestlessOcean.Passes.PackedMapsPass){
    throw new Error('[a-restless-ocean] passes/packed-maps-pass.js is not loaded. A page that lists the source ' +
      'files one by one must load it before ocean-grid.js.');
  }
  this.packedMapsPass = new ARestlessOcean.Passes.PackedMapsPass(this);
  const vertexShaderSource = buildVertexShader(atmosphereReady, false);
  this.oceanMaterial = new THREE.ShaderMaterial({
    vertexShader: vertexShaderSource,
    fragmentShader: buildFragmentShader(atmosphereReady, this.atmosphereFunctionsGLSL),
    side: THREE.FrontSide,
    transparent: false,
    lights: false,
    fog: useFog
  });
  if(useFog){
    this.oceanMaterial.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader.replace('#include <fog_pars_vertex>', THREE.fogParsVert);
      shader.vertexShader = shader.vertexShader.replace(`#include <fog_vertex>`, THREE.fogVert);
      shader.fragmentShader = shader.fragmentShader.replace(`#include <fog_pars_fragment>`, THREE.fogParsFrag);
      shader.fragmentShader = shader.fragmentShader.replace(`#include <fog_fragment>`, THREE.fogFrag);
    };
  }
  //Per-grid CLONE of the module-global uniform template, not an alias. In 0.2.0
  //this was a straight assignment, so the line below (and anything else writing
  //through oceanMaterial.uniforms) wrote into the global — fine with one ocean,
  //a cross-body stomp with two. See ARestlessOcean.cloneUniforms for the array
  //deep-clone that UniformsUtils.clone does not do.
  this.oceanMaterial.uniforms = ARestlessOcean.cloneUniforms(ARestlessOcean.Materials.Ocean.waterMaterial.uniforms);
  this.packedMapsPass.attach(this.oceanMaterial.uniforms);
  //Phase 2 WaveMask uniforms. Defined in ocean-wave-field.js next to the GLSL
  //they feed, rather than in the template, so the three consumers (this
  //material, the CSM caster, the height bake) share one declaration.
  Object.assign(this.oceanMaterial.uniforms, ARestlessOcean.WaveMask.createUniforms());
  //Phase 3a ShoreBreaker uniforms, declared next to their GLSL for the same reason.
  Object.assign(this.oceanMaterial.uniforms, ARestlessOcean.ShoreBreaker.createUniforms());
  //Phase 4 still/flowing hand-off uniforms.
  Object.assign(this.oceanMaterial.uniforms, ARestlessOcean.FlowHandoff.createUniforms());
  //Phase 3b shore reflection uniforms (shore-reflection-pass.js).
  if(ARestlessOcean.ShoreReflection){
    Object.assign(this.oceanMaterial.uniforms, ARestlessOcean.ShoreReflection.createUniforms());
  }
  //Phase 8b dynamic waves uniforms (dynamic-waves-pass.js).
  if(ARestlessOcean.DynamicWaves){
    Object.assign(this.oceanMaterial.uniforms, ARestlessOcean.DynamicWaves.createUniforms());
  }
  this.oceanMaterial.uniforms.sizeOfOceanPatch.value = this.patchSize;
  //The underwater light volume's uniforms, owned from the first frame. water-shader.glsl
  //declares uwVolAtlas unconditionally, but until the fog chunk is injected (which waits on
  //A-Starry-Sky's FogRenderer) UnderwaterFogChunk.attachVolume had not run, so the material had
  //no such uniform. three only assigns texture units to samplers it has uniforms for, so
  //uwVolAtlas sat on the default unit 0 beside cascadeDisplacementArray (a sampler2DArray) and
  //EVERY water draw failed: "Two textures of different types use the same sampler location".
  //Shared by reference here; the per-tile clones below get their own copies (a render-target
  //texture clones to null, which three binds as an empty 2D texture on a unit of its own), and
  //attachVolume swaps the shared objects in once the chunk is live.
  if(this.underwaterVolumePass){
    Object.assign(this.oceanMaterial.uniforms, this.underwaterVolumePass.uniforms);
  }

  //Ocean-only cascaded shadow map, orchestrated by
  //ARestlessOcean.Passes.OceanShadowPass. Dedicated tight-frustum depth pass
  //that only contains the water InstancedMeshes — gives per-wave self-shadow
  //that the scene-wide sun shadow map can't resolve. Each mesh registers
  //itself below via addCaster().
  if(ARestlessOcean.Passes && ARestlessOcean.Passes.OceanShadowPass){
    this.oceanShadowPass = new ARestlessOcean.Passes.OceanShadowPass(this);
    this.oceanShadowPass.init();
    //Back-compat alias — the CSM was `oceanGrid.oceanShadowCSM` in 0.2.0 and is
    //still read by the debug helpers and the EVSM console setters. Null when
    //ocean-shadow-csm.js or its generated material isn't loaded.
    this.oceanShadowCSM = this.oceanShadowPass.csm;
  } else {
    this.oceanShadowPass = null;
    this.oceanShadowCSM = null;
  }

  //── Splash particles ────────────────────────────────────────────────────────
  //Airborne spray for breaking crests and water-vs-solid impacts. OceanGrid owns
  //the Points mesh and hides it during every offscreen pass below (it is only
  //flipped visible at the very end of tick). Safe to skip if ocean-splash.js or
  //its generated material isn't loaded.
  if(ARestlessOcean.OceanSplash && ARestlessOcean.Materials.Ocean.splashMaterial){
    //Declarative start-time overrides from the nested <ocean-splash> element,
    //assembled by ocean-state.applyNestedConfig (e.g. impact-min-launch="9"
    //shore-jet-scale="2" enabled="false"). Any knob is settable; the same fields
    //stay live-editable on the instance via window.oceanSplash.
    const splashCfg = data.splashConfig || {};
    this.oceanSplash = new ARestlessOcean.OceanSplash(this, scene, splashCfg);
    //Hull impacts: the buoyancy component fires buoyancy-splash on water entry
    //(bubbles up to the scene). Feed it straight into the shared impact emitter.
    const splashSelf = this;
    if(this.parentComponent && this.parentComponent.el && this.parentComponent.el.sceneEl){
      this.parentComponent.el.sceneEl.addEventListener('buoyancy-splash', function(evt){
        const s = splashSelf.oceanSplash;
        if(!s) return;
        const d = evt.detail || {};
        const p = d.point;
        if(!p) return;
        //Phase 8c: the same spray path every water interactor uses.
        if(ARestlessOcean.WaterInteraction) ARestlessOcean.WaterInteraction.impact(p.x, p.y, p.z, d.speed || 0.0);
        else s.emitImpact(p.x, p.y, p.z, 0.0, 1.0, 0.0, d.speed || 0.0);
      });
    }
  } else {
    this.oceanSplash = null;
  }

  //── Horizon skirt ─────────────────────────────────────────────────────────
  //Flat ring at y=0 that fills the angular sliver where the FFT ocean's
  //farthest patches fail the depth test against a-starry-sky's icosahedron
  //sky dome (radius 5000), or are clipped by the camera far plane.
  //
  //Architecture: the skirt mesh uses the FFT ocean material directly (cloned
  //so it has its own uniforms object that the per-frame tick loop updates
  //identically to the FFT tiles). Only difference is one substituted line in
  //the vertex shader to pin gl_Position.z to the far plane, so the outer rim
  //extends past camera.far without being frustum-clipped. Result: the skirt
  //inherits the full FFT lighting (Fresnel, refracted, body, specular,
  //scattering, atm perspective) by construction — no parallel implementation.
  //
  //Depth choreography:
  //  - Sky dome (renderOrder 0): depthWrite forced off in tick loop once its
  //    renderer wires up — the dome stops blocking anything behind it.
  //  - Skirt (renderOrder 1): depthTest:true, depthWrite:false. With the
  //    z-clamp the skirt's depth is ~0.9995 (just inside the far plane) so
  //    every closer scene object (island, lighthouse, etc.) wins the depth
  //    test and the skirt does NOT overdraw them. The dome's pixels (which
  //    skipped depthWrite) leave depth=1.0, so the skirt passes there and
  //    overdraws the dome's lower hemisphere as intended.
  //  - FFT ocean (renderOrder 2): default depth, draws last over the skirt
  //    wherever real ocean geometry exists.
  this.horizonSkirtMesh = null;
  //Creation lives in this._createHorizonSkirt (defined below alongside the
  //instance-key registration it needs) and is called both at construction and
  //from tick when the sky is discovered late.

  //── Underwater curtain hemisphere ────────────────────────────────────────
  //A hidden BackSide hemisphere centered on the camera, drawn only while
  //submerged. Closes the gap where the sky dome (hidden underwater) used to
  //occupy pixels — the seabed silhouette + island silhouette no longer have
  //sky leaking past them in the distance; the curtain backstops every empty
  //below-horizon direction with the inscatter murk. The cap extends only
  //~10° above the horizon so the upward Snell-window view through the
  //ceiling never has the curtain in front of it. Radius chosen so
  //far-distance ceiling ripples still read against it; the per-fragment
  //underwater fog integrates the camera→curtain path and converges to murk.
  this.underwaterCurtainMesh = null;
  {
    const curtainOverhangDeg = 10.0;
    const curtainThetaStart = Math.PI * 0.5 - curtainOverhangDeg * Math.PI / 180.0;
    const curtainThetaLength = Math.PI - curtainThetaStart;
    const curtainGeom = new THREE.SphereGeometry(
      300.0, 24, 12,
      0, Math.PI * 2.0,
      curtainThetaStart, curtainThetaLength
    );
    //fog:true — the curtain runs through the underwater fog chunk so its
    //backdrop converges to the same per-fragment murk (and HG sun phase) as
    //the fogged geometry, keeping direct and reflected horizon colours matched.
    const curtainMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      side: THREE.BackSide,
      fog: true,
      depthWrite: false,
      depthTest: true
    });
    this.underwaterCurtainMesh = new THREE.Mesh(curtainGeom, curtainMat);
    this.underwaterCurtainMesh.frustumCulled = false;
    this.underwaterCurtainMesh.castShadow = false;
    this.underwaterCurtainMesh.receiveShadow = false;
    //Draw early so any real scene geometry (seabed, island, lighthouse base)
    //overdraws it — curtain only fills directions with nothing in front.
    this.underwaterCurtainMesh.renderOrder = -10;
    this.underwaterCurtainMesh.visible = false;
    //Off the foam-capture layer so the ortho foam camera ignores it.
    this.underwaterCurtainMesh.layers.set(ARestlessOcean.OCEAN_LAYER);
    scene.add(this.underwaterCurtainMesh);
  }

  //── Clipmap grid construction ────────────────────────────────────────────
  //All tiles use the same fixed tessellation (numCells cells/edge = numCells+1 verts/edge).
  //Ring k has tile world size patchSize*2^k.
  //Ring 0: full 4×4 grid of tiles.  Ring k≥1: 12-tile frame (4×4 minus inner 2×2).
  //The outer edge of each ring borders the next (coarser) ring and needs T-junction
  //stitching via the existing edge flags (false = coarser neighbor).
  const numCells = 32;
  const ringCount = Math.max(1, Math.ceil(Math.log2(Math.max(2, this.drawDistance / this.patchSize))));

  //Instance key encodes ring index (bits 0-3) + edge flags (bits 4-7)
  function makeClipmapKey(k, top, right, bottom, left){
    return k | ((top ? 1 : 0) << 4) | ((right ? 1 : 0) << 5) | ((bottom ? 1 : 0) << 6) | ((left ? 1 : 0) << 7);
  }

  //Enumerate every tile in the clipmap, calling cb(k, gx, gy, tileSize, top, right, bottom, left)
  //gx/gy ∈ {-2,-1,0,1}: tile grid offset (geometry spans [gx*tileSize, (gx+1)*tileSize])
  function enumerateClipmapTiles(cb){
    for(let k = 0; k < ringCount; ++k){
      const tileSize = self.patchSize * Math.pow(2, k);
      const isLastRing = (k === ringCount - 1);
      for(let gx = -2; gx <= 1; ++gx){
        for(let gy = -2; gy <= 1; ++gy){
          //Ring k≥1: skip inner 2×2 — that area is covered by ring k-1
          if(k > 0 && gx >= -1 && gx <= 0 && gy >= -1 && gy <= 0) continue;
          //Outer edge flags: false when the edge faces the next (coarser) ring
          const top    = !(gy ===  1 && !isLastRing);
          const right  = !(gx ===  1 && !isLastRing);
          const bottom = !(gy === -2 && !isLastRing);
          const left   = !(gx === -2 && !isLastRing);
          cb(k, gx, gy, tileSize, top, right, bottom, left);
        }
      }
    }
  }

  //Phase 8e: the clipmap's finest vertex spacing (m) and ring 0's half-width (m,
  //tiles gx -2..1 of patchSize), read by the dynamic-waves vertex height
  //(dynamic-waves-pass.js "Geometry") and the surface probes.
  this.dynamicWavesMesh = {cell: this.patchSize / numCells, ring: 2.0 * this.patchSize};
  //The same two numbers pick the mip each cascade is read at per vertex
  //(water-vertex.glsl oceanCascadeLod). Set on the base material before the
  //tiles and the horizon skirt clone it, so every one of them inherits it.
  this.oceanMaterial.uniforms.oceanMeshSpacing.value.set(this.dynamicWavesMesh.cell, this.dynamicWavesMesh.ring);

  //Count instances per key
  let instanceCount = {};
  enumerateClipmapTiles(function(k, gx, gy, tileSize, top, right, bottom, left){
    const key = makeClipmapKey(k, top, right, bottom, left);
    instanceCount[key] = (instanceCount[key] || 0) + 1;
  });

  //Create instanced meshes and ocean patches
  let oceanPatchGeometryInstances = {};
  let instanceIterations = {};
  let oceanGridInstanceKeys = [];

  enumerateClipmapTiles(function(k, gx, gy, tileSize, top, right, bottom, left){
    const key = makeClipmapKey(k, top, right, bottom, left);
    if(!oceanPatchGeometryInstances.hasOwnProperty(key)){
      oceanGridInstanceKeys.push(key);
      const geometry = ARestlessOcean.OceanTile(tileSize, numCells, top, right, bottom, left);
      //Material.clone() runs UniformsUtils.clone, which slices arrays rather
      //than deep-cloning them — so re-clone the uniforms properly on top.
      const tileMaterial = self.oceanMaterial.clone();
      tileMaterial.uniforms = ARestlessOcean.cloneUniforms(self.oceanMaterial.uniforms);
      self.packedMapsPass.attach(tileMaterial.uniforms);
      const mesh = new THREE.InstancedMesh(geometry, tileMaterial, instanceCount[key]);
      mesh.frustumCulled = false;
      //Sit above the horizon skirt (renderOrder 1) so FFT ocean overwrites the
      //pure-inscatter skirt fragments wherever real ocean geometry exists.
      mesh.renderOrder = 2;
      //Ocean self-shadow is handled by the dedicated ocean-only CSM below;
      //casting into the scene-wide sun shadow map would re-rasterise ~900K
      //ocean triangles into a large target every render call, for no useful
      //wave-scale detail. receiveShadow stays on so environment casters
      //(trees, lighthouse, rocks) still occlude the water.
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      oceanPatchGeometryInstances[key] = mesh;
      instanceIterations[key] = 0;
      scene.add(mesh);
      //Register as a caster in the ocean-only CSM. The CSM decides which
      //cascades this ring participates in based on its ring index (each
      //cascade has a maxRing). Larger rings only contribute to coarser
      //cascades; finest ring 0 contributes to all four. Layers are set
      //inside addCaster so per-cascade light cameras naturally pick the
      //right caster set without any per-frame layer toggling here.
      if(self.oceanShadowPass){
        self.oceanShadowPass.addCaster(mesh, k);
      }
      //Move ocean patch off the default layer onto OCEAN_LAYER. Must happen
      //after addCaster, which enables the per-cascade caster layers (7..10);
      //we keep those, only swap default 0 → OCEAN_LAYER.
      mesh.layers.disable(0);
      mesh.layers.enable(ARestlessOcean.OCEAN_LAYER);

      const uniformsRef = mesh.material.uniforms;
      applyStaticWaterUniforms(uniformsRef);
      uniformsRef.ringIndex.value = k;
      //Phase 8e: how fine this mesh is, for the dynamic-waves vertex height. Every
      //ring gets ring 0's numbers: the shader derives the local spacing from the
      //camera distance, continuously, so stitched ring edges agree.
      if(uniformsRef.dynamicWavesMeshCell){
        uniformsRef.dynamicWavesMeshCell.value = self.dynamicWavesMesh.cell;
        uniformsRef.dynamicWavesMeshRing.value = self.dynamicWavesMesh.ring;
      }
      //sizeOfOceanPatch stays as base patchSize for consistent world-space normal-map UV scaling
    }
    //Tile geometry spans [0, tileSize]; placing at gx*tileSize centers the 4×4 ring on the camera.
    //Y is the flat BASE plane (heightOffset), never the field: the vertex
    //shader adds (field level − baseHeightOffset) per vertex, so a patch placed
    //at waterLevelAt() would count the field twice wherever it differs from sea
    //level at the patch origin.
    self.oceanPatches.push(new ARestlessOcean.OceanPatch(
      self,
      new THREE.Vector3(gx * tileSize, self.heightOffset, gy * tileSize),
      oceanPatchGeometryInstances[key],
      instanceIterations[key],
      k
    ));
    instanceIterations[key] += 1;
  });

  this.numCells = numCells;
  this.ringCount = ringCount;
  this.globalCameraPosition = new THREE.Vector3();


  //═══════════════════════════════════════════════════════════════════════════
  // FFT surface sampling on the CPU — the EXACT rendered water, for buoyancy.
  //═══════════════════════════════════════════════════════════════════════════
  //Both readback mechanisms (the scalable local height field and the per-frame
  //submersion probe) live in ARestlessOcean.Passes.HeightReadbackPass — read its
  //header for the async-readback rationale and the triple-buffering. It also
  //installs the public ARestlessOcean.sampleWater* / requestFFTSnapshot API.
  if(ARestlessOcean.Passes && ARestlessOcean.Passes.HeightReadbackPass){
    this.heightReadbackPass = new ARestlessOcean.Passes.HeightReadbackPass(this);
    this.heightReadbackPass.init();
    this.heightReadbackPass.installGlobalAPI();
    //Phase 8e: the waterline overlay, from the near plane (WaterlinePass; read its header).
    this.waterlinePass = null;
    if(ARestlessOcean.Passes.WaterlinePass){
      this.waterlinePass = new ARestlessOcean.Passes.WaterlinePass(this);
      this.waterlinePass.init(scene);
    }
    //Shore pass: crisp shadows of Liam and props on the water (HeroShadowPass; read its header).
    //Built in tick, once its file is here (see ARestlessOcean._ensurePass).
    this.heroShadowPass = null;
    //Back-compat aliases — both were OceanGrid methods in 0.2.0 and are called
    //by buoyant.js / the debug console through the grid.
    this.sampleFFTHeightAt = function(x, z){ return self.heightReadbackPass.sampleFFTHeightAt(x, z); };
    this.sampleWaterHeightFieldCached = function(x, z){ return self.heightReadbackPass.sampleWaterHeightFieldCached(x, z); };
  } else {
    this.heightReadbackPass = null;
    this.sampleFFTHeightAt = function(){ return null; };
    this.sampleWaterHeightFieldCached = function(){ return null; };
  }

  //Phase 8: getWaterStateAt, and the legacy height/flow globals rewired as shims
  //over it. After the readback pass and queryFlow, whose globals it replaces.
  if(ARestlessOcean.WaterState){ ARestlessOcean.WaterState.install(this); }

  //Phase 3b: shore reflection — a camera-following wave equation that carries
  //only the wave the shore sends back (ARestlessOcean.Passes.ShoreReflectionPass;
  //read its header). Enabled with the breakers: same terrain-provider rule.
  //PARKED behind ARestlessOcean.ShoreReflection.ENABLED (see that file).
  this.shoreReflectionEnabled = true;
  //Phase 4 flowing-water surface (creeks, rivers). Built lazily in tick once
  //a-faraway-land is present; see FlowSurfacePass.
  this.flowSurfaceEnabled = data.river_enabled !== false;
  this.flowSurfacePass = null;
  this.waterfallSheetPass = null;
  //The volumetric mist of the falls, riding the sheet's cascades (WaterfallMistPass).
  this.waterfallMistPass = null;
  //The splash bursts at the falls' landings, riding the same cascades (WaterfallSplashPass).
  this.waterfallSplashPass = null;
  //The billowy clouds drifting off the falls' feet, from the splash's landing lines (WaterfallCloudPass).
  this.waterfallCloudPass = null;
  //The falls' shadow: a sun-aligned opacity map of the sheets (WaterfallShadowPass).
  this.waterfallShadowPass = null;
  if(ARestlessOcean.Passes && ARestlessOcean.Passes.ShoreReflectionPass && ARestlessOcean.ShoreReflection.ENABLED){
    this.shoreReflectionPass = new ARestlessOcean.Passes.ShoreReflectionPass(this);
    this.shoreReflectionPass.init();
  } else {
    this.shoreReflectionPass = null;
  }
  //Phase 8b: dynamic waves, the rings and wakes objects put into the water
  //(ARestlessOcean.Passes.DynamicWavesPass; read its header).
  this.dynamicWavesEnabled = true;
  if(ARestlessOcean.Passes && ARestlessOcean.Passes.DynamicWavesPass && ARestlessOcean.DynamicWaves.ENABLED){
    this.dynamicWavesPass = new ARestlessOcean.Passes.DynamicWavesPass(this);
    this.dynamicWavesPass.init();
  } else {
    this.dynamicWavesPass = null;
  }

  //Build the horizon-skirt mesh and register it as another instance key so the
  //per-frame uniform loop pushes the same FFT-ocean updates into its (cloned)
  //uniforms object. ringIndex is pinned to 5 here and NOT touched in the
  //per-frame loop, so the skirt keeps its coarse cascade-displacement settings.
  //Called at construction when the sky was found in init, and again from tick
  //if a-starry-sky shows up late (see _discoverSkyDirector).
  this._createHorizonSkirt = function(){
    if(self.horizonSkirtMesh){ return; }
    const skirtMaterial = self.oceanMaterial.clone();
    //Same array deep-clone as the tile materials above.
    skirtMaterial.uniforms = ARestlessOcean.cloneUniforms(self.oceanMaterial.uniforms);
    self.packedMapsPass.attach(skirtMaterial.uniforms);
    skirtMaterial.depthTest = true;
    skirtMaterial.depthWrite = false;
    skirtMaterial.fog = true;
    //Rebuild the vertex shader with the $horizon_skirt template flag set so
    //the rim verts (well past camera.far) survive frustum clipping via the
    //in-shader Z clamp. See water-vertex.glsl tail. AP readiness is computed
    //live: on the late-discovery path this runs after the AP recompile has
    //already updated self.oceanMaterial, and the clone above picked that up.
    const skirtAtmReady = !!(self.atmosphericPerspectiveEnabled && self.atmosphereFunctionsGLSL);
    skirtMaterial.vertexShader = buildVertexShader(skirtAtmReady, true);
    //Pin a coarse ringIndex so the vertex shader skips the finer cascades
    //2-5 in its displacement sum. The skirt is meant to be flat-ish; we just
    //want the FFT fragment shader to read wave normals at the same XZ.
    skirtMaterial.uniforms.ringIndex.value = 5;
    skirtMaterial.uniforms.sizeOfOceanPatch.value = self.patchSize;

    //RingGeometry: flat ring at y=0 rotated from the default XY plane. Outer
    //radius capped at 1e7 m (10000 km) — the z-clamp keeps the rim fragments
    //alive past camera.far.
    const skirtGeometry = new THREE.RingGeometry(8.0, 1.0e7, 256, 1);
    skirtGeometry.rotateX(-Math.PI / 2);

    //InstancedMesh with a single identity instance — the FFT vertex shader
    //multiplies by `instanceMatrix`, so we need the attribute present even
    //though there is only one "instance" of the skirt.
    self.horizonSkirtMesh = new THREE.InstancedMesh(skirtGeometry, skirtMaterial, 1);
    self.horizonSkirtMesh.setMatrixAt(0, new THREE.Matrix4());
    self.horizonSkirtMesh.instanceMatrix.needsUpdate = true;
    self.horizonSkirtMesh.frustumCulled = false;
    self.horizonSkirtMesh.castShadow = false;
    self.horizonSkirtMesh.receiveShadow = false;
    self.horizonSkirtMesh.renderOrder = 1;
    //Horizon skirt is water-class geometry — move off the default layer so
    //the foam ortho camera does not capture it. See OCEAN_LAYER comment.
    self.horizonSkirtMesh.layers.set(ARestlessOcean.OCEAN_LAYER);
    scene.add(self.horizonSkirtMesh);

    const skirtKey = '__horizon_skirt__';
    oceanPatchGeometryInstances[skirtKey] = self.horizonSkirtMesh;
    oceanGridInstanceKeys.push(skirtKey);
  };
  if(this.atmosphericPerspectiveEnabled && this.skyDirector){
    this._createHorizonSkirt();
  }

  //The water uniforms written once per material rather than every frame: the
  //Jerlov body (preset wins over the explicit RGB vec3s when water_type is in
  //range 1..N; water_type == 0 falls through to the custom values), the
  //reflection knobs, and the FFT sizing. Every water material needs them, not
  //only the clipmap tiles: the template's defaults are a different water body,
  //and the flowing surface cloned those until browser round 7 (2026-09-15), so a
  //creek and the pond it ran into were two colours.
  function applyStaticWaterUniforms(uniformsRef){
    uniformsRef.foamScrollVelocity.value.set(self.foamScrollVelocityVec[0], self.foamScrollVelocityVec[1]);
    const jerlovPreset = ARestlessOcean.JERLOV_PRESETS[self.data.water_type | 0];
    if(jerlovPreset){
      uniformsRef.waterAbsorption.value.copy(jerlovPreset.absorption);
      uniformsRef.waterScattering.value.copy(jerlovPreset.scattering);
    } else {
      uniformsRef.waterAbsorption.value.copy(self.data.water_absorption);
      uniformsRef.waterScattering.value.copy(self.data.water_scattering);
    }
    uniformsRef.reflectionScale.value = self.reflectionScale;
    uniformsRef.reflectionDistanceFalloff.value = self.reflectionDistanceFalloff;
    uniformsRef.fresnelDistanceRoughness.value = self.fresnelDistanceRoughness;
    uniformsRef.patchDataSize.value = self.data.patch_data_size;
    uniformsRef.chop.value = self.data.chop;
  }

  //Phase 4: a material for the flowing-water surface. A clone of the water
  //material (so it inherits lights, atmosphere, refraction, SSR and underwater)
  //built with the $flowing_water variant — a flag permutation, never a fork.
  this.createFlowingWaterMaterial = function(){
    const mat = self.oceanMaterial.clone();
    mat.uniforms = ARestlessOcean.cloneUniforms(self.oceanMaterial.uniforms);
    self.packedMapsPass.attach(mat.uniforms);
    applyStaticWaterUniforms(mat.uniforms);
    const atmReady = !!(self.atmosphericPerspectiveEnabled && self.atmosphereFunctionsGLSL);
    mat.vertexShader = buildVertexShader(atmReady, false, true);
    mat.fragmentShader = buildFragmentShader(atmReady, self.atmosphereFunctionsGLSL, true);
    mat.fog = true;
    //The flowing variant's own foam + flow target (FlowFoamPass).
    mat.uniforms.flowFoamMap = {value: null};
    mat.uniforms.flowFoamWindow = {value: new THREE.Vector3(0, 0, 0)};
    //Step 4: ripple profile buffer (FlowSurfacePass) and its live slope knob.
    mat.uniforms.flowWaveProfile = {value: null};
    mat.uniforms.flowRippleScale = {value: 1.0};
    mat.uniforms.flowRingHole = {value: new THREE.Vector3(0, 0, 0)};
    //Phase 6: the waterfall corridors this surface steps aside in (WaterfallSheetPass).
    const nCorr = ARestlessOcean.Passes && ARestlessOcean.Passes.WaterfallSheetPass
      ? ARestlessOcean.Passes.WaterfallSheetPass.MAX_CORRIDORS : 48;
    mat.uniforms.fallCorridorA = {value: Array.from({length: nCorr}, function(){ return new THREE.Vector4(); })};
    mat.uniforms.fallCorridorB = {value: Array.from({length: nCorr}, function(){ return new THREE.Vector4(); })};
    mat.uniforms.fallCorridorCount = {value: 0};
    return mat;
  };
  //Register a water mesh built outside this constructor into the per-frame
  //uniform stream, the underwater side flip, the offscreen-pass hiding and the
  //atmosphere recompile — everything the clipmap rings get. A mesh flagged
  //userData.flowingWater is recompiled with the flowing variant.
  //The sky's clouds on the water. Needs both halves the sky publishes: the uniforms and the
  //chunk the shader #includes (an #include of a missing chunk throws at compile). Rebuilds
  //every water fragment shader with whatever atmosphere state it has now; the AP recompile
  //below, if it has yet to run, builds through the same buildFragmentShader and keeps it.
  this._adoptWorldLighting = function(){
    if(typeof StarrySky === 'undefined' || !StarrySky.worldLighting || !StarrySky.worldLighting.uniforms) return false;
    if(typeof THREE.ShaderChunk.starry_world_lighting_pars !== 'string') return false;
    self.worldLighting = StarrySky.worldLighting;
    const atmOn = !!(self.atmosphericPerspectiveEnabled && self.atmosphereFunctionsGLSL);
    const seaFrag = buildFragmentShader(atmOn, self.atmosphereFunctionsGLSL);
    let flowFrag = null;
    for(let j = 0; j < oceanGridInstanceKeys.length; ++j){
      const mesh = oceanPatchGeometryInstances[oceanGridInstanceKeys[j]];
      if(mesh.userData.flowingWater){
        flowFrag = flowFrag || buildFragmentShader(atmOn, self.atmosphereFunctionsGLSL, true);
        mesh.material.fragmentShader = flowFrag;
      }
      else{
        mesh.material.fragmentShader = seaFrag;
      }
      mesh.material.needsUpdate = true;
    }
    self.oceanMaterial.fragmentShader = seaFrag;
    self.oceanMaterial.needsUpdate = true;
    //...and the underwater shafts, which go out under a cloud shadow too.
    if(self.underwaterVolumePass) self.underwaterVolumePass.adoptWorldLighting(self.worldLighting);
    return true;
  };

  this.registerOceanMesh = function(key, mesh){
    if(oceanPatchGeometryInstances[key]) return;
    oceanPatchGeometryInstances[key] = mesh;
    oceanGridInstanceKeys.push(key);
  };
  this.unregisterOceanMesh = function(key){
    const i = oceanGridInstanceKeys.indexOf(key);
    if(i >= 0) oceanGridInstanceKeys.splice(i, 1);
    delete oceanPatchGeometryInstances[key];
  };

  //Iterate every ocean surface mesh — all clipmap ring InstancedMeshes plus
  //the horizon skirt. The one sanctioned way for anything outside this
  //constructor to reach the water materials, so the instance map and key list
  //stay closure-private. Used by the debug setters today; the passes
  //WATER-TYPES.md adds next get it for free.
  this.forEachOceanMesh = function(cb){
    for(let i = 0, numKeys = oceanGridInstanceKeys.length; i < numKeys; ++i){
      cb(oceanPatchGeometryInstances[oceanGridInstanceKeys[i]], oceanGridInstanceKeys[i]);
    }
  };

  //The texture that holds a light's shadow depth in .r. Three r182+ (A-Frame 1.8) keeps it in
  //map.depthTexture; map.texture is then 8-bit 1 - depth. Two exceptions read map.texture: VSM,
  //whose blur puts the mean depth there and overwrites depthTexture, and older versions of three,
  //which have no depthTexture here.
  this._sunShadowTexture = function(light){
    const map = light.shadow.map;
    if(self.renderer.shadowMap.type === THREE.VSMShadowMap) return map.texture;
    return map.depthTexture || map.texture;
  };

  //Under PCF that depth texture has a compare function, so it can only be read through a
  //sampler2DShadow; the other modes need a plain sampler2D. SUN_SHADOW_COMPARE picks the
  //declaration in every shader that receives the sun shadow. three's own SHADOWMAP_TYPE_PCF
  //will not do: our materials have lights: false, so three does not recompile them when a
  //shadow light arrives after the first compile. Before the map exists we go by the renderer's
  //mode, which saves compiling the water twice.
  //The texture is set here too, so that it always matches the sampler: WebGL drops the whole
  //draw when it does not. With no map a sampler2DShadow gets our own 1x1 depth texture,
  //because three never uploads the one it substitutes for null. (sunShadowEnabled is 0 then.)
  let noSunShadowTexture = null;
  function setSunShadowSampler(material, texture, compare){
    if(!material) return;
    material.uniforms.sunShadowMap.value = texture;
    if((material.defines.SUN_SHADOW_COMPARE !== undefined) === compare) return;
    if(compare) material.defines.SUN_SHADOW_COMPARE = '';
    else delete material.defines.SUN_SHADOW_COMPARE;
    material.needsUpdate = true;
  }
  this._syncSunShadowSampler = function(){
    const light = self.directionalLights[0];
    const type = self.renderer.shadowMap.type;
    let texture = null, compare = type !== THREE.BasicShadowMap && type !== THREE.VSMShadowMap;
    if(light && light.castShadow && light.shadow && light.shadow.map){
      texture = self._sunShadowTexture(light);
      compare = !!texture.compareFunction;
    }
    else if(compare){
      if(!noSunShadowTexture){
        noSunShadowTexture = new THREE.DepthTexture(1, 1);
        noSunShadowTexture.compareFunction = THREE.LessEqualCompare;
        noSunShadowTexture.needsUpdate = true;
      }
      texture = noSunShadowTexture;
    }
    self.forEachOceanMesh(function(mesh){ setSunShadowSampler(mesh.material, texture, compare); });
    [self.waterfallSheetPass, self.waterfallMistPass, self.waterfallSplashPass,
      self.waterfallCloudPass, self.oceanSplash].forEach(function(owner){
      if(!owner) return;
      setSunShadowSampler(owner.material, texture, compare);
      setSunShadowSampler(owner.mistMaterial, texture, compare);
    });
  };

  //Diagnostic toggles — flip the scene-wide sun shadow or the ocean-only
  //CSM on/off across every water tile so we can isolate which one is
  //producing a given visible shadow. Call as setSunShadowEnabled(0) etc.
  //from the browser console.
  //Override flags so the per-frame tick can't trample the console toggle.
  //null = follow the normal per-frame logic (sun-below-horizon etc).
  //true/false = force the uniform to that state every frame.
  this._sunShadowOverride = null;
  this._oceanShadowOverride = null;
  //Additive offset on top of mainLight.shadow.bias when pushed to the water
  //shader. Sourced from the HTML attribute `sun_shadow_bias` (default
  //-0.0012, see ocean-state.js for full rationale). Positive → more
  //shadowed; negative → less shadowed. Use setSunShadowBias(x) from the
  //console for live tuning.
  this._sunShadowBiasOffset = (data && typeof data.sun_shadow_bias === 'number')
    ? data.sun_shadow_bias : -0.0012;
  //Toggle THREE.CameraHelper wireframes for every shadow camera in play so
  //you can SEE the frustums in 3D — way more useful than reading dimensions
  //out of a dump. White = scene sun shadow (Three.js DirectionalLight), and
  //C0..C3 (ocean CSM) get red/orange/yellow/green for fine→coarse. Helpers
  //are added directly to the scene; update() is called per-frame from tick.
  //Call as setShadowHelpers(1) / setShadowHelpers(0).
  this._shadowHelpers = null;

  //Live-tuning setters + the window.* console surface. Installed from
  //ocean-system/passes/ocean-debug-controls.js; the whole console block is
  //stripped from the dist builds by make-combined.py's DEBUG markers.
  if(typeof ARestlessOcean.installOceanDebugControls === 'function'){
    ARestlessOcean.installOceanDebugControls(this);
  }

  const oceanPatchTranslationMatrices = [];
  for(let i = 0, numOceanPatches = self.oceanPatches.length; i < numOceanPatches; ++i){
    oceanPatchTranslationMatrices.push(new THREE.Matrix4());
  }
  //Snapped camera offset (reused each frame, avoids allocation)
  const ringSnapX = new Float64Array(1);
  const ringSnapZ = new Float64Array(1);
  const directionalLightDirection = new THREE.Vector3();

  //── Underwater state ───────────────────────────────────────────────────
  //Tracks whether the camera was submerged last frame so the ocean side-flip
  //only fires on the actual transition.
  this._wasUnderwater = false;
  //The eye's medium, filled each tick by the submersion probe (see getCameraWaterState).
  this._cameraWaterState = {
    valid: false, overDry: true, submersion: 1.0e6, surfaceY: 0.0,
    factor: 0.0, underwater: false, band: false, straddle: false,
    x: 0.0, y: 0.0, z: 0.0, flips: 0, frame: 0
  };
  this._wasWaterlineBand = false;   //Phase 8e: near plane within the waterline band

  //Flip the ocean + horizon skirt to render their underside (the "ceiling")
  //when the camera is below the surface. water-shader.glsl switches to its
  //computeUnderwaterCeiling appearance under the same underwaterFactor > 0.5
  //gate, so the geometry that draws and the shading model stay in lockstep.
  //
  //The sky/fog swaps this once owned (global FogExp2, background, dome hiding)
  //now live in tick(): a scene.fog mode-swap into A-Starry-Sky's reserved
  //underwater-fog branch, plus the sky-dome hide + murk background. This
  //function only owns the discrete per-transition material.side flip.
  //BackSide submerged, FrontSide above (the cheap default). The water shader picks top or
  //ceiling from gl_FrontFacing (Phase 8e), which equals this.
  //⚠ NOT DoubleSide near the surface. Phase 8e tried it for a 30 cm band so a straddling or
  //lagging frame could never cull the side in view, and it made things worse (Dante's browser
  //check + headless, 2026-09-27): the far side of every folded chop crest drew through as the
  //wrong side (bright blobs from below, dark specks and lines from above), and a ceiling shown
  //while the frame was still above-water sampled a black mirror (the mirror pass needs the
  //curtain and a-land's ocean fog, both underwater-only). The straddle is WaterlinePass's job.
  this._applyUnderwaterSceneState = function(under){
    const side = under ? THREE.BackSide : THREE.FrontSide;
    for(let i = 0, n = oceanGridInstanceKeys.length; i < n; ++i){
      const oceanMesh = oceanPatchGeometryInstances[oceanGridInstanceKeys[i]];
      if(oceanMesh && oceanMesh.material){
        oceanMesh.material.side = side;
      }
    }
  };

  //── Phase 8e: after the frame (the ocean-state system's tock) ─────────────
  //While the lens straddles the surface with the eye UNDER, the sliver of view above
  //the waterline starts in air. Draw it for real, onto the canvas, over A-Frame's frame:
  //clear depth, let WaterlinePass write depth 0 over the water side, and render the scene
  //once more in the above-water state, so the depth test keeps it to the air side. Then
  //the waterline overlay (meniscus; murk when the eye is above). The canvas gives it the
  //same tone mapping and output as any above-water frame. Off: waterlineAirPass = false
  //(the overlay's transmission stand-in then covers the sliver).
  this.waterlineAirPass = true;
  //Debug A/B: 'water' or 'air' redraws the WHOLE frame through that pass (no mask), so it
  //can be compared against the native frame from the same pose. null = normal.
  this.waterlineDebugForce = null;
  this.tock = function(){
    const wp = self.waterlinePass;
    if(self.waterlineDebugForce && self.renderer && self.scene && self.camera){
      const r0 = self.renderer, a0 = r0.autoClear, t0 = r0.getRenderTarget();
      r0.autoClear = false; r0.setRenderTarget(null);
      try {
        r0.clearDepth();
        if(self.waterlineDebugForce === 'water') self._renderWaterlineWaterView();
        else self._renderWaterlineAirView();
      } finally { r0.autoClear = a0; r0.setRenderTarget(t0); }
      return;
    }
    if(!wp || !wp.active || !self.renderer || !self.scene || !self.camera) return;
    const r = self.renderer;
    if(r.xr && r.xr.isPresenting) return;
    const prevAuto = r.autoClear;
    const prevRT = r.getRenderTarget();
    //Reuse the frame's shadow maps: re-rendering them for the pass cost a second shadow
    //render and lost Liam's shadow on the ground in it.
    const prevShadowAuto = r.shadowMap ? r.shadowMap.autoUpdate : true;
    if(r.shadowMap) r.shadowMap.autoUpdate = false;
    r.autoClear = false;
    r.setRenderTarget(null);
    try {
      if(wp.airPassActive || wp.waterPassActive){
        r.clearDepth();
        wp.renderMask(r, self.camera);
        if(wp.airPassActive) self._renderWaterlineAirView();
        else self._renderWaterlineWaterView();
      }
      //Both views are on the canvas now: the meniscus bends them from a copy.
      wp.captureCanvas(r);
      wp.renderOverlay(r, self.camera);
    } finally {
      r.autoClear = prevAuto;
      if(r.shadowMap) r.shadowMap.autoUpdate = prevShadowAuto;
      r.setRenderTarget(prevRT);
    }
  };

  //The scene in the ABOVE-water state (what ReflectionPass.renderAboveWaterTransmission
  //swaps, plus the ocean itself, FrontSide), onto whatever is bound, then everything back.
  //⚠ Materials drawn with depthTest off (a-starry-sky's dome, sun, moon) would paint over
  //the water side, so depth testing is forced on for the pass.
  this._renderWaterlineAirView = function(){
    const scene = self.scene;
    const rends = self.skyDirector && self.skyDirector.renderers;
    const skyMesh = rends && rends.atmosphereRenderer && rends.atmosphereRenderer.skyMesh;
    const sunMesh = rends && rends.sunRenderer && rends.sunRenderer.sunMesh;
    const moonMesh = rends && rends.moonRenderer && rends.moonRenderer.moonMesh;
    const vis = [skyMesh, sunMesh, moonMesh].map(function(m){ return m ? m.visible : false; });
    [skyMesh, sunMesh, moonMesh].forEach(function(m){ if(m) m.visible = true; });
    //The dome is kept off the main camera's layer 0 underwater (see the dome block in tick).
    const skyLayerMask = skyMesh ? skyMesh.layers.mask : 0;
    if(skyMesh) skyMesh.layers.enable(0);
    const curtain = self.underwaterCurtainMesh;
    const curtainVis = curtain ? curtain.visible : false;
    if(curtain) curtain.visible = false;
    const prevFog = scene.fog;
    if(self._capturedSkyFog !== undefined) scene.fog = self._capturedSkyFog;
    const landMat = (typeof ALand !== 'undefined' && ALand.runtime && ALand.runtime.TerrainMaterial)
      ? ALand.runtime.TerrainMaterial : null;
    let prevLandOceanFog = false;
    if(landMat && landMat.setOceanFogEnabled) prevLandOceanFog = landMat.setOceanFogEnabled(false);
    const prevBackground = scene.background;
    scene.background = null;              //no clear, no background quad over the water side
    self._applyUnderwaterSceneState(false);
    const forced = self._wlForcedDepth || (self._wlForcedDepth = []);
    forced.length = 0;
    scene.traverseVisible(function(o){
      const m = o.material;
      if(!m) return;
      const list = Array.isArray(m) ? m : [m];
      for(let i = 0; i < list.length; ++i){
        if(list[i] && list[i].depthTest === false){ list[i].depthTest = true; forced.push(list[i]); }
      }
    });
    try {
      self.renderer.render(scene, self.camera);
    } finally {
      for(let i = 0; i < forced.length; ++i) forced[i].depthTest = false;
      self._applyUnderwaterSceneState(self._wasUnderwater);
      scene.background = prevBackground;
      if(landMat && landMat.setOceanFogEnabled) landMat.setOceanFogEnabled(prevLandOceanFog);
      scene.fog = prevFog;
      if(curtain) curtain.visible = curtainVis;
      [skyMesh, sunMesh, moonMesh].forEach(function(m, i){ if(m) m.visible = vis[i]; });
      if(skyMesh) skyMesh.layers.mask = skyLayerMask;
    }
  };

  //The scene in the UNDERWATER state, for the eye-ABOVE side of the waterline: the ocean
  //fog (its values are kept current in the waterline band), a-land's ocean fog, the curtain,
  //the water drawn from below; sky dome, sun, moon and spray hidden. Everything back after.
  this.waterlineWaterPass = true;
  this._renderWaterlineWaterView = function(){
    const scene = self.scene;
    const rends = self.skyDirector && self.skyDirector.renderers;
    const skyMesh = rends && rends.atmosphereRenderer && rends.atmosphereRenderer.skyMesh;
    const sunMesh = rends && rends.sunRenderer && rends.sunRenderer.sunMesh;
    const moonMesh = rends && rends.moonRenderer && rends.moonRenderer.moonMesh;
    const splashMesh = self.oceanSplash ? self.oceanSplash.mesh : null;
    const mistMesh = self.waterfallMistPass ? self.waterfallMistPass.mesh : null;
    const fallSplashMesh = self.waterfallSplashPass ? self.waterfallSplashPass.mesh : null;
    const fallCloudMesh = self.waterfallCloudPass ? self.waterfallCloudPass.mesh : null;
    const hide = [skyMesh, sunMesh, moonMesh, splashMesh, mistMesh, fallSplashMesh, fallCloudMesh];
    const vis = hide.map(function(m){ return m ? m.visible : false; });
    hide.forEach(function(m){ if(m) m.visible = false; });
    const curtain = self.underwaterCurtainMesh;
    const curtainVis = curtain ? curtain.visible : false;
    if(curtain){
      curtain.visible = true;
      curtain.position.copy(self.globalCameraPosition);
      if(self._uwMurkCamDepthScratch){
        const cdm = self._uwMurkCamDepthScratch;
        curtain.material.color.setRGB(cdm.x, cdm.y, cdm.z);
      }
    }
    const prevFog = scene.fog;
    scene.fog = self._oceanFog;
    //These pixels' rays start in the water, but the eye is above it, and both fogs measure
    //from the eye: part of every ray read as air (lighter, greyer than the native frame the
    //moment the eye dips). For this pass, the fog surface sits just above the eye.
    const yBias = ARestlessOcean.Passes.UnderwaterFogChunk.SURFACE_Y_BIAS;
    const prevFogNear = self._oceanFog.near;
    const fogY = Math.max(-prevFogNear - yBias, self.globalCameraPosition.y + 0.02);
    self._oceanFog.near = -Math.max(fogY + yBias, 0.001);
    const landMat = (typeof ALand !== 'undefined' && ALand.runtime && ALand.runtime.TerrainMaterial)
      ? ALand.runtime.TerrainMaterial : null;
    let landOn = false;
    let prevLandY = null;
    if(landMat && landMat.setOceanFog && self._uwLandFogParams){
      prevLandY = self._uwLandFogParams.surfaceY;
      self._uwLandFogParams.surfaceY = Math.max(prevLandY, fogY);
      landOn = landMat.setOceanFog(self._uwLandFogParams);
    }
    const prevBackground = scene.background;
    scene.background = null;
    self._applyUnderwaterSceneState(true);
    //a-land's caustics follow the viewer's medium: under here, as in the native frame.
    const landCaustics = (landMat && landMat.setCaustics && self._landCausticParams
      && self._landCausticParams.viewerUnderwater === false) ? self._landCausticParams : null;
    if(landCaustics){ landCaustics.viewerUnderwater = true; landMat.setCaustics(landCaustics); }
    try {
      self.renderer.render(scene, self.camera);
    } finally {
      if(landCaustics){ landCaustics.viewerUnderwater = false; landMat.setCaustics(landCaustics); }
      //Back to the FRAME's side, not "above": restoring FrontSide unconditionally left an
      //eye-under frame drawing the wrong faces next frame (three rebuilds the program only
      //when the fog object changes, not when side does).
      self._applyUnderwaterSceneState(self._wasUnderwater);
      scene.background = prevBackground;
      if(landOn && !self._wasUnderwater) landMat.setOceanFog(null);
      if(prevLandY !== null) self._uwLandFogParams.surfaceY = prevLandY;
      self._oceanFog.near = prevFogNear;
      scene.fog = prevFog;
      if(curtain) curtain.visible = curtainVis;
      hide.forEach(function(m, i){ if(m) m.visible = vis[i]; });
    }
  };

  //Console: ARestlessOcean.debugWaterline() — the waterline's state this frame, for
  //catching a glitch in the act (which medium the frame is in, which pass drew the other
  //side, the surface the decision used, the exposure and fog the frame was lit with).
  ARestlessOcean.debugWaterline = function(){
    const wl = self._waterline || {}, wp = self.waterlinePass, r = self.renderer;
    return {
      eyeUnder: self._wasUnderwater, straddle: !!wl.straddle, band: !!wl.band,
      eyeSubmersion: wl.eyeSubmersion, surfaceY: wl.surfaceY,
      exactProbe: self.heightReadbackPass ? self.heightReadbackPass.exactCameraSurfaceY() : null,
      airPass: !!(wp && wp.airPassActive), waterPass: !!(wp && wp.waterPassActive),
      overlay: !!(wp && wp.active),
      fog: self.scene.fog === self._oceanFog ? 'ocean' : 'sky',
      exposure: r ? r.toneMappingExposure : null,
      lightVolume: self.underwaterVolumePass ? self.underwaterVolumePass.uniforms.uwVolOn.value : null
    };
  };

  //Phase 8e: the lowest and highest point of the camera's near plane, relative to the eye
  //(m, world Y), from its four corners. The waterline block decides the frame's medium on it.
  this._nearPlaneExtentY = function(camera){
    const out = self._nearExtent || (self._nearExtent = {top: 0.0, bottom: 0.0});
    const v = self._nearExtentV || (self._nearExtentV = new THREE.Vector3());
    out.top = 0.0; out.bottom = 0.0;
    if(!camera || !camera.projectionMatrixInverse) return out;
    camera.updateMatrixWorld();
    const eyeY = self.globalCameraPosition.y;
    let top = -Infinity, bottom = Infinity;
    for(let k = 0; k < 4; ++k){
      v.set((k & 1) ? 1.0 : -1.0, (k & 2) ? 1.0 : -1.0, -1.0)
        .applyMatrix4(camera.projectionMatrixInverse).applyMatrix4(camera.matrixWorld);
      const dy = v.y - eyeY;
      if(dy > top) top = dy;
      if(dy < bottom) bottom = dy;
    }
    if(isFinite(top)){ out.top = top; out.bottom = bottom; }
    return out;
  };







  //── The texture-unit gate ───────────────────────────────────────────────────
  //WebGL2 only guarantees MAX_TEXTURE_IMAGE_UNITS >= 16, and 16 is all Windows offers
  //(PackedMapsPass is how the water fits). A program that asks for
  //more than the device offers does not LINK, and three reports that once and
  //then goes quiet — so the ocean simply does not draw and nothing says why.
  //This counts the real number on the linked program and says so out loud.
  //
  //Counting `uniform sampler` lines in the GLSL is the wrong instrument: the
  //water shader is specialized by $flowing_water / $caustics_enabled / $foam_enabled
  //and $horizon_skirt, so the source count belongs to no program that actually runs.
  //getActiveUniform().size is per ELEMENT, so an array of samplers is counted
  //once per unit it really occupies, which is the whole point of Phase 10.
  //
  //Ported from A-Starry-Sky's SkyDirector.auditTextureUnitBudget (see that repo's
  //TEXTURE-ARRAYS.md). Must run AFTER the first render: three compiles lazily, so
  //renderer.info.programs is still empty at construction time.
  this.auditTextureUnitBudget = function(){
    const renderer = self.renderer;
    if(!renderer) return null;
    const gl = renderer.getContext();
    const textureUnitLimit = gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS);

    const samplerTypes = [gl.SAMPLER_2D, gl.SAMPLER_CUBE, gl.SAMPLER_3D, gl.SAMPLER_2D_ARRAY,
      gl.SAMPLER_2D_SHADOW, gl.SAMPLER_2D_ARRAY_SHADOW, gl.SAMPLER_CUBE_SHADOW,
      gl.INT_SAMPLER_2D, gl.INT_SAMPLER_3D, gl.INT_SAMPLER_CUBE, gl.INT_SAMPLER_2D_ARRAY,
      gl.UNSIGNED_INT_SAMPLER_2D, gl.UNSIGNED_INT_SAMPLER_3D, gl.UNSIGNED_INT_SAMPLER_CUBE,
      gl.UNSIGNED_INT_SAMPLER_2D_ARRAY];

    const countSamplers = function(program){
      let samplerCount = 0;
      const numberOfUniforms = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
      for(let i = 0; i < numberOfUniforms; ++i){
        const uniformInfo = gl.getActiveUniform(program, i);
        //An array of samplers occupies one unit per element.
        if(uniformInfo !== null && samplerTypes.indexOf(uniformInfo.type) !== -1){
          samplerCount += uniformInfo.size;
        }
      }
      return samplerCount;
    };

    const report = [];
    let worstCount = 0;
    const programs = renderer.info.programs || [];
    for(let i = 0, numberOfPrograms = programs.length; i < numberOfPrograms; ++i){
      const programInfo = programs[i];
      if(programInfo.program === undefined || programInfo.program === null) continue;
      const samplerCount = countSamplers(programInfo.program);
      worstCount = Math.max(worstCount, samplerCount);
      report.push({program: programInfo.name, samplers: samplerCount});
    }

    report.sort(function(a, b){ return b.samplers - a.samplers; });
    self.textureUnitAudit = {limit: textureUnitLimit, worstCount: worstCount, programs: report};

    if(worstCount > textureUnitLimit){
      console.error('[a-restless-ocean] a shader program needs ' + worstCount +
        ' texture units but this device only offers ' + textureUnitLimit +
        '. It will not link, and the water will not draw.', report);
    }

    return self.textureUnitAudit;
  };
  //Tick count at which the audit runs itself. The offscreen passes each compile
  //their own program on first use, so a couple of frames have to go by before
  //info.programs holds the whole set.
  this._textureUnitAuditTick = 0;

  this.tick = function(time){

    //Late sky discovery — a-starry-sky can initialize after this component
    //(DOM order, dynamic insertion). Init's one-shot lookup would then have
    //missed it and atmospheric perspective would silently never activate, so
    //keep retrying until found. Cheap while unfound (a global/DOM check);
    //free once found. The skirt is created on the same condition init uses;
    //the AP recompile further down picks both up once the LUTs arrive.
    if(self.atmosphericPerspectiveEnabled && !self.skyDirector){
      if(self._discoverSkyDirector()){
        self._createHorizonSkirt();
      }
    }
    if(!self.worldLighting){
      self._adoptWorldLighting();
    }

    //Late terrain discovery — same reasoning as sky discovery above.
    if(self._terrainProvider === 'a-faraway-land' && !self._landTerrainApi){
      self._discoverTerrainDirector();
    }

    //Terrain edits force the ortho + field refresh. Must run BEFORE the ortho
    //tick below, so the field re-fills against the fresh capture this frame.
    self._consumeTerrainEdits();

    //Hide splash particles for the whole offscreen-pass block below (refraction
    //G-buffer, reflection, foam/exclusion orthos, CSM, caustics). They are
    //re-shown at the very end of tick so they appear only in the main render.
    if(self.oceanSplash) self.oceanSplash.mesh.visible = false;
    //The waterfall mist likewise (shown again below, main render only).
    if(self.waterfallMistPass && self.waterfallMistPass.mesh) self.waterfallMistPass.mesh.visible = false;
    if(self.waterfallSplashPass && self.waterfallSplashPass.mesh) self.waterfallSplashPass.mesh.visible = false;
    if(self.waterfallCloudPass && self.waterfallCloudPass.mesh) self.waterfallCloudPass.mesh.visible = false;
    //The waterline overlay too (Phase 8e): main render only.
    if(self.waterlinePass) self.waterlinePass.setVisible(false);

    //Update directional lights list. Direct children of the scene win (where a-starry-sky puts its lights).
    if(self.directionalLights.length === 0){
      for(let i = 0, numItems = self.scene.children.length; i < numItems; ++i){
        let child = self.scene.children[i];
        if(child.type === 'DirectionalLight'){
          self.directionalLights.push(child);
        }
        //Standalone ambient source for the underwater inscatter term — used
        //only when there's no a-starry-sky skyDirector to supply the y-axis
        //hemispherical. First HemisphereLight found wins.
        else if(!self._fallbackHemiLight && child.type === 'HemisphereLight'){
          self._fallbackHemiLight = child;
        }
      }
    }

    //Standalone only: A-Frame nests <a-light> (and the default lights) inside entity groups, so search the
    //whole graph for whatever is still missing. Throttled, since a scene may never have one of the two;
    //this also picks up lights added later. A sky provider's lights are direct children, so never here.
    if(self._skyProvider === 'standalone' && (self.directionalLights.length === 0 || !self._fallbackHemiLight)){
      self._lightSearchCountdown = (self._lightSearchCountdown || 0) - 1;
      if(self._lightSearchCountdown <= 0){
        self._lightSearchCountdown = 30;
        self.scene.traverse(function(o){
          if(o.isDirectionalLight && self.directionalLights.length === 0) self.directionalLights.push(o);
          else if(o.isHemisphereLight && !self._fallbackHemiLight) self._fallbackHemiLight = o;
        });
      }
    }

    //Keep brightestDirectionalLight for backward compatibility
    if(this.brightestDirectionalLight === false && self.directionalLights.length > 0){
      self.brightestDirectionalLight = self.directionalLights[0];
    }

    //Copy the camera position in the world...
    if(self.camera !== self.parentComponent.el.sceneEl.camera){
      //Attach the scene camera if it does not exist yet
      self.camera = self.parentComponent.el.sceneEl.camera;
      //⚠ AND RE-ENABLE OUR LAYER ON IT. Ocean meshes live on OCEAN_LAYER and off
      //layer 0, so a camera that has not been told about that renders no water at
      //all. The constructor enables it on whatever camera existed then; A-Frame
      //swaps the scene camera on entering VR, on a <a-camera> being added late,
      //and on look-controls rebuilding the rig — every one of which landed here
      //with the new camera blind to the ocean.
      self.camera.layers.enable(ARestlessOcean.OCEAN_LAYER);
    }
    const sceneCamera = self.camera;
    sceneCamera.getWorldPosition(self.globalCameraPosition);

    //Ensure render targets match current drawing buffer size (A-Frame may resize after construction)
    //`refractionScale` renders the refraction G-buffer -- a full re-render of the scene minus
    //the ocean -- at a fraction of the drawing buffer. The water reads it through normalized
    //screen UVs, so any size works; what a smaller one costs is softer refraction and a softer
    //water/ground contact line.
    //  a number in (0, 1]  that fraction, exactly (1 = full resolution)
    //  unset (default)     auto: full resolution up to REFRACTION_AUTO_MAX_PIXELS, scaled down
    //                      past it, so 1080p is untouched and a 4K buffer lands near 0.54. On
    //                      sunken-shores at 4K the full-size pass cost ~17 ms of GPU, ~6 ms at 0.5.
    self.renderer.getDrawingBufferSize(rendererSize);
    let refrScale;
    if(self.refractionScale > 0 && self.refractionScale <= 1){
      refrScale = self.refractionScale;
    } else {
      const px = rendererSize.x * rendererSize.y;
      refrScale = px > ARestlessOcean.REFRACTION_AUTO_MAX_PIXELS
        ? Math.sqrt(ARestlessOcean.REFRACTION_AUTO_MAX_PIXELS / px) : 1;
    }
    const refrW = Math.max(1, Math.round(rendererSize.x * refrScale));
    const refrH = Math.max(1, Math.round(rendererSize.y * refrScale));
    if(self.refractionGBufferTarget &&
       (self.refractionGBufferTarget.width !== refrW || self.refractionGBufferTarget.height !== refrH)){
      self.refractionGBufferPass.resize(refrW, refrH);
      //setSize replaces the depth texture object, so refresh the alias.
      self.refractionGBufferTarget = self.refractionGBufferPass.target;
      if(self.reflectionPass) self.reflectionPass.resize(rendererSize.x, rendererSize.y);
    }

    //Update the state of our ocean grid
    self.time = time;

    //Compute a single snapped camera offset shared by all rings.
    //Snapping at ring 0's cell size prevents the mesh from sliding continuously over the
    //displacement field (which would make the wave texture and surface detail drift at
    //different apparent speeds as the camera moves). All rings use the same offset so
    //their shared boundaries stay perfectly aligned — using per-ring granularities would
    //cause gaps since ring k and ring k+1 would snap to different values.
    const snapCellSize = self.patchSize / self.numCells;
    ringSnapX[0] = Math.floor(self.globalCameraPosition.x / snapCellSize) * snapCellSize;
    ringSnapZ[0] = Math.floor(self.globalCameraPosition.z / snapCellSize) * snapCellSize;

    for(let i = 0, numOceanPatches = self.oceanPatches.length; i < numOceanPatches; ++i){
      const oceanPatch = self.oceanPatches[i];
      const xOffset = oceanPatch.initialPosition.x + ringSnapX[0];
      const yOffset = oceanPatch.initialPosition.y;
      const zOffset = oceanPatch.initialPosition.z + ringSnapZ[0];
      const translationMatrix = oceanPatchTranslationMatrices[i];
      translationMatrix.makeTranslation(xOffset, yOffset, zOffset);
      self.oceanPatches[i].instanceMeshRef.setMatrixAt(oceanPatch.instanceID, translationMatrix);
    }

    //Inform the system that we need to update all the instance matrices every frame
    for(let i = 0, numKeys = oceanGridInstanceKeys.length; i < numKeys; ++i){
      oceanPatchGeometryInstances[oceanGridInstanceKeys[i]].instanceMatrix.needsUpdate = true;
    }

    //Hide all of our ocean grid elements
    for(let i = 0, numKeys = oceanGridInstanceKeys.length; i < numKeys; ++i){
      oceanPatchGeometryInstances[oceanGridInstanceKeys[i]].visible = false;
    }

    //Render scene to the refraction G-buffer (3 MRT attachments: albedo,
    //world-normal, linear-depth). The ocean meshes are hidden above; the
    //underwater curtain is skipped inside the pass.
    if(self.refractionGBufferPass){
      self.refractionGBufferPass.tick({
        scene: scene,
        camera: sceneCamera,
        skipMesh: self.underwaterCurtainMesh
      });
    }
    //One face of the off-screen land cube, while a capture is in progress (and nothing
    //otherwise). Still inside the hidden-ocean bracket, so the water never reflects itself.
    //Pointless underwater (the SSR does not run there), so skipped on last frame's state.
    if(self.landReflectionPass && !self._wasUnderwater){
      self.landReflectionPass.tick({
        scene: scene,
        camera: sceneCamera,
        time: time,
        skipMesh: self.underwaterCurtainMesh
      });
    }

    //Underwater planar reflection — rendered from the mirror camera while the
    //ocean grid is still hidden (so water is never in its own reflection) and
    //materials are restored to their lit originals. Gated on last frame's
    //submersion state — the probe runs later in tick, and one frame of lag on
    //the in/out transition is invisible. Pure overhead above water, so skip.
    if(self._wasUnderwater && self.reflectionPass){
      self.reflectionPass.tick({scene: scene, camera: sceneCamera});
      self._reflectionPairDrawn = true;
    }


    //Foam + boat-hull exclusion ortho atlases. Snap-gated inside the pass, so
    //pure camera rotation costs nothing. Runs while the ocean meshes are still
    //hidden (they are shown again just below).
    if(self.terrainOrthoPass){
      self.terrainOrthoPass.tick({
        scene: scene,
        cameraX: self.globalCameraPosition.x,
        cameraZ: self.globalCameraPosition.z,
        heightOffset: self.waterLevelAt(self.globalCameraPosition.x, self.globalCameraPosition.z),
        onFoamRendered: function(rt, snapX, snapZ, halfWidth){
          if(self.oceanSplash){
            self.oceanSplash.requestTerrainReadback(rt, snapX, snapZ, halfWidth);
          }
        }
      });
      //foamRenderMap / exclusionMap always point at their (persistent) textures,
      //whether or not the pass re-rendered this frame. The water itself reads neither:
      //it samples terrainOrthoMap, the pass's packed copy of both (PackedMapsPass binds it;
      //see TerrainOrthoPass's header).
      this.foamRenderMap = self.terrainOrthoPass.foamRenderTarget.texture;
      this.exclusionMap = self.terrainOrthoPass.exclusionRenderTarget.texture;
    }

    //Re-assert the analytic twin's level provider (a wind change rebuilds the
    //wave field and would otherwise drop it). Identity check, so it is free.
    self._syncWaveFieldSeam();

    //Refresh the water field. Cheap: each cascade re-fills only when its own
    //snapped centre moves, so the coarse rings are nearly always skipped. Runs
    //after the terrain ortho above because the standalone fill reads its output.
    if(self.waterFieldPass && self.terrainOrthoPass){
      self.waterFieldPass.tick({
        cameraX: self.globalCameraPosition.x,
        cameraZ: self.globalCameraPosition.z,
        seaLevel: self.heightOffset,
        waterType: self.data.water_type | 0,
        foamMap: self.terrainOrthoPass.foamRenderTarget.texture,
        foamCameraXZ: self.terrainOrthoPass.foamCameraXZ,
        foamHalfWidth: ARestlessOcean.Passes.TerrainOrthoPass.FOAM_ORTHO_HALF_WIDTH
      });
      //The swell arrival field reads the cascades just refilled. Idle unless they (or the sea
      //state) changed; a solve then runs over the next frames and swaps in when done.
      if(self.swellArrivalPass){
        self.swellArrivalPass.tick({params: self.shoreBreakerParams(), seaLevel: self.heightOffset});
      }
      //Publish the same field to a sibling terrain, by reference. It is how the
      //underwater mirror pass cuts above-water ground out of its render: a-land
      //carries no clipping chunks, so renderer.clippingPlanes never reached it,
      //and a single clip PLANE would be the wrong shape anyway once a lake sits
      //above an ocean. The clip itself stays disarmed until reflection-pass.js
      //brackets its mirror render with setWaterClipEnabled — binding the field
      //is not the same as switching it on, and the ordinary view must never be
      //clipped. One call per frame for every patch at once.
      if(self._terrainProvider === 'a-faraway-land'
         && typeof ALand !== 'undefined' && ALand.runtime && ALand.runtime.TerrainMaterial
         && ALand.runtime.TerrainMaterial.setWaterField
         && self.waterFieldPass.cascades.length === 3){
        const wfc = self.waterFieldPass.cascades;
        ALand.runtime.TerrainMaterial.setWaterField({
          cascades: [wfc[0].target.textures[0],
                     wfc[1].target.textures[0],
                     wfc[2].target.textures[0]],
          centers: [{x: wfc[0].centerX || 0, y: wfc[0].centerZ || 0},
                    {x: wfc[1].centerX || 0, y: wfc[1].centerZ || 0},
                    {x: wfc[2].centerX || 0, y: wfc[2].centerZ || 0}],
          halfWidths: [wfc[0].halfWidth, wfc[1].halfWidth, wfc[2].halfWidth]
        });
      }
    }

    //Phase 4: the flowing-water surface. a-faraway-land only (WATER-TYPES.md
    //decision 4: rivers need the hydrology bake), built the frame the director
    //appears, like the tile decode. Before the uniform loop, which reads its window.
    if(!self.flowSurfacePass && self.flowSurfaceEnabled && self._terrainProvider === 'a-faraway-land'
       && self._landDirector && self.waterFieldPass && ARestlessOcean.Passes.FlowSurfacePass){
      self.flowSurfacePass = new ARestlessOcean.Passes.FlowSurfacePass(self);
      self.flowSurfacePass.init(scene);
    }
    if(self.flowSurfacePass){
      self.flowSurfacePass.tick({
        timeMs: time,
        cameraX: self.globalCameraPosition.x,
        cameraZ: self.globalCameraPosition.z,
        heightOffset: self.heightOffset,
        enabled: self.flowSurfaceEnabled
      });
    }
    //Shore pass: river plumes into the sea (MouthPlumePass; read its header). Only where
    //there are rivers, i.e. with a-land's flowing water.
    if(!self.mouthPlumePass && self.flowSurfacePass && ARestlessOcean._ensurePass('MouthPlumePass', 'mouth-plume-pass.js')){
      self.mouthPlumePass = new ARestlessOcean.Passes.MouthPlumePass(self);
    }
    if(self.mouthPlumePass && self.waterFieldPass && self.waterFieldPass.cascades.length === 3){
      self.mouthPlumePass.tick({
        timeMs: time,
        cameraX: self.globalCameraPosition.x,
        cameraZ: self.globalCameraPosition.z,
        fieldCascade: self.waterFieldPass.cascades[0],
        riverFoam: self.flowSurfacePass ? self.flowSurfacePass.foamPass : null
      });
    }
    //9c first cut: the live surf for a-land's wet ground (SwashSurfacePass; read its header).
    //Only with an a-land that has the socket.
    if(!self.swashSurfacePass && typeof ALand !== 'undefined' && ALand.runtime && ALand.runtime.TerrainMaterial
       && ALand.runtime.TerrainMaterial.setSwashSurface
       && ARestlessOcean._ensurePass('SwashSurfacePass', 'swash-surface-pass.js')){
      self.swashSurfacePass = new ARestlessOcean.Passes.SwashSurfacePass(self);
    }
    if(self.swashSurfacePass){
      self.swashSurfacePass.tick({
        timeMs: time,
        cameraX: self.globalCameraPosition.x,
        cameraZ: self.globalCameraPosition.z
      });
    }
    //Phase 6: the waterfall sheets. They alias the flowing material's uniforms, so they
    //are built after it and ride its per-frame stream (WaterfallSheetPass header).
    if(!self.waterfallSheetPass && self.flowSurfacePass && ARestlessOcean.Passes.WaterfallSheetPass
       && ARestlessOcean.WaterfallNappe && ARestlessOcean.Materials.Ocean.waterfallSheetMaterial){
      self.waterfallSheetPass = new ARestlessOcean.Passes.WaterfallSheetPass(self);
      self.waterfallSheetPass.init(scene);
    }
    if(self.waterfallSheetPass){
      self.waterfallSheetPass.tick({
        timeMs: time,
        enabled: self.flowSurfaceEnabled && self.flowSurfacePass.enabled
      });
      //The falls' shadow map, from this frame's sheet (before anything samples it).
      if(!self.waterfallShadowPass && ARestlessOcean.Passes.WaterfallShadowPass){
        self.waterfallShadowPass = new ARestlessOcean.Passes.WaterfallShadowPass(self, self.waterfallSheetPass);
      }
      if(self.waterfallShadowPass){
        const fm = self.flowSurfacePass && self.flowSurfacePass.material;
        self.waterfallShadowPass.tick({lightDirection: fm && fm.uniforms.brightestDirectionalLightDirection ? fm.uniforms.brightestDirectionalLightDirection.value : null});
      }
      //The mist rides the sheet's cascades, so it follows the sheet's pass.
      if(!self.waterfallMistPass && ARestlessOcean.Passes.WaterfallMistPass && ARestlessOcean.WaterfallMistHull
         && ARestlessOcean.Materials.Ocean.waterfallMistMaterial){
        self.waterfallMistPass = new ARestlessOcean.Passes.WaterfallMistPass(self, self.waterfallSheetPass);
        self.waterfallMistPass.init(scene);
      }
      if(self.waterfallMistPass){
        self.waterfallMistPass.tick({enabled: self.flowSurfaceEnabled && self.flowSurfacePass.enabled});
      }
      //The splash bursts at the landings likewise (they share the mist's aliased uniforms).
      if(!self.waterfallSplashPass && ARestlessOcean.Passes.WaterfallSplashPass && ARestlessOcean.Passes.WaterfallMistPass
         && ARestlessOcean.WaterfallSplashHull && ARestlessOcean.Materials.Ocean.waterfallSplashMaterial){
        self.waterfallSplashPass = new ARestlessOcean.Passes.WaterfallSplashPass(self, self.waterfallSheetPass);
        self.waterfallSplashPass.init(scene);
      }
      if(self.waterfallSplashPass){
        self.waterfallSplashPass.tick({enabled: self.flowSurfaceEnabled && self.flowSurfacePass.enabled, timeMs: time});
      }
      //The clouds drift off the splash's landing lines, so they follow the splash's pass.
      if(!self.waterfallCloudPass && self.waterfallSplashPass && ARestlessOcean.Passes.WaterfallCloudPass && ARestlessOcean.WaterfallCloudPuffs
         && ARestlessOcean.WaterfallCloudNoise && ARestlessOcean.Materials.Ocean.waterfallCloudMaterial && ARestlessOcean.Materials.Ocean.waterfallCloudNoiseMaterial){
        self.waterfallCloudPass = new ARestlessOcean.Passes.WaterfallCloudPass(self, self.waterfallSheetPass, self.waterfallSplashPass);
        self.waterfallCloudPass.init(scene);
      }
      if(self.waterfallCloudPass){
        self.waterfallCloudPass.tick({enabled: self.flowSurfaceEnabled && self.flowSurfacePass.enabled, timeMs: time});
      }
    }

    //Show all of our ocean grid elements again
    for(let i = 0, numKeys = oceanGridInstanceKeys.length; i < numKeys; ++i){
      //A mesh its owner switched off stays off (the flowing rings with the flowing
      //surface disabled drew every vertex until each fragment discarded).
      const shown = oceanPatchGeometryInstances[oceanGridInstanceKeys[i]];
      shown.visible = shown.userData.aroHidden !== true;
    }

    //Update each of our ocean grid height maps
    self.oceanHeightBandLibrary.tick(time);

    self.oceanHeightComposer.tick();

    //Phase 3b: step the shore reflection against this frame's cascades. After the
    //composer (the incident) and the water field (the medium); before the height
    //bake and the probe, which read its output.
    if(self.shoreReflectionPass){
      const breakerParams = self.shoreBreakerParams();
      self.shoreReflectionPass.tick({
        timeMs: time,
        cameraX: self.globalCameraPosition.x,
        cameraZ: self.globalCameraPosition.z,
        enabled: self.shoreReflectionEnabled,
        breakerParams: breakerParams,
        waveMaskParams: self.waveMaskParams(),
        depthCap: self._waterFieldDepthCap()
      });
    }
    //Phase 8b: step the dynamic waves. After the water field (its medium).
    if(self.dynamicWavesPass){
      self.dynamicWavesPass.tick({
        timeMs: time,
        cameraX: self.globalCameraPosition.x,
        cameraZ: self.globalCameraPosition.z,
        enabled: self.dynamicWavesEnabled,
        depthCap: self._waterFieldDepthCap()
      });
    }

    if(!self.heroShadowPass && ARestlessOcean._ensurePass('HeroShadowPass', 'hero-shadow-pass.js')){
      self.heroShadowPass = new ARestlessOcean.Passes.HeroShadowPass(self);
    }
    //Shore pass: the hero shadow map, from the main sun, before anything draws the water.
    //The light list above only takes DIRECT scene children; an A-Frame light entity nests its
    //light one level down, so look deeper once (and again if that light leaves the scene).
    if(self.heroShadowPass && self.directionalLights.length === 0
       && (!self._heroSunLight || !self._heroSunLight.parent)){
      self._heroSunLight = null;
      self.scene.traverse(function(o){ if(!self._heroSunLight && o.isDirectionalLight) self._heroSunLight = o; });
    }
    const heroSun = self.directionalLights.length > 0 ? self.directionalLights[0] : self._heroSunLight;
    if(self.heroShadowPass && heroSun){
      const sun = heroSun;
      sun.updateMatrixWorld();
      sun.target.updateMatrixWorld();
      const sunFrom = self._heroSunFrom || (self._heroSunFrom = new THREE.Vector3());
      const sunTo = self._heroSunTo || (self._heroSunTo = new THREE.Vector3());
      sun.getWorldPosition(sunFrom);
      sun.target.getWorldPosition(sunTo);
      const heroCam = self._heroCamPos || (self._heroCamPos = new THREE.Vector3());
      sceneCamera.getWorldPosition(heroCam);
      self.heroShadowPass.tick({
        scene: scene,
        cameraPosition: heroCam,
        sunDirection: sunTo.sub(sunFrom)
      });
    }

    //Refresh the local CPU height field for scalable exact buoyancy queries
    //(tiny GPU pass + async read; no-ops unless something asked for it).
    if(self.heightReadbackPass) self.heightReadbackPass.tick();

    //── Underwater submersion probe ────────────────────────────────────────
    //One 2-texel readback at the camera giving the wave-displaced water level —
    //the only way to drive the air/water swap without it popping under passing
    //crests. Async where supported; see HeightReadbackPass for why.
    let waterSurfaceY = self.heightReadbackPass
      ? self.heightReadbackPass.probeWaterSurfaceY()
      : self.waterLevelAt(self.globalCameraPosition.x, self.globalCameraPosition.z);
    //Phase 8e: the EXACT drawn surface at the camera once it has resolved. The probe above
    //sums cascades 0-1 and the breakers only, so near the surface it disagreed with the water
    //on screen by centimetres, and the whole frame flipped on the wrong side of it: the
    //surface culled as a ceiling over unfogged seabed while the camera sat 4 mm above the
    //water (headless 2026-09-27). The point probe evaluates every cascade, chop, breakers,
    //ripples and the bank sink, carried forward on its own rise.
    //Dry by the drawn water's own rule (surfaceDryAt): the camera is over ground the water
    //discards, so there is no water above or below it. The CPU answer below only knows
    //a-land's LOD-0 tile and says 'loading' wherever that tile is not in, and there the
    //exact probe read the NEAREST water's level, a creek or lake up the hill, over the eye:
    //the whole frame and the sound went underwater on dry land (Dante 2026-10-05).
    let exactDry = false;
    //For the flip log below: what each source said this tick.
    const coarseSurfaceY = waterSurfaceY;
    let exactSurfaceY = null;
    let surfaceSource = 'coarse';
    if(self.heightReadbackPass && self.heightReadbackPass.exactCameraSurfaceY){
      const exactY = self.heightReadbackPass.exactCameraSurfaceY();
      exactSurfaceY = exactY;
      if(exactY !== null && exactY <= 0.5 * ARestlessOcean.Passes.HeightReadbackPass.NO_WATER_Y){
        exactDry = true;
        surfaceSource = 'dry';
        //Measured nowhere near the water this offset was for.
        self._exactProbeOffset = undefined;
      } else if(exactY !== null){
        surfaceSource = 'exact';
        //Remember how far the coarse probe was from the exact one...
        self._exactProbeOffset = exactY - waterSurfaceY;
        self._exactProbeOffsetTime = time;
        waterSurfaceY = exactY;
      } else if(self._exactProbeOffset !== undefined && time - self._exactProbeOffsetTime < 2000.0){
        //...and when the exact read is late (Firefox's async readback lags; Dante's console
        //caught exactProbe null at the surface), keep that offset rather than dropping to the
        //coarse probe, which misses the short cascades by centimetres and flipped the frame.
        waterSurfaceY += self._exactProbeOffset;
        surfaceSource = 'coarse+carried offset';
      }
    }

    //Stash this frame's displaced surface height for next frame's reflection
    //mirror plane (the RT renders BEFORE this probe runs, so there's a
    //one-frame lag — same pattern as `_wasUnderwater`).
    self._lastWaterSurfaceY = waterSurfaceY;
    //No water column over the camera, no underwater. waterLevelAt answers sea
    //level wherever a-land says dry (getWaterAt cannot tell dry from loading),
    //so dropping below that level inside a painted-dry basin flipped the whole
    //underwater state machine: murk, fog, caustics, the flipped ocean, with no
    //water anywhere in sight (reported 2026-09-12). Only a KNOWN dry opts out.
    const cameraOverDry = exactDry || self.waterKnownDryAt(self.globalCameraPosition.x, self.globalCameraPosition.z);
    //Finite, not Infinity: cameraSubmersion is also uploaded as a uniform, and an
    //infinite float in the shader turns into NaN the moment it meets a zero.
    const cameraSubmersion = cameraOverDry ? 1.0e6 : self.globalCameraPosition.y - waterSurfaceY;
    //── Phase 8e: the waterline ──────────────────────────────────────────────
    //The frame flips at the EYE, against the exact drawn surface (above), so the native path
    //(murk, fog, Snell's window, a-land's underwater light) always owns the medium the eye is
    //in. While the surface crosses the near plane, WaterlinePass covers the sliver of the view
    //on the other side of the line: murk below it with the eye above, the air view above it
    //with the eye below. Within WATERLINE_BAND of the near plane the murk is kept computed, so
    //the overlay has it the moment the near plane touches the water. ±WATERLINE_HYSTERESIS so
    //a surface hovering at the eye does not flip every frame.
    //(Round 2 flipped only once the WHOLE near plane was under: for ~10 cm the eye was under
    //and the world still above-water, the overlay's rough murk standing in for most of the
    //view. ARestlessOcean.WATERLINE_NEAR_PLANE = true brings that rule back for A/B.)
    const nearExtent = self._nearPlaneExtentY(sceneCamera);
    const WATERLINE_MARGIN = 0.02;
    const WATERLINE_BAND = 0.3;
    const WATERLINE_HYSTERESIS = 0.01;
    const WATERLINE_STRADDLE_HYSTERESIS = 0.05;
    const stateSubmersion = cameraOverDry ? 1.0e6
      : (ARestlessOcean.WATERLINE_NEAR_PLANE === true ? cameraSubmersion + nearExtent.top + WATERLINE_MARGIN : cameraSubmersion);
    const waterlineBand = !cameraOverDry
      && waterSurfaceY > self.globalCameraPosition.y + nearExtent.bottom - WATERLINE_BAND
      && waterSurfaceY < self.globalCameraPosition.y + nearExtent.top + WATERLINE_BAND;
    //Smooth 0→1 underwater blend over a 1 m band centred on the surface so
    //bobbing through the waterline crossfades the fog instead of snapping.
    const uwHalfBand = 0.5;
    let uwT = (uwHalfBand - stateSubmersion) / (2.0 * uwHalfBand);
    uwT = uwT < 0.0 ? 0.0 : (uwT > 1.0 ? 1.0 : uwT);
    const underwaterFactor = uwT * uwT * (3.0 - 2.0 * uwT);
    //Sticky while the lens straddles the surface: WaterlinePass draws both sides per pixel
    //there, so nothing needs the flip, and every flip swaps global state (fog, a-land's ocean
    //fog and caustic mode, which Liam's sun shares, the sky dome): with ±1 cm the short waves
    //flipped it several times a second and Liam and the world flashed white/dark.
    const hyst = (self._waterline && self._waterline.straddle) ? WATERLINE_STRADDLE_HYSTERESIS : WATERLINE_HYSTERESIS;
    const isUnderwater = stateSubmersion < (self._wasUnderwater ? hyst : -hyst);
    self._wasWaterlineBand = waterlineBand;
    //$DEBUG_START$
    //FLIP LOG, for the one-frame dips under the water that correct themselves before anyone
    //can call debugWaterline() (Dante 2026-10-05). An honest dive crosses the surface a few
    //centimetres a frame, so a flip INTO the water with the eye well above the surface it
    //last saw is a bad surface reading, and every input to the decision is kept here.
    //Console: ARestlessOcean.waterlineFlipLog (the last 20 flips, suspect or not).
    if(isUnderwater !== self._wasUnderwater){
      const lastSurfaceY = self._waterline ? self._waterline.surfaceY : undefined;
      const entry = {
        time: Math.round(time), into: isUnderwater ? 'water' : 'air',
        eyeY: self.globalCameraPosition.y, eyeX: self.globalCameraPosition.x, eyeZ: self.globalCameraPosition.z,
        surfaceY: waterSurfaceY, lastFrameSurfaceY: lastSurfaceY, source: surfaceSource,
        coarseY: coarseSurfaceY, exactY: exactSurfaceY, carriedOffset: self._exactProbeOffset,
        submersion: cameraSubmersion, overDry: cameraOverDry, knownDry: self.waterKnownDryAt(self.globalCameraPosition.x, self.globalCameraPosition.z),
        restLevel: self.waterLevelAt(self.globalCameraPosition.x, self.globalCameraPosition.z)
      };
      const log = ARestlessOcean.waterlineFlipLog || (ARestlessOcean.waterlineFlipLog = []);
      log.push(entry);
      if(log.length > 20) log.shift();
      const jumped = lastSurfaceY !== undefined && Math.abs(waterSurfaceY - lastSurfaceY) > 0.25;
      if(isUnderwater && (cameraSubmersion < -0.25 || jumped)){
        console.warn('[a-restless-ocean] suspect underwater flip: the eye went under ' +
          (-cameraSubmersion).toFixed(2) + ' m at once (' + surfaceSource + ' surface). Please send this:', JSON.stringify(entry));
      }
    }
    //$DEBUG_END$
    if(isUnderwater !== self._wasUnderwater){
      self._wasUnderwater = isUnderwater;
      self._applyUnderwaterSceneState(isUnderwater);
      self._cameraWaterState.flips++;
    }
    self._waterline = self._waterline || {};
    self._waterline.band = waterlineBand;
    //The near plane can actually reach the water (with a 5 cm reach for the waves across it):
    //only then does WaterlinePass evaluate the surface per pixel.
    self._waterline.straddle = waterlineBand
      && waterSurfaceY > self.globalCameraPosition.y + nearExtent.bottom - 0.05
      && waterSurfaceY < self.globalCameraPosition.y + nearExtent.top + 0.05;
    self._waterline.eyeSubmersion = cameraSubmersion;
    self._waterline.nearTop = nearExtent.top;
    self._waterline.nearBottom = nearExtent.bottom;
    self._waterline.surfaceY = waterSurfaceY;
    //Published for whoever else needs the eye's medium (sound): this frame's answers,
    //read by getCameraWaterState() without probing again.
    const cws = self._cameraWaterState;
    cws.valid = true;
    cws.overDry = cameraOverDry;
    cws.submersion = cameraSubmersion;
    cws.surfaceY = waterSurfaceY;
    cws.factor = underwaterFactor;
    cws.underwater = isUnderwater;
    cws.band = waterlineBand;
    cws.straddle = self._waterline.straddle;
    cws.x = self.globalCameraPosition.x;
    cws.y = self.globalCameraPosition.y;
    cws.z = self.globalCameraPosition.z;
    cws.frame++;

    //Underwater caustic projector — caustics on the directly-viewed seabed.
    if(self.causticProjectionPass){
      //Not under flowing water (browser round 7). The flowing surface DOES draw its
      //in-shader bed caustics (re-enabled in round 7, see buildFragmentShader); this
      //projector is the underwater SpotLight on terrain, and in a creek it doubled
      //them. Same weight and window the surfaces hand off with.
      let causticFlowKeep = 1.0;
      if(underwaterFactor > 0.001){
        const cf = self.waterFlowAt(self.globalCameraPosition.x, self.globalCameraPosition.z, self._causticFlowScratch);
        self._causticFlowScratch = cf;
        causticFlowKeep = 1.0 - cf.flowWeight * ARestlessOcean.FlowHandoff.windowFade(
          self.globalCameraPosition.x, self.globalCameraPosition.z, self._flowHandoffState);
      }
      //a-land's terrain takes its caustics from its own socket (setCaustics, published below),
      //which works under any body and rides a creek's current, so the cookie would land on the
      //same ground a second time. An a-land that ALSO advertises ALand.runtime.waterCaustics
      //(Phase 9b: it owns the caustics on its objects too) gets the projector REMOVED, which
      //frees two texture units in every lit program; an older a-land with only the terrain
      //socket keeps the old stand-down (intensity 0, parked). <ocean-caustics projector="on">
      //overrides both; "off" removes it with or without a sibling.
      const landCausticSocket = !!(self._landTerrainApi && typeof ALand !== 'undefined'
        && ALand.runtime && ALand.runtime.TerrainMaterial && ALand.runtime.TerrainMaterial.setCaustics);
      const landOwnsCaustics = landCausticSocket && !!(ALand.runtime.waterCaustics
        && ALand.runtime.waterCaustics.version >= 1);
      const projMode = self.causticsProjector;
      const projectorEnabled = projMode === 'on' || (projMode !== 'off' && !landOwnsCaustics);
      const projectorStandDown = projMode !== 'on' && landCausticSocket;
      self.causticProjectionPass.tick({
        enabled: projectorEnabled,
        time: time,
        waterSurfaceY: waterSurfaceY,
        underwaterFactor: projectorStandDown ? 0.0 : underwaterFactor * causticFlowKeep,
        causticMap: self.causticMap,
        cameraX: self.globalCameraPosition.x,
        cameraZ: self.globalCameraPosition.z,
        sunLight: self.brightestDirectionalLight
      });
    }

    //Underwater fog. Fill A-Starry-Sky's reserved fog-shader slot once it is
    //available, then swap scene.fog between A-Starry-Sky's atmospheric fog
    //(above water) and our ocean fog (underwater). Both are THREE.Fog, so the
    //swap never recompiles; A-Starry-Sky's FogRenderer keeps updating its own
    //(now-detached) Fog harmlessly while we own scene.fog underwater. Negative
    //fogNear selects the injected ocean branch.
    if(self.underwaterFogChunk){
      self._fogChunkInjected = self.underwaterFogChunk.tick();
    }
    //Warm the underwater (clipping) shader variants once, a short delay after
    //the fog chunk is injected — the delay lets the injection's own needsUpdate
    //recompiles flush first so the warmed clipping program builds against the
    //FINAL chunk source (warming earlier would just get invalidated and rebuilt
    //on the dip, defeating the point). If the player somehow dives within this
    //window the old lazy compile still covers correctness; this only moves the
    //hitch off the dip in the common case.
    //Plainly above water (not in the waterline band): re-warms run only there.
    if(self.reflectionPass) self.reflectionPass.tickWarm(self._fogChunkInjected,
      !isUnderwater && !waterlineBand && !self._waterline.straddle);
    if(self.scene){
      //Phase 8e: the murk is also COMPUTED in the waterline band (WaterlinePass reads it
      //while the frame is still above-water); only the swap of scene.fog, the light volume
      //and the sibling's fog wait for isUnderwater.
      if((isUnderwater || waterlineBand) && self._fogChunkInjected){
        //Murk colour derived from the SAME stack the water shader uses for its
        //own ceiling fog (water-shader.glsl :1344) so the seabed and the
        //ceiling read as the same medium:
        //  waterAlbedo = scattering / (absorption + scattering)
        //  direct      = sunColor * intensity * (1 - fresnelAirToWater) * cosZenith
        //  ambient     = skyAmbientColor (a-starry-sky y-hemispherical)
        //  inscatter   = waterAlbedo * (direct + ambient) / π
        //  depthDarken = exp(-extinction * cameraDepth)   (UNDERWATER_DEPTH_MURK=1)
        //  murk        = inscatter * depthDarken * userBrightness
        const presetJ = ARestlessOcean.JERLOV_PRESETS[self.data.water_type | 0];
        const absV = presetJ ? presetJ.absorption : self.data.water_absorption;
        const sctV = presetJ ? presetJ.scattering : self.data.water_scattering;
        const extX = Math.max(absV.x + sctV.x, 1e-4);
        const extY = Math.max(absV.y + sctV.y, 1e-4);
        const extZ = Math.max(absV.z + sctV.z, 1e-4);
        const albX = sctV.x / extX, albY = sctV.y / extY, albZ = sctV.z / extZ;
        let dirX = 0.0, dirY = 0.0, dirZ = 0.0;
        if(self.brightestDirectionalLight){
          const ml = self.brightestDirectionalLight;
          const i = ml.intensity;
          ARestlessOcean.lightOffset(ml, self._uwSunDirScratch).negate().normalize();
          //cosZenith = max(dot(-sunDir, up), 0); sunDir points sun->target, so -sunDir.y is the lift.
          const cosZ = Math.max(-self._uwSunDirScratch.y, 0.0);
          //Schlick air→water reflectance, r0 = ((1-1.333)/(1+1.333))^2 ≈ 0.02037
          const oneMinusCos = 1.0 - cosZ;
          const fres = 0.02037 + (1.0 - 0.02037) * (oneMinusCos*oneMinusCos*oneMinusCos*oneMinusCos*oneMinusCos);
          const trans = 1.0 - fres;
          //The SAME sun the water shader lights with: the sibling's metered one when it meters
          //(see _readSiblingPhotometry at the brightestDirectionalLight upload), the light's raw
          //colour x intensity otherwise. This block read the raw light unconditionally, so on a
          //metered page (a-starry-sky / a-land) the murk, the fog on every object, a-land's
          //ground and the light volume were lit by the pre-metering 0.5 while the ceiling took
          //(2.15, 1.78, 1.46): the seabed and the ceiling met at the horizon ~3x apart
          //(measured 2026-09-26 on island-sholes-sky).
          const photometry = self._readSiblingPhotometry();
          if(!self._uwSunRadiance){ self._uwSunRadiance = new THREE.Vector3(); }
          if(photometry){ self._uwSunRadiance.copy(photometry.sun); }
          else { self._uwSunRadiance.set(ml.color.r * i, ml.color.g * i, ml.color.b * i); }
          const k = trans * cosZ;
          dirX = self._uwSunRadiance.x * k; dirY = self._uwSunRadiance.y * k; dirZ = self._uwSunRadiance.z * k;
        }
        //skyAmbient = hemisphere-mean sky downwelling (see _readSkyAmbient).
        //MUST match the GPU side: the skyAmbientColor uniform set below feeds
        //water-shader.glsl's underwaterInscatterSurface, and both now read the
        //same averaged source so the seabed murk and the ceiling/body fog agree.
        let ambX = 0.0, ambY = 0.0, ambZ = 0.0;
        if(self._readSkyAmbient()){
          ambX = self._skyAmbientScratch.x;
          ambY = self._skyAmbientScratch.y;
          ambZ = self._skyAmbientScratch.z;
        }
        const inv4Pi = 0.07957747154;
        //The STILL level, not the probe. The probe (waterSurfaceY) is the wave-displaced surface
        //at the camera: right for the air/water swap, wrong for anything a fog term measures
        //depth from. Every wave over the camera moved it, and with it the murk, each fragment's
        //downwelling and a-land's ground: the whole floor pumped bright and dark with the swell,
        //stepping as the async readbacks landed (measured 2026-09-26: seabed brightness vs probe,
        //r = -0.98). Round 17's bug, in the fog. The seabed does not bob; the mean surface
        //above it is what dims it.
        const stillY = self.waterLevelAt(self.globalCameraPosition.x, self.globalCameraPosition.z);
        const camDepth = Math.max(0.0, stillY - self.globalCameraPosition.y);
        const dDarkenX = Math.exp(-extX * camDepth);
        const dDarkenY = Math.exp(-extY * camDepth);
        const dDarkenZ = Math.exp(-extZ * camDepth);
        //_uwMurkScratch is the COMBINED isotropic inscatter baseline at depth 0:
        //`waterAlbedo · (E_sun + E_sky) / (4π)` — the "if both sun and sky had
        //isotropic phase" version of the medium's single-scatter equilibrium.
        //The chunk then re-weights this on the GPU per fragment by an angular
        //factor that pushes E_sun's contribution through Henyey-Greenstein
        //(forward-scatter halo around the sun) and keeps E_sky isotropic. The
        //fraction-of-inscatter-from-sun (`sunFrac`) is smuggled via |fogFar|
        //so the chunk can do the split without a separate sky uniform. See
        //water-shader.glsl's `underwaterInscatterSurface` for the analogue
        //the body-colour blend uses.
        const sumX = dirX + ambX, sumY = dirY + ambY, sumZ = dirZ + ambZ;
        self._uwMurkScratch.set(
          albX * sumX * inv4Pi,
          albY * sumY * inv4Pi,
          albZ * sumZ * inv4Pi
        );
        //SRGBToLinear pre-comp (see _toFogUniform) so THREE's LinearToSRGB on
        //fogColor upload cancels and the chunk reads the true linear murk.
        self._oceanFog.color.setRGB(self._toFogUniform(self._uwMurkScratch.x),
                                    self._toFogUniform(self._uwMurkScratch.y),
                                    self._toFogUniform(self._uwMurkScratch.z));
        //Sun fraction (scalar). Computed on luminance-weighted total so it
        //collapses sensibly when E_sky dominates at night and E_sun at noon.
        //Clamped to (0, 1) and to a [0.01, 0.99] band so |fogFar| is always
        //a positive non-zero number — the chunk uses sign(fogFar) as the
        //linear/sRGB flag and abs(fogFar) as the fraction.
        const sumLuminance = sumX + sumY + sumZ;
        const sunLuminance = dirX + dirY + dirZ;
        let sunFrac = sumLuminance > 1e-6 ? (sunLuminance / sumLuminance) : 0.0;
        if(sunFrac < 0.01) sunFrac = 0.01;
        if(sunFrac > 0.99) sunFrac = 0.99;
        self._uwSunFrac = sunFrac;  //also stashed for _renderUnderwaterReflection
        //Camera-depth-darkened murk for the curtain (sky-leak fallback — the
        //curtain runs fog:true so the chunk produces its actual per-fragment
        //colour; this is only the cleared-pixel fallback). Lifted by the same
        //isotropic multiple-scatter floor the fog adds: baseline·(1+a/(1-a))
        //= baseline/(1-a) per channel. Kept OFF _uwMurkScratch itself since that
        //feeds the chunk's fogColor, which re-derives the MS term on the GPU.
        if(!self._uwMurkCamDepthScratch){
          self._uwMurkCamDepthScratch = new THREE.Vector3();
        }
        const msFullX = 1.0 / Math.max(1.0 - albX, 0.05);
        const msFullY = 1.0 / Math.max(1.0 - albY, 0.05);
        const msFullZ = 1.0 / Math.max(1.0 - albZ, 0.05);
        self._uwMurkCamDepthScratch.set(
          self._uwMurkScratch.x * msFullX * dDarkenX,
          self._uwMurkScratch.y * msFullY * dDarkenY,
          self._uwMurkScratch.z * msFullZ * dDarkenZ
        );
        //Surface-level inscatter equilibrium (R∞ "ocean colour", NO camera-depth
        //darkening) — the colour an infinite-depth ray fogs to when its path
        //starts at the SURFACE. That's exactly the reflected ray's post-bounce
        //leg, and it's what the reflected geometry reaches in the mirror RT
        //(mirror cam above water → uwCamDepth 0). The underwater-reflection RT
        //clears to THIS so its empty/infinite-depth directions match the
        //reflected seabed teal instead of going dim — otherwise the ceiling's
        //TIR lookup samples a dark void and the water surface reads black from
        //below even though looking straight down reaches teal. fogColor·(2 +
        //4·R∞/albedo): the 2 is the sky-hemisphere term, 4·R∞/albedo the diffuse
        //ocean-colour term (matches the chunk's uwMsRatio + water-shader R∞).
        if(!self._uwReflSurfaceMurk){ self._uwReflSurfaceMurk = new THREE.Vector3(); }
        const rInfA = function(a){ const s = Math.sqrt(Math.max(1.0 - a, 0.0)); return (1.0 - s) / (1.0 + s); };
        self._uwReflSurfaceMurk.set(
          self._uwMurkScratch.x * (2.0 + 4.0 * rInfA(albX) / Math.max(albX, 1e-4)),
          self._uwMurkScratch.y * (2.0 + 4.0 * rInfA(albY) / Math.max(albY, 1e-4)),
          self._uwMurkScratch.z * (2.0 + 4.0 * rInfA(albZ) / Math.max(albZ, 1e-4))
        );
        //Camera-depth-darkened murk for the MIRROR reflection pass. The reflected
        //(TIR) ray is seen by the real eye at camera depth, so — exactly like the
        //direct seabed — its inscatter equilibrium is the camera-depth murk, NOT
        //the brighter surface murk. The mirror camera sits ABOVE water, so the
        //chunk's own uwCamDepth term clamps to 0 and can't apply this; we pre-
        //darken the chunk's fogColor (it re-derives the angular + MS terms from
        //it) and the RT clear by the real camera-depth transmittance instead.
        //With BOTH fog stages now at the camera-depth equilibrium, the two-stage
        //composite collapses to one fog over the full bounce path → the reflection
        //reaches the SAME teal as the direct seabed, and faster (longer path).
        //  _uwBaselineCamDepth  → swapped into fogColor for the mirror pass.
        //  _uwReflCamDepthMurk  → the mirror RT clear (empty/infinite directions).
        if(!self._uwBaselineCamDepth){ self._uwBaselineCamDepth = new THREE.Vector3(); }
        self._uwBaselineCamDepth.set(
          self._uwMurkScratch.x * dDarkenX,
          self._uwMurkScratch.y * dDarkenY,
          self._uwMurkScratch.z * dDarkenZ
        );
        if(!self._uwReflCamDepthMurk){ self._uwReflCamDepthMurk = new THREE.Vector3(); }
        self._uwReflCamDepthMurk.set(
          self._uwReflSurfaceMurk.x * dDarkenX,
          self._uwReflSurfaceMurk.y * dDarkenY,
          self._uwReflSurfaceMurk.z * dDarkenZ
        );
        //Waterline smuggled through fog.near. The SIGN is the ocean-branch gate
        //(a-starry-sky's convention too), so the magnitude carries the height —
        //and it must stay positive for the gate to hold.
        //
        //⚠ IT USED TO BE `-Math.max(waterSurfaceY, 0.001)`, WHICH SILENTLY
        //DESTROYS ANY WATER LEVEL BELOW ZERO. A sea level of -150 clamped to
        //0.001, so the shader placed the surface at y≈0 and computed
        //uwCamDepth = uwSurfaceY - cameraPosition.y ≈ 151 m for a camera one
        //metre under — full Beer-Lambert extinction over 151 m, i.e. a black
        //screen in ankle-deep water, with the Snell's window in the wrong place
        //to match. It hid for as long as it did only because every scene until
        //now floated its water within a metre or two of y=0, where being
        //clamped to zero is a small error rather than a catastrophic one.
        //
        //So bias the magnitude instead of clamping it — the same move fogFar
        //already makes for its linear/sRGB flag (+10). Supports any surface
        //above -SURFACE_Y_BIAS; float32 resolution at that magnitude is well
        //under a millimetre, so the waterline loses nothing.
        //A sibling terrain system gets the SAME fog, but through a typed channel
        //rather than this smuggle. a-land's ground shader is its own — it inlines
        //three's fog math instead of running whichever chunk is installed — so it
        //never saw the ocean branch, and ran plain linear fog against our
        //side-channel values instead: smoothstep(-9850, ~0.5, depth) saturates at
        //every fragment, replacing the terrain wholesale with the murk colour and
        //erasing its lighting (caustics included) after the fact. Handing it
        //parameters keeps the MODEL here and the application there — nothing about
        //how these numbers are derived crosses the boundary.
        //
        //⚠ IT MUST BE THE *FINISHED* MURK, NOT `_uwMurkScratch`. That vector is a
        //PARAMETER, not a colour: the isotropic baseline `albedo·(E_sun+E_sky)/4π`
        //at depth 0, which the fog chunk then finishes on the GPU by (a) re-weighting
        //through the angular factor, (b) adding the isotropic multiple-scatter floor
        //`uwMsRatio`, and (c) darkening by the CAMERA's depth. It is handed to the
        //chunk raw because the chunk re-derives all three per fragment; handing the
        //same vector to a sibling that uses it directly as "the colour a long path
        //asymptotes to" under-shoots by roughly 2.5-3x before depth darkening even
        //enters. That is a terrain that fades to near-black while the water it sits
        //in fades to teal — the two visibly disagreeing at infinity.
        //
        //So evaluate the chunk's own `uwMurk` here, on the CPU, with the same three
        //terms in the same order. The one thing that cannot be reproduced is the HG
        //gaze term, which is per-fragment — but UW_MURK_GAZE_WEIGHT is 0.0 in BOTH
        //shaders, which collapses `uwHGiso` to 1/4π and makes `uwAngFactor` the
        //view-independent `2 - sunFrac`. ⚠ If that constant is ever raised, this
        //stops being exact and the sibling needs the sun direction too.
        //The underwater light volume: the same sun, sky and water, but evaluated at every
        //point along every camera ray instead of once at the camera (UnderwaterVolumePass).
        //The murk above stays as every consumer's fallback.
        //Phase 8e: in the waterline band too, so the eye-above water pass lights the water
        //below the line with the same volume as the native underwater frame. Without it the
        //pass fell back to the analytic murk, ~15% brighter and greyer, and every flip of the
        //eye across the surface swapped the two looks (Dante's "super bright" at the cusp).
        if((isUnderwater || waterlineBand) && self.underwaterVolumePass){
          if(!self._uwVolSunWater){
            self._uwVolSunWater = new THREE.Vector3();
            self._uwVolSunColor = new THREE.Vector3();
            self._uwVolSkyDown = new THREE.Vector3();
          }
          let sunCosAir = 0.0;
          if(self.brightestDirectionalLight){
            const ml = self.brightestDirectionalLight;
            const sd = self._uwVolSunWater.copy(self._uwSunDirScratch);
            sunCosAir = Math.max(-sd.y, 0.0);
            //Snell into a flat surface (n = 1.33): the direction the light travels in the water.
            const eta = 1.0 / 1.33, cosI = -sd.y, k = 1.0 - eta * eta * (1.0 - cosI * cosI);
            if(k > 0.0){ sd.multiplyScalar(eta); sd.y += eta * cosI - Math.sqrt(k); sd.normalize(); }
            self._uwVolSunColor.copy(self._uwSunRadiance);   //the metered sun, as the murk above
          } else {
            self._uwVolSunWater.set(0.0, -1.0, 0.0);
            self._uwVolSunColor.set(0.0, 0.0, 0.0);
          }
          self._uwVolSkyDown.set(ambX, ambY, ambZ);
          self.underwaterVolumePass.tick({
            camera: self.camera,
            sunWater: self._uwVolSunWater,
            sunColor: self._uwVolSunColor,
            sunCosAir: sunCosAir,
            skyDown: self._uwVolSkyDown,
            absorption: absV,
            scattering: sctV,
            fallbackLevel: stillY,
            time: time * 0.001,
            //The shafts use the caustic web a-land draws on the seabed: same map, model and clock.
            causticMap: self.causticMap,
            causticModel: ARestlessOcean.CAUSTIC_MODEL,
            causticTime: time * 0.001,
            //The shadow on the water column: a-land's sunlit-water map, when it has one.
            waterLight: (typeof ALand !== 'undefined' && ALand.runtime && ALand.runtime.TerrainMaterial
              && ALand.runtime.TerrainMaterial.waterLightField) ? ALand.runtime.TerrainMaterial.waterLightField() : null
          });
        }
        if(self._landTerrainApi && typeof ALand !== 'undefined'
           && ALand.runtime && ALand.runtime.TerrainMaterial
           && ALand.runtime.TerrainMaterial.setOceanFog){
          if(!self._uwLandMurk){ self._uwLandMurk = new THREE.Vector3(); }
          const angFactor = 2.0 - sunFrac;          //4π·sunFrac·(1/4π) + 2·(1 - sunFrac)
          const msRatioX = 4.0 * rInfA(albX) / Math.max(albX, 1e-4);
          const msRatioY = 4.0 * rInfA(albY) / Math.max(albY, 1e-4);
          const msRatioZ = 4.0 * rInfA(albZ) / Math.max(albZ, 1e-4);
          self._uwLandMurk.set(
            self._uwMurkScratch.x * (angFactor + msRatioX) * dDarkenX,
            self._uwMurkScratch.y * (angFactor + msRatioY) * dDarkenY,
            self._uwMurkScratch.z * (angFactor + msRatioZ) * dDarkenZ
          );
          //Phase 8e: kept for the waterline's underwater pass, which applies it only while it
          //draws; the main render gets it only when the eye is under.
          self._uwLandFogParams = self._uwLandFogParams || {extinction: {x: 0, y: 0, z: 0}};
          Object.assign(self._uwLandFogParams, {
            surfaceY: stillY,
            extinction: {x: extX, y: extY, z: extZ},
            murk: self._uwLandMurk,
            downwell: 1.0,
            //The light volume (an a-land that predates it ignores this and keeps `murk`).
            volume: self.underwaterVolumePass ? self.underwaterVolumePass.handover() : null
          });
          if(isUnderwater) ALand.runtime.TerrainMaterial.setOceanFog(self._uwLandFogParams);
        }
        const yBias = ARestlessOcean.Passes.UnderwaterFogChunk.SURFACE_Y_BIAS;
        self._oceanFog.near = -Math.max(stillY + yBias, 0.001);
        self._oceanFog.far = sunFrac;                            //> 0: sRGB-encoded output + |fogFar| = sunFrac
        if(isUnderwater) self.scene.fog = self._oceanFog;
        //For WaterlinePass: the extinction the murk above was built from.
        self._uwExtinction = self._uwExtinction || new THREE.Vector3();
        self._uwExtinction.set(extX, extY, extZ);
      }
      if(isUnderwater && self._fogChunkInjected){
        //(scene.fog was mounted above.)
      } else if(self.scene.fog === self._oceanFog){
        //Surfaced (or chunk not injected): hand scene.fog back to A-Starry-Sky.
        self.scene.fog = (self._capturedSkyFog !== undefined) ? self._capturedSkyFog : null;
        if(self.underwaterVolumePass) self.underwaterVolumePass.stand();
        //...and stand the sibling terrain's underwater fog down with it, or the
        //ground keeps its murk after we break the surface.
        if(typeof ALand !== 'undefined' && ALand.runtime && ALand.runtime.TerrainMaterial
           && ALand.runtime.TerrainMaterial.setOceanFog){
          ALand.runtime.TerrainMaterial.setOceanFog(null);
        }
      } else {
        //Above water: track whatever fog A-Starry-Sky currently wants mounted.
        self._capturedSkyFog = self.scene.fog;
      }
    }

    //Our caustic model, handed to a-land's terrain and objects EVERY frame (a-land-water-contract
    //§4, water-caustics-receive; WATER-TYPES Phase 9b). a-land owns the look on everything it
    //shades: under the water for a submerged viewer (viewerUnderwater), and the sun reflected
    //off the water onto banks, rocks and hulls for a viewer above it. From above, the seabed
    //seen THROUGH the surface is still ours: it passes through our shader, which draws its own.
    //a-land evaluates the same model with our numbers (CAUSTIC_MODEL), measuring depth from its
    //field's still level. In a creek the pattern rides the current the viewer is in, at the
    //creek's coarser cells, as the flowing surface draws it from above.
    if(self._landTerrainApi && typeof ALand !== 'undefined' && ALand.runtime && ALand.runtime.TerrainMaterial
       && ALand.runtime.TerrainMaterial.setCaustics){
      //An a-land without ALand.runtime.waterCaustics predates viewerUnderwater and would apply
      //its underwater receive regardless, so it keeps the old contract: caustics only while submerged.
      const landV1 = !!(ALand.runtime.waterCaustics && ALand.runtime.waterCaustics.version >= 1);
      if(self.causticMap && self.brightestDirectionalLight && (landV1 || isUnderwater)){
        const CM = ARestlessOcean.CAUSTIC_MODEL;
        const sun = self.brightestDirectionalLight;
        if(!self._uwCausticSun){ self._uwCausticSun = new THREE.Vector3(); }
        if(!self._causticSunAir){ self._causticSunAir = new THREE.Vector3(); }
        const air = ARestlessOcean.lightOffset(sun, self._causticSunAir).negate().normalize();
        const d = self._uwCausticSun.copy(air);
        //Snell into a flat surface (n = 1.33): the direction the light travels in the water.
        const eta = 1.0 / 1.33, cosI = -d.y, k = 1.0 - eta * eta * (1.0 - cosI * cosI);
        if(k > 0.0){ d.multiplyScalar(eta); d.y += eta * cosI - Math.sqrt(k); d.normalize(); }
        const cf = self.waterFlowAt(self.globalCameraPosition.x, self.globalCameraPosition.z, self._causticFlowScratch);
        self._causticFlowScratch = cf;
        const inCreek = cf.flowWeight > 0.5;
        //The sea's wave-slope variance (slope²): the width of the reflected sun's lobe, for a-land's
        //shimmer. The per-cascade σ² the horizon roughness uses, scaled by the height multiplier²
        //(ocean-height-band-library.js computeCascadeSlopeVariance).
        let slopeVariance = 0.0;
        const rms = self.oceanHeightBandLibrary && self.oceanHeightBandLibrary.cascadeRMSSlope;
        if(rms){
          const hm = self.oceanHeightComposer ? self.oceanHeightComposer.waveHeightMultiplier : 1.0;
          for(let i = 0; i < rms.length; i++) slopeVariance += rms[i];
          slopeVariance *= hm * hm;
        }
        //(Kept: the waterline's water pass re-sends it with viewerUnderwater on.)
        ALand.runtime.TerrainMaterial.setCaustics(self._landCausticParams = {
          map: self.causticMap,
          slopeVariance: slopeVariance,
          time: time * 0.001,
          intensity: self.causticsStrength,
          sunDir: d,
          sunDirAir: air,
          viewerUnderwater: isUnderwater,
          shape: {x: CM.amplitude, y: CM.textureMean, z: CM.contrastDepthM, w: CM.focusM},
          scale: {x: CM.baseUV, y: CM.tilePerDepth, z: inCreek ? CM.minTileFlowingM : CM.minTileM, w: CM.dispersionPerM},
          flow: inCreek ? {x: cf.vx, z: cf.vz, period: CM.advectPeriodS} : null,
          //The current PER POINT (supersedes `flow` and scale.z in an a-land that reads it): the
          //flowing surface's own FlowFoamPass window, so each caustic rides the water it formed
          //under, not the water under the camera. `flow` stays for an a-land that predates it.
          flowField: self._causticFlowField(CM)
        });
      } else {
        ALand.runtime.TerrainMaterial.setCaustics(null);
      }
    }

    //Sky-dome swap. a-starry-sky's Preetham atmosphere dome is drawn with
    //depthWrite off; above water the horizon skirt overdraws its lower
    //hemisphere, but submerged the skirt sits ABOVE the camera and can no
    //longer cover it — the dome's bright horizon band leaks into the view as
    //a white strip. Hide the dome and clear to the murk while underwater so
    //the horizon reads as water. The Snell window still sources its sky from
    //the atmosphere LUTs (computeSkyRadiance), not this mesh, so nothing seen
    //through the surface is lost. Done per frame so it survives any restate.
    if(self.scene){
      const atmR = self.skyDirector && self.skyDirector.renderers && self.skyDirector.renderers.atmosphereRenderer;
      const domeMesh = atmR && atmR.skyMesh;
      if(domeMesh){
        if(self._aboveWaterBackground === undefined){
          self._aboveWaterBackground = self.scene.background;
        }
        //⚠ Off layer 0 (the main camera's), NOT visible = false. a-land captures this same
        //dome through its own SKY_LAYER cube camera ~4 Hz for scene.environment; hidden
        //outright it captured an empty sky, a BLACK environment, and every capture flipped
        //Liam and the whole world between dark and bright as the frame crossed the surface
        //(Dante 2026-09-27; headless: 17 of 38 captures with the dome hidden).
        domeMesh.visible = true;
        if(isUnderwater) domeMesh.layers.disable(0); else domeMesh.layers.enable(0);
        if(isUnderwater){
          //Camera-depth-darkened murk so the bg matches what the eye would
          //see at infinity in this water column. Mostly hidden behind the
          //curtain sphere, but still the right colour in the edge-case
          //where the curtain fails to cover a pixel (sky-leak fallback).
          const cdm = self._uwMurkCamDepthScratch;
          self.underwaterFogColor.setRGB(cdm.x, cdm.y, cdm.z);
          self.scene.background = self.underwaterFogColor;
        } else {
          self.scene.background = self._aboveWaterBackground;
        }
      }
      //Sun/moon disk planes (a-starry-sky's sunRenderer/moonRenderer) are
      //SEPARATE meshes from the atmosphere dome and render with depthWrite off,
      //so submerged they punch through the curtain as hard-edged disks — the
      //sharp circular cutoff matches their angular-diameter plane size. Hide
      //them for the main underwater render; the transmission pass re-shows them
      //so the Snell window still gets a refracted sun/moon through the surface.
      const rends = self.skyDirector && self.skyDirector.renderers;
      const sunMesh = rends && rends.sunRenderer && rends.sunRenderer.sunMesh;
      const moonMesh = rends && rends.moonRenderer && rends.moonRenderer.moonMesh;
      if(sunMesh){ sunMesh.visible = !isUnderwater; }
      if(moonMesh){ moonMesh.visible = !isUnderwater; }
    }

    //Curtain hemisphere — follow the camera, pick up the camera-depth-
    //darkened murk as a base. The chunk further darkens per-fragment by
    //the curtain fragment's actual depth (the bottom of the 300m
    //hemisphere is way deeper than the camera, so it reads near-black —
    //the "abyss" you see by looking down past the seabed).
    if(self.underwaterCurtainMesh){
      self.underwaterCurtainMesh.visible = isUnderwater;
      if(isUnderwater){
        self.underwaterCurtainMesh.position.copy(self.globalCameraPosition);
        const cdm = self._uwMurkCamDepthScratch;
        self.underwaterCurtainMesh.material.color.setRGB(cdm.x, cdm.y, cdm.z);
      }
    }

    //Update all of our uniforms
    let brightestDirectionalLight;
    if(self.brightestDirectionalLight){
      brightestDirectionalLight = self.brightestDirectionalLight;
    }

    //Wind-driven foam bias, computed once per frame from the CURRENT wind (so a
    //runtime storm ramp whitens the sea as it builds). windVelocity references the
    //A-Frame data, so it tracks live wind changes that also drive regenerateH0.
    {
      const ws = Math.sqrt(self.windVelocity.x * self.windVelocity.x + self.windVelocity.y * self.windVelocity.y);
      const span = self.foamWindFull - self.foamWindStart;
      let f = span > 1e-3 ? (ws - self.foamWindStart) / span : (ws >= self.foamWindStart ? 1.0 : 0.0);
      f = f < 0.0 ? 0.0 : (f > 1.0 ? 1.0 : f);
      self._foamWindBias = f * self.foamWindBiasMax;
    }

    //Phase 2 wave-mask parameters, once per frame (wind can change at runtime).
    const waveMaskParams = self.waveMaskParams();
    //Phase 3a breaker sea state, on the same clock as the water material's `t`.
    self._shoreBreakerTime = time * 0.001;
    const shoreBreakerParams = self.shoreBreakerParams();
    const shoreReflectionState = self.shoreReflectionPass ? self.shoreReflectionPass.consumerState() : null;
    const dynamicWavesState = self.dynamicWavesPass ? self.dynamicWavesPass.consumerState() : null;
    //Phase 4: the square the flowing surface covers this frame, or null.
    const flowHandoffState = self._flowHandoffState = self.flowHandoffState();

    self._syncSunShadowSampler();
    const worldLightingUniforms = self.worldLighting ? self.worldLighting.uniforms : null;
    let seaUniforms = null, flowUniforms = null;
    for(let i = 0, numKeys = oceanGridInstanceKeys.length; i < numKeys; ++i){
      const uniformsRef = oceanPatchGeometryInstances[oceanGridInstanceKeys[i]].material.uniforms;
      //The sky's own uniform objects, by reference (see _adoptWorldLighting). A tile added
      //since, or a material rebuilt, picks them up here.
      if(worldLightingUniforms && uniformsRef.starryCloudShadowMap !== worldLightingUniforms.starryCloudShadowMap){
        Object.assign(uniformsRef, worldLightingUniforms);
      }
      ARestlessOcean.WaveMask.writeUniforms(uniformsRef, waveMaskParams);
      if(shoreBreakerParams) ARestlessOcean.ShoreBreaker.writeUniforms(uniformsRef, shoreBreakerParams);
      if(shoreReflectionState) ARestlessOcean.ShoreReflection.writeUniforms(uniformsRef, shoreReflectionState);
      //Both the sea and the flowing surface carry the dynamic waves.
      if(dynamicWavesState) ARestlessOcean.DynamicWaves.writeUniforms(uniformsRef, dynamicWavesState);
      if(self.heroShadowPass) self.heroShadowPass.writeUniforms(uniformsRef);
      if(self.waterfallShadowPass) self.waterfallShadowPass.writeUniforms(uniformsRef);
      if(self.mouthPlumePass) self.mouthPlumePass.writeUniforms(uniformsRef);
      ARestlessOcean.FlowHandoff.writeUniforms(uniformsRef, flowHandoffState);
      //The flowing surface carries no breakers or shore reflection of its own.
      const isFlowing = !!oceanPatchGeometryInstances[oceanGridInstanceKeys[i]].userData.flowingWater;
      if(isFlowing) flowUniforms = flowUniforms || uniformsRef;
      else seaUniforms = seaUniforms || uniformsRef;
      if(isFlowing){
        if(uniformsRef.shoreBreakerEnabled) uniformsRef.shoreBreakerEnabled.value = 0.0;
        if(uniformsRef.shoreReflectionEnabled) uniformsRef.shoreReflectionEnabled.value = 0.0;
      }
      uniformsRef.cascadeDisplacementArray.value = self.oceanHeightComposer.cascadeDisplacementTexture;
      uniformsRef.cascadePatchSizes.value = self.oceanHeightComposer._cascadePatchSizes;
      //Per-cascade slope variance σ² — sourced from the height-band library.
      //Re-pushed every frame because regenerateH0() (called when wind changes
      //at runtime) rewrites the array; pointing at the live ref keeps the
      //shader in sync without an extra change-detection path.
      uniformsRef.cascadeRMSSlope.value = self.oceanHeightBandLibrary.cascadeRMSSlope;
      uniformsRef.waveHeightMultiplier.value = self.oceanHeightComposer.waveHeightMultiplier;
      uniformsRef.foamWindBias.value = self._foamWindBias;
      //G-buffer attachments — albedo (0), normal (1), linear-depth (2);
      //depthTexture is the MRT's own depth attachment, kept for unprojection.
      uniformsRef.refractionColorTexture.value = self.refractionGBufferTarget.textures[0];
      uniformsRef.gBufferNormal.value = self.refractionGBufferTarget.textures[1];
      uniformsRef.refractionDepthTexture.value = self.refractionGBufferTarget.depthTexture;
      uniformsRef.refractionLinearDepth.value = self.refractionGBufferTarget.textures[2];
      //Atlas snap origins — must match the snapped positions the foam/exclusion
      //cameras rendered at, so the water shader samples the right world point.
      uniformsRef.foamCameraXZ.value.copy(self._foamCameraXZ);
      uniformsRef.exclusionCameraXZ.value.copy(self._exclusionCameraXZ);
      //gl_FragCoord / screenResolution is the UV into the G-buffer, so this is the size of the
      //framebuffer the water draws into, not of the G-buffer (smaller under refractionScale).
      uniformsRef.screenResolution.value.copy(rendererSize);
      uniformsRef.cameraNearFar.value.set(sceneCamera.near, sceneCamera.far);
      uniformsRef.inverseProjectionMatrix.value.copy(sceneCamera.projectionMatrixInverse);
      uniformsRef.inverseViewMatrix.value.copy(sceneCamera.matrixWorld);
      uniformsRef.ssrViewMatrix.value.copy(sceneCamera.matrixWorldInverse);
      uniformsRef.ssrProjectionMatrix.value.copy(sceneCamera.projectionMatrix);
      //Metering survey: a-starry-sky 64x64 fisheye sky texture. World-space XZ maps
      //directly to UV, giving smooth, noise-free sky color for SSR fallback.
      if(self.skyDirector && self.skyDirector.renderers && self.skyDirector.renderers.meteringSurveyRenderer){
        const msr = self.skyDirector.renderers.meteringSurveyRenderer;
        const meterTex = msr.meteringSurveyRenderer.getCurrentRenderTarget(msr.meteringSurveyVar).texture;
        //Enable linear filtering for smooth sky gradients (default is NearestFilter
        //which causes visible banding). Requires OES_texture_float_linear (WebGL2 / most devices).
        if(meterTex.magFilter !== THREE.LinearFilter){
          meterTex.minFilter = THREE.LinearFilter;
          meterTex.magFilter = THREE.LinearFilter;
          meterTex.needsUpdate = true;
        }
        uniformsRef.meteringSurveyTexture.value = meterTex;
        uniformsRef.meteringSurveyValid.value = 1.0;
      }
      uniformsRef.causticMap.value = self.causticMap;
      uniformsRef.causticIntensityMultiplier.value = self.causticsStrength;
      uniformsRef.reflectionScale.value = self.reflectionScale;
      uniformsRef.reflectionDistanceFalloff.value = self.reflectionDistanceFalloff;
      uniformsRef.ssrMaxSteps.value = self.ssrMaxSteps;
      uniformsRef.foamWhite.value = self.foamWhite;
      uniformsRef.foamHueKeep.value = self.foamHueKeep;
      uniformsRef.ambientPiFix.value = self.ambientPiFix;
      uniformsRef.foamGrainFloor.value = self.foamGrainFloor;
      uniformsRef.foamOceanShadowK.value = self.foamOceanShadowK;
      uniformsRef.shoreLaceDrift.value = self.shoreLaceDrift;
      uniformsRef.bodyShadowFloor.value = self.bodyShadowFloor;
      uniformsRef.landShadowLod.value = self.landShadowLod;
      uniformsRef.landShadowEnabled.value = self.landShadowEnabled ? 1.0 : 0.0;
      uniformsRef.ssrSkyNormalBlend.value = self.ssrSkyNormalBlend;
      uniformsRef.ssrMarchNormalBlend.value = self.ssrMarchNormalBlend;
      uniformsRef.fresnelDistanceRoughness.value = self.fresnelDistanceRoughness;
      uniformsRef.surfaceRoughness.value = self.surfaceRoughness;
      uniformsRef.specFresnelGate.value = self.specFresnelGate;
      uniformsRef.specBoost.value = self.specBoost;
      uniformsRef.specFalloffFar.value = self.specFalloffFar;
      uniformsRef.specFalloffFarDist.value = self.specFalloffFarDist;
      uniformsRef.foamStartLevel.value = self.foamStart;
      uniformsRef.foamDiffuseMap.value = self.foamColorMap;
      uniformsRef.foamNormalMap.value = self.foamNormalMap;
      uniformsRef.baseHeightOffset.value = self.heightOffset;
      //WaterField cascades (Phase 1b) — see water-shader.glsl's waterFieldLevelAt.
      if(self.waterFieldPass && self.waterFieldPass.cascades.length === 3){
        const wfc = self.waterFieldPass.cascades;
        uniformsRef.waterFieldCascade0.value = wfc[0].target.textures[0];
        uniformsRef.waterFieldCascade1.value = wfc[1].target.textures[0];
        uniformsRef.waterFieldCascade2.value = wfc[2].target.textures[0];
        for(let ci = 0; ci < 3; ++ci){
          uniformsRef.waterFieldCascadeCenter.value[ci].set(
            wfc[ci].centerX || 0, wfc[ci].centerZ || 0);
          uniformsRef.waterFieldCascadeHalfWidth.value[ci] = wfc[ci].halfWidth;
        }
      }

      // Update all directional lights for ambient scattering
      if(self.directionalLights.length > 0){
        // Keep main light for backward compat
        const mainLight = self.directionalLights[0];
        const intensity = mainLight.intensity;
        const color = mainLight.color;
        //The sibling's METERED sun when one is metering, this light's raw magnitude otherwise.
        //See _readSiblingPhotometry: on a page where a-land drives the exposure, this light
        //still carries the pre-SI intensity it was built with (measured: 1.0) while the land
        //around us is drawn at ~124,000 lux x 1.8e-5. Reading the raw value there is what made
        //the water and its shore foam go dark. Direction is untouched and still comes from the
        //light itself; only magnitude moves.
        const photometry = self._readSiblingPhotometry();
        if(photometry){
          uniformsRef.brightestDirectionalLight.value.copy(photometry.sun);
        } else {
          uniformsRef.brightestDirectionalLight.value.set(color.r * intensity, color.g * intensity, color.b * intensity);
        }
        ARestlessOcean.lightOffset(mainLight, directionalLightDirection).negate().normalize();
        uniformsRef.brightestDirectionalLightDirection.value.set(directionalLightDirection.x, directionalLightDirection.y, directionalLightDirection.z);
        //Stash the same direction for the chunk's HG sun phase. Convention
        //matches water-shader.glsl's `brightestDirectionalLightDirection`:
        //points FROM the sun TO the scene (the direction sunlight travels).
        //directionalLightDirection above is `(target - position).normalize()`
        //= same convention, so copy directly.
        if(self.underwaterFogChunk && self.underwaterFogChunk._sharedUwSunDir){
          self.underwaterFogChunk._sharedUwSunDir.copy(directionalLightDirection);
        }

        //Wire sun shadow-map receive. Enabled only when the main light actually
        //casts and its shadow map has been rendered at least once (shadow.map
        //is null until the renderer runs the shadow pass).
        if(mainLight.castShadow && mainLight.shadow && mainLight.shadow.map){
          //Console override (set via setSunShadowEnabled) wins over the
          //auto-detect, so toggling from devtools actually disables the
          //sampler instead of being clobbered next frame.
          uniformsRef.sunShadowEnabled.value = self._sunShadowOverride === false ? 0 : 1;
          uniformsRef.sunShadowMatrix.value.copy(mainLight.shadow.matrix);
          uniformsRef.sunShadowMapSize.value.set(mainLight.shadow.mapSize.x, mainLight.shadow.mapSize.y);
          uniformsRef.sunShadowRadius.value = mainLight.shadow.radius;
          //Was `mainLight.shadow.bias - 0.003` — that extra -0.003 push pulled
          //water-surface refZ enough toward the light that real occluders
          //(lighthouse) could fail the depth comparison, so the lighthouse
          //shadow on the stone wall rendered correctly (Three.js's standard
          //path, no extra bias) but the SAME shadow on adjacent water did
          //not (our shader, with the -0.003 push). Now using a-starry-sky's
          //bias plus a live-tunable offset (setSunShadowBias from console).
          //Positive offset = more shadowed (refZ pushed away from light,
          //comparison fails more often). Negative = less shadowed. Range
          //typical: -0.005 to +0.005.
          uniformsRef.sunShadowBias.value = mainLight.shadow.bias + self._sunShadowBiasOffset;
        } else {
          uniformsRef.sunShadowEnabled.value = 0;
        }
        //...and the sibling terrain's own sun shadow on the water (a-land's WaterLightField; see
        //landSunVisibilityAt in water-shader.glsl). With a-land on the page the branch above is
        //off: a-land drops the sky light's shadow map because it shadows its ground itself.
        if(uniformsRef.landWaterLightFrame){
          const wl = (self._sunShadowOverride !== false && typeof ALand !== 'undefined' && ALand.runtime
            && ALand.runtime.TerrainMaterial && ALand.runtime.TerrainMaterial.waterLightField)
            ? ALand.runtime.TerrainMaterial.waterLightField() : null;
          if(wl){
            uniformsRef.landWaterLightMap.value = wl.map;
            uniformsRef.landWaterLightFrame.value.set(wl.frame.x, wl.frame.y, wl.frame.z, 0.0);
          } else {
            uniformsRef.landWaterLightFrame.value.z = 0.0;
          }
        }
        //...and a-land's skyline and sky visibility (field/land-light.js), which the foam, the curtain and the
        //foot's mist read through the flowing material's uniforms.
        if(ARestlessOcean.LandLight) ARestlessOcean.LandLight.update(uniformsRef);
        //...and the off-screen land the SSR's misses fall back to (passes/land-reflection-pass.js).
        if(self.landReflectionPass) self.landReflectionPass.updateUniforms(uniformsRef);

      }
      else{
        uniformsRef.brightestDirectionalLight.value.set(1.0,1.0,1.0);
      }
      uniformsRef.t.value = time * 0.001;

      //Underwater state — guarded so the horizon-skirt material (separate
      //template, no underwater uniforms) is skipped without throwing.
      if(uniformsRef.underwaterFactor){
        uniformsRef.underwaterFactor.value = underwaterFactor;
        uniformsRef.cameraSubmersion.value = cameraSubmersion;
        uniformsRef.waterSurfaceY.value = waterSurfaceY;
        uniformsRef.underwaterReflectionTexture.value = self._reflectionTarget.texture;
        uniformsRef.underwaterReflectionMatrix.value.copy(self._reflectionTextureMatrix);
        uniformsRef.aboveWaterTransmissionTexture.value = self._aboveWaterTransmissionTarget.texture;
      }

      //Sky ambient color = hemisphere-mean sky downwelling (see _readSkyAmbient).
      //View-independent and colour-correct at all times of day. Reading only the
      //y-axis hemisphere (the zenith) gave a near-black ambient because that SH
      //axis clamps to ~0; averaging the three axes fixes it. Falls back to a
      //scene HemisphereLight when running standalone (no a-starry-sky).
      if(self._readSkyAmbient()){
        uniformsRef.skyAmbientColor.value.copy(self._skyAmbientScratch);
      }

      //Sync atmospheric perspective uniforms from a-starry-sky
      if(self.atmosphericPerspectiveEnabled && self.skyDirector){
        const luts = self.skyDirector.getAtmosphericLUTs();
        //Some sky builds publish the LUTs a few frames before the functions
        //string. Skip ONLY this AP block until both exist — an early `return`
        //here would abort tick mid-loop and freeze the CSM/skirt/splash
        //updates below for the frame (and for good if the string never came).
        if(luts && (self.atmosphereFunctionsGLSL || luts.atmosphereFunctionsString)){
          //If we haven't recompiled with atmospheric perspective yet, do it now
          if(!self.atmosphereFunctionsGLSL){
            self.atmosphereFunctionsGLSL = luts.atmosphereFunctionsString;
            //Recompile all cloned materials on each ocean patch instance
            const newFragShader = buildFragmentShader(true, self.atmosphereFunctionsGLSL);
            //Build both vertex variants once via the shared helper so the
            //skirt z-clamp stays in lockstep with the regular ocean across
            //this AP-recompile path.
            const newVtxSrc = buildVertexShader(true, false);
            const skirtVtxSrc = buildVertexShader(true, true);
            let flowVtxSrc = null, flowFragSrc = null;
            for(let j = 0; j < oceanGridInstanceKeys.length; ++j){
              const mesh = oceanPatchGeometryInstances[oceanGridInstanceKeys[j]];
              const isSkirt = (mesh === self.horizonSkirtMesh);
              //Phase 4 flowing surface: its own variant (see registerOceanMesh).
              if(mesh.userData.flowingWater){
                flowVtxSrc = flowVtxSrc || buildVertexShader(true, false, true);
                flowFragSrc = flowFragSrc || buildFragmentShader(true, self.atmosphereFunctionsGLSL, true);
                mesh.material.vertexShader = flowVtxSrc;
                mesh.material.fragmentShader = flowFragSrc;
                mesh.material.fog = true;
                mesh.material.needsUpdate = true;
                continue;
              }
              mesh.material.vertexShader = isSkirt ? skirtVtxSrc : newVtxSrc;
              mesh.material.fragmentShader = newFragShader;
              mesh.material.fog = true;
              mesh.material.needsUpdate = true;
            }
            //Also update the source material for any future clones
            self.oceanMaterial.vertexShader = newVtxSrc;
            self.oceanMaterial.fragmentShader = newFragShader;
            self.oceanMaterial.fog = true;
            self.oceanMaterial.needsUpdate = true;
            //Stop the sky dome from writing depth so the skirt (renderOrder 1)
            //can pass its depth test against dome pixels and overdraw the
            //dome's lower hemisphere. The dome itself does not need its own
            //depth in the buffer (single mesh, sky-radiance-only shader);
            //sun/moon meshes depth-test against the unwritten far depth.
            const atmRenderer = self.skyDirector && self.skyDirector.renderers && self.skyDirector.renderers.atmosphereRenderer;
            if(atmRenderer && atmRenderer.skyMesh && atmRenderer.skyMesh.material){
              atmRenderer.skyMesh.material.depthWrite = false;
            }
          }
          const skyState = luts.skyState;
          uniformsRef.atmosphereTransmittance.value = luts.transmittance;
          uniformsRef.atmosphereMieInscattering.value = luts.mieInscatteringSum;
          uniformsRef.atmosphereRayleighInscattering.value = luts.rayleighInscatteringSum;
          uniformsRef.atmSunPosition.value.copy(skyState.sun.position);
          uniformsRef.atmMoonPosition.value.copy(skyState.moon.position);
          uniformsRef.atmSunHorizonFade.value = skyState.sun.horizonFade;
          uniformsRef.atmMoonHorizonFade.value = skyState.moon.horizonFade;
          uniformsRef.atmScatteringSunIntensity.value = skyState.sun.intensity * luts.atmosphericParameters.solarIntensity / 1367.0;
          uniformsRef.atmScatteringMoonIntensity.value = skyState.moon.intensity * luts.atmosphericParameters.lunarMaxIntensity / 29.0;
          uniformsRef.atmMoonLightColor.value.copy(skyState.moon.lightingModifier);
          uniformsRef.atmCameraHeight.value = luts.atmosphericParameters.cameraHeight;
          uniformsRef.atmDistanceScale.value = self.atmosphericPerspectiveDistanceScale;
          if(luts.blueNoiseTexture){
            uniformsRef.blueNoiseTexture.value = luts.blueNoiseTexture;
          }
        }
      }

      //Blue noise dithering — always update time, texture comes from sky if available
      uniformsRef.blueNoiseTime.value = performance.now();
    }

    //Copy what the loop just bound into the arrays the water shaders sample. After the loop, because
    //it reads the uniforms; before the main render, which is the only one that draws them.
    self.packedMapsPass.tick({
      sea: seaUniforms || flowUniforms,
      flow: flowUniforms,
      underwaterRendered: self._reflectionPairDrawn === true
    });
    self._reflectionPairDrawn = false;

    //Horizon skirt follows the camera in XZ and sits at the FFT ocean's rest
    //plane (heightOffset) so it is coplanar with the clipmap. Pinning it at
    //y=0 left a flat water sheet heightOffset metres below the real surface —
    //invisible from a normal above-water eye height but starkly visible as an
    //"odd second water mesh" once the camera drops underwater. All uniform
    //updates happen via the per-instance loop above — the skirt is registered
    //in oceanGridInstanceKeys so it gets the same FFT cascade textures, light
    //state, atm LUTs, etc. that real ocean tiles get.
    //Phase 2: the BASE plane, like the clipmap patches — the shared vertex
    //shader lifts each skirt vertex by (field level − baseHeightOffset), so
    //placing the skirt at waterLevelAt(camera) counted a lake's height twice
    //and floated a lake-level sheet out to the horizon.
    if(self.horizonSkirtMesh){
      self.horizonSkirtMesh.position.set(sceneCamera.position.x,
        self.heightOffset, sceneCamera.position.z);
    }


    //Ocean-only CSM pass. MUST run after every ocean material has had its
    //cascade textures/uniforms refreshed for this frame — the shadow material
    //picks up the current FFT state by reference. The pass then pushes the
    //resulting depth textures + shadow matrices back to each water material.
    if(self.oceanShadowPass){
      self.oceanShadowPass.tick({
        camera: sceneCamera,
        sunLight: self.directionalLights.length > 0 ? self.directionalLights[0] : null,
        instanceKeys: oceanGridInstanceKeys,
        instances: oceanPatchGeometryInstances,
        sunDirectionScratch: directionalLightDirection,
        oceanShadowOverride: self._oceanShadowOverride
      });
    }

    //Refresh shadow-frustum visualisers if active. Both the scene sun shadow
    //camera and each CSM lightCamera move every frame; helpers need .update()
    //to redraw their wireframes against the current matrices.
    if(self._shadowHelpers){
      for(let i = 0; i < self._shadowHelpers.length; i++){
        self._shadowHelpers[i].update();
      }
    }

    //Broadcast the current sun direction to every fog-receiving material so
    //the underwater chunk's HG sun phase reads the right vector. Cheap scene
    //traversal; the per-material write is a Vector3.copy().
    if(self.underwaterFogChunk) self.underwaterFogChunk.broadcastSunDir();

    //── Splash particles ──────────────────────────────────────────────────────
    //Run emission + sim last (the offscreen passes are done), then re-show the
    //mesh so it lands in this frame's main render only.
    if(self.oceanSplash){
      const sp = self.oceanSplash;
      self._splashSunColor = self._splashSunColor || new THREE.Color();
      self._splashAmbient = self._splashAmbient || new THREE.Color();
      self._splashSunDir = self._splashSunDir || new THREE.Vector3(0.0, 1.0, 0.0);
      if(self.brightestDirectionalLight){
        const ml = self.brightestDirectionalLight;
        self._splashSunColor.copy(ml.color).multiplyScalar(ml.intensity);
        //Direction TO the sun (world): the light points position -> target, so the
        //sun lies along (position - target). Feeds the splash forward-scatter phase.
        ARestlessOcean.lightOffset(ml, self._splashSunDir).normalize();
      } else {
        self._splashSunColor.setRGB(1.0, 1.0, 1.0);
      }
      //TRUE solar elevation (sin), independent of which light is brightest. brightestDirectionalLight
      //becomes the MOON at night, so its .y cannot tell day from night; the sky state's sun position
      //can. The splash gates its daytime sky-fill on this so a high moon never reads as daytime.
      //(WaterfallMistPass.solarElevation: the falls' foot volumes gate on the same value.)
      const _sunElev = ARestlessOcean.Passes.WaterfallMistPass.solarElevation(self);
      if(self._readSkyAmbient()){
        self._splashAmbient.setRGB(self._skyAmbientScratch.x, self._skyAmbientScratch.y, self._skyAmbientScratch.z);
      } else {
        self._splashAmbient.setRGB(0.3, 0.4, 0.5);
      }
      //Camera forward, flattened to the XZ plane and normalised. The shore scan
      //biases its detector density toward what the camera is actually looking at
      //(dense in front, thinned behind) so the budget is spent on visible spray.
      self._splashFwd = self._splashFwd || new THREE.Vector3();
      self.camera.getWorldDirection(self._splashFwd);
      let _fwdX = self._splashFwd.x, _fwdZ = self._splashFwd.z;
      const _fwdL = Math.sqrt(_fwdX * _fwdX + _fwdZ * _fwdZ);
      if(_fwdL > 1e-4){ _fwdX /= _fwdL; _fwdZ /= _fwdL; } else { _fwdX = 0.0; _fwdZ = 1.0; }
      //Scene sun shadow: hand the splash the SAME directional-light shadow map + params
      //the water surface receives (see the sunShadow* wiring above), so spray darkens
      //under the rocks / lighthouse consistently. Auto-detect + console override match.
      let _shEnabled = 0, _shMap = null, _shMatrix = null, _shW = 2048.0, _shH = 2048.0,
          _shRadius = 1.0, _shBias = 0.0;
      const _sLight = self.brightestDirectionalLight;
      if(_sLight && _sLight.castShadow && _sLight.shadow && _sLight.shadow.map){
        _shEnabled = (self._sunShadowOverride === false) ? 0 : 1;
        _shMap = self._sunShadowTexture(_sLight);
        _shMatrix = _sLight.shadow.matrix;
        _shW = _sLight.shadow.mapSize.x; _shH = _sLight.shadow.mapSize.y;
        _shRadius = _sLight.shadow.radius;
        _shBias = _sLight.shadow.bias + (self._sunShadowBiasOffset || 0.0);
      }
      //Sky reflection source for the bead rims: the same a-starry-sky metering fisheye the
      //water SSR fallback samples (worldXZ -> UV). Null when no sky system is present, in
      //which case the splash shader falls back to the flat sky-ambient colour.
      let _meterTex = null;
      if(self.skyDirector && self.skyDirector.renderers && self.skyDirector.renderers.meteringSurveyRenderer){
        const _msr = self.skyDirector.renderers.meteringSurveyRenderer;
        _meterTex = _msr.meteringSurveyRenderer.getCurrentRenderTarget(_msr.meteringSurveyVar).texture;
      }
      //The volumetric mist takes over the falls' mist puffs while it is up (type 3 clumps stay),
      //but only for the falls it has a hull for: one fall's cone used to silence every fall's
      //puffs, and a fall too short or broken for a cone had no mist at all (sunken-shores, 2026-10-25).
      sp.fallMistVolumetricActive = !!(sp.fallMistVolumetric && self.waterfallMistPass && self.waterfallMistPass.wantVisible);
      sp.fallMistHulled = sp.fallMistVolumetricActive ? self.waterfallMistPass.hulledNappes : null;
      sp.tick({
        time: time,
        ambientPiFix: self.ambientPiFix,
        camX: self.globalCameraPosition.x,
        camZ: self.globalCameraPosition.z,
        camFwdX: _fwdX,
        camFwdZ: _fwdZ,
        //Real wind velocity (m/s, world X/Z), NOT foamScrollVelocityVec — that
        //one is a deliberately-slowed foam-texture drift (windSpeed*0.04) and
        //would barely budge the spray. windVelocity.x->world X, .y->world Z.
        windX: self.windVelocity.x,
        windZ: self.windVelocity.y,
        sunColor: self._splashSunColor,
        skyAmbient: self._splashAmbient,
        sunDir: self._splashSunDir,
        sunElevation: _sunElev,
        sunShadowEnabled: _shEnabled,
        sunShadowMap: _shMap,
        sunShadowMatrix: _shMatrix,
        sunShadowMapW: _shW,
        sunShadowMapH: _shH,
        sunShadowRadius: _shRadius,
        sunShadowBias: _shBias,
        skyReflectTex: _meterTex,
        //Framebuffer size, not the G-buffer's: see screenResolution above.
        viewportHeight: rendererSize.y,
        resW: rendererSize.x,
        resH: rendererSize.y,
        linearDepthTexture: self.refractionGBufferTarget.textures[2],
        //Phase 4: the waterfalls FlowFoamPass found near the camera (plunge spray).
        falls: (self.flowSurfacePass && self.flowSurfacePass.enabled && self.flowSurfacePass.foamPass)
          ? self.flowSurfacePass.foamPass.nearFalls : null,
        //Phase 6: traced falls, whose impacts replace the bed-point placeholder above.
        nappes: self.waterfallSheetPass ? self.waterfallSheetPass.liveNappes() : null,
        //Phase 6b: a-land's CPU water level, so fall mist/splash dies on the pool it lands in.
        getWaterAt: (self._landTerrainApi && typeof self._landTerrainApi.getWaterAt === 'function')
          ? self._landTerrainApi.getWaterAt : null
      });
      //Airborne spray is an above-water phenomenon: hide it whenever the camera is submerged, or the
      //mist/foam billboards punch through the underwater ceiling (they render on OCEAN_LAYER in the
      //main pass and do not depth-interact with the from-below surface). _wasUnderwater is the same
      //committed submersion state that drives the underwater fog/ceiling swap.
      sp.mesh.visible = sp.enabled && !self._wasUnderwater;
    }
    //The waterfall mist too: above water only, main render only.
    if(self.waterfallMistPass && self.waterfallMistPass.mesh){
      self.waterfallMistPass.mesh.visible = self.waterfallMistPass.wantVisible && !self._wasUnderwater;
    }
    if(self.waterfallSplashPass && self.waterfallSplashPass.mesh){
      self.waterfallSplashPass.mesh.visible = self.waterfallSplashPass.wantVisible && !self._wasUnderwater;
    }
    if(self.waterfallCloudPass && self.waterfallCloudPass.mesh){
      self.waterfallCloudPass.mesh.visible = self.waterfallCloudPass.wantVisible && !self._wasUnderwater;
    }
    //Phase 8e: the waterline overlay, for the main render only (hidden for every offscreen
    //pass at the top of tick).
    if(self.waterlinePass){
      const wl = self._waterline;
      const gb = self.refractionGBufferTarget;
      self.waterlinePass.prepare({
        band: !!(wl && wl.straddle) && !!self._uwMurkCamDepthScratch,
        waterPass: self.waterlineWaterPass !== false && self._fogChunkInjected === true,
        under: self._wasUnderwater,
        airTexture: (self._wasUnderwater && self._aboveWaterTransmissionTarget) ? self._aboveWaterTransmissionTarget.texture : null,
        airPass: self.waterlineAirPass !== false,
        camera: self.camera,
        murk: self._uwMurkCamDepthScratch,
        ceiling: self._uwReflCamDepthMurk || self._uwMurkCamDepthScratch,
        extinction: self._uwExtinction,
        depthTexture: gb && gb.textures ? gb.textures[2] : null,
        width: gb ? gb.width : 1,
        height: gb ? gb.height : 1
      });
      self.waterlinePass.setVisible(true);
    }

    //Sampler budget, once, a few frames in. Each offscreen pass links its own
    //program on first use, so counting on frame 1 would miss most of them.
    if(self._textureUnitAuditTick >= 0){
      self._textureUnitAuditTick++;
      if(self._textureUnitAuditTick > 8){
        self._textureUnitAuditTick = -1;
        const audit = self.auditTextureUnitBudget();
        //One quiet line with the number, so the budget is visible in any session
        //log without anyone having to go looking for it. auditTextureUnitBudget
        //itself only speaks up when a program is actually over the limit.
        if(audit){
          console.log('[a-restless-ocean] texture units: worst program uses ' +
            audit.worstCount + ' of ' + audit.limit + ' available.');
        }
      }
    }
  };
}

//Phase 1c terrain-edit refresh pacing — see _subscribeTerrainEdits.
ARestlessOcean.OceanGrid.TERRAIN_EDIT_THROTTLE_MS = 150;
ARestlessOcean.OceanGrid.TERRAIN_EDIT_SETTLE_MS = 400;
