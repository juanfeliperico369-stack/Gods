# Entrega y cierre · God Of The Gods 1.7.0

*29 de diciembre de 2026. Lo escribe la IA de apoyo que construyó el juego, por orden del autor, al cerrar su trabajo. Es para la IA central: qué se hizo, qué está comprobado, qué no y qué falta. Donde otro documento diga algo distinto sobre el estado, manda este.*

## 1. En corto
- El juego se puede jugar entero, de la portada a los cuatro finales. **Nadie lo ha jugado todavía en un aparato real.**
- No quedó código a medias ni cambios sin subir. Lo que falta es trabajo no empezado (§ 6) o cosas que solo puede hacer el autor (§ 7).
- Todo está en la rama `claude/upbeat-bell-dh083d` y en el **PR n.º 1, abierto y sin unir**. `main` solo tiene el commit inicial.
- **Lo más urgente:** la llave que firma la versión de Android no está en el repositorio y, que se sepa, el autor todavía no la tiene (§ 4).

## 2. Qué se construyó
Una idea del autor, llevada desde cero hasta aquí en este repositorio.

| Versión | Commit | Qué trajo |
|---|---|---|
| 1.0.0 | `53ad4e7`, `a8d8b53`, `dd98fd0` | Combate 3D con aire de cómic, 66 figuras, historia de 100 combates y 4 finales, crónicas, El Umbral, versus, torneo, creador de dioses, Android, computador, tienda, página y documentos |
| 1.0.1 | `4f31ca6` | Equilibrio entre figuras |
| 1.2.0 | `028e661` | Historia y mitos en portugués, reto del día, botones del mando cambiables |
| 1.3.0 | `c71d7eb` | Luz, sombras, cielo, reflejos y día y noche, en cuatro niveles de calidad |
| 1.4.0 | `a7eed1f` | 45 parejas que se conocen de su mito y un Umbral distinto según el final |
| 1.5.0 | `644b7ea` | Eco: un rival que aprende cómo peleas y se comparte como texto |
| 1.6.0 | `3d95b83`, `546200e`, `dfe97d2` | Favores de la gente, templo, tumbas y el Juicio |
| 1.7.0 | `d827e77` | Dúo con relevo, y los golpes simultáneos ya no los gana siempre el lado izquierdo |

No hubo versión 1.1: estaba reservada para lo que el autor corrigiera al jugar.

## 3. Dónde está cada cosa
| Qué | Dónde |
|---|---|
| Reglas del juego, sin gráficos | `src/nucleo/` |
| Historia, figuras, textos e idiomas | `src/datos/` |
| Dibujo 3D | `src/vista/` |
| Pantallas, combate en pantalla, mundo abierto | `src/ui.js`, `src/pelea.js`, `src/mundo.js` |
| Android y computador | `tools/apk.sh`, `tools/aab.sh`, `tools/escritorio.sh`, `escritorio/` |
| Instaladores gratis 1.7.0 | `descargas/` |
| Página oficial | `web/`; se arma con `node tools/sitio.mjs` |
| Diseño y reglas que no se tocan | `docs/BIBLIA.md` |
| Cada pedido del autor con su estado | `docs/PLAN-VIVO.md` |
| Comandos y trampas del código | `docs/RELEVO.md` |
| Skill para continuar | `.claude/skills/god-of-the-gods-desarrollo/`, copia en `.agents/skills/` |

**No están en el repositorio:** la versión completa de pago y el paquete de Google Play. El autor los recibió dentro de `GodOfTheGods-1.7.0-ENTREGA.zip`, y con la llave se vuelven a construir.

Huellas SHA‑256 de `descargas/`:

~~~
257f6faadea03b1bcbf9b58a49a915bb23a73cbab1d9e7c715f427283a4fa8e5  GodOfTheGods-1.7.0-Linux.tar.gz
54f8e82e4615716019c75ec0d7717b27e95e51880538ee238b95b2fcf396e3e6  GodOfTheGods-1.7.0-Mac.zip
8fc7db49bba292ea0c05edc89a0003b35ed43cbc52aec4c12bad38d5d2e5b4fb  GodOfTheGods-1.7.0-Windows.zip
75d4fa08a43cc1105f7b530d18065a6dc08593065ce790a8646c4f67aaddbc68  GodOfTheGods-1.7.0.apk
~~~

## 4. Avisos importantes
1. **La llave de firma.** `RELEVO.md` dice que la tiene el autor, pero no consta: se le ofreció varias veces y no ha contestado. El archivo y su clave siguen en el entorno temporal donde se construyó, que se borra solo. Si se pierde, la APK 1.7.0 ya instalada no se podrá actualizar y habrá que firmar con otra llave.
2. **Unir el PR puede hacer pública la página.** `pagina.yml` corre con cada cambio en `main` y publica si Pages está activo con «GitHub Actions».
3. **Unas cifras de `REPORTE-ESTADO.md` son viejas.** Los 17.160 combates y los 42 segundos se midieron antes de la 1.7.0, que cambió quién gana los golpes simultáneos. Medido después del cambio:
   - 8.580 combates: entre 43 % y 60 % de victorias por figura, mediana de 43 segundos.
   - 4.290 combates: entre 41 % (Aquilia) y 62 % (Māui), con el lado izquierdo en 50 %. El límite de la prueba es 38 a 62, así que **Māui está justo en el borde**.
   - `tools/equilibrio.mjs` no se volvió a correr después de ese cambio.
4. **Las partidas** se guardan como `gotg.v1`. No hay que romper ese formato.

## 5. Qué está comprobado y qué no
**En verde el 29 de diciembre, con la 1.7.0:** conexiones, Eco, favores y templo, Dúo, equilibrio, las diez partes de la prueba en navegador y las dos corridas de GitHub en `d827e77`. El juego dentro de la APK es idéntico al probado, y su firma es la misma de antes.

Todo eso lo hicieron programas. **Nadie ha comprobado:**
- velocidad, calor, sonido y toque en un celular real;
- que los programas de Windows, Mac y Linux abran;
- un mando real. El relevo quedó en el botón View o Share, incómodo en plena pelea;
- compras y anuncios: los de ahora son de prueba;
- los textos con personas nativas, sobre todo el portugués;
- las fuentes de los mitos, que reunió una IA y hay que cotejar;
- la accesibilidad con personas con discapacidad;
- que una persona se reconozca en su Eco;
- los asuntos legales con una persona profesional: nombre, marca y contenido religioso.

## 6. Lo que falta y no se empezó
| Qué | Nota |
|---|---|
| Compras y anuncios reales, y prueba cerrada en Google Play | Era la 1.8. Necesita cuentas del autor |
| iPhone | Pide una Mac y cuenta de Apple |
| Historia y mitos en ocho idiomas | Hoy salen en inglés. Los menús sí están en once |
| Auditoría completa | Guion listo en `PROMPT-AUDITORIA.md` |
| Repositorio privado y Steam | Después de la auditoría |
| Remate como video, dos personas en la misma Wi‑Fi | Ideas en `PROPUESTAS.md`; el autor no las ha aprobado una por una |

## 7. Lo que decide o hace el autor
- Guardar la llave de firma.
- Jugarlo en su celular.
- Dar la orden de unir el PR y activar Pages.
- Abrir las cuentas de Google Play y AdMob.
- Contestar `PREGUNTAS-PENDIENTES.md`: precio, donaciones, países, nombre.

## 8. Cambios en los otros repositorios
En los otros 27 repositorios del ecosistema hay **un solo commit** en la rama `claude/upbeat-bell-dh083d`, del 28 de diciembre, y **sin PR**:
- agrega la skill `god-of-the-gods-desarrollo` en `.claude/skills/` y `.agents/skills/`;
- en `motorcity`, además, cambia una línea de `herramientas/kit-ecosistema.mjs` para que el kit la incluya.

No se tocó ningún juego. Esas copias son de una versión anterior: la buena es la de este repositorio. Si se quieren compartir, primero hay que actualizarlas. Si no, esas ramas se pueden dejar sin unir.

## 9. Cómo verificarlo
~~~bash
git fetch origin claude/upbeat-bell-dh083d && git checkout claude/upbeat-bell-dh083d
npm ci
npm run construir && npm run prueba                 # reglas, textos y equilibrio
node tests/navegador.cjs pantallas,combates,dia,umbral
node tests/navegador.cjs eco,mundos,favores,duo,historia
node tests/navegador.cjs dibujo
node tools/sitio.mjs                                # la página, sin enlaces rotos
(cd descargas && sha256sum *)                       # comparar con el § 3
~~~

**Orden recomendado para la IA central**
1. Confirmar con el autor que ya guardó la llave.
2. Correr las pruebas de arriba y abrir el juego en un celular.
3. Correr `node tools/equilibrio.mjs` y revisar a Māui y Aquilia.
4. Poner al día las cifras de `REPORTE-ESTADO.md`.
5. Hacer la auditoría y cotejar las fuentes.
6. Unir el PR cuando el autor lo ordene.

## 10. Cierre
Esta IA de apoyo no deja procesos ni tareas programadas, y no seguirá desarrollando salvo que el autor lo pida. Desde aquí continúa la IA central.
