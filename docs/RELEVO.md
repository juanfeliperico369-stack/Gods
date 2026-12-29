# Relevo · God Of The Gods

*29 de diciembre de 2026 · versión 1.7.0 · rama `claude/upbeat-bell-dh083d`.*

## Prompt maestro
Copia desde aquí en la IA que siga:

> Continúas **God Of The Gods**, un juego de pelea 3D con aire de cómic donde pelean todos los dioses, creado por One Zero (Infinite Tree). Repositorio: `juanfeliperico369-stack/Gods`.
>
> **Lee en este orden:** `docs/RELEVO.md`, `docs/PLAN-VIVO.md`, `docs/BIBLIA.md` y la skill `god-of-the-gods-desarrollo`. Después abre el código que vayas a tocar.
>
> **Cómo trabaja el autor:**
> - Todo sale profesional y completo. Nada a medias ni de muestra.
> - Diseño propio. De otros juegos se toman ideas de juego, nunca arte, nombres, música ni código.
> - Que sea divertido, atractivo, fácil de entender y profundo.
> - Verifica con la sintaxis, las conexiones y las pruebas cortas. Las largas, solo si las pide o antes de publicar.
> - Poco chat, sin capturas y sin repetirle lo que ya sabe. Gasta lo justo.
> - Si te corrige algo, corrígelo de una vez. No audites a otras IA salvo que lo pida.
> - El plan cambia: vuelve atrás cuando haga falta.
> - Propón ideas en `docs/PROPUESTAS.md`. Tienes permiso para tomar decisiones de diseño, y las dudas van en `docs/PREGUNTAS-PENDIENTES.md`.
> - Si algo pide más esfuerzo o un modelo más capaz, díselo.
>
> **Lo que no se negocia:** rama y PR, nunca directo a `main` ni `push --force`; ninguna llave ni dato personal en el repositorio; un solo archivo HTML sin internet; español de Colombia primero; no romper las partidas `gotg.v1`; ninguna compra da ventaja; cada verdad con su fuente; se critica al personaje y no a quien cree; ningún nombre de IA en lo que ve quien juega.
>
> **Lo primero que falta:** § «Lo que sigue» de este documento.
>
> **Al terminar:** estados en `PLAN-VIVO.md`, una línea en `BITACORA.md`, este relevo al día, y al autor un resumen de cinco a diez líneas que diga también lo que no se probó.

## Lo que sigue
1. Lo que el autor diga después de jugar.
2. Probar en aparatos reales: celular modesto, Windows y Mac. Lo primero, si la calidad automática deja el juego fluido con el dibujo nuevo.
3. Que alguien de Brasil lea la historia y los mitos (`src/datos/pt.js`).
4. La versión 1.8: compras y códigos reales de anuncios, cuando el autor tenga cuenta.
5. La auditoría: `PROMPT-AUDITORIA.md`.

## Comandos
| Para | Comando |
|---|---|
| Preparar | `npm ci` |
| Construir | `npm run construir` |
| Prueba corta (20 segundos) | `npm run prueba` |
| Dúo (15 segundos) | `node tests/duo.mjs` |
| Favores, templo y Juicio (1 segundo) | `node tests/mundo.mjs` |
| Solo el Eco (3 segundos) | `node tests/eco.mjs` |
| Prueba en navegador (1 minuto) | `node tests/navegador.cjs` |
| Historia y panteón en documento | `node tools/libro.mjs` |
| Página completa | `node tools/sitio.mjs` |
| Todo en un HTML | `node tools/todo.mjs` |
| APK · Play · computador | `tools/apk.sh` · `tools/aab.sh` · `tools/escritorio.sh` |
| Textos que faltan en un idioma | `node tools/traducir.mjs pt` |
| Equilibrio entre figuras (1 minuto) | `node tools/equilibrio.mjs` |
| Ganancias · Imágenes | `node tools/ganancias.mjs` · `node tools/capturas.cjs es` |

Las construcciones de Android piden la llave por variables de entorno. La tiene el autor.

## Trampas conocidas
- En Dúo, `c.f[n]` cambia de objeto con cada relevo: no guardes la referencia. La figura es `eq[lado][f.pu]`.
- Los favores ponen sus puntos en las esquinas entre parcelas porque ahí nunca hay piedras. Si cambias `M` en `mundo.js`, cambia `CELDA` en `favores.js`.
- El Eco guarda cuentas, no teclas. Si cambias el número de situaciones o acciones en `eco.js`, los ecos viejos dejan de servir: sube el `GOTG1` del texto.
- La cabeza del rival cambia el equilibrio: después de tocar `ia.js`, corre `node tools/equilibrio.mjs`.
- Un lazo nuevo va en `src/datos/lazos.js` (`a b~dice a~dice b~remata a~remata b`) y pide su portugués. La prueba revisa que las dos figuras existan.
- El dibujo tiene una sola regla de arte (`ARTE.md`, «La luz»): los efectos entran a la tinta, no van encima. Todo material termina en `salida(c)`; si escribes el color directo, se salta el revelado ACES.
- En el nivel 0 no hay lente: `uDirecto` y `uFino` lo dicen. Cualquier efecto caro va detrás de `uFino`.
- Una textura de sombra sin limpiar da error de la tarjeta: se crean con `Luz.mapa()`.
- El combate (`src/nucleo/`) no sabe nada de la pantalla. Si metes ahí algo visual, la simulación deja de servir.
- El azar sale siempre de `azar.js`. `Math.random` en el núcleo rompe la repetición.
- `docs/HISTORIA.md` y `docs/PANTEON.md` se generan: edita `src/datos/`.
- Las traducciones largas se buscan por la huella del texto en español. Si cambias una coma del español, la prueba falla hasta que traduzcas de nuevo.
- El reto del día sale de la lista de figuras: si agregas una, cambia el de ese día. Publica las figuras nuevas sabiendo eso.
- `descargas/` guarda la APK y los programas de la versión publicada. Al cambiar el juego hay que volver a construirlos.
- Después de `tools/aab.sh` queda `android/play/build/`: no se sube.
