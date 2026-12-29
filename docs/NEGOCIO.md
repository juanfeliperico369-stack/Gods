# Negocio y simulación de ganancias

*28 de diciembre de 2026. Son estimaciones para decidir, no promesas. No incluyen impuestos ni tu tiempo.*

## Lo esencial
- **Caso base: quedan unos 4.600 USD en dos años.** El rango va de 2.500 a 6.900.
- **Si nadie lo promociona, se pierden unos 230 USD.** Es lo que cuestan las cuentas y la marca.
- **Si un video pega, quedan unos 116.000 USD.** Pasa pocas veces: no se puede planear con eso.
- **Los anuncios rinden poco a propósito.** Uno por nivel es la promesa. Quien se queda paga más que quien se cansa.

## Cómo gana dinero
| Fuente | Dónde | Cómo |
|---|---|---|
| Anuncio por nivel | Play, y App Store cuando exista | Uno al subir de nivel. Máximo 99 en la vida del juego |
| Abrirlo todo | Las mismas | Una sola compra, propuesta de 5 USD. Quita los anuncios |
| Versión completa | Steam, Epic, Microsoft, GOG, Amazon | Propuesta de 4,99 USD |
| Donación | Página y Play | Opcional |

**La página no gana dinero.** Está para que la gente llegue y juegue gratis.

**Ojo con una tensión:** la página regala todo lo que se vende en Steam. Quien pague lo hará por comodidad, logros o cariño. Por eso el cálculo de computador es bajo.

## Simulación a 24 meses
4.000 corridas por caso. Cada celda trae el valor del medio y, entre paréntesis, donde caen ocho de cada diez.

| USD | Pesimista | Base | Optimista |
|---|---|---|---|
| Qué pasa | Sin promoción | Este plan, en orden | Un video pega |
| Instalaciones en celular | 11.350 | 108.000 | 797.000 |
| Anuncios por persona | 1,5 | 3,6 | 6,8 |
| Ingreso por anuncios | 20 | 940 | 23.200 |
| Ingreso por abrirlo todo | 110 | 2.900 | 42.700 |
| Ingreso en computador | 460 | 3.400 | 55.200 |
| Donaciones | 20 | 260 | 2.800 |
| Ingreso del primer año | 310 | 3.200 | 48.100 |
| **Ingreso en dos años** | **620** (390 a 860) | **7.650** (5.550 a 9.900) | **125.800** (92.400 a 162.300) |
| Costos | 840 | 3.040 | 9.640 |
| **Queda** | **−230** (−450 a 20) | **4.600** (2.500 a 6.900) | **116.200** (82.700 a 152.700) |

Para repetirla o cambiar un supuesto: `node tools/ganancias.mjs`. Todo está en las primeras líneas.

### Qué supone
- Play en el mes 3, computador en el 7, iPhone y otras tiendas en el 10.
- Entre 2.000 y 5.500 instalaciones nuevas al mes en el caso base, con 100 USD mensuales de promoción.
- Pago por mil anuncios de 2 a 4,5 USD en el caso base. Se muestra el 78 %.
- Entre 0,6 y 1,2 % compra abrirlo todo, a 5 USD, con precio más bajo en países de menos ingreso.
- Entre 350 y 1.100 copias en la salida en computador. **El juego mediano de Steam vende menos que eso**, así que el caso base ya pide hacer bien la lista de deseos.
- Comisión del 15 % en celular y 30 % en Steam.
- Costos: Google 25, Steam 100, Epic 100, Apple 99 al año, marca unos 300, dominio y la promoción.

## Precio
Recomiendo **5 USD** para abrirlo todo y **4,99** en computador. A 3 USD habría que vender dos tercios más para ganar lo mismo.

## Lo que más mueve la cuenta
1. Un video corto en el que un dios quede en evidencia con su propio mito. Es lo que nadie más tiene.
2. La lista de deseos de Steam, abierta tres meses antes.
3. Que el primer combate enganche en un minuto.
4. Los idiomas: hoy la historia está en tres.

## Señales para saber si va bien
| Señal | Mal | Bien | Muy bien |
|---|---|---|---|
| Vuelven al otro día | menos de 20 % | 30 % | 40 % |
| Vuelven al mes | menos de 2 % | 4 % | 7 % |
| Compran abrirlo todo | menos de 0,3 % | 1 % | 2 % |
| Lista de deseos al salir | menos de 500 | 2.000 | 7.000 |
| Nota en Play | menos de 4 | 4,4 | 4,7 |

Las metas son referencias comunes del sector. Las muestran las consolas de las tiendas: el juego no mide a nadie.
