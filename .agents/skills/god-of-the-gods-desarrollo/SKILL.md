---
name: god-of-the-gods-desarrollo
description: (Vive en el repositorio Gods.) Trabajar en God Of The Gods (repositorio Gods), el juego de pelea 3D con estilo cómic donde pelean todos los dioses. Úsala al tocar su combate, figuras, historia, crónicas, El Umbral, menús, idiomas, accesibilidad, tienda, APK, programas de computador, página o documentos; también al agregar un dios, un mito o un idioma.
---
# God Of The Gods · desarrollo

Lee primero `docs/RELEVO.md` y `docs/BIBLIA.md`.

## Mapa
| Dónde | Qué |
|---|---|
| `src/nucleo/` | Reglas puras a 60 pasos por segundo: `combate`, `ia`, `cronica`, `progreso`, `dia`, `azar`. Sin pantalla y sin `Math.random` |
| `src/datos/` | `dioses` (una línea por figura), `historia`, `textos` (es/en), `pt` (portugués, por huella), `idiomas` (menús en 11) |
| `src/vista/` | Dibujo con Three.js: tinta, luz (sol, cielo, sombras, PBR), lente (posproceso), cuerpo, poses, figura, arena, efectos, escena. La regla de arte está en `docs/ARTE.md`, «La luz» |
| `src/pelea.js` | Une combate y vista. `src/mundo.js`: El Umbral. `src/ui.js`: pantallas. `src/main.js`: arranque |
| `src/tienda.js` + `android/play/` | Compras y anuncios. Solo existen si está el puente de Play |
| `tools/`, `tests/` | Construir y probar |

## Reglas
1. Un solo HTML sin internet. Nada de librerías nuevas sin una razón fuerte.
2. No romper `gotg.v1`: los campos nuevos van con valor inicial en `nueva()` y `completa()` rellena.
3. Todo texto pasa por `t()`, `TX` o `P('es|en')`. En los once idiomas si es de menú. Después, `node tools/traducir.mjs pt` dice qué falta en portugués.
4. Todo texto que escriba quien juega se escapa con `X()`.
5. Todo se consigue jugando. Ninguna compra da ventaja.
6. Funciona con teclado, táctil y mando, en 412 × 860 y con «quitar movimiento».

## Agregar una figura
1. Busca **dos fuentes** del mito. Si la tradición se practica hoy, lee `docs/legal/FE-Y-RESPETO.md`.
2. Agrega una línea en `src/datos/dioses.js` copiando la forma de otra: atributos (suman entre 13 y 18), dogma, estilo, apariencia, tres poderes, apocalipsis, frase, verdad con fuente y acusaciones falsas creíbles.
3. Si es de una fe viva, revisa `FE_VIVA` o `FE_VIVA_ID`.
4. `node tools/equilibrio.mjs` (un minuto) y luego `npm run construir && npm run prueba`: falla si alguien gana menos de 38 % o más de 62 %.
5. `node tools/libro.mjs`.

## Comprobar
`npm run construir && npm run prueba` siempre. `node tests/navegador.cjs` si tocaste pantallas, vista o El Umbral.

## Tono
Seco, cercano, con humor negro. Se ríe del dios, nunca de quien reza. Español de Colombia sin caricatura.

## Lazos y mundos del Umbral
- `src/datos/lazos.js`: una línea por pareja que se conoce de su mito. `src/datos/umbral.js`: los mundos según el final, sus voces y su reparto de hallazgos.
- Todo texto nuevo pide portugués (`node tools/traducir.mjs pt`) y `tests/conexiones.mjs` lo revisa.

## Eco
- `src/nucleo/eco.js`: `Ojo` cuenta lo que hace la persona, `Eco` pelea con esas cuentas, `escribeEco` y `leeEco` lo mandan y reciben. Todo lo que llega de afuera pasa por `limpiaEco`.
- Prueba: `node tests/eco.mjs`.

## Favores, templo y Juicio
- Reglas en `src/nucleo/favores.js` y `juicio.js`; textos en `src/datos/favores.js`; dibujo en `src/vista/templo.js`; el mundo los une en `src/mundo.js`.
- Prueba: `node tests/mundo.mjs`.

## Dúo
- Reglas del relevo en `combate.js` (`releva`, `cambia`); racha y decisiones del rival en `src/nucleo/duo.js`; en pantalla, `relevo()` de `src/pelea.js`.
- Prueba: `node tests/duo.mjs`.
