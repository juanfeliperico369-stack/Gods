// Puente con Google Play. En la web, en la descarga directa y en la versión de pago no existe `GotgPuente`, así que nada de esto aparece.
const N = window.GotgPuente; let J, pre = {};
export const TIENDA = N ? { precio: (k) => pre[k] || '', compra: (k) => N.comprar(k), restaura: () => N.restaurar(), privacidad: () => N.pidePrivacidad() && N.privacidad(), prepara: () => N.preparar(), anuncio: () => N.anuncio(1), hay: (k) => !!pre[k] } : null;
export function conecta(juego, avisa) {
  J = juego; if (!N) return;
  window.GotgTienda = {
    precios(p) { pre = p; }, alCambiar() { }, alEntregar: 1, aviso: avisa,
    entregar(id) { if (id === 'completo') { J.p.todo = true; J.p.pagado = true; } J.guarda(); avisa(id === 'completo' ? 'completo' : 'gracias'); return true; },
    vigentes(l) { if (J.p.pagado && !l.includes('completo')) { J.p.pagado = false; J.p.todo = false; J.guarda(); } } // reembolso: lo ganado jugando se queda
  }; window.GotgAnuncio = { cerrado() { window.GotgCierra?.(); } }; if (!J.p.todo) TIENDA.prepara();
}
