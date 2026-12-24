const DAILY_REWARD = 500;
const START_BALANCE = 1000;

module.exports.config = {
  name: "coin",
  aliases: ["money", "balance"],
  version: "1.0.0",
  author: "Arman",
  role: 0,
  category: "economy",
  shortDescription: "Virtual Coin Economy System",
  longDescription: "Manage virtual coins",
  guide: "{pn} | {pn} pay @mention amount | {pn} daily | {pn} top | {pn} history"
};

module.exports.onStart = async function ({
  api,
  event,
  args,
  usersData
}) {
  const { senderID, threadID, messageID } = event;

  const send = (msg) =>
    api.sendMessage(msg, threadID, messageID);

  try {
    let userData = await usersData.get(senderID);

    if (!userData) userData = {};

    let data = userData.data || {};
    let balance = Number(data.money ?? START_BALANCE);

    const action = (args[0] || "balance").toLowerCase();

    // BALANCE
    if (action === "balance") {
      return send(
`╔══════════════════╗
       💰 MY BALANCE
╚══════════════════╝

👤 Name: ${userData.name || "Player"}
💵 Coins: ${balance.toLocaleString()} 🪙

╔══════════════════╗
      👑 COIN SYSTEM
╚══════════════════╝`
      );
    }

    // PAY COINS
    if (action === "pay") {
      const mentions = Object.keys(event.mentions || {});
      const receiverID = mentions[0];
      const amount = Number(args.find(a => /^\d+$/.test(a)));

      if (!receiverID)
        return send("❌ কাউকে Mention করতে হবে!");

      if (receiverID === senderID)
        return send("❌ নিজেকে কয়েন দিতে পারবে না!");

      if (!Number.isSafeInteger(amount) || amount <= 0)
        return send("❌ সঠিক পরিমাণ লিখো!\nExample: /coin pay @user 500");

      if (balance < amount)
        return send(`❌ পর্যাপ্ত কয়েন নেই!\n💰 Balance: ${balance}`);

      const receiverData = await usersData.get(receiverID);
      const receiver = receiverData || {};
      const receiverInfo = receiver.data || {};

      const receiverBalance = Number(
        receiverInfo.money ?? START_BALANCE
      );

      const now = new Date().toLocaleString("en-GB", {
        timeZone: "Asia/Dhaka"
      });

      const senderHistory = Array.isArray(data.coinHistory)
        ? data.coinHistory : [];

      const receiverHistory = Array.isArray(receiverInfo.coinHistory)
        ? receiverInfo.coinHistory : [];

      await usersData.set(senderID, {
        ...userData,
        data: {
          ...data,
          money: balance - amount,
          coinHistory: [
            ...senderHistory,
            {
              type: "Sent",
              amount,
              to: receiverID,
              date: now
            }
          ].slice(-10)
        }
      });

      await usersData.set(receiverID, {
        ...receiver,
        data: {
          ...receiverInfo,
          money: receiverBalance + amount,
          coinHistory: [
            ...receiverHistory,
            {
              type: "Received",
              amount,
              from: senderID,
              date: now
            }
          ].slice(-10)
        }
      });

      return send(
`╔══════════════════╗
       ✅ TRANSFER SUCCESS
╚══════════════════╝

👤 Receiver: ${receiver.name || receiverID}
💸 Sent: ${amount.toLocaleString()} Coins

💰 Your Balance: ${(balance - amount).toLocaleString()} Coins

╚══════════════════╝`
      );
    }

    // DAILY BONUS
    if (action === "daily") {
      const lastDaily = Number(data.lastDaily || 0);
      const now = Date.now();
      const oneDay = 24 * 60 * 60 * 1000;

      if (now - lastDaily < oneDay) {
        const remaining = oneDay - (now - lastDaily);
        const hours = Math.floor(remaining / 3600000);
        const minutes = Math.floor((remaining % 3600000) / 60000);

        return send(
`⏳ DAILY BONUS ALREADY CLAIMED!

আবার চেষ্টা করো:
${hours} Hours ${minutes} Minutes পরে।`
        );
      }

      const updatedBalance = balance + DAILY_REWARD;

      await usersData.set(senderID, {
        ...userData,
        data: {
          ...data,
          money: updatedBalance,
          lastDaily: now
        }
      });

      return send(
`╔══════════════════╗
       🎁 DAILY BONUS
╚══════════════════╝

✅ Bonus: +${DAILY_REWARD} Coins
💰 Balance: ${updatedBalance} Coins

🎉 Come Back Tomorrow!`
      );
    }

    // TRANSACTION HISTORY
    if (action === "history") {
      const history = data.coinHistory || [];

      if (!history.length)
        return send("📭 কোনো Transaction History নেই!");

      const list = history.slice(-10).reverse().map((item, i) =>
        `${i + 1}. ${item.type}: ${item.amount} Coins\n📅 ${item.date}`
      ).join("\n\n");

      return send(
`╔══════════════════╗
       📜 COIN HISTORY
╚══════════════════╝

${list}`
      );
    }

    // TOP PLAYERS
    if (action === "top") {
      if (typeof usersData.getAll !== "function")
        return send("❌ এই Bot Database-এ getAll Support নেই।");

      const allUsers = await usersData.getAll();

      const players = allUsers
        .map(u => ({
          name: u.name || "Player",
          money: Number(u.data?.money || 0)
        }))
        .sort((a, b) => b.money - a.money)
        .slice(0, 10);

      if (!players.length)
        return send("📭 কোনো Player পাওয়া যায়নি!");

      const leaderboard = players.map((p, i) =>
        `${i + 1}. ${p.name}\n💰 ${p.money.toLocaleString()} Coins`
      ).join("\n\n");

      return send(
`╔══════════════════╗
       🏆 TOP PLAYERS
╚══════════════════╝

${leaderboard}

╚══════════════════╝`
      );
    }

    return send(
`🎮 COIN SYSTEM COMMANDS

/coin
/coin pay @mention 500
/coin daily
/coin top
/coin history`
    );

  } catch (error) {
    console.error("COIN SYSTEM ERROR:", error);
    return send("❌ Something went wrong!");
  }
};
