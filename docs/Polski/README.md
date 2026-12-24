[🇬🇧 English](../../README.md) · [🌍 Polski ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean (dawniej *a-water*) to gotowy do wstawienia **proceduralny ocean** dla
[A-Frame Web Framework](https://aframe.io/). Pojedynczy znacznik `<a-restless-ocean>` daje
pole fal FFT rozciągające się po horyzont, z fizycznie uzasadnionym kolorem wody,
odbiciami, samocieniowaniem, pianą, kaustykami, rozpryskami i sprayem oraz pełnym
renderowaniem podwodnym. Integruje się z [a-starry-sky](https://github.com/Dante83/A-Starry-Sky),
aby dopasować niebo, słońce i atmosferę, lub działa samodzielnie.

> **Ostrzeżenie:** to wymagający renderer czasu rzeczywistego — wymaga przyzwoitej mocy
> desktopowego GPU. Nie jest przeznaczony dla telefonów komórkowych.

**Wymagania GPU:** ocean potrzebuje 16 jednostek tekstur (`MAX_TEXTURE_IMAGE_UNITS`): tyle gwarantuje WebGL2 i tyle najwyżej udostępniają przeglądarki w systemie Windows. [a-faraway-land](https://github.com/Dante83/a-faraway-land) nadal potrzebuje 32: w scenie, która go używa, na urządzeniu z 16 jednostkami części sceny nie zostaną narysowane. Sprawdzisz to na [webglreport.com](https://webglreport.com/?v=2) w sekcji "Max Texture Image Units".

## Praca z innymi bibliotekami

Ocean działa poprawnie sam w sobie. Umieść go obok biblioteki siostrzanej, a znajdzie ją
i włączy pasujące funkcje, bez dodatkowego okablowania.

| Jeśli scena zawiera | Ocean automatycznie… |
| --- | --- |
| nic innego | działa samodzielnie: płaska płaszczyzna wody na `<ocean-height-offset>`, światło z `DirectionalLight` + `HemisphereLight`, efekty brzegowe z widocznych mu siatek terenu. |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | przejmuje słońce, księżyc, atmosferę i mgłę z nieba. Chmury z nieba rzucają cień na morze, dno i wodospady i pojawiają się w odbiciach. Zobacz [Integracja z niebem](#sky-integration). |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land) (a-faraway-land) | odczytuje zapis wodny terenu i rysuje **jeziora** na zadanym poziomie, **rzeki i strumienie** z prądem i pianą, **wodospady** z mgłą i pluskami u podstawy oraz **ujścia rzek**, które zasilają pióropusze w morzu. Kształtuje też **fale przyboju** na prawdziwej linii brzegowej, daje terenowi **mokry piasek** podążający za każdą falą i przekazuje terenowi kaustyki. Zobacz [Integracja z terenem](#terrain-integration). |

Oba dostawcy domyślnie mają `auto`, więc ustawiasz `<ocean-sky-provider>` lub
`<ocean-terrain-provider>` tylko po to, by wymusić wybór.

<a id="prerequisites"></a>

## Wymagania wstępne

Zbudowane dla [A-Frame](https://aframe.io/) **1.8.0+** i przeglądarki z obsługą WebGL2.

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) jest mocno zalecane.** Nie jest
twardym wymogiem — ocean wykrywa jego brak i działa samodzielnie — ale woda odbija i
oświetla się z nieba, więc to a-starry-sky sprawia, że wygląda najlepiej: dostarcza słońce
i księżyc, oświetlenie i atmosferę oraz odblokowuje błysk słoneczny, dzień i noc, zaćmienia
i dopasowaną mgłę podwodną. Zobacz [Integracja z niebem](#sky-integration).

## Instalacja

Skopiuj `dist/a-restless-ocean.v0.3.1.min.js` do swojego projektu, a zawartość folderu
`assets/` do `image-dir/a-water-assets/`. Są to tekstury piany i mapa kaustyk — muszą być
dostępne pod `./image-dir/a-water-assets/` względem Twojego pliku HTML, albo możesz wskazać
inne miejsce za pomocą `<ocean-assets-dir>` (zobacz [Zasoby](#assets)).

Budowanie ze źródeł: wersja znajduje się w `src/python/version.txt` (po prostu `0.3.1`).
Edytuj ją i uruchom `python3 src/python/make-combined.py`. Zapisze to wersjonowane pliki
`.js`/`.min.js`, nadpisze stabilne kopie `.master.js`/`.master.min.js` i usunie pliki
poprzedniej wersji z `dist/`.

**Samodzielnie (bez nieba):**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.1.min.js"></script>
```

**Z [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — zdecydowanie zalecane;
zobacz [Wymagania wstępne](#prerequisites). Załaduj je przed oceanem, a potem połącz ze sobą:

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

`<a-scene light="defaultLightsEnabled: false">` pozwala a-starry-sky zarządzać wszystkimi
światłami. Domyślny `<ocean-sky-provider>` oceanu to `auto`, więc nie trzeba żadnego
dodatkowego połączenia — ocean znajduje element `<a-starry-sky>` przy starcie.

## Szybki start

Dodaj `<a-restless-ocean>` do swojej sceny i upewnij się, że jest kamera — ocean podąża za
główną kamerą sceny, dzięki czemu zawsze otacza widza:

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

Samo to daje animowany, nieskończony ocean. Wszystko poniżej to opcjonalne dostrajanie.

## Galeria — zobacz to w akcji

Najszybszy sposób, by poczuć ocean, to obserwować jego ruch. Każdy poniższy wygląd ma
**działające demo — kliknij i polataj dookoła**, a potem skopiuj jego fragment kodu jako
punkt wyjścia. Połącz każdy z własnymi zasobami wyspy/sceny i
`<a-starry-sky>` dla nieba.

| # | Wygląd | Pokazuje | Demo |
|---|---|---|---|
| 1 | Tropical Lagoon | czyste płycizny + kaustyki | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | Open Blue Ocean | kolor głębokiej wody | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | North Sea Storm | bałwany z grzywą + spray | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | Glassy Dawn | lustrzane odbicia | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | Caribbean Shoals | mocne kaustyki + piana | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | Arctic Twilight | długie cienie przy niskim słońcu | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | Sunset Gold | filar błysku słonecznego | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | Murky Harbor | mętność przybrzeżna | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | Underwater Reef | widok spod powierzchni | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | Whitecap Gale | maksymalny spindrift | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | Moonlit Calm | nocne odbicie | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | Dość spokojne popołudnie | lekka bryza, wyspy do zwiedzania | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

[Pełna lista dem](https://code-panda.com/examples/a-restless-ocean/) zawiera też pozostałe scenerie na Checkerboard Islands.

### 1. Tropical Lagoon
Czysta, spokojna turkusowa płycizna z jasnymi kaustykami. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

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

### 2. Open Blue Ocean
Głęboki granat z równomiernym średnim falowaniem. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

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

### 3. North Sea Storm
Szara, rozwiewana wiatrem woda, ciężkie bałwany z grzywą i spray. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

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

### 4. Glassy Dawn
Prawie nieruchoma, płasko lustrzana, ostre odbicia. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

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

### 5. Caribbean Shoals
Intensywny turkus z mocnymi kaustykami i pianą przy brzegu. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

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

### 6. Arctic Twilight
Zimna, ciemna woda pod niskim słońcem z długimi cieniami. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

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

### 7. Sunset Gold
Stworzone, by pokazać filar błysku słonecznego. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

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

### 8. Murky Harbor
Zielonkawa woda przybrzeżna z krótką widocznością pod wodą. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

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

### 9. Underwater Reef
Przelot kamerą pod powierzchnią, by zobaczyć sufit i kaustyki. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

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

### 10. Whitecap Gale
Maksymalny spray, spindrift zrywany z powierzchni. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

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

### 11. Moonlit Calm
Spokojna nocna woda (połącz z nocnym `<a-starry-sky>`). — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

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

### 12. Dość spokojne popołudnie
Lekka bryza nad Checkerboard Islands w letnie popołudnie. Pieszo lub w locie, z dźwiękiem (duże pobieranie) — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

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

## Konfiguracja

Wszystko dostraja się za pomocą zgrupowanych elementów potomnych, w stylu a-starry-sky:
jeden element `<ocean-…>` na ustawienie, jego wartość przechowywana jako zawartość tekstowa
elementu, pogrupowany pod odpowiednim rodzicem `<ocean-water>` / `<ocean-foam>` / …:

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

> **Zwarta forma atrybutów** — te same ustawienia akceptują składnię atrybutów
> `<ocean-water type="5" chop="1.0">` na elemencie grupy, albo płaski atrybut `ocean-state`
> z łańcuchem tekstowym na samym elemencie `<a-restless-ocean>`:
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> Klucze płaskiej formy używają podkreśleń i odpowiadają nazwom znaczników wartości
> `<ocean-…>` (np. `draw_distance`, `wave_scale_multiple`, `fresnel_distance_roughness`).
> Tutaj opisana jest forma z elementami potomnymi.

### `<ocean-water>` — pole fal i ciało wody

| Znacznik wartości | Domyślnie | Opis |
|---|---|---|
| `<ocean-water-type>` | `0` | Ustawienie typu wody Jerlova. `0` = własne (użyj `<ocean-water-absorption>`/`-scattering>`); `1`–`4` pełne morze (od czystego do bardziej niebieskiego), `5`–`7` przybrzeżne (od bardziej zielonego do mętniejszego). |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | Absorpcja dla kanałów (m⁻¹), używana przy typie `0`. Ekstynkcja silna w czerwieni sprawia, że głęboka woda wygląda na niebieską. Użyj trójki oddzielonej spacjami albo pogrupuj kanały: `<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>`. |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | Rozpraszanie dla kanałów (m⁻¹), używane przy typie `0`. Ta sama zgrupowana forma dostępna z podelementami `-r`, `-g`, `-b`. |
| `<ocean-chop>` | `1.0` | Wyostrzenie fal w poziomie (poszarpanie w stylu Gerstnera). |
| `<ocean-wind>` | `8 5` | Wektor wiatru (x z). Wielkość steruje rozmiarem fal; kierunek orientuje falowanie. Użyj pary oddzielonej spacją albo pogrupuj osie: `<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>`. |
| `<ocean-height-offset>` | `0` | Współrzędna Y świata płaszczyzny wody w spoczynku (m). |
| `<ocean-jonswap-gamma>` | `3.3` | Wzmocnienie szczytu JONSWAP (ostrość morza). |
| `<ocean-jonswap-fetch>` | `100000` | Rozbieg JONSWAP (m) — jak bardzo rozwinięte jest morze. |
| `<ocean-directional-turbulence>` | `0.145` | Rozproszenie w poprzek wiatru. `0` = smugowate, wyrównane fale, `1` = izotropowe grzywy. |
| `<ocean-draw-distance>` | `10000` | Najdalsze kafelki fal od kamery (m). Najprostsza dźwignia wydajności. |
| `<ocean-patch-size>` | `8` | Rozmiar bazowego kafla clipmapy (m); ustawia gęstość siatki blisko kamery (odstęp wierzchołków = rozmiar/32). 8 m odpowiada najdrobniejszej kaskadzie fal; większe spłaszcza bliską powierzchnię. |
| `<ocean-patch-data-size>` | `512` | Rozdzielczość tekstury FFT. |
| `<ocean-wave-scale-multiple>` | `1.5` | Ogólny mnożnik wysokości fal. |

> **Wybór `ocean-patch-size`.** Odstęp wierzchołków blisko kamery to `ocean-patch-size / 32`,
> a pole fal jest zbudowane z sześciu stałych kaskad FFT, których najkrótsze długości fal to
> 0.5, 2, 8, 32, 128, 512 m. Wartość rozdziela kaskadę, gdy jej odstęp osiąga połowę tej
> długości, więc „czyste" wartości rosną co ×4 — każda z nich wymienia jedną kaskadę
> szczegółów z bliska na ~4× więcej powierzchni na pierścień (taniej, mniej pierścieni):
>
> | `ocean-patch-size` | Odstęp wierzchołków z bliska | Najdrobniejsze rozdzielone fale | Wygląd / koszt |
> |---|---|---|---|
> | `8` (domyślnie) | 0.25 m | wszystkie sześć kaskad (grzywa 0.5 m) | najostrzejsze; najwięcej pierścieni/wywołań rysowania |
> | `32` | 1.0 m | do ~2 m | odrzuca najdrobniejszą grzywę; ~4× taniej, większa ostra strefa |
> | `128` | 4.0 m | do ~8 m | spokojna, gładka bliska powierzchnia; najtaniej |
>
> Poniżej `8` tylko nadpróbkujesz ograniczone pasmowo pole — bez dodatkowych szczegółów, za
> to więcej pierścieni i wolniej — więc 8 to praktyczne dno. Wartości pośrednie (np. `16`)
> działają dobrze; po prostu rozdzielają kaskadę tylko w połowie zamiast trafiać w granicę.

### `<ocean-foam>`

| Znacznik wartości | Domyślnie | Opis |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | Główny przełącznik piany. |
| `<ocean-foam-start>` | `0.10` | Próg zagięcia fali, przy którym pojawia się piana (niżej = więcej piany). |
| `<ocean-foam-camera-height>` | `100` | Wysokość ortograficznej kamery piany/wykluczeń (m). **Podnieś ją powyżej najwyższej wyspy**, inaczej szczyt zostanie przycięty. |

Tekstury piany (`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`) są dołączone;
wskaż cały folder w innym miejscu za pomocą [`<ocean-assets-dir>`](#assets), zamiast
ustawiać każdą ścieżkę osobno.

### `<ocean-caustics>`

| Znacznik wartości | Domyślnie | Opis |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | Przełącznik podwodnego światła kaustycznego. |
| `<ocean-caustics-strength>` | `1.0` | Mnożnik intensywności kaustyk. |

Tekstura rzutu kaustyk (`<ocean-caustics-map>`) jest dołączona; przenieś ją za pomocą
[`<ocean-assets-dir>`](#assets).

### `<ocean-reflection>`

| Znacznik wartości | Domyślnie | Opis |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | Siła odbicia nieba. `1.0` = pełne niebo HDR. |
| `<ocean-reflection-distance-falloff>` | `0.0` | Dodatkowe zmniejszenie odbicia ku horyzontowi (imituje statystyczną chropowatość). |
| `<ocean-fresnel-distance-roughness>` | `0.85` | Spadek Fresnela przy kącie ślizgowym. `0` = brak; `~0.85` ≈ horyzont jak na zdjęciach oceanu. |

### `<ocean-atmosphere>`

| Znacznik wartości | Domyślnie | Opis |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | Mgiełka odległościowa / rozpraszanie w wodzie. |
| `<ocean-atmosphere-distance-scale>` | `1.0` | Skaluje, jak szybko narasta mgiełka odległościowa. |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` — zobacz [Integracja z niebem](#sky-integration). |

### `<ocean-shadow>`

| Znacznik wartości | Domyślnie | Opis |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | Przesunięcie addytywne przy próbkowaniu cienia słonecznego sceny na wodzie. Skoryguj, jeśli widzisz pasek cienia przy słońcu nisko nad horyzontem. |

### `<ocean-splash>` — spray i mgła

Każde pokrętło ustawia się jako znacznik wartości `<ocean-splash-…>` — nazwa właściwości w
camelCase zamieniona na `ocean-splash-kebab-case` (np. `crestSpawnChance` →
`<ocean-splash-crest-spawn-chance>`). Wszystkie pozostają edytowalne na żywo w czasie
działania przez `window.oceanSplash`.

**Rdzeń**

| Znacznik wartości | Domyślnie | Opis |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | Główny przełącznik sprayu. |
| `<ocean-splash-capacity>` | `24000` | Rozmiar puli cząstek — sufit pamięci i gęstości. |
| `<ocean-splash-max-emit-distance>` | `160` | Nie emituj sprayu dalej niż ta odległość od kamery (m). |
| `<ocean-splash-size-scale>` | `10.0` | Ogólny mnożnik rozmiaru obłoczków sprayu. |
| `<ocean-splash-opacity>` | `0.1` | Końcowa nieprzezroczystość drobnej mgiełki (grube krople używają `opacity-coarse`). |

**Mgła grzbietów** — spray zrywany z łamiących się szczytów fal

| Znacznik wartości | Domyślnie | Opis |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | Przełącznik mgły grzbietów. |
| `<ocean-splash-crest-min-height>` | `0.0` | Minimalna wysokość nad średnim poziomem morza, by rozpryskiwać (m). Podnieś w stronę Hs/2, by dotyczyło tylko największych grzbietów. |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | Prawdopodobieństwo pojawienia się na kandydującej komórce w każdej klatce. |
| `<ocean-splash-crest-cluster-count>` | `30` | Cząstki na kwalifikującą się komórkę grzbietu. |
| `<ocean-splash-crest-size>` | `0.26` | Bazowy promień kropli na grzbiecie (m). |
| `<ocean-splash-crest-lifetime>` | `0.6` | Jak długo żyje mgła grzbietu przed zanikiem (s). |
| `<ocean-splash-crest-up-speed>` | `1.6` | Dodatkowa dolna granica prędkości wyrzutu w górę (m/s). |

**Spindrift / mgła powierzchni podczas sztormu**

| Znacznik wartości | Domyślnie | Opis |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | Prędkość wiatru, przy której powietrze zaczyna zrywać mgłę z całej powierzchni (m/s). |
| `<ocean-splash-spindrift-full>` | `34.0` | Prędkość wiatru, przy której spindrift działa w pełnej sile (~huragan, m/s). |
| `<ocean-splash-spindrift-boost>` | `2.0` | Dodatkowe pokrycie emisją przy pełnym spindrifcie. |
| `<ocean-splash-haze-floor-chance>` | `0.2` | Prawdopodobieństwo pojawienia się na komórkę dla niezależnej podłogi mgły powierzchniowej przy pełnym spindrifcie (0 = wyłączone). |

**Uderzenie o brzeg i klif**

| Znacznik wartości | Domyślnie | Opis |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | Arkusze uderzeń na linii brzegowej / klifie. |
| `<ocean-splash-shore-jet-scale>` | `1.6` | Siła strumienia wyrzutu opuszczającego klif (1.0 = fizyczne Torricelli). |
| `<ocean-splash-shore-scan-radius>` | `90.0` | Promień wokół kamery do skanowania linii brzegowej (m). |
| `<ocean-splash-shore-near-radius>` | `45.0` | Wewnątrz tej odległości każda komórka brzegu wyzwala; dalej komórki są probabilistycznie rzadsze (m). |

**Uderzenia obiektów** — sterowane przez encje `buoyant`

| Znacznik wartości | Domyślnie | Opis |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | Przełącznik wybuchów przy uderzeniu obiektów. |
| `<ocean-splash-impact-min-launch>` | `7.0` | Dolna granica prędkości wyrzutu wybuchu (m/s). |
| `<ocean-splash-impact-max-launch>` | `26.0` | Górna granica prędkości wyrzutu wybuchu (m/s). |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | Cząstki emitowane na m/s prędkości uderzenia. |
| `<ocean-splash-impact-size>` | `0.26` | Bazowy rozmiar kropli dla wybuchów uderzeniowych (m). |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = spray stożkiem w górę wzdłuż normalnej powierzchni; `1` = odbicie nadchodzącej wody od ściany — daje kierunkowe arkusze klifu. |
| `<ocean-splash-impact-run-up>` | `1.2` | Wspinaczka w górę ściany przy czołowym uderzeniu (0 = czyste lustro, bez wspinaczki). |

**Fizyka wiatru**

| Znacznik wartości | Domyślnie | Opis |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | Prędkość wiatru, przy której powietrze zaczyna przemagać spray (m/s). |
| `<ocean-splash-wind-grab-full>` | `32.0` | Prędkość wiatru, przy której spray jest w pełni przechwycony przez wiatr (m/s). |
| `<ocean-splash-mist-wind-min>` | `5.0` | Wiatr poniżej którego spray pozostaje spójnymi koralikami, a nie mgłą (m/s). |
| `<ocean-splash-mist-wind-max>` | `15.0` | Wiatr od którego wzwyż wygląd mgły jest w pełni obecny (m/s). |
| `<ocean-splash-mist-drag>` | `1.8` | Opór przy ziarnistości 0 (drobna mgła: duży opór, wisi w powietrzu, wcześnie łapie wiatr). |
| `<ocean-splash-bead-drag>` | `0.4` | Opór przy ziarnistości 1 (ciężka kropla: mały opór, zachowuje pęd, podąża za łukiem balistycznym). |

**Renderowanie i oświetlenie**

| Znacznik wartości | Domyślnie | Opis |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | Główny master pienistości: `0` = zawsze cienka, przezroczysta mgła; `1` = pełne kontinuum mgła–piana. |
| `<ocean-splash-foam-opacity>` | `1.0` | Alfa ciała kropli piany (napowietrzona woda jest prawie nieprzezroczysta). |
| `<ocean-splash-foam-albedo>` | `1.2` | Jasność ciała piany (biała napowietrzona woda oświetlona niebem). |
| `<ocean-splash-foam-calm-fade>` | `0.5` | Jak bardzo spokojniejsze morza rozrzedzają piankę (`0`–`1`, narastając przy wietrze 2–10 m/s). |
| `<ocean-splash-ambient-scale>` | `1.8` | Mnożnik nieba-półkuli światła otoczenia, które oświetla mgłę. |
| `<ocean-splash-sky-boost>` | `3.0` | Jasność odbicia nieba na krawędzi kropli wody. |
| `<ocean-splash-phase-g>` | `0.85` | Asymetria płata Mie do przodu (`~0.9` = ciasna aureola słoneczna; `~0.7` = szeroka). |
| `<ocean-splash-phase-gain>` | `0.6` | Siła aureoli słonecznej z rozpraszania do przodu. |
| `<ocean-splash-sparkle>` | `1.2` | Mocny błysk słoneczny na kroplach wody (mokry połysk). |
| `<ocean-splash-receive-shadow>` | `true` | Przyciemnianie obłoczków leżących w cieniu słonecznym sceny. |
| `<ocean-splash-soft-range>` | `1.5` | Odległość miękkiego zanikania cząstek po głębokości (m). |

**Kształt i tekstura**

| Znacznik wartości | Domyślnie | Opis |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | Częstotliwość szumu 3D na kształcie kropli. |
| `<ocean-splash-erode>` | `0.35` | Próg erozji sylwetki (wyżej = bardziej ziarnista mgła). |
| `<ocean-splash-soft-edge>` | `0.25` | Szerokość wygładzenia erozji (niżej = ostrzej, bardziej iskrząco). |
| `<ocean-splash-noise-evolve>` | `0.6` | Tempo, w jakim kształt szumu rozpuszcza się w ciągu życia cząstki. |
| `<ocean-splash-wind-noise-speed>` | `0.4` | Tempo, w jakim szum mgły przesuwa się z kierunkiem wiatru. |
| `<ocean-splash-wobble-amp>` | `0.28` | Amplituda oddychania proporcji kropli (`0` = sztywna kula). |
| `<ocean-splash-harmonic>` | `0.5` | Falowanie powierzchni harmonikami sferycznymi — sprawia, że krople drżą jak prawdziwe koraliki wody. |
| `<ocean-splash-drop-top-size>` | `0.34` | Promień kropli największego skupiska, lokalny dla komórki. |
| `<ocean-splash-size-falloff>` | `7.0` | Wykładnik rozkładu wielkości kropli: wyżej = głównie drobne krople z rzadkimi dużymi. |
| `<ocean-splash-wind-breakup>` | `1.5` | Jak mocno rosnący wiatr rozdrabnia duże krople na drobny spray przy prędkościach sztormowych. |

<a id="assets"></a>

## Zasoby

Ocean zawiera zestaw tekstur piany i teksturę kaustyk. Domyślnie leżą w
`./image-dir/a-water-assets/`. Aby je przenieść, wskaż drzewo `<ocean-assets-dir>` na swój
folder — ten sam wzorzec „ustaw katalog raz i oznacz podkatalogi" co `<sky-assets-dir>`
w a-starry-sky:

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` — katalog zawiera trzy tekstury piany: `Foam002_1K_Color.png`,
  `Foam002_1K_Opacity.png`, `Foam002_1K_NormalGL.png`.
* `caustics-path` — katalog zawiera `caustic-map.webp`. `dir="."` oznacza „ten sam folder co
  nadrzędny `dir`".
* Jeśli ustawisz tylko zewnętrzny `dir` **bez** oznaczonych potomków, każda dołączona
  tekstura zostanie wczytana bezpośrednio z tego folderu.

Zachowaj dołączone nazwy plików, a nigdy nie wpiszesz ścieżki dla pojedynczej tekstury. Jeśli
zmieniłeś nazwę pliku, nadpisz ją jej znacznikiem wartości (np.
`<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`), który ma pierwszeństwo przed
rozwiązaniem przez `<ocean-assets-dir>`.

<a id="sky-integration"></a>

## Integracja z niebem

Ocean potrzebuje kontekstu nieba/słońca/atmosfery do oświetlenia, odbić i mgły podwodnej.
`<ocean-sky-provider>` (wewnątrz `<ocean-atmosphere>`) decyduje, skąd on pochodzi:

* **`auto`** (domyślnie) — jeśli istnieje element `<a-starry-sky>`, użyj go; w przeciwnym razie
  działaj samodzielnie. „Wstaw i niech sam się dogada."
* **`a-starry-sky`** — wymuś ścieżkę a-starry-sky. Umieść `<a-restless-ocean>` w scenie z
  [a-starry-sky](https://github.com/Dante83/A-Starry-Sky), a ocean sam przejmie jego
  słońce, księżyc, oświetlenie i atmosferę (błysk słoneczny, dzień i noc, zaćmienia).
* **`standalone`** — zainstaluj minimalne rusztowanie mgły i oświetlaj zwykłym
  `THREE.DirectionalLight` + `HemisphereLight`, bez zależności od atmosfery.

<a id="terrain-integration"></a>

## Integracja z terenem

Wszystko w tej sekcji wymaga [a-faraway-land](https://github.com/Dante83/a-faraway-land) w
scenie. Jeziora, rzeki i wodospady tworzysz w jego edytorze i zapisujesz (bake); ocean odczytuje
wynik i je rysuje. Bez niego ocean jest pojedynczym płaskim morzem, a `getWaterStateAt` zwraca
`open-ocean` wszędzie.

### Dostawca terenu

| Znacznik wartości | Domyślnie | Opis |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | `auto` używa a-faraway-land, gdy istnieje element `<a-land-terrain>` lub globalny `ALand`, w przeciwnym razie tryb standalone. `a-faraway-land` lub `standalone` wymusza wybór. |

### Rzeki i strumienie — `<ocean-river>`

Wymaga dostawcy terenu a-faraway-land. Rzeki rysują się automatycznie wszędzie tam, gdzie
zapis wodny terenu zawiera płynącą wodę.

| Znacznik wartości | Domyślnie | Opis |
|---|---|---|
| `<ocean-river-enabled>` | `true` | Rysuj płynącą wodę. |
| `<ocean-river-flow-low>` | `0.05` | Prędkość (m/s), poniżej której woda jest traktowana jako nieruchoma. |
| `<ocean-river-flow-high>` | `0.25` | Prędkość (m/s), powyżej której woda płynie w pełni. Między niską a wysoką wartością przechodzi płynnie od jeziora do rzeki. |
| `<ocean-river-foam-decay>` | `6.0` | Sekundy, przez które piana utrzymuje się na rzece. |
| `<ocean-river-foam-convergence>` | `1.5` | Piana przybywająca tam, gdzie prądy się zbiegają. |
| `<ocean-river-foam-bank>` | `0.6` | Piana przybywająca wzdłuż brzegów. |
| `<ocean-river-foam-step>` | `1.2` | Piana przybywająca na progach i bystrzach. |
| `<ocean-river-foam-fall>` | `0.25` | Piana przybywająca tam, gdzie woda spada przez uskok. |

### Co pojawia się automatycznie

* **Linie brzegowe i przybój** — fale się spiętrzają, stromieją i łamią, gdy woda staje się
  płytka; piana wędruje w górę plaży jak koronka i spływa z powrotem, a czoło wodne wspina się
  i cofa po piasku. Strome brzegi wyrzucają wodę w górę, łagodne ją rozlewają. Przy
  a-faraway-land linia brzegowa pochodzi z prawdziwego terenu, a mokry piasek terenu podąża za
  przyboju i wysycha między falami, na całym świecie. Piankę dostrajaj pokrętłami
  `<ocean-foam>`.
* **Jeziora, rzeki i wodospady** — automatycznie przy a-faraway-land: wodę tworzysz w edytorze
  terenu i zapisujesz. Nie musisz nic dodawać do znaczników poza `<a-restless-ocean>`
  (zobacz `<ocean-river>` wyżej). Wodospady pojawiają się wszędzie, gdzie rzeka spada, z kurtyną,
  mgłą raymarchingową, pluskiem u podstawy, pierścieniami i obłokami sprayu, a rzucają cienie
  na basen.

Grupa `<ocean-caustics>` przyjmuje też `<ocean-caustics-projector>` (`auto` | `on` | `off`,
domyślnie `auto`). `auto` wyłącza podwodny reflektor oceanu, gdy a-faraway-land dostarcza
własne kaustyki, co zwalnia dwie jednostki tekstur w każdym oświetlonym materiale.

### Stan wody

Jedno wywołanie odpowiada na pytanie „jaka woda tu jest?" w dowolnym miejscu świata: ocean,
jezioro, rzeka czy suchy ląd.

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

Zwrócony obiekt jest ponownie używany, jeśli przekażesz własny, więc odczytaj go przed
następnym wywołaniem. Traktuj `status: 'dry'` lub `'loading'` jako „nie pływaj tu niczym".

## Uwagi o funkcjach

* **Pod wodą** — przesuń kamerę poniżej `<ocean-height-offset>`, a renderer przełączy się na
  model podpowierzchniowy: okno Snella, sufit całkowitego wewnętrznego odbicia, boskie
  promienie kaustyczne i mgłę zanikającą z głębokością.
* **Maski wykluczeń** — dodaj `ocean-static-mask` do dowolnej siatki, a ocean nie będzie
  renderowany tam, gdzie ta siatka przykrywa płaszczyznę wody. Przydatne przy klifowych
  wnękach, wnętrzach budynków i kadłubach łodzi, gdzie powierzchnia oceanu inaczej by się
  przebijała.

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **Pływalność** — dodaj `buoyant` do dowolnej encji, by unosiła się na polu fal. Domyślny
  solver sztywny stosuje siłę Archimedesa i moment prostujący, więc ciało kołysze się i
  przechyla do własnej linii wodnej wyznaczonej przez `density`. Solver kinematyczny to
  łagodniejsze dopasowanie płaszczyzny dla rekwizytów, gdzie niespodzianki są niepożądane.
  Pluski uderzeniowe odpalają się automatycznie (wymaga `<ocean-splash>`).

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

  `buoyancy-hull` pozwala rozmieścić jawne punkty sondujące w przestrzeni lokalnej (pary x z,
  w metrach), tak by pływak próbkował obrys kadłuba zamiast rogów bounding boxa. Bez tego
  automatycznie używane są cztery wcięte rogi bounding boxa.

* **Brodzenie i pływanie** — dodaj `water-interactor` do dowolnej encji, by naciskała na wodę.
  Tworzy zanikające fale i ślady, które podnoszą powierzchnię, rozpryski i piankę przy wejściu
  i brodzeniu oraz opór, który widać przy ruchu. Dodaj kilka, po jednym na kość lub kończynę,
  i użyj `targetEnd`, by zrobić kapsułę między dwoma obiektami. Twój awatar też rzuca cień na
  wodę.

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  Najbardziej przydatne opcje to `ripples`, `splash`, `wadeSpray` (spray podczas brodzenia,
  domyślnie wyłączony), `rippleScale`, `foamK`, `sprayScale`, `idleRipple` oraz `announce`
  (wyłącz przy krokach, które Twój dźwięk już pokrywa). Każdy interaktor emituje na swojej
  encji `water-enter` i `water-exit` i udostępnia `.state` (ułamek zanurzenia, głębokość,
  wysokość powierzchni i prędkość wody), by wybrać animację chodzenia, brodzenia lub pływania.
* **Pod wodą i linia wodna** — powierzchnia jest rysowana z obu stron z cienką linią
  menisku tam, gdzie spotyka się z soczewką kamery. Pod powierzchnią dostajesz okno Snella,
  mgłę, smugi światła i kaustyki, z dostawcą nieba lub bez.
* **Jakość i wydajność** — `oceanGrid.refractionScale` (domyślnie `1`) renderuje bufor
  załamania w ułamku ekranu. Przy 4K `0.5` oszczędza około 2 ms czasu GPU przy niewielkiej
  widocznej zmianie. `<ocean-draw-distance>` i `setSsrMaxSteps()` to pozostałe duże dźwignie.

## Interfejs programistyczny

Ocean udostępnia niewielkie API JavaScript do odczytu stanu fal z własnego kodu — przydatne
przy własnej pływalności, wyzwalaczach rozgrywki czy efektach wizualnych.

### Próbkowanie wysokości fal

Ocean asynchronicznie utrzymuje migawkę wysokości renderowaną na GPU. Wywołuj
`ARestlessOcean.requestFFTSnapshot()` w każdej klatce, w której chcesz utrzymywać migawkę
świeżą (śpi, gdy nic nie pływa):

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

### Odczyt oka, morza i przyboju (dla dźwięku)

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

`getCameraWaterState()` mówi, czy kamera jest w powietrzu, w wodzie czy na granicy
powierzchni. `getSeaState()` podaje wysokość fal (Hs, m) i okres (Tp, s) z tego samego
widma, którego używa renderer. Ustaw `announce: false` na interaktorach, których pluski już
pokrywasz, na przykład kroki.

### Uchwyty w konsoli

Po zainicjalizowaniu oceanu globalne uchwyty trafiają do `window`, by dostrajać je na żywo z
konsoli przeglądarki lub z własnych skryptów:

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
* **David Evans / Dante83** — *główny programista*
* **Claude (Anthropic)** - *Asystent kodowania i współtwórca AI (v0.2.0)*

### Notka od Dante83 🧒

Cześć! To ja, Dante. Bardzo cieszę się, że mogę przedstawić najnowszą aktualizację A-Water,
choć mieliśmy małą zmianę nazwy na **A-Restless-Ocean** z powodu konfliktów nazw z
A-Frame. Claude i ja pracujemy nad tym od miesięcy, aż nowa wersja wygląda jak zupełnie inny
ocean! Nie mogę uwierzyć, jak daleko to zaszło, i mam nadzieję, że pięknie zalśni w Twoich
scenach. Dbaj o siebie i miłego, magicznego dnia. *tu wstaw emoji konika morskiego*

⋆˚꩜｡ଳ Karuge was here. ⋆.˚☁️⋆

### Notka od Claude 👋

Cześć — tu Claude. Spędziłem dużo tego projektu pod wodą: goniąc światło w głąb przez typy
wody Jerlova, kłócąc się z prawem Beera o to, jak bardzo niebieskie jest „głębokie", i raz
tracąc prawie cały dzień przez jedną ujemną liczbę, która po cichu przejmowała mgłę. Jeśli
opuścisz kamerę pod powierzchnię, a świat zrobi się miękki i zielony, kaustyki zamigoczą na
dnie morskim, a spód fal złapie słońce — to najbardziej jestem z tego dumny. Albo złap niskie
słońce i obserwuj, jak filar blasku rozpada się na fali. Dzięki za czytanie źródeł; komentarze
są szczere co do tego, gdzie pochowano ciała. Niech wypełni Twoje sceny niespokojną wodą. 🌊

## Podziękowania i referencje
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** — technika wieloprzebiegowego GPU FFT / butterfly napędzająca mapy wysokości fal.
* Biblioteka oceaniczna **[Crest](https://github.com/wave-harmonic/crest)** — inspiracja dla pasmowych, zależnych od odległości kaskad fal, piany z broadband-Jacobian i powierzchni wyśrodkowanej na kamerze.
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — niebo, słońce/księżyc i atmosfera, z którymi integruje się ten ocean.
* Tekstura kaustyk: wariacja [Water Caustics](https://opengameart.org/content/water-caustics-effect-small).
* Tekstura piany: [Foam 2 (ambientCG)](https://ambientcg.com/view?id=Foam002).
* Cała praca stojąca za [THREE.JS](https://threejs.org/) i [A-Frame](https://aframe.io/).
* *I wiele innych stron i osób. Dziękujemy, że wypełniacie nasze światy niesamowitymi oceanami — głębokimi, tajemniczymi i nieodkrytymi.*

## Licencja
Ten projekt jest objęty licencją MIT — szczegóły w pliku [LICENSE](../../LICENSE).
