# Bot de verificación Discord

Archivos incluidos:
- `index.js` -> código del bot
- `package.json` -> dependencias
- `.env.example` -> ejemplo de variables de entorno

## Cómo usar (Railway o Replit)

1. Sube estos archivos a tu proyecto.
2. Copia `.env.example` a `.env` y pon:
   - `DISCORD_TOKEN` = token de tu bot
   - `GUILD_ID` = ID de tu servidor
   - `ROLE_VERIFICADO_ID` = ID del rol que quieres dar al verificar
3. Instala dependencias:

```bash
npm install
```

4. Inicia el bot:

```bash
npm start
```

En tu servidor de Discord:
- Usa `/panelverificacion` para mandar el embed con botón.
