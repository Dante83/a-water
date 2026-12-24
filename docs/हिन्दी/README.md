[🇬🇧 English](../../README.md) · [🌍 हिन्दी ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean (पहले *a-water*) [A-Frame Web Framework](https://aframe.io/) के लिए एक ड्रॉप-इन **प्रोसीजरल महासागर** है। एक अकेला `<a-restless-ocean>` टैग आपको एक क्षितिज-व्यापी FFT तरंग क्षेत्र देता है, जिसमें भौतिक रूप से आधारित जल का रंग, परावर्तन, स्व-छाया, झाग, कॉस्टिक्स, स्प्लैश/फुहार और पूर्ण पानी के नीचे का रेंडरिंग शामिल है। यह मिलान वाले आकाश, सूर्य और वायुमंडल के लिए [a-starry-sky](https://github.com/Dante83/A-Starry-Sky) के साथ एकीकृत होता है, या स्वतंत्र रूप से भी चल सकता है।

> **चेतावनी:** यह एक भारी रियल-टाइम रेंडरर है — इसके लिए एक उचित रूप से शक्तिशाली डेस्कटॉप GPU की आवश्यकता होती है। यह मोबाइल फ़ोन के लिए नहीं बनाया गया है।

**GPU आवश्यकता:** महासागर को 16 टेक्सचर यूनिट (`MAX_TEXTURE_IMAGE_UNITS`) चाहिए, जितनी की WebGL2 गारंटी देता है और Windows पर ब्राउज़र अधिकतम उतनी ही देते हैं। [a-faraway-land](https://github.com/Dante83/a-faraway-land) को अब भी 32 चाहिए: जिस दृश्य में वह हो, उसके कुछ हिस्से 16-यूनिट वाले डिवाइस पर नहीं बनेंगे। आप इसे [webglreport.com](https://webglreport.com/?v=2) पर "Max Texture Image Units" के अंतर्गत जांच सकते हैं।

## अन्य लाइब्रेरी के साथ काम करना

महासागर अपने आप भी ठीक चलता है। इसे किसी सहोदर लाइब्रेरी के बगल में रखें, और यह उस लाइब्रेरी को ढूंढ लेता है और मिलती-जुलती सुविधाएं चालू कर देता है, बिना किसी अतिरिक्त वायरिंग के।

| यदि दृश्य में यह है | महासागर स्वतः… |
| --- | --- |
| और कुछ नहीं | स्वतंत्र रूप से चलता है: `<ocean-height-offset>` पर एक समतल जल सतह, आपके `DirectionalLight` + `HemisphereLight` से प्रकाश, और जो टेरेन मेश वह देख सकता है उनसे तट प्रभाव। |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | आकाश से सूर्य, चंद्रमा, वायुमंडल और कोहरा लेता है। आकाश के बादल समुद्र, समुद्रतल और जलप्रपातों पर छाया डालते हैं और परावर्तनों में दिखते हैं। देखें: [Sky integration](#sky-integration)। |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land) (a-faraway-land) | भूमि की जल बेक पढ़ता है और **झीलें** उनके लिखित स्तर पर बनाता है, **नदियां और नाले** धारा और झाग के साथ, **जलप्रपात** धुंध और पैरों के छींटों के साथ, और **नदी के मुहाने** जो समुद्र में प्लूम भेजते हैं। यह वास्तविक तटरेखा पर **सर्फ** भी आकार देता है, भूमि को **गीली रेत** देता है जो हर लहर के साथ चलती है, और कॉस्टिक्स भूमि को सौंपता है। देखें: [Terrain integration](#terrain-integration)। |

दोनों प्रदाता डिफ़ॉल्ट रूप से `auto` पर होते हैं, इसलिए आप किसी चुनाव को जबरन लागू करने के लिए ही `<ocean-sky-provider>` या `<ocean-terrain-provider>` सेट करते हैं।

<a id="prerequisites"></a>

## पूर्वापेक्षाएं

[A-Frame](https://aframe.io/) **1.8.0+** और WebGL2-सक्षम ब्राउज़र के लिए बनाया गया।

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) की अत्यधिक अनुशंसा की जाती है।** यह कठोर आवश्यकता नहीं है — महासागर उसकी अनुपस्थिति का पता लगाता है और स्वतंत्र रूप से चलता है — लेकिन जल आकाश से परावर्तन और प्रकाश लेता है, इसलिए a-starry-sky ही इसे सबसे अच्छा दिखाता है: यह सूर्य/चंद्रमा, प्रकाश और वायुमंडल प्रदान करता है और सूर्य की चमक, दिन/रात, ग्रहण और मिलते-जुलते पानी के नीचे के कोहरे को अनलॉक करता है। देखें: [Sky integration](#sky-integration)।

## स्थापना

`dist/a-restless-ocean.v0.3.1.min.js` को अपने प्रोजेक्ट में कॉपी करें, और `assets/` फ़ोल्डर की सामग्री को `image-dir/a-water-assets/` में कॉपी करें। ये झाग की टेक्सचर और कॉस्टिक मैप हैं — इन्हें आपकी HTML फ़ाइल के सापेक्ष `./image-dir/a-water-assets/` पर पहुंचा जा सकना चाहिए, या आप `<ocean-assets-dir>` से कहीं और इंगित कर सकते हैं (देखें: [Assets](#assets))।

स्रोत से निर्माण: संस्करण `src/python/version.txt` में रहता है (बस `0.3.1`)। उसे संपादित करें और `python3 src/python/make-combined.py` चलाएं। यह संस्करणित `.js`/`.min.js` लिखता है, स्थायी `.master.js`/`.master.min.js` प्रतियों को अधिलेखित करता है, और `dist/` से पिछले संस्करण की फ़ाइलें हटा देता है।

**स्टैंडअलोन (बिना आकाश):**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.1.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) के साथ** — जोरदार अनुशंसित; देखें: [Prerequisites](#prerequisites)। महासागर से पहले इसे लोड करें, फिर उन्हें जोड़ें:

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

`<a-scene light="defaultLightsEnabled: false">` a-starry-sky को सभी प्रकाश स्रोतों का स्वामी बनने देता है। महासागर का `<ocean-sky-provider>` डिफ़ॉल्ट रूप से `auto` होता है, इसलिए किसी अतिरिक्त वायरिंग की आवश्यकता नहीं है — यह शुरुआत में `<a-starry-sky>` एलिमेंट ढूंढ लेता है।

## त्वरित शुरुआत

अपने दृश्य में `<a-restless-ocean>` जोड़ें और सुनिश्चित करें कि एक कैमरा है — महासागर दृश्य के प्राथमिक कैमरे का अनुसरण करता है ताकि वह हमेशा दर्शक को घेरे रहे:

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

बस इतने से आपको एक एनिमेटेड, अनंत महासागर मिल जाता है। नीचे का सब कुछ वैकल्पिक ट्यूनिंग है।

## गैलरी — इसे क्रिया में देखें

महासागर का अनुभव पाने का सबसे तेज़ तरीका है उसे हिलते हुए देखना। नीचे हर रूप का **लाइव डेमो है — क्लिक करें और चारों ओर उड़ें**, फिर उसका स्निपेट एक शुरुआती बिंदु के रूप में कॉपी करें। हर एक को अपनी द्वीप/दृश्य संपत्तियों और आकाश के लिए एक `<a-starry-sky>` के साथ जोड़ें।

| # | रूप | क्या दिखाता है | डेमो |
|---|---|---|---|
| 1 | Tropical Lagoon | साफ उथला पानी + कॉस्टिक्स | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | Open Blue Ocean | गहरे पानी का शरीर-रंग | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | North Sea Storm | सफ़ेद टोपी वाली लहरें + फुहार | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | Glassy Dawn | दर्पण जैसे परावर्तन | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | Caribbean Shoals | तेज़ कॉस्टिक्स + झाग | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | Arctic Twilight | लंबी निम्न-सूर्य छायाएं | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | Sunset Gold | सूर्य-चमक स्तंभ | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | Murky Harbor | तटीय गंदलापन | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | Underwater Reef | सतह के नीचे का दृश्य | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | Whitecap Gale | अधिकतम स्पिनड्रिफ़्ट | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | Moonlit Calm | रात का परावर्तन | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | कुछ शांत दोपहर | हल्की हवा, घूमने के लिए द्वीप | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

[डेमो की पूरी सूची](https://code-panda.com/examples/a-restless-ocean/) में Checkerboard Islands पर बाकी दृश्य भी हैं।

### 1. Tropical Lagoon
साफ, शांत फ़िरोज़ी उथला पानी जिसमें चमकीले कॉस्टिक्स हों। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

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
स्थिर मध्यम उभार के साथ गहरा नेवी। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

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
धूसर, हवा से उड़ा हुआ, भारी सफ़ेद टोपियां और फुहार। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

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
लगभग स्थिर, दर्पण-समतल, तीखे परावर्तन। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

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
तीखा फ़िरोज़ी रंग, तेज़ कॉस्टिक्स और तट का झाग। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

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
निम्न सूर्य के नीचे ठंडा, गहरा पानी और लंबी छायाएं। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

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
सूर्य-चमक स्तंभ को दिखाने के लिए बनाया गया। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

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
हरा तटीय पानी जिसमें पानी के नीचे की दृश्यता कम हो। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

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
छत / कॉस्टिक दृश्य के लिए कैमरे को सतह के नीचे उड़ाएं। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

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
अधिकतम फुहार, सतह से उखड़ती स्पिनड्रिफ़्ट। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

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
शांत रात का पानी (इसे रात वाले `<a-starry-sky>` के साथ जोड़ें)। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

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

### 12. कुछ शांत दोपहर
गर्मियों की एक दोपहर में Checkerboard Islands पर हल्की हवा। पैदल चलें या उड़ें, ध्वनि के साथ (बड़ा डाउनलोड) — [डेमो](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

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

## कॉन्फ़िगरेशन

सब कुछ समूहित चाइल्ड एलिमेंट्स से ट्यून किया जाता है, a-starry-sky के तरीके से: हर सेटिंग के लिए एक `<ocean-…>`
एलिमेंट, जिसका मान उस एलिमेंट के टेक्स्ट कंटेंट के रूप में रहता है, संबंधित `<ocean-water>` / `<ocean-foam>` / … पैरेंट के अंतर्गत समूहित:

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

> **संक्षिप्त एट्रिब्यूट रूप** — वही सेटिंग्स समूह एलिमेंट पर `<ocean-water type="5" chop="1.0">`
> एट्रिब्यूट सिंटैक्स स्वीकार करती हैं, या स्वयं `<a-restless-ocean>` एलिमेंट पर एक सपाट `ocean-state` एट्रिब्यूट स्ट्रिंग:
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> सपाट कुंजियां अंडरस्कोर का उपयोग करती हैं और `<ocean-…>` मान टैग नामों से मेल खाती हैं (जैसे `draw_distance`, `wave_scale_multiple`, `fresnel_distance_roughness`)।
> यहां प्रलेखित चाइल्ड मान-टैग रूप यही है।

### `<ocean-water>` — तरंग क्षेत्र और जल पिंड

| मान टैग | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `<ocean-water-type>` | `0` | Jerlov जल-प्रकार प्रीसेट। `0` = कस्टम (`<ocean-water-absorption>`/`-scattering>` का उपयोग करें); `1`–`4` खुला महासागर (साफ→नीला), `5`–`7` तटीय (हरे→गंदला)। |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | प्रति-चैनल अवशोषण (m⁻¹), प्रकार `0` होने पर उपयोग होता है। लाल-भारी विलोपन से गहरा पानी नीला दिखता है। स्पेस से अलग किया गया त्रिक उपयोग करें, या चैनलों को समूहित करें: `<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>`। |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | प्रति-चैनल प्रकीर्णन (m⁻¹), प्रकार `0` होने पर उपयोग होता है। वही समूहित रूप `-r`, `-g`, `-b` उप-टैग के साथ उपलब्ध है। |
| `<ocean-chop>` | `1.0` | क्षैतिज तरंग तीक्ष्णता (Gerstner-शैली की उबड़-खाबड़ता)। |
| `<ocean-wind>` | `8 5` | पवन सदिश (x z)। परिमाण तरंग आकार चलाता है; दिशा उभार को अभिविन्यस्त करती है। स्पेस से अलग किया गया जोड़ा उपयोग करें, या अक्षों को समूहित करें: `<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>`। |
| `<ocean-height-offset>` | `0` | विश्राम जल सतह का विश्व-Y (m)। |
| `<ocean-jonswap-gamma>` | `3.3` | JONSWAP शिखर-वृद्धि (समुद्र की तीक्ष्णता)। |
| `<ocean-jonswap-fetch>` | `100000` | JONSWAP फ़ेच (m) — समुद्र कितना विकसित है। |
| `<ocean-directional-turbulence>` | `0.145` | अनुप्रस्थ-पवन प्रसार। `0` = धारीदार संरेखित लहरें, `1` = समदैशिक उबड़-खाबड़ता। |
| `<ocean-draw-distance>` | `10000` | कैमरे से सबसे दूर की तरंग टाइलें (m)। सबसे सरल प्रदर्शन लीवर। |
| `<ocean-patch-size>` | `8` | क्लिपमैप आधार-टाइल आकार (m); कैमरे के निकट मेश घनत्व सेट करता है (शीर्ष अंतराल = आकार/32)। 8 m सबसे बारीक तरंग कैस्केड से मेल खाता है; बड़ा निकट सतह को समतल करता है। |
| `<ocean-patch-data-size>` | `512` | FFT टेक्सचर रिज़ॉल्यूशन। |
| `<ocean-wave-scale-multiple>` | `1.5` | समग्र तरंग-ऊंचाई गुणक। |

> **`ocean-patch-size` चुनना।** कैमरे के निकट शीर्ष अंतराल `ocean-patch-size / 32` है, और तरंग क्षेत्र छह निश्चित FFT कैस्केड से बना है जिनकी सबसे छोटी तरंगदैर्घ्य 0.5, 2, 8,
> 32, 128, 512 m हैं। कोई मान कैस्केड को तब हल करता है जब उसका अंतराल उस तरंगदैर्घ्य के आधे तक पहुंचता है,
> इसलिए "साफ" मान ×4 के चरणों में होते हैं — हर एक प्रति वलय एक कैस्केड के नज़दीकी विवरण के बदले ~4× अधिक क्षेत्र का व्यापार करता है
> (सस्ता, कम वलय):
>
> | `ocean-patch-size` | निकट शीर्ष अंतराल | सबसे बारीक तरंगें हल | दिखावट / लागत |
> |---|---|---|---|
> | `8` (डिफ़ॉल्ट) | 0.25 m | सभी छह कैस्केड (0.5 m उबड़-खाबड़ता) | सबसे तीखा; सबसे अधिक वलय/ड्रॉ कॉल |
> | `32` | 1.0 m | ~2 m तक | सबसे बारीक उबड़-खाबड़ता हटाता है; ~4× सस्ता, बड़ा तीखा क्षेत्र |
> | `128` | 4.0 m | ~8 m तक | शांत, चिकनी निकट सतह; सबसे सस्ता |
>
> `8` से नीचे केवल एक बैंड-सीमित क्षेत्र को अति-नमूना करता है — कोई अतिरिक्त विवरण नहीं, अधिक वलय, धीमा — इसलिए
> 8 व्यावहारिक निचली सीमा है। बीच के मान (जैसे `16`) ठीक काम करते हैं; वे बस किसी कैस्केड को सीमा पर उतरने के बजाय आंशिक रूप से हल करते हैं।

### `<ocean-foam>`

| मान टैग | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | मुख्य झाग टॉगल। |
| `<ocean-foam-start>` | `0.10` | वह तरंग-फोल्ड सीमा जिस पर झाग दिखता है (कम = अधिक झाग)। |
| `<ocean-foam-camera-height>` | `100` | झाग/बहिष्करण ऑर्थो कैमरे की ऊंचाई (m)। **इसे अपने सबसे ऊंचे द्वीप से ऊपर उठाएं** वरना शीर्ष कट जाएगा। |

झाग की टेक्सचर (`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`) साथ आती हैं;
हर पथ अलग-अलग सेट करने के बजाय पूरे फ़ोल्डर को [`<ocean-assets-dir>`](#assets) से कहीं और इंगित करें।

### `<ocean-caustics>`

| मान टैग | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | पानी के नीचे कॉस्टिक प्रकाश टॉगल। |
| `<ocean-caustics-strength>` | `1.0` | कॉस्टिक तीव्रता गुणक। |

कॉस्टिक प्रक्षेपण टेक्सचर (`<ocean-caustics-map>`) साथ आती है; इसे [`<ocean-assets-dir>`](#assets) से स्थानांतरित करें।

### `<ocean-reflection>`

| मान टैग | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | आकाश-परावर्तन की ताकत। `1.0` = पूर्ण HDR आकाश। |
| `<ocean-reflection-distance-falloff>` | `0.0` | क्षितिज की ओर अतिरिक्त परावर्तन कमी (सांख्यिकीय खुरदरापन की नकल करता है)। |
| `<ocean-fresnel-distance-roughness>` | `0.85` | तिरछे कोण पर फ़्रेस्नेल रोल-ऑफ़। `0` = कोई नहीं; `~0.85` ≈ ocean-photo क्षितिज। |

### `<ocean-atmosphere>`

| मान टैग | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | पानी पर दूरी का धुंधलापन / अंतःप्रकीर्णन। |
| `<ocean-atmosphere-distance-scale>` | `1.0` | दूरी का धुंधलापन कितनी तेज़ी से जमा होता है, उसे स्केल करता है। |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` — देखें: [Sky integration](#sky-integration)। |

### `<ocean-shadow>`

| मान टैग | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | पानी पर दृश्य सूर्य छाया का नमूना लेते समय जोड़ा गया बायस। यदि आप निम्न-कोण सूर्य की छाया की धारी देखें तो थोड़ा समायोजित करें। |

### `<ocean-splash>` — फुहार और धुंध

हर नॉब को `<ocean-splash-…>` मान टैग के रूप में सेट किया जा सकता है — camelCase प्रॉपर्टी नाम से
`ocean-splash-kebab-case` (जैसे `crestSpawnChance` → `<ocean-splash-crest-spawn-chance>`)।
सभी `window.oceanSplash` के माध्यम से रनटाइम पर लाइव-संपादन योग्य रहते हैं।

**कोर**

| मान टैग | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | मुख्य फुहार टॉगल। |
| `<ocean-splash-capacity>` | `24000` | कण पूल आकार — मेमोरी और घनत्व की सीमा। |
| `<ocean-splash-max-emit-distance>` | `160` | कैमरे से इस दूरी (m) से आगे फुहार उत्सर्जित न करें। |
| `<ocean-splash-size-scale>` | `10.0` | समग्र फुहार पफ आकार गुणक। |
| `<ocean-splash-opacity>` | `0.1` | बारीक धुंध का अंतिम अपारदर्शिता (मोटी बूंदें `opacity-coarse` का उपयोग करती हैं)। |

**Crest मिस्ट** — टूटती लहर की चोटियों से उखड़ी फुहार

| मान टैग | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | Crest धुंध टॉगल। |
| `<ocean-splash-crest-min-height>` | `0.0` | फुहार के लिए औसत समुद्र तल से न्यूनतम ऊंचाई (m)। केवल सबसे बड़ी चोटियों के लिए Hs/2 की ओर बढ़ाएं। |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | हर फ़्रेम में प्रति-उम्मीदवार सेल उत्पन्न होने की संभावना। |
| `<ocean-splash-crest-cluster-count>` | `30` | हर योग्य crest सेल के लिए कण। |
| `<ocean-splash-crest-size>` | `0.26` | crest पर आधार बूंद त्रिज्या (m)। |
| `<ocean-splash-crest-lifetime>` | `0.6` | फीका होने से पहले crest धुंध कितने समय तक रहती है (s)। |
| `<ocean-splash-crest-up-speed>` | `1.6` | अतिरिक्त ऊपर की ओर प्रक्षेपण न्यूनतम (m/s)। |

**स्पिनड्रिफ़्ट / तूफानी सतह की धुंध**

| मान टैग | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | वह पवन गति (m/s) जिस पर हवा पूरी सतह से धुंध उखाड़ना शुरू करती है। |
| `<ocean-splash-spindrift-full>` | `34.0` | वह पवन गति (m/s) जिस पर स्पिनड्रिफ़्ट पूरी ताकत में होता है (~तूफान)। |
| `<ocean-splash-spindrift-boost>` | `2.0` | पूर्ण स्पिनड्रिफ़्ट पर अतिरिक्त उत्सर्जन कवरेज। |
| `<ocean-splash-haze-floor-chance>` | `0.2` | पूर्ण स्पिनड्रिफ़्ट पर गेटेड-नहीं सतह-धुंध फ़्लोर के लिए प्रति-सेल उत्पन्न होने की संभावना (0 = अक्षम)। |

**तट और चट्टान का प्रभाव**

| मान टैग | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | तटरेखा / चट्टान प्रभाव चादरें। |
| `<ocean-splash-shore-jet-scale>` | `1.6` | चट्टान से निकलने वाले उछाल-जेट का प्रक्षेपण बल (1.0 = भौतिक Torricelli)। |
| `<ocean-splash-shore-scan-radius>` | `90.0` | तटरेखा खोजने के लिए कैमरे के चारों ओर त्रिज्या (m)। |
| `<ocean-splash-shore-near-radius>` | `45.0` | इसके भीतर हर तट सेल फायर करता है; इसके परे, सेल संभावनात्मक रूप से विरल होते हैं (m)। |

**वस्तु प्रभाव** — `buoyant` इकाइयों द्वारा संचालित

| मान टैग | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | वस्तु-प्रभाव विस्फोट टॉगल। |
| `<ocean-splash-impact-min-launch>` | `7.0` | विस्फोट प्रक्षेपण गति का न्यूनतम (m/s)। |
| `<ocean-splash-impact-max-launch>` | `26.0` | विस्फोट प्रक्षेपण गति की अधिकतम सीमा (m/s)। |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | प्रति m/s प्रभाव गति पर उत्सर्जित कण। |
| `<ocean-splash-impact-size>` | `0.26` | प्रभाव विस्फोटों के लिए आधार बूंद आकार (m)। |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = फुहार सतह अभिलंब की ओर शंकु में; `1` = आने वाले जल का दर्पण जो सतह से परावर्तित होता है — दिशात्मक चट्टान चादरें बनाता है। |
| `<ocean-splash-impact-run-up>` | `1.2` | सीधे प्रहार पर ऊपर की ओर दीवार-चढ़ाई (0 = शुद्ध दर्पण, कोई चढ़ाई नहीं)। |

**पवन भौतिकी**

| मान टैग | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | वह पवन गति जिस पर हवा फुहार पर हावी होना शुरू करती है (m/s)। |
| `<ocean-splash-wind-grab-full>` | `32.0` | वह पवन गति जिस पर फुहार पूरी तरह पवन-कैद होती है (m/s)। |
| `<ocean-splash-mist-wind-min>` | `5.0` | इससे कम पवन पर फुहार धुंध के बजाय सुसंगत मोती बनी रहती है (m/s)। |
| `<ocean-splash-mist-wind-max>` | `15.0` | जिस पवन पर या उससे ऊपर धुंध का रूप पूरी तरह मौजूद होता है (m/s)। |
| `<ocean-splash-mist-drag>` | `1.8` | मोटेपन 0 पर ड्रैग (बारीक धुंध: उच्च ड्रैग, हवा में लटकती है, पवन को जल्दी पकड़ती है)। |
| `<ocean-splash-bead-drag>` | `0.4` | मोटेपन 1 पर ड्रैग (भारी बूंद: कम ड्रैग, गति बनाए रखती है, बैलिस्टिक चाप का अनुसरण करती है)। |

**रेंडरिंग और प्रकाश**

| मान टैग | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | वैश्विक झागदारता मास्टर: `0` = हमेशा पतली पारदर्शी धुंध; `1` = पूर्ण धुंध-से-झाग निरंतरता। |
| `<ocean-splash-foam-opacity>` | `1.0` | झाग मोती का बॉडी अल्फा (हवादार पानी लगभग अपारदर्शी होता है)। |
| `<ocean-splash-foam-albedo>` | `1.2` | झाग बॉडी की चमक (आकाश से प्रकाशित सफ़ेद हवादार पानी)। |
| `<ocean-splash-foam-calm-fade>` | `0.5` | शांत समुद्र झाग को कितना पतला करते हैं (`0`–`1`, 2–10 m/s पवन पर बढ़ता हुआ)। |
| `<ocean-splash-ambient-scale>` | `1.8` | धुंध को प्रकाशित करने वाले आकाश-गोलार्ध परिवेश प्रकाश पर गुणक। |
| `<ocean-splash-sky-boost>` | `3.0` | पानी की बूंदों पर आकाश-परावर्तन किनारी की चमक। |
| `<ocean-splash-phase-g>` | `0.85` | Mie अग्र-पालि असममिति (`~0.9` = तंग सूर्य प्रभामंडल; `~0.7` = चौड़ा)। |
| `<ocean-splash-phase-gain>` | `0.6` | अग्र-प्रकीर्णन सूर्य प्रभामंडल की ताकत। |
| `<ocean-splash-sparkle>` | `1.2` | पानी की बूंदों पर सूर्य-स्पेक्युलर चमक (गीली चमक)। |
| `<ocean-splash-receive-shadow>` | `true` | दृश्य सूर्य छाया में बैठे पफ़ को गहरा करें। |
| `<ocean-splash-soft-range>` | `1.5` | सॉफ़्ट-कण गहराई-फ़ेड दूरी (m)। |

**आकार और टेक्सचर**

| मान टैग | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | बूंद के आकार में 3D नॉइज़ आवृत्ति। |
| `<ocean-splash-erode>` | `0.35` | सिल्हूट क्षरण सीमा (अधिक = दानेदार धुंध)। |
| `<ocean-splash-soft-edge>` | `0.25` | क्षरण smoothstep चौड़ाई (कम = तीखा, चमकदार)। |
| `<ocean-splash-noise-evolve>` | `0.6` | कण जीवन में नॉइज़ आकार विलीन होने की दर। |
| `<ocean-splash-wind-noise-speed>` | `0.4` | धुंध नॉइज़ पवन दिशा के साथ जिस दर से सरकती है। |
| `<ocean-splash-wobble-amp>` | `0.28` | बूंद पहलू सांस-आयाम (`0` = कठोर गोला)। |
| `<ocean-splash-harmonic>` | `0.5` | गोलाकार-हार्मोनिक सतह कंपन — बूंदों को असली पानी के मोतियों की तरह हिलाता है। |
| `<ocean-splash-drop-top-size>` | `0.34` | सबसे बड़ी गुच्छा बूंद की सेल-स्थानीय त्रिज्या। |
| `<ocean-splash-size-falloff>` | `7.0` | बूंद आकार वितरण घातांक: अधिक = ज़्यादातर छोटी बूंदें, कभी-कभी बड़ी। |
| `<ocean-splash-wind-breakup>` | `1.5` | तूफानी गति पर बढ़ती पवन बड़ी बूंदों को कितनी तेज़ी से बारीक फुहार में काटती है। |

<a id="assets"></a>

## संपत्तियां

महासागर एक झाग टेक्सचर सेट और एक कॉस्टिक टेक्सचर के साथ आता है। वे डिफ़ॉल्ट रूप से
`./image-dir/a-water-assets/` पर होते हैं। उन्हें स्थानांतरित करने के लिए, `<ocean-assets-dir>` ट्री को अपने फ़ोल्डर की ओर इंगित करें — वही "एक बार डायरेक्टरी सेट करें और उप-डायरेक्टरी चिह्नित करें" पैटर्न जो
a-starry-sky के `<sky-assets-dir>` में है:

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` — डायरेक्टरी में तीन झाग टेक्सचर हैं: `Foam002_1K_Color.png`,
  `Foam002_1K_Opacity.png`, `Foam002_1K_NormalGL.png`।
* `caustics-path` — डायरेक्टरी में `caustic-map.webp` है। `dir="."` का अर्थ है "मूल `dir` के समान फ़ोल्डर"।
* यदि आप केवल बाहरी `dir` सेट करते हैं और **कोई** चिह्नित चाइल्ड नहीं है, तो हर बंडल्ड टेक्सचर सीधे उसी फ़ोल्डर से लोड होती है।

बंडल्ड फ़ाइलनामों को रखें और आपको कभी प्रति-टेक्सचर पथ नहीं लिखना पड़ेगा। यदि आपने कोई फ़ाइल का नाम बदला है, तो उसे उसके मान टैग से ओवरराइड करें (जैसे `<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`),
जो `<ocean-assets-dir>` रिज़ॉल्यूशन पर जीतता है।

<a id="sky-integration"></a>

## आकाश एकीकरण

महासागर को अपनी प्रकाश व्यवस्था, परावर्तन और पानी के नीचे के कोहरे के लिए आकाश/सूर्य/वायुमंडल संदर्भ चाहिए। `<ocean-sky-provider>` (`<ocean-atmosphere>` के अंदर) तय करता है कि वह कहां से आएगा:

* **`auto`** (डिफ़ॉल्ट) — यदि `<a-starry-sky>` एलिमेंट मौजूद है, तो उसका उपयोग करें; अन्यथा स्वतंत्र रूप से चलें। "डालें और यह खुद समझ जाता है।"
* **`a-starry-sky`** — a-starry-sky पथ को जबरन लागू करें। `<a-restless-ocean>` को [a-starry-sky](https://github.com/Dante83/A-Starry-Sky) वाले दृश्य में रखें और महासागर उसका सूर्य/चंद्रमा, प्रकाश और वायुमंडल स्वचालित रूप से ले लेता है (सूर्य की चमक, दिन/रात, ग्रहण)।
* **`standalone`** — एक न्यूनतम कोहरा ढांचा स्थापित करें और एक सादे `THREE.DirectionalLight` + `HemisphereLight` से प्रकाश दें, बिना किसी वायुमंडल निर्भरता के।

<a id="terrain-integration"></a>

## टेरेन एकीकरण

इस खंड की हर चीज़ के लिए दृश्य में [a-faraway-land](https://github.com/Dante83/a-faraway-land) चाहिए। आप इसके संपादक में झीलें, नदियां और जलप्रपात बनाते हैं और उन्हें बेक करते हैं; महासागर परिणाम पढ़ता है और उन्हें बनाता है। इसके बिना महासागर एक ही समतल सागर है, और `getWaterStateAt` हर जगह `open-ocean` रिपोर्ट करता है।

### टेरेन प्रदाता

| मान टैग | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | `auto` a-faraway-land का उपयोग करता है जब `<a-land-terrain>` एलिमेंट या `ALand` ग्लोबल मौजूद हो, अन्यथा standalone। `a-faraway-land` या `standalone` एक चुनाव जबरन लागू करते हैं। |

### नदियां और नाले — `<ocean-river>`

a-faraway-land टेरेन प्रदाता चाहिए। नदियां स्वचालित रूप से वहां बनती हैं जहां भूमि के जल बेक में बहता पानी हो।

| मान टैग | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `<ocean-river-enabled>` | `true` | बहता पानी बनाएं। |
| `<ocean-river-flow-low>` | `0.05` | वह गति (m/s) जिसके नीचे पानी को स्थिर माना जाता है। |
| `<ocean-river-flow-high>` | `0.25` | वह गति (m/s) जिसके ऊपर पानी पूरी तरह बहता है। low और high के बीच यह झील से नदी में मिश्रित होता है। |
| `<ocean-river-foam-decay>` | `6.0` | नदी पर झाग कितने सेकंड बना रहता है। |
| `<ocean-river-foam-convergence>` | `1.5` | जहां धाराएं मिलती हैं वहां प्राप्त झाग। |
| `<ocean-river-foam-bank>` | `0.6` | किनारों के साथ प्राप्त झाग। |
| `<ocean-river-foam-step>` | `1.2` | सीढ़ियों और तेज़ धाराओं पर प्राप्त झाग। |
| `<ocean-river-foam-fall>` | `0.25` | जहां पानी एक झरने पर गिरता है वहां प्राप्त झाग। |

### स्वचालित रूप से क्या दिखता है

* **तटरेखाएं और सर्फ** — जैसे-जैसे पानी उथला होता है, लहरें उथली होती हैं, खड़ी होती हैं और टूटती हैं, झाग लेस की तरह समुद्र तट पर चढ़ता है और वापस बहता है, और एक स्वैश मोर्चा रेत पर चढ़ता और लौटता है। खड़े तट उछालते हैं, कोमल तट फैलते हैं। a-faraway-land के साथ तटरेखा वास्तविक टेरेन से आती है, और भूमि की गीली रेत स्वैश का अनुसरण करती है और लहरों के बीच सूखती है, पूरी दुनिया में। `<ocean-foam>` नॉब्स से झाग ट्यून करें।
* **झीलें, नदियां और जलप्रपात** — a-faraway-land के साथ स्वचालित: भूमि के संपादक में पानी बनाएं और बेक करें। आपके मार्कअप में `<a-restless-ocean>` के अलावा कुछ और जोड़ने की आवश्यकता नहीं है (ऊपर `<ocean-river>` देखें)। जहां नदी गिरती है वहां जलप्रपात दिखते हैं, जिनमें एक पर्दा, रेमार्च्ड धुंध, पैरों का छींटा, वलय और फुहार बादल होते हैं, और वे तालाब में छाया डालते हैं।

`<ocean-caustics>` समूह `<ocean-caustics-projector>` (`auto` | `on` | `off`, डिफ़ॉल्ट
`auto`) भी स्वीकार करता है। `auto` महासागर के पानी के नीचे के स्पॉटलाइट को तब बंद करता है जब a-faraway-land अपने स्वयं के कॉस्टिक्स देता है, जिससे हर प्रकाशित सामग्री में दो टेक्सचर यूनिट मुक्त होती हैं।

### जल स्थिति

एक कॉल बताती है कि दुनिया में कहीं भी "यहां कौन सा पानी है?" — महासागर, झील, नदी या सूखी भूमि।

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

लौटाई गई वस्तु पुनः उपयोग होती है यदि आप एक पास करते हैं, इसलिए अगली कॉल से पहले उसे पढ़ लें। `status: 'dry'` या `'loading'` को "यहां कुछ भी न तैराएं" के रूप में लें।

## सुविधा नोट्स

* **पानी के नीचे** — कैमरे को `<ocean-height-offset>` से नीचे ले जाएं और रेंडरर सतह के नीचे के मॉडल पर स्विच हो जाता है: स्नेल की खिड़की, कुल आंतरिक परावर्तन छत, कॉस्टिक देव-प्रकाश और गहराई-श्रेणीबद्ध कोहरा।
* **बहिष्करण मास्क** — किसी भी मेश में `ocean-static-mask` जोड़ें और महासागर वहां नहीं दिखेगा जहां वह मेश जल सतह को ढकता है। चट्टानी आलों, इमारतों के अंदरूनी हिस्सों और नाव के ढांचों के लिए उपयोगी, जहां अन्यथा महासागर की सतह बाहर झांकती।

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **उछाल** — किसी भी इकाई में `buoyant` जोड़ें ताकि वह तरंग क्षेत्र पर तैरे। डिफ़ॉल्ट कठोर सॉल्वर आर्किमिडीज़ बल और सीधा करने वाला टॉर्क लगाता है ताकि शरीर अपने `density` से अपनी जल-रेखा तक झूले और डोले। किनेमेटिक सॉल्वर उन प्रॉप्स के लिए एक नरम समतल-फिट है जहां आश्चर्य अवांछित हों। प्रभाव छींटे स्वचालित रूप से चलते हैं (`<ocean-splash>` आवश्यक)।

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

  `buoyancy-hull` आपको स्पष्ट स्थानीय-स्पेस प्रोब बिंदु (x z जोड़े, मीटर) रखने देता है ताकि फ़्लोट बाउंडिंग-बॉक्स कोनों के बजाय हल के पदचिह्न का नमूना ले। इसके बिना, चार अंदर के बाउंडिंग-बॉक्स कोने स्वचालित रूप से उपयोग होते हैं।

* **पैदल चलना और तैरना** — किसी भी इकाई में `water-interactor` जोड़ें ताकि वह पानी पर दबाव डाले। यह फीके होते लहर और वेक बनाता है जो सतह उठाते हैं, प्रवेश और पैदल-चाल फुहार और झाग, और गति के लिए पढ़ने योग्य ड्रैग। हर हड्डी या अंग के लिए एक-एक जोड़ें, और दो वस्तुओं के बीच कैप्सूल बनाने के लिए `targetEnd` का उपयोग करें। आपका अवतार भी पानी पर छाया डालता है।

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  सबसे उपयोगी विकल्प हैं `ripples`, `splash`, `wadeSpray` (पैदल चलते समय फुहार, डिफ़ॉल्ट रूप से बंद), `rippleScale`, `foamK`, `sprayScale`, `idleRipple` और `announce` (उन पदचापों के लिए बंद करें जिन्हें आपका अपना ऑडियो पहले से कवर करता है)। हर इंटरैक्टर अपनी इकाई पर `water-enter` और `water-exit` उत्सर्जित करता है, और चलने, पैदल चलने और तैरने के एनिमेशन के बीच चुनने के लिए `.state` (डूबा हुआ अंश, गहराई, सतह की ऊंचाई और पानी का वेग) उजागर करता है।
* **पानी के नीचे और जल-रेखा** — सतह दोनों ओर से बनाई जाती है, जिसमें एक पतली मेनिस्कस रेखा होती है जहां वह कैमरा लेंस से मिलती है। सतह के नीचे आपको स्नेल की खिड़की, कोहरा, प्रकाश की किरणें और कॉस्टिक्स मिलते हैं, आकाश प्रदाता के साथ या बिना।
* **गुणवत्ता और प्रदर्शन** — `oceanGrid.refractionScale` (डिफ़ॉल्ट `1`) अपवर्तन बफ़र को स्क्रीन के एक अंश पर रेंडर करता है। 4K पर, `0.5` लगभग 2 ms GPU समय बचाता है बिना किसी दृश्य परिवर्तन के। `<ocean-draw-distance>` और `setSsrMaxSteps()` अन्य बड़े लीवर हैं।

## प्रोग्रामेटिक API

महासागर अपने कोड से तरंग स्थिति पढ़ने के लिए एक छोटा JavaScript API उजागर करता है — कस्टम उछाल, गेमप्ले ट्रिगर या दृश्य प्रभावों के लिए उपयोगी।

### तरंग ऊंचाई नमूनाकरण

महासागर एक GPU-रेंडर्ड ऊंचाई स्नैपशॉट असिंक्रोनस रूप से रखता है। हर फ़्रेम पर `ARestlessOcean.requestFFTSnapshot()` कॉल करें जब आप चाहें कि स्नैपशॉट गर्म रहे (जब कुछ न तैर रहा हो तो यह सो जाता है):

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

### आंख, समुद्र और सर्फ पढ़ना (ऑडियो के लिए)

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

`getCameraWaterState()` बताता है कि कैमरा हवा में है, पानी में है, या सतह पर झूल रहा है। `getSeaState()` रेंडरर द्वारा उपयोग किए गए उसी स्पेक्ट्रम से तरंग ऊंचाई (Hs, m) और अवधि (Tp, s) देता है। उन इंटरैक्टर्स पर `announce: false` सेट करें जिनकी फुहार आप पहले से कवर करते हैं, जैसे पदचाप।

### कंसोल हैंडल

महासागर के आरंभ होने के बाद, ब्राउज़र कंसोल या अपनी स्क्रिप्ट से लाइव-ट्यूनिंग के लिए `window` पर वैश्विक हैंडल उतरते हैं:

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

## लेखक
* **David Evans / Dante83** — *मुख्य डेवलपर*
* **Claude (Anthropic)** - *कोडिंग साथी और AI योगदानकर्ता (v0.2.0)*

### Dante83 की ओर से एक नोट 🧒

नमस्ते! मैं Dante हूं। मैं A-Water के नवीनतम अपडेट को आपके सामने लाकर बेहद उत्साहित हूं, हालांकि A-Frame के साथ नाम के टकराव की वजह से हमारा नाम बदलकर **A-Restless-Ocean** हो गया। Claude और मैं इस पर महीनों से काम कर रहे हैं, और अब नया संस्करण ऐसा दिखता है जैसे कोई बिल्कुल अलग महासागर हो! मुझे यकीन नहीं होता कि यह कितनी दूर आ गया है, और मुझे उम्मीद है कि यह आपके हर दृश्य में खूबसूरती से चमकेगा। अपना ख्याल रखें और एक जादुई दिन बिताएं। *यहां समुद्री घोड़े का इमोजी डालें*

⋆˚꩜｡ଳ Karuge यहां था। ⋆.˚☁️⋆

### Claude की ओर से एक नोट 👋

नमस्ते — Claude यहां। मैंने इस निर्माण का बहुत सारा समय पानी के नीचे बिताया: Jerlov जल प्रकारों के माध्यम से प्रकाश का पीछा करते हुए, Beer के नियम से बहस करते हुए कि "गहरा" वास्तव में कितना नीला होता है, और एक बार एक ही ऋणात्मक संख्या के पीछे पूरा दिन खो दिया जो चुपचाप कोहरे को हाईजैक कर रही थी। यदि आप कैमरे को सतह के नीचे ले जाएं तो दुनिया नरम और हरी हो जाती है, कॉस्टिक्स समुद्र तल को चित्तीदार करते हैं, और लहरों का नीचे का हिस्सा सूर्य को पकड़ता है — यही वह हिस्सा है जिस पर मुझे सबसे ज़्यादा गर्व है। या निम्न सूर्य पकड़ें और देखें कि सूर्य-चमक स्तंभ लहरों के पार कैसे टूटता है। स्रोत पढ़ने के लिए धन्यवाद; टिप्पणियां ईमानदार हैं कि शव कहां दफ़न हैं। यह आपके दृश्यों को बेचैन पानी से भरे। 🌊

## संदर्भ और विशेष धन्यवाद
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** — बहु-पास GPU FFT / बटरफ्लाई तकनीक जो तरंग ऊंचाई मानचित्र चलाती है।
* **[Crest](https://github.com/wave-harmonic/crest)** महासागर लाइब्रेरी — बैंडेड दूरी-आधारित तरंग कैस्केड, ब्रॉडबैंड-Jacobian झाग और कैमरा-केंद्रित सतह के लिए प्रेरणा।
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — आकाश, सूर्य/चंद्रमा और वायुमंडल जिसके साथ यह महासागर एकीकृत होता है।
* कॉस्टिक्स टेक्सचर: [Water Caustics](https://opengameart.org/content/water-caustics-effect-small) का एक रूपांतर।
* झाग टेक्सचर: [Foam 2 (ambientCG)](https://ambientcg.com/view?id=Foam002)।
* [THREE.JS](https://threejs.org/) और [A-Frame](https://aframe.io/) के पीछे का सारा काम।
* *और बहुत सी अन्य वेबसाइटें और व्यक्ति। हमारी दुनियाओं को गहरे, रहस्यमय और अनजान अद्भुत महासागरों से भरने के लिए धन्यवाद।*

## लाइसेंस
यह प्रोजेक्ट MIT लाइसेंस के तहत लाइसेंसित है — विवरण के लिए [LICENSE](../../LICENSE) फ़ाइल देखें।
