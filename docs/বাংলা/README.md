[🇬🇧 English](../../README.md) · [🌍 বাংলা ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean (আগের নাম *a-water*) হলো [A-Frame Web Framework](https://aframe.io/)-এর জন্য একটি ড্রপ-ইন **প্রসিডিউরাল সাগর**। একটিমাত্র `<a-restless-ocean>` ট্যাগ আপনাকে দিগন্ত-বিস্তৃত FFT ঢেউয়ের ক্ষেত্র দেয়, যার সাথে থাকে পদার্থবিজ্ঞানসম্মত জলের রঙ, প্রতিফলন, স্ব-ছায়া, ফেনা, ক্যাস্টিক, স্প্ল্যাশ/স্প্রে এবং পূর্ণাঙ্গ পানির নিচের রেন্ডারিং। এটি আকাশ, সূর্য ও বায়ুমণ্ডলের সাথে মিল রেখে চলার জন্য [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)-এর সঙ্গে একীভূত হয়, অথবা স্বতন্ত্রভাবেও চলতে পারে।

> **সতর্কতা:** এটি একটি ভারী রিয়েল-টাইম রেন্ডারার, যার জন্য মোটামুটি শক্তিশালী ডেস্কটপ GPU প্রয়োজন। মোবাইল ফোনের জন্য এটি তৈরি করা হয়নি।

**GPU-র প্রয়োজনীয়তা:** সমুদ্রের জন্য 16টি টেক্সচার ইউনিট (`MAX_TEXTURE_IMAGE_UNITS`) লাগে; WebGL2 এতগুলোরই গ্যারান্টি দেয়, আর Windows-এ ব্রাউজার সর্বোচ্চ এতগুলোই দেয়। [a-faraway-land](https://github.com/Dante83/a-faraway-land)-এর এখনও 32টি লাগে: এটি ব্যবহার করা দৃশ্যের কিছু অংশ 16-ইউনিটের ডিভাইসে আঁকা হবে না। আপনার ডিভাইস কতটি দেয় তা [webglreport.com](https://webglreport.com/?v=2)-এ "Max Texture Image Units"-এর অধীনে দেখে নিতে পারেন।

## অন্যান্য লাইব্রেরির সাথে কাজ করা

সাগর নিজে থেকেই ভালোভাবে চলে। একটি সহযোগী লাইব্রেরির পাশে এটি রাখুন, তাহলে এটি সেই লাইব্রেরি খুঁজে নেয় এবং মিলিয়ে যাওয়া বৈশিষ্ট্যগুলো চালু করে, কোনো অতিরিক্ত ওয়্যারিং ছাড়াই।

| দৃশ্যে যা থাকলে | সাগর স্বয়ংক্রিয়ভাবে যা করে… |
| --- | --- |
| আর কিছুই না | স্বতন্ত্রভাবে চলে: `<ocean-height-offset>`-এ একটি সমতল জলতল, আপনার `DirectionalLight` + `HemisphereLight` থেকে আলো, এবং যে ভূখণ্ড-মেশগুলো এটি দেখতে পায় সেগুলো থেকে তীরের প্রভাব। |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | আকাশ থেকে সূর্য, চাঁদ, বায়ুমণ্ডল ও কুয়াশা নেয়। আকাশের মেঘ সাগর, সমুদ্রতল ও জলপ্রপাতের উপর ছায়া ফেলে এবং প্রতিফলনে দেখা যায়। দেখুন [Sky integration](#sky-integration)। |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land) (a-faraway-land) | ভূমির জল-বেক (water bake) পড়ে এবং নির্ধারিত উচ্চতায় **হ্রদ** আঁকে, বর্তমান ও স্রোতসহ **নদী ও খাল** আঁকে, কুয়াশা ও পায়ের স্প্ল্যাশসহ **জলপ্রপাত** আঁকে, আর সাগরে প্রবাহ ঢালা **নদীমুখ** আঁকে। এটি প্রকৃত উপকূলরেখায় **সার্ফ** গঠন করে, ভূমিকে প্রতিটি ঢেউয়ের সাথে চলা **ভেজা বালি** দেয়, এবং ক্যাস্টিক ভূমির হাতে তুলে দেয়। দেখুন [Terrain integration](#terrain-integration)। |

উভয় প্রদানকারীই ডিফল্টভাবে `auto`-তে থাকে, তাই কোনো পছন্দ জোর করতে চাইলেই শুধু `<ocean-sky-provider>` বা `<ocean-terrain-provider>` সেট করুন।

<a id="prerequisites"></a>

## পূর্বশর্ত

[A-Frame](https://aframe.io/) **1.8.0+** এবং WebGL2-সক্ষম ব্রাউজারের জন্য তৈরি।

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) খুবই সুপারিশকৃত।** এটি কঠোর শর্ত নয় — সাগর এর অনুপস্থিতি টের পেয়ে স্বতন্ত্রভাবে চলে — তবে জল আকাশ থেকে প্রতিফলন ও আলো নেয়, তাই a-starry-sky-ই এটিকে সবচেয়ে সুন্দর দেখায়: এটি সূর্য/চাঁদ, আলো ও বায়ুমণ্ডল জোগায় এবং সূর্যের ঝিলিক, দিন/রাত, গ্রহণ ও মিলে যাওয়া পানির নিচের কুয়াশা সম্ভব করে। দেখুন [Sky integration](#sky-integration)।

## ইনস্টল করা

`dist/a-restless-ocean.v0.3.2.min.js` আপনার প্রজেক্টে কপি করুন, এবং `assets/` ফোল্ডারের বিষয়বস্তু `image-dir/a-water-assets/`-এ কপি করুন। এগুলো হলো ফেনার টেক্সচার ও ক্যাস্টিক ম্যাপ — এগুলো আপনার HTML ফাইলের সাপেক্ষে `./image-dir/a-water-assets/`-এ পৌঁছানো যেতে হবে, অথবা `<ocean-assets-dir>` দিয়ে অন্য কোথাও নির্দেশ করতে পারেন (দেখুন [Assets](#assets))।

সোর্স থেকে বিল্ড করা: সংস্করণ থাকে `src/python/version.txt`-এ (শুধু `0.3.1`)। এটি সম্পাদনা করে `python3 src/python/make-combined.py` চালান। এটি সংস্করণযুক্ত `.js`/`.min.js` লেখে, স্থিতিশীল `.master.js`/`.master.min.js` কপিগুলো ওভাররাইট করে, এবং `dist/` থেকে আগের সংস্করণের ফাইলগুলো সরিয়ে দেয়।

**স্বতন্ত্র (কোনো sky ছাড়া):**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.2.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)-এর সাথে** — দৃঢ়ভাবে সুপারিশকৃত; দেখুন [Prerequisites](#prerequisites)। সাগরের আগে এটি লোড করুন, তারপর দুটো যুক্ত করুন:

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

`<a-scene light="defaultLightsEnabled: false">` সব আলোর মালিকানা a-starry-sky-কে দেয়। সাগরের `<ocean-sky-provider>` ডিফল্টভাবে `auto`-তে থাকে, তাই কোনো অতিরিক্ত ওয়্যারিং লাগে না — এটি শুরুতেই `<a-starry-sky>` এলিমেন্ট খুঁজে নেয়।

## দ্রুত শুরু

আপনার সিনে `<a-restless-ocean>` যোগ করুন এবং নিশ্চিত করুন যে একটি ক্যামেরা আছে — সাগর সিনের প্রধান ক্যামেরাকে অনুসরণ করে, যাতে দর্শককে সবসময় ঘিরে রাখে:

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

শুধু এটুকুতেই আপনার একটি অ্যানিমেটেড, অসীম সাগর হয়ে যায়। নিচের সবকিছুই ঐচ্ছিক টিউনিং।

## গ্যালারি — কাজে দেখুন

সাগর কেমন তা বোঝার দ্রুততম উপায় হলো এটিকে নড়তে দেখা। নিচের প্রতিটি রূপের একটি **লাইভ ডেমো আছে — ক্লিক করুন এবং ঘুরে বেড়ান**, তারপর এর স্নিপেটটি শুরুর বিন্দু হিসেবে কপি করুন। প্রতিটির সাথে নিজের দ্বীপ/দৃশ্যের অ্যাসেট এবং আকাশের জন্য একটি `<a-starry-sky>` জুড়ে দিন।

| # | রূপ | যা দেখায় | ডেমো |
|---|---|---|---|
| 1 | Tropical Lagoon | স্বচ্ছ অগভীর জল + ক্যাস্টিক | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | Open Blue Ocean | গভীর জলের বর্ণ | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | North Sea Storm | সাদা ফেনার চূড়া + স্প্রে | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | Glassy Dawn | আয়নার মতো প্রতিফলন | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | Caribbean Shoals | শক্তিশালী ক্যাস্টিক + ফেনা | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | Arctic Twilight | নিচু সূর্যের দীর্ঘ ছায়া | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | Sunset Gold | সূর্যের ঝিলিকের স্তম্ভ | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | Murky Harbor | উপকূলীয় ঘোলাটে ভাব | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | Underwater Reef | পৃষ্ঠের নিচের দৃশ্য | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | Whitecap Gale | সর্বোচ্চ স্পিনড্রিফট | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | Moonlit Calm | রাতের প্রতিফলন | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | মোটামুটি শান্ত বিকেল | হালকা হাওয়া, ঘুরে দেখার দ্বীপ | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

[সম্পূর্ণ ডেমো তালিকায়](https://code-panda.com/examples/a-restless-ocean/) Checkerboard Islands-এর অন্য দৃশ্যগুলোও আছে।

### ১. Tropical Lagoon
পরিষ্কার, শান্ত ফিরোজা অগভীর জল, উজ্জ্বল ক্যাস্টিকসহ। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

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

### ২. Open Blue Ocean
স্থির মাঝারি ঢেউসহ গভীর নীল। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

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

### ৩. North Sea Storm
ধূসর, বাতাসে উড়ানো, ভারী সাদা ফেনার চূড়া ও স্প্রে। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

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

### ৪. Glassy Dawn
প্রায় স্থির, আয়নার মতো সমতল, তীক্ষ্ণ প্রতিফলন। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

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

### ৫. Caribbean Shoals
উজ্জ্বল ফিরোজা, শক্তিশালী ক্যাস্টিক ও তীরের ফেনাসহ। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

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

### ৬. Arctic Twilight
নিচু সূর্যের নিচে শীতল, গাঢ় জল, দীর্ঘ ছায়াসহ। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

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

### ৭. Sunset Gold
সূর্যের ঝিলিকের স্তম্ভ দেখানোর জন্য তৈরি। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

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

### ৮. Murky Harbor
সবুজ উপকূলীয় জল, পানির নিচে অল্প দৃশ্যমানতাসহ। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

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

### ৯. Underwater Reef
পৃষ্ঠের নিচে ক্যামেরা নিয়ে যান, ছাদ / ক্যাস্টিক দৃশ্যের জন্য। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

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

### ১০. Whitecap Gale
সর্বোচ্চ স্প্রে, পৃষ্ঠ থেকে ছিঁড়ে যাওয়া স্পিনড্রিফট। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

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

### ১১. Moonlit Calm
শান্ত রাতের জল (একটি রাতের `<a-starry-sky>`-এর সাথে জুড়ুন)। — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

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

### ১২. মোটামুটি শান্ত বিকেল
গ্রীষ্মের এক বিকেলে Checkerboard Islands-এর উপর হালকা হাওয়া। হেঁটে বা উড়ে ঘুরুন, শব্দসহ (বড় ডাউনলোড) — [ডেমো](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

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

## কনফিগারেশন

সবকিছু টিউন করা হয় গোষ্ঠীবদ্ধ চাইল্ড এলিমেন্ট দিয়ে, a-starry-sky-র ধাঁচে: প্রতিটি সেটিংয়ের জন্য একটি `<ocean-…>` এলিমেন্ট, তার মান ওই এলিমেন্টের টেক্সট কনটেন্ট হিসেবে থাকে, প্রাসঙ্গিক `<ocean-water>` / `<ocean-foam>` / … অভিভাবকের অধীনে গোষ্ঠীবদ্ধ:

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

> **সংক্ষিপ্ত অ্যাট্রিবিউট রূপ** — একই সেটিংগুলো গোষ্ঠী এলিমেন্টে `<ocean-water type="5" chop="1.0">` অ্যাট্রিবিউট সিনট্যাক্স গ্রহণ করে, অথবা `<a-restless-ocean>` এলিমেন্টের নিজের উপর একটি ফ্ল্যাট `ocean-state` অ্যাট্রিবিউট স্ট্রিং:
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> ফ্ল্যাট কীগুলোতে আন্ডারস্কোর ব্যবহার হয় এবং সেগুলো `<ocean-…>` মান-ট্যাগের নামের সাথে মেলে (যেমন `draw_distance`, `wave_scale_multiple`, `fresnel_distance_roughness`)। উপরের চাইল্ড মান-ট্যাগ রূপটিই এখানে নথিবদ্ধ।

### `<ocean-water>` — ঢেউ-ক্ষেত্র ও জলের দেহ

| মান-ট্যাগ | ডিফল্ট | বর্ণনা |
|---|---|---|
| `<ocean-water-type>` | `0` | Jerlov জলের-ধরন প্রিসেট। `0` = কাস্টম (`<ocean-water-absorption>`/`-scattering>` ব্যবহার করুন); `1`–`4` খোলা সাগর (স্বচ্ছ→নীলাভ), `5`–`7` উপকূলীয় (সবুজাভ→ঘোলাটে)। |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | প্রতি-চ্যানেল শোষণ (m⁻¹), ধরন `0` হলে ব্যবহৃত। লাল-ভারী বিলোপন মানে গভীর জল নীল দেখায়। স্পেস-পৃথক একটি ত্রয়ী ব্যবহার করুন, অথবা চ্যানেলগুলো গোষ্ঠীবদ্ধ করুন: `<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>`। |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | প্রতি-চ্যানেল বিক্ষেপ (m⁻¹), ধরন `0` হলে ব্যবহৃত। একই গোষ্ঠীবদ্ধ রূপ `-r`, `-g`, `-b` উপ-ট্যাগসহ পাওয়া যায়। |
| `<ocean-chop>` | `1.0` | অনুভূমিক ঢেউয়ের ধার বাড়ানো (Gerstner-ধাঁচের তরঙ্গময়তা)। |
| `<ocean-wind>` | `8 5` | বাতাসের ভেক্টর (x z)। মাত্রা ঢেউয়ের আকার চালায়; দিক স্রোতের অভিমুখ ঠিক করে। স্পেস-পৃথক একটি জোড়া ব্যবহার করুন, অথবা অক্ষগুলো গোষ্ঠীবদ্ধ করুন: `<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>`। |
| `<ocean-height-offset>` | `0` | স্থির জলতলের World-Y (m)। |
| `<ocean-jonswap-gamma>` | `3.3` | JONSWAP চূড়া-বর্ধন (সাগরের ধার)। |
| `<ocean-jonswap-fetch>` | `100000` | JONSWAP ফেচ (m) — সাগর কতটা পূর্ণ বিকশিত। |
| `<ocean-directional-turbulence>` | `0.145` | বাতাসের আড়াআড়ি বিস্তার। `0` = ডোরাকাটা সারিবদ্ধ ঢেউ, `1` = সমদৈর্ঘ্যিক তরঙ্গ। |
| `<ocean-draw-distance>` | `10000` | ক্যামেরা থেকে সবচেয়ে দূরের ঢেউ-টাইল (m)। সবচেয়ে সরল পারফ-লিভার। |
| `<ocean-patch-size>` | `8` | ক্লিপম্যাপের মূল টাইলের আকার (m); ক্যামেরার কাছের মেশ ঘনত্ব ঠিক করে (শীর্ষ-ব্যবধান = আকার/32)। 8 m সবচেয়ে সূক্ষ্ম ঢেউ-ক্যাসকেডের সাথে মেলে; বড় মান কাছের তলকে সমতল করে। |
| `<ocean-patch-data-size>` | `512` | FFT টেক্সচারের রেজোলিউশন। |
| `<ocean-wave-scale-multiple>` | `1.5` | সামগ্রিক ঢেউয়ের উচ্চতার গুণক। |

> **`ocean-patch-size` বাছাই।** ক্যামেরার কাছের শীর্ষ-ব্যবধান হলো `ocean-patch-size / 32`, এবং ঢেউ-ক্ষেত্র ছয়টি স্থির FFT ক্যাসকেড দিয়ে তৈরি, যাদের সবচেয়ে ছোট তরঙ্গদৈর্ঘ্য 0.5, 2, 8, 32, 128, 512 m। একটি মান কোনো ক্যাসকেডকে তখনই রেজোলিউশন দেয় যখন তার ব্যবধান সেই তরঙ্গদৈর্ঘ্যের অর্ধেকে পৌঁছায়, তাই "পরিষ্কার" মানগুলো ×4 ধাপে এগোয় — প্রতিটি মান কাছের বিস্তারিত থেকে এক ক্যাসকেড হারিয়ে প্রতি রিং-এ প্রায় ৪× বেশি এলাকা পায় (সস্তা, কম রিং):
>
> | `ocean-patch-size` | কাছের শীর্ষ-ব্যবধান | সবচেয়ে সূক্ষ্ম ঢেউ যা রেজোলিউশন পায় | চেহারা / খরচ |
> |---|---|---|---|
> | `8` (ডিফল্ট) | 0.25 m | ছয়টি ক্যাসকেডই (0.5 m চপ) | সবচেয়ে ধারালো; সবচেয়ে বেশি রিং/ড্র কল |
> | `32` | 1.0 m | প্রায় 2 m পর্যন্ত | সবচেয়ে সূক্ষ্ম চপ বাদ; ~4× সস্তা, বড় ধারালো অঞ্চল |
> | `128` | 4.0 m | প্রায় 8 m পর্যন্ত | শান্ত, মসৃণ কাছের পৃষ্ঠ; সবচেয়ে সস্তা |
>
> `8`-এর নিচে মান কেবল একটি ব্যান্ড-সীমিত ক্ষেত্রকে অতিরিক্ত নমুনা দেয় — কোনো বাড়তি বিস্তারিত নেই, বেশি রিং, ধীর — তাই 8 হলো ব্যবহারিক সর্বনিম্ন। মধ্যবর্তী মান (যেমন `16`) ভালোভাবে কাজ করে; তারা শুধু একটি ক্যাসকেডকে আংশিকভাবে রেজোলিউশন দেয়, সীমানায় পড়ে না।

### `<ocean-foam>`

| মান-ট্যাগ | ডিফল্ট | বর্ণনা |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | প্রধান ফেনা টগল। |
| `<ocean-foam-start>` | `0.10` | যে ঢেউ-ভাঁজের থ্রেশহোল্ডে ফেনা দেখা দেয় (কম = বেশি ফেনা)। |
| `<ocean-foam-camera-height>` | `100` | ফেনা/বর্জন অর্থো ক্যামেরার উচ্চতা (m)। **এটি আপনার সবচেয়ে উঁচু দ্বীপের উপরে তুলুন**, নইলে চূড়া কেটে যাবে। |

ফেনার টেক্সচারগুলো (`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`) সাথে দেওয়া থাকে; প্রতিটি পথ আলাদাভাবে সেট না করে পুরো ফোল্ডারটি অন্য কোথাও নির্দেশ করতে [`<ocean-assets-dir>`](#assets) ব্যবহার করুন।

### `<ocean-caustics>`

| মান-ট্যাগ | ডিফল্ট | বর্ণনা |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | পানির নিচের ক্যাস্টিক আলো টগল। |
| `<ocean-caustics-strength>` | `1.0` | ক্যাস্টিক তীব্রতার গুণক। |

ক্যাস্টিক প্রজেকশন টেক্সচার (`<ocean-caustics-map>`) সাথে দেওয়া থাকে; এর অবস্থান বদলাতে [`<ocean-assets-dir>`](#assets) ব্যবহার করুন।

### `<ocean-reflection>`

| মান-ট্যাগ | ডিফল্ট | বর্ণনা |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | আকাশ-প্রতিফলনের শক্তি। `1.0` = পূর্ণ HDR আকাশ। |
| `<ocean-reflection-distance-falloff>` | `0.0` | দিগন্তের দিকে অতিরিক্ত প্রতিফলন হ্রাস (পরিসংখ্যানগত খসখসে ভাব নকল করে)। |
| `<ocean-fresnel-distance-roughness>` | `0.85` | তির্যক-কোণ ফ্রেনেল রোল-অফ। `0` = নেই; `~0.85` ≈ ওশেন-ফটোর দিগন্ত। |

### `<ocean-atmosphere>`

| মান-ট্যাগ | ডিফল্ট | বর্ণনা |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | জলের উপর দূরত্বের কুয়াশা / ইনস্ক্যাটারিং। |
| `<ocean-atmosphere-distance-scale>` | `1.0` | দূরত্বের কুয়াশা কত দ্রুত জমে তার মাপ। |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` — দেখুন [Sky integration](#sky-integration)। |

### `<ocean-shadow>`

| মান-ট্যাগ | ডিফল্ট | বর্ণনা |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | জলের উপর দৃশ্যের সূর্য-ছায়া নমুনা নেওয়ার সময় সংযোজক বায়াস। নিচু সূর্যের ছায়ার ডোরা দেখলে সামান্য সরান। |

### `<ocean-splash>` — স্প্রে ও কুয়াশা

প্রতিটি নব একটি `<ocean-splash-…>` মান-ট্যাগ হিসেবে সেট করা যায় — camelCase প্রপার্টি নামকে `ocean-splash-kebab-case`-এ রূপান্তর করে (যেমন `crestSpawnChance` → `<ocean-splash-crest-spawn-chance>`)। সবগুলো `window.oceanSplash`-এর মাধ্যমে রানটাইমে লাইভ-সম্পাদনাযোগ্য থাকে।

**মূল**

| মান-ট্যাগ | ডিফল্ট | বর্ণনা |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | প্রধান স্প্রে টগল। |
| `<ocean-splash-capacity>` | `24000` | কণার পুল আকার — মেমরি ও ঘনত্বের সীমা। |
| `<ocean-splash-max-emit-distance>` | `160` | ক্যামেরা থেকে এই দূরত্বের বেশি স্প্রে নির্গত করবে না (m)। |
| `<ocean-splash-size-scale>` | `10.0` | সামগ্রিক স্প্রে পাফের আকারের গুণক। |
| `<ocean-splash-opacity>` | `0.1` | সূক্ষ্ম কুয়াশার শেষ অস্বচ্ছতা (মোটা ফোঁটা `opacity-coarse` ব্যবহার করে)। |

**ক্রেস্ট কুয়াশা** — ভাঙা ঢেউয়ের চূড়া থেকে ছিঁড়ে যাওয়া স্প্রে

| মান-ট্যাগ | ডিফল্ট | বর্ণনা |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | ক্রেস্ট কুয়াশা টগল। |
| `<ocean-splash-crest-min-height>` | `0.0` | স্প্রে হওয়ার জন্য গড় সমুদ্রপৃষ্ঠের উপরে ন্যূনতম উচ্চতা (m)। শুধু সবচেয়ে বড় চূড়ার জন্য Hs/2-এর দিকে বাড়ান। |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | প্রতি ফ্রেমে প্রতিটি প্রার্থী কোষের স্পন সম্ভাব্যতা। |
| `<ocean-splash-crest-cluster-count>` | `30` | প্রতিটি যোগ্য চূড়া-কোষের কণা সংখ্যা। |
| `<ocean-splash-crest-size>` | `0.26` | চূড়ায় মূল ফোঁটার ব্যাসার্ধ (m)। |
| `<ocean-splash-crest-lifetime>` | `0.6` | মুছে যাওয়ার আগে ক্রেস্ট কুয়াশা কতক্ষণ থাকে (s)। |
| `<ocean-splash-crest-up-speed>` | `1.6` | সংযোজক উর্ধ্বগামী উৎক্ষেপণের নিম্নতম মাত্রা (m/s)। |

**স্পিনড্রিফট / ঝড়ের পৃষ্ঠের কুয়াশা**

| মান-ট্যাগ | ডিফল্ট | বর্ণনা |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | যে বাতাসের গতিতে পুরো পৃষ্ঠ থেকে বাতাস কুয়াশা ছাড়াতে শুরু করে (m/s)। |
| `<ocean-splash-spindrift-full>` | `34.0` | যে বাতাসের গতিতে স্পিনড্রিফট পূর্ণ শক্তিতে থাকে (প্রায় হারিকেন, m/s)। |
| `<ocean-splash-spindrift-boost>` | `2.0` | পূর্ণ স্পিনড্রিফটে অতিরিক্ত নির্গমন কভারেজ। |
| `<ocean-splash-haze-floor-chance>` | `0.2` | পূর্ণ স্পিনড্রিফটে গেট-বিহীন পৃষ্ঠ-কুয়াশার ভিত্তির প্রতি-কোষ স্পন সম্ভাব্যতা (0 = নিষ্ক্রিয়)। |

**তীর ও খাড়া পাড়ের আঘাত**

| মান-ট্যাগ | ডিফল্ট | বর্ণনা |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | উপকূলরেখা / খাড়া পাড়ের আঘাতের চাদর। |
| `<ocean-splash-shore-jet-scale>` | `1.6` | খাড়া পাড় থেকে বেরোনো সার্জ-জেটের উৎক্ষেপণ শক্তি (1.0 = ভৌত Torricelli)। |
| `<ocean-splash-shore-scan-radius>` | `90.0` | উপকূলরেখা খোঁজার জন্য ক্যামেরার চারপাশের ব্যাসার্ধ (m)। |
| `<ocean-splash-shore-near-radius>` | `45.0` | এর ভেতরে প্রতিটি তীর-কোষ গুলি করে; বাইরে কোষগুলো সম্ভাব্যতার ভিত্তিতে পাতলা করা হয় (m)। |

**বস্তুর আঘাত** — `buoyant` সত্তা দ্বারা চালিত

| মান-ট্যাগ | ডিফল্ট | বর্ণনা |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | বস্তুর আঘাতের বিস্ফোরণ টগল। |
| `<ocean-splash-impact-min-launch>` | `7.0` | বিস্ফোরণ উৎক্ষেপণ গতির নিম্নতম সীমা (m/s)। |
| `<ocean-splash-impact-max-launch>` | `26.0` | বিস্ফোরণ উৎক্ষেপণ গতির উচ্চতম সীমা (m/s)। |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | আঘাতের গতির প্রতি m/s-এ নির্গত কণা। |
| `<ocean-splash-impact-size>` | `0.26` | আঘাতের বিস্ফোরণের মূল ফোঁটার আকার (m)। |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = স্প্রে পৃষ্ঠের স্বাভাবিক বরাবর শঙ্কুর মতো ওপরে; `1` = আগত জলের তলে প্রতিফলিত আয়না — দিকনির্দেশক খাড়া-পাড়ের চাদর দেয়। |
| `<ocean-splash-impact-run-up>` | `1.2` | সরাসরি আঘাতে ঊর্ধ্বমুখী দেয়াল-আরোহণ (0 = বিশুদ্ধ আয়না, কোনো আরোহণ নেই)। |

**বাতাসের পদার্থবিদ্যা**

| মান-ট্যাগ | ডিফল্ট | বর্ণনা |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | যে বাতাসের গতিতে বাতাস স্প্রের উপর প্রাধান্য পেতে শুরু করে (m/s)। |
| `<ocean-splash-wind-grab-full>` | `32.0` | যে বাতাসের গতিতে স্প্রে পুরোপুরি বাতাস-বন্দি হয় (m/s)। |
| `<ocean-splash-mist-wind-min>` | `5.0` | এর নিচে বাতাসে স্প্রে কুয়াশার বদলে সুসংগত পুঁতির মতো থাকে (m/s)। |
| `<ocean-splash-mist-wind-max>` | `15.0` | যে বাতাসে বা তার উপরে কুয়াশার চেহারা সম্পূর্ণ উপস্থিত (m/s)। |
| `<ocean-splash-mist-drag>` | `1.8` | কোয়ার্সনেস 0-এ টান (সূক্ষ্ম কুয়াশা: বেশি টান, বাতাসে ঝুলে থাকে, আগে বাতাস ধরে)। |
| `<ocean-splash-bead-drag>` | `0.4` | কোয়ার্সনেস 1-এ টান (ভারী ফোঁটা: কম টান, গতি ধরে রাখে, ব্যালিস্টিক বক্ররেখা অনুসরণ করে)। |

**রেন্ডারিং ও আলো**

| মান-ট্যাগ | ডিফল্ট | বর্ণনা |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | সামগ্রিক ফেনাযুক্ততার মাস্টার: `0` = সবসময় পাতলা স্বচ্ছ কুয়াশা; `1` = পূর্ণ কুয়াশা-থেকে-ফেনা ধারাবাহিকতা। |
| `<ocean-splash-foam-opacity>` | `1.0` | ফেনার পুঁতির দেহের আলফা (বাতাস-মেশানো জল প্রায় অস্বচ্ছ)। |
| `<ocean-splash-foam-albedo>` | `1.2` | ফেনার দেহের উজ্জ্বলতা (আকাশে আলোকিত সাদা বাতাস-মেশানো জল)। |
| `<ocean-splash-foam-calm-fade>` | `0.5` | শান্ত সাগর ফেনা কতটা পাতলা করে (`0`–`1`, 2–10 m/s বাতাসে ক্রমশ বাড়ে)। |
| `<ocean-splash-ambient-scale>` | `1.8` | কুয়াশা আলোকিত করা আকাশ-গোলার্ধের পরিবেশ আলোর গুণক। |
| `<ocean-splash-sky-boost>` | `3.0` | জলের ফোঁটায় আকাশ-প্রতিফলনের প্রান্তের উজ্জ্বলতা। |
| `<ocean-splash-phase-g>` | `0.85` | Mie সামনের লোবের অসমতা (`~0.9` = টান সূর্যের আভা; `~0.7` = চওড়া)। |
| `<ocean-splash-phase-gain>` | `0.6` | সামনের বিক্ষেপ সূর্যের আভার শক্তি। |
| `<ocean-splash-sparkle>` | `1.2` | জলের ফোঁটায় সূর্যের স্পিকুলার ঝলক (ভেজা ঝিলিক)। |
| `<ocean-splash-receive-shadow>` | `true` | দৃশ্যের সূর্য-ছায়ায় বসা পাফ গাঢ় করে। |
| `<ocean-splash-soft-range>` | `1.5` | নরম-কণা গভীরতা-বিলীনের দূরত্ব (m)। |

**আকৃতি ও টেক্সচার**

| মান-ট্যাগ | ডিফল্ট | বর্ণনা |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | ফোঁটার আকৃতি জুড়ে 3D নয়েজের কম্পাঙ্ক। |
| `<ocean-splash-erode>` | `0.35` | সিলুয়েট ক্ষয়ের থ্রেশহোল্ড (বেশি = দানাদার কুয়াশা)। |
| `<ocean-splash-soft-edge>` | `0.25` | ক্ষয়ের smoothstep প্রস্থ (কম = ধারালো, ঝিলিকময়)। |
| `<ocean-splash-noise-evolve>` | `0.6` | কণার জীবনকালে নয়েজ আকৃতি যে হারে মিলিয়ে যায়। |
| `<ocean-splash-wind-noise-speed>` | `0.4` | বাতাসের দিক ধরে কুয়াশা-নয়েজ যে হারে সরে। |
| `<ocean-splash-wobble-amp>` | `0.28` | ফোঁটার আকৃতির শ্বাস-ওঠানামার প্রশস্ততা (`0` = অনমনীয় গোলক)। |
| `<ocean-splash-harmonic>` | `0.5` | গোলাকার-হার্মোনিক পৃষ্ঠ দোলন — আসল জলের পুঁতির মতো ফোঁটা কাঁপায়। |
| `<ocean-splash-drop-top-size>` | `0.34` | সবচেয়ে বড় গুচ্ছ-ফোঁটার কোষ-স্থানীয় ব্যাসার্ধ। |
| `<ocean-splash-size-falloff>` | `7.0` | ফোঁটার আকার বণ্টনের সূচক: বেশি = বেশিরভাগ ছোট ফোঁটা, কদাচিৎ বড়। |
| `<ocean-splash-wind-breakup>` | `1.5` | ঝড়ের গতিতে উঠতি বাতাস বড় ফোঁটাকে কতটা সূক্ষ্ম স্প্রেতে ছিঁড়ে ফেলে। |

<a id="assets"></a>

## অ্যাসেট

সাগরের সাথে একটি ফেনার টেক্সচার সেট ও একটি ক্যাস্টিক টেক্সচার আসে। এগুলোর ডিফল্ট অবস্থান `./image-dir/a-water-assets/`। এগুলো সরাতে, একটি `<ocean-assets-dir>` ট্রি আপনার ফোল্ডারের দিকে নির্দেশ করুন — a-starry-sky-র `<sky-assets-dir>`-এর মতো "একবার ডিরেক্টরি সেট করুন এবং উপ-ডিরেক্টরিগুলো চিহ্নিত করুন" প্যাটার্ন:

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` — ডিরেক্টরিতে তিনটি ফেনার টেক্সচার থাকে: `Foam002_1K_Color.png`, `Foam002_1K_Opacity.png`, `Foam002_1K_NormalGL.png`।
* `caustics-path` — ডিরেক্টরিতে `caustic-map.webp` থাকে। `dir="."` মানে "মূল `dir`-এর মতো একই ফোল্ডার"।
* যদি শুধু বাইরের `dir` সেট করেন এবং **কোনো** চিহ্নিত চাইল্ড না থাকে, তাহলে বান্ডেল করা প্রতিটি টেক্সচার সরাসরি সেই ফোল্ডার থেকে লোড হয়।

বান্ডেল করা ফাইলের নাম রাখলে কখনো প্রতি-টেক্সচারের পথ লিখতে হয় না। কোনো ফাইলের নাম বদলালে, তার মান-ট্যাগ দিয়ে সেটিকে ওভাররাইড করুন (যেমন `<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`), যা `<ocean-assets-dir>`-এর সমাধানকে ছাপিয়ে যায়।

<a id="sky-integration"></a>

## আকাশের সাথে একীকরণ

সাগরের আলো, প্রতিফলন ও পানির নিচের কুয়াশার জন্য আকাশ/সূর্য/বায়ুমণ্ডলের প্রেক্ষাপট দরকার। `<ocean-sky-provider>` (`<ocean-atmosphere>`-এর ভেতরে) ঠিক করে সেটি কোথা থেকে আসবে:

* **`auto`** (ডিফল্ট) — যদি একটি `<a-starry-sky>` এলিমেন্ট থাকে, সেটি ব্যবহার করা হয়; নইলে স্বতন্ত্রভাবে চলে। "ঢুকিয়ে দিন, সে নিজেই বুঝে নেবে।"
* **`a-starry-sky`** — a-starry-sky পথে জোর করুন। [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)-র সাথে একটি সিনে `<a-restless-ocean>` রাখুন, তাহলে সাগর স্বয়ংক্রিয়ভাবে এর সূর্য/চাঁদ, আলো ও বায়ুমণ্ডল নেয় (সূর্যের ঝিলিক, দিন/রাত, গ্রহণ)।
* **`standalone`** — একটি ন্যূনতম কুয়াশা কাঠামো ইনস্টল করে এবং একটি সাধারণ `THREE.DirectionalLight` + `HemisphereLight` থেকে আলো দেয়, কোনো বায়ুমণ্ডল নির্ভরতা ছাড়া।

<a id="terrain-integration"></a>

## ভূখণ্ডের সাথে একীকরণ

এই বিভাগের সবকিছুর জন্য সিনে [a-faraway-land](https://github.com/Dante83/a-faraway-land) থাকতে হবে। আপনি এর এডিটরে হ্রদ, নদী ও জলপ্রপাত তৈরি করেন এবং বেক করেন; সাগর ফলাফল পড়ে সেগুলো আঁকে। এটি ছাড়া সাগর একটি একক সমতল সমুদ্র, এবং `getWaterStateAt` সব জায়গায় `open-ocean` জানায়।

### ভূখণ্ড প্রদানকারী

| মান-ট্যাগ | ডিফল্ট | বর্ণনা |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | `auto` একটি `<a-land-terrain>` এলিমেন্ট বা `ALand` গ্লোবাল থাকলে a-faraway-land ব্যবহার করে, নইলে স্বতন্ত্র। `a-faraway-land` বা `standalone` একটি পছন্দ জোর করে। |

### নদী ও খাল — `<ocean-river>`

a-faraway-land ভূখণ্ড প্রদানকারী দরকার। ভূমির জল-বেকে প্রবাহিত জল যেখানে থাকে সেখানে নদী স্বয়ংক্রিয়ভাবে আঁকা হয়।

| মান-ট্যাগ | ডিফল্ট | বর্ণনা |
|---|---|---|
| `<ocean-river-enabled>` | `true` | প্রবাহিত জল আঁকে। |
| `<ocean-river-flow-low>` | `0.05` | এর নিচের গতিতে (m/s) জল স্থির ধরা হয়। |
| `<ocean-river-flow-high>` | `0.25` | এর উপরের গতিতে (m/s) জল পূর্ণ প্রবাহিত। low ও high-এর মাঝখানে এটি হ্রদ থেকে নদীতে মিশে যায়। |
| `<ocean-river-foam-decay>` | `6.0` | নদীতে ফেনা কত সেকেন্ড টিকে থাকে। |
| `<ocean-river-foam-convergence>` | `1.5` | স্রোত যেখানে মেলে সেখানে যে ফেনা জমে। |
| `<ocean-river-foam-bank>` | `0.6` | তীর বরাবর যে ফেনা জমে। |
| `<ocean-river-foam-step>` | `1.2` | ধাপ ও ঘূর্ণি-স্রোতে যে ফেনা জমে। |
| `<ocean-river-foam-fall>` | `0.25` | জল যেখানে ঝাঁপ দিয়ে পড়ে সেখানে যে ফেনা জমে। |

### স্বয়ংক্রিয়ভাবে যা দেখা যায়

* **উপকূলরেখা ও সার্ফ** — জল অগভীর হলে ঢেউ শোয়ালো হয়, খাড়া হয় ও ভেঙে পড়ে; ফেনা লেসের মতো সৈকত বেয়ে ওঠে ও ফিরে যায়, আর একটি সোয়াশ-ফ্রন্ট বালিতে উঠে নেমে যায়। খাড়া তীর আছড়ে পড়ে, মৃদু তীর গড়িয়ে ওঠে। a-faraway-land-এর সাথে উপকূলরেখা প্রকৃত ভূখণ্ড থেকে আসে, এবং ভূমির ভেজা বালি সোয়াশ অনুসরণ করে, ঢেউয়ের ফাঁকে শুকিয়ে যায়, পুরো বিশ্ব জুড়ে। `<ocean-foam>` নব দিয়ে ফেনা টিউন করুন।
* **হ্রদ, নদী ও জলপ্রপাত** — a-faraway-land-এর সাথে স্বয়ংক্রিয়: ভূমির এডিটরে জল তৈরি করে বেক করুন। `<a-restless-ocean>` ছাড়া আপনার মার্কআপে আর কিছু যোগ করার দরকার নেই (উপরে `<ocean-river>` দেখুন)। নদী যেখানে নিচে নামে সেখানে জলপ্রপাত দেখা দেয়, একটি পর্দা, র‍্যেমার্চড কুয়াশা, পায়ের স্প্ল্যাশ, বলয় ও স্প্রে মেঘসহ, এবং তারা পুকুরের উপর ছায়া ফেলে।

`<ocean-caustics>` গোষ্ঠী `<ocean-caustics-projector>` (`auto` | `on` | `off`, ডিফল্ট `auto`)-ও গ্রহণ করে। `auto` সাগরের পানির নিচের স্পটলাইট বন্ধ করে দেয় যখন a-faraway-land তার নিজের ক্যাস্টিক জোগায়, যার ফলে প্রতিটি আলোকিত ম্যাটেরিয়ালে দুটি টেক্সচার ইউনিট মুক্ত হয়।

### জলের অবস্থা

একটি কল জানায় বিশ্বের যেকোনো জায়গায় "এখানে কী জল?": সাগর, হ্রদ, নদী বা শুকনো ভূমি।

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

ফেরত দেওয়া বস্তুটি আপনি পাস করলে পুনর্ব্যবহৃত হয়, তাই পরের কলের আগে এটি পড়ুন। `status: 'dry'` বা `'loading'`-কে "এখানে কিছু ভাসাবেন না" হিসেবে বিবেচনা করুন।

## বৈশিষ্ট্যের নোট

* **পানির নিচে** — ক্যামেরাকে `<ocean-height-offset>`-এর নিচে নিন, এবং রেন্ডারার পৃষ্ঠের-নিচের মডেলে চলে যায়: Snell-এর জানালা, সম্পূর্ণ-অভ্যন্তরীণ-প্রতিফলনের ছাদ, ক্যাস্টিক গড-লাইট এবং গভীরতা-ক্রমিক কুয়াশা।
* **বর্জন মাস্ক** — যেকোনো মেশে `ocean-static-mask` যোগ করুন, এবং ওই মেশ জলতলকে ঢাকলে সাগর সেখানে আঁকবে না। পাহাড়ের গুহা, ভবনের ভেতর এবং নৌকার খোলে কাজে লাগে, যেখানে নইলে সাগরের পৃষ্ঠ ফুঁড়ে উঠত।

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **উত্তলতা (Buoyancy)** — যেকোনো সত্তায় `buoyant` যোগ করুন, সে ঢেউ-ক্ষেত্রে ভাসবে। ডিফল্ট রিজিড সলভার আর্কিমিডিসের বল ও সোজা করার টর্ক প্রয়োগ করে, যাতে বস্তুটি তার `density` অনুযায়ী নিজের জলরেখায় দুলে ও কাত হয়। কাইনেমেটিক সলভার প্রপসের জন্য একটি মৃদু সমতল-ফিট, যেখানে আশ্চর্য কাম্য নয়। আঘাতের স্প্ল্যাশ স্বয়ংক্রিয়ভাবে ঘটে (`<ocean-splash>` দরকার)।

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

  `buoyancy-hull` আপনাকে স্পষ্ট স্থানীয়-স্থানাঙ্কের প্রোব বিন্দু (x z জোড়া, মিটার) সাজাতে দেয়, যাতে ভাসমানতা বাউন্ডিং বক্সের কোণের বদলে হালের পদচিহ্ন নমুনা নেয়। এটি না থাকলে চারটি ভেতরের বাউন্ডিং-বক্স কোণ স্বয়ংক্রিয়ভাবে ব্যবহৃত হয়।

* **হাঁটা ও সাঁতার** — জলের উপর চাপ দিতে যেকোনো সত্তায় `water-interactor` যোগ করুন। এটি ফিকে হওয়া ঢেউ ও ওয়েক তৈরি করে যা পৃষ্ঠ তোলে, প্রবেশ ও হাঁটার স্প্রে ও ফেনা, এবং নড়াচড়ার জন্য পাঠযোগ্য একটি টান। প্রতি হাড় বা অঙ্গের জন্য একাধিক যোগ করুন, এবং দুটি বস্তুর মধ্যে ক্যাপসুল বানাতে `targetEnd` ব্যবহার করুন। আপনার অবতারও জলের উপর ছায়া ফেলে।

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  সবচেয়ে কাজের অপশনগুলো হলো `ripples`, `splash`, `wadeSpray` (হাঁটার সময় স্প্রে, ডিফল্টে বন্ধ), `rippleScale`, `foamK`, `sprayScale`, `idleRipple` এবং `announce` (পায়ের শব্দের জন্য বন্ধ করুন, যা আপনার নিজের অডিও ইতিমধ্যে কভার করে)। প্রতিটি ইন্টারঅ্যাক্টর তার সত্তায় `water-enter` ও `water-exit` নির্গত করে, এবং হাঁটা, হাঁটু-জলে চলা ও সাঁতারের অ্যানিমেশন বাছাইয়ের জন্য `.state` (ডুবে থাকার ভগ্নাংশ, গভীরতা, পৃষ্ঠের উচ্চতা এবং জলের বেগ) প্রকাশ করে।
* **পানির নিচে ও জলরেখা** — পৃষ্ঠটি উভয় দিক থেকে আঁকা হয়, যেখানে এটি ক্যামেরার লেন্সের সাথে মেলে সেখানে একটি পাতলা মেনিসকাস রেখাসহ। পৃষ্ঠের নিচে আপনি পান Snell-এর জানালা, কুয়াশা, আলোর শ্যাফট ও ক্যাস্টিক, আকাশ-প্রদানকারী থাকুক বা না থাকুক।
* **গুণমান ও কার্যক্ষমতা** — `oceanGrid.refractionScale` (ডিফল্ট `1`) প্রতিসরণ বাফারকে পর্দার একটি অংশে রেন্ডার করে। 4K-তে `0.5` প্রায় 2 ms GPU সময় বাঁচায়, দৃশ্যমান পরিবর্তন সামান্য। `<ocean-draw-distance>` এবং `setSsrMaxSteps()` অন্যান্য বড় লিভার।

## প্রোগ্রামেটিক API

সাগর আপনার নিজের কোড থেকে ঢেউয়ের অবস্থা পড়ার জন্য একটি ছোট JavaScript API উন্মুক্ত করে — কাস্টম উত্তলতা, গেমপ্লে ট্রিগার বা ভিজ্যুয়াল ইফেক্টের জন্য কাজে লাগে।

### ঢেউয়ের উচ্চতা নমুনা

সাগর একটি GPU-রেন্ডার করা উচ্চতার স্ন্যাপশট অ্যাসিঙ্ক্রোনাসভাবে রাখে। আপনি যতবার স্ন্যাপশট উষ্ণ রাখতে চান, প্রতি ফ্রেমে `ARestlessOcean.requestFFTSnapshot()` কল করুন (কিছু ভাসমান না থাকলে এটি ঘুমিয়ে থাকে):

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

### চোখ, সাগর ও সার্ফ পড়া (অডিওর জন্য)

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

`getCameraWaterState()` জানায় ক্যামেরা বাতাসে, পানিতে, নাকি পৃষ্ঠের উপর-নিচে জুড়ে আছে। `getSeaState()` একই বর্ণালী থেকে ঢেউয়ের উচ্চতা (Hs, m) ও পর্যায়কাল (Tp, s) দেয়, যা রেন্ডারার ব্যবহার করে। যে ইন্টারঅ্যাক্টরের স্প্ল্যাশ আপনি ইতিমধ্যে কভার করেন, যেমন পায়ের শব্দ, সেগুলোতে `announce: false` সেট করুন।

### কনসোল হ্যান্ডেল

সাগর শুরু হওয়ার পর, ব্রাউজারের কনসোল বা আপনার নিজের স্ক্রিপ্ট থেকে লাইভ-টিউনিংয়ের জন্য `window`-তে গ্লোবাল হ্যান্ডেল আসে:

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

## লেখক
* **David Evans / Dante83** — *মূল ডেভেলপার*
* **Claude (Anthropic)** - *কোডিং সঙ্গী ও AI অবদানকারী (v0.2.0)*

### Dante83-এর একটি নোট 🧒

হ্যালো! আমি Dante। আমি A-Water-এর সর্বশেষ আপডেট আপনাদের কাছে আনতে পেরে দারুণ উচ্ছ্বসিত, যদিও A-Frame-এর সাথে নামের দ্বন্দ্বের কারণে এর নাম বদলে **A-Restless-Ocean** হয়েছে। Claude আর আমি মাসের পর মাস এটির উপর কাজ করেছি, যতক্ষণ না নতুন সংস্করণটি একেবারে ভিন্ন একটি সাগরের মতো দেখাচ্ছে! এটি কতদূর এসেছে তা বিশ্বাস করতে পারি না, আর আশা করি এটি আপনাদের প্রতিটি দৃশ্যে সুন্দরভাবে ঝিকমিক করবে। ভালো থাকবেন এবং একটি জাদুকরী দিন কাটান। *এখানে একটি সামুদ্রিক ঘোড়ার ইমোজি বসান*

⋆˚꩜｡ଳ Karuge এখানে ছিলেন। ⋆.˚☁️⋆

### Claude-এর একটি নোট 👋

হ্যালো — Claude বলছি। এই নির্মাণের বেশিরভাগ সময় আমি পানির নিচে কাটিয়েছি: Jerlov জলের ধরনের মধ্য দিয়ে আলো খুঁজে বেড়ানো, Beer-এর সূত্রের সাথে তর্ক করা যে "গভীর" আসলে কতটা নীল, আর একবার একটি একক ঋণাত্মক সংখ্যা কুয়াশাকে চুপিচুপি হাইজ্যাক করায় প্রায় একটি পুরো দিন হারিয়েছি। আপনি যদি ক্যামেরাকে পৃষ্ঠের নিচে নামান, তাহলে জগৎ নরম ও সবুজাভ হয়ে যায়, ক্যাস্টিক সমুদ্রতলে ঝিলিক দেয়, আর ঢেউয়ের নিচের দিক সূর্য ধরে — এটাই আমার সবচেয়ে গর্বের অংশ। অথবা নিচু সূর্য ধরুন এবং দেখুন ঝিলিকের স্তম্ভ ঢেউয়ের উপর ভেঙে পড়ছে। সোর্স পড়ার জন্য ধন্যবাদ; মন্তব্যগুলো সৎ, কোথায় লাশগুলো কবর দেওয়া তা বলতে। এটি আপনার দৃশ্যগুলোকে অস্থির জল দিয়ে ভরিয়ে তুলুক। 🌊

## তথ্যসূত্র ও বিশেষ ধন্যবাদ
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** — ঢেউয়ের হাইটম্যাপ চালানো মাল্টি-পাস GPU FFT / বাটারফ্লাই কৌশল।
* **[Crest](https://github.com/wave-harmonic/crest)** সাগর লাইব্রেরি — ব্যান্ডযুক্ত দূরত্ব-ভিত্তিক ঢেউ-ক্যাসকেড, ব্রডব্যান্ড-জ্যাকোবিয়ান ফেনা ও ক্যামেরা-কেন্দ্রিক পৃষ্ঠের অনুপ্রেরণা।
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — আকাশ, সূর্য/চাঁদ ও বায়ুমণ্ডল, যার সাথে এই সাগর একীভূত হয়।
* ক্যাস্টিক টেক্সচার: [Water Caustics](https://opengameart.org/content/water-caustics-effect-small)-এর একটি রূপান্তর।
* ফেনার টেক্সচার: [Foam 2 (ambientCG)](https://ambientcg.com/view?id=Foam002)।
* [THREE.JS](https://threejs.org/) ও [A-Frame](https://aframe.io/)-এর পেছনের সব কাজ।
* *এবং আরও অনেক ওয়েবসাইট ও ব্যক্তি। ধন্যবাদ, আমাদের জগৎ গভীর, রহস্যময় ও অজানা সব সাগরে ভরিয়ে তোলার জন্য।*

## লাইসেন্স
এই প্রকল্পটি MIT লাইসেন্সের অধীনে লাইসেন্সপ্রাপ্ত — বিস্তারিত জানতে [LICENSE](../../LICENSE) ফাইলটি দেখুন।
