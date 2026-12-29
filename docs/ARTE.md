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
| `src/vista/luz.js` | Sol, hora, cielo, nubes, sombras, espejo y texturas PBR |
| `src/vista/lente.js` | Oclusión, niebla y luz volumétricas, desenfoque, resplandor, etalonaje y ACES |
| `src/vista/escena.js` | Cámaras y calidad |

## La luz (desde la 1.3)
**La regla:** ningún recurso realista se pone encima del dibujo. Cada uno cambia lo que *entra* a la tinta (cuánta luz, qué relieve, qué reflejo) y la tinta lo devuelve en manchas planas, trama y contorno. Si un cuadro parece foto, está mal.

| Recurso | Cómo se hace aquí | Cómo sale en tinta |
|---|---|---|
| Ruido procedural | Funciones en `luz.js` y `tinta.js` | Alimenta nubes, montañas, texturas, niebla y agua |
| Texturas PBR, mapa de normales y de rugosidad | `luz.js` fabrica al abrir siete: mármol, arenisca, corteza, roca, panel, tejido y forja. Se proyectan por los tres lados, sin costuras | El relieve mueve el borde de la sombra; la rugosidad decide el tamaño del brillo |
| Oclusión ambiental | Las grietas de la textura, y un pase por profundidad en `lente.js` | Grieta entintada y trama en los rincones |
| Cielo HDRI panorámico de alto contraste | Panorama en alto rango por lugar, con dos cordilleras | Franjas planas con trama |
| Dispersión atmosférica y perspectiva aérea | El color del cielo cambia con la altura y el sol; lo lejano se va al color del aire | Seis escalones de niebla |
| Nubes volumétricas | Marcha por capas; se repintan por tiras para que no se note | Mancha con borde de trama |
| Ciclo de día y noche | Cuatro minutos por día en combate, diez en El Umbral. El Mercado y La Primera Fogata son siempre de noche | Paleta del lugar que vira a azul |
| Sombras direccionales suaves | Mapa de sombra del sol con borde suavizado | La penumbra es trama |
| Reflejos planares | La escena vista desde debajo del piso, a media resolución | Se mezcla en seis pasos, según la rugosidad |
| Dispersión subsuperficial | Solo en la piel | Una franja cálida donde se acaba la luz, y contraluz |
| Luz de borde fresco (Fresnel) | Borde frío del lado de la sombra | Línea plana |
| Luz y niebla volumétricas | Diez pasos desde la cámara, con la sombra del sol | Rayos en siete escalones |
| Cáusticas | Laguna y El Duat | Red de luz que se mueve en el piso |
| Partículas | Polvo, brasas, luciérnagas, nieve, lluvia y pétalos | Rombos y óvalos planos |
| Resplandor emisivo | Lo que pasa de cierto brillo se riega en cuatro tamaños | Halo alrededor de neones, golpes y herejías |
| Desenfoque de movimiento | Por cámara y por cada figura. Se apaga en Ajustes o con «Menos movimiento» | Barrido corto |
| Etalonaje y tonos ACES | Por lugar y hora. La curva conserva el tono para no lavar la paleta | El rojo sigue siendo el rojo de la tinta |
| Geometría procedural | Rocas talladas, islas y terreno lejano | Silueta con contorno de sombra |

Las tintas de grabado y serigrafía van sin niebla, resplandor ni etalonaje: son papel.

**Niveles de dibujo.** Ligera: solo tinta, cielo, hora y tonos. En automático el juego empieza en el nivel 1 en celulares y en el 2 en computador, y suelta efectos antes que resolución si el aparato se cansa. Alta: todo al doble de detalle.

| Nivel | Qué trae |
|---|---|
| 0 | Dibujo directo |
| 1 | Texturas, sombras, reflejos, resplandor y desenfoque |
| 2 | Lo anterior y oclusión, niebla y luz volumétricas |
| 3 | Sombras y cielo más finos |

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
