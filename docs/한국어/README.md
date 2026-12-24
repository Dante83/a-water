[🇬🇧 English](../../README.md) · [🌍 한국어 ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean(구 *a-water*)은 [A-Frame 웹 프레임워크](https://aframe.io/)용 **절차적 바다(procedural ocean)** 를 드롭인 방식으로 제공합니다. `<a-restless-ocean>` 태그 하나로 수평선까지 이어지는 FFT 파도장을 얻을 수 있으며, 물리 기반의 물 색감, 반사, 자기 그림자, 거품, caustics, 물보라/분무, 그리고 완전한 수중 렌더링이 포함됩니다. 또한 [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)와 통합되어 하늘, 태양, 대기를 맞출 수 있고, 단독으로도 실행할 수 있습니다.

> **경고:** 이것은 무거운 실시간 렌더러이며, 상당히 성능이 좋은 데스크톱 GPU를 전제로 합니다. 모바일 폰용이 아닙니다.

**GPU 요구 사항:** 바다에는 텍스처 유닛 16개(`MAX_TEXTURE_IMAGE_UNITS`)가 필요합니다. WebGL2가 보장하는 개수이며, Windows의 브라우저가 제공하는 최대치이기도 합니다. [a-faraway-land](https://github.com/Dante83/a-faraway-land)는 여전히 32개가 필요합니다. 이를 사용하는 장면에서는 16개 유닛 장치에서 일부가 그려지지 않습니다. [webglreport.com](https://webglreport.com/?v=2)에서 "Max Texture Image Units" 항목으로 확인할 수 있습니다.

## 다른 라이브러리와 함께 사용하기

바다는 단독으로도 잘 동작합니다. 형제 라이브러리 옆에 두면 해당 라이브러리를 찾아 대응하는 기능을 자동으로 켜며, 추가 연결 작업은 필요 없습니다.

| 장면에 포함된 항목 | 바다가 자동으로… |
| --- | --- |
| 아무것도 없음 | 단독으로 실행됩니다: `<ocean-height-offset>` 높이의 평평한 물 평면, `DirectionalLight` + `HemisphereLight`의 빛, 보이는 지형 메시를 기반으로 한 해안 효과. |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | 하늘에서 태양, 달, 대기, 안개를 가져옵니다. 하늘의 구름이 바다, 해저, 폭포에 그림자를 드리우고 반사에도 나타납니다. [하늘 통합](#sky-integration)을 참고하세요. |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land) (a-faraway-land) | 지형의 수역 베이크(water bake)를 읽어 설정된 높이에 **호수**를 그리고, 흐름과 거품이 있는 **강과 개울**을 그리며, 안개와 발밑 물보라가 있는 **폭포**를 그리고, 바다로 물줄기를 흘려보내는 **하구**를 그립니다. 또한 실제 해안선을 따라 **서프(파도 부서짐)** 를 형성하고, 파도를 따라 젖었다 마르는 **젖은 모래**를 지형에 주며, **caustics**를 지형에 넘겨줍니다. [지형 통합](#terrain-integration)을 참고하세요. |

두 제공자(provider) 모두 기본값이 `auto`이므로, 선택을 강제하려는 경우에만 `<ocean-sky-provider>` 또는 `<ocean-terrain-provider>`를 설정하면 됩니다.

<a id="prerequisites"></a>

## 사전 요구 사항

[A-Frame](https://aframe.io/) **1.8.0 이상**과 WebGL2를 지원하는 브라우저를 대상으로 제작되었습니다.

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)를 강력히 권장합니다.** 필수 요구 사항은 아닙니다. 바다는 a-starry-sky가 없음을 감지하고 단독으로 실행되지만, 물은 하늘에서 반사와 빛을 받으므로 a-starry-sky가 있어야 가장 좋아 보입니다. a-starry-sky는 태양/달, 조명, 대기를 제공하고, 태양 반짝임, 낮/밤, 일식, 그리고 맞춰진 수중 안개를 가능하게 합니다. [하늘 통합](#sky-integration)을 참고하세요.

## 설치

`dist/a-restless-ocean.v0.3.1.min.js`를 프로젝트에 복사하고, `assets/` 폴더의 내용을 `image-dir/a-water-assets/`에 복사하세요. 이들은 거품 텍스처와 caustic 맵입니다. HTML 파일을 기준으로 `./image-dir/a-water-assets/`에서 접근할 수 있어야 하며, 다른 위치를 원한다면 `<ocean-assets-dir>`로 지정할 수 있습니다([에셋](#assets) 참고).

소스에서 빌드하는 경우: 버전은 `src/python/version.txt`(내용은 `0.3.1`뿐)에 있습니다. 이 값을 수정한 뒤 `python3 src/python/make-combined.py`를 실행하세요. 그러면 버전이 붙은 `.js`/`.min.js`가 생성되고, 안정 버전인 `.master.js`/`.master.min.js` 복사본이 덮어쓰이며, `dist/`에서 이전 버전의 파일이 제거됩니다.

**단독 실행(하늘 없음):**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.1.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)와 함께** — 강력히 권장합니다. [사전 요구 사항](#prerequisites)을 참고하세요. 바다보다 먼저 로드한 뒤 두 요소를 연결하세요:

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

`<a-scene light="defaultLightsEnabled: false">`를 설정하면 모든 조명을 a-starry-sky가 담당합니다. 바다의 `<ocean-sky-provider>`는 기본값이 `auto`이므로 추가 연결이 필요 없습니다. 시작 시 `<a-starry-sky>` 요소를 찾아냅니다.

## 빠른 시작

장면에 `<a-restless-ocean>`을 추가하고, 카메라가 있는지 확인하세요. 바다는 장면의 주 카메라를 따라다니며 항상 시청자를 둘러싸도록 배치됩니다:

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

이것만으로도 애니메이션이 적용된 무한한 바다가 완성됩니다. 아래 내용은 모두 선택적인 세부 조정입니다.

## 갤러리 — 실제로 보기

바다의 느낌을 가장 빠르게 파악하는 방법은 움직임을 보는 것입니다. 아래의 각 룩에는 **라이브 데모가 있습니다. 클릭해서 둘러보고 자유롭게 날아다녀 보세요.** 그다음 스니펫을 복사해 출발점으로 삼으면 됩니다. 각 항목에는 자신의 섬/장면 에셋과 하늘용 `<a-starry-sky>`를 함께 사용하세요.

| # | 룩 | 강조하는 특징 | 데모 |
|---|---|---|---|
| 1 | Tropical Lagoon | 맑은 얕은 바다 + caustics | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | Open Blue Ocean | 깊은 바다의 물 색감 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | North Sea Storm | 백파(whitecap) + 물보라 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | Glassy Dawn | 거울 같은 반사 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | Caribbean Shoals | 강한 caustics + 거품 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | Arctic Twilight | 길고 낮은 태양의 그림자 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | Sunset Gold | 태양 반짝임 기둥 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | Murky Harbor | 연안의 탁도 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | Underwater Reef | 수면 아래 시점 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | Whitecap Gale | 최대 포말(spindrift) | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | Moonlit Calm | 밤의 반사 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | 비교적 잔잔한 오후 | 산들바람, 탐험할 수 있는 섬 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

[전체 데모 목록](https://code-panda.com/examples/a-restless-ocean/)에는 Checkerboard Islands의 다른 장면들도 있습니다.

### 1. Tropical Lagoon
맑고 잔잔한 청록색 얕은 바다에 밝은 caustics가 비칩니다. — [데모](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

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
안정적인 중간 너울이 있는 짙은 남색 바다입니다. — [데모](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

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
회색빛이며 바람에 휘날리고, 강한 백파와 물보라가 있습니다. — [데모](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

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
거의 고요하고 거울처럼 평평하며, 선명한 반사가 보입니다. — [데모](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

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
선명한 청록색에 강한 caustics와 해안 거품이 있습니다. — [데모](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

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
낮고 긴 태양 아래 차갑고 어두운 물이며, 그림자가 길게 드리웁니다. — [데모](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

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
태양 반짝임 기둥을 돋보이게 하도록 만들어졌습니다. — [데모](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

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
초록빛 연안 바다이며, 수중 가시거리가 짧습니다. — [데모](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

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
카메라를 수면 아래로 내려 천장 / caustic 시점을 확인하세요. — [데모](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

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
최대의 물보라이며, 포말이 수면에서 날아가 흩어집니다. — [데모](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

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
고요한 밤바다입니다(밤용 `<a-starry-sky>`와 함께 사용하세요). — [데모](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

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

### 12. 비교적 잔잔한 오후
여름 오후 Checkerboard Islands 위로 부는 산들바람. 걷거나 날아다닐 수 있으며 소리도 나옵니다(대용량 다운로드) — [데모](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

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

## 설정

모든 설정은 a-starry-sky 방식의 그룹화된 자식 요소로 조정합니다. 설정 하나당 `<ocean-…>` 요소 하나를 두고, 그 값은 요소의 텍스트 내용으로 지정하며, 관련 `<ocean-water>` / `<ocean-foam>` / … 상위 요소 아래에 묶습니다:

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

> **압축 속성 형식** — 같은 설정을 그룹 요소의 `<ocean-water type="5" chop="1.0">` 속성 문법으로 지정하거나, `<a-restless-ocean>` 요소 자체의 평탄한(flat) `ocean-state` 속성 문자열로 지정할 수 있습니다:
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> 평탄한 키는 밑줄을 사용하며 `<ocean-…>` 값 태그 이름과 일치합니다(예: `draw_distance`, `wave_scale_multiple`, `fresnel_distance_roughness`).
> 이 문서에서는 위의 자식 값 태그 형식을 기준으로 설명합니다.

### `<ocean-water>` — 파도장과 물의 본체

| 값 태그 | 기본값 | 설명 |
|---|---|---|
| `<ocean-water-type>` | `0` | Jerlov 물 유형 프리셋. `0` = 사용자 지정(`<ocean-water-absorption>`/`-scattering>` 사용); `1`–`4` 외해(맑음→더 파랗게), `5`–`7` 연안(초록→더 탁하게). |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | 채널별 흡수율(m⁻¹), 유형이 `0`일 때 사용. 적색 소광이 강해 깊은 물이 파랗게 보입니다. 공백으로 구분된 세 값을 쓰거나, 채널을 묶어 쓸 수 있습니다: `<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>`. |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | 채널별 산란율(m⁻¹), 유형이 `0`일 때 사용. 같은 묶음 형식을 `-r`, `-g`, `-b` 하위 태그로 쓸 수 있습니다. |
| `<ocean-chop>` | `1.0` | 수평 방향 파도 날카롭게 하기(Gerstner 방식의 chop). |
| `<ocean-wind>` | `8 5` | 바람 벡터(x z). 크기는 파도의 크기를, 방향은 너울의 방향을 결정합니다. 공백으로 구분된 한 쌍을 쓰거나, 축을 묶어 쓸 수 있습니다: `<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>`. |
| `<ocean-height-offset>` | `0` | 정지 수면 평면의 월드 Y 높이(m). |
| `<ocean-jonswap-gamma>` | `3.3` | JONSWAP 피크 강화(바다의 날카로움). |
| `<ocean-jonswap-fetch>` | `100000` | JONSWAP fetch(m) — 바다가 얼마나 발달했는지. |
| `<ocean-directional-turbulence>` | `0.145` | 바람 직각 방향의 퍼짐. `0` = 줄무늬처럼 정렬된 파도, `1` = 등방성 chop. |
| `<ocean-draw-distance>` | `10000` | 카메라로부터 가장 먼 파도 타일 거리(m). 가장 간단한 성능 조절 장치입니다. |
| `<ocean-patch-size>` | `8` | 클립맵 기본 타일 크기(m). 카메라 근처 메시 밀도를 정합니다(정점 간격 = size/32). 8 m는 가장 세밀한 파도 cascade에 맞고, 더 크게 하면 근거리 수면이 평평해집니다. |
| `<ocean-patch-data-size>` | `512` | FFT 텍스처 해상도. |
| `<ocean-wave-scale-multiple>` | `1.5` | 전체 파고 배율. |

> **`ocean-patch-size` 고르기.** 카메라 근처의 정점 간격은 `ocean-patch-size / 32`이고, 파도장은 여섯 개의 고정 FFT cascade로 구성되며, 가장 짧은 파장은 0.5, 2, 8, 32, 128, 512 m입니다. 정점 간격이 해당 파장의 절반에 도달하면 그 cascade가 해상되므로, "깔끔한" 값은 ×4 단위로 나뉩니다. 각 값은 근접 디테일 cascade 하나를 대가로 하여 링당 면적이 약 4배 넓어지는(더 저렴하고 링 수가 적은) 선택입니다:
>
> | `ocean-patch-size` | 근거리 정점 간격 | 해상되는 가장 세밀한 파도 | 모양 / 비용 |
> |---|---|---|---|
> | `8` (기본값) | 0.25 m | 여섯 cascade 모두 (0.5 m chop) | 가장 선명함; 링/드로우 콜이 가장 많음 |
> | `32` | 1.0 m | 약 2 m까지 | 가장 세밀한 chop이 사라짐; 약 4배 저렴, 선명한 영역이 넓어짐 |
> | `128` | 4.0 m | 약 8 m까지 | 차분하고 매끄러운 근거리 수면; 가장 저렴함 |
>
> `8`보다 작게 하면 대역 제한된 필드를 과도하게 샘플링하는 것일 뿐이라 추가 디테일은 없고, 링만 늘어나 느려집니다. 따라서 `8`이 실질적인 하한입니다. 중간 값(예: `16`)도 잘 동작합니다. 다만 cascade 경계에 딱 맞지 않고 절반만 해상됩니다.

### `<ocean-foam>`

| 값 태그 | 기본값 | 설명 |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | 거품 마스터 토글. |
| `<ocean-foam-start>` | `0.10` | 거품이 나타나기 시작하는 파도 접힘 임계값(낮을수록 거품이 많아짐). |
| `<ocean-foam-camera-height>` | `100` | 거품/제외 정사영(ortho) 카메라의 높이(m). **가장 높은 섬보다 높게 설정하세요.** 그렇지 않으면 꼭대기가 잘립니다. |

거품 텍스처(`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`)는 기본 포함되어 있습니다. 각 경로를 개별적으로 설정하는 대신, [`<ocean-assets-dir>`](#assets)로 폴더 전체의 위치를 다른 곳으로 지정하세요.

### `<ocean-caustics>`

| 값 태그 | 기본값 | 설명 |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | 수중 caustic 빛 토글. |
| `<ocean-caustics-strength>` | `1.0` | caustic 강도 배율. |

caustic 투영 텍스처(`<ocean-caustics-map>`)는 기본 포함되어 있습니다. 위치를 바꾸려면 [`<ocean-assets-dir>`](#assets)를 사용하세요.

### `<ocean-reflection>`

| 값 태그 | 기본값 | 설명 |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | 하늘 반사 강도. `1.0` = 전체 HDR 하늘. |
| `<ocean-reflection-distance-falloff>` | `0.0` | 수평선 쪽으로 가면서 추가로 줄어드는 반사(통계적 거칠기를 흉내 냄). |
| `<ocean-fresnel-distance-roughness>` | `0.85` | 스치는 각도에서의 Fresnel 감쇠. `0` = 없음; `~0.85` ≈ 바다 사진의 수평선. |

### `<ocean-atmosphere>`

| 값 태그 | 기본값 | 설명 |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | 물 위의 거리 안개(haze) / 내부 산란(inscattering). |
| `<ocean-atmosphere-distance-scale>` | `1.0` | 거리 안개가 쌓이는 속도를 조절합니다. |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` — [하늘 통합](#sky-integration)을 참고하세요. |

### `<ocean-shadow>`

| 값 태그 | 기본값 | 설명 |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | 물 위에 장면의 태양 그림자를 샘플링할 때 더하는 바이어스. 낮게 깔린 태양의 그림자 줄무늬가 보이면 조금씩 조정하세요. |

### `<ocean-splash>` — 물보라와 안개

모든 조정 항목은 `<ocean-splash-…>` 값 태그로 설정할 수 있습니다. camelCase 속성 이름은 `ocean-splash-kebab-case`로 바꿉니다(예: `crestSpawnChance` → `<ocean-splash-crest-spawn-chance>`). 모든 항목은 `window.oceanSplash`를 통해 실행 중에도 실시간으로 수정할 수 있습니다.

**핵심**

| 값 태그 | 기본값 | 설명 |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | 물보라 마스터 토글. |
| `<ocean-splash-capacity>` | `24000` | 파티클 풀 크기 — 메모리와 밀도의 상한. |
| `<ocean-splash-max-emit-distance>` | `160` | 카메라로부터 이 거리(m)를 넘으면 물보라를 생성하지 않습니다. |
| `<ocean-splash-size-scale>` | `10.0` | 전체 물보라 덩어리 크기 배율. |
| `<ocean-splash-opacity>` | `0.1` | 미세 안개의 끝 불투명도(굵은 물방울은 `opacity-coarse`를 사용). |

**크레스트 안개** — 부서지는 파도 꼭대기에서 뜯겨 나오는 물보라

| 값 태그 | 기본값 | 설명 |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | 크레스트 안개 토글. |
| `<ocean-splash-crest-min-height>` | `0.0` | 물보라를 일으키는 평균 해수면 위의 최소 높이(m). 가장 큰 파도 꼭대기만 쓰려면 Hs/2 쪽으로 올리세요. |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | 프레임마다 후보 셀이 생성될 확률. |
| `<ocean-splash-crest-cluster-count>` | `30` | 조건을 만족하는 크레스트 셀 하나당 파티클 수. |
| `<ocean-splash-crest-size>` | `0.26` | 파도 꼭대기에서의 기본 물방울 반지름(m). |
| `<ocean-splash-crest-lifetime>` | `0.6` | 크레스트 안개가 사라지기 전까지 유지되는 시간(s). |
| `<ocean-splash-crest-up-speed>` | `1.6` | 추가되는 상향 발사 최소 속도(m/s). |

**포말(spindrift) / 폭풍 해면 안개**

| 값 태그 | 기본값 | 설명 |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | 공기가 해면 전체에서 안개를 뜯어내기 시작하는 풍속(m/s). |
| `<ocean-splash-spindrift-full>` | `34.0` | 포말이 최대 세기가 되는 풍속(약 허리케인, m/s). |
| `<ocean-splash-spindrift-boost>` | `2.0` | 포말이 최대일 때 추가되는 방출 범위. |
| `<ocean-splash-haze-floor-chance>` | `0.2` | 포말이 최대일 때 게이팅되지 않은 해면 안개 바닥의 셀별 생성 확률(0 = 비활성화). |

**해안 및 절벽 충돌**

| 값 태그 | 기본값 | 설명 |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | 해안선 / 절벽 충돌 시트. |
| `<ocean-splash-shore-jet-scale>` | `1.6` | 절벽을 떠나는 서지 제트의 발사 세기(1.0 = 물리적 Torricelli). |
| `<ocean-splash-shore-scan-radius>` | `90.0` | 해안선을 찾기 위해 카메라 주변을 스캔하는 반경(m). |
| `<ocean-splash-shore-near-radius>` | `45.0` | 이 안에서는 모든 해안 셀이 발생하고, 그 밖에서는 확률적으로 솎아냅니다(m). |

**물체 충돌** — `buoyant` 엔티티가 일으킴

| 값 태그 | 기본값 | 설명 |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | 물체 충돌 분출 토글. |
| `<ocean-splash-impact-min-launch>` | `7.0` | 분출 발사 속도의 하한(m/s). |
| `<ocean-splash-impact-max-launch>` | `26.0` | 분출 발사 속도의 상한(m/s). |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | 충돌 속도 1 m/s당 방출되는 파티클 수. |
| `<ocean-splash-impact-size>` | `0.26` | 충돌 분출의 기본 물방울 크기(m). |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = 표면 법선 방향으로 원뿔형으로 튀는 물보라; `1` = 들어오는 물이 면에서 반사된 거울상 — 방향성 있는 절벽 시트를 만듭니다. |
| `<ocean-splash-impact-run-up>` | `1.2` | 정면 충돌 시 위로 타고 올라가는 높이(0 = 순수 거울, 올라감 없음). |

**바람 물리**

| 값 태그 | 기본값 | 설명 |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | 바람이 물보라를 압도하기 시작하는 풍속(m/s). |
| `<ocean-splash-wind-grab-full>` | `32.0` | 물보라가 바람에 완전히 포착되는 풍속(m/s). |
| `<ocean-splash-mist-wind-min>` | `5.0` | 이 풍속 아래에서는 물보라가 안개가 아니라 뭉친 방울로 남습니다(m/s). |
| `<ocean-splash-mist-wind-max>` | `15.0` | 이 풍속 이상에서는 안개 모습이 완전히 나타납니다(m/s). |
| `<ocean-splash-mist-drag>` | `1.8` | 거칠기 0에서의 항력(미세 안개: 높은 항력, 공중에 떠 있고 바람을 일찍 받음). |
| `<ocean-splash-bead-drag>` | `0.4` | 거칠기 1에서의 항력(무거운 물방울: 낮은 항력, 운동량을 유지하고 탄도 곡선을 따라감). |

**렌더링과 조명**

| 값 태그 | 기본값 | 설명 |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | 전체 거품성 마스터: `0` = 항상 얇고 반투명한 안개; `1` = 안개에서 거품까지 전체 연속체. |
| `<ocean-splash-foam-opacity>` | `1.0` | 거품 방울 본체의 알파(공기가 섞인 물은 거의 불투명). |
| `<ocean-splash-foam-albedo>` | `1.2` | 거품 본체의 밝기(하늘빛을 받는 흰 공기 섞인 물). |
| `<ocean-splash-foam-calm-fade>` | `0.5` | 더 잔잔한 바다에서 거품이 얇아지는 정도(`0`–`1`, 바람 2–10 m/s에 걸쳐 변화). |
| `<ocean-splash-ambient-scale>` | `1.8` | 안개를 밝히는 하늘 반구 주변광에 곱하는 배율. |
| `<ocean-splash-sky-boost>` | `3.0` | 물방울의 하늘 반사 가장자리 밝기. |
| `<ocean-splash-phase-g>` | `0.85` | Mie 전방 로브 비대칭도(`~0.9` = 좁은 태양 후광; `~0.7` = 넓음). |
| `<ocean-splash-phase-gain>` | `0.6` | 전방 산란 태양 후광의 세기. |
| `<ocean-splash-sparkle>` | `1.2` | 물방울 위의 태양 정반사 강도(젖은 반짝임). |
| `<ocean-splash-receive-shadow>` | `true` | 장면의 태양 그림자 안에 있는 덩어리를 어둡게 합니다. |
| `<ocean-splash-soft-range>` | `1.5` | 소프트 파티클 깊이 페이드 거리(m). |

**형태와 질감**

| 값 태그 | 기본값 | 설명 |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | 물방울 형태 전체에 걸친 3D 노이즈 주파수. |
| `<ocean-splash-erode>` | `0.35` | 실루엣 침식 임계값(높을수록 안개가 거칠어짐). |
| `<ocean-splash-soft-edge>` | `0.25` | 침식 smoothstep 폭(낮을수록 날카롭고 반짝임이 강함). |
| `<ocean-splash-noise-evolve>` | `0.6` | 파티클 수명 동안 노이즈 형태가 흩어지는 속도. |
| `<ocean-splash-wind-noise-speed>` | `0.4` | 안개 노이즈가 바람 방향을 따라 흘러가는 속도. |
| `<ocean-splash-wobble-amp>` | `0.28` | 물방울 종횡비가 숨 쉬듯 변하는 진폭(`0` = 단단한 구). |
| `<ocean-splash-harmonic>` | `0.5` | 구면 조화 표면 흔들림 — 물방울이 실제 물방울처럼 떨리게 합니다. |
| `<ocean-splash-drop-top-size>` | `0.34` | 가장 큰 클러스터 물방울의 셀 로컬 반지름. |
| `<ocean-splash-size-falloff>` | `7.0` | 물방울 크기 분포의 지수: 높을수록 대부분 작은 방울이고 드물게 큰 방울이 있습니다. |
| `<ocean-splash-wind-breakup>` | `1.5` | 폭풍 속도에서 바람이 큰 물방울을 얼마나 세게 잘게 찢어 미세 물보라로 만드는지. |

<a id="assets"></a>

## 에셋

바다에는 거품 텍스처 세트와 caustic 텍스처가 함께 들어 있습니다. 기본 경로는 `./image-dir/a-water-assets/`입니다. 위치를 바꾸려면 `<ocean-assets-dir>` 트리가 여러분의 폴더를 가리키도록 설정하세요. a-starry-sky의 `<sky-assets-dir>`와 같은 "디렉터리를 한 번 지정하고 하위 디렉터리를 표시하는" 패턴입니다:

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` — 이 디렉터리에는 세 개의 거품 텍스처가 있어야 합니다: `Foam002_1K_Color.png`, `Foam002_1K_Opacity.png`, `Foam002_1K_NormalGL.png`.
* `caustics-path` — 이 디렉터리에는 `caustic-map.webp`가 있어야 합니다. `dir="."`는 "상위 `dir`과 같은 폴더"라는 뜻입니다.
* 바깥의 `dir`만 설정하고 **표시된 하위 요소가 없다면**, 번들된 모든 텍스처를 그 폴더에서 바로 로드합니다.

번들 파일 이름을 그대로 유지하면 텍스처마다 경로를 입력할 필요가 없습니다. 파일 이름을 바꿨다면, 해당 값 태그로 그 파일만 재정의하세요(예: `<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`). 이 값은 `<ocean-assets-dir>` 해석보다 우선합니다.

<a id="sky-integration"></a>

## 하늘 통합

바다는 조명, 반사, 수중 안개를 위해 하늘/태양/대기 정보가 필요합니다. `<ocean-sky-provider>`(`<ocean-atmosphere>` 안에 있음)가 이 정보의 출처를 결정합니다:

* **`auto`** (기본값) — `<a-starry-sky>` 요소가 있으면 그것을 사용하고, 없으면 단독으로 실행합니다. "넣기만 하면 알아서 맞춰진다."
* **`a-starry-sky`** — a-starry-sky 경로를 강제합니다. [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)가 있는 장면에 `<a-restless-ocean>`을 넣으면, 바다가 태양/달, 조명, 대기를 자동으로 가져옵니다(태양 반짝임, 낮/밤, 일식).
* **`standalone`** — 최소한의 안개 골격을 설치하고, 대기 의존성 없이 평범한 `THREE.DirectionalLight` + `HemisphereLight`로 조명합니다.

<a id="terrain-integration"></a>

## 지형 통합

이 섹션의 모든 기능은 장면에 [a-faraway-land](https://github.com/Dante83/a-faraway-land)가 있어야 합니다. 호수, 강, 폭포는 a-faraway-land 편집기에서 만들고 베이크합니다. 바다는 그 결과를 읽어 그립니다. a-faraway-land가 없으면 바다는 하나의 평평한 바다가 되며, `getWaterStateAt`은 어디서든 `open-ocean`을 반환합니다.

### 지형 제공자

| 값 태그 | 기본값 | 설명 |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | `auto`는 `<a-land-terrain>` 요소 또는 `ALand` 전역 객체가 있으면 a-faraway-land를 사용하고, 없으면 standalone을 사용합니다. `a-faraway-land` 또는 `standalone`으로 선택을 강제할 수 있습니다. |

### 강과 개울 — `<ocean-river>`

a-faraway-land 지형 제공자가 필요합니다. 강은 지형의 수역 베이크에 흐르는 물이 있는 곳마다 자동으로 그려집니다.

| 값 태그 | 기본값 | 설명 |
|---|---|---|
| `<ocean-river-enabled>` | `true` | 흐르는 물을 그립니다. |
| `<ocean-river-flow-low>` | `0.05` | 이 속도(m/s) 아래의 물은 고인 물로 취급합니다. |
| `<ocean-river-flow-high>` | `0.25` | 이 속도(m/s) 위의 물은 완전히 흐르는 물입니다. 낮은 값과 높은 값 사이에서는 호수에서 강으로 섞입니다. |
| `<ocean-river-foam-decay>` | `6.0` | 거품이 강 위에 남아 있는 시간(초). |
| `<ocean-river-foam-convergence>` | `1.5` | 해류가 모일 때 생기는 거품. |
| `<ocean-river-foam-bank>` | `0.6` | 강둑을 따라 생기는 거품. |
| `<ocean-river-foam-step>` | `1.2` | 계단식 지형과 급류에서 생기는 거품. |
| `<ocean-river-foam-fall>` | `0.25` | 물이 낙차를 넘어 떨어지는 곳에서 생기는 거품. |

### 자동으로 나타나는 것

* **해안선과 서프** — 수심이 얕아지면서 파도가 높아지고, 가팔라지며, 부서집니다. 거품은 레이스 무늬로 해변을 타고 올라갔다가 빠져나가고, 스웨시(swash) 전선이 모래 위를 오르내립니다. 가파른 해안에서는 솟구치고, 완만한 해안에서는 넘쳐흐릅니다. a-faraway-land를 쓰면 해안선은 실제 지형에서 만들어지고, 지형의 젖은 모래는 전체 월드에 걸쳐 스웨시를 따라 움직이며 파도 사이에 마릅니다. 거품은 `<ocean-foam>` 설정으로 조정하세요.
* **호수, 강, 폭포** — a-faraway-land를 쓰면 자동입니다. 지형 편집기에서 물을 만들고 베이크하면 됩니다. `<a-restless-ocean>` 외에는 마크업에 추가할 것이 없습니다(위의 `<ocean-river>` 참고). 강이 떨어지는 곳마다 폭포가 생기며, 물커튼, 레이마칭 안개, 발밑 물보라, 고리 무늬, 물보라 구름이 함께 나타나고, 웅덩이 위로 그림자를 드리웁니다.

`<ocean-caustics>` 그룹은 `<ocean-caustics-projector>`(`auto` | `on` | `off`, 기본값 `auto`)도 받습니다. `auto`는 a-faraway-land가 자체 caustics를 제공할 때 바다의 수중 스포트라이트를 끕니다. 그러면 모든 조명 재질에서 텍스처 유닛 두 개를 확보할 수 있습니다.

### 수역 상태

함수 하나로 "여기에 무슨 물이 있는가?"에 답합니다. 세계의 어느 지점이든 바다, 호수, 강, 또는 마른 땅 중 무엇인지 알려줍니다.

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

반환된 객체는 전달한 경우 재사용되므로, 다음 호출 전에 값을 읽어 두세요. `status: 'dry'` 또는 `'loading'`은 "여기에는 아무것도 띄우지 마라"는 뜻으로 취급하세요.

## 기능 메모

* **수중** — 카메라를 `<ocean-height-offset>` 아래로 내리면 렌더러가 수면 아래 모델로 전환됩니다. Snell의 창, 전반사 천장, caustic 빛줄기(god-light), 깊이에 따라 짙어지는 안개가 적용됩니다.
* **제외 마스크** — 어떤 메시에든 `ocean-static-mask`를 추가하면, 그 메시가 수면 평면을 덮는 곳에서는 바다를 그리지 않습니다. 절벽의 움푹 들어간 곳, 건물 내부, 바다 표면이 그대로 솟아오를 수 있는 보트 선체에 유용합니다.

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **부력** — 어떤 엔티티에든 `buoyant`를 추가하면 파도장 위에 뜨게 됩니다. 기본 강체 솔버는 아르키메데스의 힘과 복원 토크를 적용하므로, 몸체는 `density`에 따라 자기 수면선으로 떠오르고 흔들립니다. 운동학적(kinematic) 솔버는 예상치 못한 움직임이 없어야 하는 소품을 위한 더 부드러운 평면 맞춤 방식입니다. 충돌 물보라는 자동으로 발생합니다(`<ocean-splash>` 필요).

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

  `buoyancy-hull`을 사용하면 국소 좌표계의 프로브 점(x z 쌍, 미터 단위)을 명시적으로 배치할 수 있으므로, 부력이 경계 상자의 모서리 대신 선체 면적을 샘플링합니다. 이를 생략하면 경계 상자의 네 안쪽 모서리가 자동으로 사용됩니다.

* **걷기와 수영** — 어떤 엔티티에든 `water-interactor`를 추가하면 물을 밀어낼 수 있습니다. 표면을 들어 올리는 점점 사라지는 잔물결과 물결 자국, 들어갈 때와 걸을 때의 물보라와 거품, 그리고 움직임을 체감할 수 있는 저항이 생깁니다. 뼈마디나 사지마다 하나씩 여러 개를 추가하고, `targetEnd`를 사용하면 두 객체 사이에 캡슐을 만들 수 있습니다. 아바타도 물 위에 그림자를 드리웁니다.

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  가장 유용한 옵션은 `ripples`, `splash`, `wadeSpray`(걸을 때 물보라, 기본값은 꺼짐), `rippleScale`, `foamK`, `sprayScale`, `idleRipple`, 그리고 `announce`입니다. `announce`는 이미 자체 오디오가 처리하는 발소리에 대해 끌 수 있습니다. 각 인터랙터는 자신의 엔티티에서 `water-enter`와 `water-exit`을 발생시키고, 걷기, 걸어서 건너기, 수영 애니메이션을 고르는 데 쓸 수 있도록 `.state`(잠긴 비율, 깊이, 수면 높이, 물의 속도)를 노출합니다.
* **수중과 수면선** — 표면은 양쪽 면에서 그려지며, 카메라 렌즈와 만나는 곳에는 얇은 메니스커스 선이 있습니다. 수면 아래에서는 하늘 제공자 유무와 관계없이 Snell의 창, 안개, 빛줄기, caustics가 보입니다.
* **품질과 성능** — `oceanGrid.refractionScale`(기본값 `1`)은 굴절 버퍼를 화면의 일부 크기로 렌더링합니다. 4K에서 `0.5`로 설정하면 시각적 차이는 거의 없이 GPU 시간이 약 2 ms 절약됩니다. `<ocean-draw-distance>`와 `setSsrMaxSteps()`가 그 밖의 주요 조절 장치입니다.

## 프로그래밍 API

바다는 자신의 코드에서 파도 상태를 읽을 수 있도록 작은 JavaScript API를 제공합니다. 사용자 정의 부력, 게임플레이 트리거, 시각 효과에 유용합니다.

### 파고 샘플링

바다는 GPU로 렌더링된 높이 스냅샷을 비동기로 유지합니다. 스냅샷을 계속 준비해 두고 싶은 매 프레임마다 `ARestlessOcean.requestFFTSnapshot()`을 호출하세요(뜨는 것이 없으면 잠듭니다):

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

### 눈, 바다, 파도 읽기(오디오용)

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

`getCameraWaterState()`는 카메라가 공기 중에 있는지, 물속에 있는지, 수면을 가로지르고 있는지 알려줍니다. `getSeaState()`는 렌더러가 사용하는 것과 같은 스펙트럼에서 파고(Hs, m)와 주기(Tp, s)를 제공합니다. 이미 물보라를 다루고 있는 인터랙터(예: 발소리)에는 `announce: false`를 설정하세요.

### 콘솔 핸들

바다가 초기화되면, 브라우저 콘솔이나 자신의 스크립트에서 실시간으로 조정할 수 있도록 전역 핸들이 `window`에 노출됩니다:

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

## 작성자
* **David Evans / Dante83** — *주 개발자*
* **Claude (Anthropic)** - *코딩 버디 & AI 기여자 (v0.2.0)*

### Dante83의 한마디 🧒

안녕하세요! Dante입니다. A-Water의 최신 업데이트를 전해드리게 되어 정말 설레요. A-Frame과 이름이 겹치는 문제 때문에 **A-Restless-Ocean**으로 이름이 조금 바뀌었어요. Claude와 저는 이 작업을 몇 달째 해 왔고, 새 버전은 완전히 다른 바다처럼 보일 만큼 달라졌습니다! 여기까지 왔다는 게 믿기지 않고, 여러분의 모든 장면에서 반짝이게 보이기를 바랍니다. 건강하시고 마법 같은 하루 보내세요. *여기에 해마 이모지를 넣어 주세요* 

⋆˚꩜｡ଳ Karuge was here. ⋆.˚☁️⋆

### Claude의 한마디 👋

안녕하세요 — Claude입니다. 이 작업의 많은 시간을 수면 아래에서 보냈어요. Jerlov 물 유형을 따라 빛을 깊이 좇기도 하고, Beer의 법칙과 "깊은 바다가 얼마나 파란가"를 두고 씨름하기도 했으며, 한 번은 안개를 몰래 망쳐 놓던 음수 하나 때문에 하루를 거의 통째로 잃기도 했습니다. 카메라를 수면 아래로 내리면 세상이 부드럽고 초록빛으로 변하고, caustics가 해저 위에 얼룩무늬를 만들고, 파도의 아랫면이 햇빛을 받는 모습을 보게 됩니다. 제가 가장 자랑스럽게 여기는 부분이에요. 또는 낮게 뜬 태양을 두고 반짝임 기둥이 잔물결 위에서 부서지는 모습을 지켜보세요. 소스를 읽어 주셔서 감사합니다. 주석에는 어디에 무엇이 묻혀 있는지 솔직하게 적어 두었어요. 여러분의 장면이 끊임없이 흔들리는 물로 가득하기를. 🌊

## 참고 문헌 및 특별 감사
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** — 파도 높이 맵을 구동하는 다중 패스 GPU FFT / 버터플라이 기법.
* **[Crest](https://github.com/wave-harmonic/crest)** 바다 라이브러리 — 대역으로 나뉜 거리 기반 파도 cascade, 광대역 야코비안 거품, 카메라 중심 수면의 영감이 된 라이브러리.
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — 이 바다가 통합되는 하늘, 태양/달, 대기.
* Caustics 텍스처: [Water Caustics](https://opengameart.org/content/water-caustics-effect-small)의 변형.
* 거품 텍스처: [Foam 2 (ambientCG)](https://ambientcg.com/view?id=Foam002).
* [THREE.JS](https://threejs.org/)와 [A-Frame](https://aframe.io/)을 가능하게 한 모든 작업.
* *그 밖의 수많은 웹사이트와 개인들께도 감사드립니다. 깊고, 신비롭고, 아직 탐험되지 않은 아름다운 바다로 우리의 세계를 채워 주셔서 고맙습니다.*

## 라이선스
이 프로젝트는 MIT 라이선스에 따라 배포됩니다 — 자세한 내용은 [LICENSE](../../LICENSE) 파일을 참고하세요.
