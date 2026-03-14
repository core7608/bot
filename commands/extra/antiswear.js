// ═══════════════════════════════════════════════════
//        🚫 نظام حذف الشتائم والألفاظ النابية
//           Anti-Swear / Bad Words Filter
// ═══════════════════════════════════════════════════

import { reply, react, isAdmin } from "../../functions/helpers.js";
import { getGroupSettings, setGroupSetting, readDB, writeDB } from "../../database/index.js";
import config from "../../config.js";

// ─── قائمة الألفاظ المحظورة ───────────────────────
// (قائمة شاملة من الشتائم العربية الشائعة)
const DEFAULT_BAD_WORDS = [
  // شتائم مباشرة
  "كس", "كوس", "كوس", "طيز", "طياز", "بظر",
  "زب", "زبر", "زبي", "ايري", "ايرك", "ايره",
  "نيك", "نيكك", "انيك", "بنيك", "هنيك",
  "عرص", "عرصه", "اعرص", "متناك", "منيوك",
  "شرموط", "شرموطة", "عاهرة", "قحبة", "قحاب",
  "حيوان", "كلب", "ابن كلب", "ابن الكلب",
  "خنزير", "ابن خنزير", "حمار", "ابن حمار",
  "لعن", "يلعن", "العن", "ملعون", "لعنة",
  "جحش", "حقير", "وسخ", "قذر",
  "تبن", "يبن", "ابن المتناكة",
  // إنجليزية شائعة
  "fuck", "shit", "bitch", "asshole", "bastard",
  "damn", "crap", "whore", "slut", "dick", "cock",
  // بالأرقام (تحويل حروف لأرقام)
  "k0s", "n1k", "z3b",
];

// تحميل القائمة المخصصة من قاعدة البيانات
function getBadWords() {
  const db = readDB("badwords");
  return [...DEFAULT_BAD_WORDS, ...(db.custom || [])];
}

// فحص إذا كانت الرسالة تحتوي على شتيمة
function containsBadWord(text) {
  if (!text) return { found: false };
  const normalized = text
    .toLowerCase()
    .replace(/[\s\-_\.]/g, "")
    .replace(/0/g, "و")
    .replace(/1/g, "ا")
    .replace(/3/g, "ع");

  const badWords = getBadWords();
  for (const word of badWords) {
    const clean = word.toLowerCase().replace(/\s/g, "");
    if (normalized.includes(clean)) {
      return { found: true, word };
    }
  }
  return { found: false };
}

// ─── معالج الرسائل لحذف الشتائم (يُستدعى من index.js) ──
export async function antiSwearHandler(sock, msg, info) {
  const { from, sender, isGroup, isOwner, body } = info;
  if (!isGroup || isOwner) return false;

  const settings = getGroupSettings(from);
  if (!settings.antiswear) return false;

  const check = containsBadWord(body);
  if (!check.found) return false;

  // حذف الرسالة
  try {
    await sock.sendMessage(from, {
      delete: msg.key,
    });
  } catch {}

  // تحذير المستخدم
  const db = readDB("warnings");
  const key = `${from}_${sender}`;
  if (!db[key]) db[key] = { count: 0, lastWarn: null };
  db[key].count++;
  db[key].lastWarn = new Date().toISOString();
  writeDB("warnings", db);

  const warnCount = db[key].count;

  if (warnCount >= 3) {
    // طرد بعد 3 تحذيرات
    try {
      await sock.groupParticipantsUpdate(from, [sender], "remove");
      await sock.sendMessage(from, {
        text: `🚫 تم *طرد* @${sender.split("@")[0]} تلقائياً بسبب استخدام ألفاظ نابية (3 تحذيرات)!`,
        mentions: [sender],
      });
      db[key].count = 0;
      writeDB("warnings", db);
    } catch {
      await sock.sendMessage(from, {
        text: `⚠️ @${sender.split("@")[0]} تحذير نهائي! المرة القادمة ستُطرد.`,
        mentions: [sender],
      });
    }
  } else {
    await sock.sendMessage(from, {
      text:
        `⚠️ *تحذير!*\n\n` +
        `👤 @${sender.split("@")[0]}\n` +
        `🚫 تم حذف رسالتك لاحتوائها على ألفاظ نابية!\n` +
        `⚡ التحذير: ${warnCount}/3\n\n` +
        `${warnCount >= 2 ? "🔴 _تحذير أخير قبل الطرد!_" : "💡 _يُرجى الالتزام بآداب الحوار_"}`,
      mentions: [sender],
    });
  }

  return true;
}

// ─── أوامر التحكم في الفلتر ───────────────────────

export const antiswearOnCmd = {
  name: "فلترشتائم",
  aliases: ["antiswear", "حذفشتائم"],
  category: "admin",
  description: "تفعيل/إيقاف نظام حذف الشتائم",
  groupOnly: true,
  async execute({ sock, from, sender, msg, args, isOwner }) {
    if (!await isAdmin(sock, from, sender) && !isOwner)
      return reply(sock, from, "⛔ هذا الأمر للأدمن فقط!", msg);

    const mode = args[0];
    if (!mode || !["تشغيل", "إيقاف", "on", "off"].includes(mode.toLowerCase()))
      return reply(sock, from,
        `🚫 *فلتر الشتائم*\n\n` +
        `الحالة الحالية: ${getGroupSettings(from).antiswear ? "✅ مفعّل" : "❌ موقف"}\n\n` +
        `📌 لتفعيل: .فلترشتائم تشغيل\n` +
        `📌 لإيقاف: .فلترشتائم إيقاف`, msg);

    const enable = mode === "تشغيل" || mode === "on";
    setGroupSetting(from, "antiswear", enable);
    await react(sock, msg, enable ? "✅" : "❌");
    await reply(sock, from,
      enable
        ? `✅ *تم تفعيل فلتر الشتائم!*\n\n🚫 أي شتيمة ستُحذف تلقائياً\n⚠️ 3 تحذيرات = طرد من المجموعة`
        : `❌ *تم إيقاف فلتر الشتائم*\n\nيمكن تفعيله مجدداً بـ .فلترشتائم تشغيل`, msg);
  },
};

// ─── عرض التحذيرات ───────────────────────────────
export const warningsCmd = {
  name: "تحذيرات",
  aliases: ["warnings", "warn"],
  category: "admin",
  description: "عرض تحذيرات الأعضاء في المجموعة",
  groupOnly: true,
  async execute({ sock, from, sender, msg, mentionedJid, isOwner }) {
    if (!await isAdmin(sock, from, sender) && !isOwner)
      return reply(sock, from, "⛔ للأدمن فقط!", msg);

    await react(sock, msg, "⚠️");
    const db = readDB("warnings");
    const target = mentionedJid[0];

    if (target) {
      const key = `${from}_${target}`;
      const warns = db[key] || { count: 0 };
      return reply(sock, from,
        `⚠️ *تحذيرات @${target.split("@")[0]}*\n\n` +
        `🔢 عدد التحذيرات: ${warns.count}/3\n` +
        `📅 آخر تحذير: ${warns.lastWarn ? new Date(warns.lastWarn).toLocaleDateString("ar") : "لا يوجد"}`, msg);
    }

    // عرض كل تحذيرات المجموعة
    const groupWarns = Object.entries(db)
      .filter(([k]) => k.startsWith(from))
      .filter(([, v]) => v.count > 0)
      .map(([k, v]) => `@${k.split("_")[1]?.split("@")[0]} - ${v.count}/3`)
      .join("\n");

    await reply(sock, from,
      `⚠️ *تحذيرات المجموعة*\n\n` +
      (groupWarns || "✅ لا يوجد تحذيرات"), msg);
  },
};

// ─── مسح تحذيرات عضو ─────────────────────────────
export const clearWarnsCmd = {
  name: "مسحتحذيرات",
  aliases: ["clearwarns", "resetwarns"],
  category: "admin",
  description: "مسح تحذيرات عضو",
  groupOnly: true,
  async execute({ sock, from, sender, msg, mentionedJid, isOwner }) {
    if (!await isAdmin(sock, from, sender) && !isOwner)
      return reply(sock, from, "⛔ للأدمن فقط!", msg);

    const target = mentionedJid[0] || msg.message?.extendedTextMessage?.contextInfo?.participant;
    if (!target) return reply(sock, from, "❗ منشن العضو!", msg);

    const db = readDB("warnings");
    const key = `${from}_${target}`;
    delete db[key];
    writeDB("warnings", db);

    await react(sock, msg, "✅");
    await reply(sock, from, `✅ تم مسح تحذيرات @${target.split("@")[0]}`, msg);
  },
};

// ─── إضافة كلمة محظورة ───────────────────────────
export const addBadWordCmd = {
  name: "أضفكلمة",
  aliases: ["addbadword", "حظركلمة"],
  category: "admin",
  description: "إضافة كلمة للقائمة المحظورة",
  async execute({ sock, from, sender, msg, text, isOwner }) {
    if (!isOwner) return reply(sock, from, "⛔ للمطور فقط!", msg);
    if (!text) return reply(sock, from, "❗ أدخل الكلمة!", msg);
    const db = readDB("badwords");
    if (!db.custom) db.custom = [];
    if (db.custom.includes(text.toLowerCase()))
      return reply(sock, from, "⚠️ الكلمة موجودة بالفعل!", msg);
    db.custom.push(text.toLowerCase());
    writeDB("badwords", db);
    await react(sock, msg, "✅");
    await reply(sock, from, `✅ تم إضافة الكلمة المحظورة: \`${text}\``, msg);
  },
};

// ─── عرض الكلمات المحظورة ────────────────────────
export const listBadWordsCmd = {
  name: "كلماتمحظورة",
  aliases: ["badwords", "listbadwords"],
  category: "admin",
  description: "عرض الكلمات المحظورة المخصصة",
  async execute({ sock, from, msg, isOwner }) {
    if (!isOwner) return reply(sock, from, "⛔ للمطور فقط!", msg);
    const db = readDB("badwords");
    const custom = db.custom || [];
    await reply(sock, from,
      `🚫 *الكلمات المحظورة المخصصة*\n\n` +
      (custom.length ? custom.map((w, i) => `${i + 1}. ${w}`).join("\n") : "لا يوجد كلمات مخصصة") +
      `\n\n📊 الافتراضية: ${DEFAULT_BAD_WORDS.length} كلمة`, msg);
  },
};

export default antiswearOnCmd;
