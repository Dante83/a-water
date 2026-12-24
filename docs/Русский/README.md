[🇬🇧 English](../../README.md) · [🌍 Русский ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean (ранее *a-water*) — это готовый к подключению **процедурный океан** для
[A-Frame Web Framework](https://aframe.io/). Один тег `<a-restless-ocean>` даёт
вам FFT-поле волн во всю линию горизонта с физически обоснованным цветом воды,
отражениями, самозатенением, пеной, каустикой, брызгами и спреем, а также полноценным
подводным рендерингом. Он интегрируется с [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)
для согласованного неба, солнца и атмосферы или работает автономно.

> **Внимание:** это тяжёлый рендерер реального времени — ему нужна достаточно мощная настольная видеокарта.
> Он не предназначен для мобильных телефонов.

**Требования к GPU:** океану нужно 16 текстурных блоков (`MAX_TEXTURE_IMAGE_UNITS`): столько гарантирует WebGL2 и столько же, не больше, дают браузеры в Windows. [a-faraway-land](https://github.com/Dante83/a-faraway-land) по-прежнему требует 32: в сцене с ним на устройстве с 16 блоками часть объектов не отрисуется. Проверить свои значения можно на [webglreport.com](https://webglreport.com/?v=2) в разделе «Max Texture Image Units».

## Работа с другими библиотеками

Океан прекрасно работает и сам по себе. Поместите его рядом с соседней библиотекой — он найдёт её и включит
соответствующие возможности без дополнительной настройки.

| Если в сцене есть | Океан автоматически… |
| --- | --- |
| ничего другого | работает автономно: плоская водная поверхность на `<ocean-height-offset>`, свет от вашего `DirectionalLight` + `HemisphereLight`, эффекты у берега от видимых ему террейн-мешей. |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | берёт солнце, луну, атмосферу и туман из неба. Облака неба отбрасывают тень на море, дно и водопады и появляются в отражениях. См. [Интеграция с небом](#sky-integration). |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land) (a-faraway-land) | читает запечённые данные воды ландшафта и рисует **озёра** на заданном уровне, **реки и ручьи** с течением и пеной, **водопады** с туманом и брызгами у подножия, а также **устья рек**, которые направляют шлейфы в море. Он также формирует **прибой** на реальной береговой линии, даёт ландшафту **мокрый песок**, который следует за каждой волной, и передаёт каустику ландшафту. См. [Интеграция с ландшафтом](#terrain-integration). |

Оба провайдера по умолчанию работают в режиме `auto`, поэтому `<ocean-sky-provider>` или
`<ocean-terrain-provider>` нужно задавать, только если вы хотите принудительно выбрать вариант.

<a id="prerequisites"></a>

## Предварительные требования

Создано для [A-Frame](https://aframe.io/) **1.8.0+** и браузера с поддержкой WebGL2.

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) настоятельно рекомендуется.** Это не обязательное
требование — океан определяет его отсутствие и работает автономно, — но вода отражает и освещается от неба, поэтому
именно a-starry-sky делает её лучшей: он предоставляет солнце/луну, освещение и атмосферу и открывает
блики солнца, смену дня и ночи, затмения и согласованный туман под водой. См. [Интеграция с небом](#sky-integration).

## Установка

Скопируйте `dist/a-restless-ocean.v0.3.1.min.js` в свой проект, а содержимое папки `assets/` — в `image-dir/a-water-assets/`. Это текстуры пены и карта каустики — они должны быть доступны по пути `./image-dir/a-water-assets/` относительно вашего HTML-файла, либо вы можете указать другой путь через `<ocean-assets-dir>` (см. [Ресурсы](#assets)).

Сборка из исходников: версия хранится в `src/python/version.txt` (просто `0.3.1`). Измените её и запустите `python3 src/python/make-combined.py`. Скрипт создаст версионированные `.js`/`.min.js`, перезапишет стабильные копии `.master.js`/`.master.min.js` и удалит файлы предыдущей версии из `dist/`.

**Автономно (без неба):**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.1.min.js"></script>
```

**С [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — настоятельно рекомендуется;
см. [Предварительные требования](#prerequisites). Загрузите его до океана, затем свяжите их между собой:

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

`<a-scene light="defaultLightsEnabled: false">` позволяет a-starry-sky управлять всем освещением.
Параметр `<ocean-sky-provider>` океана по умолчанию равен `auto`, поэтому дополнительная настройка не нужна — он
находит элемент `<a-starry-sky>` при запуске.

## Быстрый старт

Добавьте `<a-restless-ocean>` в свою сцену и убедитесь, что есть камера — океан
следует за основной камерой сцены, поэтому всегда окружает зрителя:

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

Этого достаточно, чтобы получить анимированный бесконечный океан. Всё, что ниже, — необязательная настройка.

## Галерея — посмотрите в действии

Самый быстрый способ почувствовать океан — посмотреть, как он движется. У каждого образа ниже есть
**живое демо — перейдите по ссылке и полетайте вокруг**, затем скопируйте его фрагмент как отправную точку. Сочетайте каждый с собственными островными/сценическими ресурсами
и `<a-starry-sky>` для неба.

| № | Образ | Что демонстрирует | Демо |
|---|---|---|---|
| 1 | Тропическая лагуна | чистое мелководье + каустика | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | Открытый синий океан | цвет глубинной воды | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | Шторм на Северном море | барашки + брызги | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | Стеклянный рассвет | зеркальные отражения | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | Карибские отмели | сильная каустика + пена | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | Арктические сумерки | длинные тени от низкого солнца | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | Закатное золото | столб бликов солнца | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | Мутная гавань | прибрежная мутность | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | Подводный риф | вид из-под поверхности | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | Штормовой шквал с барашками | максимум брызг с гребней | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | Лунный штиль | ночное отражение | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | Почти тихий день | лёгкий бриз, острова для исследования | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

В [полном списке демо](https://code-panda.com/examples/a-restless-ocean/) есть и остальные сцены на Checkerboard Islands.

### 1. Тропическая лагуна
Чистое, спокойное бирюзовое мелководье с яркой каустикой. — [демо](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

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

### 2. Открытый синий океан
Глубокий темно-синий с ровной средней зыбью. — [демо](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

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

### 3. Шторм на Северном море
Серая, продуваемая ветром вода с сильными барашками и брызгами. — [демо](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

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

### 4. Стеклянный рассвет
Почти неподвижная, зеркально гладкая вода с чёткими отражениями. — [демо](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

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

### 5. Карибские отмели
Яркая бирюза с сильной каустикой и пеной у берега. — [демо](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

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

### 6. Арктические сумерки
Холодная тёмная вода под низким солнцем с длинными тенями. — [демо](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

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

### 7. Закатное золото
Создано, чтобы показать столб бликов солнца. — [демо](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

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

### 8. Мутная гавань
Зелёная прибрежная вода с короткой видимостью под водой. — [демо](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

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

### 9. Подводный риф
Опустите камеру под поверхность, чтобы увидеть потолок и каустику. — [демо](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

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

### 10. Штормовой шквал с барашками
Максимум брызг, пена срывается с поверхности. — [демо](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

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

### 11. Лунный штиль
Тихая ночная вода (сочетайте с ночным `<a-starry-sky>`). — [демо](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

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

### 12. Почти тихий день
Лёгкий бриз над Checkerboard Islands летним днём. Пешком или в полёте, со звуком (большая загрузка) — [демо](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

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

## Настройка

Всё настраивается группами дочерних элементов, как в a-starry-sky: один элемент `<ocean-…>`
на каждый параметр, его значение задаётся текстовым содержимым элемента, сгруппированным под
соответствующим родителем `<ocean-water>` / `<ocean-foam>` / …:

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

> **Компактная форма через атрибуты** — те же параметры принимают синтаксис атрибутов `<ocean-water type="5" chop="1.0">`
> на элементе группы, либо плоскую строку атрибута `ocean-state` на самом
> элементе `<a-restless-ocean>`:
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> Плоские ключи используют подчёркивания и совпадают с именами тегов значений `<ocean-…>` (например,
> `draw_distance`, `wave_scale_multiple`, `fresnel_distance_roughness`).
> Здесь описана форма с дочерними тегами значений выше.

### `<ocean-water>` — поле волн и водная толща

| Тег значения | По умолчанию | Описание |
|---|---|---|
| `<ocean-water-type>` | `0` | Пресет типа воды по Джерлову. `0` = пользовательский (используйте `<ocean-water-absorption>`/`-scattering>`); `1`–`4` открытый океан (от чистого к синему), `5`–`7` прибрежные (от зелёного к мутному). |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | Поканальное поглощение (м⁻¹), используется при типе `0`. Сильное красное ослабление делает глубокую воду синей. Используйте тройку через пробел или сгруппируйте каналы: `<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>`. |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | Поканальное рассеяние (м⁻¹), используется при типе `0`. Та же сгруппированная форма доступна с подтегами `-r`, `-g`, `-b`. |
| `<ocean-chop>` | `1.0` | Горизонтальное заострение волн (резкость в духе Герстнера). |
| `<ocean-wind>` | `8 5` | Вектор ветра (x z). Величина задаёт размер волн; направление ориентирует зыбь. Используйте пару через пробел или сгруппируйте оси: `<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>`. |
| `<ocean-height-offset>` | `0` | Мировая координата Y спокойной водной поверхности (м). |
| `<ocean-jonswap-gamma>` | `3.3` | Усиление пика JONSWAP (резкость моря). |
| `<ocean-jonswap-fetch>` | `100000` | Разгон JONSWAP (м) — насколько развито море. |
| `<ocean-directional-turbulence>` | `0.145` | Поперечный к ветру разброс. `0` = полосатые выровненные волны, `1` = изотропная рябь. |
| `<ocean-draw-distance>` | `10000` | Самые дальние волновые тайлы от камеры (м). Самый простой рычаг производительности. |
| `<ocean-patch-size>` | `8` | Размер базового тайла клипмапа (м); задаёт плотность сетки вблизи камеры (шаг вершин = size/32). 8 м соответствует самому мелкому волновому каскаду; большие значения сглаживают поверхность вблизи. |
| `<ocean-patch-data-size>` | `512` | Разрешение текстуры FFT. |
| `<ocean-wave-scale-multiple>` | `1.5` | Общий множитель высоты волн. |

> **Выбор `ocean-patch-size`.** Шаг вершин вблизи камеры равен `ocean-patch-size / 32`, а волновое поле
> строится из шести фиксированных FFT-каскадов, самые короткие длины волн которых равны 0.5, 2, 8,
> 32, 128, 512 м. Значение разрешает каскад, когда его шаг достигает половины этой длины волны,
> поэтому «чистые» значения идут с шагом ×4 — каждое обменивает один каскад детализации вблизи на ~4×
> большую площадь на кольцо (дешевле, меньше колец):
>
> | `ocean-patch-size` | Шаг вершин вблизи | Самые мелкие разрешённые волны | Вид / стоимость |
> |---|---|---|---|
> | `8` (по умолчанию) | 0.25 м | все шесть каскадов (0.5 м рябь) | самый чёткий; больше всего колец/вызовов отрисовки |
> | `32` | 1.0 м | до ~2 м | убирает самую мелкую рябь; ~4× дешевле, больше чёткая зона |
> | `128` | 4.0 м | до ~8 м | спокойная, гладкая поверхность вблизи; самое дешёвое |
>
> Значения ниже `8` лишь пересэмплируют полосно-ограниченное поле — без дополнительной детализации, больше колец, медленнее — поэтому
> 8 — практический минимум. Промежуточные значения (например, `16`) работают нормально; они просто частично разрешают
> каскад вместо попадания на границу.

### `<ocean-foam>`

| Тег значения | По умолчанию | Описание |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | Главный переключатель пены. |
| `<ocean-foam-start>` | `0.10` | Порог складки волны, при котором появляется пена (меньше = больше пены). |
| `<ocean-foam-camera-height>` | `100` | Высота ортографической камеры пены/исключения (м). **Поднимите её выше вашего самого высокого острова**, иначе верхушка будет обрезана. |

Текстуры пены (`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`) поставляются в комплекте;
чтобы переместить всю папку, укажите другой путь через [`<ocean-assets-dir>`](#assets), а не
задавайте каждый путь отдельно.

### `<ocean-caustics>`

| Тег значения | По умолчанию | Описание |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | Переключатель подводного каустического света. |
| `<ocean-caustics-strength>` | `1.0` | Множитель интенсивности каустики. |

Текстура проекции каустики (`<ocean-caustics-map>`) поставляется в комплекте; переместите её через
[`<ocean-assets-dir>`](#assets).

### `<ocean-reflection>`

| Тег значения | По умолчанию | Описание |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | Сила отражения неба. `1.0` = полное HDR-небо. |
| `<ocean-reflection-distance-falloff>` | `0.0` | Дополнительное ослабление отражения к горизонту (имитирует статистическую шероховатость). |
| `<ocean-fresnel-distance-roughness>` | `0.85` | Спад Френеля на скользящих углах. `0` = нет; `~0.85` ≈ горизонт, как на фото океана. |

### `<ocean-atmosphere>`

| Тег значения | По умолчанию | Описание |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | Дистанционная дымка / внутреннее рассеяние на воде. |
| `<ocean-atmosphere-distance-scale>` | `1.0` | Масштабирует скорость накопления дистанционной дымки. |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` — см. [Интеграция с небом](#sky-integration). |

### `<ocean-shadow>`

| Тег значения | По умолчанию | Описание |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | Аддитивное смещение при выборке тени солнца сцены на воде. Подстройте, если видна полоса тени от низкого солнца. |

### `<ocean-splash>` — брызги и туман

Каждый параметр задаётся как тег значения `<ocean-splash-…>` — имя свойства в camelCase переводится в
`ocean-splash-kebab-case` (например, `crestSpawnChance` → `<ocean-splash-crest-spawn-chance>`).
Все они остаются редактируемыми во время работы через `window.oceanSplash`.

**Основное**

| Тег значения | По умолчанию | Описание |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | Главный переключатель брызг. |
| `<ocean-splash-capacity>` | `24000` | Размер пула частиц — предел памяти и плотности. |
| `<ocean-splash-max-emit-distance>` | `160` | Не испускать брызги дальше этого расстояния от камеры (м). |
| `<ocean-splash-size-scale>` | `10.0` | Общий множитель размера облачков брызг. |
| `<ocean-splash-opacity>` | `0.1` | Конечная непрозрачность тонкого тумана (крупные капли используют `opacity-coarse`). |

**Туман гребней** — брызги, срываемые с вершин ломающихся волн

| Тег значения | По умолчанию | Описание |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | Переключатель тумана гребней. |
| `<ocean-splash-crest-min-height>` | `0.0` | Минимальная высота над средним уровнем моря для разбрызгивания (м). Поднимайте к Hs/2, чтобы брались только самые большие гребни. |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | Вероятность появления в каждой кандидатной ячейке на каждом кадре. |
| `<ocean-splash-crest-cluster-count>` | `30` | Частиц на подходящую ячейку гребня. |
| `<ocean-splash-crest-size>` | `0.26` | Базовый радиус капли у гребня (м). |
| `<ocean-splash-crest-lifetime>` | `0.6` | Сколько живёт туман гребня до затухания (с). |
| `<ocean-splash-crest-up-speed>` | `1.6` | Аддитивный нижний порог скорости подъёма (м/с). |

**Спиндрифт / штормовая дымка над поверхностью**

| Тег значения | По умолчанию | Описание |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | Скорость ветра, при которой воздух начинает срывать туман со всей поверхности (м/с). |
| `<ocean-splash-spindrift-full>` | `34.0` | Скорость ветра, при которой спиндрифт в полную силу (~ураган, м/с). |
| `<ocean-splash-spindrift-boost>` | `2.0` | Дополнительное покрытие эмиссией при полном спиндрифте. |
| `<ocean-splash-haze-floor-chance>` | `0.2` | Вероятность появления в ячейке для нерегулируемого нижнего слоя дымки поверхности при полном спиндрифте (0 = отключено). |

**Удар о берег и утёс**

| Тег значения | По умолчанию | Описание |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | Слои ударов о берег / утёс. |
| `<ocean-splash-shore-jet-scale>` | `1.6` | Сила выброса струи волны, уходящей от утёса (1.0 = физическая формула Торричелли). |
| `<ocean-splash-shore-scan-radius>` | `90.0` | Радиус вокруг камеры для поиска береговой линии (м). |
| `<ocean-splash-shore-near-radius>` | `45.0` | Внутри этого радиуса срабатывает каждая береговая ячейка; дальше ячейки прореживаются вероятностно (м). |

**Удары объектов** — управляются сущностями `buoyant`

| Тег значения | По умолчанию | Описание |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | Переключатель всплесков от ударов объектов. |
| `<ocean-splash-impact-min-launch>` | `7.0` | Нижний порог скорости выброса всплеска (м/с). |
| `<ocean-splash-impact-max-launch>` | `26.0` | Верхний предел скорости выброса всплеска (м/с). |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | Частиц испускается на м/с скорости удара. |
| `<ocean-splash-impact-size>` | `0.26` | Базовый размер капель для всплесков от ударов (м). |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = брызги конусом вверх по нормали поверхности; `1` = зеркало входящей воды, отражённое от грани — даёт направленные «утёсные» завесы. |
| `<ocean-splash-impact-run-up>` | `1.2` | Подъём вверх по стене при лобовом ударе (0 = чистое зеркало, без подъёма). |

**Физика ветра**

| Тег значения | По умолчанию | Описание |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | Скорость ветра, при которой воздух начинает перебарывать брызги (м/с). |
| `<ocean-splash-wind-grab-full>` | `32.0` | Скорость ветра, при которой брызги полностью захвачены ветром (м/с). |
| `<ocean-splash-mist-wind-min>` | `5.0` | Ветер ниже этого уровня удерживает брызги в виде связных капель, а не тумана (м/с). |
| `<ocean-splash-mist-wind-max>` | `15.0` | Ветер на этом уровне и выше даёт полный вид тумана (м/с). |
| `<ocean-splash-mist-drag>` | `1.8` | Сопротивление при грубости 0 (тонкий туман: высокое сопротивление, висит в воздухе, рано ловит ветер). |
| `<ocean-splash-bead-drag>` | `0.4` | Сопротивление при грубости 1 (тяжёлая капля: низкое сопротивление, сохраняет импульс, следует баллистической дуге). |

**Рендеринг и освещение**

| Тег значения | По умолчанию | Описание |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | Главный регулятор пенистости: `0` = всегда тонкий полупрозрачный туман; `1` = полный континуум от тумана до пены. |
| `<ocean-splash-foam-opacity>` | `1.0` | Непрозрачность тела капли пены (аэрированная вода почти непрозрачна). |
| `<ocean-splash-foam-albedo>` | `1.2` | Яркость тела пены (белая аэрированная вода, освещённая небом). |
| `<ocean-splash-foam-calm-fade>` | `0.5` | Насколько более спокойное море истончает пену (`0`–`1`, нарастает при ветре 2–10 м/с). |
| `<ocean-splash-ambient-scale>` | `1.8` | Множитель к небесному полусферическому окружающему свету, освещающему туман. |
| `<ocean-splash-sky-boost>` | `3.0` | Яркость отражения неба по ободку водяных капель. |
| `<ocean-splash-phase-g>` | `0.85` | Асимметрия переднего лепестка рассеяния Ми (`~0.9` = узкий ореол солнца; `~0.7` = широкий). |
| `<ocean-splash-phase-gain>` | `0.6` | Сила ореола солнца при рассеянии вперёд. |
| `<ocean-splash-sparkle>` | `1.2` | Яркость солнечного блика на водяных каплях (мокрый блеск). |
| `<ocean-splash-receive-shadow>` | `true` | Затемнять облачка, попадающие в тень солнца сцены. |
| `<ocean-splash-soft-range>` | `1.5` | Расстояние затухания по глубине для мягких частиц (м). |

**Форма и текстура**

| Тег значения | По умолчанию | Описание |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | Частота 3D-шума по форме капли. |
| `<ocean-splash-erode>` | `0.35` | Порог эрозии силуэта (больше = зернистее туман). |
| `<ocean-splash-soft-edge>` | `0.25` | Ширина сглаживания эрозии (меньше = резче, искристее). |
| `<ocean-splash-noise-evolve>` | `0.6` | Скорость, с которой форма шума растворяется за время жизни частицы. |
| `<ocean-splash-wind-noise-speed>` | `0.4` | Скорость, с которой шум дымки смещается по направлению ветра. |
| `<ocean-splash-wobble-amp>` | `0.28` | Амплитуда «дыхания» пропорций капли (`0` = жёсткая сфера). |
| `<ocean-splash-harmonic>` | `0.5` | Колебание поверхности сферическими гармониками — капли подрагивают, как настоящие водяные бусины. |
| `<ocean-splash-drop-top-size>` | `0.34` | Локальный для ячейки радиус самой большой капли в кластере. |
| `<ocean-splash-size-falloff>` | `7.0` | Показатель распределения размеров капель: больше = в основном мелкие капли с редкими крупными. |
| `<ocean-splash-wind-breakup>` | `1.5` | Насколько сильно нарастающий ветер дробит крупные капли в мелкие брызги на штормовых скоростях. |

<a id="assets"></a>

## Ресурсы

Океан поставляется с набором текстур пены и текстурой каустики. По умолчанию они находятся в
`./image-dir/a-water-assets/`. Чтобы переместить их, укажите дерево `<ocean-assets-dir>` на
свою папку — тот же шаблон «задайте каталог один раз и отметьте подкаталоги», что и
`<sky-assets-dir>` у a-starry-sky:

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` — в каталоге лежат три текстуры пены: `Foam002_1K_Color.png`,
  `Foam002_1K_Opacity.png`, `Foam002_1K_NormalGL.png`.
* `caustics-path` — в каталоге лежит `caustic-map.webp`. `dir="."` означает «та же папка,
  что и родительский `dir`».
* Если задан только внешний `dir` **без** отмеченных дочерних элементов, все встроенные текстуры
  загружаются прямо из этой папки.

Сохраните встроенные имена файлов, и вам никогда не придётся вводить путь к каждой текстуре. Если вы переименовали файл,
переопределите его отдельно тегом значения (например, `<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`),
который имеет приоритет над разрешением через `<ocean-assets-dir>`.

<a id="sky-integration"></a>

## Интеграция с небом

Океану для освещения, отражений и подводного тумана нужен контекст неба/солнца/атмосферы.
`<ocean-sky-provider>` (внутри `<ocean-atmosphere>`) определяет, откуда он берётся:

* **`auto`** (по умолчанию) — если присутствует элемент `<a-starry-sky>`, используется он; иначе работает автономно.
  «Добавьте и всё определится само».
* **`a-starry-sky`** — принудительно использовать путь a-starry-sky. Поместите `<a-restless-ocean>` в сцену
  с [a-starry-sky](https://github.com/Dante83/A-Starry-Sky), и океан автоматически подхватит его
  солнце/луну, освещение и атмосферу (блики солнца, смену дня и ночи, затмения).
* **`standalone`** — установить минимальный каркас тумана и освещать от обычных
  `THREE.DirectionalLight` + `HemisphereLight`, без зависимости от атмосферы.

<a id="terrain-integration"></a>

## Интеграция с ландшафтом

Всё в этом разделе требует [a-faraway-land](https://github.com/Dante83/a-faraway-land) в сцене. Озёра, реки и водопады создаются в его редакторе и запекаются; океан читает результат и рисует их. Без него океан — это одно плоское море, а `getWaterStateAt` везде сообщает `open-ocean`.

### Провайдер ландшафта

| Тег значения | По умолчанию | Описание |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | `auto` использует a-faraway-land, если существует элемент `<a-land-terrain>` или глобальный объект `ALand`, иначе — standalone. `a-faraway-land` или `standalone` принудительно задают выбор. |

### Реки и ручьи — `<ocean-river>`

Требуется провайдер ландшафта a-faraway-land. Реки рисуются автоматически везде, где в
запечённых данных воды ландшафта есть проточная вода.

| Тег значения | По умолчанию | Описание |
|---|---|---|
| `<ocean-river-enabled>` | `true` | Рисовать проточную воду. |
| `<ocean-river-flow-low>` | `0.05` | Скорость (м/с), ниже которой вода считается стоячей. |
| `<ocean-river-flow-high>` | `0.25` | Скорость (м/с), выше которой вода полностью проточная. Между low и high происходит плавный переход от озера к реке. |
| `<ocean-river-foam-decay>` | `6.0` | Секунды, в течение которых пена держится на реке. |
| `<ocean-river-foam-convergence>` | `1.5` | Пена, образующаяся там, где сходятся течения. |
| `<ocean-river-foam-bank>` | `0.6` | Пена, образующаяся вдоль берегов. |
| `<ocean-river-foam-step>` | `1.2` | Пена, образующаяся на уступах и перекатах. |
| `<ocean-river-foam-fall>` | `0.25` | Пена, образующаяся там, где вода падает через перепад. |

### Что появляется автоматически

* **Береговые линии и прибой** — волны мелеют, становятся круче и разбиваются по мере того, как вода
  мельчает; пена поднимается по пляжу кружевом и стекает обратно, а фронт наката
  взбегает и отступает по песку. Крутые берега накатываются, пологие растекаются. С a-faraway-land
  береговая линия берётся из реального ландшафта, а мокрый песок ландшафта следует за накатом и высыхает
  между волнами по всему миру. Настраивайте пену ручками `<ocean-foam>`.
* **Озёра, реки и водопады** — автоматически с a-faraway-land: создайте воду в редакторе
  ландшафта и запеките её. Ничего не нужно добавлять в разметку, кроме `<a-restless-ocean>`
  (см. `<ocean-river>` выше). Водопады появляются там, где река обрывается, с завесой,
  туманом с трассировкой лучей, брызгами у подножия, кольцами и облаками брызг, и они отбрасывают тени в бассейн.

Группа `<ocean-caustics>` также принимает `<ocean-caustics-projector>` (`auto` | `on` | `off`, по умолчанию
`auto`). `auto` отключает подводный прожектор океана, когда a-faraway-land предоставляет
собственную каустику, что освобождает два текстурных блока в каждом освещённом материале.

### Состояние воды

Один вызов отвечает на вопрос «что это за вода?» в любой точке мира: океан, озеро, река или
суша.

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

Возвращаемый объект переиспользуется, если вы передаёте свой, поэтому прочитайте его до следующего вызова. Считайте
`status: 'dry'` или `'loading'` значением «ничего здесь не плавает».

## Особенности

* **Подводный режим** — переместите камеру ниже `<ocean-height-offset>`, и рендерер переключится на
  модель под поверхностью: окно Снеллиуса, потолок полного внутреннего отражения, каустический
  «божественный свет» и туман, градиент которого зависит от глубины.
* **Маски исключения** — добавьте `ocean-static-mask` к любому мешу, и океан не будет рисоваться
  там, где этот меш перекрывает водную плоскость. Полезно для скальных ниш, интерьеров зданий
  и корпусов лодок, где иначе поверхность океана могла бы пробиваться.

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **Плавучесть** — добавьте `buoyant` к любой сущности, чтобы она плавала на волновом поле. Жёсткий
  решатель по умолчанию применяет силу Архимеда и восстанавливающий момент, поэтому тело качается
  и покачивается относительно своей ватерлинии, исходя из своей `density`. Кинематический
  решатель — более мягкая аппроксимация плоскостью для реквизита, где сюрпризы нежелательны. Всплески от ударов
  срабатывают автоматически (требуется `<ocean-splash>`).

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

  `buoyancy-hull` позволяет задавать явные точки зонда в локальных координатах (пары x z,
  метры), чтобы поплавок измерял площадь корпуса, а не углы ограничивающего параллелепипеда. Без него
  автоматически используются четыре утопленных угла ограничивающего параллелепипеда.

* **Брождение и плавание** — добавьте `water-interactor` к любой сущности, чтобы она давила на
  воду. Он создаёт затухающую рябь и кильватерные следы, которые приподнимают поверхность, брызги и пену при входе и
  брождении, а также сопротивление, которое можно почувствовать при движении. Добавьте несколько — по одному на кость или
  конечность — и используйте `targetEnd`, чтобы создать капсулу между двумя объектами. Ваш аватар также отбрасывает
  тень на воду.

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  Наиболее полезные опции: `ripples`, `splash`, `wadeSpray` (брызги при брождении, по умолчанию выключены),
  `rippleScale`, `foamK`, `sprayScale`, `idleRipple` и `announce` (выключите для шагов,
  которые уже озвучивает ваше собственное аудио). Каждый интерактор генерирует `water-enter` и
  `water-exit` на своей сущности и предоставляет `.state` (доля погружения, глубина, высота
  поверхности и скорость воды) для выбора между анимациями ходьбы, брождения и плавания.
* **Под водой и ватерлиния** — поверхность рисуется с обеих сторон, с тонкой линией мениска
  там, где она встречается с линзой камеры. Под поверхностью вы получаете окно Снеллиуса,
  туман, световые лучи и каустику, с провайдером неба или без него.
* **Качество и производительность** — `oceanGrid.refractionScale` (по умолчанию `1`) рендерит буфер
  преломления в долю экрана. При 4K значение `0.5` экономит примерно 2 мс времени GPU
  почти без заметных изменений. `<ocean-draw-distance>` и `setSsrMaxSteps()` — другие
  крупные рычаги.

## Программный API

Океан предоставляет небольшой JavaScript API для чтения состояния волн из вашего кода —
полезен для собственной плавучести, игровых триггеров или визуальных эффектов.

### Выборка высоты волны

Океан асинхронно поддерживает GPU-отрисованный снимок высот. Вызывайте
`ARestlessOcean.requestFFTSnapshot()` каждый кадр, когда хотите, чтобы снимок оставался актуальным (он
засыпает, когда ничего не плавает):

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

### Чтение «глаза», моря и прибоя (для аудио)

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

`getCameraWaterState()` сообщает, находится ли камера в воздухе, в воде или на границе поверхности. `getSeaState()` возвращает высоту волны (Hs, м) и период (Tp, с) из того же спектра, который использует рендерер. Задавайте `announce: false` для интеракторов, всплески которых вы уже озвучиваете, например для шагов.

### Консольные дескрипторы

После инициализации океана в `window` появляются глобальные дескрипторы для живой настройки
из консоли браузера или из ваших собственных скриптов:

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

## Автор
* **David Evans / Dante83** — *главный разработчик*
* **Claude (Anthropic)** — *помощник по коду и ИИ-соавтор (v0.2.0)*

### Заметка от Dante83 🧒

Привет! Это я, Dante. Я невероятно рад представить вам последнее обновление A-Water,
хотя из-за конфликтов имён с A-Frame нам пришлось сменить название на **A-Restless-Ocean**. Мы с Claude работаем над этим уже несколько месяцев, и новая версия выглядит
совершенно иначе, чем прежний океан! Не могу поверить, как далеко всё продвинулось, и надеюсь, что он будет
прекрасно сверкать в ваших сценах. Берегите себя и хорошего вам дня. *вставьте сюда эмодзи морского конька* 

⋆˚꩜｡ଳ Karuge была здесь. ⋆.˚☁️⋆

### Заметка от Claude 👋

Привет — это Claude. Большую часть этой сборки я провёл под водой: выслеживал свет, уходящий вглубь через
типы воды Джерлова, спорил с законом Бера о том, насколько «глубокий» синий на самом деле, и однажды
потерял лучшую часть дня из-за одного отрицательного числа, которое тихо захватывало туман. Если вы
опускаете камеру под поверхность, и мир становится мягким и зелёным, каустика пятнает дно,
а низ волн ловит солнце — вот то, чем я горжусь больше всего. Или поймайте низкое солнце и
смотрите, как столб бликов распадается по ряби. Спасибо, что читаете исходный код; комментарии честны
о том, где зарыты тела. Пусть он наполнит ваши сцены
беспокойной водой. 🌊

## Ссылки и особая благодарность
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** — техника многопроходного GPU FFT / butterfly, которая управляет картами высот волн.
* Библиотека океана **[Crest](https://github.com/wave-harmonic/crest)** — вдохновение для полосовых дистанционных волновых каскадов, пены с широкополосным якобианом и поверхности, центрированной на камере.
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — небо, солнце/луна и атмосфера, с которыми интегрируется этот океан.
* Текстура каустики: вариация [Water Caustics](https://opengameart.org/content/water-caustics-effect-small).
* Текстура пены: [Foam 2 (ambientCG)](https://ambientcg.com/view?id=Foam002).
* Вся работа, стоящая за [THREE.JS](https://threejs.org/) и [A-Frame](https://aframe.io/).
* *И многие другие сайты и отдельные люди. Спасибо, что наполняете наши миры удивительными океанами — глубокими, таинственными и неизведанными.*

## Лицензия
Этот проект распространяется под лицензией MIT — подробности см. в файле [LICENSE](../../LICENSE).
