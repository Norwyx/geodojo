# GeoDojo

**Tu gimnasio de geografía** · Your geography gym

Un sitio estático para practicar **banderas, capitales y continentes** en rondas de 10, 20, 50 preguntas o **ilimitadas**. Bilingüe español/inglés, sin anuncios, sin backend y sin build. El proyecto entero son HTML, CSS y JavaScript con módulos nativos; los 195 países viven en un único archivo de datos.

> Esta es la implementación de `PLAN.md` (fases F0–F6 parcial). Incluye **PWA instalable con shell offline** y **comodines en rondas ilimitadas**; el reto diario y el mapa siguen fuera de esta versión.

---

## Cómo correr en local

Los módulos ES no funcionan abriendo `index.html` con doble clic (`file://`). Hace falta un servidor estático mínimo:

```bash
cd geodojo
python3 -m http.server 8000
```

Abre <http://localhost:8000>. Para cambiar de idioma de entrada, usa `?lang=es` o `?lang=en`; el toggle del header también lo recuerda en `localStorage`.

La PWA necesita un **contexto seguro** (`localhost` o HTTPS) para registrar el service worker. `http://localhost:8000` funciona; abrir la misma carpeta desde la IP de la red no registra el service worker.

No hay `npm install`, no hay `package.json`, no hay paso de compilación. Si editas un archivo y recargas, ya está.

### Comprobar que todo carga

- La consola del navegador debe quedar sin errores.
- Las banderas se piden a `flagcdn.com`; hace falta conexión la primera vez. El service worker cachea el shell y las banderas visitadas, así que el inicio y las rondas ya cargadas pueden abrirse sin conexión.
- Las fuentes son locales (`assets/fonts/`); si no cargan, el sitio usa Arial/system sans y sigue siendo usable. No hay peticiones a Google Fonts en el sitio principal.

---

## Estructura

```text
geodojo/
├─ index.html            # cabecera, 5 pantallas, footer y meta tags
├─ manifest.json         # manifest de la PWA (standalone, iconos, theme)
├─ sw.js                 # service worker: shell offline + banderas visitadas
├─ landings.html         # galería de 10 identidades visuales (noindex)
├─ assets/
│  ├─ fonts/              # Space Grotesk + IBM Plex Mono (app) y Fraunces/Inter (laboratorio)
│  ├─ favicon.svg
│  ├─ apple-touch-icon.png
│  ├─ icon-192.png       # PWA
│  ├─ icon-512.png       # PWA
│  ├─ icon-maskable-512.png
│  └─ og.png             # 1200×630
├─ css/
│  ├─ styles.css         # tokens, layout, componentes y movimiento
│  ├─ landings.css       # marco neutral de la galería
│  └─ identities.css     # las 10 direcciones visuales
├─ data/
│  └─ countries.js       # CONTINENTS + COUNTRIES (195 registros)
├─ js/
│  ├─ main.js            # arranque, pantallas, idioma e interacciones
│  ├─ i18n.js            # diccionario es/en + t()
│  ├─ quiz.js            # rondas, modos, distractores, puntuación
│  ├─ stats.js           # localStorage, cola de repaso, progreso
│  └─ ui.js              # helpers DOM, iconos SVG, banderas, toast, confeti
├─ PLAN.md
├─ README.md
├─ LICENSE
└─ .gitignore
```

Sin dependencias, sin imágenes locales de banderas y sin peticiones a APIs de países en runtime.

---

## Qué incluye

- **7 modos**:
  - **Banderas** — bandera → país.
  - **Encuentra la bandera** — país → bandera, con opciones 2×2 de banderas.
  - **Capitales** — país + bandera → capital.
  - **Bandera y capital** — bandera → capital, sin revelar el país.
  - **¿De quién es esta capital?** — capital → país.
  - **Continentes** — país → continente, con las 5 opciones fijas.
  - **Mezcla** — una ronda con los seis tipos anteriores, siempre global.
- **Duración elegible al abrir cada modo**: 10, 20, 50 preguntas o **ilimitado**. La elección se hace en una pantalla de preparación, no en el home. En ilimitado el botón **Terminar** cierra la sesión y abre el resumen; el botón **Siguiente** sigue generando preguntas.
- **Cronómetro configurable**: sin cronómetro, 10, 20 o 30 segundos por pregunta. Se elige en la preparación, se recuerda y funciona en cualquier duración. Si se agota, la pregunta cuenta como fallo y se revela la respuesta.
- **Rondas con puntaje, racha, feedback inmediato y resumen por continente**.
- **Filtro por continente** persistente en Banderas, Encuentra la bandera, Capitales, Bandera y capital y el modo inverso. Continentes y Mezcla siempre juegan con todo el mundo.
- **Distractores del mismo continente** (con fallback a continentes vecinos si un pool fuera demasiado pequeño).
- **Estadísticas locales**: acierto global, por continente y por modo, con **récord por modo como porcentaje de acierto** en la tabla del inicio. En ilimitado el récord se guarda a partir de 10 respuestas para evitar un 100% de una sola pregunta.
- **Cola de repaso**: países con ≥2 intentos y menos del 50% de acierto. La selección de cada ronda intenta un 40% de repaso y un 60% aleatorio.
- **PWA instalable**: manifest, service worker, iconos 192/512/maskable y modo standalone. Cachea el shell y las banderas visitadas; el inicio funciona sin conexión después de la primera visita. En Chromium aparece **Instalar app** en el footer cuando el navegador lo permite; en iPhone, Compartir → Añadir a pantalla de inicio.
- **Comodines solo en ilimitado**: empiezas con 2 (máximo 3), puedes **eliminar dos opciones** o **saltar** una pregunta, y recuperas 1 cada 5 aciertos seguidos. En rondas finitas no hay comodines. Atajos `E` y `S`.
- **Idioma en vivo**: ES/EN cambia interfaz, nombres, capitales, continentes, `<html lang>`, título y meta description sin recargar.
- **Identidad Cartografía Helvética**: papel, tinta y rojo de señal, con retícula y tablas. Tema claro único, sin toggle de tema para no diluir la identidad.
- **Accesibilidad**: navegación por teclado (`1–5`, `E`, `S`, `Enter`, `Espacio`, `Esc`), foco gestionado, `aria-live`, targets de 44 px, `prefers-reduced-motion` y contraste AA.
- **Compartir**: Web Share API o copia al portapapeles con toast.
- **Donación discreta** solo en el footer y en el resumen de ronda.
- **Confeti ligero** al 10/10, respetando movimiento reducido.

---

## Comodines — solo en ilimitado

Los comodines son una progresión de la sesión, no una ayuda de la ronda corta. Por eso **no existen en 10, 20 o 50 preguntas**: ahí la ronda es cerrada y el récord debe salir sin ayudas. En **ilimitado** sí compensan la duración abierta y permiten acumular.

- Empiezas con **2 comodines** y el máximo es **3**.
- Son una bolsa compartida: cada uso gasta 1, elijas el efecto que elijas.
- **Eliminar dos**: quita dos opciones incorrectas de la pregunta actual. Nunca elimina la correcta. En Continentes deja 3 de 5; en el resto deja 2 de 4.
- **Saltar**: pasa a la siguiente pregunta sin contarla como fallo. No suma acierto, no rompe la racha y no aparece en el resumen.
- **Recarga**: cada **5 aciertos seguidos sin fallar** ganas 1 comodín (hasta el máximo). La barra muestra `Recarga n/5`; si estás al máximo, muestra que gastes uno para volver a recargar.
- Al usar o recuperar un comodín hay aviso por toast; el resumen indica cuántos usaste.
- Los comodines viven solo en memoria, dentro de la ronda. No se guardan en `localStorage` ni afectan a las estadísticas.

Atajos: `E` elimina dos opciones y `S` salta la pregunta. Los botones también están disponibles con ratón y táctil.

---

## Cronómetro

El tiempo se elige antes de empezar, junto a la duración:

- **Sin cronómetro** (por defecto), **10 s**, **20 s** o **30 s** por pregunta.
- La elección se guarda en `geodojo:v1:timer` y se recuerda para la próxima ronda.
- El contador aparece en la cabecera de la ronda como `Tiempo 10 s`; pasa a rojo en los últimos 5 segundos.
- Si el tiempo se agota, la pregunta se registra como fallo, la racha vuelve a 0, se marca la respuesta correcta y aparece **Siguiente**. En ilimitado también cuenta para el total de respuestas.
- Al responder o saltar, el contador se detiene; al pasar a la siguiente pregunta vuelve a empezar desde el valor elegido.
- El cronómetro no se detiene al usar un comodín; los comodines se pueden gastar mientras quede tiempo.

---

## PWA — instalar y usar sin conexión

GeoDojo se puede instalar como aplicación y abrir en modo standalone, sin la barra de Safari/Chrome.

- `manifest.json`: nombre, `start_url`, `scope`, `display: standalone`, colores y tres iconos (192, 512 y maskable 512).
- `sw.js`: precachea el shell (`index.html`, CSS, módulos, datos, fuentes e iconos) y cachea en runtime las banderas de `flagcdn.com` que ya has visto.
- La navegación usa red primero y cae al `index.html` cacheado si no hay conexión. Los recursos del shell usan caché primero.
- **Instalar en Android/Chrome**: menú del navegador → Instalar app, o el enlace **Instalar app** del footer cuando aparece.
- **Instalar en iPhone**: Safari → Compartir → **Añadir a pantalla de inicio**. El footer muestra esta pista en iOS.
- Si cambias HTML, CSS, JS, datos, fuentes o iconos, sube `VERSION` al inicio de `sw.js` para invalidar la caché del shell. Las banderas visitadas se guardan aparte y no hace falta borrarlas.
- El service worker solo se registra en `localhost` o HTTPS. La primera visita debe ser online; después el inicio y las rondas ya cargadas funcionan sin red. Una bandera no visitada puede faltar offline.

---

## Identidad visual — Cartografía Helvética

La dirección elegida del laboratorio y ya implementada en el producto:

- Papel `#F2F0E9`, tinta `#101010`, rojo de señal `#E2231A` y gris `#66665F`.
- **Space Grotesk** para títulos y UI; **IBM Plex Mono** para numeración, datos y etiquetas.
- Retícula de 12 columnas, líneas de 1–2 px, radios 0, tablas de modos y tipografía grande.
- Tema claro único, sin toggle de tema. La identidad está pensada como una señalética de papel; una variante nocturna sería otra dirección, no una inversión automática.

El antiguo sistema “Atlas Nocturno” quedó como referencia en la identidad 01 del laboratorio.

---

## Exploración de diseño — `landings.html`

Una galería aparte para auditar la identidad visual. La dirección **03, Cartografía Helvética**, es la que quedó implementada en el sitio real. Abre:

```text
http://localhost:8000/landings.html
```

Son **diez homes estáticos** del mismo producto, cada uno con su propia paleta, tipografía, retícula, tono y una nota de riesgo. No están conectados al juego, no tienen lógica y no se indexan (`noindex`); son maquetas de diseño. La galería usa Google Fonts y banderas en carga anticipada porque es una herramienta de diseño, no la página de producción.

| # | Identidad | Dirección |
|---|---|---|
| 01 | **Atlas Nocturno, refinado** | La dirección anterior del plan, con más aire, pliego de banderas y fichas de archivo. |
| 02 | **Papel & Tinta** | Cuaderno de viaje: postales, sellos, líneas punteadas y serif cálida. |
| 03 | **Cartografía Helvética** | **Elegida e implementada.** Retícula suiza, rojo de señal y tabla de modos; precisión sobre tarjetas. |
| 04 | **Museo del Mundo** | Póster de exposición, marcos, entradas perforadas y tipografía de cartel. |
| 05 | **Riso Club** | Fanzine y riso: azul eléctrico, coral, amarillo, bordes gruesos y sombras offset. |
| 06 | **Jardín Botánico** | Formas orgánicas, verdes suaves y la práctica como hábito que se cultiva. |
| 07 | **Compás Celeste** | Carta estelar, constelaciones y coordenadas; una identidad poética y nocturna. |
| 08 | **La Liga Geográfica** | Escudo, marcador, jornadas y récord personal; energía de liga deportiva. |
| 09 | **Silencio** | Papel hueso, tinta, un sol bermellón y mucho aire; el atlas como objeto. |
| 10 | **Atlas Terminal** | Consola, estado del sistema y comandos; una identidad técnica y nerd. |

Cada ficha de la galería incluye paleta, pareja tipográfica, tipo de layout, tono y el riesgo principal. Al elegir una dirección, el siguiente paso es portar sus tokens y componentes a `index.html` + `css/styles.css`; la galería se queda como laboratorio.

---

## Datos — decisiones editoriales

### Fuente y pool

Los 195 registros salen de [mledoze/countries](https://github.com/mledoze/countries) (licencia ODbL):

- 193 miembros de la ONU + **Ciudad del Vaticano** + **Palestina**.
- Se excluyen territorios dependientes, Taiwán y la Antártida, por decisión editorial.
- Código de bandera: ISO alpha-2 en minúscula (`co`, `jp`, `ps`…), listo para `https://flagcdn.com/w320/<code>.png`.

### Nombres en español

Los nombres vienen de `translations.spa.common` con correcciones puntuales para evitar formas raras o incompletas. Los casos del Apéndice B del plan están cubiertos: **Costa de Marfil**, **Guinea-Bisáu**, **Malí/Níger**, **Kirguistán**, **Yibuti**, **Bután**, **Fiyi**, **Palaos**, **Países Bajos**, **Turquía**, **Chequia**, **Macedonia del Norte**, **Timor Oriental**, **Esuatini**, **Santo Tomé y Príncipe**, **San Vicente y las Granadinas**, **República Democrática del Congo** y **República del Congo**.

### Capitales en español

mledoze solo trae las capitales en inglés; las 195 formas en español se escribieron y revisaron a mano contra el uso de Wikipedia en español. La regla de la primera capital del dataset se aplica a los casos de capital múltiple:

| País | Respuesta usada | Nota |
|---|---|---|
| Sudáfrica | Pretoria | capital administrativa |
| Bolivia | Sucre | capital constitucional; La Paz es sede de gobierno |
| Suiza | Berna | capital de facto |
| Sri Lanka | Sri Jayawardenepura Kotte | el plan fija esta respuesta; Colombo es la capital ejecutiva/comercial |
| Esuatini | Lobamba | primera del dataset; Mbabane es la administrativa |
| Guinea Ecuatorial | Ciudad de la Paz | dato actual de mledoze; Malabo sigue siendo la referencia habitual |
| Israel / Palestina | Jerusalén / Ramala | datos del dataset |

Si cambias una de estas decisiones, hazlo también en `data/countries.js` y actualiza esta tabla.

### QA de datos

- 195 registros, sin nombres ni capitales duplicadas.
- 54 África · 35 América · 47 Asia · 45 Europa · 14 Oceanía.
- Nombres y capitales coincidentes (Yibuti, Luxemburgo, Mónaco, San Marino, Singapur, Túnez, Ciudad del Vaticano) son correctos: ciudad y país comparten nombre.
- El campo `cca3` se conserva como referencia; la bandera usa `code`.

---

## Personalizar

### Cambiar el enlace de donación — `TODO(DUEÑO) #1`

1. Crea una cuenta gratuita en [Ko-fi](https://ko-fi.com) (2 minutos) o usa PayPal.me / Buy Me a Coffee.
2. Reemplaza `https://ko-fi.com/TU_USUARIO` en `js/main.js`. La constante está arriba y tiene el comentario `TODO(DUEÑO) #1`.
3. Nada más. El botón existe en el footer y en el resumen; hasta entonces abre el placeholder de forma segura, sin errores en la página.

### Cambiar el nombre del sitio

“GeoDojo” es un nombre de trabajo. Vive en:

- `index.html` (wordmark, `<title>`, meta OG/Twitter)
- `js/i18n.js` (`app.title`, `share.title`, textos del header)
- `README.md`, `PLAN.md`
- `assets/og.png`, `assets/favicon.svg`

Un buscar y reemplazar en los textos + regenerar/reemplazar los assets es suficiente. No hay carpeta ni puerto que dependan del nombre.

### Editar países

Todo está en `data/countries.js`, una línea por país:

```js
{ code: "co", cca3: "COL",
  name:     { es: "Colombia", en: "Colombia" },
  capital:  { es: "Bogotá",   en: "Bogotá" },
  continent:{ es: "América",  en: "The Americas" } },
```

- `code` debe ser el ISO alpha-2 en minúscula y existir en flagcdn.
- Si añades o quitas países, revisa que cada continente tenga al menos 4 para los distractores (hoy el mínimo es Oceanía con 14).
- Las listas de continentes están en la constante `CONTINENTS`, arriba del archivo.
- No hace falta tocar nada más: quiz, filtros, estadísticas y cola de repaso leen del mismo array.

### Cambiar textos de interfaz

`js/i18n.js` contiene dos diccionarios completos, `es` y `en`. Toda cadena visible sale de `t("clave")`; los textos dinámicos usan interpolación `{n}`, `{country}`, `{answer}`, etc. No dejes texto hardcodeado en HTML/JS.

### Regenerar la imagen social o el icono

`assets/og.png` es 1200×630 y `assets/apple-touch-icon.png` es 180×180. Se generaron a partir de composiciones HTML/SVG de la identidad Helvética (papel, tinta, rojo, Space Grotesk + IBM Plex Mono, banderas de Colombia/Japón/Kenia). Puedes sustituirlos manteniendo esas dimensiones.

---

## Desplegar gratis — `TODO(DUEÑO) #2`

Las tres opciones son gratis, con HTTPS y CDN. El sitio no necesita build: se sube la carpeta tal cual.

### Opción A — Netlify Drop (la más simple)

1. Cuenta gratis en [netlify.com](https://www.netlify.com).
2. Arrastra la carpeta `geodojo` a <https://app.netlify.com/drop>.
3. Renombra el sitio en Site settings. Obtendrás `algo.netlify.app`.
4. Para actualizar: vuelve a arrastrar la carpeta.

### Opción B — Cloudflare Pages

1. Cuenta gratis en [dash.cloudflare.com](https://dash.cloudflare.com).
2. Workers & Pages → Create → Pages → **Upload assets**.
3. Arrastra la carpeta y publica. URL `algo.pages.dev`.
4. Para actualizar: repite el upload o conecta un repo Git.

### Opción C — GitHub Pages

1. Crea un repo `geodojo` y sube el contenido de esta carpeta a `main`.
2. Settings → Pages → Branch `main`, carpeta raíz (`/`).
3. URL `usuario.github.io/geodojo`.
4. El sitio usa rutas relativas, así que funciona en subcarpeta.

### Después de desplegar

- Reemplaza `https://geodojo.example/` en `index.html` por la URL real en `og:url`, `og:image` y `twitter:image` (busca `TODO(DUEÑO) #2`). Los crawlers necesitan URLs absolutas para la imagen social.
- Si usas dominio propio (~US$10–15/año, único gasto posible), actualiza también esas URLs y el DNS. El HTTPS es gratis en las tres plataformas.
- No hay variables de entorno, secretos ni backend.

---

## Revisar exónimos y capitales — `TODO(DUEÑO) #3`

Antes de publicar, repasa 15 minutos la lista del **Apéndice B** de `PLAN.md` jugando al sitio. Los dos puntos que más suelen fallar:

1. Que ninguna forma inglesa se haya colado en el campo español (Moscow/Moscú, Vienna/Viena…).
2. Que las tildes estén donde deben (Bogotá, Asunción, Malí, Níger, Guinea-Bisáu, Yaundé…).

Todos los nombres y capitales están en `data/countries.js`; cualquier corrección es una línea. Esta es la revisión humana que el plan deja al dueño.

---

## Estadísticas y privacidad

Todo se guarda solo en tu navegador:

| Clave | Contenido |
|---|---|
| `geodojo:v1:stats` | `{ rounds, countries: { code: { seen, correct } }, modes: { mode: { attempts, correct, bestPct } } }` |
| `geodojo:v1:lang` | `es` / `en` |
| `geodojo:v1:continent` | `all` o una clave de continente |
| `geodojo:v1:duration` | `10`, `20`, `50` o `unlimited` |
| `geodojo:v1:timer` | `0` (sin cronómetro), `10`, `20` o `30` |

- No hay cookies, analytics ni envío de datos a ningún servidor.
- “Borrar mis datos” está en **Tu progreso**, con confirmación en línea (sin `confirm()` nativo ni modales).
- La cola de repaso se calcula con `seen >= 2 && correct / seen < 0.5`.
- La selección ponderada reserva aproximadamente el 40% de la ronda para la cola de repaso; el resto es aleatorio.
- Los comodines y la racha de la ronda viven en memoria; no se añaden claves nuevas de almacenamiento.

---

## Créditos y licencias

- **Datos**: [mledoze/countries](https://github.com/mledoze/countries), licencia **ODbL**. Atribución obligatoria; está en el footer y aquí.
- **Banderas**: [flagcdn.com](https://flagcdn.com), servidas desde Wikimedia Commons. Backlink en el footer.
- **Tipografías de la app**: Space Grotesk + IBM Plex Mono, SIL Open Font License, autoalojadas en `assets/fonts/` (subset latino de Google Fonts). El laboratorio usa además Fraunces/Inter y otras familias de Google Fonts.
- **Código**: MIT (ver `LICENSE`; conserva las atribuciones de datos y banderas).

---

## Rendimiento y accesibilidad

- HTML + CSS + JS + datos + manifest + service worker: **~177 KB sin comprimir / ~41 KB gzip**. El presupuesto del plan es 120 KB sin comprimir; queda arriba por los 3 modos extra, el CSS de diseño/accesibilidad, la PWA y los comodines/cronómetro, pero el JS+datos gzip son solo ~30 KB.
- Fuentes de la app autoalojadas: **~42 KB woff2** (Space Grotesk 22 KB + IBM Plex Mono 2×10 KB), precargadas y sin petición externa.
- **Lighthouse 12 móvil** (servidor local con gzip, simulando un CDN): **Performance 100 · Accessibility 100 · Best Practices 100 · SEO 100**; FCP 1.1 s · LCP 1.8 s · CLS 0 · TBT 0 ms. El LCP corresponde al hero renderizado por JS; en producción con Brotli/CDN, HTTP/2 y caché de segunda visita suele mejorar.
- Banderas con `preconnect`, `srcset` 2x, `loading="lazy"` salvo la primera pregunta y cajas de dimensiones reservadas para CLS bajo.
- Solo un origen externo en runtime: flagcdn. Las fuentes van incluidas en el repo y no generan peticiones a Google.
- `prefers-reduced-motion: reduce` desactiva animaciones, pulso de racha, giro del compás y confeti.
- Foco gestionado al cambiar de pantalla; `aria-live` en feedback y toast; teclado completo.
- La identidad de papel único se ajustó para contraste AA en texto y microtextos (mínimo 12 px); los tokens viven al inicio de `css/styles.css`.

---

## Estado de las fases

- **F0** — estructura estática, cabecera y sistema base.
- **F1** — 195 países verificados, i18n completo, toggle ES/EN.
- **F2** — motor de rondas configurable (10/20/50/ilimitado), 4 modos base + 3 modos extra (país→bandera, bandera→capital y mezcla), filtros, distractores, resumen y teclado.
- **F3** — dirección “Cartografía Helvética”, tipografías, micro-interacciones, OG/favicon, accesibilidad.
- **F4** — stats locales, récords, cola de repaso, panel de progreso y borrado con confirmación.
- **F5** — donación con placeholder, compartir, README y metadatos.
- **F6 (parcial)** — PWA instalable con shell offline y banderas visitadas; comodines en rondas ilimitadas; cronómetro configurable por pregunta. Quedan reto diario, mapa, contrarreloj e idiomas adicionales.

Pendientes manuales del dueño: **Ko-fi**, **hosting/URL real** y **revisión del Apéndice B**.
