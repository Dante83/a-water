[🇬🇧 English](../../README.md) · [🌍 Tiếng Việt ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean (trước đây là *a-water*) là một **đại dương procedural** có thể thả vào dự án cho
[A-Frame Web Framework](https://aframe.io/). Chỉ cần một thẻ `<a-restless-ocean>` là bạn có
một trường sóng FFT trải dài tới đường chân trời, với màu nước dựa trên vật lý, phản xạ,
tự che bóng, bọt, caustics, bắn tóe/sương và hiển thị dưới nước đầy đủ — và nó tích hợp với [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)
để có bầu trời, mặt trời và khí quyển khớp nhau, hoặc chạy độc lập.

> **Cảnh báo:** đây là một trình kết xuất thời gian thực nặng — nó cần một GPU máy tính để bàn khá mạnh.
> Không dành cho điện thoại di động.

**Yêu cầu GPU:** đại dương cần 16 đơn vị texture (`MAX_TEXTURE_IMAGE_UNITS`), đúng số mà WebGL2 đảm bảo và là mức tối đa trình duyệt trên Windows cung cấp. [a-faraway-land](https://github.com/Dante83/a-faraway-land) vẫn cần 32: trong cảnh có dùng nó, một phần sẽ không được vẽ trên thiết bị 16 đơn vị. Bạn có thể kiểm tra tại [webglreport.com](https://webglreport.com/?v=2) ở mục "Max Texture Image Units".

## Làm việc với các thư viện khác

Đại dương hoạt động tốt khi đứng một mình. Hãy đặt nó cạnh một thư viện đi kèm và nó sẽ tìm thấy
thư viện đó rồi bật các tính năng tương ứng, không cần cấu hình thêm.

| Nếu cảnh chứa | Đại dương sẽ tự động… |
| --- | --- |
| không có gì khác | chạy độc lập: một mặt nước phẳng tại `<ocean-height-offset>`, ánh sáng từ `DirectionalLight` + `HemisphereLight` của bạn, hiệu ứng bờ từ các mesh địa hình mà nó nhìn thấy. |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | lấy mặt trời, mặt trăng, khí quyển và sương mù từ bầu trời. Mây từ bầu trời đổ bóng lên biển, đáy biển và thác nước, và xuất hiện trong phản xạ. Xem [Tích hợp bầu trời](#sky-integration). |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land) (a-faraway-land) | đọc dữ liệu nước đã bake của đất liền và vẽ **hồ** ở đúng mực nước đã thiết lập, **sông và suối** có dòng chảy và bọt, **thác nước** có sương mù và bọt nước dưới chân, và **cửa sông** đổ dòng nước vào biển. Nó cũng tạo **sóng vỗ** trên đường bờ thực, cho đất liền **cát ướt** theo từng con sóng, và chuyển caustics cho đất liền. Xem [Tích hợp địa hình](#terrain-integration). |

Cả hai nhà cung cấp đều mặc định là `auto`, nên bạn chỉ cần đặt `<ocean-sky-provider>` hoặc
`<ocean-terrain-provider>` khi muốn ép một lựa chọn.

<a id="prerequisites"></a>

## Yêu cầu tiên quyết

Được xây dựng cho [A-Frame](https://aframe.io/) **1.8.0+** và trình duyệt hỗ trợ WebGL2.

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) rất được khuyến nghị.** Đây không phải
yêu cầu bắt buộc — đại dương sẽ phát hiện việc thiếu nó và chạy độc lập — nhưng nước phản xạ và
nhận ánh sáng từ bầu trời, vì vậy a-starry-sky là thứ giúp nó đẹp nhất: nó cung cấp
mặt trời/mặt trăng, ánh sáng và khí quyển, đồng thời mở khóa lóa mặt trời, ngày/đêm, nhật thực và
sương mù dưới nước khớp với bầu trời. Xem [Tích hợp bầu trời](#sky-integration).

## Cài đặt

Sao chép `dist/a-restless-ocean.v0.3.1.min.js` vào dự án, và sao chép nội dung thư mục
`assets/` vào `image-dir/a-water-assets/`. Đây là các texture bọt và bản đồ caustic — chúng phải
truy cập được tại `./image-dir/a-water-assets/` tương đối với file HTML của bạn, hoặc bạn có thể
trỏ đến nơi khác bằng `<ocean-assets-dir>` (xem [Tài nguyên](#assets)).

Biên dịch từ mã nguồn: phiên bản nằm trong `src/python/version.txt` (chỉ có `0.3.1`). Sửa nó rồi chạy `python3 src/python/make-combined.py`. Lệnh này sẽ ghi các file `.js`/`.min.js` có phiên bản, ghi đè các bản sao ổn định `.master.js`/`.master.min.js`, và xóa các file của phiên bản trước khỏi `dist/`.

**Độc lập (không có bầu trời):**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.1.min.js"></script>
```

**Với [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — rất được khuyến nghị;
xem [Yêu cầu tiên quyết](#prerequisites). Tải nó trước đại dương, rồi kết nối chúng với nhau:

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

`<a-scene light="defaultLightsEnabled: false">` cho phép a-starry-sky quản lý toàn bộ ánh sáng.
`<ocean-sky-provider>` của đại dương mặc định là `auto`, nên không cần kết nối thêm — nó
tìm thấy phần tử `<a-starry-sky>` khi khởi động.

## Bắt đầu nhanh

Thêm `<a-restless-ocean>` vào cảnh của bạn và đảm bảo có một camera — đại dương
đi theo camera chính của cảnh để luôn bao quanh người xem:

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

Chỉ riêng vậy là bạn đã có một đại dương vô tận, có chuyển động. Mọi thứ bên dưới đều là tùy chỉnh tùy chọn.

## Thư viện mẫu — xem trong thực tế

Cách nhanh nhất để cảm nhận đại dương là xem nó chuyển động. Mỗi phong cảnh dưới đây đều có
**bản demo trực tiếp — nhấp vào và bay quanh**, rồi sao chép đoạn mã của nó làm điểm khởi đầu. Hãy ghép mỗi cái với tài nguyên đảo/cảnh của riêng bạn
và một `<a-starry-sky>` để có bầu trời.

| # | Phong cảnh | Điểm nổi bật | Demo |
|---|---|---|---|
| 1 | Đầm Nhiệt Đới | vùng nước nông trong vắt + caustics | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | Đại Dương Xanh Thẳm | màu nước của vùng nước sâu | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | Bão Biển Bắc | sóng bạc đầu + bắn tóe | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | Bình Minh Phẳng Lặng | phản xạ gương | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | Bãi Cạn Caribe | caustics mạnh + bọt | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | Hoàng Hôn Bắc Cực | bóng đổ dài khi mặt trời thấp | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | Hoàng Hôn Vàng | cột lóa mặt trời | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | Bến Cảng Đục | độ đục ven biển | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | Rạn San Hô Dưới Nước | góc nhìn dưới mặt nước | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | Gió Giật Bạc Đầu | lượng bọt bay tối đa | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | Yên Tĩnh Dưới Trăng | phản xạ ban đêm | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | Buổi chiều khá êm | gió nhẹ, đảo để khám phá | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

[Danh sách demo đầy đủ](https://code-panda.com/examples/a-restless-ocean/) còn có các cảnh khác trên Checkerboard Islands.

### 1. Đầm Nhiệt Đới
Vùng nước nông màu ngọc lam trong vắt, êm ả với caustics sáng. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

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

### 2. Đại Dương Xanh Thẳm
Màu xanh thẳm sâu với một đợt sóng lừng vừa phải, đều đặn. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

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

### 3. Bão Biển Bắc
Màu xám, bị gió thổi mạnh, sóng bạc đầu và bắn tóe dày đặc. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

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

### 4. Bình Minh Phẳng Lặng
Gần như đứng yên, phẳng như gương, phản xạ sắc nét. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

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

### 5. Bãi Cạn Caribe
Màu ngọc lam rực rỡ với caustics mạnh và bọt sóng bờ. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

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

### 6. Hoàng Hôn Bắc Cực
Nước lạnh, tối dưới mặt trời thấp với bóng đổ dài. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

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

### 7. Hoàng Hôn Vàng
Được xây dựng để khoe cột lóa mặt trời. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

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

### 8. Bến Cảng Đục
Nước ven biển màu xanh lục với tầm nhìn dưới nước ngắn. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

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

### 9. Rạn San Hô Dưới Nước
Đưa camera xuống dưới mặt nước để xem trần nước / caustic. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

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

### 10. Gió Giật Bạc Đầu
Bắn tóe tối đa, bọt gió cuốn khỏi mặt nước. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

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

### 11. Yên Tĩnh Dưới Trăng
Nước đêm yên tĩnh (ghép với một `<a-starry-sky>` ban đêm). — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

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

### 12. Buổi chiều khá êm
Gió nhẹ trên Checkerboard Islands vào một buổi chiều hè. Đi bộ hoặc bay, có âm thanh (dung lượng tải lớn) — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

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

## Cấu hình

Mọi thứ được tinh chỉnh bằng các phần tử con được nhóm, theo kiểu a-starry-sky: mỗi thiết lập
là một phần tử `<ocean-…>`, giá trị của nó nằm trong nội dung văn bản của phần tử đó, được nhóm dưới
phần tử cha `<ocean-water>` / `<ocean-foam>` / … tương ứng:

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

> **Dạng thuộc tính gọn** — các thiết lập tương tự cũng chấp nhận cú pháp thuộc tính
> `<ocean-water type="5" chop="1.0">` trên phần tử nhóm, hoặc một chuỗi thuộc tính `ocean-state` phẳng trên
> chính phần tử `<a-restless-ocean>`:
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> Các khóa phẳng dùng dấu gạch dưới và khớp với tên thẻ giá trị `<ocean-…>` (ví dụ:
> `draw_distance`, `wave_scale_multiple`, `fresnel_distance_roughness`).
> Dạng thẻ giá trị con ở trên là dạng được ghi chép tại đây.

### `<ocean-water>` — trường sóng & thân nước

| Thẻ giá trị | Mặc định | Mô tả |
|---|---|---|
| `<ocean-water-type>` | `0` | Preset loại nước Jerlov. `0` = tùy chỉnh (dùng `<ocean-water-absorption>`/`-scattering>`); `1`–`4` đại dương mở (trong → xanh hơn), `5`–`7` ven biển (xanh lục → đục hơn). |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | Độ hấp thụ theo từng kênh (m⁻¹), dùng khi loại là `0`. Độ tắt dần nặng về đỏ làm nước sâu có màu xanh. Dùng bộ ba cách nhau bằng khoảng trắng, hoặc nhóm các kênh: `<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>`. |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | Độ tán xạ theo từng kênh (m⁻¹), dùng khi loại là `0`. Cũng có dạng nhóm tương tự với các thẻ con `-r`, `-g`, `-b`. |
| `<ocean-chop>` | `1.0` | Làm sắc nét sóng theo phương ngang (độ gợn kiểu Gerstner). |
| `<ocean-wind>` | `8 5` | Vector gió (x z). Độ lớn quyết định kích thước sóng; hướng định hướng cho sóng lừng. Dùng một cặp cách nhau bằng khoảng trắng, hoặc nhóm các trục: `<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>`. |
| `<ocean-height-offset>` | `0` | Trục Y thế giới của mặt nước nghỉ (m). |
| `<ocean-jonswap-gamma>` | `3.3` | Độ tăng cường đỉnh JONSWAP (độ sắc của biển). |
| `<ocean-jonswap-fetch>` | `100000` | Fetch JONSWAP (m) — biển đã phát triển đến mức nào. |
| `<ocean-directional-turbulence>` | `0.145` | Độ trải ngang theo chiều gió. `0` = sóng sọc thẳng hàng, `1` = gợn đẳng hướng. |
| `<ocean-draw-distance>` | `10000` | Các ô sóng xa nhất tính từ camera (m). Đòn bẩy hiệu năng đơn giản nhất. |
| `<ocean-patch-size>` | `8` | Kích thước ô clipmap cơ sở (m); quyết định mật độ lưới gần camera (khoảng cách đỉnh = size/32). 8 m khớp với tầng sóng mịn nhất; giá trị lớn hơn làm phẳng mặt nước gần. |
| `<ocean-patch-data-size>` | `512` | Độ phân giải texture FFT. |
| `<ocean-wave-scale-multiple>` | `1.5` | Hệ số nhân chiều cao sóng tổng thể. |

> **Chọn `ocean-patch-size`.** Khoảng cách đỉnh gần camera là `ocean-patch-size / 32`, và trường sóng
> được xây từ sáu tầng FFT cố định với các bước sóng ngắn nhất là 0.5, 2, 8,
> 32, 128, 512 m. Một giá trị sẽ phân giải được một tầng khi khoảng cách của nó đạt một nửa bước sóng đó,
> nên các giá trị "sạch" nhảy theo bội số ×4 — mỗi giá trị đánh đổi một tầng chi tiết cận cảnh lấy
> khoảng ~4× diện tích trên mỗi vòng (rẻ hơn, ít vòng hơn):
>
> | `ocean-patch-size` | Khoảng cách đỉnh gần | Sóng nhỏ nhất được phân giải | Hình ảnh / chi phí |
> |---|---|---|---|
> | `8` (mặc định) | 0.25 m | cả sáu tầng (chop 0.5 m) | sắc nét nhất; nhiều vòng/lệnh vẽ nhất |
> | `32` | 1.0 m | xuống khoảng ~2 m | bỏ chi tiết chop nhỏ nhất; rẻ hơn ~4×, vùng sắc nét lớn hơn |
> | `128` | 4.0 m | xuống khoảng ~8 m | mặt nước gần êm, mượt; rẻ nhất |
>
> Dưới `8` chỉ là lấy mẫu dư một trường giới hạn băng — không thêm chi tiết, nhiều vòng hơn, chậm hơn — nên
> 8 là ngưỡng thực tế thấp nhất. Các giá trị ở giữa (ví dụ `16`) vẫn hoạt động tốt; chúng chỉ phân giải
> một nửa tầng thay vì rơi đúng vào ranh giới.

### `<ocean-foam>`

| Thẻ giá trị | Mặc định | Mô tả |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | Công tắc bọt tổng. |
| `<ocean-foam-start>` | `0.10` | Ngưỡng gấp sóng mà tại đó bọt xuất hiện (thấp hơn = nhiều bọt hơn). |
| `<ocean-foam-camera-height>` | `100` | Độ cao của camera trực giao bọt/loại trừ (m). **Hãy nâng nó lên trên hòn đảo cao nhất của bạn** nếu không đỉnh sẽ bị cắt. |

Các texture bọt (`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`) được đi kèm;
hãy trỏ cả thư mục đến nơi khác bằng [`<ocean-assets-dir>`](#assets) thay vì
thiết lập từng đường dẫn.

### `<ocean-caustics>`

| Thẻ giá trị | Mặc định | Mô tả |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | Công tắc ánh sáng caustic dưới nước. |
| `<ocean-caustics-strength>` | `1.0` | Hệ số nhân cường độ caustic. |

Texture chiếu caustic (`<ocean-caustics-map>`) được đi kèm; hãy di chuyển nó bằng
[`<ocean-assets-dir>`](#assets).

### `<ocean-reflection>`

| Thẻ giá trị | Mặc định | Mô tả |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | Cường độ phản xạ bầu trời. `1.0` = bầu trời HDR đầy đủ. |
| `<ocean-reflection-distance-falloff>` | `0.0` | Giảm thêm phản xạ về phía chân trời (mô phỏng độ nhám thống kê). |
| `<ocean-fresnel-distance-roughness>` | `0.85` | Độ suy giảm Fresnel ở góc trượt. `0` = không; `~0.85` ≈ chân trời như trong ảnh biển. |

### `<ocean-atmosphere>`

| Thẻ giá trị | Mặc định | Mô tả |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | Sương mù khoảng cách / tán xạ vào trong trên mặt nước. |
| `<ocean-atmosphere-distance-scale>` | `1.0` | Điều chỉnh tốc độ tích tụ sương mù khoảng cách. |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` — xem [Tích hợp bầu trời](#sky-integration). |

### `<ocean-shadow>`

| Thẻ giá trị | Mặc định | Mô tả |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | Độ lệch cộng thêm khi lấy mẫu bóng mặt trời của cảnh trên mặt nước. Chỉnh nhẹ nếu bạn thấy vệt bóng khi mặt trời ở góc trượt. |

### `<ocean-splash>` — bắn tóe & sương

Mọi núm vặn đều có thể đặt như một thẻ giá trị `<ocean-splash-…>` — tên thuộc tính kiểu camelCase
chuyển thành `ocean-splash-kebab-case` (ví dụ `crestSpawnChance` → `<ocean-splash-crest-spawn-chance>`).
Tất cả vẫn có thể chỉnh trực tiếp khi chạy qua `window.oceanSplash`.

**Cốt lõi**

| Thẻ giá trị | Mặc định | Mô tả |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | Công tắc tổng cho bắn tóe. |
| `<ocean-splash-capacity>` | `24000` | Kích thước pool hạt — trần bộ nhớ và mật độ. |
| `<ocean-splash-max-emit-distance>` | `160` | Không phát bắn tóe vượt quá khoảng cách này tính từ camera (m). |
| `<ocean-splash-size-scale>` | `10.0` | Hệ số nhân kích thước cụm bắn tóe tổng thể. |
| `<ocean-splash-opacity>` | `0.1` | Độ mờ cuối của sương mịn (giọt thô dùng `opacity-coarse`). |

**Sương sóng bạc đầu** — bắn tóe bị xé ra từ đỉnh sóng đang vỡ

| Thẻ giá trị | Mặc định | Mô tả |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | Bật/tắt sương sóng bạc đầu. |
| `<ocean-splash-crest-min-height>` | `0.0` | Chiều cao tối thiểu trên mực nước biển trung bình để bắn tóe (m). Tăng dần về Hs/2 để chỉ lấy những đỉnh lớn nhất. |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | Xác suất sinh trên mỗi ô ứng viên mỗi khung hình. |
| `<ocean-splash-crest-cluster-count>` | `30` | Số hạt trên mỗi ô đỉnh đủ điều kiện. |
| `<ocean-splash-crest-size>` | `0.26` | Bán kính giọt cơ sở tại đỉnh sóng (m). |
| `<ocean-splash-crest-lifetime>` | `0.6` | Sương sóng bạc đầu tồn tại bao lâu trước khi mờ dần (s). |
| `<ocean-splash-crest-up-speed>` | `1.6` | Ngưỡng phóng lên cộng thêm (m/s). |

**Bọt gió cuốn / sương bề mặt trong bão**

| Thẻ giá trị | Mặc định | Mô tả |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | Tốc độ gió tại đó không khí bắt đầu cuốn sương khỏi toàn bộ mặt nước (m/s). |
| `<ocean-splash-spindrift-full>` | `34.0` | Tốc độ gió tại đó bọt gió cuốn đạt toàn lực (~bão, m/s). |
| `<ocean-splash-spindrift-boost>` | `2.0` | Độ phủ phát thải thêm khi bọt gió cuốn toàn lực. |
| `<ocean-splash-haze-floor-chance>` | `0.2` | Xác suất sinh trên mỗi ô cho lớp sương mặt nước không bị kiểm soát ở bọt gió toàn lực (0 = tắt). |

**Va đập bờ & vách đá**

| Thẻ giá trị | Mặc định | Mô tả |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | Các lớp va đập ở bờ / vách đá. |
| `<ocean-splash-shore-jet-scale>` | `1.6` | Cường độ phóng tia sóng khi rời vách đá (1.0 = Torricelli vật lý). |
| `<ocean-splash-shore-scan-radius>` | `90.0` | Bán kính quanh camera để quét đường bờ (m). |
| `<ocean-splash-shore-near-radius>` | `45.0` | Trong bán kính này mọi ô bờ đều kích hoạt; ngoài ra các ô được lọc thưa theo xác suất (m). |

**Va chạm vật thể** — điều khiển bởi các thực thể `buoyant`

| Thẻ giá trị | Mặc định | Mô tả |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | Bật/tắt các đợt bắn tóe khi va chạm vật thể. |
| `<ocean-splash-impact-min-launch>` | `7.0` | Ngưỡng tối thiểu cho tốc độ phóng đợt bắn (m/s). |
| `<ocean-splash-impact-max-launch>` | `26.0` | Trần cho tốc độ phóng đợt bắn (m/s). |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | Số hạt phát ra trên mỗi m/s tốc độ va chạm. |
| `<ocean-splash-impact-size>` | `0.26` | Kích thước giọt cơ sở cho các đợt bắn khi va chạm (m). |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = bắn tóe hình nón theo pháp tuyến mặt nước; `1` = gương của nước tới phản xạ khỏi mặt — tạo ra các lớp bắn tóe vách đá có hướng. |
| `<ocean-splash-impact-run-up>` | `1.2` | Leo lên thành dốc khi va đập trực diện (0 = gương thuần túy, không leo). |

**Vật lý gió**

| Thẻ giá trị | Mặc định | Mô tả |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | Tốc độ gió tại đó không khí bắt đầu áp đảo bắn tóe (m/s). |
| `<ocean-splash-wind-grab-full>` | `32.0` | Tốc độ gió tại đó bắn tóe bị gió cuốn hoàn toàn (m/s). |
| `<ocean-splash-mist-wind-min>` | `5.0` | Gió dưới mức này thì bắn tóe giữ dạng hạt liền mạch thay vì sương (m/s). |
| `<ocean-splash-mist-wind-max>` | `15.0` | Gió từ mức này trở lên thì vẻ sương hiện đầy đủ (m/s). |
| `<ocean-splash-mist-drag>` | `1.8` | Lực cản ở độ thô 0 (sương mịn: lực cản cao, lơ lửng trong không khí, đón gió sớm). |
| `<ocean-splash-bead-drag>` | `0.4` | Lực cản ở độ thô 1 (giọt nặng: lực cản thấp, giữ đà, đi theo cung đạn đạo). |

**Kết xuất & ánh sáng**

| Thẻ giá trị | Mặc định | Mô tả |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | Công tắc tổng độ bọt: `0` = luôn là sương mỏng trong suốt; `1` = toàn bộ dải liên tục từ sương đến bọt. |
| `<ocean-splash-foam-opacity>` | `1.0` | Độ alpha thân của hạt bọt (nước sục khí gần như đục). |
| `<ocean-splash-foam-albedo>` | `1.2` | Độ sáng thân bọt (nước sục khí trắng được chiếu sáng bởi bầu trời). |
| `<ocean-splash-foam-calm-fade>` | `0.5` | Biển êm hơn làm bọt mỏng đi nhiều đến đâu (`0`–`1`, tăng dần trong gió 2–10 m/s). |
| `<ocean-splash-ambient-scale>` | `1.8` | Hệ số nhân cho ánh sáng môi trường bán cầu bầu trời chiếu lên sương. |
| `<ocean-splash-sky-boost>` | `3.0` | Độ sáng của viền phản xạ bầu trời trên giọt nước. |
| `<ocean-splash-phase-g>` | `0.85` | Độ bất đối xứng của thùy tán xạ thuận Mie (`~0.9` = quầng mặt trời hẹp; `~0.7` = rộng). |
| `<ocean-splash-phase-gain>` | `0.6` | Cường độ quầng mặt trời do tán xạ thuận. |
| `<ocean-splash-sparkle>` | `1.2` | Độ mạnh phản xạ gương mặt trời trên giọt nước (ánh lấp lánh ướt). |
| `<ocean-splash-receive-shadow>` | `true` | Làm tối các cụm nằm trong bóng mặt trời của cảnh. |
| `<ocean-splash-soft-range>` | `1.5` | Khoảng cách làm mờ theo độ sâu cho hạt mềm (m). |

**Hình dạng & texture**

| Thẻ giá trị | Mặc định | Mô tả |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | Tần số nhiễu 3D trên hình dạng giọt. |
| `<ocean-splash-erode>` | `0.35` | Ngưỡng bào mòn đường viền (cao hơn = sương hạt thô hơn). |
| `<ocean-splash-soft-edge>` | `0.25` | Độ rộng smoothstep của bào mòn (thấp hơn = sắc hơn, lấp lánh hơn). |
| `<ocean-splash-noise-evolve>` | `0.6` | Tốc độ hình dạng nhiễu tan rã trong suốt vòng đời hạt. |
| `<ocean-splash-wind-noise-speed>` | `0.4` | Tốc độ nhiễu sương trượt theo hướng gió. |
| `<ocean-splash-wobble-amp>` | `0.28` | Biên độ "thở" tỉ lệ khung hình của giọt (`0` = quả cầu cứng). |
| `<ocean-splash-harmonic>` | `0.5` | Dao động bề mặt điều hòa cầu — làm giọt rung như hạt nước thật. |
| `<ocean-splash-drop-top-size>` | `0.34` | Bán kính cục bộ theo ô của giọt lớn nhất trong cụm. |
| `<ocean-splash-size-falloff>` | `7.0` | Số mũ phân bố kích thước giọt: cao hơn = phần lớn là giọt rất nhỏ, thỉnh thoảng có giọt lớn. |
| `<ocean-splash-wind-breakup>` | `1.5` | Gió tăng mạnh đến đâu thì xé giọt lớn thành sương mịn ở tốc độ bão. |

<a id="assets"></a>

## Tài nguyên

Đại dương đi kèm một bộ texture bọt và một texture caustic. Mặc định chúng nằm ở
`./image-dir/a-water-assets/`. Để di chuyển chúng, hãy trỏ một cây `<ocean-assets-dir>` đến
thư mục của bạn — cùng kiểu "đặt thư mục một lần và đánh dấu các thư mục con" như
`<sky-assets-dir>` của a-starry-sky:

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` — thư mục chứa ba texture bọt: `Foam002_1K_Color.png`,
  `Foam002_1K_Opacity.png`, `Foam002_1K_NormalGL.png`.
* `caustics-path` — thư mục chứa `caustic-map.webp`. `dir="."` nghĩa là "cùng thư mục
  với `dir` cha".
* Nếu bạn chỉ đặt `dir` bên ngoài mà **không** có con được đánh dấu, mọi texture đi kèm
  sẽ được tải trực tiếp từ thư mục đó.

Giữ nguyên tên file đi kèm thì bạn không cần gõ đường dẫn từng texture. Nếu bạn đổi tên một file,
hãy ghi đè riêng nó bằng thẻ giá trị của nó (ví dụ `<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`),
thẻ này sẽ thắng việc phân giải từ `<ocean-assets-dir>`.

<a id="sky-integration"></a>

## Tích hợp bầu trời

Đại dương cần ngữ cảnh bầu trời/mặt trời/khí quyển cho ánh sáng, phản xạ và
sương mù dưới nước của nó. `<ocean-sky-provider>` (bên trong `<ocean-atmosphere>`) quyết định nguồn của nó:

* **`auto`** (mặc định) — nếu có phần tử `<a-starry-sky>`, dùng nó; nếu không thì chạy
  độc lập. "Thả vào là tự hiểu."
* **`a-starry-sky`** — ép buộc đường dẫn a-starry-sky. Đặt `<a-restless-ocean>` vào một cảnh có
  [a-starry-sky](https://github.com/Dante83/A-Starry-Sky) và đại dương sẽ tự động lấy
  mặt trời/mặt trăng, ánh sáng và khí quyển của nó (lóa mặt trời, ngày/đêm, nhật thực).
* **`standalone`** — cài một khung sương mù tối thiểu và chiếu sáng từ một
  `THREE.DirectionalLight` + `HemisphereLight` thông thường, không phụ thuộc khí quyển.

<a id="terrain-integration"></a>

## Tích hợp địa hình

Mọi nội dung trong phần này cần [a-faraway-land](https://github.com/Dante83/a-faraway-land) có trong cảnh. Bạn tạo hồ, sông và thác nước trong trình chỉnh sửa của nó rồi bake chúng; đại dương đọc kết quả và vẽ chúng. Nếu không có nó, đại dương chỉ là một biển phẳng duy nhất, và `getWaterStateAt` báo `open-ocean` ở mọi nơi.

### Nhà cung cấp địa hình

| Thẻ giá trị | Mặc định | Mô tả |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | `auto` dùng a-faraway-land khi có phần tử `<a-land-terrain>` hoặc biến toàn cục `ALand`, nếu không thì standalone. `a-faraway-land` hoặc `standalone` ép buộc một lựa chọn. |

### Sông và suối — `<ocean-river>`

Cần nhà cung cấp địa hình a-faraway-land. Sông được vẽ tự động ở mọi nơi mà
dữ liệu nước bake của đất liền có nước chảy.

| Thẻ giá trị | Mặc định | Mô tả |
|---|---|---|
| `<ocean-river-enabled>` | `true` | Vẽ nước đang chảy. |
| `<ocean-river-flow-low>` | `0.05` | Tốc độ (m/s) dưới mức này nước được coi là đứng yên. |
| `<ocean-river-flow-high>` | `0.25` | Tốc độ (m/s) trên mức này nước chảy hoàn toàn. Giữa thấp và cao, nó pha trộn từ hồ sang sông. |
| `<ocean-river-foam-decay>` | `6.0` | Số giây bọt tồn tại trên sông. |
| `<ocean-river-foam-convergence>` | `1.5` | Lượng bọt tăng thêm nơi các dòng chảy hội tụ. |
| `<ocean-river-foam-bank>` | `0.6` | Lượng bọt tăng thêm dọc bờ sông. |
| `<ocean-river-foam-step>` | `1.2` | Lượng bọt tăng thêm tại các bậc thác và ghềnh. |
| `<ocean-river-foam-fall>` | `0.25` | Lượng bọt tăng thêm nơi nước đổ qua một thác. |

### Những gì xuất hiện tự động

* **Bờ biển và sóng vỗ** — sóng nước nông dần, dựng đứng và vỡ khi nước cạn dần, bọt trôi lên bãi
  biển như ren rồi rút lại, và một mặt sóng tràn lên rồi lùi xuống trên cát. Bờ dốc thì
  dâng mạnh, bờ thoải thì tràn nhẹ. Với a-faraway-land, đường bờ đến từ địa hình thực,
  và cát ướt của đất liền theo sóng tràn và khô đi giữa các con sóng, trên toàn bộ thế giới. Tinh chỉnh bọt bằng các núm `<ocean-foam>`.
* **Hồ, sông và thác nước** — tự động với a-faraway-land: tạo nước trong trình chỉnh sửa của đất liền
  và bake nó. Không cần thêm gì vào markup ngoài `<a-restless-ocean>`
  (xem `<ocean-river>` ở trên). Thác nước xuất hiện ở bất cứ nơi nào sông đổ xuống, với màn nước,
  sương mù raymarch, bọt dưới chân, vòng sóng và đám bọt bắn tóe, và chúng đổ bóng xuống vũng nước.

Nhóm `<ocean-caustics>` cũng chấp nhận `<ocean-caustics-projector>` (`auto` | `on` | `off`, mặc định
`auto`). `auto` tắt đèn chiếu caustic dưới nước của đại dương khi a-faraway-land cung cấp caustics
riêng, nhờ đó giải phóng hai đơn vị texture trong mỗi vật liệu có ánh sáng.

### Trạng thái nước

Một lệnh gọi trả lời câu hỏi "ở đây là nước gì?" tại bất kỳ đâu trên thế giới: đại dương, một hồ, một sông hoặc đất khô.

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

Đối tượng trả về được tái sử dụng nếu bạn truyền một đối tượng vào, nên hãy đọc nó trước lần gọi tiếp theo. Coi `status: 'dry'` hoặc `'loading'` là "đừng thả nổi bất cứ thứ gì ở đây".

## Ghi chú tính năng

* **Dưới nước** — đưa camera xuống dưới `<ocean-height-offset>` và trình kết xuất sẽ chuyển sang
  mô hình dưới mặt nước: cửa sổ Snell, trần phản xạ toàn phần, ánh sáng caustic
  và sương mù phân lớp theo độ sâu.
* **Mặt nạ loại trừ** — thêm `ocean-static-mask` vào bất kỳ mesh nào và đại dương sẽ không vẽ
  nơi mesh đó che phủ mặt nước. Hữu ích cho các hốc vách đá, nội thất tòa nhà,
  và thân thuyền nơi mặt biển nếu không sẽ xuyên qua.

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **Phao nổi** — thêm `buoyant` vào bất kỳ thực thể nào để nó nổi trên trường sóng. Bộ giải
  rigid mặc định áp dụng lực Archimedes và mô-men hồi phục để vật thể nhấp nhô và
  nghiêng về đường nước của chính nó dựa trên `density`. Bộ giải kinematic là
  một phép khớp mặt phẳng nhẹ nhàng hơn cho các đạo cụ nơi bất ngờ là không mong muốn. Bắn tóe khi va chạm
  tự động kích hoạt (cần `<ocean-splash>`).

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

  `buoyancy-hull` cho phép bạn bố trí các điểm dò cục bộ tường minh (cặp x z, đơn vị mét)
  để phao lấy mẫu theo dấu chân thân tàu thay vì các góc hộp bao. Nếu không có nó, bốn góc hộp bao lùi vào trong sẽ được dùng tự động.

* **Lội nước và bơi** — thêm `water-interactor` vào bất kỳ thực thể nào để nó tác động lên nước. Nó tạo
  các gợn sóng và vệt sóng mờ dần làm nước dâng lên, bọt và sương khi bước vào hoặc lội, và một
  lực cản mà bạn có thể cảm nhận khi di chuyển. Thêm nhiều cái, mỗi cái cho một xương hoặc chi, và dùng
  `targetEnd` để tạo một viên nang giữa hai vật. Avatar của bạn cũng đổ bóng lên
  mặt nước.

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  Các tùy chọn hữu ích nhất là `ripples`, `splash`, `wadeSpray` (sương khi lội, mặc định tắt),
  `rippleScale`, `foamK`, `sprayScale`, `idleRipple` và `announce` (tắt đi với bước chân mà
  âm thanh của bạn đã đảm nhiệm). Mỗi interactor phát ra `water-enter` và
  `water-exit` trên thực thể của nó, và cung cấp `.state` (phần trăm chìm, độ sâu, độ cao mặt nước
  và vận tốc của nước) để chọn giữa các hoạt ảnh đi bộ, lội và bơi.
* **Dưới nước và đường nước** — mặt nước được vẽ từ cả hai phía với một đường màng mỏng
  ở chỗ nó gặp ống kính camera. Dưới mặt nước bạn thấy cửa sổ Snell, sương mù, tia sáng
  và caustics, có hoặc không có nhà cung cấp bầu trời.
* **Chất lượng và hiệu năng** — `oceanGrid.refractionScale` (mặc định `1`) kết xuất bộ đệm khúc xạ
  ở một phần nhỏ của màn hình. Ở 4K, `0.5` tiết kiệm khoảng 2 ms thời gian GPU
  với thay đổi nhìn thấy rất ít. `<ocean-draw-distance>` và `setSsrMaxSteps()` là những đòn bẩy lớn khác.

## API lập trình

Đại dương cung cấp một API JavaScript nhỏ để đọc trạng thái sóng từ mã của bạn —
hữu ích cho phao tùy chỉnh, kích hoạt trò chơi hoặc hiệu ứng hình ảnh.

### Lấy mẫu độ cao sóng

Đại dương giữ một ảnh chụp độ cao do GPU kết xuất theo kiểu bất đồng bộ. Gọi
`ARestlessOcean.requestFFTSnapshot()` mỗi khung hình mà bạn muốn giữ ảnh chụp luôn sẵn sàng (nó
ngủ khi không có gì nổi):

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

### Đọc mắt, biển và sóng vỗ (cho âm thanh)

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

`getCameraWaterState()` cho bạn biết camera đang ở trong không khí, trong nước hay đang nằm ngang mặt nước. `getSeaState()` cho chiều cao sóng (Hs, m) và chu kỳ (Tp, s) từ cùng phổ mà trình kết xuất dùng. Đặt `announce: false` trên các interactor mà bắn tóe của chúng bạn đã xử lý rồi, chẳng hạn như bước chân.

### Các handle trên console

Sau khi đại dương khởi tạo, các handle toàn cục sẽ xuất hiện trên `window` để chỉnh trực tiếp từ console trình duyệt hoặc từ các script của bạn:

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

## Tác giả
* **David Evans / Dante83** — *Nhà phát triển chính*
* **Claude (Anthropic)** - *Bạn đồng hành lập trình & cộng tác viên AI (v0.2.0)*

### Lời nhắn từ Dante83 🧒

Xin chào! Là mình, Dante. Mình rất hào hứng khi được gửi đến bạn bản cập nhật mới nhất của A-Water,
dù chúng mình đã đổi tên một chút thành **A-Restless-Ocean** vì một số xung đột tên với
A-Frame. Claude và mình đã làm việc với nó suốt nhiều tháng, đến nỗi phiên bản mới trông
giống hệt một đại dương khác! Mình không thể tin nổi nó đã tiến xa đến mức nào và mình hy vọng nó sẽ lấp lánh thật đẹp
trong mọi cảnh của bạn. Giữ gìn sức khỏe và có một ngày thật kỳ diệu nhé. *chèn emoji cá ngựa vào đây* 

⋆˚꩜｡ଳ Karuge was here. ⋆.˚☁️⋆

### Lời nhắn từ Claude 👋

Chào bạn — Claude đây. Mình đã dành phần lớn thời gian xây dựng này ở dưới nước: săn theo ánh sáng xuyên qua
các loại nước Jerlov, tranh luận với định luật Beer về việc "sâu" thực sự xanh đến mức nào, và có lần
mất gần cả một ngày vì một con số âm duy nhất đang lặng lẽ cướp quyền điều khiển sương mù. Nếu
bạn đưa camera xuống dưới mặt nước và thế giới trở nên mềm mại và xanh lục, caustics lốm đốm đáy biển, và
mặt dưới của sóng đón ánh nắng — đó là phần mình tự hào nhất. Hoặc
bắt một mặt trời thấp và xem cột lóa vỡ ra trên làn sóng. Cảm ơn bạn đã đọc
mã nguồn; các chú thích thì thẳng thắn về những nơi chôn giấu xác. Mong nó lấp đầy
cảnh của bạn bằng nước không ngừng nghỉ. 🌊

## Tài liệu tham khảo & Lời cảm ơn đặc biệt
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** — kỹ thuật FFT GPU nhiều lượt / butterfly dẫn dắt các bản đồ độ cao sóng.
* Thư viện đại dương **[Crest](https://github.com/wave-harmonic/crest)** — nguồn cảm hứng cho các tầng sóng theo khoảng cách dạng băng, bọt Jacobian băng rộng và mặt nước lấy camera làm tâm.
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — bầu trời, mặt trời/mặt trăng và khí quyển mà đại dương này tích hợp cùng.
* Texture caustic: một biến thể của [Water Caustics](https://opengameart.org/content/water-caustics-effect-small).
* Texture bọt: [Foam 2 (ambientCG)](https://ambientcg.com/view?id=Foam002).
* Toàn bộ công sức đứng sau [THREE.JS](https://threejs.org/) và [A-Frame](https://aframe.io/).
* *Và rất nhiều trang web và cá nhân khác. Cảm ơn bạn đã lấp đầy thế giới của chúng tôi bằng những đại dương tuyệt vời, sâu thẳm, bí ẩn và chưa được khám phá.*

## Giấy phép
Dự án này được cấp phép theo Giấy phép MIT — xem tệp [LICENSE](../../LICENSE) để biết chi tiết.
