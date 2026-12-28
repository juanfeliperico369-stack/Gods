# Arte de God Of The Gods

*Todo el arte lo dibuja el código. No hay imágenes, modelos ni sonidos de terceros. Lo único ajeno son dos familias de letra libres.*

## La idea
Un vitral que se peleó con un afiche de barrio. Tinta gruesa, manchas planas, trama de imprenta y sombra de puntos. El 3D se mueve, pero cada cuadro quiere parecer una viñeta.

## Paleta
| Uso | Color |
|---|---|
| Tinta (nunca negro puro) | `#14102b` |
| Papel | `#f3eefc` |
| Rojo de la fuerza y de los botones principales | `#e5331f` |
| Oro, tu fe | `#f6b91f` |
| Azul, la fe del rival | `#4a50e0` |
| Verde de la vida del rival | `#2fbf9b` aprox. |

Cada arena tiene su propio cielo de dos colores.

## Letra
- **Grenze Gotisch** para títulos y nombres. **Grenze** para leer. Las dos con licencia SIL OFL.
- Ruso, japonés, chino, coreano e hindi usan la letra del aparato.

## Cómo está hecho
| Archivo | Qué dibuja |
|---|---|
| `src/vista/tinta.js` | El material: luz en escalones, trama y contorno |
| `src/vista/cuerpo.js`, `figura.js` | El cuerpo por piezas: seis cuerpos, cabezas, pelo, coronas y armas |
| `src/vista/poses.js` | Las poses. El cuerpo va de una a otra con golpe seco, no con suavidad |
| `src/vista/arena.js` | Las arenas y la tribuna, que cambia de color con la fe |
| `src/vista/efectos.js` | Estallidos, ondas y poderes |
| `src/vista/escena.js` | Cámaras y calidad |

## Reglas
1. Una figura se reconoce por su silueta: si dos se confunden en negro, se cambia una.
2. Los colores y objetos salen del mito, no de otro juego, película o cómic. Thor es pelirrojo y con barba, como en las Eddas.
3. Nada pequeño y brillante sobre la cara durante la pelea.
4. Desnudez: ninguna. Sangre: ninguna, son manchas de tinta.
5. Ningún símbolo sagrado se pisa, se rompe ni se usa como adorno de burla.

## Imágenes para tiendas
`node tools/capturas.cjs es` (o `en`) las saca del juego de verdad en `arte/tiendas/`. El ícono está en `arte/icono.svg`.

## Qué falta
Un video de 30 segundos, el gráfico ancho de cada tienda y una portada vertical para Steam y Epic.
