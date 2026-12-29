# Llaves, claves y secretos

**Este documento explica. No contiene ninguna clave, y nunca debe contenerla.**

| Qué | Para qué | Dónde vive | Si se pierde o se filtra |
|---|---|---|---|
| `godofthegods.jks` | Firmar la APK y el paquete de Play | Contigo, en dos lugares. Nunca en GitHub | **Perdida:** ya no puedes actualizar la APK de la página. En Play se puede pedir cambio de la llave de subida. **Filtrada:** otra persona puede firmar como tú |
| La contraseña de esa llave | Abrirla | En un gestor de contraseñas, separada del archivo | Sin ella la llave no sirve |
| Cuenta de Google Play, AdMob, Steam, Apple | Publicar y cobrar | Contigo, con verificación en dos pasos | Recuperarla con la tienda |
| Códigos `ca-app-pub-…` | Decir qué anuncio es tuyo | `android/play/tienda.properties` | No son secretos |
| Códigos de productos (`completo`, `donar_1`…) | Las compras | En el código | No son secretos |

## Huella pública de la llave
La huella sirve para comprobar que una APK es tuya. Se puede publicar:
`948303c838318ed1864d3779cac10852afbd1f8d4d1adc1d41ff7622c06e5899`

Para verla en cualquier APK: `apksigner verify --print-certs archivo.apk`.

## Qué hacer hoy
1. Guarda el archivo y la contraseña en dos sitios distintos: un gestor y una memoria USB.
2. Bórralos del chat o de Descargas cuando los tengas a salvo.
3. No se los pases a una IA salvo para construir una versión, y solo en una sesión tuya.

## Si quieres que GitHub construya la APK
Settings → Secrets and variables → Actions. Se guardan ahí `GOTG_KS_B64` y `GOTG_KS_PASS`. El flujo que los use todavía no existe: se hace cuando lo pidas.

## Lo que protege el repositorio
`.gitignore` bloquea `*.jks`, `*.keystore` y `*.p12`. Conviene activar en GitHub *Secret scanning* y *Push protection*.
