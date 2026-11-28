# Video de marca Contreburger — guion, medidas y prompts

Este clip reemplaza la vieja sección "Cómo pedir". La web no explica cómo comprar con texto: **lo cuenta el video**, sin palabras, en 14 segundos y en loop.

Mientras el video no exista, la web muestra un montaje animado con las fotos reales del local (sección `#video`).

---

## 1. La idea en una línea

**De la plancha a tu puerta en 14 segundos:** fuego → queso → la burger en mano → la pedís desde el celular → llega → primer mordisco → vuelve al fuego (loop).

- Se reproduce **sin sonido**, en loop, como fondo vivo. Nada de narración.
- Sólo 3 palabras en pantalla, grandes y en color mostaza: **ELEGÍ · PEDÍ · DISFRUTÁ**.

## 2. Estilo visual (sacado de tus fotos reales)

Las fotos de referencia están en `docs/video/referencias/`.

| Elemento | Cómo tiene que verse |
|---|---|
| Superficie | Mesa de madera oscura y gastada (como en todas tus fotos de producto) |
| Fondo | Pared de ladrillo / local cálido, desenfocado, con el cartel CONTREBURGER apenas legible |
| Luz | Cálida, lateral, contraste alto, negros profundos. Nada de luz blanca de estudio |
| Colores | Carbón `#110e0c`, mostaza `#f2a516`, crema `#f6f0e7` |
| Cámara | Macro, cámara lenta (60–120 fps), movimientos suaves: push-in, dolly lateral, rack focus |
| Detalles | Vapor, queso estirándose, brillo de la grasa, migas, salsa goteando |
| Tipografía (sólo las 3 palabras) | Bricolage Grotesque ExtraBold, mostaza, abajo a la izquierda |

## 3. Storyboard (14 s)

| # | Tiempo | Toma | Encuadre / movimiento | Texto | Referencia |
|---|---|---|---|---|---|
| 1 | 0,0–2,0 | Medallón cae en la plancha y se aplasta (smash). Chispas de grasa, vapor | Macro lateral, cámara lenta | — | — |
| 2 | 2,0–4,0 | Feta de cheddar se derrite sobre el doble medallón | Macro cenital → leve push-in | — | `02-doble-carne-cheddar` |
| 3 | 4,0–6,0 | Una mano levanta la Completa hacia cámara, sobre la mesa de madera | Plano medio, foco en la burger, fondo ladrillo | **ELEGÍ** | `01-completa-en-mano` |
| 4 | 6,0–8,5 | Celular en mano: la web de Contreburger, el dedo toca "Agregar" y aparece "Ver mi pedido" | Sobre el hombro, pantalla nítida | **PEDÍ** | Grabación de pantalla real (ver punto 6) |
| 5 | 8,5–10,0 | En la pantalla se ve el mensaje de WhatsApp con el pedido enviado (doble tilde) | Cierre sobre la pantalla | — | Grabación de pantalla real |
| 6 | 10,0–12,5 | Puerta de una casa de noche: entregan la bolsa/caja; moto desenfocada atrás con luces cálidas | Plano medio, luz de calle cálida | **DISFRUTÁ** | — |
| 7 | 12,5–14,0 | Primer mordisco a la Mixta / el pancho con queso; corte por coincidencia de movimiento a la plancha (toma 1) para que el loop no se note | Primer plano, cámara lenta | — | `03-mixta-en-mano`, `06-pancho-venezolano` |

**Vertical (9:16):** mismas tomas, centrando el producto. Las 3 palabras van en el tercio inferior, arriba del 15 % final de la pantalla, porque la web pone una sombra abajo.

## 4. Medidas técnicas para la web

| | Compu | Celular |
|---|---|---|
| Archivo | `contreburger-16x9.mp4` | `contreburger-9x16.mp4` |
| Tamaño | 1920 × 1080 | 1080 × 1920 |
| Duración | 12–15 s, loop sin salto | igual |
| Formato | MP4 H.264, 24 o 30 fps, **sin audio** | igual |
| Peso máximo | 6 MB | 5 MB |

- **Cuadro de portada:** `contreburger-poster.webp` (1600 px de ancho). Es el cuadro que se ve mientras carga.
- **Dónde van:** en la carpeta `public/video/` del proyecto. La web los detecta sola al publicar y reemplaza el montaje de fotos por el video. Si sólo existe uno de los dos, se usa en ambos formatos.

**Para achicar el peso.** En PowerShell, dentro de la carpeta donde está el video, con [ffmpeg](https://ffmpeg.org) instalado:

```powershell
ffmpeg -i original-16x9.mov -an -vf "scale=1920:-2,fps=30" -c:v libx264 -crf 27 -preset slow -movflags +faststart contreburger-16x9.mp4
```

```powershell
ffmpeg -i original-9x16.mov -an -vf "scale=1080:-2,fps=30" -c:v libx264 -crf 28 -preset slow -movflags +faststart contreburger-9x16.mp4
```

```powershell
ffmpeg -ss 3 -i contreburger-16x9.mp4 -frames:v 1 -vf "scale=1600:-2" contreburger-poster.webp
```

Si pesa más de lo indicado, subí el número de `-crf` de a 1 (28, 29…).

## 5. Prompts para generar las tomas con IA

Sirven para Veo, Sora, Kling, Runway o Luma. Van **en inglés** porque esas herramientas responden mejor así.

- **Tomas 2, 3 y 7:** usá el modo *image-to-video* y subí la foto de referencia indicada, así respeta tu producto real.
- **Tomas 4 y 5:** no las generes con IA. La IA deforma pantallas, textos y logos; grabalas de verdad (punto 6).

**Estilo base** (pegalo al final de cada prompt):

```
cinematic food commercial, warm moody lighting, dark rustic wooden table, blurred exposed-brick burger joint background with warm bokeh, deep blacks, mustard and charcoal color palette, shallow depth of field, slow motion, 4K, photorealistic, no text, no watermark
```

**Negativo** (si la herramienta lo permite):

```
text, letters, logos, watermark, extra fingers, deformed hands, plastic-looking food, cold white light, cartoon, low quality, flicker
```

**Toma 1 — Plancha**
```
Extreme macro side shot of a beef patty being smashed onto a hot flat-top griddle, grease sizzling and popping, steam rising, edges caramelizing, slow motion 120fps. [estilo base]
```

**Toma 2 — Cheddar** (image-to-video con `02-doble-carne-cheddar.webp`)
```
Slow push-in on this double smash burger as the cheddar slices melt and drip down the patties, glossy cheese stretching, subtle steam, the burger stays exactly as in the reference image. [estilo base]
```

**Toma 3 — Burger en mano** (image-to-video con `01-completa-en-mano.webp`)
```
The hand slowly lifts this loaded burger toward the camera, lettuce and sauce slightly moving, gentle rack focus from the burger to the warm background and back, keep the burger identical to the reference. [estilo base]
```

**Toma 6 — Entrega**
```
Night, warm street light, over-the-shoulder shot at a house front door: a delivery rider hands over a brown kraft paper bag, a motorbike with warm headlights blurred in the background, slight handheld camera, slow motion. [estilo base]
```

**Toma 7 — Mordisco** (image-to-video con `03-mixta-en-mano.webp` o `06-pancho-venezolano.webp`)
```
Close-up slow motion of a first bite into this burger, sauce and melted cheese stretching, crumbs falling onto the wooden table, ending on a fast motion blur for a seamless loop cut. [estilo base]
```

**Si querés un solo clip continuo** (Veo / Sora, 15 s):
```
15-second seamless looping food commercial for a smash burger joint, no dialogue: (1) macro of a beef patty smashed on a sizzling griddle, (2) cheddar melting over a double patty, (3) a hand lifting a loaded burger toward camera over a dark wooden table, (4) a night doorstep delivery of a kraft paper bag with a blurred motorbike behind, (5) a slow-motion first bite with cheese pull, match-cut back to the griddle. [estilo base]
```

## 6. Grabar las tomas de pantalla (4 y 5)

1. En el celular, abrí la web publicada (o `http://localhost:4500` desde la compu, con la ventana del navegador en tamaño celular).
2. Activá la **grabación de pantalla** del celular y hacé: tocar "Agregar" en una burger → aparece "Ver mi pedido" → abrir el pedido → "Continuar".
3. Para la toma 5, grabá el WhatsApp con un pedido de prueba enviado a tu propio número.
4. El editor la monta dentro de un celular filmado en mano (o en un mockup), con la misma luz cálida.

## 7. Mensaje para pedírselo a un editor o filmmaker

> Hola! Necesito un clip de marca para la web de mi hamburguesería **Contreburger** (Moreno).
>
> - **Duración:** 14 segundos, sin audio, en loop sin corte.
> - **Formatos:** dos versiones, 16:9 (1920×1080) y 9:16 (1080×1920), en MP4 H.264. Máximo 6 MB y 5 MB.
> - **Idea:** de la plancha a tu puerta. Smash en la plancha → cheddar derritiéndose → burger en mano → celular pidiendo en la web → WhatsApp enviado → entrega de noche → primer mordisco → vuelve a la plancha.
> - **Texto en pantalla:** sólo 3 palabras en mostaza (#f2a516), tipografía Bricolage Grotesque ExtraBold: **ELEGÍ / PEDÍ / DISFRUTÁ**.
> - **Estilo:** luz cálida y oscura, mesa de madera, fondo de ladrillo desenfocado, cámara lenta macro. Te paso fotos de referencia y las grabaciones de pantalla.
> - **Entrega:** también un cuadro de portada en WEBP de 1600 px.
>
> ¿Me pasás presupuesto y tiempo?
