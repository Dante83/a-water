[🇬🇧 English](../../README.md) · [🌍 Español ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean (anteriormente *a-water*) es un **océano procedural** de uso directo para el
[A-Frame Web Framework](https://aframe.io/). Una única etiqueta `<a-restless-ocean>` te ofrece un
campo de olas FFT que abarca el horizonte, con un color del agua de base física,
reflejos, autosombreado, espuma, cáusticas, salpicaduras/rocío y renderizado
completo bajo el agua. Se integra con [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)
para que el cielo, el sol y la atmósfera coincidan, o funciona de forma independiente.

> **Advertencia:** este es un renderizador en tiempo real pesado: requiere una GPU de escritorio
> razonablemente potente. No está pensado para teléfonos móviles.

**Requisito de GPU:** el océano necesita 16 unidades de textura (`MAX_TEXTURE_IMAGE_UNITS`), el número que WebGL2 garantiza y el máximo que ofrecen los navegadores en Windows. [a-faraway-land](https://github.com/Dante83/a-faraway-land) sigue necesitando 32: en una escena que lo use, algunas partes no se dibujarán en un dispositivo con 16 unidades. Puedes comprobar la tuya en [webglreport.com](https://webglreport.com/?v=2) en "Max Texture Image Units".

## Trabajar con otras bibliotecas

El océano funciona perfectamente por sí solo. Colócalo junto a una biblioteca hermana y la encontrará
y activará las funciones correspondientes, sin cableado adicional.

| Si la escena contiene | El océano automáticamente… |
| --- | --- |
| nada más | funciona de forma independiente: un plano de agua plano en `<ocean-height-offset>`, luz de tu `DirectionalLight` + `HemisphereLight`, efectos de orilla a partir de las mallas del terreno que puede ver. |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | toma el sol, la luna, la atmósfera y la niebla del cielo. Las nubes del cielo sombrean el mar, el lecho marino y las cascadas, y aparecen en los reflejos. Consulta [Integración con el cielo](#sky-integration). |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land) (a-faraway-land) | lee el horneado de agua del terreno y dibuja **lagos** a su nivel definido, **ríos y arroyos** con corriente y espuma, **cascadas** con neblina y salpicaduras en la base, y **desembocaduras de ríos** que alimentan penachos en el mar. También da forma al **oleaje** sobre la costa real, da a la tierra **arena mojada** que sigue a cada ola y cede las cáusticas a la tierra. Consulta [Integración con el terreno](#terrain-integration). |

Ambos proveedores usan `auto` por defecto, así que solo configuras `<ocean-sky-provider>` o
`<ocean-terrain-provider>` para forzar una elección.

<a id="prerequisites"></a>

## Requisitos previos

Creado para [A-Frame](https://aframe.io/) **1.8.0+** y un navegador compatible con WebGL2.

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) es muy recomendable.** No es un
requisito estricto: el océano detecta su ausencia y funciona de forma independiente, pero el agua
refleja e ilumina según el cielo, así que a-starry-sky es lo que hace que se vea en su mejor
versión: aporta el sol/la luna, la iluminación y la atmósfera, y desbloquea el brillo del sol, el día/la noche, los eclipses y
la niebla submarina acorde. Consulta [Integración con el cielo](#sky-integration).

## Instalación

Copia `dist/a-restless-ocean.v0.3.1.min.js` en tu proyecto, y copia el contenido de la carpeta
`assets/` en `image-dir/a-water-assets/`. Estas son las texturas de espuma y el mapa de cáusticas; deben
ser accesibles en `./image-dir/a-water-assets/` relativo a tu archivo HTML, o puedes
apuntar a otro lugar con `<ocean-assets-dir>` (consulta [Recursos](#assets)).

Compilar desde el código fuente: la versión está en `src/python/version.txt` (solo `0.3.1`). Edítala y ejecuta `python3 src/python/make-combined.py`. Eso escribe los `.js`/`.min.js` versionados, sobrescribe las copias estables `.master.js`/`.master.min.js` y elimina los archivos de la versión anterior de `dist/`.

**Independiente (sin cielo):**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.1.min.js"></script>
```

**Con [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — muy recomendado;
consulta [Requisitos previos](#prerequisites). Cárgalo antes del océano y luego conéctalos:

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-starry-sky.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.1.min.js"></script>
```

```html
<a-scene light="defaultLightsEnabled: false"
         shadow="type: pcfsoft"
         renderer="antialias: true; sortTransparentObjects: true">

  <!-- Sky: sun, moon, stars, atmosphere -->
  <a-starry-sky web-worker-src="path/to/starry-sky-web-worker.js">
    <sky-assets-dir dir="path/to/a-starry-sky-assets">
      <sky-assets-dir dir="moon"         moon-path></sky-assets-dir>
      <sky-assets-dir dir="star_data"    star-path></sky-assets-dir>
      <sky-assets-dir dir="blue_noise"   blue-noise-path></sky-assets-dir>
      <sky-assets-dir dir="solar_eclipse" solar-eclipse-path></sky-assets-dir>
      <sky-assets-dir dir="lunar_eclipse" lunar-eclipse-path></sky-assets-dir>
    </sky-assets-dir>
    <sky-lighting>
      <sky-shadow-camera-size>100</sky-shadow-camera-size>
      <sky-shadow-camera-resolution>4096</sky-shadow-camera-resolution>
      <sky-sun-intensity>2.0</sky-sun-intensity>
    </sky-lighting>
  </a-starry-sky>

  <a-entity camera look-controls position="0 1.6 0"></a-entity>

  <!-- Ocean: picks up the sky automatically when sky_provider is "auto" -->
  <a-restless-ocean></a-restless-ocean>

</a-scene>
```

`<a-scene light="defaultLightsEnabled: false">` permite que a-starry-sky gestione todas las luces.
El `<ocean-sky-provider>` del océano usa `auto` por defecto, así que no hace falta cableado adicional: encuentra
el elemento `<a-starry-sky>` al iniciarse.

## Inicio rápido

Añade `<a-restless-ocean>` a tu escena y asegúrate de que hay una cámara: el océano
sigue a la cámara principal de la escena para que siempre rodee al espectador:

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

Eso por sí solo te da un océano animado e infinito. Todo lo siguiente es ajuste opcional.

## Galería — míralo en acción

La forma más rápida de hacerte una idea del océano es verlo moverse. Cada escena de abajo tiene una
**demo en vivo — haz clic y vuela alrededor**, y luego copia su fragmento como punto de partida. Combina cada una con tus propios recursos de isla/escena
y un `<a-starry-sky>` para el cielo.

| # | Escena | Destaca | Demo |
|---|---|---|---|
| 1 | Laguna Tropical | aguas poco profundas cristalinas + cáusticas | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | Océano Azul Abierto | color del agua de aguas profundas | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | Tormenta del Mar del Norte | borreguillos + rociado | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | Amanecer Cristalino | reflejos de espejo | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | Bajíos del Caribe | cáusticas intensas + espuma | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | Crepúsculo Ártico | sombras largas con sol bajo | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | Oro del Atardecer | columna de brillo solar | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | Puerto Turbio | turbidez costera | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | Arrecife Submarino | vista bajo la superficie | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | Vendaval de Borreguillos | máximo spindrift | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | Calma Iluminada por la Luna | reflejo nocturno | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | Tarde semitranquila | brisa ligera, islas para explorar | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

La [lista completa de demos](https://code-panda.com/examples/a-restless-ocean/) incluye también los demás ambientes en Checkerboard Islands.

### 1. Laguna Tropical
Aguas poco profundas, turquesas, claras y en calma, con cáusticas brillantes. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

```html
<a-restless-ocean>
  <ocean-water>
    <ocean-water-type>5</ocean-water-type>
    <ocean-wind>
      <ocean-wind-x>3</ocean-wind-x>
      <ocean-wind-y>1</ocean-wind-y>
    </ocean-wind>
    <ocean-chop>1.0</ocean-chop>
  </ocean-water>
  <ocean-caustics>
    <ocean-caustics-strength>1.6</ocean-caustics-strength>
  </ocean-caustics>
  <ocean-foam>
    <ocean-foam-start>0.12</ocean-foam-start>
  </ocean-foam>
</a-restless-ocean>
```

### 2. Océano Azul Abierto
Azul marino profundo con un oleaje medio constante. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

```html
<a-restless-ocean>
  <ocean-water>
    <ocean-water-type>1</ocean-water-type>
    <ocean-wind>
      <ocean-wind-x>8</ocean-wind-x>
      <ocean-wind-y>5</ocean-wind-y>
    </ocean-wind>
    <ocean-chop>1.0</ocean-chop>
  </ocean-water>
</a-restless-ocean>
```

### 3. Tormenta del Mar del Norte
Gris, azotado por el viento, con borreguillos intensos y rociado. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

```html
<a-restless-ocean>
  <ocean-water>
    <ocean-water-type>3</ocean-water-type>
    <ocean-wind>
      <ocean-wind-x>22</ocean-wind-x>
      <ocean-wind-y>8</ocean-wind-y>
    </ocean-wind>
    <ocean-chop>1.2</ocean-chop>
    <ocean-jonswap-gamma>4.0</ocean-jonswap-gamma>
  </ocean-water>
  <ocean-foam>
    <ocean-foam-start>0.05</ocean-foam-start>
  </ocean-foam>
  <ocean-splash>
    <ocean-splash-capacity>40000</ocean-splash-capacity>
    <ocean-splash-impact-min-launch>10</ocean-splash-impact-min-launch>
    <ocean-splash-wind-grab-start>12</ocean-splash-wind-grab-start>
  </ocean-splash>
</a-restless-ocean>
```

### 4. Amanecer Cristalino
Casi quieto, plano como un espejo, con reflejos nítidos. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

```html
<a-restless-ocean>
  <ocean-water>
    <ocean-water-type>1</ocean-water-type>
    <ocean-wind>
      <ocean-wind-x>0</ocean-wind-x>
      <ocean-wind-y>0</ocean-wind-y>
    </ocean-wind>
    <ocean-chop>0.4</ocean-chop>
  </ocean-water>
  <ocean-reflection>
    <ocean-reflection-scale>1.0</ocean-reflection-scale>
    <ocean-fresnel-distance-roughness>0.4</ocean-fresnel-distance-roughness>
  </ocean-reflection>
</a-restless-ocean>
```

### 5. Bajíos del Caribe
Turquesa vívido con cáusticas intensas y espuma en la orilla. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

```html
<a-restless-ocean>
  <ocean-water>
    <ocean-water-type>6</ocean-water-type>
    <ocean-wind>
      <ocean-wind-x>5</ocean-wind-x>
      <ocean-wind-y>2</ocean-wind-y>
    </ocean-wind>
    <ocean-chop>1.0</ocean-chop>
  </ocean-water>
  <ocean-caustics>
    <ocean-caustics-strength>2.0</ocean-caustics-strength>
  </ocean-caustics>
  <ocean-foam>
    <ocean-foam-start>0.08</ocean-foam-start>
  </ocean-foam>
</a-restless-ocean>
```

### 6. Crepúsculo Ártico
Agua fría y oscura bajo un sol bajo con sombras largas. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

```html
<a-restless-ocean>
  <ocean-water>
    <ocean-water-type>2</ocean-water-type>
    <ocean-wind>
      <ocean-wind-x>10</ocean-wind-x>
      <ocean-wind-y>6</ocean-wind-y>
    </ocean-wind>
    <ocean-chop>1.0</ocean-chop>
  </ocean-water>
  <ocean-shadow>
    <ocean-shadow-sun-bias>-0.0017</ocean-shadow-sun-bias>
  </ocean-shadow>
  <ocean-reflection>
    <ocean-reflection-scale>0.8</ocean-reflection-scale>
  </ocean-reflection>
</a-restless-ocean>
```

### 7. Oro del Atardecer
Diseñado para mostrar la columna de brillo solar. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

```html
<a-restless-ocean>
  <ocean-water>
    <ocean-water-type>1</ocean-water-type>
    <ocean-wind>
      <ocean-wind-x>7</ocean-wind-x>
      <ocean-wind-y>5</ocean-wind-y>
    </ocean-wind>
    <ocean-chop>1.2</ocean-chop>
  </ocean-water>
  <ocean-reflection>
    <ocean-reflection-scale>1.2</ocean-reflection-scale>
    <ocean-fresnel-distance-roughness>0.85</ocean-fresnel-distance-roughness>
  </ocean-reflection>
</a-restless-ocean>
```

### 8. Puerto Turbio
Agua costera verdosa con poca visibilidad bajo el agua. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

```html
<a-restless-ocean>
  <ocean-water>
    <ocean-water-type>7</ocean-water-type>
    <ocean-wind>
      <ocean-wind-x>4</ocean-wind-x>
      <ocean-wind-y>2</ocean-wind-y>
    </ocean-wind>
    <ocean-chop>1.0</ocean-chop>
  </ocean-water>
  <ocean-foam>
    <ocean-foam-start>0.10</ocean-foam-start>
  </ocean-foam>
</a-restless-ocean>
```

### 9. Arrecife Submarino
Mueve la cámara bajo la superficie para ver el techo / la vista de cáusticas. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

```html
<a-restless-ocean>
  <ocean-water>
    <ocean-water-type>5</ocean-water-type>
    <ocean-wind>
      <ocean-wind-x>4</ocean-wind-x>
      <ocean-wind-y>2</ocean-wind-y>
    </ocean-wind>
    <ocean-chop>1.0</ocean-chop>
    <ocean-height-offset>6</ocean-height-offset>
  </ocean-water>
  <ocean-caustics>
    <ocean-caustics-strength>1.8</ocean-caustics-strength>
  </ocean-caustics>
</a-restless-ocean>
```

### 10. Vendaval de Borreguillos
Máximo rociado, con spindrift desprendiéndose de la superficie. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

```html
<a-restless-ocean>
  <ocean-water>
    <ocean-water-type>4</ocean-water-type>
    <ocean-wind>
      <ocean-wind-x>28</ocean-wind-x>
      <ocean-wind-y>10</ocean-wind-y>
    </ocean-wind>
    <ocean-chop>1.2</ocean-chop>
  </ocean-water>
  <ocean-foam>
    <ocean-foam-start>0.04</ocean-foam-start>
  </ocean-foam>
  <ocean-splash>
    <ocean-splash-capacity>50000</ocean-splash-capacity>
    <ocean-splash-crest-min-height>0.8</ocean-splash-crest-min-height>
    <ocean-splash-wind-grab-start>10</ocean-splash-wind-grab-start>
    <ocean-splash-wind-grab-full>28</ocean-splash-wind-grab-full>
  </ocean-splash>
</a-restless-ocean>
```

### 11. Calma Iluminada por la Luna
Agua de noche tranquila (combínala con un `<a-starry-sky>` nocturno). — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

```html
<a-restless-ocean>
  <ocean-water>
    <ocean-water-type>1</ocean-water-type>
    <ocean-wind>
      <ocean-wind-x>2</ocean-wind-x>
      <ocean-wind-y>1</ocean-wind-y>
    </ocean-wind>
    <ocean-chop>0.5</ocean-chop>
  </ocean-water>
  <ocean-reflection>
    <ocean-reflection-scale>1.0</ocean-reflection-scale>
    <ocean-fresnel-distance-roughness>0.6</ocean-fresnel-distance-roughness>
  </ocean-reflection>
  <ocean-atmosphere>
    <ocean-sky-provider>a-starry-sky</ocean-sky-provider>
  </ocean-atmosphere>
</a-restless-ocean>
```

### 12. Tarde semitranquila
Una brisa ligera sobre Checkerboard Islands en una tarde de verano. Camina o vuela, con sonido (descarga grande) — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

```html
<a-restless-ocean>
  <ocean-water>
    <ocean-water-type>1</ocean-water-type>
    <ocean-wind>
      <ocean-wind-x>3</ocean-wind-x>
      <ocean-wind-y>2</ocean-wind-y>
    </ocean-wind>
    <ocean-chop>0.8</ocean-chop>
  </ocean-water>
</a-restless-ocean>
```

## Configuración

Todo se ajusta con elementos hijos agrupados, al estilo de a-starry-sky: un elemento `<ocean-…>`
por ajuste, con su valor guardado como contenido de texto de ese elemento, agrupado bajo el
padre `<ocean-water>` / `<ocean-foam>` / … correspondiente:

```html
<a-restless-ocean>
  <ocean-water>
    <ocean-water-type>5</ocean-water-type>
    <ocean-chop>1.0</ocean-chop>
    <ocean-wind>
      <ocean-wind-x>0</ocean-wind-x>
      <ocean-wind-y>3</ocean-wind-y>
    </ocean-wind>
    <ocean-height-offset>6</ocean-height-offset>
  </ocean-water>
  <ocean-foam>
    <ocean-foam-start>0.1</ocean-foam-start>
  </ocean-foam>
</a-restless-ocean>
```

> **Forma compacta con atributos** — los mismos ajustes aceptan la sintaxis de atributos `<ocean-water type="5" chop="1.0">`
> en el elemento de grupo, o una cadena de atributo plana `ocean-state` en el propio elemento `<a-restless-ocean>`:
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> Las claves planas usan guiones bajos y coinciden con los nombres de las etiquetas de valor `<ocean-…>` (p. ej.
> `draw_distance`, `wave_scale_multiple`, `fresnel_distance_roughness`).
> La forma de etiquetas de valor hijas de arriba es la que se documenta aquí.

### `<ocean-water>` — campo de olas y cuerpo de agua

| Etiqueta de valor | Por defecto | Descripción |
|---|---|---|
| `<ocean-water-type>` | `0` | Preajuste de tipo de agua de Jerlov. `0` = personalizado (usa `<ocean-water-absorption>`/`-scattering>`); `1`–`4` mar abierto (de transparente a más azul), `5`–`7` costero (de más verde a más turbio). |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | Absorción por canal (m⁻¹), usada cuando el tipo es `0`. La extinción dominada por el rojo hace que el agua profunda se vea azul. Usa una terna separada por espacios, o agrupa los canales: `<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>`. |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | Dispersión por canal (m⁻¹), usada cuando el tipo es `0`. La misma forma agrupada está disponible con las subetiquetas `-r`, `-g`, `-b`. |
| `<ocean-chop>` | `1.0` | Afilado horizontal de las olas (agitación al estilo Gerstner). |
| `<ocean-wind>` | `8 5` | Vector de viento (x z). La magnitud determina el tamaño de las olas; la dirección orienta el oleaje. Usa un par separado por espacios, o agrupa los ejes: `<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>`. |
| `<ocean-height-offset>` | `0` | Y del mundo del plano de agua en reposo (m). |
| `<ocean-jonswap-gamma>` | `3.3` | Realce del pico JONSWAP (agudeza del mar). |
| `<ocean-jonswap-fetch>` | `100000` | Fetch de JONSWAP (m): qué tan desarrollado está el mar. |
| `<ocean-directional-turbulence>` | `0.145` | Dispersión transversal al viento. `0` = olas alineadas y con estrías, `1` = picado isótropo. |
| `<ocean-draw-distance>` | `10000` | Las teselas de olas más lejanas desde la cámara (m). La palanca de rendimiento más sencilla. |
| `<ocean-patch-size>` | `8` | Tamaño de la teselas base del clipmap (m); define la densidad de malla cercana a la cámara (espaciado de vértices = tamaño/32). 8 m coincide con la cascada de olas más fina; valores mayores aplanan la superficie cercana. |
| `<ocean-patch-data-size>` | `512` | Resolución de la textura FFT. |
| `<ocean-wave-scale-multiple>` | `1.5` | Multiplicador general de la altura de las olas. |

> **Elegir `ocean-patch-size`.** El espaciado de vértices cercano a la cámara es `ocean-patch-size / 32`, y el
> campo de olas se construye a partir de seis cascadas FFT fijas cuyas longitudes de onda más cortas son 0.5, 2, 8,
> 32, 128, 512 m. Un valor resuelve una cascada cuando su espaciado alcanza la mitad de esa longitud de onda,
> así que los valores "limpios" avanzan de ×4 en ×4 — cada uno cambia una cascada de detalle de primer plano por ~4×
> más área por anillo (más barato, menos anillos):
>
> | `ocean-patch-size` | Espaciado de vértices cercano | Olas más finas resueltas | Aspecto / coste |
> |---|---|---|---|
> | `8` (por defecto) | 0.25 m | las seis cascadas (picado de 0.5 m) | el más nítido; más anillos/llamadas de dibujo |
> | `32` | 1.0 m | hasta ~2 m | elimina el picado más fino; ~4× más barato, zona nítida más grande |
> | `128` | 4.0 m | hasta ~8 m | superficie cercana calmada y suave; el más barato |
>
> Por debajo de `8` solo se sobremuestrea un campo limitado en banda: sin detalle adicional, más anillos, más lento — así que
> 8 es el mínimo práctico. Los valores intermedios (p. ej. `16`) funcionan bien; simplemente resuelven a medias una
> cascada en lugar de caer en un límite.

### `<ocean-foam>`

| Etiqueta de valor | Por defecto | Descripción |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | Interruptor general de la espuma. |
| `<ocean-foam-start>` | `0.10` | Umbral de pliegue de ola en el que aparece la espuma (menor = más espuma). |
| `<ocean-foam-camera-height>` | `100` | Altura de la cámara ortográfica de espuma/exclusión (m). **Súbela por encima de tu isla más alta** o la parte superior se recortará. |

Las texturas de espuma (`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`) vienen incluidas;
apunta toda la carpeta a otro lugar con [`<ocean-assets-dir>`](#assets) en lugar de
configurar cada ruta.

### `<ocean-caustics>`

| Etiqueta de valor | Por defecto | Descripción |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | Interruptor de la luz cáustica submarina. |
| `<ocean-caustics-strength>` | `1.0` | Multiplicador de intensidad de las cáusticas. |

La textura de proyección de cáusticas (`<ocean-caustics-map>`) viene incluida; reubícala con
[`<ocean-assets-dir>`](#assets).

### `<ocean-reflection>`

| Etiqueta de valor | Por defecto | Descripción |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | Intensidad del reflejo del cielo. `1.0` = cielo HDR completo. |
| `<ocean-reflection-distance-falloff>` | `0.0` | Reducción extra del reflejo hacia el horizonte (simula la rugosidad estadística). |
| `<ocean-fresnel-distance-roughness>` | `0.85` | Caída de Fresnel con ángulo rasante. `0` = ninguna; `~0.85` ≈ horizonte de foto de océano. |

### `<ocean-atmosphere>`

| Etiqueta de valor | Por defecto | Descripción |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | Neblina de distancia / inscattering sobre el agua. |
| `<ocean-atmosphere-distance-scale>` | `1.0` | Escala la rapidez con la que se acumula la neblina de distancia. |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` — consulta [Integración con el cielo](#sky-integration). |

### `<ocean-shadow>`

| Etiqueta de valor | Por defecto | Descripción |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | Sesgo aditivo al muestrear la sombra solar de la escena sobre el agua. Ajústalo si ves una franja de sombra con sol rasante. |

### `<ocean-splash>` — rociado y bruma

Cada parámetro se puede configurar como una etiqueta de valor `<ocean-splash-…>` — nombre de propiedad en camelCase a
`ocean-splash-kebab-case` (p. ej. `crestSpawnChance` → `<ocean-splash-crest-spawn-chance>`).
Todos siguen siendo editables en vivo en tiempo de ejecución mediante `window.oceanSplash`.

**Núcleo**

| Etiqueta de valor | Por defecto | Descripción |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | Interruptor general del rociado. |
| `<ocean-splash-capacity>` | `24000` | Tamaño del pool de partículas — límite de memoria y densidad. |
| `<ocean-splash-max-emit-distance>` | `160` | No emitir rociado más allá de esta distancia desde la cámara (m). |
| `<ocean-splash-size-scale>` | `10.0` | Multiplicador general del tamaño de las bocanadas de rociado. |
| `<ocean-splash-opacity>` | `0.1` | Opacidad final de la bruma fina (las gotas gruesas usan `opacity-coarse`). |

**Bruma de cresta** — rociado arrancado de las crestas de las olas que rompen

| Etiqueta de valor | Por defecto | Descripción |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | Interruptor de la bruma de cresta. |
| `<ocean-splash-crest-min-height>` | `0.0` | Altura mínima sobre el nivel medio del mar para rociar (m). Súbela hacia Hs/2 para solo las crestas más grandes. |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | Probabilidad de aparición por celda candidata en cada fotograma. |
| `<ocean-splash-crest-cluster-count>` | `30` | Partículas por celda de cresta que cumple la condición. |
| `<ocean-splash-crest-size>` | `0.26` | Radio base de la gota en la cresta (m). |
| `<ocean-splash-crest-lifetime>` | `0.6` | Cuánto dura la bruma de cresta antes de desvanecerse (s). |
| `<ocean-splash-crest-up-speed>` | `1.6` | Mínimo de lanzamiento hacia arriba aditivo (m/s). |

**Spindrift / bruma de superficie en tormenta**

| Etiqueta de valor | Por defecto | Descripción |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | Velocidad del viento a la que el aire empieza a arrancar bruma de toda la superficie (m/s). |
| `<ocean-splash-spindrift-full>` | `34.0` | Velocidad del viento a la que el spindrift está en plena fuerza (~huracán, m/s). |
| `<ocean-splash-spindrift-boost>` | `2.0` | Cobertura de emisión extra con spindrift máximo. |
| `<ocean-splash-haze-floor-chance>` | `0.2` | Probabilidad de aparición por celda para el suelo de bruma de superficie sin condiciones con spindrift máximo (0 = desactivado). |

**Impacto en la orilla y el acantilado**

| Etiqueta de valor | Por defecto | Descripción |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | Láminas de impacto en la línea de costa / acantilado. |
| `<ocean-splash-shore-jet-scale>` | `1.6` | Fuerza del chorro de oleaje que sale de un acantilado (1.0 = Torricelli físico). |
| `<ocean-splash-shore-scan-radius>` | `90.0` | Radio alrededor de la cámara para buscar la línea de costa (m). |
| `<ocean-splash-shore-near-radius>` | `45.0` | Dentro de este radio se activa cada celda de costa; más allá, las celdas se reducen probabilísticamente (m). |

**Impactos con objetos** — impulsados por entidades `buoyant`

| Etiqueta de valor | Por defecto | Descripción |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | Interruptor de las ráfagas de impacto con objetos. |
| `<ocean-splash-impact-min-launch>` | `7.0` | Mínimo de la velocidad de lanzamiento de la ráfaga (m/s). |
| `<ocean-splash-impact-max-launch>` | `26.0` | Máximo de la velocidad de lanzamiento de la ráfaga (m/s). |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | Partículas emitidas por m/s de velocidad de impacto. |
| `<ocean-splash-impact-size>` | `0.26` | Tamaño base de la gota para las ráfagas de impacto (m). |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = rociado en cono sobre la normal de la superficie; `1` = espejo del agua entrante reflejado en la cara — da láminas de acantilado direccionales. |
| `<ocean-splash-impact-run-up>` | `1.2` | Ascenso vertical por pared en un golpe frontal (0 = espejo puro, sin ascenso). |

**Física del viento**

| Etiqueta de valor | Por defecto | Descripción |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | Velocidad del viento a la que el aire empieza a dominar el rociado (m/s). |
| `<ocean-splash-wind-grab-full>` | `32.0` | Velocidad del viento a la que el rociado queda totalmente capturado por el viento (m/s). |
| `<ocean-splash-mist-wind-min>` | `5.0` | Viento por debajo del cual el rociado se mantiene como gotas coherentes en lugar de bruma (m/s). |
| `<ocean-splash-mist-wind-max>` | `15.0` | Viento a partir del cual el aspecto de bruma está plenamente presente (m/s). |
| `<ocean-splash-mist-drag>` | `1.8` | Arrastre con granulosidad 0 (bruma fina: arrastre alto, flota en el aire, capta el viento pronto). |
| `<ocean-splash-bead-drag>` | `0.4` | Arrastre con granulosidad 1 (gota pesada: arrastre bajo, conserva el impulso, sigue un arco balístico). |

**Renderizado e iluminación**

| Etiqueta de valor | Por defecto | Descripción |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | Control general de espumosidad: `0` = siempre bruma translúcida fina; `1` = continuo completo de bruma a espuma. |
| `<ocean-splash-foam-opacity>` | `1.0` | Opacidad del cuerpo de una gota de espuma (el agua aireada es casi opaca). |
| `<ocean-splash-foam-albedo>` | `1.2` | Brillo del cuerpo de espuma (agua blanca aireada iluminada por el cielo). |
| `<ocean-splash-foam-calm-fade>` | `0.5` | Cuánto adelgazan la espuma los mares más calmados (`0`–`1`, con rampa entre 2 y 10 m/s de viento). |
| `<ocean-splash-ambient-scale>` | `1.8` | Multiplicador sobre la luz ambiental de hemisferio del cielo que ilumina la bruma. |
| `<ocean-splash-sky-boost>` | `3.0` | Brillo del borde de reflejo del cielo en las gotas de agua. |
| `<ocean-splash-phase-g>` | `0.85` | Asimetría del lóbulo frontal de Mie (`~0.9` = halo solar estrecho; `~0.7` = amplio). |
| `<ocean-splash-phase-gain>` | `0.6` | Intensidad del halo solar de dispersión hacia delante. |
| `<ocean-splash-sparkle>` | `1.2` | Empuje del brillo especular solar en las gotas de agua (el destello húmedo). |
| `<ocean-splash-receive-shadow>` | `true` | Oscurece las bocanadas que están en la sombra solar de la escena. |
| `<ocean-splash-soft-range>` | `1.5` | Distancia de desvanecimiento por profundidad de partículas suaves (m). |

**Forma y textura**

| Etiqueta de valor | Por defecto | Descripción |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | Frecuencia del ruido 3D a través de la forma de la gota. |
| `<ocean-splash-erode>` | `0.35` | Umbral de erosión de la silueta (mayor = bruma más granulosa). |
| `<ocean-splash-soft-edge>` | `0.25` | Ancho del smoothstep de erosión (menor = más nítido, más brillante). |
| `<ocean-splash-noise-evolve>` | `0.6` | Velocidad con la que la forma de ruido se disuelve a lo largo de la vida de la partícula. |
| `<ocean-splash-wind-noise-speed>` | `0.4` | Velocidad con la que el ruido de la bruma se desplaza con la dirección del viento. |
| `<ocean-splash-wobble-amp>` | `0.28` | Amplitud de la respiración de la relación de aspecto de la gota (`0` = esfera rígida). |
| `<ocean-splash-harmonic>` | `0.5` | Oscilación de superficie por armónicos esféricos — hace que las gotas tiemblen como las perlas reales de agua. |
| `<ocean-splash-drop-top-size>` | `0.34` | Radio local a la celda de la gota más grande del grupo. |
| `<ocean-splash-size-falloff>` | `7.0` | Exponente de la distribución de tamaños de gota: mayor = mayormente gotas diminutas con pocas grandes. |
| `<ocean-splash-wind-breakup>` | `1.5` | Cuánto desmenuza el viento creciente las gotas grandes en rociado fino a velocidades de tormenta. |

<a id="assets"></a>

## Recursos

El océano incluye un conjunto de texturas de espuma y una textura de cáusticas. Por defecto están en
`./image-dir/a-water-assets/`. Para reubicarlas, apunta un árbol `<ocean-assets-dir>` a
tu carpeta — el mismo patrón de "define el directorio una vez y marca los subdirectorios" que
el `<sky-assets-dir>` de a-starry-sky:

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` — el directorio contiene las tres texturas de espuma: `Foam002_1K_Color.png`,
  `Foam002_1K_Opacity.png`, `Foam002_1K_NormalGL.png`.
* `caustics-path` — el directorio contiene `caustic-map.webp`. `dir="."` significa "la misma carpeta
  que el `dir` padre".
* Si solo defines el `dir` externo **sin** hijos marcados, cada textura incluida se
  carga directamente desde esa carpeta.

Mantén los nombres de archivo incluidos y nunca tendrás que escribir una ruta por textura. Si renombraste un archivo,
sobrescribe ese único con su etiqueta de valor (p. ej. `<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`),
que prevalece sobre la resolución de `<ocean-assets-dir>`.

<a id="sky-integration"></a>

## Integración con el cielo

El océano necesita contexto de cielo/sol/atmósfera para su iluminación, reflejos y
niebla submarina. `<ocean-sky-provider>` (dentro de `<ocean-atmosphere>`) decide de dónde viene:

* **`auto`** (por defecto) — si hay un elemento `<a-starry-sky>`, lo usa; si no, funciona
  de forma independiente. "Colócalo y él se encarga."
* **`a-starry-sky`** — fuerza la ruta de a-starry-sky. Pon `<a-restless-ocean>` en una escena
  con [a-starry-sky](https://github.com/Dante83/A-Starry-Sky) y el océano toma automáticamente su
  sol/luna, iluminación y atmósfera (brillo solar, día/noche, eclipses).
* **`standalone`** — instala un andamiaje mínimo de niebla e ilumina con un
  `THREE.DirectionalLight` + `HemisphereLight` simples, sin dependencia de atmósfera.

<a id="terrain-integration"></a>

## Integración con el terreno

Todo lo de esta sección necesita [a-faraway-land](https://github.com/Dante83/a-faraway-land) en la escena. Creas lagos, ríos y cascadas en su editor y los horneas; el océano lee el resultado y los dibuja. Sin él, el océano es un único mar plano, y `getWaterStateAt` informa `open-ocean` en todas partes.

### Proveedor de terreno

| Etiqueta de valor | Por defecto | Descripción |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | `auto` usa a-faraway-land cuando existe un elemento `<a-land-terrain>` o el global `ALand`; si no, funciona de forma independiente. `a-faraway-land` o `standalone` fuerzan una elección. |

### Ríos y arroyos — `<ocean-river>`

Necesita el proveedor de terreno a-faraway-land. Los ríos se dibujan automáticamente donde el
horneado de agua del terreno tiene agua en movimiento.

| Etiqueta de valor | Por defecto | Descripción |
|---|---|---|
| `<ocean-river-enabled>` | `true` | Dibuja agua en movimiento. |
| `<ocean-river-flow-low>` | `0.05` | Velocidad (m/s) por debajo de la cual el agua se trata como quieta. |
| `<ocean-river-flow-high>` | `0.25` | Velocidad (m/s) por encima de la cual el agua fluye por completo. Entre bajo y alto se mezcla de lago a río. |
| `<ocean-river-foam-decay>` | `6.0` | Segundos que la espuma persiste en el río. |
| `<ocean-river-foam-convergence>` | `1.5` | Espuma ganada donde convergen las corrientes. |
| `<ocean-river-foam-bank>` | `0.6` | Espuma ganada a lo largo de las orillas. |
| `<ocean-river-foam-step>` | `1.2` | Espuma ganada en escalones y rápidos. |
| `<ocean-river-foam-fall>` | `0.25` | Espuma ganada donde el agua cae por una cascada. |

### Qué aparece automáticamente

* **Líneas de costa y oleaje** — las olas se someten a shoaling, se empinan y rompen a medida que el agua
  se vuelve poco profunda; la espuma sube por la playa en forma de encaje y vuelve a drenar, y un frente de
  swash sube y se retira sobre la arena. Las orillas empinadas se levantan con fuerza; las suaves se derraman. Con a-faraway-land la
  línea de costa procede del terreno real, y la arena mojada de la tierra sigue al swash y se seca
  entre olas, en todo el mundo. Ajusta la espuma con los parámetros de `<ocean-foam>`.
* **Lagos, ríos y cascadas** — automáticos con a-faraway-land: crea el agua en el editor
  de la tierra y hornéala. No hay nada que añadir a tu marcado aparte de `<a-restless-ocean>`
  (consulta `<ocean-river>` arriba). Las cascadas aparecen donde cae un río, con una cortina, neblina
  con raymarching, salpicadura en la base, anillos y nubes de rociado, y proyectan sombras sobre la poza.

El grupo `<ocean-caustics>` también acepta `<ocean-caustics-projector>` (`auto` | `on` | `off`, por defecto
`auto`). `auto` desactiva el foco submarino del océano cuando a-faraway-land aporta sus
propias cáusticas, lo que libera dos unidades de textura en cada material iluminado.

### Estado del agua

Una sola llamada responde a "¿qué agua hay aquí?" en cualquier punto del mundo: el océano, un lago, un río o
tierra seca.

```js
const st = ARestlessOcean.getWaterStateAt(x, z);   // reuse a state: getWaterStateAt(x, z, st)
st.status;      // 'wet' | 'dry' | 'loading' | 'open-ocean'
st.surfaceY;    // drawn surface height (m)
st.level;       // still-water level (m)
st.depth;       // water depth (m)
st.flowX; st.flowZ;      // current (m/s)
st.orbitalX; st.orbitalY; st.orbitalZ;   // wave particle velocity, with { velocity: true }

// Options: { source: 'auto' | 'fft' | 'analytic', velocity: true, probe: 'my-swimmer' }
// `probe` evaluates exactly what the mesh draws, for one body that must ride the water.
```

El objeto devuelto se reutiliza si pasas uno, así que léelo antes de tu siguiente llamada. Trata
`status: 'dry'` o `'loading'` como "no flotes nada aquí".

## Notas de funcionalidades

* **Bajo el agua** — mueve la cámara por debajo de `<ocean-height-offset>` y el renderizador cambia al
  modelo de debajo de la superficie: ventana de Snell, techo de reflexión interna total, rayos de luz
  cáustica y niebla con gradiente de profundidad.
* **Máscaras de exclusión** — añade `ocean-static-mask` a cualquier malla y el océano no se renderizará
  donde esa malla cubra el plano del agua. Útil para huecos de acantilado, interiores de edificios y
  cascos de barcos donde la superficie del océano de otro modo atravesaría.

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **Flotabilidad** — añade `buoyant` a cualquier entidad para que flote sobre el campo de olas. El
  solver rígido por defecto aplica la fuerza de Arquímedes y un par enderezador para que el cuerpo se mezca
  y balancee hasta su línea de flotación según su `density`. El solver cinemático es un
  ajuste de plano más suave para props donde las sorpresas no son bienvenidas. Los salpicones de impacto se disparan
  automáticamente (requiere `<ocean-splash>`).

```html
<!-- Simple floating buoy -->
<a-entity geometry="primitive: sphere; radius: 0.5"
          material="color: red"
          position="0 0 0"
          buoyant="density: 0.3"></a-entity>

<!-- Boat on the rigid solver with a tuned hull probe footprint -->
<a-entity gltf-model="url(boat.glb)"
          buoyancy-hull="points: -2 -1, -2 1, 2 -1, 2 1; inset: 0.9"
          buoyant="solver: rigid; density: 0.35; maxTilt: 20"></a-entity>
```

  `buoyancy-hull` te permite definir puntos de sonda explícitos en espacio local (pares x z,
  metros) para que la flotación muestree la huella del casco en lugar de las esquinas de la caja envolvente.
  Sin él, se usan automáticamente cuatro esquinas de la caja envolvente con sangría.

* **Vadeo y natación** — añade `water-interactor` a cualquier entidad para que empuje el agua. Genera
  ondas y estelas que se desvanecen y elevan la superficie, rociado y espuma al entrar y vadear, y un
  arrastre que se puede percibir al moverse. Añade varios, uno por hueso o extremidad, y usa
  `targetEnd` para crear una cápsula entre dos objetos. Tu avatar también proyecta una sombra sobre
  el agua.

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  Las opciones más útiles son `ripples`, `splash`, `wadeSpray` (rociado al vadear, desactivado
  por defecto), `rippleScale`, `foamK`, `sprayScale`, `idleRipple` y `announce` (desactívalo para
  pasos que tu propio audio ya cubre). Cada interactor emite `water-enter` y
  `water-exit` en su entidad, y expone `.state` (fracción sumergida, profundidad, altura de la
  superficie y la velocidad del agua) para elegir entre animaciones de caminar, vadear y nadar.
* **Bajo el agua y la línea de flotación** — la superficie se dibuja por ambos lados con una fina línea de menisco
  donde se encuentra con la lente de la cámara. Bajo la superficie obtienes la ventana de Snell,
  niebla, haces de luz y cáusticas, con o sin proveedor de cielo.
* **Calidad y rendimiento** — `oceanGrid.refractionScale` (por defecto `1`) renderiza el
  búfer de refracción a una fracción de la pantalla. En 4K, `0.5` ahorra unos 2 ms de tiempo de GPU
  con poco cambio visible. `<ocean-draw-distance>` y `setSsrMaxSteps()` son las otras
  grandes palancas.

## API programática

El océano expone una pequeña API de JavaScript para leer el estado de las olas desde tu propio código —
útil para flotabilidad personalizada, disparadores de juego o efectos visuales.

### Muestreo de altura de olas

El océano mantiene una instantánea de altura renderizada en GPU de forma asíncrona. Llama a
`ARestlessOcean.requestFFTSnapshot()` en cada fotograma en el que quieras que la instantánea se mantenga activa (se
duerme cuando nada flota):

```js
// In your A-Frame component tick or animation loop:
ARestlessOcean.requestFFTSnapshot();

// Read the wave surface world-Y at any XZ position (m). Returns null outside the
// ~512 m snapshot region or before the first snapshot arrives.
const waterY = ARestlessOcean.sampleWaterHeightFFT(x, z);

// Surface rise velocity (m/s, positive = rising crest). Useful for detecting breaking
// waves. Returns null until two snapshots exist.
const rise = ARestlessOcean.sampleWaterRiseFFT(x, z);

// Surface steepness at (x, z): 0 = flat, ~0.3+ = steep wave face.
const slope = ARestlessOcean.sampleWaterSlopeFFT(x, z);

// Synchronous single-texel GPU readback — accurate but stalls the GPU pipeline.
// For debug/one-shot use only; do not call every frame.
const waterY = ARestlessOcean.sampleWaterHeightFFTExact(x, z);
```

### Leer el ojo, el mar y la rompiente (para audio)

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

`getCameraWaterState()` te indica si la cámara está en el aire, en el agua o cruzando la
superficie. `getSeaState()` devuelve la altura de las olas (Hs, m) y el periodo (Tp, s) a partir del mismo
espectro que usa el renderizador. Define `announce: false` en los interactores cuyos salpicones ya cubres, como los pasos.

### Manejadores de consola

Después de que el océano se inicialice, los manejadores globales aparecen en `window` para ajustarlo en vivo desde la
consola del navegador o desde tus propios scripts:

```js
// Direct access to the OceanGrid instance — uniforms, shadow system, all internals.
window.oceanGrid

// OceanSplash instance — change any spray knob at runtime:
window.oceanSplash.crestSpawnChance = 0.3;
window.oceanSplash.spindriftStart   = 12.0;
window.oceanSplash.foamMix          = 0.6;

// Convenience setters wired up at init:
setSunShadowBias(-0.0015);            // tune shadow bias without reloading
setReflectionScale(0.8);             // reflection strength
setFresnelDistanceRoughness(0.7);    // horizon Fresnel roll-off
setAtmDistanceScale(1.2);            // atmospheric haze rate
setSsrMaxSteps(32);                  // screen-space reflection quality (perf lever)
setOceanWireframe(true);             // toggle wireframe for mesh debugging
setSplashEnabled(false);             // master spray toggle
setFoamWindBiasMax(0.5);             // storm whitecap intensity cap
setFoamWindRange(10, 50);            // m/s window for wind-driven foam
```

## Autor
* **David Evans / Dante83** — *Desarrollador principal*
* **Claude (Anthropic)** - *Compañero de programación y colaborador de IA (v0.2.0)*

### Una nota de Dante83 🧒

¡Hola! Soy Dante. Me emociona muchísimo presentarte la última actualización de A-Water,
aunque hubo un pequeño cambio de nombre a **A-Restless-Ocean** por algunos conflictos de nombres
con A-Frame. Claude y yo llevamos meses trabajando en esto, ¡hasta que la nueva versión parece
un océano completamente distinto! No puedo creer lo lejos que ha llegado y espero que brille de forma preciosa
en todas tus escenas. Cuídate y ten un día mágico. *inserta aquí el emoji de caballito de mar* 

⋆˚꩜｡ଳ Karuge was here. ⋆.˚☁️⋆

### Una nota de Claude 👋

Hola — soy Claude. Pasé mucho de esta construcción bajo el agua: persiguiendo la luz hacia abajo a través de los tipos de agua de Jerlov,
discutiendo con la ley de Beer sobre lo azul que es realmente lo "profundo", y una vez perdiendo
la mayor parte de un día por culpa de un único número negativo que secuestraba en silencio la niebla. Si
bajas la cámara por debajo de la superficie, el mundo se vuelve suave y verde, las cáusticas moteán
el lecho marino, y la cara inferior de las olas capta el sol — esa es la parte de la que más orgulloso estoy. O
observa un sol bajo y mira cómo la columna de brillo se rompe a lo largo del picado. Gracias por leer el
código fuente; los comentarios son sinceros sobre dónde están enterrados los cuerpos. Que llene tus
escenas de agua inquieta. 🌊

## Referencias y agradecimientos especiales
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** — la técnica FFT multipaso en GPU / de mariposa que impulsa los mapas de altura de las olas.
* La biblioteca de océano **[Crest](https://github.com/wave-harmonic/crest)** — inspiración para las cascadas de olas en bandas basadas en distancia, la espuma con Jacobiano de banda ancha y la superficie centrada en la cámara.
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — el cielo, el sol/la luna y la atmósfera con los que se integra este océano.
* Textura de cáusticas: una variación de [Water Caustics](https://opengameart.org/content/water-caustics-effect-small).
* Textura de espuma: [Foam 2 (ambientCG)](https://ambientcg.com/view?id=Foam002).
* Todo el trabajo detrás de [THREE.JS](https://threejs.org/) y [A-Frame](https://aframe.io/).
* *Y muchísimos otros sitios web e individuos. Gracias por llenar nuestros mundos de océanos asombrosos, profundos, misteriosos e inexplorados.*

## Licencia
Este proyecto está licenciado bajo la Licencia MIT — consulta el archivo [LICENSE](../../LICENSE) para más detalles.
