// Lo único que cambia entre versiones. CANAL lo pone tools/construir.mjs: web (todo abierto) · normal (se gana jugando, tiendas gratis) · pago (todo abierto, sin anuncios)
export const CANAL = typeof __CANAL__ === 'undefined' ? 'web' : __CANAL__;
export const VERSION = typeof __VERSION__ === 'undefined' ? '0' : __VERSION__;
export const DONAR = ''; // dirección de donaciones del autor (https). Mientras esté vacía, el botón no aparece
export const PAGINA = 'https://juanfeliperico369-stack.github.io/Gods/';
