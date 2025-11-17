// index.js - Bot de verificación con panel + botón + formulario
import "dotenv/config";
import {
  Client,
  GatewayIntentBits,
  Partials,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  Events,
  PermissionsBitField,
} from "discord.js";

const TOKEN = process.env.DISCORD_TOKEN;
const GUILD_ID = process.env.GUILD_ID;
const ROLE_VERIFICADO_ID = process.env.ROLE_VERIFICADO_ID;

// ----- CLIENTE -----
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers, // necesitamos miembros para cambiar nick y dar rol
  ],
  partials: [Partials.GuildMember],
});

// ----- REGISTRO DE COMANDOS SLASH -----
const commands = [
  new SlashCommandBuilder()
    .setName("panelverificacion")
    .setDescription("Enviar el panel de verificación en este canal (solo admins).")
    .addStringOption((opt) =>
      opt
        .setName("titulo")
        .setDescription("Título del panel")
        .setRequired(true)
    )
    .addStringOption((opt) =>
      opt
        .setName("descripcion")
        .setDescription("Texto del panel")
        .setRequired(true)
    )
    .addStringOption((opt) =>
      opt
        .setName("imagen")
        .setDescription("URL de la imagen (opcional)")
        .setRequired(false)
    ),
].map((cmd) => cmd.toJSON());

const rest = new REST({ version: "10" }).setToken(TOKEN);

// ----- LISTO -----
client.once(Events.ClientReady, async (c) => {
  console.log(`✅ Bot conectado como ${c.user.tag}`);

  try {
    console.log("Registrando comandos slash...");
    await rest.put(
      Routes.applicationGuildCommands(c.user.id, GUILD_ID),
      { body: commands }
    );
    console.log("✅ Comandos registrados.");
  } catch (error) {
    console.error("Error registrando comandos:", error);
  }
});

// ----- MANEJO DE INTERACCIONES -----
client.on(Events.InteractionCreate, async (interaction) => {
  // Slash commands
  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === "panelverificacion") {
      // Solo admins
      if (
        !interaction.member.permissions.has(
          PermissionsBitField.Flags.Administrator
        )
      ) {
        return interaction.reply({
          content: "❌ Solo administradores pueden usar este comando.",
          ephemeral: true,
        });
      }

      const titulo = interaction.options.getString("titulo");
      const descripcion = interaction.options.getString("descripcion");
      const imagen = interaction.options.getString("imagen");

      const embed = new EmbedBuilder()
        .setTitle(titulo)
        .setDescription(descripcion)
        .setColor(0x00ff80) // verde
        .setFooter({
          text: "Haz clic en el botón para verificar tu personaje.",
        });

      if (imagen) {
        embed.setImage(imagen);
      }

      const boton = new ButtonBuilder()
        .setCustomId("abrir_modal_verificacion")
        .setLabel("Verificar")
        .setStyle(ButtonStyle.Success)
        .setEmoji("✅");

      const row = new ActionRowBuilder().addComponents(boton);

      await interaction.reply({
        embeds: [embed],
        components: [row],
      });
    }
  }

  // Botón
  else if (interaction.isButton()) {
    if (interaction.customId === "abrir_modal_verificacion") {
      const modal = new ModalBuilder()
        .setCustomId("modal_verificacion")
        .setTitle("Verificación del jugador");

      const inputNombre = new TextInputBuilder()
        .setCustomId("nombre_personaje")
        .setLabel("Nombre de tu personaje")
        .setStyle(TextInputStyle.Short)
        .setPlaceholder("Ej: Juan Pérez")
        .setRequired(true);

      const inputID = new TextInputBuilder()
        .setCustomId("id_personaje")
        .setLabel("ID de tu personaje")
        .setStyle(TextInputStyle.Short)
        .setPlaceholder("Ej: 124")
        .setRequired(true);

      const row1 = new ActionRowBuilder().addComponents(inputNombre);
      const row2 = new ActionRowBuilder().addComponents(inputID);

      modal.addComponents(row1, row2);

      await interaction.showModal(modal);
    }
  }

  // Modal (formulario enviado)
  else if (interaction.isModalSubmit()) {
    if (interaction.customId === "modal_verificacion") {
      const nombre = interaction.fields.getTextInputValue("nombre_personaje");
      const idTexto = interaction.fields.getTextInputValue("id_personaje");

      // validar ID numérico
      if (isNaN(Number(idTexto))) {
        return interaction.reply({
          content: "❌ El ID debe ser un número. Ejemplo: 124",
          ephemeral: true,
        });
      }

      const nuevoNick = `[${idTexto}] ${nombre}`;
      const member = interaction.member;

      // Cambiar nick
      try {
        await member.setNickname(nuevoNick);
      } catch (err) {
        console.error("Error cambiando nick:", err);
        return interaction.reply({
          content:
            "⚠️ No pude cambiar tu nickname. Asegúrate de que el bot tenga permiso de **Gestionar apodos** y que su rol esté por encima del tuyo.",
          ephemeral: true,
        });
      }

      // Dar rol
      if (ROLE_VERIFICADO_ID) {
        const rol = interaction.guild.roles.cache.get(ROLE_VERIFICADO_ID);
        if (rol) {
          try {
            await member.roles.add(rol);
          } catch (err) {
            console.error("Error dando rol:", err);
            // seguimos, pero avisamos
          }
        }
      }

      await interaction.reply({
        content: `✅ Verificado correctamente.\nTu nuevo nombre es **${nuevoNick}**.`,
        ephemeral: true,
      });
    }
  }
});

import express from "express";
const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("Bot online");
});

app.listen(PORT, () => {
  console.log("✅ Servidor web activo en el puerto " + PORT);
});

// ----- LOGIN -----
client.login(TOKEN);
