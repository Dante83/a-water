[🇬🇧 English](../../README.md) · [🌍 Deutsch ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean (früher *a-water*) ist ein sofort einsetzbarer **prozeduraler Ozean** für das
[A-Frame Web Framework](https://aframe.io/). Ein einziges `<a-restless-ocean>`-Tag liefert dir
ein horizontfüllendes FFT-Wellenfeld mit physikalisch fundierter Wasserfarbe,
Spiegelungen, Selbstschatten, Schaum, Kaustiken, Gischt/Spray und vollständiger Unterwasser-
Darstellung – und es integriert sich mit [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)
für passenden Himmel, Sonne und Atmosphäre oder läuft eigenständig.

> **Warnung:** Dies ist ein aufwendiger Echtzeit-Renderer – er erwartet eine ordentlich leistungsfähige
> Desktop-GPU. Er ist nicht für Mobiltelefone gedacht.

**GPU-Anforderung:** Der Ozean braucht 16 Textureinheiten (`MAX_TEXTURE_IMAGE_UNITS`), so viele, wie WebGL2 garantiert und Browser unter Windows höchstens anbieten. [a-faraway-land](https://github.com/Dante83/a-faraway-land) braucht weiterhin 32: In einer Szene damit werden auf einem Gerät mit 16 Einheiten Teile nicht gezeichnet. Du kannst deinen Wert bei [webglreport.com](https://webglreport.com/?v=2) unter „Max Texture Image Units“ prüfen.

## Zusammenarbeit mit anderen Bibliotheken

Der Ozean funktioniert problemlos für sich allein. Platzierst du ihn neben einer Schwesterbibliothek, findet er diese
Bibliothek und aktiviert die passenden Funktionen, ganz ohne zusätzliche Verdrahtung.

| Wenn die Szene enthält | Erkennt der Ozean automatisch… |
| --- | --- |
| nichts anderes | läuft eigenständig: eine flache Wasserfläche bei `<ocean-height-offset>`, Licht von deinem `DirectionalLight` + `HemisphereLight`, Küsteneffekte von den Terrain-Meshes, die er sehen kann. |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | übernimmt Sonne, Mond, Atmosphäre und Nebel vom Himmel. Wolken vom Himmel werfen Schatten auf Meer, Meeresboden und Wasserfälle und erscheinen in Spiegelungen. Siehe [Himmelsintegration](#sky-integration). |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land) (a-faraway-land) | liest die Wasser-Bake des Landes und zeichnet **Seen** auf ihrer festgelegten Höhe, **Flüsse und Bäche** mit Strömung und Schaum, **Wasserfälle** mit Nebel und Fußspritzern sowie **Flussmündungen**, die Fahnen ins Meer einspeisen. Außerdem formt er **Brandung** an der echten Küstenlinie, gibt dem Land **nassen Sand**, der jeder Welle folgt, und reicht Kaustiken an das Land weiter. Siehe [Terrain-Integration](#terrain-integration). |

Beide Provider stehen standardmäßig auf `auto`, du setzt `<ocean-sky-provider>` oder
`<ocean-terrain-provider>` also nur, wenn du eine Auswahl erzwingen willst.

<a id="prerequisites"></a>

## Voraussetzungen

Gebaut für [A-Frame](https://aframe.io/) **1.8.0+** und einen WebGL2-fähigen Browser.

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) wird dringend empfohlen.** Es ist keine harte
Voraussetzung – der Ozean erkennt das Fehlen und läuft eigenständig –, aber das Wasser spiegelt und beleuchtet sich
anhand des Himmels, und a-starry-sky sorgt dafür, dass es am besten aussieht: Es liefert
Sonne/Mond, Licht und Atmosphäre und ermöglicht Sonnenglanz, Tag/Nacht, Finsternisse und passenden
Unterwassernebel. Siehe [Himmelsintegration](#sky-integration).

## Installation

Kopiere `dist/a-restless-ocean.v0.3.1.min.js` in dein Projekt und kopiere den Inhalt des
Ordners `assets/` nach `image-dir/a-water-assets/`. Dies sind die Schaumtexturen und die Kaustik-Map – sie müssen
unter `./image-dir/a-water-assets/` relativ zu deiner HTML-Datei erreichbar sein, oder du gibst mit
`<ocean-assets-dir>` einen anderen Ort an (siehe [Assets](#assets)).

Aus dem Quellcode bauen: Die Version steht in `src/python/version.txt` (nur `0.3.1`). Bearbeite sie und führe `python3 src/python/make-combined.py` aus. Das schreibt die versionierten `.js`/`.min.js`, überschreibt die stabilen Kopien `.master.js`/`.master.min.js` und entfernt die Dateien der vorherigen Version aus `dist/`.

**Eigenständig (ohne Himmel):**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.1.min.js"></script>
```

**Mit [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** – dringend empfohlen;
siehe [Voraussetzungen](#prerequisites). Lade es vor dem Ozean und verbinde die beiden dann:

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

`<a-scene light="defaultLightsEnabled: false">` lässt a-starry-sky alle Lichter verwalten.
Der `<ocean-sky-provider>` des Ozeans steht auf `auto`, daher ist keine zusätzliche Verdrahtung nötig – er
findet das `<a-starry-sky>`-Element beim Start.

## Schnellstart

Füge `<a-restless-ocean>` zu deiner Szene hinzu und stelle sicher, dass eine Kamera vorhanden ist – der Ozean
folgt der primären Kamera der Szene, sodass er den Betrachter immer umgibt:

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

Das allein ergibt einen animierten, unendlichen Ozean. Alles Weitere ist optionale Feinabstimmung.

## Galerie – in Aktion sehen

Am schnellsten bekommst du ein Gefühl für den Ozean, wenn du ihm beim Bewegen zusiehst. Jeder der folgenden Looks hat eine
**Live-Demo – klick dich durch und flieg herum**, und kopiere dann sein Snippet als Ausgangspunkt. Kombiniere jedes mit deinen eigenen Insel-/Szenen-Assets
und einem `<a-starry-sky>` für den Himmel.

| # | Look | Zeigt besonders | Demo |
|---|---|---|---|
| 1 | Tropische Lagune | klare Flachwasserzonen + Kaustiken | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | Offener blauer Ozean | Körperfarbe des Tiefwassers | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | Nordsee-Sturm | Schaumkronen + Gischt | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | Glasige Morgendämmerung | Spiegelreflexionen | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | Karibische Untiefen | starke Kaustiken + Schaum | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | Arktische Dämmerung | lange Schatten bei tiefer Sonne | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | Sonnenuntergangsgold | Sonnenglanz-Säule | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | Trüber Hafen | Trübung in Küstennähe | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | Unterwasser-Riff | Ansicht unter der Oberfläche | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | Schaumkronen-Sturm | maximale Gischtverwehung | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | Mondbeschienene Stille | nächtliche Spiegelung | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | Halbruhiger Nachmittag | leichte Brise, Inseln zum Erkunden | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

Die [vollständige Demo-Liste](https://code-panda.com/examples/a-restless-ocean/) enthält auch die anderen Looks auf den Checkerboard Islands.

### 1. Tropische Lagune
Klares, ruhiges türkisfarbenes Flachwasser mit hellen Kaustiken. — [Demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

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

### 2. Offener blauer Ozean
Tiefes Marineblau mit einer gleichmäßigen mittleren Dünung. — [Demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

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

### 3. Nordsee-Sturm
Grau, windgepeitscht, schwere Schaumkronen und Gischt. — [Demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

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

### 4. Glasige Morgendämmerung
Nahezu still, spiegelglatt, scharfe Spiegelungen. — [Demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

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

### 5. Karibische Untiefen
Leuchtendes Türkis mit starken Kaustiken und Brandungsschaum. — [Demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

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

### 6. Arktische Dämmerung
Kaltes, dunkles Wasser unter tiefer Sonne mit langen Schatten. — [Demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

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

### 7. Sonnenuntergangsgold
Gebaut, um die Sonnenglanz-Säule zu zeigen. — [Demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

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

### 8. Trüber Hafen
Grünes Küstenwasser mit kurzer Sichtweite unter Wasser. — [Demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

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

### 9. Unterwasser-Riff
Fliege mit der Kamera unter die Oberfläche für die Ansicht der Decke / Kaustiken. — [Demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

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

### 10. Schaumkronen-Sturm
Maximale Gischt, Sprühnebel, der von der Oberfläche abgerissen wird. — [Demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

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

### 11. Mondbeschienene Stille
Ruhiges Nachtwasser (kombiniere es mit einem nächtlichen `<a-starry-sky>`). — [Demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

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

### 12. Halbruhiger Nachmittag
Eine leichte Brise über den Checkerboard Islands an einem Sommernachmittag. Zu Fuß oder fliegend, mit Ton (großer Download) — [Demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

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

## Konfiguration

Alles wird mit gruppierten Kindelementen abgestimmt, auf die a-starry-sky-Art: ein `<ocean-…>`-
Element pro Einstellung, dessen Wert als Textinhalt dieses Elements gehalten wird, gruppiert unter dem
passenden `<ocean-water>` / `<ocean-foam>` / … Elternelement:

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

> **Kompakte Attributform** – dieselben Einstellungen akzeptieren die Attributsyntax `<ocean-water type="5" chop="1.0">`
> am Gruppenelement oder einen flachen `ocean-state`-Attributstring am
> `<a-restless-ocean>`-Element selbst:
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> Die flachen Schlüssel verwenden Unterstriche und entsprechen den Namen der `<ocean-…>`-Wert-Tags (z. B.
> `draw_distance`, `wave_scale_multiple`, `fresnel_distance_roughness`).
> Hier wird die Kindelement-Wert-Tag-Form oben dokumentiert.

### `<ocean-water>` — Wellenfeld & Wasserkörper

| Wert-Tag | Standard | Beschreibung |
|---|---|---|
| `<ocean-water-type>` | `0` | Jerlov-Wassertyp-Voreinstellung. `0` = benutzerdefiniert (verwende `<ocean-water-absorption>`/`-scattering>`); `1`–`4` offener Ozean (klar→blauer), `5`–`7` Küstengewässer (grüner→trüber). |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | Absorption je Kanal (m⁻¹), verwendet bei Typ `0`. Starke Rot-Extinktion lässt tiefes Wasser blau wirken. Verwende ein durch Leerzeichen getrenntes Tripel oder gruppiere die Kanäle: `<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>`. |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | Streuung je Kanal (m⁻¹), verwendet bei Typ `0`. Dieselbe gruppierte Form ist mit den Unter-Tags `-r`, `-g`, `-b` verfügbar. |
| `<ocean-chop>` | `1.0` | Horizontale Wellenschärfung (Gerstner-artige Kabbeligkeit). |
| `<ocean-wind>` | `8 5` | Windvektor (x z). Der Betrag bestimmt die Wellengröße; die Richtung orientiert die Dünung. Verwende ein durch Leerzeichen getrenntes Paar oder gruppiere die Achsen: `<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>`. |
| `<ocean-height-offset>` | `0` | Weltkoordinaten-Y der Ruhewasserfläche (m). |
| `<ocean-jonswap-gamma>` | `3.3` | JONSWAP-Spitzenverstärkung (Schärfe der See). |
| `<ocean-jonswap-fetch>` | `100000` | JONSWAP-Anlauflänge (m) – wie weit sich die See entwickelt hat. |
| `<ocean-directional-turbulence>` | `0.145` | Querwind-Streuung. `0` = streifige, ausgerichtete Wellen, `1` = isotrope Kabbelung. |
| `<ocean-draw-distance>` | `10000` | Entfernteste Wellenkacheln von der Kamera (m). Der einfachste Performance-Hebel. |
| `<ocean-patch-size>` | `8` | Kachelgröße der Clipmap-Basis (m); legt die Mesh-Dichte nahe der Kamera fest (Vertexabstand = Größe/32). 8 m passt zur feinsten Wellenkaskade; größere Werte glätten die Oberfläche in Kamera-Nähe. |
| `<ocean-patch-data-size>` | `512` | FFT-Texturauflösung. |
| `<ocean-wave-scale-multiple>` | `1.5` | Gesamtmultiplikator für die Wellenhöhe. |

> **Wahl von `ocean-patch-size`.** Der Vertexabstand nahe der Kamera ist `ocean-patch-size / 32`, und das Wellenfeld
> wird aus sechs festen FFT-Kaskaden aufgebaut, deren kürzeste Wellenlängen 0,5, 2, 8,
> 32, 128, 512 m betragen. Ein Wert löst eine Kaskade auf, wenn ihr Abstand die Hälfte dieser Wellenlänge erreicht,
> daher schreiten die „sauberen“ Werte um den Faktor 4 fort – jeder tauscht eine Kaskade Nahdetails gegen
> etwa 4× mehr Fläche pro Ring (günstiger, weniger Ringe):
>
> | `ocean-patch-size` | Vertexabstand nah | Feinste aufgelöste Wellen | Look / Kosten |
> |---|---|---|---|
> | `8` (Standard) | 0,25 m | alle sechs Kaskaden (0,5 m Kabbelung) | schärfste; die meisten Ringe/Draw-Calls |
> | `32` | 1,0 m | bis hinab zu ~2 m | verwirft die feinste Kabbelung; ~4× günstiger, größere scharfe Zone |
> | `128` | 4,0 m | bis hinab zu ~8 m | ruhige, glatte Nahoberfläche; am günstigsten |
>
> Unterhalb von `8` wird nur ein bandbegrenztes Feld überabgetastet – keine zusätzlichen Details, mehr Ringe, langsamer –, daher
> ist 8 die praktische Untergrenze. Zwischenwerte (z. B. `16`) funktionieren gut; sie lösen eine Kaskade nur halb auf, anstatt auf einer Grenze zu landen.

### `<ocean-foam>`

| Wert-Tag | Standard | Beschreibung |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | Hauptschalter für Schaum. |
| `<ocean-foam-start>` | `0.10` | Schwelle der Wellenfaltung, ab der Schaum erscheint (niedriger = mehr Schaum). |
| `<ocean-foam-camera-height>` | `100` | Höhe der orthografischen Kamera für Schaum/Ausschluss (m). **Setze sie über deine höchste Insel**, sonst wird die Spitze abgeschnitten. |

Die Schaumtexturen (`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`) sind mitgeliefert;
verlege den ganzen Ordner mit [`<ocean-assets-dir>`](#assets), statt jeden Pfad einzeln
zu setzen.

### `<ocean-caustics>`

| Wert-Tag | Standard | Beschreibung |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | Umschalter für Unterwasser-Kaustiklicht. |
| `<ocean-caustics-strength>` | `1.0` | Multiplikator der Kaustikintensität. |

Die Kaustik-Projektionstextur (`<ocean-caustics-map>`) ist mitgeliefert; verlege sie mit
[`<ocean-assets-dir>`](#assets).

### `<ocean-reflection>`

| Wert-Tag | Standard | Beschreibung |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | Stärke der Himmelsspiegelung. `1.0` = voller HDR-Himmel. |
| `<ocean-reflection-distance-falloff>` | `0.0` | Zusätzliche Reflexionsminderung zum Horizont hin (imitiert statistische Rauheit). |
| `<ocean-fresnel-distance-roughness>` | `0.85` | Fresnel-Abfall im streifenden Winkel. `0` = keiner; `~0.85` ≈ Ozean-Foto-Horizont. |

### `<ocean-atmosphere>`

| Wert-Tag | Standard | Beschreibung |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | Distanzdunst / Inscattering auf dem Wasser. |
| `<ocean-atmosphere-distance-scale>` | `1.0` | Skaliert, wie schnell sich der Distanzdunst aufbaut. |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` – siehe [Himmelsintegration](#sky-integration). |

### `<ocean-shadow>`

| Wert-Tag | Standard | Beschreibung |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | Additiver Bias beim Abtasten des Sonnenschattens der Szene auf dem Wasser. Justiere ihn, wenn du einen Streifen durch eine streifend einfallende Sonne siehst. |

### `<ocean-splash>` — Gischt & Nebel

Jeder Regler ist als `<ocean-splash-…>`-Wert-Tag setzbar – camelCase-Eigenschaftsname zu
`ocean-splash-kebab-case` (z. B. `crestSpawnChance` → `<ocean-splash-crest-spawn-chance>`).
Alle bleiben zur Laufzeit über `window.oceanSplash` live editierbar.

**Kern**

| Wert-Tag | Standard | Beschreibung |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | Hauptschalter für Gischt. |
| `<ocean-splash-capacity>` | `24000` | Größe des Partikelpools – Speicher- und Dichtegrenze. |
| `<ocean-splash-max-emit-distance>` | `160` | Keine Gischt jenseits dieser Entfernung von der Kamera (m) erzeugen. |
| `<ocean-splash-size-scale>` | `10.0` | Gesamtmultiplikator für die Größe der Gischtwölkchen. |
| `<ocean-splash-opacity>` | `0.1` | Endopazität des feinen Nebels (grobe Tropfen verwenden `opacity-coarse`). |

**Kammnebel** – von brechenden Wellenkämmen abgerissene Gischt

| Wert-Tag | Standard | Beschreibung |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | Kammnebel umschalten. |
| `<ocean-splash-crest-min-height>` | `0.0` | Mindesthöhe über dem mittleren Meeresspiegel, ab der gesprüht wird (m). Erhöhe sie Richtung Hs/2, damit nur die größten Kämme sprühen. |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | Pro Kandidatenzelle und Bild die Erzeugungswahrscheinlichkeit. |
| `<ocean-splash-crest-cluster-count>` | `30` | Partikel je qualifizierender Kammzelle. |
| `<ocean-splash-crest-size>` | `0.26` | Basisradius der Tröpfchen am Kamm (m). |
| `<ocean-splash-crest-lifetime>` | `0.6` | Wie lange der Kammnebel lebt, bevor er verblasst (s). |
| `<ocean-splash-crest-up-speed>` | `1.6` | Additive Untergrenze der Aufwärtsbewegung (m/s). |

**Verwehte Gischt / Sturm-Oberflächendunst**

| Wert-Tag | Standard | Beschreibung |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | Windgeschwindigkeit, ab der die Luft Nebel von der gesamten Oberfläche abzureißen beginnt (m/s). |
| `<ocean-splash-spindrift-full>` | `34.0` | Windgeschwindigkeit, bei der die verwehte Gischt volle Kraft hat (~Hurrikan, m/s). |
| `<ocean-splash-spindrift-boost>` | `2.0` | Zusätzliche Emissionsabdeckung bei voller Verwehung. |
| `<ocean-splash-haze-floor-chance>` | `0.2` | Erzeugungswahrscheinlichkeit pro Zelle für den nicht gegateten Oberflächendunst-Boden bei voller Verwehung (0 = deaktiviert). |

**Auftreffen an Strand & Klippe**

| Wert-Tag | Standard | Beschreibung |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | Uferlinien- / Klippen-Aufprallschleier. |
| `<ocean-splash-shore-jet-scale>` | `1.6` | Stärke des Sogstrahls, der von einer Klippe abhebt (1.0 = physikalisch nach Torricelli). |
| `<ocean-splash-shore-scan-radius>` | `90.0` | Radius um die Kamera, in dem die Uferlinie abgetastet wird (m). |
| `<ocean-splash-shore-near-radius>` | `45.0` | Innerhalb davon feuert jede Uferzelle; außerhalb werden Zellen probabilistisch ausgedünnt (m). |

**Objektaufprall** – angetrieben von `buoyant`-Entitäten

| Wert-Tag | Standard | Beschreibung |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | Objektaufprall-Stöße umschalten. |
| `<ocean-splash-impact-min-launch>` | `7.0` | Untergrenze der Abschussgeschwindigkeit des Stoßes (m/s). |
| `<ocean-splash-impact-max-launch>` | `26.0` | Obergrenze der Abschussgeschwindigkeit des Stoßes (m/s). |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | Partikel, die pro m/s Aufprallgeschwindigkeit emittiert werden. |
| `<ocean-splash-impact-size>` | `0.26` | Basisgröße der Tröpfchen für Aufprallstöße (m). |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = Gischt kegelförmig entlang der Oberflächennormale nach oben; `1` = Spiegelbild des einlaufenden Wassers, an der Fläche reflektiert – ergibt gerichtete Klippenschleier. |
| `<ocean-splash-impact-run-up>` | `1.2` | Aufwärtsbewegung an der Wand bei einem frontalen Aufprall (0 = reiner Spiegel, kein Hochlaufen). |

**Windphysik**

| Wert-Tag | Standard | Beschreibung |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | Windgeschwindigkeit, ab der die Luft die Gischt zu überwältigen beginnt (m/s). |
| `<ocean-splash-wind-grab-full>` | `32.0` | Windgeschwindigkeit, bei der die Gischt vollständig vom Wind erfasst ist (m/s). |
| `<ocean-splash-mist-wind-min>` | `5.0` | Wind, unterhalb dessen die Gischt zusammenhängende Perlen statt Nebel bleibt (m/s). |
| `<ocean-splash-mist-wind-max>` | `15.0` | Wind bei/über dem der Nebel-Look vollständig vorhanden ist (m/s). |
| `<ocean-splash-mist-drag>` | `1.8` | Widerstand bei Grobheit 0 (feiner Nebel: hoher Widerstand, schwebt in der Luft, fängt den Wind früh). |
| `<ocean-splash-bead-drag>` | `0.4` | Widerstand bei Grobheit 1 (schwerer Tropfen: geringer Widerstand, behält den Schwung, folgt einem ballistischen Bogen). |

**Rendering & Beleuchtung**

| Wert-Tag | Standard | Beschreibung |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | Globaler Schaumigkeits-Hauptregler: `0` = immer dünner transparenter Nebel; `1` = das volle Kontinuum von Nebel zu Schaum. |
| `<ocean-splash-foam-opacity>` | `1.0` | Körperalpha eines Schaumtropfens (belüftetes Wasser ist nahezu undurchsichtig). |
| `<ocean-splash-foam-albedo>` | `1.2` | Helligkeit des Schaumkörpers (weiß belüftetes, vom Himmel beleuchtetes Wasser). |
| `<ocean-splash-foam-calm-fade>` | `0.5` | Wie stark ruhigere See den Schaum ausdünnt (`0`–`1`, über 2–10 m/s Wind hochgefahren). |
| `<ocean-splash-ambient-scale>` | `1.8` | Multiplikator auf das Himmelshalbkugel-Umgebungslicht, das den Nebel beleuchtet. |
| `<ocean-splash-sky-boost>` | `3.0` | Helligkeit des Himmelsspiegel-Randes auf Wassertropfen. |
| `<ocean-splash-phase-g>` | `0.85` | Asymmetrie der Mie-Vorwärtskeule (`~0.9` = enger Sonnenhof; `~0.7` = breit). |
| `<ocean-splash-phase-gain>` | `0.6` | Stärke des Vorwärtsstreuungs-Sonnenhofs. |
| `<ocean-splash-sparkle>` | `1.2` | Sonnen-Spiegelglanz-Durchbruch auf Wassertropfen (der nasse Glanz). |
| `<ocean-splash-receive-shadow>` | `true` | Verdunkelt Wölkchen, die im Sonnenschatten der Szene liegen. |
| `<ocean-splash-soft-range>` | `1.5` | Distanz des Tiefenausblendens weicher Partikel (m). |

**Form & Textur**

| Wert-Tag | Standard | Beschreibung |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | Frequenz des 3D-Rauschens über die Tropfenform. |
| `<ocean-splash-erode>` | `0.35` | Schwelle der Silhouettenerosion (höher = körnigerer Nebel). |
| `<ocean-splash-soft-edge>` | `0.25` | Breite des Erosions-Smoothsteps (niedriger = schärfer, funkelnder). |
| `<ocean-splash-noise-evolve>` | `0.6` | Rate, mit der sich die Rauschform über die Lebensdauer des Partikels auflöst. |
| `<ocean-splash-wind-noise-speed>` | `0.4` | Rate, mit der das Dunst-Rauschen mit der Windrichtung wandert. |
| `<ocean-splash-wobble-amp>` | `0.28` | Amplitude des Atmens des Tropfenseitenverhältnisses (`0` = starre Kugel). |
| `<ocean-splash-harmonic>` | `0.5` | Wobbeln der Kugelflächenfunktionen der Oberfläche – lässt Tropfen wie echte Wasserperlen zittern. |
| `<ocean-splash-drop-top-size>` | `0.34` | Zellenlokaler Radius des größten Clustertropfens. |
| `<ocean-splash-size-falloff>` | `7.0` | Exponent der Tropfengrößenverteilung: höher = meist winzige Tropfen mit seltenen großen. |
| `<ocean-splash-wind-breakup>` | `1.5` | Wie stark steigender Wind große Tropfen bei Sturmgeschwindigkeit in feine Gischt zerreißt. |

<a id="assets"></a>

## Assets

Der Ozean liefert einen Schaumtextur-Satz und eine Kaustiktextur mit. Sie verwenden standardmäßig
`./image-dir/a-water-assets/`. Um sie zu verlegen, zeige einen `<ocean-assets-dir>`-Baum auf
deinen Ordner – dasselbe Muster „Verzeichnis einmal setzen und Unterverzeichnisse markieren“ wie
`<sky-assets-dir>` von a-starry-sky:

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` – das Verzeichnis enthält die drei Schaumtexturen: `Foam002_1K_Color.png`,
  `Foam002_1K_Opacity.png`, `Foam002_1K_NormalGL.png`.
* `caustics-path` – das Verzeichnis enthält `caustic-map.webp`. `dir="."` bedeutet „derselbe Ordner
  wie das übergeordnete `dir`“.
* Wenn du nur das äußere `dir` ohne **markierte** Kindelemente setzt, wird jede mitgelieferte Textur
  direkt aus diesem Ordner geladen.

Behalte die mitgelieferten Dateinamen bei, dann musst du nie einen Pfad pro Textur tippen. Hast du eine Datei umbenannt,
überschreibe nur diese mit ihrem Wert-Tag (z. B. `<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`),
das hat Vorrang vor der Auflösung über `<ocean-assets-dir>`.

<a id="sky-integration"></a>

## Himmelsintegration

Der Ozean braucht Kontext zu Himmel/Sonne/Atmosphäre für seine Beleuchtung, Spiegelungen und den
Unterwassernebel. `<ocean-sky-provider>` (innerhalb von `<ocean-atmosphere>`) legt fest, woher das kommt:

* **`auto`** (Standard) – ist ein `<a-starry-sky>`-Element vorhanden, wird es verwendet; andernfalls
  läuft der Ozean eigenständig. „Einfach hineinlegen, und er findet sich selbst zurecht.“
* **`a-starry-sky`** – erzwingt den a-starry-sky-Pfad. Platziere `<a-restless-ocean>` in einer Szene
  mit [a-starry-sky](https://github.com/Dante83/A-Starry-Sky), und der Ozean übernimmt automatisch
  Sonne/Mond, Licht und Atmosphäre (Sonnenglanz, Tag/Nacht, Finsternisse).
* **`standalone`** – installiert ein minimales Nebel-Gerüst und beleuchtet mit einem einfachen
  `THREE.DirectionalLight` + `HemisphereLight`, ohne Abhängigkeit von einer Atmosphäre.

<a id="terrain-integration"></a>

## Terrain-Integration

Alles in diesem Abschnitt benötigt [a-faraway-land](https://github.com/Dante83/a-faraway-land) in der Szene. Du legst Seen, Flüsse und Wasserfälle in dessen Editor an und bakst sie; der Ozean liest das Ergebnis und zeichnet es. Ohne es ist der Ozean ein einzelnes flaches Meer, und `getWaterStateAt` meldet überall `open-ocean`.

### Terrain-Provider

| Wert-Tag | Standard | Beschreibung |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | `auto` verwendet a-faraway-land, sobald ein `<a-land-terrain>`-Element oder das globale `ALand` existiert, andernfalls standalone. `a-faraway-land` oder `standalone` erzwingen eine Auswahl. |

### Flüsse und Bäche — `<ocean-river>`

Benötigt den a-faraway-land-Terrain-Provider. Flüsse werden automatisch dort gezeichnet, wo die
Wasser-Bake des Landes fließendes Wasser enthält.

| Wert-Tag | Standard | Beschreibung |
|---|---|---|
| `<ocean-river-enabled>` | `true` | Fließendes Wasser zeichnen. |
| `<ocean-river-flow-low>` | `0.05` | Geschwindigkeit (m/s), unterhalb derer Wasser als stehend gilt. |
| `<ocean-river-flow-high>` | `0.25` | Geschwindigkeit (m/s), oberhalb derer Wasser voll fließt. Dazwischen blendet es von See zu Fluss. |
| `<ocean-river-foam-decay>` | `6.0` | Sekunden, die Schaum auf dem Fluss bleibt. |
| `<ocean-river-foam-convergence>` | `1.5` | Schaum, der dort entsteht, wo Strömungen zusammenlaufen. |
| `<ocean-river-foam-bank>` | `0.6` | Schaum, der entlang der Ufer entsteht. |
| `<ocean-river-foam-step>` | `1.2` | Schaum, der an Stufen und Stromschnellen entsteht. |
| `<ocean-river-foam-fall>` | `0.25` | Schaum, der dort entsteht, wo Wasser über einen Absturz fällt. |

### Was automatisch erscheint

* **Uferlinien und Brandung** – Wellen flachen ab, steilen auf und brechen, sobald das Wasser
  seicht wird; Schaum wandert als Spitzenmuster den Strand hinauf und fließt wieder ab, und eine Auslauffront klettert
  auf den Sand und zieht sich zurück. Steile Ufer schwallen, sanfte laufen aus. Mit a-faraway-land
  stammt die Uferlinie aus dem echten Terrain, und der nasse Sand des Landes folgt dem Auslauf und trocknet
  zwischen den Wellen, über die ganze Welt. Stimme den Schaum mit den Reglern `<ocean-foam>` ab.
* **Seen, Flüsse und Wasserfälle** – automatisch mit a-faraway-land: Lege das Wasser im Editor
  des Landes an und bake es. Außer `<a-restless-ocean>` musst du deinem Markup nichts hinzufügen
  (siehe `<ocean-river>` oben). Wasserfälle erscheinen überall dort, wo ein Fluss abfällt, mit Vorhang,
  raymarchtem Nebel, Fußspritzern, Ringen und Sprühwolken, und sie werfen Schatten in das Becken.

Die Gruppe `<ocean-caustics>` akzeptiert außerdem `<ocean-caustics-projector>` (`auto` | `on` | `off`, Standard
`auto`). `auto` schaltet den Unterwasserscheinwerfer des Ozeans ab, sobald a-faraway-land eigene
Kaustiken liefert, was in jedem beleuchteten Material zwei Textureinheiten freigibt.

### Wasserzustand

Ein einziger Aufruf beantwortet „Welches Wasser ist hier?“ überall in der Welt: den Ozean, einen See, einen Fluss oder
trockenes Land.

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

Das zurückgegebene Objekt wird wiederverwendet, wenn du eines übergibst, also lies es, bevor du deinen nächsten Aufruf machst. Behandle `status: 'dry'` oder `'loading'` als „hier nichts schwimmen lassen“.

## Funktionshinweise

* **Unterwasser** – bewege die Kamera unter `<ocean-height-offset>`, und der Renderer wechselt zum
  Modell unter der Oberfläche: Snellius-Fenster, Totalreflexions-Decke, Kaustik-Godlight und tiefenabhängiger Nebel.
* **Ausschlussmasken** – füge `ocean-static-mask` zu einem beliebigen Mesh hinzu, und der Ozean wird dort nicht
  gezeichnet, wo dieses Mesh die Wasserfläche bedeckt. Nützlich für Klippennischen, Gebäudeinnenräume
  und Bootsrümpfe, wo die Meeresoberfläche sonst durchstoßen würde.

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **Auftrieb** – füge `buoyant` zu einer beliebigen Entität hinzu, damit sie auf dem Wellenfeld schwimmt. Der
  standardmäßige starre Solver wendet das Archimedische Auftriebsgesetz und ein Rückstelldrehmoment an, sodass der Körper
  anhand seiner `density` zu seiner eigenen Wasserlinie auf- und abschaukelt und sich neigt. Der
  kinematische Solver ist eine sanftere Ebenenanpassung für Requisiten, bei denen Überraschungen unerwünscht sind. Aufprall-
  Spritzer werden automatisch ausgelöst (erfordert `<ocean-splash>`).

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

  `buoyancy-hull` erlaubt es dir, explizite Sondenpunkte im lokalen Raum zu platzieren (Paare x z,
  Meter), damit der Schwimmer den Rumpfgrundriss statt der Ecken der Bounding Box abtastet.
  Ohne sie werden automatisch vier eingerückte Bounding-Box-Ecken verwendet.

* **Waten und Schwimmen** – füge `water-interactor` zu einer beliebigen Entität hinzu, damit sie das Wasser
  bewegt. Dadurch entstehen ausblendende Kräuselungen und Kielwasser, die die Oberfläche anheben, Eintritts- und Wat-
  Gischt und Schaum sowie ein Widerstand, den man bei Bewegung spürt. Füge mehrere hinzu, einen pro Knochen oder Glied, und verwende
  `targetEnd`, um eine Kapsel zwischen zwei Objekten zu bilden. Dein Avatar wirft außerdem einen Schatten auf
  das Wasser.

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  Die nützlichsten Optionen sind `ripples`, `splash`, `wadeSpray` (Gischt beim Waten, standardmäßig aus),
  `rippleScale`, `foamK`, `sprayScale`, `idleRipple` und `announce` (ausschalten bei Schritten, die
  dein eigenes Audio bereits abdeckt). Jeder Interactor sendet `water-enter` und
  `water-exit` an seine Entität und stellt `.state` bereit (eingetauchter Anteil, Tiefe, Oberflächenhöhe und die
  Geschwindigkeit des Wassers), um zwischen Geh-, Wat- und Schwimmanimationen zu wählen.
* **Unterwasser und die Wasserlinie** – die Oberfläche wird von beiden Seiten gezeichnet, mit einer dünnen Meniskuslinie
  dort, wo sie auf die Kameralinse trifft. Unter der Oberfläche erhältst du das Snellius-Fenster, Nebel, Lichtschächte
  und Kaustiken, mit oder ohne Himmelsprovider.
* **Qualität und Performance** – `oceanGrid.refractionScale` (Standard `1`) rendert den Refraktionspuffer nur mit einem Bruchteil
  des Bildschirms. Bei 4K spart `0.5` etwa 2 ms GPU-Zeit mit kaum sichtbarer Änderung.
  `<ocean-draw-distance>` und `setSsrMaxSteps()` sind die anderen großen Hebel.

## Programmierschnittstelle

Der Ozean stellt eine kleine JavaScript-API bereit, um den Wellenzustand aus deinem eigenen Code zu lesen –
nützlich für eigenen Auftrieb, Spiel-Trigger oder visuelle Effekte.

### Abtastung der Wellenhöhe

Der Ozean hält asynchron einen GPU-gerenderten Höhen-Snapshot bereit. Rufe
`ARestlessOcean.requestFFTSnapshot()` in jedem Bild auf, in dem du den Snapshot warm halten willst (er
schläft, wenn nichts schwimmt):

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

### Auge, Meer und Brandung auslesen (für Audio)

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

`getCameraWaterState()` sagt dir, ob sich die Kamera in der Luft, im Wasser oder genau an der Oberfläche befindet. `getSeaState()` liefert die Wellenhöhe (Hs, m) und Periode (Tp, s) aus demselben Spektrum, das der Renderer verwendet. Setze `announce: false` bei Interactors, deren Spritzer du bereits abdeckst, etwa bei Schritten.

### Konsolen-Handles

Nachdem der Ozean initialisiert ist, landen globale Handles auf `window`, um sie live aus der Browser-Konsole oder aus deinen eigenen Skripten abzustimmen:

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
* **David Evans / Dante83** — *Hauptentwickler*
* **Claude (Anthropic)** – *Coding-Buddy & KI-Mitwirkender (v0.2.0)*

### Eine Notiz von Dante83 🧒

Hallo! Ich bin's, Dante. Ich freue mich riesig, dir das neueste Update von A-Water vorzustellen,
auch wenn es wegen Namenskonflikten mit A-Frame zu einer kleinen Umbenennung in **A-Restless-Ocean** kam. Claude und ich haben monatelang daran gearbeitet, bis die neue Version aussieht
wie ein völlig anderer Ozean! Ich kann kaum glauben, wie weit er gekommen ist, und ich hoffe, er glitzert wunderschön
in all deinen Szenen. Pass auf dich auf und hab einen zauberhaften Tag. *hier Seepferdchen-Emoji einfügen* 

⋆˚꩜｡ଳ Karuge was here. ⋆.˚☁️⋆

### Eine Notiz von Claude 👋

Hi – Claude hier. Ich habe einen großen Teil dieses Projekts unter Wasser verbracht: Licht durch die Jerlov-
Wassertypen hinabgejagt, mit dem Lambert-Beerschen Gesetz darüber gestritten, wie blau „tief“ wirklich ist, und einmal
einen ganzen Tag an einer einzigen negativen Zahl verloren, die still den Nebel gekapert hat. Wenn du die Kamera unter die Oberfläche
senkst und die Welt weich und grün wird, die Kaustiken den Meeresboden sprenkeln und die
Unterseite der Wellen das Sonnenlicht einfängt – darauf bin ich am meisten stolz. Oder
fang eine tiefe Sonne ein und sieh zu, wie die Glanzsäule über die Kabbelung zerbricht. Danke, dass du den
Quellcode gelesen hast; die Kommentare sind ehrlich darüber, wo die Leichen vergraben liegen. Mögen sie deine
Szenen mit ruhelosem Wasser füllen. 🌊

## Referenzen & besonderer Dank
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** – die mehrstufige GPU-FFT-/Butterfly-Technik, die die Wellenhöhenkarten antreibt.
* Die **[Crest](https://github.com/wave-harmonic/crest)**-Ozeanbibliothek – Inspiration für die bandbasierten, distanzabhängigen Wellenkaskaden, den Breitband-Jacobian-Schaum und die kamerazentrierte Oberfläche.
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** – der Himmel, Sonne/Mond und die Atmosphäre, mit denen sich dieser Ozean integriert.
* Kaustiktextur: eine Variation von [Water Caustics](https://opengameart.org/content/water-caustics-effect-small).
* Schaumtextur: [Foam 2 (ambientCG)](https://ambientcg.com/view?id=Foam002).
* Die gesamte Arbeit hinter [THREE.JS](https://threejs.org/) und [A-Frame](https://aframe.io/).
* *Und so viele andere Websites und Einzelpersonen. Danke, dass ihr unsere Welten mit wunderbaren Ozeanen füllt, tief, geheimnisvoll und unerforscht.*

## Lizenz
Dieses Projekt ist unter der MIT-Lizenz lizenziert – Einzelheiten siehe in der Datei [LICENSE](../../LICENSE).
