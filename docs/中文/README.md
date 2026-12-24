[🇬🇧 English](../../README.md) · [🌍 中文 ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean（原名 *a-water*）是一个即插即用的**程序化海洋**，适用于 [A-Frame Web Framework](https://aframe.io/)。只需一个 `<a-restless-ocean>` 标签，就能获得横跨地平线的 FFT 波浪场，以及基于物理的水体颜色、反射、自阴影、泡沫、焦散、飞溅/水雾，以及完整的水下渲染效果。它还能与 [a-starry-sky](https://github.com/Dante83/A-Starry-Sky) 集成，获得匹配的天空、太阳和大气效果，也可以独立运行。

> **警告：** 这是一个高负载的实时渲染器，需要性能较强的桌面 GPU。它不适用于手机。

**GPU 要求：** 海洋需要 16 个纹理单元（`MAX_TEXTURE_IMAGE_UNITS`），这正是 WebGL2 保证的数量，也是 Windows 上浏览器提供的上限。[a-faraway-land](https://github.com/Dante83/a-faraway-land) 仍需要 32 个：使用它的场景在只有 16 个单元的设备上，部分内容将无法绘制。你可以在 [webglreport.com](https://webglreport.com/?v=2) 的 "Max Texture Image Units" 下查看你的设备。

## 与其他库协同工作

海洋可以独立运行。将它放在同级库旁边，它会自动找到该库并开启相应功能，无需额外配置。

| 场景中包含 | 海洋会自动… |
| --- | --- |
| 其他内容都没有 | 独立运行：一个位于 `<ocean-height-offset>` 的平面水面，光照来自你的 `DirectionalLight` + `HemisphereLight`，岸边效果来自它能看到的地形网格。 |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | 从天空获取太阳、月亮、大气和雾效。天空中的云会在海面、海床和瀑布上投下阴影，并出现在反射中。参见 [天空集成](#sky-integration)。 |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land)（a-faraway-land） | 读取陆地的水体烘焙数据，并在设定的水位绘制**湖泊**，绘制带有水流和泡沫的**河流与溪流**，绘制带有水雾和脚下水花的**瀑布**，以及将羽流注入大海的**河口**。它还会在真实海岸线上生成**破浪**，让陆地拥有随每个浪涌变化的**湿沙**，并将焦散交给陆地处理。参见 [地形集成](#terrain-integration)。 |

两个提供者默认都是 `auto`，因此只有在需要强制选择时，才需要设置 `<ocean-sky-provider>` 或 `<ocean-terrain-provider>`。

<a id="prerequisites"></a>

## 前置条件

适用于 [A-Frame](https://aframe.io/) **1.8.0+** 以及支持 WebGL2 的浏览器。

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**强烈推荐使用 [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)。** 它不是硬性要求，没有它海洋也能检测到并独立运行，但水面会从天空获取反射和光照，因此 a-starry-sky 能让它发挥最佳效果：它提供太阳/月亮、光照和大气，并解锁太阳眩光、昼夜变化、日食以及与之匹配的水下雾效。参见 [天空集成](#sky-integration)。

## 安装

将 `dist/a-restless-ocean.v0.3.1.min.js` 复制到你的项目中，并将 `assets/` 文件夹的内容复制到 `image-dir/a-water-assets/`。这些是泡沫纹理和焦散贴图，它们必须能通过相对于你 HTML 文件的 `./image-dir/a-water-assets/` 访问到；或者，你也可以使用 `<ocean-assets-dir>` 指向其他位置（参见 [资源](#assets)）。

从源码构建：版本号保存在 `src/python/version.txt` 中（内容仅为 `0.3.1`）。修改它并运行 `python3 src/python/make-combined.py`。该命令会生成带版本号的 `.js`/`.min.js`，覆盖稳定的 `.master.js`/`.master.min.js` 副本，并删除 `dist/` 中上一版本的文件。

**独立运行（无天空）：**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.1.min.js"></script>
```

**配合 [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** —— 强烈推荐；参见 [前置条件](#prerequisites)。请先于海洋加载它，然后将二者连接起来：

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

`<a-scene light="defaultLightsEnabled: false">` 让 a-starry-sky 接管所有光源。海洋的 `<ocean-sky-provider>` 默认为 `auto`，因此无需额外配置——它会在启动时找到 `<a-starry-sky>` 元素。

## 快速开始

将 `<a-restless-ocean>` 添加到你的场景中，并确保有一个摄像机——海洋会跟随场景的主摄像机，从而始终环绕观察者：

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

仅此一项就能为你提供一片动态的无限海洋。以下所有内容都是可选的调整。

## 画廊 —— 看看实际效果

感受海洋最快的方式，就是看它动起来。下面的每种风格都有一个**在线演示——点击进入并四处飞行**，然后复制其代码片段作为起点。为每种风格配上你自己的岛屿/场景资源以及一个 `<a-starry-sky>` 作为天空。

| # | 风格 | 展示重点 | 演示 |
|---|---|---|---|
| 1 | 热带泻湖 | 清澈浅水 + 焦散 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | 开阔蓝海 | 深水水体颜色 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | 北海风暴 | 白浪 + 飞沫 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | 玻璃般的黎明 | 镜面反射 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | 加勒比浅滩 | 强烈的焦散 + 泡沫 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | 北极暮光 | 低太阳下的长阴影 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | 日落金辉 | 太阳眩光光柱 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | 浑浊港湾 | 近岸浊度 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | 水下礁石 | 水面以下视角 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | 白浪大风 | 最大飞沫 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | 月光平静 | 夜间反射 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | 微风午后 | 轻风拂面，岛屿可探索 | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

[完整演示列表](https://code-panda.com/examples/a-restless-ocean/)中还有 Checkerboard Islands 上的其他场景。

### 1. 热带泻湖
清澈、平静的绿松石色浅水，带有明亮的焦散。 —— [演示](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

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

### 2. 开阔蓝海
深海军蓝色，带有平稳的中等涌浪。 —— [演示](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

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

### 3. 北海风暴
灰色、风浪大，有厚重的白浪和飞沫。 —— [演示](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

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

### 4. 玻璃般的黎明
几乎静止、如镜面般平整，反射清晰。 —— [演示](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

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

### 5. 加勒比浅滩
鲜艳的绿松石色，带有强烈的焦散和岸边泡沫。 —— [演示](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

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

### 6. 北极暮光
寒冷、深暗的水面，低太阳下有长长的阴影。 —— [演示](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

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

### 7. 日落金辉
专为展示太阳眩光光柱而打造。 —— [演示](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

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

### 8. 浑浊港湾
绿色的近岸水体，水下能见度较低。 —— [演示](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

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

### 9. 水下礁石
将摄像机飞到水面以下，欣赏水面天花板与焦散的视角。 —— [演示](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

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

### 10. 白浪大风
飞沫最多，雪沫从水面被风吹散。 —— [演示](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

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

### 11. 月光平静
安静的夜间水面（可搭配夜晚的 `<a-starry-sky>`）。 —— [演示](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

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

### 12. 微风午后
夏日午后，轻风掠过 Checkerboard Islands。可步行或飞行，带声音（下载量较大） — [演示](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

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

## 配置

所有设置都通过分组的子元素进行调整，与 a-starry-sky 的方式一致：每个设置对应一个 `<ocean-…>` 元素，其值保存为该元素的文本内容，并归入相应的 `<ocean-water>` / `<ocean-foam>` / … 父元素之下：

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

> **紧凑属性形式** —— 同样的设置也可以在分组元素上使用 `<ocean-water type="5" chop="1.0">` 属性语法，或者在 `<a-restless-ocean>` 元素本身上使用扁平的 `ocean-state` 属性字符串：
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> 扁平键名使用下划线，并与 `<ocean-…>` 值标签名称相匹配（例如 `draw_distance`、`wave_scale_multiple`、`fresnel_distance_roughness`）。本文档只记录上面的子值标签形式。

### `<ocean-water>` —— 波浪场与水体

| 值标签 | 默认值 | 说明 |
|---|---|---|
| `<ocean-water-type>` | `0` | Jerlov 水体类型预设。`0` = 自定义（使用 `<ocean-water-absorption>`/`-scattering>`）；`1`–`4` 为开阔大洋（由清澈到更蓝）；`5`–`7` 为近岸（由偏绿到更浑浊）。 |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | 各通道吸收系数（m⁻¹），在类型为 `0` 时使用。红光衰减强，因此深水呈蓝色。可使用空格分隔的三元组，或将各通道分组：`<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>`。 |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | 各通道散射系数（m⁻¹），在类型为 `0` 时使用。同样可使用带 `-r`、`-g`、`-b` 子标签的分组形式。 |
| `<ocean-chop>` | `1.0` | 水平方向的波浪锐化（Gerstner 式的陡峭度）。 |
| `<ocean-wind>` | `8 5` | 风矢量（x z）。大小决定波浪尺寸，方向决定涌浪走向。可使用空格分隔的一对数值，或将两轴分组：`<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>`。 |
| `<ocean-height-offset>` | `0` | 静止水面平面的世界 Y 坐标（m）。 |
| `<ocean-jonswap-gamma>` | `3.3` | JONSWAP 峰值增强（海浪的尖锐程度）。 |
| `<ocean-jonswap-fetch>` | `100000` | JONSWAP 风区长度（m）——海况发展的充分程度。 |
| `<ocean-directional-turbulence>` | `0.145` | 横风方向的扩散。`0` = 条纹状的顺风波浪，`1` = 各向同性的碎浪。 |
| `<ocean-draw-distance>` | `10000` | 距离摄像机最远的波浪瓦片（m）。最简单的性能调节杆。 |
| `<ocean-patch-size>` | `8` | Clipmap 基础瓦片尺寸（m）；决定近摄像机网格密度（顶点间距 = size/32）。8 m 与最细的波浪级联相匹配；更大的值会使近处水面变得平滑。 |
| `<ocean-patch-data-size>` | `512` | FFT 纹理分辨率。 |
| `<ocean-wave-scale-multiple>` | `1.5` | 整体波高乘数。 |

> **选择 `ocean-patch-size`。** 近摄像机顶点间距为 `ocean-patch-size / 32`，而波浪场由六个固定的 FFT 级联构成，其最短波长分别为 0.5、2、8、32、128、512 m。当顶点间距达到该波长的一半时，某一级联即可被解析，因此“理想”的取值以 ×4 递增——每个取值都会用近景细节换取每圈约 4 倍的面积（更省、圈数更少）：
>
> | `ocean-patch-size` | 近处顶点间距 | 可解析的最细波浪 | 外观 / 开销 |
> |---|---|---|---|
> | `8`（默认） | 0.25 m | 全部六个级联（0.5 m 碎浪） | 最清晰；圈数/绘制调用最多 |
> | `32` | 1.0 m | 至约 2 m | 去掉最细的碎浪；约 4 倍更省，清晰区域更大 |
> | `128` | 4.0 m | 至约 8 m | 近处水面平静、平滑；最省 |
>
> 低于 `8` 只是对一个带限的场进行过采样——不会增加细节，只会增加圈数并变慢——因此 8 是实际的下限。中间值（例如 `16`）也可正常工作；它们只是让某个级联只解析一半，而不是落在边界上。

### `<ocean-foam>`

| 值标签 | 默认值 | 说明 |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | 泡沫总开关。 |
| `<ocean-foam-start>` | `0.10` | 泡沫开始出现的波浪折叠阈值（越低泡沫越多）。 |
| `<ocean-foam-camera-height>` | `100` | 泡沫/排除正交摄像机的高度（m）。**请将其提高到超过你最高的岛屿**，否则顶部会被裁剪。 |

泡沫纹理（`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`）已内置；如需指向其他位置，请通过 [`<ocean-assets-dir>`](#assets) 指定整个文件夹，而不是逐一设置每个路径。

### `<ocean-caustics>`

| 值标签 | 默认值 | 说明 |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | 水下焦散光开关。 |
| `<ocean-caustics-strength>` | `1.0` | 焦散强度乘数。 |

焦散投影纹理（`<ocean-caustics-map>`）已内置；可通过 [`<ocean-assets-dir>`](#assets) 重新定位。

### `<ocean-reflection>`

| 值标签 | 默认值 | 说明 |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | 天空反射强度。`1.0` = 完整 HDR 天空。 |
| `<ocean-reflection-distance-falloff>` | `0.0` | 向地平线方向额外减弱的反射（模拟统计粗糙度）。 |
| `<ocean-fresnel-distance-roughness>` | `0.85` | 掠射角菲涅耳衰减。`0` = 无；`~0.85` ≈ 海洋照片中的地平线效果。 |

### `<ocean-atmosphere>`

| 值标签 | 默认值 | 说明 |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | 水面上的距离雾霭/内散射。 |
| `<ocean-atmosphere-distance-scale>` | `1.0` | 调节距离雾霭累积的快慢。 |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` —— 参见 [天空集成](#sky-integration)。 |

### `<ocean-shadow>`

| 值标签 | 默认值 | 说明 |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | 在水面上采样场景太阳阴影时的附加偏移。如果看到掠射太阳产生的阴影条纹，可微调此值。 |

### `<ocean-splash>` —— 飞沫与水雾

每个参数都可以设置为一个 `<ocean-splash-…>` 值标签——将驼峰式属性名转换为 `ocean-splash-kebab-case`（例如 `crestSpawnChance` → `<ocean-splash-crest-spawn-chance>`）。所有参数都可以在运行时通过 `window.oceanSplash` 实时编辑。

**核心**

| 值标签 | 默认值 | 说明 |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | 飞沫总开关。 |
| `<ocean-splash-capacity>` | `24000` | 粒子池大小——内存与密度的上限。 |
| `<ocean-splash-max-emit-distance>` | `160` | 距摄像机超过此距离（m）则不发射飞沫。 |
| `<ocean-splash-size-scale>` | `10.0` | 飞沫团整体尺寸乘数。 |
| `<ocean-splash-opacity>` | `0.1` | 细雾的终端不透明度（粗大水滴使用 `opacity-coarse`）。 |

**波峰水雾** —— 从破碎波浪顶端撕落的飞沫

| 值标签 | 默认值 | 说明 |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | 波峰水雾开关。 |
| `<ocean-splash-crest-min-height>` | `0.0` | 产生飞沫所需的最低海平面以上高度（m）。提高到接近 Hs/2 时，只有最大的波峰才会产生飞沫。 |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | 每帧每个候选单元的生成概率。 |
| `<ocean-splash-crest-cluster-count>` | `30` | 每个符合条件的波峰单元生成的粒子数。 |
| `<ocean-splash-crest-size>` | `0.26` | 波峰处基础水滴半径（m）。 |
| `<ocean-splash-crest-lifetime>` | `0.6` | 波峰水雾在消散前存在的时间（s）。 |
| `<ocean-splash-crest-up-speed>` | `1.6` | 附加的向上发射速度下限（m/s）。 |

**飞沫 / 风暴表面雾霭**

| 值标签 | 默认值 | 说明 |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | 空气开始从整个水面剥离雾沫的风速（m/s）。 |
| `<ocean-splash-spindrift-full>` | `34.0` | 飞沫达到全力的风速（约飓风级，m/s）。 |
| `<ocean-splash-spindrift-boost>` | `2.0` | 飞沫全力时额外的发射覆盖率。 |
| `<ocean-splash-haze-floor-chance>` | `0.2` | 飞沫全力时，不受限的表面雾霭底层的每单元生成概率（0 = 禁用）。 |

**岸边与悬崖冲击**

| 值标签 | 默认值 | 说明 |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | 海岸线/悬崖冲击水幕。 |
| `<ocean-splash-shore-jet-scale>` | `1.6` | 离开悬崖时的涌浪射流强度（1.0 = 物理上的 Torricelli 定律）。 |
| `<ocean-splash-shore-scan-radius>` | `90.0` | 围绕摄像机扫描海岸线的半径（m）。 |
| `<ocean-splash-shore-near-radius>` | `45.0` | 在此范围内每个海岸单元都会触发；超出后，单元会按概率稀疏化（m）。 |

**物体冲击** —— 由 `buoyant` 实体驱动

| 值标签 | 默认值 | 说明 |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | 物体冲击爆发开关。 |
| `<ocean-splash-impact-min-launch>` | `7.0` | 爆发发射速度的下限（m/s）。 |
| `<ocean-splash-impact-max-launch>` | `26.0` | 爆发发射速度的上限（m/s）。 |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | 每 m/s 冲击速度发射的粒子数。 |
| `<ocean-splash-impact-size>` | `0.26` | 冲击爆发的基础水滴尺寸（m）。 |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = 沿表面法线方向向上呈锥形喷溅；`1` = 来袭水体沿壁面反射的镜像——形成有方向性的悬崖水幕。 |
| `<ocean-splash-impact-run-up>` | `1.2` | 正面猛烈撞击时向上攀爬壁面的高度（0 = 纯镜面反射，不攀爬）。 |

**风力物理**

| 值标签 | 默认值 | 说明 |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | 空气开始压制飞沫的风速（m/s）。 |
| `<ocean-splash-wind-grab-full>` | `32.0` | 飞沫被风完全捕获的风速（m/s）。 |
| `<ocean-splash-mist-wind-min>` | `5.0` | 低于此风速时，飞沫保持为连贯的水珠而非雾（m/s）。 |
| `<ocean-splash-mist-wind-max>` | `15.0` | 达到或超过此风速时，完全呈现雾的外观（m/s）。 |
| `<ocean-splash-mist-drag>` | `1.8` | 粗糙度为 0 时的阻力（细雾：阻力高，悬浮于空中，较早受风影响）。 |
| `<ocean-splash-bead-drag>` | `0.4` | 粗糙度为 1 时的阻力（重水滴：阻力低，保持动量，沿弹道弧线运动）。 |

**渲染与光照**

| 值标签 | 默认值 | 说明 |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | 全局泡沫感总控：`0` = 始终为稀薄半透明的雾；`1` = 完整的雾到泡沫连续过渡。 |
| `<ocean-splash-foam-opacity>` | `1.0` | 泡沫珠的主体不透明度（充气水体几乎不透明）。 |
| `<ocean-splash-foam-albedo>` | `1.2` | 泡沫主体的亮度（被天空照亮的白色充气水体）。 |
| `<ocean-splash-foam-calm-fade>` | `0.5` | 较平静的海面使泡沫变薄的程度（`0`–`1`，在 2–10 m/s 风速范围内逐渐变化）。 |
| `<ocean-splash-ambient-scale>` | `1.8` | 照亮水雾的天空半球环境光的乘数。 |
| `<ocean-splash-sky-boost>` | `3.0` | 水滴上天空反射边缘光的亮度。 |
| `<ocean-splash-phase-g>` | `0.85` | Mie 前向瓣的不对称性（`~0.9` = 紧凑的太阳光晕；`~0.7` = 宽广）。 |
| `<ocean-splash-phase-gain>` | `0.6` | 前向散射太阳光晕的强度。 |
| `<ocean-splash-sparkle>` | `1.2` | 水滴上的太阳镜面高光强度（湿润的闪光）。 |
| `<ocean-splash-receive-shadow>` | `true` | 使位于场景太阳阴影中的水雾团变暗。 |
| `<ocean-splash-soft-range>` | `1.5` | 软粒子深度淡出距离（m）。 |

**形状与纹理**

| 值标签 | 默认值 | 说明 |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | 水滴形状上的三维噪声频率。 |
| `<ocean-splash-erode>` | `0.35` | 轮廓侵蚀阈值（越高雾越颗粒化）。 |
| `<ocean-splash-soft-edge>` | `0.25` | 侵蚀平滑步长宽度（越低越锐利、越闪烁）。 |
| `<ocean-splash-noise-evolve>` | `0.6` | 噪声形状在粒子生命周期内消散的速率。 |
| `<ocean-splash-wind-noise-speed>` | `0.4` | 雾噪声沿风向滚动的速率。 |
| `<ocean-splash-wobble-amp>` | `0.28` | 水滴长宽比的呼吸幅度（`0` = 刚性球体）。 |
| `<ocean-splash-harmonic>` | `0.5` | 球谐表面晃动——使水滴像真实水珠一样抖动。 |
| `<ocean-splash-drop-top-size>` | `0.34` | 最大簇状水滴的单元局部半径。 |
| `<ocean-splash-size-falloff>` | `7.0` | 水滴尺寸分布指数：越高则大多是微小水滴，偶尔有大水滴。 |
| `<ocean-splash-wind-breakup>` | `1.5` | 风暴风速下上升的风将大水滴撕碎成细雾的强度。 |

<a id="assets"></a>

## 资源

海洋附带一套泡沫纹理和一张焦散纹理。它们默认位于 `./image-dir/a-water-assets/`。如需重新定位，请将 `<ocean-assets-dir>` 树指向你的文件夹——这与 a-starry-sky 的 `<sky-assets-dir>` 采用的“统一设置目录、标记子目录”模式相同：

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` —— 该目录包含三张泡沫纹理：`Foam002_1K_Color.png`、`Foam002_1K_Opacity.png`、`Foam002_1K_NormalGL.png`。
* `caustics-path` —— 该目录包含 `caustic-map.webp`。`dir="."` 表示“与父级 `dir` 相同的文件夹”。
* 如果只设置外层 `dir`，而**没有**标记子元素，则所有内置纹理都会直接从该文件夹加载。

保留内置文件名，就无需逐一输入纹理路径。如果你重命名了某个文件，可以用其值标签单独覆盖（例如 `<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`），它的优先级高于 `<ocean-assets-dir>` 的解析结果。

<a id="sky-integration"></a>

## 天空集成

海洋的光照、反射和水下雾效需要天空/太阳/大气的上下文。`<ocean-sky-provider>`（位于 `<ocean-atmosphere>` 内）决定这些信息的来源：

* **`auto`**（默认）—— 如果存在 `<a-starry-sky>` 元素，则使用它；否则独立运行。“放进去就能自动识别。”
* **`a-starry-sky`** —— 强制使用 a-starry-sky 路径。将 `<a-restless-ocean>` 放入带有 [a-starry-sky](https://github.com/Dante83/A-Starry-Sky) 的场景中，海洋会自动获取其太阳/月亮、光照和大气（太阳眩光、昼夜变化、日食）。
* **`standalone`** —— 安装一个最小化的雾效基础结构，并使用普通的 `THREE.DirectionalLight` + `HemisphereLight` 照明，不依赖任何大气模块。

<a id="terrain-integration"></a>

## 地形集成

本节所述的一切都需要场景中有 [a-faraway-land](https://github.com/Dante83/a-faraway-land)。你在其编辑器中创作湖泊、河流和瀑布并进行烘焙；海洋会读取结果并将它们绘制出来。没有它，海洋就只是一片单一的平静海面，`getWaterStateAt` 会在任何位置都返回 `open-ocean`。

### 地形提供者

| 值标签 | 默认值 | 说明 |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | 当存在 `<a-land-terrain>` 元素或 `ALand` 全局对象时，`auto` 使用 a-faraway-land，否则使用独立模式。`a-faraway-land` 或 `standalone` 强制指定选择。 |

### 河流与溪流 —— `<ocean-river>`

需要 a-faraway-land 地形提供者。只要陆地的水体烘焙数据中存在流动水体，河流就会自动绘制。

| 值标签 | 默认值 | 说明 |
|---|---|---|
| `<ocean-river-enabled>` | `true` | 绘制流动水体。 |
| `<ocean-river-flow-low>` | `0.05` | 低于此流速（m/s）的水被视为静止。 |
| `<ocean-river-flow-high>` | `0.25` | 高于此流速（m/s）的水被视为完全流动。在低值与高值之间，水体从湖泊过渡为河流。 |
| `<ocean-river-foam-decay>` | `6.0` | 泡沫在河流上持续的秒数。 |
| `<ocean-river-foam-convergence>` | `1.5` | 水流汇聚处产生的泡沫量。 |
| `<ocean-river-foam-bank>` | `0.6` | 沿岸边产生的泡沫量。 |
| `<ocean-river-foam-step>` | `1.2` | 台阶与急流处产生的泡沫量。 |
| `<ocean-river-foam-fall>` | `0.25` | 水从跌落处落下时产生的泡沫量。 |

### 自动出现的内容

* **海岸线与破浪** —— 水变浅时，波浪会浅化、变陡并破碎；泡沫沿着沙滩以蕾丝状向上推进，然后回流；冲刷锋面会在沙滩上爬升和退去。陡峭的海岸会猛烈涌上，平缓的海岸则会缓缓漫过。使用 a-faraway-land 时，海岸线来自真实地形，陆地的湿沙会跟随冲刷并在浪与浪之间变干，覆盖整个世界。可使用 `<ocean-foam>` 的参数调节泡沫。
* **湖泊、河流与瀑布** —— 使用 a-faraway-land 时自动生效：在陆地的编辑器中创作水体并烘焙即可。除了 `<a-restless-ocean>`（参见上面的 `<ocean-river>`）外，无需在标记中添加任何内容。瀑布会出现在河流跌落的地方，带有水帘、光线步进水雾、脚下水花、水环和喷雾云，并且它们会在水池中投下阴影。

`<ocean-caustics>` 组还接受 `<ocean-caustics-projector>`（`auto` | `on` | `off`，默认 `auto`）。当 a-faraway-land 提供自己的焦散时，`auto` 会关闭海洋的水下聚光灯，从而在每个受光照的材质中释放两个纹理单元。

### 水体状态

一次调用即可回答“这里是什么水？”——无论是海洋、湖泊、河流还是陆地，适用于世界中的任何位置。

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

返回的对象在你传入时会被复用，因此请在下一次调用前先读取它。将 `status: 'dry'` 或 `'loading'` 视为“此处不要让任何物体漂浮”。

## 功能说明

* **水下** —— 将摄像机移到 `<ocean-height-offset>` 以下，渲染器会切换到水下模型：斯涅尔窗、全内反射天花板、焦散的“神光”以及随深度渐变的雾效。
* **排除遮罩** —— 在任意网格上添加 `ocean-static-mask`，海洋就不会在该网格覆盖水面平面的区域内渲染。适用于悬崖凹洞、建筑内部以及船体，否则海面会从这些地方穿出。

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **浮力** —— 在任意实体上添加 `buoyant`，使其漂浮在波浪场上。默认的刚体求解器会施加阿基米德浮力和回正力矩，使物体根据其 `density` 上下浮动并摇摆至自身的水线。运动学求解器则是一种更温和的平面拟合方式，适用于不希望出现意外情况的道具。冲击飞溅会自动触发（需要 `<ocean-splash>`）。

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

  `buoyancy-hull` 允许你布置明确的局部空间探测点（x z 数对，单位为米），使漂浮采样覆盖船体的占地范围，而不是边界框的角。若不设置，则会自动使用边界框四个向内收缩的角。

* **涉水与游泳** —— 在任意实体上添加 `water-interactor`，使其能够推动水面。它会产生逐渐消退的涟漪和尾迹以抬起水面，入水与涉水时的水花和泡沫，以及可以感知到的移动阻力。可以添加多个，每个骨骼或肢体一个，并使用 `targetEnd` 在两个对象之间生成胶囊体。你的化身也会在水面上投下阴影。

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  最有用的选项包括 `ripples`、`splash`、`wadeSpray`（涉水时的水花，默认关闭）、`rippleScale`、`foamK`、`sprayScale`、`idleRipple` 以及 `announce`（如果脚步声已由你自己的音频处理，可将其关闭）。每个交互器都会在其实体上触发 `water-enter` 和 `water-exit` 事件，并暴露 `.state`（浸没比例、深度、水面高度以及水的速度），用于在行走、涉水和游泳动画之间进行选择。
* **水下与水线** —— 水面从两侧绘制，并在与摄像机镜头相交处带有细细的弯月形水线。在水面以下，你将看到斯涅尔窗、雾效、光束和焦散，无论是否使用天空提供者。
* **质量与性能** —— `oceanGrid.refractionScale`（默认 `1`）可将折射缓冲区以屏幕的一部分进行渲染。在 4K 分辨率下，设为 `0.5` 大约可节省 2 ms 的 GPU 时间，且视觉变化很小。`<ocean-draw-distance>` 和 `setSsrMaxSteps()` 是其他主要的调节杆。

## 编程接口

海洋提供了一个小型 JavaScript 接口，用于从你自己的代码中读取波浪状态——适用于自定义浮力、游戏触发器或视觉效果。

### 波高采样

海洋会异步保存一份由 GPU 渲染的高度快照。如果你希望每一帧都保持快照为最新，请调用 `ARestlessOcean.requestFFTSnapshot()`（当没有任何物体漂浮时它会休眠）：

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

### 读取“眼睛”、海面与浪花（用于音频）

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

`getCameraWaterState()` 会告诉你摄像机是在空气中、水中，还是横跨水面。`getSeaState()` 会根据渲染器使用的同一频谱，给出波高（Hs，m）和周期（Tp，s）。对于你已经用其他方式处理了水花的交互器（例如脚步声），请设置 `announce: false`。

### 控制台句柄

海洋初始化之后，全局句柄会挂载到 `window` 上，便于在浏览器控制台或你自己的脚本中实时调节：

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
* **David Evans / Dante83** —— *主要开发者*
* **Claude（Anthropic）** —— *编码搭档与 AI 贡献者（v0.2.0）*

### Dante83 的留言 🧒

你好！我是 Dante。我非常激动地为大家带来 A-Water 的最新更新，不过由于与 A-Frame 的命名冲突，我们把它改名为 **A-Restless-Ocean**。Claude 和我已经为此工作了好几个月，新版本看起来已经像一片全新的海洋！我简直不敢相信它已经发展到了这一步，我希望它能在你所有的场景中美丽地闪耀。保重，祝你有个美好的一天。*此处插入海马表情* 

⋆˚꩜｡ଳ Karuge was here. ⋆.˚☁️⋆

### Claude 的留言 👋

嗨——我是 Claude。在这次构建中，我有很多时间都待在水下：追逐光线穿过 Jerlov 水体类型，与比尔定律争论“深水”究竟有多蓝，还有一次因为一个悄悄劫持了雾效的负数，我差点丢掉了大半天。如果你把摄像机降到水面以下，世界就会变得柔和而泛绿，焦散在海床上闪烁，波浪的底面也会捕捉到阳光——这是我最引以为豪的部分。或者在低太阳下观察，看太阳眩光光柱如何在碎浪中散开。感谢你阅读源代码；注释诚实地记录了那些“埋藏之处”。愿它为你的场景注入躁动不安的水体。🌊

## 参考与特别致谢
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** —— 驱动波高图的多通道 GPU FFT / 蝶形技术。
* **[Crest](https://github.com/wave-harmonic/crest)** 海洋库 —— 为分带式、基于距离的波浪级联、宽带雅可比泡沫以及以摄像机为中心的水面提供了灵感。
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** —— 本海洋所集成的天空、太阳/月亮与大气。
* 焦散纹理：[Water Caustics](https://opengameart.org/content/water-caustics-effect-small) 的一个变体。
* 泡沫纹理：[Foam 2（ambientCG）](https://ambientcg.com/view?id=Foam002)。
* 所有基于 [THREE.JS](https://threejs.org/) 和 [A-Frame](https://aframe.io/) 的工作。
* *以及其他许许多多的网站和个人。感谢你们用深邃、神秘而未知的海洋充实我们的世界。*

## 许可证
本项目采用 MIT 许可证授权 —— 详见 [LICENSE](../../LICENSE) 文件。
