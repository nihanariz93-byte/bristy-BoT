
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");
const axios = require("axios");

// ==========================================
// BALANCE SYSTEM V10.0
// AUTHOR: ARMAN
// ==========================================

const START_BALANCE = 100;
const CACHE_DIR = path.join(__dirname, "cache");

// BALANCE FORMAT
function formatBalance(num) {
  num = Number(num) || 0;

  if (num >= 1e12) return (num / 1e12).toFixed(2) + "t";
  if (num >= 1e9) return (num / 1e9).toFixed(2) + "b";
  if (num >= 1e6) return (num / 1e6).toFixed(2) + "m";
  if (num >= 1e3) return (num / 1e3).toFixed(2) + "k";

  return num.toFixed(0);
}

// GET USER BALANCE
async function getBalance(usersData, userID) {
  const data = await usersData.get(userID);
  return Number(data?.data?.money ?? START_BALANCE);
}

// UPDATE USER BALANCE
async function setBalance(usersData, userID, money) {
  return usersData.set(userID, { money }, "data");
}

// GET TARGET USER
function getTargetID(event, args = []) {
  if (event.messageReply) {
    return event.messageReply.senderID;
  }

  if (event.mentions && Object.keys(event.mentions).length) {
    return Object.keys(event.mentions)[0];
  }

  const lastArg = args[args.length - 1];

  if (lastArg && /^\d{6,}$/.test(lastArg)) {
    return lastArg;
  }

  return null;
}

// ==========================================
// BALANCE CARD DESIGN
// ==========================================

function roundRect(ctx, x, y, w, h, r, fill = false) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();

  if (fill) ctx.fill();
}

async function drawCard({ userID, userName, balance }) {
  const formatted = "$" + formatBalance(balance);

  let avatar = null;

  try {
    const picURL =
      `https://graph.facebook.com/${userID}/picture?height=1500&width=1500`;

    const response = await axios({
      url: picURL,
      method: "GET",
      responseType: "arraybuffer",
      timeout: 10000
    });

    avatar = await loadImage(response.data);
  } catch (err) {
    console.log("Avatar Load Failed:", err.message);
  }

  const width = 850;
  const height = 520;

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, "#0f2027");
  grad.addColorStop(0.5, "#1c4966");
  grad.addColorStop(1, "#2a7ab0");

  ctx.fillStyle = grad;
  roundRect(ctx, 0, 0, width, height, 30, true);

  ctx.font = "bold 34px Arial";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("GOAT NATIONAL BANK", 60, 80);

  ctx.font = "16px Arial";
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.fillText("PREMIUM ECONOMY CARD", 60, 105);

  const chipGrad = ctx.createLinearGradient(60, 140, 150, 205);
  chipGrad.addColorStop(0, "#f4d97a");
  chipGrad.addColorStop(1, "#c9982f");

  ctx.fillStyle = chipGrad;
  roundRect(ctx, 60, 145, 90, 60, 10, true);

  ctx.font = "28px monospace";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("1234  5678  9012  8456", 60, 250);

  ctx.font = "16px Arial";
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.fillText("VALID THRU", 60, 295);

  ctx.font = "bold 22px Arial";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("12/29", 60, 322);

  ctx.font = "bold 24px Arial";

  const safeName = userName
    ? userName.toUpperCase()
    : "CARD HOLDER";

  const maxNameWidth = 360;
  let nameToShow = safeName;

  while (
    ctx.measureText(nameToShow).width > maxNameWidth &&
    nameToShow.length > 0
  ) {
    nameToShow = nameToShow.slice(0, -1);
  }

  if (nameToShow !== safeName) {
    nameToShow = nameToShow.trim() + "…";
  }

  ctx.fillText(nameToShow, 60, 380);

  const boxX = 440;
  const boxY = 240;
  const boxW = 350;
  const boxH = 190;

  const boxGrad = ctx.createLinearGradient(
    boxX, boxY, boxX, boxY + boxH
  );

  boxGrad.addColorStop(0, "rgba(255,255,255,0.22)");
  boxGrad.addColorStop(1, "rgba(255,255,255,0.10)");

  ctx.fillStyle = boxGrad;
  roundRect(ctx, boxX, boxY, boxW, boxH, 25, true);

  ctx.textAlign = "center";

  ctx.font = "18px Arial";
  ctx.fillStyle = "rgba(255,255,255,0.75)";

  ctx.fillText(
    "AVAILABLE BALANCE",
    boxX + boxW / 2,
    boxY + 45
  );

  let fontSize = 50;
  const maxTextWidth = boxW - 40;

  do {
    ctx.font = `bold ${fontSize}px Arial`;

    if (ctx.measureText(formatted).width <= maxTextWidth) {
      break;
    }

    fontSize -= 2;
  } while (fontSize > 18);

  ctx.fillStyle = "#ffffff";

  ctx.fillText(
    formatted,
    boxX + boxW / 2,
    boxY + 120
  );

  ctx.textAlign = "left";

  if (avatar) {
    const size = 100;
    const x = width - size - 50;
    const y = 45;

    ctx.save();

    ctx.beginPath();
    ctx.arc(
      x + size / 2,
      y + size / 2,
      size / 2,
      0,
      Math.PI * 2
    );

    ctx.clip();
    ctx.drawImage(avatar, x, y, size, size);
    ctx.restore();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(
      x + size / 2,
      y + size / 2,
      size / 2 + 2,
      0,
      Math.PI * 2
    );

    ctx.stroke();
  }

  return canvas.toBuffer("image/png");
}

// SEND BALANCE CARD
async function sendCard({
  api,
  threadID,
  messageID,
  userID,
  userName,
  balance
}) {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }

  const buffer = await drawCard({
    userID,
    userName,
    balance
  });

  const filePath = path.join(
    CACHE_DIR,
    `balance_${userID}_${Date.now()}.png`
  );

  fs.writeFileSync(filePath, buffer);

  try {
    await api.sendMessage(
      {
        attachment: fs.createReadStream(filePath)
      },
      threadID,
      messageID
    );
  } finally {
    setTimeout(() => {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }, 10000);
  }
}

// ==========================================
// COIN TRANSFER SYSTEM
// ==========================================

async function transferCoins({
  api,
  event,
  args,
  usersData
}) {
  const { senderID, threadID, messageID } = event;

  const amount = Number(args[1]);

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return api.sendMessage(
      "❌ Invalid transfer amount!",
      threadID,
      messageID
    );
  }

  const targetID = getTargetID(event, args.slice(2));

  if (!targetID) {
    return api.sendMessage(
      "❌ Please mention someone or reply to their message!",
      threadID,
      messageID
    );
  }

  if (targetID === senderID) {
    return api.sendMessage(
      "❌ You cannot transfer coins to yourself!",
      threadID,
      messageID
    );
  }

  const senderBalance = await getBalance(usersData, senderID);
  const receiverBalance = await getBalance(usersData, targetID);

  if (senderBalance < amount) {
    return api.sendMessage(
`╔════════════════════╗
║   ❌ INSUFFICIENT
╠════════════════════╣
║
║  💰 Balance: ${formatBalance(senderBalance)}
║  💸 Required: ${formatBalance(amount)}
║
╚════════════════════╝`,
      threadID,
      messageID
    );
  }

  if (!Number.isSafeInteger(receiverBalance + amount)) {
    return api.sendMessage(
      "❌ Receiver balance limit exceeded!",
      threadID,
      messageID
    );
  }

  const newSenderBalance = senderBalance - amount;
  const newReceiverBalance = receiverBalance + amount;

  await setBalance(usersData, senderID, newSenderBalance);
  await setBalance(usersData, targetID, newReceiverBalance);

  const senderName = await usersData.getName(senderID);
  const receiverName = await usersData.getName(targetID);

  return api.sendMessage(
`╔══════════════════════╗
║      💸 COIN TRANSFER
╠══════════════════════╣
║
║  ✅ TRANSFER SUCCESS
║
║  👤 From: ${senderName}
║  🎯 To: ${receiverName}
║  💰 Amount: ${formatBalance(amount)}
║
╠══════════════════════╣
║  💵 Your Balance:
║  ${formatBalance(newSenderBalance)}
║
╚══════════════════════╝`,
    threadID,
    messageID
  );
}

// ==========================================
// VIRTUAL COIN GAME
// ==========================================

async function playBet({
  api,
  event,
  args,
  usersData
}) {
  const { senderID, threadID, messageID } = event;

  const bet = Number(args[1]);

  if (!Number.isSafeInteger(bet) || bet <= 0) {
    return api.sendMessage(
`╔════════════════════╗
║       🎰 CASINO BET
╠════════════════════╣
║
║  ✦ Usage: bal bet <amount>
║  ✦ Example: bal bet 100
║
╚════════════════════╝`,
      threadID,
      messageID
    );
  }

  const balance = await getBalance(usersData, senderID);

  if (balance < bet) {
    return api.sendMessage(
`╔════════════════════╗
║   ❌ INSUFFICIENT
╠════════════════════╣
║
║  💰 Balance: ${formatBalance(balance)}
║  🎲 Bet: ${formatBalance(bet)}
║
╚════════════════════╝`,
      threadID,
      messageID
    );
  }

  const outcomes = [
    { text: "💥 YOU LOST!", multiplier: 0 },
    { text: "😞 HALF RETURN!", multiplier: 0.5 },
    { text: "🟡 BREAK EVEN!", multiplier: 1 },
    { text: "🟢 DOUBLE WIN!", multiplier: 2 },
    { text: "🔥 TRIPLE WIN!", multiplier: 3 },
    { text: "🎉 JACKPOT!", multiplier: 10 }
  ];

  const selected = outcomes[
    Math.floor(Math.random() * outcomes.length)
  ];

  const reward = Math.floor(bet * selected.multiplier);
  const profit = reward - bet;
  const newBalance = balance - bet + reward;

  await setBalance(usersData, senderID, newBalance);

  const status = profit > 0
    ? "🏆 WINNER"
    : profit === 0
      ? "🤝 DRAW"
      : "💔 LOSER";

  const userName = await usersData.getName(senderID);

  return api.sendMessage(
`╔════════════════════╗
║       🎰 GAME RESULT
╠════════════════════╣
║
║    ${selected.text}
║
╠════════════════════╣
║  👤 Player: ${userName}
║  🎲 Bet: ${formatBalance(bet)}
║  💵 Reward: ${formatBalance(reward)}
║  📊 Profit: ${formatBalance(profit)}
║
╠════════════════════╣
║  ${status}
║  💰 Balance: ${formatBalance(newBalance)}
║
╚════════════════════╝`,
    threadID,
    messageID
  );
}

// ==========================================
// COMMAND CONFIG
// ==========================================

module.exports.config = {
  name: "balance",
  aliases: ["bal"],
  version: "10.0",
  author: "Arman",
  countDown: 5,
  role: 0,
  shortDescription: "Complete Virtual Coin System",
  category: "economy",
  usages: "bal | bal transfer <amount> @mention | bal bet <amount>",
  description: "Balance Card, Coin Transfer and Virtual Coin Game"
};

// ==========================================
// MAIN COMMAND
// ==========================================

module.exports.onStart = async function ({
  api,
  event,
  args,
  usersData
}) {
  const { senderID, threadID, messageID } = event;

  try {
    const action = String(args[0] || "").toLowerCase();

    // TRANSFER
    if (action === "transfer") {
      return await transferCoins({
        api,
        event,
        args,
        usersData
      });
    }

    // VIRTUAL COIN GAME
    if (action === "bet") {
      return await playBet({
        api,
        event,
        args,
        usersData
      });
    }

    // BALANCE CARD
    const targetID = getTargetID(event, args) || senderID;

    const balance = await getBalance(usersData, targetID);
    const userName = await usersData.getName(targetID);

    return await sendCard({
      api,
      threadID,
      messageID,
      userID: targetID,
      userName,
      balance
    });

  } catch (err) {
    console.error("BALANCE SYSTEM ERROR:", err);

    return api.sendMessage(
      "❌ Something went wrong while running the Economy System!",
      threadID,
      messageID
    );
  }
};
