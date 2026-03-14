// ╔══════════════════════════════════════════════════════╗
// ║        ⚡ WhatsApp Bot Pro v2.0 - index.js           ║
// ║   Built with Baileys + Gemini AI + Command Handler   ║
// ╚══════════════════════════════════════════════════════╝

import {
  makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  Browsers,
} from "@whiskeysockets/baileys";

import pino from "pino";
import chalk from "chalk";
import figlet from "figlet";
import NodeCache from "node-cache";
import qrcode from "qrcode-terminal";

import config from "./config.js";
import { loadCommands, getCommand } from "./functions/commandHandler.js";
import { extractMessageInfo, react, reply, antiBanDelay } from "./functions/helpers.js";
import { isBlacklisted, getUserData, updateUserData, addXP, addWin } from "./database/index.js";
import { antiSwearHandler } from "./commands/extra/antiswear.js";
import { checkNewGameAnswer, getActiveGame, deleteGame } from "./commands/extra/games2.js";
import { handleImpostorPrivateGuess } from "./commands/extra/impostor.js";

// ─── إعداد المتغيرات ──────────────────────────────

const logger = pino({ level: "silent" });
const msgRetryCache = new NodeCache();

// تتبع أوامر المستخدمين لـ Anti-Spam
const userCooldowns = new Map();

// ════════════════════════════════════════════════
//   🎨 شاشة البداية
// ════════════════════════════════════════════════

function showBanner() {
  console.clear();
  console.log("\n");
  console.log(
    chalk.bold.cyan(
      figlet.textSync("Bot Pro", { font: "Standard", horizontalLayout: "default" })
    )
  );
  console.log(chalk.bold.yellow("  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"));
  console.log(chalk.green("  ⚡ WhatsApp Bot Pro v2.0 | Baileys + Gemini AI"));
  console.log(chalk.gray("  ─────────────────────────────────────────────"));
  console.log(chalk.cyan("  👑 المطور: ") + chalk.white(`+${config.ownerNumber}`));
  console.log(chalk.cyan("  🔑 البادئة: ") + chalk.white(config.prefix));
  console.log(chalk.cyan("  🛡️ Anti-Ban: ") + chalk.green("مُفعّل"));
  console.log(chalk.bold.yellow("  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"));
  console.log("\n");
}

// ════════════════════════════════════════════════
//   🛡️ نظام Anti-Spam للمستخدمين
// ════════════════════════════════════════════════

function checkCooldown(userId) {
  const now = Date.now();
  const userHistory = userCooldowns.get(userId) || [];

  // احتفظ بالأوامر في آخر دقيقة فقط
  const recent = userHistory.filter((t) => now - t < 60000);
  recent.push(now);
  userCooldowns.set(userId, recent);

  return recent.length <= config.antiBan.maxCommandsPerMinute;
}

// ════════════════════════════════════════════════
//   🔌 دالة الاتصال الرئيسية
// ════════════════════════════════════════════════

async function connectBot() {
  showBanner();

  // تحميل الأوامر
  await loadCommands();

  // تحميل جلسة المصادقة
  const { state, saveCreds } = await useMultiFileAuthState(config.sessionName);
  const { version } = await fetchLatestBaileysVersion();

  console.log(chalk.cyan(`\n  📡 Baileys Version: ${version.join(".")}`));
  console.log(chalk.gray("  ⏳ جاري الاتصال...\n"));

  // إنشاء Socket الاتصال
  const sock = makeWASocket({
    version,
    logger,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    browser: Browsers.macOS("Desktop"),
    msgRetryCounterCache: msgRetryCache,
    generateHighQualityLinkPreview: false,
    syncFullHistory: false,
    markOnlineOnConnect: false, // Anti-Ban: لا نظهر كـ "Online" دائماً
    connectTimeoutMs: 60000,
    defaultQueryTimeoutMs: 0,
    keepAliveIntervalMs: 30000,
    emitOwnEvents: false,
    fireInitQueries: true,
    shouldSyncHistoryMessage: () => false,
  });

  // ════════════════════════════════════════════
  //   📡 أحداث الاتصال
  // ════════════════════════════════════════════

  sock.ev.on("connection.update", async ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      console.log(chalk.yellow("\n  📱 امسح الـ QR Code بواتساب:\n"));
      qrcode.generate(qr, { small: true });
      console.log(chalk.gray("\n  ⌛ في انتظار المسح...\n"));
    }

    if (connection === "close") {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;

      console.log(
        chalk.red(`\n  ❌ انقطع الاتصال! الكود: ${statusCode}`)
      );

      if (shouldReconnect) {
        console.log(chalk.yellow("  🔄 إعادة الاتصال خلال 5 ثوانٍ...\n"));
        setTimeout(connectBot, 5000);
      } else {
        console.log(chalk.red("  🚫 تم تسجيل الخروج! احذف مجلد الجلسة وأعد التشغيل.\n"));
      }
    }

    if (connection === "open") {
      const user = sock.user;
      console.log(chalk.bold.green("\n  ✅ تم الاتصال بنجاح!"));
      console.log(chalk.green(`  📱 الحساب: ${user.name || user.id.split(":")[0]}`));
      console.log(chalk.green(`  🆔 الرقم: ${user.id.split(":")[0]}`));
      console.log(chalk.bold.green("  ════════════════════════════════\n"));

      // إرسال رسالة للمطور عند البدء
      await sock.sendMessage(`${config.ownerNumber}@s.whatsapp.net`, {
        text:
          `╔══════════════════╗\n` +
          `║  ⚡ Bot Pro شغّال  ║\n` +
          `╚══════════════════╝\n\n` +
          `✅ تم تشغيل البوت بنجاح!\n` +
          `📅 ${new Date().toLocaleString("ar-EG")}\n` +
          `🔧 الإصدار: v2.0.0`,
      }).catch(() => {});
    }
  });

  // حفظ بيانات المصادقة
  sock.ev.on("creds.update", saveCreds);

  // ════════════════════════════════════════════
  //   📨 معالج الرسائل الرئيسي
  // ════════════════════════════════════════════

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;

    for (const msg of messages) {
      // تجاهل الرسائل القديمة وبث الحالة
      if (!msg.message) continue;
      if (msg.key.remoteJid === "status@broadcast") continue;
      if (msg.key.fromMe) continue;

      try {
        // 🕵️ معالجة تخمين الأمبوستر في الخاص
        const isPrivate = !msg.key.remoteJid.endsWith("@g.us");
        if (isPrivate) {
          const handled = await handleImpostorPrivateGuess(sock, msg);
          if (handled) continue;
        }

        await processMessage(sock, msg);
      } catch (err) {
        console.error(chalk.red(`  ❌ خطأ في معالجة الرسالة: ${err.message}`));
      }
    }
  });

  // ════════════════════════════════════════════
  //   👥 أحداث المجموعات
  // ════════════════════════════════════════════

  sock.ev.on("group-participants.update", async ({ id, participants, action }) => {
    try {
      const groupMeta = await sock.groupMetadata(id);
      const groupName = groupMeta.subject;

      if (action === "add") {
        for (const participant of participants) {
          const userName = participant.split("@")[0];
          await sock.sendMessage(id, {
            text:
              `🎉 *مرحباً بك في ${groupName}!*\n\n` +
              `👋 أهلاً @${userName}\n` +
              `📋 اكتب ${config.prefix}قائمة لعرض الأوامر\n\n` +
              `_نتمنى لك وقتاً ممتعاً! ⚡_`,
            mentions: [participant],
          });
        }
      }

      if (action === "remove") {
        for (const participant of participants) {
          await sock.sendMessage(id, {
            text: `👋 وداعاً @${participant.split("@")[0]}\nنتمنى أن نراك مجدداً!`,
            mentions: [participant],
          });
        }
      }
    } catch {}
  });

  return sock;
}

// ════════════════════════════════════════════════
//   ⚙️ دالة معالجة الرسائل
// ════════════════════════════════════════════════

async function processMessage(sock, msg) {
  const info = extractMessageInfo(msg, sock);
  const { from, sender, isCmd, command, isOwner, body } = info;

  // ─── تجاهل المحظورين ──────────────────────────
  if (isBlacklisted(sender)) return;

  // ─── فلتر الشتائم (يعمل على كل رسالة) ─────────
  try {
    const swearBlocked = await antiSwearHandler(sock, msg, info);
    if (swearBlocked) return;
  } catch {}

  // ─── لو مش أمر: فحص إجابات الألعاب فقط ────────
  if (!isCmd) {
    if (info.isGroup && body) {
      try {
        const gameResult = checkNewGameAnswer(from, body, sender);
        if (gameResult) {
          clearTimeout(gameResult.timeout);
          deleteGame(from);
          const xpData = addXP(sender, 10);
          addWin(sender);
          await react(sock, msg, "🎉");
          await sock.sendMessage(from, {
            text: `🎉 *إجابة صحيحة!*\n👤 @${sender.split("@")[0]}\n⭐ +10 XP | ${xpData.xp} إجمالي | Lv.${xpData.level}`,
            mentions: [sender],
          });
        }
      } catch {}
    }
    return; // مش أمر - لا تكمل
  }

  // ─── من هنا فصاعداً: أوامر فقط ─────────────────

  // تحديث بيانات المستخدم
  try {
    const userData = getUserData(sender);
    updateUserData(sender, {
      ...userData,
      lastSeen: new Date().toISOString(),
      commandsUsed: (userData.commandsUsed || 0) + 1,
    });
  } catch {}

  // Anti-Spam
  if (!isOwner && !checkCooldown(sender)) {
    return react(sock, msg, "⏳");
  }

  // البحث عن الأمر
  const cmd = getCommand(command);
  if (!cmd) {
    // تجاهل بصمت - مفيش ❓ مزعجة
    return;
  }

  // فحص الصلاحيات
  if (cmd.ownerOnly && !isOwner)
    return reply(sock, from, "⛔ هذا الأمر للمطور فقط!", msg);
  if (cmd.groupOnly && !info.isGroup)
    return reply(sock, from, "⛔ هذا الأمر يعمل في المجموعات فقط!", msg);
  if (cmd.adminOnly && info.isGroup && !isOwner) {
    const { isAdmin: checkAdmin } = await import("./functions/helpers.js");
    const senderIsAdmin = await checkAdmin(sock, from, sender);
    if (!senderIsAdmin)
      return reply(sock, from, "⛔ هذا الأمر للأدمن فقط!", msg);
  }

  // ⚡ Auto-React قبل تنفيذ
  try { await react(sock, msg, config.reactionEmoji); } catch {}

  // Anti-Ban delay
  await antiBanDelay();

  // لوج
  console.log(
    chalk.gray(`  [${new Date().toLocaleTimeString()}] `) +
    chalk.cyan(`▸ ${command}`) +
    chalk.gray(` | ${sender.split("@")[0]}`) +
    (info.isGroup ? chalk.gray(" | group") : "")
  );

  // تنفيذ الأمر مع معالجة الأخطاء
  try {
    await cmd.execute(info);
  } catch (err) {
    console.error(chalk.red(`  ❌ خطأ في ${command}: ${err.message}`));
    try {
      await reply(sock, from, `❌ حدث خطأ أثناء تنفيذ الأمر.\n\`${err.message}\``, msg);
    } catch {}
  }
}

// ════════════════════════════════════════════════
//   🚀 تشغيل البوت
// ════════════════════════════════════════════════

connectBot().catch((err) => {
  console.error(chalk.red(`\n  💥 خطأ فادح: ${err.message}\n`));
  process.exit(1);
});

// معالجة الأخطاء غير المتوقعة
process.on("uncaughtException", (err) => {
  console.error(chalk.red(`  ⚠️ Uncaught Exception: ${err.message}`));
});

process.on("unhandledRejection", (err) => {
  console.error(chalk.red(`  ⚠️ Unhandled Rejection: ${err?.message || err}`));
});

process.on("SIGINT", () => {
  console.log(chalk.yellow("\n  👋 إيقاف البوت... إلى اللقاء!\n"));
  process.exit(0);
});
