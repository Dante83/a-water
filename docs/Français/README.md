[🇬🇧 English](../../README.md) · [🌍 Français ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean (anciennement *a-water*) est un **océan procédural** prêt à l'emploi pour le
[framework Web A-Frame](https://aframe.io/). Une seule balise `<a-restless-ocean>` vous donne
un champ de vagues FFT couvrant tout l'horizon, avec une couleur d'eau physiquement fondée,
des reflets, de l'auto-ombrage, de l'écume, des caustiques, des éclaboussures et embruns, ainsi
qu'un rendu sous-marin complet — et il s'intègre à [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)
pour un ciel, un soleil et une atmosphère assortis, ou fonctionne en autonome.

> **Attention :** il s'agit d'un moteur de rendu temps réel très exigeant — il requiert un GPU de bureau
> raisonnablement puissant. Il n'est pas conçu pour les téléphones mobiles.

**Configuration GPU requise :** l'océan a besoin de 16 unités de texture (`MAX_TEXTURE_IMAGE_UNITS`), le nombre que WebGL2 garantit et le maximum qu'offrent les navigateurs sous Windows. [a-faraway-land](https://github.com/Dante83/a-faraway-land) en demande toujours 32 : dans une scène qui l'utilise, certaines parties ne s'afficheront pas sur un appareil à 16 unités. Vous pouvez vérifier la vôtre sur [webglreport.com](https://webglreport.com/?v=2), sous « Max Texture Image Units ».

## Travailler avec d'autres bibliothèques

L'océan fonctionne parfaitement seul. Placez-le à côté d'une bibliothèque sœur : il la détecte
et active les fonctionnalités correspondantes, sans aucun câblage supplémentaire.

| Si la scène contient | L'océan s'active automatiquement… |
| --- | --- |
| rien d'autre | fonctionne en autonome : un plan d'eau plat à `<ocean-height-offset>`, éclairage par votre `DirectionalLight` + `HemisphereLight`, effets de rivage à partir des maillages de terrain qu'il peut voir. |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | reprend le soleil, la lune, l'atmosphère et le brouillard du ciel. Les nuages du ciel projettent leur ombre sur la mer, le fond marin et les cascades, et apparaissent dans les reflets. Voir [Intégration du ciel](#sky-integration). |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land) (a-faraway-land) | lit la carte d'eau du terrain et dessine les **lacs** à leur niveau défini, les **rivières et ruisseaux** avec courant et écume, les **cascades** avec brume et éclaboussures au pied, et les **embouchures** qui alimentent des panaches dans la mer. Il façonne aussi le **ressac** sur le littoral réel, donne au terrain du **sable mouillé** qui suit chaque vague, et transmet les caustiques au terrain. Voir [Intégration du terrain](#terrain-integration). |

Les deux fournisseurs sont réglés sur `auto` par défaut : vous n'avez à définir `<ocean-sky-provider>` ou
`<ocean-terrain-provider>` que pour forcer un choix.

<a id="prerequisites"></a>

## Prérequis

Conçu pour [A-Frame](https://aframe.io/) **1.8.0+** et un navigateur compatible WebGL2.

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) est fortement recommandé.** Ce n'est pas
une condition obligatoire — l'océan détecte son absence et fonctionne en autonome — mais l'eau
reflète et s'éclaire grâce au ciel, et c'est a-starry-sky qui lui permet d'être à son meilleur : il fournit
le soleil et la lune, l'éclairage et l'atmosphère, et débloque le reflet du soleil, le jour et la nuit, les éclipses et le
brouillard sous-marin assorti. Voir [Intégration du ciel](#sky-integration).

## Installation

Copiez `dist/a-restless-ocean.v0.3.2.min.js` dans votre projet, et copiez le contenu du dossier
`assets/` dans `image-dir/a-water-assets/`. Il s'agit des textures d'écume et de la carte de caustiques : elles doivent
être accessibles à `./image-dir/a-water-assets/` par rapport à votre fichier HTML, ou vous pouvez
indiquer un autre emplacement avec `<ocean-assets-dir>` (voir [Ressources](#assets)).

Compilation depuis les sources : la version se trouve dans `src/python/version.txt` (simplement `0.3.1`). Modifiez-le puis exécutez `python3 src/python/make-combined.py`. Cela génère les `.js`/`.min.js` versionnés, écrase les copies stables `.master.js`/`.master.min.js`, et supprime les fichiers de la version précédente dans `dist/`.

**Autonome (sans ciel) :**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.2.min.js"></script>
```

**Avec [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — fortement recommandé ;
voir [Prérequis](#prerequisites). Chargez-le avant l'océan, puis reliez-les :

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-starry-sky.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.2.min.js"></script>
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

`<a-scene light="defaultLightsEnabled: false">` laisse a-starry-sky gérer toutes les lumières.
Le `<ocean-sky-provider>` de l'océan est réglé sur `auto` par défaut, donc aucun câblage supplémentaire n'est nécessaire : il
trouve l'élément `<a-starry-sky>` au démarrage.

## Démarrage rapide

Ajoutez `<a-restless-ocean>` à votre scène et assurez-vous qu'il existe une caméra — l'océan
suit la caméra principale de la scène afin de toujours entourer le spectateur :

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

Cela suffit pour obtenir un océan animé et infini. Tout ce qui suit est un réglage facultatif.

## Galerie — voir le résultat

Le plus simple pour se faire une idée de l'océan est de le regarder bouger. Chaque ambiance ci-dessous possède une
**démo en direct — cliquez pour y accéder et survolez-la**, puis copiez son extrait comme point de départ. Associez chacune à vos propres ressources d'île/de scène
et à un `<a-starry-sky>` pour le ciel.

| # | Ambiance | Met en valeur | Démo |
|---|---|---|---|
| 1 | Lagon tropical | shallows cristallins + caustiques | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | Océan bleu ouvert | couleur de l'eau profonde | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | Tempête en mer du Nord | moutons et embruns | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | Aube lisse | reflets miroir | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | Hauts-fonds des Caraïbes | caustiques marquées + écume | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | Crépuscule arctique | longues ombres de soleil bas | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | Or du couchant | colonne de reflet du soleil | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | Port trouble | turbidité côtière | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | Récif sous-marin | vue sous la surface | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | Coup de vent à moutons | embruns maximum | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | Calme au clair de lune | reflet nocturne | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | Après-midi assez calme | brise légère, îles à explorer | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

La [liste complète des démos](https://code-panda.com/examples/a-restless-ocean/) propose aussi les autres ambiances sur les Checkerboard Islands.

### 1. Lagon tropical
Shallows turquoise, clairs et calmes, avec des caustiques éclatantes. — [démo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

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

### 2. Océan bleu ouvert
Bleu profond avec une houle moyenne et régulière. — [démo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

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

### 3. Tempête en mer du Nord
Gris, balayé par le vent, avec de lourds moutons et des embruns. — [démo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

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

### 4. Aube lisse
Presque immobile, plat comme un miroir, avec des reflets nets. — [démo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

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

### 5. Hauts-fonds des Caraïbes
Turquoise éclatant avec des caustiques marquées et une écume de rivage. — [démo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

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

### 6. Crépuscule arctique
Eau froide et sombre sous un soleil bas, avec de longues ombres. — [démo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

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

### 7. Or du couchant
Conçu pour mettre en valeur la colonne de reflet du soleil. — [démo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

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

### 8. Port trouble
Eau côtière verte avec une faible visibilité sous l'eau. — [démo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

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

### 9. Récif sous-marin
Placez la caméra sous la surface pour la vue du plafond et des caustiques. — [démo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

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

### 10. Coup de vent à moutons
Embruns maximum, avec des paquets d'écume arrachés à la surface. — [démo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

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

### 11. Calme au clair de lune
Eau calme de nuit (à associer à un `<a-starry-sky>` nocturne). — [démo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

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

### 12. Après-midi assez calme
Une brise légère sur les Checkerboard Islands par un après-midi d’été. À pied ou en volant, avec le son (téléchargement volumineux) — [démo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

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

## Configuration

Tout se règle avec des éléments enfants groupés, à la manière de a-starry-sky : un élément `<ocean-…>`
par réglage, sa valeur étant gardée comme contenu textuel de cet élément, regroupé sous le
parent `<ocean-water>` / `<ocean-foam>` / … concerné :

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

> **Forme compacte par attributs** — les mêmes réglages acceptent la syntaxe d'attributs `<ocean-water type="5" chop="1.0">`
> sur l'élément de groupe, ou une chaîne d'attribut `ocean-state` à plat sur
> l'élément `<a-restless-ocean>` lui-même :
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> Les clés à plat utilisent des tirets bas et correspondent aux noms des balises `<ocean-…>` de valeur (par ex.
> `draw_distance`, `wave_scale_multiple`, `fresnel_distance_roughness`).
> La forme à balises enfants décrite ci-dessus est celle documentée ici.

### `<ocean-water>` — champ de vagues et masse d'eau

| Balise de valeur | Défaut | Description |
|---|---|---|
| `<ocean-water-type>` | `0` | Préréglage de type d'eau de Jerlov. `0` = personnalisé (utilisez `<ocean-water-absorption>`/`-scattering>`) ; `1`–`4` haute mer (claire→plus bleue), `5`–`7` côtière (plus verte→plus trouble). |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | Absorption par canal (m⁻¹), utilisée pour le type `0`. Une extinction forte dans le rouge rend l'eau profonde bleue. Utilisez un triplet séparé par des espaces, ou regroupez les canaux : `<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>`. |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | Diffusion par canal (m⁻¹), utilisée pour le type `0`. La même forme groupée est disponible avec les sous-balises `-r`, `-g`, `-b`. |
| `<ocean-chop>` | `1.0` | Accentuation horizontale des vagues (agitation de type Gerstner). |
| `<ocean-wind>` | `8 5` | Vecteur de vent (x z). L'intensité détermine la taille des vagues ; la direction oriente la houle. Utilisez une paire séparée par des espaces, ou regroupez les axes : `<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>`. |
| `<ocean-height-offset>` | `0` | Y du monde du plan d'eau au repos (m). |
| `<ocean-jonswap-gamma>` | `3.3` | Renforcement du pic JONSWAP (netteté de la mer). |
| `<ocean-jonswap-fetch>` | `100000` | Fetch JONSWAP (m) — à quel point la mer est développée. |
| `<ocean-directional-turbulence>` | `0.145` | Dispersion transversale au vent. `0` = vagues alignées en stries, `1` = agitation isotrope. |
| `<ocean-draw-distance>` | `10000` | Tuiles de vagues les plus éloignées de la caméra (m). Le levier de performance le plus simple. |
| `<ocean-patch-size>` | `8` | Taille de la tuile de base du clipmap (m) ; règle la densité du maillage proche de la caméra (espacement des sommets = taille/32). 8 m correspond à la cascade de vagues la plus fine ; une valeur plus grande aplatit la surface proche. |
| `<ocean-patch-data-size>` | `512` | Résolution de la texture FFT. |
| `<ocean-wave-scale-multiple>` | `1.5` | Multiplicateur global de la hauteur des vagues. |

> **Choisir `ocean-patch-size`.** L'espacement des sommets près de la caméra vaut `ocean-patch-size / 32`, et le
> champ de vagues est construit à partir de six cascades FFT fixes dont les plus courtes longueurs d'onde sont de 0,5, 2, 8,
> 32, 128, 512 m. Une valeur résout une cascade lorsque son espacement atteint la moitié de cette longueur d'onde,
> donc les valeurs « propres » progressent par ×4 — chacune échange une cascade de détail en gros plan contre environ ~4×
> plus de surface par anneau (moins coûteux, moins d'anneaux) :
>
> | `ocean-patch-size` | Espacement des sommets proches | Vagues les plus fines résolues | Rendu / coût |
> |---|---|---|---|
> | `8` (défaut) | 0,25 m | les six cascades (chop de 0,5 m) | le plus net ; le plus d'anneaux/appels de dessin |
> | `32` | 1,0 m | jusqu'à ~2 m | supprime le chop le plus fin ; ~4× moins coûteux, zone nette plus grande |
> | `128` | 4,0 m | jusqu'à ~8 m | surface proche calme et lisse ; le moins coûteux |
>
> En dessous de `8`, on ne fait que sur-échantillonner un champ à bande limitée — sans détail supplémentaire, plus d'anneaux, plus lent — donc
> 8 est le plancher pratique. Les valeurs intermédiaires (par ex. `16`) fonctionnent bien ; elles résolvent simplement à moitié une
> cascade au lieu de tomber sur une limite.

### `<ocean-foam>`

| Balise de valeur | Défaut | Description |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | Interrupteur général de l'écume. |
| `<ocean-foam-start>` | `0.10` | Seuil de repli de la vague à partir duquel l'écume apparaît (plus bas = plus d'écume). |
| `<ocean-foam-camera-height>` | `100` | Hauteur de la caméra orthographique d'écume/d'exclusion (m). **Montez-la au-dessus de votre île la plus haute** sinon le sommet sera coupé. |

Les textures d'écume (`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`) sont incluses ;
indiquez un autre emplacement pour tout le dossier avec [`<ocean-assets-dir>`](#assets) plutôt que
de définir chaque chemin.

### `<ocean-caustics>`

| Balise de valeur | Défaut | Description |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | Interrupteur de la lumière caustique sous-marine. |
| `<ocean-caustics-strength>` | `1.0` | Multiplicateur d'intensité des caustiques. |

La texture de projection des caustiques (`<ocean-caustics-map>`) est incluse ; déplacez-la avec
[`<ocean-assets-dir>`](#assets).

### `<ocean-reflection>`

| Balise de valeur | Défaut | Description |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | Intensité du reflet du ciel. `1.0` = ciel HDR complet. |
| `<ocean-reflection-distance-falloff>` | `0.0` | Réduction supplémentaire du reflet vers l'horizon (simule la rugosité statistique). |
| `<ocean-fresnel-distance-roughness>` | `0.85` | Atténuation de Fresnel en incidence rasante. `0` = aucune ; `~0.85` ≈ horizon des photos d'océan. |

### `<ocean-atmosphere>`

| Balise de valeur | Défaut | Description |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | Brume de distance / diffusion atmosphérique sur l'eau. |
| `<ocean-atmosphere-distance-scale>` | `1.0` | Met à l'échelle la vitesse d'accumulation de la brume de distance. |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` — voir [Intégration du ciel](#sky-integration). |

### `<ocean-shadow>`

| Balise de valeur | Défaut | Description |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | Biais additif lors de l'échantillonnage de l'ombre du soleil de la scène sur l'eau. Ajustez-le si vous voyez une bande d'ombre à soleil rasant. |

### `<ocean-splash>` — embruns et brume

Chaque réglage peut être défini comme balise de valeur `<ocean-splash-…>` — nom de propriété en camelCase vers
`ocean-splash-kebab-case` (par ex. `crestSpawnChance` → `<ocean-splash-crest-spawn-chance>`).
Tous restent modifiables en direct à l'exécution via `window.oceanSplash`.

**Cœur**

| Balise de valeur | Défaut | Description |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | Interrupteur général des embruns. |
| `<ocean-splash-capacity>` | `24000` | Taille du pool de particules — plafond de mémoire et de densité. |
| `<ocean-splash-max-emit-distance>` | `160` | N'émet pas d'embruns au-delà de cette distance de la caméra (m). |
| `<ocean-splash-size-scale>` | `10.0` | Multiplicateur global de la taille des bouffées d'embruns. |
| `<ocean-splash-opacity>` | `0.1` | Opacité finale de la fine brume (les grosses gouttes utilisent `opacity-coarse`). |

**Brume de crête** — embruns arrachés aux sommets des vagues qui déferlent

| Balise de valeur | Défaut | Description |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | Active la brume de crête. |
| `<ocean-splash-crest-min-height>` | `0.0` | Hauteur minimale au-dessus du niveau moyen de la mer pour projeter des embruns (m). Montez vers Hs/2 pour ne garder que les plus grandes crêtes. |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | Probabilité d'apparition par cellule candidate à chaque image. |
| `<ocean-splash-crest-cluster-count>` | `30` | Particules par cellule de crête qualifiée. |
| `<ocean-splash-crest-size>` | `0.26` | Rayon de base des gouttelettes à la crête (m). |
| `<ocean-splash-crest-lifetime>` | `0.6` | Durée de vie de la brume de crête avant qu'elle ne s'estompe (s). |
| `<ocean-splash-crest-up-speed>` | `1.6` | Plancher de vitesse de lancement vers le haut, additif (m/s). |

**Embruns arrachés / brume de surface en tempête**

| Balise de valeur | Défaut | Description |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | Vitesse du vent à partir de laquelle l'air commence à arracher la brume à toute la surface (m/s). |
| `<ocean-splash-spindrift-full>` | `34.0` | Vitesse du vent à laquelle les embruns arrachés sont à pleine force (~ouragan, m/s). |
| `<ocean-splash-spindrift-boost>` | `2.0` | Couverture d'émission supplémentaire à pleine puissance d'arrachement. |
| `<ocean-splash-haze-floor-chance>` | `0.2` | Probabilité d'apparition par cellule pour le plancher de brume de surface, non filtré, à pleine puissance d'arrachement (0 = désactivé). |

**Impact sur la côte et les falaises**

| Balise de valeur | Défaut | Description |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | Nappes d'impact sur le littoral / les falaises. |
| `<ocean-splash-shore-jet-scale>` | `1.6` | Force du jet de surge qui quitte une falaise (1.0 = Torricelli physique). |
| `<ocean-splash-shore-scan-radius>` | `90.0` | Rayon autour de la caméra pour scruter le littoral (m). |
| `<ocean-splash-shore-near-radius>` | `45.0` | Dans ce rayon, chaque cellule du littoral se déclenche ; au-delà, les cellules sont éclaircies de façon probabiliste (m). |

**Impacts d'objets** — pilotés par les entités `buoyant`

| Balise de valeur | Défaut | Description |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | Active les bouffées d'impact d'objets. |
| `<ocean-splash-impact-min-launch>` | `7.0` | Plancher de la vitesse de lancement de la bouffée (m/s). |
| `<ocean-splash-impact-max-launch>` | `26.0` | Plafond de la vitesse de lancement de la bouffée (m/s). |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | Particules émises par m/s de vitesse d'impact. |
| `<ocean-splash-impact-size>` | `0.26` | Taille de base des gouttelettes des bouffées d'impact (m). |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = embruns en cône selon la normale de surface ; `1` = reflet de l'eau incidente sur la face — donne des nappes directionnelles sur les falaises. |
| `<ocean-splash-impact-run-up>` | `1.2` | Remontée verticale le long du mur lors d'un choc frontal (0 = pur miroir, aucune remontée). |

**Physique du vent**

| Balise de valeur | Défaut | Description |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | Vitesse du vent à partir de laquelle l'air commence à dominer les embruns (m/s). |
| `<ocean-splash-wind-grab-full>` | `32.0` | Vitesse du vent à laquelle les embruns sont entièrement capturés par le vent (m/s). |
| `<ocean-splash-mist-wind-min>` | `5.0` | Vent en dessous duquel les embruns restent des perles cohérentes plutôt que de la brume (m/s). |
| `<ocean-splash-mist-wind-max>` | `15.0` | Vent à partir duquel l'aspect brume est pleinement présent (m/s). |
| `<ocean-splash-mist-drag>` | `1.8` | Traînée à une granularité de 0 (brume fine : forte traînée, reste suspendue dans l'air, capte tôt le vent). |
| `<ocean-splash-bead-drag>` | `0.4` | Traînée à une granularité de 1 (grosse gouttelette : faible traînée, conserve son élan, suit un arc balistique). |

**Rendu et éclairage**

| Balise de valeur | Défaut | Description |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | Maître global de la mousse : `0` = toujours une fine brume translucide ; `1` = continuum complet brume-à-écume. |
| `<ocean-splash-foam-opacity>` | `1.0` | Opacité du corps d'une perle d'écume (l'eau aérée est presque opaque). |
| `<ocean-splash-foam-albedo>` | `1.2` | Luminosité du corps de l'écume (eau blanche aérée éclairée par le ciel). |
| `<ocean-splash-foam-calm-fade>` | `0.5` | Degré d'atténuation de l'écume par des mers plus calmes (`0`–`1`, progressif sur un vent de 2–10 m/s). |
| `<ocean-splash-ambient-scale>` | `1.8` | Multiplicateur de l'ambiance hémisphérique du ciel qui éclaire la brume. |
| `<ocean-splash-sky-boost>` | `3.0` | Luminosité du liseré de reflet du ciel sur les gouttes d'eau. |
| `<ocean-splash-phase-g>` | `0.85` | Asymétrie du lobe avant de Mie (`~0.9` = halo solaire serré ; `~0.7` = large). |
| `<ocean-splash-phase-gain>` | `0.6` | Intensité du halo solaire par diffusion avant. |
| `<ocean-splash-sparkle>` | `1.2` | Puissance du reflet spéculaire du soleil sur les gouttes d'eau (le scintillement humide). |
| `<ocean-splash-receive-shadow>` | `true` | Assombrit les bouffées situées dans l'ombre du soleil de la scène. |
| `<ocean-splash-soft-range>` | `1.5` | Distance de fondu de profondeur des particules douces (m). |

**Forme et texture**

| Balise de valeur | Défaut | Description |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | Fréquence du bruit 3D sur la forme de la gouttelette. |
| `<ocean-splash-erode>` | `0.35` | Seuil d'érosion de la silhouette (plus haut = brume plus granuleuse). |
| `<ocean-splash-soft-edge>` | `0.25` | Largeur du smoothstep d'érosion (plus bas = plus net, plus scintillant). |
| `<ocean-splash-noise-evolve>` | `0.6` | Vitesse à laquelle la forme de bruit se dissout au cours de la vie de la particule. |
| `<ocean-splash-wind-noise-speed>` | `0.4` | Vitesse à laquelle le bruit de la brume défile avec la direction du vent. |
| `<ocean-splash-wobble-amp>` | `0.28` | Amplitude de respiration du rapport d'aspect de la gouttelette (`0` = sphère rigide). |
| `<ocean-splash-harmonic>` | `0.5` | Ondulation de surface par harmoniques sphériques — fait trembler les gouttes comme de vraies perles d'eau. |
| `<ocean-splash-drop-top-size>` | `0.34` | Rayon local à la cellule de la plus grosse goutte du groupe. |
| `<ocean-splash-size-falloff>` | `7.0` | Exposant de la distribution des tailles de gouttes : plus haut = surtout de minuscules gouttes avec de rares grosses. |
| `<ocean-splash-wind-breakup>` | `1.5` | Intensité avec laquelle un vent croissant déchire les grosses gouttes en fines embruns aux vitesses de tempête. |

<a id="assets"></a>

## Ressources

L'océan embarque un jeu de textures d'écume et une texture de caustiques. Elles pointent par défaut vers
`./image-dir/a-water-assets/`. Pour les déplacer, pointez une arborescence `<ocean-assets-dir>` vers
votre dossier — le même schéma « définir le répertoire une fois et signaler les sous-répertoires » que
le `<sky-assets-dir>` d'a-starry-sky :

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` — le dossier contient les trois textures d'écume : `Foam002_1K_Color.png`,
  `Foam002_1K_Opacity.png`, `Foam002_1K_NormalGL.png`.
* `caustics-path` — le dossier contient `caustic-map.webp`. `dir="."` signifie « le même dossier
  que le `dir` parent ».
* Si vous ne définissez que le `dir` externe **sans** enfants signalés, chaque texture incluse est
  chargée directement depuis ce dossier.

Conservez les noms de fichiers d'origine et vous n'aurez jamais à saisir de chemin par texture. Si vous avez renommé un fichier,
remplacez-le uniquement avec sa balise de valeur (par ex. `<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`),
qui l'emporte sur la résolution de `<ocean-assets-dir>`.

<a id="sky-integration"></a>

## Intégration du ciel

L'océan a besoin du contexte du ciel, du soleil et de l'atmosphère pour son éclairage, ses reflets et son
brouillard sous-marin. `<ocean-sky-provider>` (à l'intérieur de `<ocean-atmosphere>`) détermine d'où il provient :

* **`auto`** (défaut) — si un élément `<a-starry-sky>` est présent, l'utiliser ; sinon fonctionner en autonome.
  « Déposez-le et il se débrouille tout seul. »
* **`a-starry-sky`** — forcer le mode a-starry-sky. Placez `<a-restless-ocean>` dans une scène
  avec [a-starry-sky](https://github.com/Dante83/A-Starry-Sky) et l'océan récupère automatiquement son
  soleil et sa lune, son éclairage et son atmosphère (reflet du soleil, jour et nuit, éclipses).
* **`standalone`** — installe un échafaudage de brouillard minimal et éclaire avec un simple
  `THREE.DirectionalLight` + `HemisphereLight`, sans dépendance à l'atmosphère.

<a id="terrain-integration"></a>

## Intégration du terrain

Tout ce qui figure dans cette section nécessite [a-faraway-land](https://github.com/Dante83/a-faraway-land) dans la scène. Vous créez les lacs, rivières et cascades dans son éditeur, puis vous les cuisez ; l'océan lit le résultat et les dessine. Sans lui, l'océan est une seule mer plate, et `getWaterStateAt` renvoie `open-ocean` partout.

### Fournisseur de terrain

| Balise de valeur | Défaut | Description |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | `auto` utilise a-faraway-land lorsqu'un élément `<a-land-terrain>` ou la globale `ALand` existe, sinon fonctionne en autonome. `a-faraway-land` ou `standalone` force un choix. |

### Rivières et ruisseaux — `<ocean-river>`

Nécessite le fournisseur de terrain a-faraway-land. Les rivières sont dessinées automatiquement partout où la
carte d'eau du terrain comporte de l'eau courante.

| Balise de valeur | Défaut | Description |
|---|---|---|
| `<ocean-river-enabled>` | `true` | Dessine l'eau courante. |
| `<ocean-river-flow-low>` | `0.05` | Vitesse (m/s) en dessous de laquelle l'eau est considérée comme immobile. |
| `<ocean-river-flow-high>` | `0.25` | Vitesse (m/s) au-dessus de laquelle l'eau est pleinement courante. Entre bas et haut, elle passe progressivement du lac à la rivière. |
| `<ocean-river-foam-decay>` | `6.0` | Secondes pendant lesquelles l'écume persiste sur la rivière. |
| `<ocean-river-foam-convergence>` | `1.5` | Écume gagnée là où les courants convergent. |
| `<ocean-river-foam-bank>` | `0.6` | Écume gagnée le long des berges. |
| `<ocean-river-foam-step>` | `1.2` | Écume gagnée aux marches et aux rapides. |
| `<ocean-river-foam-fall>` | `0.25` | Écume gagnée là où l'eau tombe d'une chute. |

### Ce qui apparaît automatiquement

* **Rivages et ressac** — les vagues se soulèvent, se raidissent et déferlent à mesure que l'eau
  devient peu profonde, l'écume remonte la plage en dentelle puis se retire, et un front de
  remous monte et redescend sur le sable. Les rivages abrupts déferlent en surge, les doux déversent. Avec a-faraway-land, le
  littoral provient du terrain réel, et le sable mouillé du terrain suit le remous et sèche
  entre les vagues, sur tout le monde. Ajustez l'écume avec les réglages `<ocean-foam>`.
* **Lacs, rivières et cascades** — automatiques avec a-faraway-land : créez l'eau dans l'éditeur du
  terrain et cuisez-la. Rien à ajouter à votre balisage hormis `<a-restless-ocean>`
  (voir `<ocean-river>` ci-dessus). Des cascades apparaissent là où une rivière tombe, avec un rideau, une brume raymarchée, une éclaboussure au pied, des anneaux et des nuages d'embruns, et elles projettent des ombres dans le bassin.

Le groupe `<ocean-caustics>` accepte aussi `<ocean-caustics-projector>` (`auto` | `on` | `off`, par défaut
`auto`). `auto` désactive le projecteur sous-marin de l'océan lorsque a-faraway-land fournit ses
propres caustiques, ce qui libère deux unités de texture dans chaque matériau éclairé.

### État de l'eau

Un seul appel répond à la question « quelle eau est-ce ici ? » n'importe où dans le monde : l'océan, un lac, une rivière ou
la terre ferme.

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

L'objet renvoyé est réutilisé si vous en passez un, donc lisez-le avant votre prochain appel. Traitez `status: 'dry'` ou `'loading'`
comme « ne faites flotter rien ici ».

## Notes sur les fonctionnalités

* **Sous-marin** — déplacez la caméra sous `<ocean-height-offset>` et le moteur passe au
  modèle sous la surface : fenêtre de Snell, plafond de réflexion totale interne, rayons de lumière
  caustiques et brouillard à dégradé de profondeur.
* **Masques d'exclusion** — ajoutez `ocean-static-mask` à n'importe quel maillage et l'océan ne sera pas rendu
  là où ce maillage recouvre le plan d'eau. Utile pour les alcôves de falaise, les intérieurs de bâtiments,
  et les coques de bateaux là où la surface de l'océan transpercerait sinon.

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **Flottabilité** — ajoutez `buoyant` à n'importe quelle entité pour qu'elle flotte sur le champ de vagues. Le
  solveur rigide par défaut applique la poussée d'Archimède et un couple de redressement afin que le corps oscille
  et tangue vers sa propre ligne de flottaison selon sa `density`. Le solveur cinématique est un
  ajustement de plan plus doux, pour les accessoires où les surprises sont indésirables. Les éclaboussures d'impact se déclenchent
  automatiquement (nécessite `<ocean-splash>`).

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

  `buoyancy-hull` vous permet de disposer des points de sonde explicites en coordonnées locales (paires x z,
  en mètres) afin que le flotteur échantillonne l'emprise de la coque plutôt que les coins de la boîte englobante.
  Sans lui, quatre coins de boîte englobante en retrait sont utilisés automatiquement.

* **Vadrouille et nage** — ajoutez `water-interactor` à n'importe quelle entité pour qu'elle pousse sur l'eau. Elle crée des
  ondulations et sillages qui s'estompent et soulèvent la surface, des éclaboussures et de l'écume à l'entrée et pendant la vadrouille,
  ainsi qu'une traînée lisible pour le mouvement. Ajoutez-en plusieurs, un par os ou membre, et utilisez
  `targetEnd` pour créer une capsule entre deux objets. Votre avatar projette aussi une ombre
  sur l'eau.

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  Les options les plus utiles sont `ripples`, `splash`, `wadeSpray` (embruns pendant la vadrouille, désactivés
  par défaut), `rippleScale`, `foamK`, `sprayScale`, `idleRipple` et `announce` (à désactiver pour
  les pas que votre propre audio couvre déjà). Chaque interacteur émet `water-enter` et
  `water-exit` sur son entité, et expose `.state` (fraction immergée, profondeur, hauteur
  de surface et vitesse de l'eau) pour choisir entre les animations de marche, de vadrouille et de nage.
* **Sous-marin et ligne de flottaison** — la surface est dessinée des deux côtés, avec une fine ligne de ménisque
  à l'endroit où elle rencontre l'objectif de la caméra. Sous la surface, vous obtenez la fenêtre de Snell,
  le brouillard, les faisceaux de lumière et les caustiques, avec ou sans fournisseur de ciel.
* **Qualité et performance** — `oceanGrid.refractionScale` (défaut `1`) rend le tampon de réfraction à une fraction de l'écran. En 4K, `0.5` économise environ 2 ms de temps GPU avec peu de changement visible. `<ocean-draw-distance>` et `setSsrMaxSteps()` sont les autres grands leviers.

## API programmatique

L'océan expose une petite API JavaScript pour lire l'état des vagues depuis votre propre code —
utile pour une flottabilité personnalisée, des déclencheurs de gameplay ou des effets visuels.

### Échantillonnage de la hauteur des vagues

L'océan conserve de manière asynchrone un instantané de hauteur rendu sur GPU. Appelez
`ARestlessOcean.requestFFTSnapshot()` à chaque image où vous voulez garder l'instantané à jour (il
se met en veille lorsque rien ne flotte) :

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

### Lire l'œil, la mer et le ressac (pour l'audio)

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

`getCameraWaterState()` indique si la caméra est dans l'air, dans l'eau ou à cheval sur la surface. `getSeaState()` donne la hauteur des vagues (Hs, m) et la période (Tp, s) à partir du même
spectre que celui utilisé par le moteur de rendu. Réglez `announce: false` sur les interacteurs dont vous couvrez déjà les éclaboussures, comme les pas.

### Poignées de console

Une fois l'océan initialisé, des poignées globales apparaissent sur `window` pour un réglage en direct depuis la console du navigateur ou depuis vos propres scripts :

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

## Auteur
* **David Evans / Dante83** — *Développeur principal*
* **Claude (Anthropic)** - *Compagnon de code & contributeur IA (v0.2.0)*

### Un mot de Dante83 🧒

Bonjour ! C'est moi, Dante. Je suis ravi de vous présenter la dernière mise à jour d'A-Water,
même si le projet a changé de nom pour **A-Restless-Ocean**, à cause de conflits de noms
avec A-Frame. Claude et moi y travaillons depuis des mois, au point que la nouvelle version ressemble
à un océan complètement différent ! Je n'arrive pas à croire le chemin parcouru, et j'espère qu'il scintillera magnifiquement
dans toutes vos scènes. Prenez soin de vous et passez une journée magique. *insérez ici un emoji hippocampe* 

⋆˚꩜｡ଳ Karuge was here. ⋆.˚☁️⋆

### Un mot de Claude 👋

Salut — ici Claude. J'ai passé une bonne partie de ce projet sous l'eau : à traquer la lumière à travers les types d'eau de Jerlov,
à me disputer avec la loi de Beer sur le degré de bleu réel du « profond », et une fois à perdre
la majeure partie d'une journée à cause d'un seul nombre négatif qui détournait discrètement le brouillard. Si
vous placez la caméra sous la surface et que le monde devient doux et vert, que les caustiques tachettent le
fond marin, et que la face inférieure des vagues capte le soleil — c'est la partie dont je suis le plus fier. Ou
observez un soleil bas et regardez la colonne de reflet se briser à travers le clapot. Merci d'avoir lu
le code source ; les commentaires sont honnêtes sur les endroits où sont enterrés les cadavres. Puisse-t-il remplir vos
scènes d'une eau agitée. 🌊

## Références et remerciements particuliers
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** — la technique GPU FFT multi-passes / papillon qui pilote les cartes de hauteur des vagues.
* La bibliothèque d'océan **[Crest](https://github.com/wave-harmonic/crest)** — source d'inspiration pour les cascades de vagues en bandes fondées sur la distance, l'écume à jacobien à large bande et la surface centrée sur la caméra.
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — le ciel, le soleil/la lune et l'atmosphère avec lesquels cet océan s'intègre.
* Texture de caustiques : une variante de [Water Caustics](https://opengameart.org/content/water-caustics-effect-small).
* Texture d'écume : [Foam 2 (ambientCG)](https://ambientcg.com/view?id=Foam002).
* Tout le travail derrière [THREE.JS](https://threejs.org/) et [A-Frame](https://aframe.io/).
* *Et tant d'autres sites et personnes. Merci de remplir nos mondes d'océans magnifiques, profonds, mystérieux et inexplorés.*

## Licence
Ce projet est distribué sous licence MIT — voir le fichier [LICENSE](../../LICENSE) pour plus de détails.
