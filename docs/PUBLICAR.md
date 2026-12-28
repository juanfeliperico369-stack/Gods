# Publicar paso a paso

*👤 = el autor · 🤖 = la IA.*

## La página (10 minutos)
1. 👤 Une la rama de trabajo a `main` con un PR.
2. 👤 GitHub → Settings → Pages → Source: **GitHub Actions**.
3. 🤖 El flujo `pagina.yml` prueba, arma y publica. Queda en `https://juanfeliperico369-stack.github.io/Gods/`.

Cada versión nueva: sube el número en `package.json`, construye la APK y los programas, cópialos a `descargas/` y une a `main`.

## Google Play
1. 👤 [Play Console](https://play.google.com/console): cuenta de 25 USD y verificación de identidad.
2. 👤 Crea la app: «God Of The Gods», juego, gratis.
3. 👤 En *Firma de apps*, **usa la llave existente**. Si Google crea otra, la APK de la página y la de Play no se podrán reemplazar entre sí. No tiene vuelta atrás.
4. 👤 *Productos únicos*, con estos códigos exactos:

| Código | Precio propuesto |
|---|---|
| `completo` | 5 USD |
| `donar_1` · `donar_3` · `donar_5` · `donar_10` | 1 · 3 · 5 · 10 USD |

5. 👤 [AdMob](https://admob.google.com): app y un bloque **intersticial**. Pásale a la IA los códigos `ca-app-pub-…`, que no son secretos.
6. 🤖 Los pone en `android/play/tienda.properties` y arma el paquete con `tools/aab.sh`. **El paquete de hoy usa anuncios de prueba: sirve para probar, no para publicar.**
7. 👤 AdMob → Privacidad: publica el mensaje para Europa y Estados Unidos.
8. 👤 Sube el `.aab` a *Prueba interna*, y luego a la *Prueba cerrada* de 12 personas por 14 días.
9. Cada envío lleva un `GOTG_CODE` más alto que el anterior.

### Respuestas para los formularios
| Pregunta | Respuesta |
|---|---|
| Privacidad | `https://juanfeliperico369-stack.github.io/Gods/privacidad.html` |
| Anuncios | Sí |
| Edad | 13 en adelante. No atrae a niños |
| Violencia | Sí: golpes de fantasía entre personajes, sin sangre |
| Religión | Sí: figuras religiosas y mitológicas, con enfoque de ficción |
| Compras | Sí. Sin azar y sin ventajas |
| Chat o contenido de usuarios | No |
| Datos | El juego no recoge. Declara los de AdMob con su [guía](https://developers.google.com/admob/android/privacy/play-data-disclosure) |

### Qué revisar en el celular
- [ ] Abre, suena, y Atrás funciona.
- [ ] Sale el precio en Ofrendas.
- [ ] Comprar lo abre todo y quita los anuncios. Restaurar lo devuelve tras reinstalar.
- [ ] Al subir de nivel sale un anuncio de prueba y el juego sigue.
- [ ] Sin internet, subir de nivel no se traba.

## Computador
- `bash tools/escritorio.sh` (gratis) o `bash tools/escritorio.sh pago` (completa).
- Windows y Mac avisan que no está firmado. Firmarlo cuesta: un certificado en Windows y los 99 USD de Apple. Dentro de Steam no hace falta para empezar.

## Android sin tienda
La [verificación de quien hace apps](https://developer.android.com/developer-verification) llega al mundo en 2027. Hay que registrar `com.infinitetree.godofthegods` con la misma llave.
