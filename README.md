# GeoDojo

**Tu gimnasio de geografía** · Your geography gym

Juego web para practicar **banderas, capitales y continentes**. Bilingüe español/inglés, sin anuncios, sin backend y sin paso de compilación. También se puede instalar como aplicación.

**Demo:** <https://norwyx.github.io/geodojo/>

## Qué incluye

- **7 modos**: Banderas, Encuentra la bandera, Capitales, Bandera y capital, ¿De quién es esta capital?, Continentes y Mezcla.
- Rondas de **10, 20, 50 preguntas o ilimitadas**.
- **Cronómetro opcional**: sin cronómetro, 10, 20 o 30 segundos por pregunta.
- **Comodines en rondas ilimitadas**: eliminar dos opciones o saltar una pregunta. Se recuperan cada 5 aciertos seguidos.
- Estadísticas locales, récords por modo y cola de repaso.
- Interfaz en **español e inglés**.
- **PWA instalable** con funcionamiento offline del shell y las banderas ya visitadas.
- Navegación por teclado y diseño responsive.

## Cómo correr en local

Los módulos ES necesitan un servidor estático:

```bash
cd geodojo
python3 -m http.server 8000
```

Abre <http://localhost:8000>. No hace falta `npm install` ni compilar nada.

El service worker solo se registra en `localhost` o HTTPS.

## Instalar como app

- **Android/Chrome:** menú del navegador → Instalar app, o el enlace del footer.
- **iPhone/iPad:** Compartir → Añadir a pantalla de inicio.

## Tecnología

HTML, CSS y JavaScript con módulos nativos, sin dependencias. Los 195 países están en `data/countries.js`; la PWA usa `manifest.json` y `sw.js`.

## Privacidad

Todo se guarda en el navegador con `localStorage`: progreso, idioma y preferencias. No hay cookies, analítica ni envío de datos a ningún servidor.

## Créditos y licencias

- **Datos:** [mledoze/countries](https://github.com/mledoze/countries), licencia **ODbL**.
- **Banderas:** [flagcdn.com](https://flagcdn.com).
- **Tipografías:** Space Grotesk e IBM Plex Mono, SIL Open Font License, autoalojadas en `assets/fonts/`.
- **Código:** MIT. Consulta `LICENSE`.
