[🇬🇧 English](../../README.md) · [🌍 العربية ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean (المعروف سابقاً باسم *a-water*) هو **محيط إجرائي** جاهز للإضافة إلى
[إطار A-Frame للويب](https://aframe.io/). وسم واحد `<a-restless-ocean>` يمنحك
حقل أمواج FFT يمتد حتى الأفق، مع لون ماء مبني على أسس فيزيائية، وانعكاسات، وظلال ذاتية،
ورغوة، وأشعة كاوستيك، ورذاذ وتناثر، وعرض كامل للمشهد تحت الماء. وهو يتكامل مع [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)
لمطابقة السماء والشمس والغلاف الجوي، أو يعمل بشكل مستقل.

> **تحذير:** هذا عارض فوري ثقيل — ويتطلب وحدة معالجة رسومية مكتبية قوية نسبياً.
> وهو غير مصمم للهواتف المحمولة.

**متطلب وحدة المعالجة الرسومية:** يحتاج المحيط إلى 16 وحدة نسيج (`MAX_TEXTURE_IMAGE_UNITS`)، وهو العدد الذي يضمنه WebGL2 وأقصى ما توفره المتصفحات على Windows. لا يزال [a-faraway-land](https://github.com/Dante83/a-faraway-land) يحتاج إلى 32: في مشهد يستخدمه، لن ترسم بعض الأجزاء على جهاز بـ 16 وحدة. يمكنك التحقق من جهازك عبر [webglreport.com](https://webglreport.com/?v=2) تحت "Max Texture Image Units".

## العمل مع مكتبات أخرى

يعمل المحيط بشكل جيد بمفرده. ضعه بجانب مكتبة شقيقة فيجدها ويفعّل الميزات المطابقة لها، دون أي ربط إضافي.

| إذا احتوى المشهد على | يقوم المحيط تلقائياً بـ... |
| --- | --- |
| لا شيء آخر | العمل بشكل مستقل: مستوى ماء مسطح عند `<ocean-height-offset>`، وإضاءة من `DirectionalLight` و `HemisphereLight` الخاصين بك، وتأثيرات الشاطئ من مجسمات التضاريس التي يراها. |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | يأخذ الشمس والقمر والغلاف الجوي والضباب من السماء. تلقي الغيوم من السماء ظلالها على البحر وقاع البحر والشلالات وتظهر في الانعكاسات. انظر [تكامل السماء](#sky-integration). |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land) (a-faraway-land) | يقرأ خريطة المياه المخبوزة للأرض ويرسم **البحيرات** عند مستواها المحدد، و**الأنهار والجداول** مع التيار والرغوة، و**الشلالات** مع الضباب وتناثر القدمين، و**مصبات الأنهار** التي تغذي الأعمدة داخل البحر. كما يشكّل **الأمواج المتكسرة** على خط الساحل الحقيقي، ويمنح الأرض **رملاً مبللاً** يتبع كل موجة، ويسلّم أشعة الكاوستيك للأرض. انظر [تكامل التضاريس](#terrain-integration). |

يُضبط كلا المزودين افتراضياً على `auto`، لذا لا تحتاج إلى تحديد `<ocean-sky-provider>` أو `<ocean-terrain-provider>` إلا لفرض خيار معين.

<a id="prerequisites"></a>

## المتطلبات الأساسية

مبني لـ [A-Frame](https://aframe.io/) **1.8.0 فأعلى** ومتصفح يدعم WebGL2.

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**يُوصى بشدة بـ [a-starry-sky](https://github.com/Dante83/A-Starry-Sky).** وهو ليس شرطاً صارماً — إذ يكتشف المحيط غيابه ويعمل بشكل مستقل — لكن الماء يعكس ويستمد الإضاءة من السماء، لذا فإن a-starry-sky هو ما يجعله يبدو في أفضل حالاته: إذ يوفر الشمس والقمر والإضاءة والغلاف الجوي، ويفعّل وهج الشمس على الماء، والنهار والليل، والكسوف، والضباب المطابق تحت الماء. انظر [تكامل السماء](#sky-integration).

## التثبيت

انسخ `dist/a-restless-ocean.v0.3.1.min.js` إلى مشروعك، وانسخ محتويات مجلد `assets/` إلى `image-dir/a-water-assets/`. هذه هي قوام الرغوة وخريطة أشعة الكاوستيك — ويجب أن تكون متاحة عبر `./image-dir/a-water-assets/` نسبةً إلى ملف HTML الخاص بك، أو يمكنك الإشارة إلى مكان آخر عبر `<ocean-assets-dir>` (انظر [الأصول](#assets)).

البناء من المصدر: يوجد الإصدار في `src/python/version.txt` (وهو `0.3.1` فقط). عدّله ثم شغّل `python3 src/python/make-combined.py`. يكتب هذا ملفات `.js`/`.min.js` المرقمة بالإصدار، ويستبدل نسخ `.master.js`/`.master.min.js` الثابتة، ويزيل ملفات الإصدار السابق من `dist/`.

**مستقل (بدون سماء):**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.1.min.js"></script>
```

**مع [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — يوصى بشدة؛
انظر [المتطلبات الأساسية](#prerequisites). حمّله قبل المحيط، ثم اربطهما معاً:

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

تتيح `<a-scene light="defaultLightsEnabled: false">` لـ a-starry-sky امتلاك جميع الأضواء. يُضبط `<ocean-sky-provider>` الخاص بالمحيط افتراضياً على `auto`، لذا لا حاجة لأي ربط إضافي — فهو يجد عنصر `<a-starry-sky>` عند بدء التشغيل.

## البداية السريعة

أضف `<a-restless-ocean>` إلى مشهدك وتأكد من وجود كاميرا — يتبع المحيط الكاميرا الرئيسية للمشهد بحيث يحيط دائماً بالمشاهد:

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

هذا وحده يمنحك محيطاً متحركاً لا نهائياً. كل ما يلي هو ضبط اختياري.

## المعرض — شاهده أثناء العمل

أسرع طريقة للإحساس بالمحيط هي مشاهدته وهو يتحرك. كل مظهر أدناه له **عرض حي تجريبي — انقر وتصفّح وحلّق بحرية**، ثم انسخ مقتطفه كنقطة بداية. ادمج كل واحد مع أصول الجزيرة/المشهد الخاصة بك و`<a-starry-sky>` للسماء.

| # | المظهر | يُبرز | العرض التجريبي |
|---|---|---|---|
| 1 | Tropical Lagoon | شواطئ ضحلة صافية + كاوستيك | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | Open Blue Ocean | لون الماء العميق | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | North Sea Storm | قمم الأمواج البيضاء + الرذاذ | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | Glassy Dawn | انعكاسات المرآة | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | Caribbean Shoals | كاوستيك قوي + رغوة | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | Arctic Twilight | ظلال طويلة من شمس منخفضة | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | Sunset Gold | عمود وهج الشمس | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | Murky Harbor | عكارة الساحل | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | Underwater Reef | منظر من تحت السطح | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | Whitecap Gale | أقصى درجات تطاير الرذاذ | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | Moonlit Calm | انعكاس ليلي | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | عصر شبه هادئ | نسيم خفيف وجزر للاستكشاف | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

تضم [قائمة العروض الكاملة](https://code-panda.com/examples/a-restless-ocean/) أيضًا بقية المشاهد على Checkerboard Islands.

### 1. Tropical Lagoon
مياه فيروزية صافية وهادئة وضحلة مع أشعة كاوستيك ساطعة. — [عرض تجريبي](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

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
أزرق داكن عميق مع تمايج متوسطة ثابتة. — [عرض تجريبي](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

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
رمادي، تعصفه الرياح، مع قمم بيضاء كثيفة ورذاذ. — [عرض تجريبي](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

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
شبه ساكن، مسطح كالمرآة، مع انعكاسات واضحة. — [عرض تجريبي](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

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
فيروزي زاهٍ مع أشعة كاوستيك قوية ورغوة الشاطئ. — [عرض تجريبي](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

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
مياه باردة داكنة تحت شمس منخفضة مع ظلال طويلة. — [عرض تجريبي](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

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
مصمم لإبراز عمود وهج الشمس. — [عرض تجريبي](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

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
مياه ساحلية خضراء مع رؤية قصيرة تحت الماء. — [عرض تجريبي](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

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
حلّق بالكاميرا تحت السطح لمشاهدة السقف / منظر الكاوستيك. — [عرض تجريبي](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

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
أقصى درجات الرذاذ، وتطاير الرغوة الخفيفة من السطح. — [عرض تجريبي](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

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
مياه ليلية هادئة (اقرنه مع `<a-starry-sky>` ليلي). — [عرض تجريبي](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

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

### 12. عصر شبه هادئ
نسيم خفيف فوق Checkerboard Islands في عصر يوم صيفي. تجوّل سيرًا أو طيرانًا مع الصوت (حجم التنزيل كبير) — [العرض التجريبي](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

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

## الإعدادات

يُضبط كل شيء بعناصر فرعية مجمّعة، على طريقة a-starry-sky: عنصر `<ocean-…>` واحد لكل إعداد، وقيمته محفوظة كنص داخل العنصر، ومجمّعة تحت العنصر الأب المناسب `<ocean-water>` / `<ocean-foam>` / …:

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

> **صيغة السمات المختصرة** — تقبل الإعدادات نفسها صيغة سمات `<ocean-water type="5" chop="1.0">`
> على عنصر المجموعة، أو سلسلة سمات `ocean-state` مسطحة على عنصر `<a-restless-ocean>` نفسه:
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> تستخدم المفاتيح المسطحة الشرطات السفلية وتطابق أسماء وسوم القيم `<ocean-…>` (مثل
> `draw_distance`، و`wave_scale_multiple`، و`fresnel_distance_roughness`).
> وصيغة الوسوم الفرعية للقيم أعلاه هي الموثقة هنا.

### `<ocean-water>` — حقل الأمواج وجسم الماء

| وسم القيمة | الافتراضي | الوصف |
|---|---|---|
| `<ocean-water-type>` | `0` | إعداد مسبق لنوع مياه Jerlov. `0` = مخصص (استخدم `<ocean-water-absorption>`/`-scattering>`)؛ `1`–`4` للمحيط المفتوح (من الصافي إلى الأزرق)، و`5`–`7` للساحل (من الأخضر إلى الأعكر). |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | الامتصاص لكل قناة (م⁻¹)، ويُستخدم عند النوع `0`. الانقراض الغني بالأحمر يجعل الماء العميق أزرق. استخدم ثلاثية مفصولة بمسافات، أو اجمع القنوات: `<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>`. |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | التشتت لكل قناة (م⁻¹)، ويُستخدم عند النوع `0`. الصيغة المجمعة نفسها متاحة مع الوسوم الفرعية `-r` و`-g` و`-b`. |
| `<ocean-chop>` | `1.0` | زيادة حدة الأمواج الأفقية (خشونة على طراز Gerstner). |
| `<ocean-wind>` | `8 5` | متجه الرياح (x z). يحدد المقدار حجم الأمواج، ويوجّه الاتجاه التمايج. استخدم زوجاً مفصولاً بمسافة، أو اجمع المحاور: `<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>`. |
| `<ocean-height-offset>` | `0` | الإحداثي Y للعالم لمستوى الماء الساكن (م). |
| `<ocean-jonswap-gamma>` | `3.3` | تعزيز ذروة JONSWAP (حدة البحر). |
| `<ocean-jonswap-fetch>` | `100000` | مدى الهبوب JONSWAP (م) — مدى نضج البحر. |
| `<ocean-directional-turbulence>` | `0.145` | الانتشار عبر الريح. `0` = أمواج متوازية خطية، `1` = تموج متساوي الخواص في كل الاتجاهات. |
| `<ocean-draw-distance>` | `10000` | أبعد بلاطات الأمواج عن الكاميرا (م). أبسط رافعة للأداء. |
| `<ocean-patch-size>` | `8` | حجم البلاطة الأساسية لـ Clipmap (م)؛ يحدد كثافة الشبكة القريبة من الكاميرا (تباعد الرؤوس = الحجم/32). 8 م يطابق أدق طبقة موجات؛ القيم الأكبر تسطّح السطح القريب. |
| `<ocean-patch-data-size>` | `512` | دقة نسيج FFT. |
| `<ocean-wave-scale-multiple>` | `1.5` | مضاعف ارتفاع الموجة العام. |

> **اختيار `ocean-patch-size`.** يبلغ تباعد الرؤوس القريب من الكاميرا `ocean-patch-size / 32`، ويُبنى حقل الأمواج
> من ستة مسارات FFT ثابتة تكون أقصر أطوال موجاتها 0.5 و2 و8 و32 و128 و512 م. تحل القيمة طبقة
> عندما يبلغ تباعدها نصف طول موجتها، لذا تتدرج القيم "النظيفة" بمقدار ×4 — وكل واحدة تبادل طبقة واحدة من
> تفاصيل القرب مقابل ~4 أضعاف من المساحة لكل حلقة (أرخص، وحلقات أقل):
>
> | `ocean-patch-size` | تباعد الرؤوس القريب | أدق الأمواج المحلولة | المظهر / التكلفة |
> |---|---|---|---|
> | `8` (الافتراضي) | 0.25 م | الطبقات الست كلها (تموج 0.5 م) | الأكثر حدة؛ أكثر الحلقات/استدعاءات الرسم |
> | `32` | 1.0 م | حتى نحو 2 م | يسقط أدق التموجات؛ أرخص بنحو 4 مرات، ومنطقة حدة أكبر |
> | `128` | 4.0 م | حتى نحو 8 م | سطح قريب هادئ وناعم؛ الأرخص |
>
> أقل من `8` يؤدي فقط إلى الإفراط في أخذ العينات من حقل محدود النطاق — لا تفاصيل إضافية، وحلقات أكثر، وبطء — لذا
> فإن 8 هو الحد العملي الأدنى. القيم الوسيطة (مثل `16`) تعمل بشكل جيد؛ فهي فقط تحل نصف طبقة
> بدلاً من الهبوط على حد.

### `<ocean-foam>`

| وسم القيمة | الافتراضي | الوصف |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | مفتاح الرغوة الرئيسي. |
| `<ocean-foam-start>` | `0.10` | عتبة طي الموجة التي تظهر عندها الرغوة (كلما قلّت، زادت الرغوة). |
| `<ocean-foam-camera-height>` | `100` | ارتفاع كاميرا الرغوة/الاستبعاد المتعامدة (م). **ارفعها فوق أطول جزيرة لديك** وإلا ستُقتطع القمة. |

تُوفَّر أنسجة الرغوة (`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`) ضمن الحزمة؛
وجّه المجلد بأكمله إلى مكان آخر عبر [`<ocean-assets-dir>`](#assets) بدلاً من
ضبط كل مسار على حدة.

### `<ocean-caustics>`

| وسم القيمة | الافتراضي | الوصف |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | مفتاح ضوء الكاوستيك تحت الماء. |
| `<ocean-caustics-strength>` | `1.0` | مضاعف شدة الكاوستيك. |

تُوفَّر خريطة إسقاط الكاوستيك (`<ocean-caustics-map>`) ضمن الحزمة؛ انقلها عبر
[`<ocean-assets-dir>`](#assets).

### `<ocean-reflection>`

| وسم القيمة | الافتراضي | الوصف |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | قوة انعكاس السماء. `1.0` = سماء HDR كاملة. |
| `<ocean-reflection-distance-falloff>` | `0.0` | خفض إضافي للانعكاس نحو الأفق (يحاكي الخشونة الإحصائية). |
| `<ocean-fresnel-distance-roughness>` | `0.85` | تراجع فرينل عند زوايا الانزلاق. `0` = لا شيء؛ `~0.85` ≈ أفق صورة المحيط. |

### `<ocean-atmosphere>`

| وسم القيمة | الافتراضي | الوصف |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | ضباب المسافة / التشتت الداخلي على الماء. |
| `<ocean-atmosphere-distance-scale>` | `1.0` | يحدد سرعة تراكم ضباب المسافة. |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` — انظر [تكامل السماء](#sky-integration). |

### `<ocean-shadow>`

| وسم القيمة | الافتراضي | الوصف |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | انحياز إضافي عند أخذ عينات من ظل الشمس في المشهد على الماء. عدّله إذا رأيت شريط ظل من شمس منخفضة. |

### `<ocean-splash>` — الرذاذ والضباب

كل مقبض قابل للضبط كوسم قيمة `<ocean-splash-…>` — اسم الخاصية بصيغة camelCase يصبح
`ocean-splash-kebab-case` (مثل `crestSpawnChance` ← `<ocean-splash-crest-spawn-chance>`).
كلها قابلة للتعديل المباشر أثناء التشغيل عبر `window.oceanSplash`.

**الأساسي**

| وسم القيمة | الافتراضي | الوصف |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | مفتاح الرذاذ الرئيسي. |
| `<ocean-splash-capacity>` | `24000` | حجم مجمع الجسيمات — سقف الذاكرة والكثافة. |
| `<ocean-splash-max-emit-distance>` | `160` | لا تُطلق الرذاذ أبعد من هذه المسافة عن الكاميرا (م). |
| `<ocean-splash-size-scale>` | `10.0` | مضاعف حجم نفثة الرذاذ العام. |
| `<ocean-splash-opacity>` | `0.1` | العتامة النهائية لضباب الرذاذ الدقيق (القطيرات الخشنة تستخدم `opacity-coarse`). |

**ضباب القمة** — رذاذ يُنتزع من قمم الأمواج المنكسرة

| وسم القيمة | الافتراضي | الوصف |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | تبديل ضباب القمم. |
| `<ocean-splash-crest-min-height>` | `0.0` | أدنى ارتفاع فوق متوسط مستوى البحر لينتج الرذاذ (م). ارفعه نحو Hs/2 لأكبر القمم فقط. |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | احتمال ظهور كل خلية مرشحة في كل إطار. |
| `<ocean-splash-crest-cluster-count>` | `30` | عدد الجسيمات لكل خلية قمة مؤهلة. |
| `<ocean-splash-crest-size>` | `0.26` | نصف قطر القطرة الأساسي عند القمة (م). |
| `<ocean-splash-crest-lifetime>` | `0.6` | مدة بقاء ضباب القمم قبل أن يتلاشى (ث). |
| `<ocean-splash-crest-up-speed>` | `1.6` | الحد الأدنى لسرعة الإطلاق الصاعدة الإضافية (م/ث). |

**الرذاذ المتطاير / ضباب سطح العاصفة**

| وسم القيمة | الافتراضي | الوصف |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | سرعة الرياح التي يبدأ عندها الهواء بانتزاع الضباب من السطح كله (م/ث). |
| `<ocean-splash-spindrift-full>` | `34.0` | سرعة الرياح التي يبلغ عندها الرذاذ المتطاير قوته الكاملة (~إعصار، م/ث). |
| `<ocean-splash-spindrift-boost>` | `2.0` | تغطية إطلاق إضافية عند قوة الرذاذ المتطاير الكاملة. |
| `<ocean-splash-haze-floor-chance>` | `0.2` | احتمال ظهور كل خلية لأرضية الضباب السطحية غير المقيدة عند قوة الرذاذ الكاملة (0 = معطل). |

**تأثير الشاطئ والجرف**

| وسم القيمة | الافتراضي | الوصف |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | صفائح تأثير الشاطئ / الجرف. |
| `<ocean-splash-shore-jet-scale>` | `1.6` | قوة إطلاق نفاثة الاندفاع المغادرة للجرف (1.0 = Torricelli الفيزيائي). |
| `<ocean-splash-shore-scan-radius>` | `90.0` | نصف قطر حول الكاميرا لمسح خط الساحل (م). |
| `<ocean-splash-shore-near-radius>` | `45.0` | داخل هذا النطاق تطلق كل خلية شاطئ؛ وخارجه تُخفَّف الخلايا احتمالياً (م). |

**تأثيرات الأجسام** — تحركها كيانات `buoyant`

| وسم القيمة | الافتراضي | الوصف |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | تبديل انفجارات تأثير الأجسام. |
| `<ocean-splash-impact-min-launch>` | `7.0` | الحد الأدنى لسرعة إطلاق الانفجار (م/ث). |
| `<ocean-splash-impact-max-launch>` | `26.0` | الحد الأقصى لسرعة إطلاق الانفجار (م/ث). |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | الجسيمات المنبعثة لكل م/ث من سرعة الاصطدام. |
| `<ocean-splash-impact-size>` | `0.26` | حجم القطرة الأساسي لانفجارات الاصطدام (م). |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = الرذاذ يُقذف في مخروط على طول الناظم السطحي؛ `1` = انعكاس مرآتي للماء الوارد عن الواجهة — يعطي صفائح جرف موجهة. |
| `<ocean-splash-impact-run-up>` | `1.2` | صعود جداري للأعلى عند الاصطدام المباشر (0 = مرآة خالصة، بلا صعود). |

**فيزياء الرياح**

| وسم القيمة | الافتراضي | الوصف |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | سرعة الرياح التي يبدأ عندها الهواء بالتغلب على الرذاذ (م/ث). |
| `<ocean-splash-wind-grab-full>` | `32.0` | سرعة الرياح التي يُلتقط عندها الرذاذ بالكامل بواسطة الريح (م/ث). |
| `<ocean-splash-mist-wind-min>` | `5.0` | الرياح التي دونها يبقى الرذاذ حبيبات متماسكة بدلاً من ضباب (م/ث). |
| `<ocean-splash-mist-wind-max>` | `15.0` | الرياح عندها أو فوقها يكون مظهر الضباب حاضراً بالكامل (م/ث). |
| `<ocean-splash-mist-drag>` | `1.8` | المقاومة عند الخشونة 0 (ضباب دقيق: مقاومة عالية، يعلّق في الهواء، ويلتقط الريح مبكراً). |
| `<ocean-splash-bead-drag>` | `0.4` | المقاومة عند الخشونة 1 (قطرة ثقيلة: مقاومة منخفضة، تحتفظ بزخمها، وتتبع قوساً بالستياً). |

**التقديم والإضاءة**

| وسم القيمة | الافتراضي | الوصف |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | المفتاح العام لكثافة الرغوة: `0` = دائماً ضباب شفاف رقيق؛ `1` = استمرارية كاملة من الضباب إلى الرغوة. |
| `<ocean-splash-foam-opacity>` | `1.0` | العتامة الكاملة لحبة الرغوة (الماء المهوى شبه معتم). |
| `<ocean-splash-foam-albedo>` | `1.2` | سطوع جسم الرغوة (ماء أبيض مهوى مضاء بالسماء). |
| `<ocean-splash-foam-calm-fade>` | `0.5` | مقدار ما يخفف البحر الأهدأ من الرغوة (`0`–`1`، يتدرج عبر رياح 2–10 م/ث). |
| `<ocean-splash-ambient-scale>` | `1.8` | مضاعف الإضاءة المحيطة لنصف كرة السماء التي تضيء الضباب. |
| `<ocean-splash-sky-boost>` | `3.0` | سطوع حافة انعكاس السماء على قطرات الماء. |
| `<ocean-splash-phase-g>` | `0.85` | عدم تماثل الفص الأمامي لميي (`~0.9` = هالة شمس ضيقة؛ `~0.7` = واسعة). |
| `<ocean-splash-phase-gain>` | `0.6` | قوة هالة شمس التشتت الأمامي. |
| `<ocean-splash-sparkle>` | `1.2` | ضربة انعكاس الشمس على قطرات الماء (البريق الرطب). |
| `<ocean-splash-receive-shadow>` | `true` | إظهار الكتل التي تقع في ظل الشمس في المشهد بقتامة. |
| `<ocean-splash-soft-range>` | `1.5` | مسافة تلاشي عمق الجسيمات الناعمة (م). |

**الشكل والملمس**

| وسم القيمة | الافتراضي | الوصف |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | تردد الضوضاء ثلاثية الأبعاد عبر شكل القطرة. |
| `<ocean-splash-erode>` | `0.35` | عتبة تآكل الصورة الظلية (كلما زادت، صار الضباب أكثر حبيبية). |
| `<ocean-splash-soft-edge>` | `0.25` | عرض تنعيم التآكل (كلما قل، صار أحد وأكثر لمعاناً). |
| `<ocean-splash-noise-evolve>` | `0.6` | معدل تلاشي شكل الضوضاء على مدى عمر الجسيم. |
| `<ocean-splash-wind-noise-speed>` | `0.4` | معدل تحرك ضوضاء الضباب مع اتجاه الريح. |
| `<ocean-splash-wobble-amp>` | `0.28` | سعة تنفس نسبة أبعاد القطرة (`0` = كرة صلبة). |
| `<ocean-splash-harmonic>` | `0.5` | اهتزاز السطح بالتوافقيات الكروية — يجعل القطرات ترتعش كحبات الماء الحقيقية. |
| `<ocean-splash-drop-top-size>` | `0.34` | نصف القطر المحلي للخلية لأكبر قطرة في العنقود. |
| `<ocean-splash-size-falloff>` | `7.0` | أس توزيع حجم القطرات: كلما ارتفع، كانت القطرات في غالبها صغيرة جداً مع ندرة كبيرة. |
| `<ocean-splash-wind-breakup>` | `1.5` | مدى قوة تمزيق الرياح المتصاعدة للقطرات الكبيرة إلى رذاذ ناعم في سرعات العواصف. |

<a id="assets"></a>

## الأصول

تأتي الحزمة مع مجموعة أنسجة رغوة ونسيج كاوستيك. وهي تستخدم افتراضياً
`./image-dir/a-water-assets/`. لنقلها، وجّه شجرة `<ocean-assets-dir>` إلى
مجلدك — نفس نمط "حدد المجلد مرة واحدة وأشر إلى المجلدات الفرعية" مثل
`<sky-assets-dir>` في a-starry-sky:

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` — يحتوي المجلد على أنسجة الرغوة الثلاثة: `Foam002_1K_Color.png`،
  و`Foam002_1K_Opacity.png`، و`Foam002_1K_NormalGL.png`.
* `caustics-path` — يحتوي المجلد على `caustic-map.webp`. تعني `dir="."`
  "المجلد نفسه الخاص بالـ `dir` الأب".
* إذا عيّنت فقط `dir` الخارجي **دون** أي أبناء مُعلَّمين، يُحمَّل كل نسيج مضمّن
  مباشرةً من ذلك المجلد.

احتفظ بأسماء الملفات المضمّنة ولن تكتب مسار كل نسيج على حدة أبداً. إذا أعدت تسمية ملف،
فتجاوز هذا الملف وحده بوسم القيمة الخاص به (مثل `<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`)،
وهو يتغلب على تحليل `<ocean-assets-dir>`.

<a id="sky-integration"></a>

## تكامل السماء

يحتاج المحيط إلى سياق السماء/الشمس/الغلاف الجوي من أجل إضاءته وانعكاساته
وضبابه تحت الماء. يحدد `<ocean-sky-provider>` (داخل `<ocean-atmosphere>`) مصدر ذلك:

* **`auto`** (الافتراضي) — إذا كان عنصر `<a-starry-sky>` موجوداً فاستخدمه؛ وإلا فاعمل
  بشكل مستقل. "أضفه فيفهم وحده."
* **`a-starry-sky`** — فرض مسار a-starry-sky. ضع `<a-restless-ocean>` في مشهد
  مع [a-starry-sky](https://github.com/Dante83/A-Starry-Sky) وسيلتقط المحيط
  الشمس والقمر والإضاءة والغلاف الجوي تلقائياً (وهج الشمس، والنهار والليل، والكسوف).
* **`standalone`** — يثبّت مجموعة ضباب بسيطة ويستمد الإضاءة من
  `THREE.DirectionalLight` و`HemisphereLight` عادي، دون أي اعتماد على الغلاف الجوي.

<a id="terrain-integration"></a>

## تكامل التضاريس

كل ما في هذا القسم يحتاج إلى [a-faraway-land](https://github.com/Dante83/a-faraway-land) في المشهد. تكتب البحيرات والأنهار والشلالات في محرره ثم تخبزها؛ ويقرأ المحيط النتيجة ويرسمها. بدونه يكون المحيط بحراً مسطحاً واحداً، ويُبلغ `getWaterStateAt` عن `open-ocean` في كل مكان.

### مزود التضاريس

| وسم القيمة | الافتراضي | الوصف |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | يستخدم `auto` a-faraway-land عند وجود عنصر `<a-land-terrain>` أو المتغير العام `ALand`، وإلا فيعمل بشكل مستقل. `a-faraway-land` أو `standalone` يفرضان اختياراً محدداً. |

### الأنهار والجداول — `<ocean-river>`

يحتاج إلى مزود تضاريس a-faraway-land. تُرسم الأنهار تلقائياً حيثما
تحتوي خريطة مياه الأرض على مياه جارية.

| وسم القيمة | الافتراضي | الوصف |
|---|---|---|
| `<ocean-river-enabled>` | `true` | رسم المياه الجارية. |
| `<ocean-river-flow-low>` | `0.05` | السرعة (م/ث) التي دونها تُعامل المياه كراكدة. |
| `<ocean-river-flow-high>` | `0.25` | السرعة (م/ث) التي فوقها تكون المياه جارية بالكامل. بين المنخفض والمرتفع تنتقل من بحيرة إلى نهر. |
| `<ocean-river-foam-decay>` | `6.0` | عدد الثواني التي تبقى فيها الرغوة على النهر. |
| `<ocean-river-foam-convergence>` | `1.5` | الرغوة المكتسبة حيث تتلاقى التيارات. |
| `<ocean-river-foam-bank>` | `0.6` | الرغوة المكتسبة على الضفاف. |
| `<ocean-river-foam-step>` | `1.2` | الرغوة المكتسبة عند الدرجات والمنحدرات. |
| `<ocean-river-foam-fall>` | `0.25` | الرغوة المكتسبة حيث تسقط المياه من على حافة. |

### ما يظهر تلقائياً

* **خطوط الشاطئ والأمواج المتكسرة** — تتضخم الأمواج وتشتد وتنكسر كلما صار الماء
  ضحلاً، وتسافر الرغوة على الشاطئ كدانتيل ثم تنحسر، ويتقدم جبهة الاندفاع
  وتتراجع على الرمل. تندفع الشواطئ الشديدة الانحدار، وتنساب اللطيفة. مع a-faraway-land يأتي
  خط الشاطئ من التضاريس الحقيقية، ويتبع رمل الأرض المبلل الاندفاع ويجف
  بين الموجات، عبر العالم كله. اضبط الرغوة بمقابض `<ocean-foam>`.
* **البحيرات والأنهار والشلالات** — تلقائية مع a-faraway-land: اكتب الماء في
  محرر الأرض ثم اخبزه. لا شيء تضيفه إلى تعليماتك البرمجية سوى `<a-restless-ocean>`
  (انظر `<ocean-river>` أعلاه). تظهر الشلالات حيثما يهبط نهر، مع ستارة،
  وضباب مُتتبَّع بالأشعة، وتناثر عند القدم، وحلقات، وسحب رذاذ، وتلقي ظلالاً داخل البركة.

تقبل مجموعة `<ocean-caustics>` أيضاً `<ocean-caustics-projector>` (`auto` | `on` | `off`، والافتراضي
`auto`). يُوقف `auto` مصباح المحيط تحت الماء عندما يزود a-faraway-land
أشعة الكاوستيك الخاصة به، وهذا يحرر وحدتين من وحدات النسيج في كل مادة مضاءة.

### حالة الماء

استدعاء واحد يجيب عن سؤال "أي ماء هنا؟" في أي مكان من العالم: المحيط، أو بحيرة، أو
نهر، أو أرض جافة.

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

يُعاد الكائن المُرجَع لاستخدامه إذا مررت واحداً، لذا اقرأه قبل استدعائك التالي. عامل
`status: 'dry'` أو `'loading'` على أنها "لا تطفُ أي شيء هنا".

## ملاحظات الميزات

* **تحت الماء** — حرّك الكاميرا تحت `<ocean-height-offset>` وسيتحول العارض إلى
  نموذج ما تحت السطح: نافذة سنل، وسقف الانعكاس الداخلي الكلي، وشعاع الضوء
  الكاوستيكي، والضباب المتدرج بالعمق.
* **أقنعة الاستبعاد** — أضف `ocean-static-mask` إلى أي مجسم وسيتوقف المحيط عن الرسم
  حيث يغطي ذلك المجسم مستوى الماء. مفيد لكهوف الجروف، وداخل المباني، وهياكل القوارب
  حيث قد يخترق سطح المحيط خلاف ذلك.

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **الطفو** — أضف `buoyant` إلى أي كيان ليطفو على حقل الأمواج. يطبق المحلل الصلب
  الافتراضي قوة أرخميدس وعزم الاستعادة بحيث يتمايل الجسم ويتأرجح حتى خط مائه
  بناءً على `density` الخاص به. المحلل الحركي هو تقريب أنعم لمستوى الملاءمة
  للدعائم التي لا يُستحب فيها المفاجآت. تُطلق رشقات الاصطدام
  تلقائياً (تتطلب `<ocean-splash>`).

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

  يتيح `buoyancy-hull` تحديد نقاط مسبار محلية للهيكل (أزواج x z، بالأمتار)
  بحيث تأخذ العينة بصمة الهيكل بدلاً من زوايا صندوق الحدود. وبدونها تُستخدم
  تلقائياً أربع زوايا لصندوق الحدود المتقلص.

* **الخوض والسباحة** — أضف `water-interactor` إلى أي كيان ليضغط على الماء. يُنتج
  تموجات وأثاراً خافتة ترفع السطح، ورذاذاً ورغوة عند الدخول والخوض، وسحباً يمكنك
  الإحساس به عند الحركة. أضف عدة منها، واحداً لكل عظمة أو طرف، واستخدم
  `targetEnd` لإنشاء كبسولة بين جسمين. كما يُلقي أفاتارك ظلاً على
  الماء.

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  أهم الخيارات هي `ripples` و`splash` و`wadeSpray` (رذاذ أثناء الخوض، معطل
  افتراضياً)، و`rippleScale` و`foamK` و`sprayScale` و`idleRipple` و`announce` (أوقفه
  للخطوات التي يغطيها صوتك الخاص). يطلق كل مُفاعِل الحدثين `water-enter` و`water-exit`
  على كيانه، ويكشف `.state` (الكسر المغمور، والعمق، وارتفاع السطح، وسرعة الماء)
  لاختيار رسوم المشي أو الخوض أو السباحة المتحركة.
* **تحت الماء وخط الماء** — يُرسم السطح من الجانبين مع خط منحنٍ رفيع (meniscus) حيث يلتقي
  بعدسة الكاميرا. تحت السطح تحصل على نافذة سنل، والضباب، وأعمدة الضوء، والكاوستيك،
  مع مزود سماء أو بدونه.
* **الجودة والأداء** — يعرض `oceanGrid.refractionScale` (الافتراضي `1`) مخزن الانكسار
  بجزء من الشاشة. عند دقة 4K، يوفر `0.5` نحو 2 ms من وقت وحدة المعالجة الرسومية
  مع تغيير مرئي ضئيل. `<ocean-draw-distance>` و`setSsrMaxSteps()` هما الرافعتان
  الكبيرتان الأخريان.

## واجهة البرمجة

يعرض المحيط واجهة JavaScript صغيرة لقراءة حالة الموجة من شيفرتك الخاصة —
مفيدة للطفو المخصص، ومحفزات اللعب، أو التأثيرات البصرية.

### أخذ عينات ارتفاع الموجة

يحتفظ المحيط بلقطة ارتفاع مُعالجة بوحدة المعالجة الرسومية بشكل غير متزامن. استدعِ
`ARestlessOcean.requestFFTSnapshot()` في كل إطار تريد فيه إبقاء اللقطة دافئة (وتنام
عندما لا يطفو شيء):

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

### قراءة العين والبحر والأمواج المتكسرة (للصوت)

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

يخبرك `getCameraWaterState()` ما إذا كانت الكاميرا في الهواء أو في الماء أو على خط السطح.
يعطيك `getSeaState()` ارتفاع الموجة (Hs، م) والفترة (Tp، ث) من الطيف نفسه
الذي يستخدمه العارض. اضبط `announce: false` على المُفاعلات التي تغطي رشاتها بالفعل، مثل الخطوات.

### مقابض وحدة التحكم

بعد تهيئة المحيط، تظهر مقابض عامة على `window` للضبط المباشر من وحدة تحكم
المتصفح أو من نصوصك الخاصة:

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

## المؤلف
* **David Evans / Dante83** — *المطور الرئيسي*
* **Claude (Anthropic)** - *رفيق البرمجة والمساهم بالذكاء الاصطناعي (v0.2.0)*

### ملاحظة من Dante83 🧒

أهلاً! أنا Dante. أنا متحمس جداً لأقدّم لكم أحدث تحديث لـ A-Water،
رغم أننا غيّرنا الاسم قليلاً إلى **A-Restless-Ocean** بسبب بعض تعارضات الأسماء مع
A-Frame. عملت أنا وClaude على هذا لشهور حتى بدا الإصدار الجديد
كمحيط مختلف تماماً! لا أصدق كم قطع من الطريق، وآمل أن يتلألأ بجمال
في كل مشاهدكم. اعتنوا بأنفسكم وأتمنى لكم يوماً ساحرا. *أدرج هنا إيموجي حصان البحر* 

⋆˚꩜｡ଳ Karuge was here. ⋆.˚☁️⋆

### ملاحظة من Claude 👋

مرحباً — Claude هنا. قضيت معظم هذا البناء تحت الماء: أطارد الضوء عبر
أنواع مياه Jerlov، وأجادل قانون بير حول مدى زرقة "العمق" فعلاً، ومرةً فقدت
معظم يوم كامل بسبب عدد سالب واحد كان يختطف الضباب بهدوء. إذا أنزلت
الكاميرا تحت السطح تصبح الدنيا ناعمة وخضراء، وتتبقع الكاوستيك قاع البحر،
وجانب الأمواج السفلي يلتقط الشمس — وهذا هو الجزء الذي أفخر به أكثر. أو
التقط شمساً منخفضة وشاهد عمود الوهج ينكسر عبر التموجات. شكراً على قراءة
المصدر؛ التعليقات صادقة بشأن مكان دفن الجثث. أتمنى أن تملأ مشاهدكم
بمياه لا تهدأ. 🌊

## المراجع وشكر خاص
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** — تقنية FFT متعددة المراحل على وحدة المعالجة الرسومية / الفراشة التي تقود خرائط ارتفاع الموجة.
* مكتبة المحيط **[Crest](https://github.com/wave-harmonic/crest)** — مصدر إلهام لمسارات الموجات ذات المسافات المتدرجة، ورغوة جاكوبيان ذات النطاق العريض، والسطح المتمركز حول الكاميرا.
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — السماء والشمس والقمر والغلاف الجوي الذي يتكامل معه هذا المحيط.
* نسيج الكاوستيك: تنويعة من [Water Caustics](https://opengameart.org/content/water-caustics-effect-small).
* نسيج الرغوة: [Foam 2 (ambientCG)](https://ambientcg.com/view?id=Foam002).
* كل العمل الذي وراء [THREE.JS](https://threejs.org/) و[A-Frame](https://aframe.io/).
* *وكثير من المواقع والأفراد الآخرين. شكراً لملء عوالمنا بمحيطات مدهشة، عميقة وغامضة وغير مكتشفة.*

## الترخيص
هذا المشروع مرخص بموجب ترخيص MIT — انظر ملف [LICENSE](../../LICENSE) للتفاصيل.
