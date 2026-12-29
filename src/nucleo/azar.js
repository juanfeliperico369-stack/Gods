// Azar con semilla: la misma semilla da siempre la misma historia, el mismo dios y el mismo mundo.
export function azar(semilla) {
  let a = typeof semilla === 'string' ? hash(semilla) : semilla >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.ent = (n) => Math.floor(f() * n);
  f.de = (l) => l[Math.floor(f() * l.length)];
  f.entre = (x, y) => x + f() * (y - x);
  f.baraja = (l) => { const r = l.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  return f;
}
export function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
