// ═══════════════════════════════════════════════════
//        ⚙️  الأوامر العامة والمعلومات
// ═══════════════════════════════════════════════════

import { reply, react, formatUptime } from "../../functions/helpers.js";
import { getAllCommands, getCategoryCommands } from "../../functions/commandHandler.js";
import config from "../../config.js";
import os from "os";

const startTime = Date.now();

// ─── قائمة الأوامر ────────────────────────────────
export const menuCmd = {
  name: "قائمة",
  aliases: ["menu", "help", "مساعدة", "هلب"],
  category: "general",
  description: "عرض قائمة الأوامر الكاملة",

  async execute({ sock, from, msg, args }) {
    await react(sock, msg, "📋");

    const category = args[0]?.toLowerCase();
    const categoryMap = {
      "ادارة": "admin", "admin": "admin",
      "العاب": "games", "games": "games",
      "ذكاء": "ai", "ai": "ai",
      "دين": "religion", "religion": "religion",
      "ادوات": "tools", "tools": "tools",
    };

    if (category && categoryMap[category]) {
      const cmds = getCategoryCommands(categoryMap[category]);
      const list = cmds.map(c => `▸ *${config.prefix}${c.name}* - ${c.description}`).join("\n");
      return reply(sock, from,
        `📋 *أوامر ${category}:*\n\n${list}`, msg);
    }

    const totalCmds = getAllCommands().size;
    await reply(sock, from,
      `╔════════════════════╗\n` +
      `║   ⚡ *${config.botName}* ⚡   ║\n` +
      `╚════════════════════╝\n\n` +
      `📌 *البادئة:* \`${config.prefix}\`\n` +
      `🔢 *إجمالي الأوامر:* ${totalCmds}\n\n` +
      `━━━━━━━━━━━━━━━━━━━━\n\n` +
      `👑 *[إدارة]*\n` +
      `   ${config.prefix}قائمة ادارة\n\n` +
      `🎮 *[الألعاب]*\n` +
      `   ${config.prefix}قائمة العاب\n\n` +
      `🤖 *[الذكاء الاصطناعي]*\n` +
      `   ${config.prefix}قائمة ذكاء\n\n` +
      `☪️ *[الدينية]*\n` +
      `   ${config.prefix}قائمة دين\n\n` +
      `🛠️ *[الأدوات]*\n` +
      `   ${config.prefix}قائمة ادوات\n\n` +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      `💡 _مثال: ${config.prefix}قائمة العاب_\n` +
      `🌟 _Bot Pro v2.0 by المطور_`
    );
  },
};

// ─── معلومات البوت ────────────────────────────────
export const infoCmd = {
  name: "معلومات",
  aliases: ["info", "about", "بوت"],
  category: "general",
  description: "معلومات عن البوت",

  async execute({ sock, from, msg }) {
    await react(sock, msg, "ℹ️");
    const uptime = Math.floor((Date.now() - startTime) / 1000);
    const memUsed = Math.round(process.memoryUsage().heapUsed / 1024 / 1024);

    await reply(sock, from,
      `╔════════════════════╗\n` +
      `║  ⚡ *معلومات البوت*  ║\n` +
      `╚════════════════════╝\n\n` +
      `🤖 *الاسم:* ${config.botName}\n` +
      `📦 *الإصدار:* v2.0.0\n` +
      `🔧 *المكتبة:* @whiskeysockets/baileys\n` +
      `🧠 *الذكاء:* Gemini 1.5 Flash\n` +
      `👑 *المطور:* +${config.ownerNumber}\n\n` +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      `⚡ *وقت التشغيل:* ${formatUptime(uptime)}\n` +
      `💾 *الذاكرة:* ${memUsed} MB\n` +
      `🖥️ *النظام:* ${os.platform()} ${os.arch()}\n` +
      `📟 *Node.js:* ${process.version}`, msg);
  },
};

// ─── ping ─────────────────────────────────────────
export const pingCmd = {
  name: "ping",
  aliases: ["بينج", "سرعة"],
  category: "general",
  description: "فحص سرعة استجابة البوت",

  async execute({ sock, from, msg }) {
    const start = Date.now();
    const sent = await reply(sock, from, "🏓 جاري القياس...", msg);
    const ping = Date.now() - start;

    await react(sock, msg, "⚡");
    await sock.sendMessage(from, {
      text:
        `🏓 *Pong!*\n\n` +
        `⚡ سرعة الاستجابة: *${ping}ms*\n` +
        `📶 الحالة: ${ping < 200 ? "🟢 ممتاز" : ping < 500 ? "🟡 جيد" : "🔴 بطيء"}`,
    }, { quoted: msg });
  },
};

// ─── الوقت الحالي ─────────────────────────────────
export const timeCmd = {
  name: "وقت",
  aliases: ["time", "تاريخ", "date"],
  category: "general",
  description: "عرض الوقت والتاريخ الحالي",

  async execute({ sock, from, msg }) {
    await react(sock, msg, "🕐");
    const now = new Date();
    const days = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    const months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
      "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

    await reply(sock, from,
      `🕐 *الوقت والتاريخ*\n\n` +
      `📅 ${days[now.getDay()]} ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}\n` +
      `⏰ ${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}\n` +
      `🌍 التوقيت: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`, msg);
  },
};

// ─── أمر الجيث للمالك فقط ───────────────────────
export const broadcastCmd = {
  name: "اذاعة",
  aliases: ["broadcast", "bc"],
  category: "general",
  description: "إذاعة رسالة لجميع المحادثات (المطور فقط)",
  ownerOnly: true,

  async execute({ sock, from, msg, text, isOwner }) {
    if (!isOwner) return reply(sock, from, "⛔ هذا الأمر للمطور فقط!", msg);
    if (!text) return reply(sock, from, "❗ أدخل الرسالة!", msg);

    await react(sock, msg, "📢");
    const chats = await sock.groupFetchAllParticipating();
    let count = 0;
    for (const chat of Object.keys(chats)) {
      try {
        await sock.sendMessage(chat, {
          text: `📢 *إذاعة من المطور:*\n\n${text}`,
        });
        count++;
      } catch {}
    }
    await reply(sock, from, `✅ تم إرسال الإذاعة لـ ${count} مجموعة!`, msg);
  },
};

// ─── إعادة تشغيل (للمالك) ────────────────────────
export const restartCmd = {
  name: "اعادة",
  aliases: ["restart"],
  category: "general",
  description: "إعادة تشغيل البوت (المطور فقط)",
  ownerOnly: true,

  async execute({ sock, from, msg, isOwner }) {
    if (!isOwner) return reply(sock, from, "⛔ هذا الأمر للمطور فقط!", msg);
    await react(sock, msg, "🔄");
    await reply(sock, from, "🔄 جاري إعادة التشغيل...", msg);
    setTimeout(() => process.exit(0), 2000);
  },
};

export default menuCmd;
