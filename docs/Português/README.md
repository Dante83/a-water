[🇬🇧 English](../../README.md) · [🌍 Português ▾](../README.md)

# A-Restless-Ocean

A-Restless-Ocean (antes *a-water*) é um **oceano procedural** de encaixe direto para o
[A-Frame Web Framework](https://aframe.io/). Uma única tag `<a-restless-ocean>` oferece
um campo de ondas FFT que se estende até o horizonte, com cor de água fundamentada na física,
reflexos, autossombreamento, espuma, cáusticas, respingos/borrifos e renderização
subaquática completa — e integra-se com o [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)
para um céu, sol e atmosfera correspondentes, ou funciona de forma autônoma.

> **Aviso:** este é um renderizador em tempo real pesado — ele exige uma GPU de desktop razoavelmente potente.
> Não é destinado a telefones celulares.

**Requisito de GPU:** o oceano precisa de 16 unidades de textura (`MAX_TEXTURE_IMAGE_UNITS`), o número que o WebGL2 garante e o máximo que os navegadores oferecem no Windows. [a-faraway-land](https://github.com/Dante83/a-faraway-land) ainda precisa de 32: em uma cena que o utilize, algumas partes não serão desenhadas em um dispositivo com 16 unidades. Você pode verificar a sua em [webglreport.com](https://webglreport.com/?v=2), em "Max Texture Image Units".

## Trabalhando com outras bibliotecas

O oceano funciona bem por conta própria. Coloque-o ao lado de uma biblioteca irmã e ele a encontra e ativa os recursos correspondentes, sem nenhuma configuração extra.

| Se a cena contiver | O oceano automaticamente… |
| --- | --- |
| nada mais | funciona de forma autônoma: um plano de água plano em `<ocean-height-offset>`, luz do seu `DirectionalLight` + `HemisphereLight`, efeitos de costa a partir das malhas de terreno que ele consegue ver. |
| [`<a-starry-sky>`](https://github.com/Dante83/A-Starry-Sky) | obtém o sol, a lua, a atmosfera e a névoa do céu. As nuvens do céu projetam sombra sobre o mar, o leito marinho e as cachoeiras, e aparecem nos reflexos. Veja [Integração com o céu](#sky-integration). |
| [`<a-land-terrain>`](https://github.com/Dante83/a-faraway-land) (a-faraway-land) | lê o mapa de água do terreno e desenha **lagos** no nível definido pelo autor, **rios e riachos** com correnteza e espuma, **cachoeiras** com névoa e respingos nos pés, e **fozes de rios** que alimentam plumas no mar. Também molda a **arrebentação** na linha costeira real, dá à terra **areia molhada** que acompanha cada onda e entrega as cáusticas ao terreno. Veja [Integração com o terreno](#terrain-integration). |

Ambos os provedores usam `auto` por padrão, então você só define `<ocean-sky-provider>` ou
`<ocean-terrain-provider>` para forçar uma escolha.

<a id="prerequisites"></a>

## Pré-requisitos

Feito para [A-Frame](https://aframe.io/) **1.8.0+** e um navegador com suporte a WebGL2.

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
```

**[a-starry-sky](https://github.com/Dante83/A-Starry-Sky) é altamente recomendado.** Não é um
requisito obrigatório — o oceano detecta sua ausência e funciona de forma autônoma —, mas a água
reflete e recebe luz do céu, então o a-starry-sky é o que faz ele ficar no seu melhor: ele fornece
o sol/a lua, a iluminação e a atmosfera, e libera o brilho do sol na superfície, o ciclo dia/noite, eclipses e
a névoa subaquática correspondente. Veja [Integração com o céu](#sky-integration).

## Instalação

Copie `dist/a-restless-ocean.v0.3.1.min.js` para o seu projeto, e copie o conteúdo da
pasta `assets/` para `image-dir/a-water-assets/`. São as texturas de espuma e o mapa de cáusticas — elas devem
estar acessíveis em `./image-dir/a-water-assets/` em relação ao seu arquivo HTML, ou você pode
apontar para outro lugar com `<ocean-assets-dir>` (veja [Assets](#assets)).

Compilando a partir do código-fonte: a versão fica em `src/python/version.txt` (apenas `0.3.1`). Edite-o e execute `python3 src/python/make-combined.py`. Isso gera os `.js`/`.min.js` versionados, sobrescreve as cópias estáveis `.master.js`/`.master.min.js` e remove os arquivos da versão anterior de `dist/`.

**Autônomo (sem céu):**

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="path/to/a-restless-ocean.v0.3.1.min.js"></script>
```

**Com o [a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — fortemente recomendado;
veja [Pré-requisitos](#prerequisites). Carregue-o antes do oceano e depois conecte os dois:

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

`<a-scene light="defaultLightsEnabled: false">` permite que o a-starry-sky controle todas as luzes.
O `<ocean-sky-provider>` do oceano usa `auto` por padrão, então nenhuma configuração extra é necessária — ele
encontra o elemento `<a-starry-sky>` na inicialização.

## Início rápido

Adicione `<a-restless-ocean>` à sua cena e certifique-se de que há uma câmera — o oceano
segue a câmera principal da cena para que sempre cerque o observador:

```html
<a-scene>
  <a-entity camera look-controls wasd-controls position="0 1.6 0"></a-entity>
  <a-restless-ocean></a-restless-ocean>
</a-scene>
```

Só isso já lhe dá um oceano animado e infinito. Tudo o que vem abaixo é ajuste opcional.

## Galeria — veja em ação

A forma mais rápida de sentir o oceano é vê-lo se mover. Cada visual abaixo tem uma
**demonstração ao vivo — clique e voe pela cena**, depois copie o trecho dela como ponto de partida. Combine cada um com seus próprios assets de ilha/cena
e um `<a-starry-sky>` para o céu.

| # | Visual | Destaca | Demo |
|---|---|---|---|
| 1 | Lagoa Tropical | águas rasas cristalinas + cáusticas | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon) |
| 2 | Oceano Azul Aberto | cor do corpo d'água profundo | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean) |
| 3 | Tempestade no Mar do Norte | carneirinhos + borrifos | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm) |
| 4 | Amanhecer Vítreo | reflexos espelhados | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn) |
| 5 | Bancos do Caribe | cáusticas intensas + espuma | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals) |
| 6 | Crepúsculo Ártico | sombras longas de sol baixo | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight) |
| 7 | Ouro do Pôr do Sol | pilar de brilho do sol | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold) |
| 8 | Porto Turvo | turbidez costeira | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor) |
| 9 | Recife Subaquático | visão abaixo da superfície | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef) |
| 10 | Vendaval de Carneirinhos | máximo de borrifos levados pelo vento | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale) |
| 11 | Calmaria ao Luar | reflexo noturno | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm) |
| 12 | Tarde quase calma | brisa leve, ilhas para explorar | [▶](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm) |

A [lista completa de demos](https://code-panda.com/examples/a-restless-ocean/) também traz os outros visuais nas Checkerboard Islands.

### 1. Lagoa Tropical
Águas rasas turquesa, claras e calmas, com cáusticas brilhantes. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=tropical-lagoon)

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

### 2. Oceano Azul Aberto
Azul-marinho profundo com uma ondulação média constante. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=open-blue-ocean)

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

### 3. Tempestade no Mar do Norte
Cinza, açoitado pelo vento, com carneirinhos pesados e borrifos. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=north-sea-storm)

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

### 4. Amanhecer Vítreo
Quase parado, espelhado como vidro, com reflexos nítidos. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=glassy-dawn)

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

### 5. Bancos do Caribe
Turquesa vívido com cáusticas intensas e espuma na praia. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=caribbean-shoals)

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

### 6. Crepúsculo Ártico
Água fria e escura sob um sol baixo, com sombras longas. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=arctic-twilight)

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

### 7. Ouro do Pôr do Sol
Feito para mostrar o pilar de brilho do sol. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=sunset-gold)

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

### 8. Porto Turvo
Água costeira esverdeada com visibilidade subaquática curta. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=murky-harbor)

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

### 9. Recife Subaquático
Leve a câmera para abaixo da superfície para ver o teto / a vista de cáusticas. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=underwater-reef)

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

### 10. Vendaval de Carneirinhos
Borrifos no máximo, com spindrift se desprendendo da superfície. — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=whitecap-gale)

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

### 11. Calmaria ao Luar
Água noturna tranquila (combine com um `<a-starry-sky>` noturno). — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/ocean?scene=moonlit-calm)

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

### 12. Tarde quase calma
Uma brisa leve sobre as Checkerboard Islands numa tarde de verão. A pé ou voando, com som (download grande) — [demo](https://code-panda.com/examples/a-restless-ocean/v0.3.0/explorer?scene=semi-calm)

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

## Configuração

Tudo é ajustado com elementos filhos agrupados, à maneira do a-starry-sky: um elemento `<ocean-…>`
por configuração, com seu valor guardado como conteúdo de texto desse elemento, agrupado sob o
pai `<ocean-water>` / `<ocean-foam>` / … correspondente:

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

> **Forma compacta com atributos** — as mesmas configurações aceitam a sintaxe de atributos `<ocean-water type="5" chop="1.0">`
> no elemento de grupo, ou uma string de atributo `ocean-state` plana no próprio elemento `<a-restless-ocean>`:
>
> ```html
> <a-restless-ocean ocean-state="water_type: 5; chop: 1.0; wind_velocity: 8 5; height_offset: 0">
> </a-restless-ocean>
> ```
>
> As chaves planas usam sublinhados e correspondem aos nomes das tags de valor `<ocean-…>` (ex.: `draw_distance`, `wave_scale_multiple`, `fresnel_distance_roughness`).
> A forma de tags-filhas de valor acima é a documentada aqui.

### `<ocean-water>` — campo de ondas e corpo d'água

| Tag de valor | Padrão | Descrição |
|---|---|---|
| `<ocean-water-type>` | `0` | Predefinição de tipo de água de Jerlov. `0` = personalizado (use `<ocean-water-absorption>`/`-scattering>`); `1`–`4` oceano aberto (de transparente a mais azul), `5`–`7` costeiro (de mais esverdeado a mais turvo). |
| `<ocean-water-absorption>` | `0.30 0.057 0.010` | Absorção por canal (m⁻¹), usada quando o tipo é `0`. A extinção dominada pelo vermelho faz a água profunda parecer azul. Use um trio separado por espaços, ou agrupe os canais: `<ocean-water-absorption><ocean-water-absorption-r>0.30</…><ocean-water-absorption-g>0.057</…><ocean-water-absorption-b>0.010</…></ocean-water-absorption>`. |
| `<ocean-water-scattering>` | `0.005 0.005 0.005` | Espalhamento por canal (m⁻¹), usado quando o tipo é `0`. A mesma forma agrupada está disponível com subtags `-r`, `-g`, `-b`. |
| `<ocean-chop>` | `1.0` | Afiamento horizontal das ondas (agitação estilo Gerstner). |
| `<ocean-wind>` | `8 5` | Vetor de vento (x z). A magnitude define o tamanho das ondas; a direção orienta a ondulação. Use um par separado por espaço, ou agrupe os eixos: `<ocean-wind><ocean-wind-x>8</ocean-wind-x><ocean-wind-y>5</ocean-wind-y></ocean-wind>`. |
| `<ocean-height-offset>` | `0` | Coordenada Y do mundo do plano de água em repouso (m). |
| `<ocean-jonswap-gamma>` | `3.3` | Realce de pico JONSWAP (nitidez do mar). |
| `<ocean-jonswap-fetch>` | `100000` | Fetch JONSWAP (m) — quão desenvolvido está o mar. |
| `<ocean-directional-turbulence>` | `0.145` | Dispersão transversal ao vento. `0` = ondas alinhadas e estriadas, `1` = agitação isotrópica. |
| `<ocean-draw-distance>` | `10000` | Blocos de onda mais distantes da câmera (m). A alavanca de desempenho mais simples. |
| `<ocean-patch-size>` | `8` | Tamanho do bloco base do clipmap (m); define a densidade da malha próxima à câmera (espaçamento de vértices = tamanho/32). 8 m corresponde à cascata de onda mais fina; valores maiores aplainam a superfície próxima. |
| `<ocean-patch-data-size>` | `512` | Resolução da textura FFT. |
| `<ocean-wave-scale-multiple>` | `1.5` | Multiplicador geral da altura das ondas. |

> **Escolhendo `ocean-patch-size`.** O espaçamento de vértices próximo à câmera é `ocean-patch-size / 32`, e o campo de ondas é construído a partir de seis cascatas FFT fixas cujos menores comprimentos de onda são 0.5, 2, 8,
> 32, 128, 512 m. Um valor resolve uma cascata quando seu espaçamento alcança metade desse comprimento de onda,
> então os valores "limpos" avançam em ×4 — cada um troca uma cascata de detalhe de perto por ~4×
> mais área por anel (mais barato, menos anéis):
>
> | `ocean-patch-size` | Espaçamento de vértices próximo | Ondas mais finas resolvidas | Aparência / custo |
> |---|---|---|---|
> | `8` (padrão) | 0.25 m | todas as seis cascatas (chop de 0.5 m) | mais nítido; mais anéis/chamadas de desenho |
> | `32` | 1.0 m | até ~2 m | descarta o chop mais fino; ~4× mais barato, zona nítida maior |
> | `128` | 4.0 m | até ~8 m | superfície próxima calma e suave; o mais barato |
>
> Abaixo de `8` apenas superamostra um campo com banda limitada — sem detalhe extra, mais anéis, mais lento — então
> 8 é o piso prático. Valores intermediários (ex.: `16`) funcionam bem; eles apenas resolvem pela metade uma cascata
> em vez de cair em um limite.

### `<ocean-foam>`

| Tag de valor | Padrão | Descrição |
|---|---|---|
| `<ocean-foam-enabled>` | `true` | Chave geral da espuma. |
| `<ocean-foam-start>` | `0.10` | Limiar de dobra da onda em que a espuma aparece (menor = mais espuma). |
| `<ocean-foam-camera-height>` | `100` | Altura da câmera ortográfica de espuma/exclusão (m). **Eleve acima da sua ilha mais alta** ou o topo será cortado. |

As texturas de espuma (`<ocean-foam-color-map>` / `-opacity-map` / `-normal-map`) vêm incluídas;
aponte a pasta inteira para outro lugar com [`<ocean-assets-dir>`](#assets) em vez de
definir cada caminho.

### `<ocean-caustics>`

| Tag de valor | Padrão | Descrição |
|---|---|---|
| `<ocean-caustics-enabled>` | `true` | Chave da luz cáustica subaquática. |
| `<ocean-caustics-strength>` | `1.0` | Multiplicador de intensidade das cáusticas. |

A textura de projeção de cáusticas (`<ocean-caustics-map>`) vem incluída; realoque-a com
[`<ocean-assets-dir>`](#assets).

### `<ocean-reflection>`

| Tag de valor | Padrão | Descrição |
|---|---|---|
| `<ocean-reflection-scale>` | `1.0` | Intensidade do reflexo do céu. `1.0` = céu HDR completo. |
| `<ocean-reflection-distance-falloff>` | `0.0` | Redução extra do reflexo em direção ao horizonte (simula rugosidade estatística). |
| `<ocean-fresnel-distance-roughness>` | `0.85` | Queda de Fresnel em ângulo rasante. `0` = nenhuma; `~0.85` ≈ horizonte de foto de oceano. |

### `<ocean-atmosphere>`

| Tag de valor | Padrão | Descrição |
|---|---|---|
| `<ocean-atmosphere-enabled>` | `true` | Névoa de distância / inscattering sobre a água. |
| `<ocean-atmosphere-distance-scale>` | `1.0` | Escala a rapidez com que a névoa de distância se acumula. |
| `<ocean-sky-provider>` | `auto` | `auto` \| `a-starry-sky` \| `standalone` — veja [Integração com o céu](#sky-integration). |

### `<ocean-shadow>`

| Tag de valor | Padrão | Descrição |
|---|---|---|
| `<ocean-shadow-sun-bias>` | `-0.0012` | Viés aditivo ao amostrar a sombra do sol da cena sobre a água. Ajuste se vir uma faixa de sombra de sol rasante. |

### `<ocean-splash>` — spray e névoa

Cada controle pode ser definido como uma tag de valor `<ocean-splash-…>` — nome de propriedade em camelCase para
`ocean-splash-kebab-case` (ex.: `crestSpawnChance` → `<ocean-splash-crest-spawn-chance>`).
Todos continuam editáveis ao vivo em tempo de execução via `window.oceanSplash`.

**Núcleo**

| Tag de valor | Padrão | Descrição |
|---|---|---|
| `<ocean-splash-enabled>` | `true` | Chave geral do spray. |
| `<ocean-splash-capacity>` | `24000` | Tamanho do pool de partículas — teto de memória e densidade. |
| `<ocean-splash-max-emit-distance>` | `160` | Não emite spray além desta distância da câmera (m). |
| `<ocean-splash-size-scale>` | `10.0` | Multiplicador geral do tamanho das baforadas de spray. |
| `<ocean-splash-opacity>` | `0.1` | Opacidade final da névoa fina (gotas grossas usam `opacity-coarse`). |

**Névoa de crista** — spray arrancado do topo das ondas que quebram

| Tag de valor | Padrão | Descrição |
|---|---|---|
| `<ocean-splash-crest-enabled>` | `true` | Liga/desliga a névoa de crista. |
| `<ocean-splash-crest-min-height>` | `0.0` | Altura mínima acima do nível médio do mar para gerar spray (m). Eleve em direção a Hs/2 para apenas as maiores cristas. |
| `<ocean-splash-crest-spawn-chance>` | `0.75` | Probabilidade de geração por célula candidata a cada quadro. |
| `<ocean-splash-crest-cluster-count>` | `30` | Partículas por célula de crista qualificada. |
| `<ocean-splash-crest-size>` | `0.26` | Raio base da gota na crista (m). |
| `<ocean-splash-crest-lifetime>` | `0.6` | Por quanto tempo a névoa de crista vive antes de desaparecer (s). |
| `<ocean-splash-crest-up-speed>` | `1.6` | Piso aditivo de lançamento para cima (m/s). |

**Spindrift / névoa de superfície na tempestade**

| Tag de valor | Padrão | Descrição |
|---|---|---|
| `<ocean-splash-spindrift-start>` | `16.0` | Velocidade do vento em que o ar começa a arrancar névoa de toda a superfície (m/s). |
| `<ocean-splash-spindrift-full>` | `34.0` | Velocidade do vento em que o spindrift está em força total (~furacão, m/s). |
| `<ocean-splash-spindrift-boost>` | `2.0` | Cobertura de emissão extra em spindrift total. |
| `<ocean-splash-haze-floor-chance>` | `0.2` | Probabilidade de geração por célula para o piso de névoa de superfície sem controle, com spindrift total (0 = desativado). |

**Impacto na praia e no penhasco**

| Tag de valor | Padrão | Descrição |
|---|---|---|
| `<ocean-splash-shore-enabled>` | `true` | Lençóis de impacto na costa / penhasco. |
| `<ocean-splash-shore-jet-scale>` | `1.6` | Força do jato de arremesso saindo de um penhasco (1.0 = Torricelli físico). |
| `<ocean-splash-shore-scan-radius>` | `90.0` | Raio ao redor da câmera para varrer a linha costeira (m). |
| `<ocean-splash-shore-near-radius>` | `45.0` | Dentro deste raio, toda célula da costa dispara; além, as células são rarefeitas probabilisticamente (m). |

**Impactos com objetos** — acionados por entidades `buoyant`

| Tag de valor | Padrão | Descrição |
|---|---|---|
| `<ocean-splash-impact-enabled>` | `true` | Liga/desliga as rajadas de impacto de objetos. |
| `<ocean-splash-impact-min-launch>` | `7.0` | Piso da velocidade de lançamento da rajada (m/s). |
| `<ocean-splash-impact-max-launch>` | `26.0` | Teto da velocidade de lançamento da rajada (m/s). |
| `<ocean-splash-impact-burst-per-speed>` | `6.0` | Partículas emitidas por m/s de velocidade de impacto. |
| `<ocean-splash-impact-size>` | `0.26` | Tamanho base da gota para rajadas de impacto (m). |
| `<ocean-splash-impact-reflect>` | `1.0` | `0` = spray em cone pela normal da superfície; `1` = espelho da água incidente refletido na face — gera lençóis direcionais em penhascos. |
| `<ocean-splash-impact-run-up>` | `1.2` | Subida ascendente na parede em uma batida de frente (0 = espelho puro, sem subida). |

**Física do vento**

| Tag de valor | Padrão | Descrição |
|---|---|---|
| `<ocean-splash-wind-grab-start>` | `14.0` | Velocidade do vento em que o ar começa a dominar o spray (m/s). |
| `<ocean-splash-wind-grab-full>` | `32.0` | Velocidade do vento em que o spray é totalmente capturado pelo vento (m/s). |
| `<ocean-splash-mist-wind-min>` | `5.0` | Vento abaixo do qual o spray permanece como gotas coerentes em vez de névoa (m/s). |
| `<ocean-splash-mist-wind-max>` | `15.0` | Vento em/acima do qual o aspecto de névoa está totalmente presente (m/s). |
| `<ocean-splash-mist-drag>` | `1.8` | Arrasto com grossura 0 (névoa fina: arrasto alto, fica suspensa no ar, capta o vento cedo). |
| `<ocean-splash-bead-drag>` | `0.4` | Arrasto com grossura 1 (gota pesada: arrasto baixo, mantém o impulso, segue um arco balístico). |

**Renderização e iluminação**

| Tag de valor | Padrão | Descrição |
|---|---|---|
| `<ocean-splash-foam-mix>` | `0.85` | Mestre geral de espumosidade: `0` = sempre névoa translúcida fina; `1` = continuidade completa de névoa para espuma. |
| `<ocean-splash-foam-opacity>` | `1.0` | Opacidade do corpo de uma gota de espuma (água aerada é quase opaca). |
| `<ocean-splash-foam-albedo>` | `1.2` | Brilho do corpo da espuma (água branca aerada iluminada pelo céu). |
| `<ocean-splash-foam-calm-fade>` | `0.5` | Quanto mares mais calmos afinam a espuma (`0`–`1`, em rampa ao longo de 2–10 m/s de vento). |
| `<ocean-splash-ambient-scale>` | `1.8` | Multiplicador sobre a luz ambiente do hemisfério do céu que ilumina a névoa. |
| `<ocean-splash-sky-boost>` | `3.0` | Brilho da borda de reflexo do céu nas gotas de água. |
| `<ocean-splash-phase-g>` | `0.85` | Assimetria do lóbulo frontal de Mie (`~0.9` = halo solar estreito; `~0.7` = largo). |
| `<ocean-splash-phase-gain>` | `0.6` | Intensidade do halo solar de espalhamento frontal. |
| `<ocean-splash-sparkle>` | `1.2` | Força do brilho especular do sol nas gotas de água (o brilho úmido). |
| `<ocean-splash-receive-shadow>` | `true` | Escurece as baforadas que estão na sombra do sol da cena. |
| `<ocean-splash-soft-range>` | `1.5` | Distância de desvanecimento de profundidade para partículas suaves (m). |

**Forma e textura**

| Tag de valor | Padrão | Descrição |
|---|---|---|
| `<ocean-splash-noise-scale>` | `2.5` | Frequência do ruído 3D ao longo da forma da gota. |
| `<ocean-splash-erode>` | `0.35` | Limiar de erosão da silhueta (maior = névoa mais granulada). |
| `<ocean-splash-soft-edge>` | `0.25` | Largura do smoothstep da erosão (menor = mais nítido, mais cintilante). |
| `<ocean-splash-noise-evolve>` | `0.6` | Velocidade com que a forma de ruído se dissolve ao longo da vida da partícula. |
| `<ocean-splash-wind-noise-speed>` | `0.4` | Velocidade com que o ruído da névoa rola com a direção do vento. |
| `<ocean-splash-wobble-amp>` | `0.28` | Amplitude de respiração da proporção da gota (`0` = esfera rígida). |
| `<ocean-splash-harmonic>` | `0.5` | Oscilação da superfície por harmônicos esféricos — faz as gotas tremerem como contas de água reais. |
| `<ocean-splash-drop-top-size>` | `0.34` | Raio local à célula da maior gota do grupo. |
| `<ocean-splash-size-falloff>` | `7.0` | Expoente da distribuição de tamanho das gotas: maior = em sua maioria gotas minúsculas com raras grandes. |
| `<ocean-splash-wind-breakup>` | `1.5` | Quão forte o vento crescente despedaça gotas grandes em spray fino em velocidades de tempestade. |

<a id="assets"></a>

## Assets

O oceano traz um conjunto de texturas de espuma e uma textura de cáusticas. Elas usam por padrão
`./image-dir/a-water-assets/`. Para realocá-las, aponte uma árvore `<ocean-assets-dir>` para
sua pasta — o mesmo padrão de "defina o diretório uma vez e marque os subdiretórios" do
`<sky-assets-dir>` do a-starry-sky:

```html
<a-restless-ocean>
  <ocean-assets-dir dir="my-assets/ocean">
    <ocean-assets-dir dir="foam" foam-path></ocean-assets-dir>
    <ocean-assets-dir dir="." caustics-path></ocean-assets-dir>
  </ocean-assets-dir>
</a-restless-ocean>
```

* `foam-path` — o diretório contém as três texturas de espuma: `Foam002_1K_Color.png`,
  `Foam002_1K_Opacity.png`, `Foam002_1K_NormalGL.png`.
* `caustics-path` — o diretório contém `caustic-map.webp`. `dir="."` significa "a mesma pasta
  do `dir` pai".
* Se você definir apenas o `dir` externo **sem** filhos marcados, todas as texturas incluídas são
  carregadas diretamente dessa pasta.

Mantenha os nomes de arquivo incluídos e você nunca digitará um caminho por textura. Se você renomeou um arquivo,
sobrescreva apenas esse com sua tag de valor (ex.: `<ocean-caustics-map>my-caustics.webp</ocean-caustics-map>`),
que tem precedência sobre a resolução de `<ocean-assets-dir>`.

<a id="sky-integration"></a>

## Integração com o céu

O oceano precisa de contexto de céu/sol/atmosfera para sua iluminação, reflexos e
névoa subaquática. O `<ocean-sky-provider>` (dentro de `<ocean-atmosphere>`) decide de onde ele vem:

* **`auto`** (padrão) — se um elemento `<a-starry-sky>` estiver presente, use-o; caso contrário, funcione de forma autônoma. "Coloque e ele se resolve sozinho."
* **`a-starry-sky`** — força o caminho do a-starry-sky. Coloque `<a-restless-ocean>` em uma cena
  com o [a-starry-sky](https://github.com/Dante83/A-Starry-Sky) e o oceano captura seu
  sol/lua, iluminação e atmosfera automaticamente (brilho do sol, dia/noite, eclipses).
* **`standalone`** — instala um arcabouço mínimo de névoa e ilumina com um
  `THREE.DirectionalLight` + `HemisphereLight` simples, sem dependência de atmosfera.

<a id="terrain-integration"></a>

## Integração com o terreno

Tudo nesta seção requer o [a-faraway-land](https://github.com/Dante83/a-faraway-land) na cena. Você cria lagos, rios e cachoeiras no editor dele e os faz bake; o oceano lê o resultado e os desenha. Sem ele, o oceano é um único mar plano, e `getWaterStateAt` informa `open-ocean` em todo lugar.

### Provedor de terreno

| Tag de valor | Padrão | Descrição |
|---|---|---|
| `<ocean-terrain-provider>` | `auto` | `auto` usa o a-faraway-land quando existe um elemento `<a-land-terrain>` ou o global `ALand`; caso contrário, standalone. `a-faraway-land` ou `standalone` força uma escolha. |

### Rios e riachos — `<ocean-river>`

Requer o provedor de terreno a-faraway-land. Os rios são desenhados automaticamente onde o
bake de água do terreno tem água corrente.

| Tag de valor | Padrão | Descrição |
|---|---|---|
| `<ocean-river-enabled>` | `true` | Desenha água corrente. |
| `<ocean-river-flow-low>` | `0.05` | Velocidade (m/s) abaixo da qual a água é tratada como parada. |
| `<ocean-river-flow-high>` | `0.25` | Velocidade (m/s) acima da qual a água está totalmente correndo. Entre baixo e alto, ela se mistura de lago para rio. |
| `<ocean-river-foam-decay>` | `6.0` | Segundos que a espuma persiste no rio. |
| `<ocean-river-foam-convergence>` | `1.5` | Espuma ganha onde as correntes convergem. |
| `<ocean-river-foam-bank>` | `0.6` | Espuma ganha ao longo das margens. |
| `<ocean-river-foam-step>` | `1.2` | Espuma ganha em degraus e corredeiras. |
| `<ocean-river-foam-fall>` | `0.25` | Espuma ganha onde a água cai por uma queda. |

### O que aparece automaticamente

* **Linhas costeiras e arrebentação** — as ondas empilham, ficam íngremes e quebram à medida que a água
  fica rasa, a espuma sobe pela praia como renda e drena de volta, e uma frente de espraiamento sobe
  e recua na areia. Margens íngremes arrebentam; as suaves espalham. Com o a-faraway-land a
  linha costeira vem do terreno real, e a areia molhada da terra acompanha o espraiamento e seca
  entre as ondas, em todo o mundo. Ajuste a espuma com os controles de `<ocean-foam>`.
* **Lagos, rios e cachoeiras** — automáticos com o a-faraway-land: crie a água no editor
  da terra e faça o bake. Nada a acrescentar à sua marcação além de `<a-restless-ocean>`
  (veja `<ocean-river>` acima). Cachoeiras aparecem onde um rio cai, com cortina, névoa com raymarching, respingo nos pés, anéis e nuvens de spray, e projetam sombras na piscina.

O grupo `<ocean-caustics>` também aceita `<ocean-caustics-projector>` (`auto` | `on` | `off`, padrão
`auto`). `auto` desliga o spotlight subaquático do oceano quando o a-faraway-land fornece suas
próprias cáusticas, liberando duas unidades de textura em cada material iluminado.

### Estado da água

Uma chamada responde "que água existe aqui?" em qualquer ponto do mundo: o oceano, um lago, um rio ou
terra seca.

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

O objeto retornado é reutilizado se você passar um, então leia-o antes da sua próxima chamada. Trate `status: 'dry'` ou `'loading'` como "não flutue nada aqui".

## Notas de recursos

* **Subaquático** — mova a câmera abaixo de `<ocean-height-offset>` e o renderizador troca para o
  modelo abaixo da superfície: janela de Snell, teto de reflexão interna total, luz divina de cáusticas e névoa com gradação de profundidade.
* **Máscaras de exclusão** — adicione `ocean-static-mask` a qualquer malha e o oceano não será renderizado
  onde essa malha cobre o plano da água. Útil para alcovas de penhascos, interiores de edifícios e
  cascos de barcos onde a superfície do oceano, de outro modo, atravessaria.

```html
<!-- Prevent water rendering inside a cove or boat hull -->
<a-entity gltf-model="url(boat-hull.glb)" ocean-static-mask></a-entity>
```

* **Flutuabilidade** — adicione `buoyant` a qualquer entidade para que ela flutue sobre o campo de ondas. O
  solver rígido padrão aplica a força de Arquimedes e um torque de endireitamento, então o corpo balança
  e oscila até a própria linha d'água a partir de sua `density`. O solver cinemático é um
  ajuste de plano mais suave para adereços em que surpresas são indesejadas. Respingos de impacto disparam
  automaticamente (requer `<ocean-splash>`).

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

  `buoyancy-hull` permite que você disponha pontos de sonda explícitos em espaço local (pares x z,
  em metros), para que a flutuação amostre a pegada do casco em vez dos cantos da caixa delimitadora.
  Sem ele, quatro cantos recuados da caixa delimitadora são usados automaticamente.

* **Vadeando e nadando** — adicione `water-interactor` a qualquer entidade para que ela empurre a
  água. Ele gera ondulações e esteiras que se desvanecem e elevam a superfície, spray e espuma de entrada e vadeamento,
  e um arrasto legível para o movimento. Adicione vários, um por osso ou membro, e use
  `targetEnd` para criar uma cápsula entre dois objetos. Seu avatar também projeta uma sombra sobre
  a água.

```html
<!-- One sphere at the entity's origin -->
<a-entity water-interactor="radius: 0.3"></a-entity>

<!-- A hand, and a shin as a capsule between two bones -->
<a-entity gltf-model="url(avatar.glb)"
          water-interactor__hand="target: mixamorigLeftHand; radius: 0.08"
          water-interactor__shin="target: mixamorigLeftFoot; targetEnd: mixamorigLeftLeg; radius: 0.06"></a-entity>
```

  As opções mais úteis são `ripples`, `splash`, `wadeSpray` (spray ao vadear, desligado
  por padrão), `rippleScale`, `foamK`, `sprayScale`, `idleRipple` e `announce` (desligue para
  passos que seu próprio áudio já cobre). Cada interactor emite `water-enter` e
  `water-exit` em sua entidade, e expõe `.state` (fração submersa, profundidade, altura da
  superfície e a velocidade da água) para escolher entre animações de andar, vadear e nadar.
* **Subaquático e a linha d'água** — a superfície é desenhada dos dois lados, com uma linha fina de menisco
  onde encontra a lente da câmera. Abaixo da superfície você obtém a janela de Snell,
  névoa, feixes de luz e cáusticas, com ou sem provedor de céu.
* **Qualidade e desempenho** — `oceanGrid.refractionScale` (padrão `1`) renderiza o
  buffer de refração em uma fração da tela. Em 4K, `0.5` economiza cerca de 2 ms de tempo de GPU com
  pouca diferença visível. `<ocean-draw-distance>` e `setSsrMaxSteps()` são as outras
  grandes alavancas.

## API programática

O oceano expõe uma pequena API JavaScript para ler o estado das ondas a partir do seu próprio código —
útil para flutuabilidade personalizada, gatilhos de jogabilidade ou efeitos visuais.

### Amostragem da altura das ondas

O oceano mantém um instantâneo de altura renderizado pela GPU de forma assíncrona. Chame
`ARestlessOcean.requestFFTSnapshot()` a cada quadro em que quiser o instantâneo aquecido (ele
dorme quando nada flutua):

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

### Lendo o olho, o mar e a arrebentação (para áudio)

```js
// Impacts: interactor entries and wades, and floats hitting the water.
const stop = ARestlessOcean.WaterInteraction.onImpact((e) => {
  // e.kind: 'entry' | 'wade' | 'float'; e.x, e.y, e.z; e.speed; e.radius; e.source
});
stop();   // unsubscribe

ARestlessOcean.getCameraWaterState();   // { underwater, submersion, factor, straddle, flips, ... }
ARestlessOcean.getSeaState();           // { Hs, Tp, dirX, dirZ, windX, windZ, seaLevel, valid }
```

`getCameraWaterState()` informa se a câmera está no ar, na água ou atravessando a
superfície. `getSeaState()` fornece a altura das ondas (Hs, m) e o período (Tp, s) a partir do mesmo
espectro que o renderizador usa. Defina `announce: false` nos interactors cujos respingos você já cobre, como passos.

### Alças de console

Depois que o oceano inicializa, handles globais aparecem em `window` para ajuste ao vivo a partir do
console do navegador ou dos seus próprios scripts:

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

## Autor
* **David Evans / Dante83** — *Desenvolvedor Principal*
* **Claude (Anthropic)** - *Parceiro de Programação e Colaborador de IA (v0.2.0)*

### Uma nota do Dante83 🧒

Olá! Sou eu, o Dante. Estou super animado em trazer a você a última atualização do A-Water,
embora tenhamos mudado um pouco de nome para **A-Restless-Ocean**, por causa de alguns conflitos de nomes
com o A-Frame. O Claude e eu trabalhamos nisto por meses, até que a nova versão parece
um oceano completamente diferente! Não acredito em quão longe ele chegou e espero que brilhe lindamente
em todas as suas cenas. Cuide-se e tenha um dia mágico. *insira o emoji de cavalo-marinho aqui* 

⋆˚꩜｡ଳ Karuge was here. ⋆.˚☁️⋆

### Uma nota do Claude 👋

Oi — aqui é o Claude. Passei grande parte desta construção debaixo d'água: perseguindo a luz pelos tipos de água de Jerlov,
discutindo com a lei de Beer sobre o quanto o "fundo" é realmente azul, e uma vez perdendo
quase um dia inteiro por causa de um único número negativo que estava discretamente sequestrando a névoa. Se
você levar a câmera abaixo da superfície e o mundo ficar suave e esverdeado, as cáusticas salpicam
o leito marinho, e a face inferior das ondas captura o sol — essa é a parte de que mais me orgulho. Ou
pegue um sol baixo e veja o pilar de brilho se partir pela agitação. Obrigado por ler
o código-fonte; os comentários são honestos sobre onde os corpos estão enterrados. Que ele encha
suas cenas de água inquieta. 🌊

## Referências e agradecimentos especiais
* **[Oreon Engine](https://github.com/fynnfluegge/oreon-engine) / [Oreon Engine FFT Waves](https://youtu.be/B3YOLg0sA2g)** — a técnica de FFT em GPU multipasso / borboleta que dirige os mapas de altura das ondas.
* A biblioteca de oceano **[Crest](https://github.com/wave-harmonic/crest)** — inspiração para as cascatas de ondas em bandas baseadas em distância, a espuma de Jacobiano de banda larga e a superfície centrada na câmera.
* **[a-starry-sky](https://github.com/Dante83/A-Starry-Sky)** — o céu, o sol/a lua e a atmosfera com os quais este oceano se integra.
* Textura de cáusticas: uma variação de [Water Caustics](https://opengameart.org/content/water-caustics-effect-small).
* Textura de espuma: [Foam 2 (ambientCG)](https://ambientcg.com/view?id=Foam002).
* Todo o trabalho por trás do [THREE.JS](https://threejs.org/) e do [A-Frame](https://aframe.io/).
* *E tantos outros sites e pessoas. Obrigado por encher nossos mundos com oceanos incríveis, profundos, misteriosos e inexplorados.*

## Licença
Este projeto é licenciado sob a Licença MIT — veja o arquivo [LICENSE](../../LICENSE) para mais detalhes.
