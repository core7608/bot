// ═══════════════════════════════════════════════════
//     🎮 قسم الألعاب (20+ لعبة) - نظام XP كامل
// ═══════════════════════════════════════════════════

import { reply, react, randomItem, generateId, sleep } from "../../functions/helpers.js";
import { addXP, addWin, addLoss, getXP, getLeaderboard } from "../../database/index.js";
import { getRank } from "../../functions/helpers.js";
import config from "../../config.js";

// ─── تخزين الألعاب الجارية ────────────────────────
const activeGames = new Map(); // chatId -> gameData

// ════════════════════════════════════
//   بيانات الألعاب
// ════════════════════════════════════

const wouldYouRather = [
  { q: "تطير في السماء 🦅 أم تسبح تحت الماء 🐠؟" },
  { q: "تكون غني بلا أصدقاء 💰 أم فقير مع أصدقاء حقيقيين 👫؟" },
  { q: "تعيش 200 سنة بصحة ضعيفة 🤒 أم 80 سنة بصحة ممتازة 💪؟" },
  { q: "تعرف المستقبل 🔮 أم تغير الماضي ⏪؟" },
  { q: "تكون الأذكى في العالم 🧠 أم الأجمل 😍؟" },
  { q: "تأكل بدون تذوق 😶 أم تشم بدون تذوق 👃؟" },
  { q: "تعيش بلا إنترنت 📵 أم بلا كهرباء ⚡؟" },
  { q: "تكون مشهور بعد موتك 🪦 أم مجهول في حياتك 👤؟" },
];

const countryFlags = [
  { flag: "🇪🇬", answer: "مصر", hints: ["أم الدنيا", "الأهرامات", "نهر النيل"] },
  { flag: "🇸🇦", answer: "السعودية", hints: ["الحرمين", "جزيرة العرب", "الرياض"] },
  { flag: "🇦🇪", answer: "الإمارات", hints: ["برج خليفة", "دبي", "الخليج"] },
  { flag: "🇺🇸", answer: "أمريكا", hints: ["الولايات المتحدة", "واشنطن", "الحرية"] },
  { flag: "🇫🇷", answer: "فرنسا", hints: ["برج إيفل", "باريس", "أوروبا"] },
  { flag: "🇯🇵", answer: "اليابان", hints: ["الساموراي", "طوكيو", "الكيمونو"] },
  { flag: "🇩🇪", answer: "ألمانيا", hints: ["برلين", "البيرة", "هتلر"] },
  { flag: "🇧🇷", answer: "البرازيل", hints: ["الأمازون", "الكرنفال", "برازيليا"] },
  { flag: "🇮🇳", answer: "الهند", hints: ["تاج محل", "الكاري", "نيودلهي"] },
  { flag: "🇨🇳", answer: "الصين", hints: ["سور الصين", "بكين", "التنين"] },
];

const capitals = [
  { country: "مصر", capital: "القاهرة" },
  { country: "السعودية", capital: "الرياض" },
  { country: "فرنسا", capital: "باريس" },
  { country: "اليابان", capital: "طوكيو" },
  { country: "البرازيل", capital: "برازيليا" },
  { country: "أستراليا", capital: "كانبيرا" },
  { country: "كندا", capital: "أوتاوا" },
  { country: "الهند", capital: "نيودلهي" },
  { country: "ألمانيا", capital: "برلين" },
  { country: "تركيا", capital: "أنقرة" },
  { country: "المغرب", capital: "الرباط" },
  { country: "الأردن", capital: "عمان" },
];

const mathQuestions = () => {
  const ops = ["+", "-", "×", "÷"];
  const op = randomItem(ops);
  let a, b, answer;
  switch (op) {
    case "+": a = Math.floor(Math.random() * 100) + 1; b = Math.floor(Math.random() * 100) + 1; answer = a + b; break;
    case "-": a = Math.floor(Math.random() * 100) + 51; b = Math.floor(Math.random() * 50) + 1; answer = a - b; break;
    case "×": a = Math.floor(Math.random() * 12) + 1; b = Math.floor(Math.random() * 12) + 1; answer = a * b; break;
    case "÷": b = Math.floor(Math.random() * 10) + 1; answer = Math.floor(Math.random() * 10) + 1; a = b * answer; break;
  }
  return { question: `كم ناتج: *${a} ${op} ${b}*؟`, answer: answer.toString() };
};

const wordScramble = [
  { word: "واتساب", scrambled: "بساتوا" },
  { word: "جوجل", scrambled: "لجوج" },
  { word: "كمبيوتر", scrambled: "ربيوتمك" },
  { word: "إنترنت", scrambled: "تنترني" },
  { word: "برمجة", scrambled: "جمربة" },
  { word: "ذكاء", scrambled: "اءكذ" },
  { word: "مصر", scrambled: "رمص" },
];

const islamicQuestions = [
  { q: "كم عدد أركان الإسلام؟", answers: ["5", "خمسة"] },
  { q: "ما هو أول سورة في القرآن الكريم؟", answers: ["الفاتحة", "سورة الفاتحة"] },
  { q: "كم عدد سور القرآن الكريم؟", answers: ["114", "مئة وأربعة عشر"] },
  { q: "في أي شهر نزل القرآن الكريم؟", answers: ["رمضان", "شهر رمضان"] },
  { q: "كم عدد أركان الإيمان؟", answers: ["6", "ستة"] },
  { q: "ما هي أطول سورة في القرآن؟", answers: ["البقرة", "سورة البقرة"] },
  { q: "كم عدد أنبياء الله المذكورين في القرآن؟", answers: ["25", "خمسة وعشرون"] },
];

const riddles = [
  { q: "🤔 لها أسنان ولا تعض، ما هي؟", a: "المشط" },
  { q: "🤔 تملؤها كلما أخذت منها، ما هي؟", a: "الحفرة" },
  { q: "🤔 تسبق الإنسان وتتبعه ولا تتركه، ما هي؟", a: "الظل" },
  { q: "🤔 بلا جناح يطير، بلا عيون يرى، ما هو؟", a: "السحاب" },
  { q: "🤔 كلما زاد حجمها قل ثقلها، ما هي؟", a: "الفقاعة" },
];

const trueFalse = [
  { q: "القاهرة هي أكبر مدينة في أفريقيا من حيث السكان", a: true },
  { q: "القمر يضيء بضوئه الخاص", a: false },
  { q: "نهر النيل هو أطول نهر في العالم", a: true },
  { q: "الدولفين سمكة", a: false },
  { q: "العرب اخترعوا الأرقام التي نستخدمها اليوم", a: true },
  { q: "الفيل هو أكبر حيوان بري في العالم", a: true },
  { q: "المريخ أكبر من الأرض", a: false },
];

const completeSentence = [
  { q: "الصديق وقت ___", a: "الضيق" },
  { q: "من جد وجد ومن زرع ___", a: "حصد" },
  { q: "العقل السليم في الجسم ___", a: "السليم" },
  { q: "لكل مقام ___", a: "مقال" },
  { q: "الوقت من ___", a: "ذهب" },
];

// ════════════════════════════════════
//   دالة إنهاء اللعبة
// ════════════════════════════════════

async function endGame(sock, chatId, winner, loser, xpAmount = config.games.xpPerWin) {
  activeGames.delete(chatId);
  if (winner) {
    const userData = addXP(winner, xpAmount);
    addWin(winner);
    await reply(sock, chatId,
      `🎉 *إجابة صحيحة!*\n` +
      `👤 @${winner.split("@")[0]}\n` +
      `⭐ +${xpAmount} XP | إجمالي: ${userData.xp} XP\n` +
      `📊 المستوى: ${userData.level} | ${getRank(userData.level)}`
    );
  }
  if (loser) addLoss(loser);
}

// ════════════════════════════════════
//   الأوامر
// ════════════════════════════════════

export const wouldYouRatherCmd = {
  name: "لوخيروك",
  aliases: ["wyr", "خيروك"],
  category: "games",
  description: "لعبة لو خيروك",

  async execute({ sock, from, msg }) {
    await react(sock, msg, "🎲");
    const q = randomItem(wouldYouRather);
    await reply(sock, from,
      `🎲 *لو خيروك...*\n\n${q.q}\n\n` +
      `اكتب *أ* أو *ب* للإجابة! ⏰ ${config.games.timeoutSeconds} ثانية`);
  },
};

export const flagCmd = {
  name: "علم",
  aliases: ["flag", "أعلام"],
  category: "games",
  description: "خمن الدولة من العلم",

  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from))
      return reply(sock, from, "⚠️ هناك لعبة جارية بالفعل! استخدم .إجابة للرد", msg);

    await react(sock, msg, "🏳️");
    const q = randomItem(countryFlags);
    activeGames.set(from, {
      type: "flag",
      answer: q.answer,
      starter: sender,
      hints: q.hints,
      hintIndex: 0,
      timeout: setTimeout(() => {
        activeGames.delete(from);
        reply(sock, from, `⏰ انتهى الوقت! الإجابة كانت: *${q.answer}* ${q.flag}`);
      }, config.games.timeoutSeconds * 1000),
    });

    await reply(sock, from,
      `🏳️ *خمن الدولة!*\n\n${q.flag}\n\n` +
      `💡 اكتب .تلميح للمساعدة\n⏰ ${config.games.timeoutSeconds} ثانية`);
  },
};

export const capitalCmd = {
  name: "عاصمة",
  aliases: ["capital"],
  category: "games",
  description: "ما عاصمة هذه الدولة؟",

  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from))
      return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);

    await react(sock, msg, "🌍");
    const q = randomItem(capitals);
    activeGames.set(from, {
      type: "capital",
      answer: q.capital,
      starter: sender,
      timeout: setTimeout(() => {
        activeGames.delete(from);
        reply(sock, from, `⏰ انتهى الوقت! عاصمة ${q.country} هي *${q.capital}*`);
      }, config.games.timeoutSeconds * 1000),
    });

    await reply(sock, from,
      `🌍 *ما عاصمة:* ${q.country}؟\n\n` +
      `⏰ ${config.games.timeoutSeconds} ثانية`);
  },
};

export const mathCmd = {
  name: "رياضيات",
  aliases: ["math", "حساب"],
  category: "games",
  description: "مسائل رياضية",

  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from))
      return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);

    await react(sock, msg, "🔢");
    const q = mathQuestions();
    activeGames.set(from, {
      type: "math",
      answer: q.answer,
      starter: sender,
      timeout: setTimeout(() => {
        activeGames.delete(from);
        reply(sock, from, `⏰ انتهى الوقت! الإجابة كانت: *${q.answer}*`);
      }, 20 * 1000),
    });

    await reply(sock, from, `🔢 *حل بسرعة!*\n\n${q.question}\n\n⏰ 20 ثانية`);
  },
};

export const scrambleCmd = {
  name: "كلمة",
  aliases: ["scramble", "تفكيك"],
  category: "games",
  description: "لعبة تفكيك الكلمات المبعثرة",

  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from))
      return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);

    await react(sock, msg, "🔤");
    const q = randomItem(wordScramble);
    activeGames.set(from, {
      type: "scramble",
      answer: q.word,
      starter: sender,
      timeout: setTimeout(() => {
        activeGames.delete(from);
        reply(sock, from, `⏰ انتهى الوقت! الكلمة كانت: *${q.word}*`);
      }, config.games.timeoutSeconds * 1000),
    });

    await reply(sock, from,
      `🔤 *رتب الكلمة المبعثرة:*\n\n*${q.scrambled}*\n\n` +
      `⏰ ${config.games.timeoutSeconds} ثانية`);
  },
};

export const islamicQuizCmd = {
  name: "ديني",
  aliases: ["islam", "أسئلة"],
  category: "games",
  description: "أسئلة دينية إسلامية",

  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from))
      return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);

    await react(sock, msg, "☪️");
    const q = randomItem(islamicQuestions);
    activeGames.set(from, {
      type: "islamic",
      answers: q.answers,
      starter: sender,
      timeout: setTimeout(() => {
        activeGames.delete(from);
        reply(sock, from, `⏰ انتهى الوقت! الإجابة: *${q.answers[0]}*`);
      }, config.games.timeoutSeconds * 1000),
    });

    await reply(sock, from, `☪️ *سؤال ديني:*\n\n${q.q}\n\n⏰ ${config.games.timeoutSeconds} ثانية`);
  },
};

export const riddleCmd = {
  name: "لغز",
  aliases: ["riddle"],
  category: "games",
  description: "ألغاز وتخمينات",

  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from))
      return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);

    await react(sock, msg, "🧩");
    const q = randomItem(riddles);
    activeGames.set(from, {
      type: "riddle",
      answer: q.a,
      starter: sender,
      timeout: setTimeout(() => {
        activeGames.delete(from);
        reply(sock, from, `⏰ انتهى الوقت! الإجابة: *${q.a}*`);
      }, 45 * 1000),
    });

    await reply(sock, from, `${q.q}\n\n⏰ 45 ثانية`);
  },
};

export const trueFalseCmd = {
  name: "صحأخطأ",
  aliases: ["tf", "صح"],
  category: "games",
  description: "لعبة صح أم خطأ",

  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from))
      return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);

    await react(sock, msg, "✅");
    const q = randomItem(trueFalse);
    activeGames.set(from, {
      type: "tf",
      answer: q.a ? ["صح", "true", "✅", "نعم"] : ["خطأ", "false", "❌", "لا"],
      correct: q.a,
      starter: sender,
      timeout: setTimeout(() => {
        activeGames.delete(from);
        reply(sock, from, `⏰ انتهى الوقت! الإجابة: *${q.a ? "✅ صح" : "❌ خطأ"}*`);
      }, 20 * 1000),
    });

    await reply(sock, from,
      `🤔 *صح أم خطأ؟*\n\n"${q.q}"\n\n` +
      `اكتب *صح* أو *خطأ*\n⏰ 20 ثانية`);
  },
};

export const completeCmd = {
  name: "كمل",
  aliases: ["complete", "أكمل"],
  category: "games",
  description: "أكمل المثل أو الجملة",

  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from))
      return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);

    await react(sock, msg, "💬");
    const q = randomItem(completeSentence);
    activeGames.set(from, {
      type: "complete",
      answer: q.a,
      starter: sender,
      timeout: setTimeout(() => {
        activeGames.delete(from);
        reply(sock, from, `⏰ انتهى الوقت! الإجابة: *${q.a}*`);
      }, 25 * 1000),
    });

    await reply(sock, from, `💬 *أكمل الجملة:*\n\n${q.q}\n\n⏰ 25 ثانية`);
  },
};

// لعبة XO
export const xoCmd = {
  name: "xo",
  aliases: ["اكس", "tictactoe"],
  category: "games",
  description: "لعبة X-O للاعبين",
  usage: ".xo @mention",

  async execute({ sock, from, msg, sender, mentionedJid }) {
    const opponent = mentionedJid[0];
    if (!opponent || opponent === sender)
      return reply(sock, from, "❗ منشن خصم لتلعب ضده! مثال: .xo @شخص", msg);

    const board = Array(9).fill("⬜");
    const gameId = generateId();

    activeGames.set(`xo_${from}`, {
      type: "xo",
      board,
      players: { X: sender, O: opponent },
      currentTurn: sender,
      gameId,
    });

    await react(sock, msg, "🎮");
    await reply(sock, from,
      `🎮 *لعبة X-O بدأت!*\n\n` +
      `❌ @${sender.split("@")[0]} vs ⭕ @${opponent.split("@")[0]}\n\n` +
      `${renderXOBoard(board)}\n\n` +
      `دور @${sender.split("@")[0]} (❌)\nاكتب رقم من 1-9 للعب!`,
      msg
    );
  },
};

function renderXOBoard(board) {
  const symbols = board.map((cell, i) =>
    cell === "X" ? "❌" : cell === "O" ? "⭕" : `${i + 1}️⃣`
  );
  return `${symbols[0]}${symbols[1]}${symbols[2]}\n${symbols[3]}${symbols[4]}${symbols[5]}\n${symbols[6]}${symbols[7]}${symbols[8]}`;
}

// ─── الإجابة على الألعاب ──────────────────────────
export const answerCmd = {
  name: "إجابة",
  aliases: ["ج", "ans", "answer"],
  category: "games",
  description: "الإجابة على لعبة جارية",

  async execute({ sock, from, msg, text, sender }) {
    const game = activeGames.get(from);
    if (!game) return reply(sock, from, "❌ لا توجد لعبة جارية! ابدأ لعبة أولاً.", msg);

    const ans = text.trim().toLowerCase();

    const checkAnswer = (correct) => {
      if (typeof correct === "string") return ans === correct.toLowerCase();
      if (Array.isArray(correct)) return correct.some(c => ans === c.toLowerCase());
      return false;
    };

    let isCorrect = false;
    switch (game.type) {
      case "flag":
      case "capital":
      case "scramble":
      case "riddle":
      case "complete":
        isCorrect = checkAnswer(game.answer);
        break;
      case "math":
        isCorrect = ans === game.answer;
        break;
      case "islamic":
        isCorrect = checkAnswer(game.answers);
        break;
      case "tf":
        isCorrect = game.answer.some(a => ans === a.toLowerCase());
        break;
    }

    if (isCorrect) {
      clearTimeout(game.timeout);
      await react(sock, msg, "🎉");
      await endGame(sock, from, sender, null);
    } else {
      await react(sock, msg, "❌");
      await reply(sock, from, "❌ إجابة خاطئة! حاول مرة أخرى.", msg);
    }
  },
};

// ─── تلميح ────────────────────────────────────────
export const hintCmd = {
  name: "تلميح",
  aliases: ["hint"],
  category: "games",
  description: "الحصول على تلميح في اللعبة الجارية",

  async execute({ sock, from, msg }) {
    const game = activeGames.get(from);
    if (!game) return reply(sock, from, "❌ لا توجد لعبة جارية!", msg);
    if (!game.hints || game.hintIndex >= game.hints.length)
      return reply(sock, from, "💡 لا يوجد تلميح إضافي!", msg);

    await reply(sock, from, `💡 تلميح: ${game.hints[game.hintIndex++]}`, msg);
  },
};

// ─── لوحة المتصدرين ───────────────────────────────
export const leaderboardCmd = {
  name: "ترتيب",
  aliases: ["rank", "top", "xp"],
  category: "games",
  description: "عرض لوحة المتصدرين",

  async execute({ sock, from, msg, sender }) {
    const lb = getLeaderboard();
    const myData = getXP(sender);

    if (lb.length === 0)
      return reply(sock, from, "📊 لا يوجد لاعبون بعد! ابدأ لعبة.", msg);

    const medals = ["🥇", "🥈", "🥉"];
    const list = lb.map((user, i) =>
      `${medals[i] || `${i + 1}.`} @${user.id.split("@")[0]}\n   ⭐ ${user.xp} XP | Lv.${user.level} | ${user.wins || 0}✅ ${user.losses || 0}❌`
    ).join("\n\n");

    await react(sock, msg, "🏆");
    await reply(sock, from,
      `🏆 *لوحة المتصدرين*\n\n${list}\n\n` +
      `📊 نقاطك: ${myData.xp} XP | مستواك: ${myData.level} | ${getRank(myData.level)}`);
  },
};

// ─── نقاطي ────────────────────────────────────────
export const profileCmd = {
  name: "بروفايل",
  aliases: ["profile", "نقاطي", "مستواي"],
  category: "games",
  description: "عرض نقاطك وإحصائياتك",

  async execute({ sock, from, msg, sender, mentionedJid }) {
    const target = mentionedJid[0] || sender;
    const data = getXP(target);

    await react(sock, msg, "📊");
    await reply(sock, from,
      `📊 *بروفايل اللاعب*\n` +
      `👤 @${target.split("@")[0]}\n\n` +
      `⭐ النقاط: ${data.xp} XP\n` +
      `📈 المستوى: ${data.level}\n` +
      `🏅 الرتبة: ${getRank(data.level)}\n` +
      `✅ انتصارات: ${data.wins || 0}\n` +
      `❌ هزائم: ${data.losses || 0}`, msg);
  },
};

export default flagCmd;
