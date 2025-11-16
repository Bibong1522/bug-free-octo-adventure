const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle,
  ActionRowBuilder,
  Events,
  REST,
  Routes,
  SlashCommandBuilder,
} = require('discord.js');
require('dotenv').config();

// =============================
// BOT INIT
// =============================
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel],
});

// =============================
// CONFIG
// =============================
const TOKEN = process.env.TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const SERVER_NAME = "HEAVENNN Art Galaxy •+°C..";

// OAuth2 Human Verification URL
const OAUTH2_URL =
  "https://discord.com/oauth2/authorize?client_id=1437853345829355681&response_type=code&redirect_uri=https%3A%2F%2Frover.ltd%2Fverify%3Fguild%3D1989722968660876&scope=connections";

// =============================
// SLASH COMMANDS
// =============================
const commands = [
  new SlashCommandBuilder()
    .setName("verify")
    .setDescription("Send the verification message in the server"),

  new SlashCommandBuilder()
    .setName("sendverify")
    .setDescription("Send verification DMs to ALL members"),
].map(cmd => cmd.toJSON());

const rest = new REST({ version: "10" }).setToken(TOKEN);

(async () => {
  try {
    console.log("Registering slash commands...");
    await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
    console.log("✅ Slash commands registered.");
  } catch (err) {
    console.error("❌ Error registering commands:", err);
  }
})();

// =============================
// READY
// =============================
client.once(Events.ClientReady, () => {
  console.log(`🤖 Logged in as ${client.user.tag}`);
});

// =============================
// SLASH COMMAND HANDLER
// =============================
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  // /verify — send server verification message
  if (interaction.commandName === "verify") {
    const embed = new EmbedBuilder()
      .setColor("Red")
      .setTitle("🤖 Verification Required")
      .setDescription(
        `To gain access to **${SERVER_NAME}**, you must complete human verification.\n\n` +
        `If the button does not appear, update Discord or use a browser.`
      );

    const startBtn = new ButtonBuilder()
      .setCustomId("start_verification")
      .setLabel("Start Verification")
      .setStyle(ButtonStyle.Primary);

    await interaction.reply({
      embeds: [embed],
      components: [new ActionRowBuilder().addComponents(startBtn)],
    });
  }

  // /sendverify — DM all members
  if (interaction.commandName === "sendverify") {
    await interaction.reply({
      content: "📨 Sending verification DMs...",
      ephemeral: true,
    });

    const members = await interaction.guild.members.fetch();

    for (const [id, member] of members) {
      if (member.user.bot) continue;

      try {
        const dmEmbed = new EmbedBuilder()
          .setColor("Red")
          .setTitle("🤖 Verification Required")
          .setDescription(
            `Hello ${member.user.username}!\n` +
            `To access **${SERVER_NAME}**, you must complete verification.`
          );

        const startBtn = new ButtonBuilder()
          .setCustomId("start_verification")
          .setLabel("Start Verification")
          .setStyle(ButtonStyle.Primary);

        await member.send({
          embeds: [dmEmbed],
          components: [new ActionRowBuilder().addComponents(startBtn)],
        });

      } catch {
        console.log(`⚠️ Could not DM ${member.user.tag}`);
      }
    }
  }
});

// =============================
// BUTTON INTERACTION
// =============================
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isButton()) return;

  if (interaction.customId === "start_verification") {
    const embed = new EmbedBuilder()
      .setColor("Blue")
      .setTitle("🤖 Verify Yourself to Gain Access to the Server")
      .setDescription(
        `Please complete our captcha **[here](${OAUTH2_URL})** to prove you are a human.`
      );

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
});

// =============================
// AUTO DM ON JOIN
// =============================
client.on(Events.GuildMemberAdd, async member => {
  if (member.user.bot) return;

  try {
    const dmEmbed = new EmbedBuilder()
      .setColor("Red")
      .setTitle("🤖 Verification Required")
      .setDescription(
        `Hello ${member.user.username}!\n` +
        `To join **${SERVER_NAME}**, please complete verification.`
      );

    const startBtn = new ButtonBuilder()
      .setCustomId("start_verification")
      .setLabel("Start Verification")
      .setStyle(ButtonStyle.Primary);

    await member.send({
      embeds: [dmEmbed],
      components: [new ActionRowBuilder().addComponents(startBtn)],
    });
  } catch {}
});

// =============================
// KEEP ALIVE (Railway)
// =============================
const express = require("express");
const app = express();
app.get("/", (req, res) => res.send("Bot is alive."));
app.listen(process.env.PORT || 3000, () =>
  console.log("🌐 Keep-alive server running.")
);

// =============================
// LOGIN
// =============================
client.login(TOKEN);