const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "boss",
    aliases: ["owner", "rushan"],
    version: "1.1",
    author: "Rushan khan",
    shortDescription: "Boss information",
    longDescription: "Shows boss information",
    category: "info",
    guide: "{pn}boss"
  },

  onStart: async function ({ api, event }) {
    const msg = `╔━━━━━━━━━━━━━╗
┃ 👑 𝗕𝗢𝗦𝗦 𝗜𝗡𝗙𝗢
╚━━━━━━━━━━━━━╝
👤 𝗡𝗮𝗺𝗲 : 𝐑𝐮𝐬𝐡𝐚𝐧 𝐤𝐡𝐚𝐧
📘 𝗙𝗮𝗰𝗲𝗯𝗼𝗼𝗸 : 𝐓𝐚𝐧𝐯𝐢𝐫 𝐤𝐡𝐚𝐧
🎵 𝗧𝗶𝗸𝗧𝗼𝗸 : @𝐥𝐢𝐣𝐚 𝐡𝐮𝐛𝐛𝐲
▶️ 𝗬𝗼𝘂𝗧𝘂𝗯𝗲 : 𝐤𝐡𝐚𝐧 𝐭𝐚𝐬𝐡𝐫𝐢𝐟 𝐪5𝐠
╔━━━━━━━━━━━━━╗
┃ 🤗 𝐑𝐮𝐬𝐡𝐚𝐧 𝐤𝐡𝐚𝐧
┃ 👑 𝗕𝗼𝘀𝘀 𝗢𝗳 𝗧𝗵𝗲 𝗕𝗼𝘁
╚━━━━━━━━━━━━━╝`;

    try {
      const cacheDir = path.join(__dirname, "cache");
      const imagePath = path.join(cacheDir, "boss.png");

      await fs.ensureDir(cacheDir);

      const imageLink = "https://files.catbox.moe/xa1jtz.png";

      const response = await axios.get(imageLink, {
        responseType: "arraybuffer",
        timeout: 15000
      });

      await fs.writeFile(imagePath, Buffer.from(response.data));

      api.sendMessage(
        {
          body: msg,
          attachment: fs.createReadStream(imagePath)
        },
        event.threadID,
        async (err) => {
          if (await fs.pathExists(imagePath)) {
            await fs.remove(imagePath);
          }

          if (err) {
            console.log("BOSS SEND ERROR:", err);
          }
        },
        event.messageID
      );

    } catch (error) {
      api.sendMessage(msg, event.threadID, event.messageID);
      console.log("BOSS ERROR:", error.message);
    }
  }
};
