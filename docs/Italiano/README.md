[🇬🇧 English](../../README.md) · [🌍 Italiano ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean (in precedenza *a-water*) è un **oceano procedurale** pronto all'uso per il
[A-Frame Web Framework](https://aframe.io/). Un singolo tag `<a-restless-ocean>` ti offre un
campo d'onde FFT che si estende fino all'orizzonte, con colore dell'acqua fondato sulla fisica,
riflessi, auto-ombreggiatura, schiuma, caustiche, spruzzi/spray e rendering subacqueo completo —
e si integra con [a-starry-sky](https://github.com/Dante83/A-Starry-Sky) per un cielo, un sole e
un'atmosfera coordinati, oppure funziona in modalità standalone.

> **Avvertenza:** questo è un renderer in tempo reale pesante — richiede una GPU desktop
> ragionevolmente potente. Non è pensato per i telefoni cellulari.

**Requisito GPU:** l'oceano richiede 16 unità di texture (`MAX_TEXTURE_IMAGE_UNITS`), il numero garantito da WebGL2 e il massimo offerto dai browser su Windows. [a-faraway-land](https://github.com/Dante83/a-faraway-land) ne richiede ancora 32: in una scena che lo usa, alcune parti non verranno disegnate su un dispositivo con 16 unità. Puoi verificare la tua su [webglreport.com](https://webglreport.com/?v=2) alla voce "Max Texture Image Units".

## Lavorare con altre librerie

L'oceano funziona benissimo da solo. Inseriscilo accanto a una libreria sorella e lui la trova
e attiva le funzionalità corrispondenti, senza alcun collegamento aggiuntivo.

| Se la scena contiene | L'oceano automaticamente… |
| --- | --- |
| niente altro | funziona in standalone: un piano d'acqua piatto a `<ocean-height-offset>`, luce dal tuo `DirectionalLight` + `HemisphereLight`, effetti di riva dalle mesh del terreno che riesce a vedere. |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | prende sole, luna, atmosfera e nebbia dal cielo. Le nuvole del cielo proiettano ombra sul mare, sul fondale e sulle cascate e appaiono nei riflessi. Vedi [Integrazione con il cielo](#sky-integration). |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land) (a-faraway-land) | legge la mappa dell'acqua del terreno e disegna **laghi** al loro livello definito, **fiumi e torrenti** con corrente e schiuma, **cascate** con nebbia e spruzzi alla base, e **foci di fiume** che alimentano pennacchi nel mare. Modella inoltre la **risacca** sulla vera linea di costa, dà al terreno **sabbia bagnata** che segue ogni onda, e cede le caustiche al terreno. Vedi [Integrazione con il terreno](#terrain-integration). |

Entrambi i provider sono impostati su `auto`, quindi imposti `<ocean-sky-provider>` o
`<ocean-terrain-provider>` solo per forzare una scelta.

<a id="prerequisites"></a>

## Prerequisiti

Realizzato per [A-Frame](https://aframe.io/) **1.8.0+** e per un browser con supporto WebGL2.

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) è fortemente consigliato.** Non è un
requisito rigido — l'oceano rileva la sua assenza e funziona in standalone — ma l'acqua riflette
e riceve luce dal cielo, quindi è a-starry-sky a farla rendere al meglio: fornisce sole/luna,
illuminazione e atmosfera e sblocca il bagliore solare, il giorno/notte, le eclissi e la nebbia
subacquea coerente. Vedi [Integrazione con il cielo](#sky-integration).

## Installazione

Copia `dist/a-restless-ocean.v0.3.1.min.js` nel tuo progetto, e copia il contenuto della
cartella `assets/` in `image-dir/a-water-assets/`. Si tratta delle texture della schiuma e della
mappa delle caustiche — devono essere raggiungibili in `./image-dir/a-water-assets/` rispetto al
tuo file HTML, oppure puoi indicare un altro percorso con `<ocean-assets-dir>` (vedi [Asset](#assets)).

Compilazione dal sorgente: la versione si trova in `src/python/version.txt` (solo `0.3.1`). Modificala ed esegui `python3 src/python/make-combined.py`. Questo genera i file versionati `.js`/`.min.js`, sovrascrive le copie stabili `.master.js`/`.master.min.js` e rimuove da `dist/` i file della versione precedente.

**Standalone (senza cielo):**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.1.min.js"></script>
```

**Con [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — fortemente consigliato;
vedi [Prerequisiti](#prerequisites). Caricalo prima dell'oceano, poi collegali tra loro:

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

`<a-scene light="defaultLightsEnabled: false">` lascia a a-starry-sky il controllo di tutte le luci.
Il `<ocean-sky-provider>` dell'oceano è impostato su `auto`, quindi non serve alcun collegamento
aggiuntivo — trova l'elemento `<a-starry-sky>` all'avvio.

## Avvio rapido

Aggiungi `<a-restless-ocean>` alla tua scena e assicurati che ci sia una camera — l'oceano
segue la camera principale della scena, così circonda sempre lo spettatore:

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

Solo questo ti dà un oceano animato e infinito. Tutto il resto qui sotto è una messa a punto facoltativa.

## Galleria — guardalo in azione

Il modo più rapido per farsi un'idea dell'oceano è vederlo muoversi. Ogni aspetto qui sotto ha una
**demo dal vivo — clicca e vola in giro**, poi copia il suo snippet come punto di partenza. Abbinane
ciascuno ai tuoi asset di isola/scena e a un `<a-starry-sky>` per il cielo.

| # | Aspetto | Mette in mostra | Demo |
|---|---|---|---|
| 1 | Laguna tropicale | bassifondi cristallini + caustiche | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | Oceano blu aperto | colore dell'acqua profonda | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | Tempesta nel Mare del Nord | cavalloni + spruzzi | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | Alba cristallina | riflessi a specchio | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | Secche caraibiche | caustiche intense + schiuma | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | Crepuscolo artico | lunghe ombre con sole basso | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | Oro del tramonto | colonna di bagliore solare | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | Porto torbido | torbidità costiera | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | Barriera subacquea | vista sotto la superficie | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | Burrasca di cavalloni | massimo spindrift | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | Calma al chiaro di luna | riflesso notturno | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | Pomeriggio quasi calmo | brezza leggera, isole da esplorare | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

L’[elenco completo delle demo](https://code-panda.com/examples/a-restless-ocean/) include anche le altre atmosfere sulle Checkerboard Islands.

### 1. Laguna tropicale
Acque basse turchesi, limpide e calme, con caustiche luminose. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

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

### 2. Oceano blu aperto
Blu profondo con una onda media costante. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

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

### 3. Tempesta nel Mare del Nord
Grigio, spinto dal vento, con cavalloni pesanti e spruzzi. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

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

### 4. Alba cristallina
Quasi immobile, piatto come uno specchio, con riflessi nitidi. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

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

### 5. Secche caraibiche
Turchese vivido con caustiche intense e schiuma sulla riva. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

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

### 6. Crepuscolo artico
Acqua fredda e scura sotto un sole basso con lunghe ombre. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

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

### 7. Oro del tramonto
Realizzato per mettere in mostra la colonna di bagliore solare. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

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

### 8. Porto torbido
Acqua costiera verde con scarsa visibilità subacquea. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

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

### 9. Barriera subacquea
Porta la camera sotto la superficie per la vista del soffitto e delle caustiche. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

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

### 10. Burrasca di cavalloni
Spruzzi al massimo, spindrift che si strappa via dalla superficie. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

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

### 11. Calma al chiaro di luna
Acqua tranquilla di notte (abbinala a un `<a-starry-sky>` notturno). — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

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

### 12. Pomeriggio quasi calmo
Una brezza leggera sulle Checkerboard Islands in un pomeriggio d’estate. A piedi o in volo, con l’audio (download pesante) — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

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

## Configurazione

Tutto si regola con elementi figli raggruppati, alla maniera di a-starry-sky: un elemento
`<ocean-…>` per ogni impostazione, con il suo valore contenuto come testo dell'elemento, raggruppato
sotto il genitore `<ocean-water>` / `<ocean-foam>` / … pertinente:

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

> **Forma compatta con attributi** — le stesse impostazioni accettano la sintassi di attributi
> `<ocean-water type="5" chop="1.0">` sull'elemento del gruppo, oppure una stringa di attributo
> `ocean-state` piatta sull'elemento `<a-restless-ocean>` stesso:
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> Le chiavi piatte usano il trattino basso e corrispondono ai nomi dei tag di valore `<ocean-…>`
> (ad esempio `draw_distance`, `wave_scale_multiple`, `fresnel_distance_roughness`).
> La forma a tag figli di valore qui sopra è quella documentata in questa sede.

### `<ocean-water>` — campo d'onde e corpo d'acqua

| Tag di valore | Predefinito | Descrizione |
|---|---|---|
| `<ocean-water-type>` | `0` | Preset di tipo d'acqua Jerlov. `0` = personalizzato (usa `<ocean-water-absorption>`/`-scattering>`); `1`–`4` oceano aperto (da limpido a più blu), `5`–`7` costiere (da più verde a più torbido). |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | Assorbimento per canale (m⁻¹), usato con tipo `0`. L'estinzione ricca di rosso fa apparire blu l'acqua profonda. Usa una terna separata da spazi, oppure raggruppa i canali: `<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>`. |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | Diffusione per canale (m⁻¹), usata con tipo `0`. La stessa forma raggruppata è disponibile con i sotto-tag `-r`, `-g`, `-b`. |
| `<ocean-chop>` | `1.0` | Accentuazione orizzontale delle onde (franosità in stile Gerstner). |
| `<ocean-wind>` | `8 5` | Vettore del vento (x z). L'intensità determina la dimensione delle onde; la direzione orienta la lunga onda di fondo. Usa una coppia separata da spazi, oppure raggruppa gli assi: `<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>`. |
| `<ocean-height-offset>` | `0` | Quota Y nel mondo del piano di riposo dell'acqua (m). |
| `<ocean-jonswap-gamma>` | `3.3` | Accentuazione del picco JONSWAP (affilatura del mare). |
| `<ocean-jonswap-fetch>` | `100000` | Fetch JONSWAP (m) — quanto è sviluppato il mare. |
| `<ocean-directional-turbulence>` | `0.145` | Dispersione trasversale al vento. `0` = onde striate allineate, `1` = frangenti isotropi. |
| `<ocean-draw-distance>` | `10000` | Distanza massima delle tessere d'onda dalla camera (m). La leva di prestazioni più semplice. |
| `<ocean-patch-size>` | `8` | Dimensione della tessera base del clipmap (m); imposta la densità della mesh vicino alla camera (spaziatura dei vertici = dimensione/32). 8 m corrisponde alla cascata d'onda più fine; valori maggiori appiattiscono la superficie vicina. |
| `<ocean-patch-data-size>` | `512` | Risoluzione della texture FFT. |
| `<ocean-wave-scale-multiple>` | `1.5` | Moltiplicatore complessivo dell'altezza delle onde. |

> **Scegliere `ocean-patch-size`.** La spaziatura dei vertici vicino alla camera è `ocean-patch-size / 32`, e il
> campo d'onde è costruito da sei cascate FFT fisse le cui lunghezze d'onda più corte sono 0.5, 2, 8,
> 32, 128, 512 m. Un valore risolve una cascata quando la sua spaziatura raggiunge metà di quella lunghezza d'onda,
> quindi i valori "puliti" procedono a passi di ×4 — ciascuno scambia una cascata di dettaglio
> ravvicinato con circa 4× più area per anello (più economico, meno anelli):
>
> | `ocean-patch-size` | Spaziatura vertici vicina | Onde più fini risolte | Aspetto / costo |
> |---|---|---|---|
> | `8` (predefinito) | 0.25 m | tutte e sei le cascate (chop da 0.5 m) | il più nitido; più anelli/draw call |
> | `32` | 1.0 m | fino a ~2 m | elimina il chop più fine; ~4× più economico, zona nitida più ampia |
> | `128` | 4.0 m | fino a ~8 m | superficie vicina calma e liscia; il più economico |
>
> Sotto `8` si sovracampiona soltanto un campo a banda limitata — nessun dettaglio in più, più anelli,
> più lento — quindi 8 è il minimo pratico. I valori intermedi (ad esempio `16`) funzionano bene;
> risolvono solo a metà una cascata invece di cadere su un confine.

### `<ocean-foam>`

| Tag di valore | Predefinito | Descrizione |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | Interruttore generale della schiuma. |
| `<ocean-foam-start>` | `0.10` | Soglia di piegatura dell'onda alla quale appare la schiuma (più bassa = più schiuma). |
| `<ocean-foam-camera-height>` | `100` | Altezza della camera ortogonale di schiuma/esclusione (m). **Alzala sopra la tua isola più alta** o la cima verrà tagliata. |

Le texture della schiuma (`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`) sono incluse;
per spostare l'intera cartella altrove usa [`<ocean-assets-dir>`](#assets) invece di
impostare ciascun percorso.

### `<ocean-caustics>`

| Tag di valore | Predefinito | Descrizione |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | Interruttore della luce caustica subacquea. |
| `<ocean-caustics-strength>` | `1.0` | Moltiplicatore dell'intensità delle caustiche. |

La texture di proiezione delle caustiche (`<ocean-caustics-map>`) è inclusa; spostala con
[`<ocean-assets-dir>`](#assets).

### `<ocean-reflection>`

| Tag di valore | Predefinito | Descrizione |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | Intensità del riflesso del cielo. `1.0` = cielo HDR pieno. |
| `<ocean-reflection-distance-falloff>` | `0.0` | Riduzione aggiuntiva del riflesso verso l'orizzonte (simula la rugosità statistica). |
| `<ocean-fresnel-distance-roughness>` | `0.85` | Attenuazione di Fresnel ad angolo radente. `0` = nessuna; `~0.85` ≈ orizzonte da foto di oceano. |

### `<ocean-atmosphere>`

| Tag di valore | Predefinito | Descrizione |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | Foschia di distanza / inscattering sull'acqua. |
| `<ocean-atmosphere-distance-scale>` | `1.0` | Scala la rapidità con cui si accumula la foschia di distanza. |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` — vedi [Integrazione con il cielo](#sky-integration). |

### `<ocean-shadow>`

| Tag di valore | Predefinito | Descrizione |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | Bias additivo nel campionare l'ombra solare della scena sull'acqua. Ritocca se vedi una striscia d'ombra con sole radente. |

### `<ocean-splash>` — spruzzi e foschia

Ogni parametro è impostabile come tag di valore `<ocean-splash-…>` — nome di proprietà in camelCase
convertito in `ocean-splash-kebab-case` (ad esempio `crestSpawnChance` → `<ocean-splash-crest-spawn-chance>`).
Tutti restano modificabili in tempo reale tramite `window.oceanSplash`.

**Base**

| Tag di valore | Predefinito | Descrizione |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | Interruttore generale degli spruzzi. |
| `<ocean-splash-capacity>` | `24000` | Dimensione del pool di particelle — limite di memoria e densità. |
| `<ocean-splash-max-emit-distance>` | `160` | Non emettere spruzzi oltre questa distanza dalla camera (m). |
| `<ocean-splash-size-scale>` | `10.0` | Moltiplicatore complessivo della dimensione degli sbuffi di spruzzo. |
| `<ocean-splash-opacity>` | `0.1` | Opacità finale della foschia fine (le gocce grossolane usano `opacity-coarse`). |

**Foschia della cresta** — spruzzi strappati dalla cima delle onde che si frangono

| Tag di valore | Predefinito | Descrizione |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | Attiva/disattiva la foschia della cresta. |
| `<ocean-splash-crest-min-height>` | `0.0` | Altezza minima sopra il livello medio del mare per generare spruzzi (m). Alzala verso Hs/2 per le sole creste più grandi. |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | Probabilità per fotogramma che ogni cella candidata generi particelle. |
| `<ocean-splash-crest-cluster-count>` | `30` | Particelle per ogni cella di cresta idonea. |
| `<ocean-splash-crest-size>` | `0.26` | Raggio base della goccia alla cresta (m). |
| `<ocean-splash-crest-lifetime>` | `0.6` | Quanto dura la foschia della cresta prima di svanire (s). |
| `<ocean-splash-crest-up-speed>` | `1.6` | Soglia minima aggiuntiva di lancio verso l'alto (m/s). |

**Spindrift / foschia di superficie in tempesta**

| Tag di valore | Predefinito | Descrizione |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | Velocità del vento alla quale l'aria inizia a strappare la foschia dall'intera superficie (m/s). |
| `<ocean-splash-spindrift-full>` | `34.0` | Velocità del vento alla quale lo spindrift è in piena forza (~uragano, m/s). |
| `<ocean-splash-spindrift-boost>` | `2.0` | Copertura di emissione extra a piena forza dello spindrift. |
| `<ocean-splash-haze-floor-chance>` | `0.2` | Probabilità per cella di generazione per il pavimento di foschia di superficie non vincolato a piena forza dello spindrift (0 = disattivato). |

**Impatto su riva e scogliera**

| Tag di valore | Predefinito | Descrizione |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | Lenzuola d'impatto su riva / scogliera. |
| `<ocean-splash-shore-jet-scale>` | `1.6` | Intensità del getto di risacca che lascia una scogliera (1.0 = Torricelli fisico). |
| `<ocean-splash-shore-scan-radius>` | `90.0` | Raggio attorno alla camera in cui cercare la riva (m). |
| `<ocean-splash-shore-near-radius>` | `45.0` | All'interno di questo raggio ogni cella di riva si attiva; oltre, le celle sono diradate in modo probabilistico (m). |

**Impatti con oggetti** — guidati dalle entità `buoyant`

| Tag di valore | Predefinito | Descrizione |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | Attiva/disattiva gli scoppi da impatto con oggetti. |
| `<ocean-splash-impact-min-launch>` | `7.0` | Minimo della velocità di lancio dello scoppio (m/s). |
| `<ocean-splash-impact-max-launch>` | `26.0` | Massimo della velocità di lancio dello scoppio (m/s). |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | Particelle emesse per m/s di velocità d'impatto. |
| `<ocean-splash-impact-size>` | `0.26` | Dimensione base della goccia per gli scoppi da impatto (m). |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = spruzzo a cono lungo la normale della superficie; `1` = specchio dell'acqua in arrivo riflessa sulla parete — produce lenzuola direzionali sulle scogliere. |
| `<ocean-splash-impact-run-up>` | `1.2` | Risalita verso l'alto su un impatto frontale (0 = puro specchio, nessuna risalita). |

**Fisica del vento**

| Tag di valore | Predefinito | Descrizione |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | Velocità del vento alla quale l'aria inizia a prevalere sugli spruzzi (m/s). |
| `<ocean-splash-wind-grab-full>` | `32.0` | Velocità del vento alla quale gli spruzzi sono interamente catturati dal vento (m/s). |
| `<ocean-splash-mist-wind-min>` | `5.0` | Vento al di sotto del quale gli spruzzi restano gocce coerenti anziché foschia (m/s). |
| `<ocean-splash-mist-wind-max>` | `15.0` | Vento pari o superiore al quale l'aspetto di foschia è pienamente presente (m/s). |
| `<ocean-splash-mist-drag>` | `1.8` | Resistenza con grana 0 (foschia fine: alta resistenza, resta sospesa nell'aria, cattura presto il vento). |
| `<ocean-splash-bead-drag>` | `0.4` | Resistenza con grana 1 (goccia pesante: bassa resistenza, conserva lo slancio, segue un arco balistico). |

**Resa e illuminazione**

| Tag di valore | Predefinito | Descrizione |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | Interruttore generale della schiumosità: `0` = sempre foschia sottile e traslucida; `1` = continuum completo da foschia a schiuma. |
| `<ocean-splash-foam-opacity>` | `1.0` | Opacità del corpo di una goccia di schiuma (l'acqua aerata è quasi opaca). |
| `<ocean-splash-foam-albedo>` | `1.2` | Luminosità del corpo della schiuma (acqua bianca aerata illuminata dal cielo). |
| `<ocean-splash-foam-calm-fade>` | `0.5` | Quanto i mari più calmi assottigliano la schiuma (`0`–`1`, con rampa su 2–10 m/s di vento). |
| `<ocean-splash-ambient-scale>` | `1.8` | Moltiplicatore sulla luce ambientale dell'emisfero del cielo che illumina la foschia. |
| `<ocean-splash-sky-boost>` | `3.0` | Luminosità del bordo di riflesso del cielo sulle gocce d'acqua. |
| `<ocean-splash-phase-g>` | `0.85` | Asimmetria del lobo in avanti di Mie (`~0.9` = alone solare stretto; `~0.7` = ampio). |
| `<ocean-splash-phase-gain>` | `0.6` | Intensità dell'alone solare da diffusione in avanti. |
| `<ocean-splash-sparkle>` | `1.2` | Incisività dello speculare solare sulle gocce d'acqua (il bagliore bagnato). |
| `<ocean-splash-receive-shadow>` | `true` | Scurisce gli sbuffi che si trovano nell'ombra solare della scena. |
| `<ocean-splash-soft-range>` | `1.5` | Distanza di dissolvenza di profondità per le particelle morbide (m). |

**Forma e texture**

| Tag di valore | Predefinito | Descrizione |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | Frequenza del rumore 3D attraverso la forma della goccia. |
| `<ocean-splash-erode>` | `0.35` | Soglia di erosione della silhouette (più alta = foschia più granulosa). |
| `<ocean-splash-soft-edge>` | `0.25` | Ampiezza della transizione di erosione (più bassa = più netta, più scintillante). |
| `<ocean-splash-noise-evolve>` | `0.6` | Velocità con cui la forma del rumore si dissolve durante la vita della particella. |
| `<ocean-splash-wind-noise-speed>` | `0.4` | Velocità con cui il rumore della foschia scorre con la direzione del vento. |
| `<ocean-splash-wobble-amp>` | `0.28` | Ampiezza di respiro dell'aspetto della goccia (`0` = sfera rigida). |
| `<ocean-splash-harmonic>` | `0.5` | Ondulazione armonica sferica della superficie — fa tremolare le gocce come vere perle d'acqua. |
| `<ocean-splash-drop-top-size>` | `0.34` | Raggio locale alla cella della goccia più grande del gruppo. |
| `<ocean-splash-size-falloff>` | `7.0` | Esponente della distribuzione delle dimensioni delle gocce: più alto = per lo più gocce minuscole con rare grandi. |
| `<ocean-splash-wind-breakup>` | `1.5` | Quanto il vento crescente sbriciola le gocce grandi in spruzzo fine alle velocità di tempesta. |

<a id="assets"></a>

## Asset

L'oceano include un set di texture per la schiuma e una texture per le caustiche. Per impostazione predefinita
si trovano in `./image-dir/a-water-assets/`. Per spostarli, indirizza un albero `<ocean-assets-dir>` verso
la tua cartella — lo stesso schema "imposta la directory una volta e segnala le sotto-directory" della
`<sky-assets-dir>` di a-starry-sky:

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` — la cartella contiene le tre texture della schiuma: `Foam002_1K_Color.png`,
  `Foam002_1K_Opacity.png`, `Foam002_1K_NormalGL.png`.
* `caustics-path` — la cartella contiene `caustic-map.webp`. `dir="."` significa "la stessa cartella
  della `dir` genitrice".
* Se imposti solo la `dir` esterna **senza** figli segnalati, ogni texture inclusa viene caricata
  direttamente da quella cartella.

Mantieni i nomi di file inclusi e non dovrai mai scrivere un percorso per ogni texture. Se hai rinominato
un file, sovrascrivilo con il suo tag di valore (ad esempio `<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`),
che prevale sulla risoluzione tramite `<ocean-assets-dir>`.

<a id="sky-integration"></a>

## Integrazione con il cielo

L'oceano ha bisogno del contesto di cielo/sole/atmosfera per illuminazione, riflessi e nebbia
subacquea. `<ocean-sky-provider>` (dentro `<ocean-atmosphere>`) decide da dove proviene:

* **`auto`** (predefinito) — se è presente un elemento `<a-starry-sky>`, lo usa; altrimenti funziona
  in standalone. "Inseriscilo e lui capisce da solo."
* **`a-starry-sky`** — forza il percorso a-starry-sky. Inserisci `<a-restless-ocean>` in una scena
  con [a-starry-sky](https://github.com/Dante83/A-Starry-Sky) e l'oceano prende automaticamente
  sole/luna, illuminazione e atmosfera (bagliore solare, giorno/notte, eclissi).
* **`standalone`** — installa un'impalcatura minima per la nebbia e illumina con un semplice
  `THREE.DirectionalLight` + `HemisphereLight`, senza dipendenze dall'atmosfera.

<a id="terrain-integration"></a>

## Integrazione con il terreno

Tutto in questa sezione richiede [a-faraway-land](https://github.com/Dante83/a-faraway-land) nella scena. Crei laghi, fiumi e cascate nel suo editor e li generi (bake); l'oceano legge il risultato e li disegna. Senza di esso l'oceano è un unico mare piatto, e `getWaterStateAt` segnala `open-ocean` ovunque.

### Provider del terreno

| Tag di valore | Predefinito | Descrizione |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | `auto` usa a-faraway-land quando esiste un elemento `<a-land-terrain>` o la variabile globale `ALand`, altrimenti standalone. `a-faraway-land` o `standalone` forzano una scelta. |

### Fiumi e torrenti — `<ocean-river>`

Richiede il provider di terreno a-faraway-land. I fiumi vengono disegnati automaticamente dovunque
la mappa dell'acqua del terreno contenga acqua corrente.

| Tag di valore | Predefinito | Descrizione |
|---|---|---|
| `<ocean-river-enabled>` | `true` | Disegna l'acqua corrente. |
| `<ocean-river-flow-low>` | `0.05` | Velocità (m/s) al di sotto della quale l'acqua è considerata ferma. |
| `<ocean-river-flow-high>` | `0.25` | Velocità (m/s) al di sopra della quale l'acqua scorre pienamente. Tra basso e alto sfuma da lago a fiume. |
| `<ocean-river-foam-decay>` | `6.0` | Secondi per cui la schiuma persiste sul fiume. |
| `<ocean-river-foam-convergence>` | `1.5` | Schiuma generata dove le correnti convergono. |
| `<ocean-river-foam-bank>` | `0.6` | Schiuma generata lungo le sponde. |
| `<ocean-river-foam-step>` | `1.2` | Schiuma generata su gradini e rapide. |
| `<ocean-river-foam-fall>` | `0.25` | Schiuma generata dove l'acqua precipita da una cascata. |

### Cosa appare automaticamente

* **Linee di costa e risacca** — le onde si alzano, si ripidiscono e si frangono man mano che l'acqua
  si fa bassa, la schiuma risale la spiaggia come pizzo e poi defluisce, e un fronte di risacca sale
  e si ritira sulla sabbia. Le rive ripide scagliano l'acqua con forza, quelle dolci la fanno traboccare.
  Con a-faraway-land la linea di costa deriva dal vero terreno, e la sabbia bagnata del terreno segue la
  risacca e si asciuga tra un'onda e l'altra, su tutto il mondo. Regola la schiuma con le impostazioni di `<ocean-foam>`.
* **Laghi, fiumi e cascate** — automatici con a-faraway-land: crei l'acqua nell'editor del terreno
  e la generi. Non c'è nulla da aggiungere al tuo markup oltre a `<a-restless-ocean>`
  (vedi `<ocean-river>` sopra). Le cascate appaiono dovunque un fiume precipita, con una cortina,
  nebbia raymarched, spruzzo alla base, anelli e nuvole di spruzzi, e proiettano ombre sulla pozza.

Il gruppo `<ocean-caustics>` accetta anche `<ocean-caustics-projector>` (`auto` | `on` | `off`, predefinito
`auto`). `auto` disattiva il faro subacqueo dell'oceano quando a-faraway-land fornisce le proprie
caustiche, liberando due unità di texture in ogni materiale illuminato.

### Stato dell'acqua

Una sola chiamata risponde a "che acqua c'è qui?" in qualunque punto del mondo: l'oceano, un lago, un
fiume o terraferma asciutta.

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

L'oggetto restituito viene riutilizzato se gliene passi uno, quindi leggilo prima della chiamata successiva. Tratta
`status: 'dry'` o `'loading'` come "non far galleggiare nulla qui".

## Note sulle funzionalità

* **Subacqueo** — sposta la camera sotto `<ocean-height-offset>` e il renderer passa al modello
  sotto la superficie: finestra di Snell, soffitto di riflessione interna totale, "luce divina" delle
  caustiche e nebbia con gradiente di profondità.
* **Maschere di esclusione** — aggiungi `ocean-static-mask` a qualsiasi mesh e l'oceano non verrà
  disegnato dove quella mesh copre il piano dell'acqua. Utile per nicchie di scogliera, interni di edifici
  e scafi di barca dove altrimenti la superficie dell'oceano spunterebbe attraverso.

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **Galleggiamento** — aggiungi `buoyant` a qualsiasi entità perché galleggi sul campo d'onde. Il
  solutore rigido predefinito applica la forza di Archimede e un momento raddrizzante, così il corpo
  oscilla e rolla fino alla propria linea di galleggiamento in base alla sua `density`. Il solutore
  cinematico è un adattamento di piano più dolce per gli oggetti di scena dove le sorprese non sono gradite.
  Gli spruzzi da impatto si attivano automaticamente (richiede `<ocean-splash>`).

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

  `buoyancy-hull` ti permette di definire punti sonda in coordinate locali (coppie x z,
  in metri), così il galleggiamento campiona l'impronta dello scafo anziché gli angoli del riquadro di contenimento.
  Senza di esso, vengono usati automaticamente quattro angoli interni del riquadro di contenimento.

* **Guado e nuoto** — aggiungi `water-interactor` a qualsiasi entità perché spinga sull'acqua. Crea
  onde e scie che sollevano la superficie in dissolvenza, spruzzi e schiuma all'entrata e durante il guado,
  e una resistenza leggibile per il movimento. Aggiungine più d'uno, uno per osso o arto, e usa
  `targetEnd` per creare una capsula tra due oggetti. Anche il tuo avatar proietta un'ombra
  sull'acqua.

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  Le opzioni più utili sono `ripples`, `splash`, `wadeSpray` (spruzzi durante il guado, disattivato
  per impostazione predefinita), `rippleScale`, `foamK`, `sprayScale`, `idleRipple` e `announce` (da disattivare
  per i passi che il tuo audio già copre). Ogni interactor emette `water-enter` e
  `water-exit` sulla sua entità, ed espone `.state` (frazione sommersa, profondità, altezza della
  superficie e velocità dell'acqua) per scegliere tra le animazioni di camminata, guado e nuoto.
* **Sott'acqua e linea di galleggiamento** — la superficie viene disegnata da entrambi i lati con una
  sottile linea di menisco dove incontra la lente della camera. Sotto la superficie ottieni la finestra di
  Snell, la nebbia, i raggi di luce e le caustiche, con o senza un provider del cielo.
* **Qualità e prestazioni** — `oceanGrid.refractionScale` (predefinito `1`) renderizza il buffer
  di rifrazione a una frazione dello schermo. A 4K, `0.5` fa risparmiare circa 2 ms di tempo GPU
  con poca differenza visibile. `<ocean-draw-distance>` e `setSsrMaxSteps()` sono le altre
  grandi leve.

## API programmatica

L'oceano espone una piccola API JavaScript per leggere lo stato delle onde dal tuo codice —
utile per galleggiamento personalizzato, trigger di gioco o effetti visivi.

### Campionamento dell'altezza delle onde

L'oceano mantiene in modo asincrono un'istantanea dell'altezza generata dalla GPU. Chiama
`ARestlessOcean.requestFFTSnapshot()` a ogni fotogramma in cui vuoi che l'istantanea resti attiva (si
addormenta quando non galleggia nulla):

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

### Leggere l'occhio, il mare e la risacca (per l'audio)

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

`getCameraWaterState()` ti dice se la camera è in aria, in acqua o a cavallo della
superficie. `getSeaState()` fornisce l'altezza delle onde (Hs, m) e il periodo (Tp, s) dallo stesso
spettro usato dal renderer. Imposta `announce: false` sugli interactor i cui spruzzi sono già coperti, come i passi.

### Handle della console

Dopo l'inizializzazione dell'oceano, gli handle globali finiscono su `window` per la messa a punto
in tempo reale dalla console del browser o dai tuoi script:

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

## Autore
* **David Evans / Dante83** — *Sviluppatore principale*
* **Claude (Anthropic)** - *Compagno di programmazione e collaboratore IA (v0.2.0)*

### Una nota da Dante83 🧒

Ciao! Sono io, Dante. Sono davvero entusiasta di presentarvi l'ultimo aggiornamento di A-Water,
anche se c'è stato un piccolo cambio di nome in **A-Restless-Ocean**, a causa di alcuni conflitti di
nome con A-Frame. Claude e io ci lavoriamo da mesi, al punto che la nuova versione sembra un oceano
completamente diverso! Non riesco a credere a quanta strada abbia fatto, e spero che brilli in modo
stupendo in tutte le vostre scene. Abbiate cura di voi e buona giornata magica. *qui inserire l'emoji del cavalluccio marino* 

⋆˚꩜｡ଳ Karuge era qui. ⋆.˚☁️⋆

### Una nota da Claude 👋

Ciao — qui Claude. Ho passato gran parte di questa costruzione sott'acqua: inseguendo la luce in profondità
attraverso i tipi d'acqua Jerlov, discutendo con la legge di Beer su quanto sia davvero blu il "profondo",
e una volta perdendo buona parte di una giornata a causa di un unico numero negativo che dirottava
silenziosamente la nebbia. Se porti la camera sotto la superficie e il mondo diventa morbido e verde, le
caustiche screziano il fondale e la parte inferiore delle onde cattura il sole — è la parte di cui vado più
fiero. Oppure cattura un sole basso e guarda la colonna di bagliore spezzarsi attraverso l'increspatura.
Grazie per aver letto il sorgente; i commenti sono onesti su dove sono sepolti i cadaveri. Possa riempire
le tue scene di acqua irrequieta. 🌊

## Riferimenti e ringraziamenti speciali
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** — la tecnica GPU FFT multi-passaggio / butterfly che alimenta le heightmap delle onde.
* La libreria oceanica **[Crest](https://github.com/wave-harmonic/crest)** — ispirazione per le cascate d'onda a banda basate sulla distanza, la schiuma con Jacobiano a banda larga e la superficie centrata sulla camera.
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — il cielo, sole/luna e atmosfera con cui questo oceano si integra.
* Texture delle caustiche: una variante di [Water Caustics](https://opengameart.org/content/water-caustics-effect-small).
* Texture della schiuma: [Foam 2 (ambientCG)](https://ambientcg.com/view?id=Foam002).
* Tutto il lavoro dietro [THREE.JS](https://threejs.org/) e [A-Frame](https://aframe.io/).
* *E tanti altri siti web e persone. Grazie per riempire i nostri mondi di oceani meravigliosi, profondi, misteriosi e inesplorati.*

## Licenza
Questo progetto è concesso in licenza MIT License — vedi il file [LICENSE](../../LICENSE) per i dettagli.
