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

## Privacidad

Todo se guarda en el navegador con `localStorage`: progreso, actividad, reto diario, logros, ronda en curso, idioma y preferencias. No hay cookies, analítica ni envío de datos a ningún servidor.

## Créditos y licencias

- **Datos:** [mledoze/countries](https://github.com/mledoze/countries), licencia **ODbL**.
- **Banderas:** [flagcdn.com](https://flagcdn.com).
- **Tipografías:** Space Grotesk e IBM Plex Mono, SIL Open Font License, autoalojadas en `assets/fonts/`.
- **Código:** MIT. Consulta `LICENSE`.
