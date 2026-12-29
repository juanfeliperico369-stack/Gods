# Instrucciones para agentes (Claude, Codex, Gemini, Antigravity, Cursor…) · God Of The Gods

> **Protocolo del autor (vale para toda IA y manda sobre lo viejo): `PROTOCOLO-AUTOR.md`.** Las skills del ecosistema están en `.claude/skills/` y `.agents/skills/`; cómo instalarlas en cada IA: `docs/SKILLS-ECOSISTEMA.md`.

Lee en este orden:
1. `docs/RELEVO.md`: el prompt maestro, lo que sigue, los comandos y las trampas;
2. `docs/PLAN-VIVO.md`: cada pedido del autor con su estado;
3. `docs/BIBLIA.md`: el juego y lo que no se toca (§ 11);
4. la skill `god-of-the-gods-desarrollo` (`.claude/skills/`, copia en `.agents/skills/`).

- **Comprobar (20 segundos):** `npm run construir && npm run prueba`. Si tocaste pantallas: `node tests/navegador.cjs`.
- **Ramas:** nadie sube directo a `main`. Rama y PR. Nunca `push --force`. Nunca llaves ni datos personales.
- **Al terminar:** estados en el plan, una línea en `docs/BITACORA.md` y el relevo al día.
