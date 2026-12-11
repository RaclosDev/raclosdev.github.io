# Carlos Sanz Tomero · Portfolio

Portfolio publicado en [portfolio.raclos.es](https://portfolio.raclos.es/). Presenta cuatro aplicaciones propias (Portfolio Tracker, Ascension, PorrApp y LoopDeck), y en cada ficha está la demo real, incrustada y lista para usar sin registro.

## Cómo funciona

Es una sola página estática, sin compilación ni dependencias. El HTML trae los metadatos, los datos estructurados (`Person`) y un resumen para quien no ejecuta JavaScript; el resto lo pinta JavaScript al cargar.

- `index.html`: metadatos, estilos comunes (dispositivo de la demo, avisos de carga) y arranque. Los scripts llevan `?v=AAAAMMDD`: súbelo al cambiar `site.js` o `baraja.js`, porque el servidor no manda cabeceras de caché y el navegador seguiría usando la versión anterior.
- `site.js`: datos del perfil y de los proyectos (`D`), marcado compartido, panel «Sobre mí», selección de proyecto (clic, ↑/↓, Re Pág/Av Pág) y carga de las demos.
- `baraja.js`: el diseño de la portada, con las fichas apiladas que se barajan al cambiar de proyecto.
- `404.html`: página de ruta inexistente, autónoma.
- `robots.txt` y `sitemap.xml`: indicaciones para buscadores.
- `assets/`: CV en PDF, iconos de las apps, capturas en WebP (`assets/screens`, solo para pantallas pequeñas) e imagen para compartir.

### Las demos

Cada ficha incrusta la demo de producción en un `iframe` (móvil a 402 × 874 o web a 1440 × 900, escalada con `zoom`). La del proyecto abierto se carga primero; las demás se precargan después, una tras otra, para que cambiar de proyecto sea instantáneo. Si una demo no responde en 12 s, se ofrece abrirla aparte.

Cada app debe permitir que la incrusten desde `https://portfolio.raclos.es` (`frame-ancestors` en su CSP).

## Desarrollo

```bash
python -m http.server 5185 --bind 127.0.0.1
```

En `localhost` las demos de producción no se dejan incrustar, así que se usan los servidores locales de cada app (puertos 5301 a 5304, en `LIVE` de `site.js`) si están arrancados.

## Iconos de las apps

Los iconos de `assets/icons` no se cambian a mano. El flujo `Sincronizar iconos` se ejecuta cada día (y a demanda desde Actions): lee el `apple-touch-icon` que publica cada demo, lo reduce a 112 px en WebP y lo sube solo si ha cambiado. `assets/icons/sources.json` guarda de dónde salió cada uno. En local: `npm install --no-save sharp` y `node scripts/sync-icons.mjs`.

## Despliegue

La web la sirve Railway como archivos estáticos. No hay analítica ni formularios: el contacto es por correo y LinkedIn. Las fuentes (Anton y Space Grotesk) llegan de Google Fonts.
