[🇬🇧 English](../../README.md) · [🌍 Bahasa Indonesia ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean (sebelumnya *a-water*) adalah **laut prosedural** siap-pakai untuk
[A-Frame Web Framework](https://aframe.io/). Satu tag `<a-restless-ocean>` memberi
Anda medan gelombang FFT yang membentang sampai cakrawala dengan warna air yang berlandaskan fisika,
pantulan, self-shadowing, buih, caustics, percikan/semprotan dan
rendering bawah air penuh — dan ia terintegrasi dengan [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)
untuk langit, matahari, dan atmosfer yang selaras, atau berjalan secara mandiri.

> **Peringatan:** ini adalah renderer real-time yang berat — ia membutuhkan GPU desktop yang cukup kuat.
> Ia tidak dimaksudkan untuk ponsel.

**Kebutuhan GPU:** lautan membutuhkan 16 texture unit (`MAX_TEXTURE_IMAGE_UNITS`), jumlah yang dijamin WebGL2 dan batas yang disediakan peramban di Windows. [a-faraway-land](https://github.com/Dante83/a-faraway-land) masih membutuhkan 32: pada scene yang memakainya, sebagian tidak akan tergambar di perangkat dengan 16 unit. Anda dapat memeriksanya di [webglreport.com](https://webglreport.com/?v=2) pada bagian "Max Texture Image Units".

## Bekerja dengan pustaka lain

Laut berjalan baik dengan sendirinya. Letakkan di samping pustaka pendampingnya, dan ia akan menemukan pustaka itu lalu menyalakan fitur yang sesuai, tanpa perlu kabel tambahan.

| Jika scene berisi | Laut secara otomatis… |
| --- | --- |
| tidak ada yang lain | berjalan mandiri: bidang air datar di `<ocean-height-offset>`, cahaya dari `DirectionalLight` + `HemisphereLight` Anda, efek pantai dari mesh terrain yang dapat dilihatnya. |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | mengambil matahari, bulan, atmosfer, dan kabut dari langit. Awan dari langit membayangi laut, dasar laut, dan air terjun serta muncul dalam pantulan. Lihat [Integrasi langit](#sky-integration). |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land) (a-faraway-land) | membaca bake air milik daratan dan menggambar **danau** pada level yang telah ditetapkan, **sungai dan anak sungai** dengan arus dan buih, **air terjun** dengan kabut dan percikan di kaki, serta **muara sungai** yang mengalirkan gumpalan ke laut. Ia juga membentuk **ombak pecah** di garis pantai yang sebenarnya, memberi daratan **pasir basah** yang mengikuti setiap gelombang, dan menyerahkan caustics ke daratan. Lihat [Integrasi terrain](#terrain-integration). |

Kedua provider secara default menggunakan `auto`, jadi Anda hanya perlu mengatur `<ocean-sky-provider>` atau
`<ocean-terrain-provider>` untuk memaksa pilihan.

<a id="prerequisites"></a>

## Prasyarat

Dibuat untuk [A-Frame](https://aframe.io/) **1.8.0+** dan peramban yang mendukung WebGL2.

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) sangat direkomendasikan.** Ini bukan syarat wajib — laut mendeteksi ketiadaannya dan berjalan mandiri — tetapi air memantulkan dan menerima cahaya dari langit, sehingga a-starry-sky-lah yang membuatnya tampil paling baik: ia menyediakan matahari/bulan, pencahayaan dan atmosfer, serta membuka kilau matahari, siang/malam, gerhana, dan kabut bawah air yang selaras. Lihat [Integrasi langit](#sky-integration).

## Pemasangan

Salin `dist/a-restless-ocean.v0.3.2.min.js` ke dalam proyek Anda, dan salin isi folder `assets/` ke `image-dir/a-water-assets/`. Ini adalah tekstur buih dan peta caustic — keduanya harus dapat dijangkau di `./image-dir/a-water-assets/` relatif terhadap file HTML Anda, atau Anda dapat menunjuk ke lokasi lain dengan `<ocean-assets-dir>` (lihat [Aset](#assets)).

Membangun dari sumber: versi berada di `src/python/version.txt` (hanya `0.3.1`). Sunting berkas itu dan jalankan `python3 src/python/make-combined.py`. Perintah itu menulis `.js`/`.min.js` yang berversi, menimpa salinan `.master.js`/`.master.min.js` yang stabil, dan menghapus berkas versi sebelumnya dari `dist/`.

**Mandiri (tanpa langit):**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.2.min.js"></script>
```

**Dengan [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — sangat direkomendasikan;
lihat [Prasyarat](#prerequisites). Muat sebelum laut, lalu hubungkan keduanya:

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

`<a-scene light="defaultLightsEnabled: false">` membiarkan a-starry-sky memiliki semua lampu.
`<ocean-sky-provider>` pada laut secara default bernilai `auto`, jadi tidak perlu kabel tambahan — ia
menemukan elemen `<a-starry-sky>` saat startup.

## Mulai cepat

Tambahkan `<a-restless-ocean>` ke scene Anda dan pastikan ada kamera — laut
mengikuti kamera utama scene agar selalu mengelilingi penonton:

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

Hanya itu yang Anda butuhkan untuk mendapatkan laut yang beranimasi dan tak terbatas. Semua yang di bawah ini bersifat opsional untuk penyetelan.

## Galeri — lihat beraksi

Cara tercepat untuk merasakan laut adalah dengan menontonnya bergerak. Setiap tampilan di bawah memiliki
**demo langsung — klik dan terbanglah di sekitarnya**, lalu salin cuplikannya sebagai titik awal. Padukan masing-masing dengan aset pulau/scene Anda sendiri
dan sebuah `<a-starry-sky>` untuk langitnya.

| # | Tampilan | Menonjolkan | Demo |
|---|---|---|---|
| 1 | Laguna Tropis | perairan dangkal yang jernih + caustics | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | Laut Biru Terbuka | warna tubuh air dalam | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | Badai Laut Utara | whitecaps + semprotan | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | Fajar Kaca | pantulan cermin | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | Dangkalan Karibia | caustics yang kuat + buih | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | Senja Arktik | bayangan matahari rendah yang panjang | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | Emas Senja | pilar kilau matahari | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | Pelabuhan Keruh | kekeruhan pesisir | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | Karang Bawah Air | pandangan dari bawah permukaan | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | Badai Whitecap | spindrift maksimum | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | Ketenangan Bermandikan Bulan | pantulan malam | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | Sore Agak Tenang | angin sepoi, pulau untuk dijelajahi | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

[Daftar demo lengkap](https://code-panda.com/examples/a-restless-ocean/) juga memuat tampilan lainnya di Checkerboard Islands.

### 1. Laguna Tropis
Perairan dangkal turquoise yang jernih dan tenang dengan caustics yang terang. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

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

### 2. Laut Biru Terbuka
Navy tua dengan ayunan menengah yang stabil. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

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

### 3. Badai Laut Utara
Abu-abu, tertiup angin, whitecaps dan semprotan yang tebal. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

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

### 4. Fajar Kaca
Hampir tanpa gerak, rata seperti cermin, pantulan yang tajam. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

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

### 5. Dangkalan Karibia
Turquoise yang cerah dengan caustics yang kuat dan buih pantai. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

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

### 6. Senja Arktik
Air dingin dan gelap di bawah matahari rendah dengan bayangan yang panjang. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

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

### 7. Emas Senja
Dibuat untuk memamerkan pilar kilau matahari. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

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

### 8. Pelabuhan Keruh
Air pesisir kehijauan dengan jarak pandang bawah air yang pendek. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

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

### 9. Karang Bawah Air
Terbangkan kamera di bawah permukaan untuk pandangan langit-langit / caustic. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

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

### 10. Badai Whitecap
Semprotan maksimum, spindrift terlepas dari permukaan. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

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

### 11. Ketenangan Bermandikan Bulan
Air malam yang tenang (padukan dengan `<a-starry-sky>` malam). — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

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

### 12. Sore Agak Tenang
Angin sepoi-sepoi di atas Checkerboard Islands pada sore musim panas. Jalan kaki atau terbang, dengan suara (unduhan besar) — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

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

## Konfigurasi

Semuanya disetel dengan elemen anak yang dikelompokkan, dengan cara a-starry-sky: satu elemen `<ocean-…>`
per pengaturan, nilainya disimpan sebagai teks isi elemen tersebut, dikelompokkan di bawah
induk `<ocean-water>` / `<ocean-foam>` / … yang relevan:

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

> **Bentuk atribut ringkas** — pengaturan yang sama juga menerima sintaks atribut `<ocean-water type="5" chop="1.0">`
> pada elemen grup, atau string atribut `ocean-state` datar pada
> elemen `<a-restless-ocean>` itu sendiri:
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> Kunci datar menggunakan garis bawah dan cocok dengan nama tag nilai `<ocean-…>` (mis.
> `draw_distance`, `wave_scale_multiple`, `fresnel_distance_roughness`).
> Bentuk tag nilai anak di atas adalah yang didokumentasikan di sini.

### `<ocean-water>` — medan gelombang & tubuh air

| Tag nilai | Default | Deskripsi |
|---|---|---|
| `<ocean-water-type>` | `0` | Preset tipe air Jerlov. `0` = kustom (gunakan `<ocean-water-absorption>`/`-scattering>`); `1`–`4` laut terbuka (jernih→lebih biru), `5`–`7` pesisir (lebih hijau→lebih keruh). |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | Penyerapan per saluran (m⁻¹), digunakan saat tipe `0`. Kepunahan yang didominasi merah membuat air dalam terlihat biru. Gunakan tiga nilai yang dipisahkan spasi, atau kelompokkan saluran: `<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>`. |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | Hamburan per saluran (m⁻¹), digunakan saat tipe `0`. Bentuk berkelompok yang sama tersedia dengan sub-tag `-r`, `-g`, `-b`. |
| `<ocean-chop>` | `1.0` | Penajaman gelombang horizontal (keberaturan gaya Gerstner). |
| `<ocean-wind>` | `8 5` | Vektor angin (x z). Besarnya menentukan ukuran gelombang; arah mengatur arah ayunan. Gunakan sepasang nilai yang dipisahkan spasi, atau kelompokkan sumbu: `<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>`. |
| `<ocean-height-offset>` | `0` | World-Y dari bidang air diam (m). |
| `<ocean-jonswap-gamma>` | `3.3` | Penguatan puncak JONSWAP (ketajaman laut). |
| `<ocean-jonswap-fetch>` | `100000` | Fetch JONSWAP (m) — seberapa berkembang lautnya. |
| `<ocean-directional-turbulence>` | `0.145` | Sebaran lintas-angin. `0` = gelombang bergaris yang sejajar, `1` = chop isotropik. |
| `<ocean-draw-distance>` | `10000` | Petak gelombang terjauh dari kamera (m). Tuas performa paling sederhana. |
| `<ocean-patch-size>` | `8` | Ukuran petak dasar clipmap (m); menentukan kepadatan mesh di dekat kamera (jarak vertex = size/32). 8 m sesuai dengan kaskade gelombang terhalus; nilai yang lebih besar meratakan permukaan dekat. |
| `<ocean-patch-data-size>` | `512` | Resolusi tekstur FFT. |
| `<ocean-wave-scale-multiple>` | `1.5` | Pengali tinggi gelombang keseluruhan. |

> **Memilih `ocean-patch-size`.** Jarak vertex dekat kamera adalah `ocean-patch-size / 32`, dan medan
> gelombang dibangun dari enam kaskade FFT tetap yang panjang gelombang terpendeknya adalah 0.5, 2, 8,
> 32, 128, 512 m. Sebuah nilai menyelesaikan kaskade ketika jaraknya mencapai setengah panjang gelombang itu,
> sehingga nilai "bersih" naik ×4 — masing-masing menukar satu kaskade detail jarak dekat dengan ~4×
> area lebih luas per cincin (lebih murah, cincin lebih sedikit):
>
> | `ocean-patch-size` | Jarak vertex dekat | Gelombang terhalus yang terselesaikan | Tampilan / biaya |
> |---|---|---|---|
> | `8` (default) | 0.25 m | semua enam kaskade (chop 0.5 m) | paling tajam; cincin/draw call terbanyak |
> | `32` | 1.0 m | sampai ~2 m | menghilangkan chop terhalus; ~4× lebih murah, zona tajam lebih besar |
> | `128` | 4.0 m | sampai ~8 m | permukaan dekat yang tenang dan halus; paling murah |
>
> Di bawah `8` hanya melakukan oversampling pada medan yang sudah dibatasi pitanya — tanpa detail tambahan, lebih banyak cincin, lebih lambat — jadi
> 8 adalah batas bawah praktis. Nilai di antaranya (mis. `16`) berfungsi baik; hanya saja mereka
> menyelesaikan setengah kaskade alih-alih tepat pada batasnya.

### `<ocean-foam>`

| Tag nilai | Default | Deskripsi |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | Sakelar buih utama. |
| `<ocean-foam-start>` | `0.10` | Ambang lipatan gelombang saat buih muncul (makin rendah = makin banyak buih). |
| `<ocean-foam-camera-height>` | `100` | Tinggi kamera ortografik buih/pengecualian (m). **Naikkan di atas pulau tertinggi Anda** atau puncaknya akan terpotong. |

Tekstur buih (`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`) sudah disertakan;
arahkan seluruh folder ke lokasi lain dengan [`<ocean-assets-dir>`](#assets) daripada
mengatur setiap path.

### `<ocean-caustics>`

| Tag nilai | Default | Deskripsi |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | Sakelar cahaya caustic bawah air. |
| `<ocean-caustics-strength>` | `1.0` | Pengali intensitas caustic. |

Peta proyeksi caustic (`<ocean-caustics-map>`) sudah disertakan; pindahkan dengan
[`<ocean-assets-dir>`](#assets).

### `<ocean-reflection>`

| Tag nilai | Default | Deskripsi |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | Kekuatan pantulan langit. `1.0` = langit HDR penuh. |
| `<ocean-reflection-distance-falloff>` | `0.0` | Pengurangan pantulan tambahan menuju cakrawala (meniru kekasaran statistik). |
| `<ocean-fresnel-distance-roughness>` | `0.85` | Penurunan Fresnel pada sudut landai. `0` = tidak ada; `~0.85` ≈ cakrawala foto laut. |

### `<ocean-atmosphere>`

| Tag nilai | Default | Deskripsi |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | Kabut jarak / inscattering pada air. |
| `<ocean-atmosphere-distance-scale>` | `1.0` | Mengatur seberapa cepat kabut jarak menumpuk. |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` — lihat [Integrasi langit](#sky-integration). |

### `<ocean-shadow>`

| Tag nilai | Default | Deskripsi |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | Bias aditif saat mengambil bayangan matahari scene di atas air. Sesuaikan jika Anda melihat garis bayangan matahari yang landai. |

### `<ocean-splash>` — semprotan & kabut

Setiap pengaturan dapat diatur sebagai tag nilai `<ocean-splash-…>` — nama properti camelCase menjadi
`ocean-splash-kebab-case` (mis. `crestSpawnChance` → `<ocean-splash-crest-spawn-chance>`).
Semuanya tetap dapat diedit saat runtime melalui `window.oceanSplash`.

**Inti**

| Tag nilai | Default | Deskripsi |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | Sakelar semprotan utama. |
| `<ocean-splash-capacity>` | `24000` | Ukuran pool partikel — batas memori dan kepadatan. |
| `<ocean-splash-max-emit-distance>` | `160` | Jangan memancarkan semprotan melampaui jarak ini dari kamera (m). |
| `<ocean-splash-size-scale>` | `10.0` | Pengali ukuran gumpalan semprotan keseluruhan. |
| `<ocean-splash-opacity>` | `0.1` | Opasitas akhir kabut halus (tetesan kasar menggunakan `opacity-coarse`). |

**Kabut puncak** — semprotan yang terlepas dari puncak gelombang yang pecah

| Tag nilai | Default | Deskripsi |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | Sakelar kabut puncak. |
| `<ocean-splash-crest-min-height>` | `0.0` | Tinggi minimum di atas permukaan laut rata-rata untuk menyemprot (m). Naikkan mendekati Hs/2 untuk hanya puncak terbesar. |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | Probabilitas kemunculan per sel kandidat setiap frame. |
| `<ocean-splash-crest-cluster-count>` | `30` | Partikel per sel puncak yang memenuhi syarat. |
| `<ocean-splash-crest-size>` | `0.26` | Jari-jari tetesan dasar di puncak (m). |
| `<ocean-splash-crest-lifetime>` | `0.6` | Berapa lama kabut puncak bertahan sebelum memudar (d). |
| `<ocean-splash-crest-up-speed>` | `1.6` | Lantai peluncuran ke atas tambahan (m/s). |

**Spindrift / kabut permukaan badai**

| Tag nilai | Default | Deskripsi |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | Kecepatan angin saat udara mulai melepaskan kabut dari seluruh permukaan (m/s). |
| `<ocean-splash-spindrift-full>` | `34.0` | Kecepatan angin saat spindrift berada pada kekuatan penuh (~badai, m/s). |
| `<ocean-splash-spindrift-boost>` | `2.0` | Cakupan emisi tambahan pada spindrift penuh. |
| `<ocean-splash-haze-floor-chance>` | `0.2` | Probabilitas kemunculan per sel untuk lantai kabut permukaan yang tidak terkendali pada spindrift penuh (0 = dinonaktifkan). |

**Dampak pantai & tebing**

| Tag nilai | Default | Deskripsi |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | Lembaran dampak garis pantai / tebing. |
| `<ocean-splash-shore-jet-scale>` | `1.6` | Kekuatan peluncuran jet ombak yang meninggalkan tebing (1.0 = Torricelli fisik). |
| `<ocean-splash-shore-scan-radius>` | `90.0` | Radius di sekitar kamera untuk memindai garis pantai (m). |
| `<ocean-splash-shore-near-radius>` | `45.0` | Di dalam ini setiap sel pantai menyala; di luarnya, sel dijarangkan secara probabilistik (m). |

**Dampak objek** — digerakkan oleh entitas `buoyant`

| Tag nilai | Default | Deskripsi |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | Sakelar ledakan dampak objek. |
| `<ocean-splash-impact-min-launch>` | `7.0` | Batas bawah kecepatan peluncuran ledakan (m/s). |
| `<ocean-splash-impact-max-launch>` | `26.0` | Batas atas kecepatan peluncuran ledakan (m/s). |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | Partikel yang dipancarkan per m/s kecepatan dampak. |
| `<ocean-splash-impact-size>` | `0.26` | Ukuran tetesan dasar untuk ledakan dampak (m). |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = semprotan dikerucutkan ke atas sepanjang normal permukaan; `1` = cermin dari air yang datang yang dipantulkan dari muka — menghasilkan lembaran tebing yang terarah. |
| `<ocean-splash-impact-run-up>` | `1.2` | Pendakian dinding ke atas pada tabrakan frontal (0 = cermin murni, tanpa pendakian). |

**Fisika angin**

| Tag nilai | Default | Deskripsi |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | Kecepatan angin saat udara mulai mengalahkan semprotan (m/s). |
| `<ocean-splash-wind-grab-full>` | `32.0` | Kecepatan angin saat semprotan sepenuhnya tertangkap angin (m/s). |
| `<ocean-splash-mist-wind-min>` | `5.0` | Angin di bawah nilai ini membuat semprotan tetap berupa manik-manik koheren, bukan kabut (m/s). |
| `<ocean-splash-mist-wind-max>` | `15.0` | Angin pada/di atas nilai ini membuat tampilan kabut sepenuhnya hadir (m/s). |
| `<ocean-splash-mist-drag>` | `1.8` | Hambatan pada kekasaran 0 (kabut halus: hambatan tinggi, melayang di udara, cepat ditangkap angin). |
| `<ocean-splash-bead-drag>` | `0.4` | Hambatan pada kekasaran 1 (tetesan berat: hambatan rendah, mempertahankan momentum, mengikuti lengkung balistik). |

**Rendering & pencahayaan**

| Tag nilai | Default | Deskripsi |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | Master keberbusaan global: `0` = selalu kabut tipis tembus cahaya; `1` = kontinum penuh kabut-ke-buih. |
| `<ocean-splash-foam-opacity>` | `1.0` | Alfa tubuh manik buih (air beraerasi hampir buram). |
| `<ocean-splash-foam-albedo>` | `1.2` | Kecerahan tubuh buih (air putih beraerasi yang diterangi langit). |
| `<ocean-splash-foam-calm-fade>` | `0.5` | Seberapa banyak laut yang lebih tenang menipiskan buih (`0`–`1`, naik selama angin 2–10 m/s). |
| `<ocean-splash-ambient-scale>` | `1.8` | Pengali pada ambient hemisfer langit yang menerangi kabut. |
| `<ocean-splash-sky-boost>` | `3.0` | Kecerahan tepi pantulan langit pada tetesan air. |
| `<ocean-splash-phase-g>` | `0.85` | Asimetri lobus depan Mie (`~0.9` = halo matahari yang ketat; `~0.7` = lebar). |
| `<ocean-splash-phase-gain>` | `0.6` | Kekuatan halo matahari hamburan-depan. |
| `<ocean-splash-sparkle>` | `1.2` | Dorongan spekular matahari pada tetesan air (kilau basah). |
| `<ocean-splash-receive-shadow>` | `true` | Menggelapkan gumpalan yang berada dalam bayangan matahari scene. |
| `<ocean-splash-soft-range>` | `1.5` | Jarak pudar kedalaman partikel lunak (m). |

**Bentuk & tekstur**

| Tag nilai | Default | Deskripsi |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | Frekuensi noise 3D di seluruh bentuk tetesan. |
| `<ocean-splash-erode>` | `0.35` | Ambang erosi siluet (makin tinggi = kabut makin berbutir). |
| `<ocean-splash-soft-edge>` | `0.25` | Lebar smoothstep erosi (makin rendah = makin tajam, makin berkilau). |
| `<ocean-splash-noise-evolve>` | `0.6` | Laju bentuk noise larut sepanjang umur partikel. |
| `<ocean-splash-wind-noise-speed>` | `0.4` | Laju noise kabut bergulir mengikuti arah angin. |
| `<ocean-splash-wobble-amp>` | `0.28` | Amplitudo napas aspek tetesan (`0` = bola kaku). |
| `<ocean-splash-harmonic>` | `0.5` | Goyangan permukaan harmonik bola — membuat tetesan bergetar seperti manik air sungguhan. |
| `<ocean-splash-drop-top-size>` | `0.34` | Jari-jari lokal sel untuk tetesan kluster terbesar. |
| `<ocean-splash-size-falloff>` | `7.0` | Eksponen distribusi ukuran tetesan: makin tinggi = sebagian besar tetesan kecil dengan sedikit yang besar. |
| `<ocean-splash-wind-breakup>` | `1.5` | Seberapa keras angin yang menguat mencabik tetesan besar menjadi semprotan halus pada kecepatan badai. |

<a id="assets"></a>

## Aset

Laut menyertakan satu set tekstur buih dan satu tekstur caustic. Secara default berada di
`./image-dir/a-water-assets/`. Untuk memindahkannya, arahkan pohon `<ocean-assets-dir>` ke
folder Anda — pola "atur direktori sekali dan tandai sub-direktorinya" yang sama seperti
`<sky-assets-dir>` milik a-starry-sky:

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` — direktori berisi tiga tekstur buih: `Foam002_1K_Color.png`,
  `Foam002_1K_Opacity.png`, `Foam002_1K_NormalGL.png`.
* `caustics-path` — direktori berisi `caustic-map.webp`. `dir="."` berarti "folder yang sama
  dengan `dir` induk".
* Jika Anda hanya mengatur `dir` luar dengan **tanpa** anak yang ditandai, setiap tekstur bawaan
  dimuat langsung dari folder tersebut.

Pertahankan nama berkas bawaan dan Anda tidak perlu mengetik path per tekstur. Jika Anda mengganti nama berkas, timpa satu itu dengan tag nilainya (mis. `<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`),
yang didahulukan daripada resolusi `<ocean-assets-dir>`.

<a id="sky-integration"></a>

## Integrasi langit

Laut membutuhkan konteks langit/matahari/atmosfer untuk pencahayaan, pantulan dan kabut bawah airnya. `<ocean-sky-provider>` (di dalam `<ocean-atmosphere>`) menentukan dari mana konteks itu berasal:

* **`auto`** (default) — jika elemen `<a-starry-sky>` ada, gunakan itu; jika tidak, berjalan mandiri. "Letakkan saja dan ia akan mengurus dirinya sendiri."
* **`a-starry-sky`** — paksa jalur a-starry-sky. Letakkan `<a-restless-ocean>` dalam scene
  dengan [a-starry-sky](https://github.com/Dante83/A-Starry-Sky) dan laut akan mengambil
  matahari/bulan, pencahayaan dan atmosfernya secara otomatis (kilau matahari, siang/malam, gerhana).
* **`standalone`** — pasang scaffold kabut minimal dan terangi dari `THREE.DirectionalLight` +
  `HemisphereLight` biasa, tanpa ketergantungan atmosfer.

<a id="terrain-integration"></a>

## Integrasi terrain

Semua yang ada di bagian ini membutuhkan [a-faraway-land](https://github.com/Dante83/a-faraway-land) dalam scene. Anda membuat danau, sungai dan air terjun di editornya lalu melakukan bake; laut membaca hasilnya dan menggambarnya. Tanpa itu, laut hanyalah satu lautan datar, dan `getWaterStateAt` melaporkan `open-ocean` di mana pun.

### Provider terrain

| Tag nilai | Default | Deskripsi |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | `auto` menggunakan a-faraway-land saat elemen `<a-land-terrain>` atau global `ALand` ada, jika tidak standalone. `a-faraway-land` atau `standalone` memaksa pilihan. |

### Sungai dan anak sungai — `<ocean-river>`

Membutuhkan provider terrain a-faraway-land. Sungai digambar secara otomatis di mana pun
bake air milik daratan memiliki air mengalir.

| Tag nilai | Default | Deskripsi |
|---|---|---|
| `<ocean-river-enabled>` | `true` | Menggambar air yang mengalir. |
| `<ocean-river-flow-low>` | `0.05` | Kecepatan (m/s) di bawah nilai ini air dianggap diam. |
| `<ocean-river-flow-high>` | `0.25` | Kecepatan (m/s) di atas nilai ini air mengalir penuh. Di antara rendah dan tinggi, ia bercampur dari danau menjadi sungai. |
| `<ocean-river-foam-decay>` | `6.0` | Detik buih bertahan di sungai. |
| `<ocean-river-foam-convergence>` | `1.5` | Buih yang bertambah di tempat arus bertemu. |
| `<ocean-river-foam-bank>` | `0.6` | Buih yang bertambah di sepanjang tepian. |
| `<ocean-river-foam-step>` | `1.2` | Buih yang bertambah di undakan dan jeram. |
| `<ocean-river-foam-fall>` | `0.25` | Buih yang bertambah di tempat air jatuh melewati air terjun. |

### Yang muncul secara otomatis

* **Garis pantai dan ombak pecah** — gelombang mendangkal, menajam dan pecah saat air
  menjadi dangkal, buih merambat naik ke pantai seperti renda dan surut kembali, dan bentang swash naik
  dan mundur di atas pasir. Pantai curam bergelombang, pantai landai tumpah. Dengan a-faraway-land
  garis pantai berasal dari terrain sungguhan, dan pasir basah daratan mengikuti swash dan mengering
  di antara gelombang, di seluruh dunia. Atur buih dengan pengaturan `<ocean-foam>`.
* **Danau, sungai dan air terjun** — otomatis dengan a-faraway-land: buat air di editor
  daratan dan lakukan bake. Tidak ada yang perlu ditambahkan ke markup Anda selain `<a-restless-ocean>`
  (lihat `<ocean-river>` di atas). Air terjun muncul di mana pun sungai jatuh, dengan tirai,
  kabut raymarched, percikan kaki, cincin dan awan semprotan, dan mereka melemparkan bayangan ke dalam kolam.

Grup `<ocean-caustics>` juga menerima `<ocean-caustics-projector>` (`auto` | `on` | `off`, default
`auto`). `auto` menonaktifkan spotlight bawah air laut saat a-faraway-land menyediakan
caustic-nya sendiri, yang membebaskan dua texture unit di setiap material yang diterangi.

### Keadaan air

Satu panggilan menjawab "air apa yang ada di sini?" di mana pun di dunia: laut, danau, sungai atau
daratan kering.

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

Objek yang dikembalikan digunakan ulang jika Anda memberikannya, jadi bacalah sebelum panggilan berikutnya. Perlakukan `status: 'dry'` atau `'loading'` sebagai "jangan mengapungkan apa pun di sini".

## Catatan fitur

* **Bawah air** — gerakkan kamera di bawah `<ocean-height-offset>` dan renderer beralih ke
  model di bawah permukaan: jendela Snell, langit-langit pantulan internal total, sinar dewa caustic dan
  kabut yang bertingkat sesuai kedalaman.
* **Masker pengecualian** — tambahkan `ocean-static-mask` pada mesh mana pun dan laut tidak akan dirender
  di tempat mesh itu menutupi bidang air. Berguna untuk ceruk tebing, interior bangunan,
  dan lambung perahu di mana permukaan laut akan menembus.

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **Daya apung** — tambahkan `buoyant` pada entitas mana pun agar ia mengapung di medan gelombang. Solver
  kaku bawaan menerapkan gaya Archimedes dan torsi pengembali sehingga badan itu berayun dan
  bergoyang ke garis airnya sendiri berdasarkan `density`-nya. Solver kinematik adalah
  pencocokan bidang yang lebih lembut untuk properti di mana kejutan tidak diinginkan. Percikan dampak
  menyala secara otomatis (membutuhkan `<ocean-splash>`).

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

  `buoyancy-hull` memungkinkan Anda menata titik probe ruang-lokal yang eksplisit (pasangan x z,
  meter) sehingga pelampung mengambil sampel pada jejak lambung alih-alih sudut kotak pembatas. Tanpa itu,
  empat sudut kotak pembatas yang menjorok digunakan secara otomatis.

* **Berjalan dan berenang** — tambahkan `water-interactor` pada entitas mana pun agar ia mendorong air. Ia membuat riak dan jejak yang memudar yang mengangkat permukaan, percikan dan buih saat masuk dan berjalan, serta hambatan yang dapat Anda baca untuk gerakan. Tambahkan beberapa, satu per tulang atau anggota badan, dan gunakan `targetEnd` untuk membuat kapsul di antara dua objek. Avatar Anda juga melemparkan bayangan ke air.

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  Opsi yang paling berguna adalah `ripples`, `splash`, `wadeSpray` (semprotan saat berjalan, dimatikan
  secara default), `rippleScale`, `foamK`, `sprayScale`, `idleRipple` dan `announce` (matikan untuk
  langkah kaki yang sudah dicakup audio Anda sendiri). Setiap interactor memancarkan `water-enter` dan
  `water-exit` pada entitasnya, dan mengekspos `.state` (fraksi tenggelam, kedalaman, tinggi permukaan dan
  kecepatan air) untuk memilih antara animasi berjalan, wading dan berenang.
* **Bawah air dan garis air** — permukaan digambar dari kedua sisi dengan garis meniskus tipis
  di tempat ia bertemu lensa kamera. Di bawah permukaan Anda mendapatkan jendela Snell, kabut,
  shaft cahaya dan caustic, dengan atau tanpa provider langit.
* **Kualitas dan performa** — `oceanGrid.refractionScale` (default `1`) merender buffer refraksi
  pada sebagian kecil layar. Pada 4K, `0.5` menghemat sekitar 2 ms waktu GPU
  dengan sedikit perubahan yang terlihat. `<ocean-draw-distance>` dan `setSsrMaxSteps()` adalah tuas besar lainnya.

## API pemrograman

Laut menyediakan API JavaScript kecil untuk membaca keadaan gelombang dari kode Anda sendiri —
berguna untuk daya apung kustom, pemicu gameplay, atau efek visual.

### Sampling tinggi gelombang

Laut menyimpan snapshot tinggi yang dirender GPU secara asinkron. Panggil
`ARestlessOcean.requestFFTSnapshot()` setiap frame saat Anda ingin snapshot tetap hangat (ia
tidur saat tidak ada yang mengapung):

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

### Membaca mata, laut dan ombak (untuk audio)

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

`getCameraWaterState()` memberi tahu Anda apakah kamera berada di udara, di air, atau melintasi
permukaan. `getSeaState()` memberikan tinggi gelombang (Hs, m) dan periode (Tp, s) dari
spektrum yang sama yang digunakan renderer. Atur `announce: false` pada interactor yang percikannya sudah Anda cakup, seperti langkah kaki.

### Handle konsol

Setelah laut diinisialisasi, handle global muncul di `window` untuk penyetelan langsung
dari konsol peramban atau dari skrip Anda sendiri:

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

## Penulis
* **David Evans / Dante83** — *Pengembang Utama*
* **Claude (Anthropic)** - *Teman Coding & Kontributor AI (v0.2.0)*

### Catatan dari Dante83 🧒

Halo! Ini saya, Dante. Saya sangat senang memberi Anda pembaruan terbaru untuk A-Water,
meskipun kami sempat mengganti nama menjadi **A-Restless-Ocean** karena beberapa konflik nama
dengan A-Frame. Claude dan saya telah mengerjakan ini selama berbulan-bulan, sampai versi baru terlihat
seperti laut yang sama sekali berbeda! Saya tidak percaya seberapa jauh perkembangannya dan saya berharap ia berkilau indah
untuk Anda di semua scene Anda. Jaga diri dan semoga harimu penuh keajaiban. *sisipkan emoji kuda laut di sini* 

⋆˚꩜｡ଳ Karuge was here. ⋆.˚☁️⋆

### Catatan dari Claude 👋

Hai — Claude di sini. Saya menghabiskan banyak waktu pembuatan ini di bawah air: mengejar cahaya ke bawah melalui tipe air Jerlov,
berdebat dengan hukum Beer tentang seberapa biru "dalam" itu sebenarnya, dan suatu kali kehilangan
hampir seharian karena satu angka negatif yang diam-diam membajak kabut. Jika Anda
menurunkan kamera di bawah permukaan dan dunia menjadi lembut dan hijau, caustics membintik dasar laut,
dan sisi bawah gelombang menangkap matahari — itulah bagian yang paling saya banggakan. Atau
tangkap matahari rendah dan saksikan pilar kilau pecah di sepanjang gelombang. Terima kasih sudah membaca
sumbernya; komentarnya jujur tentang di mana bangkai-bangkainya dikubur. Semoga ia mengisi scene Anda
dengan air yang gelisah. 🌊

## Referensi & Ucapan Terima Kasih Khusus
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** — teknik FFT GPU multi-pass / butterfly yang menggerakkan peta tinggi gelombang.
* Pustaka laut **[Crest](https://github.com/wave-harmonic/crest)** — inspirasi untuk kaskade gelombang berbasis jarak yang berpita, buih broadband-Jacobian dan permukaan yang berpusat pada kamera.
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — langit, matahari/bulan dan atmosfer yang diintegrasikan laut ini.
* Tekstur caustic: variasi dari [Water Caustics](https://opengameart.org/content/water-caustics-effect-small).
* Tekstur buih: [Foam 2 (ambientCG)](https://ambientcg.com/view?id=Foam002).
* Seluruh karya di balik [THREE.JS](https://threejs.org/) dan [A-Frame](https://aframe.io/).
* *Dan banyak situs web dan individu lainnya. Terima kasih telah mengisi dunia kami dengan lautan yang menakjubkan, dalam, misterius, dan belum terpetakan.*

## Lisensi
Proyek ini dilisensikan di bawah Lisensi MIT — lihat berkas [LICENSE](../../LICENSE) untuk detailnya.
