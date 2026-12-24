
module.exports.config = {
  name: "bet",
  version: "3.1",
  author: "Arman",
  role: 0,
  category: "economy",
  shortDescription: "Casino Betting Game"
};

module.exports.onStart = async function ({ api, event, args, usersData }) {
  const { senderID, threadID, messageID } = event;

  if (!args[0])
    return api.sendMessage(
`╔════════════════════╗
║       🎰 CASINO BET
╠════════════════════╣
║
║  ✦ Usage: bet <amount>
║  ✦ Example: bet 100
║
╚════════════════════╝`,
      threadID, messageID
    );

  const bet = parseInt(args[0]);

  if (!Number.isSafeInteger(bet) || bet <= 0)
    return api.sendMessage(
      "❌ Invalid bet amount!",
      threadID, messageID
    );

  const userData = await usersData.get(senderID);
  let balance = userData?.data?.money ?? 100;

  if (balance < bet)
    return api.sendMessage(
`╔════════════════════╗
║       ❌ INSUFFICIENT
╠════════════════════╣
║
║  💰 Balance: ${balance}$
║  🎰 Bet: ${bet}$
║
╚════════════════════╝`,
      threadID, messageID
    );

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
  balance = balance - bet + reward;

  await usersData.set(senderID, {
    data: {
      ...userData.data,
      money: balance
    }
  });

  const status = profit > 0
    ? "🏆 WINNER"
    : profit === 0
      ? "🤝 DRAW"
      : "💔 LOSER";

  const msg =
`╔════════════════════╗
║       🎰 CASINO RESULT
╠════════════════════╣
║
║    ${selected.text}
║
╠════════════════════╣
║  👤 Player: ${senderID}
║  🎲 Bet: ${bet}$
║  💵 Reward: ${reward}$
║  📊 Profit: ${profit}$
║
╠════════════════════╣
║  ${status}
║  💰 Balance: ${balance}$
╚════════════════════╝`;

  return api.sendMessage(msg, threadID, messageID);
};
