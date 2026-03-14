// ═══════════════════════════════════════════════════
//        🎮 25+ لعبة إضافية - الجزء الثاني
// ═══════════════════════════════════════════════════

import { reply, react, randomItem, sleep } from "../../functions/helpers.js";
import { addXP, addWin, addLoss, getXP } from "../../database/index.js";
import { getRank } from "../../functions/helpers.js";
import config from "../../config.js";

const activeGames = new Map();

function endGame(chatId) { activeGames.delete(chatId); }

async function winReply(sock, from, sender, msg, xp = 10) {
  const data = addXP(sender, xp);
  addWin(sender);
  await react(sock, msg, "🎉");
  await reply(sock, from,
    `🎉 *صح!*\n👤 @${sender.split("@")[0]}\n⭐ +${xp} XP | ${data.xp} إجمالي | Lv.${data.level}`, msg);
}

// ══════════════════════════════════════
// بيانات الألعاب
// ══════════════════════════════════════

const arabicProverbs = [
  { q: "الصبر مفتاح ___", a: "الفرج" },
  { q: "العقل زينة والأدب ___", a: "زينة العقل" },
  { q: "من يزرع الخير ___", a: "يحصد الخير" },
  { q: "اللسان سبع إن أُطلق ___", a: "عقر" },
  { q: "إذا كان الكلام من فضة فالسكوت من ___", a: "ذهب" },
  { q: "العلم في الصغر كالنقش على ___", a: "الحجر" },
  { q: "أكرم الناس من كان أشد ___", a: "صبراً" },
];

const animals = [
  { emoji: "🦁", name: "أسد", hints: ["ملك الغابة", "يعيش في السافانا", "يزأر"] },
  { emoji: "🐘", name: "فيل", hints: ["له خرطوم طويل", "أضخم حيوان بري", "لا ينسى"] },
  { emoji: "🦒", name: "زرافة", hints: ["أطول حيوان", "لها رقبة طويلة", "تأكل أوراق الشجر"] },
  { emoji: "🦓", name: "حمار وحشي", hints: ["أبيض وأسود", "يشبه الحمار", "يعيش في أفريقيا"] },
  { emoji: "🐊", name: "تمساح", hints: ["زواحف قديمة", "يعيش في النيل", "أسنانه حادة"] },
  { emoji: "🦅", name: "نسر", hints: ["طائر جارح", "ملك السماء", "يحلق عالياً"] },
  { emoji: "🐬", name: "دولفين", hints: ["ثديي بحري", "ذكي جداً", "يقفز فوق الماء"] },
  { emoji: "🦊", name: "ثعلب", hints: ["يُعرف بالمكر", "لونه برتقالي", "ذيله كثيف"] },
];

const sportsQuestions = [
  { q: "كم عدد لاعبي كرة القدم في الملعب لكل فريق؟", answers: ["11", "أحد عشر"] },
  { q: "في أي رياضة يُستخدم المضرب والريشة؟", answers: ["الريشة الطائرة", "بادمنتون"] },
  { q: "كم مدة مباراة كرة القدم الأصلية بالدقائق؟", answers: ["90", "تسعون"] },
  { q: "في أي مدينة تُقام دورة الألعاب الأولمبية 2024؟", answers: ["باريس"] },
  { q: "كم طول ملعب كرة السلة؟", answers: ["28", "28 متر"] },
  { q: "ما هو الرياضي الأكثر فوزاً بكأس العالم؟", answers: ["البرازيل"] },
];

const geographyQ = [
  { q: "ما هو أكبر محيط في العالم؟", answers: ["المحيط الهادئ", "الهادئ"] },
  { q: "ما هي أعلى قمة جبلية في العالم؟", answers: ["إيفرست", "جبل إيفرست", "إيفريست"] },
  { q: "كم عدد قارات العالم؟", answers: ["7", "سبع", "سبعة"] },
  { q: "ما هو أطول نهر في العالم؟", answers: ["النيل", "نهر النيل"] },
  { q: "ما هي أكبر صحراء في العالم؟", answers: ["الصحراء الكبرى", "الصحراء الافريقية", "السهارا"] },
  { q: "ما عاصمة أستراليا؟", answers: ["كانبيرا", "canberra"] },
];

const scienceQ = [
  { q: "ما هو الرمز الكيميائي للذهب؟", answers: ["AU", "au"] },
  { q: "كم كوكباً في المجموعة الشمسية؟", answers: ["8", "ثمانية"] },
  { q: "ما هو أسرع حيوان بري؟", answers: ["الفهد", "cheetah"] },
  { q: "ما الغاز الأكثر وفرة في الغلاف الجوي؟", answers: ["النيتروجين", "nitrogen"] },
  { q: "كم مسافة الضوء في الثانية؟", answers: ["300000 كم", "300000", "ثلاثمئة ألف"] },
  { q: "ما هو العنصر الأخف في الجدول الدوري؟", answers: ["الهيدروجين", "hydrogen", "H"] },
];

const historyQ = [
  { q: "في أي عام فُتحت القسطنطينية؟", answers: ["1453", "ألف وأربعمئة وثلاثة وخمسين"] },
  { q: "من بنى الأهرامات؟", answers: ["المصريون القدماء", "الفراعنة", "قدماء المصريين"] },
  { q: "في أي عام بدأت الحرب العالمية الثانية؟", answers: ["1939", "ألف وتسعمئة وتسعة وثلاثين"] },
  { q: "من هو أول إنسان يمشي على القمر؟", answers: ["نيل أرمسترونج", "ارمسترونج"] },
  { q: "ما لقب صلاح الدين الأيوبي الذي فتح بيت المقدس؟", answers: ["السلطان", "الناصر", "صلاح الدين"] },
];

const emojiStory = [
  { emojis: "🌊🚢🏝️", answer: "سفينة في البحر وصلت لجزيرة" },
  { emojis: "👨‍🍳🍕🔥😋", answer: "طباخ صنع بيتزا" },
  { emojis: "📚🎓👩‍🎓🎉", answer: "طالبة درست وتخرجت" },
  { emojis: "🌱💧☀️🌳", answer: "نبتة سُقيت فصارت شجرة" },
  { emojis: "🌙😴💭⭐", answer: "شخص نائم يحلم بالنجوم" },
];

const whoAmI = [
  { clues: ["أنا طائر", "لا أطير", "أسبح بدل ما أطير", "أعيش في القطب الجنوبي"], answer: "بطريق" },
  { clues: ["أنا حيوان", "ألا أشرب الماء كثيراً", "أعيش في الصحراء", "لي سنام"], answer: "جمل" },
  { clues: ["أنا نبات", "شوكي", "أعيش في الصحراء", "أختزن الماء"], answer: "صبار" },
  { clues: ["أنا أداة", "أُستخدم كل يوم", "في يدك الآن", "تتواصل بي"], answer: "هاتف" },
];

const fillBlank = [
  { q: "السماء زرقاء واللون المقابل لها في قوس قزح هو ___", a: "البرتقالي" },
  { q: "عاصمة فرنسا هي ___ وعاصمة ألمانيا هي برلين", a: "باريس" },
  { q: "الرياضة الوطنية لليابان هي ___", a: "السومو" },
  { q: "الماء يتجمد عند ___ درجة مئوية", a: "صفر" },
];

const mathAdvanced = () => {
  const type = Math.floor(Math.random() * 4);
  if (type === 0) {
    const n = Math.floor(Math.random() * 10) + 2;
    return { q: `ما هو مربع *${n}*؟`, a: (n * n).toString() };
  }
  if (type === 1) {
    const n = [4, 9, 16, 25, 36, 49, 64, 81, 100][Math.floor(Math.random() * 9)];
    return { q: `ما هو الجذر التربيعي لـ *${n}*؟`, a: Math.sqrt(n).toString() };
  }
  if (type === 2) {
    const a = Math.floor(Math.random() * 9) + 2;
    const b = Math.floor(Math.random() * 9) + 2;
    return { q: `ما هو *${a}³* (تكعيب)؟`, a: (a ** 3).toString() };
  }
  const n = Math.floor(Math.random() * 12) + 1;
  const m = Math.floor(Math.random() * 12) + 1;
  return { q: `ما هو ناتج *${n} × ${m}*؟`, a: (n * m).toString() };
};

// ══════════════════════════════════════
// الأوامر
// ══════════════════════════════════════

// لعبة: خمن الحيوان من الإيموجي
export const animalCmd = {
  name: "حيوان",
  aliases: ["animal", "خمنحيوان"],
  category: "games",
  description: "خمن اسم الحيوان من الإيموجي",
  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from)) return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);
    await react(sock, msg, "🐾");
    const q = randomItem(animals);
    activeGames.set(from, {
      type: "animal", answer: q.name, starter: sender, hints: q.hints, hintIndex: 0,
      timeout: setTimeout(() => { endGame(from); reply(sock, from, `⏰ الإجابة: *${q.name}* ${q.emoji}`); }, 30000),
    });
    await reply(sock, from, `🐾 *خمن الحيوان!*\n\n${q.emoji}\n\n💡 .تلميح للمساعدة\n⏰ 30 ثانية`);
  },
};

// لعبة: مثل عربي
export const proverbCmd = {
  name: "مثل",
  aliases: ["proverb", "أمثال"],
  category: "games",
  description: "أكمل المثل العربي",
  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from)) return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);
    await react(sock, msg, "📜");
    const q = randomItem(arabicProverbs);
    activeGames.set(from, {
      type: "proverb", answer: q.a, starter: sender,
      timeout: setTimeout(() => { endGame(from); reply(sock, from, `⏰ الإجابة: *${q.a}*`); }, 30000),
    });
    await reply(sock, from, `📜 *أكمل المثل:*\n\n${q.q}\n\n⏰ 30 ثانية`);
  },
};

// لعبة: رياضة
export const sportsCmd = {
  name: "رياضة",
  aliases: ["sports", "كرة"],
  category: "games",
  description: "أسئلة رياضية",
  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from)) return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);
    await react(sock, msg, "⚽");
    const q = randomItem(sportsQuestions);
    activeGames.set(from, {
      type: "sports", answers: q.answers, starter: sender,
      timeout: setTimeout(() => { endGame(from); reply(sock, from, `⏰ الإجابة: *${q.answers[0]}*`); }, 25000),
    });
    await reply(sock, from, `⚽ *سؤال رياضي:*\n\n${q.q}\n\n⏰ 25 ثانية`);
  },
};

// لعبة: جغرافيا
export const geoCmd = {
  name: "جغرافيا",
  aliases: ["geo", "geography"],
  category: "games",
  description: "أسئلة جغرافية",
  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from)) return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);
    await react(sock, msg, "🌍");
    const q = randomItem(geographyQ);
    activeGames.set(from, {
      type: "geo", answers: q.answers, starter: sender,
      timeout: setTimeout(() => { endGame(from); reply(sock, from, `⏰ الإجابة: *${q.answers[0]}*`); }, 30000),
    });
    await reply(sock, from, `🌍 *سؤال جغرافي:*\n\n${q.q}\n\n⏰ 30 ثانية`);
  },
};

// لعبة: علوم
export const scienceCmd = {
  name: "علوم",
  aliases: ["science", "فيزياء"],
  category: "games",
  description: "أسئلة علمية",
  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from)) return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);
    await react(sock, msg, "🔬");
    const q = randomItem(scienceQ);
    activeGames.set(from, {
      type: "science", answers: q.answers, starter: sender,
      timeout: setTimeout(() => { endGame(from); reply(sock, from, `⏰ الإجابة: *${q.answers[0]}*`); }, 30000),
    });
    await reply(sock, from, `🔬 *سؤال علمي:*\n\n${q.q}\n\n⏰ 30 ثانية`);
  },
};

// لعبة: تاريخ
export const historyCmd = {
  name: "تاريخ",
  aliases: ["history", "تاريخي"],
  category: "games",
  description: "أسئلة تاريخية",
  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from)) return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);
    await react(sock, msg, "🏛️");
    const q = randomItem(historyQ);
    activeGames.set(from, {
      type: "history", answers: q.answers, starter: sender,
      timeout: setTimeout(() => { endGame(from); reply(sock, from, `⏰ الإجابة: *${q.answers[0]}*`); }, 35000),
    });
    await reply(sock, from, `🏛️ *سؤال تاريخي:*\n\n${q.q}\n\n⏰ 35 ثانية`);
  },
};

// لعبة: اقرأ الإيموجي
export const emojiCmd = {
  name: "إيموجي",
  aliases: ["emoji", "اقرأالقصة"],
  category: "games",
  description: "اقرأ القصة من الإيموجي",
  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from)) return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);
    await react(sock, msg, "🎭");
    const q = randomItem(emojiStory);
    activeGames.set(from, {
      type: "emoji", answer: q.answer, starter: sender,
      timeout: setTimeout(() => { endGame(from); reply(sock, from, `⏰ الإجابة: *${q.answer}*`); }, 40000),
    });
    await reply(sock, from, `🎭 *اقرأ القصة من الإيموجي:*\n\n${q.emojis}\n\nاشرح ما تراه!\n⏰ 40 ثانية`);
  },
};

// لعبة: من أنا؟
export const whoAmICmd = {
  name: "مناأنا",
  aliases: ["whoami", "خمنني"],
  category: "games",
  description: "لعبة من أنا؟ - خمن من التلميحات",
  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from)) return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);
    await react(sock, msg, "🕵️");
    const q = randomItem(whoAmI);
    activeGames.set(from, {
      type: "whoami", answer: q.answer, starter: sender,
      clues: q.clues, clueIndex: 0,
      timeout: setTimeout(() => { endGame(from); reply(sock, from, `⏰ الإجابة: *${q.answer}*`); }, 60000),
    });
    await reply(sock, from,
      `🕵️ *من أنا؟*\n\n💡 التلميح الأول:\n${q.clues[0]}\n\nاكتب .تلميح لمزيد من المساعدة!\n⏰ 60 ثانية`);
  },
};

// لعبة: رياضيات متقدمة
export const mathAdvCmd = {
  name: "رياضياتمتقدم",
  aliases: ["mathplus", "جبر"],
  category: "games",
  description: "مسائل رياضية متقدمة (تربيع، جذر، تكعيب)",
  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from)) return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);
    await react(sock, msg, "🧮");
    const q = mathAdvanced();
    activeGames.set(from, {
      type: "mathAdv", answer: q.a, starter: sender,
      timeout: setTimeout(() => { endGame(from); reply(sock, from, `⏰ الإجابة: *${q.a}*`); }, 20000),
    });
    await reply(sock, from, `🧮 *رياضيات متقدمة:*\n\n${q.q}\n\n⏰ 20 ثانية`);
  },
};

// لعبة: أملأ الفراغ
export const fillCmd = {
  name: "فراغ",
  aliases: ["fill", "أملأ"],
  category: "games",
  description: "لعبة أملأ الفراغ",
  async execute({ sock, from, msg, sender }) {
    if (activeGames.has(from)) return reply(sock, from, "⚠️ هناك لعبة جارية!", msg);
    await react(sock, msg, "✏️");
    const q = randomItem(fillBlank);
    activeGames.set(from, {
      type: "fill", answer: q.a, starter: sender,
      timeout: setTimeout(() => { endGame(from); reply(sock, from, `⏰ الإجابة: *${q.a}*`); }, 25000),
    });
    await reply(sock, from, `✏️ *أملأ الفراغ:*\n\n${q.q}\n\n⏰ 25 ثانية`);
  },
};

// لعبة: حظك اليوم
export const luckyCmd = {
  name: "حظك",
  aliases: ["lucky", "فألك", "طالعك"],
  category: "games",
  description: "حظك ورقم محظوظك لليوم",
  async execute({ sock, from, msg, sender }) {
    await react(sock, msg, "🍀");
    const fortunes = [
      "⭐ يوم موفق! ستحقق شيئاً مهماً اليوم.",
      "💰 حظك في المال ممتاز، فرصة ستطرق بابك.",
      "❤️ العلاقات الاجتماعية في أوجها اليوم.",
      "🎯 ركز على أهدافك، النجاح قريب.",
      "🌟 يوم استثنائي! الكون معك.",
      "⚡ طاقتك عالية، استغل ذلك.",
      "🎲 الحظ بجانبك، لكن اعتمد على نفسك أيضاً.",
    ];
    const luckyNum = Math.floor(Math.random() * 99) + 1;
    const luckyColor = ["🔴 أحمر", "🔵 أزرق", "🟢 أخضر", "🟡 أصفر", "🟣 بنفسجي"][Math.floor(Math.random() * 5)];
    await reply(sock, from,
      `🍀 *حظك اليوم*\n\n` +
      `${randomItem(fortunes)}\n\n` +
      `🔢 رقمك المحظوظ: *${luckyNum}*\n` +
      `🎨 لونك المحظوظ: ${luckyColor}\n\n` +
      `_تذكر: اصنع حظك بنفسك! 💪_`, msg);
  },
};

// لعبة: مقارنة
export const compareCmd = {
  name: "مقارنة",
  aliases: ["compare", "أيهماأكبر"],
  category: "games",
  description: "مقارنة أي أكبر/أطول/أسرع",
  async execute({ sock, from, msg, text }) {
    if (!text) return reply(sock, from, "❗ أدخل شيئين للمقارنة!\nمثال: .مقارنة أسد | نمر", msg);
    await react(sock, msg, "⚔️");
    const parts = text.split("|").map(p => p.trim()).filter(Boolean);
    if (parts.length < 2) return reply(sock, from, "❗ أدخل خيارين مفصولين بـ |", msg);
    const winner = randomItem(parts);
    const votes = parts.map(p => ({ name: p, votes: Math.floor(Math.random() * 70) + 10 }));
    const total = votes.reduce((s, v) => s + v.votes, 0);
    const result = votes.map(v => {
      const pct = Math.round(v.votes / total * 100);
      const bar = "█".repeat(Math.floor(pct / 5)) + "░".repeat(20 - Math.floor(pct / 5));
      return `${v.name === winner ? "🏆" : "🔸"} *${v.name}*\n${bar} ${pct}%`;
    }).join("\n\n");
    await reply(sock, from,
      `⚔️ *نتيجة المقارنة*\n\n${result}\n\n🏆 الفائز: *${winner}*`, msg);
  },
};

// لعبة: سلسلة كلمات
export const wordChainCmd = {
  name: "سلسلة",
  aliases: ["wordchain", "كلماتمتسلسلة"],
  category: "games",
  description: "لعبة سلسلة الكلمات - قل كلمة تبدأ بآخر حرف",
  async execute({ sock, from, msg }) {
    await react(sock, msg, "🔗");
    await reply(sock, from,
      `🔗 *لعبة سلسلة الكلمات*\n\n` +
      `📌 القواعد:\n` +
      `• كل كلمة تبدأ بآخر حرف من الكلمة السابقة\n` +
      `• لا تكرر كلمة\n` +
      `• من يعجز يخسر!\n\n` +
      `🎯 ابدأ بكلمة: *مصر*\n` +
      `(آخر حرف هو الراء - قل كلمة تبدأ بـ ر)`, msg);
  },
};

// لعبة: النكتة المخفية
export const hiddenJokeCmd = {
  name: "نكتةخفية",
  aliases: ["hiddenjoke"],
  category: "games",
  description: "نكتة مخفية - اضغط للظهور 😄",
  async execute({ sock, from, msg }) {
    await react(sock, msg, "🎭");
    const jokes = [
      "👉 لماذا الكمبيوتر يكره الحر؟\n\n...\n\n...\n\n...\n\n😂 لأن عنده مراوح كثير ومازال يُعلّق!",
      "👉 ليش البرمجة مثل الحب؟\n\n...\n\n...\n\n...\n\n😂 لأن أي bug صغير يتعب حياتك كلها!",
      "👉 ليه المبرمجين يكرهوا الطبيعة؟\n\n...\n\n...\n\n...\n\n😂 لأن فيها bugs كتير وما عندهم access للـ source code!",
    ];
    await reply(sock, from, randomItem(jokes), msg);
  },
};

// لعبة: تحدي الذاكرة
export const memoryCmd = {
  name: "ذاكرة",
  aliases: ["memory", "تذكر"],
  category: "games",
  description: "تحدي الذاكرة - احفظ التسلسل",
  async execute({ sock, from, msg, sender }) {
    await react(sock, msg, "🧠");
    const items = ["🍎", "🍊", "🍋", "🍇", "🍓", "🫐", "🍉", "🍑"];
    const count = Math.floor(Math.random() * 3) + 3; // 3-5 عناصر
    const sequence = Array.from({ length: count }, () => randomItem(items));
    await reply(sock, from,
      `🧠 *تحدي الذاكرة!*\n\n` +
      `احفظ هذا التسلسل:\n${sequence.join(" ")}\n\n` +
      `⏰ ستختفي بعد 5 ثوانٍ... ثم اكتب .إجابة [التسلسل]`);
    activeGames.set(from, {
      type: "memory", answer: sequence.join(" "), starter: sender,
      timeout: setTimeout(() => { endGame(from); reply(sock, from, `⏰ انتهى الوقت! التسلسل: ${sequence.join(" ")}`); }, 30000),
    });
  },
};

// ── معالج الإجابات الموحد للألعاب الجديدة ────────────────

export const answerCmd2 = {
  name: "ج2",
  aliases: [],
  category: "games",
  description: "internal - merged into main answer handler",
  async execute() {},
};

// نعيد تصدير معالج إجابات موحد مع الألعاب الجديدة
export function checkNewGameAnswer(from, text, sender) {
  const game = activeGames.get(from);
  if (!game) return null;
  const ans = text.trim().toLowerCase();

  const multiAnswerTypes = ["sports", "geo", "science", "history", "animal", "whoami"];
  const singleAnswerTypes = ["proverb", "emoji", "mathAdv", "fill", "memory"];

  if (multiAnswerTypes.includes(game.type)) {
    const answers = game.answers || [game.answer];
    return answers.some(a => ans === a.toLowerCase()) ? game : null;
  }
  if (singleAnswerTypes.includes(game.type)) {
    return ans === (game.answer || "").toLowerCase() ? game : null;
  }
  return null;
}

export function getActiveGame(from) { return activeGames.get(from); }
export function deleteGame(from) { activeGames.delete(from); }

export default animalCmd;
