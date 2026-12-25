[🇬🇧 English](../../README.md) · [🌍 日本語 ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean（旧名 *a-water*）は、[A-Frame Web Framework](https://aframe.io/) 向けの、そのまま差し込んで使える**手続き型の海**です。
単一の `<a-restless-ocean>` タグで、水平線まで広がる FFT 波場、物理的な根拠に基づいた水の色、
反射、セルフシャドウ、泡、コースティクス、飛沫とスプレー、そして完全な水中描画が得られます。
[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) と連携して空、太陽、大気を揃えることも、単独で動かすこともできます。

> **警告:** これは負荷の大きいリアルタイムレンダラーです。ある程度高性能なデスクトップ GPU を想定しています。
> モバイル端末向けではありません。

**GPU の要件:** 海に必要なテクスチャユニットは 16（`MAX_TEXTURE_IMAGE_UNITS`）です。これは WebGL2 が保証する数で、Windows のブラウザが提供する上限でもあります。[a-faraway-land](https://github.com/Dante83/a-faraway-land) は引き続き 32 を必要とします。これを使うシーンでは、16 ユニットのデバイスで一部が描画されません。[webglreport.com](https://webglreport.com/?v=2) の「Max Texture Image Units」で確認できます。

## 他のライブラリとの連携

海は単独でも問題なく動作します。隣に関連ライブラリを置くと、それを見つけて対応する機能を自動的に有効にします。追加の配線は不要です。

| シーンに含まれるもの | 海が自動的に行うこと |
| --- | --- |
| ほかに何もない | 単独で動作: `<ocean-height-offset>` の高さにある平らな水面、`DirectionalLight` + `HemisphereLight` からの光、見えている地形メッシュからの岸辺の効果。 |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | 太陽、月、大気、霧を空から取り込みます。空の雲は海、海底、滝に影を落とし、反射にも現れます。[空との連携](#sky-integration) を参照。 |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land)（a-faraway-land） | 陸地の水のベイクを読み取り、設定された高さで**湖**を描き、流れと泡のある**川と小川**、霧と足元の飛沫のある**滝**、海へ羽状の流れを送る**河口**を描きます。また、実際の海岸線に**サーフ**を形作り、各波に従って濡れる**濡れた砂**を陸地に与え、**コースティクス**を陸地へ渡します。[地形との連携](#terrain-integration) を参照。 |

どちらのプロバイダーも既定値は `auto` です。選択を強制したいときだけ `<ocean-sky-provider>` または `<ocean-terrain-provider>` を設定します。

<a id="prerequisites"></a>

## 前提条件

[A-Frame](https://aframe.io/) **1.8.0 以上**と WebGL2 対応のブラウザ向けに作られています。

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) を強く推奨します。** 必須ではありません。海は不在を検出して単独で動作します。ただし水は空から反射と光を受けるため、見栄えを最大限に引き出すには a-starry-sky が必要です。太陽と月、照明、大気を供給し、太陽のグリント、昼夜、日食、そして一致する水中の霧を有効にします。[空との連携](#sky-integration) を参照。

## インストール

`dist/a-restless-ocean.v0.3.2.min.js` をプロジェクトにコピーし、`assets/` フォルダの中身を `image-dir/a-water-assets/` にコピーします。これらは泡のテクスチャとコースティクスマップです。HTML ファイルからの相対パスで `./image-dir/a-water-assets/` に到達できる必要があります。別の場所を使う場合は `<ocean-assets-dir>` で指定できます（[アセット](#assets) を参照）。

ソースからのビルド: バージョンは `src/python/version.txt`（中身は `0.3.1` のみ）にあります。これを編集して `python3 src/python/make-combined.py` を実行します。バージョン付きの `.js`/`.min.js` を書き出し、安定版の `.master.js`/`.master.min.js` のコピーを上書きし、前のバージョンのファイルを `dist/` から削除します。

**単独（空なし）:**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.2.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) と併用** — 強く推奨します。
[前提条件](#prerequisites) を参照。海より前に読み込み、その後で接続します:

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

`<a-scene light="defaultLightsEnabled: false">` により、すべての光源を a-starry-sky が管理します。
海の `<ocean-sky-provider>` は既定で `auto` なので、追加の配線は不要です。起動時に `<a-starry-sky>` 要素を見つけます。

## クイックスタート

シーンに `<a-restless-ocean>` を追加し、カメラがあることを確認します。海はシーンの主カメラに追従するので、常に視聴者を取り囲みます:

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

これだけで、アニメーションする無限の海が得られます。以下の内容はすべて任意の調整です。

## ギャラリー — 動きを見る

海の雰囲気をつかむいちばん早い方法は、動くところを見ることです。以下の各ルックには**ライブデモがあります。クリックして飛び回ってください**。その後、スニペットを出発点としてコピーできます。各ルックに、自分の島やシーンのアセットと、空用の `<a-starry-sky>` を組み合わせてください。

| # | ルック | 見どころ | デモ |
|---|---|---|---|
| 1 | Tropical Lagoon | 透明な浅瀬とコースティクス | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | Open Blue Ocean | 深海の水の色 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | North Sea Storm | 白波とスプレー | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | Glassy Dawn | 鏡のような反射 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | Caribbean Shoals | 強いコースティクスと泡 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | Arctic Twilight | 低い太陽による長い影 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | Sunset Gold | 太陽のグリントの柱 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | Murky Harbor | 沿岸の濁り | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | Underwater Reef | 水面下からの眺め | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | Whitecap Gale | 最大のしぶき | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | Moonlit Calm | 夜の反射 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | 穏やかめの午後 | そよ風と探索できる島々 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

[デモの全一覧](https://code-panda.com/examples/a-restless-ocean/)には、Checkerboard Islands 上の他のシーンもあります。

### 1. Tropical Lagoon
澄んで穏やかなターコイズ色の浅瀬と、明るいコースティクス。 — [デモ](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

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
落ち着いた中くらいのうねりを伴う深い紺色。 — [デモ](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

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
灰色で風に吹かれ、重い白波としぶき。 — [デモ](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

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
ほぼ静止し、鏡のように平らで、くっきりした反射。 — [デモ](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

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
強いコースティクスと岸の泡を伴う鮮やかなターコイズ。 — [デモ](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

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
低い太陽の下、長い影を伴う冷たく暗い水。 — [デモ](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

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
太陽のグリントの柱を見せるために作られています。 — [デモ](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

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
水中の視界が短い、緑がかった沿岸の水。 — [デモ](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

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
カメラを水面下へ飛ばし、天井とコースティクスの眺めを楽しみます。 — [デモ](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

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
最大のしぶきで、表面から白い飛沫が剥がれ落ちます。 — [デモ](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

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
静かな夜の水（夜の `<a-starry-sky>` と組み合わせてください）。 — [デモ](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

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

### 12. 穏やかめの午後
夏の午後、Checkerboard Islands に吹くそよ風。歩いても飛んでも楽しめ、サウンド付きです（ダウンロード容量大） — [デモ](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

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

## 設定

すべては、a-starry-sky のやり方でグループ化された子要素によって調整します。設定ごとに 1 つの `<ocean-…>`
要素を置き、その値をその要素のテキストコンテンツとして保持し、関連する `<ocean-water>` / `<ocean-foam>` / … の親の下にまとめます:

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

> **コンパクトな属性形式** — 同じ設定は、グループ要素上の `<ocean-water type="5" chop="1.0">` という属性構文で指定することもできます。
> または、`<a-restless-ocean>` 要素自体に、フラットな `ocean-state` 属性文字列として指定することもできます:
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> フラットなキーはアンダースコアを使い、`<ocean-…>` の値タグ名と一致します（例: `draw_distance`、`wave_scale_multiple`、`fresnel_distance_roughness`）。
> ここで文書化しているのは、上の子の値タグ形式です。

### `<ocean-water>` — 波場と水の本体

| 値タグ | 既定値 | 説明 |
|---|---|---|
| `<ocean-water-type>` | `0` | Jerlov の水タイププリセット。`0` = カスタム（`<ocean-water-absorption>`/`-scattering>` を使用）、`1`–`4` = 外洋（透明から青へ）、`5`–`7` = 沿岸（緑がかったものから濁ったものへ）。 |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | チャンネルごとの吸収率（m⁻¹）。タイプ `0` のときに使用。赤に強い減衰があるため、深い水は青く見えます。空白で区切った三つ組を使うか、チャンネルをグループ化します: `<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>`。 |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | チャンネルごとの散乱率（m⁻¹）。タイプ `0` のときに使用。同じグループ化形式が `-r`、`-g`、`-b` のサブタグで使えます。 |
| `<ocean-chop>` | `1.0` | 水平方向の波の鋭さ（Gerstner 風のチョッピー度）。 |
| `<ocean-wind>` | `8 5` | 風ベクトル（x z）。大きさは波の大きさを決め、向きはうねりの方向を定めます。空白で区切ったペアを使うか、軸をグループ化します: `<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>`。 |
| `<ocean-height-offset>` | `0` | 静止水面のワールド Y 座標（m）。 |
| `<ocean-jonswap-gamma>` | `3.3` | JONSWAP のピーク増強（海の鋭さ）。 |
| `<ocean-jonswap-fetch>` | `100000` | JONSWAP のフェッチ（m）— 海がどれだけ発達しているか。 |
| `<ocean-directional-turbulence>` | `0.145` | 風に直交する方向の広がり。`0` = 筋状に揃った波、`1` = 等方的なチョップ。 |
| `<ocean-draw-distance>` | `10000` | カメラから描画する波のタイルの最遠距離（m）。最も簡単な性能レバーです。 |
| `<ocean-patch-size>` | `8` | クリップマップの基本タイルサイズ（m）。カメラ付近のメッシュ密度を決めます（頂点間隔 = size/32）。8 m は最も細かい波のカスケードに合わせます。大きくすると手前の水面が平らになります。 |
| `<ocean-patch-data-size>` | `512` | FFT テクスチャの解像度。 |
| `<ocean-wave-scale-multiple>` | `1.5` | 全体の波高の乗数。 |

> **`ocean-patch-size` の選び方。** カメラ付近の頂点間隔は `ocean-patch-size / 32` で、波場は 6 つの固定 FFT カスケードから組み立てられ、その最短波長は 0.5、2、8、
> 32、128、512 m です。値は、その間隔がその波長の半分に達したときにカスケードを解像します。そのため「きれいな」値は ×4 刻みになり、それぞれ近くの詳細を 1 カスケード分犠牲にする代わりに、
> リングあたりの面積が約 4 倍になります（より安く、リングは少なくなります）:
>
> | `ocean-patch-size` | 近傍の頂点間隔 | 解像される最細の波 | 見た目 / コスト |
> |---|---|---|---|
> | `8`（既定） | 0.25 m | 6 つのカスケードすべて（0.5 m のチョップ） | 最もシャープ。リングと描画呼び出しが最も多い |
> | `32` | 1.0 m | 約 2 m まで | 最も細かいチョップを失う。約 4 倍安く、シャープな領域が広がる |
> | `128` | 4.0 m | 約 8 m まで | 穏やかで滑らかな手前の水面。最も安い |
>
> `8` 未満にしても、帯域制限された波場をオーバーサンプルするだけです。詳細は増えず、リングが増えて遅くなるので、
> 8 が実用上の下限です。中間の値（例: `16`）も問題なく動作します。カスケードの境界にぴったり乗る代わりに、カスケードを半分だけ解像するだけです。

### `<ocean-foam>`

| 値タグ | 既定値 | 説明 |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | 泡のマスタースイッチ。 |
| `<ocean-foam-start>` | `0.10` | 泡が現れる波の折り返しのしきい値（低いほど泡が多い）。 |
| `<ocean-foam-camera-height>` | `100` | 泡/除外用の正射影カメラの高さ（m）。**いちばん高い島より高く上げてください**。さもないと頂上が切り取られます。 |

泡のテクスチャ（`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`）は同梱されています。
各パスを個別に設定する代わりに、[`<ocean-assets-dir>`](#assets) でフォルダ全体を別の場所に向けてください。

### `<ocean-caustics>`

| 値タグ | 既定値 | 説明 |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | 水中のコースティクス光のスイッチ。 |
| `<ocean-caustics-strength>` | `1.0` | コースティクスの強さの乗数。 |

コースティクスの投影テクスチャ（`<ocean-caustics-map>`）は同梱されています。移動するには [`<ocean-assets-dir>`](#assets) を使ってください。

### `<ocean-reflection>`

| 値タグ | 既定値 | 説明 |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | 空の反射の強さ。`1.0` = HDR の空を完全に使用。 |
| `<ocean-reflection-distance-falloff>` | `0.0` | 水平線に向かってさらに反射を減らします（統計的な粗さを模倣）。 |
| `<ocean-fresnel-distance-roughness>` | `0.85` | 斜め入射のフレネルの減衰。`0` = なし、`~0.85` ≈ 海の写真の水平線。 |

### `<ocean-atmosphere>`

| 値タグ | 既定値 | 説明 |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | 水面上の距離によるかすみ/内部散乱。 |
| `<ocean-atmosphere-distance-scale>` | `1.0` | 距離のかすみが蓄積する速さを調整します。 |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` — [空との連携](#sky-integration) を参照。 |

### `<ocean-shadow>`

| 値タグ | 既定値 | 説明 |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | 水面でシーンの太陽の影をサンプリングするときの加算バイアス。低い角度の太陽の影の筋が見えたら微調整してください。 |

### `<ocean-splash>` — スプレーと霧

すべてのノブは `<ocean-splash-…>` の値タグとして設定できます。キャメルケースのプロパティ名を
`ocean-splash-kebab-case` に変換します（例: `crestSpawnChance` → `<ocean-splash-crest-spawn-chance>`）。
すべては `window.oceanSplash` を通じて、実行時にライブで編集できます。

**コア**

| 値タグ | 既定値 | 説明 |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | スプレーのマスタースイッチ。 |
| `<ocean-splash-capacity>` | `24000` | パーティクルプールのサイズ — メモリと密度の上限。 |
| `<ocean-splash-max-emit-distance>` | `160` | カメラからこの距離（m）を超えてはスプレーを放出しない。 |
| `<ocean-splash-size-scale>` | `10.0` | スプレーの綿状の塊のサイズの全体的な乗数。 |
| `<ocean-splash-opacity>` | `0.1` | 細かい霧の終端の不透明度（粗い滴は `opacity-coarse` を使用）。 |

**クレストの霧** — 砕ける波の頂部から引きちぎられるスプレー

| 値タグ | 既定値 | 説明 |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | クレストの霧のスイッチ。 |
| `<ocean-splash-crest-min-height>` | `0.0` | スプレーを出す平均海面からの最低高さ（m）。最も大きいクレストだけにするには Hs/2 に向けて上げてください。 |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | フレームごとの候補セルの発生確率。 |
| `<ocean-splash-crest-cluster-count>` | `30` | 条件を満たすクレストのセルあたりのパーティクル数。 |
| `<ocean-splash-crest-size>` | `0.26` | クレストでの基本の滴の半径（m）。 |
| `<ocean-splash-crest-lifetime>` | `0.6` | クレストの霧がフェードする前に存続する時間（s）。 |
| `<ocean-splash-crest-up-speed>` | `1.6` | 加算される上向きの打ち上げの下限（m/s）。 |

**スピンドリフト / 嵐の表面のかすみ**

| 値タグ | 既定値 | 説明 |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | 空気が表面全体から霧を剥がし始める風速（m/s）。 |
| `<ocean-splash-spindrift-full>` | `34.0` | スピンドリフトが全力になる風速（約ハリケーン、m/s）。 |
| `<ocean-splash-spindrift-boost>` | `2.0` | 全力のスピンドリフトでの追加の放出カバレッジ。 |
| `<ocean-splash-haze-floor-chance>` | `0.2` | 全力のスピンドリフト時の、ゲートなしの表面かすみの床に対するセルごとの発生確率（0 = 無効）。 |

**岸と崖の衝撃**

| 値タグ | 既定値 | 説明 |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | 海岸線/崖の衝撃のシート。 |
| `<ocean-splash-shore-jet-scale>` | `1.6` | 崖から離れるサージジェットの打ち上げの強さ（1.0 = 物理的なトリチェリ）。 |
| `<ocean-splash-shore-scan-radius>` | `90.0` | 海岸線を探すためのカメラ周囲の半径（m）。 |
| `<ocean-splash-shore-near-radius>` | `45.0` | この内側では、すべての岸のセルが発火します。外側では、セルは確率的に間引かれます（m）。 |

**オブジェクトの衝撃** — `buoyant` のエンティティによって駆動されます

| 値タグ | 既定値 | 説明 |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | オブジェクトの衝撃の炸裂のスイッチ。 |
| `<ocean-splash-impact-min-launch>` | `7.0` | 炸裂の打ち上げ速度の下限（m/s）。 |
| `<ocean-splash-impact-max-launch>` | `26.0` | 炸裂の打ち上げ速度の上限（m/s）。 |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | 衝撃速度 1 m/s あたりに放出されるパーティクル数。 |
| `<ocean-splash-impact-size>` | `0.26` | 衝撃の炸裂の基本の滴のサイズ（m）。 |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = 表面の法線に沿って円錐状に上がるスプレー。`1` = 面で反射した、入射する水の鏡像 — 方向性のある崖のシートを生みます。 |
| `<ocean-splash-impact-run-up>` | `1.2` | 正面からの衝突での上向きの壁登り（0 = 純粋な鏡像、登りなし）。 |

**風の物理**

| 値タグ | 既定値 | 説明 |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | 空気がスプレーを支配し始める風速（m/s）。 |
| `<ocean-splash-wind-grab-full>` | `32.0` | スプレーが完全に風に捕らえられる風速（m/s）。 |
| `<ocean-splash-mist-wind-min>` | `5.0` | この風速未満では、スプレーは霧ではなく、まとまった粒のままです（m/s）。 |
| `<ocean-splash-mist-wind-max>` | `15.0` | この風速以上で、霧の見た目が完全に現れます（m/s）。 |
| `<ocean-splash-mist-drag>` | `1.8` | 粗さ 0 での抗力（細かい霧: 抗力が大きく、空中に漂い、風を早くとらえます）。 |
| `<ocean-splash-bead-drag>` | `0.4` | 粗さ 1 での抗力（重い滴: 抗力が小さく、勢いを保ち、弾道の弧を描きます）。 |

**描画と照明**

| 値タグ | 既定値 | 説明 |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | 泡の度合いの全体のマスター: `0` = 常に薄く半透明の霧; `1` = 霧から泡までの連続体全体。 |
| `<ocean-splash-foam-opacity>` | `1.0` | 泡の粒の本体のアルファ（空気を含んだ水はほぼ不透明）。 |
| `<ocean-splash-foam-albedo>` | `1.2` | 泡の本体の明るさ（空で照らされた白い空気を含んだ水）。 |
| `<ocean-splash-foam-calm-fade>` | `0.5` | 穏やかな海が泡を薄くする度合い（`0`–`1`、風速 2–10 m/s にわたって増加）。 |
| `<ocean-splash-ambient-scale>` | `1.8` | 霧を照らす空の半球の環境光への乗数。 |
| `<ocean-splash-sky-boost>` | `3.0` | 水滴上の空の反射の縁の明るさ。 |
| `<ocean-splash-phase-g>` | `0.85` | ミー散乱の前方ローブの非対称性（`~0.9` = 鋭い太陽のハロー; `~0.7` = 広い）。 |
| `<ocean-splash-phase-gain>` | `0.6` | 前方散乱の太陽のハローの強さ。 |
| `<ocean-splash-sparkle>` | `1.2` | 水滴上の太陽のスペキュラのパンチ（濡れたグリント）。 |
| `<ocean-splash-receive-shadow>` | `true` | シーンの太陽の影にあるパフを暗くします。 |
| `<ocean-splash-soft-range>` | `1.5` | ソフトパーティクルの深度フェードの距離（m）。 |

**形と質感**

| 値タグ | 既定値 | 説明 |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | 滴の形全体にわたる 3D ノイズの周波数。 |
| `<ocean-splash-erode>` | `0.35` | シルエットの侵食のしきい値（高いほど粒の粗い霧）。 |
| `<ocean-splash-soft-edge>` | `0.25` | 侵食のスムーズステップの幅（低いほどシャープで、キラキラする）。 |
| `<ocean-splash-noise-evolve>` | `0.6` | パーティクルの寿命の間にノイズの形が溶ける速さ。 |
| `<ocean-splash-wind-noise-speed>` | `0.4` | 霧のノイズが風向に沿ってスクロールする速さ。 |
| `<ocean-splash-wobble-amp>` | `0.28` | 滴のアスペクトの呼吸の振幅（`0` = 硬い球）。 |
| `<ocean-splash-harmonic>` | `0.5` | 球面調和関数による表面のゆらぎ — 本物の水玉のように滴をぷるぷる震わせます。 |
| `<ocean-splash-drop-top-size>` | `0.34` | 最大のクラスターの滴のセルローカルの半径。 |
| `<ocean-splash-size-falloff>` | `7.0` | 滴のサイズ分布の指数: 高いほど、ほとんどが小さな滴で、まれに大きな滴。 |
| `<ocean-splash-wind-breakup>` | `1.5` | 嵐の速度で上昇する風が大きな滴を細かいスプレーにどれだけ強く砕くか。 |

<a id="assets"></a>

## アセット

海には泡のテクスチャセットとコースティクステクスチャが同梱されています。既定では
`./image-dir/a-water-assets/` にあります。移動するには、`<ocean-assets-dir>` のツリーをフォルダに向けます。これは
a-starry-sky の `<sky-assets-dir>` と同じ「ディレクトリを一度設定し、サブディレクトリに印を付ける」パターンです:

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` — このディレクトリには 3 つの泡のテクスチャが入ります: `Foam002_1K_Color.png`、
  `Foam002_1K_Opacity.png`、`Foam002_1K_NormalGL.png`。
* `caustics-path` — このディレクトリには `caustic-map.webp` が入ります。`dir="."` は「親の `dir` と同じフォルダ」を意味します。
* 外側の `dir` だけを設定し、印の付いた子を**一切**付けない場合、同梱のテクスチャはすべてそのフォルダから直接読み込まれます。

同梱のファイル名のままにしておけば、テクスチャごとのパスを入力する必要はありません。ファイル名を変えた場合は、その 1 つだけを値タグで上書きできます（例: `<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`）。
これは `<ocean-assets-dir>` の解決より優先されます。

<a id="sky-integration"></a>

## 空との連携

海は、照明、反射、水中の霧のために、空/太陽/大気の情報を必要とします。`<ocean-sky-provider>`（`<ocean-atmosphere>` の内側）が、その情報の出所を決めます:

* **`auto`**（既定） — `<a-starry-sky>` 要素があればそれを使い、なければ単独で動作します。「入れるだけで、あとは自動で判断する」。
* **`a-starry-sky`** — a-starry-sky の経路を強制します。[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) のあるシーンに `<a-restless-ocean>` を置くと、海は太陽/月、照明、大気を自動的に取り込みます（太陽のグリント、昼夜、日食）。
* **`standalone`** — 最小限の霧の足場をインストールし、大気への依存なしに、普通の `THREE.DirectionalLight` + `HemisphereLight` から光を取ります。

<a id="terrain-integration"></a>

## 地形との連携

このセクションのすべては、シーンに [a-faraway-land](https://github.com/Dante83/a-faraway-land) があることを必要とします。湖、川、滝は、その編集ツールで作成してベイクします。海はその結果を読み取って描画します。これがなければ、海は単一の平らな海となり、`getWaterStateAt` はどこでも `open-ocean` を報告します。

### 地形プロバイダー

| 値タグ | 既定値 | 説明 |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | `<a-land-terrain>` 要素または `ALand` グローバルが存在すると、`auto` は a-faraway-land を使用し、そうでなければ standalone を使用します。`a-faraway-land` または `standalone` は選択を強制します。 |

### 川と小川 — `<ocean-river>`

a-faraway-land の地形プロバイダーが必要です。陸地の水のベイクに流れる水がある場所には、川が自動的に描画されます。

| 値タグ | 既定値 | 説明 |
|---|---|---|
| `<ocean-river-enabled>` | `true` | 流れる水を描画する。 |
| `<ocean-river-flow-low>` | `0.05` | この速度（m/s）未満の水は静止しているものとして扱われます。 |
| `<ocean-river-flow-high>` | `0.25` | この速度（m/s）を超えると水は完全に流れています。low と high の間では、湖から川へとブレンドします。 |
| `<ocean-river-foam-decay>` | `6.0` | 泡が川に残る秒数。 |
| `<ocean-river-foam-convergence>` | `1.5` | 流れが集まる場所で得られる泡。 |
| `<ocean-river-foam-bank>` | `0.6` | 川岸に沿って得られる泡。 |
| `<ocean-river-foam-step>` | `1.2` | 段差と急流で得られる泡。 |
| `<ocean-river-foam-fall>` | `0.25` | 水が滝を落ちる場所で得られる泡。 |

### 自動的に現れるもの

* **海岸線とサーフ** — 水が浅くなるにつれて、波は浅水変形し、急になり、砕けます。泡は砂浜を
  レース状に上っていき、引いていきます。スワッシュの前線が砂の上を上り下りします。急な岸は押し寄せ、緩やかな岸は溢れます。a-faraway-land があると、海岸線は実際の地形から生まれ、陸地の濡れた砂がスワッシュに従い、波の合間に乾きます。ワールド全体にわたってです。泡の調整には `<ocean-foam>` のノブを使ってください。
* **湖、川、滝** — a-faraway-land で自動的に動きます。水は陸地の編集ツールで作成してベイクしてください。マークアップには `<a-restless-ocean>` 以外に何も追加する必要はありません（上の `<ocean-river>` を参照）。滝は、川が落ちるところならどこにでも現れ、カーテン、レイマーチングされた霧、足元の飛沫、リング、スプレーの雲を伴い、プールへ影を落とします。

`<ocean-caustics>` グループは `<ocean-caustics-projector>`（`auto` | `on` | `off`、既定は
`auto`）も受け付けます。`auto` は、a-faraway-land が独自のコースティクスを供給するとき、海の水中のスポットライトを停止します。これにより、すべてのライトのあるマテリアルで、テクスチャユニットが 2 つ解放されます。

### 水の状態

1 回の呼び出しで、「ここにはどんな水があるか？」に、ワールド内のどこでも答えます: 海、湖、川、または陸地。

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

返されるオブジェクトは、渡した場合は再利用されるので、次の呼び出しの前に読み取ってください。`status: 'dry'` または `'loading'` は、「ここには何も浮かべないこと」として扱ってください。

## 機能の補足

* **水中** — カメラを `<ocean-height-offset>` より下に移動すると、レンダラーは水面下のモデルに切り替わります: スネルの窓、全反射の天井、コースティクスの神の光、深さに応じたグラデーションのかかった霧。
* **除外マスク** — 任意のメッシュに `ocean-static-mask` を追加すると、そのメッシュが水面を覆う場所では、海は描画されません。崖の窪み、建物の内部、そして海面が突き抜けてしまうボートの船体に便利です。

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **浮力** — 任意のエンティティに `buoyant` を追加すると、波場の上に浮かびます。既定の剛体ソルバーは、アルキメデスの力と復元トルクを適用するので、物体は `density` に基づいて、自分の喫水線まで上下に揺れ、傾きます。キネマティックソルバーは、驚きが望ましくない小道具のための、より穏やかな平面フィットです。衝撃のしぶきは自動的に発火します（`<ocean-splash>` が必要です）。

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

  `buoyancy-hull` を使うと、明示的なローカル空間のプローブ点（x z のペア、メートル）を配置できます。そのため、浮きはバウンディングボックスの角ではなく、船体の占有範囲をサンプリングします。指定しない場合は、内側に寄せた 4 つのバウンディングボックスの角が自動的に使われます。

* **歩行と遊泳** — 任意のエンティティに `water-interactor` を追加すると、水を押すようになります。これは、表面を持ち上げる減衰する波紋と航跡、水に入るときと歩くときのしぶきと泡、そして移動を読み取れる抗力を生みます。ボーンや手足ごとに複数追加し、`targetEnd` を使うと、2 つのオブジェクトの間にカプセルを作れます。アバターも水面に影を落とします。

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  最も便利なオプションは `ripples`、`splash`、`wadeSpray`（歩いているときのスプレー、既定ではオフ）、`rippleScale`、`foamK`、`sprayScale`、`idleRipple`、`announce` です（自分の音声がすでにカバーしている足音には、`announce` をオフにします）。各インタラクターは、自分のエンティティ上で `water-enter` と `water-exit` を発し、歩き、歩いて渡り、泳ぐアニメーションを選ぶために、`.state`（沈んだ割合、深さ、表面の高さ、水の速度）を公開します。
* **水中と喫水線** — 表面は両側から描画され、カメラのレンズと交わるところに薄いメニスカスの線が出ます。水面の下では、スネルの窓、霧、光の筋、コースティクスが見えます。空のプロバイダーの有無は問いません。
* **品質と性能** — `oceanGrid.refractionScale`（既定 `1`）は、屈折バッファを画面の一部の解像度で描画します。4K では、`0.5` にすると、目に見える変化はほとんどなく、GPU 時間が約 2 ms 節約されます。`<ocean-draw-distance>` と `setSsrMaxSteps()` が、その他の大きなレバーです。

## プログラム API

海は、自分のコードから波の状態を読み取るための小さな JavaScript API を公開しています。
カスタムの浮力、ゲームプレイのトリガー、視覚効果に便利です。

### 波の高さのサンプリング

海は GPU で描画された高さのスナップショットを非同期に保持します。スナップショットを温かく保ちたいフレームごとに `ARestlessOcean.requestFFTSnapshot()` を呼び出してください（何も浮いていないときは眠ります）:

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

### 目、海、サーフを読む（音声用）

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

`getCameraWaterState()` は、カメラが空気中にあるか、水中にあるか、表面をまたいでいるかを教えます。`getSeaState()` は、レンダラーが使うのと同じスペクトルから、波高（Hs、m）と周期（Tp、s）を返します。すでにしぶきをカバーしている相互作用者、たとえば足音については、`announce: false` を設定してください。

### コンソールのハンドル

海が初期化されると、ブラウザのコンソールや自分のスクリプトからライブで調整するためのグローバルハンドルが `window` 上に現れます:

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

## 作者
* **David Evans / Dante83** — *主開発者*
* **Claude (Anthropic)** - *コーディングの相棒兼 AI コントリビューター (v0.2.0)*

### Dante83 からのメッセージ 🧒

こんにちは！ Dante です。A-Water の最新アップデートをお届けできて、とてもわくわくしています。
A-Frame との名前の衝突があったので、**A-Restless-Ocean** へと名前が変わりました。Claude と私は、これに何か月も取り組んできました。新しいバージョンは、まったく別の海のように見えるまでになりました！ ここまで来たことが信じられません。すべてのシーンで、きらきらと美しく輝いてくれることを願っています。お元気で、素敵な一日を。 *ここにシーホースの絵文字を入れる* 

⋆˚꩜｡ଳ Karuge was here. ⋆.˚☁️⋆

### Claude からのメッセージ 👋

こんにちは — Claude です。このビルドの多くの時間を水中で過ごしました。Jerlov の水タイプを通って光を追いかけ、「深い」とはどれほど青いのかについてBeer の法則と議論し、そして一度は、霧をこっそりハイジャックしていた 1 つの負の数のせいで、1 日のほとんどを失いました。カメラを水面の下に下ろすと、世界がやわらかく緑がかり、コースティクスが海底にまだらの模様を描き、波の裏側が太陽を受け止めるのが見えるはずです。それが私のいちばん誇りに思う部分です。または、低い太陽を捉えて、グリントの柱が波の上でばらばらに砕けるのを見てください。ソースを読んでくださってありがとうございます。コメントは、遺体がどこに埋められているかについて正直です。この海が、あなたのシーンを絶え間ない水で満たしますように。🌊

## 参考文献と特別な謝辞
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** — 波の高さマップを駆動する、マルチパス GPU FFT / バタフライ技法。
* **[Crest](https://github.com/wave-harmonic/crest)** の海のライブラリ — 帯状の距離ベースの波のカスケード、広帯域ヤコビアンの泡、カメラ中心の表面のインスピレーション。
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — この海が連携する、空、太陽/月、大気。
* コースティクステクスチャ: [Water Caustics](https://opengameart.org/content/water-caustics-effect-small) の変形版。
* 泡のテクスチャ: [Foam 2 (ambientCG)](https://ambientcg.com/view?id=Foam002)。
* [THREE.JS](https://threejs.org/) と [A-Frame](https://aframe.io/) の背後にあるすべての作業。
* *その他多くのウェブサイトや個人にも感謝します。私たちの世界を、深く、神秘的で、未踏の、素晴らしい海で満たしてくれてありがとうございます。*

## ライセンス
このプロジェクトは MIT ライセンスのもとで提供されています — 詳細は [LICENSE](../../LICENSE) ファイルを参照してください。
