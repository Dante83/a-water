[🇬🇧 English](../../README.md) · [🌍 ไทย ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean (เดิมชื่อ *a-water*) คือ **มหาสมุทรแบบโพรซีเจอรัล** ที่ใส่ลงในโปรเจกต์ได้ทันที สำหรับ
[A-Frame Web Framework](https://aframe.io/) เพียงแท็ก `<a-restless-ocean>` เดียว คุณจะได้
สนามคลื่น FFT ที่ทอดยาวจนสุดขอบฟ้า พร้อมสีน้ำที่อ้างอิงฟิสิกส์ การสะท้อน การบังเงาตัวเอง โฟม caustics การกระเซ็นและหมอกละอองน้ำ
และการเรนเดอร์ใต้น้ำแบบเต็มรูปแบบ — และมันทำงานร่วมกับ [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)
เพื่อให้ท้องฟ้า ดวงอาทิตย์ และบรรยากาศเข้ากัน หรือจะทำงานแบบ standalone ก็ได้

> **คำเตือน:** นี่คือตัวเรนเดอร์เรียลไทม์ที่หนักมาก ต้องการ GPU บนเดสก์ท็อปที่ค่อนข้างแรง
> ไม่ได้ออกแบบมาสำหรับโทรศัพท์มือถือ

**ความต้องการของ GPU:** มหาสมุทรต้องใช้ texture unit 16 หน่วย (`MAX_TEXTURE_IMAGE_UNITS`) ซึ่งเท่ากับที่ WebGL2 รับประกัน และเป็นจำนวนสูงสุดที่เบราว์เซอร์บน Windows มีให้ ส่วน [a-faraway-land](https://github.com/Dante83/a-faraway-land) ยังต้องใช้ 32 หน่วย: ในฉากที่ใช้ไลบรารีนี้ บางส่วนจะไม่แสดงผลบนอุปกรณ์ที่มี 16 หน่วย คุณตรวจสอบได้ที่ [webglreport.com](https://webglreport.com/?v=2) ภายใต้ "Max Texture Image Units"

## การทำงานร่วมกับไลบรารีอื่น

มหาสมุทรทำงานได้ดีโดดเดี่ยว วางไว้ข้างไลบรารีพี่น้องแล้วมันจะค้นหาไลบรารีนั้นและเปิดฟีเจอร์ที่เกี่ยวข้อง
โดยไม่ต้องเชื่อมต่อเพิ่มเติม

| ถ้าฉากมี | มหาสมุทรจะโดยอัตโนมัติ… |
| --- | --- |
| ไม่มีอย่างอื่น | ทำงานแบบ standalone: ผิวน้ำแบนราบที่ `<ocean-height-offset>` แสงจาก `DirectionalLight` + `HemisphereLight` ของคุณ และเอฟเฟกต์ชายฝั่งจากเมชภูมิประเทศที่มองเห็นได้ |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | รับดวงอาทิตย์ ดวงจันทร์ บรรยากาศ และหมอกจากท้องฟ้า เมฆจากท้องฟ้าจะบังทะเล พื้นทะเล และน้ำตก และปรากฏในการสะท้อน ดู [การเชื่อมต่อกับท้องฟ้า](#sky-integration) |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land) (a-faraway-land) | อ่านผลการอบน้ำของพื้นดิน และวาด **ทะเลสาบ** ที่ระดับที่กำหนดไว้, **แม่น้ำและลำธาร** พร้อมกระแสและโฟม, **น้ำตก** พร้อมหมอกและการกระเซ็นที่เท้า และ **ปากแม่น้ำ** ที่ส่งควันน้ำลงสู่ทะเล นอกจากนี้ยังกำหนดรูปร่าง **คลื่นซัดชายฝั่ง** บนแนวชายฝั่งจริง มอบ **ทรายเปียก** ให้พื้นดินที่ตามคลื่นแต่ละลูก และส่ง caustics ให้พื้นดิน ดู [การเชื่อมต่อกับภูมิประเทศ](#terrain-integration) |

ผู้ให้บริการทั้งสองค่าเริ่มต้นเป็น `auto` ดังนั้นคุณตั้งค่า `<ocean-sky-provider>` หรือ
`<ocean-terrain-provider>` เฉพาะเมื่อต้องการบังคับการเลือก

<a id="prerequisites"></a>

## สิ่งที่ต้องมีก่อน

สร้างขึ้นสำหรับ [A-Frame](https://aframe.io/) **1.8.0+** และเบราว์เซอร์ที่รองรับ WebGL2

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) แนะนำอย่างยิ่ง** ไม่ได้เป็นข้อกำหนดที่บังคับ —
มหาสมุทรตรวจจับการไม่มีมันได้และทำงานแบบ standalone — แต่น้ำจะสะท้อนและรับแสงจากท้องฟ้า ดังนั้น a-starry-sky คือสิ่งที่ทำให้มันดูดีที่สุด:
มันให้ดวงอาทิตย์/ดวงจันทร์ แสง และบรรยากาศ และเปิดใช้ sun glint วันและกลางคืน สุริยุปราคาและจันทรุปราคา
และหมอกใต้น้ำที่เข้ากัน ดู [การเชื่อมต่อกับท้องฟ้า](#sky-integration)

## การติดตั้ง

คัดลอก `dist/a-restless-ocean.v0.3.1.min.js` เข้าโปรเจกต์ของคุณ และคัดลอกเนื้อหาของโฟลเดอร์
`assets/` ไปยัง `image-dir/a-water-assets/` ซึ่งคือพื้นผิวโฟมและแผนที่ caustic — ต้องเข้าถึงได้ที่
`./image-dir/a-water-assets/` เทียบกับไฟล์ HTML ของคุณ หรือจะชี้ไปที่อื่นด้วย `<ocean-assets-dir>` ก็ได้ (ดู [Assets](#assets))

การสร้างจากซอร์ส: เวอร์ชันอยู่ที่ `src/python/version.txt` (เพียง `0.3.1`) แก้ไขมันแล้วรัน `python3 src/python/make-combined.py` คำสั่งนี้จะเขียนไฟล์ `.js`/`.min.js` ที่มีเวอร์ชัน เขียนทับสำเนาเสถียร `.master.js`/`.master.min.js` และลบไฟล์ของเวอร์ชันก่อนหน้าออกจาก `dist/`

**Standalone (ไม่มีท้องฟ้า):**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.1.min.js"></script>
```

**ร่วมกับ [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — แนะนำอย่างยิ่ง;
ดู [สิ่งที่ต้องมีก่อน](#prerequisites) โหลดมันก่อนมหาสมุทร แล้วจึงเชื่อมต่อทั้งสอง:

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

`<a-scene light="defaultLightsEnabled: false">` ทำให้ a-starry-sky เป็นเจ้าของแสงทั้งหมด
`<ocean-sky-provider>` ของมหาสมุทรค่าเริ่มต้นเป็น `auto` จึงไม่ต้องเชื่อมต่อเพิ่มเติม — มันจะพบองค์ประกอบ `<a-starry-sky>` ตอนเริ่มต้น

## เริ่มต้นอย่างรวดเร็ว

เพิ่ม `<a-restless-ocean>` ลงในฉากของคุณ และตรวจสอบว่ามีกล้อง — มหาสมุทรจะตามกล้องหลักของฉาก
เพื่อให้มันล้อมรอบผู้ชมเสมอ:

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

เพียงเท่านี้คุณก็จะได้มหาสมุทรที่เคลื่อนไหวและไม่มีที่สิ้นสุด ทุกอย่างด้านล่างเป็นการปรับแต่งเพิ่มเติมที่เลือกได้

## แกลเลอรี — ดูการทำงานจริง

วิธีที่เร็วที่สุดในการรู้สึกถึงมหาสมุทรคือการดูมันเคลื่อนไหว ทุกลุคด้านล่างมี
**เดโมสด — คลิกดูและบินรอบๆ** แล้วคัดลอกโค้ดตัวอย่างของมันเป็นจุดเริ่มต้น จับคู่แต่ละลุคกับ
ไอส์แลนด์/ฉากของคุณเองและ `<a-starry-sky>` สำหรับท้องฟ้า

| # | ลุค | จุดเด่น | เดโม |
|---|---|---|---|
| 1 | Tropical Lagoon | ตื้นใสพร้อม caustics | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | Open Blue Ocean | สีน้ำลึก | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | North Sea Storm | คลื่นขาวและละออง | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | Glassy Dawn | การสะท้อนดั่งกระจก | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | Caribbean Shoals | caustics เข้มข้น + โฟม | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | Arctic Twilight | เงายาวจากดวงอาทิตย์ต่ำ | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | Sunset Gold | เสาแสงสะท้อน sun glint | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | Murky Harbor | ความขุ่นของน้ำชายฝั่ง | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | Underwater Reef | มุมมองใต้ผิวน้ำ | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | Whitecap Gale | ละอองลอยสูงสุด | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | Moonlit Calm | การสะท้อนในคืนเดือนหงาย | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | ยามบ่ายที่ค่อนข้างสงบ | ลมอ่อน และหมู่เกาะให้สำรวจ | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

[รายการเดโมทั้งหมด](https://code-panda.com/examples/a-restless-ocean/) ยังมีฉากอื่น ๆ บน Checkerboard Islands ด้วย

### 1. Tropical Lagoon
น้ำตื้นสีเทอร์ควอยส์ใสและสงบ พร้อม caustics สว่าง — [เดโม](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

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
น้ำเงินเข้มลึกพร้อมคลื่นยาวระดับกลางที่สม่ำเสมอ — [เดโม](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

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
สีเทา ลมแรง คลื่นขาวหนาแน่นและละออง — [เดโม](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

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
เกือบนิ่ง เรียบดั่งกระจก การสะท้อนคมชัด — [เดโม](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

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
สีเทอร์ควอยส์สดจัดพร้อม caustics เข้มข้นและโฟมที่ชายฝั่ง — [เดโม](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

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
น้ำเย็นและมืดภายใต้ดวงอาทิตย์ต่ำพร้อมเงายาว — [เดโม](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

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
สร้างขึ้นเพื่ออวดเสาแสงสะท้อน sun glint — [เดโม](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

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
น้ำชายฝั่งสีเขียวที่มองเห็นใต้น้ำได้สั้น — [เดโม](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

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
บินกล้องลงใต้ผิวน้ำเพื่อดูมุมมองเพดานน้ำ/caustic — [เดโม](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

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
ละอองสูงสุด สายลมพัดเอาละอองออกจากผิวน้ำ — [เดโม](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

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
น้ำกลางคืนที่เงียบสงบ (จับคู่กับ `<a-starry-sky>` กลางคืน) — [เดโม](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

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

### 12. ยามบ่ายที่ค่อนข้างสงบ
ลมอ่อนพัดเหนือ Checkerboard Islands ในบ่ายวันฤดูร้อน เดินหรือบินสำรวจได้ พร้อมเสียง (ดาวน์โหลดขนาดใหญ่) — [เดโม](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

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

## การกำหนดค่า

ทุกอย่างถูกปรับด้วยองค์ประกอบลูกที่จัดกลุ่มไว้ ตามแบบของ a-starry-sky: องค์ประกอบ `<ocean-…>`
หนึ่งตัวต่อหนึ่งการตั้งค่า โดยเก็บค่าไว้เป็นเนื้อหาข้อความขององค์ประกอบนั้น จัดกลุ่มภายใต้
องค์ประกอบแม่ `<ocean-water>` / `<ocean-foam>` / … ที่เกี่ยวข้อง:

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

> **รูปแบบแอตทริบิวต์แบบกระชับ** — การตั้งค่าเดียวกันยอมรับไวยากรณ์แอตทริบิวต์ `<ocean-water type="5" chop="1.0">`
> บนองค์ประกอบกลุ่ม หรือสตริงแอตทริบิวต์ `ocean-state` แบบแบนบนองค์ประกอบ `<a-restless-ocean>` เอง:
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> คีย์แบบแบนใช้เครื่องหมายขีดล่าง และตรงกับชื่อแท็กค่า `<ocean-…>` (เช่น
> `draw_distance`, `wave_scale_multiple`, `fresnel_distance_roughness`)
> รูปแบบแท็กค่าลูกข้างต้นคือรูปแบบที่บันทึกไว้ที่นี่

### `<ocean-water>` — สนามคลื่นและตัวน้ำ

| แท็กค่า | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `<ocean-water-type>` | `0` | พรีเซ็ตประเภทน้ำของ Jerlov `0` = กำหนดเอง (ใช้ `<ocean-water-absorption>`/`-scattering>`); `1`–`4` มหาสมุทรเปิด (ใส→น้ำเงินมากขึ้น), `5`–`7` ชายฝั่ง (เขียว→ขุ่นมากขึ้น) |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | การดูดกลืนต่อช่องสี (m⁻¹) ใช้เมื่อประเภทเป็น `0` การสูญพันธุ์ของสีแดงสูงทำให้น้ำลึกดูเป็นสีน้ำเงิน ใช้สามค่าคั่นด้วยช่องว่าง หรือจัดกลุ่มช่องสี: `<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>` |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | การกระเจิงต่อช่องสี (m⁻¹) ใช้เมื่อประเภทเป็น `0` มีรูปแบบจัดกลุ่มเดียวกันด้วยแท็กย่อย `-r`, `-g`, `-b` |
| `<ocean-chop>` | `1.0` | การทำให้คลื่นแหลมในแนวนอน (ความคมแบบ Gerstner) |
| `<ocean-wind>` | `8 5` | เวกเตอร์ลม (x z) ขนาดกำหนดขนาดคลื่น ทิศทางกำหนดทิศของคลื่นยาว ใช้คู่ที่คั่นด้วยช่องว่าง หรือจัดกลุ่มแกน: `<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>` |
| `<ocean-height-offset>` | `0` | World-Y ของระนาบน้ำนิ่ง (m) |
| `<ocean-jonswap-gamma>` | `3.3` | การเสริมยอดของ JONSWAP (ความคมของทะเล) |
| `<ocean-jonswap-fetch>` | `100000` | Fetch ของ JONSWAP (m) — ทะเลพัฒนาไปไกลแค่ไหน |
| `<ocean-directional-turbulence>` | `0.145` | การกระจายข้ามลม `0` = คลื่นเป็นริ้วเรียงตามกัน, `1` = การกระเพื่อมแบบไอโซทรอปิก |
| `<ocean-draw-distance>` | `10000` | ระยะไกลสุดของไทล์คลื่นจากกล้อง (m) เป็นตัวปรับประสิทธิภาพที่ง่ายที่สุด |
| `<ocean-patch-size>` | `8` | ขนาดไทล์พื้นฐานของ clipmap (m) กำหนดความหนาแน่นของเมชใกล้กล้อง (ระยะจุดยอด = size/32) 8 m ตรงกับ cascade คลื่นที่ละเอียดที่สุด ค่าที่ใหญ่กว่าทำให้ผิวใกล้กล้องเรียบขึ้น |
| `<ocean-patch-data-size>` | `512` | ความละเอียดของพื้นผิว FFT |
| `<ocean-wave-scale-multiple>` | `1.5` | ตัวคูณความสูงคลื่นโดยรวม |

> **การเลือก `ocean-patch-size`** ระยะจุดยอดใกล้กล้องคือ `ocean-patch-size / 32` และสนามคลื่นสร้างจาก
> cascade FFT คงที่หกชุด ที่มีความยาวคลื่นสั้นที่สุดคือ 0.5, 2, 8,
> 32, 128, 512 m ค่าหนึ่งจะแยกความละเอียดของ cascade เมื่อระยะห่างถึงครึ่งหนึ่งของความยาวคลื่นนั้น
> ดังนั้นค่า "สะอาด" จะเพิ่มทีละ ×4 — แต่ละค่าแลกรายละเอียดระยะใกล้ของ cascade หนึ่งชุดกับพื้นที่ต่อวงที่มากขึ้นประมาณ ~4 เท่า
> (ถูกกว่า วงน้อยกว่า):
>
> | `ocean-patch-size` | ระยะจุดยอดใกล้ | คลื่นที่ละเอียดที่สุดที่แยกได้ | ลุค / ต้นทุน |
> |---|---|---|---|
> | `8` (ค่าเริ่มต้น) | 0.25 m | ครบทั้งหกชุด (chop 0.5 m) | คมชัดที่สุด; วง/draw call มากที่สุด |
> | `32` | 1.0 m | ลงไปถึงประมาณ ~2 m | ตัดรายละเอียด chop ที่ละเอียดที่สุด; ถูกกว่า ~4 เท่า โซนคมชัดใหญ่ขึ้น |
> | `128` | 4.0 m | ลงไปถึงประมาณ ~8 m | ผิวใกล้เรียบและสงบ; ถูกที่สุด |
>
> ต่ำกว่า `8` เพียงแค่สุ่มตัวอย่างสนามที่จำกัดแบนด์เกินความจำเป็น — ไม่มีรายละเอียดเพิ่ม วงมากขึ้น ช้าลง — ดังนั้น
> 8 คือขีดจำกัดต่ำสุดที่ใช้งานได้ ค่าระหว่างกลาง (เช่น `16`) ใช้งานได้ดี เพียงแต่จะแยกความละเอียด cascade ได้ครึ่งเดียวแทนที่จะลงตรงขอบเขต

### `<ocean-foam>`

| แท็กค่า | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | สวิตช์หลักของโฟม |
| `<ocean-foam-start>` | `0.10` | เกณฑ์การพับคลื่นที่โฟมปรากฏ (ยิ่งต่ำ = โฟมยิ่งมาก) |
| `<ocean-foam-camera-height>` | `100` | ความสูงของกล้องออร์โธสำหรับโฟม/การกันพื้นที่ (m) **ตั้งให้สูงกว่าเกาะที่สูงที่สุดของคุณ** ไม่เช่นนั้นยอดจะถูกตัด |

พื้นผิวโฟม (`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`) มาพร้อมกัน;
ชี้โฟลเดอร์ทั้งหมดไปที่อื่นด้วย [`<ocean-assets-dir>`](#assets) แทนการตั้งค่า
แต่ละพาธ

### `<ocean-caustics>`

| แท็กค่า | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | สวิตช์แสง caustic ใต้น้ำ |
| `<ocean-caustics-strength>` | `1.0` | ตัวคูณความเข้มของ caustic |

พื้นผิวการฉาย caustic (`<ocean-caustics-map>`) มาพร้อมกัน; ย้ายด้วย
[`<ocean-assets-dir>`](#assets)

### `<ocean-reflection>`

| แท็กค่า | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | ความแรงการสะท้อนท้องฟ้า `1.0` = ท้องฟ้า HDR เต็มรูปแบบ |
| `<ocean-reflection-distance-falloff>` | `0.0` | การลดการสะท้อนเพิ่มเติมเข้าหาขอบฟ้า (จำลองความขรุขระเชิงสถิติ) |
| `<ocean-fresnel-distance-roughness>` | `0.85` | การลดลงของ Fresnel ที่มุมเฉียง `0` = ไม่มี; `~0.85` ≈ ขอบฟ้าแบบภาพถ่ายมหาสมุทร |

### `<ocean-atmosphere>`

| แท็กค่า | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | หมอกระยะทาง / inscattering บนน้ำ |
| `<ocean-atmosphere-distance-scale>` | `1.0` | ปรับความเร็วที่หมอกระยะทางสะสม |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` — ดู [การเชื่อมต่อกับท้องฟ้า](#sky-integration) |

### `<ocean-shadow>`

| แท็กค่า | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | ค่า bias เพิ่มเมื่อสุ่มตัวอย่างเงาดวงอาทิตย์ของฉากบนน้ำ ปรับเล็กน้อยหากเห็นแถบเงาดวงอาทิตย์ต่ำ |

### `<ocean-splash>` — ละอองและหมอก

ทุกตัวปรับได้เป็นแท็กค่า `<ocean-splash-…>` — ชื่อคุณสมบัติแบบ camelCase เป็น
`ocean-splash-kebab-case` (เช่น `crestSpawnChance` → `<ocean-splash-crest-spawn-chance>`)
ทั้งหมดยังคงปรับแต่งได้ขณะรันผ่าน `window.oceanSplash`

**หลัก**

| แท็กค่า | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | สวิตช์หลักของละออง |
| `<ocean-splash-capacity>` | `24000` | ขนาดพูลอนุภาค — เพดานของหน่วยความจำและความหนาแน่น |
| `<ocean-splash-max-emit-distance>` | `160` | ไม่ปล่อยละอองไกลกว่าระยะนี้จากกล้อง (m) |
| `<ocean-splash-size-scale>` | `10.0` | ตัวคูณขนาดก้อนละอองโดยรวม |
| `<ocean-splash-opacity>` | `0.1` | ความทึบปลายของหมอกละเอียด (หยดหยาบใช้ `opacity-coarse`) |

**หมอกยอดคลื่น** — ละอองที่ฉีกออกจากยอดคลื่นที่กำลังซัด

| แท็กค่า | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | สวิตช์หมอกยอดคลื่น |
| `<ocean-splash-crest-min-height>` | `0.0` | ความสูงขั้นต่ำเหนือระดับน้ำทะเลเฉลี่ยที่จะพ่นละออง (m) เพิ่มใกล้ Hs/2 เพื่อเฉพาะยอดที่ใหญ่ที่สุด |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | ความน่าจะเป็นการเกิดต่อเซลล์ผู้สมัครในแต่ละเฟรม |
| `<ocean-splash-crest-cluster-count>` | `30` | อนุภาคต่อเซลล์ยอดคลื่นที่มีสิทธิ์ |
| `<ocean-splash-crest-size>` | `0.26` | รัศมีหยดพื้นฐานที่ยอดคลื่น (m) |
| `<ocean-splash-crest-lifetime>` | `0.6` | หมอกยอดคลื่นอยู่นานเท่าใดก่อนจางหาย (s) |
| `<ocean-splash-crest-up-speed>` | `1.6` | พื้นความเร็วการพุ่งขึ้นเพิ่มเติม (m/s) |

**Spindrift / หมอกผิวน้ำในพายุ**

| แท็กค่า | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | ความเร็วลมที่อากาศเริ่มดึงหมอกออกจากผิวน้ำทั้งหมด (m/s) |
| `<ocean-splash-spindrift-full>` | `34.0` | ความเร็วลมที่ spindrift มีแรงเต็มที่ (~เฮอร์ริเคน, m/s) |
| `<ocean-splash-spindrift-boost>` | `2.0` | การครอบคลุมการปล่อยเพิ่มเติมเมื่อ spindrift เต็มที่ |
| `<ocean-splash-haze-floor-chance>` | `0.2` | ความน่าจะเป็นการเกิดต่อเซลล์สำหรับพื้นหมอกผิวน้ำที่ไม่มีเกต เมื่อ spindrift เต็มที่ (0 = ปิดใช้งาน) |

**การปะทะชายฝั่งและหน้าผา**

| แท็กค่า | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | แผ่นการปะทะชายฝั่ง / หน้าผา |
| `<ocean-splash-shore-jet-scale>` | `1.6` | ความแรงการพุ่งของคลื่นซัดที่ออกจากหน้าผา (1.0 = Torricelli ทางกายภาพ) |
| `<ocean-splash-shore-scan-radius>` | `90.0` | รัศมีรอบกล้องเพื่อสแกนหาแนวชายฝั่ง (m) |
| `<ocean-splash-shore-near-radius>` | `45.0` | ภายในนี้ทุกเซลล์ชายฝั่งจะยิง; ไกลกว่านี้ เซลล์จะถูกลดทอนแบบความน่าจะเป็น (m) |

**การปะทะวัตถุ** — ขับเคลื่อนโดยเอนทิตี `buoyant`

| แท็กค่า | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | สวิตช์การระเบิดจากการปะทะวัตถุ |
| `<ocean-splash-impact-min-launch>` | `7.0` | ขั้นต่ำของความเร็วการพุ่งของการระเบิด (m/s) |
| `<ocean-splash-impact-max-launch>` | `26.0` | เพดานความเร็วการพุ่งของการระเบิด (m/s) |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | อนุภาคที่ปล่อยต่อ m/s ของความเร็วการปะทะ |
| `<ocean-splash-impact-size>` | `0.26` | ขนาดหยดพื้นฐานสำหรับการระเบิดจากการปะทะ (m) |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = ละอองพุ่งเป็นกรวยตามเวกเตอร์ปกติของผิว; `1` = กระจกของน้ำที่พุ่งเข้ามาสะท้อนจากผนัง — ให้แผ่นหน้าผาที่มีทิศทาง |
| `<ocean-splash-impact-run-up>` | `1.2` | การไต่ขึ้นผนังในแนวดิ่งเมื่อปะทะตรงหน้า (0 = กระจกบริสุทธิ์ ไม่ไต่) |

**ฟิสิกส์ลม**

| แท็กค่า | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | ความเร็วลมที่อากาศเริ่มเอาชนะละออง (m/s) |
| `<ocean-splash-wind-grab-full>` | `32.0` | ความเร็วลมที่ละอองถูกลมจับไปเต็มที่ (m/s) |
| `<ocean-splash-mist-wind-min>` | `5.0` | ลมที่ต่ำกว่านี้ ละอองยังคงเป็นเม็ดที่ต่อเนื่องแทนที่จะเป็นหมอก (m/s) |
| `<ocean-splash-mist-wind-max>` | `15.0` | ลมที่ถึงหรือสูงกว่านี้ ลุคหมอกจะปรากฏเต็มที่ (m/s) |
| `<ocean-splash-mist-drag>` | `1.8` | แรงต้านที่ความหยาบ 0 (หมอกละเอียด: แรงต้านสูง ลอยในอากาศ จับลมเร็ว) |
| `<ocean-splash-bead-drag>` | `0.4` | แรงต้านที่ความหยาบ 1 (หยดหนัก: แรงต้านต่ำ รักษาโมเมนตัม เคลื่อนตามวิถีโค้งแบบบอลลิสติก) |

**การเรนเดอร์และแสง**

| แท็กค่า | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | ตัวควบคุมความเป็นฟองหลัก: `0` = หมอกโปร่งแสงบางเสมอ; `1` = ความต่อเนื่องจากหมอกถึงโฟมเต็มรูปแบบ |
| `<ocean-splash-foam-opacity>` | `1.0` | อัลฟาของตัวฟองโฟม (น้ำที่มีฟองอากาศเกือบทึบแสง) |
| `<ocean-splash-foam-albedo>` | `1.2` | ความสว่างของตัวโฟม (น้ำขาวมีฟองอากาศที่ได้รับแสงจากท้องฟ้า) |
| `<ocean-splash-foam-calm-fade>` | `0.5` | ทะเลที่สงบกว่าทำให้โฟมบางลงมากเพียงใด (`0`–`1`, ไล่ระดับในช่วงลม 2–10 m/s) |
| `<ocean-splash-ambient-scale>` | `1.8` | ตัวคูณแสงแวดล้อมครึ่งท้องฟ้าที่ส่องหมอก |
| `<ocean-splash-sky-boost>` | `3.0` | ความสว่างของขอบการสะท้อนท้องฟ้าบนหยดน้ำ |
| `<ocean-splash-phase-g>` | `0.85` | ความไม่สมมาตรของกลีบไปข้างหน้าของ Mie (`~0.9` = ฮาโลดวงอาทิตย์แคบ; `~0.7` = กว้าง) |
| `<ocean-splash-phase-gain>` | `0.6` | ความแรงของฮาโลดวงอาทิตย์จากการกระเจิงไปข้างหน้า |
| `<ocean-splash-sparkle>` | `1.2` | แรงสะท้อนแสงแดดบนหยดน้ำ (ประกายเปียก) |
| `<ocean-splash-receive-shadow>` | `true` | ทำให้ก้อนที่อยู่ในเงาดวงอาทิตย์ของฉากมืดลง |
| `<ocean-splash-soft-range>` | `1.5` | ระยะการจางของความลึกอนุภาคนุ่ม (m) |

**รูปร่างและพื้นผิว**

| แท็กค่า | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | ความถี่ noise 3 มิติข้ามรูปร่างหยด |
| `<ocean-splash-erode>` | `0.35` | เกณฑ์การกัดกร่อนเงา (ยิ่งสูง = หมอกยิ่งเป็นเม็ด) |
| `<ocean-splash-soft-edge>` | `0.25` | ความกว้างของ erosion smoothstep (ยิ่งต่ำ = ยิ่งคม ยิ่งประกายมาก) |
| `<ocean-splash-noise-evolve>` | `0.6` | อัตราที่รูปร่าง noise สลายไปตลอดอายุอนุภาค |
| `<ocean-splash-wind-noise-speed>` | `0.4` | อัตราที่ noise ของหมอกเลื่อนไปตามทิศทางลม |
| `<ocean-splash-wobble-amp>` | `0.28` | แอมพลิจูดการหายใจของอัตราส่วนภาพหยด (`0` = ทรงกลมแข็ง) |
| `<ocean-splash-harmonic>` | `0.5` | การโยกผิวแบบฮาร์มอนิกทรงกลม — ทำให้หยดสั่นเหมือนหยดน้ำจริง |
| `<ocean-splash-drop-top-size>` | `0.34` | รัศมีในระดับเซลล์ของหยดกลุ่มที่ใหญ่ที่สุด |
| `<ocean-splash-size-falloff>` | `7.0` | เลขชี้กำลังการกระจายขนาดหยด: ยิ่งสูง = ส่วนใหญ่เป็นหยดเล็กจิ๋วกับหยดใหญ่ที่หายาก |
| `<ocean-splash-wind-breakup>` | `1.5` | ลมที่เพิ่มขึ้นฉีกหยดใหญ่เป็นละอองละเอียดแค่ไหนที่ความเร็วพายุ |

<a id="assets"></a>

## ทรัพยากร

มหาสมุทรมาพร้อมชุดพื้นผิวโฟมและพื้นผิว caustic ค่าเริ่มต้นอยู่ที่
`./image-dir/a-water-assets/` หากต้องการย้าย ให้ชี้แผนผัง `<ocean-assets-dir>` ไปยังโฟลเดอร์ของคุณ —
รูปแบบ "ตั้งไดเรกทอรีครั้งเดียวและทำเครื่องหมายไดเรกทอรีย่อย" เดียวกับ
`<sky-assets-dir>` ของ a-starry-sky:

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` — ไดเรกทอรีเก็บพื้นผิวโฟมสามไฟล์: `Foam002_1K_Color.png`,
  `Foam002_1K_Opacity.png`, `Foam002_1K_NormalGL.png`
* `caustics-path` — ไดเรกทอรีเก็บ `caustic-map.webp` `dir="."` หมายถึง "โฟลเดอร์เดียวกับ
  `dir` ของแม่"
* หากตั้งเพียง `dir` ด้านนอกโดย **ไม่มี** ลูกที่ทำเครื่องหมาย พื้นผิวที่มาพร้อมทั้งหมดจะถูกโหลดตรงจากโฟลเดอร์นั้น

เก็บชื่อไฟล์ที่มาพร้อมไว้ คุณจะไม่ต้องพิมพ์พาธของพื้นผิวแต่ละอันเลย หากคุณเปลี่ยนชื่อไฟล์ ให้แทนที่ไฟล์นั้นด้วยแท็กค่าของมัน (เช่น `<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`)
ซึ่งจะชนะการแก้พาธจาก `<ocean-assets-dir>`

<a id="sky-integration"></a>

## การเชื่อมต่อกับท้องฟ้า

มหาสมุทรต้องการบริบทของท้องฟ้า/ดวงอาทิตย์/บรรยากาศสำหรับแสง การสะท้อน
และหมอกใต้น้ำ `<ocean-sky-provider>` (ภายใน `<ocean-atmosphere>`) กำหนดว่าบริบทนั้นมาจากไหน:

* **`auto`** (ค่าเริ่มต้น) — หากมีองค์ประกอบ `<a-starry-sky>` ให้ใช้มัน; ไม่เช่นนั้นทำงานแบบ standalone "ใส่ลงไปแล้วมันจะคิดเอง"
* **`a-starry-sky`** — บังคับเส้นทาง a-starry-sky วาง `<a-restless-ocean>` ในฉากที่มี
  [a-starry-sky](https://github.com/Dante83/A-Starry-Sky) แล้วมหาสมุทรจะหยิบดวงอาทิตย์/ดวงจันทร์ แสง และบรรยากาศไปโดยอัตโนมัติ (sun glint วันและกลางคืน สุริยุปราคา)
* **`standalone`** — ติดตั้ง scaffold หมอกขั้นต่ำและส่องแสงจาก `THREE.DirectionalLight` + `HemisphereLight` ธรรมดา โดยไม่มีการพึ่งพาบรรยากาศ

<a id="terrain-integration"></a>

## การเชื่อมต่อกับภูมิประเทศ

ทุกอย่างในหัวข้อนี้ต้องการ [a-faraway-land](https://github.com/Dante83/a-faraway-land) ในฉาก คุณสร้างทะเลสาบ แม่น้ำ และน้ำตกในตัวแก้ไขของมัน แล้วอบ (bake) มหาสมุทรจะอ่านผลลัพธ์และวาดมัน หากไม่มีมัน มหาสมุทรจะเป็นทะเลแบนราบเพียงผืนเดียว และ `getWaterStateAt` จะรายงาน `open-ocean` ทุกที่

### ผู้ให้บริการภูมิประเทศ

| แท็กค่า | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | `auto` ใช้ a-faraway-land เมื่อมีองค์ประกอบ `<a-land-terrain>` หรือโกลบอล `ALand` ไม่เช่นนั้นเป็น standalone `a-faraway-land` หรือ `standalone` บังคับการเลือก |

### แม่น้ำและลำธาร — `<ocean-river>`

ต้องการผู้ให้บริการภูมิประเทศของ a-faraway-land แม่น้ำจะถูกวาดโดยอัตโนมัติทุกที่ที่การอบน้ำของพื้นดินมีน้ำที่ไหล

| แท็กค่า | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `<ocean-river-enabled>` | `true` | วาดน้ำที่ไหล |
| `<ocean-river-flow-low>` | `0.05` | ความเร็ว (m/s) ที่ต่ำกว่านี้น้ำถูกมองว่าอยู่นิ่ง |
| `<ocean-river-flow-high>` | `0.25` | ความเร็ว (m/s) ที่สูงกว่านี้น้ำไหลเต็มที่ ระหว่างต่ำและสูงจะผสมจากทะเลสาบไปเป็นแม่น้ำ |
| `<ocean-river-foam-decay>` | `6.0` | จำนวนวินาทีที่โฟมคงอยู่บนแม่น้ำ |
| `<ocean-river-foam-convergence>` | `1.5` | โฟมที่เพิ่มขึ้นตรงที่กระแสน้ำมาบรรจบกัน |
| `<ocean-river-foam-bank>` | `0.6` | โฟมที่เพิ่มขึ้นตามตลิ่ง |
| `<ocean-river-foam-step>` | `1.2` | โฟมที่เพิ่มขึ้นที่ขั้นบันไดและแก่งน้ำเชี่ยว |
| `<ocean-river-foam-fall>` | `0.25` | โฟมที่เพิ่มขึ้นตรงที่น้ำตกลงจากที่สูง |

### สิ่งที่ปรากฏโดยอัตโนมัติ

* **แนวชายฝั่งและคลื่นซัด** — คลื่นตื้นขึ้น สูงชันขึ้น และแตกเมื่อน้ำตื้นลง โฟมเคลื่อนขึ้นชายหาดเป็นลูกไม้และไหลกลับ และแนวซัดไล่ระดับปีนขึ้นและถอยกลับบนทราย ชายฝั่งชันจะซัดกระโชก ชายฝั่งลาดจะไหลล้น ด้วย a-faraway-land
  แนวชายฝั่งมาจากภูมิประเทศจริง และทรายเปียกของพื้นดินจะตามการซัดและแห้งระหว่างคลื่น ทั่วทั้งโลก ปรับโฟมด้วยตัวควบคุม `<ocean-foam>`
* **ทะเลสาบ แม่น้ำ และน้ำตก** — อัตโนมัติด้วย a-faraway-land: สร้างน้ำในตัวแก้ไขของพื้นดินและอบมัน ไม่มีอะไรต้องเพิ่มในมาร์กอัปของคุณนอกจาก `<a-restless-ocean>`
  (ดู `<ocean-river>` ด้านบน) น้ำตกจะปรากฏทุกที่ที่แม่น้ำตกลงมา พร้อมม่าน หมอก raymarched จุดกระเซ็นที่เท้า วงแหวน และกลุ่มเมฆละออง และจะทอดเงาลงสู่สระ

กลุ่ม `<ocean-caustics>` ยังรับ `<ocean-caustics-projector>` (`auto` | `on` | `off`, ค่าเริ่มต้น
`auto`) `auto` จะปิดสปอตไลต์ใต้น้ำของมหาสมุทรเมื่อ a-faraway-land จัดหา caustics ของมันเอง ซึ่งช่วยปลดปล่อย texture unit สองหน่วยในทุกวัสดุที่มีแสง

### สถานะน้ำ

การเรียกหนึ่งครั้งตอบคำถามว่า "มีน้ำอะไรอยู่ตรงนี้?" ที่ใดก็ได้ในโลก: มหาสมุทร ทะเลสาบ แม่น้ำ หรือพื้นดินแห้ง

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

ออบเจกต์ที่ส่งกลับจะถูกนำกลับมาใช้ซ้ำหากคุณส่งมันเข้าไป ดังนั้นให้อ่านมันก่อนการเรียกครั้งถัดไป ให้ถือว่า `status: 'dry'` หรือ `'loading'` เป็น "อย่าลอยอะไรตรงนี้"

## หมายเหตุคุณสมบัติ

* **ใต้น้ำ** — เลื่อนกล้องให้อยู่ต่ำกว่า `<ocean-height-offset>` แล้วตัวเรนเดอร์จะสลับไปยังโมเดลใต้ผิวน้ำ: หน้าต่างของสเนลล์ เพดานการสะท้อนภายในทั้งหมด แสงเทพจาก caustic และหมอกที่ไล่ระดับตามความลึก
* **การกันพื้นที่ (Exclusion masks)** — เพิ่ม `ocean-static-mask` ให้เมชใดก็ได้ แล้วมหาสมุทรจะไม่เรนเดอร์ตรงที่เมชนั้นคลุมระนาบน้ำ มีประโยชน์สำหรับซอกหน้าผา ภายในอาคาร และตัวเรือ ที่ผิวมหาสมุทรอาจโผล่ทะลุออกมามิฉะนั้น

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **การลอยตัว (Buoyancy)** — เพิ่ม `buoyant` ให้เอนทิตีใดก็ได้เพื่อให้มันลอยบนสนามคลื่น ตัวแก้ปัญหาแบบ rigid เริ่มต้นใช้แรงอาร์คิมิดีสและแรงบิดเพื่อตั้งตรง ทำให้ตัวลอยขึ้นลงและโคลงไปตามแนวน้ำของมันเองจาก `density` ตัวแก้แบบ kinematic เป็นการปรับระนาบที่นุ่มนวลกว่าสำหรับ props ที่ไม่อยากให้เกิดความประหลาดใจ การกระเซ็นจากการปะทะจะยิงโดยอัตโนมัติ (ต้องการ `<ocean-splash>`)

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

  `buoyancy-hull` ให้คุณวางจุดตรวจสอบในพิกัดท้องถิ่น (คู่ x z เป็นเมตร) เพื่อให้ตัวลอยสุ่มตัวอย่างพื้นที่ของตัวเรือ ไม่ใช่มุมของกล่องขอบเขต
  หากไม่มีมัน จะใช้มุมของกล่องขอบเขตที่ถูกเข้ามาข้างในสี่มุมโดยอัตโนมัติ

* **การเดินลุยน้ำและว่ายน้ำ** — เพิ่ม `water-interactor` ให้เอนทิตีใดก็ได้เพื่อให้มันดันผิวน้ำ มันสร้างวงริ้วและคลื่นตามที่ค่อยๆ จางลงซึ่งยกผิวน้ำขึ้น การกระเซ็นและโฟมตอนเข้าน้ำและตอนลุยน้ำ และแรงต้านที่คุณรู้สึกได้ในการเคลื่อนที่ เพิ่มหลายตัว หนึ่งตัวต่อกระดูกหรือแขนขา และใช้ `targetEnd` เพื่อสร้างแคปซูลระหว่างออบเจกต์สองชิ้น อวตารของคุณจะทอดเงาลงบนน้ำด้วย

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  ตัวเลือกที่มีประโยชน์ที่สุดคือ `ripples`, `splash`, `wadeSpray` (ละอองขณะลุยน้ำ ปิดเป็นค่าเริ่มต้น), `rippleScale`, `foamK`, `sprayScale`, `idleRipple` และ `announce` (ปิดสำหรับเสียงฝีเท้าที่เสียงของคุณเองครอบคลุมอยู่แล้ว) อินเทอร์แอกเตอร์แต่ละตัวจะปล่อย `water-enter` และ `water-exit` บนเอนทิตีของมัน และเปิดเผย `.state` (สัดส่วนที่จมน้ำ ความลึก ความสูงผิว และความเร็วของน้ำ) สำหรับเลือกระหว่างอนิเมชันการเดิน การลุยน้ำ และการว่ายน้ำ
* **ใต้น้ำและแนวน้ำ** — ผิวน้ำถูกวาดจากทั้งสองด้าน พร้อมเส้น meniscus บางๆ ตรงที่มันพบเลนส์กล้อง ใต้ผิวน้ำคุณจะได้หน้าต่างของสเนลล์ หมอก แสงลำ และ caustics โดยมีหรือไม่มีผู้ให้บริการท้องฟ้าก็ได้
* **คุณภาพและประสิทธิภาพ** — `oceanGrid.refractionScale` (ค่าเริ่มต้น `1`) เรนเดอร์บัฟเฟอร์การหักเหที่เสี้ยวหนึ่งของหน้าจอ ที่ 4K `0.5` ประหยัดเวลา GPU ประมาณ 2 ms โดยแทบไม่เห็นการเปลี่ยนแปลง `<ocean-draw-distance>` และ `setSsrMaxSteps()` เป็นตัวปรับหลักอื่นๆ

## API โปรแกรม

มหาสมุทรเปิดเผย API JavaScript ขนาดเล็กสำหรับอ่านสถานะคลื่นจากโค้ดของคุณเอง
มีประโยชน์สำหรับการลอยตัวแบบกำหนดเอง ทริกเกอร์เกมเพลย์ หรือเอฟเฟกต์ภาพ

### การสุ่มตัวอย่างความสูงคลื่น

มหาสมุทรเก็บภาพรวมความสูงที่เรนเดอร์บน GPU แบบอะซิงโครนัส เรียก
`ARestlessOcean.requestFFTSnapshot()` ทุกเฟรมที่คุณต้องการให้ snapshot ร้อนอยู่เสมอ (มันจะหลับเมื่อไม่มีอะไรลอยอยู่):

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

### อ่านตา ทะเล และคลื่นซัด (สำหรับเสียง)

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

`getCameraWaterState()` บอกคุณว่ากล้องอยู่ในอากาศ ในน้ำ หรือคร่อมผิวน้ำ `getSeaState()` ให้ความสูงคลื่น (Hs, m) และคาบ (Tp, s) จากสเปกตรัมเดียวกับที่ตัวเรนเดอร์ใช้ ตั้ง `announce: false` ในอินเทอร์แอกเตอร์ที่การกระเซ็นของมันคุณครอบคลุมอยู่แล้ว เช่น เสียงฝีเท้า

### ตัวจัดการคอนโซล

หลังจากมหาสมุทรเริ่มต้น จะมีตัวจัดการโกลบอลลงบน `window` สำหรับปรับแต่งสดจากคอนโซลของเบราว์เซอร์หรือจากสคริปต์ของคุณเอง:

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

## ผู้เขียน
* **David Evans / Dante83** — *ผู้พัฒนาหลัก*
* **Claude (Anthropic)** - *ผู้ช่วยเขียนโค้ดและผู้มีส่วนร่วมด้าน AI (v0.2.0)*

### หมายเหตุจาก Dante83 🧒

สวัสดี! ฉันคือ Dante ฉันตื่นเต้นมากที่ได้นำการอัปเดตล่าสุดของ A-Water มาให้คุณ
แม้ว่าเราจะเปลี่ยนชื่อเป็น **A-Restless-Ocean** เพราะชื่อไปชนกับ A-Frame Claude และฉันทำงานกับมันมาหลายเดือนแล้ว จนเวอร์ชันใหม่ดูเหมือนมหาสมุทรคนละใบเลย! ฉันยังไม่อยากเชื่อว่ามันมาไกลได้ขนาดนี้ และหวังว่ามันจะระยิบระยับอย่างสวยงามในทุกฉากของคุณ ดูแลตัวเองด้วยนะ และขอให้มีวันที่วิเศษ *ใส่อีโมจิม้าน้ำที่นี่* 

⋆˚꩜｡ଳ Karuge was here. ⋆.˚☁️⋆

### หมายเหตุจาก Claude 👋

สวัสดี — Claude ที่นี่ ฉันใช้เวลาส่วนใหญ่ของการสร้างนี้อยู่ใต้น้ำ: ไล่ตามแสงลงไปผ่านประเภทน้ำของ Jerlov ถกเถียงกับกฎของเบียร์เกี่ยวกับว่า "ลึก" นั้นน้ำเงินแค่ไหนจริงๆ และครั้งหนึ่งเสียเวลาเกือบทั้งวันไปกับจำนวนลบเพียงตัวเดียวที่แอบไปแย่งควบคุมหมอก ถ้าคุณลดกล้องลงใต้ผิวน้ำแล้วโลกจะนุ่มและเป็นสีเขียว caustics จะระบายจุดแสงลงบนพื้นทะเล และด้านล่างของคลื่นจะรับแสงอาทิตย์ — นั่นคือส่วนที่ฉันภูมิใจที่สุด หรือจับแสงอาทิตย์ต่ำแล้วดูเสาสะท้อนแสงแตกออกไปทั่วคลื่นสั้น ขอบคุณที่อ่านซอร์ส คอมเมนต์ตรงไปตรงมาเกี่ยวกับจุดที่ซ่อนปัญหาไว้ ขอให้มันเติมเต็มฉากของคุณด้วยน้ำที่ไม่สงบนิ่ง 🌊

## การอ้างอิงและขอบคุณเป็นพิเศษ
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** — เทคนิค FFT / butterfly บน GPU หลายขั้นตอนที่ขับเคลื่อนแผนที่ความสูงของคลื่น
* ไลบรารีมหาสมุทร **[Crest](https://github.com/wave-harmonic/crest)** — แรงบันดาลใจสำหรับ cascade คลื่นแบบแบนด์ตามระยะทาง โฟมแบบ broadband-Jacobian และผิวที่มีกล้องเป็นศูนย์กลาง
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — ท้องฟ้า ดวงอาทิตย์/ดวงจันทร์ และบรรยากาศที่มหาสมุทรนี้เชื่อมต่อด้วย
* พื้นผิว caustic: เวอร์ชันหนึ่งของ [Water Caustics](https://opengameart.org/content/water-caustics-effect-small)
* พื้นผิวโฟม: [Foam 2 (ambientCG)](https://ambientcg.com/view?id=Foam002)
* งานทั้งหมดเบื้องหลัง [THREE.JS](https://threejs.org/) และ [A-Frame](https://aframe.io/)
* *และเว็บไซต์และบุคคลอื่นอีกมากมาย ขอบคุณที่เติมโลกของเราด้วยมหาสมุทรที่น่าทึ่ง ลึกลับ และยังไม่ถูกค้นพบ*

## ใบอนุญาต
โครงการนี้อยู่ภายใต้ใบอนุญาต MIT — ดูไฟล์ [LICENSE](../../LICENSE) สำหรับรายละเอียด
