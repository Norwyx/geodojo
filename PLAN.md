# GeoDojo — Plan de proyecto end-to-end

> **Estado:** listo para ejecutar · **Fecha:** diciembre 2026 · **Tipo:** web estática, sin backend, costo $0
> **Nombre propuesto:** *GeoDojo* — «tu gimnasio de geografía». Es un nombre de trabajo; se puede cambiar en 5 minutos (ver §16).
>
> **Quién lee esto:** (a) el dueño del proyecto, y (b) el agente/modelo que ejecute la construcción. El documento es autocontenido: con este único archivo se puede construir el proyecto completo sin ningún contexto adicional de la conversación que lo originó.
>
> **Identidad final (dic 2026):** tras el laboratorio de 10 direcciones de `landings.html`, se implementó **Cartografía Helvética** (dirección 03): papel, tinta y rojo de señal; Space Grotesk + IBM Plex Mono; retícula y tablas; tema claro único. Sustituye la dirección “Atlas Nocturno” y el toggle de temas del plan original.
>
> **Duración de ronda (dic 2026):** además de las rondas de 10, se añadió un paso de preparación al elegir cada modo para escoger **10, 20, 50 o ilimitado**. En ilimitado se puede terminar en cualquier momento; los récords por modo se guardan como porcentaje de acierto.
>
> **PWA y comodines (dic 2026):** se añadieron `manifest.json`, service worker con shell offline y banderas visitadas, iconos y modo standalone. Los **comodines** existen solo en ilimitado: 2 iniciales (máximo 3), eliminar dos opciones o saltar pregunta, y recarga de 1 cada 5 aciertos seguidos. En rondas finitas no hay comodines.
>
> **Cronómetro (dic 2026):** la pantalla de preparación permite elegir sin cronómetro, 10, 20 o 30 segundos por pregunta. Si se agota, cuenta como fallo y revela la respuesta; la preferencia se guarda en `geodojo:v1:timer`.

---

## 0. Cómo usar este documento

- Las decisiones técnicas ya están tomadas (§4) y **no deben reabrirse** salvo bloqueo real. El valor de este plan está en que elimina las decisiones a mitad de camino.
- El roadmap (§14) divide el trabajo en fases F0–F5, cada una con entregable y criterios de aceptación. Ejecutar en orden.
- Hay exactamente **3 pendientes manuales del dueño** (crear cuenta de donaciones, crear cuenta de hosting, revisar la lista de exónimos). Están marcados como `TODO(DUEÑO)` a lo largo del documento. Todo lo demás lo hace el agente.
- El Apéndice C contiene el prompt de arranque para el agente ejecutor.

---

## 1. Resumen ejecutivo

**GeoDojo** es una web de juegos de geografía —banderas, capitales y continentes— pensada para practicar a diario. Es un proyecto personal del dueño, que desde niño aprende capitales y banderas por gusto y nunca encontró un sitio de práctica que sea a la vez: **gratis, rápido, bonito y realmente bueno tanto en español como en inglés**. Este proyecto llena ese hueco.

Es una **página estática pura** (HTML + CSS + JS, sin framework, sin build, sin backend) con los ~195 países del mundo embebidos en un JSON local. Se despliega gratis en Netlify, Cloudflare Pages o GitHub Pages. Como la funcionalidad es simple, **el corazón del proyecto es el diseño** (§8): debe verse hecho con cariño, para que el dueño lo comparta con orgullo y la gente vuelva.

Pillares, en orden de prioridad:

1. **Bonito e intencional** — dirección de diseño "atlas nocturno", nada de plantilla genérica.
2. **Bilingüe real** — todo (interfaz *y* datos) en es/en, con calidad de traducción cuidada.
3. **Ligero y rápido** — primera carga < 1 s en 4G, sin APIs en runtime.
4. **Practicable, no solo jugable** — estadísticas persistentes y cola de repaso de lo que fallaste.
5. **Gratis** — $0 en hosting y operación; donaciones voluntarias como única "monetización".

---

## 2. Contexto y motivación

- El dueño aprendió desde niño geografía por placer: capitales, banderas, países por continente. Quiere **un lugar propio para practicar**, no un leaderboard global ni una red social.
- Los sitios existentes de trivia geográfica suelen fallar en algo: son en inglés solamente, son feos, son lentos, ponen anuncios, o sus datos en español son traducciones descuidadas ("Costa de Marfil" escrito en francés, capitales sin tildes…).
- La motivación a largo plazo: compartir el sitio con amigos y conocidos; si a alguien le sirve, puede invitar un café (donaciones, §10). El sitio debe estar a la altura de ese momento: cuando alguien reciba el link, la primera impresión debe ser "uy, qué bonito", no "otro quiz genérico".

---

## 3. Objetivos y no objetivos

### Objetivos (v1)

1. Costo **$0**: hosting gratis, sin backend, sin base de datos, sin servicios de pago.
2. **Bilingüe completo** es/en: interfaz, nombres de países, capitales, continentes, mensajes.
3. **4 modos de juego** (§7): banderas, capitales, capital→país (inverso), continentes.
4. Rondas de 10 preguntas con feedback inmediato, puntaje, racha y resumen final.
5. **Filtro por continente** persistente (África, América, Asia, Europa, Oceanía o todo el mundo).
6. **Estadísticas locales** y cola de repaso inteligente (§7.4) — guardadas en `localStorage`.
7. **Diseño distintivo** "atlas nocturno" (§8) con tema claro/oscuro.
8. **Botón de donación** discreto y funcional (§10).
9. **Compartible**: URL única, meta tags bonitos al compartir el link (§11).
10. Rendimiento: Lighthouse móvil ≥ 95 en las 4 categorías (§15).

### No objetivos (v1) — no construir ninguna de estas cosas

- Cuentas de usuario, login, sincronización entre dispositivos.
- Multijugador, rankings globales, backend de ningún tipo.
- Juego de mapa interactivo (queda como F6 opcional).
- Anuncios, analytics con cookies, banners de consentimiento.
- Más idiomas además de es/en (F6 opcional).
- CMS o panel de administración: los datos se editan en un solo archivo JSON/JS.

---

## 4. Decisiones técnicas (ya tomadas)

| # | Decisión | Elección | Por qué | Alternativa descartada |
|---|----------|----------|---------|------------------------|
| D1 | Tipo de proyecto | **Sitio 100% estático**: HTML + CSS + JS (ES modules). Sin framework, sin build, sin npm, sin `package.json` | Un quiz son ~6 pantallas; un framework agrega build, dependencias y peso sin beneficio. Sin build: el "deploy" es copiar archivos, la página carga instantánea y nunca "se rompe" por una dependencia desactualizada | React/Astro/Vite — sobreingeniería para este tamaño |
| D2 | Hosting | **Netlify / Cloudflare Pages / GitHub Pages** (las tres gratis; pasos en §13) | Cumplen todo: gratis, HTTPS, CDN global, ancho de banda generoso de sobra para un sitio personal | Vercel (enfocado a frameworks), hosting de pago |
| D3 | Datos de países | **JSON local embebido** (~195 países, ~30 KB), generado una sola vez desde [mledoze/countries](https://github.com/mledoze/countries) | Cero llamadas a APIs en runtime: funciona sin latencia, sin límites de peticiones, sin caídas de terceros, casi offline | REST Countries API en runtime — depende de terceros para cada pregunta |
| D4 | Banderas | **flagcdn.com** (gratis, sin API key, CDN sobre Cloudflare, SVG vectorial de Wikimedia Commons) | Calidad vectorial, cero costo, cero mantenimiento. Se pide backlink en el footer (§10) | Emoji-banderas: **no sirven** — Windows no las renderiza. Descargar 195 SVG al repo: alternativa válida (§6.3) pero innecesaria en v1 |
| D5 | Idiomas | Módulo propio de i18n: diccionario es/en + campos por idioma en el dataset. Sin librerías | Son dos idiomas y ~60 strings; una librería de i18n pesa más que el problema | i18next, etc. |
| D6 | Tipografía | **Fraunces** (display, Google Fonts, OFL) + **Inter** (texto) con `preconnect` y `display=swap` | Fraunces tiene el carácter "atlas antiguo" que pide el concepto; Inter es legible y neutral. Peso total controlado con 2–3 pesos | Inter sola (genérico), system-ui como identidad |
| D7 | Estadísticas | `localStorage` versionado (`geodojo:v1:*`) | Simple, gratis, suficiente para práctica personal | Backend, IndexedDB |
| D8 | Donaciones | Enlace a Ko-fi (alternativas: PayPal.me, Buy Me a Coffee) | Gratis de crear, sin comisión de plataforma en donaciones, sin integrar pagos | Integrar pasarela propia (requiere backend y cuentas) |
| D9 | Licencias | Código del sitio: MIT. Datos: mledoze/countries es **ODbL** → atribución obligatoria en footer y README. Banderas: Wikimedia Commons vía flagcdn | ODbL exige dar crédito; es un enlace en el footer | Ignorar la licencia (no) |

---

## 5. Modelo de continentes y pool de países

Esta sección evita el clásico error bilingüe de los sitios de geografía.

- **Modelo de 6 continentes** (el habitual en el mundo hispano): África, América, Asia, Europa, Oceanía, Antártida. En inglés, "América" se dice **"The Americas"**. Los labels bilingües son:

| Continente | es | en |
|---|---|---|
| África | África | Africa |
| América | América | The Americas |
| Asia | Asia | Asia |
| Europa | Europa | Europe |
| Oceanía | Oceanía | Oceania |

- El campo `region` de mledoze/countries usa exactamente estos valores en inglés (`Africa`, `Americas`, `Asia`, `Europe`, `Oceania`, `Antarctic`): mapea directo.
- **La Antártida queda fuera del pool de preguntas** (no es un país con capital) y **tampoco aparece como opción** en el juego de continentes — una opción que nunca es correcta es ruido malo para un quiz. Pool del juego de continentes: los 5 continentes habitados.
- **Pool de países = ~195**: países independientes miembros de la ONU + **Ciudad del Vaticano** + **Palestina** (estados observadores; el Vaticano es imprescindible en un quiz de capitales). Regla de filtrado sobre mledoze: `unMember === true` **o** `cca3 ∈ [VAT, PLS]`.
- Excluir del pool: territorios dependientes (Puerto Rico, Groenlandia, Aruba…), Taiwán y la Antártida. Es una decisión editorial deliberada (evitar disputas geopolíticas en un sitio personal de práctica). Un toggle "países extra" podría añadirlas en F6, pero no en v1.

---

## 6. Datos — especificación completa

### 6.1 Fuente semilla

[meldoze/countries](https://github.com/mledoze/countries) (licencia ODbL, atribución obligatoria). De ahí se generan una sola vez los ~195 registros. Mapeo de campos:

| Campo GeoDojo | Origen en mledoze |
|---|---|
| `code` (ISO alpha-2, minúscula) | `cca2` → minúsculas; **con esto se arma la URL de flagcdn** |
| `cca3` | `cca3` |
| `name.en` | `name.common` |
| `name.es` | `translations.spa.common` (¡verificar contra el Apéndice B!) |
| `capital.en` | `capital[0]` |
| `capital.es` | **No existe en mledoze** — la escribe el agente y se verifica (ver abajo) |
| `continent.es` / `continent.en` | derivado de `region` con la tabla de §5 |

- **Ojo, hueco real:** mledoze trae nombres de países en español (`translations.spa.common`, p. ej. "Afganistán") pero las capitales **solo en inglés** ("Vienna"). Las capitales en español las redacta el agente con su conocimiento ("Viena") y se verifican contra Wikipedia en español, empezando por la lista de casos delicados del **Apéndice B**. Nunca debe quedar una forma inglesa en el idioma español ("Moscow" en vez de "Moscú" es un bug grave de calidad).
- **Países con capital múltiple o debatida** (Sudáfrica, Bolivia, Sri Lanka, Suiza…): usar **la primera del dataset** como respuesta correcta (Pretoria, Sucre, Sri Jayawardenepura Kotte, Bern) y documentar la decisión en el README. Son casos de trivia famosos; con una respuesta consistente basta.

### 6.2 Formato del archivo local

Un único archivo `data/countries.js` (module JS, no `.json` + fetch: evita un round-trip y CORS local):

```js
export const COUNTRIES = [
  { code: "co", cca3: "COL",
    name:     { es: "Colombia",  en: "Colombia" },
    capital:  { es: "Bogotá",    en: "Bogotá" },
    continent:{ es: "América",   en: "The Americas" } },
  // … ~195 registros, claves cortas, una línea por país
];
```

- Peso esperado: ~30 KB sin comprimir, ~12 KB gzip. Es el único "activo" grande del sitio y se carga una vez al inicio.
- **Control de calidad obligatorio (criterio de aceptación de F1):** cero tildes faltantes, cero formas inglesas en el campo es, los dos Congos desambiguados por nombre completo ("República Democrática del Congo" vs "República del Congo"), verificación completa del Apéndice B.

### 6.3 Banderas (flagcdn.com)

Gratis, sin API key. Formato verificado de URLs (código ISO alpha-2 en minúscula):

| Uso | URL | Nota |
|---|---|---|
| Bandera grande de la pregunta | `https://flagcdn.com/w320/co.png` (+ `srcset` con `w640` 2x) | Ancho fijo, altura variable (¡Nepal!); reservar dimensiones en CSS para CLS = 0 |
| Bandera mini en opciones | `https://flagcdn.com/h40/co.png` (o `h24`) | **Altura fija** → filas de opciones alineadas |
| Vectorial | `https://flagcdn.com/co.svg` | Alternativa sin pérdida |
| Lista de códigos/nombres | `https://flagcdn.com/es/codes.json` | Útil para QA |

- Todas con `loading="lazy"` (salvo la primera pregunta) y `crossorigin` no necesario. Agregar `<link rel="preconnect" href="https://flagcdn.com">` al `<head>`.
- **Alternativa offline total (opcional, F6):** bajar los 195 SVG a `assets/flags/` desde la carpeta `data/` del repo de mledoze. En v1 NO hacerlo: flagcdn está sobre el CDN de Cloudflare y se mantiene actualizado solo.
- **Prohibido usar placeholders** (picsum, lorem ipsum, emojis) en lugar de banderas reales desde el día 1.

---

## 7. Los juegos

### 7.1 Motor de quiz (común a los 4 modos)

- Máquina de estados: `inicio → selección de modo → pregunta → feedback → … → resumen → (repetir | inicio)`.
- **Ronda = 10 preguntas.** Un país no puede repetirse dentro de la misma ronda.
- 4 opciones por pregunta, mezcladas (Fisher–Yates).
- **Regla dura de distractores:** las 3 opciones incorrectas salen del **mismo continente** que la respuesta correcta. Un quiz donde los distractores son países de otro continente es trivial y aburrido; esta regla es la diferencia entre un quiz perezoso y uno bueno.
- **Feedback inmediato:** correcta → verde + check; incorrecta → shake + se resalta la correcta. Se muestra una línea de feedback (Apéndice A) y el avance requiere click o tecla (que el usuario absorba la respuesta, no avanze por reflejo).
- Puntaje: 1 punto por respuesta + **racha** visible; la racha se corta al fallar. **Cronómetro opcional** (10/20/30 s) desde dic 2026.
- Encabezado de ronda: "Pregunta 3/10 · Racha 2" + barra de progreso ámbar.
- Sin repetir la pregunta anterior inmediata (opciones y país).

### 7.2 Los 4 modos

| Modo | Pregunta (es / en) | Estímulo | Opciones |
|---|---|---|---|
| **Banderas** | ¿Qué país tiene esta bandera? / Which country does this flag belong to? | Bandera grande (w320) | 4 nombres de país |
| **Capitales** | ¿Cuál es la capital de {país}? / What is the capital of {country}? | Nombre + bandera grande del país | 4 capitales (mismo continente) |
| **Inverso** | {capital} es la capital de… / {capital} is the capital of… | Nombre de la capital en serif grande | 4 países, cada opción con mini-bandera (h40) + nombre |
| **Continentes** | ¿A qué continente pertenece {país}? / Which continent does {country} belong to? | Nombre + mini-bandera del país | Los 5 continentes (siempre las mismas 5 opciones) |

- **Excepción del modo Continentes:** ignora el filtro de continente (si filtras Europa, "¿a qué continente pertenece X?" siempre es "Europa": trivial). Ese modo es siempre global.
- **Excepción del filtro en modo Banderas/Capitales/Inverso:** si el continente elegido tiene < 14 países, permitir distractores de continentes vecinos (nunca romper la ronda).
- **Extensión implementada después del plan:** además de estos 4 modos, v1 incluye **Encuentra la bandera** (país → bandera), **Bandera y capital** (bandera → capital) y **Mezcla** (ronda con los seis tipos, siempre global). El resto de reglas se mantiene.

### 7.3 Pantalla de resumen (fin de ronda)

- Puntaje grande en Fraunces ("8/10"), mejor racha, mini desglose por continente de la ronda.
- Botones: **Jugar otra vez** (mismo modo), **Cambiar modo** (vuelve al inicio), **Compartir** (§11).
- Tarjeta discreta de donación (§10) — solo aquí y en el footer, nunca durante el juego.
- Racha ≥ 3 con animación; 10/10 con confeti ligero (respetando `prefers-reduced-motion`).

### 7.4 Práctica inteligente (lo que lo hace un "lugar para practicar", no un quiz desechable)

- **Almacenamiento** `geodojo:v1:stats`:
  - Por país: `{ seen, correct }`.
  - Por modo: `{ attempts, correct, best }` → récord por modo visible en las tarjetas del inicio.
- **Cola de repaso:** países con acierto < 50% y ≥ 2 intentos.
- **Selección de preguntas ponderada:** ~60% aleatoria / ~40% desde la cola de repaso (si existe). Así el sitio insiste en lo que aún no sabes.
- **Panel "Tu progreso"** (accesible desde el inicio): % de acierto global, barras por continente, barras por modo, chips con los países "a repasar", y un enlace discreto "borrar mis datos" (con confirmación, sin modal nativo `confirm()`).

---

## 8. Diseño y experiencia — el corazón del proyecto

> La funcionalidad es simple; lo que hará que la gente la comparta y vuelva es que **se sienta hecha con cariño**. Esta sección es la más importante del plan. Los valores exactos (colores, px) son afinables durante la implementación; **la dirección no**.

### 8.1 Concepto: "Atlas nocturno"

Elegante, sereno y cálido — un atlas antiguo abierto en una sala de mapas con luz de lámpara: fondo azul tinta profundo, acentos ámbar dorado, tipografía serif con carácter, tarjetas sobre superficies elevadas y detalles pequeños que delatan mano humana. Serio sin ser aburrido; juguetón en los micro-momentos (la racha que pulsa, el confeti del 10/10).

### 8.2 Tokens de diseño (punto de partida, afinable con AA verificado)

| Token | Dark "Atlas nocturno" (por defecto) | Light "Papel" |
|---|---|---|
| `--bg` | `#0D1524` | `#F7F2E7` |
| `--surface` | `#141F33` | `#FFFDF6` |
| `--border` | `rgba(234,230,220,.14)` | `rgba(35,43,58,.14)` |
| `--text` | `#EAE6DC` | `#232B3A` |
| `--text-2` | `#9AA3B5` | `#6B7180` |
| `--accent` (ámbar) | `#F0B429` | `#C98A12` |
| `--ok` | `#5CC98F` | `#2F9E63` |
| `--err` | `#E5715F` | `#C4483A` |

- Tema: por defecto sigue `prefers-color-scheme`; el toggle (icono sol/luna inline SVG) persiste en `geodojo:v1:theme`. El brand/OG siempre se muestra en dark.
- Contraste AA (≥ 4.5:1 texto) **obligatorio en ambos temas** — verificar con cualquier contrast checker durante F3.

### 8.3 Tipografía y escala

- **Fraunces** 600/700 (+ itálica para acentos puntuales) para wordmark, preguntas, números y titulares. **Inter** 400/500/600 para UI y opciones.
- Google Fonts con `<link rel="preconnect">` a `fonts.googleapis.com` y `fonts.gstatic.com` (crossorigin) + `display=swap`. Pesos estrictamente limitados a los listados.
- Escala base: pregunta `clamp(1.35rem, 3vw, 1.9rem)` en Fraunces; opciones 1.05rem Inter; puntaje del resumen en Fraunces 600 ~3rem. Interlineado generoso.

### 8.4 Layout

- **Móvil primero**, contenedor central `max-width: 640px`, padding lateral 20px.
- **Header fino:** wordmark "GeoDojo" (Fraunces itálica queda bien), toggle de idioma `ES | EN` (pill), toggle de tema (icono). Siempre visible en las tres pantallas.
- **Inicio:** hero compacto (título + tagline "Tu gimnasio de geografía" / "Your geography gym") → chips de continente (Todo el mundo por defecto, persistente) → **4 tarjetas de modo** en grilla 2×2 (1 col en móvil): icono SVG inline dibujado a mano (bandera, edificio con cúpula, pin invertido, globo), nombre, micro-descripción, y el récord personal en ámbar si existe. Tocar la tarjeta = jugar ese modo con el continente seleccionado. Abajo, enlace "Tu progreso" y footer.
- **Pregunta:** barra de progreso arriba; tarjeta central con el estímulo (bandera con borde fino 1px y sombra suave, ~320px de ancho con dimensiones reservadas, o el texto en serif si el estímulo es texto), pregunta en Fraunces, 4 botones apilados de ancho completo con índice `1–4` a la izquierda; pie con racha + puntaje.
- **Resumen:** número gigante, barras de desglose, botones apilados, tarjeta de donación.
- Sin modales, sin dialogs; toasts propios si se necesitan (p. ej. "Enlace copiado").

### 8.5 Micro-interacciones y movimiento

- Hover en opción: `translateY(-2px)` + borde ámbar; `:focus-visible` con anillo ámbar (navegación por teclado de primera clase).
- Correcta: fondo verde suave + icono check, 250 ms. Incorrecta: shake 300 ms + la correcta se resalta en verde.
- Racha ≥ 3: el contador pulsa una vez. 10/10: confeti ligero (~1.5 KB de JS propio o CSS, **nunca** una librería npm).
- Transiciones entre pantallas: fade/slide 150–200 ms.
- **Regla dura:** todo lo anterior se desactiva con `prefers-reduced-motion: reduce`.

### 8.6 Idioma como feature visible

- Toggle `ES | EN` siempre en el header; cambia **al vuelo sin recargar**: strings de UI, nombres de países, capitales, continentes, `<html lang>`, `<title>` y meta description.
- Resolución del idioma inicial: `?lang=` en la URL → `localStorage` → `navigator.language` (es-* → es) → español por defecto.

### 8.7 Accesibilidad (obligatorio, no opcional)

- Teclado: `1–4` responde, `Enter`/`Espacio` avanza, `Esc` vuelve al inicio. Sin conflicto con inputs porque no hay inputs.
- `aria-live="polite"` en la línea de feedback. Manejo de foco al cambiar de pantalla (el foco cae en el título de la nueva pantalla).
- **Regla del `alt`:** cuando la bandera **es** la pregunta (modo Banderas), `alt=""` + `aria-hidden` — el `alt` revelaría la respuesta. Cuando la bandera es decorativa junto a un texto que ya nombra el país (opciones del modo Inverso), también `alt=""`. Solo llevan `alt` descriptivo las banderas informativas cuyo país ya se reveló.
- Targets táctiles ≥ 44px; contraste AA en ambos temas; HTML semántico (`header/main/footer`, `button` reales, no divs clicables).

### 8.8 Anti-checklist (prohibido — el look genérico de IA)

- Nada de gradientes azul→morado, glassmorphism de moda, sombras enormes difusas.
- Nada de emojis como iconografía de UI (los emojis solo en el texto compartible del resultado).
- Nada de tarjetas idénticas en fila sin jerarquía; nada de "hero" con foto stock de personas señalando un mapa.
- Nada de dashboard-style: esto es una *sala de lectura*, no un SaaS.
- Nada de `border-radius: 2rem` en todo; radios moderados (8–14px) con 1–2 detalles con radio grande como firma.

---

## 9. Idiomas (i18n) — especificación

- `js/i18n.js`: diccionario `{ es: {...}, en: {...} }` con **todas** las strings de UI (copys clave en Apéndice A; el agente completa el resto con el mismo tono).
- Regla: **cero texto visible hardcodeado** en HTML o JS — todo pasa por `t("clave")` (excepto el wordmark).
- El dataset ya es bilingüe por diseño (`name.es`, `capital.es`, etc.), así que el quiz no traduce: selecciona el campo del idioma activo.
- Interpolación simple (`{país}`, `{capital}`, `{respuesta}`) hecha con `replace`, sin dependencias.
- Tono de copy: cálido y directo, tuteo en es, "you" en en. Frases cortas. Cero exceso de signos de exclamación.

---

## 10. Donaciones

- **Proveedor recomendado: Ko-fi** (gratis de crear, sin comisión de plataforma en donaciones, página de perfil bonita). Alternativas equivalentes si el dueño prefiere: PayPal.me, Buy Me a Coffee. Elegir una; la integración es idéntica.
- **Integración:** un enlace `<a>` con `target="_blank" rel="noopener"` + icono de taza inline SVG. Exactamente **dos** apariciones:
  1. Footer: "☕ Apóyame / Support me" discreto, junto a los créditos.
  2. Pantalla de resumen de ronda: tarjeta pequeña — es: "¿Te sirvió GeoDojo hoy? Invítame un café ☕ (nunca es obligatorio)" / en: "Did GeoDojo help today? Buy me a coffee ☕ (never required)". Un botón, sin imaginería de manos pidiendo.
- **Nunca** interrumpir el juego ni mostrar banners flotantes. El sitio se siente orgulloso, no necesitado.
- `TODO(DUEÑO) #1`: crear la cuenta (Ko-fi → ko-fi.com → "Create" → 2 min) y reemplazar el placeholder `https://ko-fi.com/TU_USUARIO` que el agente deja marcado con un comentario `<!-- TODO(DUEÑO) -->`. Mientras tanto el botón existe pero apunta al placeholder: no debe haber bugs visibles.
- Créditos del footer (obligatorios, junto al de donación): "Datos: mledoze/countries (ODbL) · Banderas: flagcdn.com" — es la atribución de la licencia y el backlink que flagcdn pide amablemente.

---

## 11. Compartir y metadatos

- La primera impresión al recibir el link por WhatsApp/Twitter/Discord importa tanto como la página. Meta tags estáticos en `index.html`:
  - `<title>GeoDojo — Tu gimnasio de geografía</title>` (dinámico según idioma activo).
  - `description` bilingüe (la del idioma activo).
  - OG: `og:title`, `og:description`, `og:image` → `assets/og.png` (**1200×630**: wordmark Fraunces sobre fondo del tema dark, un par de banderas mini y el tagline; se genera con cualquier herramienta disponible en la sesión — puede ser un SVG exportado a PNG), `og:url`, `og:type=website`.
  - `twitter:card=summary_large_image`.
- Favicon: `assets/favicon.svg` (globo minimalista con la paleta ámbar/tinta) + `apple-touch-icon.png` 180×180.
- `<meta name="theme-color">` por tema (dark `#0D1524`, light `#F7F2E7`).
- **Botón Compartir** en el resumen: `navigator.share()` si existe, si no copia la URL al portapapeles con toast "Enlace copiado". En v1 comparte solo el sitio; en F6 el desafío diario comparte el resultado.
- `robots: index, follow`. Sin sitemap (una sola página).

---

## 12. Estructura de archivos

```
geodojo/
├─ index.html            # única página: header + 3 pantallas + footer
├─ assets/
│  ├─ favicon.svg
│  ├─ apple-touch-icon.png
│  └─ og.png             # 1200×630
├─ css/
│  └─ styles.css         # UN solo archivo, tokens arriba, ~15–25 KB
├─ data/
│  └─ countries.js       # export const COUNTRIES = [...], ~195 países
├─ js/
│  ├─ main.js            # arranque, cambio de pantalla, idioma/tema
│  ├─ i18n.js            # diccionario es/en + t()
│  ├─ quiz.js            # motor de rondas + los 4 modos + distractores
│  ├─ stats.js           # localStorage, cola de repaso, panel de progreso
│  └─ ui.js              # helpers de DOM, animaciones, confeti, toast
├─ PLAN.md               # este documento
└─ README.md             # cómo correr, desplegar, cambiar el Ko-fi, editar datos
```

- ~8 archivos de código propio, **< 120 KB sin comprimir en total**. Sin `package.json`, sin `node_modules`, sin build, sin lockfiles.
- Convenciones: ES modules (`type="module"`); CSS con custom properties para todos los tokens; JS en funciones puras de datos + un módulo de render; comentarios solo donde algo no sea obvio.
- Nota de desarrollo local: con ES modules no se abre con doble-click en `file://`; para probar: `python3 -m http.server 8000` en la carpeta y abrir `http://localhost:8000`. El README lo explica.

---

## 13. Despliegue gratis — pasos concretos

Las tres opciones son 100% gratis e incluyen HTTPS y CDN global. Elegir según el dueño:

**Opción A — Netlify Drop (la más simple, cero git).** `TODO(DUEÑO) #2a`
1. Crear cuenta gratis en netlify.com.
2. Arrastrar la carpeta del proyecto a `app.netlify.com/drop`.
3. Obtener URL `algo.netlify.app`; renombrar el sitio en Site settings.

**Opción B — Cloudflare Pages (recomendada si el dueño ya usa Cloudflare).** `TODO(DUEÑO) #2b`
1. Cuenta gratis en dash.cloudflare.com → Workers & Pages → Create → Pages → **Upload assets**.
2. Arrastrar la carpeta → URL `algo.pages.dev`, ancho de banda sin cargo.
3. Actualizaciones futuras: repetir el upload (o conectar el repo de git para despliegue automático).

**Opción C — GitHub Pages (si el dueño usa git).** `TODO(DUEÑO) #2c`
1. Crear repo `geodojo` → `git push`.
2. Settings → Pages → Branch `main` / carpeta raíz.
3. URL `usuario.github.io/geodojo`.

- Actualizar el sitio en cualquier opción = volver a arrastrar la carpeta (o `git push`).
- **Dominio propio: opcional y es el único costo posible del proyecto** (~US$10–15/año en cualquier registrador; el DNS y el SSL son gratis en las tres plataformas). Si el sitio crece y se comparte mucho, `geodojo.com` (o similar) vale la pena; v1 funciona perfecto con el subdominio gratis.
- El README.md del proyecto debe incluir estos pasos en limpio para que el dueño no dependa de este plan.

---

## 14. Roadmap de fases

Esfuerzo total estimado del agente: 15–20 h. Flujo sugerido: ejecutar **F0–F2**, parar, dejar que el dueño juegue y dé feedback; luego **F3–F5**. F6 solo si el dueño lo pide.

### F0 — Esqueleto y despliegue "hola mundo" (1 h)
- [ ] Estructura de carpetas de §12, `index.html` con las 3 pantallas vacías, CSS con tokens, git init, primer commit.
- [ ] Desplegar el esqueleto (opción de §13 que elija el dueño) → URL pública viva.
- **Aceptación:** la URL carga con el header y el fondo "atlas nocturno".

### F1 — Datos + i18n (2–3 h)
- [ ] Generar `data/countries.js` desde mledoze/countries (reglas de §5 y §6): ~195 países.
- [ ] Redactar y verificar capitales en español; recorrer **todo el Apéndice B**.
- [ ] `i18n.js` con el diccionario completo de UI (Apéndice A como base) + toggle ES/EN funcional.
- **Aceptación:** al alternar el toggle cambia todo el texto visible; spot-check de 10 países al azar en ambos idiomas sin errores de tildes; el JSON pesa < 40 KB.

### F2 — Motor de quiz + 4 modos (4–6 h)
- [ ] Máquina de estados de §7.1; rondas de 10; distractores del mismo continente; filtro de continente persistente; modo Continentes siempre global (§7.2).
- [ ] Feedback inmediato, puntaje, racha, resumen de ronda (§7.3); teclado 1–4/Enter.
- **Aceptación (el dueño la juega):** los 4 modos completan rondas en ambos idiomas; ningún país se repite en una ronda; los distractores son del mismo continente; el resumen cuadra.

### F3 — Diseño completo + accesibilidad (4–6 h) ← la fase más importante
- [ ] Todo §8: temas dark/light con toggle persistente, tipografía Fraunces/Inter, textura de fondo sutil (SVG inline: trama de puntos o curvas de nivel muy tenues, nunca ruidosa), micro-interacciones, confeti del 10/10, iconos dibujados a mano.
- [ ] Todo §8.7 (accesibilidad) y §11 (OG, favicon, theme-color, og.png).
- [ ] Responsive probado en 360px, 768px y 1440px.
- **Aceptación:** Lighthouse móvil ≥ 95 en las 4 categorías; contraste AA en ambos temas; cero layout shift con las banderas; el dueño abre el sitio y dice "esto se ve bien" (checkpoint real de aprobación).

### F4 — Práctica y estadísticas (2–3 h)
- [ ] `stats.js` según §7.4: stats por país/modo, cola de repaso, selección ponderada 60/40, panel "Tu progreso", borrar datos.
- **Aceptación:** las stats sobreviven recarga; un país fallado reaparece más seguido; el panel muestra barras correctas por continente y modo.

### F5 — Donaciones + compartir + README (1–2 h)
- [ ] Botones de donación (§10) con placeholder `TU_USUARIO` + comentario `TODO(DUEÑO)`.
- [ ] Botón Compartir (navigator.share / copiar) y toast.
- [ ] README.md final (correr local, desplegar con los pasos de §13, cambiar el Ko-fi, cómo editar datos).
- **Aceptación:** el sitio está listo para publicar; solo quedan los 3 pendientes manuales del dueño.

### F6 — Extras opcionales (a voluntad del dueño, nunca antes)
- **Desafío diario:** 10 preguntas iguales para todo el mundo cada día (PRNG con semilla = fecha, p. ej. mulberry32 + hash de YYYY-MM-DD), una sola participación al día, resultado compartible estilo Wordle: "GeoDojo 🌍 8/10 🔥 ¡juega tú! {url}". Es el mejor gancho viral posible para este sitio.
- **Juego de mapa:** "¿dónde está X?" con clic sobre un mapa SVG (los contornos GeoJSON están en la carpeta `data/` de mledoze — ya verificado). Sube mucho el peso; solo si el dueño lo quiere.
- ~~PWA offline (manifest + service worker cacheando shell + banderas visitadas)~~ **Implementado (dic 2026)**, junto con comodines en ilimitado y cronómetro configurable por pregunta. Quedan modo contrarreloj, más idiomas (pt, fr) y toggle "incluir territorios".

---

## 15. Presupuesto de rendimiento y Definition of Done

**Presupuesto de rendimiento (límites, no sugerencias):**

| Métrica | Límite |
|---|---|
| Peso propio total (HTML+CSS+JS+datos) | ≤ 120 KB sin comprimir |
| JS propio (incluido datos) | ≤ 60 KB |
| Lighthouse móvil (Performance / A11y / BP / SEO) | ≥ 95 / ≥ 95 / 100 / 100 |
| LCP / CLS | < 1,5 s / < 0,05 |
| Llamadas a APIs en runtime | 0 (solo flagcdn y Google Fonts) |

**Definition of Done — el proyecto está completo cuando:**

- [ ] Los 4 modos + filtros + stats + donación + compartir funcionan en es y en.
- [ ] Juega sin errores en móvil y escritorio; cero errores en consola.
- [ ] Presupuesto de rendimiento cumplido (Lighthouse adjunto al commit final).
- [ ] Apéndice B verificado por un humano (`TODO(DUEÑO) #3` — 15 min de repaso).
- [ ] Atribuciones en el footer (mledoze ODbL + flagcdn) y en el README.
- [ ] README con los pasos de §13 en limpio.
- [ ] Git history limpio, un commit por fase.
- [ ] Solo quedan los 3 pendientes manuales del dueño, listados al final de la entrega.

---

## 16. Riesgos y decisiones abiertas

| Riesgo | Mitigación |
|---|---|
| Calidad de los nombres/capitales en español (el hueco que ningún otro sitio llena) | Apéndice B + verificación humana `TODO(DUEÑO) #3` |
| Banderas emoji en Windows | Ya resuelto por diseño: imágenes flagcdn, no emojis (D4) |
| Dependencia externa de flagcdn | Riesgo bajo (CDN Cloudflare, actualizado 2026); plan B documentado en §6.3 (vendor local de SVGs) |
| Capitales múltiples/debatidas | Regla fija: la primera del dataset, documentada en README (§6.1) |
| El look genérico de IA | §8 completo: concepto + tokens + anti-checklist; checkpoint humano al final de F3 |
| Nombre/branding | "GeoDojo" es el nombre de trabajo. Alternativas si no convence: "Mundotrivia", "Flagmate", "Capitales y Banderas". El nombre vive en el wordmark y los meta: cambiarlo es un find-replace de 5 minutos; la carpeta/puerto no dependen de él |

**Decisiones abiertas (el dueño decide, ninguna bloquea la construcción):**
1. Nombre final (§16 arriba).
2. Proveedor de donaciones: Ko-fi recomendado; PayPal.me/BMC equivalentes.
3. Plataforma de hosting (A/B/C en §13) y si comprar dominio propio después.

---

## Apéndice A — Copys bilingües clave (base del diccionario; el agente completa el resto con el mismo tono)

| Clave | es | en |
|---|---|---|
| `tagline` | Tu gimnasio de geografía | Your geography gym |
| `mode.flag` | Banderas | Flags |
| `mode.flag.desc` | ¿De qué país es cada bandera? | Whose flag is this? |
| `mode.capital` | Capitales | Capitals |
| `mode.capital.desc` | Aprende la capital de cada país | Learn every country's capital |
| `mode.reverse` | ¿De quién es esta capital? | Whose capital is this? |
| `mode.reverse.desc` | El camino inverso: capital → país | The reverse way: capital → country |
| `mode.continent` | Continentes | Continents |
| `mode.continent.desc` | ¿A qué continente pertenece cada país? | Which continent does it belong to? |
| `q.flag` | ¿Qué país tiene esta bandera? | Which country does this flag belong to? |
| `q.capital` | ¿Cuál es la capital de {país}? | What is the capital of {country}? |
| `q.reverse` | {capital} es la capital de… | {capital} is the capital of… |
| `q.continent` | ¿A qué continente pertenece {país}? | Which continent does {country} belong to? |
| `fb.correct` | ¡Correcto! | Correct! |
| `fb.wrong` | Casi. Era {respuesta}. | Not quite. It was {respuesta}. |
| `btn.next` | Siguiente | Next |
| `btn.again` | Jugar otra vez | Play again |
| `btn.home` | Cambiar modo | Change mode |
| `btn.share` | Compartir | Share |
| `round.progress` | Pregunta {n} de {total} | Question {n} of {total} |
| `round.streak` | Racha {n} | Streak {n} |
| `summary.title` | Ronda terminada | Round complete |
| `summary.score` | Puntuación | Score |
| `summary.best_streak` | Mejor racha | Best streak |
| `summary.record` | ¡Nuevo récord personal! | New personal best! |
| `stats.title` | Tu progreso | Your progress |
| `stats.review` | A repasar | To review |
| `stats.reset` | Borrar mis datos | Clear my data |
| `donate.cta` | ¿Te sirvió hoy? Invítame un café ☕ (nunca es obligatorio) | Did it help today? Buy me a coffee ☕ (never required) |
| `donate.footer` | Apóyame | Support me |
| `continent.all` | Todo el mundo | Worldwide |
| `toast.copied` | Enlace copiado | Link copied |
| `footer.credit` | Datos: mledoze/countries (ODbL) · Banderas: flagcdn.com | Data: mledoze/countries (ODbL) · Flags: flagcdn.com |

---

## Apéndice B — Verificación de exónimos y capitales delicadas (checklist de F1)

`TODO(DUEÑO) #3`: al final de F1, el dueño repasa esta lista en la web ya funcionando (~15 min).

**Nombres de país que un modelo suele dejar en inglés o mal escritos en español:**

| en (dataset) | es correcto |
|---|---|
| Ivory Coast | Costa de Marfil |
| Vatican City | Ciudad del Vaticano |
| East Timor | Timor Oriental |
| Guinea-Bissau | **Guinea-Bisáu** (tilde en la ú) |
| Cape Verde | Cabo Verde |
| Eswatini | Esuatini (RAE) — o "Eswatini"; elegir uno y ser consistente |
| Mali / Niger | **Malí / Níger** (con tilde) |
| Myanmar | Myanmar (antes Birmania; nunca mezclar) |
| Czechia | Chequia |
| North Macedonia | Macedonia del Norte |
| Turkey / Türkiye | Turquía (es) · Türkiye (en, preferido actual) |
| Kyrgyzstan / Tajikistan / Uzbekistan | Kirguistán / Tayikistán / Uzbekistán |
| Bhutan / Djibouti / Fiji / Palau | Bután / Yibuti / Fiyi / Palaos |
| United States | Estados Unidos |
| Netherlands | Países Bajos (nunca "Holanda") |
| United Kingdom | Reino Unido |
| DR Congo / Congo | **República Democrática del Congo / República del Congo** — nunca abreviar a "Congo" a secas en las opciones: son dos países distintos del pool |
| The Gambia / The Bahamas | Gambia / Bahamas |
| São Tomé and Príncipe | Santo Tomé y Príncipe |
| UAE / CAR | Emiratos Árabes Unidos / República Centroafricana |

**Capitales con forma propia en español (verificar contra Wikipedia en es; cero formas inglesas en el campo es):**
Viena, Varsovia, Bruselas, Praga, Atenas, Roma, Lisboa, Moscú, Copenhague, Bucarest, Liubliana, Reikiavik, El Cairo, Abiyán, Acra, Yamena, Yaundé, Nuakchot, Adís Abeba, Trípoli, Túnez, Riad, Teherán, Bagdad, Daca, Katmandú, Timbu, Yakarta, Nom Pen, Vientián, Hanói, Seúl, Pekín, Tokio, Ulán Bator, Asjabad, Biskek, Dusambé, Taskent, Ereván, Bakú, Tiflis, Nueva Delhi, La Habana, Ciudad de Panamá, Brasilia, Camberra.

**Regla general:** toda capital cuyo nombre en español difiere del inglés lleva exónimo español; toda tilde española correcta (Bogotá, Asunción, Malabo…). Si hay duda en un caso no listado: Wikipedia en español decide.

---

## Apéndice C — Prompt de arranque para el agente ejecutor

Copiar y pegar en una sesión nueva del modelo, abierta en esta carpeta (o pegar el contenido completo de PLAN.md si el modelo no puede leer archivos):

> Lee completo el archivo `PLAN.md` de esta carpeta y construye el proyecto que describe, fase por fase y en orden: F0 → F5. F6 queda fuera salvo que yo te lo pida expresamente.
>
> Reglas de ejecución:
> 1. Las decisiones de §4 están tomadas: **no introduzcas frameworks, build steps, npm, ni ninguna dependencia**. El proyecto es HTML+CSS+JS puro.
> 2. Todo texto visible pasa por el diccionario i18n: cero strings hardcodeadas (§9).
> 3. En F1, verifica el dataset completo contra los Apéndices A y B antes de continuar: los exónimos y capitales en español impecables son el diferenciador del producto.
> 4. Respeta el presupuesto de rendimiento de §15 como límites duros y el anti-checklist de §8.8: nada de look genérico.
> 5. Al terminar cada fase, dime qué hiciste y qué debo probar yo, y haz commit antes de seguir.
> 6. Los tres `TODO(DUEÑO)` (cuenta Ko-fi, cuenta de hosting, revisión del Apéndice B) déjalos implementados con placeholders claramente marcados: no los intentes resolver tú.
> 7. Si algo de este plan te parece inconsistente, aplícalo de la forma más simple posible y anótalo en tu reporte de fase; no bloquees la construcción preguntando.
>
> Empieza con F0.

---

*Plan escrito en diciembre de 2026. Verificaciones de fuentes hechas al escribirlo: flagcdn.com (gratis, sin key, formatos confirmados) y mledoze/countries (ODbL, con traducciones al español). Si pasa más de un año antes de ejecutar, vale la pena re-verificar que ambos servicios sigan operativos.*
