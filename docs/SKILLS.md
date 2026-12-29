# Skills y cómo instalarlas

La skill del juego es **`god-of-the-gods-desarrollo`**: el mapa del código y sus reglas. Está en `.claude/skills/` y copiada en `.agents/skills/`. Las del resto del ecosistema están al lado, y su guía en `SKILLS-ECOSISTEMA.md`.

| IA | Cómo |
|---|---|
| Claude Code | La carga sola desde `.claude/skills/` |
| Codex, Gemini CLI, Antigravity, Cursor | La cargan desde `.agents/skills/`. Si la tuya no lo hace, dile: «lee `.agents/skills/god-of-the-gods-desarrollo/SKILL.md` y síguela» |
| ChatGPT o Gemini en la web | Sube el `SKILL.md` a las instrucciones del Proyecto o del Gem |
| Otro repositorio | Copia la carpeta a sus dos rutas |

Para trabajar en la imagen sirven `frontend-design` y `motor-city-diseno-ui`; para probar, `webapp-testing` y `motor-city-qa-playwright`.

**Regla:** se edita en `.claude/skills/` de este repositorio. Se reparte con `node herramientas/kit-ecosistema.mjs` desde `motorcity`.
