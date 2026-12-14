# GeoDojo

**Tu gimnasio de geografía** · Your geography gym

Juego web para practicar **banderas, capitales y continentes**. Bilingüe español/inglés, sin registro. También se puede instalar como aplicación.

**Demo:** <https://norwyx.github.io/geodojo/>

## Qué incluye

- **17 modos**: banderas, encuentra la bandera, capitales, bandera y capital, capital inversa, continentes, capital → bandera, bandera → continente, continente → país, el intruso, países vecinos, detalle de bandera, contrarreloj, supervivencia, reto diario, repaso y mezcla.
- Rondas de **10, 20, 50 preguntas o ilimitadas**.
- **Cronómetro opcional**: sin cronómetro, 10, 20 o 30 segundos por pregunta.
- **Comodines en rondas ilimitadas**: eliminar dos opciones o saltar una pregunta. Se recuperan cada 5 aciertos seguidos.
- **Repaso dirigido**: practica los países que fallas, desde el inicio o desde el resumen de errores.
- **Reto diario** con una sola intentona, racha de días y resultado compartible.
- **Ronda en curso** que se recupera al volver a la app.
- **Logros y calendario** de actividad, todo en local.
- Estadísticas locales y récords por modo.
- Interfaz en **español e inglés**.
- **PWA instalable** con funcionamiento offline del shell y las banderas ya visitadas.
- Navegación por teclado y diseño responsive.

## Instalar como app

- **Android/Chrome:** menú del navegador → Instalar app, o el enlace del footer.
- **iPhone/iPad:** Compartir → Añadir a pantalla de inicio.

## Tecnología

HTML, CSS y JavaScript con módulos nativos, sin dependencias. Los 195 países están en `data/countries.js`, las fronteras terrestres en `data/borders.js`, y la PWA usa `manifest.json` y `sw.js`.

## SEO y visibilidad orgánica

Qué hay montado (todo estático, sin build):

- **`index.html`** con título y descripción orientados a búsqueda ("juego de banderas y capitales del mundo"), canonical, OG/Twitter con la URL real y datos estructurados (`WebApplication` + `FAQPage` en JSON-LD). El JS mantiene `<title>` y `description` sincronizados con el idioma activo.
- **Bloque de contenido estático** bajo la app en `index.html` (bilingüe, se alterna con el selector ES/EN): Google indexa texto real aunque no ejecute JS.
- **8 páginas de contenido** (4 temas × es/en), enlazadas entre sí y con el juego mediante deep-links `index.html?mode=…`:
  `banderas.html` / `flags.html` · `capitales.html` / `capitals.html` · `continentes.html` / `continents.html` · `reto-diario.html` / `daily-challenge.html`.
  Cada una con su propio título, descripción, canonical, par `hreflang` es/en y FAQ. Diseño discreto: lo visible es solo héroe + "cómo funciona" en tres líneas, y los consejos + preguntas frecuentes viven plegados en un único bloque `<details>` (Google los indexa igual, plgados o no).
- **`sitemap.xml`** (con las alternancias de idioma) y **`robots.txt`**.
- **`landings.html`** (el laboratorio de diseño) sigue con `noindex`: no compite con las páginas indexables.

Pasos manuales para que Google empiece a mandar tráfico (solo el dueño puede):

1. **Google Search Console** (<https://search.google.com/search-console>): añade la propiedad `https://norwyx.github.io/geodojo/`, verifica con un registro DNS o un archivo HTML, y envía `https://norwyx.github.io/geodojo/sitemap.xml` en "Sitemaps". Pide "Indexación → URL inspection → Request indexing" para `/`, `banderas.html` y `capitales.html`.
2. **Bing Webmaster Tools** (<https://www.bing.com/webmasters>): importa la propiedad desde Search Console (un clic) y añade el mismo sitemap.
3. Comparte el sitio donde puedas (el reto diario y su resultado compartible son el mejor gancho): los primeros enlaces externos aceleran el rastreo.
4. Ten paciencia: el indexado inicial tarda días y el posicionamiento, semanas. El contenido de las 8 páginas es lo que responde a búsquedas reales ("juego de banderas del mundo", "world flags quiz", "quiz de capitales"…).

**Si te mudas de dominio** (p. ej. a `geodojo.com`): busca y reemplaza `https://norwyx.github.io/geodojo` en `index.html`, las 8 páginas de contenido, `sitemap.xml` y `robots.txt`, y vuelve a enviar el sitemap en Search Console. GitHub Pages redirige 301 del subdominio al dominio custom si lo configuras, así que no pierdes lo indexado.

## Privacidad

Todo se guarda en el navegador con `localStorage`: progreso, actividad, reto diario, logros, ronda en curso, idioma y preferencias. No hay cookies, analítica ni envío de datos a ningún servidor.

## Créditos y licencias

- **Datos:** [mledoze/countries](https://github.com/mledoze/countries), licencia **ODbL**.
- **Banderas:** [flagcdn.com](https://flagcdn.com).
- **Tipografías:** Space Grotesk e IBM Plex Mono, SIL Open Font License, autoalojadas en `assets/fonts/`.
- **Código:** MIT. Consulta `LICENSE`.
