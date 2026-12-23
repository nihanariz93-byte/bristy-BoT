
const request = require("request");
const fs = require("fs-extra");
const path = require("path");
const moment = require("moment-timezone");

module.exports.config = {
  name: "admin",
  aliases: ["admininfo", "infoadmin"],
  version: "1.0.1",
  hasPermssion: 0,
  credits: "Arman",
  description: "Show Owner Info",
  commandCategory: "info",
  usages: "admin",
  cooldowns: 2
};

module.exports.run = async function({ api, event }) {
  const cacheDir = path.join(__dirname, "cache");
  const imagePath = path.join(cacheDir, "owner.jpg");

  await fs.ensureDir(cacheDir);

  const time = moment()
    .tz("Asia/Dhaka")
    .format("DD/MM/YYYY hh:mm:ss A");

  const imageUrl = "https://files.catbox.moe/xa1jtz.png";

  const body = `
┌───────────────⭓
│ 𝗢𝗪𝗡𝗘𝗥 𝗗𝗘𝗧𝗔𝗜𝗟𝗦
├───────────────
│ 👤 𝐍𝐚𝐦𝐞 : Ruhsan Khan
│ 🚹 𝐆𝐞𝐧𝐝𝐞𝐫 : Male
│ 💼 𝐖𝐨𝐫𝐤 : Doctor
│ 🎂 𝐀𝐠𝐞 : 25
│ 🎓 𝐄𝐝𝐮𝐜𝐚𝐭𝐢𝐨𝐧 : Doctor
│ 🏡 𝐀𝐝𝐝𝐫𝐞𝐬𝐬 : Dhaka
└───────────────⭓

┌───────────────⭓
│ 𝗖𝗢𝗡𝗧𝗔𝗖𝗧 𝗟𝗜𝗡𝗞𝗦
├───────────────
│ 📘 Facebook:
│ https://www.facebook.com/profile.php?id=61597153208109
└───────────────⭓

┌───────────────⭓
│ 🕒 𝗨𝗣𝗗𝗔𝗧𝗘𝗗 𝗧𝗜𝗠𝗘
├───────────────
│ ${time}
└───────────────⭓
`;

  request(imageUrl)
    .on("error", async (err) => {
      console.error("Image Download Error:", err);
      return api.sendMessage(body, event.threadID, event.messageID);
    })
    .pipe(fs.createWriteStream(imagePath))
    .on("finish", () => {
      api.sendMessage(
        {
          body,
          attachment: fs.createReadStream(imagePath)
        },
        event.threadID,
        (err) => {
          fs.remove(imagePath).catch(console.error);

          if (err) {
            console.error("Send Message Error:", err);
          }
        },
        event.messageID
      );
    });
};
