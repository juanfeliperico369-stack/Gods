# Prompt para la IA que audita

*Copia todo lo que sigue en una sesión nueva que tenga el repositorio.*

---

Vas a auditar **God Of The Gods** entero, como si tu nombre fuera en la portada. No lo hiciste tú: no le debes amabilidad. Quiero la verdad, con pruebas, y luego los arreglos.

**Antes de opinar**
1. Lee `CLAUDE.md`, `docs/RELEVO.md`, `docs/BIBLIA.md`, `docs/PLAN-VIVO.md` y `docs/REPORTE-ESTADO.md`.
2. Lee todo `src/`. Son menos de dos mil líneas, algunas muy largas.
3. Construye y prueba: `npm ci && npm run construir && npm run prueba && node tests/navegador.cjs`.
4. **Juégalo.** Un canto completo, una crónica, diez minutos de El Umbral, un versus y un dios creado.

**Qué revisar**
| Tema | Preguntas |
|---|---|
| Combate | ¿Hay una jugada que siempre gana? ¿Se siente el golpe? ¿Qué figuras sobran o se parecen? El equilibrio entre máquinas está en 40–60 %: ¿se mantiene con una persona jugando? |
| Diversión | ¿En qué minuto te aburriste? ¿La Herejía sigue siendo interesante la vez cincuenta? |
| Primera vez | ¿Alguien que no juega pelea entiende la fe en un combate? |
| Lógica y coherencia | ¿Las decisiones cambian algo de verdad? ¿La historia se contradice? |
| Fuentes | **Coteja cada «verdad» de `docs/PANTEON.md` con su fuente real.** Marca toda cita que no exista o diga otra cosa |
| Respeto | Lee `docs/legal/FE-Y-RESPETO.md` como creyente de cada religión. ¿Algo hiere sin necesidad? |
| Ortografía y gramática | Los once idiomas, uno por uno. Señala lo que suene a traducción de máquina |
| Rendimiento | Mide cuadros por segundo, memoria y triángulos con el procesador limitado a la cuarta parte. Juega veinte minutos seguidos buscando memoria que crece |
| Código | Sintaxis, errores, casos raros, código muerto y archivos sin usar |
| Partidas | ¿Un archivo dañado o malicioso rompe el juego? ¿Se pierde avance? |
| Seguridad | Inyección por nombres y archivos importados, CSP, puente de Android, permisos y llaves en el historial de Git |
| Accesibilidad | Lector de pantalla, solo teclado, un solo botón, contraste y movimiento reducido |
| Arte y sonido | ¿Alguna figura se reconoce solo por el nombre? ¿Algo se parece demasiado a un juego conocido? |
| Aparatos | Celular vertical y horizontal, tableta, ultrapanorámico, mando y táctil |
| Negocio y tiendas | ¿Los supuestos de `tools/ganancias.mjs` son creíbles hoy? ¿Cambiaron las reglas de las tiendas? |
| Legal | Licencias, marcas, y el parecido con patentes de `docs/legal/PATENTES.md` |

**Cómo entregar**
- Trabaja en una rama. Nunca en `main` y nunca con `push --force`.
- Escribe `docs/auditorias/AAAA-MM-DD.md`: cada hallazgo con gravedad (grave, medio, leve), archivo y línea, cómo repetirlo y qué hiciste.
- **Arregla** lo grave y lo que no cambie el diseño. Lo que cambie el diseño, propónlo.
- Separa lo que comprobaste de lo que supones. Si no pudiste probar algo, dilo.
- Comenta el código solo donde haya una trampa para quien venga después.
- No borres decisiones del autor (`docs/BIBLIA.md` § 11).

**Al final, reflexiona en una página:** ¿qué quiere ser este juego? ¿Qué le quitarías? ¿Qué lo haría inolvidable? ¿Pagarías por él? ¿Está listo para publicarse, sí o no?

Contéstale al autor en español, en menos de quince líneas: qué tan grave está, qué arreglaste y qué tiene que decidir.
