# Seguridad

**Reportar:** GitHub → Security → *Report a vulnerability*. No abras un reporte público con detalles.

- Sin servidores, sin cuentas y sin envío de datos. La excepción es la app de Google Play, con AdMob y las compras de Google.
- CSP estricta: el juego no puede conectarse a ninguna parte.
- Las partidas importadas se validan y todo texto de quien juega se escapa.
- Android: sin permisos, salvo vibrar. Sin acceso a archivos.
- Las llaves viven fuera del repositorio (`docs/LLAVES-Y-SECRETOS.md`). Cada descarga trae su huella SHA‑256.

**Por activar en GitHub (el autor):** Secret scanning, Push protection, avisos de Dependabot y una regla en `main` que pida PR y pruebas en verde.
