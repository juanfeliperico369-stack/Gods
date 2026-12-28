# Plan de lanzamiento por etapas

*👤 = el autor · 🤖 = la IA. Se pasa de etapa cuando se cumple la señal, no por fecha.*

## Etapa 0 · Antes de anunciar (2 a 4 semanas)
| Qué | Quién |
|---|---|
| Jugar los tres primeros cantos y anotar qué no gusta | 👤 |
| Probar en tres celulares, un Windows, un Mac y un Linux | 👤 |
| Contestar `PREGUNTAS-PENDIENTES.md`, sobre todo la de religiones | 👤 |
| Registrar el juego y la historia en la DNDA | 👤 |
| Buscar el nombre en la SIC, la USPTO y la EUIPO | 👤 |
| Arreglar lo que salga | 🤖 |

**Señal:** cuatro de cada cinco personas terminan el primer canto sin ayuda.

## Etapa 1 · Página y descargas (mes 1)
Activar Pages, poner el enlace de donación y subirlo también a itch.io, que no cobra por publicar. Empieza `COMUNIDAD.md`.
**Señal:** 500 personas lo jugaron y 50 están en la comunidad.

## Etapa 2 · Google Play (meses 2 a 4)
Pasos en `PUBLICAR.md`. Una cuenta personal nueva pide [12 personas probando 14 días seguidos](https://support.google.com/googleplay/android-developer/answer/14151465).
**Señal:** nota de 4,3 y vuelve el 30 % al otro día.

## Etapa 3 · Steam (página en el mes 4, venta en el 7)
- La página «Próximamente» sale con el video. Cuesta 100 USD.
- Demo en un Steam Next Fest: canto 1, cuatro figuras y versus.
- Descuento del 10 % la primera semana.
- Declarar el uso de IA y el tema religioso.

**Señal para vender:** 2.000 en lista de deseos. Si hay menos de 500, se aplaza.

## Etapa 4 · Epic, Microsoft, GOG y iPhone (meses 8 a 10)
- **Epic:** 100 USD por juego.
- **Microsoft Store:** el mismo programa de Windows, empaquetado.
- **GOG:** elige lo que entra. [Recomienda llegar con el juego terminado o ya vendido en otra parte](https://support.gog.com/hc/en-us/articles/11382878039197-Releasing-your-game-on-GOG-FAQ). Por eso va después de Steam. Le va bien a un juego sin protección anticopia, como este.
- **iPhone:** 99 USD al año y una Mac.

## Etapa 5 · Amazon y lo que siga
Amazon [cerró su tienda para celulares Android en agosto de 2025](https://techcrunch.com/2025/02/20/amazon-is-shutting-down-its-app-store-on-android/): hoy solo sirve para tabletas Fire y Fire TV. La dejo de última.
Después, una cultura nueva cada dos meses, elegida por la comunidad.

## Dónde sale cada versión
| Lugar | Archivo | Comando |
|---|---|---|
| Página, itch.io | Web, todo abierto y gratis | `node tools/construir.mjs web` |
| APK de la página | Web | `bash tools/apk.sh web` |
| Google Play | Normal, con anuncios y compras | `bash tools/aab.sh` |
| Steam, Epic, Microsoft, GOG | Completa | `bash tools/escritorio.sh pago` |
| Amazon Fire | Completa | `bash tools/apk.sh pago` |

## Países con más cuidado
Antes de vender en Malasia, Indonesia, Singapur, Tailandia, India, Pakistán y los países del Golfo, hay que decidir si se publica, se publica con las figuras de religiones vivas apagadas, o no se publica. Mi recomendación: **no salir allí en el primer lanzamiento**.

## Textos para las fichas
> **Corta (80):** Todos los dioses pelean por el fin del mundo. La verdad también es un golpe.

> **Larga:** Una noche se apagó una estrella y nadie la extrañó. Ahora todos los dioses pelean por escribir el próximo universo y tú eres el testigo. Pega, desvía y gánate a la tribuna: con suficiente fe, tu dios muestra su forma verdadera. O detén la pelea y dile lo que de verdad cuenta su mito. Sesenta y seis figuras, cien combates, cuatro finales, crónicas que cambian cada vez y un mundo sin borde. Sin internet, sin cuenta y sin ventajas pagadas.

> **Short (80):** Every god fights over the end of the world. The truth hits just as hard.
