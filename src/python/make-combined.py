import os, re
import subprocess
import tempfile

#Bundles every a-restless-ocean source file into a single distributable, in the
#same load order the examples use (see examples/personal-ocean/islands.html — that
#order is the source of truth for inter-file dependencies). Produces in
#dist/:
#   a-restless-ocean.v<VERSION>.js      — concatenated, debug-stripped, readable
#   a-restless-ocean.v<VERSION>.min.js  — additionally GLSL-comment-stripped + terser
#   a-restless-ocean.master.js / .master.min.js — the same, under a stable name
#and removes any older a-restless-ocean.v*.js / .v*.min.js. The version lives in
#version.txt beside this script (just "0.3.0"): to release, edit it and rerun.
#Path-anchored: runs from anywhere.
#
#Two strip passes run here:
#  1. DEBUG regions — anything between //$DEBUG_START$ and //$DEBUG_END$ markers is
#     removed from BOTH outputs so production never ships the in-browser debug
#     tooling (the 40-mode shader visualiser, the window.set* live tuners, console
#     probes). Dev runs the loose source files (islands.html) where the markers are
#     inert comments, so the tooling stays available while iterating.
#  2. GLSL comments — in the min build only, the quoted '//...' lines inside the
#     shader string-arrays are dropped to shrink the payload before terser.

HERE     = os.path.dirname(os.path.abspath(__file__))
LIB_NAME = 'a-restless-ocean'

#Ordered list of source files (relative to ../js/). Mirrors the proven <script>
#order in examples/personal-ocean/islands.html. Anything under materials/ carries
#GLSL as string-arrays and gets the extra comment-strip in the min build.
JS_FILE_NAMES = [
    'three_js_extensions/GPUComputeRenderer.js',
    'three_js_extensions/BufferGeometryUtils.js',
    'ARestlessOcean.js',
    'ocean-system/materials/fft-waves/noise-pass.js',
    'ocean-system/materials/fft-waves/h_0-pass.js',
    'ocean-system/materials/fft-waves/h_k-pass.js',
    'ocean-system/materials/fft-waves/compute-twiddle-indices.js',
    'ocean-system/materials/fft-waves/butterfly-pass.js',
    'ocean-system/materials/ocean-material/position-pass.js',
    'ocean-system/materials/ocean-material/water-shader.js',
    'ocean-system/materials/ocean-material/ocean-shadow.js',
    #horizon-skirt.js intentionally NOT bundled: the standalone skirt material
    #was never instantiated (the real skirt clones the FFT water material in
    #ocean-grid.js) and its copy of the atmospheric-perspective GLSL drifts.
    'ocean-system/materials/ocean-material/ocean-splash.js',
    'ocean-system/materials/ocean-material/waterfall-sheet.js',
    'ocean-system/materials/ocean-material/waterfall-mist.js',
    'ocean-system/materials/ocean-material/waterfall-splash.js',
    'ocean-system/materials/ocean-material/waterfall-cloud-noise.js',
    'ocean-system/materials/ocean-material/waterfall-cloud.js',
    'ocean-system/luts/ocean-height-band-library.js',
    'ocean-system/luts/ocean-wave-field.js',
    'ocean-system/luts/ocean-height-composer.js',
    'ocean-system/luts/waterfall-nappe.js',
    'ocean-system/luts/waterfall-mist-hull.js',
    'ocean-system/luts/waterfall-splash-hull.js',
    'ocean-system/luts/waterfall-cloud-puffs.js',
    'ocean-system/luts/waterfall-cloud-noise.js',
    'ocean-system/components/ocean-patch-geometry.js',
    'ocean-system/components/ocean-patch.js',
    'ocean-system/components/ocean-shadow-csm.js',
    #Render passes extracted from ocean-grid.js (Phase 0). Loaded BEFORE the grid
    #so its constructor can instantiate them; each is guarded there anyway.
    'ocean-system/passes/caustic-projection-pass.js',
    'ocean-system/passes/foreign-terrain-twin.js',
    'ocean-system/passes/refraction-gbuffer-pass.js',
    'ocean-system/passes/land-reflection-pass.js',
    'ocean-system/passes/terrain-ortho-pass.js',
    'ocean-system/field/water-tile-decoder.js',
    'ocean-system/field/land-light.js',
    #Before the grid, which splices its GLSL into every water shader as it is built.
    'ocean-system/passes/packed-maps-pass.js',
    'ocean-system/passes/water-tile-decode-pass.js',
    'ocean-system/passes/water-field-pass.js',
    'ocean-system/passes/swell-arrival-pass.js',
    'ocean-system/passes/height-readback-pass.js',
    'ocean-system/passes/waterline-pass.js',
    'ocean-system/passes/hero-shadow-pass.js',
    'ocean-system/passes/shore-reflection-pass.js',
    'ocean-system/passes/dynamic-waves-pass.js',
    'ocean-system/passes/flow-foam-pass.js',
    'ocean-system/passes/flow-surface-pass.js',
    'ocean-system/passes/mouth-plume-pass.js',
    'ocean-system/passes/swash-surface-pass.js',
    'ocean-system/passes/waterfall-sheet-pass.js',
    'ocean-system/passes/waterfall-shadow-pass.js',
    'ocean-system/passes/waterfall-mist-pass.js',
    'ocean-system/passes/waterfall-splash-pass.js',
    'ocean-system/passes/waterfall-cloud-pass.js',
    'ocean-system/passes/reflection-pass.js',
    'ocean-system/passes/underwater-volume-pass.js',
    'ocean-system/passes/underwater-fog-chunk.js',
    'ocean-system/passes/ocean-shadow-pass.js',
    'ocean-system/passes/ocean-debug-controls.js',
    'ocean-system/field/water-state.js',
    'ocean-system/components/ocean-grid.js',
    'ocean-system/components/ocean-splash.js',
    'ocean-system/components/ocean-config/config-core.js',
    'ocean-system/components/ocean-config/config-water.js',
    'ocean-system/components/ocean-config/config-foam.js',
    'ocean-system/components/ocean-config/config-caustics.js',
    'ocean-system/components/ocean-config/config-reflection.js',
    'ocean-system/components/ocean-config/config-atmosphere.js',
    'ocean-system/components/ocean-config/config-terrain.js',
    'ocean-system/components/ocean-config/config-shadow.js',
    'ocean-system/components/ocean-state.js',
    'ocean-system/components/a-restless-ocean.js',
    'ocean-system/components/ocean-static-mask.js',
    'ocean-system/components/buoyant.js',
    'ocean-system/components/water-interactor.js',
]

#Drop the UMD `if(typeof exports !== 'undefined'){...}` tails so the bundle stays
#browser-global only (matches the original behaviour).
EXPORTS_REGEX = re.compile(r"(if\(typeof\sexports\s.*?\})", re.DOTALL)

#Remove a //$DEBUG_START$ ... //$DEBUG_END$ span. Non-greedy so each marker pair
#closes on its own END. Matched per-file, so a span never crosses a file boundary.
#In plain-JS files the markers are bare comments and the whole region (handles,
#methods) is deleted cleanly. In generated shader files the markers were emitted by
#create-shader.py as quoted entries ('//$DEBUG_START$',) — the regex matches inside
#the quotes and leaves a harmless empty '' string entry where the block was.
DEBUG_REGEX = re.compile(r"//\$DEBUG_START\$.*?//\$DEBUG_END\$", re.DOTALL)

#GLSL-comment strippers for the min build (operate on the quoted shader strings).
GLSL_LINE_COMMENT     = re.compile(r"([\'\"]\/\/.*[\'\"],)")
GLSL_TRAILING_COMMENT = re.compile(r"([\'\"].*)(\/\/.*)([\'\"],)")
GLSL_BLOCK_COMMENT    = re.compile(r"[\'\"]/\*[^*]*\*+(?:[^/*][^*]*\*+)*/[\'\"]\,")

#Functional GLSL markers are load-bearing comments: water-shader.js splices
#a-starry-sky's atmosphere functions at the '//ATMOSPHERE_FUNCTIONS_INJECTION_POINT'
#line via a runtime indexOf. Never strip a comment line containing INJECTION_POINT —
#dropping it ships a min build whose computeSkyRadiance can't compile in production.
MARKER_KEEP = 'INJECTION_POINT'

def strip_glsl_comments(code):
    out = []
    for line in code.split('\n'):
        if MARKER_KEEP not in line:
            line = GLSL_LINE_COMMENT.sub('', line)
            line = GLSL_TRAILING_COMMENT.sub(r"\1\3", line)
        out.append(line)
    return GLSL_BLOCK_COMMENT.sub('', '\n'.join(out))

def read_version():
    path = os.path.join(HERE, 'version.txt')
    try:
        with open(path, encoding='utf-8') as f:
            version = f.read().strip()
    except OSError:
        raise SystemExit('version.txt not found beside make-combined.py (' + path + ')')
    if version[:1] in ('v', 'V'):
        version = version[1:]
    if not re.match(r'^\d+\.\d+\.\d+$', version):
        raise SystemExit('version.txt must hold major.minor.patch, e.g. 1.3.0 (got %r)' % version)
    return version

def publish(out_dir, lib, version, readable, minified=None):
    #Writes lib.vX.js (+ .min.js when minified is given), overwrites lib.master.js (+ .min.js),
    #then deletes every OTHER version's lib.v*.js / .v*.min.js. Deletion runs only after the
    #writes succeed, so a failed build never leaves dist/ without a bundle.
    os.makedirs(out_dir, exist_ok=True)
    versioned = os.path.join(out_dir, '%s.v%s' % (lib, version))
    master = os.path.join(out_dir, lib + '.master')
    if isinstance(readable, str):
        readable = readable.encode('utf-8')
    outputs = [(versioned + '.js', readable), (master + '.js', readable)]
    if minified is not None:
        outputs += [(versioned + '.min.js', minified), (master + '.min.js', minified)]
    for path, data in outputs:
        with open(path, 'wb') as w:
            w.write(data)
        print('Wrote ' + path)
    current = {os.path.basename(versioned + '.js'), os.path.basename(versioned + '.min.js')}
    stale = re.compile(r'^%s\.v\d+\.\d+\.\d+(\.min)?\.js$' % re.escape(lib))
    for name in sorted(os.listdir(out_dir)):
        if stale.match(name) and name not in current:
            os.remove(os.path.join(out_dir, name))
            print('Removed old ' + name)

def main():
    version  = read_version()
    output_dir = os.path.abspath(os.path.join(HERE, '..', '..', 'dist'))
    js_dir   = os.path.join(HERE, '..', 'js') + '/'

    #Load each file, strip UMD exports + debug regions. Keep blocks separate so the
    #min pass can target only the shader/material files for GLSL-comment removal.
    code_blocks = []
    is_material = []
    for name in JS_FILE_NAMES:
        with open(os.path.abspath(js_dir + name), 'r') as f:
            code = f.read()
        code = EXPORTS_REGEX.sub('', code)
        code = DEBUG_REGEX.sub('', code)
        code_blocks.append(code)
        is_material.append('materials/' in name)

    #Readable (non-minified) distributable.
    combined_code = '\n'.join(code_blocks)

    #Minified distributable: extra GLSL-comment strip on the material blocks only
    #(so plain-JS strings containing '//', e.g. URLs, are never touched), then terser.
    min_blocks = [strip_glsl_comments(c) if mat else c
                  for c, mat in zip(code_blocks, is_material)]
    minify_src = '\n'.join(min_blocks)

    uglified_js = None
    with tempfile.NamedTemporaryFile(mode='w', suffix='.js') as tmp:
        tmp.write(minify_src)
        tmp.flush()
        try:
            proc = subprocess.Popen(['terser', tmp.name], stdout=subprocess.PIPE)
            (out, err) = proc.communicate()
            if proc.returncode == 0 and out:
                uglified_js = out
        except FileNotFoundError:
            pass
    if uglified_js is None:
        print('terser produced no output (is it installed? `npm i -g terser`); '
              'skipped the .min.js build.')

    publish(output_dir, LIB_NAME, version, combined_code, uglified_js)

#Run everything you see above
if __name__ == '__main__':
    main()
