// ═══════════════════════════════════════════════════
//        🕵️ لعبة الأمبوستر الكاملة
//   .امبوستر لبدء التسجيل | ,انا للانضمام
//   .كشف لإرسال الأدوار | .مين للتصويت
// ═══════════════════════════════════════════════════

import { reply, react, randomItem, sleep } from "../../functions/helpers.js";
import { addXP, addWin, addLoss } from "../../database/index.js";

// ─── تخزين الألعاب الجارية ─────────────────────────
// chatId -> gameData
const impostorGames = new Map();

// ─── قوائم الحيوانات والكلمات ──────────────────────
const ANIMALS = [
  { name: "🦁 أسد",       key: "أسد"       },
  { name: "🐘 فيل",       key: "فيل"       },
  { name: "🦊 ثعلب",      key: "ثعلب"      },
  { name: "🐬 دولفين",    key: "دولفين"    },
  { name: "🦅 نسر",       key: "نسر"       },
  { name: "🐆 فهد",       key: "فهد"       },
  { name: "🦓 زرافة",     key: "زرافة"     },
  { name: "🐊 تمساح",     key: "تمساح"     },
  { name: "🦈 قرش",       key: "قرش"       },
  { name: "🐺 ذئب",       key: "ذئب"       },
];

// مراحل اللعبة
const PHASE = {
  WAITING:  "waiting",   // تسجيل اللاعبين
  PLAYING:  "playing",   // اللعبة جارية - التصويت
  GUESSING: "guessing",  // الأمبوستر يخمن الحيوان
  DONE:     "done",
};

// ─── دالة إنشاء لعبة جديدة ─────────────────────────
function createGame(groupId, hostId) {
  return {
    groupId,
    hostId,
    phase: PHASE.WAITING,
    players: new Map(),   // jid -> { name, isImpostor, voted }
    impostorId: null,
    animal: null,
    votes: new Map(),     // voter jid -> accused jid
    timeout: null,
    startedAt: null,
  };
}

// ─── دالة حذف اللعبة ──────────────────────────────
function clearGame(chatId) {
  const g = impostorGames.get(chatId);
  if (g?.timeout) clearTimeout(g.timeout);
  impostorGames.delete(chatId);
}

// ══════════════════════════════════════════════════
//   1️⃣  .امبوستر  ←  فتح التسجيل
// ══════════════════════════════════════════════════
export const impostorStartCmd = {
  name: "امبوستر",
  aliases: ["impostor", "among", "امبوسترر"],
  category: "games",
  description: "ابدأ لعبة الأمبوستر! اكتب ,انا للانضمام",
  groupOnly: true,

  async execute({ sock, from, msg, sender }) {
    // منع تكرار لعبة
    if (impostorGames.has(from)) {
      const g = impostorGames.get(from);
      if (g.phase === PHASE.WAITING) {
        return reply(sock, from,
          `⚠️ يوجد تسجيل مفتوح بالفعل!\n` +
          `👥 اللاعبون: ${g.players.size}\n` +
          `💡 اكتب *,انا* للانضمام\n` +
          `💡 اكتب *.كشف* لبدء اللعبة`, msg);
      }
      return reply(sock, from, "⚠️ هناك لعبة جارية بالفعل! انتظر انتهاءها.", msg);
    }

    const game = createGame(from, sender);
    // إضافة المنشئ تلقائياً
    const hostName = sender.split("@")[0];
    game.players.set(sender, { name: hostName, isImpostor: false, voted: false });
    impostorGames.set(from, game);

    await react(sock, msg, "🕵️");

    // تايم أوت لإغلاق التسجيل بعد 3 دقائق
    game.timeout = setTimeout(async () => {
      const g = impostorGames.get(from);
      if (g && g.phase === PHASE.WAITING) {
        clearGame(from);
        await sock.sendMessage(from, {
          text: `⏰ انتهى وقت التسجيل! لم تبدأ اللعبة.\nاكتب .امبوستر للبدء من جديد.`,
        });
      }
    }, 3 * 60 * 1000);

    await sock.sendMessage(from, {
      text:
        `╔══════════════════════╗\n` +
        `║   🕵️ *لعبة الأمبوستر!*   ║\n` +
        `╚══════════════════════╝\n\n` +
        `📋 *كيف تلعب؟*\n` +
        `• اكتب *,انا* للانضمام للعبة\n` +
        `• كل لاعب سيتلقى دوره في الخاص\n` +
        `• الأمبوستر لا يعرف الحيوان!\n` +
        `• بعد النقاش اكتب *.مين* للتصويت\n\n` +
        `👑 المنشئ: @${hostName}\n` +
        `👥 اللاعبون: 1 (أنت مسجّل)\n\n` +
        `⏰ التسجيل مفتوح 3 دقائق\n` +
        `✅ للبدء: *.كشف* (يتطلب 3+ لاعبين)`,
      mentions: [sender],
    });
  },
};

// ══════════════════════════════════════════════════
//   2️⃣  ,انا  ←  تسجيل لاعب
// ══════════════════════════════════════════════════
export const impostorJoinCmd = {
  name: ",انا",
  aliases: [",ana", ",join"],
  category: "games",
  description: "انضم لتسجيل لعبة الأمبوستر",
  groupOnly: true,

  async execute({ sock, from, msg, sender }) {
    const game = impostorGames.get(from);

    if (!game)
      return reply(sock, from, "❌ لا توجد لعبة مفتوحة!\nاكتب *.امبوستر* لبدء واحدة.", msg);
    if (game.phase !== PHASE.WAITING)
      return reply(sock, from, "⛔ التسجيل مغلق، اللعبة بدأت بالفعل!", msg);
    if (game.players.has(sender))
      return reply(sock, from, "⚠️ أنت مسجّل بالفعل! 😄", msg);

    const playerName = sender.split("@")[0];
    game.players.set(sender, { name: playerName, isImpostor: false, voted: false });

    await react(sock, msg, "✅");

    const playerList = [...game.players.keys()]
      .map((id, i) => `${i + 1}. @${id.split("@")[0]}`)
      .join("\n");

    await sock.sendMessage(from, {
      text:
        `✅ *@${playerName} انضم للعبة!*\n\n` +
        `👥 اللاعبون (${game.players.size}):\n${playerList}\n\n` +
        `💡 اكتب *,انا* للانضمام\n` +
        `🚀 اكتب *.كشف* لبدء اللعبة`,
      mentions: [...game.players.keys()],
    });
  },
};

// ══════════════════════════════════════════════════
//   3️⃣  .كشف  ←  بدء اللعبة وإرسال الأدوار
// ══════════════════════════════════════════════════
export const impostorRevealCmd = {
  name: "كشف",
  aliases: ["reveal", "ابدأ", "start"],
  category: "games",
  description: "ابدأ لعبة الأمبوستر وأرسل الأدوار",
  groupOnly: true,

  async execute({ sock, from, msg, sender }) {
    const game = impostorGames.get(from);

    if (!game)
      return reply(sock, from, "❌ لا توجد لعبة! اكتب *.امبوستر* أولاً.", msg);
    if (game.phase !== PHASE.WAITING)
      return reply(sock, from, "⚠️ اللعبة بدأت بالفعل!", msg);
    if (game.players.size < 3)
      return reply(sock, from,
        `⛔ تحتاج على الأقل *3 لاعبين* للبدء!\n` +
        `👥 الحاليون: ${game.players.size}`, msg);

    await react(sock, msg, "🎭");

    // اختيار حيوان عشوائي
    game.animal = randomItem(ANIMALS);

    // اختيار أمبوستر عشوائي
    const playerIds = [...game.players.keys()];
    game.impostorId = randomItem(playerIds);
    game.players.get(game.impostorId).isImpostor = true;

    game.phase = PHASE.PLAYING;
    game.startedAt = Date.now();

    // إلغاء تايم أوت التسجيل
    if (game.timeout) { clearTimeout(game.timeout); game.timeout = null; }

    // إعلان البدء في المجموعة
    await sock.sendMessage(from, {
      text:
        `🎭 *اللعبة بدأت!*\n\n` +
        `👥 اللاعبون:\n` +
        [...game.players.keys()].map((id, i) => `${i + 1}. @${id.split("@")[0]}`).join("\n") +
        `\n\n📨 *تحقق من رسائلك الخاصة!*\n` +
        `🗣️ ناقشوا بينكم من الأمبوستر\n` +
        `🗳️ اكتب *.مين* للتصويت`, 
      mentions: playerIds,
    });

    // تأخير قبل الإرسال الخاص
    await sleep(1500);

    // إرسال الأدوار في الخاص
    let sentCount = 0;
    for (const [playerId, playerData] of game.players) {
      const personalJid = playerId.includes("@s.whatsapp.net")
        ? playerId
        : playerId.replace("@g.us", "@s.whatsapp.net");

      try {
        if (playerData.isImpostor) {
          // رسالة الأمبوستر
          await sock.sendMessage(personalJid, {
            text:
              `╔══════════════════╗\n` +
              `║  🔴 *أنت الأمبوستر!*  ║\n` +
              `╚══════════════════╝\n\n` +
              `🕵️ دورك هو إقناع الآخرين أنك لست الأمبوستر!\n\n` +
              `⚠️ *لا تعرف الحيوان الذي لديهم*\n` +
              `🎯 حاول معرفته من النقاش\n\n` +
              `💡 في المجموعة: اكتب *.مين* للتصويت عندما تريد\n` +
              `🎲 إذا اكتُشفت، ستحاول تخمين الحيوان!`,
          });
          sentCount++;
        } else {
          // رسالة اللاعب العادي
          await sock.sendMessage(personalJid, {
            text:
              `╔══════════════════╗\n` +
              `║  🟢 *أنت بريء!*       ║\n` +
              `╚══════════════════╝\n\n` +
              `🐾 الحيوان السري هو:\n` +
              `*${game.animal.name}*\n\n` +
              `📢 ناقش مع الآخرين بدون ذكر الاسم مباشرة!\n` +
              `🎯 اكشف الأمبوستر دون أن يعرف الحيوان\n\n` +
              `🗳️ في المجموعة: اكتب *.مين* للتصويت`,
          });
          sentCount++;
        }
        await sleep(800); // تأخير بين الرسائل
      } catch (err) {
        // إذا فشل الإرسال الخاص (الخاص مغلق)
        await sock.sendMessage(from, {
          text: `⚠️ لم أتمكن من إرسال دور @${playerId.split("@")[0]} في الخاص!\nيجب فتح الرسائل الخاصة مع البوت.`,
          mentions: [playerId],
        });
      }
    }

    // تايم أوت للعبة (5 دقائق)
    game.timeout = setTimeout(async () => {
      const g = impostorGames.get(from);
      if (g && g.phase === PHASE.PLAYING) {
        await sock.sendMessage(from, {
          text:
            `⏰ *انتهى وقت اللعبة!*\n\n` +
            `🕵️ الأمبوستر كان: @${g.impostorId.split("@")[0]}\n` +
            `🐾 الحيوان كان: ${g.animal.name}`,
          mentions: [g.impostorId],
        });
        clearGame(from);
      }
    }, 5 * 60 * 1000);
  },
};

// ══════════════════════════════════════════════════
//   4️⃣  .مين  ←  التصويت على الأمبوستر
// ══════════════════════════════════════════════════
export const impostorVoteCmd = {
  name: "مين",
  aliases: ["vote", "تصويت", "اتهام"],
  category: "games",
  description: "التصويت على من تعتقد أنه الأمبوستر",
  usage: ".مين @mention",
  groupOnly: true,

  async execute({ sock, from, msg, sender, mentionedJid }) {
    const game = impostorGames.get(from);

    if (!game || game.phase !== PHASE.PLAYING)
      return reply(sock, from, "❌ لا توجد لعبة جارية!", msg);
    if (!game.players.has(sender))
      return reply(sock, from, "⛔ أنت لست ضمن اللاعبين!", msg);

    // عرض الأصوات الحالية إذا لم يُذكر أحد
    if (!mentionedJid.length || !game.players.has(mentionedJid[0])) {
      const voteCount = new Map();
      for (const [, accused] of game.votes) {
        voteCount.set(accused, (voteCount.get(accused) || 0) + 1);
      }
      const voteList = [...game.players.keys()].map(id => {
        const votes = voteCount.get(id) || 0;
        const bar = "⬜".repeat(votes) || "—";
        return `@${id.split("@")[0]}: ${bar} (${votes})`;
      }).join("\n");

      return reply(sock, from,
        `🗳️ *التصويت الحالي*\n\n${voteList}\n\n` +
        `💡 للتصويت: *.مين @اسم*\n` +
        `👥 صوّت: ${game.votes.size}/${game.players.size}`, msg);
    }

    const accused = mentionedJid[0];
    if (accused === sender)
      return reply(sock, from, "😅 لا يمكنك التصويت على نفسك!", msg);
    if (!game.players.has(accused))
      return reply(sock, from, "❌ هذا الشخص ليس من اللاعبين!", msg);

    // تسجيل الصوت
    game.votes.set(sender, accused);
    await react(sock, msg, "🗳️");

    // حساب الأصوات الحالية
    const voteCount = new Map();
    for (const [, acc] of game.votes) {
      voteCount.set(acc, (voteCount.get(acc) || 0) + 1);
    }
    const voteList = [...game.players.keys()].map(id => {
      const v = voteCount.get(id) || 0;
      return `${v > 0 ? "🔴" : "⚪"} @${id.split("@")[0]}: ${v} صوت`;
    }).join("\n");

    await sock.sendMessage(from, {
      text:
        `🗳️ *@${sender.split("@")[0]} صوّت على @${accused.split("@")[0]}*\n\n` +
        `📊 الأصوات الحالية:\n${voteList}\n\n` +
        `📌 ${game.votes.size}/${game.players.size} صوّتوا`,
      mentions: [...game.players.keys()],
    });

    // إذا صوّت الجميع → حساب النتيجة
    if (game.votes.size >= game.players.size) {
      await resolveVotes(sock, from, game);
    }
  },
};

// ══════════════════════════════════════════════════
//   5️⃣  حساب نتيجة التصويت
// ══════════════════════════════════════════════════
async function resolveVotes(sock, from, game) {
  game.phase = PHASE.GUESSING;
  if (game.timeout) { clearTimeout(game.timeout); game.timeout = null; }

  // من حصل على أعلى الأصوات؟
  const voteCount = new Map();
  for (const [, accused] of game.votes) {
    voteCount.set(accused, (voteCount.get(accused) || 0) + 1);
  }
  const sorted = [...voteCount.entries()].sort((a, b) => b[1] - a[1]);
  const [topVoted, topVotes] = sorted[0];
  const isCorrect = topVoted === game.impostorId;

  await sleep(1000);

  if (isCorrect) {
    // اكتشفوا الأمبوستر ✅
    await sock.sendMessage(from, {
      text:
        `🎉 *الأغلبية صوّتت بشكل صحيح!*\n\n` +
        `🕵️ الأمبوستر كان: *@${game.impostorId.split("@")[0]}*\n\n` +
        `🎲 *لكن الأمبوستر يحصل على فرصة أخيرة!*\n` +
        `إذا خمّن الحيوان الصحيح ينجو ويحصل على *10 نقاط* 🏆\n` +
        `إذا أخطأ يخسر *5 نقاط* 💀\n\n` +
        `📨 يُرجى انتظار إجابة *@${game.impostorId.split("@")[0]}* في الخاص...`,
      mentions: [game.impostorId],
    });

    // إرسال تحدي التخمين للأمبوستر في الخاص
    await sendGuessingChallenge(sock, from, game);

  } else {
    // الأمبوستر نجا 🔴
    const impostorData = addXP(game.impostorId, 10);
    addWin(game.impostorId);
    // خسارة للباقين
    for (const pid of game.players.keys()) {
      if (pid !== game.impostorId) addLoss(pid);
    }

    await sock.sendMessage(from, {
      text:
        `🔴 *الأمبوستر نجا!*\n\n` +
        `🕵️ الأمبوستر الحقيقي كان: *@${game.impostorId.split("@")[0]}*\n` +
        `🐾 الحيوان السري كان: *${game.animal.name}*\n\n` +
        `⭐ الأمبوستر حصل على *+10 XP*!\n` +
        `📊 إجمالي: ${impostorData.xp} XP | Lv.${impostorData.level}`,
      mentions: [...game.players.keys()],
    });
    clearGame(from);
  }
}

// ══════════════════════════════════════════════════
//   6️⃣  إرسال تحدي تخمين الحيوان للأمبوستر
// ══════════════════════════════════════════════════
async function sendGuessingChallenge(sock, from, game) {
  // اختر 5 حيوانات خاطئة + الصحيح = 6 خيارات
  const wrongAnimals = ANIMALS.filter(a => a.key !== game.animal.key);
  const shuffled = [...wrongAnimals].sort(() => Math.random() - 0.5).slice(0, 5);
  const choices = [...shuffled, game.animal].sort(() => Math.random() - 0.5);

  game.guessingChoices = choices;
  game.guessingTimeout = setTimeout(async () => {
    const g = impostorGames.get(from);
    if (g && g.phase === PHASE.GUESSING) {
      // انتهى الوقت = خسارة الأمبوستر
      const lossData = addXP(game.impostorId, -5);
      addLoss(game.impostorId);
      await sock.sendMessage(from, {
        text:
          `⏰ *انتهى وقت التخمين!*\n\n` +
          `❌ الأمبوستر لم يجب في الوقت المحدد\n` +
          `🐾 الحيوان الصحيح كان: *${game.animal.name}*\n` +
          `💀 @${game.impostorId.split("@")[0]}: -5 XP | ${Math.max(0, lossData.xp)} إجمالي`,
        mentions: [game.impostorId],
      });
      clearGame(from);
    }
  }, 60 * 1000);

  const personalJid = game.impostorId.includes("@s.whatsapp.net")
    ? game.impostorId
    : game.impostorId.replace("@g.us", "@s.whatsapp.net");

  const choiceText = choices.map((a, i) =>
    `${["1️⃣","2️⃣","3️⃣","4️⃣","5️⃣","6️⃣"][i]} ${a.name}`
  ).join("\n");

  try {
    await sock.sendMessage(personalJid, {
      text:
        `╔══════════════════╗\n` +
        `║  🎲 *فرصتك الأخيرة!*  ║\n` +
        `╚══════════════════╝\n\n` +
        `🔍 اكتُشفت! لكن يمكنك النجاة إذا خمّنت الحيوان الصحيح.\n\n` +
        `🐾 *ما هو الحيوان السري؟*\n\n` +
        `${choiceText}\n\n` +
        `📩 أرسل اسم الحيوان في الخاص هنا!\n` +
        `⏰ عندك *60 ثانية* فقط!\n\n` +
        `✅ صح → +10 XP 🏆\n` +
        `❌ غلط → -5 XP 💀`,
    });

    await sock.sendMessage(from, {
      text:
        `📨 تم إرسال التحدي لـ *@${game.impostorId.split("@")[0]}* في الخاص!\n` +
        `⏰ انتظروا 60 ثانية...`,
      mentions: [game.impostorId],
    });
  } catch {
    await sock.sendMessage(from, {
      text: `⚠️ لم أتمكن من إرسال التحدي لـ @${game.impostorId.split("@")[0]}\nالرسائل الخاصة مغلقة!\n\n` +
        `🐾 الحيوان كان: *${game.animal.name}*`,
      mentions: [game.impostorId],
    });
    clearGame(from);
  }
}

// ══════════════════════════════════════════════════
//   7️⃣  معالج الرد في الخاص (تخمين الأمبوستر)
//   يُستدعى من index.js على الرسائل الخاصة
// ══════════════════════════════════════════════════
export async function handleImpostorPrivateGuess(sock, msg) {
  const sender = msg.key.remoteJid;
  const body = (
    msg.message?.conversation ||
    msg.message?.extendedTextMessage?.text || ""
  ).trim();

  if (!body) return false;

  // ابحث عن لعبة يكون فيها هذا المستخدم هو الأمبوستر وفي مرحلة التخمين
  for (const [groupId, game] of impostorGames) {
    if (
      game.phase === PHASE.GUESSING &&
      game.impostorId &&
      (game.impostorId === sender ||
       game.impostorId.replace("@s.whatsapp.net","@c.us") === sender ||
       game.impostorId.split("@")[0] === sender.split("@")[0])
    ) {
      // فحص الإجابة
      const answer = body.toLowerCase().trim();
      const isCorrect = answer === game.animal.key.toLowerCase() ||
        answer === game.animal.name.replace(/^[^\s]+ /, "").toLowerCase();

      if (game.guessingTimeout) { clearTimeout(game.guessingTimeout); game.guessingTimeout = null; }

      if (isCorrect) {
        // أجاب صح ✅ → +10 نقاط
        const xpData = addXP(game.impostorId, 10);
        addWin(game.impostorId);

        await sock.sendMessage(sender, {
          text: `🎉 *إجابة صحيحة!*\n🐾 ${game.animal.name}\n⭐ +10 XP!`,
        });

        await sock.sendMessage(groupId, {
          text:
            `🔥 *الأمبوستر خمّن الحيوان الصحيح!*\n\n` +
            `🕵️ @${game.impostorId.split("@")[0]} خمّن: *${game.animal.name}* ✅\n\n` +
            `🏆 *الأمبوستر يفوز!*\n` +
            `⭐ +10 XP | ${xpData.xp} إجمالي | Lv.${xpData.level}\n\n` +
            `💀 الفريق البريء خسر هذه الجولة!`,
          mentions: [...game.players.keys()],
        });
      } else {
        // أجاب غلط ❌ → -5 نقاط
        const xpData = addXP(game.impostorId, -5);
        addLoss(game.impostorId);
        // نقاط للفريق البريء
        for (const pid of game.players.keys()) {
          if (pid !== game.impostorId) addXP(pid, 5);
        }

        await sock.sendMessage(sender, {
          text: `❌ *إجابة خاطئة!*\n🐾 الحيوان الصحيح كان: ${game.animal.name}\n💀 -5 XP`,
        });

        await sock.sendMessage(groupId, {
          text:
            `❌ *الأمبوستر أجاب خطأ!*\n\n` +
            `🕵️ @${game.impostorId.split("@")[0]} قال: *${body}*\n` +
            `🐾 الإجابة الصحيحة كانت: *${game.animal.name}*\n\n` +
            `🎉 *الفريق البريء يفوز!*\n` +
            `⭐ كل لاعع بريء حصل على +5 XP!\n` +
            `💀 الأمبوستر: -5 XP | ${Math.max(0, xpData.xp)} إجمالي`,
          mentions: [...game.players.keys()],
        });
      }

      clearGame(groupId);
      return true;
    }
  }
  return false;
}

// ══════════════════════════════════════════════════
//   8️⃣  .إلغاء  ←  إلغاء اللعبة
// ══════════════════════════════════════════════════
export const impostorCancelCmd = {
  name: "إلغاء",
  aliases: ["cancel", "stop", "وقف"],
  category: "games",
  description: "إلغاء لعبة الأمبوستر الجارية",
  groupOnly: true,

  async execute({ sock, from, msg, sender, isOwner }) {
    const game = impostorGames.get(from);
    if (!game) return reply(sock, from, "❌ لا توجد لعبة جارية!", msg);
    if (game.hostId !== sender && !isOwner)
      return reply(sock, from, "⛔ فقط منشئ اللعبة أو المطور يمكنه الإلغاء!", msg);

    clearGame(from);
    await react(sock, msg, "🚫");
    await reply(sock, from, "🚫 *تم إلغاء لعبة الأمبوستر!*\nاكتب .امبوستر لبدء لعبة جديدة.");
  },
};

// ══════════════════════════════════════════════════
//   9️⃣  .امبوسترمساعدة  ←  شرح اللعبة
// ══════════════════════════════════════════════════
export const impostorHelpCmd = {
  name: "امبوسترمساعدة",
  aliases: ["impostorhelp", "شرحامبوستر"],
  category: "games",
  description: "شرح تفصيلي للعبة الأمبوستر",

  async execute({ sock, from, msg }) {
    await react(sock, msg, "📖");
    await reply(sock, from,
      `╔══════════════════════╗\n` +
      `║  🕵️ *شرح لعبة الأمبوستر*  ║\n` +
      `╚══════════════════════╝\n\n` +
      `*المرحلة 1 - التسجيل:*\n` +
      `• اكتب *.امبوستر* لفتح التسجيل\n` +
      `• كل من يريد اللعب يكتب *,انا*\n` +
      `• يتطلب 3 لاعبين على الأقل\n\n` +
      `*المرحلة 2 - توزيع الأدوار:*\n` +
      `• اكتب *.كشف* لبدء اللعبة\n` +
      `• كل لاعع يتلقى دوره في الخاص\n` +
      `• اللاعبون العاديون يعرفون الحيوان\n` +
      `• الأمبوستر لا يعرف الحيوان!\n\n` +
      `*المرحلة 3 - النقاش:*\n` +
      `• تحدثوا عن الحيوان بدون ذكر اسمه\n` +
      `• الأمبوستر يحاول معرفة الحيوان\n\n` +
      `*المرحلة 4 - التصويت:*\n` +
      `• اكتب *.مين @شخص* للتصويت\n` +
      `• من يحصل على أكثر الأصوات يُكشف\n\n` +
      `*المرحلة 5 - التحدي:*\n` +
      `• إذا اكتُشف: الأمبوستر يخمن من 6 حيوانات\n` +
      `• ✅ صح → +10 XP للأمبوستر\n` +
      `• ❌ غلط → -5 XP وفوز الفريق البريء (+5 لكل)\n\n` +
      `*للإلغاء:* .إلغاء`, msg);
  },
};

export default impostorStartCmd;
