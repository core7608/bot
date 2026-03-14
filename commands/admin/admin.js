// ═══════════════════════════════════════════════════
//        👑 أوامر الإدارة - kick, promote, demote...
// ═══════════════════════════════════════════════════

import { reply, react, isAdmin, isBotAdmin } from "../../functions/helpers.js";
import config from "../../config.js";

// ─── طرد عضو ──────────────────────────────────────
export const kickCmd = {
  name: "طرد",
  aliases: ["kick", "remove"],
  category: "admin",
  description: "طرد عضو من المجموعة",
  usage: ".طرد @mention أو رد على رسالته",
  adminOnly: true,
  groupOnly: true,

  async execute({ sock, from, sender, msg, mentionedJid, quotedMsg, isOwner }) {
    if (!await isBotAdmin(sock, from))
      return reply(sock, from, "❌ البوت ليس أدمن في هذه المجموعة!", msg);
    if (!await isAdmin(sock, from, sender) && !isOwner)
      return reply(sock, from, "⛔ هذا الأمر للأدمن فقط!", msg);

    let target = mentionedJid[0] || msg.message?.extendedTextMessage?.contextInfo?.participant;
    if (!target) return reply(sock, from, "❗ حدد العضو المراد طرده بالمنشن أو الرد!", msg);

    await react(sock, msg, "🚫");
    // تأكد من صيغة الـ JID الصحيحة
    if (!target.includes("@s.whatsapp.net")) {
      target = target.split("@")[0] + "@s.whatsapp.net";
    }
    await sock.groupParticipantsUpdate(from, [target], "remove");
    await reply(sock, from, `✅ تم طرد @${target.split("@")[0]} بنجاح!`, msg);
  },
};

// ─── رفع عضو لأدمن ───────────────────────────────
export const promoteCmd = {
  name: "رفع",
  aliases: ["promote", "admin"],
  category: "admin",
  description: "رفع عضو إلى أدمن",
  adminOnly: true,
  groupOnly: true,

  async execute({ sock, from, sender, msg, mentionedJid, isOwner }) {
    if (!await isBotAdmin(sock, from))
      return reply(sock, from, "❌ البوت ليس أدمن!", msg);
    if (!await isAdmin(sock, from, sender) && !isOwner)
      return reply(sock, from, "⛔ هذا الأمر للأدمن فقط!", msg);

    let target = mentionedJid[0] || msg.message?.extendedTextMessage?.contextInfo?.participant;
    if (!target) return reply(sock, from, "❗ حدد العضو بالمنشن!", msg);

    await react(sock, msg, "⬆️");
    if (!target.includes("@s.whatsapp.net")) target = target.split("@")[0] + "@s.whatsapp.net";
    await sock.groupParticipantsUpdate(from, [target], "promote");
    await reply(sock, from, `✅ تم رفع @${target.split("@")[0]} إلى أدمن! 🎖️`, msg);
  },
};

// ─── خفض أدمن لعضو ───────────────────────────────
export const demoteCmd = {
  name: "خفض",
  aliases: ["demote"],
  category: "admin",
  description: "خفض أدمن إلى عضو عادي",
  adminOnly: true,
  groupOnly: true,

  async execute({ sock, from, sender, msg, mentionedJid, isOwner }) {
    if (!await isBotAdmin(sock, from))
      return reply(sock, from, "❌ البوت ليس أدمن!", msg);
    if (!await isAdmin(sock, from, sender) && !isOwner)
      return reply(sock, from, "⛔ هذا الأمر للأدمن فقط!", msg);

    let target = mentionedJid[0] || msg.message?.extendedTextMessage?.contextInfo?.participant;
    if (!target) return reply(sock, from, "❗ حدد العضو بالمنشن!", msg);

    await react(sock, msg, "⬇️");
    if (!target.includes("@s.whatsapp.net")) target = target.split("@")[0] + "@s.whatsapp.net";
    await sock.groupParticipantsUpdate(from, [target], "demote");
    await reply(sock, from, `✅ تم خفض @${target.split("@")[0]} إلى عضو عادي.`, msg);
  },
};

// ─── قفل المجموعة ─────────────────────────────────
export const lockCmd = {
  name: "قفل",
  aliases: ["lock"],
  category: "admin",
  description: "قفل المجموعة (الكتابة للأدمن فقط)",
  adminOnly: true,
  groupOnly: true,

  async execute({ sock, from, sender, msg, isOwner }) {
    if (!await isBotAdmin(sock, from))
      return reply(sock, from, "❌ البوت ليس أدمن!", msg);
    if (!await isAdmin(sock, from, sender) && !isOwner)
      return reply(sock, from, "⛔ هذا الأمر للأدمن فقط!", msg);

    await react(sock, msg, "🔒");
    await sock.groupSettingUpdate(from, "announcement");
    await reply(sock, from, "🔒 *تم قفل المجموعة!*\nالكتابة متاحة للأدمن فقط الآن.");
  },
};

// ─── فتح المجموعة ─────────────────────────────────
export const unlockCmd = {
  name: "فتح",
  aliases: ["unlock"],
  category: "admin",
  description: "فتح المجموعة للجميع",
  adminOnly: true,
  groupOnly: true,

  async execute({ sock, from, sender, msg, isOwner }) {
    if (!await isBotAdmin(sock, from))
      return reply(sock, from, "❌ البوت ليس أدمن!", msg);
    if (!await isAdmin(sock, from, sender) && !isOwner)
      return reply(sock, from, "⛔ هذا الأمر للأدمن فقط!", msg);

    await react(sock, msg, "🔓");
    await sock.groupSettingUpdate(from, "not_announcement");
    await reply(sock, from, "🔓 *تم فتح المجموعة!*\nيمكن للجميع الكتابة الآن.");
  },
};

// ─── تغيير اسم المجموعة ───────────────────────────
export const renameCmd = {
  name: "اسم",
  aliases: ["rename", "setname"],
  category: "admin",
  description: "تغيير اسم المجموعة",
  adminOnly: true,
  groupOnly: true,

  async execute({ sock, from, sender, msg, text, isOwner }) {
    if (!await isBotAdmin(sock, from))
      return reply(sock, from, "❌ البوت ليس أدمن!", msg);
    if (!await isAdmin(sock, from, sender) && !isOwner)
      return reply(sock, from, "⛔ هذا الأمر للأدمن فقط!", msg);
    if (!text) return reply(sock, from, "❗ أدخل الاسم الجديد! مثال: .اسم اسم المجموعة", msg);

    await react(sock, msg, "✏️");
    await sock.groupUpdateSubject(from, text);
    await reply(sock, from, `✅ تم تغيير اسم المجموعة إلى:\n*${text}*`);
  },
};

// ─── منشن الكل ───────────────────────────────────
export const mentionAllCmd = {
  name: "منشن",
  aliases: ["tagall", "everyone", "كل"],
  category: "admin",
  description: "منشن جميع أعضاء المجموعة",
  adminOnly: true,
  groupOnly: true,

  async execute({ sock, from, sender, msg, text, isOwner }) {
    if (!await isAdmin(sock, from, sender) && !isOwner)
      return reply(sock, from, "⛔ هذا الأمر للأدمن فقط!", msg);

    await react(sock, msg, "📢");
    const meta = await sock.groupMetadata(from);
    const members = meta.participants.map((p) => p.id);
    const mentions = members.map((m) => `@${m.split("@")[0]}`).join(" ");
    const message = text
      ? `📢 *${text}*\n\n${mentions}`
      : `📢 *تنبيه لجميع الأعضاء!*\n\n${mentions}`;

    await sock.sendMessage(from, { text: message, mentions: members });
  },
};

// ─── حذف رسالة ───────────────────────────────────
export const deleteCmd = {
  name: "حذف",
  aliases: ["del", "delete"],
  category: "admin",
  description: "حذف رسالة (رد على الرسالة)",
  adminOnly: true,
  groupOnly: true,

  async execute({ sock, from, sender, msg, isOwner }) {
    if (!await isAdmin(sock, from, sender) && !isOwner)
      return reply(sock, from, "⛔ هذا الأمر للأدمن فقط!", msg);

    const quoted = msg.message?.extendedTextMessage?.contextInfo;
    if (!quoted?.stanzaId)
      return reply(sock, from, "❗ رد على الرسالة المراد حذفها!", msg);

    await react(sock, msg, "🗑️");
    await sock.sendMessage(from, {
      delete: {
        remoteJid: from,
        fromMe: false,
        id: quoted.stanzaId,
        participant: quoted.participant,
      },
    });
  },
};

export default kickCmd;
