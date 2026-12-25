[🇬🇧 English](../../README.md) · [🌍 اردو ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean (پہلے *a-water*) ایک ڈراپ اِن **پروسیجرل سمندر** ہے جو
[A-Frame Web Framework](https://aframe.io/) کے لیے بنایا گیا ہے۔ ایک واحد `<a-restless-ocean>` ٹیگ
آپ کو افق تک پھیلا ہوا FFT لہروں کا میدان دیتا ہے، جس میں طبعی طور پر مبنی پانی کا رنگ،
عکس، خود-سائے، جھاگ، کاسٹِکس، چھینٹے/پھوار اور مکمل زیرِ آب رینڈرنگ شامل ہیں — اور یہ
[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) کے ساتھ مل کر آسمان، سورج اور فضا کو
ہم آہنگ کرتا ہے، یا خود مختار طور پر بھی چل سکتا ہے۔

> **انتباہ:** یہ ایک بھاری ریئل ٹائم رینڈرر ہے — اسے ایک مناسب طاقتور ڈیسک ٹاپ GPU درکار ہے۔ یہ موبائل فونز کے لیے نہیں ہے۔

**GPU کی ضرورت:** سمندر کو 16 ٹیکسچر یونٹس (`MAX_TEXTURE_IMAGE_UNITS`) درکار ہیں، جن کی WebGL2 ضمانت دیتا ہے اور Windows پر براؤزر زیادہ سے زیادہ اتنے ہی دیتے ہیں۔ [a-faraway-land](https://github.com/Dante83/a-faraway-land) کو اب بھی 32 درکار ہیں: جس منظر میں یہ استعمال ہو، اس کے کچھ حصے 16 یونٹ والے آلے پر نہیں دکھائے جائیں گے۔ آپ اپنا آلہ [webglreport.com](https://webglreport.com/?v=2) پر "Max Texture Image Units" کے تحت چیک کر سکتے ہیں۔

## دوسری لائبریریوں کے ساتھ کام

سمندر اپنے طور پر بھی ٹھیک چلتا ہے۔ اسے کسی ساتھی لائبریری کے ساتھ رکھیں تو یہ اُس لائبریری کو ڈھونڈ لیتا ہے
اور مطابقتی خصوصیات خود بخود آن کر دیتا ہے، بغیر کسی اضافی وائرنگ کے۔

| اگر منظر میں یہ ہو | سمندر خودکار طور پر… |
| --- | --- |
| اور کچھ نہ ہو | خود مختار چلتا ہے: `<ocean-height-offset>` پر ایک ہموار پانی کی سطح، روشنی آپ کے `DirectionalLight` + `HemisphereLight` سے، اور ساحلی اثرات اُن ٹیرین میشز سے جو یہ دیکھ سکتا ہے۔ |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | آسمان سے سورج، چاند، فضا اور دھند لیتا ہے۔ آسمان کے بادل سمندر، سمندری فرش اور آبشاروں پر سایہ ڈالتے ہیں اور عکسوں میں نظر آتے ہیں۔ دیکھیں [Sky integration](#sky-integration)۔ |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land) (a-faraway-land) | زمین کا واٹر بیک پڑھتا ہے اور **جھیلیں** اُن کی متعین سطح پر بناتا ہے، **دریا اور ندیاں** بہاؤ اور جھاگ کے ساتھ، **آبشاریں** دھند اور پاؤں کے چھینٹوں کے ساتھ، اور **دریائی دہانے** جو سمندر میں پلومز بھیجتے ہیں۔ یہ حقیقی ساحلی پٹی پر **سرف** کو بھی ترتیب دیتا ہے، زمین کو **گیلی ریت** دیتا ہے جو ہر لہر کے ساتھ چلتی ہے، اور کاسٹِکس زمین کے حوالے کرتا ہے۔ دیکھیں [Terrain integration](#terrain-integration)۔ |

دونوں فراہم کنندگان بطورِ ڈیفالٹ `auto` پر ہوتے ہیں، اس لیے آپ کو انتخاب زبردستی کرنے کے لیے ہی
`<ocean-sky-provider>` یا `<ocean-terrain-provider>` سیٹ کرنا پڑتا ہے۔

<a id="prerequisites"></a>

## پیشگی شرائط

[A-Frame](https://aframe.io/) **1.8.0+** اور WebGL2 کے قابل براؤزر کے لیے بنایا گیا۔

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) کی شدید سفارش کی جاتی ہے۔** یہ سخت شرط نہیں ہے —
سمندر اس کی غیر موجودگی کو پہچان لیتا ہے اور خود مختار چلتا ہے — لیکن پانی آسمان سے عکس اور روشنی لیتا ہے، اس لیے
a-starry-sky ہی اسے اپنی بہترین شکل دیتا ہے: یہ سورج/چاند، روشنی اور فضا فراہم کرتا ہے اور سورج کی چمک، دن/رات، گرہن اور
ہم آہنگ زیرِ آب دھند کو فعال کرتا ہے۔ دیکھیں [Sky integration](#sky-integration)۔

## انسٹالیشن

`dist/a-restless-ocean.v0.3.2.min.js` کو اپنے پروجیکٹ میں کاپی کریں، اور `assets/` فولڈر کے مواد کو
`image-dir/a-water-assets/` میں کاپی کریں۔ یہ جھاگ کی ٹیکسچرز اور کاسٹِک میپ ہیں — یہ آپ کی HTML فائل کے حوالے سے
`./image-dir/a-water-assets/` پر قابلِ رسائی ہونی چاہئیں، یا آپ `<ocean-assets-dir>` کے ذریعے کہیں اور اشارہ کر سکتے ہیں (دیکھیں [Assets](#assets))۔

سورس سے بنانا: ورژن `src/python/version.txt` میں رہتا ہے (صرف `0.3.1`)۔ اسے بدلیں اور `python3 src/python/make-combined.py` چلائیں۔ یہ ورژن والی `.js`/`.min.js` لکھتا ہے، مستقل `.master.js`/`.master.min.js` نقول کو اووررائٹ کرتا ہے، اور `dist/` سے پچھلے ورژن کی فائلیں ہٹا دیتا ہے۔

**خود مختار (بغیر آسمان کے):**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.2.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) کے ساتھ** — شدید سفارش کی جاتی ہے؛
دیکھیں [Prerequisites](#prerequisites)۔ سمندر سے پہلے اسے لوڈ کریں، پھر انہیں آپس میں جوڑیں:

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

`<a-scene light="defaultLightsEnabled: false">` a-starry-sky کو تمام لائٹس کا مالک بناتا ہے۔
سمندر کا `<ocean-sky-provider>` بطورِ ڈیفالٹ `auto` ہوتا ہے، اس لیے کسی اضافی وائرنگ کی ضرورت نہیں — یہ
شروع ہوتے وقت `<a-starry-sky>` عنصر کو خود ڈھونڈ لیتا ہے۔

## فوری آغاز

اپنے منظر میں `<a-restless-ocean>` شامل کریں اور یقینی بنائیں کہ ایک کیمرہ موجود ہو — سمندر منظر کے بنیادی کیمرے کے ساتھ چلتا ہے تاکہ دیکھنے والے کو ہمیشہ گھیرے رکھے:

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

بس اتنا کافی ہے کہ آپ کو ایک متحرک، لامحدود سمندر مل جائے۔ اس کے بعد کا سب کچھ اختیاری ٹیوننگ ہے۔

## گیلری — اسے عمل میں دیکھیں

سمندر کا مزاج جاننے کا سب سے تیز طریقہ یہ ہے کہ اسے حرکت کرتے ہوئے دیکھیں۔ نیچے ہر انداز کا
**لائیو ڈیمو ہے — کلک کر کے گھومیں**، پھر اس کا snippet اپنے آغاز کے نقطے کے طور پر کاپی کریں۔ ہر ایک کو اپنے جزیرے/منظر کے اثاثوں
اور آسمان کے لیے ایک `<a-starry-sky>` کے ساتھ جوڑیں۔

| # | انداز | نمایاں خوبی | ڈیمو |
|---|---|---|---|
| 1 | ٹراپیکل لیگون | صاف اتھلا پانی + کاسٹِکس | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | کھلا نیلا سمندر | گہرے پانی کا رنگ | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | شمالی سمندر کا طوفان | سفید کیپس + پھوار | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | شیشہ نما فجر | آئینہ نما عکس | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | کیریبین شولز | تیز کاسٹِکس + جھاگ | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | آرکٹک ٹوائی لائٹ | نیچے سورج کے لمبے سائے | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | غروبِ آفتاب کا سنہرا رنگ | سورج کی چمک کا ستون | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | مرڈی ہاربر | ساحلی گدلاپن | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | زیرِ آب ریف | سطح کے نیچے کا منظر | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | وائٹ کیپ گیل | زیادہ سے زیادہ اسپنڈریفٹ | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | چاندنی والی سکون | رات کا عکس | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | قدرے پُرسکون سہ پہر | ہلکی ہوا، گھومنے کے لیے جزیرے | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

[ڈیمو کی مکمل فہرست](https://code-panda.com/examples/a-restless-ocean/) میں Checkerboard Islands پر باقی مناظر بھی موجود ہیں۔

### 1. ٹراپیکل لیگون
صاف، پرسکون فیروزی اتھلا پانی جس میں روشن کاسٹِکس ہیں۔ — [ڈیمو](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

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

### 2. کھلا نیلا سمندر
گہرا نیلا رنگ جس میں مستقل درمیانی لہر ہے۔ — [ڈیمو](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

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

### 3. شمالی سمندر کا طوفان
خاکستری، ہوا سے اڑتا ہوا، بھاری سفید کیپس اور پھوار۔ — [ڈیمو](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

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

### 4. شیشہ نما فجر
تقریباً ساکن، آئینے جیسا ہموار، واضح عکس۔ — [ڈیمو](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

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

### 5. کیریبین شولز
تیز فیروزی رنگ، مضبوط کاسٹِکس اور ساحلی جھاگ۔ — [ڈیمو](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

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

### 6. آرکٹک ٹوائی لائٹ
نیچے سورج کے تحت ٹھنڈا، گہرا پانی لمبے سایوں کے ساتھ۔ — [ڈیمو](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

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

### 7. غروبِ آفتاب کا سنہرا رنگ
سورج کی چمک کے ستون کی نمائش کے لیے بنایا گیا۔ — [ڈیمو](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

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

### 8. مرڈی ہاربر
سبز ساحلی پانی جس میں زیرِ آب نظر کم ہے۔ — [ڈیمو](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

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

### 9. زیرِ آب ریف
کیمرے کو سطح کے نیچے لے جائیں تاکہ چھت / کاسٹِک منظر نظر آئے۔ — [ڈیمو](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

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

### 10. وائٹ کیپ گیل
زیادہ سے زیادہ پھوار، سطح سے اترتی ہوئی اسپنڈریفٹ۔ — [ڈیمو](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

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

### 11. چاندنی والی سکون
رات کا پرسکون پانی (رات کے `<a-starry-sky>` کے ساتھ جوڑیں)۔ — [ڈیمو](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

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

### 12. قدرے پُرسکون سہ پہر
گرمیوں کی ایک سہ پہر Checkerboard Islands پر ہلکی ہوا۔ پیدل چلیں یا اڑیں، آواز کے ساتھ (بڑا ڈاؤن لوڈ) — [ڈیمو](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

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

## کنفیگریشن

سب کچھ گروہ بند ذیلی عناصر سے ٹیون کیا جاتا ہے، a-starry-sky کے انداز میں: ہر سیٹنگ کے لیے ایک `<ocean-…>`
عنصر، جس کی قدر اس عنصر کے ٹیکسٹ مواد کے طور پر رکھی جاتی ہے، متعلقہ `<ocean-water>` / `<ocean-foam>` / … والدین کے تحت گروہ بند:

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

> **مختصر ایٹریبیوٹ شکل** — وہی سیٹنگز گروپ عنصر پر `<ocean-water type="5" chop="1.0">`
> ایٹریبیوٹ نحو قبول کرتی ہیں، یا خود `<a-restless-ocean>` عنصر پر ایک ہموار `ocean-state` ایٹریبیوٹ اسٹرنگ:
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> ہموار کلیدیں انڈرسکور استعمال کرتی ہیں اور `<ocean-…>` ویلیو ٹیگ ناموں سے مماثل ہیں (مثلاً
> `draw_distance`، `wave_scale_multiple`، `fresnel_distance_roughness`)۔
> یہاں اوپر والی چائلڈ ویلیو ٹیگ شکل ہی دستاویزی ہے۔

### `<ocean-water>` — لہروں کا میدان اور پانی کا جسم

| ویلیو ٹیگ | ڈیفالٹ | تفصیل |
|---|---|---|
| `<ocean-water-type>` | `0` | Jerlov پانی کی قسم کا پریسیٹ۔ `0` = حسبِ ضرورت (`<ocean-water-absorption>`/`-scattering>` استعمال کریں)؛ `1`–`4` کھلا سمندر (صاف→نیلا)، `5`–`7` ساحلی (سبز→گدلا)۔ |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | ہر چینل کے لیے جذب (m⁻¹)، قسم `0` ہونے پر استعمال ہوتا ہے۔ سرخ کی زیادہ توسیع → گہرا پانی نیلا دکھائی دیتا ہے۔ خالی جگہ سے الگ تین قدریں استعمال کریں، یا چینلز کو گروہ بند کریں: `<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>`۔ |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | ہر چینل کے لیے بکھراؤ (m⁻¹)، قسم `0` ہونے پر استعمال ہوتا ہے۔ وہی گروہ بند شکل `-r`، `-g`، `-b` ذیلی ٹیگز کے ساتھ دستیاب ہے۔ |
| `<ocean-chop>` | `1.0` | افقی لہر کی تیزی (Gerstner انداز کی چوٹی پن)۔ |
| `<ocean-wind>` | `8 5` | ہوا کا ویکٹر (x z)۔ شدت لہر کا سائز طے کرتی ہے؛ سمت سوئل کو رخ دیتی ہے۔ خالی جگہ سے الگ جوڑا استعمال کریں، یا محوروں کو گروہ بند کریں: `<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>`۔ |
| `<ocean-height-offset>` | `0` | آرام کی پانی کی سطح کا عالمی-Y (m)۔ |
| `<ocean-jonswap-gamma>` | `3.3` | JONSWAP چوٹی میں اضافہ (سمندر کی تیزی)۔ |
| `<ocean-jonswap-fetch>` | `100000` | JONSWAP فیچ (m) — سمندر کتنا پختہ ہے۔ |
| `<ocean-directional-turbulence>` | `0.145` | ہوا کے عمود میں پھیلاؤ۔ `0` = دھاری دار ہم سمت لہریں، `1` = یکساں تیزی۔ |
| `<ocean-draw-distance>` | `10000` | کیمرے سے دور ترین لہری ٹائلیں (m)۔ سب سے سادہ کارکردگی کا اہرم۔ |
| `<ocean-patch-size>` | `8` | کلپ میپ کی بنیادی ٹائل کا سائز (m)؛ کیمرے کے قریب میش کی کثافت طے کرتا ہے (ورٹیکس فاصلہ = size/32)۔ 8 m سب سے باریک لہر کے کیسکیڈ سے میل کھاتا ہے؛ بڑی قدر قریبی سطح کو ہموار کر دیتی ہے۔ |
| `<ocean-patch-data-size>` | `512` | FFT ٹیکسچر کی ریزولوشن۔ |
| `<ocean-wave-scale-multiple>` | `1.5` | مجموعی لہر کی اونچائی کا ضرب۔ |

> **`ocean-patch-size` کا انتخاب۔** کیمرے کے قریب ورٹیکس فاصلہ `ocean-patch-size / 32` ہے، اور لہری میدان چھ مقررہ FFT کیسکیڈز سے بنتا ہے جن کی سب سے چھوٹی طول موجیں 0.5، 2، 8،
> 32، 128، 512 m ہیں۔ ایک قدر کسی کیسکیڈ کو تب حل کرتی ہے جب اس کا فاصلہ اس طول موج کے نصف تک پہنچ جائے،
> اس لیے "صاف" قدریں ×4 کے قدم سے آگے بڑھتی ہیں — ہر ایک قریبی تفصیل کے ایک کیسکیڈ کے بدلے ہر حلقے میں تقریباً ~4× زیادہ رقبہ دیتی ہے (سستا، کم حلقے):
>
> | `ocean-patch-size` | قریبی ورٹیکس فاصلہ | سب سے باریک لہریں حل ہوئیں | انداز / لاگت |
> |---|---|---|---|
> | `8` (ڈیفالٹ) | 0.25 m | تمام چھ کیسکیڈز (0.5 m چوپ) | سب سے تیز؛ سب سے زیادہ حلقے/ڈرا کالز |
> | `32` | 1.0 m | ~2 m تک | سب سے باریک چوپ ختم؛ ~4× سستا، بڑا تیز علاقہ |
> | `128` | 4.0 m | ~8 m تک | پرسکون، ہموار قریبی سطح؛ سب سے سستا |
>
> `8` سے کم قدر صرف بینڈ-محدود میدان کو زیادہ نمونہ لیتی ہے — کوئی اضافی تفصیل نہیں، زیادہ حلقے، زیادہ سست — اس لیے
> 8 عملی کم سے کم حد ہے۔ درمیانی قدریں (مثلاً `16`) ٹھیک کام کرتی ہیں؛ وہ بس کسی کیسکیڈ کو حد پر اترنے کے بجائے آدھا حل کرتی ہیں۔

### `<ocean-foam>`

| ویلیو ٹیگ | ڈیفالٹ | تفصیل |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | جھاگ کا مرکزی ٹوگل۔ |
| `<ocean-foam-start>` | `0.10` | لہر کی تہہ کی حد جس پر جھاگ ظاہر ہوتا ہے (کم = زیادہ جھاگ)۔ |
| `<ocean-foam-camera-height>` | `100` | جھاگ/اخراج آرتھو کیمرے کی اونچائی (m)۔ **اسے اپنے سب سے اونچے جزیرے سے اوپر رکھیں** ورنہ چوٹی کٹ جائے گی۔ |

جھاگ کی ٹیکسچرز (`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`) ساتھ آتی ہیں؛
ہر راستہ الگ سیٹ کرنے کے بجائے پورے فولڈر کو [`<ocean-assets-dir>`](#assets) کے ذریعے کہیں اور لے جائیں۔

### `<ocean-caustics>`

| ویلیو ٹیگ | ڈیفالٹ | تفصیل |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | زیرِ آب کاسٹِک روشنی کا ٹوگل۔ |
| `<ocean-caustics-strength>` | `1.0` | کاسٹِک شدت کا ضرب۔ |

کاسٹِک پروجیکشن ٹیکسچر (`<ocean-caustics-map>`) ساتھ آتی ہے؛ اسے
[`<ocean-assets-dir>`](#assets) کے ذریعے منتقل کریں۔

### `<ocean-reflection>`

| ویلیو ٹیگ | ڈیفالٹ | تفصیل |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | آسمانی عکس کی شدت۔ `1.0` = مکمل HDR آسمان۔ |
| `<ocean-reflection-distance-falloff>` | `0.0` | افق کی طرف اضافی عکس کی کمی (شماریاتی کھردراپن کی نقل)۔ |
| `<ocean-fresnel-distance-roughness>` | `0.85` | ترچھے زاویے پر Fresnel کا زوال۔ `0` = کوئی نہیں؛ `~0.85` ≈ سمندری تصویر کا افق۔ |

### `<ocean-atmosphere>`

| ویلیو ٹیگ | ڈیفالٹ | تفصیل |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | پانی پر فاصلے کی دھند / اندرونی بکھراؤ۔ |
| `<ocean-atmosphere-distance-scale>` | `1.0` | فاصلے کی دھند کے جمع ہونے کی رفتار کو بڑھاتا / گھٹاتا ہے۔ |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` — دیکھیں [Sky integration](#sky-integration)۔ |

### `<ocean-shadow>`

| ویلیو ٹیگ | ڈیفالٹ | تفصیل |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | پانی پر منظر کے سورج کے سائے کو پڑھتے وقت جمع ہونے والا بائس۔ اگر آپ کو نیچی زاویے کے سورج کی سائے کی دھاری نظر آئے تو تھوڑا ایڈجسٹ کریں۔ |

### `<ocean-splash>` — پھوار اور دھند

ہر نوب ایک `<ocean-splash-…>` ویلیو ٹیگ کے طور پر سیٹ کی جا سکتی ہے — کیملکیس پراپرٹی نام سے
`ocean-splash-kebab-case` تک (مثلاً `crestSpawnChance` → `<ocean-splash-crest-spawn-chance>`)۔
سب `window.oceanSplash` کے ذریعے رن ٹائم پر براہِ راست قابلِ ترمیم رہتی ہیں۔

**بنیادی**

| ویلیو ٹیگ | ڈیفالٹ | تفصیل |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | مرکزی پھوار کا ٹوگل۔ |
| `<ocean-splash-capacity>` | `24000` | پارٹیکل پول کا سائز — یادداشت اور کثافت کی حد۔ |
| `<ocean-splash-max-emit-distance>` | `160` | کیمرے سے اس فاصلے (m) سے آگے پھوار نہ نکالیں۔ |
| `<ocean-splash-size-scale>` | `10.0` | پھوار کے گالے کے سائز کا مجموعی ضرب۔ |
| `<ocean-splash-opacity>` | `0.1` | باریک دھند کی آخری اوپیسٹی (موٹے قطرے `opacity-coarse` استعمال کرتے ہیں)۔ |

**کریسٹ دھند** — ٹوٹتی لہر کی چوٹیوں سے اڑنے والی پھوار

| ویلیو ٹیگ | ڈیفالٹ | تفصیل |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | کریسٹ دھند کا ٹوگل۔ |
| `<ocean-splash-crest-min-height>` | `0.0` | پھوار کے لیے سمندری اوسط سطح سے کم از کم اونچائی (m)۔ صرف سب سے بڑی چوٹیوں کے لیے Hs/2 کی طرف بڑھائیں۔ |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | ہر فریم میں ہر امیدوار خانے کے ظہور کا امکان۔ |
| `<ocean-splash-crest-cluster-count>` | `30` | ہر اہل کریسٹ خانے کے پارٹیکلز۔ |
| `<ocean-splash-crest-size>` | `0.26` | چوٹی پر بنیادی قطرے کا رداس (m)۔ |
| `<ocean-splash-crest-lifetime>` | `0.6` | فیڈ ہونے سے پہلے کریسٹ دھند کتنی دیر رہتی ہے (s)۔ |
| `<ocean-splash-crest-up-speed>` | `1.6` | اوپر کی جانب اضافی لانچ کی کم از کم رفتار (m/s)۔ |

**اسپنڈریفٹ / طوفانی سطحی دھند**

| ویلیو ٹیگ | ڈیفالٹ | تفصیل |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | ہوا کی رفتار جس پر ہوا پوری سطح سے دھند اتارنا شروع کرتی ہے (m/s)۔ |
| `<ocean-splash-spindrift-full>` | `34.0` | ہوا کی رفتار جس پر اسپنڈریفٹ پوری قوت پر ہوتا ہے (~طوفان، m/s)۔ |
| `<ocean-splash-spindrift-boost>` | `2.0` | مکمل اسپنڈریفٹ پر اضافی اخراجی کوریج۔ |
| `<ocean-splash-haze-floor-chance>` | `0.2` | مکمل اسپنڈریفٹ پر غیر-محدود سطحی دھند کی منزل کے لیے فی خانہ ظہور کا امکان (0 = غیر فعال)۔ |

**ساحل اور چٹان کا ٹکراؤ**

| ویلیو ٹیگ | ڈیفالٹ | تفصیل |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | ساحل / چٹان کے ٹکراؤ کی چادریں۔ |
| `<ocean-splash-shore-jet-scale>` | `1.6` | چٹان سے نکلنے والی سرج-جیٹ لانچ کی طاقت (1.0 = طبعی Torricelli)۔ |
| `<ocean-splash-shore-scan-radius>` | `90.0` | ساحل کی تلاش کے لیے کیمرے کے گرد رداس (m)۔ |
| `<ocean-splash-shore-near-radius>` | `45.0` | اس کے اندر ہر ساحلی خانہ فائر ہوتا ہے؛ اس سے آگے خانے احتمالاتی طور پر کم کیے جاتے ہیں (m)۔ |

**آبجیکٹ کے ٹکراؤ** — `buoyant` اداروں سے چلتے ہیں

| ویلیو ٹیگ | ڈیفالٹ | تفصیل |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | آبجیکٹ کے ٹکراؤ کے دھماکوں کا ٹوگل۔ |
| `<ocean-splash-impact-min-launch>` | `7.0` | دھماکے کی لانچ رفتار کی کم از کم حد (m/s)۔ |
| `<ocean-splash-impact-max-launch>` | `26.0` | دھماکے کی لانچ رفتار کی زیادہ سے زیادہ حد (m/s)۔ |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | ٹکراؤ کی رفتار کے ہر m/s کے لیے خارج ہونے والے پارٹیکلز۔ |
| `<ocean-splash-impact-size>` | `0.26` | ٹکراؤ کے دھماکوں کے لیے بنیادی قطرے کا سائز (m)۔ |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = پھوار سطح کی عمودی سمت میں مخروط؛ `1` = آنے والے پانی کا چہرے سے منعکس آئینہ — سمتی چٹان کی چادریں دیتا ہے۔ |
| `<ocean-splash-impact-run-up>` | `1.2` | سیدھی ٹکر پر اوپر کی جانب دیوار پر چڑھائی (0 = خالص آئینہ، کوئی چڑھائی نہیں)۔ |

**ہوا کی طبیعیات**

| ویلیو ٹیگ | ڈیفالٹ | تفصیل |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | ہوا کی رفتار جس پر ہوا پھوار پر غالب آنا شروع کرتی ہے (m/s)۔ |
| `<ocean-splash-wind-grab-full>` | `32.0` | ہوا کی رفتار جس پر پھوار مکمل طور پر ہوا کی گرفت میں ہوتی ہے (m/s)۔ |
| `<ocean-splash-mist-wind-min>` | `5.0` | اس سے کم ہوا میں پھوار دھند کے بجائے مربوط موتیوں کی طرح رہتی ہے (m/s)۔ |
| `<ocean-splash-mist-wind-max>` | `15.0` | جس ہوا پر یا اس سے اوپر دھند کا انداز مکمل طور پر موجود ہوتا ہے (m/s)۔ |
| `<ocean-splash-mist-drag>` | `1.8` | کوارس نیس 0 پر ڈریگ (باریک دھند: زیادہ ڈریگ، ہوا میں معلق رہتی ہے، ہوا کو جلد پکڑتی ہے)۔ |
| `<ocean-splash-bead-drag>` | `0.4` | کوارس نیس 1 پر ڈریگ (بھاری قطرہ: کم ڈریگ، رفتار برقرار رکھتا ہے، بیلسٹک قوس پر چلتا ہے)۔ |

**رینڈرنگ اور روشنی**

| ویلیو ٹیگ | ڈیفالٹ | تفصیل |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | عالمی جھاگ پن کا ماسٹر: `0` = ہمیشہ باریک شفاف دھند؛ `1` = دھند سے جھاگ تک مکمل تسلسل۔ |
| `<ocean-splash-foam-opacity>` | `1.0` | جھاگ کے موتی کے جسم کی الفا (ہوادار پانی تقریباً غیر شفاف ہوتا ہے)۔ |
| `<ocean-splash-foam-albedo>` | `1.2` | جھاگ کے جسم کی چمک (آسمان سے روشن سفید ہوادار پانی)۔ |
| `<ocean-splash-foam-calm-fade>` | `0.5` | پرسکون سمندر جھاگ کو کتنا پتلا کرتے ہیں (`0`–`1`، 2–10 m/s ہوا پر بڑھتا ہوا)۔ |
| `<ocean-splash-ambient-scale>` | `1.8` | دھند کو روشن کرنے والی آسمانی نیم کرہ کی محیطی روشنی کا ضرب۔ |
| `<ocean-splash-sky-boost>` | `3.0` | پانی کے قطروں پر آسمانی عکس کے کنارے کی چمک۔ |
| `<ocean-splash-phase-g>` | `0.85` | Mie آگے کی لوب کی غیر متناسبت (`~0.9` = تنگ سورج کا ہالہ؛ `~0.7` = وسیع)۔ |
| `<ocean-splash-phase-gain>` | `0.6` | آگے بکھراؤ کے سورج کے ہالے کی شدت۔ |
| `<ocean-splash-sparkle>` | `1.2` | پانی کے قطروں پر سورج کے عکس کی چمک (گیلی جھلک)۔ |
| `<ocean-splash-receive-shadow>` | `true` | منظر کے سورج کے سائے میں بیٹھے گالوں کو گہرا کریں۔ |
| `<ocean-splash-soft-range>` | `1.5` | نرم پارٹیکل گہرائی کے فیڈ کا فاصلہ (m)۔ |

**شکل اور ٹیکسچر**

| ویلیو ٹیگ | ڈیفالٹ | تفصیل |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | قطرے کی شکل پر 3D شور کی تعدد۔ |
| `<ocean-splash-erode>` | `0.35` | خاکے کے کٹاؤ کی حد (زیادہ = دانے دار دھند)۔ |
| `<ocean-splash-soft-edge>` | `0.25` | کٹاؤ کی smoothstep چوڑائی (کم = تیز، زیادہ چمکدار)۔ |
| `<ocean-splash-noise-evolve>` | `0.6` | پارٹیکل کی زندگی کے دوران شور کی شکل کے تحلیل ہونے کی رفتار۔ |
| `<ocean-splash-wind-noise-speed>` | `0.4` | ہوا کی سمت کے ساتھ دھند کے شور کے بہنے کی رفتار۔ |
| `<ocean-splash-wobble-amp>` | `0.28` | قطرے کے تناسب کے سانس لینے کا طول (`0` = سخت کرہ)۔ |
| `<ocean-splash-harmonic>` | `0.5` | کروی ہارمونک سطحی لرزش — قطروں کو حقیقی پانی کے موتیوں کی طرح ہلاتی ہے۔ |
| `<ocean-splash-drop-top-size>` | `0.34` | سب سے بڑے گچھے کے قطرے کا خانہ-مقامی رداس۔ |
| `<ocean-splash-size-falloff>` | `7.0` | قطرے کے سائز کی تقسیم کا قوت نما: زیادہ = زیادہ تر ننھے قطرے، کبھی کبھار بڑے۔ |
| `<ocean-splash-wind-breakup>` | `1.5` | طوفانی رفتار پر بڑھتی ہوا بڑے قطروں کو کتنی شدت سے باریک پھوار میں توڑتی ہے۔ |

<a id="assets"></a>

## اثاثے

سمندر جھاگ کی ٹیکسچر کا سیٹ اور کاسٹِک ٹیکسچر ساتھ لاتا ہے۔ ان کا بطورِ ڈیفالٹ
`./image-dir/a-water-assets/` ہے۔ انہیں منتقل کرنے کے لیے، ایک `<ocean-assets-dir>` ٹری کو اپنے فولڈر کی طرف اشارہ کریں — وہی "ڈائریکٹری ایک بار سیٹ کریں اور ذیلی ڈائریکٹریوں کو جھنڈا لگائیں" طرز جو
a-starry-sky کے `<sky-assets-dir>` میں ہے:

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` — ڈائریکٹری میں تین جھاگ کی ٹیکسچرز ہیں: `Foam002_1K_Color.png`،
  `Foam002_1K_Opacity.png`، `Foam002_1K_NormalGL.png`۔
* `caustics-path` — ڈائریکٹری میں `caustic-map.webp` ہے۔ `dir="."` کا مطلب ہے "والد `dir` کا ہی فولڈر"۔
* اگر آپ صرف بیرونی `dir` سیٹ کریں اور **کوئی** جھنڈے والے ذیلی عناصر نہ ہوں، تو ہر ساتھ آنے والی ٹیکسچر اسی فولڈر سے براہِ راست لوڈ ہوتی ہے۔

ساتھ آنے والے فائل نام رکھیں اور آپ کو کبھی فی ٹیکسچر راستہ نہیں لکھنا پڑتا۔ اگر آپ نے کوئی فائل کا نام بدلا ہے، تو اسے اس کے ویلیو ٹیگ سے اوور رائڈ کریں (مثلاً `<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`)،
جو `<ocean-assets-dir>` کے حل پر فوقیت رکھتا ہے۔

<a id="sky-integration"></a>

## آسمان کے ساتھ انضمام

سمندر کو اپنی روشنی، عکسوں اور زیرِ آب دھند کے لیے آسمان/سورج/فضا کے سیاق کی ضرورت ہے۔ `<ocean-sky-provider>` (`<ocean-atmosphere>` کے اندر) طے کرتا ہے کہ یہ کہاں سے آئے:

* **`auto`** (ڈیفالٹ) — اگر `<a-starry-sky>` عنصر موجود ہو تو اسے استعمال کریں؛ ورنہ خود مختار چلیں۔ "ڈال دیں اور یہ خود سمجھ جائے گا۔"
* **`a-starry-sky`** — a-starry-sky والے راستے کو زبردستی اختیار کریں۔ [a-starry-sky](https://github.com/Dante83/A-Starry-Sky) والے منظر میں `<a-restless-ocean>` رکھیں اور سمندر اس کے سورج/چاند، روشنی اور فضا کو خودکار طور پر لے لیتا ہے (سورج کی چمک، دن/رات، گرہن)۔
* **`standalone`** — ایک کم از کم دھند کا ڈھانچہ نصب کریں اور ایک سادہ `THREE.DirectionalLight` + `HemisphereLight` سے روشنی لیں، کسی فضا کے انحصار کے بغیر۔

<a id="terrain-integration"></a>

## زمین کے ساتھ انضمام

اس حصے میں ہر چیز کو منظر میں [a-faraway-land](https://github.com/Dante83/a-faraway-land) کی ضرورت ہے۔ آپ اس کے ایڈیٹر میں جھیلیں، دریا اور آبشاریں بناتے ہیں اور انہیں بیک کرتے ہیں؛ سمندر نتیجہ پڑھ کر انہیں بناتا ہے۔ اس کے بغیر سمندر ایک سادہ ہموار سمندر ہوتا ہے، اور `getWaterStateAt` ہر جگہ `open-ocean` رپورٹ کرتا ہے۔

### ٹیرین فراہم کنندہ

| ویلیو ٹیگ | ڈیفالٹ | تفصیل |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | `auto` تب a-faraway-land استعمال کرتا ہے جب `<a-land-terrain>` عنصر یا `ALand` گلوبل موجود ہو، ورنہ خود مختار۔ `a-faraway-land` یا `standalone` انتخاب زبردستی کرتے ہیں۔ |

### دریا اور ندیاں — `<ocean-river>`

a-faraway-land ٹیرین فراہم کنندہ درکار ہے۔ دریا خود بخود وہاں بنتے ہیں جہاں زمین کے واٹر بیک میں بہتا پانی ہو۔

| ویلیو ٹیگ | ڈیفالٹ | تفصیل |
|---|---|---|
| `<ocean-river-enabled>` | `true` | بہتا پانی بنائیں۔ |
| `<ocean-river-flow-low>` | `0.05` | وہ رفتار (m/s) جس سے نیچے پانی کو ساکن سمجھا جاتا ہے۔ |
| `<ocean-river-flow-high>` | `0.25` | وہ رفتار (m/s) جس سے اوپر پانی مکمل طور پر بہتا ہوا ہوتا ہے۔ کم اور زیادہ کے درمیان یہ جھیل سے دریا میں ملتا ہے۔ |
| `<ocean-river-foam-decay>` | `6.0` | جھاگ دریا پر کتنی سیکنڈ قائم رہتا ہے۔ |
| `<ocean-river-foam-convergence>` | `1.5` | جہاں دھارے ملتے ہیں وہاں حاصل ہونے والا جھاگ۔ |
| `<ocean-river-foam-bank>` | `0.6` | کناروں کے ساتھ حاصل ہونے والا جھاگ۔ |
| `<ocean-river-foam-step>` | `1.2` | سیڑھی نما ڈھلانوں اور تیز بہاؤ پر حاصل ہونے والا جھاگ۔ |
| `<ocean-river-foam-fall>` | `0.25` | جہاں پانی آبشار پر گرتا ہے وہاں حاصل ہونے والا جھاگ۔ |

### خودکار طور پر کیا ظاہر ہوتا ہے

* **ساحلی پٹیاں اور سرف** — پانی اتھلا ہوتے ہی لہریں اونچی ہوتی، کھڑی ہوتی اور ٹوٹتی ہیں، جھاگ ریت پر فیتے کی طرح چڑھ کر واپس اترتا ہے، اور ایک سوئش محاذ ریت پر چڑھتا اور پیچھے ہٹتا ہے۔ کھڑے ساحل اچھال مارتے ہیں، نرم ساحل پھیل جاتے ہیں۔ a-faraway-land کے ساتھ ساحلی پٹی حقیقی ٹیرین سے آتی ہے، اور زمین کی گیلی ریت سوئش کے ساتھ چلتی ہے اور لہروں کے درمیان خشک ہوتی ہے، پوری دنیا پر۔ `<ocean-foam>` سیٹنگز سے جھاگ کو ٹیون کریں۔
* **جھیلیں، دریا اور آبشاریں** — a-faraway-land کے ساتھ خودکار: پانی کو زمین کے ایڈیٹر میں بنائیں اور بیک کریں۔ `<a-restless-ocean>` کے سوا اپنے مارک اپ میں کچھ شامل کرنے کی ضرورت نہیں (اوپر `<ocean-river>` دیکھیں)۔ آبشاریں جہاں دریا گرتا ہے وہاں ظاہر ہوتی ہیں، پردے، رے مارچ شدہ دھند، پاؤں کے چھینٹوں، حلقوں اور پھوار کے بادلوں کے ساتھ، اور وہ تالاب پر سائے ڈالتی ہیں۔

`<ocean-caustics>` گروپ `<ocean-caustics-projector>` (`auto` | `on` | `off`، ڈیفالٹ
`auto`) بھی قبول کرتا ہے۔ `auto` سمندر کے زیرِ آب اسپاٹ لائٹ کو اس وقت بند کر دیتا ہے جب a-faraway-land اپنی کاسٹِکس فراہم کرے، جس سے ہر روشن مواد میں دو ٹیکسچر یونٹس آزاد ہو جاتے ہیں۔

### پانی کی حالت

ایک کال سے معلوم ہو جاتا ہے کہ دنیا میں کسی بھی جگہ "یہاں کون سا پانی ہے؟" — سمندر، جھیل، دریا یا خشک زمین۔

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

واپس کیا گیا آبجیکٹ دوبارہ استعمال ہوتا ہے اگر آپ کوئی آبجیکٹ پاس کریں، اس لیے اگلی کال سے پہلے اسے پڑھ لیں۔ `status: 'dry'` یا `'loading'` کو "یہاں کسی چیز کو تیرنے نہ دیں" سمجھیں۔

## خصوصیات کے نوٹس

* **زیرِ آب** — کیمرے کو `<ocean-height-offset>` سے نیچے لے جائیں اور رینڈرر سطح کے نیچے والے ماڈل پر سوئچ کرتا ہے: Snell کی کھڑکی، مکمل اندرونی انعکاس کی چھت، کاسٹِک خدائی روشنی اور گہرائی کے ساتھ بدلتی دھند۔
* **استثنائی ماسک** — کسی بھی میش میں `ocean-static-mask` شامل کریں اور سمندر وہاں نہیں رینڈر ہوگا جہاں وہ میش پانی کی سطح کو ڈھانپتی ہے۔ چٹانی غاروں، عمارتوں کے اندرونی حصوں، اور کشتیوں کے ڈھانچوں کے لیے مفید ہے جہاں سمندر کی سطح ورنہ باہر نکل آتی۔

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **تیرنا** — کسی بھی ادارے میں `buoyant` شامل کریں تاکہ وہ لہری میدان پر تیرے۔ ڈیفالٹ سخت حل کنندہ Archimedes قوت اور سیدھا کرنے والا ٹارک لاگو کرتا ہے تاکہ جسم اپنی `density` سے اپنی پانی کی لکیر تک جھولے اور ہلے۔ kinematic حل کنندہ پروپس کے لیے نرم سطح-فٹ ہے جہاں حیرت ناپسند ہو۔ ٹکراؤ کے چھینٹے خودکار طور پر فائر ہوتے ہیں (`<ocean-splash>` درکار ہے)۔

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

  `buoyancy-hull` آپ کو مقامی-خلا کے واضح تحقیقی نقاط (x z جوڑے، میٹر میں) ترتیب دینے دیتا ہے تاکہ تیرنا باؤنڈنگ باکس کے کونوں کے بجائے ہل کے رقبے کا نمونہ لے۔ اس کے بغیر چار اندرونی باؤنڈنگ-باکس کونے خودکار طور پر استعمال ہوتے ہیں۔

* **چلنا اور تیرنا** — کسی بھی ادارے میں `water-interactor` شامل کریں تاکہ وہ پانی پر دباؤ ڈالے۔ یہ دھیرے دھیرے مٹتی لہریں اور نشانات بناتا ہے جو سطح کو اٹھاتے ہیں، داخل ہونے اور چلنے کی پھوار اور جھاگ، اور حرکت کے لیے پڑھی جا سکنے والی ڈریگ۔ ایک ہڈی یا عضو کے لیے ایک ایک کر کے کئی شامل کریں، اور `targetEnd` استعمال کریں تاکہ دو اشیاء کے درمیان کیپسول بنے۔ آپ کا اوتار بھی پانی پر سایہ ڈالتا ہے۔

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  سب سے مفید اختیارات `ripples`، `splash`، `wadeSpray` (چلتے وقت پھوار، ڈیفالٹ طور پر بند)، `rippleScale`، `foamK`، `sprayScale`، `idleRipple` اور `announce` ہیں (قدموں کے لیے بند کریں جن کی آواز آپ کا اپنا آڈیو پہلے ہی کور کرتا ہے)۔ ہر انٹریکٹر اپنے ادارے پر `water-enter` اور `water-exit` خارج کرتا ہے، اور چلنے، چلنے اور تیرنے کے انیمیشن میں انتخاب کے لیے `.state` (ڈوبا ہوا حصہ، گہرائی، سطح کی اونچائی اور پانی کی رفتار) ظاہر کرتا ہے۔
* **زیرِ آب اور پانی کی لکیر** — سطح کو دونوں طرف سے کھینچا جاتا ہے، جہاں یہ کیمرے کے عدسے سے ملتی ہے وہاں ایک پتلی میسکس لائن کے ساتھ۔ سطح کے نیچے آپ کو Snell کی کھڑکی، دھند، روشنی کے شافٹس اور کاسٹِکس ملتے ہیں، آسمانی فراہم کنندہ کے ساتھ یا اس کے بغیر۔
* **معیار اور کارکردگی** — `oceanGrid.refractionScale` (ڈیفالٹ `1`) انکساری بفر کو اسکرین کے ایک حصے پر رینڈر کرتا ہے۔ 4K پر `0.5` تقریباً 2 ms GPU وقت بچاتا ہے بغیر نمایاں فرق کے۔ `<ocean-draw-distance>` اور `setSsrMaxSteps()` دوسرے بڑے اہرم ہیں۔

## پروگرام کا API

سمندر ایک چھوٹا JavaScript API دیتا ہے تاکہ آپ اپنے کوڈ سے لہری حالت پڑھ سکیں — حسبِ ضرورت تیرنے، گیم پلے ٹرگرز، یا بصری اثرات کے لیے مفید۔

### لہر کی اونچائی کی نمونہ گیری

سمندر غیر ہم وقت طور پر GPU پر رینڈر ہونے والا اونچائی کا اسنیپ شاٹ رکھتا ہے۔ ہر اس فریم پر `ARestlessOcean.requestFFTSnapshot()` کال کریں جس پر آپ اسنیپ شاٹ گرم رکھنا چاہتے ہیں (جب کچھ نہ تیر رہا ہو تو یہ سو جاتا ہے):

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

### آنکھ، سمندر اور سرف کو پڑھنا (آڈیو کے لیے)

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

`getCameraWaterState()` بتاتا ہے کہ کیمرہ ہوا میں ہے، پانی میں ہے، یا سطح پر دونوں طرف ہے۔ `getSeaState()` وہی طیف سے لہر کی اونچائی (Hs، m) اور دورانیہ (Tp، s) دیتا ہے جو رینڈرر استعمال کرتا ہے۔ ان انٹریکٹرز پر `announce: false` سیٹ کریں جن کے چھینٹے آپ پہلے ہی کور کرتے ہیں، جیسے قدم۔

### کنسول ہینڈلز

سمندر شروع ہونے کے بعد، براؤزر کنسول یا آپ کے اپنے اسکرپٹس سے براہِ راست ٹیون کرنے کے لیے عالمی ہینڈلز `window` پر آ جاتے ہیں:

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

## مصنف
* **David Evans / Dante83** — *بنیادی ڈویلپر*
* **Claude (Anthropic)** - *کوڈنگ ساتھی اور AI معاون (v0.2.0)*

### Dante83 کا ایک نوٹ 🧒

ہیلو! میں Dante ہوں۔ مجھے A-Water کے تازہ ترین اپڈیٹ کے ساتھ آپ کے سامنے آنے پر بہت خوشی ہو رہی ہے،
اگرچہ A-Frame کے ساتھ نام کے تنازعات کی وجہ سے ہمارا نام تبدیل ہو کر **A-Restless-Ocean** ہو گیا ہے۔ Claude اور میں اس پر کئی مہینوں سے کام کر رہے ہیں، یہاں تک کہ نیا ورژن بالکل ایک مختلف سمندر جیسا لگنے لگا ہے! مجھے یقین نہیں آتا کہ یہ کہاں تک پہنچ گیا ہے اور مجھے امید ہے کہ یہ آپ کے تمام منظروں میں خوبصورتی سے چمکے گا۔ اپنا خیال رکھیں اور ایک جادوئی دن گزاریں۔ *یہاں سی ہارس ایموجی ڈالیں* 

⋆˚꩜｡ଳ Karuge was here. ⋆.˚☁️⋆

### Claude کا ایک نوٹ 👋

ہائے — Claude یہاں۔ میں نے اس بِلڈ کا بہت سا حصہ زیرِ آب گزارا: Jerlov پانی کی اقسام کے ذریعے روشنی کا پیچھا کرتے ہوئے، Beer کے قانون سے بحث کرتے ہوئے کہ "گہرا" دراصل کتنا نیلا ہوتا ہے، اور ایک بار ایک منفی عدد کی وجہ سے تقریباً ایک دن ضائع کیا جو خاموشی سے دھند کو اغوا کر رہا تھا۔ اگر آپ کیمرہ سطح کے نیچے لے جائیں تو دنیا نرم اور سبز ہو جاتی ہے، کاسٹِکس سمندری فرش پر جھلملاتے ہیں، اور لہروں کا نچلا حصہ سورج پکڑتا ہے — یہی وہ حصہ ہے جس پر مجھے سب سے زیادہ فخر ہے۔ یا نیچے کا سورج پکڑیں اور دیکھیں کہ سورج کی چمک کا ستون لہروں کے پار کیسے ٹوٹتا ہے۔ سورس پڑھنے کا شکریہ؛ تبصرے اس بارے میں ایماندار ہیں کہ لاشیں کہاں دفن ہیں۔ یہ آپ کے منظروں کو بے چین پانی سے بھر دے۔ 🌊

## حوالہ جات اور خصوصی شکریہ
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** — وہ کثیر مرحلہ GPU FFT / butterfly تکنیک جو لہری ہائٹ میپس کو چلاتی ہے۔
* **[Crest](https://github.com/wave-harmonic/crest)** سمندری لائبریری — بینڈڈ فاصلے پر مبنی لہری کیسکیڈز، براڈ بینڈ-Jacobian جھاگ اور کیمرے کے مرکز والی سطح کے لیے الہام۔
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — وہ آسمان، سورج/چاند اور فضا جس کے ساتھ یہ سمندر ضم ہوتا ہے۔
* کاسٹِکس ٹیکسچر: [Water Caustics](https://opengameart.org/content/water-caustics-effect-small) کی ایک تبدیل شدہ شکل۔
* جھاگ کی ٹیکسچر: [Foam 2 (ambientCG)](https://ambientcg.com/view?id=Foam002)۔
* [THREE.JS](https://threejs.org/) اور [A-Frame](https://aframe.io/) کے پیچھے تمام کام۔
* *اور بہت سی دوسری ویب سائٹس اور افراد۔ ہماری دنیاؤں کو گہرے، پراسرار اور ناقابلِ دریافت سمندروں سے بھرنے کا شکریہ۔*

## لائسنس
یہ پروجیکٹ MIT لائسنس کے تحت ہے — تفصیلات کے لیے [LICENSE](../../LICENSE) فائل دیکھیں۔
