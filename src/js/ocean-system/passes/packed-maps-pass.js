//── PackedMaps ───────────────────────────────────────────────────────────────
//
//THE WATER'S TEXTURES, PACKED INTO ARRAYS SO THE SHADERS FIT IN 16 TEXTURE UNITS.
//
//WebGL2 only promises 16 samplers per fragment shader, and Chrome, Edge and Firefox on
//WINDOWS offer exactly that many on every GPU: they run WebGL through ANGLE on Direct3D 11,
//which hands out 16. The water program had grown past 30, so on Windows it did not link and
//no water was drawn. Linux and macOS drivers usually offer 32, which is why it looked fine.
//
//An array texture is ONE unit however many layers it has, but every layer must share one
//size, format, filter and wrap. So the maps are grouped by those:
//
//  aroFieldMaps       512² RGBA32F, linear, clamp      the water field and everything on that grid
//  aroOrthoMaps      1024² RGBA32F, linear, clamp      TerrainOrthoPass's own target; falls' shadow
//  aroGBufferMaps    G-buffer size, RGBA16F, linear    refraction colour, normal
//  aroDetailMaps     1024² RGBA8, repeat, mips, aniso  caustics, foam, foam normal
//  aroUnderwaterMaps reflection size, RGBA16F, linear  the mirror, the view above the surface
//  aroLandLightMaps  R16F, linear                      a-land's skyline atlas, sky visibility
//  aroScatteringMaps 3D RGBA32F                        a-starry-sky's Mie and Rayleigh, end to end in z
//
//Left on their own: the depth textures (the shadow maps and G-buffer depth cannot share a
//colour array), the FFT cascades and ocean CSM (arrays already), the underwater light volume
//and the flow ripple profile (sizes and mips of their own).
//
//HOW IT WORKS. Every pass still renders to the target it always had and still writes the uniform it
//always wrote (waterFieldCascade0, foamDiffuseMap...). tick(), after OceanGrid's per-material loop,
//reads those uniforms and copies each source into its layer: every frame for a map that is
//re-simulated every frame, once for the rest. The copy is texel for texel, so the water samples the
//same numbers. The originals stay, because the CSM caster, the height bake, a-land and others read them;
//and most cannot be drawn straight into a layer, since a ping-pong pass would be reading the
//texture it is writing.
//
//ADDING A MAP TO THE WATER. Do not declare another sampler2D: give it a layer here. In GLSL
//a packed map's name is its LAYER NUMBER (a #define), read through its group's function:
//  texture2D(mouthPlumeMap, uv)  ->  aroMap(mouthPlumeMap, uv)
//tests/texture-units checks the budget in the source; OceanGrid.auditTextureUnitBudget counts
//the linked programs in the browser.
//
//SHARED CHUNKS (FlowHandoff, ShoreBreaker, ShoreReflection, DynamicWaves) are also spliced into programs that
//do not pack: the CSM caster, the height bake. They read through aroMap too, and
//ARestlessOcean.WATER_MAP_GLSL turns that back into plain texture2D where ARO_PACKED_MAPS is
//not defined.
//
//UNIFORMS are shared BY REFERENCE by every water and waterfall material (attach()), like
//a-starry-sky's world lighting: ARestlessOcean.cloneUniforms would leave a clone holding null.

ARestlessOcean.Passes = ARestlessOcean.Passes || {};

ARestlessOcean.Passes.PackedMapsPass = function(oceanGrid){
  this.oceanGrid = oceanGrid;
  this.renderer = oceanGrid.renderer;
  this.uniforms = {
    aroFieldMaps: {value: null},
    aroOrthoMaps: {value: null},
    aroGBufferMaps: {value: null},
    aroDetailMaps: {value: null},
    aroUnderwaterMaps: {value: null},
    aroLandLightMaps: {value: null},
    aroScatteringMaps: {value: null},
    //Share of a field layer the land-reflection atlas fills (it is smaller than the layer).
    aroLandReflScale: {value: new THREE.Vector2(1, 1)},
    //Texel size of the sky-visibility map inside its layer.
    aroLandGroundSize: {value: new THREE.Vector2(1, 1)}
  };
  this.copies = 0;           //layers copied, ever (stats)
  this._keys = {};           //layer -> what it was last copied from
  this._field = null;
  this._gBuffer = null;
  this._detail = null;
  this._underwater = null;
  this._landLight = null;
  this._scattering = null;
  this._scatteringKey = '';

  this._material = new THREE.ShaderMaterial({
    uniforms: {
      packSource: {value: null},
      packMode: {value: 0},
      packLods: {value: new THREE.Vector2()},
      packSize: {value: new THREE.Vector2(1, 1)}
    },
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: ARestlessOcean.Passes.PackedMapsPass.COPY_FRAGMENT,
    blending: THREE.NoBlending,
    depthTest: false,
    depthWrite: false,
    toneMapped: false
  });
  this._quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this._material);
  this._quad.frustumCulled = false;
  this._scene = new THREE.Scene();
  this._scene.add(this._quad);
  this._camera = new THREE.Camera();
};

ARestlessOcean.Passes.PackedMapsPass.FIELD_SIZE = 512;
//The layer of each map in its group: the ONE place they are numbered (the GLSL is built from it).
ARestlessOcean.Passes.PackedMapsPass.LAYERS = {
  field: {
    waterFieldCascade0: 0,
    waterFieldCascade1: 1,
    waterFieldCascade2: 2,
    shoreSwellField: 3,
    dynamicWavesMap: 4,
    mouthPlumeMap: 5,
    flowFoamMap: 6,
    landWaterLightMap: 7,
    landReflAtlas: 8,
    atmosphereTransmittance: 9,
    blueNoiseTexture: 10,
    shoreReflectionMap: 11     //last: only allocated when ShoreReflection is enabled
  },
  ortho: {terrainOrthoMap: 0, fallShadowMap: 1},
  gBuffer: {refractionColorTexture: 0, gBufferNormal: 1},
  detail: {causticMap: 0, foamDiffuseMap: 1, foamNormalMap: 2},
  underwater: {underwaterReflectionTexture: 0, aboveWaterTransmissionTexture: 1},
  landLight: {landHorizonTex: 0, landGroundTex: 1},
  scattering: {atmosphereMieInscattering: 0, atmosphereRayleighInscattering: 1}
};

//The copy. 0: texel for texel. 1: resampled to fill the layer (a source of another size).
//2: a-land's water light at the two mips the water reads, side by side. 3: alpha into red.
ARestlessOcean.Passes.PackedMapsPass.COPY_FRAGMENT = [
  'uniform sampler2D packSource;',
  'uniform int packMode;',
  'uniform vec2 packLods;',
  'uniform vec2 packSize;',
  'void main(){',
  '  ivec2 p = ivec2(gl_FragCoord.xy);',
  '  vec2 uv = gl_FragCoord.xy / packSize;',
  '  if(packMode == 0) gl_FragColor = texelFetch(packSource, p, 0);',
  '  else if(packMode == 1) gl_FragColor = texture2D(packSource, uv);',
  '  else if(packMode == 2) gl_FragColor = vec4(textureLod(packSource, uv, packLods.x).rg, textureLod(packSource, uv, packLods.y).rg);',
  '  else gl_FragColor = vec4(texelFetch(packSource, p, 0).a);',
  '}'
].join('\n');

ARestlessOcean.Passes.PackedMapsPass.GLSL = (function(){
  const L = ARestlessOcean.Passes.PackedMapsPass.LAYERS;
  const lines = [
    '//── PackedMaps (spliced from packed-maps-pass.js — edit it THERE) ──',
    '//A packed map\'s name is its layer number; read it with its group\'s function.',
    '#define ARO_PACKED_MAPS',
    'precision highp sampler2DArray;',
    'precision highp sampler3D;',
    'uniform sampler2DArray aroFieldMaps;',
    'uniform sampler2DArray aroOrthoMaps;',
    'uniform sampler2DArray aroGBufferMaps;',
    'uniform sampler2DArray aroDetailMaps;',
    'uniform sampler2DArray aroUnderwaterMaps;',
    'uniform sampler2DArray aroLandLightMaps;',
    'uniform sampler3D aroScatteringMaps;',
    'uniform vec2 aroLandReflScale;',
    'uniform vec2 aroLandGroundSize;'
  ];
  for(const group in L){
    for(const name in L[group]) lines.push('#define ' + name + ' ' + L[group][name]);
  }
  return lines.concat([
    '#define ARO_MAP int',
    'vec4 aroMap(int layer, vec2 uv){ return texture(aroFieldMaps, vec3(uv, float(layer))); }',
    'vec4 aroMapFetch(int layer, ivec2 p){ return texelFetch(aroFieldMaps, ivec3(p, layer), 0); }',
    'ivec2 aroMapSize(int layer){ return textureSize(aroFieldMaps, 0).xy; }',
    'vec4 aroOrtho(int layer, vec2 uv){ return texture(aroOrthoMaps, vec3(uv, float(layer))); }',
    'vec4 aroGBuffer(int layer, vec2 uv){ return texture(aroGBufferMaps, vec3(uv, float(layer))); }',
    'vec4 aroDetail(int layer, vec2 uv){ return texture(aroDetailMaps, vec3(uv, float(layer))); }',
    'vec4 aroUnderwater(int layer, vec2 uv){ return texture(aroUnderwaterMaps, vec3(uv, float(layer))); }',
    '//Two 3D LUTs end to end in z, each clamped half a texel inside its own half.',
    'vec4 aroScatter(int layer, vec3 uvw){',
    '  float depth = float(textureSize(aroScatteringMaps, 0).z);',
    '  float slices = 0.5 * depth;',
    '  float z = (clamp(uvw.z * slices, 0.5, slices - 0.5) + float(layer) * slices) / depth;',
    '  return texture(aroScatteringMaps, vec3(uvw.xy, z));',
    '}'
  ]).join('\n');
})();

//Give a material the shared uniform objects. After every clone, and before its first draw.
ARestlessOcean.Passes.PackedMapsPass.prototype.attach = function(uniforms){
  if(uniforms.aroFieldMaps !== this.uniforms.aroFieldMaps) Object.assign(uniforms, this.uniforms);
};

ARestlessOcean.Passes.PackedMapsPass.prototype._array = function(width, height, layers, options){
  const target = ARestlessOcean.createArrayRenderTarget(width, height, layers, Object.assign({
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
    stencilBuffer: false
  }, options));
  return target;
};

//Copy a texture into one layer. `corner`: at 1:1 in the layer's corner when it is smaller;
//otherwise a source of another size is resampled to fill the layer.
ARestlessOcean.Passes.PackedMapsPass.prototype._copy = function(texture, target, layer, corner, mode, lods){
  const u = this._material.uniforms;
  const w = texture.image ? texture.image.width : 0, h = texture.image ? texture.image.height : 0;
  const fits = corner && w <= target.width && h <= target.height;
  const outW = fits ? w : target.width, outH = fits ? h : target.height;
  u.packSource.value = texture;
  u.packMode.value = mode !== undefined ? mode : ((w === outW && h === outH) ? 0 : 1);
  if(lods) u.packLods.value.copy(lods);
  u.packSize.value.set(outW, outH);
  target.viewport.set(0, 0, outW, outH);
  this.renderer.setRenderTarget(target, layer);
  this.renderer.render(this._scene, this._camera);
  target.viewport.set(0, 0, target.width, target.height);
  u.packSource.value = null;
  this.copies++;
};

//...and only when the layer does not already hold it. three bumps a texture's version when its
//pixels are replaced; `extra` covers what it cannot see, a render target drawn into again.
ARestlessOcean.Passes.PackedMapsPass.prototype._copyOnce = function(name, texture, target, layer, extra, corner, mode){
  if(!texture || !texture.image || !(texture.image.width > 0)) return;
  const key = target.texture.id + ':' + texture.id + ':' + texture.version + ':' + texture.image.width + 'x' + texture.image.height + ':' + (extra || '');
  if(this._keys[name] === key) return;
  this._copy(texture, target, layer, corner, mode);
  this._keys[name] = key;
};

//ctx: {sea, flow: the uniforms of a sea material and of a flowing one (or null), after this
//      frame's writes; underwaterRendered: the reflection pass drew its pair this frame}
ARestlessOcean.Passes.PackedMapsPass.prototype.tick = function(ctx){
  const sea = ctx.sea, flow = ctx.flow;
  if(!sea) return;
  const r = this.renderer;
  const prevRT = r.getRenderTarget();
  const prevFace = r.getActiveCubeFace(), prevMip = r.getActiveMipmapLevel();
  const prevAutoClear = r.autoClear;
  const prevXr = r.xr.enabled;
  const prevShadowAuto = r.shadowMap.autoUpdate;
  r.autoClear = false;
  r.xr.enabled = false;
  r.shadowMap.autoUpdate = false;
  try {
    this._packField(sea, flow);
    this._packOrtho(sea);
    this._packGBuffer(sea);
    this._packDetail(sea);
    if(ctx.underwaterRendered) this._packUnderwater(sea);
    this._packLandLight(sea);
    this._packScattering(sea);
  } finally {
    r.autoClear = prevAutoClear;
    r.xr.enabled = prevXr;
    r.shadowMap.autoUpdate = prevShadowAuto;
    r.setRenderTarget(prevRT, prevFace, prevMip);
  }
};

ARestlessOcean.Passes.PackedMapsPass.prototype._packField = function(sea, flow){
  const PM = ARestlessOcean.Passes.PackedMapsPass, L = PM.LAYERS.field;
  if(!this._field){
    //A float texture only filters with OES_texture_float_linear, and without it samples as zero:
    //fall back to nearest, as the water field itself does (WaterFieldPass.init).
    const filter = this.renderer.extensions.has('OES_texture_float_linear') ? THREE.LinearFilter : THREE.NearestFilter;
    const layers = L.shoreReflectionMap + (ARestlessOcean.ShoreReflection && ARestlessOcean.ShoreReflection.ENABLED ? 1 : 0);
    this._field = this._array(PM.FIELD_SIZE, PM.FIELD_SIZE, layers, {type: THREE.FloatType, minFilter: filter, magFilter: filter});
    this.uniforms.aroFieldMaps.value = this._field.texture;
  }
  const target = this._field;
  const og = this.oceanGrid;
  const on = function(u, name){ return u[name] && u[name].value > 0.5; };

  //Settled between refills.
  const refills = og.waterFieldPass ? og.waterFieldPass.refillCount : 0;
  for(let i = 0; i < 3; ++i){
    const name = 'waterFieldCascade' + i;
    this._copyOnce(name, sea[name].value, target, L[name], refills);
  }
  if(sea.shoreSwellField) this._copyOnce('shoreSwellField', sea.shoreSwellField.value, target, L.shoreSwellField,
    og.swellArrivalPass ? og.swellArrivalPass.solveCount : 0);
  this._copyOnce('atmosphereTransmittance', sea.atmosphereTransmittance && sea.atmosphereTransmittance.value, target, L.atmosphereTransmittance);
  this._copyOnce('blueNoiseTexture', sea.blueNoiseTexture && sea.blueNoiseTexture.value, target, L.blueNoiseTexture, '', true);
  const atlas = on(sea, 'landReflOn') ? sea.landReflAtlas.value : null;
  if(atlas){
    this._copyOnce('landReflAtlas', atlas, target, L.landReflAtlas, og.landReflectionPass ? og.landReflectionPass.packCount : 0, true);
    this.uniforms.aroLandReflScale.value.set(
      atlas.image.width <= target.width ? atlas.image.width / target.width : 1.0,
      atlas.image.height <= target.height ? atlas.image.height / target.height : 1.0);
  }

  //Stepped or re-baked every frame.
  if(on(sea, 'dynamicWavesEnabled') && sea.dynamicWavesMap.value) this._copy(sea.dynamicWavesMap.value, target, L.dynamicWavesMap);
  if(on(sea, 'mouthPlumeEnabled') && sea.mouthPlumeMap.value) this._copy(sea.mouthPlumeMap.value, target, L.mouthPlumeMap);
  if(target.depth > L.shoreReflectionMap && on(sea, 'shoreReflectionEnabled') && sea.shoreReflectionMap.value){
    this._copy(sea.shoreReflectionMap.value, target, L.shoreReflectionMap);
  }
  if(flow && flow.flowFoamMap && flow.flowFoamMap.value) this._copy(flow.flowFoamMap.value, target, L.flowFoamMap);
  if(sea.landWaterLightFrame.value.z > 0.0 && on(sea, 'landShadowEnabled') && sea.landWaterLightMap.value){
    this._lods = this._lods || new THREE.Vector2();
    //.rg the surface's mip, .ba the body's (never finer than 3): landSunVisibilityLod.
    const lod = Math.max(sea.landShadowLod.value, 0.0);
    this._lods.set(lod, Math.max(lod, 3.0));
    this._copy(sea.landWaterLightMap.value, target, L.landWaterLightMap, false, 2, this._lods);
  }
};

//TerrainOrthoPass draws its pack straight into layer 0 of its own array; the falls' shadow joins it.
ARestlessOcean.Passes.PackedMapsPass.prototype._packOrtho = function(sea){
  const pass = this.oceanGrid.terrainOrthoPass;
  const target = pass && pass.packedRenderTarget;
  if(!target) return;
  this.uniforms.aroOrthoMaps.value = target.texture;
  if(sea.fallShadowParams && sea.fallShadowParams.value.x > 0.5 && sea.fallShadowMap.value){
    this._copy(sea.fallShadowMap.value, target, ARestlessOcean.Passes.PackedMapsPass.LAYERS.ortho.fallShadowMap);
  }
};

//A pair of same-sized half-float targets, reallocated when their size changes.
ARestlessOcean.Passes.PackedMapsPass.prototype._packPair = function(target, first, second){
  const w = first.image.width, h = first.image.height;
  if(!target || target.width !== w || target.height !== h){
    if(target) target.dispose();
    target = this._array(w, h, 2, {type: THREE.HalfFloatType});
  }
  this._copy(first, target, 0);
  this._copy(second, target, 1);
  return target;
};

ARestlessOcean.Passes.PackedMapsPass.prototype._packGBuffer = function(sea){
  const color = sea.refractionColorTexture.value, normal = sea.gBufferNormal.value;
  if(!color || !normal || !color.image || !(color.image.width > 0)) return;
  this._gBuffer = this._packPair(this._gBuffer, color, normal);
  this.uniforms.aroGBufferMaps.value = this._gBuffer.texture;
};

ARestlessOcean.Passes.PackedMapsPass.prototype._packUnderwater = function(sea){
  const mirror = sea.underwaterReflectionTexture.value, above = sea.aboveWaterTransmissionTexture.value;
  if(!mirror || !above) return;
  this._underwater = this._packPair(this._underwater, mirror, above);
  this.uniforms.aroUnderwaterMaps.value = this._underwater.texture;
};

//The image files, as each arrives. A page may swap in its own at any size: the array takes the
//largest, and a smaller one is resampled up to it.
ARestlessOcean.Passes.PackedMapsPass.prototype._packDetail = function(sea){
  const L = ARestlessOcean.Passes.PackedMapsPass.LAYERS.detail;
  let w = 0, h = 0;
  for(const name in L){
    const t = sea[name] && sea[name].value;
    if(!t || !t.image) continue;
    w = Math.max(w, t.image.width || 0);
    h = Math.max(h, t.image.height || 0);
  }
  if(!(w > 0 && h > 0)) return;
  if(!this._detail || this._detail.width < w || this._detail.height < h){
    if(this._detail) this._detail.dispose();
    this._detail = this._array(w, h, 3, {
      type: THREE.UnsignedByteType,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.RepeatWrapping,
      minFilter: THREE.LinearMipmapLinearFilter,
      generateMipmaps: true,
      anisotropy: 8
    });
    this.uniforms.aroDetailMaps.value = this._detail.texture;
  }
  for(const name in L) this._copyOnce(name, sea[name] && sea[name].value, this._detail, L[name]);
};

//a-land's skyline atlas and its sky visibility. Both are read at lod 0 inside their own texel
//bounds (land-light.js), so each sits at 1:1 in the corner of a layer big enough for either.
ARestlessOcean.Passes.PackedMapsPass.prototype._packLandLight = function(sea){
  if(!sea.landLightOn) return;
  const L = ARestlessOcean.Passes.PackedMapsPass.LAYERS.landLight;
  const horizon = sea.landLightOn.value.x > 0.5 ? sea.landHorizonTex.value : null;
  const ground = sea.landLightOn.value.y > 0.5 ? sea.landGroundTex.value : null;
  if(!horizon && !ground) return;
  let w = this._landLight ? this._landLight.width : 1, h = this._landLight ? this._landLight.height : 1;
  for(const t of [horizon, ground]){
    if(!t || !t.image) continue;
    w = Math.max(w, t.image.width || 1);
    h = Math.max(h, t.image.height || 1);
  }
  if(!this._landLight || this._landLight.width !== w || this._landLight.height !== h){
    if(this._landLight) this._landLight.dispose();
    this._landLight = this._array(w, h, 2, {type: THREE.HalfFloatType, format: THREE.RedFormat});
    this.uniforms.aroLandLightMaps.value = this._landLight.texture;
  }
  this._copyOnce('landHorizonTex', horizon, this._landLight, L.landHorizonTex, '', true);
  if(ground){
    this._copyOnce('landGroundTex', ground, this._landLight, L.landGroundTex, '', true, 3);
    this.uniforms.aroLandGroundSize.value.set(ground.image.width, ground.image.height);
  }
};

//a-starry-sky keeps its two LUTs on the CPU as well, so joining them is an array copy, once.
ARestlessOcean.Passes.PackedMapsPass.prototype._packScattering = function(sea){
  const mie = sea.atmosphereMieInscattering && sea.atmosphereMieInscattering.value;
  const rayleigh = sea.atmosphereRayleighInscattering && sea.atmosphereRayleighInscattering.value;
  if(!mie || !rayleigh) return;
  const key = mie.id + ':' + mie.version + ':' + rayleigh.id + ':' + rayleigh.version;
  if(key === this._scatteringKey) return;
  const a = mie.image, b = rayleigh.image;
  if(!a || !b || !a.data || !b.data) return;
  this._scatteringKey = key;
  if(a.width !== b.width || a.height !== b.height || a.depth !== b.depth || a.data.length !== b.data.length){
    console.error('[a-restless-ocean] the sky\'s Mie and Rayleigh LUTs differ in size, so they cannot share a texture unit.');
    return;
  }
  const data = new a.data.constructor(a.data.length * 2);
  data.set(a.data, 0);
  data.set(b.data, a.data.length);
  const texture = new THREE.Data3DTexture(data, a.width, a.height, a.depth * 2);
  for(const property of ['format', 'type', 'internalFormat', 'colorSpace', 'minFilter', 'magFilter', 'wrapS', 'wrapT', 'wrapR', 'unpackAlignment']){
    texture[property] = mie[property];
  }
  texture.needsUpdate = true;
  if(this._scattering) this._scattering.dispose();
  this._scattering = texture;
  this.uniforms.aroScatteringMaps.value = texture;
};

ARestlessOcean.Passes.PackedMapsPass.prototype.stats = function(){
  const size = function(t){ return t ? t.width + 'x' + t.height + 'x' + t.depth : null; };
  return {copies: this.copies, field: size(this._field), gBuffer: size(this._gBuffer), detail: size(this._detail),
          underwater: size(this._underwater), landLight: size(this._landLight), scattering: !!this._scattering};
};

ARestlessOcean.Passes.PackedMapsPass.prototype.dispose = function(){
  for(const name of ['_field', '_gBuffer', '_detail', '_underwater', '_landLight', '_scattering']){
    if(this[name]) this[name].dispose();
    this[name] = null;
  }
  for(const name in this.uniforms){
    if(name.indexOf('Maps') >= 0) this.uniforms[name].value = null;
  }
  this._keys = {};
  this._scatteringKey = '';
  this._material.dispose();
  this._quad.geometry.dispose();
};
